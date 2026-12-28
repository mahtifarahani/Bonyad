import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { usePhoneDrawer } from '@/components/bonyad/shared/phone-drawer'

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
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

/** jsdom has neither of these, and a UI SDK sheet measures and dims with them. */
const stubSheetApis = () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Element.prototype.animate ??= () =>
    ({ pause() {}, cancel() {}, currentTime: 0 }) as unknown as Animation
}

// A confirm is never a UI SDK sheet, so Bonyad's own grip moves it. The sheets are UI SDK's, which
// needs a real layout: apps/storybook/tests/phone-drawer.interactions.spec.ts pulls those.
function Confirm({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  return (
    <AlertDialog defaultOpen onOpenChange={(open) => onOpenChange(open)}>
      <AlertDialogContent>
        <AlertDialogTitle>حذف شود؟</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const pull = (element: HTMLElement, distance: number) => {
  const touch = (y: number) => ({ touches: [{ clientX: 100, clientY: y }] })
  fireEvent.touchStart(element, touch(100))
  fireEvent.touchMove(element, touch(100 + distance / 2))
  fireEvent.touchMove(element, touch(100 + distance))
}

describe('phone drawer', () => {
  const height = vi.fn<() => number>()
  beforeEach(() => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      height.mockReturnValue(400),
    )
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })
  const release = (element: HTMLElement) => {
    vi.spyOn(performance, 'now').mockReturnValue(1000)
    fireEvent.touchEnd(element, { touches: [] })
  }
  const open = async (width: number) => {
    setWidth(width)
    const onOpenChange = vi.fn<(open: boolean) => void>()
    render(<Confirm onOpenChange={onOpenChange} />)
    const drawer = await screen.findByRole('alertdialog', { hidden: true })
    return { drawer, onOpenChange }
  }

  it('follows the finger and closes on a long pull', async () => {
    const { drawer, onOpenChange } = await open(390)
    pull(drawer, 200)
    expect(drawer.style.getPropertyValue('--drawer-pull')).toBe('200px')
    release(drawer)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('goes back after a short pull', async () => {
    const { drawer, onOpenChange } = await open(390)
    pull(drawer, 40)
    release(drawer)
    expect(drawer.style.getPropertyValue('--drawer-pull')).toBe('')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('closes a low drawer after half its height', async () => {
    const { drawer, onOpenChange } = await open(390)
    height.mockReturnValue(70)
    pull(drawer, 40)
    release(drawer)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('does not move on a wide screen', async () => {
    const { drawer } = await open(1280)
    pull(drawer, 200)
    expect(drawer.style.getPropertyValue('--drawer-pull')).toBe('')
  })

  it.each([
    [390, 'sheet'],
    [1280, 'popover'],
  ])('at %ipx a menu is a UI SDK %s', async (width, presentation) => {
    setWidth(width)
    stubSheetApis()
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>منو</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>خروج</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    const menu = await screen.findByRole('menu', { hidden: true })
    expect(menu.dataset.presentation).toBe(presentation)
  })
})

describe('Combobox on a phone', () => {
  beforeEach(() => {
    setWidth(390)
    stubSheetApis()
  })
  afterEach(() => vi.unstubAllGlobals())
  const cities = ['تهران', 'شیراز']
  const combobox = (
    onValueChange?: (value: string | null) => void,
    disabled = false,
  ) => (
    <Combobox
      items={cities}
      defaultValue="شیراز"
      onValueChange={(value: string | null) => onValueChange?.(value)}
    >
      <ComboboxInput aria-label="شهر" disabled={disabled} />
      <ComboboxContent>
        <ComboboxList>
          {(city: string) => (
            <ComboboxItem key={city} value={city}>
              {city}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
  const field = () =>
    screen.getByRole<HTMLInputElement>('combobox', {
      name: 'شهر',
      hidden: true,
    })
  const type = (value: string) =>
    act(async () => fireEvent.change(field(), { target: { value } }))

  it('shows the value, and searches from empty inside the drawer', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    render(combobox(onValueChange))
    expect(field().value).toBe('شیراز')

    await act(async () => fireEvent.click(field()))
    expect(field().value).toBe('')
    expect(field().placeholder).toBe('Search options')
    expect(field().closest('[data-slot=combobox-content]')).not.toBeNull()

    await type('تهر')
    const options = await screen.findAllByRole('option', { hidden: true })
    expect(options.map((option) => option.textContent)).toEqual(['تهران'])
    await act(async () => fireEvent.click(options[0]!))
    expect(onValueChange).toHaveBeenLastCalledWith('تهران')
    expect(field().value).toBe('تهران')
  })

  it('keeps its height while a search shortens the list', async () => {
    render(combobox())
    await act(async () => fireEvent.click(field()))
    const drawer = field().closest<HTMLElement>('[data-slot=combobox-content]')!
    const held = () => drawer.style.getPropertyValue('--drawer-held-height')
    vi.spyOn(drawer, 'offsetHeight', 'get').mockReturnValue(320)
    expect(held()).toBe('')
    await act(async () =>
      fireEvent.input(field(), { target: { value: 'تهر' } }),
    )
    expect(held()).toBe('320px')
  })

  it('keeps the value when the search is emptied', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    render(combobox(onValueChange))
    await act(async () => fireEvent.click(field()))
    await type('تهر')
    await type('')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('marks a disabled ComboboxInput and its group', () => {
    const { container } = render(combobox(undefined, true))
    expect(field().disabled).toBe(true)
    expect(field().className).toContain('disabled:opacity-50')
    expect(
      container
        .querySelector('[data-slot="input-group"]')
        ?.getAttribute('data-disabled'),
    ).toBe('true')
  })
})

describe('phone drawer listener cleanup', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('reference-counts the document input listener and detaches on unmount', () => {
    setWidth(390)
    const addSpy = vi.spyOn(document, 'addEventListener')
    const removeSpy = vi.spyOn(document, 'removeEventListener')

    function Subscriber() {
      usePhoneDrawer()
      return null
    }

    const first = render(<Subscriber />)
    const second = render(<Subscriber />)

    const inputAdds = () =>
      addSpy.mock.calls.filter(([type]) => type === 'input')
    const inputRemoves = () =>
      removeSpy.mock.calls.filter(([type]) => type === 'input')

    expect(inputAdds()).toHaveLength(1)
    expect(inputRemoves()).toHaveLength(0)

    first.unmount()
    expect(inputRemoves()).toHaveLength(0)

    second.unmount()
    expect(inputRemoves()).toHaveLength(1)
  })

  it('attaches mouse drag listeners only during a grip drag and detaches on end and unmount', async () => {
    setWidth(390)
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')

    const { unmount } = render(<Confirm onOpenChange={() => {}} />)
    const drawer = await screen.findByRole('alertdialog', { hidden: true })

    const mouseAdds = () =>
      addSpy.mock.calls.filter(
        ([type]) => type === 'mousemove' || type === 'mouseup',
      )
    const mouseRemoves = () =>
      removeSpy.mock.calls.filter(
        ([type]) => type === 'mousemove' || type === 'mouseup',
      )

    expect(mouseAdds()).toHaveLength(0)

    // Drag starts on the grip (clientY - top <= 20; top is 0 in jsdom).
    fireEvent.mouseDown(drawer, { button: 0, clientX: 100, clientY: 10 })
    expect(mouseAdds()).toHaveLength(2)

    fireEvent.mouseUp(window)
    expect(mouseRemoves()).toHaveLength(2)

    // Starting another drag and unmounting mid-drag also cleans up both listeners.
    fireEvent.mouseDown(drawer, { button: 0, clientX: 100, clientY: 10 })
    expect(mouseAdds()).toHaveLength(4)

    unmount()
    expect(mouseRemoves()).toHaveLength(4)
  })
})
