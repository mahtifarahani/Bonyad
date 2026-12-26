import type * as React from 'react'
import { cn } from 'tailwind-variants'

function ExampleWrapper({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="example-wrapper"
      className={cn('flex w-full min-w-0 flex-col gap-6', className)}
      {...props}
    />
  )
}

function Example({
  title: _title,
  children,
  className,
  containerClassName,
  ...props
}: React.ComponentProps<'div'> & {
  title?: string
  containerClassName?: string
}) {
  return (
    <div
      data-slot="example"
      className={cn(
        'flex w-full min-w-0 flex-col items-center-safe',
        containerClassName,
      )}
      {...props}
    >
      <div
        data-slot="example-content"
        className={cn(
          "flex w-full min-w-0 flex-1 flex-col items-center-safe justify-center gap-6 text-foreground *:[div:not([class*='w-'])]:w-full",
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}

export { Example, ExampleWrapper }
