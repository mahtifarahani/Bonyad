import { Fragment } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import { Checkbox } from '@bonyad/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { IconLock } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from '../../../../messages'
import { PERMISSION_GROUPS } from '../../constants'
import type { RolePermissionsProps } from '../../types'
import { PermissionValue } from '../PermissionValue'

/** Every role side by side, for a wide screen. */
export function PermissionMatrix({
  matrix,
  canWrite,
  saving,
  onToggle,
}: RolePermissionsProps) {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const t = settingsMessages[locale]

  return (
    <section
      aria-label={t.rolesUi.matrixTitle}
      // Keyboard users scroll the read-only permission matrix with arrow keys.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      // The header sticks to the nearest scroller, so this section scrolls and Table's own container doesn't.
      className="max-h-[65vh] overflow-auto rounded-xl border outline-none focus-visible:ring-2 focus-visible:ring-ring *:data-[slot=table-container]:overflow-visible"
    >
      <Table>
        <TableHeader className="sticky top-0 z-20 bg-card after:absolute after:inset-x-0 after:bottom-0 after:z-40 after:h-px after:bg-border">
          <TableRow className="hover:bg-transparent">
            <TableHead className="sticky start-0 z-30 min-w-36 bg-card shadow-[inset_-1px_0_0_var(--border)] sm:min-w-48 rtl:shadow-[inset_1px_0_0_var(--border)]">
              {t.rolesUi.permissionCol}
            </TableHead>
            {matrix.roles.map((roleRecord) => (
              <TableHead key={roleRecord.role} className="min-w-40 bg-card">
                <div className="flex flex-col gap-1 py-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-foreground">
                      {t.rolesLabels[roleRecord.role]}
                    </span>
                    {roleRecord.locked && (
                      <Badge variant="outline" className="gap-1">
                        <IconLock className="size-3" aria-hidden />
                        {t.rolesUi.locked}
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">
                    {t.rolesUi.membersUnit(
                      strings.formatNumber(
                        matrix.memberCounts[roleRecord.role],
                      ),
                      matrix.memberCounts[roleRecord.role],
                    )}
                  </span>
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {PERMISSION_GROUPS.map((group) => (
            <Fragment key={group.key}>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableCell
                  colSpan={matrix.roles.length + 1}
                  className="sticky start-0 py-2 text-xs font-semibold text-muted-foreground"
                >
                  {t.rolesUi.groups[group.key]}
                </TableCell>
              </TableRow>
              {group.permissions.map((permission) => {
                const permLabel = t.rolesUi.permissions[permission]
                return (
                  <TableRow key={permission}>
                    <TableCell className="sticky start-0 z-10 bg-card font-medium shadow-[inset_-1px_0_0_var(--border)] rtl:shadow-[inset_1px_0_0_var(--border)]">
                      <div className="flex flex-col">
                        <span>{permLabel}</span>
                        <code
                          dir="ltr"
                          className="w-fit text-[11px] font-normal text-muted-foreground"
                        >
                          {permission}
                        </code>
                      </div>
                    </TableCell>
                    {matrix.roles.map((roleRecord) => {
                      const has = roleRecord.permissions.includes(permission)
                      const editable = canWrite && !roleRecord.locked
                      return (
                        <TableCell key={roleRecord.role}>
                          {editable ? (
                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                              <Checkbox
                                checked={has}
                                disabled={saving}
                                aria-label={t.rolesUi.toggleAria(
                                  permLabel,
                                  t.rolesLabels[roleRecord.role],
                                )}
                                onCheckedChange={(checked) =>
                                  onToggle(
                                    roleRecord.role,
                                    permission,
                                    Boolean(checked),
                                  )
                                }
                              />
                              <span
                                className={cn(
                                  has
                                    ? 'font-medium text-foreground'
                                    : 'text-muted-foreground',
                                )}
                              >
                                {has ? t.rolesUi.allowed : t.rolesUi.restricted}
                              </span>
                            </label>
                          ) : (
                            <PermissionValue
                              allowed={has}
                              title={
                                roleRecord.locked
                                  ? t.rolesUi.lockedReason
                                  : undefined
                              }
                            />
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </section>
  )
}
