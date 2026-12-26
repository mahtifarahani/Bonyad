import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const setWidth = (width: number) => {
  vi.stubGlobal('innerWidth', width)
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: width <= Number(/max-width: (\d+)px/.exec(query)?.[1] ?? 0),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

function Menu({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  return (
    <DropdownMenu defaultOpen onOpenChange={(open) => onOpenChange(open)}>
      <DropdownMenuTrigger>منو</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>خروج</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const pull = (element: HTMLElement, distance: number) => {
  const touch = (y: number) => ({ touches: [{ clientX: 100, clientY: y }] })
  fireEvent.touchStart(element, touch(100))
  fireEvent.touchMove(element, touch(100 + distance / 2))
  fireEvent.touchMove(element, touch(100 + distance))
}

describe('phone drawer', () => {
  beforeEach(() => vi.spyOn(performance, 'now').mockReturnValue(0))
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })
  const release = (element: HTMLElement) => {
    vi.spyOn(performance, 'now').mockReturnValue(1000)
    fireEvent.touchEnd(element, { touches: [] })
  }

  it('follows the finger and closes on a long pull', async () => {
    setWidth(390)
    const onOpenChange = vi.fn<(open: boolean) => void>()
    render(<Menu onOpenChange={onOpenChange} />)
    const menu = await screen.findByRole('menu')

    pull(menu, 200)
    expect(menu.style.getPropertyValue('--drawer-pull')).toBe('200px')
    release(menu)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('goes back after a short pull', async () => {
    setWidth(390)
    const onOpenChange = vi.fn<(open: boolean) => void>()
    render(<Menu onOpenChange={onOpenChange} />)
    const menu = await screen.findByRole('menu')

    pull(menu, 40)
    release(menu)
    expect(menu.style.getPropertyValue('--drawer-pull')).toBe('')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('does not move on a wide screen', async () => {
    setWidth(1280)
    render(<Menu onOpenChange={() => {}} />)
    const menu = await screen.findByRole('menu')

    pull(menu, 200)
    expect(menu.style.getPropertyValue('--drawer-pull')).toBe('')
  })
})

describe('Combobox on a phone', () => {
  afterEach(() => vi.unstubAllGlobals())
  const cities = ['تهران', 'شیراز']

  it('is a button with the value, and searches inside the drawer', async () => {
    setWidth(390)
    const onValueChange = vi.fn<(value: string | null) => void>()
    render(
      <Combobox
        items={cities}
        defaultValue="شیراز"
        onValueChange={(value: string | null) => onValueChange(value)}
      >
        <ComboboxInput aria-label="شهر" />
        <ComboboxContent>
          <ComboboxList>
            {(city: string) => (
              <ComboboxItem key={city} value={city}>
                {city}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    )
    const trigger = screen.getByRole('combobox', { name: 'شهر' })
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger.textContent).toBe('شیراز')

    await act(async () => fireEvent.click(trigger))
    const search = await screen.findByPlaceholderText('Search options')
    expect((search as HTMLInputElement).value).toBe('')
    fireEvent.change(search, { target: { value: 'تهر' } })
    const options = await screen.findAllByRole('option')
    expect(options).toHaveLength(1)
    await act(async () => fireEvent.click(options[0]!))
    expect(onValueChange).toHaveBeenLastCalledWith('تهران')
    expect(trigger.textContent).toBe('تهران')
  })

  it('marks disabled ComboboxInput group and trigger on a phone', () => {
    setWidth(390)
    const { container } = render(
      <Combobox items={cities} defaultValue="شیراز">
        <ComboboxInput aria-label="شهر" disabled />
        <ComboboxContent>
          <ComboboxList>
            {(city: string) => (
              <ComboboxItem key={city} value={city}>
                {city}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    )
    const trigger = screen.getByRole('combobox', { name: 'شهر' })
    expect(trigger).toHaveProperty('disabled', true)
    expect(trigger.className).toContain('disabled:opacity-50')
    expect(
      container
        .querySelector('[data-slot="input-group"]')
        ?.getAttribute('data-disabled'),
    ).toBe('true')
  })
})
