import { Card, CardDescription, CardHeader, CardTitle } from '@bonyad/ui/card'
import { Link } from '@tanstack/react-router'

import { PageHeader } from '../components/PageHeader'
import { wikiArticles } from '../content/wiki'

export function WikiPage() {
  const groups = ['Packages', 'Guidelines'] as const
  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="Wiki">
        The package guides and the repository&apos;s guidelines, rendered from
        the files themselves.
      </PageHeader>
      {groups.map((group) => (
        <section
          key={group}
          aria-labelledby={`wiki-${group}`}
          className="flex flex-col gap-4"
        >
          <h2 id={`wiki-${group}`} className="text-xl font-semibold">
            {group}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wikiArticles
              .filter((article) => article.group === group)
              .map((article) => (
                <Link
                  key={article.slug}
                  to="/wiki/$slug"
                  params={{ slug: article.slug }}
                  className="group"
                >
                  <Card
                    size="sm"
                    className="h-full transition-colors group-hover:border-primary"
                  >
                    <CardHeader>
                      <CardTitle>{article.title}</CardTitle>
                      <CardDescription>{article.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}
