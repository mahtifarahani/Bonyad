import { cn } from 'tailwind-variants'

// Bonyad's B, redrawn as an S: the same 32-unit grid, 45° chamfers and the diagonal cut from the
// top-left corner. src/public/favicon.svg repeats this path.
export const sketchLogoPath =
  'M2 2H30V8H8L14 14H24L30 20V24L24 30H2V24H22L24 22V20L22 18H12L2 8Z'

export function SketchLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      data-slot="sketch-logo"
      className={cn('shrink-0 text-primary', className)}
    >
      <path d={sketchLogoPath} />
    </svg>
  )
}
