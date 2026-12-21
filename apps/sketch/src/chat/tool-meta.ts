import type { IconName } from '@/components/Icon/Icon'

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
  Read: { icon: 'file', kind: 'read', label: 'خواندن فایل' },
  read_attachment: {
    icon: 'paperclip',
    kind: 'attachment',
    label: 'خواندن پیوست',
  },
  Glob: { icon: 'search', kind: 'search', label: 'لیست فایل‌ها' },
  Grep: { icon: 'search', kind: 'search', label: 'جستجو در فایل‌ها' },
  api_spec: { icon: 'braces', kind: 'api', label: 'مستندات سرویس' },
  Write: { icon: 'file-plus', kind: 'edit', label: 'نوشتن فایل' },
  Edit: { icon: 'pencil', kind: 'edit', label: 'ویرایش فایل' },
  delete_file: { icon: 'trash', kind: 'delete', label: 'حذف فایل' },
  check_preview: { icon: 'inspect', kind: 'check', label: 'بررسی پیش‌نمایش' },
  screenshot: { icon: 'camera', kind: 'shot', label: 'عکس از پیش‌نمایش' },
  ask_user: { icon: 'help', kind: 'ask', label: 'پرسش' },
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
  return Object.hasOwn(TOOL_META, name) ? TOOL_META[name].label : 'ابزار'
}
