import { useEffect, useState } from 'react'
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteList,
} from '@bonyad/ui/autocomplete'
import { Field, FieldLabel } from '@bonyad/ui/field'

const streets = [
  'خیابان ولیعصر',
  'خیابان انقلاب',
  'خیابان آزادی',
  'بلوار کشاورز',
]

// Stands for a request; in an app use TanStack Query.
function useStreets(text: string) {
  const [found, setFound] = useState({ text: '', items: streets })
  useEffect(() => {
    const search = text.trim().toLowerCase()
    const timer = setTimeout(
      () =>
        setFound({
          text,
          items: streets.filter((street) =>
            street.toLowerCase().includes(search),
          ),
        }),
      400,
    )
    return () => clearTimeout(timer)
  }, [text])
  return { items: found.items, loading: found.text !== text }
}

export default function AutocompleteFromAServer() {
  const [address, setAddress] = useState('')
  const { items, loading } = useStreets(address)

  return (
    <Field className="w-full max-w-72">
      <FieldLabel htmlFor="autocomplete-server-address">نشانی</FieldLabel>
      <Autocomplete
        items={items}
        filter={false}
        status={loading ? 'loading' : 'idle'}
        value={address}
        onValueChange={setAddress}
      >
        <AutocompleteInput
          id="autocomplete-server-address"
          placeholder="نام خیابان…"
        />
        <AutocompleteContent>
          <AutocompleteEmpty>
            خیابانی پیدا نشد؛ نشانی را کامل بنویسید.
          </AutocompleteEmpty>
          <AutocompleteList />
        </AutocompleteContent>
      </Autocomplete>
    </Field>
  )
}
