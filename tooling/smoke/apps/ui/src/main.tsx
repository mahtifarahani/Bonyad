import './index.css'

import { Button } from '@bonyad/ui/button'
import { DatePicker } from '@bonyad/ui/date-picker'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'
import { createRoot } from 'react-dom/client'
import { toast } from 'sonner'

import { all } from './all'

document.documentElement.dataset.modules = String(all.length)

createRoot(document.getElementById('root')!).render(
  <DirectionProvider direction="rtl">
    <LocaleProvider locale="fa-IR">
      <TooltipProvider>
        <Button color="success" onClick={() => toast('ذخیره شد')}>
          ذخیره
        </Button>
        <MoneyInput aria-label="مبلغ" />
        <DatePicker aria-label="تاریخ" />
        <Toaster />
      </TooltipProvider>
    </LocaleProvider>
  </DirectionProvider>,
)
