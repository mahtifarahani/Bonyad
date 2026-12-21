import { useRef } from 'react'

import { Icon } from '@/components/Icon/Icon'
import { InputGroupButton } from '@bonyad/ui/input-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

export function AttachButton({ onFiles }: { onFiles(files: File[]): void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <InputGroupButton
              aria-label="پیوست فایل"
              size="icon-sm"
              className="rounded-full text-muted-foreground"
              onClick={() => input.current?.click()}
            />
          }
        >
          <Icon name="paperclip" size={18} />
        </TooltipTrigger>
        <TooltipContent>پیوست فایل</TooltipContent>
      </Tooltip>
      <input
        ref={input}
        type="file"
        hidden
        multiple
        accept=".yaml,.yml,.json,.png,.jpg,.jpeg,.webp,.csv,.xlsx,.md,.txt,.pdf"
        onChange={(event) => {
          onFiles(Array.from(event.currentTarget.files ?? []))
          event.currentTarget.value = ''
        }}
      />
    </>
  )
}
