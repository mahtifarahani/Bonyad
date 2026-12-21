import { PageLayout } from '@bonyad/ravand/layouts'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'
import { Switch } from '@bonyad/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import { useState } from 'react'

export function SettingsSettingsPage() {
  const [enabled, setEnabled] = useState(false)
  return (
    <PageLayout>
      <Card>
        <CardHeader>
          <CardTitle>اعلان‌ها</CardTitle>
        </CardHeader>
        <CardContent>
          <Dialog>
            <Tooltip>
              <TooltipTrigger render={<DialogTrigger render={<Button />} />}>
                تنظیم اعلان‌ها
              </TooltipTrigger>
              <TooltipContent>ارسال پیامک را مدیریت کنید</TooltipContent>
            </Tooltip>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>تنظیم اعلان‌ها</DialogTitle>
                <DialogDescription>اطلاع‌رسانی سفارش‌ها</DialogDescription>
              </DialogHeader>
              <label htmlFor="sms" className="flex items-center gap-2">
                <Switch
                  id="sms"
                  checked={enabled}
                  onCheckedChange={setEnabled}
                />
                ارسال پیامک
              </label>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </PageLayout>
  )
}
