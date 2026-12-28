import { Field, FieldLabel } from '@bonyad/ui/field'
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus,
} from '@bonyad/ui/trigger-menu'

const answers = [
  { value: 'thanks', label: 'تشکر از خرید' },
  { value: 'delay', label: 'عذرخواهی بابت تأخیر' },
]
const texts: Record<string, string> = {
  thanks: 'از خرید شما سپاسگزاریم.',
  delay: 'بابت تأخیر در ارسال سفارش عذرخواهی می‌کنیم.',
}

export default function TriggerMenuCommands() {
  return (
    <Field className="w-full max-w-96">
      <FieldLabel htmlFor="trigger-menu-commands-reply">
        پاسخ به مشتری
      </FieldLabel>
      <TriggerMenu
        triggers={[
          {
            char: '/',
            boundary: 'start',
            items: answers,
            insert: (answer) => texts[answer.value],
          },
        ]}
      >
        <TriggerMenuInput
          id="trigger-menu-commands-reply"
          placeholder="برای پاسخ آماده / بزنید"
        />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </Field>
  )
}
