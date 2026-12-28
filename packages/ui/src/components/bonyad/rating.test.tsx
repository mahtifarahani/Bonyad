import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { renderPersian } from '@/test/persian'

import { Rating } from './rating'

describe('Rating', () => {
  it('selects whole and half stars, formats Persian labels, and supports keyboard', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    renderPersian(
      <Rating
        aria-label="امتیاز کالا"
        defaultValue={2}
        onValueChange={onValueChange}
      />,
    )

    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(5)
    expect(radios[0].getAttribute('aria-label')).toBe('۱ از ۵ ستاره')
    expect(radios[1].getAttribute('aria-checked')).toBe('true')

    await userEvent.click(radios[3])
    expect(onValueChange).toHaveBeenLastCalledWith(4, expect.anything())
    expect(radios[3].getAttribute('aria-checked')).toBe('true')

    radios[3].focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith(5, expect.anything())
    await userEvent.keyboard('{ArrowUp}')
    expect(onValueChange).toHaveBeenLastCalledWith(4, expect.anything())
  })

  it('supports read-only with halves and English labels in LTR', () => {
    render(
      <DirectionProvider direction="ltr">
        <Rating value={3.5} readOnly />
      </DirectionProvider>,
    )

    const img = screen.getByRole('img', { name: '3.5 of 5 stars' })
    expect(img).toBeDefined()
    const items = img.querySelectorAll('[data-slot="rating-item"]')
    expect(items).toHaveLength(5)
    expect(items[2].hasAttribute('data-filled')).toBe(true)
    expect(items[3].hasAttribute('data-partial')).toBe(true)
    expect(
      (items[3] as HTMLElement).style.getPropertyValue('--rating-fill'),
    ).toBe('0.5')
  })

  it('works controlled and deselectable', async () => {
    function Controlled() {
      const [score, setScore] = useState<number | null>(3)
      return (
        <Rating
          aria-label="Score"
          value={score}
          onValueChange={(next) => setScore(next)}
          deselectable
        />
      )
    }

    render(<Controlled />)
    const third = screen.getByRole('radio', { name: '3 of 5 stars' })
    expect(third.getAttribute('aria-checked')).toBe('true')
    await userEvent.click(third)
    expect(third.getAttribute('aria-checked')).toBe('false')
  })

  it('is visible and controllable through the UI SDK agent bridge', async () => {
    const agent = createAgent()
    const onValueChange = vi.fn<(value: number | null) => void>()
    renderPersian(
      <Rating
        aria-label="امتیاز خدمات"
        defaultValue={2}
        onValueChange={onValueChange}
      />,
    )

    const entry = agent.snapshot().find((c) => c.label === 'امتیاز خدمات')
    expect(entry).toBeDefined()
    expect(entry?.value).toBe('2')

    await act(async () => {
      const res = await agent.act({
        steps: [{ ref: 'امتیاز خدمات', action: 'setValue', args: ['4'] }],
      })
      expect(res.ok).toBe(true)
    })
    expect(onValueChange).toHaveBeenLastCalledWith(4, expect.anything())
  })
})
