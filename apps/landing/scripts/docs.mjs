// Build a standalone HTML entry for every guide and public package reference.
// The same renderers feed the MCP servers, so examples follow source changes.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Marked } from 'marked'
import { createHighlighter } from 'shiki'
import { buildUiManifest } from '../../../tooling/knowledge/ui.mjs'
import { buildRavandManifest } from '../../../tooling/knowledge/ravand.mjs'
import { renderUi, renderRavand } from '../../../tooling/knowledge/render.mjs'

const root = resolve(import.meta.dirname, '../../..')
const uiManifest = buildUiManifest(root)
const ravandManifest = buildRavandManifest(root)
const ui = renderUi(uiManifest).docs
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
const pages = []
function add(group, slug, source, label) {
  const [heading, ...lines] = source.trim().split('\n')
  const title =
    label ?? heading.replace(/^# (Recipe: )?/, '').replaceAll('`', '')
  const url = slug ? '/docs/' + slug : '/docs'
  const body = lines.join('\n').trim()
  pages.push({ group, title, url, body })
}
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
]) {
  const group = ['panel', 'lists', 'forms', 'agents'].includes(slug)
    ? 'Build a panel'
    : 'Getting started'
  add(
    group,
    slug === 'index' ? '' : slug,
    readFileSync('content/' + slug + '.md', 'utf8'),
  )
}
for (const [file, source] of Object.entries(ravand)) {
  const slug = file.slice(0, -3)
  const recipe = slug.startsWith('recipes/')
  const label =
    { staticData: 'Route metadata', fields: 'Form fields' }[slug] ??
    slug[0].toUpperCase() + slug.slice(1)
  add(
    recipe ? 'Recipes' : 'Ravand API',
    recipe ? slug : 'ravand/' + slug,
    source.replaceAll(/\]\(recipes\/([\w-]+)\.md\)/g, '](/docs/recipes/$1)'),
    recipe ? undefined : label,
  )
}
for (const file of Object.keys(ui).sort()) {
  if (file.endsWith('.examples.md')) continue
  const slug = file.slice(0, -3)
  const examples = ui[slug + '.examples.md']
  let source = ui[file]
    .replace(
      /^- (All shadcn examples|Storybook stor(?:y|ies)|Kind): .*\n/gm,
      '',
    )
    .replace(/ \(more in `.*?\.examples.md`\)/g, '')
    .replace(
      "see @bonyad/ravand's `fields.md`",
      'see [form fields](/docs/ravand/fields)',
    )
  if (slug === 'theme') source = source.replaceAll(/,\n +'/g, ", '")
  if (examples)
    source +=
      '\n\n## More examples\n\n' +
      examples.slice(examples.indexOf('## Imports')).replace(/^## /gm, '### ')
  add(
    'UI reference',
    'ui/' + slug,
    source,
    slug === 'persian' ? 'Persian helpers' : undefined,
  )
}
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const search = []
for (const { title, url, body, group } of pages) {
  const toc = []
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
        const anchor = toc.some((item) => item.url === '#' + id)
          ? id + '-' + toc.length
          : id
        toc.push({ title: text.replaceAll('`', ''), url: '#' + anchor, depth })
        return (
          '<h' +
          depth +
          ' id="' +
          anchor +
          '"><a href="#' +
          anchor +
          '">' +
          this.parser.parseInline(tokens) +
          '</a></h' +
          depth +
          '>'
        )
      },
      code({ text, lang }) {
        const syntax = lang?.split(' ')[0] ?? 'text'
        const html = highlighter.codeToHtml(text, {
          lang: highlighter.getLoadedLanguages().includes(syntax)
            ? syntax
            : 'text',
          themes: { light: 'github-light', dark: 'github-dark' },
          defaultColor: false,
        })
        return (
          '<div class="snippet"><div class="toolbar">' +
          escape(syntax) +
          '<button type="button" aria-label="Copy code">Copy</button></div>' +
          html +
          '</div>'
        )
      },
    },
  })
  const html = parser.parse(body, { async: false })
  for (const [, link] of html.matchAll(/href="(\/docs[^"#]*)/g)) {
    if (!pages.some((page) => page.url === link))
      throw new Error(url + ' links to missing ' + link)
  }
  const dir = '.' + url
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    dir + '/index.html',
    `<!doctype html>
<html lang="en" class="dark" dir="ltr"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/favicon.svg"><title>${escape(title)} · Bonyad Docs</title>
<meta name="description" content="${escape(body.split('\n\n')[0].replaceAll('`', '').slice(0, 180))}">
</head><body><div id="root"><article class="static-article"><h1 class="text-[1.75em] font-semibold">${escape(title)}</h1><div id="content" class="prose">${html}</div></article></div>
<script id="toc" type="application/json">${JSON.stringify(toc).replaceAll('<', '\\u003c')}</script>
<script type="module" src="/src/main.tsx"></script></body></html>`,
  )
  search.push({
    group,
    title,
    url,
    keywords: [...new Set(body.toLowerCase().match(/[\p{L}\p{N}_-]+/gu))].join(
      ' ',
    ),
  })
}
writeFileSync('src/docs/generated.json', JSON.stringify(search))
console.log('Built ' + pages.length + ' documentation pages')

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
for (const file of [
  'OrderForm.tsx',
  'DeliveryDate.tsx',
  'DesignExample.tsx',
  '.mcp.json',
]) {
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
