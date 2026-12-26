import { Field, FieldLabel } from '@bonyad/ui/field'
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus,
} from '@bonyad/ui/trigger-menu'

const answers = [
  { value: 'thanks', label: 'Thanks' },
  { value: 'delay', label: 'Late delivery' },
]
const texts: Record<string, string> = {
  thanks: 'Thank you for your order.',
  delay: 'We are sorry that your order is late.',
}

export default function TriggerMenuCommands() {
  return (
    <Field className="w-full max-w-96">
      <FieldLabel htmlFor="trigger-menu-commands-reply">Reply</FieldLabel>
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
          placeholder="Type / for a ready answer"
        />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </Field>
  )
}
