import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { FileDropzone } from '@bonyad/ui/file-dropzone'

export default function FileDropzoneMultiple() {
  const [files, setFiles] = useState<File[]>(() => [
    new File([new Uint8Array(420 * 1024)], 'invoice-december.pdf', {
      type: 'application/pdf',
      lastModified: 0,
    }),
    new File([new Uint8Array(2600 * 1024)], 'bank-receipt.png', {
      type: 'image/png',
      lastModified: 0,
    }),
  ])

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="file-dropzone-multiple-attachments">
        Attachments
      </FieldLabel>
      <FileDropzone
        id="file-dropzone-multiple-attachments"
        multiple
        value={files}
        onValueChange={setFiles}
      />
    </Field>
  )
}
