import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent } from '@bonyad/ui/card'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
} from '@tabler/icons-react'

const meta = {
  title: 'Bonyad/Badge',
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

const badges = (
  <div className="flex flex-wrap gap-2">
    <Badge variant="secondary" color="success">
      پرداخت‌شده
    </Badge>
    <Badge variant="secondary" color="warning">
      در انتظار تأیید
    </Badge>
    <Badge variant="secondary" color="info">
      در حال ارسال
    </Badge>
    <Badge variant="secondary" color="destructive">
      لغوشده
    </Badge>
  </div>
)

/** The status colours by meaning: badges on the page and on a card, text, a box and a button. */
export const StatusColours: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4 p-6">
      {badges}
      <Card>
        <CardContent className="flex flex-col gap-4">
          {badges}
          <p className="flex items-center gap-2 text-sm text-success">
            <IconCircleCheck className="size-4" />
            پرداخت تأیید شد.
          </p>
          <p className="flex items-center gap-2 rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">
            <IconAlertTriangle className="size-4" />
            موجودی این کالا رو به پایان است.
          </p>
          <p className="flex items-center gap-2 rounded-lg border border-info/20 bg-info/10 p-3 text-sm text-info">
            <IconInfoCircle className="size-4" />
            سفارش در مسیر است.
          </p>
          <div className="flex gap-2">
            <Button color="success">تأیید درخواست</Button>
            <Button variant="destructive">رد درخواست</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  ),
}

const colours = [
  'primary',
  'secondary',
  'success',
  'warning',
  'info',
  'destructive',
] as const
const shapes = ['default', 'secondary', 'outline', 'ghost', 'link'] as const

// Every surface the kit itself puts a badge or a button on.
const surfaces = [
  'bg-background',
  'bg-card',
  'bg-popover',
  'bg-muted',
  'bg-muted/50',
  'bg-accent',
  'bg-secondary',
  'bg-sidebar',
  'bg-sidebar-accent',
  'bg-card *:bg-primary/6',
  'bg-card *:bg-accent/60',
  'bg-card *:tone-warning *:bg-tone-soft/16',
  'bg-card *:tone-destructive *:bg-tone-soft/16',
]

/** Every colour keeps its contrast on a selected row, a grey box, a menu or an alert, light and dark. */
export const OnEverySurface: Story = {
  render: () => (
    <div className="flex flex-col">
      {surfaces.map((surface) => (
        <div key={surface} className={surface}>
          <div className="flex flex-wrap items-center gap-2 p-2">
            {colours.flatMap((color) =>
              (['secondary', 'outline', 'ghost'] as const).map((variant) => (
                <Badge key={color + variant} variant={variant} color={color}>
                  {color}
                </Badge>
              )),
            )}
            {colours.map((color) => (
              <Button key={color} size="sm" variant="secondary" color={color}>
                {color}
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
}

/** `variant` is the shape and `color` the meaning: every pair of them works. */
export const ShapesAndColours: Story = {
  render: () => (
    <div className="flex flex-col gap-4 bg-card p-6">
      {colours.map((color) => (
        <div key={color} className="flex flex-wrap items-center gap-2">
          {shapes.map((variant) => (
            <Button key={variant} variant={variant} color={color}>
              {color}
            </Button>
          ))}
          {shapes.map((variant) => (
            <Badge key={variant} variant={variant} color={color}>
              {color}
            </Badge>
          ))}
        </div>
      ))}
      {colours.map((color) => (
        <Alert key={color} color={color}>
          <AlertTitle>{color}</AlertTitle>
          <AlertDescription>این متن توضیح پیام است.</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
}

/** Count badges: a 24×24 circle for one digit (Persian or Latin), and a pill for two or more. */
export const CountBadges: Story = {
  render: () => (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-center gap-2">
        {['۰', '۱', '۳', '۷', '۹', '۱۲', '۹۹+'].map((value) => (
          <Badge key={value} shape="count" variant="secondary">
            {value}
          </Badge>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {['0', '1', '3', '7', '9', '12', '99+'].map((value) => (
          <Badge key={value} shape="count">
            {value}
          </Badge>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge shape="count" variant="secondary" color="info">
          ۴
        </Badge>
        <Badge shape="count" variant="secondary" color="warning">
          ۱۲
        </Badge>
        <Badge shape="count" variant="destructive">
          ۳
        </Badge>
        <Badge shape="count" variant="outline">
          ۵
        </Badge>
      </div>
    </div>
  ),
}
