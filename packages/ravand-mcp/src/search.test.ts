import { describe, expect, it } from 'vitest'

import { knowledge } from './knowledge.js'
import { searchRavand } from './search.js'

describe('Ravand concept search', () => {
  const k = knowledge()
  const ids = (query: string) => searchRavand(k, query, 50).map(({ id }) => id)

  it('ranks exact recipes and exports first', () => {
    expect(ids('offset-list')[0]).toBe('offset-list')
    expect(ids('useTableSearch')[0]).toBe('useTableSearch')
    expect(ids('useTableSerch')[0]).toBe('useTableSearch')
    expect(ids('zzzzyyyy')).toEqual([])
  })

  it('normalizes Arabic letters, Persian plurals, ZWNJ and English plurals', () => {
    expect(ids('دسترسي‌ها')).toEqual(ids('دسترسی ها'))
    expect(ids('دسترسیها')).toEqual(ids('دسترسی'))
    expect(ids('فيلتر')).toContain('useTableSearch')
    expect(ids('صفحه‌بندی')).toContain('offset-list')
    expect(ids('filters')).toEqual(ids('filter'))
  })

  it('maps bilingual concepts to actionable results', () => {
    expect(ids('دسترسی')).toEqual(
      expect.arrayContaining(['staticData', 'guard', 'denied']),
    )
    expect(ids('اعلان')).toContain('createQueryClient')
    expect(ids('تأیید')).toContain('showConfirm')
    expect(ids('منو')).toContain('useMenu')
    expect(ids('نوار پایین موبایل')).toContain('MainLayout')
    expect(ids('bottom navigation')).toContain('MainLayout')
    const fields = searchRavand(k, 'field.DatePicker')
    expect(fields[0]).toMatchObject({
      id: 'field.DatePicker',
      kind: 'field',
      nextTool: 'ravand_get_api',
      nextArgs: { name: 'field.DatePicker' },
    })
  })

  it('covers upload, login, language switch, and multi-step form without noise', () => {
    expect(ids('آپلود عکس')).toContain('field.FileDropzone')
    expect(ids('upload')).toContain('field.FileDropzone')
    expect(ids('login')).toEqual(expect.arrayContaining(['setup', 'guard']))
    expect(ids('ورود')).toEqual(expect.arrayContaining(['setup', 'guard']))

    const lang = ids('language switch')
    expect(lang).toEqual(
      expect.arrayContaining([
        'RavandProvider',
        'createRavandStrings',
        'useRavandStrings',
      ]),
    )
    expect(lang).not.toContain('field.Switch')
    expect(lang).not.toContain('SwitchField')
    expect(ids('تغییر زبان')).toContain('RavandProvider')
    expect(ids('translation')).toContain('createRavandStrings')
    expect(ids('ترجمه')).toContain('createRavandStrings')
    expect(ids('currency')).toEqual(
      expect.arrayContaining([
        'field.MoneyInput',
        'MoneyCell',
        'RavandProvider',
      ]),
    )
    expect(ids('ارز')).toContain('RavandProvider')

    const wizard = ids('wizard multi step')
    expect(wizard).toEqual(expect.arrayContaining(['useAppForm', 'form']))
    expect(wizard).not.toContain('HotkeyKbd')

    expect(ids('array field')[0]).toBe('form')
    expect(ids('mock api')[0]).toBe('mock-api')
  })

  it('returns no noise for non-Ravand UI concepts and flags fuzzy-only matches as weak', () => {
    expect(ids('kanban board')).toEqual([])
    expect(ids('chart')).toEqual([])
    expect(ids('تقویم')).toEqual([])
    expect(ids('calendar')).toEqual([])
    expect(ids('drawer sheet')).toEqual([])
    expect(searchRavand(k, 'guardd', 1)[0]).toMatchObject({
      id: 'guard',
      weak: true,
    })
  })

  it('finds page ideas in both languages, and every section is reachable', () => {
    expect(ids('dashboard')[0]).toBe('page:dashboard')
    expect(ids('داشبورد مدیریتی')[0]).toBe('page:dashboard')
    expect(ids('گزارش فروش')[0]).toBe('page:report')
    expect(ids('کارتابل')).toEqual(['page:work-queue'])
    expect(searchRavand(k, 'settings page', 1)[0]).toMatchObject({
      nextTool: 'ravand_get_page_ideas',
      nextArgs: { page: 'settings' },
    })
    const found = [
      'page design',
      'dashboard',
      'report',
      'list page',
      'detail page',
      'approval',
      'board page',
      'settings',
      'mobile layout',
      'empty state',
    ].map((query) => ids(query).find((id) => id.startsWith('page:')))
    expect(found).toEqual(k.pageIdeas.map((idea) => `page:${idea.slug}`))
  })

  it('uses enhanced field and staticData metadata when supplied', () => {
    const enhanced = {
      ...k,
      fields: [
        {
          name: 'field.CustomInput',
          valueType: 'AccountingCode',
          description: 'Accounting code',
        },
      ],
      staticData: {
        signature: 'interface StaticDataRouteOption {}',
        description: 'Custom route metadata',
      },
    }
    expect(searchRavand(enhanced, 'CustomInput', 1)[0]).toMatchObject({
      kind: 'field',
      id: 'field.CustomInput',
      summary: 'Accounting code',
    })
    expect(searchRavand(enhanced, 'staticData', 1)[0]).toMatchObject({
      kind: 'staticData',
      summary: 'Custom route metadata',
    })
  })
})
