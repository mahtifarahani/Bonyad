import * as React from 'react'
import { IconMinus, IconPlus } from '@tabler/icons-react'

import type { NumberInputOptions } from '@/components/bonyad/number-input'
import { useNumberFieldParts } from '@/components/bonyad/shared/use-number-field-parts'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { useUiLocale, useUiStrings } from '@/lib/ui-strings'

type NumberStepperProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
> &
  Pick<
    NumberInputOptions,
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
    | 'min'
    | 'max'
    | 'step'
    | 'locale'
  >

/**
 * A quantity stepper (minus button, number input, plus button) built with raqam inside shadcn's
 * `InputGroup`. Digits follow the reading direction by default (Persian in RTL, Latin in LTR) and
 * typing accepts Persian, Arabic, and Latin digits either way. The buttons stop at `min` / `max`
 * and keep the input as the single `spinbutton`. Other props go to the input (`id`, `name`,
 * `aria-invalid`, `disabled`, …).
 *
 * @example
 * <NumberStepper id="qty" min={1} max={10} value={qty} onValueChange={setQty} />
 */
function NumberStepper({
  className,
  locale,
  style,
  ...props
}: NumberStepperProps) {
  const strings = useUiStrings()
  const uiLocale = useUiLocale()
  const { inputProps, incrementButtonProps, decrementButtonProps } =
    useNumberFieldParts({
      ...props,
      locale: locale ?? (uiLocale === 'fa' ? 'fa-IR' : 'en-US'),
      style: { textAlign: 'center', ...style },
      incrementLabel: strings.Increase,
      decrementLabel: strings.Decrease,
    })

  // `color={undefined}`: raqam's props carry the HTML attribute, which is not Button's `color`.
  return (
    <InputGroup
      data-slot="number-stepper"
      data-disabled={props.disabled ? 'true' : undefined}
      className={className}
    >
      <InputGroupAddon align="inline-start">
        <InputGroupButton
          size="icon-xs"
          {...decrementButtonProps}
          color={undefined}
        >
          <IconMinus aria-hidden="true" />
        </InputGroupButton>
      </InputGroupAddon>
      <InputGroupInput className="text-center tabular-nums" {...inputProps} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          {...incrementButtonProps}
          color={undefined}
        >
          <IconPlus aria-hidden="true" />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { NumberStepper }
export type { NumberStepperProps }
