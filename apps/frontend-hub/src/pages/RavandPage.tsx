import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import { IconExternalLink } from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import { CodeBlock } from '../components/CodeBlock'
import { PageHeader } from '../components/PageHeader'
import { recipes } from '../content/recipes'
import { DEMO_URL } from '../lib/links'

export function RavandPage() {
  const demo = DEMO_URL.replace(/\/$/, '')
  return (
    <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
      <nav
        aria-label="Recipes"
        className="lg:sticky lg:top-20 lg:w-56 lg:shrink-0"
      >
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {recipes.map((recipe) => (
            <li key={recipe.slug}>
              <a
                href={`#${recipe.slug}`}
                className={buttonVariants({
                  variant: 'ghost',
                  size: 'sm',
                  className: 'justify-start',
                })}
              >
                {recipe.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col gap-14">
        <PageHeader title="Ravand recipes">
          One recipe per task. Every file below is the demo panel&apos;s real
          code, type-checked and tested end to end, so copying it is safe. The
          API is explained in the{' '}
          <Link
            to="/wiki/$slug"
            params={{ slug: 'ravand' }}
            className="text-primary underline"
          >
            Ravand guide
          </Link>
          .
        </PageHeader>
        {recipes.map((recipe) => (
          <section
            key={recipe.slug}
            id={recipe.slug}
            aria-labelledby={`${recipe.slug}-title`}
            className="flex scroll-mt-20 flex-col gap-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <h2 id={`${recipe.slug}-title`} className="text-xl font-semibold">
                {recipe.title}
              </h2>
              <a
                href={`${demo}${recipe.demoPath}`}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open in the demo
                <IconExternalLink data-icon="inline-end" />
              </a>
              <Badge variant="outline">{recipe.files.length} files</Badge>
            </div>
            <p className="text-muted-foreground">{recipe.summary}</p>
            {recipe.points.length > 0 && (
              <ul className="list-disc space-y-1 ps-5 text-sm">
                {recipe.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
            <div className="flex flex-col gap-3">
              {recipe.files.map((file, index) => (
                <details key={file.path} open={index === 0} className="group">
                  <summary className="cursor-pointer py-1 font-mono text-sm text-muted-foreground hover:text-foreground">
                    {file.path}
                  </summary>
                  <CodeBlock
                    code={file.code}
                    title={file.path}
                    className="mt-2"
                  />
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
