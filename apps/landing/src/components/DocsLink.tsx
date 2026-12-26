import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'

import { toDocs } from '../docs/language'
import { useI18n } from '../i18n/context'

/** A link to a docs page (`to="/docs/start#…"`) in the language the site is read in. */
export function DocsLink({
  to,
  ...props
}: Omit<ComponentProps<'a'>, 'href' | 'ref'> & { to: string }) {
  const { code } = useI18n()
  const [path, hash] = toDocs(code, to).split('#')
  return <Link to={path} hash={hash} {...props} />
}
