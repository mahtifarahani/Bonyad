import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const original = Element.prototype.animate

beforeEach(() => vi.resetModules())
afterEach(() => {
  Element.prototype.animate = original
})

const install = async (animate: Element['animate']) => {
  Element.prototype.animate = animate
  const { allowBackdropAnimation } = await import('./backdrop-animation')
  allowBackdropAnimation()
}

it('keeps a sheet working where the browser cannot animate a backdrop', async () => {
  const animate = vi.fn<Element['animate']>((_keyframes, options) => {
    if (typeof options === 'object' && options.pseudoElement)
      throw new SyntaxError('unsupported pseudo-element')
    return { cancel() {} } as Animation
  })
  await install(animate)
  const element = document.createElement('div')
  const frames = { opacity: [0, 1] }

  element.animate(frames, { duration: 200, pseudoElement: '::backdrop' })
  expect(animate).toHaveBeenLastCalledWith([], { duration: 200 })

  // Every other animation is the browser's own.
  element.animate(frames, { duration: 200 })
  expect(animate).toHaveBeenLastCalledWith(frames, { duration: 200 })
  expect(() => element.animate(frames, { pseudoElement: '::unknown' })).toThrow(
    SyntaxError,
  )
})

it('changes nothing where the browser can', async () => {
  const animate = vi.fn<Element['animate']>(
    () => ({ cancel() {} }) as Animation,
  )
  await install(animate)
  expect(Element.prototype.animate).toBe(animate)
})
