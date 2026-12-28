import { clsx, createTV, extendTailwindMerge } from 'tailwind-variants/config'

export type { VariantProps } from 'tailwind-variants'

/** DX's own class-merge setup, the same as in its showcase build. */
const extend = {
  classGroups: {
    'font-size': [
      {
        text: [
          'display-l',
          'display-m',
          'display-s',
          'large-title-l',
          'large-title-m',
          'large-title-s',
          'title-l',
          'title-m',
          'title-s',
          'subtitle-l',
          'subtitle-m',
          'subtitle-s',
          'body-l',
          'body-m',
          'body-s',
          'caption-l',
          'caption-m',
          'caption-s',
          'code-m',
          'code-s',
        ],
      },
    ],
    'font-weight': [{ font: ['regular', 'strong', 'bold', 'normal', 'medium'] }],
  },
}

const merge = extendTailwindMerge({ extend })

export const tv = createTV({ twMergeConfig: { extend } })
export const cn = (...classes: Parameters<typeof clsx>) => merge(clsx(...classes))
