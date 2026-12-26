import { useRavandStrings } from '@bonyad/ravand/app'
import { Switch } from '@bonyad/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import { IconLock } from '@tabler/icons-react'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from '../../../../messages'
import { PERMISSION_GROUPS } from '../../constants'
import type { RolePermissionsProps } from '../../types'
import { PermissionValue } from '../PermissionValue'

/** One role at a time, for a phone: pick the role, then its permissions down the page. */
export function RolePermissionList({
  matrix,
  canWrite,
  saving,
  onToggle,
}: RolePermissionsProps) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const t = settingsMessages[locale]
  const first = matrix.roles.find((item) => !item.locked) ?? matrix.roles[0]

  return (
    <Tabs defaultValue={first?.role} className="gap-4">
      <TabsList aria-label={t.rolesUi.matrixTitle} className="w-full">
        {matrix.roles.map(({ role }) => (
          <TabsTrigger key={role} value={role} className="min-w-0 px-1 text-xs">
            {t.rolesLabels[role]}
          </TabsTrigger>
        ))}
      </TabsList>
      {matrix.roles.map(({ role, locked, permissions }) => {
        const members = matrix.memberCounts[role]
        return (
          <TabsContent key={role} value={role} className="flex flex-col gap-5">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {locked && <IconLock className="size-4 shrink-0" aria-hidden />}
              {t.rolesUi.membersUnit(strings.formatNumber(members), members)}
              {locked && ` · ${t.rolesUi.lockedReason}`}
            </p>
            {PERMISSION_GROUPS.map((group) => (
              <section
                key={group.key}
                aria-labelledby={`${role}-${group.key}`}
                className="flex flex-col gap-2"
              >
                <h2
                  id={`${role}-${group.key}`}
                  className="text-xs font-semibold text-muted-foreground"
                >
                  {t.rolesUi.groups[group.key]}
                </h2>
                <div className="divide-y rounded-xl border">
                  {group.permissions.map((permission) => {
                    const label = t.rolesUi.permissions[permission]
                    const allowed = permissions.includes(permission)
                    const row =
                      'flex min-h-12 items-center justify-between gap-3 px-3.5 py-2 text-sm'
                    return canWrite && !locked ? (
                      <label key={permission} className={row}>
                        {label}
                        <Switch
                          checked={allowed}
                          disabled={saving}
                          aria-label={t.rolesUi.toggleAria(
                            label,
                            t.rolesLabels[role],
                          )}
                          onCheckedChange={(checked) =>
                            onToggle(role, permission, checked)
                          }
                        />
                      </label>
                    ) : (
                      <div key={permission} className={row}>
                        {label}
                        <PermissionValue allowed={allowed} />
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </TabsContent>
        )
      })}
    </Tabs>
  )
}
