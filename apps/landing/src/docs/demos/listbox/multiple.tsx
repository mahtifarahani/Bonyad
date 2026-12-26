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
      <FieldLabel htmlFor="listbox-multiple-columns">Report columns</FieldLabel>
      <Listbox
        id="listbox-multiple-columns"
        multiple
        value={columns}
        onValueChange={setColumns}
      >
        <ListboxGroup>
          <ListboxGroupLabel>Order</ListboxGroupLabel>
          <ListboxItem value="number">Number</ListboxItem>
          <ListboxItem value="date">Date</ListboxItem>
        </ListboxGroup>
        <ListboxSeparator />
        <ListboxGroup>
          <ListboxGroupLabel>Payment</ListboxGroupLabel>
          <ListboxItem value="total">Total</ListboxItem>
          <ListboxItem value="method">Method</ListboxItem>
        </ListboxGroup>
      </Listbox>
    </Field>
  )
}
