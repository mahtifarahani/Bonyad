"use client"

import * as React from "react"
import Link from "next/link"

import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@bonyad/ui/navigation-menu"
import { IconExclamationCircle } from "@tabler/icons-react"

const components: { title: string; href: string; description: string }[] = [
  {
    title: "Alert Dialog",
    href: "/docs/primitives/alert-dialog",
    description:
      "پنجره‌ای که کار کاربر را با محتوای مهم متوقف می‌کند و منتظر پاسخ می‌ماند.",
  },
  {
    title: "Hover Card",
    href: "/docs/primitives/hover-card",
    description:
      "برای کاربران بینا تا محتوای پشت یک پیوند را پیش‌نمایش کنند.",
  },
  {
    title: "Progress",
    href: "/docs/primitives/progress",
    description:
      "نشانگری که میزان پیشرفت یک کار را، معمولاً به شکل نوار پیشرفت، نشان می‌دهد.",
  },
  {
    title: "Scroll-area",
    href: "/docs/primitives/scroll-area",
    description: "محتوا را از نظر دیداری یا معنایی جدا می‌کند.",
  },
  {
    title: "Tabs",
    href: "/docs/primitives/tabs",
    description:
      "چند بخش لایه‌لایه از محتوا (پنل‌های تب) که هر بار یکی نمایش داده می‌شود.",
  },
  {
    title: "Tooltip",
    href: "/docs/primitives/tooltip",
    description:
      "پنجره‌ای کوچک که وقتی عنصر فوکوس صفحه‌کلید می‌گیرد یا ماوس رویش می‌رود، اطلاعات مرتبط را نشان می‌دهد.",
  },
]

export default function NavigationMenuExample() {
  return (
    <ExampleWrapper className="lg:grid-cols-1">
      <NavigationMenuBasic />
    </ExampleWrapper>
  )
}

function NavigationMenuBasic() {
  return (
    <Example title="پایه">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>شروع کار</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="w-96">
                <ListItem href="/docs" title="معرفی">
                  کامپوننت‌های قابل استفادهٔ مجدد، ساخته‌شده با Tailwind CSS.
                </ListItem>
                <ListItem href="/docs/installation" title="نصب">
                  نصب وابستگی‌ها و ساختار برنامه.
                </ListItem>
                <ListItem href="/docs/primitives/typography" title="تایپوگرافی">
                  سبک تیترها، بندها، فهرست‌ها و ...
                </ListItem>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>کامپوننت‌ها</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[400px] gap-2 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                {components.map((component) => (
                  <ListItem
                    key={component.title}
                    title={component.title}
                    href={component.href}
                  >
                    {component.description}
                  </ListItem>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>با آیکن</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[200px]">
                <li>
                  <NavigationMenuLink
                    render={
                      <Link href="#" className="flex-row items-center gap-2" />
                    }
                  >
                    <IconExclamationCircle
                    />
                    در صف
                  </NavigationMenuLink>
                  <NavigationMenuLink
                    render={
                      <Link href="#" className="flex-row items-center gap-2" />
                    }
                  >
                    <IconExclamationCircle
                    />
                    برای انجام
                  </NavigationMenuLink>
                  <NavigationMenuLink
                    render={
                      <Link href="#" className="flex-row items-center gap-2" />
                    }
                  >
                    <IconExclamationCircle
                    />
                    انجام شد
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              render={<Link href="/docs" />}
              className={navigationMenuTriggerStyle()}
            >
              مستندات
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </Example>
  )
}

function ListItem({
  title,
  children,
  href,
  ...props
}: React.ComponentPropsWithoutRef<"li"> & { href: string }) {
  return (
    <li {...props}>
      <NavigationMenuLink render={<Link href={href} />}>
        <div className="flex flex-col gap-1 style-vega:text-sm style-nova:text-sm style-lyra:text-xs style-maia:text-sm style-mira:text-xs style-luma:text-sm">
          <div className="leading-none font-medium">{title}</div>
          <div className="line-clamp-2 text-muted-foreground">{children}</div>
        </div>
      </NavigationMenuLink>
    </li>
  )
}
