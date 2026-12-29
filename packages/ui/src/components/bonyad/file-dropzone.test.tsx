import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderPersian } from '@/test/persian'

import { FileDropzone } from './file-dropzone'

const file = (name: string, size = 2048) =>
  new File(['x'.repeat(size)], name, { type: 'image/png' })

describe('FileDropzone', () => {
  it('adds picked files and lists them with their size', async () => {
    const onValueChange = vi.fn<(files: File[]) => void>()
    const { container } = renderPersian(
      <FileDropzone multiple onValueChange={onValueChange} />,
    )
    const input = container.querySelector(
      'input[type=file]',
    ) as HTMLInputElement
    await userEvent.upload(input, [file('a.png'), file('b.png')])
    expect(onValueChange).toHaveBeenLastCalledWith([
      expect.any(File),
      expect.any(File),
    ])
    expect(screen.getByText('a.png')).toBeTruthy()
    expect(screen.getAllByText('۲ کیلوبایت')).toHaveLength(2)
  })

  it('replaces the file when not multiple, and accepts drops', () => {
    const onValueChange = vi.fn<(files: File[]) => void>()
    renderPersian(
      <FileDropzone
        defaultValue={[file('old.png')]}
        onValueChange={onValueChange}
      />,
    )
    const area = screen
      .getByText('فایل را اینجا رها کنید')
      .closest('[data-slot=empty]')!
    fireEvent.drop(area, {
      dataTransfer: { files: [file('new.png'), file('extra.png')] },
    })
    expect(onValueChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: 'new.png' }),
    ])
    expect(screen.queryByText('old.png')).toBeNull()
  })

  it('removes a file with its labelled button', async () => {
    const onValueChange = vi.fn<(files: File[]) => void>()
    renderPersian(
      <FileDropzone
        multiple
        defaultValue={[file('a.png'), file('b.png')]}
        onValueChange={onValueChange}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'حذف a.png' }))
    expect(onValueChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: 'b.png' }),
    ])
  })

  it('opens the picker from the keyboard-reachable button', async () => {
    const { container } = renderPersian(<FileDropzone id="invoice" />)
    const input = container.querySelector(
      'input[type=file]',
    ) as HTMLInputElement
    const click = vi.spyOn(input, 'click')
    await userEvent.tab()
    expect(document.activeElement?.id).toBe('invoice')
    await userEvent.keyboard('{Enter}')
    expect(click).toHaveBeenCalled()
  })

  it('leaves the type to the schema, and controlled files to the app', () => {
    const onValueChange = vi.fn<(files: File[]) => void>()
    const { container } = renderPersian(
      <form>
        <FileDropzone
          accept=".pdf"
          value={[file('kept.png')]}
          onValueChange={onValueChange}
        />
      </form>,
    )
    fireEvent.drop(container.querySelector('[data-slot=empty]')!, {
      dataTransfer: { files: [file('new.png')] },
    })
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(onValueChange).toHaveBeenCalledWith([
      expect.objectContaining({ name: 'new.png' }),
    ])
    fireEvent.reset(container.querySelector('form')!)
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(screen.getByText('kept.png')).toBeTruthy()
  })

  it('ignores drops when disabled', () => {
    const onValueChange = vi.fn<(files: File[]) => void>()
    const { container } = renderPersian(
      <FileDropzone disabled onValueChange={onValueChange} />,
    )
    const area = container.querySelector('[data-slot=empty]')!
    fireEvent.drop(area, {
      dataTransfer: { files: [file('blocked.png')] },
    })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.queryByText('blocked.png')).toBeNull()
  })

  it('keeps the dragging state when moving over child elements and clears it when leaving the dropzone', () => {
    const { container } = renderPersian(<FileDropzone />)
    const area = container.querySelector('[data-slot=empty]')!
    const title = screen.getByText('فایل را اینجا رها کنید')

    fireEvent.dragOver(area)
    expect(area.getAttribute('data-dragging')).toBe('true')

    fireEvent(
      area,
      new MouseEvent('dragleave', { bubbles: true, relatedTarget: title }),
    )
    expect(area.getAttribute('data-dragging')).toBe('true')

    fireEvent(
      area,
      new MouseEvent('dragleave', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    )
    expect(area.getAttribute('data-dragging')).toBeNull()
  })
})
