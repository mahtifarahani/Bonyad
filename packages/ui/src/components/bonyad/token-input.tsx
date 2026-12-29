'use client'

import { IconAlertCircle, IconX } from '@tabler/icons-react'
import * as ComboboxPrimitive from '@ui-sdk/react/combobox'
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
import { takeTokens, TOKEN_SEPARATOR } from '@/components/bonyad/shared/tokens'
import { Button } from '@/components/ui/button'
import {
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxSeparator,
} from '@/components/ui/combobox'
import { useUiStrings } from '@/lib/ui-strings'

type TokenInputProps = Omit<
  React.ComponentProps<typeof ComboboxChipsInput>,
  'value' | 'defaultValue' | 'onChange' | 'children' | 'type'
> & {
  /** The tokens, in order. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** How many tokens fit. Shows a count; what doesn't fit stays in the input as text. */
  max?: number
  /** Marks a token as wrong. It stays in the value: the form's schema decides, and can say why. */
  isInvalid?: (token: string) => boolean
  /** Texts to pick from while typing. Any other text is still a token. */
  suggestions?: ComboboxPrimitive.ListData<string>
  name?: string
  form?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
}

/** Why the last text was not (all) added, shown for a moment. */
type Notice = { duplicates: string[]; full: boolean }

/** How long a repeated token's chip stays marked, in ms. */
const NOTICE_TIME = 2000

/** UI SDK empties the text for these by itself or on request; for any other reason the list closed. */
const NOT_A_CLOSE = new Set([
  'input-change',
  'item-press',
  'clear-press',
  'imperative',
  'reset',
])

/** Without suggestions it is a plain text field, not UI SDK's combobox, which has a list to open. */
const renderPlainField = ({
  role: _role,
  'aria-autocomplete': _autocomplete,
  'aria-expanded': _expanded,
  ...props
}: React.ComponentProps<'input'>) => <input {...props} />

/**
 * Many short texts in one field, each a chip: tags, emails, SMS numbers, SKUs. The value is a
 * `string[]`. Enter, a comma (`,` or «،»), a semicolon or leaving the field makes the text a token,
 * and a pasted list becomes one token per item. Backspace removes the last one, the arrow keys move
 * between them.
 *
 * A repeated token isn't added again: its chip lights up instead (Persian and Arabic «ی» and «ک», and
 * small and capital letters, are the same). A token that `isInvalid` stays, marked in red, so nothing
 * typed is lost. Choices from a list only? Use `Combobox` with `multiple`.
 *
 * Other props go to the input (`id`, `placeholder`, `dir`, `inputMode`, `aria-invalid`, …);
 * `className` goes to the field around the chips.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="tags">برچسب‌ها</FieldLabel>
 *   <TokenInput id="tags" value={tags} onValueChange={setTags} max={5} suggestions={['فوری', 'عمده']} />
 * </Field>
 *
 * @example
 * // Emails: left to right, and a wrong one is marked
 * <TokenInput
 *   aria-label="گیرنده‌ها"
 *   dir="ltr"
 *   inputMode="email"
 *   isInvalid={(email) => !z.email().safeParse(email).success}
 *   onValueChange={setRecipients}
 * />
 */
function TokenInput({
  value,
  defaultValue,
  onValueChange,
  max,
  isInvalid,
  suggestions,
  name,
  form,
  required,
  disabled,
  readOnly,
  className,
  dir,
  placeholder,
  onKeyDown,
  onPaste,
  onBlur,
  ...props
}: TokenInputProps) {
  const strings = useUiStrings()
  const { locale, formatNumber } = useLocale()
  const phone = usePhoneDrawer()
  const announcement = useListAnnouncement()
  const [combobox] = React.useState(() =>
    ComboboxPrimitive.createComboboxController<string, true>(),
  )
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null)
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const suggests = suggestions !== undefined
  const drawerFocus = useDrawerFocus(suggests && phone, () => combobox.focus())

  React.useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), NOTICE_TIME)
    return () => clearTimeout(timer)
  }, [notice])

  /** Turns the text into tokens, and returns what doesn't fit. */
  const take = (text: string) => {
    const current = combobox.getValue()
    const { tokens, duplicates, rest } = takeTokens(text, current, max)
    if (tokens.length)
      combobox.setValue([...current, ...tokens], { reason: 'input-change' })
    setNotice(
      duplicates.length || rest ? { duplicates, full: rest !== '' } : null,
    )
    return rest
  }
  const add = (text: string) => combobox.setQuery(take(text))

  return (
    <ComboboxPrimitive.Combobox<string, true>
      multiple
      // For UI SDK's agent bridge; what a person types goes through `add`.
      allowCustomValue
      controller={combobox}
      presentation={suggests && phone ? 'sheet' : 'popover'}
      announcement={announcement}
      items={suggestions}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next)}
      onQueryChange={(text, details) => {
        if (details.reason === 'input-change') {
          if (details.composing || !TOKEN_SEPARATOR.test(text)) return
          details.cancel()
          add(text)
        } else if (text === '' && !NOT_A_CLOSE.has(details.reason)) {
          // The list closed. Leaving the field makes the text a token; Escape keeps it as text, and
          // so does a full field.
          if (details.reason === 'escape-key' || take(combobox.getQuery()))
            details.cancel()
        }
      }}
      onOpenChange={closeTopOnly((open, details) => {
        if (open && !suggests) details.cancel()
        else drawerFocus.change(open, details.reason)
      })}
      onOpenChangeComplete={drawerFocus.complete}
      maxSelected={max}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
    >
      <ComboboxChips
        ref={setAnchor}
        dir={dir}
        data-disabled={disabled ? '' : undefined}
        className={cn('data-disabled:opacity-50', className)}
      >
        <ComboboxPrimitive.ComboboxValue>
          {(state) => {
            const tokens = (state.value ?? []) as string[]
            return (
              <>
                {tokens.map((token) => {
                  const invalid = isInvalid?.(token) ?? false
                  const repeated = notice?.duplicates.includes(token)
                  return (
                    <ComboboxChip
                      key={token}
                      value={token}
                      showRemove={false}
                      data-invalid={invalid ? '' : undefined}
                      data-repeated={repeated ? '' : undefined}
                      className="max-w-full transition-shadow data-invalid:bg-tint-destructive-soft/16 data-invalid:text-destructive data-repeated:ring-2 data-repeated:ring-ring"
                    >
                      {invalid && (
                        <>
                          <IconAlertCircle
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                          />
                          <span className="sr-only">{strings.Invalid}: </span>
                        </>
                      )}
                      <bdi className="truncate">{token}</bdi>
                      {!readOnly && (
                        <ComboboxPrimitive.ComboboxChipRemove
                          render={<Button variant="ghost" size="icon-xs" />}
                          aria-label={`${strings.Remove} ${token}`}
                          className="-ms-1 opacity-60 hover:opacity-100 disabled:opacity-60"
                        >
                          <IconX className="pointer-events-none" />
                        </ComboboxPrimitive.ComboboxChipRemove>
                      )}
                    </ComboboxChip>
                  )
                })}
                <ComboboxChipsInput
                  enterKeyHint="enter"
                  placeholder={tokens.length ? undefined : placeholder}
                  render={suggests ? undefined : renderPlainField}
                  dir={dir}
                  {...props}
                  onKeyDown={(event) => {
                    onKeyDown?.(event)
                    if (
                      event.defaultPrevented ||
                      event.key !== 'Enter' ||
                      event.nativeEvent.isComposing ||
                      !combobox.getQuery().trim() ||
                      // Enter on a suggestion is UI SDK's.
                      (combobox.isOpen() && combobox.getHighlighted() !== null)
                    )
                      return
                    event.preventDefault()
                    add(combobox.getQuery())
                  }}
                  onPaste={(event) => {
                    onPaste?.(event)
                    const text = event.clipboardData.getData('text')
                    // An input drops the line breaks of a pasted column, so take the list first.
                    if (
                      event.defaultPrevented ||
                      readOnly ||
                      !TOKEN_SEPARATOR.test(text)
                    )
                      return
                    event.preventDefault()
                    const {
                      value: typed,
                      selectionStart,
                      selectionEnd,
                    } = event.currentTarget
                    add(
                      typed.slice(0, selectionStart ?? typed.length) +
                        text +
                        typed.slice(selectionEnd ?? typed.length),
                    )
                  }}
                  onBlur={(event) => {
                    if (!combobox.isOpen() && combobox.getQuery().trim())
                      add(combobox.getQuery())
                    onBlur?.(event)
                  }}
                />
                {max !== undefined && (
                  <span
                    data-slot="token-input-count"
                    className={cn(
                      'ms-auto shrink-0 text-xs text-muted-foreground',
                      notice?.full && 'font-medium text-destructive',
                    )}
                  >
                    {formatNumber(tokens.length)} {strings.of}{' '}
                    {formatNumber(max)}
                  </span>
                )}
              </>
            )
          }}
        </ComboboxPrimitive.ComboboxValue>
        <output className="sr-only">
          {notice &&
            [
              notice.duplicates.length > 0 &&
                `${strings['Already in the list']}: ${new Intl.ListFormat(locale, { type: 'unit' }).format(notice.duplicates)}`,
              notice.full && strings['No room for more'],
            ]
              .filter(Boolean)
              .join('. ')}
        </output>
      </ComboboxChips>
      {suggests && (
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>{strings['Press Enter to add it']}</ComboboxEmpty>
          <ComboboxPrimitive.ComboboxList
            aria-label={strings.Options}
            className="no-scrollbar max-h-[min(--spacing(72),var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1.5 [--available-height:inherit] data-empty:p-0"
          >
            {(state) =>
              renderListData(
                state.items as ComboboxPrimitive.ListData<string>,
                parts,
              )
            }
          </ComboboxPrimitive.ComboboxList>
        </ComboboxContent>
      )}
    </ComboboxPrimitive.Combobox>
  )
}

const parts = {
  Item: ({ value, label, keywords, disabled }: ComboboxPrimitive.ListItem) => (
    <ComboboxItem
      value={value}
      label={label}
      keywords={keywords}
      disabled={disabled}
    >
      {label}
    </ComboboxItem>
  ),
  Group: ComboboxGroup,
  GroupLabel: ComboboxLabel,
  Separator: ComboboxSeparator,
}

export { TokenInput }
export type { TokenInputProps }
