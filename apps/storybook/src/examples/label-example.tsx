import {
  Example,
  ExampleWrapper,
} from "./example"
import { Checkbox } from "@bonyad/ui/checkbox"
import { Field } from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import { Label } from "@bonyad/ui/label"
import { Textarea } from "@bonyad/ui/textarea"

export default function LabelExample() {
  return (
    <ExampleWrapper>
      <LabelWithCheckbox />
      <LabelWithInput />
      <LabelDisabled />
      <LabelWithTextarea />
    </ExampleWrapper>
  )
}

function LabelWithCheckbox() {
  return (
    <Example title="با Checkbox">
      <Field orientation="horizontal">
        <Checkbox id="label-demo-terms" />
        <Label htmlFor="label-demo-terms">شرایط و قوانین را می‌پذیرم</Label>
      </Field>
    </Example>
  )
}

function LabelWithInput() {
  return (
    <Example title="با Input">
      <Field>
        <Label htmlFor="label-demo-username">نام کاربری</Label>
        <Input id="label-demo-username" placeholder="نام کاربری" />
      </Field>
    </Example>
  )
}

function LabelDisabled() {
  return (
    <Example title="غیرفعال">
      <Field data-disabled={true}>
        <Label htmlFor="label-demo-disabled">غیرفعال</Label>
        <Input id="label-demo-disabled" placeholder="غیرفعال" disabled />
      </Field>
    </Example>
  )
}

function LabelWithTextarea() {
  return (
    <Example title="با Textarea">
      <Field>
        <Label htmlFor="label-demo-message">پیام</Label>
        <Textarea id="label-demo-message" placeholder="پیام" />
      </Field>
    </Example>
  )
}
