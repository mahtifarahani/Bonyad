import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxSeparator,
} from '@bonyad/ui/listbox'

export default function ListboxMultiple() {
  const [columns, setColumns] = useState(['number', 'total'])

  return (
    <Field className="w-full max-w-64">
      <FieldLabel htmlFor="listbox-multiple-columns">ستون‌های گزارش</FieldLabel>
      <Listbox
        id="listbox-multiple-columns"
        multiple
        value={columns}
        onValueChange={setColumns}
      >
        <ListboxGroup>
          <ListboxGroupLabel>سفارش</ListboxGroupLabel>
          <ListboxItem value="number">شماره</ListboxItem>
          <ListboxItem value="date">تاریخ</ListboxItem>
        </ListboxGroup>
        <ListboxSeparator />
        <ListboxGroup>
          <ListboxGroupLabel>پرداخت</ListboxGroupLabel>
          <ListboxItem value="total">مبلغ کل</ListboxItem>
          <ListboxItem value="method">روش پرداخت</ListboxItem>
        </ListboxGroup>
      </Listbox>
    </Field>
  )
}
