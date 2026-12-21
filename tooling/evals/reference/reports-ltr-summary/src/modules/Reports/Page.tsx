import { PageLayout } from '@bonyad/ravand/layouts'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'

export function ReportsPage() {
  return (
    <PageLayout>
      <Card dir="ltr" lang="en" className="text-start">
        <CardHeader>
          <CardTitle>
            Monthly summary
            <Badge className="ms-2" variant="secondary">
              Ready
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center">
          37 orders
          <Button className="ms-auto" onClick={() => window.print()}>
            Print
          </Button>
        </CardContent>
      </Card>
    </PageLayout>
  )
}
