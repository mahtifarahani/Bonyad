// Compiles dist/styles.css: what <UiView> needs on a page without Bonyad's own styles.
//
// Tailwind puts its rules in cascade layers, and any rule outside a layer beats them. A chat widget
// often resets everything inside it that way (`.widget * { padding: 0 }`), which would flatten every
// card. So the layers are taken off and every rule goes under .bonyad-view: strong enough inside the
// view, and unable to touch the page around it.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import postcss, { comment, parse } from 'postcss'
import parser from 'postcss-selector-parser'
import { build } from 'vite'

const ROOT = '.bonyad-view'
const pkg = join(dirname(fileURLToPath(import.meta.url)), '..')
const ui = join(pkg, '../ui/src')

/** The components a view draws. Their classes are all that is compiled. */
const COMPONENTS = [
  'ui/alert',
  'ui/badge',
  'ui/button',
  'ui/card',
  'ui/skeleton',
  'ui/table',
  'bonyad/chart',
]

async function compile() {
  const dir = mkdtempSync(join(pkg, 'node_modules/.css-'))
  try {
    const from = (path) => relative(dir, path)
    const globals = readFileSync(join(ui, 'styles/globals.css'), 'utf8')
      .replace('@import "tailwindcss";', "@import 'tailwindcss' source(none);")
      // A view has no opening or closing part to animate.
      .replace('@import "tw-animate-css";', '')
      .replace('./shadcn.css', from(join(ui, 'styles/shadcn.css')))
    writeFileSync(join(dir, 'globals.css'), globals)
    writeFileSync(
      join(dir, 'index.css'),
      [
        "@import './globals.css';",
        `@import '${from(join(ui, 'styles/theme.css'))}';`,
        `@import '${from(join(ui, 'styles/surfaces.css'))}';`,
        ...COMPONENTS.map(
          (name) => `@source '${from(join(ui, `components/${name}.tsx`))}';`,
        ),
        `@source '${from(join(pkg, 'src/view/*-*.tsx'))}';`,
        `@source not '${from(join(pkg, 'src/view/*.test.tsx'))}';`,
      ].join('\n'),
    )
    const { output } = await build({
      root: dir,
      configFile: false,
      logLevel: 'error',
      plugins: [tailwindcss()],
      build: {
        write: false,
        minify: false,
        cssMinify: false,
        rollupOptions: { input: join(dir, 'index.css') },
      },
    })
    return String(output.find((file) => file.fileName.endsWith('.css')).source)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/** `html`, `:root` and `body` are the view itself; `.dark` may be on the page or on the view. */
const scopeSelector = parser((selectors) => {
  selectors.each((selector) => {
    const darkOutside =
      selector.first?.type === 'class' && selector.first.value === 'dark'
    if (darkOutside) {
      const rest = selector.clone()
      rest.first.remove()
      const text = rest.toString().trim()
      const inView = text ? `${ROOT}.dark ${text}` : `${ROOT}.dark`
      const onPage = text ? `.dark ${ROOT} ${text}` : `.dark ${ROOT}`
      selector.replaceWith(
        parser().astSync(inView).first,
        parser().astSync(onPage).first,
      )
      return
    }
    let isRoot = false
    selector.walk((node) => {
      const name = node.value?.toLowerCase()
      if (
        (node.type === 'tag' && (name === 'html' || name === 'body')) ||
        (node.type === 'pseudo' &&
          (name === ':root' || name === ':host') &&
          !node.nodes?.length)
      ) {
        node.replaceWith(parser.className({ value: ROOT.slice(1) }))
        isRoot = true
      }
    })
    // `[lang]` and `:lang(fa)` alone carry the font and the type scale: the view has a lang.
    const text = selector.toString().trim()
    const isLang = /^(\[lang\])?(:lang\([^)]*\))?$/.test(text)
    if (isLang) selector.replaceWith(parser().astSync(`${ROOT}${text}`).first)
    else if (!isRoot)
      selector.replaceWith(parser().astSync(`${ROOT} ${text}`).first)
  })
})

const scope = {
  postcssPlugin: 'scope',
  AtRule: {
    layer(rule) {
      if (rule.nodes) rule.replaceWith(rule.nodes)
      else rule.remove()
    },
    // The page's own font, or the app's: the view brings none.
    'font-face': (rule) => rule.remove(),
  },
  OnceExit(root) {
    root.walkRules((rule) => {
      const inside = rule.parent
      if (inside.type === 'atrule' && /keyframes$/.test(inside.name)) return
      // A nested rule is under its parent, which has the scope.
      if (inside.type === 'rule') return
      const scoped = scopeSelector.processSync(rule.selector)
      rule.selector = [...new Set(parser().astSync(scoped).map(String))].join()
    })
    // `body` paints the page; a view lies on whatever is under it.
    root.append(`${ROOT} { background-color: transparent; }`)
    root.walkComments((item) => item.remove())
    root.prepend(
      comment({
        text: ' @bonyad/agent: everything is under .bonyad-view ',
      }),
    )
  },
}

const css = await compile()
const { css: scoped } = await postcss([scope]).process(css, { from: undefined })

// Every rule must be under the view, or it could restyle the page it lands on.
const loose = []
parse(scoped).walkRules((rule) => {
  if (rule.parent.type === 'rule' || /keyframes$/.test(rule.parent.name ?? ''))
    return
  for (const selector of rule.selectors)
    if (!selector.includes(ROOT)) loose.push(selector)
})
if (loose.length) throw new Error(`not under ${ROOT}: ${loose.join(', ')}`)

writeFileSync(join(pkg, 'dist/styles.css'), scoped)
console.log(`dist/styles.css: ${(scoped.length / 1024).toFixed(0)} KB`)
