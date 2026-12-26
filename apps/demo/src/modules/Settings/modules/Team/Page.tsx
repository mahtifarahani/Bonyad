import { useErrors, useRavandStrings } from '@bonyad/ravand/app'
import { ConfirmButton, showModal } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@bonyad/ui/item'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Skeleton } from '@bonyad/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { IconMail, IconTrash, IconUserPlus, IconX } from '@tabler/icons-react'
import { useMutation, useQuery } from '@tanstack/react-query'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import {
  cancelTeamInvite,
  removeTeamMember,
  teamQuery,
  updateMemberRole,
} from '../../api'
import { settingsMessages } from '../../messages'
import type { DemoRole } from '../../types'
import { InviteMemberDialog } from './components/InviteMemberDialog'

const ROLE_COLORS: Record<DemoRole, 'primary' | 'info' | 'secondary'> = {
  admin: 'primary',
  manager: 'info',
  viewer: 'secondary',
}

export function SettingsTeamPage() {
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const errors = useErrors()
  const t = settingsMessages[locale]
  useDemoRole()
  const can = useCan()
  const canWrite = can('team.write')

  const team = useQuery(teamQuery())
  const changeRole = useMutation(updateMemberRole())
  const removeMember = useMutation(removeTeamMember())
  const cancelInvite = useMutation(cancelTeamInvite())

  const roleItems = (['admin', 'manager', 'viewer'] as const).map((value) => ({
    value,
    label: t.rolesLabels[value],
  }))

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>{t.teamUi.membersTitle}</span>
            {team.data && (
              <Badge variant="secondary">
                {t.teamUi.membersCount(
                  strings.formatNumber(team.data.members.length),
                )}
              </Badge>
            )}
          </CardTitle>
          <CardDescription>{t.teamDescription}</CardDescription>
          {canWrite && (
            <CardAction>
              <Button
                type="button"
                size="sm"
                onClick={() => void showModal(InviteMemberDialog)}
              >
                <IconUserPlus data-icon="inline-start" />
                {t.teamUi.inviteButton}
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {team.isPending && (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          )}
          {team.isError && (
            <Alert variant="destructive">
              <AlertTitle>{strings.errorTitle}</AlertTitle>
              <AlertDescription className="flex flex-col items-start gap-2">
                <p>{errors.toMessage(team.error)}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void team.refetch()}
                >
                  {t.retry}
                </Button>
              </AlertDescription>
            </Alert>
          )}
          {team.data && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>{t.teamUi.colMember}</TableHead>
                    <TableHead>{t.teamUi.colRole}</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      {t.teamUi.colJoined}
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                      {t.teamUi.colLastActive}
                    </TableHead>
                    {canWrite && (
                      <TableHead className="text-end">
                        <span className="sr-only">{t.teamUi.colActions}</span>
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {team.data.members.map((member) => {
                    const name = locale === 'en' ? member.nameEn : member.nameFa
                    return (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div className="flex items-center gap-2 sm:gap-3">
                            <Avatar size="sm" className="hidden sm:flex">
                              <AvatarFallback>{member.initials}</AvatarFallback>
                            </Avatar>
                            <div className="flex min-w-0 max-w-40 flex-col sm:max-w-none">
                              <span className="truncate font-medium">
                                {name}
                              </span>
                              <span
                                dir="ltr"
                                className="truncate text-xs text-muted-foreground"
                              >
                                {member.email}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {canWrite ? (
                            <Select
                              items={roleItems}
                              value={member.role}
                              onValueChange={(next) => {
                                if (!next || next === member.role) return
                                changeRole.mutate({
                                  id: member.id,
                                  role: next as DemoRole,
                                })
                              }}
                              disabled={changeRole.isPending}
                            >
                              <SelectTrigger
                                size="sm"
                                className="w-36"
                                aria-label={t.teamUi.changeRoleAria(name)}
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {roleItems.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value}
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          ) : (
                            <Badge
                              variant="secondary"
                              color={ROLE_COLORS[member.role]}
                            >
                              {t.rolesLabels[member.role]}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">
                          {strings.formatDate(member.joinedAt)}
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground tabular-nums md:table-cell">
                          {strings.formatDate(member.lastActiveAt, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </TableCell>
                        {canWrite && (
                          <TableCell className="text-end">
                            <ConfirmButton
                              variant="ghost"
                              size="icon-sm"
                              color="destructive"
                              tooltip={t.teamUi.removeMemberAria(name)}
                              title={t.teamUi.removeMemberTitle}
                              description={t.teamUi.removeMemberDesc(name)}
                              confirmLabel={t.teamUi.removeMember}
                              confirmVariant="destructive"
                              onConfirm={() =>
                                removeMember.mutateAsync(member.id)
                              }
                            >
                              <IconTrash />
                            </ConfirmButton>
                          </TableCell>
                        )}
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>{t.teamUi.invitesTitle}</span>
            {team.data && team.data.invites.length > 0 && (
              <Badge variant="outline">
                {t.teamUi.invitesCount(
                  strings.formatNumber(team.data.invites.length),
                )}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {team.isPending && <Skeleton className="h-20 w-full rounded-lg" />}
          {team.data && team.data.invites.length === 0 && (
            <Empty className="border py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconMail />
                </EmptyMedia>
                <EmptyTitle>{t.teamUi.noInvitesTitle}</EmptyTitle>
                <EmptyDescription>{t.teamUi.noInvitesDesc}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
          {team.data && team.data.invites.length > 0 && (
            <ItemGroup>
              {team.data.invites.map((invite) => (
                <Item
                  key={invite.id}
                  render={<li />}
                  variant="outline"
                  size="sm"
                >
                  <ItemMedia
                    variant="icon"
                    className="size-9 rounded-lg bg-muted text-muted-foreground"
                  >
                    <IconMail />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="w-full flex-wrap">
                      <span dir="ltr" className="break-all">
                        {invite.email}
                      </span>
                      <Badge
                        variant="secondary"
                        color={ROLE_COLORS[invite.role]}
                      >
                        {t.rolesLabels[invite.role]}
                      </Badge>
                    </ItemTitle>
                    <ItemDescription>
                      {invite.note ? `${invite.note} · ` : ''}
                      <span className="tabular-nums">
                        {strings.formatDate(invite.invitedAt)}
                      </span>
                    </ItemDescription>
                  </ItemContent>
                  {canWrite && (
                    <ItemActions>
                      <ConfirmButton
                        variant="ghost"
                        size="sm"
                        color="destructive"
                        aria-label={`${t.teamUi.cancelInvite}: ${invite.email}`}
                        title={t.teamUi.cancelInviteTitle}
                        description={t.teamUi.cancelInviteDesc(invite.email)}
                        confirmLabel={t.teamUi.cancelInvite}
                        confirmVariant="destructive"
                        onConfirm={() => cancelInvite.mutateAsync(invite.id)}
                      >
                        <IconX data-icon="inline-start" />
                        {t.teamUi.cancelInvite}
                      </ConfirmButton>
                    </ItemActions>
                  )}
                </Item>
              ))}
            </ItemGroup>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
