'use client'

import * as React from 'react'
import { IconColorPicker } from '@tabler/icons-react'
import * as ColorPickerPrimitive from '@ui-sdk/react/color-picker'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { INPUT_CLASS } from '@/components/bonyad/shared/input-class'
import { useLabelId, useRoot } from '@/components/bonyad/shared/use-label-id'
import { Button } from '@/components/ui/button'
import { useUiStrings } from '@/lib/ui-strings'

type FieldProps = Pick<
  React.ComponentProps<'input'>,
  'id' | 'aria-invalid' | 'aria-describedby'
>
const FieldContext = React.createContext<FieldProps>({})

/** UI SDK names colors in English («vivid blue»); another language hears the code instead. */
function useColorName() {
  const { locale } = useLocale()
  const english = new Intl.Locale(locale).language === 'en'
  return (value: string) => (english ? undefined : value)
}

const THUMB =
  'z-10 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm ring-1 ring-black/25 transition-shadow outline-none rtl:translate-x-1/2 hover:ring-4 hover:ring-ring/25 focus-visible:ring-4 focus-visible:ring-ring/50 data-disabled:pointer-events-none'

/** Squares under a color that may be transparent, in the theme's surfaces. */
const CHECKERS =
  'repeating-conic-gradient(var(--muted-foreground) 0 25%, var(--background) 0 50%) 0 0 / 10px 10px'

/** The color a thumb or a swatch shows, over the squares. */
const FILL = `linear-gradient(var(--color-picker-color) 0 0), ${CHECKERS}`

type ColorPickerProps = Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPicker>,
  'space' | 'format' | 'gamut' | 'className'
> & {
  className?: string
  'aria-invalid'?: React.ComponentProps<'input'>['aria-invalid']
}

/**
 * Chooses a color: UI SDK's Color Picker. The value is a hex string, `#0ea5e9`, or `#0ea5e980` with
 * transparency. Without children it shows the area, the hue and the code; compose the parts to add
 * transparency (`<ColorPickerSlider channel="alpha" />`) or ready colors. `id` and `aria-invalid` go
 * to the code field, so `FieldLabel htmlFor` works.
 *
 * `onValueChange` runs on every step of a drag, `onValueCommit` once it ends, for saving.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="brand">رنگ برند</FieldLabel>
 *   <ColorPicker id="brand" value={color} onValueChange={setColor} />
 * </Field>
 *
 * @example
 * // Transparency and ready colors
 * <ColorPicker aria-label="رنگ برچسب" defaultValue="#0ea5e9">
 *   <ColorPickerArea />
 *   <ColorPickerSlider channel="hue" />
 *   <ColorPickerSlider channel="alpha" />
 *   <ColorPickerInput />
 *   <ColorPickerSwatches>
 *     <ColorPickerSwatchItem value="#ef4444" aria-label="قرمز" />
 *     <ColorPickerSwatchItem value="#22c55e" aria-label="سبز" />
 *   </ColorPickerSwatches>
 * </ColorPicker>
 */
function ColorPicker({
  id,
  ref,
  className,
  children,
  onBlur,
  'aria-label': label,
  'aria-labelledby': labelledby,
  'aria-describedby': describedby,
  'aria-invalid': invalid,
  ...props
}: ColorPickerProps) {
  const [root, rootRef] = useRoot(ref)
  const labelId = useLabelId(root, id)
  const field = React.useMemo(
    () => ({ id, 'aria-invalid': invalid, 'aria-describedby': describedby }),
    [id, invalid, describedby],
  )

  return (
    <FieldContext value={field}>
      <ColorPickerPrimitive.ColorPicker
        ref={rootRef}
        aria-label={label}
        aria-labelledby={labelledby ?? (label ? undefined : labelId)}
        className={cn(
          'flex w-full min-w-0 flex-col gap-3 data-disabled:opacity-50',
          className,
        )}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            onBlur?.(event)
        }}
        {...props}
      >
        {children ?? (
          <>
            <ColorPickerArea />
            <ColorPickerSlider channel="hue" />
            <div className="flex items-center gap-2">
              <ColorPickerSwatch />
              <ColorPickerInput />
            </div>
          </>
        )}
      </ColorPickerPrimitive.ColorPicker>
    </FieldContext>
  )
}

/**
 * The area to drag in: saturation across, brightness up. The arrow keys move its thumb.
 *
 * @example
 * <ColorPicker aria-label="رنگ" defaultValue="#0ea5e9">
 *   <ColorPickerArea className="h-56" />
 * </ColorPicker>
 */
function ColorPickerArea({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPickerArea>,
  'x' | 'y' | 'className' | 'children'
> & { className?: string }) {
  const strings = useUiStrings()
  const { locale, formatNumber } = useLocale()
  const list = (items: string[]) => new Intl.ListFormat(locale).format(items)
  const percent = (value: number | null | undefined) =>
    formatNumber((value ?? 0) / 100, {
      style: 'percent',
      maximumFractionDigits: 0,
    })

  return (
    <ColorPickerPrimitive.ColorPickerArea
      // In a phone's drawer a drag here is for the color, not to pull the drawer.
      data-drawer-no-drag=""
      className={cn(
        'h-40 w-full shrink-0 cursor-crosshair rounded-md bg-(image:--color-area-background) ring-1 ring-foreground/10 ring-inset data-disabled:pointer-events-none',
        className,
      )}
      {...props}
    >
      <ColorPickerPrimitive.ColorPickerAreaThumb
        aria-label={list([strings.Saturation, strings.Brightness])}
        // UI SDK's «2D slider» is English only; the name says the same.
        aria-roledescription=""
        className={THUMB}
        style={{ background: FILL }}
        render={(part, { color }) => (
          <div
            {...part}
            aria-valuetext={list([
              `${strings.Saturation} ${percent(color.coords[1])}`,
              `${strings.Brightness} ${percent(color.coords[2])}`,
            ])}
          />
        )}
      />
    </ColorPickerPrimitive.ColorPickerArea>
  )
}

/**
 * One slider: `channel="hue"`, or `"alpha"` for transparency.
 *
 * @example
 * <ColorPicker aria-label="رنگ" defaultValue="#0ea5e980">
 *   <ColorPickerSlider channel="hue" />
 *   <ColorPickerSlider channel="alpha" />
 * </ColorPicker>
 */
function ColorPickerSlider({
  channel = 'hue',
  className,
  style,
  ...props
}: Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPickerSlider>,
  'channel' | 'orientation' | 'className' | 'style' | 'children'
> & {
  channel?: 'hue' | 'alpha'
  className?: string
  style?: React.CSSProperties
}) {
  const strings = useUiStrings()
  const { formatNumber } = useLocale()

  return (
    <ColorPickerPrimitive.ColorPickerSlider
      channel={channel}
      data-drawer-no-drag=""
      className={cn(
        'h-3 shrink-0 cursor-pointer rounded-full ring-1 ring-foreground/10 ring-inset data-disabled:pointer-events-none',
        className,
      )}
      style={{
        // The thumb's middle reaches both ends without leaving the picker.
        marginInline: '0.625rem',
        background:
          channel === 'hue'
            ? 'var(--color-slider-spectrum)'
            : `var(--color-slider-background), ${CHECKERS}`,
        ...style,
      }}
      {...props}
    >
      <ColorPickerPrimitive.ColorPickerSliderThumb
        aria-label={channel === 'hue' ? strings.Hue : strings.Alpha}
        className={cn(THUMB, 'top-1/2')}
        style={{
          background: FILL,
        }}
        render={(part, { channelValue }) => (
          <div
            {...part}
            aria-valuetext={
              channel === 'hue'
                ? formatNumber(Math.round(channelValue), {
                    style: 'unit',
                    unit: 'degree',
                    unitDisplay: 'long',
                  })
                : formatNumber(channelValue / 100, {
                    style: 'percent',
                    maximumFractionDigits: 0,
                  })
            }
          />
        )}
      />
    </ColorPickerPrimitive.ColorPickerSlider>
  )
}

/**
 * The color's code as text, left to right in every language. It takes any CSS color (`#0ea5e9`,
 * `rebeccapurple`, `rgb(14 165 233)`) on Enter or when focus leaves; other text goes back.
 *
 * @example
 * <ColorPicker aria-label="رنگ" defaultValue="#0ea5e9">
 *   <ColorPickerInput />
 * </ColorPicker>
 */
function ColorPickerInput({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPickerInput>,
  'className'
> & { className?: string }) {
  const strings = useUiStrings()
  const field = React.use(FieldContext)
  return (
    <ColorPickerPrimitive.ColorPickerInput
      dir="ltr"
      aria-label={strings['Color code']}
      {...field}
      className={cn(INPUT_CLASS, className)}
      {...props}
    />
  )
}

/**
 * The chosen color itself, for a trigger that opens the picker or beside its code.
 *
 * @example
 * // A button that opens the picker
 * <ColorPicker aria-label="رنگ دسته" value={color} onValueChange={setColor}>
 *   <Popover>
 *     <PopoverTrigger render={<Button variant="outline" />}>
 *       <ColorPickerSwatch className="size-5" /> رنگ دسته
 *     </PopoverTrigger>
 *     <PopoverContent aria-label="رنگ دسته">
 *       <ColorPickerArea />
 *       <ColorPickerSlider channel="hue" />
 *     </PopoverContent>
 *   </Popover>
 * </ColorPicker>
 */
function ColorPickerSwatch({
  className,
  style,
  'aria-label': label,
  ...props
}: Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPickerSwatch>,
  'className' | 'style' | 'render'
> & { className?: string; style?: React.CSSProperties }) {
  const nameOf = useColorName()
  return (
    <ColorPickerPrimitive.ColorPickerSwatch
      className={cn(
        'size-10 shrink-0 rounded-md ring-1 ring-foreground/15 ring-inset',
        className,
      )}
      style={{
        background: FILL,
        ...style,
      }}
      render={(part, { value }) => (
        <div
          {...part}
          aria-label={label ?? nameOf(value) ?? part['aria-label']}
        />
      )}
      {...props}
    />
  )
}

/**
 * Ready colors in a row: one tab stop, the arrow keys move between them.
 *
 * @example
 * <ColorPicker aria-label="رنگ برچسب" defaultValue="#ef4444">
 *   <ColorPickerSwatches>
 *     <ColorPickerSwatchItem value="#ef4444" aria-label="قرمز" />
 *     <ColorPickerSwatchItem value="#22c55e" aria-label="سبز" />
 *   </ColorPickerSwatches>
 * </ColorPicker>
 */
function ColorPickerSwatches({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPickerSwatches>,
  'className'
> & { className?: string }) {
  const strings = useUiStrings()
  return (
    <ColorPickerPrimitive.ColorPickerSwatches
      aria-label={strings.Presets}
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    />
  )
}

/**
 * One ready color. Name it with `aria-label` («قرمز»): without one a screen reader hears the English
 * name in English, and the code in other languages.
 *
 * @example
 * <ColorPickerSwatches>
 *   <ColorPickerSwatchItem value="#0ea5e9" aria-label="آبی" />
 * </ColorPickerSwatches>
 */
function ColorPickerSwatchItem({
  value,
  className,
  style,
  ...props
}: Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPickerSwatchItem>,
  'className' | 'style'
> & { className?: string; style?: React.CSSProperties }) {
  const nameOf = useColorName()
  return (
    <ColorPickerPrimitive.ColorPickerSwatchItem
      value={value}
      aria-label={nameOf(value)}
      className={cn(
        'size-7 shrink-0 cursor-pointer rounded-full ring-1 ring-foreground/15 ring-offset-background transition-shadow outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none aria-selected:ring-2 aria-selected:ring-foreground aria-selected:ring-offset-2 aria-selected:focus-visible:ring-3 aria-selected:focus-visible:ring-ring',
        className,
      )}
      style={{
        background: FILL,
        ...style,
      }}
      {...props}
    />
  )
}

/**
 * Picks a color from anywhere on the screen. Only some browsers can: elsewhere it isn't shown.
 *
 * @example
 * <ColorPicker aria-label="رنگ" defaultValue="#0ea5e9">
 *   <div className="flex gap-2">
 *     <ColorPickerInput />
 *     <ColorPickerEyeDropper />
 *   </div>
 * </ColorPicker>
 */
function ColorPickerEyeDropper({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ColorPickerPrimitive.ColorPickerEyeDropper>,
  'className' | 'color'
> & { className?: string }) {
  const strings = useUiStrings()
  return (
    <ColorPickerPrimitive.ColorPickerEyeDropper
      aria-label={strings['Pick a color from the screen']}
      render={<Button variant="outline" size="icon" />}
      className={cn('data-unsupported:hidden', className)}
      {...props}
    >
      {props.children ?? <IconColorPicker aria-hidden="true" />}
    </ColorPickerPrimitive.ColorPickerEyeDropper>
  )
}

/**
 * Reads and sets a `ColorPicker` from outside it, for a button beside the picker.
 *
 * @example
 * const [brand] = useState(() => createColorPickerController())
 *
 * <ColorPicker aria-label="رنگ برند" controller={brand} />
 * <Button onClick={() => brand.setValue('#0ea5e9')}>رنگ پیش‌فرض</Button>
 */
const createColorPickerController =
  ColorPickerPrimitive.createColorPickerController

export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
  createColorPickerController,
}
export type { ColorPickerProps }
