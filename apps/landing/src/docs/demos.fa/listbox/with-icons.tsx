import { Field, FieldLabel } from '@bonyad/ui/field'
import { Listbox, ListboxItem, ListboxItemIcon } from '@bonyad/ui/listbox'
import { IconBike, IconTruck } from '@tabler/icons-react'

export default function ListboxWithIcons() {
  return (
    <Field className="w-full max-w-72">
      <FieldLabel htmlFor="listbox-icons-shipping">روش ارسال</FieldLabel>
      <Listbox id="listbox-icons-shipping" defaultValue="courier">
        <ListboxItem value="courier" label="پیک موتوری">
          <ListboxItemIcon>
            <IconBike />
          </ListboxItemIcon>
          <span className="flex flex-col">
            پیک موتوری
            <span className="text-xs text-muted-foreground">
              همان روز، داخل شهر
            </span>
          </span>
        </ListboxItem>
        <ListboxItem value="post" label="پست پیشتاز">
          <ListboxItemIcon>
            <IconTruck />
          </ListboxItemIcon>
          <span className="flex flex-col">
            پست پیشتاز
            <span className="text-xs text-muted-foreground">
              ۲ تا ۴ روز کاری
            </span>
          </span>
        </ListboxItem>
      </Listbox>
    </Field>
  )
}
