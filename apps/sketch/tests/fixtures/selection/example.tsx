import { showConfirm, showModal } from '@bonyad/ravand/dialog'
import { Form, useAppForm } from '@bonyad/ravand/form'
import { TabLayout } from '@bonyad/ravand/layouts'
import { useAppTable } from '@bonyad/ravand/table'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import { IconEdit } from '@tabler/icons-react'
import { createRoute } from '@tanstack/react-router'
import { useState } from 'react'

import { MiniPanel, panelRoute } from '../../preview/mini-panel'
import { columns } from './files/columns'
import { rows } from './files/mock-api'
import { NoteModal } from './files/NoteModal'

function SummaryCard({ title }: { title: string }) {
  return (
    <Card>
      <CardContent>{title}</CardContent>
    </Card>
  )
}

function SelectionPage() {
  const [counter, setCounter] = useState(0)
  const [savedName, setSavedName] = useState('')
  const form = useAppForm({ defaultValues: { name: '', description: '' } })
  const table = useAppTable({ columns, data: rows, getRowId: (row) => row.id })

  return (
    <Card>
      <CardHeader>
        <CardTitle>لیست یادداشت‌ها</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Button onClick={() => showModal(NoteModal)}>افزودن یادداشت</Button>
          <Button
            variant="outline"
            onClick={() => showConfirm({ title: 'حذف شود؟' })}
          >
            حذف یادداشت
          </Button>
          <Button
            data-test="counter"
            variant="outline"
            onClick={() => setCounter((value) => value + 1)}
          >
            افزایش شمارنده
          </Button>
          <span data-test="counter-value">{counter}</span>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="ویرایش یادداشت"
                />
              }
            >
              <IconEdit />
            </TooltipTrigger>
            <TooltipContent>ویرایش یادداشت</TooltipContent>
          </Tooltip>
          <Badge variant="secondary">برچسب مستقل</Badge>
        </div>
        <Form form={form}>
          <div className="grid gap-4 sm:grid-cols-2">
            <form.AppField name="name">
              {(field) => <field.Input label="نام" />}
            </form.AppField>
            <form.AppField name="description">
              {(field) => <field.Input label="توضیحات" />}
            </form.AppField>
          </div>
        </Form>
        <div className="flex items-center gap-2">
          <Button
            data-test="read-form"
            variant="outline"
            onClick={() => setSavedName(form.getFieldValue('name'))}
          >
            خواندن نام
          </Button>
          <span data-test="form-value">{savedName}</span>
        </div>
        <table.AppTable>
          <table.DataTable />
        </table.AppTable>
        <div className="grid grid-cols-2 gap-4">
          <SummaryCard title="کارت نخست" />
          <SummaryCard title="کارت دوم" />
        </div>
        {/* prettier-ignore */}
        <p data-test='wrapped-text'>
          این متن در دو خط
          نوشته شده است
        </p>
        <p data-test="entity-text">نام &amp; توضیحات</p>
      </CardContent>
    </Card>
  )
}

// This fixture exercises TabLayout over two tab routes rendering the same page.
const selection = createRoute({
  getParentRoute: () => panelRoute,
  path: '/selection',
  staticData: { title: 'مدیریت یادداشت‌ها', menu: {} },
  component: () => <TabLayout />,
})
const routes = [
  selection.addChildren([
    createRoute({
      getParentRoute: () => selection,
      path: '/first',
      staticData: { title: 'یادداشت‌ها', tab: { order: 1 } },
      component: SelectionPage,
    }),
    createRoute({
      getParentRoute: () => selection,
      path: '/second',
      staticData: { title: 'بایگانی', tab: { order: 2 } },
      component: SelectionPage,
    }),
  ]),
]

export default function PreviewScreen() {
  return <MiniPanel routes={routes} start="/selection/first" />
}
