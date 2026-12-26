#!/usr/bin/env node
// Asks two models of two companies which panel looks best, without telling them whose is whose.
//
//   node jury.mjs [--pilot] [--only haiku,sonnet]     after look.mjs; writes BENCH_DIR/votes.json (or votes-pilot.json)
//
// A board is the four panels built by one model from one prompt. The names are blanked in the
// pictures (`look.mjs`), the letters are shuffled for each vote, and the board of each task and
// model is the first run whose four panels could all be photographed.
import { execFile } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

import { benchDir, stacks } from './starters.mjs'

const exec = promisify(execFile)
const letters = ['A', 'B', 'C', 'D']
const pictures = ['list', 'second', 'phone']

const prompt = (
  seconds,
) => `You are judging the visual design of four admin panels. Four teams got the same brief and built the same section with the same data.

Open and look at every picture in this folder: A-list.png, A-second.png, A-phone.png, and the same three for B, C and D. "list" is the main list on a computer, "second" is ${seconds}, and "phone" is the list on a phone.

Judge only what a customer would see: layout, spacing, type, colour, how easily the data reads, polish, and how well the phone version works. Ignore product names, logos and which other menu entries exist. Don't guess what the panels were built with.

Answer with one line of JSON and nothing else:
{"ranking":["best","…","…","worst"],"scores":{"A":1-10,"B":1-10,"C":1-10,"D":1-10},"why":"one sentence on why the best one won"}`

export const judges = {
  'claude-opus-5-6': {
    name: 'Claude Opus 5.6',
    run: (cwd, text) =>
      exec(
        'claude',
        [
          '-p',
          '--model',
          'claude-opus-5-6',
          '--setting-sources',
          'project',
          '--strict-mcp-config',
          '--allowedTools',
          'Read',
          '--',
          text,
        ],
        {
          cwd,
          timeout: 300_000,
          env: { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' },
        },
      ),
  },
  'gemini-4-neon-medium': {
    name: 'Gemini 4 Neon',
    run: (cwd, text) =>
      exec(
        'agy',
        [
          '--model',
          'gemini-4-neon-medium',
          '--dangerously-skip-permissions',
          '-p',
          text,
        ],
        { cwd, timeout: 300_000 },
      ),
  },
}

const shuffled = (list) =>
  list
    .map((item) => [Math.random(), item])
    .toSorted(([a], [b]) => a - b)
    .map(([, item]) => item)

async function vote(judge, board) {
  const cwd = mkdtempSync(join(tmpdir(), 'jury-'))
  const order = shuffled(Object.keys(stacks))
  try {
    await Promise.all(
      order.flatMap((stack, i) =>
        pictures.map((picture) =>
          exec('sips', [
            ...(picture === 'phone' ? [] : ['-Z', '1440']),
            '-s',
            'format',
            'png',
            join(board.looks[stack], `${picture}-blind.png`),
            '--out',
            join(cwd, `${letters[i]}-${picture}.png`),
          ]),
        ),
      ),
    )
    const { stdout } = await judges[judge].run(
      cwd,
      prompt(
        board.task === 'orders' ? 'one order’s page' : 'the form for a new one',
      ),
    )
    const answer = JSON.parse(stdout.match(/\{[^{}]*"ranking"[\s\S]*\}/)[0])
    if (answer.ranking.toSorted().join('') !== 'ABCD')
      throw new Error(`Not a ranking: ${stdout}`)
    const stackOf = (letter) => order[letters.indexOf(letter)]
    return {
      board: board.id,
      task: board.task,
      model: board.model,
      judge,
      ranking: answer.ranking.map(stackOf),
      scores: Object.fromEntries(
        Object.entries(answer.scores).map(([l, n]) => [stackOf(l), n]),
      ),
      why: answer.why.replace(/\b([A-D])\b(?!')/g, (l) => stackOf(l) ?? l),
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

function boards(pilot) {
  const found = {}
  for (const name of readdirSync(join(benchDir, 'looks'))) {
    if (name.startsWith('pilot-') !== pilot) continue
    const dir = join(benchDir, 'looks', name)
    const stack = Object.keys(stacks).find((id) =>
      name.replace('pilot-', '').startsWith(`${id}-`),
    )
    if (pictures.some((p) => !existsSync(join(dir, `${p}-blind.png`)))) continue
    const id = name.replace('pilot-', '').slice(stack.length + 1)
    const [task, model] = id.split('-')
    found[id] ??= { id, task, model, looks: {} }
    found[id].looks[stack] = dir
  }
  // Without all four there is nothing to choose from. One board for each task and model is enough.
  const complete = Object.values(found)
    .filter((b) => Object.keys(b.looks).length === letters.length)
    .toSorted((a, b) => a.id.localeCompare(b.id))
  return complete.filter(
    (b, i) =>
      complete.findIndex((o) => o.task === b.task && o.model === b.model) === i,
  )
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pilot = process.argv.includes('--pilot')
  const file = join(benchDir, pilot ? 'votes-pilot.json' : 'votes.json')
  mkdirSync(benchDir, { recursive: true })
  const votes = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
  const only = process.argv.includes('--only')
    ? process.argv[process.argv.indexOf('--only') + 1].split(',')
    : undefined
  const ready = boards(pilot).filter(
    ({ model }) => !only || only.includes(model),
  )
  const queue = ready.flatMap((board) =>
    Object.keys(judges)
      .filter(
        (judge) =>
          !votes.some((v) => v.board === board.id && v.judge === judge),
      )
      .map((judge) => ({ judge, board })),
  )
  console.log(`${queue.length} votes`)
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let next = queue.shift(); next; next = queue.shift())
        try {
          const result = await vote(next.judge, next.board)
          votes.push(result)
          writeFileSync(file, `${JSON.stringify(votes, null, 1)}\n`)
          console.log(
            `${result.board}  ${result.judge}  ${result.ranking.join(' > ')}  ${JSON.stringify(result.scores)}\n    ${result.why}`,
          )
        } catch (error) {
          console.error(
            `ERROR  ${next.board.id}  ${next.judge}  ${error.message.slice(-300)}`,
          )
        }
    }),
  )
  for (const stack of Object.keys(stacks))
    console.log(
      stack,
      'first:',
      votes.filter((v) => v.ranking[0] === stack).length,
      'mean score:',
      (votes.reduce((n, v) => n + v.scores[stack], 0) / votes.length).toFixed(
        2,
      ),
    )
}
