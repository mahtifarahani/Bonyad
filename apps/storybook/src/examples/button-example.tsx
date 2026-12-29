import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button, buttonVariants } from "@bonyad/ui/button"
import { IconArrowRight, IconCircleArrowLeft } from "@tabler/icons-react"

export default function ButtonExample() {
  return (
    <ExampleWrapper className="lg:grid-cols-1 2xl:grid-cols-1">
      <ButtonVariantsAndSizes />
      <ButtonIconRight />
      <ButtonIconLeft />
      <ButtonIconOnly />
      <ButtonDisabled />
      <ButtonInvalidStates />
      <ButtonExamples />
    </ExampleWrapper>
  )
}

function ButtonVariantsAndSizes() {
  return (
    <Example title="گونه‌ها و اندازه‌ها">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs">Default</Button>
        <Button size="xs" variant="secondary">
          فرعی
        </Button>
        <Button size="xs" variant="outline">
          خطی
        </Button>
        <Button size="xs" variant="ghost">
          Ghost
        </Button>
        <Button size="xs" variant="destructive">
          Destructive
        </Button>
        <Button size="xs" variant="link">
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm">Default</Button>
        <Button size="sm" variant="secondary">
          فرعی
        </Button>
        <Button size="sm" variant="outline">
          خطی
        </Button>
        <Button size="sm" variant="ghost">
          Ghost
        </Button>
        <Button size="sm" variant="destructive">
          Destructive
        </Button>
        <Button size="sm" variant="link">
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button>Default</Button>
        <Button variant="secondary">فرعی</Button>
        <Button variant="outline">خطی</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg">Default</Button>
        <Button size="lg" variant="secondary">
          فرعی
        </Button>
        <Button size="lg" variant="outline">
          خطی
        </Button>
        <Button size="lg" variant="ghost">
          Ghost
        </Button>
        <Button size="lg" variant="destructive">
          Destructive
        </Button>
        <Button size="lg" variant="link">
          Link
        </Button>
      </div>
    </Example>
  )
}

function ButtonIconRight() {
  return (
    <Example title="آیکن بعد از متن">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs">
          Default{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="xs" variant="secondary">
          فرعی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="xs" variant="outline">
          خطی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="xs" variant="ghost">
          Ghost{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="xs" variant="destructive">
          Destructive{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="xs" variant="link">
          Link{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm">
          Default
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="sm" variant="secondary">
          فرعی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="sm" variant="outline">
          خطی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="sm" variant="ghost">
          Ghost{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="sm" variant="destructive">
          Destructive{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="sm" variant="link">
          Link{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button>
          Default{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button variant="secondary">
          فرعی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button variant="outline">
          خطی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button variant="ghost">
          Ghost{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button variant="destructive">
          Destructive{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button variant="link">
          Link{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg">
          Default{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="lg" variant="secondary">
          فرعی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="lg" variant="outline">
          خطی{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="lg" variant="ghost">
          Ghost{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="lg" variant="destructive">
          Destructive{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
        <Button size="lg" variant="link">
          Link{" "}
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
      </div>
    </Example>
  )
}

function ButtonIconLeft() {
  return (
    <Example title="آیکن قبل از متن">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Default
        </Button>
        <Button size="xs" variant="secondary">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          فرعی
        </Button>
        <Button size="xs" variant="outline">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          خطی
        </Button>
        <Button size="xs" variant="ghost">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Ghost
        </Button>
        <Button size="xs" variant="destructive">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Destructive
        </Button>
        <Button size="xs" variant="link">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Default
        </Button>
        <Button size="sm" variant="secondary">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          فرعی
        </Button>
        <Button size="sm" variant="outline">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          خطی
        </Button>
        <Button size="sm" variant="ghost">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Ghost
        </Button>
        <Button size="sm" variant="destructive">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Destructive
        </Button>
        <Button size="sm" variant="link">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button>
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Default
        </Button>
        <Button variant="secondary">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          فرعی
        </Button>
        <Button variant="outline">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          خطی
        </Button>
        <Button variant="ghost">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Ghost
        </Button>
        <Button variant="destructive">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Destructive
        </Button>
        <Button variant="link">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Default
        </Button>
        <Button size="lg" variant="secondary">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          فرعی
        </Button>
        <Button size="lg" variant="outline">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          خطی
        </Button>
        <Button size="lg" variant="ghost">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Ghost
        </Button>
        <Button size="lg" variant="destructive">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Destructive
        </Button>
        <Button size="lg" variant="link">
          <IconCircleArrowLeft data-icon="inline-start" />{" "}
          Link
        </Button>
      </div>
    </Example>
  )
}

function ButtonIconOnly() {
  return (
    <Example title="فقط آیکن">
      <div className="flex flex-wrap items-center gap-2">
        <Button aria-label="بعدی" size="icon-xs">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-xs" variant="secondary">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-xs" variant="outline">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-xs" variant="ghost">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-xs" variant="destructive">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-xs" variant="link">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button aria-label="بعدی" size="icon-sm">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-sm" variant="secondary">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-sm" variant="outline">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-sm" variant="ghost">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-sm" variant="destructive">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-sm" variant="link">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button aria-label="بعدی" size="icon">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon" variant="secondary">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon" variant="outline">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon" variant="ghost">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon" variant="destructive">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon" variant="link">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button aria-label="بعدی" size="icon-lg">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-lg" variant="secondary">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-lg" variant="outline">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-lg" variant="ghost">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-lg" variant="destructive">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
        <Button aria-label="بعدی" size="icon-lg" variant="link">
          <IconArrowRight className="rtl:rotate-180" />
        </Button>
      </div>
    </Example>
  )
}

function ButtonExamples() {
  return (
    <Example title="نمونه‌ها">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="outline">انصراف</Button>
          <Button>
            ثبت{" "}
            <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="destructive">حذف</Button>
          <Button aria-label="بعدی" size="icon">
            <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
          </Button>
        </div>
        <a href="#" className={buttonVariants()}>
          Link
        </a>
      </div>
    </Example>
  )
}

function ButtonDisabled() {
  return (
    <Example title="غیرفعال">
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled>Default</Button>
        <Button variant="secondary" disabled>
          فرعی
        </Button>
        <Button variant="outline" disabled>
          خطی
        </Button>
        <Button variant="ghost" disabled>
          Ghost
        </Button>
        <Button variant="destructive" disabled>
          Destructive
        </Button>
        <Button variant="link" disabled>
          Link
        </Button>
      </div>
    </Example>
  )
}

function ButtonInvalidStates() {
  return (
    <Example title="حالت‌های نامعتبر">
      <p className="text-sm text-muted-foreground">
        این حالت خطای فرم است، نه دکمهٔ غیرفعال. فقط وقتی به کار می‌رود که دکمه نقش فیلد فرم را دارد؛ مثل انتخاب تاریخ وقتی تاریخی انتخاب نشده است.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs" aria-invalid="true">
          Default
        </Button>
        <Button size="xs" variant="secondary" aria-invalid="true">
          فرعی
        </Button>
        <Button size="xs" variant="outline" aria-invalid="true">
          خطی
        </Button>
        <Button size="xs" variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button size="xs" variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button size="xs" variant="link" aria-invalid="true">
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" aria-invalid="true">
          Default
        </Button>
        <Button size="sm" variant="secondary" aria-invalid="true">
          فرعی
        </Button>
        <Button size="sm" variant="outline" aria-invalid="true">
          خطی
        </Button>
        <Button size="sm" variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button size="sm" variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button size="sm" variant="link" aria-invalid="true">
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button aria-invalid="true">Default</Button>
        <Button variant="secondary" aria-invalid="true">
          فرعی
        </Button>
        <Button variant="outline" aria-invalid="true">
          خطی
        </Button>
        <Button variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button variant="link" aria-invalid="true">
          Link
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg" aria-invalid="true">
          Default
        </Button>
        <Button size="lg" variant="secondary" aria-invalid="true">
          فرعی
        </Button>
        <Button size="lg" variant="outline" aria-invalid="true">
          خطی
        </Button>
        <Button size="lg" variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button size="lg" variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button size="lg" variant="link" aria-invalid="true">
          Link
        </Button>
      </div>
    </Example>
  )
}
