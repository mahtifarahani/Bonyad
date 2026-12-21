// Motion system guarantees: sliding Base UI tab indicator, rotating accordion
// chevron, interruptible transition stylesheet, reduced-motion fallbacks, and
// zero-delay keyboard command palettes.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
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

  it('renders a Base UI sliding indicator inside TabsList', () => {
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
})
