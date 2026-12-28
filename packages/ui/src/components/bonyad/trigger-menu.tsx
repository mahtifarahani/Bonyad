'use client'

import * as TriggerMenuPrimitive from '@ui-sdk/react/trigger-menu'
import * as React from 'react'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { closeTopOnly } from '@/components/bonyad/shared/close-top-only'
import {
  renderListData,
  useListAnnouncement,
} from '@/components/bonyad/shared/list-data'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { normalizeSearchText } from '@/lib/locale'
import { useUiStrings } from '@/lib/ui-strings'

type TriggerMenuProps<T = string> = TriggerMenuPrimitive.TriggerMenuProps<T>

/**
 * UI SDK's letters, digits and `_ - .`, plus the zero-width non-joiner: it is inside many Persian
 * words («علی‌رضا»), and UI SDK would end the search there.
 */
const QUERY_LETTERS = /[\p{L}\p{N}\p{M}_\-.\u200c]/u

/**
 * Suggestions at the caret when someone types a trigger in a text: `@` to mention a person, `/` for
 * a command or a ready answer, `#` for an order. Choosing one replaces the trigger and what was typed
 * after it with `@name ` (or with what the trigger's `insert` returns). The value stays plain text.
 *
 * Each of the `triggers` has a `char` and its `items`: texts, `{ value, label, keywords }`, or a
 * loader `(query, { signal }) => Promise`. A list is read once, when its `char` is typed, so give one the
 * app is still loading as a loader. `boundary: 'start'` opens only at the start of the text.
 * `onSelect` hears each choice. The list stays at the caret on a phone too, not in a drawer: the
 * keyboard is open, and a drawer would cover the text.
 *
 * @example
 * <TriggerMenu triggers={[{ char: '@', items: ['سارا احمدی', 'رضا کریمی'] }]}>
 *   <TriggerMenuInput aria-label="یادداشت" placeholder="برای نام بردن از همکار @ بزنید" />
 *   <TriggerMenuStatus />
 *   <TriggerMenuContent>
 *     <TriggerMenuList />
 *   </TriggerMenuContent>
 * </TriggerMenu>
 *
 * @example
 * // People and ready answers, in one controlled field
 * <TriggerMenu
 *   triggers={[
 *     { char: '@', items: people },
 *     { char: '/', boundary: 'start', items: answers, insert: (item) => ANSWER_TEXTS[item.value] },
 *   ]}
 * >
 *   <TriggerMenuInput id="reply" value={reply} onChange={(event) => setReply(event.target.value)} />
 *   <TriggerMenuStatus />
 *   <TriggerMenuContent>
 *     <TriggerMenuEmpty />
 *     <TriggerMenuList />
 *   </TriggerMenuContent>
 * </TriggerMenu>
 */
function TriggerMenu<T = string>({
  triggers,
  onOpenChange,
  ...props
}: TriggerMenuProps<T>) {
  const { locale } = useLocale()
  const defaultFilter = React.useCallback(
    (item: { label: string; keywords?: string[] }, query: string) => {
      const q = normalizeSearchText(query, locale)
      if (!q) return true
      return (
        normalizeSearchText(item.label, locale).includes(q) ||
        Boolean(
          item.keywords?.some((kw) =>
            normalizeSearchText(kw, locale).includes(q),
          ),
        )
      )
    },
    [locale],
  )
  const withLetters = React.useMemo(
    () =>
      triggers.map((trigger) => ({
        pattern: QUERY_LETTERS,
        filter: defaultFilter,
        ...trigger,
      })),
    [triggers, defaultFilter],
  )
  return (
    <TriggerMenuPrimitive.TriggerMenu
      triggers={withLetters}
      onOpenChange={closeTopOnly(onOpenChange)}
      {...props}
    />
  )
}

/**
 * The text the menu suggests into: Bonyad's `Textarea`, with its props (`id`, `value`, `onChange`,
 * `rows`, `aria-invalid`, …). For one line pass `render={<Input />}`.
 *
 * @example
 * <TriggerMenuInput id="note" rows={4} placeholder="یادداشت…" />
 */
function TriggerMenuInput({
  render = <Textarea />,
  ...props
}: React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuInput>) {
  return <TriggerMenuPrimitive.TriggerMenuInput render={render} {...props} />
}

/**
 * The popup at the caret. It opens under the trigger's line, or above it when there is no room (an
 * open on-screen keyboard counts), and stays there while the search gets longer.
 *
 * @example
 * <TriggerMenuContent>
 *   <TriggerMenuEmpty />
 *   <TriggerMenuList />
 * </TriggerMenuContent>
 */
function TriggerMenuContent({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuContent>) {
  return (
    <TriggerMenuPrimitive.TriggerMenuContent
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={cn(
        'max-h-(--available-height) w-64 max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-border duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
        className,
      )}
      {...props}
    />
  )
}

type TriggerMenuListProps = Omit<
  React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuList>,
  'children'
> & {
  children?:
    | React.ReactNode
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    | ((item: any, index: number) => React.ReactNode)
}

/**
 * The suggestions of the trigger that was typed. Without children it renders its `items`, groups
 * too. Pass a function to draw an item yourself.
 *
 * @example
 * <TriggerMenuList>
 *   {(person) => (
 *     <TriggerMenuItem key={person.value} value={person.value} label={person.label}>
 *       <IconUser />
 *       {person.label}
 *     </TriggerMenuItem>
 *   )}
 * </TriggerMenuList>
 */
function TriggerMenuList({
  className,
  children,
  ...props
}: TriggerMenuListProps) {
  return (
    <TriggerMenuPrimitive.TriggerMenuList
      className={cn(
        'no-scrollbar max-h-[min(--spacing(60),var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1.5 transition-opacity [--available-height:inherit] not-has-[[role=option]:not([hidden])]:p-0 aria-busy:opacity-60',
        className,
      )}
      {...props}
    >
      {children !== undefined && typeof children !== 'function'
        ? children
        : (state) => {
            const items = state.items as TriggerMenuPrimitive.ListItem[]
            return children ? items.map(children) : renderListData(items, parts)
          }}
    </TriggerMenuPrimitive.TriggerMenuList>
  )
}

/**
 * One suggestion. `label` is the text it is found by and inserts, when the content is more than text.
 *
 * @example
 * <TriggerMenuItem value="sara" label="سارا احمدی">
 *   <IconUser />
 *   سارا احمدی
 * </TriggerMenuItem>
 */
function TriggerMenuItem<T = string>({
  className,
  ...props
}: TriggerMenuPrimitive.TriggerMenuItemProps<T> &
  Omit<
    React.ComponentProps<'div'>,
    'value' | 'defaultValue' | 'onChange' | 'onSelect'
  >) {
  return (
    <TriggerMenuPrimitive.TriggerMenuItem<T>
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2.5 py-1.5 text-sm outline-hidden select-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground max-md:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Related suggestions under one `TriggerMenuGroupLabel`.
 *
 * @example
 * <TriggerMenuGroup>
 *   <TriggerMenuGroupLabel>تیم فروش</TriggerMenuGroupLabel>
 *   <TriggerMenuItem value="sara">سارا احمدی</TriggerMenuItem>
 * </TriggerMenuGroup>
 */
function TriggerMenuGroup(
  props: React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuGroup>,
) {
  return <TriggerMenuPrimitive.TriggerMenuGroup {...props} />
}

/**
 * The heading of a `TriggerMenuGroup`.
 *
 * @example
 * <TriggerMenuGroupLabel>تیم فروش</TriggerMenuGroupLabel>
 */
function TriggerMenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuGroupLabel>) {
  return (
    <TriggerMenuPrimitive.TriggerMenuGroupLabel
      className={cn('px-2 py-1.5 text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}

/**
 * A line between suggestions or groups.
 *
 * @example
 * <TriggerMenuSeparator />
 */
function TriggerMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuSeparator>) {
  return (
    <TriggerMenuPrimitive.TriggerMenuSeparator
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

/**
 * Keeps the menu open when nothing matches and says so ("No results", or its children), with a
 * spinner while a loader runs. Without this part the menu closes until something matches again.
 *
 * @example
 * <TriggerMenuEmpty>همکاری با این نام نیست.</TriggerMenuEmpty>
 */
function TriggerMenuEmpty({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuEmpty>,
  'children'
> & { children?: React.ReactNode }) {
  const strings = useUiStrings()
  return (
    <TriggerMenuPrimitive.TriggerMenuEmpty
      className={cn(
        'hidden w-full items-center justify-center gap-2 px-2.5 py-2 text-center text-sm text-muted-foreground data-empty:flex data-loading:only:flex',
        className,
      )}
      {...props}
    >
      {({ empty, loading }) =>
        !empty ? null : loading ? (
          <>
            <Spinner aria-hidden="true" />
            {strings.Loading}
          </>
        ) : (
          (children ?? strings['No results'])
        )
      }
    </TriggerMenuPrimitive.TriggerMenuEmpty>
  )
}

/**
 * Tells a screen reader how many suggestions there are; nothing is visible. A text field can't say it
 * itself, so put one next to every `TriggerMenuInput`, outside the popup.
 *
 * @example
 * <TriggerMenuStatus />
 */
function TriggerMenuStatus({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuStatus>) {
  const announce = useListAnnouncement()
  return (
    <TriggerMenuPrimitive.TriggerMenuStatus
      className={cn('sr-only', className)}
      {...props}
    >
      {children ??
        (({ open, count, loading }) =>
          open ? announce({ type: 'results', count, loading }) : null)}
    </TriggerMenuPrimitive.TriggerMenuStatus>
  )
}

/**
 * Ghost text at the caret for what a command still needs: an item with
 * `arguments: [{ name, hint: '<order number>' }]` shows each `hint` until it is typed.
 *
 * @example
 * <TriggerMenuHint />
 */
function TriggerMenuHint({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuHint>) {
  return (
    <TriggerMenuPrimitive.TriggerMenuHint
      className={cn(
        'fixed text-base whitespace-nowrap text-muted-foreground md:text-sm',
        className,
      )}
      {...props}
    />
  )
}

const parts = {
  Item: ({
    value,
    label,
    keywords,
    disabled,
  }: TriggerMenuPrimitive.ListItem) => (
    <TriggerMenuItem
      value={value}
      label={label}
      keywords={keywords}
      disabled={disabled}
    >
      <span className="truncate">{label}</span>
    </TriggerMenuItem>
  ),
  Group: TriggerMenuGroup,
  GroupLabel: TriggerMenuGroupLabel,
  Separator: TriggerMenuSeparator,
}

export {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuHint,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuSeparator,
  TriggerMenuStatus,
}
export type { TriggerMenuListProps, TriggerMenuProps }
