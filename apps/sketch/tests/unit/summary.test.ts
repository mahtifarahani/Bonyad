import { expect, test } from 'vitest'

import { mockEndpoints, renderSummary } from '../../server/chats/summary.ts'

test('renderSummary lists every section', () => {
  const md = renderSummary({
    request: 'Build a list',
    userMessages: ['Build a list', 'Add search'],
    finalSummary: 'Added search',
    files: ['example.tsx', 'files/mock-api.ts'],
    mockEndpoints: ['useGetA'],
    screenshot: 'shots/final.png',
    model: 'test-model',
    approvedAt: 0,
  })
  for (const h of [
    '# sketch summary',
    '## Request',
    '## Messages',
    '## Agent summary',
    '## Files',
    '## Mock endpoints',
    '## Screenshot',
  ]) {
    expect(md).toContain(h)
  }
  for (const text of [
    '- files/mock-api.ts',
    'Build a list',
    'Add search',
    'Added search',
    'useGetA',
    'shots/final.png',
    'Approved 1970-01-01T00:00:00.000Z · model test-model',
  ]) {
    expect(md).toContain(text)
  }
})

test('extra sections print after the summary body', () => {
  const md = renderSummary({
    request: 'r',
    userMessages: [],
    finalSummary: 's',
    files: [],
    mockEndpoints: [],
    screenshot: null,
    model: 'm',
    approvedAt: 0,
    sections: ['## Items\n\n- 1 done'],
  })
  expect(md.indexOf('## Items')).toBeGreaterThan(md.indexOf('## Screenshot'))
  expect(md.endsWith('- 1 done\n')).toBe(true)
})

test('mockEndpoints finds exported async functions only', () => {
  expect(
    mockEndpoints(
      'export const wait = (ms = 250) => ms;\nexport async function listA() {}\nexport const getB = async (id: string) => id;\nexport type C = 1;\nasync function local() {}',
    ),
  ).toEqual(['listA', 'getB'])
})

test('mockEndpoints ignores comments and strings', () => {
  expect(
    mockEndpoints(
      "// export async function fake() {}\nconst text = 'export async function inString() {}';\nexport async function real() {}",
    ),
  ).toEqual(['real'])
})
