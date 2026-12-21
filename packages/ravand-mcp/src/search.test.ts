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
    })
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
