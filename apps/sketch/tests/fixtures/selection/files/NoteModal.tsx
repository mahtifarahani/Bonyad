import { createModal, modalDialogProps, useModal } from '@bonyad/ravand/dialog'
import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@bonyad/ui/dialog'

export const NoteModal = createModal(() => {
  const modal = useModal()
  return (
    <Dialog {...modalDialogProps(modal)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>یادداشت تازه</DialogTitle>
        </DialogHeader>
        <p>متن پنجرهٔ یادداشت</p>
        <DialogFooter>
          <Button onClick={modal.hide}>بستن یادداشت</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
})
