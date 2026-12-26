import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteList,
} from '@bonyad/ui/autocomplete'
import { Field, FieldLabel } from '@bonyad/ui/field'

export default function AutocompleteGroups() {
  return (
    <Field className="w-full max-w-72">
      <FieldLabel htmlFor="autocomplete-groups-unit">Department</FieldLabel>
      <Autocomplete
        items={[
          {
            type: 'group',
            label: 'Sales',
            items: ['Corporate sales', 'Online sales'],
          },
          {
            type: 'group',
            label: 'Support',
            items: ['Phone support', 'Chat support'],
          },
        ]}
      >
        <AutocompleteInput
          id="autocomplete-groups-unit"
          showClear
          showTrigger
        />
        <AutocompleteContent>
          <AutocompleteList />
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  )
}
