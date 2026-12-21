/** Decorative mark for use alongside the Bonyad name. */
export function BonyadLogo({
  brand = false,
  className,
}: {
  brand?: boolean
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill={brand ? 'var(--primary)' : 'currentColor'}
    >
      <path d="M2 2H22L28 8V12L24 16L30 22V24L24 30H2V10L10 18V24H20L22 22L18 18H14L8 12H18L20 10L18 8H8Z" />
    </svg>
  )
}
