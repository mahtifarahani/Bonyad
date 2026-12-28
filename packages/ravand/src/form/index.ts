'use client'

// @bonyad/ravand/form — TanStack Form with every @bonyad/ui input bound.
// Fields are used as `field.Input` inside `form.AppField`. The fields are also exported one by one
// (`InputField`, …) only for apps that register a smaller set with their own `createFormHook`.
export { Form, type FormProps } from './components/Form/Form'
export { FieldRow, type FieldRowProps } from './components/FieldRow/FieldRow'
export {
  FormActions,
  type FormActionsProps,
} from './components/FormActions/FormActions'
// Defined in `dialog` (frames provide it); re-exported here next to FormActions.
export { FormActionsTarget } from '../dialog'
export {
  SubmitButton,
  type SubmitButtonProps,
} from './components/SubmitButton/SubmitButton'
export {
  AsyncCombobox as AsyncComboboxField,
  type AsyncComboboxProps,
} from './fields/AsyncCombobox/AsyncCombobox'
export {
  Autocomplete as AutocompleteField,
  type AutocompleteProps,
} from './fields/Autocomplete/Autocomplete'
export {
  Checkbox as CheckboxField,
  type CheckboxProps,
} from './fields/Checkbox/Checkbox'
export {
  ColorPicker as ColorPickerField,
  type ColorPickerProps,
} from './fields/ColorPicker/ColorPicker'
export {
  Combobox as ComboboxField,
  type ComboboxProps,
} from './fields/Combobox/Combobox'
export {
  DateInput as DateInputField,
  type DateInputProps,
} from './fields/DateInput/DateInput'
export {
  DatePicker as DatePickerField,
  type DatePickerProps,
} from './fields/DatePicker/DatePicker'
export {
  DateRangePicker as DateRangePickerField,
  type DateRangePickerProps,
} from './fields/DateRangePicker/DateRangePicker'
export {
  FieldFrame,
  type FieldFrameProps,
  type FieldOptions,
} from './fields/FieldFrame'
export type { SelectOption, SelectOptions } from './fields/options'
export {
  FileDropzone as FileDropzoneField,
  type FileDropzoneProps,
} from './fields/FileDropzone/FileDropzone'
export { Input as InputField, type InputProps } from './fields/Input/Input'
export {
  InputOTP as InputOTPField,
  type InputOTPProps,
} from './fields/InputOTP/InputOTP'
export {
  Listbox as ListboxField,
  type ListboxProps,
} from './fields/Listbox/Listbox'
export {
  MoneyInput as MoneyInputField,
  type MoneyInputProps,
} from './fields/MoneyInput/MoneyInput'
export {
  NativeSelect as NativeSelectField,
  type NativeSelectProps,
} from './fields/NativeSelect/NativeSelect'
export {
  NumberInput as NumberInputField,
  type NumberInputProps,
} from './fields/NumberInput/NumberInput'
export {
  PasswordInput as PasswordInputField,
  type PasswordInputProps,
} from './fields/PasswordInput/PasswordInput'
export {
  RadioGroup as RadioGroupField,
  type RadioGroupProps,
} from './fields/RadioGroup/RadioGroup'
export { Rating as RatingField, type RatingProps } from './fields/Rating/Rating'
export {
  SegmentedControl as SegmentedControlField,
  type SegmentedControlProps,
} from './fields/SegmentedControl/SegmentedControl'
export { Select as SelectField, type SelectProps } from './fields/Select/Select'
export { Slider as SliderField, type SliderProps } from './fields/Slider/Slider'
export { Switch as SwitchField, type SwitchProps } from './fields/Switch/Switch'
export {
  Textarea as TextareaField,
  type TextareaProps,
} from './fields/Textarea/Textarea'
export {
  TimeInput as TimeInputField,
  type TimeInputProps,
} from './fields/TimeInput/TimeInput'
export {
  TokenInput as TokenInputField,
  type TokenInputProps,
} from './fields/TokenInput/TokenInput'
export {
  fieldContext,
  formContext,
  useFieldContext,
  useFormContext,
} from './formContext'
export {
  ravandFieldComponents,
  ravandForm,
  ravandFormComponents,
  useAppForm,
  withFieldGroup,
  withForm,
} from './formHook'
export { useFieldError } from './hooks/useFieldError/useFieldError'
export {
  type FieldProps,
  useFieldProps,
  type UseFieldPropsOptions,
} from './hooks/useFieldProps/useFieldProps'
export { useLeaveGuard } from './hooks/useLeaveGuard/useLeaveGuard'
