import * as React from 'react'
import { IconEye, IconEyeOff } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { enUiStrings, useUiStrings } from '@/lib/ui-strings'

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
 * The group uses `dir="ltr"` by default so the show/hide toggle sits on the
 * right edge opposite the left-aligned password text in both RTL and LTR pages.
 *
 * @example
 * <PasswordInput id="password" autoComplete="current-password" />
 */
function PasswordInput({
  className,
  dir = 'ltr',
  toggleLabel,
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false)
  const uiStrings = useUiStrings()
  const resolvedToggleLabel =
    toggleLabel ??
    (uiStrings === enUiStrings ? 'Show password' : 'نمایش رمز عبور')

  return (
    <InputGroup data-slot="password-input" dir={dir} className={className}>
      <InputGroupInput
        type={visible ? 'text' : 'password'}
        dir={dir}
        disabled={disabled}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={resolvedToggleLabel}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
        >
          <span className="relative inline-flex size-4 items-center justify-center">
            <IconEye
              aria-hidden="true"
              className={cn(
                'size-4 transition-[opacity,transform] duration-150 motion-reduce:transition-opacity',
                visible
                  ? 'scale-75 opacity-0 motion-reduce:scale-100'
                  : 'scale-100 opacity-100',
              )}
            />
            <IconEyeOff
              aria-hidden="true"
              className={cn(
                'absolute inset-0 size-4 transition-[opacity,transform] duration-150 motion-reduce:transition-opacity',
                visible
                  ? 'scale-100 opacity-100'
                  : 'scale-75 opacity-0 motion-reduce:scale-100',
              )}
            />
          </span>
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { PasswordInput }
export type { PasswordInputProps }
