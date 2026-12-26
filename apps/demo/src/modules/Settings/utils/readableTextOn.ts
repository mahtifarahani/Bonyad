/** Black or white, whichever has more contrast on a `#rrggbb` colour (WCAG's relative luminance). */
export function readableTextOn(hex: string): 'black' | 'white' {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? 'black' : 'white'
}
