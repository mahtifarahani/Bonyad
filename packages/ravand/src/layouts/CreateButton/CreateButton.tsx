'use client'

import { type ComponentProps, useId, useRef } from 'react'

import { Button } from '@bonyad/ui/button'
import { IconPlus } from '@tabler/icons-react'
import {
  type HotkeyMeta,
  useFormatForAria,
  useHotkey,
  useHotkeyRegistrations,
} from '@tanstack/react-hotkeys'

import {
  HotkeyKbd,
  outsideOverlay,
  ravandHotkeys,
  useRavandStrings,
} from '../../app'
import { type Permission, useCan } from '../../router'

export interface CreateButtonProps extends Omit<
  ComponentProps<typeof Button>,
  'children' | 'ref'
> {
  /** The button's text, e.g. "New order". Also the shortcut's name in `?` and `CommandPalette`. */
  children: string
  /** The permission to create one (all of them, for a list). Without it nothing renders and `C` is off. */
  permission?: Permission | readonly Permission[]
}

type CreateMeta = HotkeyMeta & { createButton: string }

/**
 * The "new" button of a list page: a `Button` with a plus icon that `C` presses too. The key shows
 * on the button (not on a phone), is listed in `?` and `CommandPalette`, and rests while the user
 * types or an overlay is open. Put it in `PageLayout`'s `actions`, for a page
 * (`render={<Link … />}`) or a dialog (`onClick`). Only the first one on a page has the key, so give
 * the page's main action this button and any other a plain `Button`.
 *
 * @example
 * <PageLayout
 *   actions={
 *     <CreateButton render={<Link to="/orders/new" />} permission="orders.write">
 *       New order
 *     </CreateButton>
 *   }
 * >
 *
 * @example
 * // Opens a dialog
 * <CreateButton onClick={() => void showModal(CreateOrderDialog)}>New order</CreateButton>
 */
export function CreateButton({ permission, ...props }: CreateButtonProps) {
  const can = useCan()
  if (permission !== undefined && !can(permission)) return null
  return <CreateButtonWithKey {...props} />
}

function CreateButtonWithKey({
  children,
  disabled,
  ...props
}: Omit<CreateButtonProps, 'permission'>) {
  const t = useRavandStrings()
  const formatForAria = useFormatForAria()
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const hasKey = useCreateKeyOwner() === id
  const meta: CreateMeta = {
    name: children,
    group: t.shortcutsList,
    createButton: id,
  }
  // Pressing the button itself runs a link's navigation and an `onClick` alike.
  useHotkey(ravandHotkeys.create, () => button.current?.click(), {
    enabled: () => hasKey && !disabled && outsideOverlay(),
    requireReset: true,
    conflictBehavior: 'allow',
    meta,
  })

  return (
    <Button
      ref={button}
      aria-keyshortcuts={
        hasKey ? formatForAria(ravandHotkeys.create) : undefined
      }
      disabled={disabled}
      {...props}
    >
      <IconPlus data-icon="inline-start" aria-hidden />
      {children}
      {hasKey && (
        <HotkeyKbd
          hotkey={ravandHotkeys.create}
          aria-hidden
          className="max-md:hidden"
        />
      )}
    </Button>
  )
}

/**
 * The `CreateButton` that answers `C`: the first one mounted, or none while the app has its own
 * active shortcut on that key. Two never fire together.
 */
function useCreateKeyOwner(): string | undefined {
  const onKey = useHotkeyRegistrations().filter(
    ({ hotkey }) => hotkey === ravandHotkeys.create,
  )
  const buttonOf = (reg: (typeof onKey)[number]) =>
    (reg.options.meta as CreateMeta | undefined)?.createButton
  const taken = onKey.some((reg) => !buttonOf(reg) && reg.status === 'active')
  return taken ? undefined : onKey.map(buttonOf).find(Boolean)
}
