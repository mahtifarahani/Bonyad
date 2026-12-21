import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@bonyad/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@bonyad/ui/input-group"
import { Kbd } from "@bonyad/ui/kbd"
import { IconArrowUpRight, IconCircleDashed, IconFolder, IconPlus } from "@tabler/icons-react"

export default function EmptyExample() {
  return (
    <ExampleWrapper>
      <EmptyBasic />
      <EmptyWithMutedBackground />
      <EmptyWithBorder />
      <EmptyWithIcon />
      <EmptyWithMutedBackgroundAlt />
      <EmptyInCard />
    </ExampleWrapper>
  )
}

function EmptyBasic() {
  return (
    <Example title="پایه">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>هنوز پروژه‌ای نیست</EmptyTitle>
          <EmptyDescription>
            هنوز پروژه‌ای نساخته‌اید. با ساختن اولین پروژه شروع کنید.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex gap-2">
            <Button render={<a href="#" />} nativeButton={false}>
              ساخت پروژه
            </Button>
            <Button variant="outline">وارد کردن پروژه</Button>
          </div>
          <Button
            variant="link"
            render={<a href="#" />}
            className="text-muted-foreground"
            nativeButton={false}
          >
            بیشتر بدانید{" "}
            <IconArrowUpRight
            />
          </Button>
        </EmptyContent>
      </Empty>
    </Example>
  )
}

function EmptyWithMutedBackground() {
  return (
    <Example title="با پس‌زمینهٔ کم‌رنگ">
      <Empty className="bg-muted">
        <EmptyHeader>
          <EmptyTitle>نتیجه‌ای پیدا نشد</EmptyTitle>
          <EmptyDescription>
            برای جستجوی شما نتیجه‌ای پیدا نشد. عبارت جستجو را تغییر دهید.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>دوباره تلاش کنید</Button>
          <Button
            variant="link"
            render={<a href="#" />}
            className="text-muted-foreground"
            nativeButton={false}
          >
            بیشتر بدانید{" "}
            <IconArrowUpRight
            />
          </Button>
        </EmptyContent>
      </Empty>
    </Example>
  )
}

function EmptyWithBorder() {
  return (
    <Example title="با حاشیه">
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>۴۰۴ - پیدا نشد</EmptyTitle>
          <EmptyDescription>
            صفحه‌ای که دنبالش هستید وجود ندارد. آنچه لازم دارید را در پایین جستجو کنید.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <InputGroup className="w-3/4">
            <InputGroupInput placeholder="صفحه‌ها را جستجو کنید..." />
            <InputGroupAddon>
              <IconCircleDashed
              />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <Kbd>/</Kbd>
            </InputGroupAddon>
          </InputGroup>
          <EmptyDescription>
            کمک لازم دارید؟ <a href="#">تماس با پشتیبانی</a>
          </EmptyDescription>
        </EmptyContent>
      </Empty>
    </Example>
  )
}

function EmptyWithIcon() {
  return (
    <Example title="با آیکن">
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconFolder
            />
          </EmptyMedia>
          <EmptyTitle>چیزی برای دیدن نیست</EmptyTitle>
          <EmptyDescription>
            هنوز پستی ساخته نشده است. شروع کنید با{" "}
            <a href="#">ساختن اولین پست</a>.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline">
            <IconPlus data-icon="inline-start" />
            پست جدید
          </Button>
        </EmptyContent>
      </Empty>
    </Example>
  )
}

function EmptyWithMutedBackgroundAlt() {
  return (
    <Example title="با پس‌زمینهٔ کم‌رنگ دیگر">
      <Empty className="bg-muted/50">
        <EmptyHeader>
          <EmptyTitle>۴۰۴ - پیدا نشد</EmptyTitle>
          <EmptyDescription>
            صفحه‌ای که دنبالش هستید وجود ندارد. آنچه لازم دارید را در پایین جستجو کنید.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <InputGroup className="w-3/4">
            <InputGroupInput placeholder="صفحه‌ها را جستجو کنید..." />
            <InputGroupAddon>
              <IconCircleDashed
              />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <Kbd>/</Kbd>
            </InputGroupAddon>
          </InputGroup>
          <EmptyDescription>
            کمک لازم دارید؟ <a href="#">تماس با پشتیبانی</a>
          </EmptyDescription>
        </EmptyContent>
      </Empty>
    </Example>
  )
}

function EmptyInCard() {
  return (
    <Example title="در Card">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconFolder
            />
          </EmptyMedia>
          <EmptyTitle>هنوز پروژه‌ای نیست</EmptyTitle>
          <EmptyDescription>
            هنوز پروژه‌ای نساخته‌اید. با ساختن اولین پروژه شروع کنید.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex gap-2">
            <Button render={<a href="#" />} nativeButton={false}>
              ساخت پروژه
            </Button>
            <Button variant="outline">وارد کردن پروژه</Button>
          </div>
          <Button
            variant="link"
            render={<a href="#" />}
            className="text-muted-foreground"
            nativeButton={false}
          >
            بیشتر بدانید{" "}
            <IconArrowUpRight
            />
          </Button>
        </EmptyContent>
      </Empty>
    </Example>
  )
}
