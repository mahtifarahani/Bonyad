export type AttachmentKind =
  | 'swagger'
  | 'image'
  | 'table'
  | 'text'
  | 'pdf'
  | 'figma'

export interface AttachmentInfo {
  id: string
  name: string
  kind: AttachmentKind
  size: number
  addedAt: number
  announcedTurn: number | null
  figmaUrl?: string
}

export function parseFigmaUrl(
  url: string,
): { fileKey: string; nodeId: string } | null {
  try {
    const parsed = new URL(url)
    if (
      parsed.protocol !== 'https:' ||
      !['figma.com', 'www.figma.com'].includes(parsed.host)
    )
      return null
    const parts = parsed.pathname.split('/').filter(Boolean)
    if (
      !['design', 'file'].includes(parts[0]) ||
      !/^[a-z\d]+$/i.test(parts[1] ?? '')
    )
      return null
    const branch = parts[0] === 'design' && parts[2] === 'branch'
    const fileKey = branch ? parts[3] : parts[1]
    const nodeId = parsed.searchParams.get('node-id')?.replaceAll('-', ':')
    if (
      !fileKey ||
      !/^[a-z\d]+$/i.test(fileKey) ||
      !nodeId ||
      !/^\w+(?::\w+)+$/.test(nodeId)
    )
      return null
    return { fileKey, nodeId }
  } catch {
    return null
  }
}
