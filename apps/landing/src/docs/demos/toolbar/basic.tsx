import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from '@bonyad/ui/toolbar'
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconLink,
} from '@tabler/icons-react'

export default function ToolbarBasic() {
  return (
    <Toolbar aria-label="Text">
      <ToolbarGroup aria-label="History">
        <ToolbarButton size="icon-sm" aria-label="Undo">
          <IconArrowBackUp className="rtl:-scale-x-100" />
        </ToolbarButton>
        <ToolbarButton size="icon-sm" aria-label="Redo" disabled>
          <IconArrowForwardUp className="rtl:-scale-x-100" />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton>
        <IconLink data-icon="inline-start" />
        Link
      </ToolbarButton>
    </Toolbar>
  )
}
