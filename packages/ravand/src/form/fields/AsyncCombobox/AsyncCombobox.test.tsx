import { queryOptions } from '@tanstack/react-query'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

interface Customer {
  id: string
  name: string
}
const customers: Customer[] = [
  { id: '1', name: 'علی رضایی' },
  { id: '2', name: 'مریم احمدی' },
  { id: '3', name: 'رضا کریمی' },
]

const search = vi.fn<(text: string) => Promise<Customer[]>>(async (text) =>
  customers.filter((c) => c.name.includes(text)),
)
const customersQuery = (text: string) =>
  queryOptions({
    queryKey: ['customers', text],
    queryFn: () => search(text),
  })

describe('AsyncCombobox', () => {
  it('searches with the debounced text and writes the picked id', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: undefined,
      field: (f) => (
        <f.AsyncCombobox
          label="مشتری"
          query={customersQuery}
          getLabel={(c) => c.name}
          getValue={(c) => c.id}
        />
      ),
    })
    const input = screen.getByRole('combobox', { name: /مشتری/ })
    search.mockClear()
    fireEvent.change(input, { target: { value: 'م' } })
    fireEvent.change(input, { target: { value: 'مریم' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    await waitFor(() => expect(search).toHaveBeenCalledWith('مریم'))
    // One search for the final text: the keystroke in between was debounced away.
    expect(search.mock.calls.map(([text]) => text)).toEqual(['مریم'])
    await waitFor(() =>
      expect(screen.queryByRole('option', { name: 'علی رضایی' })).toBeNull(),
    )
    fireEvent.click(screen.getByRole('option', { name: 'مریم احمدی' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('2'))
  })

  it('shows initialLabel for the current value', () => {
    renderField<string | undefined>({
      defaultValue: '3',
      field: (f) => (
        <f.AsyncCombobox
          label="مشتری"
          query={customersQuery}
          getLabel={(c) => c.name}
          getValue={(c) => c.id}
          initialLabel="رضا کریمی"
        />
      ),
    })
    expect(
      screen.getByRole<HTMLInputElement>('combobox', { name: /مشتری/ }).value,
    ).toBe('رضا کریمی')
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.string('مشتری را انتخاب کنید'),
      field: (f) => (
        <f.AsyncCombobox
          label="مشتری"
          query={customersQuery}
          getLabel={(c) => c.name}
          getValue={(c) => c.id}
        />
      ),
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('مشتری را انتخاب کنید')).toBeTruthy()
  })

  it('shows no raw id while the first options load, then the label', async () => {
    let load: (found: Customer[]) => void = () => {}
    const slowQuery = (text: string) =>
      queryOptions({
        queryKey: ['slow-customers', text],
        queryFn: () => new Promise<Customer[]>((resolve) => (load = resolve)),
      })
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: '3',
      field: (f) => (
        <f.AsyncCombobox
          label="مشتری"
          query={slowQuery}
          getLabel={(c) => c.name}
          getValue={(c) => c.id}
        />
      ),
    })
    const input = screen.getByRole<HTMLInputElement>('combobox')
    expect(input.value).toBe('')
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith('3'))
    load(customers)
    await waitFor(() => expect(input.value).toBe('رضا کریمی'))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2))
    expect(onSubmit).toHaveBeenLastCalledWith('3')
  })

  it('shows the error message instead of noMatches when the query fails', async () => {
    const failingQuery = (text: string) =>
      queryOptions({
        queryKey: ['failing-customers', text],
        queryFn: async (): Promise<Customer[]> => {
          throw new Error('Failed to load customers')
        },
        retry: false,
      })
    renderField<string | undefined>({
      defaultValue: undefined,
      field: (f) => (
        <f.AsyncCombobox
          label="مشتری"
          query={failingQuery}
          getLabel={(c) => c.name}
          getValue={(c) => c.id}
        />
      ),
    })
    const input = screen.getByRole('combobox', { name: /مشتری/ })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    const message = await screen.findByText('Failed to load customers')
    expect(message.className).toContain('text-destructive')
    expect(screen.queryByText('موردی پیدا نشد')).toBeNull()
  })
})
