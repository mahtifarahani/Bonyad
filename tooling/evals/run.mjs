#!/usr/bin/env node
// Runs the eval.
//
//   node run.mjs --reference                       grade the reference solutions (the baseline)
//   node run.mjs --start                           grade the untouched starting workspaces (all must fail)
//   node run.mjs --agent '<command>' --label <l>   run an agent in each workspace, then grade
//        [--tasks a,b] [--repeat 3] [--condition none|docs|mcp|both] [--stream-json] [--keep]
//
// The agent command runs with the workspace as cwd; the prompt is in ./PROMPT.md and $EVAL_PROMPT.
// With --mcp, the workspace gets a .mcp.json for both Bonyad MCP servers. Example:
//   node run.mjs --label haiku-mcp --mcp \
//     --agent 'claude -p "$EVAL_PROMPT" --model claude-haiku-5-5 --dangerously-skip-permissions'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { isDeepStrictEqual } from 'node:util'

import { conditions, grade, here, loadTasks, prepare } from './eval.mjs'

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

const condition =
  value('condition') ?? (flag('mcp') ? 'mcp' : agent ? 'none' : undefined)
if (
  (flag('condition') && !value('condition')) ||
  (condition !== undefined && !conditions.includes(condition)) ||
  (flag('mcp') && condition !== 'mcp')
) {
  console.error('Use --condition none|docs|mcp|both or --mcp')
  process.exit(2)
}

async function runAgent(task, dir) {
  const stream = flag('stream-json')
  const child = spawn(agent, {
    shell: true,
    cwd: dir,
    stdio: ['inherit', stream ? 'pipe' : 'inherit', 'inherit'],
    env: { ...process.env, EVAL_PROMPT: task.prompt },
    timeout: 20 * 60_000,
  })
  const finished = once(child, 'close')
  const messages = new Map()
  const calls = new Map()
  const wasted = new Set()
  const lookups = []
  let result
  if (stream) {
    for await (const line of createInterface({ input: child.stdout })) {
      let event
      try {
        event = JSON.parse(line)
      } catch {
        continue
      }
      if (event?.type === 'result') result = event
      if (event?.type !== 'assistant' && event?.type !== 'user') continue
      const message = event.message
      if (!message) continue
      if (event.type === 'assistant')
        messages.set(message.id ?? messages.size, message.usage)
      if (!Array.isArray(message.content)) continue
      for (const block of message.content) {
        if (block.type === 'tool_result' && block.is_error)
          wasted.add(block.tool_use_id ?? Symbol())
        if (block.type !== 'tool_use') continue
        const id = block.id ?? Symbol()
        if (calls.has(id)) continue
        calls.set(id, block.name)
        console.log('      ' + block.name)
        if (
          /^mcp__.*__(?:ui_|ravand_)?(?:get|find|list|search|lookup)/.test(
            block.name,
          )
        ) {
          const lookup = [block.name, block.input]
          if (lookups.some((previous) => isDeepStrictEqual(previous, lookup)))
            wasted.add(id)
          else lookups.push(lookup)
        }
      }
    }
  }
  const [code, signal] = await finished
  if (code !== 0)
    console.error(task.id + ': agent exited with ' + (signal ?? code))
  if (!stream || (!result && !messages.size))
    return { agentExit: signal ?? code }
  // The terminal result already aggregates assistant usage. Never count it twice.
  const usage = result?.usage ? [result.usage] : [...messages.values()]
  const sum = (key) => usage.reduce((total, u) => total + (u?.[key] ?? 0), 0)
  const toolCalls = Object.create(null)
  for (const name of calls.values())
    toolCalls[name] = (toolCalls[name] ?? 0) + 1
  return {
    agentExit: signal ?? code,
    inputTokens: sum('input_tokens'),
    outputTokens: sum('output_tokens'),
    cacheReadTokens: sum('cache_read_input_tokens'),
    turns: result?.num_turns ?? messages.size,
    toolCalls,
    wastedCalls: wasted.size,
  }
}

const results = []
for (const task of tasks) {
  for (let run = 1; run <= (agent ? repeat : 1); run++) {
    const dir = prepare(task, { reference, condition })
    const started = Date.now()
    const metrics = agent ? await runAgent(task, dir) : {}
    const result = {
      ...metrics,
      split: task.heldOut ? 'held-out' : 'recipe-reachable',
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

function summarize(rows) {
  const passed = rows.filter((r) => r.pass).length
  const total = rows.length
  const summary = { passed, total, passRate: total ? passed / total : null }
  if (agent && total) {
    const average = (list, get) =>
      list.reduce((n, r) => n + get(r), 0) / list.length
    const measured = rows.filter((r) => r.toolCalls)
    summary.measured = measured.length
    summary.averages = {
      warnings: average(rows, (r) => r.doctorWarnings.length),
    }
    if (measured.length) {
      for (const key of [
        'inputTokens',
        'outputTokens',
        'cacheReadTokens',
        'turns',
        'wastedCalls',
      ])
        summary.averages[key] = average(measured, (r) => r[key])
      summary.averages.toolCalls = average(measured, (r) =>
        Object.values(r.toolCalls).reduce((a, b) => a + b, 0),
      )
    }
  }
  return summary
}
const summary = { overall: summarize(results) }
for (const split of ['recipe-reachable', 'held-out'])
  summary[split] = summarize(results.filter((r) => r.split === split))
const { passed } = summary.overall
console.log(`\n${label}: ${passed}/${results.length} passed`)
for (const [split, row] of Object.entries(summary)) {
  if (split !== 'overall')
    console.log(`  ${split}: ${row.passed}/${row.total} passed`)
  if (row.averages)
    console.log('  averages (' + row.measured + ' streamed)', row.averages)
}
const date = new Date().toISOString().slice(0, 10)
mkdirSync(join(here, 'results'), { recursive: true })
if (!start)
  writeFileSync(
    join(here, 'results', `${date}-${label}.json`),
    `${JSON.stringify({ label, date, agent: agent ?? null, condition: condition ?? null, mcp: condition === 'mcp' || condition === 'both', summary, passed, total: results.length, results }, null, 2)}\n`,
  )
// The reference must pass every task; an untouched start must pass none (or the task tests nothing).
process.exitCode =
  (reference && passed !== results.length) || (start && passed > 0) ? 1 : 0
