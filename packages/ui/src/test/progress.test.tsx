// The progress-track-locale patch (patches/progress-track-locale.patch).
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'

import { DirectionProvider } from '@/components/ui/direction'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@/components/ui/progress'

const inDirection = (direction: 'ltr' | 'rtl' | undefined, node: ReactNode) =>
  direction ? (
    <DirectionProvider direction={direction}>{node}</DirectionProvider>
  ) : (
    node
  )
const slots = (name: string) => document.querySelectorAll(`[data-slot=${name}]`)
// The slotted children of the root, in order (Base UI adds an unslotted node).
const order = () =>
  [...screen.getByRole('progressbar').children]
    .map((child) => child.getAttribute('data-slot'))
    .filter(Boolean)
const value = () =>
  document.querySelector('[data-slot=progress-value]')!.textContent

describe('Progress track', () => {
  it('renders one default track and indicator', () => {
    render(<Progress value={50} aria-label="بارگذاری" />)
    expect(slots('progress-track')).toHaveLength(1)
    expect(slots('progress-indicator')).toHaveLength(1)
    expect(order()).toEqual(['progress-track'])
  })

  it('appends the default track after a label and a value', () => {
    render(
      <Progress value={50}>
        <ProgressLabel>بارگذاری</ProgressLabel>
        <ProgressValue />
      </Progress>,
    )
    expect(slots('progress-track')).toHaveLength(1)
    expect(order()).toEqual([
      'progress-label',
      'progress-value',
      'progress-track',
    ])
  })

  it('uses a custom ProgressTrack in place of the default one', () => {
    render(
      <Progress value={50}>
        <ProgressLabel>بارگذاری</ProgressLabel>
        <ProgressTrack className="h-1">
          <ProgressIndicator className="bg-secondary" />
        </ProgressTrack>
        <ProgressValue />
      </Progress>,
    )
    expect(slots('progress-track')).toHaveLength(1)
    expect(slots('progress-indicator')).toHaveLength(1)
    expect(order()).toEqual([
      'progress-label',
      'progress-track',
      'progress-value',
    ])
    expect(slots('progress-track')[0].className).toContain('h-1')
    expect(slots('progress-indicator')[0].className).toContain('bg-secondary')
  })
})

describe('ProgressValue digits', () => {
  const progress = (direction: 'ltr' | 'rtl' | undefined, node?: ReactNode) =>
    render(
      inDirection(
        direction,
        <Progress value={50}>
          <ProgressLabel>بارگذاری</ProgressLabel>
          {node ?? <ProgressValue />}
        </Progress>,
      ),
    )

  it('reads Persian digits and ٪ in RTL, value and aria-valuetext', () => {
    progress('rtl')
    expect(value()).toBe('۵۰٪')
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe(
      '۵۰٪',
    )
  })

  it.each(['ltr' as const, undefined])('keeps 50%% in %s', (direction) => {
    progress(direction)
    expect(value()).toBe('50%')
  })

  it('formats a custom format in Persian in RTL', () => {
    render(
      <DirectionProvider direction="rtl">
        <Progress value={1250} max={2000} format={{ style: 'decimal' }}>
          <ProgressValue />
        </Progress>
      </DirectionProvider>,
    )
    expect(value()).toBe('۱٬۲۵۰')
  })

  it('an explicit locale wins over the direction', () => {
    render(
      <DirectionProvider direction="rtl">
        <Progress value={50} locale="en-US">
          <ProgressValue />
        </Progress>
      </DirectionProvider>,
    )
    expect(value()).toBe('50%')
  })

  it('renders what a children function returns', () => {
    progress(
      'rtl',
      <ProgressValue>
        {(formatted, raw) => `${raw} از ۱۰۰ (${formatted})`}
      </ProgressValue>,
    )
    expect(value()).toBe('50 از ۱۰۰ (۵۰٪)')
  })
})
