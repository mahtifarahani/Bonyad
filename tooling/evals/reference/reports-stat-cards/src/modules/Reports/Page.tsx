import { PageLayout } from '@bonyad/ravand/layouts'
import { Badge } from '@bonyad/ui/badge'
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { formatDate, formatMoney, formatNumber } from '@bonyad/ui/lib/persian'

export function ReportsPage() {
  return (
    <PageLayout>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>فروش امروز</CardDescription>
            <CardTitle className="text-2xl">
              {formatMoney(12_500_000)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>سفارش‌های امروز</CardDescription>
            <CardTitle className="text-2xl">{formatNumber(37)}</CardTitle>
            <CardAction>
              <Badge variant="secondary">+۱۲٪</Badge>
            </CardAction>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>آخرین به‌روزرسانی</CardDescription>
            <CardTitle className="text-2xl">
              {formatDate('2026-12-01')}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
    </PageLayout>
  )
}
