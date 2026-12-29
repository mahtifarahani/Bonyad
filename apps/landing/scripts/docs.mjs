// Build a standalone HTML entry for every guide and public package reference.
// The same renderers feed the MCP servers, so examples follow source changes.
// Every page also gets a Markdown copy (public/docs/**.md) and a line in llms.txt.
//
// English is at /docs; every folder in content/ is another language, at /docs/<code>:
// - <slug>.md: a guide, whose `<!-- code N -->` lines take the Nth code block of the
//   English one, so code is written once.
// - reference.json: the reference is generated from the packages' English text; `text` and
//   `patterns` translate it paragraph by paragraph (one without a translation stays
//   English), `ui` holds the site's own words and `intro` opens llms.txt.
//
// `--check <code> [folder]` checks one translation and lists what it lacks, writing nothing.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { Marked } from 'marked'
import { createHighlighter } from 'shiki'
import { buildUiManifest } from '../../../tooling/knowledge/ui.mjs'
import { buildRavandManifest } from '../../../tooling/knowledge/ravand.mjs'
import { renderUi, renderRavand } from '../../../tooling/knowledge/render.mjs'
import { escape, headTags, SITE_URL, WEBSITE } from './site.mjs'

const root = resolve(import.meta.dirname, '../../..')
const checked = process.argv.includes('--check')
  ? process.argv[process.argv.indexOf('--check') + 1]
  : undefined
const contentDir = (lang) =>
  lang === 'en'
    ? 'content'
    : (checked && process.argv[process.argv.indexOf('--check') + 2]) ||
      'content/' + lang
const LANGUAGES = [
  'en',
  ...(checked
    ? [checked]
    : readdirSync('content', { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)),
]
const RTL = ['ar', 'fa']
const examplesPath = 'apps/landing/src/docs/examples'
// The packages' own snippets carry Persian sample copy (AI agents read them too);
// the docs show it in English. Text that explains Persian output stays as it is.
const SAMPLE_TEXT = [
  ['پیوند با render', 'Link with render'],
  ['پیشرفت', 'Progress'],
  ['عکس', 'Photo'],
  ['نمایش', 'View'],
  ['فهرست', 'List'],
  ['شبکه', 'Grid'],
  ['داشبورد', 'Dashboard'],
  ['سفارش‌ها', 'Orders'],
  ['مشتری‌ها', 'Customers'],
  ['خانه', 'Home'],
  ['>۳<', '>3<'],
  ['>۴<', '>4<'],
  ['فروش ماهانه', 'Monthly sales'],
  ['فروش هر شعبه', 'Sales per branch'],
  ['بازدید ماهانه', 'Monthly visits'],
  ['تهران', 'London'],
  ['شیراز', 'Paris'],
  ["'وب'", "'Web'"],
  ["'اپ'", "'App'"],
  ['} م`', '}M`'],
  ['بازهٔ تاریخ', 'Date range'],
  ['تاریخ ثبت', 'Created'],
  ['تاریخ تحویل', 'Delivery date'],
  ['تاریخ تولد', 'Date of birth'],
  ['روز رزرو', 'Booking day'],
  ['فاکتور', 'Invoice'],
  ['پرداخت‌شده', 'Paid'],
  ['تأیید درخواست', 'Approve request'],
  ['بررسی دوباره', 'Review again'],
]
function inEnglish(value) {
  if (typeof value === 'string')
    return SAMPLE_TEXT.reduce(
      (text, [fa, en]) => text.replaceAll(fa, en),
      value,
    )
  if (Array.isArray(value)) return value.map(inEnglish)
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        inEnglish(key),
        inEnglish(item),
      ]),
    )
  return value
}
const fullManifest = buildUiManifest(root, { examplesPath })
const uiManifest = {
  ...fullManifest,
  components: inEnglish(fullManifest.components),
  theme: inEnglish(fullManifest.theme),
}
const ravandManifest = buildRavandManifest(root)
const ravand = renderRavand(ravandManifest).docs
const highlighter = await createHighlighter({
  themes: ['github-dark', 'github-light'],
  langs: [
    'typescript',
    'tsx',
    'javascript',
    'jsx',
    'css',
    'html',
    'json',
    'bash',
    'diff',
    'yaml',
  ],
})
// shadcn's examples and our demos: English in every language but Persian, whose examples
// are Storybook's.
const SAMPLES = {
  en: {
    manifest: uiManifest,
    examples: resolve(root, examplesPath),
    demos: resolve(import.meta.dirname, '../src/docs/demos'),
  },
  fa: {
    manifest: buildUiManifest(root),
    examples: resolve(root, 'apps/storybook/src/examples'),
    demos: resolve(import.meta.dirname, '../src/docs/demos.fa'),
  },
}
// The Jalali calendar's demos are Persian already.
const samples = (lang) => SAMPLES[lang] ?? SAMPLES.en
const demoFile = (lang, component, name = '') =>
  [samples(lang).demos, SAMPLES.en.demos]
    .map((dir) => join(dir, component, name))
    .find((path) => existsSync(path))
const exampleFnsCache = new Map()
function exampleFunctions(lang, component) {
  const file = join(samples(lang).examples, `${component}-example.tsx`)
  if (exampleFnsCache.has(file)) return exampleFnsCache.get(file)
  const fns = existsSync(file)
    ? new Set(
        [
          ...readFileSync(file, 'utf8').matchAll(
            /^(?:export\s+default\s+)?function\s+(\w+)/gm,
          ),
        ].map((match) => match[1]),
      )
    : null
  exampleFnsCache.set(file, fns)
  return fns
}
const demoTitle = (slug) =>
  slug
    .split('-')
    .map((word, index) =>
      index === 0 ? word[0].toUpperCase() + word.slice(1) : word,
    )
    .join(' ')
function addUiPages(lang) {
  const ui = renderUi(samples(lang).manifest).docs
  const uiComponents = new Map(
    samples(lang).manifest.components.map((component) => [
      component.name,
      component,
    ]),
  )

  for (const file of Object.keys(ui).sort()) {
    if (file.endsWith('.examples.md')) continue
    const slug = file.slice(0, -3)
    const component = uiComponents.get(slug)
    const fns = component ? exampleFunctions(lang, slug) : null
    let source = ui[file].replace(/^- More examples: .*\n/gm, '')

    // Hand-written demos: apps/landing/src/docs/demos/<component>/<slug>.tsx
    const componentDemosDir = demoFile(lang, slug)
    if (component && componentDemosDir) {
      const demoFiles = readdirSync(componentDemosDir)
        .filter((name) => name.endsWith('.tsx'))
        .sort((a, b) =>
          a === 'basic.tsx' ? -1 : b === 'basic.tsx' ? 1 : a.localeCompare(b),
        )
      if (demoFiles.length) {
        const previewBlock = [
          '## Preview',
          '',
          ...demoFiles.flatMap((name) => {
            const demoSlug = name.slice(0, -4)
            const code = readFileSync(
              join(componentDemosDir, name),
              'utf8',
            ).trimEnd()
            return [
              `### ${demoTitle(demoSlug)}`,
              '',
              `\`\`\`tsx preview=${slug}:demo:${demoSlug}`,
              code,
              '```',
              '',
            ]
          }),
        ]
          .join('\n')
          .trimEnd()
        const firstHeading = source.search(/^## /m)
        source =
          firstHeading === -1
            ? source.trimEnd() + '\n\n' + previewBlock
            : source.slice(0, firstHeading) +
              previewBlock +
              '\n\n' +
              source.slice(firstHeading)
      }
    }

    // Main "## Example": emit marker when its last top-level function is in the example file.
    let mainExampleFn
    if (component?.compactExample && fns) {
      const compactFns = [
        ...component.compactExample.matchAll(/^function (\w+)/gm),
      ]
      const lastFn = compactFns.at(-1)?.[1]
      if (lastFn && fns.has(lastFn)) {
        mainExampleFn = lastFn
        const updated = source.replace(
          /(^## Example\n\n```tsx)\n/m,
          `$1 preview=${slug}:${mainExampleFn}\n`,
        )
        if (updated === source) {
          throw new Error(
            `Could not attach preview marker to ## Example in ${slug}`,
          )
        }
        source = updated
      }
    }

    // "## More examples": omit the section already shown in "## Example".
    if (component?.exampleSections) {
      const remaining = Object.entries(component.exampleSections).filter(
        ([, code]) => {
          const fn = /function (\w+)/.exec(code)?.[1]
          return !(mainExampleFn && fn === mainExampleFn)
        },
      )
      if (remaining.length) {
        const more = ['## More examples', '']
        if (component.exampleImports?.length) {
          more.push(
            '### Imports',
            '',
            '```tsx',
            component.exampleImports.join('\n').trimEnd(),
            '```',
            '',
          )
        }
        for (const [sectionTitle, code] of remaining) {
          const fn = /function (\w+)/.exec(code)?.[1]
          if (!fn) {
            throw new Error(
              `No function declaration found in example section "${sectionTitle}" of ${slug}`,
            )
          }
          if (!fns?.has(fn)) {
            throw new Error(
              `Example function "${fn}" (section "${sectionTitle}") not found in ${slug}-example.tsx`,
            )
          }
          more.push(
            `### ${sectionTitle}`,
            '',
            `\`\`\`tsx preview=${slug}:${fn}`,
            code.trimEnd(),
            '```',
            '',
          )
        }
        if (component.exampleHelpers?.length) {
          more.push(
            '### Shared data and helpers',
            '',
            '```tsx',
            component.exampleHelpers.join('\n\n').trimEnd(),
            '```',
            '',
          )
        }
        source = source.trimEnd() + '\n\n' + more.join('\n').trimEnd()
      }
    }

    add(
      lang,
      'ui',
      'ui/' + slug,
      translate(lang, source)
        .replace(
          "see @bonyad/ravand's `fields.md`",
          'see [form fields](/docs/ravand/fields)',
        )
        .replace(/`(theme(?:-tokens)?)\.md`/g, '[`$1`](/docs/ui/$1)'),
      slug === 'persian' ? 'Persian helpers' : undefined,
      component && ui[file].split('\n')[0],
    )
  }
}

const GROUPS = {
  start: 'Getting started',
  panel: 'Build a panel',
  ravand: 'Ravand API',
  recipes: 'Recipes',
  ui: 'UI reference',
}
const references = Object.fromEntries(
  LANGUAGES.slice(1).map((lang) => [
    lang,
    JSON.parse(readFileSync(contentDir(lang) + '/reference.json', 'utf8')),
  ]),
)
const missing = Object.fromEntries(LANGUAGES.map((lang) => [lang, new Set()]))

function lookup(lang, text) {
  if (lang === 'en') return text
  const key = text.replace(/\s+/g, ' ').trim()
  const reference = references[lang]
  if (reference.text[key]) return reference.text[key]
  for (const [pattern, replacement] of reference.patterns) {
    const match = new RegExp(`^${pattern}$`).exec(key)
    if (match)
      return replacement.replace(/\$(\d)/g, (_, n) => match[Number(n)] ?? '')
  }
  // Names (`Alert Dialog`, `useTheme`, `16:9`) stay as they are.
  if (/[a-z]{3} [a-z]{2}/.test(key.replace(/`[^`]*`/g, '')))
    missing[lang].add(key)
  return text
}

// Translates generated Markdown block by block; code fences stay as they are.
function translate(lang, source) {
  if (lang === 'en') return source
  return source
    .split(/(^```[\s\S]*?^```$)/m)
    .map((part, index) =>
      index % 2
        ? part
        : part
            .split(/(\n{2,}|\n(?=- |\| |#))/)
            .map((block) => {
              const [, lead, mark, text, trail] =
                /^(\s*)(#+ |- )?([\s\S]*?)(\s*)$/.exec(block)
              if (!text) return block
              if (text.startsWith('| '))
                return (
                  lead +
                  text
                    .split(' | ')
                    .map((cell) => {
                      const [, open, inner, close] =
                        /^(\| )?([\s\S]*?)( \|)?$/.exec(cell)
                      return (open ?? '') + lookup(lang, inner) + (close ?? '')
                    })
                    .join(' | ') +
                  trail
                )
              return lead + (mark ?? '') + lookup(lang, text) + trail
            })
            .join(''),
    )
    .join('')
}

const pages = []
const pageUrl = (lang, slug) =>
  '/docs' + (lang === 'en' ? '' : '/' + lang) + (slug && '/' + slug)
// `name` is a heading that is the same in every language (a component's).
function add(lang, group, slug, source, label, name) {
  const [translated, ...lines] = source.trim().split('\n')
  const heading = name ?? translated
  const title = label
    ? lookup(lang, label)
    : heading.replace(/^# (Recipe: )?/, '').replaceAll('`', '')
  const base = pageUrl(lang, '')
  const url = pageUrl(lang, slug)
  let body = lines.join('\n').trim()
  if (lang !== 'en') body = body.replaceAll(/\]\(\/docs(?=[/)#])/g, `](${base}`)
  pages.push({ lang, group, slug, title, url, body })
}

const CODE_BLOCK = /^```[\s\S]*?^```$/gm
function guide(lang, slug) {
  const english = readFileSync(`content/${slug}.md`, 'utf8')
  if (lang === 'en') return english
  const code = english.match(CODE_BLOCK) ?? []
  const used = new Set()
  const file = `${contentDir(lang)}/${slug}.md`
  const text = readFileSync(file, 'utf8').replace(
    /^<!-- code (\d+) -->$/gm,
    (_, n) => {
      if (!code[n - 1]) throw new Error(`${file}: no code block ${n}`)
      used.add(n)
      return code[n - 1]
    },
  )
  if (used.size !== code.length)
    throw new Error(
      `${file} shows ${used.size} of the ${code.length} code blocks in content/${slug}.md`,
    )
  return text
}

for (const lang of LANGUAGES) {
  for (const slug of [
    'index',
    'start',
    'adoption',
    'styling',
    'persian',
    'accessibility',
    'panel',
    'lists',
    'forms',
    'agents',
  ])
    add(
      lang,
      ['panel', 'lists', 'forms', 'agents'].includes(slug) ? 'panel' : 'start',
      slug === 'index' ? '' : slug,
      guide(lang, slug),
    )
  for (const [file, english] of Object.entries(ravand)) {
    const slug = file.slice(0, -3)
    const recipe = slug.startsWith('recipes/')
    const label = {
      staticData: 'Route metadata',
      fields: 'Form fields',
      'page-ideas': 'Page ideas',
    }[slug]
    add(
      lang,
      recipe ? 'recipes' : 'ravand',
      recipe ? slug : 'ravand/' + slug,
      translate(lang, english).replaceAll(
        /\]\((?:recipes\/)?([\w-]+)\.md\)/g,
        '](/docs/recipes/$1)',
      ),
      recipe ? undefined : (label ?? slug[0].toUpperCase() + slug.slice(1)),
    )
  }
  addUiPages(lang)
}

const copyText = (lang) =>
  references[lang]?.ui ?? { copy: 'Copy', copyLabel: 'Copy code' }
// In a right-to-left page, a block that is still English reads left to right.
const RTL_TEXT = /[\u0600-\u06ff]/
const search = Object.fromEntries(LANGUAGES.map((lang) => [lang, []]))
// Shiki writes both themes' colours on every token; a class per colour pair keeps the
// pages about a third of that size.
const highlighted = new Map()
const colours = new Map()
function highlight(syntax, text) {
  const key = syntax + '\n' + text
  if (!highlighted.has(key))
    highlighted.set(
      key,
      highlighter
        .codeToHtml(text, {
          lang: highlighter.getLoadedLanguages().includes(syntax)
            ? syntax
            : 'text',
          themes: { light: 'github-light', dark: 'github-dark' },
          defaultColor: false,
        })
        .replace(/<span style="([^"]+)">/g, (_, style) => {
          if (!colours.has(style)) colours.set(style, 'c' + colours.size)
          return `<span class="${colours.get(style)}">`
        }),
    )
  return highlighted.get(key)
}
/** The page's first paragraph as plain text, cut at a word: what a search result shows. */
function description(body) {
  const paragraph = body
    .replace(CODE_BLOCK, '')
    .split(/\n{2,}/)
    .find((block) => block.trim() && !/^\s*([-#|<>]|\d+\.)/.test(block))
  const text = (paragraph ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length <= 180
    ? text
    : text.slice(0, 180).replace(/[\s،,;:.]*\S*$/, '') + '…'
}
// Heading ids of the English pages, by slug: every language has the same ones, so a link
// to a section works in all of them.
const headingIds = new Map()
for (const { lang, slug, title, url, body, group } of pages) {
  const toc = []
  const attrs = (text) => {
    const prose = text.replaceAll(/`[^`]*`/g, '')
    return !RTL.includes(lang) ||
      RTL_TEXT.test(prose) ||
      !/[a-z]{2}/i.test(prose)
      ? ''
      : ' dir="ltr" lang="en"'
  }
  const parser = new Marked({
    renderer: {
      html({ text }) {
        return escape(text)
      },
      heading({ text, depth, tokens }) {
        const id =
          text
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, '-')
            .replace(/^-|-$/g, '') || 'section'
        const anchor =
          lang === 'en'
            ? toc.some((item) => item.url === '#' + id)
              ? id + '-' + toc.length
              : id
            : headingIds.get(slug)[toc.length]
        toc.push({ title: text.replaceAll('`', ''), url: '#' + anchor, depth })
        return (
          '<h' +
          depth +
          ' id="' +
          anchor +
          '"' +
          '><a href="#' +
          anchor +
          '">' +
          this.parser.parseInline(tokens) +
          '</a></h' +
          depth +
          '>'
        )
      },
      paragraph({ text, tokens }) {
        return `<p${attrs(text)}>${this.parser.parseInline(tokens)}</p>\n`
      },
      listitem(item) {
        return `<li${attrs(item.text)}>${this.parser.parse(item.tokens)}</li>\n`
      },
      code({ text, lang: info }) {
        const parts = info?.trim().split(/\s+/) ?? []
        const syntax = parts[0] || 'text'
        const previewToken = parts
          .slice(1)
          .find((part) => part.startsWith('preview='))
        let marker = ''
        if (previewToken) {
          const value = previewToken.slice('preview='.length)
          const sep = value.indexOf(':')
          if (sep === -1) {
            throw new Error(
              `Invalid preview marker "${previewToken}" in ${url}`,
            )
          }
          const comp = value.slice(0, sep)
          const ex = value.slice(sep + 1)
          if (ex.startsWith('demo:')) {
            if (!demoFile(lang, comp, `${ex.slice('demo:'.length)}.tsx`)) {
              throw new Error(`Missing demo "${comp}/${ex}" in ${url}`)
            }
          } else {
            const fns = exampleFunctions(lang, comp)
            if (!fns?.has(ex)) {
              throw new Error(
                `Preview marker "${comp}:${ex}" in ${url} does not match a function in ${comp}-example.tsx`,
              )
            }
          }
          marker =
            '<div class="live-preview" data-preview="' +
            escape(comp) +
            '" data-example="' +
            escape(ex) +
            '"></div>'
        }
        const html = highlight(syntax, text)
        return (
          marker +
          '<div class="snippet"><div class="toolbar">' +
          escape(syntax) +
          `<button type="button" aria-label="${copyText(lang).copyLabel}">${copyText(lang).copy}</button></div>` +
          html +
          '</div>'
        )
      },
    },
  })
  const html = parser.parse(body, { async: false })
  const ids = toc.map((item) => item.url.slice(1))
  if (lang === 'en') headingIds.set(slug, ids)
  else if (ids.length !== headingIds.get(slug).length)
    throw new Error(
      `${url} has ${ids.length} headings, its English page ${headingIds.get(slug).length}`,
    )
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g))
    if (!ids.includes(id)) throw new Error(`${url} links to missing #${id}`)
  for (const [, link] of html.matchAll(/href="(\/docs[^"#]*)/g)) {
    if (!pages.some((page) => page.url === link))
      throw new Error(url + ' links to missing ' + link)
  }
  if (checked) continue
  const about = description(body)
  const dir = '.' + url
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    dir + '/index.html',
    `<!doctype html>
<html lang="${lang}" dir="${RTL.includes(lang) ? 'rtl' : 'ltr'}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/favicon.svg">
${headTags({
  path: url,
  title: title + ' · Bonyad Docs',
  description: about,
  type: 'article',
  alternates: LANGUAGES.map((code) => [code, pageUrl(code, slug)]),
  markdown: url + '.md',
  jsonLd: [
    WEBSITE,
    {
      '@type': 'TechArticle',
      '@id': SITE_URL + url,
      url: SITE_URL + url,
      headline: title,
      description: about,
      inLanguage: lang,
      isPartOf: { '@id': WEBSITE['@id'] },
    },
  ],
})}
</head><body><div id="root"><article class="static-article"><h1 class="text-[1.75em] font-semibold">${escape(title)}</h1><div id="content" class="prose">${html}</div></article></div>
<script id="toc" type="application/json">${JSON.stringify(toc).replaceAll('<', '\\u003c')}</script>
<script type="module" src="/src/main.tsx"></script></body></html>`,
  )
  search[lang].push({
    group: lookup(lang, GROUPS[group]),
    title,
    url,
    keywords: [
      ...new Set(
        body
          .replace(/\bpreview=\S+/g, '')
          .toLowerCase()
          .match(/[\p{L}\p{M}\p{N}_-]+/gu),
      ),
    ].join(' '),
  })
}
for (const [lang, texts] of Object.entries(missing))
  if (texts.size)
    console.log(
      `${lang}: ${texts.size} reference paragraphs have no translation (--check ${lang} lists them)`,
    )
if (checked) {
  console.log([...missing[checked]].join('\n'))
  process.exit(missing[checked].size ? 1 : 0)
}
rmSync('src/docs/generated', { recursive: true, force: true })
mkdirSync('src/docs/generated', { recursive: true })
for (const lang of LANGUAGES)
  writeFileSync(
    `src/docs/generated/${lang}.json`,
    JSON.stringify({ ui: references[lang]?.ui, pages: search[lang] }),
  )
writeFileSync(
  'src/docs/code.generated.css',
  [...colours].map(([style, name]) => `.shiki .${name}{${style}}\n`).join(''),
)
console.log('Built ' + pages.length + ' documentation pages')

// The same pages for language models: <page>.md, and llms.txt (an index) and
// llms-full.txt (everything) per language. English is at the root of the site.
rmSync('public/docs', { recursive: true, force: true })
const write = (path, text) => {
  mkdirSync(dirname('public' + path), { recursive: true })
  writeFileSync('public' + path, text)
}
// Whole addresses: a model reads these files away from the site, and cites what it reads.
const absolute = (text) => text.replaceAll(/\]\(\/(?!\/)/g, `](${SITE_URL}/`)
const toMarkdown = (body) =>
  absolute(
    body
      .replace(/^(```\w+) preview=\S+$/gm, '$1')
      .replaceAll(
        /\]\((\/docs(?:\/[\w/-]+)?)(#[^)]*)?\)/g,
        (_, path, hash = '') => `](${path}.md${hash})`,
      ),
  )
const markdown = ({ title, url, body }) =>
  `# ${title}\n\nSource: ${SITE_URL}${url}\n\n${toMarkdown(body)}\n`
const packageJson = (name) =>
  JSON.parse(readFileSync(resolve(root, `packages/${name}/package.json`)))
// The app imports `cn` and `tv` from tailwind-variants, which is no peer: pnpm hides it otherwise.
const panelPeers = [
  'tailwind-variants',
  ...Object.keys(packageJson('ravand').peerDependencies).filter(
    (name) => !['react', 'react-dom', '@bonyad/ui'].includes(name),
  ),
]
// What a model must know to answer "what is Bonyad?" or to start using it, before the index.
const INTRO = `# Bonyad

> UI components (@bonyad/ui: shadcn on UI SDK) and an admin panel layer (@bonyad/ravand: TanStack Router, Query, Table and Form) for React apps in any language, right to left or left to right.

Open source under the MIT license. Current version: ${packageJson('ui').version}, the same for all four packages.

- \`@bonyad/ui\`: shadcn/ui's components on UI SDK as one npm package, with a theme, date pickers, and number and money inputs that follow the language. Use it in any React 19 app with Tailwind CSS v4 (Vite or the Next.js App Router).
- \`@bonyad/ravand\`: completes \`@bonyad/ui\` for admin panels: routes, menus and permissions, URL-driven tables, forms, layouts and dialogs. It sets up TanStack's own APIs and does not hide them. It needs \`@bonyad/ui\` and TanStack Router.
- \`@bonyad/ui-mcp\` and \`@bonyad/ravand-mcp\`: MCP servers that give a coding assistant the components, tested recipes and checks. The app never imports them.

## Install

\`\`\`bash
# A site or app
pnpm add @bonyad/ui @tabler/icons-react tailwind-variants
# An admin panel
pnpm add @bonyad/ui @bonyad/ravand ${panelPeers.join(' ')}
# For a coding assistant (Claude Code shown; other assistants: ${SITE_URL}/docs/agents.md)
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
\`\`\`

## Rules for writing code with it

- Import one component per path, \`@bonyad/ui/button\`. There is no root import. A shadcn/ui example works after changing \`@/components/ui/<name>\` to \`@bonyad/ui/<name>\`.
- It is UI SDK, not Radix: compose with the \`render\` prop, never \`asChild\`.
- Class names: \`cn\` and \`tv\` from \`tailwind-variants\`. Icons: \`@tabler/icons-react\`.
- Language (\`LocaleProvider\`) and direction (\`DirectionProvider\`) are set separately. Use logical classes (\`ms-\`, \`pe-\`, \`text-start\`), never \`ml-\` or \`text-left\`.

## Documentation

Every page of ${SITE_URL}/docs is also Markdown: add \`.md\` to its address. All pages in one file: [llms-full.txt](/llms-full.txt). Other languages: ${LANGUAGES.slice(
  1,
)
  .map((lang) => `[${lang}](/docs/${lang}/llms.txt)`)
  .join(', ')}.`
const summary = (body) => {
  const text = body.split(/\n{2,}/)[0].replace(/\s+/g, ' ')
  return /^([-#|<]|```)/.test(text) ? '' : ': ' + text
}
for (const lang of LANGUAGES) {
  const own = pages.filter((page) => page.lang === lang)
  for (const page of own) write(page.url + '.md', markdown(page))
  const index = Object.entries(GROUPS).map(([group, name]) =>
    [
      `## ${lookup(lang, name)}`,
      '',
      ...own
        .filter((page) => page.group === group)
        .map(({ title, url, body }) => {
          return `- [${title}](${url}.md)${toMarkdown(summary(body))}`
        }),
    ].join('\n'),
  )
  const base = lang === 'en' ? '' : '/docs/' + lang
  write(
    base + '/llms.txt',
    absolute([references[lang]?.intro ?? INTRO, ...index].join('\n\n')) + '\n',
  )
  write(base + '/llms-full.txt', own.map(markdown).join('\n---\n\n'))
}

// The sitemap is written with the landing pages (prerender.mjs).
write(
  '/robots.txt',
  `# Everyone may read everything, AI crawlers included. For language models: ${SITE_URL}/llms.txt
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
)

// Highlight the live examples from their source files using the docs themes.
const agents = pages.find((page) => page.url === '/docs/agents')
const config = agents.body.match(/```json\n([\s\S]+?)\n```/)?.[1]
if (!config) throw new Error('Missing MCP configuration in agents.md')
const counts = {
  components: uiManifest.components.length,
  fields: ravandManifest.fields.length,
  recipes: ravandManifest.recipes.length,
  servers: Object.keys(JSON.parse(config).mcpServers).length,
}
const examples = {}
for (const file of ['OrderForm.tsx', 'DesignExample.tsx', '.mcp.json']) {
  const json = file === '.mcp.json'
  const source = json
    ? config
    : readFileSync('src/components/' + file, 'utf8').trim()
  examples[file] = highlighter.codeToHtml(source, {
    lang: json ? 'json' : 'tsx',
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
  })
}
writeFileSync(
  'src/content/examples.generated.json',
  JSON.stringify({ counts, examples }),
)
