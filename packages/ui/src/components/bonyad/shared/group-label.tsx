'use client'

import { type RenderProp, renderElement } from '@ui-sdk/react/primitive'
import { type ComponentProps, createContext, use } from 'react'

const InGroup = createContext(false)

/** Around a menu's or a list's group: a label in it names the group. A submenu starts again with `false`. */
export function LabelScope(props: ComponentProps<typeof InGroup>) {
  return <InGroup {...props} />
}

/**
 * The label part for where it stands. UI SDK's `GroupLabel` names the group around it and throws without
 * one, but shadcn's classic menus start with a label that has no group: there it is only a heading, with
 * the same look. It has no role, since a menu or a listbox may hold only items and groups.
 */
export function useLabelPart<Part>(GroupLabel: Part) {
  return use(InGroup) ? GroupLabel : (Heading as Part)
}

function Heading({
  render,
  ...props
}: ComponentProps<'div'> & { render?: RenderProp }) {
  return renderElement('div', { 'data-slot': 'group-label', ...props }, render)
}
