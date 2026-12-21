import type { FakeScriptContext } from './fake-model.ts'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// SPD_ keywords keep these scenarios separate from other fake-model tests.
export async function script(c: FakeScriptContext): Promise<boolean> {
  if (c.text.includes('SPD_SHOT')) {
    if (c.step === 0) c.call('mcp__sketch__screenshot', {})
    c.reply('تصویر بررسی شد.')
    return true
  }
  if (c.text.includes('SPD_BUDGET')) {
    const broken =
      "export function Overview() { const title = JSON.parse('broken 0'); return <p>{title}</p>; }\n"
    const fixed = broken.replace("JSON.parse('broken 0')", "'نمای کلی'")
    const file_path = join(c.folder, 'files/Overview.tsx')
    if (c.step === 0) c.write('files/Overview.tsx', broken)
    if (c.step === 1)
      c.call('Read', { file_path: join(c.folder, 'example.tsx') })
    if (c.step === 2)
      c.write(
        'example.tsx',
        (await readFile(join(c.folder, 'example.tsx'), 'utf8')).replaceAll(
          'EmptyPage',
          'Overview',
        ),
      )
    if (c.step === 3) c.call('Read', { file_path })
    if (c.step >= 4 && c.step <= 6)
      c.call('Edit', {
        file_path,
        old_string: `broken ${c.step - 4}`,
        new_string: `broken ${c.step - 3}`,
      })
    if (c.step === 7)
      c.call('Edit', {
        file_path,
        old_string: "JSON.parse('broken 3')",
        new_string: "'نمای کلی'",
      })
    if (
      c.step === 8 &&
      JSON.stringify(c.messages).includes(
        'You created this file: rewrite it whole with one Write now.',
      )
    )
      c.write('files/Overview.tsx', fixed)
    c.reply('صفحه بررسی شد.')
    return true
  }
  if (c.text.includes('SPD_SELECT_SHOT_SETUP')) {
    // A page at '/' whose text the selection shot points at (files/EmptyPage.tsx:4:7).
    if (c.step === 0)
      c.write(
        'files/EmptyPage.tsx',
        'export function EmptyPage() {\n  return (\n    <div>\n      <p>صفحه‌ای برای پیش‌نمایش ایجاد نشده است</p>\n    </div>\n  )\n}\n',
      )
    if (c.step === 1)
      c.write(
        'files/routes.tsx',
        "import type { AnyRoute } from '@tanstack/react-router'\nimport { createRoute } from '@tanstack/react-router'\n\nimport { panelRoute } from '../../../preview/mini-panel'\nimport { EmptyPage } from './EmptyPage'\n\nexport const routes: AnyRoute[] = [\n  createRoute({\n    getParentRoute: () => panelRoute,\n    path: '/',\n    staticData: { title: 'صفحه' },\n    component: EmptyPage,\n  }),\n]\n",
      )
    c.reply('صفحه آماده شد.')
    return true
  }
  if (c.text.includes('SPD_SELECT_SHOT')) {
    const attachment = /selection [^\n]*?\(image, id ([A-Za-z0-9_-]+)\)/.exec(
      c.text,
    )
    if (c.step === 0 && attachment)
      c.call('mcp__sketch__read_attachment', { id: attachment[1] })
    c.reply('تصویر انتخاب بررسی شد.')
    return true
  }
  if (c.text.includes('SPD_PLAN')) {
    if (c.step === 0) c.call('mcp__sketch__check_preview', {})
    if (c.step === 1)
      c.call('mcp__sketch__record_plan', {
        plan: {
          screens: ['Overview'],
          reshape: [],
          create: ['files/plan-data.ts', 'files/PlanOverview.tsx'],
        },
      })
    if (c.step === 2) c.write('files/plan-data.ts', 'export const data = [];\n')
    if (c.step === 3)
      c.call('Read', { file_path: join(c.folder, 'files/plan-data.ts') })
    if (c.step === 4)
      c.write(
        'files/PlanOverview.tsx',
        'export function PlanOverview() { return null; }\n',
      )
    if (c.step === 5) c.call('mcp__sketch__check_preview', {})
    c.reply('برنامه اجرا شد.')
    return true
  }
  return false
}
