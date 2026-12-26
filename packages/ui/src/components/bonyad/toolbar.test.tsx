import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  createToolbarController,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from '@/components/bonyad/toolbar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Toggle } from '@/components/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const focused = () =>
  document.activeElement?.getAttribute('aria-label') ??
  document.activeElement?.textContent

function Orders({ onSave }: { onSave?: () => void }) {
  return (
    <Toolbar aria-label="سفارش‌ها">
      <ToolbarButton onClick={onSave}>ذخیره</ToolbarButton>
      <ToolbarButton disabled>حذف</ToolbarButton>
      <ToolbarSeparator />
      <Toggle aria-label="ستاره‌دار">★</Toggle>
      <ToggleGroup aria-label="نما" defaultValue={['list']}>
        <ToggleGroupItem value="list">فهرست</ToggleGroupItem>
        <ToggleGroupItem value="grid">شبکه</ToggleGroupItem>
      </ToggleGroup>
      <Select items={[{ value: 'paid', label: 'پرداخت‌شده' }]}>
        <ToolbarButton render={<SelectTrigger size="sm" />} aria-label="وضعیت">
          <SelectValue placeholder="همه" />
        </ToolbarButton>
        <SelectContent>
          <SelectItem value="paid">پرداخت‌شده</SelectItem>
        </SelectContent>
      </Select>
      <DropdownMenu>
        <ToolbarButton render={<DropdownMenuTrigger />}>بیشتر</ToolbarButton>
        <DropdownMenuContent>
          <DropdownMenuItem>چاپ</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ToolbarInput aria-label="جستجو" />
      <ToolbarLink href="#export">خروجی</ToolbarLink>
    </Toolbar>
  )
}

const ORDER = [
  'ذخیره',
  'حذف',
  'ستاره‌دار',
  'فهرست',
  'شبکه',
  'وضعیت',
  'بیشتر',
  'جستجو',
  'خروجی',
]

describe('Toolbar', () => {
  it.each([
    ['rtl', '{ArrowLeft}'],
    ['ltr', '{ArrowRight}'],
  ] as const)(
    'is one tab stop for every kind of control, and the arrows walk them in %s',
    async (dir, next) => {
      render(
        <div dir={dir}>
          <Orders />
          <button>بعد</button>
        </div>,
      )
      await userEvent.tab()
      const walked = [focused()]
      for (let index = 1; index < ORDER.length; index++) {
        await userEvent.keyboard(next)
        walked.push(focused())
      }
      expect(walked).toEqual(ORDER)
      await userEvent.tab()
      expect(focused()).toBe('بعد')
    },
  )

  it('presses a button, and not a disabled one, which can still be reached', async () => {
    const onSave = vi.fn<() => void>()
    render(<Orders onSave={onSave} />)
    await userEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    expect(onSave).toHaveBeenCalledTimes(1)
    const remove = screen.getByRole<HTMLButtonElement>('button', {
      name: 'حذف',
    })
    expect(remove.ariaDisabled).toBe('true')
    expect(remove.disabled).toBe(false)
  })

  it('looks like our buttons: a small ghost one, or the variant it is given', () => {
    render(
      <Toolbar aria-label="نوار">
        <ToolbarButton>پیش‌فرض</ToolbarButton>
        <ToolbarButton variant="outline" size="default">
          دیگر
        </ToolbarButton>
      </Toolbar>,
    )
    expect(screen.getByText('پیش‌فرض').className).toContain('h-8.5')
    expect(screen.getByText('دیگر').className).toContain('h-10')
    expect(screen.getByText('دیگر').className).toContain('border-border')
  })

  it('turns a whole group off', () => {
    render(
      <Toolbar aria-label="نوار">
        <ToolbarGroup aria-label="تاریخچه" disabled>
          <ToolbarButton>واگرد</ToolbarButton>
        </ToolbarGroup>
      </Toolbar>,
    )
    expect(screen.getByRole('group', { name: 'تاریخچه' })).toBeTruthy()
    expect(screen.getByRole('button').ariaDisabled).toBe('true')
  })

  it('takes the focus from a controller', () => {
    const toolbar = createToolbarController()
    render(
      <Toolbar aria-label="نوار" controller={toolbar}>
        <ToolbarButton>اول</ToolbarButton>
      </Toolbar>,
    )
    act(() => toolbar.focus())
    expect(focused()).toBe('اول')
  })

  it('is read by an agent, and so is each control in it', () => {
    render(<Orders />)
    const labels = createAgent()
      .snapshot()
      .map(({ component, label }) => `${component}: ${label}`)
    expect(labels).toEqual(
      expect.arrayContaining([
        'toolbar: سفارش‌ها',
        'button: ذخیره',
        'toggle: ستاره‌دار',
        'select: وضعیت',
        'menu: بیشتر',
      ]),
    )
  })
})
