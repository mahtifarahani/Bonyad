import { toast } from 'sonner'

import theme from '../../../../packages/ui/src/styles/theme.css?raw'
import { CodeBlock } from '../components/CodeBlock'
import { PageHeader } from '../components/PageHeader'

/** `--name: value` declarations of one block in theme.css (`:root {`, `.dark {`, …). */
function block(selector: string) {
  const start = theme.indexOf(`${selector} {`)
  if (start === -1) return {}
  const body = theme.slice(start, theme.indexOf('}', start))
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.trim(),
    ]),
  )
}

const themeInline = block('@theme inline')
const light = { ...block(':root'), ...block(':root:not(.dark)') }
const dark = block('.dark')

const brandColors = [
  {
    token: 'primary',
    name: 'Electric blue',
    use: 'Primary buttons, links, focus ring, active menu item and selection states.',
  },
  {
    token: 'secondary',
    name: 'Soft surface',
    use: 'HeroUI-style neutral pill surface for secondary actions, chips and subtle controls.',
  },
  {
    token: 'success',
    name: 'Success',
    use: 'Done or approved: paid, delivered, active.',
  },
  {
    token: 'warning',
    name: 'Warning',
    use: 'Needs attention, nothing has failed yet: waiting, low stock.',
  },
  {
    token: 'info',
    name: 'Info',
    use: 'Neutral news or a step in progress: in transit, processing.',
  },
] as const

const surfaceTokens = [
  {
    token: 'background',
    name: 'Canvas',
    use: 'Cool off-white page canvas (light) and deep slate (dark) so cards lift cleanly.',
  },
  {
    token: 'card',
    name: 'Card',
    use: 'Primary content containers, panels and tables sitting above the canvas.',
  },
  {
    token: 'popover',
    name: 'Popover',
    use: 'Menus, selects, dialogs, drawers and floating overlays.',
  },
  {
    token: 'muted',
    name: 'Muted',
    use: 'Recessed surfaces, table headers, tabs tracks and skeleton bases.',
  },
  {
    token: 'sidebar',
    name: 'Sidebar',
    use: 'Dedicated navigation rail surface separated from the main canvas.',
  },
] as const

const shadows = [
  {
    token: 'shadow-xs',
    alias: '--shadow-field',
    label: 'Field',
    use: 'Inputs, selects and subtle inline controls.',
  },
  {
    token: 'shadow-sm',
    alias: '--shadow-surface',
    label: 'Surface',
    use: 'Cards and grounded containers.',
  },
  {
    token: 'shadow-md',
    alias: '--shadow-overlay',
    label: 'Overlay',
    use: 'Popovers, dropdown menus and tooltips.',
  },
  {
    token: 'shadow-lg',
    alias: '--shadow-overlay-lg',
    label: 'Overlay LG',
    use: 'Dialogs, alert dialogs and drawers.',
  },
] as const

const radii = [
  'rounded-sm',
  'rounded-md',
  'rounded-lg',
  'rounded-xl',
  'rounded-2xl',
] as const

const weights = [300, 400, 500, 700, 900]

function Swatch({ value, label }: { value: string; label: string }) {
  return (
    // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- named by the spans inside
    <button
      type="button"
      className="flex flex-col overflow-hidden rounded-lg border bg-card text-start transition-shadow hover:shadow-md"
      onClick={() => {
        void navigator.clipboard.writeText(value)
        toast.success(`Copied ${value}`)
      }}
      title="Copy"
    >
      <span className="h-20 w-full" style={{ background: value }} />
      <span className="flex flex-col gap-0.5 p-3">
        <span className="text-sm font-medium">{label}</span>
        <code className="text-xs text-muted-foreground">{value}</code>
      </span>
    </button>
  )
}

export function BrandbookPage() {
  return (
    <div className="flex flex-col gap-12">
      <PageHeader title="Brandbook">
        Bonyad uses a HeroUI v3-inspired visual system built on WCAG AA OKLCH
        tokens: electric blue primary, soft neutral secondary, layered surfaces,
        multi-stop elevation shadows, soft radii and script-aware typography.
        The values below are read from{' '}
        <code>packages/ui/src/styles/theme.css</code>.
      </PageHeader>

      <section aria-labelledby="colors" className="flex flex-col gap-4">
        <h2 id="colors" className="text-xl font-semibold">
          Brand, interactive &amp; status colours
        </h2>
        {brandColors.map((color) => (
          <div key={color.token} className="flex flex-col gap-3">
            <div>
              <h3 className="font-medium">
                {color.name}{' '}
                <code className="text-sm text-muted-foreground">
                  --{color.token}
                </code>
              </h3>
              <p className="text-sm text-muted-foreground">{color.use}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              <Swatch label="Light" value={light[color.token]} />
              <Swatch
                label="Light, text on it"
                value={light[`${color.token}-foreground`]}
              />
              <Swatch label="Dark" value={dark[color.token]} />
              <Swatch
                label="Dark, text on it"
                value={dark[`${color.token}-foreground`]}
              />
            </div>
          </div>
        ))}
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="font-medium">
              Supporting tokens{' '}
              <code className="text-sm text-muted-foreground">
                --destructive / --muted-foreground
              </code>
            </h3>
            <p className="text-sm text-muted-foreground">
              Tuned for WCAG AA contrast (4.5:1+), including destructive badges
              and muted labels on tinted surfaces.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <Swatch label="Destructive (light)" value={light.destructive} />
            <Swatch label="Destructive (dark)" value={dark.destructive} />
            <Swatch
              label="Muted foreground (light)"
              value={light['muted-foreground']}
            />
            <Swatch
              label="Muted foreground (dark)"
              value={dark['muted-foreground']}
            />
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Success, warning, info and destructive carry a meaning, never
          decoration. Button, Badge and Alert take them as <code>color</code>,
          apart from the shape in <code>variant</code>.
        </p>
      </section>

      <section aria-labelledby="surfaces" className="flex flex-col gap-4">
        <h2 id="surfaces" className="text-xl font-semibold">
          Surface hierarchy
        </h2>
        <p className="text-sm text-muted-foreground">
          Cards and floating popovers sit cleanly above the tinted canvas in
          light mode, and step upward in lightness with subtle top-edge
          highlights in dark mode.
        </p>
        <div className="flex flex-col gap-6">
          {surfaceTokens.map((surface) => (
            <div key={surface.token} className="flex flex-col gap-3">
              <div>
                <h3 className="font-medium">
                  {surface.name}{' '}
                  <code className="text-sm text-muted-foreground">
                    --{surface.token}
                  </code>
                </h3>
                <p className="text-sm text-muted-foreground">{surface.use}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                <Swatch label="Light" value={light[surface.token]} />
                <Swatch label="Dark" value={dark[surface.token]} />
                <Swatch
                  label="Border (light)"
                  value={
                    surface.token === 'sidebar'
                      ? light['sidebar-border']
                      : light.border
                  }
                />
                <Swatch
                  label="Border (dark)"
                  value={
                    surface.token === 'sidebar'
                      ? dark['sidebar-border']
                      : dark.border
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="shadows" className="flex flex-col gap-4">
        <h2 id="shadows" className="text-xl font-semibold">
          Elevation shadows
        </h2>
        <p className="text-sm text-muted-foreground">
          Multi-layered shadows give tactile depth in light mode and pair with
          inset top-edge highlights in dark mode.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shadows.map((item) => (
            <div
              key={item.token}
              className={`flex flex-col gap-1.5 rounded-xl border bg-card p-5 ${item.token}`}
            >
              <span className="text-sm font-medium">{item.label}</span>
              <code className="text-xs text-muted-foreground">
                {item.token} ({item.alias})
              </code>
              <p className="text-xs text-muted-foreground">{item.use}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="radius" className="flex flex-col gap-4">
        <h2 id="radius" className="text-xl font-semibold">
          Radii
        </h2>
        <p className="text-sm text-muted-foreground">
          <code>--radius: {light.radius}</code> and{' '}
          <code>--field-radius: {light['field-radius']}</code> with explicit
          component scale steps from <code>rounded-sm</code> to{' '}
          <code>rounded-2xl</code>.
        </p>
        <div className="flex flex-wrap gap-4">
          {radii.map((name) => {
            const token = name.replace('rounded-', 'radius-')
            return (
              <div key={name} className="flex flex-col items-center gap-2">
                <div
                  className={`size-20 border-2 border-primary bg-primary/10 ${name}`}
                />
                <code className="text-xs">{name}</code>
                {themeInline[token] ? (
                  <span className="text-xs text-muted-foreground">
                    {themeInline[token]}
                  </span>
                ) : null}
              </div>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="type" className="flex flex-col gap-4">
        <h2 id="type" className="text-xl font-semibold">
          Typography by script
        </h2>
        <p className="text-sm text-muted-foreground">
          Font family and type scale switch by <code>:lang()</code> instead of{' '}
          <code>dir</code> so LTR islands (phone numbers, OTPs) inside RTL pages
          keep their script&apos;s font.
        </p>

        <div className="flex flex-col gap-2">
          <h3 className="font-medium">Arabic script: YekanBakh</h3>
          <p className="text-sm text-muted-foreground">
            One variable font (weights 100–900), shipped inside @bonyad/ui and
            applied to Arabic-script languages (
            <code>:lang(fa, ar, ur, ckb, ps, sd, ug)</code>). Numbers and dates
            follow <code>LocaleProvider</code> through <code>useLocale()</code>.
          </p>
          <div
            className="flex flex-col gap-3 rounded-xl border bg-card p-6"
            dir="rtl"
            lang="fa"
          >
            {weights.map((weight) => (
              <p
                key={weight}
                className="text-2xl"
                style={{ fontWeight: weight }}
              >
                سفارش ۱۴۰۵ با مبلغ ۱٬۲۵۰٬۰۰۰ تومان ثبت شد.{' '}
                <span className="text-sm text-muted-foreground">{weight}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-medium">Other scripts: Inter Variable / Inter</h3>
          <p className="text-sm text-muted-foreground">
            Used by default on Latin and other languages, with YekanBakh as
            fallback for inline Arabic-script glyphs. Another script can set its
            own stack with <code>:lang(ja) {'{ --ui-font-sans: … }'}</code>.
          </p>
          <div
            className="flex flex-col gap-3 rounded-xl border bg-card p-6"
            dir="ltr"
            lang="en"
          >
            {weights.map((weight) => (
              <p
                key={weight}
                className="text-2xl"
                style={{ fontWeight: weight }}
              >
                Order 1405 placed for 1,250,000 IRR.{' '}
                <span className="text-sm text-muted-foreground">{weight}</span>
              </p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="source" className="flex flex-col gap-4">
        <h2 id="source" className="text-xl font-semibold">
          The theme file
        </h2>
        <CodeBlock code={theme} title="packages/ui/src/styles/theme.css" />
      </section>
    </div>
  )
}
