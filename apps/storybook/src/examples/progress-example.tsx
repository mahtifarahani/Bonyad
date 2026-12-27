import * as React from "react"

import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@bonyad/ui/item"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@bonyad/ui/progress"
import { Slider } from "@bonyad/ui/slider"
import { IconFile } from "@tabler/icons-react"

export default function ProgressExample() {
  return (
    <ExampleWrapper>
      <ProgressValues />
      <ProgressWithLabel />
      <ProgressControlled />
      <FileUploadList />
    </ExampleWrapper>
  )
}

function ProgressValues() {
  return (
    <Example title="نوار پیشرفت">
      <div className="flex w-full flex-col gap-4">
        <Progress aria-label="پیشرفت بارگذاری" value={0} />
        <Progress aria-label="پیشرفت بارگذاری" value={25} className="w-full" />
        <Progress aria-label="پیشرفت بارگذاری" value={50} />
        <Progress aria-label="پیشرفت بارگذاری" value={75} />
        <Progress aria-label="پیشرفت بارگذاری" value={100} />
      </div>
    </Example>
  )
}

function ProgressWithLabel() {
  return (
    <Example title="با برچسب">
      <Progress value={56}>
        <ProgressLabel>پیشرفت بارگذاری</ProgressLabel>
        <ProgressValue />
      </Progress>
    </Example>
  )
}

function ProgressControlled() {
  const [value, setValue] = React.useState(50)

  return (
    <Example title="کنترل‌شده">
      <div className="flex w-full flex-col gap-4">
        <Progress aria-label="پیشرفت بارگذاری" value={value} className="w-full" />
        <Slider
          aria-label="پیشرفت"
          value={value}
          onValueChange={(value) => setValue(value as number)}
          min={0}
          max={100}
          step={1}
        />
      </div>
    </Example>
  )
}

function FileUploadList() {
  const files = React.useMemo(
    () => [
      {
        id: "1",
        name: "document.pdf",
        progress: 45,
        timeRemaining: "۲ دقیقه و ۳۰ ثانیه",
      },
      {
        id: "2",
        name: "presentation.pptx",
        progress: 78,
        timeRemaining: "۴۵ ثانیه",
      },
      {
        id: "3",
        name: "spreadsheet.xlsx",
        progress: 12,
        timeRemaining: "۵ دقیقه و ۱۲ ثانیه",
      },
      {
        id: "4",
        name: "image.jpg",
        progress: 100,
        timeRemaining: "کامل",
      },
    ],
    []
  )

  return (
    <Example title="فهرست بارگذاری فایل">
      <ItemGroup>
        {files.map((file) => (
          <Item role="listitem" key={file.id} size="xs" className="px-0">
            <ItemMedia variant="icon">
              <IconFile className="size-5" />
            </ItemMedia>
            <ItemContent className="inline-block truncate">
              <ItemTitle className="inline">{file.name}</ItemTitle>
            </ItemContent>
            <ItemContent>
              <Progress aria-label={file.name} value={file.progress} className="w-32" />
            </ItemContent>
            <ItemActions className="w-16 justify-end">
              <span className="text-sm text-muted-foreground">
                {file.timeRemaining}
              </span>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </Example>
  )
}
