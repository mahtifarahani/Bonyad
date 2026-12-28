// What patches/tabs.patch adds for horizontal line tabs.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

describe('Tabs line variant', () => {
  it('keeps symmetric trigger padding and aligns the list flush with -ms-3', () => {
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
    expect(list.className).toContain('group-data-horizontal/tabs:px-0')
    expect(list.className).toContain('group-data-horizontal/tabs:-ms-3')

    const triggers = screen.getAllByRole('tab')
    for (const trigger of triggers) {
      expect(trigger.className).toContain('px-3')
      expect(trigger.className).not.toContain('first:ps-0')
    }
  })
})
