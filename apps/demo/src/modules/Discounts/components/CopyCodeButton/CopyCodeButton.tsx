import { useState } from 'react'

import { Button } from '@bonyad/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import { IconCheck, IconCopy } from '@tabler/icons-react'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { getDiscountsMessages } from '../../messages'

export function CopyCodeButton({ code }: { code: string }) {
  const { locale } = useDemoLocale()
  const t = getDiscountsMessages(locale).columns
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable in restricted context.
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t.copyCode(code)}
            onClick={() => void copy()}
          >
            {copied ? (
              <IconCheck className="size-3.5 text-success" />
            ) : (
              <IconCopy className="size-3.5 text-muted-foreground" />
            )}
          </Button>
        }
      />
      <TooltipContent>{copied ? t.copied : t.copyCode(code)}</TooltipContent>
    </Tooltip>
  )
}
