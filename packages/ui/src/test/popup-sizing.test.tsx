// DropdownMenu single-line items + auto width (patches/submenu-slide-rtl.patch)
// and Select below-trigger default + auto width (patches/craft-fields.patch).
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

describe('DropdownMenu sizing and single-line items', () => {
  it('sizes content to its items and keeps items single-line', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>…</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>مشاهده جزئیات</DropdownMenuItem>
          <DropdownMenuCheckboxItem checked>
            نمایش ستون‌ها
          </DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value="a">
            <DropdownMenuRadioItem value="a">گزینه اول</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>زیرمنو</DropdownMenuSubTrigger>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    )

    const content = document.querySelector(
      '[data-slot="dropdown-menu-content"]',
    )
    expect(content).not.toBeNull()
    expect(content!.className).toContain('w-auto')
    expect(content!.className).toContain(
      'min-w-[max(8rem,var(--anchor-width))]',
    )
    expect(content!.className).toContain('max-w-(--available-width)')
    expect(content!.className).not.toContain('w-(--anchor-width)')

    for (const slot of [
      'dropdown-menu-item',
      'dropdown-menu-checkbox-item',
      'dropdown-menu-radio-item',
      'dropdown-menu-sub-trigger',
    ]) {
      const el = document.querySelector(`[data-slot="${slot}"]`)
      expect(el).not.toBeNull()
      expect(el!.className).toContain('whitespace-nowrap')
    }
  })
})

describe('Select positioning and sizing', () => {
  it('opens below the trigger by default and grows to fit long options', () => {
    render(
      <Select open defaultValue="new">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="new">عضویت‌های جدید</SelectItem>
          <SelectItem value="ai">درخواست‌های هوش مصنوعی</SelectItem>
        </SelectContent>
      </Select>,
    )

    const content = document.querySelector('[data-slot="select-content"]')
    expect(content).not.toBeNull()
    expect(content!.getAttribute('data-align-trigger')).toBe('false')
    expect(content!.className).toContain('w-auto')
    expect(content!.className).toContain(
      'min-w-[max(9rem,var(--anchor-width))]',
    )
    expect(content!.className).toContain('max-w-(--available-width)')
    expect(content!.className).not.toContain('w-(--anchor-width)')
    expect(screen.getByText('درخواست‌های هوش مصنوعی')).toBeDefined()
  })

  it('still allows opting into alignItemWithTrigger', () => {
    render(
      <Select open defaultValue="new">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger>
          <SelectItem value="new">عضویت‌های جدید</SelectItem>
        </SelectContent>
      </Select>,
    )

    const content = document.querySelector('[data-slot="select-content"]')
    expect(content?.getAttribute('data-align-trigger')).toBe('true')
  })

  it('truncates long plain text values with ellipsis instead of hard-clipping in a flex container', () => {
    render(
      <Select defaultValue="created_desc">
        <SelectTrigger className="max-w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="created_desc">Date created, descending</SelectItem>
        </SelectContent>
      </Select>,
    )

    const trigger = document.querySelector('[data-slot="select-trigger"]')!
    const value = document.querySelector('[data-slot="select-value"]')!
    expect(value.className).toContain('block')
    expect(value.className).toContain('min-w-0')
    expect(value.className).toContain('truncate')
    expect(value.className).toContain('has-[>*]:flex')
    expect(trigger.className).not.toContain('*:data-[slot=select-value]:flex')
  })
})
