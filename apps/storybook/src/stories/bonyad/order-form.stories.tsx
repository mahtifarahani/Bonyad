import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldGroup, FieldLabel } from '@bonyad/ui/field'
import { FileDropzone } from '@bonyad/ui/file-dropzone'
import { Input } from '@bonyad/ui/input'
import { MoneyInput } from '@bonyad/ui/money-input'
import { NumberInput } from '@bonyad/ui/number-input'
import { Textarea } from '@bonyad/ui/textarea'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { STORY_TODAY } from './fixtures'

/** The Persian additions next to raw shadcn fields, the way a panel form uses them. */
function OrderForm() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>سفارش جدید</CardTitle>
        <CardDescription>اطلاعات سفارش را وارد کنید.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="md:grid md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="code">کد سفارش</FieldLabel>
            <Input id="code" dir="ltr" defaultValue="ORD-1405-0912" />
          </Field>
          <Field>
            <FieldLabel htmlFor="date">تاریخ تحویل</FieldLabel>
            <DatePicker
              id="date"
              defaultValue="2026-12-03"
              calendarProps={{ today: STORY_TODAY }}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="count">تعداد بسته</FieldLabel>
            <NumberInput id="count" defaultValue={3} />
          </Field>
          <Field>
            <FieldLabel htmlFor="total">مبلغ</FieldLabel>
            <MoneyInput id="total" defaultValue={1250000} />
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel htmlFor="note">توضیحات</FieldLabel>
            <Textarea id="note" placeholder="مثلاً: تحویل بعد از ساعت ۱۷" />
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel htmlFor="invoice">فاکتور</FieldLabel>
            <FileDropzone id="invoice" accept="image/*,.pdf" />
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">انصراف</Button>
        <Button>ثبت سفارش</Button>
      </CardFooter>
    </Card>
  )
}

const meta = {
  title: 'Bonyad/Order Form',
  component: OrderForm,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof OrderForm>

export default meta

export const Default: StoryObj<typeof meta> = {}
