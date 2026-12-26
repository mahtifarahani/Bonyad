import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { FileDropzone } from '@bonyad/ui/file-dropzone'

export default function FileDropzoneBasic() {
  const [files, setFiles] = useState<File[]>([])

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="file-dropzone-basic-invoice">Invoice</FieldLabel>
      <FileDropzone
        id="file-dropzone-basic-invoice"
        accept="image/*,.pdf"
        value={files}
        onValueChange={setFiles}
      />
      <FieldDescription>An image or a PDF, up to 5 MB.</FieldDescription>
    </Field>
  )
}
