import type { ComponentProps, ReactNode } from 'react'

import { Button } from '@bonyad/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import type { ColumnDef, RowData } from '@tanstack/react-table'
import { cn } from 'tailwind-variants'

import { useRavandStrings } from '../../../app'
import type { RavandTableFeatures } from '../../tableContexts'

export interface RowActionsProps {
  children: ReactNode
  className?: string
}

/**
 * The shared container for a table row's actions: one line of icon buttons aligned to the inline
 * end. Used automatically by `actionsColumn()`; use it directly inside custom tables.
 *
 * @example
 * <RowActions>
 *   <RowAction label="مشاهده" render={<Link to="/orders/$id" params={{ id: order.id }} />}>
 *     <IconEye />
 *   </RowAction>
 * </RowActions>
 */
export function RowActions({ children, className }: RowActionsProps) {
  return (
    <div
      data-slot="row-actions"
      className={cn('flex items-center justify-end gap-0.5', className)}
    >
      {children}
    </div>
  )
}

export type RowActionProps = Omit<
  ComponentProps<typeof Button>,
  'aria-label'
> & {
  /**
   * Accessible name (`aria-label`) and `Tooltip` label of this icon-only row action button, so
   * every action button stays accessible and shows its name on hover/focus without repeating text.
   */
  label: string
  /** Preferred side of the tooltip. @default 'top' */
  tooltipSide?: ComponentProps<typeof TooltipContent>['side']
}

/**
 * An icon-only row action button (`variant="ghost"`, `size="icon-sm"`) with a `Tooltip` and
 * `aria-label` driven by one `label` prop. Supports `render={<Link … />}` and `color="destructive"`
 * for dangerous actions.
 *
 * @example
 * <RowAction label="ویرایش" onClick={() => openEdit(row)}>
 *   <IconPencil />
 * </RowAction>
 *
 * @example
 * <RowAction label="مشاهده" render={<Link to="/orders/$id" params={{ id: order.id }} />}>
 *   <IconEye />
 * </RowAction>
 */
export function RowAction({
  label,
  tooltipSide = 'top',
  variant = 'ghost',
  size = 'icon-sm',
  render,
  type,
  children,
  ...props
}: RowActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            data-slot="row-action"
            type={render ? undefined : (type ?? 'button')}
            variant={variant}
            size={size}
            aria-label={label}
            // An assistant leaves a destructive action to the person.
            data-agent-confirm={
              props.color === 'destructive' ? label : undefined
            }
            render={render}
            {...props}
          >
            {children}
          </Button>
        }
      />
      <TooltipContent side={tooltipSide}>{label}</TooltipContent>
    </Tooltip>
  )
}

export interface ActionsColumnOptions {
  /** Screen-reader column header label. @default RavandStrings.actions («عملیات» / "Actions") */
  label?: string
}

/**
 * The row-actions column: pinned at the inline end by `DataTable`, hidden screen-reader header,
 * not hideable, not sortable, and cells wrapped in `RowActions` so every list in a panel shares
 * the same alignment, button size and structure. `render` gets the row's data (`order.id`), not
 * TanStack's `Row` (`row.original.id`).
 *
 * @example
 * export const orderColumns = col.columns([
 *   selectColumn<Order>(),
 *   col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> }),
 *   actionsColumn<Order>((order) => <OrderRowActions order={order} />),
 * ])
 */
export function actionsColumn<TData extends RowData>(
  render: (row: TData) => ReactNode,
  options?: ActionsColumnOptions,
): ColumnDef<RavandTableFeatures, TData, unknown> {
  return {
    id: 'actions',
    enableSorting: false,
    enableHiding: false,
    header: () => <ActionsHeader label={options?.label} />,
    cell: ({ row }) => <RowActions>{render(row.original)}</RowActions>,
    ...(options?.label ? { meta: { label: options.label } } : {}),
  }
}

function ActionsHeader({ label }: { label?: string }) {
  const t = useRavandStrings()
  return <span className="sr-only">{label ?? t.actions}</span>
}
