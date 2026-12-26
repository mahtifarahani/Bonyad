import { useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { useCan } from '@bonyad/ravand/router'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { Skeleton } from '@bonyad/ui/skeleton'
import { useMutation, useQuery } from '@tanstack/react-query'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { rolesMatrixQuery, updateRolePermissions } from '../../api'
import { settingsMessages } from '../../messages'
import type { DemoRole, Permission } from '../../types'
import { PermissionMatrix } from './components/PermissionMatrix'
import { RolePermissionList } from './components/RolePermissionList'

export function SettingsRolesPage() {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const errors = useErrors()
  const t = settingsMessages[locale]
  useDemoRole()
  const can = useCan()
  const canWrite = can('team.write')
  const View = useIsMobile() ? RolePermissionList : PermissionMatrix

  const matrix = useQuery(rolesMatrixQuery())
  const saveRole = useMutation(updateRolePermissions())

  function togglePermission(
    role: DemoRole,
    permission: Permission,
    checked: boolean,
  ) {
    const current =
      matrix.data?.roles.find((item) => item.role === role)?.permissions ?? []
    const next = checked
      ? [...new Set([...current, permission])]
      : current.filter((item) => item !== permission)
    saveRole.mutate({ role, permissions: next })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.rolesUi.matrixTitle}</CardTitle>
        <CardDescription>{t.rolesUi.matrixDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        {matrix.isPending && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}
        {matrix.isError && (
          <Alert variant="destructive">
            <AlertTitle>{strings.errorTitle}</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              <p>{errors.toMessage(matrix.error)}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void matrix.refetch()}
              >
                {t.retry}
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {matrix.data && (
          <View
            matrix={matrix.data}
            canWrite={canWrite}
            saving={saveRole.isPending}
            onToggle={togglePermission}
          />
        )}
      </CardContent>
    </Card>
  )
}
