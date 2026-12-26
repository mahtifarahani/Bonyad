import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Listbox, ListboxItem } from '@bonyad/ui/listbox'

export default function ListboxBasic() {
  const [priority, setPriority] = useState<string | null>('normal')

  return (
    <Field className="w-full max-w-64">
      <FieldLabel htmlFor="listbox-basic-priority">اولویت</FieldLabel>
      <Listbox
        id="listbox-basic-priority"
        value={priority}
        onValueChange={setPriority}
      >
        <ListboxItem value="low">کم</ListboxItem>
        <ListboxItem value="normal">معمولی</ListboxItem>
        <ListboxItem value="high">فوری</ListboxItem>
      </Listbox>
    </Field>
  )
}
