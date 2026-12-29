import { Button } from '@bonyad/ui/button'
import { Spinner } from '@bonyad/ui/spinner'
import type { Meta } from '@storybook/react-vite'
import { IconArrowRight, IconPlus } from '@tabler/icons-react'

import { choice, optional, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Button', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    children: text('ذخیره', 'متن دکمه'),
    variant: choice(
      'default',
      ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'],
      'شکل دکمه',
    ),
    color: optional(
      ['primary', 'secondary', 'success', 'warning', 'info', 'destructive'],
      'رنگ بر اساس معنی',
    ),
    size: choice('default', ['xs', 'sm', 'default', 'lg'], 'اندازه'),
    icon: choice('none', ['none', 'start', 'end'], 'جای آیکن'),
    loading: toggle(false, 'در حال انجام'),
    disabled: toggle(false, 'غیرفعال'),
    'aria-invalid': toggle(false, 'خطای فرم؛ فقط وقتی دکمه نقش فیلد را دارد'),
  },
  ({ children, icon, loading, disabled, ...props }) => (
    <Button {...props} disabled={disabled || loading}>
      {loading ? (
        <Spinner data-icon="inline-start" />
      ) : (
        icon === 'start' && <IconPlus data-icon="inline-start" />
      )}
      {children}
      {icon === 'end' && (
        <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
      )}
    </Button>
  ),
)
