import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'
import { useFieldContext } from '../../formContext'

const cities = { teh: 'تهران', shz: 'شیراز', yzd: 'یزد' }
const option = (name: string) => screen.getByRole('option', { name })

describe('Listbox', () => {
  it('reads and writes one value', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: 'teh',
      field: (f) => <f.Listbox label="انبار" options={cities} />,
    })
    expect(screen.getByRole('listbox', { name: /انبار/ })).toBeTruthy()
    expect(option('تهران').ariaSelected).toBe('true')
    await userEvent.click(option('شیراز'))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('shz'))
  })

  it('writes a list with multiple', async () => {
    const { submit, onSubmit } = renderField<string[]>({
      defaultValue: ['teh'],
      field: (f) => <f.Listbox label="انبارها" options={cities} multiple />,
    })
    await userEvent.click(option('یزد'))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(['teh', 'yzd']))
  })

  it('is blurred when the focus leaves the list, not between its options', async () => {
    const Blurred = () => (
      <output>{String(useFieldContext().state.meta.isBlurred)}</output>
    )
    renderField<string[]>({
      defaultValue: [],
      field: (f) => (
        <>
          <f.Listbox label="انبارها" options={cities} multiple />
          <Blurred />
        </>
      ),
    })
    await userEvent.tab()
    expect(document.activeElement).toBe(option('تهران'))
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(option('شیراز'))
    expect(screen.getByRole('status').textContent).toBe('false')
    await userEvent.tab()
    expect(screen.getByRole('status').textContent).toBe('true')
  })

  it('shows the required asterisk and the error, and focuses the list after a failed submit', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.string('انبار را انتخاب کنید'),
      field: (f) => <f.Listbox label="انبار" options={cities} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('انبار را انتخاب کنید')).toBeTruthy()
    expect(screen.getByRole('listbox').getAttribute('aria-invalid')).toBe(
      'true',
    )
    await waitFor(() =>
      expect(screen.getByRole('listbox').contains(document.activeElement)).toBe(
        true,
      ),
    )
  })
})
