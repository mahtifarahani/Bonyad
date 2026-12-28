import { createAgent } from '@ui-sdk/react/agent'
import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderPersian } from '@/test/persian'

import { takeTokens } from './shared/tokens'
import { TokenInput, type TokenInputProps } from './token-input'

const show = (props: TokenInputProps = {}) => {
  const onValueChange = vi.fn<(value: string[]) => void>()
  const view = renderPersian(
    <TokenInput
      aria-label="برچسب‌ها"
      onValueChange={onValueChange}
      {...props}
    />,
  )
  return { ...view, onValueChange }
}
const field = (role = 'textbox') =>
  screen.getByRole<HTMLInputElement>(role, { name: 'برچسب‌ها' })
const chips = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-slot="combobox-chip"] bdi')].map(
    (chip) => chip.textContent,
  )

describe('takeTokens', () => {
  it('splits on both commas, semicolons, tabs and lines', () => {
    expect(takeTokens('الف، ب,ج؛د;\tه\r\n و ,', []).tokens).toEqual([
      'الف',
      'ب',
      'ج',
      'د',
      'ه',
      'و',
    ])
  })

  it('finds Arabic letters, other digits and capitals of one token', () => {
    expect(
      takeTokens('كيفي، A@B.IR، طرح ۲', ['کیفی', 'a@b.ir', 'طرح 2']),
    ).toEqual({
      tokens: [],
      duplicates: ['کیفی', 'a@b.ir', 'طرح 2'],
      rest: '',
    })
  })
})

describe('TokenInput', () => {
  it('makes a token with Enter, a comma, and on leaving', async () => {
    const { container, onValueChange } = show()
    await userEvent.type(field(), 'فوری{Enter}عمده،ویژه')
    expect(field().value).toBe('ویژه')
    await userEvent.tab()
    expect(chips(container)).toEqual(['فوری', 'عمده', 'ویژه'])
    expect(onValueChange).toHaveBeenLastCalledWith(['فوری', 'عمده', 'ویژه'])
    expect(field().value).toBe('')
  })

  it('pastes a column, with the text already typed', async () => {
    const { container } = show()
    await userEvent.type(field(), 'a')
    await userEvent.paste('1\nb2\nc3')
    expect(chips(container)).toEqual(['a1', 'b2', 'c3'])
  })

  it('leaves one pasted text in the input', async () => {
    const { container } = show()
    await userEvent.click(field())
    await userEvent.paste('سفارش عمده')
    expect(field().value).toBe('سفارش عمده')
    expect(chips(container)).toEqual([])
  })

  it('marks the chip of a repeated token and says so', async () => {
    const { container, onValueChange } = show({ defaultValue: ['کیفی'] })
    await userEvent.type(field(), 'كيفي{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(container.querySelector('[data-repeated]')?.textContent).toBe('کیفی')
    expect(screen.getByRole('status').textContent).toBe('در فهرست هست: کیفی')
  })

  it('keeps an invalid token, marked in words too', async () => {
    const { container, onValueChange } = show({
      isInvalid: (token) => !token.includes('@'),
    })
    await userEvent.type(field(), 'a@b.ir,sara,')
    expect(onValueChange).toHaveBeenLastCalledWith(['a@b.ir', 'sara'])
    const invalid = container.querySelectorAll('[data-invalid]')
    expect([...invalid].map((chip) => chip.textContent)).toEqual([
      'نامعتبر: sara',
    ])
  })

  it('stops at `max`, counts in Persian and keeps the rest as text', async () => {
    const { container } = show({ max: 2 })
    await userEvent.click(field())
    await userEvent.paste('یک، دو، سه، چهار')
    expect(chips(container)).toEqual(['یک', 'دو'])
    expect(field().value).toBe('سه, چهار')
    expect(screen.getByText('۲ از ۲')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('جای بیشتری نیست')
  })

  it('removes with Backspace, and with a button named after its token', async () => {
    const { container } = show({ defaultValue: ['یک', 'دو', 'سه'] })
    await userEvent.click(field())
    await userEvent.keyboard('{Backspace}')
    expect(chips(container)).toEqual(['یک', 'دو'])
    fireEvent.click(screen.getByRole('button', { name: 'حذف یک' }))
    expect(chips(container)).toEqual(['دو'])
  })

  it('is controlled, submits each token, and Enter on an empty field submits', async () => {
    const onSubmit = vi.fn<(tags: FormDataEntryValue[]) => void>()
    renderPersian(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(new FormData(event.currentTarget).getAll('tags'))
        }}
      >
        <TokenInput aria-label="برچسب‌ها" name="tags" value={['یک', 'دو']} />
        <button type="submit">ثبت</button>
      </form>,
    )
    await userEvent.type(field(), 'سه{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    await userEvent.type(field(), '{Enter}')
    expect(onSubmit).toHaveBeenCalledWith(['یک', 'دو'])
  })

  it('changes nothing while disabled or read-only', () => {
    const { container, unmount } = show({
      defaultValue: ['یک'],
      disabled: true,
    })
    expect(field().disabled).toBe(true)
    unmount()
    const next = show({ defaultValue: ['یک'], readOnly: true })
    expect(field().readOnly).toBe(true)
    expect(screen.queryByRole('button')).toBeNull()
    expect(chips(next.container)).toEqual(['یک'])
    expect(container).toBeTruthy()
  })

  it('suggests, but takes any other text', async () => {
    const { container } = show({ suggestions: ['فوری', 'عمده'] })
    await userEvent.type(field('combobox'), 'فو')
    expect(screen.getAllByRole('listbox')).toHaveLength(1)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(chips(container)).toEqual(['فوری'])
    await userEvent.type(field('combobox'), 'خرده{Enter}نو{Escape}')
    expect(chips(container)).toEqual(['فوری', 'خرده'])
    expect(field('combobox').value).toBe('نو')
    await userEvent.tab()
    expect(chips(container)).toEqual(['فوری', 'خرده', 'نو'])
  })

  it('is filled by an agent', async () => {
    const { onValueChange } = show({ defaultValue: ['یک'] })
    const agent = createAgent()
    expect(
      agent.snapshot().find(({ label }) => label === 'برچسب‌ها'),
    ).toMatchObject({ value: ['یک'] })
    await act(() =>
      agent.act({
        steps: [{ ref: 'برچسب‌ها', action: 'setValue', args: [['یک', 'تازه']] }],
      }),
    )
    expect(onValueChange).toHaveBeenLastCalledWith(['یک', 'تازه'])
  })

  it('styles placeholder with muted-foreground and fades disabled chips only once', () => {
    const { container } = show({
      defaultValue: ['یک'],
      placeholder: 'افزودن...',
      disabled: true,
    })
    expect(field().className).toContain('placeholder:text-muted-foreground')
    const chip = container.querySelector('[data-slot="combobox-chip"]')
    expect(chip?.className).not.toContain('has-disabled:opacity-50')
  })
})
