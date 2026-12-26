import { useState } from 'react'
import {
  Tree,
  TreeGroup,
  TreeItem,
  type TreeItemData,
  TreeItemLabel,
  TreeItems,
} from '@bonyad/ui/tree'

const regions = [
  { value: 'north', label: 'North' },
  { value: 'south', label: 'South' },
]

/** Stands in for a request to your server. */
async function fetchStores(region: string): Promise<TreeItemData[]> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  return [
    { value: `${region}-1`, label: 'First store' },
    { value: `${region}-2`, label: 'Second store' },
  ]
}

export default function TreeFromServer() {
  const [stores, setStores] = useState<Record<string, TreeItemData[]>>({})

  return (
    <Tree
      aria-label="Stores"
      className="max-w-64"
      loadChildren={async (region) => {
        const loaded = await fetchStores(region)
        setStores((before) => ({ ...before, [region]: loaded }))
      }}
    >
      {regions.map(({ value, label }) => (
        <TreeItem key={value} value={value} branch>
          <TreeItemLabel>{label}</TreeItemLabel>
          {stores[value] && (
            <TreeGroup>
              <TreeItems items={stores[value]} />
            </TreeGroup>
          )}
        </TreeItem>
      ))}
    </Tree>
  )
}
