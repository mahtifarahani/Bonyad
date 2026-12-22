"use client"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@bonyad/ui/dropdown-menu"
import { Input } from "@bonyad/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@bonyad/ui/table"
import { IconDots } from "@tabler/icons-react"

const invoices = [
  {
    invoice: "INV001",
    paymentStatus: "پرداخت‌شده",
    totalAmount: "۲۵۰ دلار",
    paymentMethod: "کارت بانکی",
  },
  {
    invoice: "INV002",
    paymentStatus: "در انتظار",
    totalAmount: "۱۵۰ دلار",
    paymentMethod: "PayPal",
  },
  {
    invoice: "INV003",
    paymentStatus: "پرداخت‌نشده",
    totalAmount: "۳۵۰ دلار",
    paymentMethod: "انتقال بانکی",
  },
  {
    invoice: "INV004",
    paymentStatus: "پرداخت‌شده",
    totalAmount: "۴۵۰ دلار",
    paymentMethod: "کارت بانکی",
  },
  {
    invoice: "INV005",
    paymentStatus: "پرداخت‌شده",
    totalAmount: "۵۵۰ دلار",
    paymentMethod: "PayPal",
  },
  {
    invoice: "INV006",
    paymentStatus: "در انتظار",
    totalAmount: "۲۰۰ دلار",
    paymentMethod: "انتقال بانکی",
  },
  {
    invoice: "INV007",
    paymentStatus: "پرداخت‌نشده",
    totalAmount: "۳۰۰ دلار",
    paymentMethod: "کارت بانکی",
  },
]

export default function TableExample() {
  return (
    <ExampleWrapper>
      <TableBasic />
      <TableWithFooter />
      <TableSimple />
      <TableWithBadges />
      <TableWithActions />
      <TableWithSelect />
      <TableWithInput />
    </ExampleWrapper>
  )
}

function TableBasic() {
  return (
    <Example title="پایه">
      <Table>
        <TableCaption>فهرست فاکتورهای اخیر شما.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">فاکتور</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead>روش</TableHead>
            <TableHead className="text-end">مبلغ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.slice(0, 3).map((invoice) => (
            <TableRow key={invoice.invoice}>
              <TableCell className="font-medium">{invoice.invoice}</TableCell>
              <TableCell>{invoice.paymentStatus}</TableCell>
              <TableCell>{invoice.paymentMethod}</TableCell>
              <TableCell className="text-end">
                {invoice.totalAmount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Example>
  )
}

function TableWithFooter() {
  return (
    <Example title="با پانویس">
      <Table>
        <TableCaption>فهرست فاکتورهای اخیر شما.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">فاکتور</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead>روش</TableHead>
            <TableHead className="text-end">مبلغ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.slice(0, 3).map((invoice) => (
            <TableRow key={invoice.invoice}>
              <TableCell className="font-medium">{invoice.invoice}</TableCell>
              <TableCell>{invoice.paymentStatus}</TableCell>
              <TableCell>{invoice.paymentMethod}</TableCell>
              <TableCell className="text-end">
                {invoice.totalAmount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>مجموع</TableCell>
            <TableCell className="text-end">۲٬۵۰۰ دلار</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Example>
  )
}

function TableSimple() {
  return (
    <Example title="ساده">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead>ایمیل</TableHead>
            <TableHead className="text-end">نقش</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">سارا چمنی</TableCell>
            <TableCell>sarah.chen@acme.com</TableCell>
            <TableCell className="text-end">مدیر</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">مهدی رضایی</TableCell>
            <TableCell>marcus.rodriguez@acme.com</TableCell>
            <TableCell className="text-end">کاربر</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">الهام وطن‌خواه</TableCell>
            <TableCell>emily.watson@acme.com</TableCell>
            <TableCell className="text-end">کاربر</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Example>
  )
}

function TableWithBadges() {
  return (
    <Example title="با Badge">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>کار</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead className="text-end">اولویت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">طراحی صفحهٔ اصلی</TableCell>
            <TableCell>
              <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400">
                انجام‌شده
              </span>
            </TableCell>
            <TableCell className="text-end">
              <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-700 dark:text-blue-400">
                بالا
              </span>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">پیاده‌سازی API</TableCell>
            <TableCell>
              <span className="inline-flex items-center rounded-full bg-yellow-500/10 px-2 py-1 text-xs font-medium text-yellow-700 dark:text-yellow-400">
                در حال انجام
              </span>
            </TableCell>
            <TableCell className="text-end">
              <span className="inline-flex items-center rounded-full bg-gray-500/10 px-2 py-1 text-xs font-medium text-gray-700 dark:text-gray-400">
                متوسط
              </span>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">نوشتن آزمون‌ها</TableCell>
            <TableCell>
              <span className="inline-flex items-center rounded-full bg-gray-500/10 px-2 py-1 text-xs font-medium text-gray-700 dark:text-gray-400">
                در انتظار
              </span>
            </TableCell>
            <TableCell className="text-end">
              <span className="inline-flex items-center rounded-full bg-gray-500/10 px-2 py-1 text-xs font-medium text-gray-700 dark:text-gray-400">
                پایین
              </span>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Example>
  )
}

function TableWithActions() {
  return (
    <Example title="با اقدام‌ها">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>محصول</TableHead>
            <TableHead>قیمت</TableHead>
            <TableHead className="text-end">اقدام‌ها</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">ماوس بی‌سیم</TableCell>
            <TableCell>۲۹٫۹۹ دلار</TableCell>
            <TableCell className="text-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" size="icon" className="size-8" />
                  }
                >
                  <IconDots
                  />
                  <span className="sr-only">باز کردن منو</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>ویرایش</DropdownMenuItem>
                  <DropdownMenuItem>تکثیر</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    حذف
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">صفحه‌کلید مکانیکی</TableCell>
            <TableCell>۱۲۹٫۹۹ دلار</TableCell>
            <TableCell className="text-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" size="icon" className="size-8" />
                  }
                >
                  <IconDots
                  />
                  <span className="sr-only">باز کردن منو</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>ویرایش</DropdownMenuItem>
                  <DropdownMenuItem>تکثیر</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    حذف
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">USB-C Hub</TableCell>
            <TableCell>۴۹٫۹۹ دلار</TableCell>
            <TableCell className="text-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" size="icon" className="size-8" />
                  }
                >
                  <IconDots
                  />
                  <span className="sr-only">باز کردن منو</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>ویرایش</DropdownMenuItem>
                  <DropdownMenuItem>تکثیر</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    حذف
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Example>
  )
}

const people = [
  { value: "sarah", label: "سارا چمنی" },
  { value: "marcus", label: "مهدی رضایی" },
  { value: "emily", label: "الهام وطن‌خواه" },
  { value: "david", label: "داوود کیانی" },
]

const tasks = [
  {
    task: "طراحی صفحهٔ اصلی",
    assignee: "sarah",
    status: "در حال انجام",
  },
  {
    task: "پیاده‌سازی API",
    assignee: "marcus",
    status: "در انتظار",
  },
  {
    task: "نوشتن آزمون‌ها",
    assignee: "emily",
    status: "شروع‌نشده",
  },
]

function TableWithSelect() {
  return (
    <Example title="با Select">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>کار</TableHead>
            <TableHead>مسئول</TableHead>
            <TableHead>وضعیت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((item) => (
            <TableRow key={item.task}>
              <TableCell className="font-medium">{item.task}</TableCell>
              <TableCell>
                <Select
                  items={people}
                  defaultValue={people.find(
                    (person) => person.value === item.assignee
                  )}
                  itemToStringValue={(item) => {
                    return item.value
                  }}
                >
                  <SelectTrigger className="w-40" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {people.map((person) => (
                        <SelectItem key={person.value} value={person}>
                          {person.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>{item.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Example>
  )
}

function TableWithInput() {
  return (
    <Example title="با Input">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>محصول</TableHead>
            <TableHead>تعداد</TableHead>
            <TableHead>قیمت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">ماوس بی‌سیم</TableCell>
            <TableCell>
              <Input
                type="number"
                defaultValue="1"
                className="h-8 w-20"
                min="0"
              />
            </TableCell>
            <TableCell>۲۹٫۹۹ دلار</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">صفحه‌کلید مکانیکی</TableCell>
            <TableCell>
              <Input
                type="number"
                defaultValue="2"
                className="h-8 w-20"
                min="0"
              />
            </TableCell>
            <TableCell>۱۲۹٫۹۹ دلار</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">USB-C Hub</TableCell>
            <TableCell>
              <Input
                type="number"
                defaultValue="1"
                className="h-8 w-20"
                min="0"
              />
            </TableCell>
            <TableCell>۴۹٫۹۹ دلار</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Example>
  )
}
