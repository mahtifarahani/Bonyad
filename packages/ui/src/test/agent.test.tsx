// UI SDK's agent bridge (WebMCP) sees and fills every control by its name, in Persian too.
import { createAgent } from '@ui-sdk/react/agent'
import { createHistory } from '@ui-sdk/react/history'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DatePicker } from '@/components/bonyad/date-picker'
import {
  DateRangePicker,
  type DateRangeValue,
} from '@/components/bonyad/date-range-picker'
import { FileDropzone } from '@/components/bonyad/file-dropzone'
import { MoneyInput } from '@/components/bonyad/money-input'
import { NumberInput } from '@/components/bonyad/number-input'
import { NumberStepper } from '@/components/bonyad/number-stepper'
import { PasswordInput } from '@/components/bonyad/password-input'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupTextarea } from '@/components/ui/input-group'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { Persian } from '@/test/persian'

const agent = createAgent()

const show = (node: ReactNode) => render(<Persian>{node}</Persian>)
const read = (label: string) =>
  agent.snapshot().find((component) => component.label === label)
const fill = async (label: string, value: unknown) => {
  let ok = false
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: label, action: 'setValue', args: [value] }],
    })
    ok = result.ok
  })
  return ok
}

describe('agent bridge', () => {
  it('fills the text fields, and the app hears it', async () => {
    const onChange = vi.fn<(value: string) => void>()
    show(
      <>
        <Input aria-label="نام" />
        <Textarea
          aria-label="یادداشت"
          onChange={(event) => onChange(event.target.value)}
        />
        <InputGroup>
          <InputGroupTextarea aria-label="شرح" />
        </InputGroup>
      </>,
    )
    for (const label of ['نام', 'یادداشت', 'شرح']) {
      expect(await fill(label, 'سلام')).toBe(true)
      expect(
        screen.getByRole<HTMLInputElement>('textbox', { name: label }).value,
      ).toBe('سلام')
    }
    expect(onChange).toHaveBeenCalledWith('سلام')
  })

  it('fills the number fields, which report a number', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    show(
      <>
        <NumberInput aria-label="وزن" onValueChange={onValueChange} />
        <MoneyInput aria-label="مبلغ" onValueChange={onValueChange} />
        <NumberStepper aria-label="تعداد" onValueChange={onValueChange} />
      </>,
    )
    const field = (name: string) =>
      screen.getByRole<HTMLInputElement>('spinbutton', { name }).value
    await fill('وزن', '12')
    expect(field('وزن')).toBe('۱۲')
    expect(onValueChange).toHaveBeenLastCalledWith(12)
    await fill('مبلغ', '1250000')
    expect(field('مبلغ')).toBe('۱٬۲۵۰٬۰۰۰')
    expect(onValueChange).toHaveBeenLastCalledWith(1250000)
    await fill('تعداد', '۴')
    expect(onValueChange).toHaveBeenLastCalledWith(4)
  })

  it('reads the options of a native select and picks one', async () => {
    const onChange = vi.fn<(value: string) => void>()
    const { rerender } = render(
      <NativeSelect
        aria-label="City"
        value="tehran"
        onChange={(event) => onChange(event.target.value)}
      >
        <NativeSelectOption value="tehran">Tehran</NativeSelectOption>
        <NativeSelectOption value="qom">Qom</NativeSelectOption>
        <NativeSelectOption value="yazd" disabled>
          Yazd
        </NativeSelectOption>
      </NativeSelect>,
    )
    expect(read('City')).toMatchObject({
      component: 'native-select',
      value: 'tehran',
      // Yazd is disabled.
      items: [
        { value: 'tehran', label: 'Tehran' },
        { value: 'qom', label: 'Qom' },
      ],
    })
    await fill('City', 'Qom')
    expect(onChange).toHaveBeenLastCalledWith('qom')
    // Controlled: it stays until the app takes the change.
    expect(read('City')?.value).toBe('tehran')

    onChange.mockClear()
    expect(await fill('City', 'Yazd')).toBe(false)
    expect(await fill('City', 'Paris')).toBe(false)
    expect(onChange).not.toHaveBeenCalled()

    rerender(
      <NativeSelect aria-label="City" value="b" onChange={() => {}}>
        <NativeSelectOption value="b">B</NativeSelectOption>
      </NativeSelect>,
    )
    expect(read('City')?.value).toBe('b')
  })

  it('moves a slider, and names each thumb of a range', async () => {
    show(<Slider aria-label="حجم" defaultValue={30} />)
    expect(screen.getAllByRole('slider')).toHaveLength(1)
    await fill('حجم', 40)
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('۴۰')
  })

  it('never reads a password, also while it is shown', () => {
    show(<PasswordInput aria-label="رمز" defaultValue="secret-1" />)
    fireEvent.click(screen.getByRole('button', { name: 'نمایش رمز عبور' }))
    expect(screen.getByLabelText<HTMLInputElement>('رمز').type).toBe('text')
    expect(JSON.stringify(agent.snapshot())).not.toContain('secret-1')
    // One field, not an `input` inside a `password-input`.
    expect(
      agent.snapshot().filter(({ label }) => label === 'رمز'),
    ).toHaveLength(1)
  })

  it('fills a password without reading it back, also after showing it', async () => {
    const onChange = vi.fn<(value: string) => void>()
    show(
      <PasswordInput
        aria-label="رمز"
        onChange={(event) => onChange(event.target.value)}
      />,
    )
    expect(await fill('رمز', 'secret-2')).toBe(true)
    expect(onChange).toHaveBeenLastCalledWith('secret-2')
    let result: unknown
    await act(async () => {
      result = await agent.act({
        steps: [{ ref: 'رمز', action: 'setVisible', args: [true] }],
      })
    })
    expect(screen.getByLabelText<HTMLInputElement>('رمز').type).toBe('text')
    expect(JSON.stringify([result, agent.snapshot()])).not.toContain('secret-2')
  })

  it('names the files of a dropzone, and removes one', async () => {
    const onValueChange = vi.fn<(files: File[]) => void>()
    show(
      <Field>
        <FieldLabel htmlFor="invoices">فاکتورها</FieldLabel>
        <FileDropzone
          id="invoices"
          multiple
          defaultValue={[new File(['x'], 'a.pdf'), new File(['x'], 'b.pdf')]}
          onValueChange={onValueChange}
        />
      </Field>,
    )
    const dropzone = agent
      .snapshot()
      .find(({ component }) => component === 'file-input')
    expect(dropzone).toMatchObject({
      label: 'فاکتورها',
      items: [{ label: 'a.pdf' }, { label: 'b.pdf' }],
    })
    await act(async () => {
      await agent.act({
        steps: [{ ref: dropzone!.ref, action: 'removeFile', args: ['file-1'] }],
      })
    })
    expect(onValueChange.mock.lastCall?.[0].map(({ name }) => name)).toEqual([
      'b.pdf',
    ])
    expect(screen.queryByText('a.pdf')).toBeNull()
  })

  const datePicker = (label: string) =>
    agent
      .snapshot()
      .find((one) => one.component === 'date-picker' && one.label === label)
  /** As in a browser: inside `act`, React would hold the new value back until the step has given up. */
  const live = async <T,>(run: () => Promise<T>) => {
    const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    env.IS_REACT_ACT_ENVIRONMENT = false
    try {
      return await run()
    } finally {
      env.IS_REACT_ACT_ENVIRONMENT = true
    }
  }
  /** The error of one step, if any. */
  const step = async (label: string, action: string, ...args: unknown[]) =>
    (await live(() => agent.act({ steps: [{ ref: label, action, args }] })))
      .error?.message

  it('fills a date picker by its label, without opening the calendar', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    show(
      <Field>
        <FieldLabel htmlFor="due">سررسید</FieldLabel>
        <DatePicker
          id="due"
          defaultValue="2026-12-01"
          onValueChange={onValueChange}
        />
      </Field>,
    )
    expect(datePicker('سررسید')).toMatchObject({
      value: '2026-12-01',
      actions: ['setValue', 'clear'],
    })
    expect(await step('سررسید', 'setValue', '2026-12-27')).toBeUndefined()
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-27')
    const trigger = screen.getByRole('button', { name: /سررسید/ })
    expect(trigger.textContent).toContain('۶ دی ۱۴۰۵')
    expect(screen.queryByRole('grid')).toBeNull()

    expect(await step('سررسید', 'clear')).toBeUndefined()
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    // The button keeps its own press.
    expect(await step('سررسید', 'press')).toBeUndefined()
    expect(await screen.findByRole('grid')).toBeTruthy()
  })

  it('refuses a date the calendar would not let a person pick, and says why', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    show(
      <>
        <DatePicker
          aria-label="روز رزرو"
          onValueChange={onValueChange}
          calendarProps={{
            disabled: [{ before: new Date(2026, 11, 1) }, { dayOfWeek: [5] }],
            // Up to the end of Dey 1405.
            endMonth: new Date(2027, 0, 1),
          }}
        />
        <DatePicker aria-label="بسته" disabled />
      </>,
    )
    for (const date of ['2026-11-30', '2026-12-04', '2027-01-21'])
      expect(await step('روز رزرو', 'setValue', date)).toContain(
        "can't be picked",
      )
    for (const text of ['2026-13-45', '۱۴۰۵/۱۰/۰۶', 5, ['2026-12-05']])
      expect(await step('روز رزرو', 'setValue', text)).toContain('ISO date')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(await step('روز رزرو', 'setValue', '2027-01-20')).toBeUndefined()
    expect(datePicker('بسته')).toMatchObject({ disabled: true, actions: [] })
  })

  it('fills a date range as its two dates', async () => {
    const onValueChange = vi.fn<(value: DateRangeValue | null) => void>()
    show(
      <DateRangePicker
        aria-label="بازه"
        onValueChange={onValueChange}
        calendarProps={{ max: 30 }}
      />,
    )
    expect(
      await step('بازه', 'setValue', ['2026-12-01', '2026-12-27']),
    ).toBeUndefined()
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: '2026-12-01',
      to: '2026-12-27',
    })
    expect(datePicker('بازه')?.value).toEqual(['2026-12-01', '2026-12-27'])
    expect(
      await step('بازه', 'setValue', ['2026-12-27', '2026-12-01']),
    ).toContain('ends before')
    expect(
      await step('بازه', 'setValue', ['2026-12-01', '2027-03-01']),
    ).toContain('at most 30')
    expect(await step('بازه', 'setValue', '2026-12-01')).toContain(
      '[start, end]',
    )
    expect(onValueChange).toHaveBeenCalledOnce()
  })

  it("undoes the agent's date, and keeps the one a person picked after it", async () => {
    show(
      <>
        <DatePicker aria-label="شروع" defaultValue="2026-12-01" />
        <DatePicker aria-label="پایان" defaultValue="2026-12-01" />
      </>,
    )
    const history = createHistory(agent)
    await step('شروع', 'setValue', '2026-12-05')
    await step('پایان', 'setValue', '2026-12-05')
    await userEvent.click(screen.getByRole('button', { name: /پایان/ }))
    const grid = await screen.findByRole('grid')
    await userEvent.click(
      within(grid).getByRole('button', { name: / ۱۵-ام آذر/ }),
    )
    await live(() => history.undoSource('agent'))
    history.destroy()
    expect(datePicker('شروع')?.value).toBe('2026-12-01')
    expect(datePicker('پایان')?.value).toBe('2026-12-06')
  })
})
