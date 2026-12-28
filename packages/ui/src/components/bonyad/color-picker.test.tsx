import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Field, FieldLabel } from '@/components/ui/field'
import { renderPersian } from '@/test/persian'

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from './color-picker'

type OnChange = (value: string) => void
const code = () => screen.getByRole<HTMLInputElement>('textbox')

describe('ColorPicker', () => {
  it('gives a hex string from any CSS color typed in it', async () => {
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <ColorPicker
        aria-label="رنگ"
        defaultValue="#0ea5e9"
        onValueChange={onValueChange}
      />,
    )
    expect(code().value).toBe('#0ea5e9')
    expect(code().dir).toBe('ltr')
    await userEvent.clear(code())
    await userEvent.type(code(), 'rebeccapurple{Enter}')
    expect(onValueChange.mock.lastCall?.[0]).toBe('#663399')
    expect(code().value).toBe('#663399')

    onValueChange.mockClear()
    await userEvent.clear(code())
    await userEvent.type(code(), 'no color')
    await userEvent.tab()
    expect(code().value).toBe('#663399')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('names its sliders and says their values in Persian', async () => {
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <ColorPicker
        aria-label="رنگ"
        defaultValue="#ff0000"
        onValueChange={onValueChange}
      >
        <ColorPickerArea />
        <ColorPickerSlider channel="hue" />
        <ColorPickerSlider channel="alpha" />
      </ColorPicker>,
    )
    const text = (name: string) =>
      screen.getByRole('slider', { name }).getAttribute('aria-valuetext')
    expect(text('اشباع و روشنایی')).toBe(
      'اشباع \u2068۱۰۰٪\u2069 و روشنایی \u2068۱۰۰٪\u2069',
    )
    expect(text('فام')).toBe('۰ درجه')
    expect(text('شفافیت')).toBe('\u2068۱۰۰٪\u2069')

    // Right to left, so the arrow to the left goes up.
    screen.getByRole('slider', { name: 'شفافیت' }).focus()
    await userEvent.keyboard('{Home}')
    expect(onValueChange.mock.lastCall?.[0]).toBe('#ff000000')
    expect(text('شفافیت')).toBe('\u2068۰٪\u2069')
  })

  it('picks a ready color, named by the app or by its code', async () => {
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <ColorPicker
        aria-label="رنگ"
        defaultValue="#ef4444"
        onValueChange={onValueChange}
      >
        <ColorPickerSwatches>
          <ColorPickerSwatchItem value="#ef4444" aria-label="قرمز" />
          <ColorPickerSwatchItem value="#22c55e" />
        </ColorPickerSwatches>
      </ColorPicker>,
    )
    expect(screen.getByRole('listbox', { name: 'رنگ‌های آماده' })).toBeTruthy()
    expect(
      screen
        .getByRole('option', { name: 'قرمز' })
        .getAttribute('aria-selected'),
    ).toBe('true')
    await userEvent.click(screen.getByRole('option', { name: '#22c55e' }))
    expect(onValueChange.mock.lastCall?.[0]).toBe('#22c55e')
  })

  it("keeps UI SDK's color names in English", () => {
    render(
      <ColorPicker aria-label="Color" defaultValue="#ffffff">
        <ColorPickerSwatches>
          <ColorPickerSwatchItem value="#000000" />
        </ColorPickerSwatches>
      </ColorPicker>,
    )
    expect(screen.getByRole('option', { name: 'black' })).toBeTruthy()
  })

  it('works in a field: name, focus, error, one blur', async () => {
    const onBlur = vi.fn<() => void>()
    renderPersian(
      <>
        <Field>
          <FieldLabel htmlFor="brand">رنگ برند</FieldLabel>
          <ColorPicker id="brand" aria-invalid name="brand" onBlur={onBlur} />
        </Field>
        <button type="button">بعدی</button>
      </>,
    )
    expect(screen.getByRole('group', { name: 'رنگ برند' })).toBeTruthy()
    await userEvent.click(screen.getByText('رنگ برند'))
    expect(document.activeElement).toBe(code())
    expect(code().getAttribute('aria-invalid')).toBe('true')
    await userEvent.tab({ shift: true })
    expect(onBlur).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button'))
    expect(onBlur).toHaveBeenCalledOnce()
  })

  it('does not change when disabled', async () => {
    renderPersian(
      <ColorPicker aria-label="رنگ" disabled defaultValue="#0ea5e9">
        <ColorPickerInput />
      </ColorPicker>,
    )
    expect(code().disabled).toBe(true)
  })

  it('is one control for the agent bridge', async () => {
    const agent = createAgent()
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <Field>
        <FieldLabel htmlFor="brand">رنگ برند</FieldLabel>
        <ColorPicker
          id="brand"
          defaultValue="#0ea5e9"
          onValueChange={onValueChange}
        />
      </Field>,
    )
    expect(agent.snapshot()).toEqual([
      expect.objectContaining({
        component: 'color-picker',
        label: 'رنگ برند',
        value: '#0ea5e9',
      }),
    ])
    await act(async () => {
      await agent.act({
        steps: [{ ref: 'رنگ برند', action: 'setValue', args: ['#ef4444'] }],
      })
    })
    expect(onValueChange.mock.lastCall?.[0]).toBe('#ef4444')
  })
})
