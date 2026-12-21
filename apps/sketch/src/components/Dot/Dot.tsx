import { cn } from 'tailwind-variants'

// Persian digits next to a text «·» read as zero in Vazirmatn; draw the separator instead.
export function Dot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'mx-1.5 inline-block size-[3px] rounded-full bg-current align-middle opacity-50',
        className,
      )}
    />
  )
}
