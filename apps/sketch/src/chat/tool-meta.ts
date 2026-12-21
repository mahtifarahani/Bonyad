import type { IconName } from '@/components/Icon/Icon'
import { tx } from '@/lib/i18n'

export type ToolKind =
  | 'read'
  | 'attachment'
  | 'search'
  | 'api'
  | 'edit'
  | 'delete'
  | 'check'
  | 'shot'
  | 'ask'
  | 'other'
type Meta = { icon: IconName; kind: ToolKind; label: string }
const TOOL_META: Record<string, Meta> = {
  Read: { icon: 'file', kind: 'read', label: tx('خواندن فایل', 'Read file') },
  read_attachment: {
    icon: 'paperclip',
    kind: 'attachment',
    label: tx('خواندن پیوست', 'Read attachment'),
  },
  Glob: {
    icon: 'search',
    kind: 'search',
    label: tx('لیست فایل‌ها', 'List files'),
  },
  Grep: {
    icon: 'search',
    kind: 'search',
    label: tx('جستجو در فایل‌ها', 'Search in files'),
  },
  api_spec: {
    icon: 'braces',
    kind: 'api',
    label: tx('مستندات سرویس', 'API docs'),
  },
  Write: {
    icon: 'file-plus',
    kind: 'edit',
    label: tx('نوشتن فایل', 'Write file'),
  },
  Edit: { icon: 'pencil', kind: 'edit', label: tx('ویرایش فایل', 'Edit file') },
  delete_file: {
    icon: 'trash',
    kind: 'delete',
    label: tx('حذف فایل', 'Delete file'),
  },
  check_preview: {
    icon: 'inspect',
    kind: 'check',
    label: tx('بررسی پیش‌نمایش', 'Preview check'),
  },
  screenshot: {
    icon: 'camera',
    kind: 'shot',
    label: tx('عکس از پیش‌نمایش', 'Preview screenshot'),
  },
  ask_user: { icon: 'help', kind: 'ask', label: tx('پرسش', 'Question') },
}
export const bareToolName = (raw: string) => raw.replace(/^mcp__[^_]+__/, '')
export function toolMeta(raw: string): Omit<Meta, 'label'> {
  const name = bareToolName(raw)
  // SEAM: give your design-system docs MCP tools an icon and kind here.
  return Object.hasOwn(TOOL_META, name)
    ? TOOL_META[name]
    : { icon: 'terminal', kind: 'other' }
}
export function toolNameLabel(raw: string): string {
  const name = bareToolName(raw)
  return Object.hasOwn(TOOL_META, name)
    ? TOOL_META[name].label
    : tx('ابزار', 'Tool')
}
