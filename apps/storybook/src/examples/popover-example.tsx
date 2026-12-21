import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@bonyad/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@bonyad/ui/popover"

export default function PopoverExample() {
  return (
    <ExampleWrapper>
      <PopoverBasic />
      <PopoverSides />
      <PopoverWithForm />
      <PopoverAlignments />
      <PopoverInDialog />
    </ExampleWrapper>
  )
}

function PopoverBasic() {
  return (
    <Example title="پایه">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" className="w-fit" />}>
          باز کردن Popover
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverHeader>
            <PopoverTitle>ابعاد</PopoverTitle>
            <PopoverDescription>
              ابعاد لایه را تنظیم کنید.
            </PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </Example>
  )
}

function PopoverSides() {
  return (
    <Example title="سمت‌ها">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          {(["inline-start", "left", "top"] as const).map((side) => (
            <Popover key={side}>
              <PopoverTrigger
                render={
                  <Button variant="outline" className="w-fit capitalize" />
                }
              >
                {side.replace("-", " ")}
              </PopoverTrigger>
              <PopoverContent side={side} className="w-40">
                <p>Popover در سمت {side.replace("-", " ")}</p>
              </PopoverContent>
            </Popover>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {(["bottom", "right", "inline-end"] as const).map((side) => (
            <Popover key={side}>
              <PopoverTrigger
                render={
                  <Button variant="outline" className="w-fit capitalize" />
                }
              >
                {side.replace("-", " ")}
              </PopoverTrigger>
              <PopoverContent side={side} className="w-40">
                <p>Popover در سمت {side.replace("-", " ")}</p>
              </PopoverContent>
            </Popover>
          ))}
        </div>
      </div>
    </Example>
  )
}

function PopoverWithForm() {
  return (
    <Example title="با فرم">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          باز کردن Popover
        </PopoverTrigger>
        <PopoverContent className="w-64" align="start">
          <PopoverHeader>
            <PopoverTitle>ابعاد</PopoverTitle>
            <PopoverDescription>
              ابعاد لایه را تنظیم کنید.
            </PopoverDescription>
          </PopoverHeader>
          <FieldGroup className="gap-4">
            <Field orientation="horizontal">
              <FieldLabel htmlFor="width" className="w-1/2">
                پهنا
              </FieldLabel>
              <Input id="width" defaultValue="100%" />
            </Field>
            <Field orientation="horizontal">
              <FieldLabel htmlFor="height" className="w-1/2">
                ارتفاع
              </FieldLabel>
              <Input id="height" defaultValue="25px" />
            </Field>
          </FieldGroup>
        </PopoverContent>
      </Popover>
    </Example>
  )
}

function PopoverAlignments() {
  return (
    <Example title="چینش‌ها">
      <div className="flex gap-6">
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            شروع
          </PopoverTrigger>
          <PopoverContent align="start" className="w-40">
            چیده در ابتدا
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            وسط
          </PopoverTrigger>
          <PopoverContent align="center" className="w-40">
            چیده در وسط
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            پایان
          </PopoverTrigger>
          <PopoverContent align="end" className="w-40">
            چیده در انتها
          </PopoverContent>
        </Popover>
      </div>
    </Example>
  )
}

function PopoverInDialog() {
  return (
    <Example title="در Dialog">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          باز کردن Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>نمونهٔ Popover</DialogTitle>
            <DialogDescription>
              برای دیدن Popover، دکمهٔ زیر را بزنید.
            </DialogDescription>
          </DialogHeader>
          <Popover>
            <PopoverTrigger
              render={<Button variant="outline" className="w-fit" />}
            >
              باز کردن Popover
            </PopoverTrigger>
            <PopoverContent align="start">
              <PopoverHeader>
                <PopoverTitle>Popover در Dialog</PopoverTitle>
                <PopoverDescription>
                  این Popover داخل یک Dialog است. برای باز کردنش دکمه را بزنید.
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
    </Example>
  )
}
