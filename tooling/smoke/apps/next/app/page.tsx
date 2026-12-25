// A server component on purpose: nothing here says "use client".
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@bonyad/ui/breadcrumb'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { ButtonGroup, ButtonGroupText } from '@bonyad/ui/button-group'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { DatePicker } from '@bonyad/ui/date-picker'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { FileDropzone } from '@bonyad/ui/file-dropzone'
import { Input } from '@bonyad/ui/input'
import { Item, ItemContent, ItemTitle } from '@bonyad/ui/item'
import { formatDate } from '@bonyad/ui/lib/persian'
import { MoneyInput } from '@bonyad/ui/money-input'
import { NumberStepper } from '@bonyad/ui/number-stepper'
import {
  Pagination,
  PaginationContent,
  PaginationLink,
} from '@bonyad/ui/pagination'
import { Progress } from '@bonyad/ui/progress'
import { Separator } from '@bonyad/ui/separator'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Spinner } from '@bonyad/ui/spinner'
import { Switch } from '@bonyad/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import { Toggle } from '@bonyad/ui/toggle'

export default function Page() {
  return (
    <main>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Order</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Card>
        <CardHeader>
          <CardTitle render={<h1 />}>
            Order {formatDate('2026-12-01')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Badge variant="secondary" color="success">
            Paid
          </Badge>
          <Alert color="info">
            <AlertTitle>Note</AlertTitle>
            <AlertDescription>Sent today.</AlertDescription>
          </Alert>
          <Button>Save</Button>
          <a className={buttonVariants({ variant: 'outline' })} href="/orders">
            Orders
          </a>
          <Button nativeButton={false} render={<a href="/help" />}>
            Help
          </Button>
          <ButtonGroup>
            <Button variant="outline">One</Button>
            <ButtonGroupText>Two</ButtonGroupText>
          </ButtonGroup>
          <Toggle aria-label="Bold">B</Toggle>
        </CardContent>
      </Card>
      <Dialog>
        <DialogTrigger render={<Button />}>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Order</DialogTitle>
        </DialogContent>
      </Dialog>
      <Field>
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input id="name" />
      </Field>
      <Field>
        <FieldLabel htmlFor="total">Total</FieldLabel>
        <MoneyInput id="total" />
      </Field>
      <Field>
        <FieldLabel htmlFor="due">Due date</FieldLabel>
        <DatePicker id="due" />
      </Field>
      <NumberStepper aria-label="Quantity" defaultValue={1} />
      <FileDropzone />
      <Switch aria-label="Active" />
      <Progress value={40} aria-label="Done" />
      <Separator />
      <Skeleton className="h-4 w-24" />
      <Spinner />
      <Avatar>
        <AvatarFallback>AB</AvatarFallback>
      </Avatar>
      <Item>
        <ItemContent>
          <ItemTitle>Item</ItemTitle>
        </ItemContent>
      </Item>
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">First</TabsContent>
        <TabsContent value="b">Second</TabsContent>
      </Tabs>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Pagination>
        <PaginationContent>
          <PaginationLink href="?page=1" isActive>
            1
          </PaginationLink>
        </PaginationContent>
      </Pagination>
    </main>
  )
}
