import {
  FieldFrame,
  type FieldOptions,
  useFieldProps,
} from '@bonyad/ravand/form'
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus,
} from '@bonyad/ui/trigger-menu'
import { useQueryClient } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'
import { teamQuery } from '@/modules/Settings/api'

interface NoteFieldProps extends FieldOptions {
  placeholder?: string
}

/** A note to the team: `@` suggests its members. The value is plain text. */
export function NoteField({
  label,
  description,
  required,
  placeholder,
}: NoteFieldProps) {
  const { locale } = useDemoLocale()
  const field = useFieldProps<string>({ label, required, emptyValue: '' })
  const queryClient = useQueryClient()

  /** The teammates with a name, first or last, that starts with what was typed. */
  const findPeople = async (query: string) => {
    const { members } = await queryClient.ensureQueryData(teamQuery())
    const typed = query.toLowerCase()
    return members
      .filter(({ nameFa, nameEn }) =>
        `${nameFa} ${nameEn}`
          .toLowerCase()
          .split(' ')
          .some((name) => name.startsWith(typed)),
      )
      .map(({ id, nameFa, nameEn }) => ({
        value: id,
        label: locale === 'en' ? nameEn : nameFa,
      }))
  }

  return (
    <FieldFrame field={field} description={description}>
      <TriggerMenu triggers={[{ char: '@', items: findPeople }]}>
        <TriggerMenuInput
          id={field.id}
          name={field.name}
          rows={3}
          placeholder={placeholder}
          value={field.value}
          onChange={(event) => field.onChange(event.target.value)}
          onBlur={field.onBlur}
          aria-invalid={field.invalid || undefined}
        />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </FieldFrame>
  )
}
