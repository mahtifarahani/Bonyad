import { describe, expect, it } from 'vitest'

import { knowledge } from './knowledge.js'
import { searchRavand } from './search.js'
import { TOPICS } from './topics.js'

describe('Ravand concept search', () => {
  const k = knowledge()
  const ids = (query: string) => searchRavand(k, query, 50).map(({ id }) => id)

  it('ranks exact recipes and exports first', () => {
    expect(ids('offset-list')[0]).toBe('offset-list')
    expect(ids('useTableSearch')[0]).toBe('useTableSearch')
    expect(searchRavand(k, 'useTableSerch')[0]).toMatchObject({
      id: 'useTableSearch',
      weak: true,
    })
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
    expect(lang.slice(0, 3)).not.toContain('field.Switch')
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
    expect(wizard[0]).toBe('stepped-form')
    expect(ids('فرم مرحله‌ای')[0]).toBe('stepped-form')
    expect(wizard).toEqual(expect.arrayContaining(['useAppForm', 'form']))
    expect(wizard).not.toContain('HotkeyKbd')

    expect(ids('array field')[0]).toBe('form')
    expect(ids('mock api')[0]).toBe('mock-api')
  })

  it('says what is not built in, with the way to do it', () => {
    for (const [query, title] of [
      ['expandable rows', 'expandable rows'],
      ['باز شدن ردیف', 'expandable rows'],
      ['export csv', 'CSV or Excel export'],
      ['khoroji excel', 'CSV or Excel export'],
      ['ستون چسبان', 'pinned columns'],
      ['pinned column', 'pinned columns'],
      ['table footer totals', 'totals row in DataTable'],
      ['جمع کل پایین جدول', 'totals row in DataTable'],
      ['editable table cells', 'editable cells'],
      ['kanban board', 'kanban board'],
      ['login', 'login page'],
    ]) {
      const [first, ...parts] = searchRavand(k, query!)
      expect(first).toMatchObject({
        kind: 'missing',
        title: `Not built in: ${title}`,
      })
      expect(parts.length).toBeGreaterThan(0)
    }
  })

  // Loose wording in English, Persian and Finglish, as people and small models write it.
  it.each([
    ['لیست سفارش ها با فیلتر و جستجو', 'offset-list'],
    ['hazf goroohi', 'bulk-and-row-actions'],
    ['دکمه ویرایش و حذف آخر هر ردیف', 'actionsColumn'],
    ['تایید حذف', 'ConfirmButton'],
    ['فرم داخل مودال', 'FormDialog'],
    ['تغییرات ذخیره نشده', 'useLeaveGuard'],
    ['repeated rows in a form', 'form'],
    ['اقلام فاکتور', 'form'],
    ['server error on a field', 'ErrorsAdapter'],
    ['who can see this page', 'guard'],
    ['master detail inbox', 'work-queue'],
    ['code based routing', 'staticData'],
    ['سفارش بعدی و قبلی', 'useRecordPager'],
    ['new button of a list', 'CreateButton'],
    ['press c to create new', 'CreateButton'],
    ['refresh list after adding', 'RavandMutationMeta'],
    ['انتخاب مشتری از سرور', 'field.AsyncCombobox'],
    ['panel in german', 'RavandProvider'],
    ['form with changing number of rows', 'form'],
    ['فاکتور با چند ردیف', 'form'],
    ['only managers can open this page', 'guard'],
    ['restrict a page to some roles', 'guard'],
    ['limit rows per page', 'DataTablePagination'],
    ['warn when closing a half filled form', 'useLeaveGuard'],
    ['فرم نصفه پر شده و کاربر میره بیرون', 'useLeaveGuard'],
    ['server rejects a field, show why on it', 'ErrorsAdapter'],
    [
      'global project / workspace switcher kept in the url on every page',
      'workspace-switcher',
    ],
    ['retainSearchParams', 'workspace-switcher'],
    ['انتخاب پروژه در همه صفحات', 'workspace-switcher'],
    ['تغییر فضای کاری', 'workspace-switcher'],
    ['تغییر شعبه', 'workspace-switcher'],
    ['entekhab proje', 'workspace-switcher'],
    ['taghir fazaye kari', 'workspace-switcher'],
    ['taghir shobe', 'workspace-switcher'],
    ['second menu inside a settings page', 'settings-with-menu'],
    ['settings sidebar navigation', 'settings-with-menu'],
    ['vertical tabs with groups', 'settings-with-menu'],
    ['منوی دوم داخل صفحه تنظیمات', 'settings-with-menu'],
    ['سایدبار تنظیمات', 'settings-with-menu'],
    ['menu dovom tanzimat', 'settings-with-menu'],
    ['tab amoodi', 'settings-with-menu'],
  ])('loose wording: %s → %s', (query, expected) => {
    expect(searchRavand(k, query)[0]).toMatchObject({ id: expected })
    expect(searchRavand(k, query)[0]?.weak).toBeUndefined()
  })

  it('names the array mode for a form with a changing number of lines', () => {
    for (const query of ['order form with several lines', 'فاکتور با چند ردیف'])
      expect(searchRavand(k, query)[0]?.note).toContain('mode="array"')
  })

  it('finds every recipe, value export and field by its name', () => {
    const names = [
      ...k.recipes.map((recipe) => recipe.slug),
      ...k.modules.flatMap((module) =>
        module.exports.map((entry) => entry.name),
      ),
      ...(k.fields ?? []).map((field) => `field.${field.name}`),
    ]
    for (const name of names) expect(ids(name)[0]).toBe(name)
  })

  it('has only targets that exist in its topics', () => {
    const known = new Set([
      ...k.recipes.map((recipe) => recipe.slug),
      ...k.modules.flatMap((module) =>
        module.exports.map((entry) => entry.name),
      ),
      ...(k.fields ?? []).map((field) => `field.${field.name}`),
      ...k.pageIdeas.map((idea) => `page:${idea.slug}`),
      ...Object.keys(k.uiNames ?? {}).map((name) => `ui:${name}`),
      'fields',
      'staticData',
    ])
    expect(
      TOPICS.flatMap(({ targets }) => targets).filter((id) => !known.has(id)),
    ).toEqual([])
  })

  it('points at @bonyad/ui for a component, and flags a guess as weak', () => {
    expect(searchRavand(k, 'chart')[0]).toMatchObject({
      nextTool: 'ui_get_component',
      nextArgs: { name: 'chart' },
    })
    expect(searchRavand(k, 'guardd', 1)[0]).toMatchObject({
      id: 'guard',
      weak: true,
    })
  })

  it('finds page ideas in both languages, and every section is reachable', () => {
    // The working recipe, then the ideas.
    for (const query of ['dashboard', 'داشبورد مدیریتی'])
      expect(ids(query).slice(0, 2)).toEqual([
        'dashboard-page',
        'page:dashboard',
      ])
    expect(ids('detail page')).toContain('record-page')
    expect(ids('گزارش فروش')[0]).toBe('page:report')
    expect(ids('کارتابل').slice(0, 2)).toEqual([
      'work-queue',
      'page:work-queue',
    ])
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

  it('puts what is asked for before when it happens', () => {
    expect(ids('confirmation before check in, check out, cancel')[0]).toBe(
      'ConfirmButton',
    )
    expect(ids('ask before check out')[0]).toBe('showConfirm')
    expect(ids('check in and check out dates of a stay')[0]).toBe(
      'field.DateRangePicker',
    )
  })

  it('answers how the calendar is chosen', () => {
    const [first] = searchRavand(
      knowledge(),
      'non-Persian locale with gregorian calendar, e.g. ar-SA Gregorian dates',
    )
    expect(first).toMatchObject({ id: 'RavandProvider' })
    expect(first!.note).toContain('fa-IR-u-ca-gregory')
  })

  it('answers the real search phrases that previously failed in panel runs', () => {
    const cases: [string, string][] = [
      ['day view', 'missing:scheduler-or-map'],
      ['date picker ISO date', 'field.DatePicker'],
      ['confirmation before check in', 'showConfirm'],
      ['insert saved snippet by typing /', 'ui:trigger-menu'],
      ['file size', 'field.FileDropzone'],
      ['hideBelow', 'RavandColumnMeta'],
      ['cardFullWidth', 'RavandColumnMeta'],
      ['column align', 'RavandColumnMeta'],
      ['gregorian', 'RavandProvider'],
    ]
    for (const [query, expected] of cases) {
      const [first] = searchRavand(k, query, 3)
      expect(first, `query "${query}"`).toBeDefined()
      expect(first!.weak, `query "${query}" should not be weak`).toBeFalsy()
      expect(first!.id, `query "${query}"`).toBe(expected)
    }
  })
})
