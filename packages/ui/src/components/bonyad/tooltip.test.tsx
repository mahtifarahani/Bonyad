import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const arrow = () => document.querySelector('[data-slot="tooltip-arrow"]')

describe('Tooltip (patched)', () => {
  it('describes its trigger while closed, and has an arrow from the first opening on', async () => {
    render(
      <Tooltip delay={0}>
        <TooltipTrigger>Refresh</TooltipTrigger>
        <TooltipContent>Load the list again</TooltipContent>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Refresh' })
    const id = trigger.getAttribute('aria-describedby') ?? ''
    expect(document.getElementById(id)?.textContent).toBe('Load the list again')
    expect(arrow()).toBeNull()

    await userEvent.tab()
    expect(arrow()).not.toBeNull()

    await userEvent.tab()
    expect(arrow()).not.toBeNull()
  })
})
