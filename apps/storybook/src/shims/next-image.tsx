import type { ComponentProps } from 'react'

type ImageProps = Omit<ComponentProps<'img'>, 'src'> & {
  src: string
  fill?: boolean
  priority?: boolean
  unoptimized?: boolean
}

/** Stand-in for next/image in shadcn's examples. */
export default function Image({
  fill,
  priority,
  unoptimized,
  alt,
  ...props
}: ImageProps) {
  void priority
  void unoptimized
  return (
    <img
      alt={alt}
      {...props}
      style={
        fill
          ? {
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              ...props.style,
            }
          : props.style
      }
    />
  )
}
