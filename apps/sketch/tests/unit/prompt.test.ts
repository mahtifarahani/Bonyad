import { expect, test, vi } from 'vitest'

const blocks = vi.hoisted(() => ({ agreement: '', inputs: '' }))
vi.mock('../../server/chats/agreement.ts', () => ({
  agreementPrompt: () => blocks.agreement,
}))
vi.mock('../../server/chats/inputs.ts', () => ({
  inputsPrompt: () => blocks.inputs,
}))

const { composePrompt, itemEditBudget } =
  await import('../../server/chats/prompt.ts')

const ctx = (note: string | null) =>
  ({
    id: 'c',
    turn: 1,
    body: { text: 't' },
    note,
    auto: false,
    store: {},
  }) as Parameters<typeof composePrompt>[0]

test('composePrompt orders note, agreement, inputs, text and drops empty parts', () => {
  blocks.agreement = 'A'
  blocks.inputs = 'I'
  expect(composePrompt(ctx('n'))).toBe('[note] n\n\nA\n\nI\n\nt')
  blocks.agreement = ''
  blocks.inputs = ''
  expect(composePrompt(ctx(null))).toBe('t')
})

test('itemEditBudget counts items per file, not selections', () => {
  const ref = (file: string) => ({
    id: file,
    file,
    line: file ? 1 : 0,
    col: file ? 1 : 0,
    component: 'X',
    tag: 'div',
    label: 'x',
    snapshotTurn: 1,
  })
  expect(
    itemEditBudget('/demo', [
      { n: 1, note: '', selection: [ref('a.tsx'), ref('a.tsx')] },
      { n: 2, note: '', selection: [ref('a.tsx'), ref('')] },
      { n: 3, note: '', selection: [ref('b.tsx')] },
    ]),
  ).toEqual({ '/demo/a.tsx': 2, '/demo/b.tsx': 1 })
})
