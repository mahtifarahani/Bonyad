import { FileDropzone } from '@bonyad/ui/file-dropzone'
import type { Meta } from '@storybook/react-vite'

import {
  FIELD,
  FormField,
  choice,
  playground,
  text,
  toggle,
} from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/File Dropzone',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('مدارک', 'عنوان بالای فیلد'),
    accept: choice(
      'image/*,.pdf',
      ['image/*,.pdf', 'image/*', '.pdf'],
      'نوع فایل‌های مجاز',
    ),
    multiple: toggle(true, 'چند فایل با هم'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <FileDropzone
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
