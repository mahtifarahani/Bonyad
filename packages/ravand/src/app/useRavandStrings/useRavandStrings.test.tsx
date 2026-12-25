import { formatDate, formatMoney, formatNumber } from '@bonyad/ui/lib/persian'
import { LocaleProvider } from '@bonyad/ui/locale'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../RavandProvider/RavandProvider'
import {
  enRavandStrings,
  faRavandStrings,
  RavandStringsContext,
} from '../strings'
import { useRavandStrings } from './useRavandStrings'

function Probe() {
  const t = useRavandStrings()
  return <p>{t.pageOf(2, 7)}</p>
}

describe('useRavandStrings', () => {
  it('is English with no provider', () => {
    render(<Probe />)
    expect(screen.getByText('Page 2 of 7')).toBeTruthy()
  })

  it("follows RavandProvider's locale, whatever its dir", () => {
    render(
      <RavandProvider locale="fa-IR" dir="ltr" theme={false}>
        <Probe />
      </RavandProvider>,
    )
    expect(screen.getByText('صفحهٔ ۲ از ۷')).toBeTruthy()
  })

  it("follows ui's LocaleProvider outside a RavandProvider", () => {
    render(
      <LocaleProvider locale="fa-IR">
        <Probe />
      </LocaleProvider>,
    )
    expect(screen.getByText('صفحهٔ ۲ از ۷')).toBeTruthy()
  })

  it('reads a RavandStringsContext set by the app', () => {
    render(
      <RavandStringsContext value={{ ...enRavandStrings, pageOf: () => 'p2' }}>
        <Probe />
      </RavandStringsContext>,
    )
    expect(screen.getByText('p2')).toBeTruthy()
  })
})

describe('Ravand strings', () => {
  it('format exactly like @bonyad/ui/lib/persian in Persian', () => {
    expect(faRavandStrings.formatNumber(1250000)).toBe(formatNumber(1250000))
    expect(faRavandStrings.formatMoney(1250000)).toBe(formatMoney(1250000))
    expect(faRavandStrings.formatMoney(5, 'ریال')).toBe(
      formatMoney(5, { unit: 'ریال' }),
    )
    expect(faRavandStrings.formatDate('2026-12-01')).toBe(
      formatDate('2026-12-01'),
    )
  })

  it('use Latin digits and the Gregorian calendar in English', () => {
    expect(enRavandStrings.formatNumber(1250000)).toBe('1,250,000')
    expect(enRavandStrings.formatMoney(1250000, 'USD')).toBe('1,250,000 USD')
    // A plain ISO date is a local date: no time-zone shift.
    expect(enRavandStrings.formatDate('2026-12-01')).toBe('Dec 1, 2026')
    expect(enRavandStrings.rowsSelected(1)).toBe('1 row selected')
    expect(enRavandStrings.rowsSelected(1200)).toBe('1,200 rows selected')
    expect(enRavandStrings.sortButtonLabel('Total', false)).toBe('Total, sort')
  })

  it('have the same keys in both languages, and no Persian in English', () => {
    expect(Object.keys(enRavandStrings).toSorted()).toEqual(
      Object.keys(faRavandStrings).toSorted(),
    )
    const persian = Object.entries(enRavandStrings).filter(([, value]) =>
      /[\u0600-\u06FF]/.test(
        typeof value === 'function'
          ? String((value as (arg: number) => unknown)(1))
          : value,
      ),
    )
    expect(persian.map(([key]) => key)).toEqual([])
  })
})
