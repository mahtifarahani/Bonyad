import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import {
  createTreeController,
  Tree,
  TreeGroup,
  TreeItem,
  type TreeItemData,
  TreeItemLabel,
  TreeItems,
} from '@/components/bonyad/tree'
import { renderPersian } from '@/test/persian'

const permissions: TreeItemData[] = [
  {
    value: 'orders',
    label: 'سفارش‌ها',
    children: [
      { value: 'orders.view', label: 'دیدن' },
      { value: 'orders.edit', label: 'ویرایش' },
    ],
  },
  { value: 'reports', label: 'گزارش‌ها' },
]

const item = (name: string) => screen.getByRole('treeitem', { name })
const names = () =>
  screen
    .getAllByRole('treeitem')
    .map((el) => el.querySelector('[data-slot="tree-label"]')?.textContent)

describe('Tree', () => {
  it('renders its items, and opens a branch on a press', async () => {
    render(<Tree aria-label="دسترسی‌ها" items={permissions} />)
    expect(names()).toEqual(['سفارش‌ها', 'گزارش‌ها'])
    await userEvent.click(screen.getByText('سفارش‌ها'))
    expect(names()).toEqual(['سفارش‌ها', 'دیدن', 'ویرایش', 'گزارش‌ها'])
    expect(item('سفارش‌ها').ariaExpanded).toBe('true')
  })

  it('selects one value, or a list with mode="multiple"', async () => {
    const one = vi.fn<(value: string | null) => void>()
    const many = vi.fn<(value: string[]) => void>()
    render(
      <>
        <Tree
          aria-label="یکی"
          items={[{ value: 'a', label: 'الف' }]}
          onValueChange={(value) => one(value)}
        />
        <Tree
          aria-label="چند"
          mode="multiple"
          defaultValue={['b']}
          items={[
            { value: 'b', label: 'ب' },
            { value: 'c', label: 'پ' },
          ]}
          onValueChange={(value) => many(value)}
        />
      </>,
    )
    await userEvent.click(screen.getByText('الف'))
    expect(one).toHaveBeenLastCalledWith('a')
    await userEvent.click(screen.getByText('پ'))
    expect(many).toHaveBeenLastCalledWith(['b', 'c'])
  })

  it('checks a branch with everything in it, and shows a part of it as mixed', async () => {
    const onCheckedChange = vi.fn<(checked: string[]) => void>()
    render(
      <Tree
        aria-label="دسترسی‌ها"
        items={permissions}
        mode="none"
        checkable
        defaultExpanded={['orders']}
        defaultChecked={['orders.view']}
        onCheckedChange={(checked) => onCheckedChange(checked)}
      />,
    )
    expect(item('سفارش‌ها').ariaChecked).toBe('mixed')
    item('سفارش‌ها').focus()
    await userEvent.keyboard(' ')
    expect(onCheckedChange).toHaveBeenLastCalledWith([
      'orders.view',
      'orders.edit',
    ])
    expect(item('سفارش‌ها').ariaChecked).toBe('true')
    expect(item('گزارش‌ها').ariaChecked).toBe('false')
  })

  it.each([
    ['rtl', '{ArrowLeft}', '{ArrowRight}'],
    ['ltr', '{ArrowRight}', '{ArrowLeft}'],
  ] as const)(
    'opens a branch with the arrow to the inline end in %s',
    async (dir, open, close) => {
      render(
        <div dir={dir}>
          <Tree aria-label="دسترسی‌ها" items={permissions} />
        </div>,
      )
      await userEvent.tab()
      await userEvent.keyboard(open)
      expect(item('سفارش‌ها').ariaExpanded).toBe('true')
      await userEvent.keyboard(open)
      expect(document.activeElement).toBe(item('دیدن'))
      await userEvent.keyboard(`${close}${close}`)
      expect(item('سفارش‌ها').ariaExpanded).toBe('false')
    },
  )

  it('knows a branch from its TreeGroup on the first render', () => {
    const states: boolean[] = []
    render(
      <Tree aria-label="دسته‌ها">
        <TreeItem value="home">
          <TreeItemLabel>
            {(state) => {
              states.push(state.branch)
              return 'خانه'
            }}
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value="kitchen">
              <TreeItemLabel>آشپزخانه</TreeItemLabel>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>,
    )
    expect(new Set(states)).toEqual(new Set([true]))
  })

  it('loads children the first time a branch opens, and tries again after a failure', async () => {
    const load = vi
      .fn<() => Promise<TreeItemData[]>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue([{ value: 'karaj', label: 'کرج' }])
    function Regions() {
      const [children, setChildren] = useState<TreeItemData[]>()
      return (
        <Tree
          aria-label="منطقه‌ها"
          loadChildren={async () => setChildren(await load())}
        >
          <TreeItem value="alborz" branch>
            <TreeItemLabel>البرز</TreeItemLabel>
            {children && (
              <TreeGroup>
                <TreeItems items={children} />
              </TreeGroup>
            )}
          </TreeItem>
        </Tree>
      )
    }
    renderPersian(<Regions />)
    await userEvent.click(screen.getByText('البرز'))
    await waitFor(() =>
      expect(item('البرز').hasAttribute('data-failed')).toBe(true),
    )
    await waitFor(() =>
      expect(document.body.textContent).toContain(
        'البرز: بارگذاری نشد. دوباره امتحان کنید.',
      ),
    )
    await userEvent.click(screen.getByText('البرز'))
    expect(await screen.findByRole('treeitem', { name: 'کرج' })).toBeTruthy()
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('opens every branch with a controller', () => {
    const tree = createTreeController()
    render(<Tree aria-label="دسترسی‌ها" items={permissions} controller={tree} />)
    act(() => void tree.expandAll())
    expect(screen.getAllByRole('treeitem')).toHaveLength(4)
  })

  it('keeps the children beside their item, so its text is its name', () => {
    render(
      <Tree
        aria-label="دسترسی‌ها"
        items={permissions}
        defaultExpanded={['orders']}
      />,
    )
    expect(item('سفارش‌ها').textContent).toBe('سفارش‌ها')
    expect(item('ویرایش').ariaLevel).toBe('2')
    expect(item('ویرایش').ariaPosInSet).toBe('2')
    expect(item('ویرایش').ariaSetSize).toBe('2')
  })

  it('moves the focus to a branch that closes around it', async () => {
    const tree = createTreeController()
    render(
      <Tree
        aria-label="دسترسی‌ها"
        items={permissions}
        controller={tree}
        defaultExpanded={['orders']}
      />,
    )
    item('دیدن').focus()
    act(() => void tree.collapse('orders'))
    await waitFor(() => expect(document.activeElement).toBe(item('سفارش‌ها')))
  })

  it('is read and driven by an agent', async () => {
    const agent = createAgent()
    render(
      <Tree
        aria-label="دسترسی‌ها"
        items={permissions}
        mode="none"
        checkable
        defaultChecked={['reports']}
      />,
    )
    const read = () =>
      agent.snapshot().find(({ label }) => label === 'دسترسی‌ها')
    expect(read()).toMatchObject({ component: 'tree', checked: ['reports'] })
    await act(async () => {
      await agent.act({
        steps: [
          {
            ref: 'دسترسی‌ها',
            action: 'setChecked',
            args: [['orders.view']],
          },
        ],
      })
    })
    expect(read()).toMatchObject({ checked: ['orders.view'] })
  })
})
