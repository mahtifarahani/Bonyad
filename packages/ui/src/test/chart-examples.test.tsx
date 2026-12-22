import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { VisitsChart } from './chart-examples/lines'
import { SalesByBranch } from './chart-examples/stacked-bars'

const read = (path: string) =>
  readFileSync(join(import.meta.dirname, path), 'utf8')

// The docs (`ui_get_component`, llms.txt) show the TSDoc examples of chart.tsx. These files are the
// same examples, type-checked and rendered here.
describe('chart examples in the docs', () => {
  it.each(['lines', 'stacked-bars'])('%s is the TSDoc example', (name) => {
    const doc = read('../components/bonyad/chart.tsx').replace(/^ \* ?/gm, '')
    const code = read(`./chart-examples/${name}.tsx`)
      .replace("'@/components/bonyad/chart'", "'@bonyad/ui/chart'")
      .replace("'@/lib/persian'", "'@bonyad/ui/lib/persian'")
    expect(doc).toContain(code)
  })

  it('draws a coloured line per series', () => {
    const { container } = render(
      <VisitsChart
        rows={[
          { month: 'فروردین', channel: 'web', visits: 100 },
          { month: 'اردیبهشت', channel: 'web', visits: 300 },
          { month: 'فروردین', channel: 'app', visits: 200 },
          { month: 'اردیبهشت', channel: 'app', visits: 150 },
        ]}
      />,
    )
    const html = container.querySelector('svg')!.innerHTML
    expect(html).toContain('stroke="var(--color-web)"')
    expect(html).toContain('stroke="var(--color-app)"')
  })

  it('stacks the branches in their own colours', () => {
    const { container } = render(
      <SalesByBranch
        rows={[
          { month: 'فروردین', branch: 'تهران', total: 2e6 },
          { month: 'فروردین', branch: 'شیراز', total: 3e6 },
        ]}
      />,
    )
    const svg = container.querySelector('svg')!
    expect(svg.innerHTML).toContain('fill="var(--chart-1)"')
    expect(svg.innerHTML).toContain('fill="var(--chart-2)"')
    // The y axis reaches the sum, in the example's own format.
    expect(svg.textContent).toContain('۵ م')
  })
})
