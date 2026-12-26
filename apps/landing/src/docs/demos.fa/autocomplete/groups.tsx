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
      <FieldLabel htmlFor="autocomplete-groups-unit">واحد</FieldLabel>
      <Autocomplete
        items={[
          {
            type: 'group',
            label: 'فروش',
            items: ['فروش سازمانی', 'فروش آنلاین'],
          },
          {
            type: 'group',
            label: 'پشتیبانی',
            items: ['پشتیبانی تلفنی', 'پشتیبانی گفتگو'],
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
