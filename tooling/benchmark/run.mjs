#!/usr/bin/env node
// Runs the benchmark in steps, so a wrong check can be fixed before it costs a run a second prompt.
//
//   node run.mjs ask                 the first prompt of every run that has not started
//   node run.mjs grade [--again]     grade what is not graded yet (--again: grade everything anew)
//   node run.mjs failures            what failed, with the screenshot of each: look at every one
//   node run.mjs ask --follow-up     one more prompt for each run whose last grade has a failure
//
//   [--stacks a,b] [--tasks a,b] [--models haiku,sonnet,muse] [--repeat 3] [--parallel 6]
//
// All of it is kept in BENCH_DIR: `runs/` (a workspace per run, with a git tag after each prompt),
// `state/` (what each prompt took and its grades), `shots/`, `logs/`. `report.mjs` reads `state/`.
import { execFile } from 'node:child_process'
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

import { chromium } from '@playwright/test'

import { ask, models } from './agents.mjs'
import { grade, loadTask } from './grade.mjs'
import { benchDir, stacks, startersDir, versions } from './starters.mjs'

export const maxPrompts = 2
export const taskIds = ['customers', 'orders', 'persian']

const exec = promisify(execFile)
const at = (...path) => join(benchDir, ...path)
const nameOf = (job) => `${job.stack}-${job.task}-${job.model}-${job.run}`
const stateFile = (job) => at('state', `${nameOf(job)}.json`)
const save = (state) =>
  writeFileSync(stateFile(state), `${JSON.stringify(state, null, 2)}\n`)
const load = (job) =>
  existsSync(stateFile(job))
    ? JSON.parse(readFileSync(stateFile(job), 'utf8'))
    : undefined

/** Every run so far. */
export const loadStates = () =>
  existsSync(at('state'))
    ? readdirSync(at('state')).map((file) =>
        JSON.parse(readFileSync(at('state', file), 'utf8')),
      )
    : []

export const failed = (round) => round.checks.filter((c) => !c.pass)

const git = (dir, ...rest) =>
  exec(
    'git',
    ['-c', 'user.name=bench', '-c', 'user.email=bench@localhost', ...rest],
    { cwd: dir, maxBuffer: 64 * 1024 * 1024 },
  )

async function snapshot(dir, tag) {
  await git(dir, 'add', '-A')
  await git(dir, 'commit', '-qm', tag, '--allow-empty')
  await git(dir, 'tag', '-f', tag)
}

// `-c` clones on APFS: a copy of node_modules in no time.
const clone = (from, to) => exec('cp', ['-Rc', from, to])

/** Lines the agent added, without lock files, generated files and assets. */
async function addedLines(dir, tag) {
  const { stdout } = await git(dir, 'diff', '--numstat', 'start', tag)
  return stdout
    .split('\n')
    .map((line) => line.split('\t'))
    .filter(
      ([added, , file]) =>
        /^\d+$/.test(added) &&
        /\.(tsx?|jsx?|css|html)$/.test(file) &&
        !/routeTree\.gen|mockServiceWorker/.test(file),
    )
    .reduce((sum, [added]) => sum + Number(added), 0)
}

const followUp = (round, task) =>
  `${task.locale === 'fa' ? 'این‌ها هنوز درست کار نمی‌کنند:' : "These don't work yet:"}\n${failed(
    round,
  )
    .map((c) => `- ${c.label}`)
    .join('\n')}`

async function askNext(job) {
  const task = await loadTask(job.task)
  const model = models[job.model]
  const dir = at('runs', nameOf(job))
  let state = load(job)
  if (!state) {
    rmSync(dir, { recursive: true, force: true })
    await clone(join(startersDir, job.stack), dir)
    writeFileSync(join(dir, 'API.md'), task.api)
    await git(dir, 'init', '-q')
    await snapshot(dir, 'start')
    state = { ...job, versions: versions(job.stack), rounds: [] }
  }
  const n = state.rounds.length + 1
  const last = state.rounds.at(-1)
  const log = createWriteStream(at('logs', `${nameOf(job)}-${n}.jsonl`))
  const answer = await ask({
    model,
    dir,
    prompt: last ? followUp(last, task) : task.prompt,
    session: last?.session,
    log,
  })
  log.end()
  if (answer.cutOff) {
    console.log(`CUT OFF  ${nameOf(job)}  ${answer.problem?.slice(0, 200)}`)
    // Half an answer must not be there when the prompt is sent again.
    if (last) {
      await git(dir, 'reset', '--hard', '-q', `prompt-${n - 1}`)
      await git(dir, 'clean', '-fdq')
    }
    return false
  }
  // Claude Code counts the money of a session it continues from the start.
  if (last && model.agent === 'claude') {
    answer.sessionCostUsd = answer.costUsd
    answer.costUsd -= last.sessionCostUsd ?? last.costUsd
  }
  await snapshot(dir, `prompt-${n}`)
  state.rounds.push({
    ...answer,
    date: new Date().toISOString(),
    lines: await addedLines(dir, `prompt-${n}`),
  })
  save(state)
  console.log(
    `${nameOf(job)}  prompt ${n}  ${answer.seconds}s $${answer.costUsd.toFixed(3)} ${answer.outputTokens} tokens${answer.timedOut ? '  TIMED OUT' : ''}`,
  )
  return true
}

/** The files as a prompt left them. Copying node_modules too would keep the disk busy for minutes. */
export async function workspaceAt(run, tag, dir) {
  mkdirSync(dir, { recursive: true })
  await exec('sh', [
    '-c',
    'git -C "$1" archive "$2" | tar -x -C "$3" && ln -s "$1/node_modules" "$3/node_modules"',
    'sh',
    run,
    tag,
    dir,
  ])
}

async function gradeRound(state, n, browser) {
  const name = `${nameOf(state)}-${n}`
  const dir = at('grading', name)
  rmSync(dir, { recursive: true, force: true })
  await workspaceAt(at('runs', nameOf(state)), `prompt-${n}`, dir)
  try {
    const shots = at('shots', name)
    rmSync(shots, { recursive: true, force: true })
    return await grade(dir, await loadTask(state.task), { browser, shots })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

async function pool(jobs, parallel, work) {
  const queue = [...jobs]
  await Promise.all(
    Array.from({ length: parallel }, async () => {
      for (let job = queue.shift(); job; job = queue.shift())
        try {
          await work(job)
        } catch (error) {
          console.error(`ERROR  ${nameOf(job)}  ${error.stack}`)
        }
    }),
  )
}

async function main() {
  const [command, ...args] = process.argv.slice(2)
  const value = (name, fallback) =>
    args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback
  const list = (name, all) => value(name)?.split(',') ?? all
  const wanted = {
    stack: list('stacks', Object.keys(stacks)),
    task: list('tasks', taskIds),
    model: list('models', Object.keys(models)),
  }
  for (const folder of ['runs', 'state', 'logs', 'shots', 'grading'])
    mkdirSync(at(folder), { recursive: true })
  const states = loadStates().filter((s) =>
    Object.entries(wanted).every(([key, ids]) => ids.includes(s[key])),
  )

  if (command === 'ask') {
    const jobs = []
    if (args.includes('--follow-up')) {
      jobs.push(
        ...states.filter(
          ({ rounds }) =>
            rounds.length < maxPrompts &&
            rounds.at(-1).checks &&
            failed(rounds.at(-1)).length,
        ),
      )
    } else {
      // Stacks take turns, so a slow hour of a provider touches all of them alike.
      for (let run = 1; run <= Number(value('repeat', 1)); run++)
        for (const task of wanted.task)
          for (const model of wanted.model)
            for (const stack of wanted.stack)
              if (!load({ stack, task, model, run }))
                jobs.push({ stack, task, model, run })
    }
    console.log(`${jobs.length} prompts`)
    const cutOff = {}
    await pool(
      jobs.map(({ stack, task, model, run }) => ({ stack, task, model, run })),
      Number(value('parallel', 6)),
      async (job) => {
        // A model whose provider keeps refusing is left for the next time.
        if (cutOff[job.model] >= 3) return
        const ok = await askNext(job)
        cutOff[job.model] = ok ? 0 : (cutOff[job.model] ?? 0) + 1
      },
    )
  } else if (command === 'grade') {
    const browser = await chromium.launch()
    await pool(states, Number(value('parallel', 3)), async (state) => {
      for (const [i, round] of state.rounds.entries()) {
        if (round.checks && !args.includes('--again')) continue
        const checks = await gradeRound(state, i + 1, browser)
        // Another step may have added a prompt meanwhile.
        const now = load(state)
        now.rounds[i].checks = checks
        save(now)
        const bad = checks.filter((c) => !c.pass).map((c) => c.id)
        console.log(
          `${bad.length ? 'fail' : 'PASS'}  ${nameOf(state)}  prompt ${i + 1}  ${checks.length - bad.length}/${checks.length}  ${bad.join(' ')}`,
        )
      }
    })
    await browser.close()
  } else if (command === 'failures') {
    for (const state of states) {
      const round = state.rounds.at(-1)
      for (const c of round.checks ? failed(round) : [])
        console.log(
          `${nameOf(state)}  prompt ${state.rounds.length}  ${c.id}\n    ${c.error.split('\n').slice(0, 3).join('\n    ').slice(0, 400)}\n    ${at('shots', `${nameOf(state)}-${state.rounds.length}`, `${c.id}.png`)}`,
        )
    }
  } else {
    console.error('Use ask, grade or failures: see the top of run.mjs.')
    process.exitCode = 2
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
