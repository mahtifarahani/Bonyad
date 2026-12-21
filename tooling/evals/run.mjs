#!/usr/bin/env node
// Runs the eval.
//
//   node run.mjs --reference                       grade the reference solutions (the baseline)
//   node run.mjs --start                           grade the untouched starting workspaces (all must fail)
//   node run.mjs --agent '<command>' --label <l>   run an agent in each workspace, then grade
//        [--tasks a,b] [--repeat 3] [--mcp] [--keep]
//
// The agent command runs with the workspace as cwd; the prompt is in ./PROMPT.md and $EVAL_PROMPT.
// With --mcp, the workspace gets a .mcp.json for both Bonyad MCP servers. Example:
//   node run.mjs --label haiku-mcp --mcp \
//     --agent 'claude -p "$EVAL_PROMPT" --model claude-haiku-5-5 --dangerously-skip-permissions'
import { execSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { grade, here, loadTasks, prepare, repo } from './eval.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const value = (name) =>
  args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined

const reference = flag('reference')
const start = flag('start')
const agent = value('agent')
if (!reference && !start && !agent) {
  console.error(
    'Pass --reference, --start or --agent <command> (see the header of run.mjs).',
  )
  process.exit(2)
}
const label = reference
  ? 'reference'
  : start
    ? 'start'
    : (value('label') ?? 'agent')
const repeat = Number(value('repeat') ?? 1)
const only = value('tasks')?.split(',')
const tasks = loadTasks().filter((task) => !only || only.includes(task.id))

const results = []
for (const task of tasks) {
  for (let run = 1; run <= (agent ? repeat : 1); run++) {
    const dir = prepare(task, { reference })
    const started = Date.now()
    if (agent) {
      if (flag('mcp')) {
        writeFileSync(
          join(dir, '.mcp.json'),
          JSON.stringify({
            mcpServers: {
              'bonyad-ui': {
                command: 'node',
                args: [join(repo, 'packages/ui-mcp/dist/index.js')],
              },
              'bonyad-ravand': {
                command: 'node',
                args: [join(repo, 'packages/ravand-mcp/dist/index.js')],
              },
            },
          }),
        )
      }
      try {
        execSync(agent, {
          cwd: dir,
          stdio: 'inherit',
          env: { ...process.env, EVAL_PROMPT: task.prompt },
          timeout: 20 * 60_000,
        })
      } catch (error) {
        console.error(
          `${task.id}: agent exited with ${error.status ?? error.message}`,
        )
      }
    }
    const result = {
      ...(await grade(task, dir)),
      run,
      seconds: Math.round((Date.now() - started) / 1000),
    }
    results.push(result)
    console.log(
      `${result.pass ? 'PASS' : 'FAIL'}  ${task.id}${repeat > 1 ? ` #${run}` : ''}`,
    )
    if (!result.pass) {
      for (const line of [
        ...result.tscErrors,
        ...result.ravand,
        ...result.doctor,
        ...result.assertions,
      ])
        console.log(`      ${line}`)
    }
    if (flag('keep')) console.log(`      kept ${dir}`)
    else rmSync(dir, { recursive: true, force: true })
  }
}

const passed = results.filter((r) => r.pass).length
console.log(`\n${label}: ${passed}/${results.length} passed`)
const date = new Date().toISOString().slice(0, 10)
mkdirSync(join(here, 'results'), { recursive: true })
if (!start)
  writeFileSync(
    join(here, 'results', `${date}-${label}.json`),
    `${JSON.stringify({ label, date, agent: agent ?? null, mcp: flag('mcp'), passed, total: results.length, results }, null, 2)}\n`,
  )
// The reference must pass every task; an untouched start must pass none (or the task tests nothing).
process.exitCode =
  (reference && passed !== results.length) || (start && passed > 0) ? 1 : 0
