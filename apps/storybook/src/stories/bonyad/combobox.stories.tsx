import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from '@bonyad/ui/combobox'
import { Field, FieldLabel } from '@bonyad/ui/field'
import type { Meta, StoryObj } from '@storybook/react-vite'

/**
 * Labelled comboboxes, as a form renders them. shadcn's own example (UI/Combobox) has unlabelled
 * inputs, so its accessibility baseline would hide a nameless button; this story has no baseline.
 */
const meta = {
  title: 'Bonyad/Combobox',
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta

export default meta
type Story = StoryObj

const cities = ['تهران', 'شیراز', 'اصفهان']

const options = (
  <ComboboxContent>
    <ComboboxEmpty>موردی پیدا نشد</ComboboxEmpty>
    <ComboboxList>
      {(city: string) => (
        <ComboboxItem key={city} value={city}>
          {city}
        </ComboboxItem>
      )}
    </ComboboxList>
  </ComboboxContent>
)

export const InAForm: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="city">شهر</FieldLabel>
        <Combobox items={cities}>
          <ComboboxInput id="city" placeholder="انتخاب کنید" />
          {options}
        </Combobox>
      </Field>
      <Field>
        <FieldLabel htmlFor="origin">مبدأ</FieldLabel>
        <Combobox items={cities} defaultValue="شیراز">
          <ComboboxInput id="origin" showClear />
          {options}
        </Combobox>
      </Field>
      <Field>
        <FieldLabel htmlFor="stops">توقف‌ها</FieldLabel>
        <Combobox items={cities} multiple defaultValue={['تهران', 'اصفهان']}>
          <ComboboxChips>
            <ComboboxValue>
              {(chosen: string[]) =>
                chosen.map((city) => (
                  <ComboboxChip key={city} value={city}>
                    {city}
                  </ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxChipsInput id="stops" />
          </ComboboxChips>
          {options}
        </Combobox>
      </Field>
    </div>
  ),
}
