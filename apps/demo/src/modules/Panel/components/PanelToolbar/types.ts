/** The header's sheets, by name. */
export type ToolbarSheet = 'guide' | 'notifications'

/** A sheet with a button in the header; on a phone the account menu opens it instead. */
export interface ToolbarSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}
