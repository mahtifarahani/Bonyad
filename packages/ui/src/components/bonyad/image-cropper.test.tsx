import { createAgent } from '@ui-sdk/react/agent'
import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderPersian } from '@/test/persian'

import { type ImageCrop, ImageCropper } from './image-cropper'

type OnChange = (crop: Required<ImageCrop>) => void

/** jsdom loads no image: say it is 600 by 400. */
const load = (container: HTMLElement) => {
  const image = container.querySelector('img')!
  Object.defineProperty(image, 'naturalWidth', { value: 600 })
  Object.defineProperty(image, 'naturalHeight', { value: 400 })
  fireEvent.load(image)
}
const area = () => screen.getByRole('slider', { name: 'بخش برش' })

describe('ImageCropper', () => {
  it('starts at its aspect ratio and moves with the keyboard', async () => {
    const onCropChange = vi.fn<OnChange>()
    const { container } = renderPersian(
      <ImageCropper
        aria-label="برش عکس"
        src="photo.png"
        aspectRatio={1}
        onCropChange={onCropChange}
      />,
    )
    load(container)
    expect(onCropChange.mock.lastCall?.[0]).toMatchObject({
      x: 140,
      y: 40,
      width: 320,
      height: 320,
    })
    expect(area().getAttribute('aria-valuetext')).toBe('۳۲۰ × ۳۲۰')
    act(() => area().focus())
    await userEvent.keyboard('{ArrowRight}')
    expect(onCropChange.mock.lastCall?.[0].x).toBe(141)
    await userEvent.keyboard('+')
    expect(onCropChange.mock.lastCall?.[0].width).toBeLessThan(320)
  })

  it('names its controls in Persian, and turns and flips', async () => {
    const onCropChange = vi.fn<OnChange>()
    const { container } = renderPersian(
      <ImageCropper
        aria-label="برش عکس"
        src="photo.png"
        onCropChange={onCropChange}
      />,
    )
    load(container)
    expect(
      screen.getAllByRole('slider').map((slider) => slider.ariaLabel),
    ).toEqual([
      'بخش برش',
      'گوشهٔ بالا چپ',
      'گوشهٔ بالا راست',
      'گوشهٔ پایین چپ',
      'گوشهٔ پایین راست',
      'بزرگ‌نمایی',
    ])
    expect(
      screen
        .getByRole('slider', { name: 'بزرگ‌نمایی' })
        .getAttribute('aria-valuetext'),
    ).toMatch(/^\u2068[۰-۹]+٪\u2069$/)
    await userEvent.click(screen.getByRole('button', { name: 'چرخاندن' }))
    expect(onCropChange.mock.lastCall?.[0].rotation).toBe(90)
    await userEvent.click(screen.getByRole('button', { name: 'قرینه کردن' }))
    expect(onCropChange.mock.lastCall?.[0].flipX).toBe(true)
  })

  it('shows no handles in a frame', () => {
    const { container } = renderPersian(
      <ImageCropper
        aria-label="برش عکس"
        src="photo.png"
        mode="frame"
        shape="circle"
        aspectRatio={1}
      />,
    )
    load(container)
    expect(screen.getAllByRole('slider')).toHaveLength(2)
  })

  it('is seen by the agent bridge', async () => {
    const agent = createAgent()
    const { container } = renderPersian(
      <ImageCropper aria-label="برش عکس" src="photo.png" />,
    )
    load(container)
    const read = () => agent.snapshot().find(({ label }) => label === 'برش عکس')
    expect(read()).toMatchObject({ component: 'image-cropper' })
    expect(read()?.actions).toEqual(
      expect.arrayContaining(['setCrop', 'rotate']),
    )
  })
})
