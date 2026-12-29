import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { IconBuildingStore } from '@tabler/icons-react'
import { getRouteApi, useNavigate } from '@tanstack/react-router'

import { pick, useDemoLocale } from '../../i18n'
import { WORKSPACES, type WorkspaceId } from '../../schemas'

const layoutRoute = getRouteApi('/(app)')

const ALL_VALUE = 'all'

const WORKSPACE_LABELS: Record<
  WorkspaceId | typeof ALL_VALUE,
  { fa: string; en: string }
> = {
  all: { fa: 'همهٔ شعب', en: 'All workspaces' },
  tehran: { fa: 'شعبهٔ تهران', en: 'Tehran branch' },
  isfahan: { fa: 'شعبهٔ اصفهان', en: 'Isfahan branch' },
  shiraz: { fa: 'شعبهٔ شیراز', en: 'Shiraz branch' },
}

/**
 * Reads the active workspace from the protected layout route's URL search params.
 * Pass it into feature query keys and API parameters so switching workspaces refreshes data.
 */
export function useWorkspace(): WorkspaceId | undefined {
  return layoutRoute.useSearch({ select: (search) => search.workspace })
}

/**
 * Global project / workspace switcher backed by `retainSearchParams(['workspace'])` on
 * `routes/(app)/__layout.tsx`. Mount in `MainLayout`'s `toolbar` or sidebar `brand`.
 */
export function WorkspaceSwitcher() {
  const { locale } = useDemoLocale()
  const workspace = useWorkspace()
  const navigate = useNavigate()
  const labels = Object.fromEntries(
    ([ALL_VALUE, ...WORKSPACES] as const).map((id) => [
      id,
      pick(locale, WORKSPACE_LABELS[id]),
    ]),
  ) as Record<WorkspaceId | typeof ALL_VALUE, string>
  const ariaLabel = pick(locale, {
    fa: 'انتخاب فضای کاری',
    en: 'Select workspace',
  })

  const handleChange = (value: string | null) => {
    const next =
      value && value !== ALL_VALUE ? (value as WorkspaceId) : undefined
    // Reset `page` when present so switching workspaces lands on page 1 of any list.
    void navigate({
      to: '.',
      search: (prev) => ({
        ...prev,
        workspace: next,
        ...('page' in prev ? { page: undefined } : {}),
      }),
      replace: true,
    })
  }

  return (
    <Select
      value={workspace ?? ALL_VALUE}
      items={([ALL_VALUE, ...WORKSPACES] as const).map((value) => ({
        value,
        label: labels[value],
      }))}
      onValueChange={handleChange}
    >
      <SelectTrigger
        size="sm"
        aria-label={ariaLabel}
        className="w-29 gap-1.5 sm:w-36"
      >
        <IconBuildingStore className="size-4 shrink-0 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {([ALL_VALUE, ...WORKSPACES] as const).map((id) => (
          <SelectItem key={id} value={id}>
            {labels[id]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
