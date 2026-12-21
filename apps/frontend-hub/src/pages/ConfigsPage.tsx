import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { IconDownload } from '@tabler/icons-react'

import { CodeBlock } from '../components/CodeBlock'
import { PageHeader } from '../components/PageHeader'
import { configPresets } from '../content/configs'

function download(file: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain' }))
  const link = Object.assign(document.createElement('a'), {
    href: url,
    download: file,
  })
  link.click()
  URL.revokeObjectURL(url)
}

export function ConfigsPage() {
  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="Configs">
        The presets shipped in <code>@bonyad/ui/configs/*</code>, the same ones
        this repository uses. Extend them where the tool allows (
        <code>tsconfig</code>), or copy them.
      </PageHeader>
      {configPresets.map((preset) => (
        <Card key={preset.file}>
          <CardHeader>
            <CardTitle className="font-mono">{preset.file}</CardTitle>
            <CardDescription>
              {preset.description}{' '}
              <span className="block text-xs">Goes to: {preset.target}</span>
            </CardDescription>
            <CardAction>
              <Button
                variant="outline"
                size="sm"
                onClick={() => download(preset.file, preset.content)}
              >
                <IconDownload data-icon="inline-start" />
                Download
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <CodeBlock
              code={preset.content}
              title={`@bonyad/ui/configs/${preset.file}`}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
