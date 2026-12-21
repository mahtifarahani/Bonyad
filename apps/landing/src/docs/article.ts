import type { TOCItemType } from 'fumadocs-core/toc'

function readArticle(doc: Document, path: string) {
  const title = doc.querySelector('h1')
  const body = doc.getElementById('content')
  const toc = doc.getElementById('toc')
  if (!title || !body || !toc) throw new Error('Missing article: ' + path)
  return {
    path,
    title: title.textContent,
    description:
      doc.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ??
      '',
    body: body.innerHTML,
    toc: JSON.parse(toc.textContent!) as TOCItemType[],
  }
}

// Reuse the article delivered on direct visits. Later navigations fetch the
// same static pages so deep links and the JS client use identical content.
const normalize = (pathname: string) =>
  pathname.replace(/(\/index\.html|\/)$/, '')
const initial = document.getElementById('content')
  ? readArticle(document, normalize(location.pathname))
  : undefined

export async function loadArticle(pathname: string, signal: AbortSignal) {
  const path = normalize(pathname)
  if (initial?.path === path) return initial
  const response = await fetch(path, { signal })
  if (!response.ok) throw new Error('Failed to load ' + path)
  const doc = new DOMParser().parseFromString(
    await response.text(),
    'text/html',
  )
  return readArticle(doc, path)
}
