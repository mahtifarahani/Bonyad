// Writes the landing pages as finished HTML after `vite build`: one file per page and
// language (dist/index.html, dist/fa/index.html, dist/fa/sketch/index.html). Most AI
// crawlers don't run JavaScript, so what is not in this HTML does not exist for them.
// Then the sitemap: these pages and the docs.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { build } from 'vite'

import { GITHUB_URL, headTags, SITE_URL, WEBSITE } from './site.mjs'

const template = readFileSync('dist/index.html', 'utf8')
// A production build of src/prerender.tsx, so it renders what the published site shows.
const outDir = 'node_modules/.prerender'
await build({
  logLevel: 'error',
  ssr: { noExternal: true },
  build: { ssr: 'src/prerender.tsx', outDir, copyPublicDir: false },
})
const { renderPages } = await import(resolve(outDir, 'prerender.js'))
const replaceOnce = (html, pattern, text) => {
  if (!pattern.test(html)) throw new Error(`index.html has no ${pattern}`)
  return html.replace(pattern, () => text)
}

const pages = await renderPages()
const languages = [...new Set(pages.map(({ locale }) => locale))]
for (const page of pages) {
  if (!page.html.includes('<h1'))
    throw new Error(`${page.path} was rendered without its content`)
  const url = SITE_URL + page.path
  const jsonLd = [
    { ...WEBSITE, inLanguage: languages },
    {
      '@type': 'SoftwareSourceCode',
      '@id': SITE_URL + '/#software',
      name: 'Bonyad',
      description: page.siteDescription,
      url: SITE_URL + '/',
      codeRepository: GITHUB_URL,
      programmingLanguage: 'TypeScript',
      runtimePlatform: 'React 19',
      license: 'https://opensource.org/license/mit',
      sameAs: [
        GITHUB_URL,
        ...['ui', 'ravand', 'ui-mcp', 'ravand-mcp'].map(
          (name) => 'https://www.npmjs.com/package/@bonyad/' + name,
        ),
      ],
    },
    {
      '@type': page.faq ? 'FAQPage' : 'WebPage',
      '@id': url,
      url,
      name: page.title,
      description: page.description,
      inLanguage: page.locale,
      isPartOf: { '@id': WEBSITE['@id'] },
      about: { '@id': SITE_URL + '/#software' },
      mainEntity: page.faq?.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ]
  let html = replaceOnce(
    template,
    /<html[^>]*>/,
    `<html lang="${page.locale}" dir="${page.dir}">`,
  )
  html = replaceOnce(
    html,
    /<!-- page head -->[\s\S]*<!-- \/page head -->/,
    headTags({
      path: page.path,
      title: page.title,
      description: page.description,
      type: 'website',
      alternates: page.alternates,
      markdown: page.markdown,
      noindex: page.noindex,
      jsonLd,
    }),
  )
  html = replaceOnce(
    html,
    /<div id="root"><\/div>/,
    `<div id="root" data-prerendered="${page.path}">${page.html}</div>`,
  )
  const dir = 'dist' + page.path
  mkdirSync(dir, { recursive: true })
  writeFileSync(dir + '/index.html', html)
}
const docs = readdirSync('src/docs/generated').flatMap(
  (file) =>
    JSON.parse(readFileSync('src/docs/generated/' + file, 'utf8')).pages,
)
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
  ...pages.filter((page) => !page.noindex).map(({ path }) => path),
  ...docs.map(({ url }) => url),
]
  .map((path) => `<url><loc>${SITE_URL}${path}</loc></url>`)
  .join('\n')}
</urlset>
`,
)
console.log(`Prerendered ${pages.length} landing pages`)
