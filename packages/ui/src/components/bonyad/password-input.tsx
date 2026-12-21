import * as React from 'react'
import { IconEye, IconEyeOff } from '@tabler/icons-react'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'

type PasswordInputProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  'type'
> & {
  /** Accessible label of the show/hide toggle (its pressed state says which). */
  toggleLabel?: string
}

/**
 * A password input with a show/hide toggle, built from shadcn's `InputGroup`.
 * Props go to the input (id, name, value, onChange, aria-invalid, …).
 *
 * @example
 * <PasswordInput id="password" autoComplete="current-password" />
 */
function PasswordInput({
  className,
  toggleLabel = 'نمایش رمز عبور',
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false)

  return (
    <InputGroup data-slot="password-input" className={className}>
      <InputGroupInput
        type={visible ? 'text' : 'password'}
        dir="ltr"
        disabled={disabled}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={toggleLabel}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <IconEyeOff /> : <IconEye />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { PasswordInput }
export type { PasswordInputProps }
