import type { ComponentProps } from 'react'

/** Stand-in for next/link in shadcn's examples. */
export default function Link({
  href,
  children,
  ...props
}: Omit<ComponentProps<'a'>, 'href'> & { href: string }) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  )
}
