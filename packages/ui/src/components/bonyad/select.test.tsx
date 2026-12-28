import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const items = [
  { label: 'Select a fruit', value: null },
  { label: 'Apple', value: 'apple' },
]

function Fruit({
  value,
  placeholder,
}: {
  value?: string
  placeholder?: string
}) {
  return (
    <Select items={items} defaultValue={value}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

describe('Select', () => {
  it("shows the null item's label while nothing is picked", () => {
    render(<Fruit />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.textContent).toBe('Select a fruit')
    expect(trigger.hasAttribute('data-placeholder')).toBe(true)
  })

  it('pads items that are in no SelectGroup, as a group does', async () => {
    render(<Fruit />)
    await userEvent.click(screen.getByRole('combobox'))
    const popup = document.querySelector('[data-slot="select-content"]')!
    expect(
      popup.querySelector(':scope > [data-slot="select-item"]'),
    ).toBeTruthy()
    expect(popup.className).toContain('has-[>[data-slot=select-item]]:p-1.5')
  })

  it('lets a placeholder win, and shows the picked item', () => {
    const { unmount } = render(<Fruit placeholder="Pick one" />)
    expect(screen.getByRole('combobox').textContent).toBe('Pick one')
    unmount()
    render(<Fruit value="apple" placeholder="Pick one" />)
    expect(screen.getByRole('combobox').textContent).toBe('Apple')
  })
})
