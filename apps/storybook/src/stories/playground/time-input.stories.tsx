import { TimeInput } from '@bonyad/ui/time-input'
import type { Meta } from '@storybook/react-vite'

import {
  FIELD,
  FormField,
  choice,
  optional,
  playground,
  text,
  toggle,
} from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Time Input',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('ساعت تحویل', 'عنوان بالای فیلد'),
    min: optional(['08:00'], 'کمترین مقدار'),
    max: optional(['18:00'], 'بیشترین مقدار'),
    granularity: choice('minute', ['hour', 'minute', 'second'], 'دقت'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <TimeInput
        key={props.granularity}
        id="field"
        defaultValue="09:30"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
