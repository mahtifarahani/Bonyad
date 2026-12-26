#!/usr/bin/env node
// Photographs what the agents built, and measures what a person would notice: does it fit a phone, and
// what does axe say about it?
//
//   node look.mjs [--pilot] [--only text] [--again]     into BENCH_DIR/looks/<run>/, after `run.mjs grade`
//
// Every run is photographed the same way: the first run of each model is what the page and the jury
// (`jury.mjs`) see, so nobody picks the pretty ones.
import { execFile } from 'node:child_process'
import {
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

import { loadTask } from './grade.mjs'
import { workspaceAt } from './run.mjs'
import { serve } from './server.mjs'
import { benchDir } from './starters.mjs'
import { openNew, openSection } from './tasks/ui.mjs'

const exec = promisify(execFile)
const axe = readFileSync(
  new URL(import.meta.resolve('axe-core/axe.min.js')),
  'utf8',
)

const sections = {
  customers: /^customers$/i,
  orders: /\borders\b/i,
  persian: /مشتری/,
}

const settle = async (page) => {
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.waitForTimeout(700)
  // Refine's starter asks for a GitHub star above every page. Nobody ships that, so it isn't judged.
  await page.evaluate(() => {
    let banner = [...document.querySelectorAll('body *')].findLast((el) =>
      /giving it a star on GitHub/i.test(el.textContent),
    )
    // The strip around the text too: up to the last box that is only the banner.
    while (banner && banner.parentElement.offsetHeight < 80)
      banner = banner.parentElement
    if (banner) banner.style.display = 'none'
  })
}

// How far something on the page has to be pushed sideways to read all of it: the page itself, or a
// table in a box that scrolls.
const sideways = (page) =>
  page.evaluate(() =>
    Math.max(
      document.documentElement.scrollWidth - innerWidth,
      ...[...document.querySelectorAll('body *')]
        .filter(
          (el) =>
            /auto|scroll/.test(getComputedStyle(el).overflowX) &&
            el.querySelector('table, [role=table], [role=grid]'),
        )
        .map((el) => el.scrollWidth - el.clientWidth),
    ),
  )

// The jury must not read whose panel it is.
const hideNames = (page) =>
  page.evaluate(() => {
    const names =
      /bonyad|بنیاد|ravand|refine(?: project)?|react[- ]?admin|shadcn(?:\/ui)?|ant design|vite[- ]app/gi
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walk.nextNode())
      if (names.test(walk.currentNode.data))
        walk.currentNode.data = walk.currentNode.data.replace(names, 'Panel')
  })

const violations = async (page) => {
  await page.evaluate(axe)
  const { violations: found } = await page.evaluate(() =>
    globalThis.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    }),
  )
  return found.map(({ id, impact, nodes }) => ({
    id,
    impact,
    nodes: nodes.length,
  }))
}

async function look(browser, { name, dir, task, tag }) {
  const out = join(benchDir, 'looks', name)
  const work = join(benchDir, 'grading', `look-${name}`)
  rmSync(out, { recursive: true, force: true })
  rmSync(work, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  mkdirSync(join(benchDir, 'grading'), { recursive: true })
  const { locale } = await loadTask(task)
  const result = { name }
  let api
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    locale: locale === 'fa' ? 'fa-IR' : 'en-US',
    timezoneId: 'UTC',
  })
  try {
    if (tag) await workspaceAt(dir, tag, work)
    else await exec('cp', ['-Rc', dir, work])
    await exec('npx', ['vite', 'build'], { cwd: work, timeout: 120_000 })
    api = await serve(join(work, 'dist'), locale)
    const page = await context.newPage()
    page.setDefaultTimeout(6000)
    page.setDefaultNavigationTimeout(20_000)
    const shoot = async (id) => {
      await settle(page)
      await page.mouse.move(0, 0)
      await page.screenshot({ path: join(out, `${id}.png`) })
      await hideNames(page)
      await page.screenshot({ path: join(out, `${id}-blind.png`) })
    }

    await page.goto(api.url, { waitUntil: 'commit' })
    await settle(page)
    // Some panels take seconds to appear, and react-admin remembers its menu closed on some screens.
    for (let tries = 0; ; tries++) {
      const opened = await openSection(page, sections[task]).then(
        () => true,
        () => false,
      )
      if (opened) break
      if (tries === 8) throw new Error('The section could not be opened.')
      await page
        .locator('.RaAppBar-menuButton')
        .click({ timeout: 300 })
        .catch(() => {})
      await page.waitForTimeout(1000)
    }
    const rowText = new RegExp(
      task === 'orders'
        ? 'SO-20\\d\\d'
        : api.db.customers.map(({ name: person }) => person).join('|'),
    )
    const row = page.getByText(rowText).filter({ visible: true }).first()
    await row.waitFor({ timeout: 12_000 })
    const listUrl = page.url()
    await settle(page)
    result.axeList = await violations(page)
    await shoot('list')

    await page.goto(listUrl, { waitUntil: 'commit' })
    await row.waitFor()
    if (task === 'orders') {
      const before = page.url()
      await row.click()
      await settle(page)
      // Otherwise the row has a button for it, with or without a name.
      if (page.url() === before)
        await page
          .getByRole('row')
          .filter({ hasText: rowText })
          .first()
          .locator('a, button')
          .last()
          .click()
    } else
      await openNew(page, task === 'persian' ? /جدید|افزودن|ایجاد/ : undefined)
    await settle(page)
    result.axeSecond = await violations(page)
    await shoot('second')

    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(listUrl, { waitUntil: 'commit' })
    await row.waitFor({ state: 'attached' })
    await settle(page)
    result.sideways = await sideways(page)
    await shoot('phone')
  } catch (error) {
    result.error = String(error.message).slice(0, 400)
  } finally {
    await context.close()
    await api?.close()
    rmSync(work, { recursive: true, force: true })
  }
  writeFileSync(join(out, 'look.json'), `${JSON.stringify(result, null, 2)}\n`)
  const count = (list) => list?.reduce((n, v) => n + v.nodes, 0) ?? '-'
  console.log(
    `${name}  axe ${count(result.axeList)}+${count(result.axeSecond)}  phone +${result.sideways ?? '-'}px  ${result.error ?? ''}`,
  )
}

function jobs(pilot) {
  if (pilot)
    return readdirSync(join(benchDir, 'pilot'))
      .filter((name) => !/\.(txt|sb)$/.test(name))
      .map((name) => ({
        name: `pilot-${name}`,
        dir: join(benchDir, 'pilot', name),
        task: name.split('-').at(-2),
      }))
  return readdirSync(join(benchDir, 'state')).map((file) => {
    const state = JSON.parse(readFileSync(join(benchDir, 'state', file)))
    const name = file.replace('.json', '')
    return {
      name,
      dir: join(benchDir, 'runs', name),
      task: state.task,
      tag: `prompt-${state.rounds.length}`,
    }
  })
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv
  const all = args.includes('--again')
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : ''
  const queue = jobs(process.argv.includes('--pilot')).filter(
    ({ name }) =>
      name.includes(only) &&
      (all || !existsSync(join(benchDir, 'looks', name, 'look.json'))),
  )
  const browser = await chromium.launch()
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (let job = queue.shift(); job; job = queue.shift())
        await look(browser, job)
    }),
  )
  await browser.close()
}
