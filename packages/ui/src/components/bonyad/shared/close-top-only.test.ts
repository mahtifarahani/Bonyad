import { beforeEach, expect, it, vi } from 'vitest'

import { closeTopOnly } from './close-top-only'

const change = (reason: string, event?: Event) => ({
  reason,
  event,
  cancel: vi.fn<() => void>(),
  canceled: false,
})
const handler = () => vi.fn<(open: boolean) => void>()
const down = () => document.dispatchEvent(new Event('pointerdown'))

/** Ends a press as its click does. */
async function click() {
  document.dispatchEvent(new Event('click'))
  await new Promise((done) => setTimeout(done, 1))
}

beforeEach(async () => {
  closeTopOnly(undefined)
  await click()
})

it('lets one press outside close only the overlay that hears it first', () => {
  const popover = handler()
  const dialog = handler()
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

it('counts a press that first takes the caret as one, however long it is held', async () => {
  const dialog = handler()
  down()
  closeTopOnly(undefined)(false, change('caret-move'))
  await new Promise((done) => setTimeout(done, 80))
  closeTopOnly(dialog)(false, change('outside-press', new Event('click')))
  expect(dialog).not.toHaveBeenCalled()

  await click()
  down()
  closeTopOnly(dialog)(false, change('outside-press', new Event('click')))
  expect(dialog).toHaveBeenCalledOnce()
})

it('does not take a list closed with Tab for a part of the next press', () => {
  const dialog = handler()
  down()
  document.dispatchEvent(new Event('keydown'))
  closeTopOnly(undefined)(false, change('focus-out'))
  closeTopOnly(dialog)(false, change('outside-press', new Event('click')))
  expect(dialog).toHaveBeenCalledOnce()
})

it('leaves the overlays below open when the top one refuses to close', () => {
  const dialog = handler()
  const press = new Event('click')
  const refused = change('outside-press', press)
  closeTopOnly((_open: boolean, details: typeof refused) => {
    details.canceled = true
  })(false, refused)
  closeTopOnly(dialog)(false, change('outside-press', press))
  expect(dialog).not.toHaveBeenCalled()
})
