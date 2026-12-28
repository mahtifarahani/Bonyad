// Motion system guarantees: sliding tab indicator, rotating accordion
// chevron, interruptible transition stylesheet, reduced-motion fallbacks, and
// zero-delay keyboard command palettes.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const stylesDir = join(import.meta.dirname, '../styles')

describe('motion system', () => {
  it('wires motion.css into the package stylesheet with curves, reduced motion and fine-pointer hover gating', () => {
    const indexCss = readFileSync(join(stylesDir, 'index.css'), 'utf8')
    const themeCss = readFileSync(join(stylesDir, 'theme.css'), 'utf8')
    const motionCss = readFileSync(join(stylesDir, 'motion.css'), 'utf8')

    expect(indexCss).toContain("@import './motion.css';")
    expect(themeCss).toContain('--ease-out: cubic-bezier(0.23, 1, 0.32, 1);')
    expect(themeCss).toContain(
      '--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);',
    )
    expect(themeCss).toContain('--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);')

    expect(motionCss).toContain('[data-starting-style]')
    expect(motionCss).toContain('[data-ending-style]')
    expect(motionCss).toContain('[data-instant]')
    expect(motionCss).toContain('pointer-events: none;')
    expect(motionCss).toContain(":has([data-slot='command'])")
    expect(motionCss).toContain('@media (hover: hover) and (pointer: fine)')
    expect(motionCss).toContain('@media (prefers-reduced-motion: reduce)')
  })

  it('renders a sliding indicator inside TabsList', () => {
    const { container } = render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">بخش اول</TabsTrigger>
          <TabsTrigger value="b">بخش دوم</TabsTrigger>
        </TabsList>
        <TabsContent value="a">محتوا</TabsContent>
      </Tabs>,
    )

    const indicator = container.querySelector('[data-slot="tabs-indicator"]')
    expect(indicator).not.toBeNull()
    expect(indicator?.getAttribute('role')).toBe('presentation')
  })

  it('uses a single smoothly rotating chevron icon inside AccordionTrigger', () => {
    const { container } = render(
      <Accordion>
        <AccordionItem value="item-1">
          <AccordionTrigger>سؤال اول</AccordionTrigger>
          <AccordionContent>پاسخ اول</AccordionContent>
        </AccordionItem>
      </Accordion>,
    )

    const icons = container.querySelectorAll(
      '[data-slot="accordion-trigger-icon"]',
    )
    expect(icons).toHaveLength(1)
    expect(icons[0].getAttribute('class')).toContain('transition-transform')
    expect(icons[0].getAttribute('class')).toContain(
      'group-aria-expanded/accordion-trigger:rotate-180',
    )
  })

  it('transitions individual translate/rotate properties and covers autocomplete/trigger-menu in motion.css', () => {
    const motionCss = readFileSync(join(stylesDir, 'motion.css'), 'utf8')

    // Switch thumb moves with Tailwind `translate`, not `transform`.
    expect(motionCss).toMatch(
      /\[data-slot='switch-thumb'\]\s*\{[^}]*translate\s+200ms/s,
    )
    // NavigationMenu chevron flips with Tailwind `rotate`, not `transform`.
    expect(motionCss).toMatch(
      /\[data-slot='navigation-menu-trigger'\]\s*>\s*svg\s*\{[^}]*rotate\s+180ms/s,
    )
    // Autocomplete and TriggerMenu popups use opacity + transform only, and reduced motion.
    expect(
      motionCss.match(/\[data-slot='autocomplete-content'\]/g),
    ).toHaveLength(2)
    expect(
      motionCss.match(/\[data-slot='trigger-menu-content'\]/g),
    ).toHaveLength(2)
    // 0ms command palette rule is gated behind [data-instant] (keyboard shortcut only).
    expect(motionCss).toContain(
      "[data-slot='dialog-content'][data-instant]:has([data-slot='command'])",
    )
    // Reduced motion aligns dialog backdrop with dialog content.
    expect(motionCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*\[data-slot='dialog-backdrop'\]/,
    )
  })

  it('marks CommandDialog with data-instant on keyboard open only and caps height for short screens', () => {
    const { rerender } = render(
      <CommandDialog open={false}>
        <CommandInput />
        <CommandList>
          <CommandItem value="one">One</CommandItem>
        </CommandList>
      </CommandDialog>,
    )

    // Pointer open -> animated (no data-instant)
    fireEvent.pointerDown(document.body)
    rerender(
      <CommandDialog open={true}>
        <CommandInput />
        <CommandList>
          <CommandItem value="one">One</CommandItem>
        </CommandList>
      </CommandDialog>,
    )
    const contentAfterClick = document.querySelector(
      '[data-slot="dialog-content"]',
    )
    expect(contentAfterClick).not.toBeNull()
    expect(contentAfterClick?.hasAttribute('data-instant')).toBe(false)
    expect(contentAfterClick?.className).toContain(
      'max-h-[calc(66.667dvh-1rem)]',
    )
    const list = document.querySelector('[data-slot="command-list"]')
    expect(list?.className).toContain('min-h-0')

    // Close, then keyboard open -> instant (data-instant present)
    rerender(
      <CommandDialog open={false}>
        <CommandInput />
        <CommandList>
          <CommandItem value="one">One</CommandItem>
        </CommandList>
      </CommandDialog>,
    )
    fireEvent.keyDown(document.body, { key: 'k', metaKey: true })
    rerender(
      <CommandDialog open={true}>
        <CommandInput />
        <CommandList>
          <CommandItem value="one">One</CommandItem>
        </CommandList>
      </CommandDialog>,
    )
    const contentAfterKbd = document.querySelector(
      '[data-slot="dialog-content"]',
    )
    expect(contentAfterKbd?.hasAttribute('data-instant')).toBe(true)
  })
})
