import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import { Toolbar, ToolbarButton, ToolbarSeparator } from '@bonyad/ui/toolbar'
import { IconLayoutGrid, IconList, IconPlus } from '@tabler/icons-react'

const statuses = [
  { value: 'all', label: 'All statuses' },
  { value: 'paid', label: 'Paid' },
  { value: 'sent', label: 'Sent' },
]

export default function ToolbarWithControls() {
  return (
    <Toolbar aria-label="Orders">
      <ToolbarButton variant="default">
        <IconPlus data-icon="inline-start" />
        New order
      </ToolbarButton>
      <ToolbarSeparator />
      <Select items={statuses} defaultValue="all">
        <ToolbarButton render={<SelectTrigger size="sm" />} aria-label="Status">
          <SelectValue />
        </ToolbarButton>
        <SelectContent>
          {statuses.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ToggleGroup size="sm" defaultValue={['list']} aria-label="View">
        <ToggleGroupItem value="list" aria-label="List">
          <IconList />
        </ToggleGroupItem>
        <ToggleGroupItem value="grid" aria-label="Grid">
          <IconLayoutGrid />
        </ToggleGroupItem>
      </ToggleGroup>
    </Toolbar>
  )
}
