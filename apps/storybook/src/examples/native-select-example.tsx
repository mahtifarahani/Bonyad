import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@bonyad/ui/field"
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@bonyad/ui/native-select"

export default function NativeSelectExample() {
  return (
    <ExampleWrapper>
      <NativeSelectBasic />
      <NativeSelectWithGroups />
      <NativeSelectSizes />
      <NativeSelectWithField />
      <NativeSelectDisabled />
      <NativeSelectInvalid />
    </ExampleWrapper>
  )
}

function NativeSelectBasic() {
  return (
    <Example title="پایه">
      <NativeSelect aria-label="وضعیت">
        <NativeSelectOption value="">یک میوه انتخاب کنید</NativeSelectOption>
        <NativeSelectOption value="apple">سیب</NativeSelectOption>
        <NativeSelectOption value="banana">موز</NativeSelectOption>
        <NativeSelectOption value="blueberry">بلوبری</NativeSelectOption>
        <NativeSelectOption value="grapes" disabled>
          انگور
        </NativeSelectOption>
        <NativeSelectOption value="pineapple">آناناس</NativeSelectOption>
      </NativeSelect>
    </Example>
  )
}

function NativeSelectWithGroups() {
  return (
    <Example title="با گروه‌ها">
      <NativeSelect aria-label="بخش">
        <NativeSelectOption value="">یک خوراکی انتخاب کنید</NativeSelectOption>
        <NativeSelectOptGroup label="میوه‌ها">
          <NativeSelectOption value="apple">سیب</NativeSelectOption>
          <NativeSelectOption value="banana">موز</NativeSelectOption>
          <NativeSelectOption value="blueberry">بلوبری</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="سبزیجات">
          <NativeSelectOption value="carrot">هویج</NativeSelectOption>
          <NativeSelectOption value="broccoli">کلم بروکلی</NativeSelectOption>
          <NativeSelectOption value="spinach">اسفناج</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </Example>
  )
}

function NativeSelectSizes() {
  return (
    <Example title="اندازه‌ها">
      <div className="flex flex-col gap-4">
        <NativeSelect aria-label="اندازه" size="sm">
          <NativeSelectOption value="">یک میوه انتخاب کنید</NativeSelectOption>
          <NativeSelectOption value="apple">سیب</NativeSelectOption>
          <NativeSelectOption value="banana">موز</NativeSelectOption>
          <NativeSelectOption value="blueberry">بلوبری</NativeSelectOption>
        </NativeSelect>
        <NativeSelect aria-label="اندازه" size="default">
          <NativeSelectOption value="">یک میوه انتخاب کنید</NativeSelectOption>
          <NativeSelectOption value="apple">سیب</NativeSelectOption>
          <NativeSelectOption value="banana">موز</NativeSelectOption>
          <NativeSelectOption value="blueberry">بلوبری</NativeSelectOption>
        </NativeSelect>
      </div>
    </Example>
  )
}

function NativeSelectWithField() {
  return (
    <Example title="با Field">
      <Field>
        <FieldLabel htmlFor="native-select-country">کشور</FieldLabel>
        <NativeSelect id="native-select-country">
          <NativeSelectOption value="">یک کشور انتخاب کنید</NativeSelectOption>
          <NativeSelectOption value="us">ایالات متحده</NativeSelectOption>
          <NativeSelectOption value="uk">بریتانیا</NativeSelectOption>
          <NativeSelectOption value="ca">کانادا</NativeSelectOption>
          <NativeSelectOption value="au">استرالیا</NativeSelectOption>
        </NativeSelect>
        <FieldDescription>کشور محل سکونتتان را انتخاب کنید.</FieldDescription>
      </Field>
    </Example>
  )
}

function NativeSelectDisabled() {
  return (
    <Example title="غیرفعال">
      <NativeSelect aria-label="وضعیت" disabled>
        <NativeSelectOption value="">غیرفعال</NativeSelectOption>
        <NativeSelectOption value="apple">سیب</NativeSelectOption>
        <NativeSelectOption value="banana">موز</NativeSelectOption>
        <NativeSelectOption value="blueberry">بلوبری</NativeSelectOption>
      </NativeSelect>
    </Example>
  )
}

function NativeSelectInvalid() {
  return (
    <Example title="نامعتبر">
      <NativeSelect aria-label="وضعیت" aria-invalid="true">
        <NativeSelectOption value="">حالت خطا</NativeSelectOption>
        <NativeSelectOption value="apple">سیب</NativeSelectOption>
        <NativeSelectOption value="banana">موز</NativeSelectOption>
        <NativeSelectOption value="blueberry">بلوبری</NativeSelectOption>
      </NativeSelect>
    </Example>
  )
}
