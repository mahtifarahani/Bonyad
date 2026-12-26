import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIcon,
} from '@/components/bonyad/listbox'
import { Field, FieldLabel } from '@/components/ui/field'

const option = (name: string) => screen.getByRole('option', { name })
const cities = (
  <>
    <ListboxItem value="teh">تهران</ListboxItem>
    <ListboxItem value="qom" disabled>
      قم
    </ListboxItem>
    <ListboxItem value="shz">شیراز</ListboxItem>
  </>
)

describe('Listbox', () => {
  it('picks one value, and the arrow keys pick as they move', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    render(
      <Listbox
        aria-label="شهر"
        defaultValue="teh"
        onValueChange={(value) => onValueChange(value)}
      >
        {cities}
      </Listbox>,
    )
    await userEvent.tab()
    expect(document.activeElement).toBe(option('تهران'))
    // Qom is disabled.
    await userEvent.keyboard('{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('shz')
    expect(option('شیراز').ariaSelected).toBe('true')
  })

  it('picks a list with multiple', async () => {
    const onValueChange = vi.fn<(value: string[]) => void>()
    render(
      <Listbox
        multiple
        aria-label="شهرها"
        onValueChange={(value) => onValueChange(value)}
      >
        {cities}
      </Listbox>,
    )
    await userEvent.click(option('شیراز'))
    await userEvent.click(option('تهران'))
    expect(onValueChange).toHaveBeenLastCalledWith(['shz', 'teh'])
    await userEvent.click(option('شیراز'))
    expect(onValueChange).toHaveBeenLastCalledWith(['teh'])
  })

  it('stays as the app says when controlled', async () => {
    render(
      <Listbox aria-label="شهر" value="teh">
        {cities}
      </Listbox>,
    )
    await userEvent.click(option('شیراز'))
    expect(option('تهران').ariaSelected).toBe('true')
  })

  it('works in a Field: its label names it and focuses it', async () => {
    render(
      <Field>
        <FieldLabel htmlFor="city">شهر</FieldLabel>
        <Listbox id="city" name="city" required aria-invalid defaultValue="shz">
          {cities}
        </Listbox>
      </Field>,
    )
    const listbox = screen.getByRole('listbox', { name: 'شهر' })
    expect(listbox.getAttribute('aria-invalid')).toBe('true')
    expect(listbox.ariaRequired).toBe('true')
    await userEvent.click(screen.getByText('شهر'))
    expect(document.activeElement).toBe(option('شیراز'))
  })

  it('submits its value, and nothing while disabled', () => {
    const data = (disabled: boolean) => {
      const { container, unmount } = render(
        <form>
          <Listbox
            aria-label="شهر"
            name="city"
            defaultValue="shz"
            disabled={disabled}
          >
            {cities}
          </Listbox>
        </form>,
      )
      const value = new FormData(container.querySelector('form')!).getAll(
        'city',
      )
      unmount()
      return value
    }
    expect(data(false)).toEqual(['shz'])
    expect(data(true)).toEqual([])
  })

  it('names its groups, and leaves an icon out of the name', () => {
    render(
      <Listbox aria-label="ارسال">
        <ListboxGroup>
          <ListboxGroupLabel>پیک</ListboxGroupLabel>
          <ListboxItem value="bike">
            <ListboxItemIcon>
              <svg>
                <title>موتور</title>
              </svg>
            </ListboxItemIcon>
            پیک موتوری
          </ListboxItem>
        </ListboxGroup>
      </Listbox>,
    )
    expect(screen.getByRole('group', { name: 'پیک' })).toBeTruthy()
    expect(option('پیک موتوری')).toBeTruthy()
  })

  it('is read and filled by an agent, by the name of its label', async () => {
    const agent = createAgent()
    render(
      <>
        <FieldLabel htmlFor="city">شهر</FieldLabel>
        <Listbox id="city" defaultValue="teh">
          {cities}
        </Listbox>
      </>,
    )
    const read = () => agent.snapshot().find(({ label }) => label === 'شهر')
    expect(read()).toMatchObject({ component: 'listbox', value: 'teh' })
    await act(async () => {
      await agent.act({
        steps: [{ ref: 'شهر', action: 'setValue', args: ['shz'] }],
      })
    })
    expect(read()).toMatchObject({ value: 'shz' })
  })
})
