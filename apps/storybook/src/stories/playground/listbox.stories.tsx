import { Listbox, ListboxItem } from '@bonyad/ui/listbox'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'Bonyad/Listbox', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('روش ارسال', 'عنوان بالای فیلد'),
    multiple: toggle(false, 'انتخاب چند مورد'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <Listbox
        key={String(props.multiple)}
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      >
        <ListboxItem value="courier">پیک موتوری</ListboxItem>
        <ListboxItem value="post">پست پیشتاز</ListboxItem>
        <ListboxItem value="pickup">تحویل حضوری</ListboxItem>
      </Listbox>
    </FormField>
  ),
)
