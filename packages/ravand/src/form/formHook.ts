'use client'

import { createFormHook } from '@tanstack/react-form'

import { SubmitButton } from './components/SubmitButton/SubmitButton'
import { AsyncCombobox } from './fields/AsyncCombobox/AsyncCombobox'
import { Autocomplete } from './fields/Autocomplete/Autocomplete'
import { Checkbox } from './fields/Checkbox/Checkbox'
import { ColorPicker } from './fields/ColorPicker/ColorPicker'
import { Combobox } from './fields/Combobox/Combobox'
import { DateInput } from './fields/DateInput/DateInput'
import { DatePicker } from './fields/DatePicker/DatePicker'
import { DateRangePicker } from './fields/DateRangePicker/DateRangePicker'
import { FileDropzone } from './fields/FileDropzone/FileDropzone'
import { Input } from './fields/Input/Input'
import { InputOTP } from './fields/InputOTP/InputOTP'
import { Listbox } from './fields/Listbox/Listbox'
import { MoneyInput } from './fields/MoneyInput/MoneyInput'
import { NativeSelect } from './fields/NativeSelect/NativeSelect'
import { NumberInput } from './fields/NumberInput/NumberInput'
import { PasswordInput } from './fields/PasswordInput/PasswordInput'
import { RadioGroup } from './fields/RadioGroup/RadioGroup'
import { Rating } from './fields/Rating/Rating'
import { SegmentedControl } from './fields/SegmentedControl/SegmentedControl'
import { Select } from './fields/Select/Select'
import { Slider } from './fields/Slider/Slider'
import { Switch } from './fields/Switch/Switch'
import { Textarea } from './fields/Textarea/Textarea'
import { TimeInput } from './fields/TimeInput/TimeInput'
import { TokenInput } from './fields/TokenInput/TokenInput'
import { fieldContext, formContext } from './formContext'

/**
 * Ravand's field components, used as `field.Input`, `field.Select`, … inside `form.AppField`.
 * Each is named after the `@bonyad/ui` component it renders and renders shadcn's TanStack Form
 * markup (`Field`, `FieldLabel`, the control, `FieldDescription`, `FieldError`).
 *
 * Exported only for apps that build their own `createFormHook`; normally use `useAppForm`, or
 * `ravandForm.extendForm` to add fields. Using this object (or `useAppForm`) bundles every field,
 * the Jalali date pickers and the number inputs included; for a smaller bundle register only the
 * fields you use (`InputField`, `SelectField`, …), see `useAppForm`.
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
  Listbox,
  Autocomplete,
  TokenInput,
  Checkbox,
  RadioGroup,
  Rating,
  SegmentedControl,
  Switch,
  Slider,
  DatePicker,
  DateRangePicker,
  DateInput,
  TimeInput,
  ColorPicker,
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

// `#__PURE__`: an app that imports only `Form`, `FormActions`, `fieldContext`, … from this module
// leaves the hook, and every field it registers, out of its bundle.
/**
 * Ravand's form hook: TanStack Form's `createFormHook` with every `@bonyad/ui` input bound.
 *
 * @example
 * // modules/Panel/form.ts — only when the app adds its own fields
 * export const { useAppForm, withForm, withFieldGroup } = ravandForm.extendForm({
 *   fieldComponents: { MobileInput },
 * })
 */
export const ravandForm = /*#__PURE__*/ createFormHook({
  fieldContext,
  formContext,
  fieldComponents: ravandFieldComponents,
  formComponents: ravandFormComponents,
})

/**
 * TanStack Form's `useAppForm`, with Ravand's fields (`field.Input`, …) and `form.SubmitButton`.
 *
 * It registers every field, so it bundles every one of them (the Jalali date pickers and
 * `raqam`'s number inputs too). A panel that uses a few fields can register only those with
 * TanStack's `createFormHook` and the exported fields (`InputField`, `SelectField`, …): the
 * fields keep their names (`field.Input`) and work exactly the same.
 *
 * @example
 * const form = useAppForm({
 *   defaultValues: { title: '' },
 *   validators: { onChange: schema },
 *   onSubmit: ({ value }) => save.mutateAsync(value),
 * })
 *
 * @example
 * // modules/Panel/form.ts — a lighter form hook with only the fields this panel uses
 * import { createFormHook } from '@tanstack/react-form'
 * import { fieldContext, formContext, InputField, SelectField, SubmitButton } from '@bonyad/ravand/form'
 *
 * export const { useAppForm, withForm, withFieldGroup } = createFormHook({
 *   fieldContext,
 *   formContext,
 *   fieldComponents: { Input: InputField, Select: SelectField },
 *   formComponents: { SubmitButton },
 * })
 */
export const useAppForm = ravandForm.useAppForm

/**
 * TanStack Form's `withForm` on Ravand's form hook: a component that receives a typed `form`
 * (for splitting a large form into parts).
 *
 * @example
 * const AddressFields = withForm({
 *   defaultValues: emptyOrderForm,
 *   render: ({ form }) => (
 *     <form.AppField name="city">{(field) => <field.Input label="شهر" />}</form.AppField>
 *   ),
 * })
 */
export const withForm = ravandForm.withForm

/**
 * TanStack Form's `withFieldGroup` on Ravand's form hook: a reusable group of fields bound to
 * any part of a form.
 *
 * @example
 * const PeriodFields = withFieldGroup({
 *   defaultValues: { from: '', to: '' },
 *   render: ({ group }) => (
 *     <group.AppField name="from">{(field) => <field.DatePicker label="از" />}</group.AppField>
 *   ),
 * })
 */
export const withFieldGroup = ravandForm.withFieldGroup
