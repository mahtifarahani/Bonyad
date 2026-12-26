import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteList,
} from '@bonyad/ui/autocomplete'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'

const meta = {
  title: 'Bonyad/Autocomplete',
  component: Autocomplete,
  decorators: [(Story) => <div className="w-full max-w-88 p-6">{Story()}</div>],
} satisfies Meta<typeof Autocomplete>

export default meta
type Story = StoryObj<typeof meta>

const jobs = [
  'کارشناس فروش',
  'سرپرست فروش',
  'مدیر فروش',
  'حسابدار',
  'انباردار',
  'پشتیبان مشتریان',
]

const list = (
  <AutocompleteContent>
    <AutocompleteList />
  </AutocompleteContent>
)

function AutocompleteStates() {
  const [job, setJob] = useState('')
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="job">عنوان شغلی</FieldLabel>
        <Autocomplete items={jobs} value={job} onValueChange={setJob}>
          <AutocompleteInput id="job" placeholder="مثلاً کارشناس فروش" />
          {list}
        </Autocomplete>
        <FieldDescription>
          از پیشنهادها بردارید یا عنوان دیگری بنویسید.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="unit">واحد</FieldLabel>
        <Autocomplete
          defaultValue="فروش سازمانی"
          items={[
            {
              type: 'group',
              label: 'فروش',
              items: ['فروش سازمانی', 'فروش آنلاین'],
            },
            {
              type: 'group',
              label: 'پشتیبانی',
              items: [
                'پشتیبانی تلفنی',
                { value: 'chat', label: 'پشتیبانی گفتگو', disabled: true },
              ],
            },
          ]}
        >
          <AutocompleteInput id="unit" showClear showTrigger />
          {list}
        </Autocomplete>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="carrier">شرکت حمل</FieldLabel>
        <Autocomplete items={['پست پیشتاز', 'تیپاکس']}>
          <AutocompleteInput id="carrier" aria-invalid />
          {list}
        </Autocomplete>
        <FieldError>نام شرکت حمل را بنویسید.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="locked-job">عنوان تأییدشده</FieldLabel>
        <Autocomplete items={jobs} defaultValue="حسابدار" disabled>
          <AutocompleteInput id="locked-job" />
          {list}
        </Autocomplete>
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <AutocompleteStates /> }

const streets = [
  'خیابان ولیعصر',
  'خیابان انقلاب',
  'خیابان آزادی',
  'خیابان شریعتی',
]

/** Stands for a search on a server. */
function useStreets(text: string) {
  const [found, setFound] = useState({ text: '', items: streets })
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setFound({
          text,
          items: streets.filter((street) => street.includes(text.trim())),
        }),
      400,
    )
    return () => clearTimeout(timer)
  }, [text])
  return { items: found.items, loading: found.text !== text }
}

function FromAServerExample() {
  const [address, setAddress] = useState('')
  const { items, loading } = useStreets(address)
  return (
    <Field>
      <FieldLabel htmlFor="address">نشانی</FieldLabel>
      <Autocomplete
        items={items}
        filter={false}
        status={loading ? 'loading' : 'idle'}
        value={address}
        onValueChange={setAddress}
      >
        <AutocompleteInput id="address" placeholder="نام خیابان…" />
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

export const FromAServer: Story = { render: () => <FromAServerExample /> }

export const Open: Story = {
  render: () => (
    <div className="h-72">
      <Autocomplete items={jobs} defaultValue="فروش" defaultOpen modal={false}>
        <AutocompleteInput aria-label="عنوان شغلی" />
        {list}
      </Autocomplete>
    </div>
  ),
}
