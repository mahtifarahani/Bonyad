import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'
import { FileDropzone } from '@bonyad/ui/file-dropzone'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { storyFile } from './fixtures'

const meta = {
  title: 'Bonyad/File Dropzone',
  component: FileDropzone,
  decorators: [(Story) => <div className="w-96 p-6">{Story()}</div>],
} satisfies Meta<typeof FileDropzone>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  render: () => (
    <Field>
      <FieldLabel htmlFor="invoice">فاکتور</FieldLabel>
      <FileDropzone id="invoice" accept="image/*,.pdf" />
      <FieldDescription>تصویر یا PDF، حداکثر ۵ مگابایت.</FieldDescription>
    </Field>
  ),
}

function ControlledFileDropzone() {
  const [files, setFiles] = useState<File[]>([
    storyFile('فاکتور-آذر.pdf', 420),
    storyFile('رسید-بانکی.png', 2600, 'image/png'),
  ])
  return (
    <Field>
      <FieldLabel htmlFor="attachments">پیوست‌ها</FieldLabel>
      <FileDropzone
        id="attachments"
        multiple
        value={files}
        onValueChange={setFiles}
      />
    </Field>
  )
}

export const WithFiles: Story = { render: () => <ControlledFileDropzone /> }

export const Invalid: Story = {
  render: () => (
    <Field data-invalid>
      <FieldLabel htmlFor="license">مجوز</FieldLabel>
      <FileDropzone
        id="license"
        aria-invalid
        defaultValue={[storyFile('مجوز.pdf', 9000)]}
      />
      <FieldError>حجم فایل بیشتر از ۵ مگابایت است.</FieldError>
    </Field>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Field data-disabled>
      <FieldLabel htmlFor="archive">بایگانی</FieldLabel>
      <FileDropzone id="archive" disabled />
    </Field>
  ),
}
