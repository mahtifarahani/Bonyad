import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@bonyad/ui/field"
import { Textarea } from "@bonyad/ui/textarea"

export default function TextareaExample() {
  return (
    <ExampleWrapper>
      <TextareaBasic />
      <TextareaInvalid />
      <TextareaWithLabel />
      <TextareaWithDescription />
      <TextareaDisabled />
    </ExampleWrapper>
  )
}

function TextareaBasic() {
  return (
    <Example title="پایه">
      <Textarea placeholder="پیامتان را اینجا بنویسید." />
    </Example>
  )
}

function TextareaInvalid() {
  return (
    <Example title="نامعتبر">
      <Textarea placeholder="پیامتان را اینجا بنویسید." aria-invalid="true" />
    </Example>
  )
}

function TextareaWithLabel() {
  return (
    <Example title="با برچسب">
      <Field>
        <FieldLabel htmlFor="textarea-demo-message">پیام</FieldLabel>
        <Textarea
          id="textarea-demo-message"
          placeholder="پیامتان را اینجا بنویسید."
          rows={6}
        />
      </Field>
    </Example>
  )
}

function TextareaWithDescription() {
  return (
    <Example title="با توضیح">
      <Field>
        <FieldLabel htmlFor="textarea-demo-message-2">پیام</FieldLabel>
        <Textarea
          id="textarea-demo-message-2"
          placeholder="پیامتان را اینجا بنویسید."
          rows={6}
        />
        <FieldDescription>
          پیامتان را بنویسید و برای ارسال Enter بزنید.
        </FieldDescription>
      </Field>
    </Example>
  )
}

function TextareaDisabled() {
  return (
    <Example title="غیرفعال">
      <Field>
        <FieldLabel htmlFor="textarea-demo-disabled">پیام</FieldLabel>
        <Textarea
          id="textarea-demo-disabled"
          placeholder="پیامتان را اینجا بنویسید."
          disabled
        />
      </Field>
    </Example>
  )
}
