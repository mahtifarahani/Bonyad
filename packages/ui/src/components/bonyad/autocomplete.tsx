'use client'

import { IconChevronDown, IconX } from '@tabler/icons-react'
import * as AutocompletePrimitive from '@ui-sdk/react/autocomplete'
import * as React from 'react'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import {
  renderListData,
  useListAnnouncement,
} from '@/components/bonyad/shared/list-data'
import { closeTopOnly } from '@/components/bonyad/shared/close-top-only'
import { useDrawerFocus } from '@/components/bonyad/shared/drawer-focus'
import { usePhoneDrawer } from '@/components/bonyad/shared/phone-drawer'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import { normalizeSearchText } from '@/lib/locale'
import { useUiStrings } from '@/lib/ui-strings'

type AutocompleteProps = AutocompletePrimitive.AutocompleteProps

/** The whole field, buttons included: the popup is as wide as it, not as the bare input. */
const FieldContext = React.createContext<{
  field: HTMLElement | null
  setField: (field: HTMLElement | null) => void
  query: string
  markNormalized: boolean
}>({ field: null, setField: () => {}, query: '', markNormalized: false })

function highlightNormalized(
  text: string,
  query: string,
  locale: string,
): React.ReactNode {
  const needle = normalizeSearchText(query, locale)
  if (!needle) return text
  let folded = ''
  const map: number[] = []
  for (let i = 0; i < text.length;) {
    const cp = text.codePointAt(i)!
    const ch = String.fromCodePoint(cp)
    const len = ch.length
    const norm = normalizeSearchText(ch, locale)
    const piece = norm || (/[\s\u200c\u200d]/.test(ch) ? ' ' : '')
    if (piece === ' ' && (folded.length === 0 || folded.endsWith(' '))) {
      i += len
      continue
    }
    for (let j = 0; j < piece.length; j++) map.push(i)
    folded += piece
    i += len
  }
  const at = folded.indexOf(needle)
  if (at === -1) return text
  const start = map[at]!
  const lastIdx = map[at + needle.length - 1]!
  const end = lastIdx + String.fromCodePoint(text.codePointAt(lastIdx)!).length
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  )
}

/**
 * A text field that suggests while someone types. **The value is the text**: a suggestion only fills
 * it in, and any other text is just as valid (a job title, a street, a search).
 *
 * Not `Combobox`: there the value is a choice from the list, and a text that matches no option is
 * dropped. Use `Combobox` when the answer must be one of the options or has an id (a customer, a
 * city code), and `Autocomplete` when the options only save typing.
 *
 * `value` / `defaultValue` / `onValueChange` are a `string`. Pass the suggestions as `items` (texts,
 * `{ value, label, keywords }`, or groups `{ type: 'group', label, items }`), or write
 * `AutocompleteItem`s in the list. For suggestions from a server, pass the results as `items` with
 * `filter={false}` and `status="loading"` while they load. On a phone they open in a bottom drawer.
 * `name`, `required`, `disabled` and `readOnly` go here; `id` and `aria-*` go to `AutocompleteInput`.
 *
 * @example
 * // Free text: «کارشناس فروش» is suggested, but «مشاور فروش» is as good. (One of a fixed list? `Combobox`.)
 * <Field>
 *   <FieldLabel htmlFor="job">عنوان شغلی</FieldLabel>
 *   <Autocomplete items={['کارشناس فروش', 'مدیر فروش', 'حسابدار']} value={job} onValueChange={setJob}>
 *     <AutocompleteInput id="job" />
 *     <AutocompleteContent>
 *       <AutocompleteList />
 *     </AutocompleteContent>
 *   </Autocomplete>
 * </Field>
 *
 * @example
 * // Suggestions from a server, with TanStack Query
 * const streets = useQuery(streetsQuery(useDeferredValue(address)))
 *
 * <Autocomplete
 *   items={streets.data ?? []}
 *   filter={false}
 *   status={streets.isFetching ? 'loading' : 'idle'}
 *   value={address}
 *   onValueChange={setAddress}
 * >
 *   <AutocompleteInput aria-label="نشانی" />
 *   <AutocompleteContent>
 *     <AutocompleteEmpty>خیابانی پیدا نشد؛ نشانی را کامل بنویسید.</AutocompleteEmpty>
 *     <AutocompleteList />
 *   </AutocompleteContent>
 * </Autocomplete>
 */
function Autocomplete({
  controller,
  onOpenChange,
  onOpenChangeComplete,
  onValueChange,
  filter,
  ...props
}: AutocompleteProps) {
  const { locale } = useLocale()
  const phone = usePhoneDrawer()
  const [ownController] = React.useState(() =>
    AutocompletePrimitive.createAutocompleteController(),
  )
  const autocomplete = controller ?? ownController
  const sheet =
    (props.presentation ?? (phone ? 'sheet' : 'popover')) === 'sheet'
  const drawerFocus = useDrawerFocus(sheet, () => autocomplete.focus())
  const announcement = useListAnnouncement()
  const [field, setField] = React.useState<HTMLElement | null>(null)
  const [uncontrolledQuery, setUncontrolledQuery] = React.useState(
    () => props.defaultValue ?? '',
  )
  const query = props.value ?? uncontrolledQuery
  const markNormalized = filter === undefined
  const context = React.useMemo(
    () => ({ field, setField, query, markNormalized }),
    [field, query, markNormalized],
  )
  const defaultFilter = React.useCallback(
    (item: { label: string; keywords?: string[] }, q: string) => {
      const folded = normalizeSearchText(q, locale)
      if (!folded) return true
      return (
        normalizeSearchText(item.label, locale).includes(folded) ||
        Boolean(
          item.keywords?.some((kw) =>
            normalizeSearchText(kw, locale).includes(folded),
          ),
        )
      )
    },
    [locale],
  )
  return (
    <FieldContext value={context}>
      <AutocompletePrimitive.Autocomplete
        presentation={phone ? 'sheet' : 'popover'}
        announcement={announcement}
        filter={filter ?? defaultFilter}
        {...props}
        onValueChange={(next, details) => {
          if (props.value === undefined) setUncontrolledQuery(next)
          onValueChange?.(next, details)
        }}
        controller={autocomplete}
        onOpenChange={closeTopOnly((open, details) => {
          // With `openOnFocus`, the focus that a closed drawer gives back would open it again.
          if (
            open &&
            details.reason === 'trigger-focus' &&
            drawerFocus.isReturning()
          )
            return details.cancel()
          onOpenChange?.(open, details)
          if (!details.canceled) drawerFocus.change(open, details.reason)
        })}
        onOpenChangeComplete={(open) => {
          drawerFocus.complete(open)
          onOpenChangeComplete?.(open)
        }}
      />
    </FieldContext>
  )
}

type AutocompleteInputProps = React.ComponentProps<
  typeof AutocompletePrimitive.AutocompleteInput
> & {
  /** More of the group, such as an `InputGroupAddon` with an icon. */
  children?: React.ReactNode
  /** A button that opens the suggestions without typing: all of them while the field is empty. */
  showTrigger?: boolean
  /** A button that empties the field, while it has text. */
  showClear?: boolean
}

/**
 * The text field of an `Autocomplete`, in shadcn's `InputGroup`. Props go to the input (`id`,
 * `placeholder`, `aria-invalid`, `onBlur`, `dir`, …); `className` goes to the group.
 *
 * @example
 * <AutocompleteInput id="job" placeholder="مثلاً کارشناس فروش" showClear />
 */
function AutocompleteInput({
  className,
  children,
  disabled,
  showTrigger = false,
  showClear = false,
  ...props
}: AutocompleteInputProps) {
  const strings = useUiStrings()
  const { setField } = React.use(FieldContext)
  return (
    <InputGroup
      ref={setField}
      className={cn(
        'has-[[data-slot=input-group-control]:disabled]:opacity-50',
        className,
      )}
    >
      <AutocompletePrimitive.AutocompleteInput
        disabled={disabled}
        render={
          <input
            data-slot="input-group-control"
            className="h-9 w-full min-w-0 flex-1 bg-transparent px-3.5 py-1 text-base outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed md:text-sm"
          />
        }
        {...props}
      />
      {(showTrigger || showClear) && (
        <InputGroupAddon align="inline-end">
          {showClear && (
            <AutocompletePrimitive.AutocompleteClear
              aria-label={strings.Clear}
              render={<InputGroupButton variant="ghost" size="icon-xs" />}
            >
              <IconX className="pointer-events-none" />
            </AutocompletePrimitive.AutocompleteClear>
          )}
          {showTrigger && (
            <AutocompletePrimitive.AutocompleteTrigger
              aria-label={strings['Show options']}
              render={<InputGroupButton variant="ghost" size="icon-xs" />}
            >
              <IconChevronDown className="pointer-events-none size-4 text-muted-foreground" />
            </AutocompletePrimitive.AutocompleteTrigger>
          )}
        </InputGroupAddon>
      )}
      {children}
    </InputGroup>
  )
}

/**
 * The popup with the suggestions: under the input, or a bottom drawer on a phone. Put
 * `AutocompleteEmpty` and `AutocompleteList` in it.
 *
 * @example
 * <AutocompleteContent>
 *   <AutocompleteEmpty />
 *   <AutocompleteList />
 * </AutocompleteContent>
 */
function AutocompleteContent({
  className,
  side = 'bottom',
  sideOffset = 6,
  align = 'start',
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.AutocompleteContent>) {
  const { field } = React.use(FieldContext)
  return (
    <AutocompletePrimitive.AutocompleteContent
      anchor={field ?? undefined}
      side={side}
      sideOffset={sideOffset}
      align={align}
      className={cn(
        // Nothing to show (no match and no AutocompleteEmpty) is no box either.
        'relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-border duration-100 data-[presentation=popover]:not-has-[[role=option]:not([hidden]),[data-slot=autocomplete-empty]:is([data-empty],[data-loading]),[data-slot=autocomplete-status]]:invisible data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
        className,
      )}
      {...props}
    />
  )
}

type AutocompleteListProps = Omit<
  React.ComponentProps<typeof AutocompletePrimitive.AutocompleteList>,
  'children'
> & {
  children?:
    | React.ReactNode
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    | ((item: any, index: number) => React.ReactNode)
}

/**
 * The suggestions. Without children it renders the root's `items`, groups too, with the typed part
 * marked. Pass a function to draw an item yourself, or write the `AutocompleteItem`s.
 *
 * @example
 * <AutocompleteList>
 *   {(product) => (
 *     <AutocompleteItem key={product.value} value={product.value} label={product.label}>
 *       <IconPackage />
 *       {product.label}
 *     </AutocompleteItem>
 *   )}
 * </AutocompleteList>
 */
function AutocompleteList({
  className,
  children,
  ...props
}: AutocompleteListProps) {
  return (
    <AutocompletePrimitive.AutocompleteList
      className={cn(
        'no-scrollbar max-h-[min(--spacing(72),var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1.5 transition-opacity [--available-height:inherit] not-has-[[role=option]:not([hidden])]:p-0 aria-busy:opacity-60',
        className,
      )}
      {...props}
    >
      {children !== undefined && typeof children !== 'function'
        ? children
        : ({ items }) =>
            children ? items.map(children) : renderListData(items, parts)}
    </AutocompletePrimitive.AutocompleteList>
  )
}

/**
 * One suggestion. Choosing it fills the field with its `label`, or with its `value` without one.
 *
 * @example
 * <AutocompleteItem value="کارشناس فروش" keywords={['sales']}>کارشناس فروش</AutocompleteItem>
 */
function AutocompleteItem({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.AutocompleteItem>) {
  return (
    <AutocompletePrimitive.AutocompleteItem
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2.5 py-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A suggestion's text with the typed part marked. `AutocompleteList` uses it by itself; add it to an
 * item you draw. With `filter={false}` nothing is marked: the server matched, not the list.
 *
 * @example
 * <AutocompleteItem value={city}>
 *   <AutocompleteItemText>{city}</AutocompleteItemText>
 * </AutocompleteItem>
 */
function AutocompleteItemText({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.AutocompleteItemText>) {
  const { locale } = useLocale()
  const { query, markNormalized } = React.use(FieldContext)
  const cls = cn(
    // A background only: another weight or colour would cut the joins of Persian letters.
    '[&_mark]:bg-primary/15 [&_mark]:text-inherit',
    className,
  )
  if (markNormalized && typeof children === 'string' && query) {
    return (
      <span className={cls}>
        {highlightNormalized(children, query, locale)}
      </span>
    )
  }
  return (
    <AutocompletePrimitive.AutocompleteItemText className={cls} {...props}>
      {children}
    </AutocompletePrimitive.AutocompleteItemText>
  )
}

/**
 * Related suggestions under one `AutocompleteGroupLabel`. It hides while none of them matches.
 *
 * @example
 * <AutocompleteGroup>
 *   <AutocompleteGroupLabel>جستجوهای اخیر</AutocompleteGroupLabel>
 *   <AutocompleteItem value="کفش ورزشی">کفش ورزشی</AutocompleteItem>
 * </AutocompleteGroup>
 */
function AutocompleteGroup(
  props: React.ComponentProps<typeof AutocompletePrimitive.AutocompleteGroup>,
) {
  return <AutocompletePrimitive.AutocompleteGroup {...props} />
}

/**
 * The heading of an `AutocompleteGroup`.
 *
 * @example
 * <AutocompleteGroupLabel>جستجوهای اخیر</AutocompleteGroupLabel>
 */
function AutocompleteGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.AutocompleteGroupLabel>) {
  return (
    <AutocompletePrimitive.AutocompleteGroupLabel
      className={cn('px-2 py-1.5 text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}

/**
 * A line between suggestions or groups.
 *
 * @example
 * <AutocompleteSeparator />
 */
function AutocompleteSeparator({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.AutocompleteSeparator>) {
  return (
    <AutocompletePrimitive.AutocompleteSeparator
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

/**
 * What shows when nothing matches, and a spinner while the first results load (`status="loading"`).
 * Without children it says "No results". Leave the part out to show nothing: the text is fine anyway.
 *
 * @example
 * <AutocompleteEmpty>پیشنهادی نیست؛ همین متن ذخیره می‌شود.</AutocompleteEmpty>
 */
function AutocompleteEmpty({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof AutocompletePrimitive.AutocompleteEmpty>,
  'children'
> & { children?: React.ReactNode }) {
  const strings = useUiStrings()
  return (
    <AutocompletePrimitive.AutocompleteEmpty
      className={cn(
        'hidden w-full items-center justify-center gap-2 px-2.5 py-2 text-center text-sm text-muted-foreground data-empty:flex',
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
    </AutocompletePrimitive.AutocompleteEmpty>
  )
}

const parts = {
  Item: ({
    value,
    label,
    keywords,
    disabled,
  }: AutocompletePrimitive.ListItem) => (
    <AutocompleteItem
      value={value}
      label={label}
      keywords={keywords}
      disabled={disabled}
    >
      <AutocompleteItemText>{label}</AutocompleteItemText>
    </AutocompleteItem>
  ),
  Group: AutocompleteGroup,
  GroupLabel: AutocompleteGroupLabel,
  Separator: AutocompleteSeparator,
}

export {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemText,
  AutocompleteList,
  AutocompleteSeparator,
}
export type { AutocompleteInputProps, AutocompleteListProps, AutocompleteProps }
