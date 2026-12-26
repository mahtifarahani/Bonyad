import { useState } from 'react'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { FileDropzone } from '@bonyad/ui/file-dropzone'

export default function FileDropzoneInvalid() {
  const [files, setFiles] = useState<File[]>(() => [
    new File([new Uint8Array(6 * 1024 * 1024)], 'business-license.pdf', {
      type: 'application/pdf',
      lastModified: 0,
    }),
  ])

  return (
    <Field data-invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="file-dropzone-invalid-license">License</FieldLabel>
      <FileDropzone
        id="file-dropzone-invalid-license"
        aria-invalid
        value={files}
        onValueChange={setFiles}
      />
      <FieldError>The file is larger than 5 MB.</FieldError>
    </Field>
  )
}
