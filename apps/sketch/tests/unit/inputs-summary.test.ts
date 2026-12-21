import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, expect, test, vi } from 'vitest'

const state = mkdtempSync(join(tmpdir(), 'sketch-inputs-summary-'))
vi.stubEnv('SKETCH_STATE_DIR', state)
const { inputsSummary } = await import('../../server/chats/inputs.ts')
mkdirSync(join(state, 'chats/chat'), { recursive: true })
writeFileSync(
  join(state, 'chats/chat/attachments.json'),
  JSON.stringify([
    {
      id: 'spec',
      name: 'api.yaml',
      kind: 'swagger',
      size: 1,
      addedAt: 1,
      announcedTurn: null,
    },
  ]),
)
afterAll(() => {
  vi.unstubAllEnvs()
  rmSync(state, { recursive: true, force: true })
})

test('inputsSummary maps screens to operation keys', () => {
  expect(
    inputsSummary('chat', {
      'files/mock-api.ts': `// operation: listVouchers
export function useVouchers() { return []; }
// operation: GET /vouchers/{id}
export const useVoucher = () => ({});
export const useUnmapped = () => ({});`,
      'files/List.tsx': `import {
  useVouchers as useRows,
  useVoucher, useVouchers, useUnmapped
} from './mock-api';`,
      'files/detail/Detail.tsx': `import { useVoucher } from '../mock-api.ts';`,
      'files/Other.tsx': `import { useVouchers } from './other-api';`,
      'files/Type.tsx': `import type { useVouchers } from './mock-api';`,
      'files/utility.ts': `import { useVouchers } from './mock-api';`,
    }),
  ).toBe(
    '## API operations\n- files/List.tsx: listVouchers, GET /vouchers/{id}\n- files/detail/Detail.tsx: GET /vouchers/{id}',
  )
})

test('inputsSummary says none when no screen maps and costs nothing without swagger', () => {
  expect(inputsSummary('chat', {})).toBe('## API operations\nnone')
  expect(
    inputsSummary('chat', {
      'files/List.tsx': "import { useRows } from './mock-api';",
    }),
  ).toBe('## API operations\nnone')
  expect(
    inputsSummary('other', { 'files/List.tsx': 'export default () => null' }),
  ).toBe('')
})
