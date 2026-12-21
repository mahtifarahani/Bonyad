import type { FigmaNode, FigmaError } from '../../server/inputs/figma.ts'

import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test, vi } from 'vitest'

import {
  fetchFigma,
  FIGMA_MESSAGES,
  outline,
} from '../../server/inputs/figma.ts'
import { parseFigmaUrl } from '../../shared/protocol-inputs.ts'
import images from '../fixtures/figma/images.json'
import nodes from '../fixtures/figma/nodes.json'

const ref = { fileKey: 'File123', nodeId: '1:2' }
const frame = nodes.nodes['1:2'].document
const components = nodes.nodes['1:2'].components
const pngBytes = Buffer.from([137, 80, 78, 71])
const reply = (document: FigmaNode) => ({
  ...nodes,
  nodes: { '1:2': { document, components } },
})

function fakeFetch(responses: (() => Response | Promise<Response>)[]) {
  const requests: Request[] = []
  const fetch: typeof globalThis.fetch = async (input, init) => {
    requests.push(new Request(input, init))
    const next = responses[requests.length - 1]
    if (!next) throw new Error('Unexpected fetch')
    return next()
  }
  return { fetch, requests }
}

function figmaError(code: FigmaError['code'], message: string) {
  return { name: 'FigmaError', code, message }
}

test('parseFigmaUrl accepts design, file and branch URLs with either node-id form', () => {
  for (const path of ['design/File123/Admin', 'file/File123/Admin']) {
    for (const id of ['1-2', '1%3A2']) {
      expect(
        parseFigmaUrl(`https://www.figma.com/${path}?node-id=${id}`),
      ).toEqual(ref)
    }
  }
  expect(
    parseFigmaUrl(
      'https://figma.com/design/Base123/branch/Branch456/Admin?node-id=1-2',
    ),
  ).toEqual({ fileKey: 'Branch456', nodeId: '1:2' })
  expect(
    parseFigmaUrl(
      'https://www.figma.com/design/Base123/branch/Branch456/Admin?node-id=1%3A2',
    ),
  ).toEqual({ fileKey: 'Branch456', nodeId: '1:2' })
})

test.each([
  'not a URL',
  'https://example.invalid/design/File123/Admin?node-id=1-2',
  'https://figma.com.example.invalid/design/File123/Admin?node-id=1-2',
  'https://figma.com@other.invalid/design/File123/Admin?node-id=1-2',
  'https://figma.com/design/File123/Admin',
  'https://figma.com/design/File123/Admin?node-id=',
  'https://figma.com/design/File123/Admin?node-id=bad',
  'https://figma.com/proto/File123/Admin?node-id=1-2',
  'https://figma.com/design/File123/branch/?node-id=1-2',
])('parseFigmaUrl refuses unsupported or incomplete links: %s', (url) => {
  expect(parseFigmaUrl(url)).toBeNull()
})

test('outline keeps names, texts, layout, sizes, instances and hidden flags but no style values', () => {
  const text = outline(frame, components)
  expect(text).toContain('مدیریت سفارش‌ها (FRAME) layout: vertical 1200×900')
  expect(text).toContain('  Header (FRAME) layout: horizontal 1136×64')
  expect(text).toContain('    Title (TEXT) «لیست سفارش‌ها» 220×32')
  expect(text).toContain(
    'Add order (INSTANCE) 160×40 instance of Primary button «افزودن سفارش»',
  )
  expect(text).toContain('Archived section (FRAME) (hidden)')
  expect(text).toContain('Search icon (VECTOR) 24×24')
  expect(text).toContain('Combined icon (BOOLEAN_OPERATION)')
  for (const forbidden of [
    'internals',
    'Hidden content',
    'fills',
    'strokes',
    'effects',
    'color',
    'font',
    'Fixture Sans',
    'Fixture Button Font',
    'fixture-text-style',
    'DROP_SHADOW',
    '0.91',
    '0.67',
    'M 0 0 L 24 24',
    'padding',
    'SPACE_BETWEEN',
  ])
    expect(text).not.toContain(forbidden)
})

test('repeated rows fold and the outline keeps its head under the cap', () => {
  const text = outline(frame, components)
  expect(text.match(/Order row \(INSTANCE\)/g)).toHaveLength(1)
  expect(text).toContain('instance of Table row «در انتظار بررسی» ×6')
  const short = outline(frame, components, 90)
  expect(short).toBe(
    `${text.slice(0, 90)}\n[cut: ${text.length - 90} more characters]`,
  )
})

test('different text overrides prevent row folding and missing components keep the instance name', () => {
  const first: FigmaNode = {
    id: '2:1',
    name: 'Row',
    type: 'INSTANCE',
    componentId: 'missing',
    children: [{ id: '3:1', name: 'Label', type: 'TEXT', characters: 'اول' }],
  }
  const text = outline(
    {
      id: '1:1',
      name: 'Table',
      type: 'FRAME',
      children: [
        first,
        {
          ...first,
          id: '2:2',
          children: [
            { id: '3:2', name: 'Label', type: 'TEXT', characters: 'دوم' },
          ],
        },
      ],
    },
    {},
  )
  expect(text).toContain('Row (INSTANCE) instance of missing «اول»')
  expect(text).toContain('Row (INSTANCE) instance of missing «دوم»')
  expect(text).not.toContain('×2')
})

test('spacers are dropped and sizes are rounded', () => {
  const label: FigmaNode = {
    id: '2:1',
    name: 'Label',
    type: 'TEXT',
    characters: 'عنوان',
    absoluteBoundingBox: {
      width: 49.36951446533203,
      height: 14.057680130004883,
    },
  }
  const text = outline(
    {
      id: '1:1',
      name: 'Card',
      type: 'FRAME',
      absoluteBoundingBox: { width: 100.6, height: 80.49 },
      children: [
        { id: '1:2', name: 'Spacing | Vertical', type: 'INSTANCE' },
        { id: '1:3', name: 'sPaCiNg=2', type: 'FRAME' },
        {
          id: '1:4',
          name: 'min-height',
          type: 'FRAME',
          children: [{ id: '1:5', name: 'Empty wrapper', type: 'FRAME' }],
        },
        label,
        {
          id: '1:6',
          name: 'min-height',
          type: 'FRAME',
          children: [
            { id: '1:7', name: 'Content', type: 'FRAME', children: [label] },
          ],
        },
      ],
    },
    {},
  )
  expect(text).toBe('Card (FRAME) 101×80\n  Label (TEXT) «عنوان» 49×14 ×2')
})

test('the first call asks for depth 1 and a page link stops there', async () => {
  const fake = fakeFetch([
    () => Response.json(reply({ ...frame, type: 'CANVAS' })),
  ])
  await expect(
    fetchFigma(ref, { token: 'test-token', png: true, fetch: fake.fetch }),
  ).rejects.toMatchObject({ code: 'not_frame' })
  expect(fake.requests).toHaveLength(1)
  const url = new URL(fake.requests[0].url)
  expect(url.pathname).toBe('/v1/files/File123/nodes')
  expect([...url.searchParams]).toEqual([
    ['ids', '1:2'],
    ['depth', '1'],
  ])
})

test('a frame makes a second call without depth for the outline', async () => {
  const fake = fakeFetch([
    () => Response.json(reply({ ...frame, children: [] })),
    () => Response.json(nodes),
  ])
  const result = await fetchFigma(ref, {
    token: 'test-token',
    png: false,
    fetch: fake.fetch,
  })
  expect(fake.requests).toHaveLength(2)
  const url = new URL(fake.requests[1].url)
  expect(url.pathname).toBe('/v1/files/File123/nodes')
  expect([...url.searchParams]).toEqual([['ids', '1:2']])
  expect(result.outline).toBe(outline(frame, components))
})

test('a custom API URL receives the requests meant for the Figma API', async () => {
  const requests: string[] = []
  vi.stubGlobal('fetch', async (input: string) => {
    requests.push(input)
    return Response.json(reply({ ...frame, children: [] }))
  })
  try {
    await fetchFigma(ref, {
      token: 'test-token',
      png: false,
      apiUrl: 'http://127.0.0.1:9',
    })
  } finally {
    vi.unstubAllGlobals()
  }
  expect(requests).toHaveLength(2)
  for (const request of requests)
    expect(
      request.startsWith('http://127.0.0.1:9/v1/files/File123/nodes'),
    ).toBe(true)
})

test.each(['CANVAS', 'GROUP'])(
  'a page link lists a few frame names in the not_frame message (%s)',
  async (type) => {
    const parsed = parseFigmaUrl(
      'https://figma.com/design/File123/Admin?node-id=1-2&p=f&t=extra',
    )
    expect(parsed).toEqual(ref)
    const fake = fakeFetch([
      () =>
        Response.json(
          reply({
            ...frame,
            type,
            absoluteBoundingBox: { width: 10000, height: 19000 },
            children: [
              {
                id: '2:0',
                name: 'Not a frame',
                type: 'TEXT',
                characters: 'Note',
              },
              { id: '2:1', name: 'Orders', type: 'FRAME' },
              { id: '2:2', name: 'Reports', type: 'SECTION' },
              { id: '2:3', name: 'Button', type: 'COMPONENT' },
              { id: '2:4', name: 'Customers', type: 'FRAME' },
              { id: '2:5', name: 'Settings', type: 'FRAME' },
              { id: '2:6', name: 'Sixth frame', type: 'FRAME' },
            ],
          }),
        ),
    ])
    await expect(
      fetchFigma(parsed!, {
        token: 'test-token',
        png: true,
        fetch: fake.fetch,
      }),
    ).rejects.toMatchObject(
      figmaError(
        'not_frame',
        FIGMA_MESSAGES.not_frame +
          ' فریم‌های این صفحه: Orders، Reports، Button، Customers، Settings',
      ),
    )
    expect(fake.requests).toHaveLength(1)
  },
)

test('a page node is refused as not_frame', async () => {
  const fake = fakeFetch([
    () => Response.json(reply({ ...frame, type: 'CANVAS', children: [] })),
  ])
  await expect(
    fetchFigma(ref, { token: 'test-token', png: true, fetch: fake.fetch }),
  ).rejects.toMatchObject(
    figmaError(
      'not_frame',
      'لینک یک فریم را بفرستید: در فیگما روی فریم راست‌کلیک کنید و Copy link to selection را بزنید.',
    ),
  )
  expect(fake.requests).toHaveLength(1)
})

test.each(['FRAME', 'COMPONENT', 'COMPONENT_SET', 'SECTION', 'INSTANCE'])(
  '%s is accepted as a frame reference',
  async (type) => {
    const fake = fakeFetch([
      () => Response.json(reply({ ...frame, type })),
      () => Response.json(reply({ ...frame, type })),
    ])
    const result = await fetchFigma(ref, {
      token: 'test-token',
      png: false,
      fetch: fake.fetch,
    })
    expect(result.name).toBe('مدیریت سفارش‌ها')
    expect(result.png).toBeNull()
  },
)

test.each([
  undefined,
  { width: 4001, height: 900 },
  { width: 1200, height: 8001 },
  { width: 0, height: 900 },
  { width: -1, height: 900 },
  { width: 1200, height: 0 },
  { width: '1200', height: 900 },
])('invalid or oversized bounding boxes are refused: %j', async (box) => {
  const fake = fakeFetch([
    () =>
      Response.json({
        ...nodes,
        nodes: {
          '1:2': {
            document: { ...frame, absoluteBoundingBox: box },
            components,
          },
        },
      }),
  ])
  await expect(
    fetchFigma(ref, { token: 'test-token', png: false, fetch: fake.fetch }),
  ).rejects.toMatchObject(figmaError('not_frame', FIGMA_MESSAGES.not_frame))
})

test.each([
  [5000, 900, 0.4],
  [200, 6000, 1 / 3],
  [100, 100, 5 / 6],
])(
  'scale uses the render bounds when content overflows (%i×%i)',
  async (width, height, scale) => {
    const fake = fakeFetch([
      () =>
        Response.json(
          reply({
            ...frame,
            absoluteBoundingBox: { width: 2400, height: 900 },
            absoluteRenderBounds: { width, height },
          }),
        ),
      () => Response.json(nodes),
      () => Response.json(images),
      () => new Response(pngBytes),
    ])
    const result = await fetchFigma(ref, {
      token: 'test-token',
      png: true,
      fetch: fake.fetch,
    })
    expect(result.png).toEqual(pngBytes)
    expect(new URL(fake.requests[2].url).searchParams.get('scale')).toBe(
      String(scale),
    )
  },
)

test.each([
  [1200, 900, 1],
  [4000, 8000, 0.25],
  [4000, 1000, 0.5],
  [1200, 2000, 1],
])(
  'scale keeps the long edge at 2000 (%i×%i)',
  async (width, height, scale) => {
    const fake = fakeFetch([
      () =>
        Response.json(
          reply({ ...frame, absoluteBoundingBox: { width, height } }),
        ),
      () => Response.json(nodes),
      () => Response.json(images),
      () => new Response(pngBytes),
    ])
    const result = await fetchFigma(ref, {
      token: 'test-token',
      png: true,
      fetch: fake.fetch,
    })
    expect(result.name).toBe('مدیریت سفارش‌ها')
    expect(result.outline).toContain('لیست سفارش‌ها')
    expect(result.png).toEqual(pngBytes)
    expect(fake.requests).toHaveLength(4)
    const [nodesRequest, outlineRequest, renderRequest, downloadRequest] =
      fake.requests
    expect(new URL(nodesRequest.url).pathname).toBe('/v1/files/File123/nodes')
    expect(new URL(nodesRequest.url).searchParams.get('ids')).toBe('1:2')
    expect(new URL(nodesRequest.url).searchParams.get('depth')).toBe('1')
    expect(new URL(outlineRequest.url).pathname).toBe('/v1/files/File123/nodes')
    expect([...new URL(outlineRequest.url).searchParams]).toEqual([
      ['ids', '1:2'],
    ])
    expect(new URL(renderRequest.url).pathname).toBe('/v1/images/File123')
    expect(new URL(renderRequest.url).searchParams.get('ids')).toBe('1:2')
    expect(new URL(renderRequest.url).searchParams.get('format')).toBe('png')
    expect(new URL(renderRequest.url).searchParams.get('scale')).toBe(
      String(scale),
    )
    for (const request of [nodesRequest, outlineRequest, renderRequest]) {
      expect(new URL(request.url).origin).toBe('https://api.figma.com')
      expect(request.method).toBe('GET')
      expect(request.headers.get('X-Figma-Token')).toBe('test-token')
    }
    expect(downloadRequest.url).toBe('https://example.invalid/render.png')
    expect(downloadRequest.headers.has('X-Figma-Token')).toBe(false)
  },
)

test('403, 429 and a null render map to their errors', async () => {
  const forbidden = fakeFetch([() => new Response(null, { status: 403 })])
  await expect(
    fetchFigma(ref, { token: 'test-token', png: true, fetch: forbidden.fetch }),
  ).rejects.toMatchObject(
    figmaError('forbidden', 'به این فایل فیگما دسترسی نداریم.'),
  )
  const limited = fakeFetch([
    () => new Response(null, { status: 429, headers: { 'Retry-After': '60' } }),
  ])
  await expect(
    fetchFigma(ref, { token: 'test-token', png: true, fetch: limited.fetch }),
  ).rejects.toMatchObject(
    figmaError(
      'rate_limited',
      'فیگما فعلاً درخواست بیشتری نمی‌پذیرد؛ کمی بعد دوباره تلاش کنید. (60 ثانیه)',
    ),
  )
  const noRender = fakeFetch([
    () => Response.json(nodes),
    () => Response.json(nodes),
    () => Response.json({ err: null, images: { '1:2': null } }),
  ])
  await expect(
    fetchFigma(ref, { token: 'test-token', png: true, fetch: noRender.fetch }),
  ).rejects.toMatchObject(
    figmaError('failed', 'دریافت فریم از فیگما انجام نشد.'),
  )
  expect(noRender.requests).toHaveLength(3)
})

test('png false skips the image calls', async () => {
  const fake = fakeFetch([
    () => Response.json(nodes),
    () => Response.json(nodes),
  ])
  const result = await fetchFigma(ref, {
    token: 'test-token',
    png: false,
    fetch: fake.fetch,
  })
  expect(result).toEqual({
    name: 'مدیریت سفارش‌ها',
    outline: outline(frame, components),
    png: null,
  })
  expect(fake.requests).toHaveLength(2)
})

test('an absent token fails before fetching', async () => {
  const fake = fakeFetch([])
  await expect(
    fetchFigma(ref, { token: ' ', png: true, fetch: fake.fetch }),
  ).rejects.toMatchObject(figmaError('no_token', 'توکن فیگما تنظیم نشده است.'))
  expect(fake.requests).toHaveLength(0)
})

test.each([0, 1, 2, 3])(
  'HTTP failures are handled at fetch stage %i',
  async (stage) => {
    const responses = [
      () => Response.json(nodes),
      () => Response.json(nodes),
      () => Response.json(images),
      () => new Response(pngBytes),
    ]
    responses[stage] = () => new Response(null, { status: 502 })
    const fake = fakeFetch(responses)
    await expect(
      fetchFigma(ref, { token: 'test-token', png: true, fetch: fake.fetch }),
    ).rejects.toMatchObject(figmaError('failed', FIGMA_MESSAGES.failed))
  },
)

test('429 without Retry-After uses the exact base message', async () => {
  const fake = fakeFetch([() => new Response(null, { status: 429 })])
  await expect(
    fetchFigma(ref, { token: 'test-token', png: false, fetch: fake.fetch }),
  ).rejects.toMatchObject(
    figmaError('rate_limited', FIGMA_MESSAGES.rate_limited),
  )
})

test.each([
  () => {
    throw new Error('sensitive network details')
  },
  () => new Response('invalid JSON'),
  () => Response.json({ nodes: { '1:2': null } }),
  () => Response.json({ nodes: {} }),
])(
  'network failures, invalid JSON and unavailable nodes never expose transport details',
  async (response) => {
    const fake = fakeFetch([response])
    await expect(
      fetchFigma(ref, { token: 'test-token', png: true, fetch: fake.fetch }),
    ).rejects.toMatchObject(figmaError('failed', FIGMA_MESSAGES.failed))
  },
)

test('each request gets its own timeout and only the full subtree gets 90 seconds', async () => {
  const timeout = vi.spyOn(AbortSignal, 'timeout')
  try {
    const fake = fakeFetch([
      () => Response.json(nodes),
      () => Response.json(nodes),
      () => Response.json(images),
      () => new Response(pngBytes),
    ])
    await fetchFigma(ref, { token: 'test-token', png: true, fetch: fake.fetch })
    expect(timeout.mock.calls).toEqual([[30_000], [90_000], [30_000], [30_000]])
    expect(new Set(fake.requests.map((request) => request.signal)).size).toBe(4)
  } finally {
    timeout.mockRestore()
  }
})

test.each([0, 1, 2, 3])(
  'timeouts and network errors map to failed at stage %i',
  async (stage) => {
    for (const error of [
      new DOMException('Timed out', 'TimeoutError'),
      new Error('Network details'),
    ]) {
      const responses = [
        () => Response.json(nodes),
        () => Response.json(nodes),
        () => Response.json(images),
        () => new Response(pngBytes),
      ]
      responses[stage] = () => {
        throw error
      }
      const fake = fakeFetch(responses)
      await expect(
        fetchFigma(ref, { token: 'test-token', png: true, fetch: fake.fetch }),
      ).rejects.toMatchObject(figmaError('failed', FIGMA_MESSAGES.failed))
      expect(fake.requests).toHaveLength(stage + 1)
    }
  },
)

function tableHeader(): FigmaNode {
  const headers = [
    'اپراتور',
    'وضعیت',
    'تاریخ',
    'شماره',
    'مبلغ',
    'مشتری',
    'فروشگاه',
    'عملیات',
  ]
  const box = (width: number, height: number) => ({ width, height })
  return {
    id: 'table',
    name: 'Header row',
    type: 'FRAME',
    layoutMode: 'HORIZONTAL',
    absoluteBoundingBox: box(1216, 71),
    children: headers.map((text, i) => ({
      id: `cell-${i}`,
      name: `Frame ${15237 + i}`,
      type: 'FRAME',
      layoutMode: 'VERTICAL',
      absoluteBoundingBox: box(152, 71),
      children: [
        {
          id: `inner-${i}`,
          name: `Cell #${i + 1}`,
          type: 'FRAME',
          layoutMode: 'HORIZONTAL',
          absoluteBoundingBox: box(82, 58),
          children: [
            {
              id: `box-${i}`,
              name: 'Box',
              type: 'FRAME',
              layoutMode: 'VERTICAL',
              absoluteBoundingBox: box(66, 52),
              children: [
                {
                  id: `stack-${i}`,
                  name: '<Stack>',
                  type: 'FRAME',
                  layoutMode: 'HORIZONTAL',
                  absoluteBoundingBox: box(53, 32),
                  children: [
                    {
                      id: `icon-${i}`,
                      name: 'Icon',
                      type: 'INSTANCE',
                      componentId: 'icon',
                      layoutMode: 'HORIZONTAL',
                      absoluteBoundingBox: box(20, 20),
                    },
                    {
                      id: `typography-${i}`,
                      name: '<Typography>',
                      type: 'FRAME',
                      layoutMode: 'VERTICAL',
                      absoluteBoundingBox: box(29, 20),
                      children: [
                        {
                          id: `text-${i}`,
                          name: 'Typography',
                          type: 'TEXT',
                          characters: text,
                          absoluteBoundingBox: box(29, 20),
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    })),
  }
}

test('compact table header is at most half the old outline and retains every header', () => {
  const node = tableHeader()
  const text = outline(
    node,
    { icon: { name: 'Size=Small', componentSetId: 'icons' } },
    100_000,
    {
      icons: { name: 'Icon' },
    },
  )
  // Captured from the pre-compaction renderer for this exact synthetic frame.
  const oldLength = 2873
  console.log('Synthetic header outline lengths:', oldLength, text.length)
  expect(text.length).toBeLessThanOrEqual(oldLength / 2)
  for (const cell of node.children!) {
    const header =
      cell.children![0].children![0].children![0].children![1].children![0]
        .characters!
    expect(text).toContain(`«${header}»`)
    expect(text.split(`«${header}»`)).toHaveLength(2)
  }
  expect(text).not.toContain('Typography (TEXT)')
  expect(text).not.toContain('Frame 15237')
  expect(text).not.toMatch(/Icon \(INSTANCE\) layout:/)
  expect(text).toContain('Header row (FRAME) layout: horizontal')
})

test('wrappers fold only around one visible kept child and preserve the root and hidden nodes', () => {
  const label: FigmaNode = {
    id: 'label',
    name: 'Label',
    type: 'TEXT',
    characters: 'Title',
  }
  const text = outline(
    {
      id: 'root',
      name: 'Root',
      type: 'FRAME',
      children: [
        {
          id: 'group',
          name: 'Wrapper',
          type: 'GROUP',
          children: [
            { id: 'spacing', name: 'Spacing', type: 'FRAME' },
            {
              id: 'hidden',
              name: 'Hidden',
              type: 'FRAME',
              visible: false,
              children: [label],
            },
            { id: 'frame', name: 'Content', type: 'FRAME', children: [label] },
          ],
        },
      ],
    },
    {},
  )
  expect(text).toBe('Root (FRAME) «Title»\n  Hidden (FRAME) (hidden)')
})

test('component sets from the full nodes response replace variant names, with component fallback', async () => {
  const document: FigmaNode = {
    ...frame,
    children: [
      {
        id: 'field',
        name: '<TextField>',
        type: 'INSTANCE',
        componentId: 'variant',
        layoutMode: 'VERTICAL',
        children: [
          {
            id: 'value',
            name: 'Value',
            type: 'TEXT',
            characters: 'مرداد ماه ۱۴۰۴',
          },
        ],
      },
      { id: 'other', name: 'Other', type: 'INSTANCE', componentId: 'plain' },
    ],
  }
  const full = {
    nodes: {
      '1:2': {
        document,
        components: {
          variant: {
            name: 'Size=Small, Color=Primary*',
            componentSetId: 'set',
          },
          plain: { name: 'Plain component' },
        },
        componentSets: { set: { name: 'TextField' } },
      },
    },
  }
  const fake = fakeFetch([
    () => Response.json(reply(frame)),
    () => Response.json(full),
  ])
  const result = await fetchFigma(ref, {
    token: 'test-token',
    png: false,
    fetch: fake.fetch,
  })
  expect(result.outline).toContain(
    '<TextField> (INSTANCE) instance of TextField «مرداد ماه ۱۴۰۴»',
  )
  expect(result.outline).toContain('instance of Plain component')
  expect(result.outline).not.toContain('Size=Small')
  expect(result.outline).not.toContain('layout: vertical instance of')
})

test('Figma attachments persist the outline and optional PNG and remove both together', async () => {
  const state = mkdtempSync(join(tmpdir(), 'sketch-figma-'))
  vi.stubEnv('SKETCH_STATE_DIR', state)
  const {
    addFigmaAttachment,
    attachmentPath,
    listAttachments,
    preparedDir,
    filesDir,
    removeAttachment,
  } = await import('../../server/inputs/attachments.ts')
  try {
    for (const png of [pngBytes, null]) {
      const attachment = addFigmaAttachment('chat', {
        name: '../../مدیریت سفارش‌ها',
        outline: 'Frame\n  Title',
        png,
        figmaUrl: 'https://figma.com/design/File123/Admin?node-id=1-2',
      })
      expect(attachment).toMatchObject({
        kind: 'figma',
        name: '../../مدیریت سفارش‌ها.png',
        announcedTurn: null,
        figmaUrl: expect.any(String),
      })
      expect(
        readFileSync(join(preparedDir('chat'), `${attachment.id}.txt`), 'utf8'),
      ).toBe('Frame\n  Title')
      expect(existsSync(attachmentPath('chat', attachment))).toBe(png !== null)
      expect(png && readFileSync(attachmentPath('chat', attachment))).toEqual(
        png,
      )
      expect(listAttachments('chat')).toEqual([attachment])
      expect(await removeAttachment('chat', attachment.id)).toBe(true)
      expect(readdirSync(preparedDir('chat'))).toEqual([])
      expect(listAttachments('chat')).toEqual([])
    }
    expect(readdirSync(filesDir('chat'))).toEqual([])
    expect(() =>
      addFigmaAttachment('chat', {
        name: 'Too large',
        outline: 'Frame',
        png: new Uint8Array(10 * 1024 * 1024 + 1),
        figmaUrl: 'https://figma.com/design/File123/Admin?node-id=1-2',
      }),
    ).toThrow('حجم فایل بیشتر از ۱۰ مگابایت است.')
    expect(listAttachments('chat')).toEqual([])
    expect(readdirSync(filesDir('chat'))).toEqual([])
    expect(readdirSync(preparedDir('chat'))).toEqual([])
  } finally {
    vi.unstubAllEnvs()
    rmSync(state, { recursive: true, force: true })
  }
})
