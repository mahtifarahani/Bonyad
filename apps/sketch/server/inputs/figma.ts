import { cutHead } from './text.ts'

export const FIGMA_MESSAGES = {
  no_token: 'توکن فیگما تنظیم نشده است.',
  not_frame:
    'لینک یک فریم را بفرستید: در فیگما روی فریم راست‌کلیک کنید و Copy link to selection را بزنید.',
  forbidden: 'به این فایل فیگما دسترسی نداریم.',
  rate_limited: 'فیگما فعلاً درخواست بیشتری نمی‌پذیرد؛ کمی بعد دوباره تلاش کنید.',
  failed: 'دریافت فریم از فیگما انجام نشد.',
} as const

export class FigmaError extends Error {
  readonly code: keyof typeof FIGMA_MESSAGES

  constructor(code: keyof typeof FIGMA_MESSAGES, message: string) {
    super(message)
    this.name = 'FigmaError'
    this.code = code
  }
}

export interface FigmaNode {
  id: string
  name: string
  type: string
  visible?: boolean
  characters?: string
  layoutMode?: string
  componentId?: string
  absoluteBoundingBox?: {
    x?: number
    y?: number
    width: number
    height: number
  }
  absoluteRenderBounds?: {
    x?: number
    y?: number
    width: number
    height: number
  }
  children?: FigmaNode[]
}

const singleLine = (text: string) => text.replace(/\s+/g, ' ').trim()

export function outline(
  node: FigmaNode,
  components: Record<string, { name: string; componentSetId?: string }>,
  maxChars = 6_000,
  componentSets: Record<string, { name: string }> = {},
): string {
  function texts(n: FigmaNode, includeInstances = true): string[] {
    if (
      !kept(n) ||
      n.visible === false ||
      ['VECTOR', 'BOOLEAN_OPERATION'].includes(n.type) ||
      (!includeInstances && n.type === 'INSTANCE')
    )
      return []
    if (n.type === 'TEXT') return n.characters ? [singleLine(n.characters)] : []
    return (n.children ?? []).flatMap((child) => texts(child, includeInstances))
  }

  function hasText(n: FigmaNode): boolean {
    return n.type === 'TEXT' || (n.children ?? []).some(hasText)
  }

  function kept(n: FigmaNode): boolean {
    return (
      !/^Spacing/i.test(n.name) && !(n.name === 'min-height' && !hasText(n))
    )
  }

  function lines(n: FigmaNode, depth: number, textPrinted = false): string[] {
    if (!kept(n) || (textPrinted && n.type === 'TEXT' && n.visible !== false))
      return []
    const keptChildren = (n.children ?? []).filter(kept)
    if (
      n !== node &&
      n.visible !== false &&
      ['FRAME', 'GROUP'].includes(n.type) &&
      keptChildren.filter((child) => child.visible !== false).length === 1
    )
      return keptChildren.flatMap((child) => lines(child, depth, textPrinted))
    let line = `${'  '.repeat(depth)}${singleLine(n.name)} (${n.type})`
    if (n.type === 'TEXT' && n.characters)
      line += ` «${singleLine(n.characters)}»`
    const frameTexts =
      n.type === 'FRAME' && !textPrinted && texts(n).length === 1
        ? texts(n, false)
        : []
    if (frameTexts.length === 1) line += ` «${frameTexts[0]}»`
    if (
      n.type !== 'INSTANCE' &&
      (n.layoutMode === 'HORIZONTAL' || n.layoutMode === 'VERTICAL')
    )
      line += ` layout: ${n.layoutMode.toLowerCase()}`
    const box = n.absoluteBoundingBox
    if (box) line += ` ${Math.round(box.width)}×${Math.round(box.height)}`
    if (n.visible === false) return [`${line} (hidden)`]
    if (n.type === 'INSTANCE') {
      const component = components[n.componentId ?? '']
      const name =
        componentSets[component?.componentSetId ?? '']?.name ?? component?.name
      line += ` instance of ${singleLine(name ?? n.componentId ?? n.name)}`
      const overrides = texts(n)
      if (overrides.length)
        line += ` ${overrides.map((text) => `«${text}»`).join(' ')}`
      return [line]
    }
    if (['VECTOR', 'BOOLEAN_OPERATION'].includes(n.type)) return [line]
    const children = (n.children ?? [])
      .map((child) =>
        lines(child, depth + 1, textPrinted || frameTexts.length === 1).join(
          '\n',
        ),
      )
      .filter(Boolean)
    for (let i = 0; i < children.length; i++) {
      let count = 1
      while (children[i + count] === children[i]) count++
      line += `\n${children[i]}${count > 1 ? ` ×${count}` : ''}`
      i += count - 1
    }
    return [line]
  }

  const text = lines(node, 0).join('\n')
  return cutHead(text, maxChars)
}

export async function fetchFigma(
  ref: { fileKey: string; nodeId: string },
  o: { token: string; png: boolean; fetch?: typeof fetch; apiUrl?: string },
): Promise<{ name: string; outline: string; png: Buffer | null }> {
  if (!o.token.trim()) throw new FigmaError('no_token', FIGMA_MESSAGES.no_token)
  const apiUrl = o.apiUrl
  // A local Figma stand-in answers on another origin; requests to the real API follow it there.
  const redirected: typeof fetch = (input, init) => {
    const url = new URL(String(input))
    return fetch(
      url.origin === 'https://api.figma.com'
        ? `${apiUrl}${url.pathname}${url.search}`
        : input,
      init,
    )
  }
  const fetcher =
    o.fetch ??
    (apiUrl && apiUrl !== 'https://api.figma.com' ? redirected : fetch)

  async function request(
    url: string,
    init?: RequestInit,
    timeout = 30_000,
  ): Promise<Response> {
    const response = await fetcher(url, {
      ...init,
      signal: AbortSignal.timeout(timeout),
    })
    if (response.status === 403)
      throw new FigmaError('forbidden', FIGMA_MESSAGES.forbidden)
    if (response.status === 429) {
      const retry = response.headers.get('Retry-After')
      const seconds =
        retry !== null && /^\d+$/.test(retry) ? ` (${retry} ثانیه)` : ''
      throw new FigmaError(
        'rate_limited',
        FIGMA_MESSAGES.rate_limited + seconds,
      )
    }
    if (!response.ok) throw new FigmaError('failed', FIGMA_MESSAGES.failed)
    return response
  }

  const headers = { 'X-Figma-Token': o.token }
  const key = encodeURIComponent(ref.fileKey)
  try {
    const query = new URLSearchParams({ ids: ref.nodeId, depth: '1' })
    const response = await request(
      `https://api.figma.com/v1/files/${key}/nodes?${query}`,
      {
        headers,
      },
    )
    const data = (await response.json()) as {
      nodes: Record<
        string,
        {
          document: FigmaNode
          components?: Record<string, { name: string; componentSetId?: string }>
          componentSets?: Record<string, { name: string }>
        } | null
      >
    }
    const entry = data.nodes?.[ref.nodeId]
    if (!entry?.document) throw new FigmaError('failed', FIGMA_MESSAGES.failed)
    const node = entry.document
    if (
      !['FRAME', 'COMPONENT', 'COMPONENT_SET', 'SECTION', 'INSTANCE'].includes(
        node.type,
      )
    ) {
      const names = (node.children ?? [])
        .filter((child) =>
          ['FRAME', 'SECTION', 'COMPONENT'].includes(child.type),
        )
        .slice(0, 5)
        .map((child) => singleLine(child.name))
      const hint = names.length ? ` فریم‌های این صفحه: ${names.join('، ')}` : ''
      throw new FigmaError('not_frame', FIGMA_MESSAGES.not_frame + hint)
    }
    const box = node.absoluteBoundingBox
    if (
      !box ||
      !Number.isFinite(box.width) ||
      !Number.isFinite(box.height) ||
      box.width <= 0 ||
      box.height <= 0 ||
      box.width > 4000 ||
      box.height > 8000
    )
      throw new FigmaError('not_frame', FIGMA_MESSAGES.not_frame)
    query.delete('depth')
    const fullResponse = await request(
      `https://api.figma.com/v1/files/${key}/nodes?${query}`,
      { headers },
      90_000,
    )
    const fullData = (await fullResponse.json()) as typeof data
    const fullEntry = fullData.nodes?.[ref.nodeId]
    if (!fullEntry?.document)
      throw new FigmaError('failed', FIGMA_MESSAGES.failed)
    const result = {
      name: node.name,
      outline: outline(
        fullEntry.document,
        fullEntry.components ?? {},
        6_000,
        fullEntry.componentSets,
      ),
      png: null as Buffer | null,
    }
    if (o.png) {
      const renderBox = node.absoluteRenderBounds
      const scale = Math.min(
        1,
        2000 /
          Math.max(
            box.width,
            box.height,
            renderBox?.width ?? 0,
            renderBox?.height ?? 0,
          ),
      )
      const renderQuery = new URLSearchParams({
        ids: ref.nodeId,
        format: 'png',
        scale: String(scale),
      })
      const render = await request(
        `https://api.figma.com/v1/images/${key}?${renderQuery}`,
        {
          headers,
        },
      )
      const images = (await render.json()) as {
        err: unknown
        images?: Record<string, string | null>
      }
      const url = images.images?.[ref.nodeId]
      if (
        images.err ||
        typeof url !== 'string' ||
        new URL(url).protocol !== 'https:'
      )
        throw new FigmaError('failed', FIGMA_MESSAGES.failed)
      const image = await request(url)
      result.png = Buffer.from(await image.arrayBuffer())
    }
    return result
  } catch (error) {
    if (error instanceof FigmaError) throw error
    throw new FigmaError('failed', FIGMA_MESSAGES.failed)
  }
}
