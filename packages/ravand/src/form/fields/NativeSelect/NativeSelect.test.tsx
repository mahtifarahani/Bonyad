import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const cities = { teh: 'تهران', shz: 'شیراز' }

describe('NativeSelect', () => {
  it('reads and writes the picked value; the empty option is undefined', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: 'teh',
      field: (f) => <f.NativeSelect label="شهر" options={cities} />,
    })
    const select = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'شهر',
    })
    expect(select.value).toBe('teh')
    fireEvent.change(select, { target: { value: 'shz' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith('shz'))
    fireEvent.change(select, { target: { value: '' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(undefined))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.string('شهر را انتخاب کنید'),
      field: (f) => <f.NativeSelect label="شهر" options={cities} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('شهر را انتخاب کنید')).toBeTruthy()
  })
})
