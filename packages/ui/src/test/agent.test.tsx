// UI SDK's agent bridge (WebMCP) sees and fills every control by its name, in Persian too.
import { createAgent } from '@ui-sdk/react/agent'
import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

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
})
