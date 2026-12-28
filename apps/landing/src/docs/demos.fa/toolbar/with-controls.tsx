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
  { value: 'all', label: 'همهٔ وضعیت‌ها' },
  { value: 'paid', label: 'پرداخت‌شده' },
  { value: 'sent', label: 'ارسال‌شده' },
]

export default function ToolbarWithControls() {
  return (
    <Toolbar aria-label="سفارش‌ها">
      <ToolbarButton variant="default">
        <IconPlus data-icon="inline-start" />
        سفارش جدید
      </ToolbarButton>
      <ToolbarSeparator />
      <Select items={statuses} defaultValue="all">
        <ToolbarButton render={<SelectTrigger size="sm" />} aria-label="وضعیت">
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
      <ToggleGroup size="sm" defaultValue={['list']} aria-label="نما">
        <ToggleGroupItem value="list" aria-label="فهرست">
          <IconList />
        </ToggleGroupItem>
        <ToggleGroupItem value="grid" aria-label="شبکه">
          <IconLayoutGrid />
        </ToggleGroupItem>
      </ToggleGroup>
    </Toolbar>
  )
}
