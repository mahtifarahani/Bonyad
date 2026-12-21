import { createFormHook } from '@tanstack/react-form'

import { SubmitButton } from './components/SubmitButton/SubmitButton'
import { AsyncCombobox } from './fields/AsyncCombobox/AsyncCombobox'
import { Checkbox } from './fields/Checkbox/Checkbox'
import { Combobox } from './fields/Combobox/Combobox'
import { DatePicker } from './fields/DatePicker/DatePicker'
import { DateRangePicker } from './fields/DateRangePicker/DateRangePicker'
import { FileDropzone } from './fields/FileDropzone/FileDropzone'
import { Input } from './fields/Input/Input'
import { InputOTP } from './fields/InputOTP/InputOTP'
import { MoneyInput } from './fields/MoneyInput/MoneyInput'
import { NativeSelect } from './fields/NativeSelect/NativeSelect'
import { NumberInput } from './fields/NumberInput/NumberInput'
import { PasswordInput } from './fields/PasswordInput/PasswordInput'
import { RadioGroup } from './fields/RadioGroup/RadioGroup'
import { Select } from './fields/Select/Select'
import { Slider } from './fields/Slider/Slider'
import { Switch } from './fields/Switch/Switch'
import { Textarea } from './fields/Textarea/Textarea'
import { fieldContext, formContext } from './formContext'

/**
 * Ravand's field components, used as `field.Input`, `field.Select`, … inside `form.AppField`.
 * Each is named after the `@bonyad/ui` component it renders and renders shadcn's TanStack Form
 * markup (`Field`, `FieldLabel`, the control, `FieldDescription`, `FieldError`).
 *
 * Exported only for apps that build their own `createFormHook`; normally use `useAppForm`, or
 * `ravandForm.extendForm` to add fields.
 *
 * @example
 * const myForm = createFormHook({
 *   fieldContext,
 *   formContext,
 *   fieldComponents: { ...ravandFieldComponents, MobileInput },
 *   formComponents: ravandFormComponents,
 * })
 */
export const ravandFieldComponents = {
  Input,
  Textarea,
  PasswordInput,
  NumberInput,
  MoneyInput,
  Select,
  NativeSelect,
  Combobox,
  AsyncCombobox,
  Checkbox,
  RadioGroup,
  Switch,
  Slider,
  DatePicker,
  DateRangePicker,
  InputOTP,
  FileDropzone,
}

/**
 * Ravand's form components, used as `form.SubmitButton`.
 *
 * @example
 * <form.SubmitButton>ذخیره</form.SubmitButton>
 */
export const ravandFormComponents = { SubmitButton }

/**
 * Ravand's form hook: TanStack Form's `createFormHook` with every `@bonyad/ui` input bound.
 *
 * @example
 * // modules/Panel/form.ts — only when the app adds its own fields
 * export const { useAppForm, withForm, withFieldGroup } = ravandForm.extendForm({
 *   fieldComponents: { MobileInput },
 * })
 */
export const ravandForm = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: ravandFieldComponents,
  formComponents: ravandFormComponents,
})

/**
 * TanStack Form's `useAppForm`, with Ravand's fields (`field.Input`, …) and `form.SubmitButton`.
 *
 * @example
 * const form = useAppForm({
 *   defaultValues: { title: '' },
 *   validators: { onChange: schema },
 *   onSubmit: ({ value }) => save.mutateAsync(value),
 * })
 */
export const { useAppForm, withForm, withFieldGroup } = ravandForm
