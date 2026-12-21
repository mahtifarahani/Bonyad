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

  it('uses English labels and messages while preserving default Persian', () => {
    const options = {
      feature: 'Customers',
      kinds: ['list', 'form', 'dialog', 'tabs'],
    } as const
    const fa = scaffold({ ...options, kinds: [...options.kinds] })
    const en = scaffold({
      ...options,
      kinds: [...options.kinds],
      locale: 'en',
      itemTitle: "Owner's record",
    })
    expect(fa).toEqual(
      scaffold({
        ...options,
        kinds: [...options.kinds],
        locale: 'fa',
        routing: 'file',
      }),
    )
    const code = en.files.map((file) => file.code).join('\n')
    expect(code).not.toMatch(/\p{Script=Arabic}/u)
    expect(code).toContain('placeholder="Enter a name"')
    expect(code).toContain('placeholder="Select a status"')
    expect(code).toContain('<form.SubmitButton>Save</form.SubmitButton>')
    expect(code).toContain("Owner\\'s record updated.")
    expect(code).toContain("Create Owner's record")
  })

  it('assembles a code route subtree with list, create and nested detail routes', () => {
    const result = scaffold({
      feature: 'Customers',
      kinds: ['list', 'form', 'tabs'],
      layout: 'protected',
      client: '@/api/client',
      routing: 'code',
    })
    expect(result.files.every((file) => !file.path.startsWith('routes/'))).toBe(
      true,
    )
    const source = result.files.find((file) =>
      file.path.endsWith('/routes.snippet.tsx'),
    )!.code
    expect(source).not.toContain('createFileRoute')
    expect(source).toContain('getParentRoute: () => panelRoute')
    expect(source).toContain(
      'customerDetailRoute.addChildren([customerSummaryRoute, customerEditRoute])',
    )
    expect(source).toContain('validateSearch: customersSearch')
    expect(source).toContain("from './ListPage'")
    expect(result.notes.join(' ')).toContain("trailingSlash: 'preserve'")
    expect(
      result.files.find((file) => file.path.endsWith('/ListPage.tsx'))?.code,
    ).toContain("getRouteApi('/protected/customers/')")
    expect(
      result.files.find((file) => file.path.endsWith('/api.ts'))?.code,
    ).toContain("from '@/api/client'")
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
