import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const statuses = { pending: 'در انتظار', paid: 'پرداخت‌شده' }

describe('Select', () => {
  it('reads and writes the picked value', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: 'pending',
      field: (f) => <f.Select label="وضعیت" options={statuses} />,
    })
    const trigger = screen.getByRole('combobox', { name: /وضعیت/ })
    expect(trigger.textContent).toContain('در انتظار')
    fireEvent.click(trigger)
    const option = await screen.findByRole('option', { name: 'پرداخت‌شده' })
    // The select picks on a full pointer press, not on a bare click.
    fireEvent.pointerDown(option, { pointerType: 'mouse' })
    fireEvent.mouseDown(option)
    fireEvent.pointerUp(option, { pointerType: 'mouse' })
    fireEvent.mouseUp(option)
    fireEvent.click(option)
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('paid'))
  })

  it('keeps the order of a list with numeric ids, and one option disabled', async () => {
    renderField<string | undefined>({
      defaultValue: '10',
      field: (f) => (
        <f.Select
          label="شهر"
          options={[
            { value: '10', label: 'یزد' },
            { value: '2', label: 'اراک', disabled: true },
          ]}
        />
      ),
    })
    const trigger = screen.getByRole('combobox', { name: /شهر/ })
    expect(trigger.textContent).toContain('یزد')
    fireEvent.click(trigger)
    const options = await screen.findAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual(['یزد', 'اراک'])
    expect(options[1].getAttribute('aria-disabled')).toBe('true')
  })

  it("treats '' as nothing picked, unless an option has that value", async () => {
    const { submit, unmount } = renderField<string>({
      defaultValue: '',
      schema: z.string().min(1, 'وضعیت را انتخاب کنید'),
      field: (f) => <f.Select label="وضعیت" options={statuses} />,
    })
    expect(screen.getByRole('combobox').textContent).toContain('انتخاب کنید')
    submit()
    expect(await screen.findByText('وضعیت را انتخاب کنید')).toBeTruthy()
    unmount()

    renderField<string>({
      defaultValue: '',
      field: (f) => (
        <f.Select label="وضعیت" options={{ '': 'همه', ...statuses }} />
      ),
    })
    expect(screen.getByRole('combobox').textContent).toContain('همه')
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.string('وضعیت را انتخاب کنید'),
      field: (f) => <f.Select label="وضعیت" options={statuses} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('وضعیت را انتخاب کنید')).toBeTruthy()
  })

  it('shows the placeholder, not the raw value, while its options load', async () => {
    const { submit, onSubmit, unmount } = renderField<string | undefined>({
      defaultValue: 'sup-3',
      field: (f) => <f.Select label="تأمین‌کننده" options={[]} />,
    })
    expect(screen.getByRole('combobox').textContent).toBe('انتخاب کنید')
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('sup-3'))
    unmount()

    // Loaded, but this value is not one of them: it is not hidden.
    renderField<string | undefined>({
      defaultValue: 'sup-3',
      field: (f) => <f.Select label="تأمین‌کننده" options={statuses} />,
    })
    expect(screen.getByRole('combobox').textContent).toContain('sup-3')
  })
})
