import '@testing-library/jest-dom/vitest'
import { useState } from 'react'

import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  card,
  createUiTool,
  list,
  metric,
  pageTool,
  type PageToolContext,
  type UiTool,
  UiView,
  type UiViewState,
} from '../index'

async function show(tool: UiTool, args: unknown) {
  let view!: UiViewState
  await tool.run(args, { onChange: (next) => (view = next) })
  return render(<UiView tool={tool} view={view} />)
}

const revenue = metric({
  title: 'درآمد',
  about: 'revenue',
  unit: 'money',
  better: 'up',
  load: async () => ({ value: 1_200, previous: 1_000 }),
})

describe('UiView', () => {
  it('draws figures and rows in the language of the tool, whatever is around it', async () => {
    const open = vi.fn<(context: object) => void>()
    const tool = createUiTool({
      locale: 'fa-IR',
      timeZone: 'Asia/Tehran',
      sources: {
        revenue,
        orders: list({
          title: 'سفارش‌ها',
          about: 'orders',
          columns: [
            { key: 'code', label: 'شماره' },
            { key: 'total', label: 'مبلغ', format: 'money' },
            { key: 'date', label: 'تاریخ', format: 'date' },
          ],
          load: async () => ({
            rows: [{ code: 'A-12', total: 5_000, date: '2026-12-27' }],
          }),
          open,
        }),
      },
    })
    await show(tool, {
      title: 'گزارش فروش',
      range: 'last7Days',
      blocks: [
        { kind: 'stat', source: 'revenue', compare: true },
        { kind: 'list', source: 'orders' },
      ],
    })
    const view = screen.getByRole('region', { name: 'گزارش فروش' })
    expect(view).toHaveAttribute('dir', 'rtl')
    expect(view).toHaveAttribute('lang', 'fa-IR')
    expect(view).toHaveTextContent('۱٬۲۰۰ تومان')
    expect(view).toHaveTextContent('+۲۰٪')
    expect(view).toHaveTextContent('۷ روز گذشته')
    expect(screen.getByRole('cell', { name: 'A-۱۲' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '۶ دی ۱۴۰۵' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'دیدن همه' }))
    expect(open).toHaveBeenCalledWith(
      expect.objectContaining({
        range: expect.objectContaining({ name: 'last7Days' }),
      }),
    )
  })

  it("writes the model's text as text", async () => {
    await show(createUiTool({}), {
      blocks: [
        {
          kind: 'steps',
          title: 'Send a parcel',
          text: 'Pack it | in a box\nLabel it',
        },
        { kind: 'facts', text: 'Weight | <b>2 kg</b>' },
        { kind: 'table', text: 'City | Days\nTehran | 1\nShiraz' },
        { kind: 'note', tone: 'warning', text: 'Closed on Friday' },
      ],
    })
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('<b>2 kg</b>')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(screen.getByRole('cell', { name: '—' })).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('Closed on Friday')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('runs an action only when the person presses it', async () => {
    const run = vi.fn<() => void>()
    await show(
      createUiTool({
        actions: { support: { label: 'Get help', about: 'x', run } },
      }),
      { blocks: [{ kind: 'note', text: 'Hi' }], actions: ['support'] },
    )
    expect(run).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Get help' }))
    expect(run).toHaveBeenCalledOnce()
  })

  it('keeps the other blocks when a card breaks', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const tool = createUiTool({
      sources: {
        broken: card({
          title: 'Order',
          about: 'x',
          load: async () => ({}),
          render: () => {
            throw new Error('no')
          },
        }),
        revenue,
      },
    })
    await show(tool, {
      blocks: [
        { kind: 'card', source: 'broken' },
        { kind: 'stat', source: 'revenue' },
      ],
    })
    expect(screen.getByText("Couldn't load this")).toBeInTheDocument()
    expect(screen.getByText('1,200')).toBeInTheDocument()
    error.mockRestore()
  })
})

describe('pageTool', () => {
  it('runs in a chat widget: it fills the message, then answers once', async () => {
    let finish!: (data: { value: number }) => void
    const tool = createUiTool({
      name: 'panel.show_ui',
      version: 3,
      sources: {
        revenue: {
          ...revenue,
          tell: true,
          load: () =>
            new Promise<{ value: number }>((done) => {
              finish = done
            }),
        },
      },
    })
    const adapted = pageTool(tool)
    expect(adapted).toMatchObject({ name: 'panel.show_ui', version: 3 })

    const resolve = vi.fn<PageToolContext['resolve']>()
    let start!: () => void
    function Message() {
      const [state, setState] = useState<PageToolContext['state']>({})
      start = () =>
        void adapted.run({
          call: {
            arguments: { blocks: [{ kind: 'stat', source: 'revenue' }] },
            deadlineAt: new Date(Date.now() + 10_000).toISOString(),
          },
          state,
          update: (patch) => setState((old) => ({ ...old, ...patch })),
          resolve,
        })
      return adapted.render({ state })
    }
    render(<Message />)
    act(() => start())
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    expect(resolve).not.toHaveBeenCalled()

    await act(async () => finish({ value: 7 }))
    expect(screen.getByText('7')).toBeInTheDocument()
    expect(resolve).toHaveBeenCalledExactlyOnceWith({
      status: 'SUCCESS',
      result: { shown: 1, summary: 'درآمد: 7' },
    })
  })
})

it('names the period only when something on screen is of it', async () => {
  const rows = {
    title: 'Waiting',
    about: 'orders waiting for payment',
    columns: [{ key: 'code', label: 'Code' }],
    load: async () => ({ rows: [{ code: 'A-1' }] }),
  }
  const tool = createUiTool({
    sources: { waiting: list(rows), recent: list({ ...rows, ofRange: true }) },
  })
  expect(tool.description).toContain('- recent (list of the range): ')
  const { unmount } = await show(tool, {
    blocks: [{ kind: 'list', source: 'waiting' }],
  })
  expect(screen.queryByText(/This month/)).toBeNull()
  unmount()
  await show(tool, { blocks: [{ kind: 'list', source: 'recent' }] })
  expect(screen.getByText(/This month/)).toBeInTheDocument()
})
