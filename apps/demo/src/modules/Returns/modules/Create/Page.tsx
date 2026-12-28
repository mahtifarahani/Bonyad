import { PageLayout } from '@bonyad/ravand/layouts'
import { Card, CardContent } from '@bonyad/ui/card'
import { useNavigate } from '@tanstack/react-router'

import { ReturnForm } from './components/ReturnForm'

export function ReturnCreatePage() {
  const navigate = useNavigate()

  return (
    <PageLayout width="narrow">
      <Card>
        <CardContent>
          <ReturnForm
            onSuccess={(created) =>
              navigate({ to: '/returns', search: { id: created.id } })
            }
          />
        </CardContent>
      </Card>
    </PageLayout>
  )
}
