import { afterEach, expect, it, vi } from 'vitest'

import { closeTopOnly } from './close-top-only'

afterEach(() => vi.restoreAllMocks())

const change = (reason: string, event?: Event) => ({
  reason,
  event,
  cancel: vi.fn<() => void>(),
  canceled: false,
})

it('lets one press outside close only the overlay that hears it first', () => {
  const popover = vi.fn<(open: boolean) => void>()
  const dialog = vi.fn<(open: boolean) => void>()
  const press = new Event('pointerdown')
  closeTopOnly(popover)(false, change('outside-press', press))
  const second = change('outside-press', press)
  closeTopOnly(dialog)(false, second)
  expect(popover).toHaveBeenCalledOnce()
  expect(dialog).not.toHaveBeenCalled()
  expect(second.cancel).toHaveBeenCalledOnce()

  closeTopOnly(dialog)(false, change('outside-press', new Event('click')))
  expect(dialog).toHaveBeenCalledOnce()
})

it('counts a tap that first takes the caret as one press', () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(1000)
  closeTopOnly(undefined)(false, change('caret-move'))
  const dialog = vi.fn<(open: boolean) => void>()
  now.mockReturnValue(1002)
  closeTopOnly(dialog)(false, change('outside-press', new Event('click')))
  expect(dialog).not.toHaveBeenCalled()

  now.mockReturnValue(2000)
  closeTopOnly(dialog)(false, change('outside-press', new Event('click')))
  expect(dialog).toHaveBeenCalledOnce()
})
