// What every page of the site says about itself in <head>, for search engines and AI crawlers.
// Used by docs.mjs (the docs) and prerender.mjs (the landing pages).

/** The address the site is published at. Change it here when it gets its own domain. */
export const SITE_URL = 'https://bonyad-landing.vercel.app'
export const GITHUB_URL = 'https://github.com/mahtifarahani/Bonyad'

export const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

export const WEBSITE = {
  '@type': 'WebSite',
  '@id': SITE_URL + '/#website',
  name: 'Bonyad',
  alternateName: 'بنیاد',
  url: SITE_URL + '/',
}

/**
 * `alternates` is the same page in every language ([code, path]); the English address is
 * also x-default, because it opens in the visitor's own language. `markdown` is the path of
 * the page's version for language models.
 */
export function headTags({
  path,
  title,
  description,
  type,
  alternates,
  markdown,
  jsonLd,
  noindex = false,
}) {
  const url = SITE_URL + path
  const english = alternates.find(([code]) => code === 'en')[1]
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    ...(noindex ? ['<meta name="robots" content="noindex">'] : []),
    `<link rel="canonical" href="${url}">`,
    ...[...alternates, ['x-default', english]].map(
      ([code, href]) =>
        `<link rel="alternate" hreflang="${code}" href="${SITE_URL}${href}">`,
    ),
    `<link vite-ignore rel="alternate" type="text/markdown" href="${markdown}">`,
    ...Object.entries({
      'og:site_name': 'Bonyad',
      'og:type': type,
      'og:url': url,
      'og:title': title,
      'og:description': description,
      'og:image': SITE_URL + '/og.png',
    }).map(
      ([property, content]) =>
        `<meta property="${property}" content="${escape(content)}">`,
    ),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': jsonLd,
    }).replaceAll('<', '\\u003c')}</script>`,
  ].join('\n')
}
