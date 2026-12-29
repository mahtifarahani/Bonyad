import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'
import type { StoryObj } from '@storybook/react-vite'
import type { ComponentType, ReactNode } from 'react'

/** The Controls panel has no "not set": this option leaves the prop out. */
const NOT_SET = '—'

type Control<T> = { initial: unknown; argType: object; type?: T }

/** A text, such as a label or a title. */
export const text = (
  initial: string,
  description: string,
): Control<string> => ({
  initial,
  argType: { control: 'text', description },
})

export const toggle = (
  initial: boolean,
  description: string,
): Control<boolean> => ({
  initial,
  argType: { control: 'boolean', description },
})

export const number = (
  initial: number,
  description: string,
  range: { min: number; max: number; step?: number },
): Control<number> => ({
  initial,
  argType: { control: { type: 'range', ...range }, description },
})

/** One of the values of a prop. */
export const choice = <const T extends string | number>(
  initial: NoInfer<T>,
  options: readonly T[],
  description: string,
): Control<T> => ({
  initial,
  argType: {
    control: { type: options.length > 4 ? 'select' : 'inline-radio' },
    options,
    description,
  },
})

/** One of the values of a prop, or none. */
export const optional = <const T extends string>(
  options: readonly T[],
  description: string,
): Control<T | undefined> => ({
  initial: NOT_SET,
  argType: {
    control: { type: 'select' },
    options: [NOT_SET, ...options],
    description,
  },
})

type Values<C> = { [K in keyof C]: C[K] extends Control<infer T> ? T : never }

/**
 * A story with live controls. Each control is a prop (or a text) that `Body` gets; only those are in
 * the Controls panel.
 *
 * @example
 * export const Playground = playground(
 *   { size: choice("default", ["sm", "default"], "اندازه"), disabled: toggle(false, "غیرفعال") },
 *   (props) => <Button {...props}>ذخیره</Button>,
 * )
 */
export function playground<C extends Record<string, Control<unknown>>>(
  controls: C,
  Body: ComponentType<Values<C>>,
): StoryObj {
  const entries: [string, Control<unknown>][] = Object.entries(controls)
  const names = entries.map(([name]) => name)
  return {
    args: Object.fromEntries(
      entries.map(([name, { initial }]) => [name, initial]),
    ),
    argTypes: Object.fromEntries(
      entries.map(([name, { argType }]) => [name, argType]),
    ),
    parameters: {
      controls: {
        disable: false,
        include: names,
        expanded: true,
        sort: 'none',
      },
    },
    render: (args) => {
      const values = args as Record<string, unknown>
      const props = Object.fromEntries(
        names.map((name) => [
          name,
          values[name] === NOT_SET ? undefined : values[name],
        ]),
      ) as Values<C>
      return (
        <div className="flex min-h-80 items-start justify-center p-6">
          <Body {...props} />
        </div>
      )
    },
  }
}

/** The states every form control has. Spread it in the controls, and use `FormField` around the input. */
export const FIELD = {
  label: text('عنوان فیلد', 'عنوان بالای فیلد'),
  description: text('', 'راهنمای زیر فیلد'),
  disabled: toggle(false, 'غیرفعال: مقدار عوض نمی‌شود و فرستاده هم نمی‌شود'),
  invalid: toggle(false, 'خطا دارد: دور فیلد قرمز می‌شود'),
}

/** A label, the input, and its help or error text. `group` when the input is not one focusable element. */
export function FormField({
  label,
  description,
  disabled,
  invalid,
  group = false,
  children,
}: {
  label: string
  description: string
  disabled: boolean
  invalid: boolean
  group?: boolean
  children: ReactNode
}) {
  return (
    <Field
      className="max-w-sm"
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
    >
      <FieldLabel id="label" htmlFor={group ? undefined : 'field'}>
        {label}
      </FieldLabel>
      {children}
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && <FieldError>مقدار این فیلد درست نیست.</FieldError>}
    </Field>
  )
}
