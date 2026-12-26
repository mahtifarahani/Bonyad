#!/usr/bin/env node
// Sums up the runs in BENCH_DIR/state into the landing page's benchmark.json (its shape: SPEC-results.md) and
// prints a table.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'

import { chromium } from '@playwright/test'

import { models } from './agents.mjs'
import { common, loadTask } from './grade.mjs'
import { judges } from './jury.mjs'
import { failed, loadStates, maxPrompts, taskIds as allTasks } from './run.mjs'
import { benchDir, stacks } from './starters.mjs'

const landing = join(import.meta.dirname, '../../apps/landing')
const nameOf = (run) => `${run.stack}-${run.task}-${run.model}-${run.run}`
const readJson = (file) =>
  existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined
const votes = readJson(join(benchDir, 'votes.json')) ?? []
const lookOf = (run) =>
  readJson(join(benchDir, 'looks', nameOf(run), 'look.json'))

// A run is over when everything passes or its prompts are used up; half-done runs would flatter it.
const states = loadStates()
const over = ({ rounds }) =>
  rounds.at(-1).checks &&
  (rounds.length === maxPrompts || !failed(rounds.at(-1)).length)
const runs = states.filter(over)
if (runs.length < states.length)
  console.warn(
    `${states.length - runs.length} runs are not over yet and are left out`,
  )

const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length
const median = (list) => {
  const sorted = list.toSorted((a, b) => a - b)
  const half = sorted.length >> 1
  return sorted.length % 2
    ? sorted[half]
    : (sorted[half - 1] + sorted[half]) / 2
}
const round = (n, digits) => Number(n.toFixed(digits))
const share = (round_) =>
  round_.checks.filter((c) => c.pass).length / round_.checks.length
const sum = (run, get) => run.rounds.reduce((n, r) => n + get(r), 0)

/** What `look.mjs` measured and `jury.mjs` heard, about the panels of `list`. */
function looks(list) {
  const seen = list.flatMap((run) => lookOf(run) ?? [])
  const screens = seen
    .flatMap((look) => [look.axeList, look.axeSecond])
    .filter(Boolean)
    .map((found) => found.reduce((n, { nodes }) => n + nodes, 0))
  const phones = seen.filter((look) => look.sideways !== undefined)
  const boards = new Set(
    list.map(({ task, model, run }) => `${task}-${model}-${run}`),
  )
  const cast = votes.filter(({ board }) => boards.has(board))
  return {
    bestLooking: cast.length
      ? round(
          cast.filter(({ ranking }) => ranking[0] === list[0].stack).length /
            cast.length,
          4,
        )
      : null,
    barriers: screens.length ? round(mean(screens), 2) : null,
    // A few pixels are a border or a scrollbar, not a hidden column.
    fitsPhone: phones.length
      ? round(mean(phones.map(({ sideways }) => Number(sideways <= 8))), 4)
      : null,
  }
}

function metrics(list) {
  const costs = list
    .filter((run) => run.rounds.every((r) => r.costUsd != null))
    .map((run) => sum(run, (r) => r.costUsd))
  return {
    runs: list.length,
    firstPrompt: list.filter((run) => share(run.rounds[0]) === 1).length,
    finished: list.filter((run) => share(run.rounds.at(-1)) === 1).length,
    firstScore: round(mean(list.map((run) => share(run.rounds[0]))), 4),
    score: round(mean(list.map((run) => share(run.rounds.at(-1)))), 4),
    prompts: round(mean(list.map((run) => run.rounds.length)), 2),
    seconds: Math.round(median(list.map((run) => sum(run, (r) => r.seconds)))),
    firstSeconds: Math.round(median(list.map((run) => run.rounds[0].seconds))),
    costUsd: costs.length ? round(median(costs), 4) : null,
    outputTokens: Math.round(
      median(list.map((run) => sum(run, (r) => r.outputTokens))),
    ),
    lines: Math.round(median(list.map((run) => run.rounds.at(-1).lines))),
    ...looks(list),
  }
}

const present = (key, order) => {
  const found = new Set(runs.map((run) => run[key]))
  return order.filter((id) => found.has(id))
}
const stackIds = present('stack', Object.keys(stacks))
const modelIds = present('model', Object.keys(models))
const taskIds = present('task', allTasks)

const rows = []
for (const stack of stackIds)
  for (const model of ['all', ...modelIds])
    for (const task of ['all', 'english', ...taskIds]) {
      const list = runs.filter(
        (run) =>
          run.stack === stack &&
          (model === 'all' || run.model === model) &&
          (task === 'all' ||
            (task === 'english' ? run.task !== 'persian' : run.task === task)),
      )
      if (list.length)
        rows.push({
          stack,
          model: models[model]?.id ?? model,
          task,
          ...metrics(list),
        })
    }

const tasks = await Promise.all(
  taskIds.map(async (id) => {
    const { prompt, checks } = await loadTask(id)
    return {
      id,
      prompt,
      words: prompt.split(/\s+/).length,
      checks: [...common, ...checks].map((c) => ({ id: c.id, label: c.label })),
    }
  }),
)

// The pictures on the page: the cheapest model's first run in which all four panels could be
// photographed, whatever they look like. The jury compared the same ones.
const shown = 'muse'
const views = { list: [1600, 1000], second: [1600, 1000], phone: [780, 1688] }
async function publishShots() {
  const folder = join(landing, 'public/benchmark')
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const names = []
  const complete = (r) =>
    stackIds.every((stack) =>
      existsSync(
        join(benchDir, 'looks', nameOf({ ...r, stack }), 'phone-blind.png'),
      ),
    )
  const candidates = runs.filter((r) => r.model === shown && complete(r))
  const first = (r) =>
    !candidates.some((o) => o.task === r.task && o.run < r.run)
  for (const run of candidates.filter(first))
    for (const [view, [width, height]] of Object.entries(views)) {
      const file = join(benchDir, 'looks', nameOf(run), `${view}.png`)
      if (!existsSync(file)) continue
      const webp = await page.evaluate(
        async ([data, w, h]) => {
          const image = new Image()
          image.src = data
          await image.decode()
          const canvas = Object.assign(document.createElement('canvas'), {
            width: w,
            height: h,
          })
          const context = canvas.getContext('2d')
          context.imageSmoothingQuality = 'high'
          context.drawImage(image, 0, 0, w, h)
          return canvas.toDataURL('image/webp', 0.85)
        },
        [
          `data:image/png;base64,${readFileSync(file, 'base64')}`,
          width,
          height,
        ],
      )
      const name = `${run.task}-${run.stack}-${view}`
      writeFileSync(
        join(folder, `${name}.webp`),
        Buffer.from(webp.split(',')[1], 'base64'),
      )
      names.push(name)
    }
  await browser.close()
  return names
}

const report = {
  date: runs
    .map((run) => run.rounds.at(-1).date)
    .toSorted()
    .at(-1)
    .slice(0, 10),
  maxPrompts,
  models: modelIds.map((id) => ({ id: models[id].id, name: models[id].name })),
  stacks: stackIds.map((id) => ({
    id,
    name: stacks[id].name,
    versions: runs.findLast((run) => run.stack === id).versions,
  })),
  tasks,
  rows,
  ...(existsSync(join(benchDir, 'looks')) && {
    looks: {
      model: models[shown].id,
      judges: Object.entries(judges)
        .filter(([id]) => votes.some(({ judge }) => judge === id))
        .map(([, { name }]) => name),
      votes: votes.length,
      shots: await publishShots(),
    },
  }),
}
writeFileSync(
  join(landing, 'src/content/benchmark.json'),
  `${JSON.stringify(report, null, 2)}\n`,
)

// Every grade behind the numbers, for anyone who wants to check them.
writeFileSync(
  join(import.meta.dirname, 'results.json'),
  `${JSON.stringify(
    runs.map(({ stack, task, model, run, rounds }) => ({
      stack,
      task,
      model,
      run,
      rounds: rounds.map((answer) => ({
        ...answer,
        session: undefined,
        problem: undefined,
        checks: undefined,
        failed: failed(answer).map((c) => c.id),
      })),
      look: lookOf({ stack, task, model, run }),
      votes: votes
        .filter(({ board }) => board === `${task}-${model}-${run}`)
        .map(({ judge, ranking, scores }) => ({
          judge,
          place: ranking.indexOf(stack) + 1,
          score: scores[stack],
        })),
    })),
    null,
    1,
  )}\n`,
)

const only = process.argv[2]
console.table(
  rows
    .filter((row) => (only ? row.task === only : row.task !== 'all'))
    .map(({ stack, model, task, ...m }) => ({
      stack,
      model,
      task,
      first: `${m.firstPrompt}/${m.runs}`,
      done: `${m.finished}/${m.runs}`,
      score1: m.firstScore,
      score: m.score,
      prompts: m.prompts,
      sec: m.seconds,
      $: m.costUsd,
      tokens: m.outputTokens,
      lines: m.lines,
      best: m.bestLooking,
      axe: m.barriers,
      phone: m.fitsPhone,
    })),
)
