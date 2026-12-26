import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { Progress } from '@bonyad/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useReportsCopy } from '../../messages'
import type { CategoryBreakdownItem } from '../../types'

interface CategoryBreakdownTableProps {
  data: CategoryBreakdownItem[]
  className?: string
}

/** Breakdown table by product category, with share bars, links into filtered products, and a totals footer. */
export function CategoryBreakdownTable({
  data,
  className,
}: CategoryBreakdownTableProps) {
  const { locale } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useReportsCopy(locale)

  const totalUnits = data.reduce((sum, item) => sum + item.units, 0)
  const totalOrders = data.reduce((sum, item) => sum + item.ordersCount, 0)
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0)
  const avgPriceAll = totalUnits > 0 ? Math.round(totalRevenue / totalUnits) : 0

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{copy.breakdown.title}</CardTitle>
        <CardDescription>{copy.breakdown.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {totalRevenue === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {copy.breakdown.empty}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{copy.breakdown.category}</TableHead>
                  <TableHead className="text-end">
                    {copy.breakdown.units}
                  </TableHead>
                  <TableHead className="text-end">
                    {copy.breakdown.orders}
                  </TableHead>
                  <TableHead className="text-end">
                    {copy.breakdown.avgPrice}
                  </TableHead>
                  <TableHead className="text-end">
                    {copy.breakdown.revenue}
                  </TableHead>
                  <TableHead className="w-36 text-end">
                    {copy.breakdown.share}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row) => {
                  const categoryLabel = copy.categories[row.category]
                  return (
                    <TableRow key={row.category}>
                      <TableCell className="font-medium">
                        <Link
                          to="/products"
                          search={{ category: [row.category] }}
                          className="underline-offset-4 hover:underline"
                        >
                          {categoryLabel}
                        </Link>
                      </TableCell>
                      <TableCell className="text-end tabular-nums">
                        {t.formatNumber(row.units)}
                      </TableCell>
                      <TableCell className="text-end tabular-nums">
                        {t.formatNumber(row.ordersCount)}
                      </TableCell>
                      <TableCell className="text-end tabular-nums">
                        {t.formatMoney(row.avgItemPrice)}
                      </TableCell>
                      <TableCell className="text-end font-semibold tabular-nums">
                        {t.formatMoney(row.revenue)}
                      </TableCell>
                      <TableCell className="text-end">
                        <div className="flex items-center justify-end gap-2">
                          <Progress
                            value={row.sharePct}
                            aria-label={`${categoryLabel} ${copy.breakdown.share}`}
                            className="w-16"
                          />
                          <span className="w-11 text-xs text-muted-foreground tabular-nums">
                            {t.formatNumber(row.sharePct / 100, {
                              style: 'percent',
                              maximumFractionDigits: 1,
                            })}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="font-semibold">
                    {copy.breakdown.totalRow}
                  </TableCell>
                  <TableCell className="text-end font-semibold tabular-nums">
                    {t.formatNumber(totalUnits)}
                  </TableCell>
                  <TableCell className="text-end font-semibold tabular-nums">
                    {t.formatNumber(totalOrders)}
                  </TableCell>
                  <TableCell className="text-end font-semibold tabular-nums">
                    {t.formatMoney(avgPriceAll)}
                  </TableCell>
                  <TableCell className="text-end font-semibold tabular-nums">
                    {t.formatMoney(totalRevenue)}
                  </TableCell>
                  <TableCell className="text-end text-xs font-semibold tabular-nums">
                    {t.formatNumber(1, { style: 'percent' })}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
