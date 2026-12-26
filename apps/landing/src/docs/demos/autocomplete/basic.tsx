import { useState } from 'react'
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteList,
} from '@bonyad/ui/autocomplete'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'

const jobs = ['Sales associate', 'Sales manager', 'Accountant', 'Storekeeper']

export default function AutocompleteBasic() {
  const [job, setJob] = useState('')

  return (
    <Field className="w-full max-w-72">
      <FieldLabel htmlFor="autocomplete-basic-job">Job title</FieldLabel>
      <Autocomplete items={jobs} value={job} onValueChange={setJob}>
        <AutocompleteInput
          id="autocomplete-basic-job"
          placeholder="e.g. Sales associate"
        />
        <AutocompleteContent>
          <AutocompleteList />
        </AutocompleteContent>
      </Autocomplete>
      <FieldDescription>
        Pick a suggestion, or write any other title.
      </FieldDescription>
    </Field>
  )
}
