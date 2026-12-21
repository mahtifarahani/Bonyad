import { afterEach, expect, test, vi } from 'vitest'

import { fetchModels } from '../../server/agent/models.ts'
import { readEnv } from '../../server/env.ts'

const env = (model = 'm') =>
  readEnv({ AGENT_BASE_URL: 'https://x/v1', AGENT_MODEL: model })
const catalog =
  (data: unknown[]): typeof fetch =>
  async () =>
    Response.json({ data })
afterEach(() => vi.restoreAllMocks())

test('maps /models entries with defaults and reported limits', async () => {
  const { list } = await fetchModels(
    env(),
    catalog([
      { id: 'm' },
      {
        id: 'v',
        context_length: 200000,
        architecture: { input_modalities: ['text', 'image'] },
      },
    ]),
  )
  expect(list.find((x) => x.id === 'm')).toEqual({
    id: 'm',
    label: 'M',
    vision: true,
    contextWindow: 128000,
    maxOutputTokens: 16384,
    efforts: [],
  })
})

test.each([
  [{ display_name: '  Display label  ', name: 'Other label' }, 'Display label'],
  [{ name: '  Catalog label  ' }, 'Catalog label'],
  [{ display_name: ' ', name: 'Catalog label' }, 'Catalog label'],
  [{ display_name: 123, name: 'Catalog label' }, 'Catalog label'],
  [{ display_name: 'vendor/alpha-1', name: 'Catalog label' }, 'Catalog label'],
  [{ display_name: 'invalid/label', name: 'Catalog label' }, 'Catalog label'],
  [{ display_name: 'x'.repeat(50) }, 'x'.repeat(40)],
  [{ name: 'y'.repeat(50) }, 'y'.repeat(40)],
  [{ display_name: 'vendor/alpha-1' }, 'Alpha 1'],
  [{ display_name: 'invalid/label' }, 'Alpha 1'],
  [{ name: 'vendor/alpha-1' }, 'Alpha 1'],
  [{ name: 'invalid/label' }, 'Alpha 1'],
  [{ display_name: ' ', name: '' }, 'Alpha 1'],
  [{ display_name: null, name: 123 }, 'Alpha 1'],
  [{}, 'Alpha 1'],
])(
  'labels catalog entries from valid names or the id (%j)',
  async (names, label) => {
    const { list } = await fetchModels(
      env('fake-1'),
      catalog([{ id: 'vendor/alpha-1', ...names }]),
    )
    expect(list.find((x) => x.id === 'vendor/alpha-1')?.label).toBe(label)
    expect(list.find((x) => x.id === 'fake-1')?.label).toBe('Fake 1')
  },
)

test('a non-default model without a vision field is not vision', async () => {
  const { list } = await fetchModels(env(), catalog([{ id: 'o' }]))
  expect(list.find((x) => x.id === 'o')?.vision).toBe(false)
  expect(list.find((x) => x.id === 'm')?.vision).toBe(true)
})

test('honours vision precedence and clamps reported output limits', async () => {
  const { list } = await fetchModels(
    env(),
    catalog([
      {
        id: 'm',
        supports_vision: false,
        capabilities: { vision: true },
        context_window: 1000,
        max_completion_tokens: 2000,
      },
      {
        id: 'v',
        capabilities: { vision: true },
        context_length: 100000,
        max_output_tokens: 4000,
      },
      { id: 't', architecture: { input_modalities: ['text'] } },
    ]),
  )
  expect(list.find((x) => x.id === 'm')).toMatchObject({
    vision: false,
    contextWindow: 1000,
    maxOutputTokens: 999,
  })
  expect(list.find((x) => x.id === 'v')).toMatchObject({
    vision: true,
    maxOutputTokens: 4000,
  })
  expect(list.find((x) => x.id === 't')?.vision).toBe(false)
})

test.each(['http', 'network'])(
  'falls back to AGENT_MODEL when /models fails (%s)',
  async (failure) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { list } = await fetchModels(env(), async () => {
      if (failure === 'network') throw new Error('sensitive endpoint details')
      return new Response('no', { status: 502 })
    })
    expect(list).toEqual([
      {
        id: 'm',
        label: 'M',
        vision: true,
        contextWindow: 128000,
        maxOutputTokens: 16384,
        efforts: [],
      },
    ])
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      'Model discovery failed; using AGENT_MODEL.',
    )
  },
)

test('sends the bearer key and caps the map at 256 models', async () => {
  let request: Request | undefined
  const stub: typeof fetch = async (input, init) => {
    request = new Request(input, init)
    return Response.json({
      data: Array.from({ length: 300 }, (_, i) => ({ id: `model-${i}` })),
    })
  }
  const { list } = await fetchModels({ ...env(), apiKey: 'test-key' }, stub)
  expect(request?.url).toBe('https://x/v1/models')
  expect(request?.headers.get('authorization')).toBe('Bearer test-key')
  expect(list).toHaveLength(256)
  expect(list.find((x) => x.id === 'm')).toBeDefined()
})

test('ignores malformed entries and invalid limits', async () => {
  const { list } = await fetchModels(
    env(),
    catalog([
      null,
      {},
      { id: '' },
      { id: '__proto__' },
      { id: 'm', context_length: -1, max_output_tokens: 0 },
    ]),
  )
  expect(list.find((x) => x.id === 'm')).toMatchObject({
    contextWindow: 128000,
    maxOutputTokens: 16384,
  })
  expect(list.map((x) => x.id)).toEqual(['m', '__proto__'])
})

test('catalog list exposes usable limits and tries positive limit aliases', async () => {
  const { list } = await fetchModels(
    env(),
    catalog([
      {
        id: 'm',
        context_length: 0,
        context_window: 500,
        max_output_tokens: -1,
        max_completion_tokens: 900,
      },
    ]),
  )
  expect(list[0]).toEqual({
    id: 'm',
    label: 'M',
    vision: true,
    contextWindow: 500,
    maxOutputTokens: 499,
    efforts: [],
  })
})

test('gpt-6 ids offer five efforts with a medium default; unknown ids none', async () => {
  const { list } = await fetchModels(
    env('fake/gpt-6-1'),
    catalog([{ id: 'fake/gpt-6-1' }, { id: 'claude-x' }, { id: 'other' }]),
  )
  expect(list.find((x) => x.id === 'fake/gpt-6-1')).toMatchObject({
    efforts: ['low', 'medium', 'high', 'xhigh', 'max'],
    defaultEffort: 'medium',
  })
  expect(list.find((x) => x.id === 'claude-x')).toMatchObject({
    defaultEffort: 'high',
  })
  expect(list.find((x) => x.id === 'other')?.efforts).toEqual([])
  expect(list.find((x) => x.id === 'other')?.defaultEffort).toBeUndefined()
})

test('reported reasoning levels win over the prefix table', async () => {
  const { list } = await fetchModels(
    env(),
    catalog([
      { id: 'gpt-6-a', supported_reasoning_efforts: ['low', 'high', 'none'] },
      { id: 'b', reasoning: { efforts: ['medium', 'max'] } },
    ]),
  )
  expect(list.find((x) => x.id === 'gpt-6-a')).toMatchObject({
    efforts: ['low', 'high'],
    defaultEffort: 'low',
  })
  expect(list.find((x) => x.id === 'b')).toMatchObject({
    efforts: ['medium', 'max'],
    defaultEffort: 'medium',
  })
})

test.each([
  'claude-opus-x',
  'vendor/claude-sonnet-x',
  'vendor/team/claude-sonnet-x',
])(
  'a claude family id with no reported limits gets the family cap and vision (%s)',
  async (id) => {
    const { list } = await fetchModels(env(), catalog([{ id }]))
    expect(list.find((model) => model.id === id)).toMatchObject({
      maxOutputTokens: 64000,
      contextWindow: 128000,
      vision: true,
    })
  },
)

test.each([
  { supports_vision: false, max_output_tokens: 8000 },
  { capabilities: { vision: false }, max_completion_tokens: 9000 },
  { architecture: { input_modalities: ['text'] }, max_output_tokens: 100000 },
])('a reported field wins over the family table (%j)', async (entry) => {
  const { list } = await fetchModels(
    env(),
    catalog([{ id: 'vendor/claude-sonnet-x', ...entry }]),
  )
  expect(
    list.find((model) => model.id === 'vendor/claude-sonnet-x'),
  ).toMatchObject({
    vision: false,
    maxOutputTokens: entry.max_output_tokens ?? entry.max_completion_tokens,
  })
})

test('haiku gets the cap but keeps the default vision', async () => {
  const { list } = await fetchModels(
    env('claude-haiku-default'),
    catalog([{ id: 'vendor/claude-haiku-x' }]),
  )
  expect(
    list.find((model) => model.id === 'claude-haiku-default'),
  ).toMatchObject({
    maxOutputTokens: 64000,
    vision: true,
  })
  expect(
    list.find((model) => model.id === 'vendor/claude-haiku-x'),
  ).toMatchObject({
    maxOutputTokens: 64000,
    vision: false,
  })
})

test('a family fallback ignores invalid limits and stays inside the reported context', async () => {
  const { list } = await fetchModels(
    env(),
    catalog([
      { id: 'claude-opus-x', max_output_tokens: -1, max_completion_tokens: 0 },
      { id: 'claude-sonnet-small', context_length: 32000 },
    ]),
  )
  expect(
    list.find((model) => model.id === 'claude-opus-x')?.maxOutputTokens,
  ).toBe(64000)
  expect(
    list.find((model) => model.id === 'claude-sonnet-small')?.maxOutputTokens,
  ).toBe(31999)
})

test('AGENT_EFFORT sets the default effort where the model offers it', async () => {
  const { list } = await fetchModels(
    readEnv({
      AGENT_BASE_URL: 'https://x/v1',
      AGENT_MODEL: 'claude-sonnet-5.5',
      AGENT_EFFORT: 'medium',
    }),
    catalog([{ id: 'claude-sonnet-5.5' }, { id: 'plain' }]),
  )
  expect(list.find((x) => x.id === 'claude-sonnet-5.5')?.defaultEffort).toBe(
    'medium',
  )
  expect(list.find((x) => x.id === 'plain')?.defaultEffort).toBeUndefined()
})

test('AGENT_EFFORT must be a known effort', () => {
  expect(() =>
    readEnv({
      AGENT_BASE_URL: 'https://x/v1',
      AGENT_MODEL: 'm',
      AGENT_EFFORT: 'huge',
    }),
  ).toThrow('AGENT_EFFORT must be one of')
})
