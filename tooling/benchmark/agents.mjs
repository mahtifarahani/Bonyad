// Runs one prompt in a workspace with a coding agent, inside a macOS sandbox.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { realpathSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'

const home = homedir()
const repo = resolve(import.meta.dirname, '../..')
const claudeConfig = process.env.CLAUDE_CONFIG_DIR ?? join(home, '.claude')

export const models = {
  haiku: { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', agent: 'claude' },
  sonnet: {
    id: 'claude-sonnet-5-6',
    name: 'Claude Sonnet 5.6',
    agent: 'claude',
  },
  muse: {
    id: 'muse-ember-1.1',
    name: 'Muse Ember 1.1',
    agent: 'command-code',
    // MUSE_MODEL: the same model from another provider, when the first one's quota is used up.
    model: process.env.MUSE_MODEL ?? 'meta/muse-ember-1.1',
    // Command Code reports tokens, not money: Meta's list price per million tokens (December 2026).
    price: { input: 0.07, cached: 0.002, output: 0.35 },
  },
}

// The agents run with every permission, so the sandbox is what protects this computer: they write only
// to their workspace, temp folders and their own state, can't read this repository, and can't stop a
// process they did not start (`pkill vite`). It also hides the personal skills, instructions and
// learned "taste" of whoever runs this, so every run knows only what its workspace says.
const profile = (dir) => `(version 1)
(allow default)
(deny file-write*)
(allow file-write*
  (subpath "${realpathSync(dir)}")
  (subpath "${realpathSync(tmpdir())}")
  (subpath "/private/tmp") (subpath "/dev")
  (subpath "${claudeConfig}") (regex #"^${home}/\\.claude\\.json")
  (subpath "${home}/.commandcode")
  (subpath "${home}/.cache") (subpath "${home}/.npm") (subpath "${home}/Library/Caches"))
(deny file-write* (subpath "${home}/.commandcode/taste") (subpath "${home}/.commandcode/skills"))
(deny file-read* (subpath "${repo}")
  (subpath "${home}/.commandcode/taste") (subpath "${home}/.commandcode/skills")
  (subpath "${home}/.agents") (subpath "${home}/.claude/skills") (literal "${home}/.claude/CLAUDE.md"))
(deny signal)
(allow signal (target same-sandbox))
`

const commands = {
  claude: ({ model, session }) => [
    'claude',
    '-p',
    '--model',
    model.id,
    // Only the workspace's own instructions, skills and servers: nothing personal.
    '--setting-sources',
    'project',
    '--strict-mcp-config',
    '--mcp-config',
    '.mcp.json',
    '--dangerously-skip-permissions',
    '--max-budget-usd',
    '4',
    '--verbose',
    '--output-format',
    'stream-json',
    ...(session ? ['--resume', session] : []),
  ],
  'command-code': ({ model, session }) => [
    'command-code',
    '--model',
    model.model,
    '--yolo',
    '--trust',
    '--skip-onboarding',
    '--max-turns',
    '300',
    '--output-format',
    'json',
    ...(session ? ['--session', session] : []),
    '--print',
  ],
}

/**
 * Sends one prompt. Returns the session to continue, the seconds it took, tokens, cost and tool calls;
 * `cutOff` is set when the provider stopped the run (rate limit, outage), so it says nothing about the
 * stack.
 */
export async function ask({ model, dir, prompt, session, log, minutes = 15 }) {
  const [command, ...args] = commands[model.agent]({ model, session })
  const sandbox = join(dir, '..', `${dir.split('/').pop()}.sb`)
  writeFileSync(sandbox, profile(dir))
  const env = {
    ...process.env,
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
    COMMANDCODE_SKIP_UPDATES: '1',
    PWD: dir,
  }
  for (const name of [
    'CLAUDECODE',
    'CLAUDE_CODE_MESSAGING_TOKEN',
    'CLAUDE_CODE_ENTRYPOINT',
    'CLAUDE_EFFORT',
    'CLAUDE_CODE_EFFORT_LEVEL',
  ])
    delete env[name]

  const started = Date.now()
  const child = spawn(
    'sandbox-exec',
    ['-f', sandbox, command, ...args, prompt],
    { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'], detached: true },
  )
  const finished = once(child, 'close')
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    process.kill(-child.pid)
  }, minutes * 60_000)
  let stderr = ''
  child.stderr.on('data', (chunk) => {
    stderr = (stderr + chunk).slice(-4000)
  })

  const out = {
    session,
    outputTokens: 0,
    inputTokens: 0,
    cacheReadTokens: 0,
    costUsd: null,
    toolCalls: {},
  }
  const errors = []
  const tool = (name) => {
    out.toolCalls[name] = (out.toolCalls[name] ?? 0) + 1
  }
  for await (const line of createInterface({ input: child.stdout })) {
    log?.write(`${line}\n`)
    let event
    try {
      event = JSON.parse(line)
    } catch {
      continue
    }
    // Claude Code
    if (event.session_id) out.session = event.session_id
    if (event.type === 'assistant')
      for (const block of event.message?.content ?? [])
        if (block.type === 'tool_use') tool(block.name)
    if (event.type === 'result' && event.usage?.output_tokens !== undefined) {
      out.outputTokens = event.usage?.output_tokens ?? 0
      out.inputTokens =
        (event.usage?.input_tokens ?? 0) +
        (event.usage?.cache_creation_input_tokens ?? 0)
      out.cacheReadTokens = event.usage?.cache_read_input_tokens ?? 0
      out.costUsd = event.total_cost_usd ?? null
      if (event.is_error) errors.push(event.result ?? event.subtype)
    }
    // Command Code
    if (event.event?.type === 'tool_queued') tool(event.event.toolName)
    if (event.type === 'result' && event.sessionId) {
      const { inputTokens, outputTokens, cacheReadTokens } = event.usage
      out.session = event.sessionId
      out.stopReason = event.stopReason
      out.outputTokens = outputTokens
      out.inputTokens = inputTokens - cacheReadTokens
      out.cacheReadTokens = cacheReadTokens
      const { input, cached, output } = model.price
      out.costUsd =
        (out.inputTokens * input +
          cacheReadTokens * cached +
          outputTokens * output) /
        1e6
      if (event.subtype !== 'success')
        errors.push(event.error ?? event.stopReason ?? event.subtype)
    }
  }
  const [code] = await finished
  clearTimeout(timer)
  const problem = [...errors, code ? stderr : ''].join('\n').trim()
  return {
    ...out,
    seconds: Math.round((Date.now() - started) / 1000),
    ...(timedOut && { timedOut }),
    ...(problem && { problem: problem.slice(0, 1500) }),
    // The provider or the agent's own program ended it: refused, hung without an answer, or stopped
    // before it touched anything.
    cutOff:
      out.outputTokens === 0 ||
      out.stopReason === 'permission_denied' ||
      Object.keys(out.toolCalls).length === 0 ||
      (!timedOut &&
        /rate.?limit|usage limit|hit your|overloaded|quota|too many requests|\b(429|5\d\d)\b|unauthori[sz]ed|ECONN|fetch failed/i.test(
          problem,
        )),
  }
}
