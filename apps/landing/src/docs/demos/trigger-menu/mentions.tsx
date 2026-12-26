import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus,
} from '@bonyad/ui/trigger-menu'

const people = [
  { value: 'sara', label: 'Sara Miller' },
  { value: 'adam', label: 'Adam Brown' },
  { value: 'mina', label: 'Mina Park' },
]

export default function TriggerMenuMentions() {
  const [note, setNote] = useState('')

  return (
    <Field className="w-full max-w-96">
      <FieldLabel htmlFor="trigger-menu-mentions-note">
        Internal note
      </FieldLabel>
      <TriggerMenu triggers={[{ char: '@', items: people }]}>
        <TriggerMenuInput
          id="trigger-menu-mentions-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuEmpty />
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
      <FieldDescription>Type @ to mention a colleague.</FieldDescription>
    </Field>
  )
}
