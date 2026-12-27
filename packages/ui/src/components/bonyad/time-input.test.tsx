import type { ReactNode } from 'react'
import { createAgent } from '@ui-sdk/react/agent'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/components/bonyad/locale'
import { Field, FieldLabel } from '@/components/ui/field'
import { renderPersian } from '@/test/persian'

import { TimeInput } from './time-input'

type OnChange = (value: string | null) => void

const renderIn = (locale: string, node: ReactNode) =>
  render(<LocaleProvider locale={locale}>{node}</LocaleProvider>)
const part = (name: string) =>
  screen.getByRole<HTMLInputElement>('spinbutton', { name })
const shown = () => screen.getByRole('group').textContent

describe('TimeInput', () => {
  it.each(['۱۴۳۰', '١٤٣٠', '1430', '۱۴:۳۰'])(
    'reads %s and shows Persian digits on a 24-hour clock',
    async (text) => {
      const onValueChange = vi.fn<OnChange>()
      renderPersian(
        <TimeInput aria-label="ساعت" onValueChange={onValueChange} />,
      )
      await userEvent.click(part('ساعت'))
      await userEvent.keyboard(text)
      expect(shown()).toBe('۱۴:۳۰')
      expect(onValueChange.mock.lastCall?.[0]).toBe('14:30')
      expect(part('دقیقه').getAttribute('aria-valuetext')).toBe('۳۰')
    },
  )

  it('has AM and PM where the locale does', async () => {
    const onValueChange = vi.fn<OnChange>()
    renderIn(
      'en-US',
      <TimeInput
        aria-label="Time"
        defaultValue="14:30"
        onValueChange={onValueChange}
      />,
    )
    expect(shown()).toBe('02:30 PM')
    await userEvent.click(part('AM/PM'))
    await userEvent.keyboard('a')
    expect(shown()).toBe('02:30 AM')
    expect(onValueChange.mock.lastCall?.[0]).toBe('02:30')
  })

  it('says a half-typed time in the page’s language', async () => {
    const onProblemChange = vi.fn<OnChange>()
    renderPersian(
      <TimeInput
        aria-label="ساعت"
        max="18:00"
        onProblemChange={onProblemChange}
      />,
    )
    expect(onProblemChange).toHaveBeenLastCalledWith(null)
    await userEvent.click(part('ساعت'))
    await userEvent.keyboard('14')
    expect(onProblemChange).toHaveBeenLastCalledWith('ساعت را کامل وارد کنید')
    await userEvent.keyboard('30')
    expect(onProblemChange).toHaveBeenLastCalledWith(null)
    await userEvent.click(part('ساعت'))
    await userEvent.keyboard('20')
    expect(onProblemChange).toHaveBeenLastCalledWith(
      'این ساعت قابل انتخاب نیست',
    )
  })

  it('puts the browser’s own message in the page’s language, and takes it back', async () => {
    renderPersian(
      <form aria-label="فرم">
        <TimeInput aria-label="ساعت" max="18:00" />
      </form>,
    )
    const form = screen.getByRole<HTMLFormElement>('form')
    const message = () => {
      const valid = form.checkValidity()
      return valid ? null : part('ساعت').validationMessage
    }
    expect(message()).toBeNull()
    await userEvent.click(part('ساعت'))
    await userEvent.keyboard('14')
    expect(message()).toBe('ساعت را کامل وارد کنید')
    await userEvent.keyboard('30')
    expect(message()).toBeNull()
    await userEvent.click(part('ساعت'))
    await userEvent.keyboard('20')
    expect(message()).toBe('این ساعت قابل انتخاب نیست')
    await userEvent.click(part('ساعت'))
    await userEvent.keyboard('10')
    expect(message()).toBeNull()
  })

  it('has no problem while it is empty or read-only', () => {
    const onProblemChange = vi.fn<OnChange>()
    renderIn(
      'en-US',
      <>
        <TimeInput aria-label="Start" onProblemChange={onProblemChange} />
        <TimeInput
          aria-label="End"
          readOnly
          max="10:00"
          defaultValue="12:00"
          onProblemChange={onProblemChange}
        />
      </>,
    )
    expect(onProblemChange.mock.calls).toEqual([[null], [null]])
  })

  it('takes a 12-hour clock in Persian, numbers left to right', () => {
    renderPersian(
      <TimeInput aria-label="ساعت" hourCycle={12} defaultValue="14:30" />,
    )
    expect(shown()).toBe('۰۲:۳۰ ب.ظ.')
    const dirOf = (name: string) =>
      part(name).closest('[dir]')?.getAttribute('dir')
    expect(dirOf('دقیقه')).toBe('ltr')
    expect(dirOf('ق.ظ/ب.ظ')).toBe('rtl')
  })

  it('steps with the arrows and takes a pasted time', async () => {
    renderPersian(<TimeInput aria-label="ساعت" defaultValue="23:59" />)
    await userEvent.click(part('دقیقه'))
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}{ArrowUp}')
    expect(shown()).toBe('۰۰:۰۰')
    fireEvent.paste(part('ساعت'), {
      clipboardData: { getData: () => '۰۹:۱۵' },
    })
    expect(shown()).toBe('۰۹:۱۵')
  })

  it('marks a time outside min and max', () => {
    renderPersian(
      <TimeInput
        aria-label="ساعت"
        min="09:00"
        max="17:30"
        defaultValue="18:00"
      />,
    )
    expect(part('ساعت').getAttribute('aria-invalid')).toBe('true')
  })

  it('is named by its field label and seen by the agent bridge', async () => {
    const agent = createAgent()
    renderPersian(
      <Field>
        <FieldLabel htmlFor="opens">شروع کار</FieldLabel>
        <TimeInput id="opens" name="opens" />
      </Field>,
    )
    await userEvent.click(screen.getByText('شروع کار'))
    expect(document.activeElement).toBe(part('ساعت'))
    await act(async () => {
      await agent.act({
        steps: [{ ref: 'شروع کار', action: 'setValue', args: ['08:00'] }],
      })
    })
    expect(
      agent.snapshot().filter(({ label }) => label === 'شروع کار'),
    ).toEqual([
      expect.objectContaining({ component: 'time-input', value: '08:00' }),
    ])
    expect(screen.getByRole('group', { name: 'شروع کار' }).textContent).toBe(
      '۰۸:۰۰',
    )
  })
})
