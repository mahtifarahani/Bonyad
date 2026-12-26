import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from '../../../../messages'
import { InviteMemberForm } from '../InviteMemberForm'

export const InviteMemberDialog = createModal(() => {
  const modal = useModal()
  const { locale } = useDemoLocale()
  const t = settingsMessages[locale].teamUi

  return (
    <FormDialog title={t.inviteDialogTitle} description={t.inviteDialogDesc}>
      <InviteMemberForm onSuccess={modal.hide} />
    </FormDialog>
  )
})
