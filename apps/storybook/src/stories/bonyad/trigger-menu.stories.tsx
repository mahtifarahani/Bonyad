import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuHint,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
  TriggerMenuStatus,
} from '@bonyad/ui/trigger-menu'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconUser } from '@tabler/icons-react'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Trigger Menu',
  decorators: [
    (Story) => <div className="w-full max-w-120 p-6">{Story()}</div>,
  ],
} satisfies Meta

export default meta
type Story = StoryObj

const people = [
  { value: 'sara', label: 'سارا احمدی', keywords: ['sara'] },
  { value: 'alireza', label: 'علی‌رضا کریمی', keywords: ['alireza'] },
  { value: 'mina', label: 'مینا رستگار', keywords: ['mina'] },
  { value: 'reza', label: 'رضا محمدی', keywords: ['reza'] },
]

const answers = [
  { value: 'thanks', label: 'تشکر از خرید' },
  { value: 'delay', label: 'عذرخواهی بابت تأخیر' },
  {
    value: 'track',
    label: 'پیگیری',
    arguments: [{ name: 'order', hint: '<شماره سفارش>', required: true }],
  },
]
const ANSWER_TEXTS: Record<string, string> = {
  thanks: 'از خرید شما سپاسگزاریم.',
  delay: 'بابت تأخیر در ارسال سفارش عذرخواهی می‌کنیم.',
}

const DRAFT =
  'سلام، سفارش ORD-1405 آمادهٔ ارسال است. لطفاً پیش از بسته‌بندی با مشتری تماس بگیرید و نشانی Tehran Office را تأیید کنید. '

function TriggerMenuStates() {
  const [note, setNote] = useState(DRAFT)
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="note">یادداشت داخلی</FieldLabel>
        <TriggerMenu triggers={[{ char: '@', items: people }]}>
          <TriggerMenuInput
            id="note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <TriggerMenuStatus />
          <TriggerMenuContent>
            <TriggerMenuEmpty>همکاری با این نام نیست</TriggerMenuEmpty>
            <TriggerMenuList>
              {(person: (typeof people)[number]) => (
                <TriggerMenuItem
                  key={person.value}
                  value={person.value}
                  label={person.label}
                  keywords={person.keywords}
                >
                  <IconUser aria-hidden="true" />
                  {person.label}
                </TriggerMenuItem>
              )}
            </TriggerMenuList>
          </TriggerMenuContent>
        </TriggerMenu>
        <FieldDescription>برای نام بردن از همکار @ بزنید.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="reply">پاسخ به مشتری</FieldLabel>
        <TriggerMenu
          triggers={[
            {
              char: '/',
              boundary: 'start',
              items: answers,
              insert: (item, { arguments: { order } }) =>
                ANSWER_TEXTS[item.value] ?? `سفارش ${order} در راه است.`,
            },
          ]}
        >
          <TriggerMenuInput id="reply" placeholder="برای پاسخ آماده / بزنید" />
          <TriggerMenuStatus />
          <TriggerMenuHint />
          <TriggerMenuContent>
            <TriggerMenuEmpty />
            <TriggerMenuList />
          </TriggerMenuContent>
        </TriggerMenu>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="closed-reply">گفتگوی بسته‌شده</FieldLabel>
        <TriggerMenu triggers={[{ char: '@', items: people }]}>
          <TriggerMenuInput
            id="closed-reply"
            disabled
            defaultValue="این گفتگو در ۱۰ آذر ۱۴۰۵ بسته شد."
          />
          <TriggerMenuStatus />
          <TriggerMenuContent>
            <TriggerMenuList />
          </TriggerMenuContent>
        </TriggerMenu>
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <TriggerMenuStates /> }
