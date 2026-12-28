'use client'

import * as React from 'react'
import { IconArrowBigUpLine, IconEye, IconEyeOff } from '@tabler/icons-react'
import {
  type PasswordInputController,
  PasswordInputControl,
  PasswordInputToggle,
  PasswordInput as UiSdkPasswordInput,
} from '@ui-sdk/react/password-input'
import { cn } from 'tailwind-variants'

import {
  INPUT_CLASS,
  INPUT_GROUP_INPUT_CLASS,
} from '@/components/bonyad/shared/input-class'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  type InputGroupInput,
} from '@/components/ui/input-group'
import { useUiStrings } from '@/lib/ui-strings'

type PasswordInputProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  'type' | 'className' | 'value' | 'defaultValue'
> & {
  className?: string
  value?: string
  defaultValue?: string
  /** Accessible label of the show/hide toggle (its pressed state says which). */
  toggleLabel?: string
}

/**
 * A password input with a show/hide toggle: UI SDK's Password Input in shadcn's `InputGroup`.
 * Props go to the input (id, name, value, onChange, aria-invalid, …). A sign says when Caps Lock is on.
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
  value,
  defaultValue,
  onValueChange,
  controller,
  debug,
  name,
  form,
  required,
  disabled,
  readOnly,
  autoComplete = '',
  ...props
}: PasswordInputProps) {
  const strings = useUiStrings()

  return (
    <UiSdkPasswordInput
      dir={dir}
      className={className}
      render={(group) => (
        <InputGroup {...group} data-disabled={disabled ? 'true' : undefined} />
      )}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      // The same controller, without the methods only a password has.
      controller={controller as PasswordInputController | undefined}
      debug={debug}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      autoComplete={autoComplete}
      // Only the toggle shows and hides it. UI SDK still makes it a password field while the browser
      // reads a submitted form.
      onVisibleChange={(_, details) => {
        if (['form-submit', 'reset', 'page-hide'].includes(details.reason))
          details.cancel()
      }}
    >
      {({ visible, capsLock }) => (
        <>
          <PasswordInputControl
            // The group's focus and invalid styles find its control by this slot.
            render={<input data-slot="input-group-control" />}
            dir={dir}
            className={cn(INPUT_CLASS, INPUT_GROUP_INPUT_CLASS)}
            // An agent may fill it, but never reads it, also while it is shown.
            data-agent-secret=""
            {...props}
          />
          <InputGroupAddon align="inline-end">
            <output className="sr-only">
              {capsLock ? strings['Caps Lock is on'] : null}
            </output>
            {capsLock && (
              <IconArrowBigUpLine aria-hidden="true" className="text-warning" />
            )}
            <PasswordInputToggle
              aria-label={toggleLabel ?? strings['Show password']}
              render={<InputGroupButton size="icon-xs" />}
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
            </PasswordInputToggle>
          </InputGroupAddon>
        </>
      )}
    </UiSdkPasswordInput>
  )
}

export { PasswordInput }
export type { PasswordInputProps }
