#!/usr/bin/env node
// Builds a workspace and uses it in a browser.
//
//   node grade.mjs <workspace> <task>   grade one by hand; a failed check leaves a screenshot
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify, stripVTControlCharacters } from 'node:util'

import { chromium } from '@playwright/test'

import { serve } from './server.mjs'

const exec = promisify(execFile)
const parallel = 4

export const loadTask = async (id) =>
  (await import(new URL(`tasks/${id}.mjs`, import.meta.url).href)).default

const step = async (dir, command) => {
  try {
    await exec('sh', ['-c', command], {
      cwd: dir,
      timeout: 120_000,
      maxBuffer: 64 * 1024 * 1024,
    })
    return null
  } catch (error) {
    return (
      `${error.stdout ?? ''}${error.stderr ?? ''}`.trim().slice(-3000) ||
      error.message
    )
  }
}

/** Both are checks like the others: `{ id, label, pass, error? }`. */
export const common = [
  { id: 'build', label: 'The app builds without errors' },
  { id: 'types', label: 'The code has no type errors' },
]

/** Runs every check of `task` on the app in `dir`. `shots`: where to leave screenshots of failures. */
export async function grade(dir, task, { browser, shots } = {}) {
  const buildError = await step(dir, 'npx vite build')
  const typesError = await step(
    dir,
    // A solution-style tsconfig checks nothing on its own: its references hold the files.
    'if grep -q \'"references"\' tsconfig.json && [ -f tsconfig.app.json ]; then npx tsc --noEmit -p tsconfig.app.json; else npx tsc --noEmit; fi',
  )
  const results = [
    { ...common[0], pass: !buildError, error: buildError ?? undefined },
    { ...common[1], pass: !typesError, error: typesError ?? undefined },
  ]
  if (buildError || !existsSync(join(dir, 'dist/index.html')))
    return [
      ...results,
      ...task.checks.map(({ id, label }) => ({
        id,
        label,
        pass: false,
        error: 'The app does not build.',
      })),
    ]

  const own = browser ? undefined : await chromium.launch()
  const queue = task.checks.map((check, index) => ({ check, index }))
  const graded = []
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift())
      graded[next.index] = await runCheck(
        next.check,
        dir,
        task,
        browser ?? own,
        shots,
      )
  }
  await Promise.all(Array.from({ length: parallel }, worker))
  // Alone and once more: a busy computer must not fail a panel.
  for (const [index, check] of task.checks.entries())
    if (!graded[index].pass)
      graded[index] = await runCheck(check, dir, task, browser ?? own, shots)
  await own?.close()
  return [...results, ...graded]
}

async function runCheck({ id, label, run }, dir, task, browser, shots) {
  const api = await serve(join(dir, 'dist'), task.locale)
  const contexts = []
  const visitor = async (url) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      locale: task.locale === 'fa' ? 'fa-IR' : 'en-US',
      timezoneId: 'UTC',
    })
    // The panel on its own: a slow font from elsewhere says nothing about it.
    await context.route(
      (address) => !['127.0.0.1', 'localhost', ''].includes(address.hostname),
      (route) => route.abort(),
    )
    contexts.push(context)
    const page = await context.newPage()
    page.setDefaultTimeout(6000)
    if (url) await page.goto(url)
    return page
  }
  const page = await visitor()
  let timer
  try {
    await Promise.race([
      run({ page, api, open: () => page.goto(api.url), visitor }),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error('The check took longer than 45 s.')),
          45_000,
        )
      }),
    ])
    return { id, label, pass: true }
  } catch (error) {
    if (shots) {
      mkdirSync(shots, { recursive: true })
      await contexts
        .at(-1)
        .pages()[0]
        ?.screenshot({ path: join(shots, `${id}.png`) })
        .catch(() => {})
    }
    return {
      id,
      label,
      pass: false,
      error: stripVTControlCharacters(String(error.message)).slice(0, 1200),
    }
  } finally {
    clearTimeout(timer)
    await Promise.all(contexts.map((context) => context.close()))
    await api.close()
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, id] = process.argv.slice(2)
  const shots = join(dir, '.shots')
  const results = await grade(dir, await loadTask(id), { shots })
  for (const { id: check, pass, error } of results)
    console.log(
      `${pass ? 'PASS' : 'FAIL'}  ${check}${error ? `\n      ${error.replaceAll('\n', '\n      ')}` : ''}`,
    )
  console.log(
    `${results.filter((r) => r.pass).length}/${results.length}; screenshots of failures: ${shots}`,
  )
}
