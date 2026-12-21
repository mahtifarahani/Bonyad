import { cn } from 'tailwind-variants'

export const logoPath =
  'M2 2H22L28 8V12L24 16L30 22V24L24 30H2V10L10 18V24H20L22 22L18 18H14L8 12H18L20 10L18 8H8Z'

export function BonyadLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={cn('text-primary', className)}
    >
      <path d={logoPath} />
    </svg>
  )
}
