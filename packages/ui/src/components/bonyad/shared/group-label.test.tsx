import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from '@/components/ui/select'

describe("shadcn's classic markup", () => {
  it('takes a menu label without a group, and one in a group still names it', () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Account</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel render={<p />}>Sara</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Shop</DropdownMenuLabel>
            <DropdownMenuSub open>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuLabel>Submenu</DropdownMenuLabel>
                <DropdownMenuItem>Help</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    expect(screen.getByText('Sara').tagName).toBe('P')
    expect(screen.getByText('Sara').className).toBe(
      screen.getByText('Shop').className,
    )
    // A submenu's label is not its parent group's name.
    expect(screen.getByRole('group').getAttribute('aria-labelledby')).toBe(
      screen.getByText('Shop').id,
    )
    expect(screen.getByText('Submenu').id).toBe('')
  })

  it('takes a select label without a group', () => {
    render(
      <Select open>
        <SelectTrigger aria-label="City" />
        <SelectContent>
          <SelectLabel>Cities</SelectLabel>
          <SelectItem value="shiraz">Shiraz</SelectItem>
        </SelectContent>
      </Select>,
    )
    expect(screen.getByText('Cities')).toBeTruthy()
  })

  it('gives a CommandDialog without a Command its own, so it filters', async () => {
    render(
      <CommandDialog open>
        <CommandInput aria-label="Command" />
        <CommandList>
          <CommandItem>Orders</CommandItem>
          <CommandItem>Customers</CommandItem>
        </CommandList>
      </CommandDialog>,
    )
    await userEvent.type(screen.getByRole('combobox'), 'cust')
    expect(screen.getAllByRole('option')).toHaveLength(1)
  })
})
