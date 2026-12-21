import { type ReactNode, useEffect } from 'react'

/** The page's title (also the document title) and a lead paragraph. */
export function PageHeader({
  title,
  children,
}: {
  title: string
  children?: ReactNode
}) {
  useEffect(() => {
    document.title = `${title} · Bonyad`
  }, [title])
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {children && (
        <p className="max-w-3xl text-muted-foreground">{children}</p>
      )}
    </header>
  )
}
