import { describe, expect, it } from 'vitest'

import { featureNames } from './names.js'
import { scaffold } from './scaffold.js'

describe('featureNames', () => {
  it('derives the item, camel and URL names', () => {
    expect(featureNames('Customers')).toEqual({
      Feature: 'Customers',
      Item: 'Customer',
      feature: 'customers',
      item: 'customer',
      path: 'customers',
    })
    expect(featureNames('Categories').Item).toBe('Category')
    expect(featureNames('OrderItems').path).toBe('order-items')
    expect(featureNames('Staff').Item).toBe('StaffItem')
    expect(() => featureNames('customers')).toThrow(/PascalCase/)
  })
})

describe('scaffold', () => {
  it('writes the module and routes for each kind', () => {
    const paths = (kinds: Parameters<typeof scaffold>[0]['kinds']) =>
      scaffold({ feature: 'Customers', kinds }).files.map((f) => f.path)
    expect(paths(['list'])).toEqual([
      'modules/Customers/types.ts',
      'modules/Customers/constants.ts',
      'modules/Customers/api.ts',
      'routes/(app)/customers/__layout.tsx',
      'modules/Customers/schemas.ts',
      'modules/Customers/components/CustomersTable/columns.tsx',
      'modules/Customers/ListPage.tsx',
      'routes/(app)/customers/index.tsx',
    ])
    expect(paths(['dialog'])).toContain(
      'modules/Customers/components/CreateCustomerDialog/CreateCustomerDialog.tsx',
    )
    expect(paths(['dialog'])).toContain(
      'modules/Customers/components/CustomerForm/CustomerForm.tsx',
    )
    expect(paths(['dialog'])).not.toContain('modules/Customers/CreatePage.tsx')
    expect(paths(['tabs', 'form'])).toEqual(
      expect.arrayContaining([
        'modules/Customers/EditPage.tsx',
        'routes/(app)/customers/$id/edit.tsx',
      ]),
    )
  })

  it('uses the titles and tells what is left to do', () => {
    const result = scaffold({
      feature: 'Customers',
      kinds: ['list', 'form'],
      title: 'مشتری‌ها',
      itemTitle: 'مشتری',
    })
    const route = result.files.find((f) =>
      f.path.endsWith('customers/index.tsx'),
    )!
    expect(route.code).toContain("title: 'مشتری‌ها'")
    expect(route.code).toContain("createFileRoute('/(app)/customers/')")
    expect(result.notes[0]).toContain("'customers.read' and 'customers.write'")
  })

  it('rejects unknown kinds', () => {
    expect(() =>
      scaffold({ feature: 'Customers', kinds: ['grid' as never] }),
    ).toThrow(/Unknown kind/)
    expect(() => scaffold({ feature: 'Customers', kinds: [] })).toThrow(
      /at least one/,
    )
  })
})
