import { useEffect } from 'react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@bonyad/ui/breadcrumb'
import { IconExternalLink } from '@tabler/icons-react'
import { Link, notFound, useParams } from '@tanstack/react-router'

import { Markdown } from '../components/Markdown'
import { getWikiArticle } from '../content/wiki'
import { repoFileUrl } from '../lib/links'

export function WikiArticlePage() {
  const { slug } = useParams({ from: '/wiki/$slug' })
  const article = getWikiArticle(slug)
  if (!article) throw notFound()

  useEffect(() => {
    document.title = `${article.title} · Bonyad`
  }, [article.title])

  return (
    <article className="flex flex-col gap-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to="/wiki" />}>Wiki</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{article.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Markdown>{article.content}</Markdown>
      <a
        href={repoFileUrl(article.path)}
        className="inline-flex items-center gap-1 self-start text-sm text-primary hover:underline"
      >
        View source: {article.path}{' '}
        <IconExternalLink className="size-3.5" aria-hidden />
      </a>
    </article>
  )
}
