'use client'

import {
  IconCheck,
  IconChevronRight,
  IconLoader2,
  IconMinus,
  IconReload,
} from '@tabler/icons-react'
import { renderElement } from '@ui-sdk/react/primitive'
import * as TreePrimitive from '@ui-sdk/react/tree'
import type { TreeItemData, TreeMode } from '@ui-sdk/react/tree'
import * as React from 'react'
import { cn } from 'tailwind-variants'

import { useUiStrings } from '@/lib/ui-strings'

type TreeContextValue = {
  checkable: boolean
  /** Nothing else happens on a press of a leaf, so its whole row checks it. */
  rowChecks: boolean
}

const TreeContext = React.createContext<TreeContextValue>({
  checkable: false,
  rowChecks: false,
})

type TreeProps<Mode extends TreeMode = 'single'> = TreePrimitive.TreeProps<Mode>

/**
 * A hierarchy with branches that open and close: product categories, permissions, an organization.
 * One tab stop, and the arrow keys walk it: the one that points to the inline end opens a branch
 * (Left in RTL). Give it an `aria-label`.
 *
 * - `items` renders the rows for you. Write `TreeItem`s for rows of your own, and still pass `items`
 *   when you have them: the tree then knows its closed branches too.
 * - `mode` is `'single'` (`value` is a string or `null`), `'multiple'` (a list) or `'none'`.
 * - `checkable` adds checkboxes, apart from the selection: `checked` lists the checked leaves, and a
 *   branch with some of them is mixed. `checkStrategy` changes what it lists. With `mode="none"` and
 *   no `onAction`, a press anywhere on a leaf's row checks it.
 * - `loadChildren` loads a `branch` the first time it opens; the row shows a spinner, or a retry
 *   icon after a failure.
 *
 * It has no drag to reorder.
 *
 * @example
 * <Tree
 *   aria-label="Categories"
 *   items={[
 *     {
 *       value: 'home',
 *       label: 'Home',
 *       children: [{ value: 'kitchen', label: 'Kitchen' }],
 *     },
 *     { value: 'books', label: 'Books' },
 *   ]}
 *   defaultExpanded={['home']}
 *   value={category}
 *   onValueChange={setCategory}
 * />
 *
 * @example
 * // Permissions: `checked` is the list of the checked leaves
 * <Tree
 *   aria-label="Permissions"
 *   items={permissions}
 *   mode="none"
 *   checkable
 *   checked={granted}
 *   onCheckedChange={setGranted}
 * />
 *
 * @example
 * // Children from the server
 * <Tree
 *   aria-label="Departments"
 *   loadChildren={async (id, { signal }) => {
 *     const children = await fetchDepartments(id, signal)
 *     setLoaded((loaded) => ({ ...loaded, [id]: children }))
 *   }}
 * >
 *   {departments.map(({ id, name }) => (
 *     <TreeItem key={id} value={id} branch>
 *       <TreeItemLabel>{name}</TreeItemLabel>
 *       {loaded[id] && <TreeGroup><TreeItems items={loaded[id]} /></TreeGroup>}
 *     </TreeItem>
 *   ))}
 * </Tree>
 */
function Tree<Mode extends TreeMode = 'single'>({
  className,
  children,
  ...props
}: TreeProps<Mode>) {
  const strings = useUiStrings()
  const { items, paths, mode, onAction } = props
  const checkable = props.checkable ?? false
  const rowChecks = checkable && mode === 'none' && !onAction
  const context = React.useMemo(
    () => ({ checkable, rowChecks }),
    [checkable, rowChecks],
  )
  const data = React.useMemo(
    () => items ?? (paths && TreePrimitive.treeFromPaths(paths)),
    [items, paths],
  )

  return (
    <TreeContext value={context}>
      <TreePrimitive.Tree
        className={cn('flex w-full flex-col text-sm outline-none', className)}
        pendingAnnouncement={strings.Loading}
        announcement={({ type, label }) =>
          ({
            expanded: strings.Expanded,
            collapsed: strings.Collapsed,
            loading: `${label}: ${strings.Loading}`,
            'load-failed': `${label}: ${strings["Couldn't load. Try again."]}`,
          })[type]
        }
        {...props}
      >
        {children ?? (data && <TreeItems items={data} />)}
      </TreePrimitive.Tree>
    </TreeContext>
  )
}

/**
 * Rows from data, with their children. `Tree` renders its `items` with it; use it for the part of a
 * tree that comes from data, such as children that load later.
 *
 * @example
 * <TreeGroup>
 *   <TreeItems items={[{ value: 'tehran', label: 'Tehran' }]} />
 * </TreeGroup>
 */
function TreeItems({ items }: { items: TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem
      key={item.value}
      value={item.value}
      branch={item.children !== undefined}
      disabled={item.disabled}
    >
      <TreeItemLabel
        render={
          item.href ? (
            // oxlint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label -- the label's children are its text
            <a href={item.href} />
          ) : undefined
        }
      >
        {item.label}
      </TreeItemLabel>
      {item.children && (
        <TreeGroup>
          <TreeItems items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ))
}

/**
 * One item: a `TreeItemLabel`, and a `TreeGroup` with its children when it is a branch. Set `branch`
 * on one whose children load later.
 *
 * @example
 * <TreeItem value="books">
 *   <TreeItemLabel>Books</TreeItemLabel>
 * </TreeItem>
 */
function TreeItem({
  className,
  branch,
  children,
  render,
  ...props
}: Omit<React.ComponentProps<typeof TreePrimitive.TreeItem>, 'children'> & {
  children?: React.ReactNode
}) {
  // UI SDK puts the children inside their item, so the item holds more text than its name says and
  // axe reports it (label-content-name-mismatch). The group goes beside its row instead: UI SDK
  // writes each item's level and place itself, as for a flat list of rows.
  const parts = React.Children.toArray(children)
  const isGroup = (child: React.ReactNode) =>
    React.isValidElement(child) && child.type === TreeGroup
  const group = parts.filter(isGroup)
  return (
    <TreePrimitive.TreeItem
      branch={branch ?? (group.length > 0 || undefined)}
      className={cn(
        'group/tree-item rounded-md outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring',
        className,
      )}
      render={(item, state) => (
        <>
          {renderElement('div', item, render, state)}
          {group}
        </>
      )}
      {...props}
    >
      {parts.filter((part) => !isGroup(part))}
    </TreePrimitive.TreeItem>
  )
}

/**
 * An item's row: the arrow of a branch, the checkbox of a `checkable` tree, then your content. Its
 * text names the item: put a space (`{' '}`) between the name and a count after it. Render it as a
 * link for a tree of pages (`mode="none"` and `current`).
 *
 * @example
 * <TreeItemLabel>
 *   <IconFolder />
 *   Invoices{' '}
 *   <Badge variant="secondary" className="ms-auto">12</Badge>
 * </TreeItemLabel>
 *
 * @example
 * <TreeItemLabel render={<Link to="/settings/team" />}>Team</TreeItemLabel>
 */
function TreeItemLabel({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeItemLabel>) {
  const { checkable, rowChecks } = React.use(TreeContext)
  return (
    <TreePrimitive.TreeItemLabel
      className={cn(
        "relative flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-md py-1 ps-[calc((var(--tree-level)-1)*1.25rem+0.375rem)] pe-2 text-start text-foreground transition-colors duration-100 select-none hover:bg-accent/60 data-current:bg-accent data-current:font-medium data-current:text-accent-foreground data-disabled:cursor-default data-disabled:opacity-50 data-disabled:hover:bg-transparent data-[selected]:bg-accent data-[selected]:font-medium data-[selected]:text-accent-foreground max-md:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          {state.branch ? (
            <TreeItemIndicator />
          ) : (
            <span aria-hidden="true" className="size-4 shrink-0" />
          )}
          {checkable && (
            <TreeItemCheckbox wholeRow={rowChecks && !state.branch} />
          )}
          {typeof children === 'function' ? children(state) : children}
        </>
      )}
    </TreePrimitive.TreeItemLabel>
  )
}

function TreeItemIndicator() {
  return (
    <TreePrimitive.TreeItemIndicator className="relative flex size-4 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 data-failed:text-destructive">
      {(state) =>
        state.loading ? (
          <IconLoader2 className="animate-spin" />
        ) : state.failed ? (
          <IconReload />
        ) : (
          <IconChevronRight
            className={cn(
              'transition-transform duration-200 ease-out motion-reduce:transition-none',
              state.expanded ? 'rotate-90' : 'rtl:rotate-180',
            )}
          />
        )
      }
    </TreePrimitive.TreeItemIndicator>
  )
}

function TreeItemCheckbox({ wholeRow }: { wholeRow: boolean }) {
  return (
    <TreePrimitive.TreeItemCheckbox
      className={cn(
        'flex size-4.5 shrink-0 items-center justify-center rounded-[6px] border border-(--control-border-strong) bg-(--field-surface) shadow-xs transition-[background-color,border-color] duration-100 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground [&>svg]:size-3.5',
        // Where a press lands on it: the row, or a little more than the box.
        wholeRow
          ? 'after:absolute after:inset-0'
          : 'relative after:absolute after:-inset-x-1.5 after:-inset-y-3',
      )}
    >
      {(state) =>
        state.checked === 'indeterminate' ? (
          <IconMinus stroke={2.5} />
        ) : state.checked ? (
          <IconCheck stroke={2.5} />
        ) : null
      }
    </TreePrimitive.TreeItemCheckbox>
  )
}

/**
 * A branch's children: `TreeItem`s inside the item they belong to. It opens and closes with a short
 * motion.
 *
 * @example
 * <TreeItem value="home">
 *   <TreeItemLabel>Home</TreeItemLabel>
 *   <TreeGroup>
 *     <TreeItem value="kitchen">
 *       <TreeItemLabel>Kitchen</TreeItemLabel>
 *     </TreeItem>
 *   </TreeGroup>
 * </TreeItem>
 */
function TreeGroup({
  className,
  ...props
}: React.ComponentProps<typeof TreePrimitive.TreeGroup>) {
  return (
    <TreePrimitive.TreeGroup
      className={cn(
        'h-(--tree-group-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  )
}

/**
 * Drives a tree from outside: `expandAll()`, `collapseAll()`, `setChecked()`, or `reveal(value)`,
 * which opens an item's ancestors and focuses it. Pass it as `controller`, one per tree.
 *
 * @example
 * const [tree] = React.useState(() => createTreeController())
 * <Button onClick={() => tree.expandAll()}>Expand all</Button>
 * <Tree aria-label="Categories" items={categories} controller={tree} />
 */
const createTreeController = TreePrimitive.createTreeController

/**
 * The rows that show, in order, with their `level` and `index`: for a tree of thousands of items that
 * renders only the ones in view. Render a flat `TreeItem` for each; the rows still indent.
 *
 * @example
 * const rows = visibleTreeRows(items, expanded)
 * rows.slice(start, end).map(({ item, index }) => (
 *   <TreeItem key={item.value} value={item.value} style={{ position: 'absolute', top: index * 32 }}>
 *     <TreeItemLabel>{item.label}</TreeItemLabel>
 *   </TreeItem>
 * ))
 */
const visibleTreeRows = TreePrimitive.visibleTreeRows

export {
  createTreeController,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  TreeItems,
  visibleTreeRows,
}
export type { TreeItemData, TreeProps }
