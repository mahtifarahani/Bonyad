import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const fileInput = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[type="file"]')!

describe('FileDropzone', () => {
  it('writes the picked files and removes them', async () => {
    const { container, submit, onSubmit } = renderField<File[]>({
      defaultValue: [],
      field: (f) => <f.FileDropzone label="فاکتور" accept=".pdf" />,
    })
    const file = new File(['%PDF'], 'invoice.pdf', { type: 'application/pdf' })
    fireEvent.change(fileInput(container), { target: { files: [file] } })
    expect(await screen.findByText('invoice.pdf')).toBeTruthy()
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith([file]))
    fireEvent.click(screen.getByRole('button', { name: 'حذف invoice.pdf' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith([]))
  })

  it('labels the pick button and shows the required asterisk and the error', async () => {
    const { submit } = renderField<File[]>({
      defaultValue: [],
      schema: z.array(z.instanceof(File)).min(1, 'فایل را انتخاب کنید'),
      field: (f) => <f.FileDropzone label="فاکتور" accept=".pdf" required />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'فاکتور' })).toBeTruthy()
    submit()
    expect(await screen.findByText('فایل را انتخاب کنید')).toBeTruthy()
  })

  it('is not required when the schema accepts an empty list', () => {
    renderField<File[]>({
      defaultValue: [],
      schema: z.array(z.instanceof(File)),
      field: (f) => <f.FileDropzone label="فاکتور" />,
    })
    expect(screen.queryByText('*')).toBeNull()
  })
})
