// Horizontal line tabs stay inside the page's edge: the active underline never sticks out of it.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

describe('Tabs line variant', () => {
  it('keeps symmetric trigger padding and never pulls the list past the content edge', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList variant="line">
          <TabsTrigger value="a">First</TabsTrigger>
          <TabsTrigger value="b">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    )

    const list = screen.getByRole('tablist')
    expect(list.className).not.toContain('-ms-')

    const triggers = screen.getAllByRole('tab')
    for (const trigger of triggers) {
      expect(trigger.className).toContain('px-3')
      expect(trigger.className).not.toContain('first:ps-0')
    }
  })
})
