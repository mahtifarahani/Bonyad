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
    <Toolbar aria-label="متن">
      <ToolbarGroup aria-label="تاریخچه">
        <ToolbarButton size="icon-sm" aria-label="واگرد">
          <IconArrowBackUp className="rtl:-scale-x-100" />
        </ToolbarButton>
        <ToolbarButton size="icon-sm" aria-label="ازنو" disabled>
          <IconArrowForwardUp className="rtl:-scale-x-100" />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton>
        <IconLink data-icon="inline-start" />
        پیوند
      </ToolbarButton>
    </Toolbar>
  )
}
