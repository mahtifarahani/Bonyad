import { useState } from 'react'
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteList,
} from '@bonyad/ui/autocomplete'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'

const jobs = ['کارشناس فروش', 'مدیر فروش', 'حسابدار', 'انباردار']

export default function AutocompleteBasic() {
  const [job, setJob] = useState('')

  return (
    <Field className="w-full max-w-72">
      <FieldLabel htmlFor="autocomplete-basic-job">عنوان شغلی</FieldLabel>
      <Autocomplete items={jobs} value={job} onValueChange={setJob}>
        <AutocompleteInput
          id="autocomplete-basic-job"
          placeholder="مثلاً کارشناس فروش"
        />
        <AutocompleteContent>
          <AutocompleteList />
        </AutocompleteContent>
      </Autocomplete>
      <FieldDescription>
        از پیشنهادها بردارید یا عنوان دیگری بنویسید.
      </FieldDescription>
    </Field>
  )
}
