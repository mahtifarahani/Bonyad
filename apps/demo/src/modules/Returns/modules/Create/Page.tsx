import { PageLayout } from '@bonyad/ravand/layouts'
import { useNavigate } from '@tanstack/react-router'

import { ReturnForm } from './components/ReturnForm'

export function ReturnCreatePage() {
  const navigate = useNavigate()

  return (
    <PageLayout width="narrow">
      <ReturnForm
        onSuccess={(created) =>
          navigate({ to: '/returns', search: { id: created.id } })
        }
      />
    </PageLayout>
  )
}
