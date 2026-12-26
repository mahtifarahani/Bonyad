import { Field, FieldLabel } from '@bonyad/ui/field'
import { Listbox, ListboxItem, ListboxItemIcon } from '@bonyad/ui/listbox'
import { IconBike, IconTruck } from '@tabler/icons-react'

export default function ListboxWithIcons() {
  return (
    <Field className="w-full max-w-72">
      <FieldLabel htmlFor="listbox-icons-shipping">Shipping</FieldLabel>
      <Listbox id="listbox-icons-shipping" defaultValue="courier">
        <ListboxItem value="courier" label="Courier">
          <ListboxItemIcon>
            <IconBike />
          </ListboxItemIcon>
          <span className="flex flex-col">
            Courier
            <span className="text-xs text-muted-foreground">
              Same day, in the city
            </span>
          </span>
        </ListboxItem>
        <ListboxItem value="post" label="Post">
          <ListboxItemIcon>
            <IconTruck />
          </ListboxItemIcon>
          <span className="flex flex-col">
            Post
            <span className="text-xs text-muted-foreground">
              2 to 4 working days
            </span>
          </span>
        </ListboxItem>
      </Listbox>
    </Field>
  )
}
