import type { AgentConnection } from '../../shared/protocol'

import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api'
import { saveConnection, useConnection } from '@/lib/connection'
import { Alert, AlertDescription } from '@bonyad/ui/alert'
import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@bonyad/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { PasswordInput } from '@bonyad/ui/password-input'
import { Spinner } from '@bonyad/ui/spinner'
import { tx } from '@/lib/i18n'

const validUrl = (value: string) => {
  try {
    return /^https?:$/.test(new URL(value).protocol)
  } catch {
    return false
  }
}

/**
 * The person's own AI endpoint (any Anthropic-compatible API): kept in this browser only. Saving
 * first lists the endpoint's models, so a wrong URL or key shows here, not in a chat.
 */
export function ConnectionDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange(open: boolean): void
}) {
  const current = useConnection()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="connection-dialog" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{tx('اتصال هوش مصنوعی', 'AI connection')}</DialogTitle>
          <DialogDescription>
            {tx(
              'آدرس و کلید API خودتان را بدهید تا گفتگوهای شما با آن ساخته شوند.',
              'Give your own API address and key, and your chats are built with it.',
            )}
            {tx(
              'کلید فقط در همین مرورگر می‌ماند و روی سرور ذخیره نمی‌شود.',
              'The key stays in this browser only and is never stored on the server.',
            )}
          </DialogDescription>
        </DialogHeader>
        {/* Remounted on each open, so it starts from what is saved. */}
        {open && (
          <ConnectionForm
            current={current}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ConnectionForm({
  current,
  onDone,
}: {
  current: AgentConnection | null
  onDone(): void
}) {
  const queryClient = useQueryClient()
  const [baseUrl, setBaseUrl] = useState(current?.baseUrl ?? '')
  const [apiKey, setApiKey] = useState(current?.apiKey ?? '')
  const [touched, setTouched] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const urlError =
    touched && !validUrl(baseUrl.trim())
      ? tx(
          'یک آدرس کامل با http یا https بنویسید.',
          'Enter a full address with http or https.',
        )
      : null

  const save = async () => {
    setTouched(true)
    if (!validUrl(baseUrl.trim())) return
    const next: AgentConnection = {
      baseUrl: baseUrl.trim().replace(/\/+$/, ''),
      ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
    }
    setPending(true)
    setFailed(false)
    try {
      const models = await api.models(next)
      if (!models.models.length) throw new Error('no models')
      saveConnection(next)
      await queryClient.invalidateQueries({ queryKey: ['models'] })
      toast.success(tx('اتصال ذخیره شد.', 'Connection saved.'))
      onDone()
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  const clear = () => {
    saveConnection(null)
    void queryClient.invalidateQueries({ queryKey: ['models'] })
    toast.success(
      tx(
        'اتصال حذف شد؛ گفتگوهای تازه با اتصال سرور ساخته می‌شوند.',
        'Connection removed; new chats use the server’s connection.',
      ),
    )
    onDone()
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
      className="flex flex-col gap-6"
    >
      <FieldGroup>
        <Field data-invalid={urlError ? true : undefined}>
          <FieldLabel htmlFor="agent-base-url">
            {tx('آدرس API', 'API address')}
          </FieldLabel>
          <Input
            id="agent-base-url"
            dir="ltr"
            inputMode="url"
            autoComplete="url"
            placeholder="https://api.example.com/v1"
            value={baseUrl}
            aria-invalid={urlError ? true : undefined}
            onChange={(event) => setBaseUrl(event.target.value)}
            onBlur={() => setTouched(true)}
          />
          {urlError ? (
            <FieldError>{urlError}</FieldError>
          ) : (
            <FieldDescription>
              {tx(
                'هر API سازگار با Anthropic که فهرست مدل‌ها را در /models بدهد.',
                'Any Anthropic-compatible API that lists its models at /models.',
              )}
            </FieldDescription>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="agent-api-key">
            {tx('کلید API', 'API key')}
          </FieldLabel>
          <PasswordInput
            id="agent-api-key"
            dir="ltr"
            autoComplete="off"
            placeholder="sk-…"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
        </Field>
      </FieldGroup>
      {failed && (
        <Alert variant="destructive">
          <AlertDescription>
            {tx(
              'فهرست مدل‌ها از این آدرس دریافت نشد. آدرس و کلید را بررسی کنید.',
              'Could not load the model list from this address. Check the address and key.',
            )}
          </AlertDescription>
        </Alert>
      )}
      <DialogFooter>
        {current && (
          <Button
            type="button"
            variant="ghost"
            className="me-auto text-destructive"
            onClick={clear}
          >
            {tx('حذف اتصال', 'Remove connection')}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onDone}>
          {tx('انصراف', 'Cancel')}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          {tx('ذخیره و آزمایش', 'Save and test')}
        </Button>
      </DialogFooter>
    </form>
  )
}
