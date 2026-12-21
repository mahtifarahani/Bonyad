import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@bonyad/ui/button'
import {
  IconArrowRight,
  IconFileCode,
  IconFolder,
  IconTerminal2,
} from '@tabler/icons-react'
import { type Locale } from '../content/copy'
import { CopyButton } from './CopyButton'

const modules = ['Customers', 'Orders'] as const

export function AgentSection({ locale }: { locale: Locale }) {
  const fa = locale === 'fa'
  const [feature, setFeature] = useState<(typeof modules)[number]>('Customers')
  const command = `pnpm ravand add list form dialog tabs ${feature}${fa ? '' : ' --locale en'}`
  const name = feature.slice(0, -1)
  return (
    <section id="agents" className="border-b bg-card/40">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-14">
        <div>
          <p className="kicker mb-4">
            {fa ? 'ایجنت‌ها و ابزار خط فرمان' : 'AI agents & CLI'}
          </p>
          <h2 className="section-title">
            {fa
              ? 'یک استاندارد برای تیم و ایجنت‌ها'
              : 'Your team and AI agents follow the same rules'}
          </h2>
          <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              {fa
                ? 'تیم شما بخش سفارش‌ها را ساخته و حالا ساخت بخش مشتری‌ها را به ایجنت می‌سپارد. ایجنت از طریق MCP همان کامپوننت‌ها و نمونه‌کدهای پنل را پیدا می‌کند.'
                : 'Your team built Orders. Now an agent needs to build Customers. Through MCP, it can find the same components, read their props, and follow working examples from the demo panel.'}
            </p>
            <p>
              {fa ? (
                <>
                  «روند» با یک دستور برای هر بخش ۱۸ فایل با ساختاری یکسان
                  می‌سازد. قبل از ادغام، <bdi>ravand check</bdi> محل فایل‌ها و
                  فراخوانی‌های API را بررسی می‌کند و <bdi>ui_doctor</bdi> کپی‌های
                  محلی کامپوننت‌های مشترک را پیدا می‌کند.
                </>
              ) : (
                <>
                  One CLI command generates 18 files for either feature. Before
                  merge, run <code>ravand check</code> to flag misplaced files
                  and API calls. Use <code>ui_doctor</code> to catch local
                  copies of shared components.
                </>
              )}
            </p>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-4 text-sm font-medium">
            <Link
              to="/docs/agents"
              className="inline-flex items-center gap-2 text-primary hover:underline"
            >
              {fa ? 'اتصال ایجنت به بنیاد' : 'Connect your agent'}
              <IconArrowRight size={16} className="rtl:rotate-180" />
            </Link>
            <Link
              to="/docs/agents"
              hash="sketch"
              className="inline-flex items-center gap-2 hover:underline"
            >
              {fa ? 'ساخت نمونه با اسکچ' : 'Prototype with Sketch'}
              <IconArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
        </div>
        <div className="min-w-0 rounded-xl border bg-card shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h3 className="text-sm font-medium">
              {fa ? 'ساختار ماژول' : 'Module structure'}
            </h3>
            <div dir="ltr" className="flex gap-1">
              {modules.map((item) => (
                <Button
                  key={item}
                  variant={feature === item ? 'secondary' : 'ghost'}
                  size="sm"
                  aria-pressed={feature === item}
                  onClick={() => setFeature(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
          <div
            dir="ltr"
            className="flex items-center gap-2 border-b bg-secondary/40 px-3 py-3 text-muted-foreground sm:px-5"
          >
            <IconTerminal2 className="size-4 shrink-0 text-primary" />
            <code className="me-auto text-xs leading-relaxed text-balance text-foreground">
              {command}
            </code>
            <CopyButton
              key={feature}
              locale={locale}
              label={fa ? 'کپی دستور ساخت' : 'Copy scaffold command'}
              getText={() => command}
            />
          </div>
          <div dir="ltr" className="p-5 font-mono text-[13px]">
            <div className="flex items-center gap-2">
              <IconFolder className="size-5 text-primary" />
              src/modules/{feature}/
            </div>
            <ul className="ms-2.5 mt-2 space-y-3 border-s ps-5 text-muted-foreground">
              {[
                'api.ts',
                'schemas.ts',
                'ListPage.tsx',
                'CreatePage.tsx',
                'EditPage.tsx',
                `components/${name}Form/${name}Form.tsx`,
              ].map((path) => (
                <li
                  key={path}
                  className="flex items-center gap-2 wrap-anywhere"
                >
                  <IconFileCode className="size-4 shrink-0" />
                  {path}
                </li>
              ))}
            </ul>
          </div>
          <p className="border-t px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            {fa
              ? 'بخشی از خروجی دستور را می‌بینید. نوع داده‌ها، اتصال به API و مجوزها را با پروژه هماهنگ کنید.'
              : 'Selected files from the generated module. Connect your API, data types, and permissions to finish setup.'}
          </p>
        </div>
      </div>
    </section>
  )
}
