import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@bonyad/ui/alert-dialog"
import { Button } from "@bonyad/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@bonyad/ui/dialog"
import { IconBluetooth, IconTrash } from "@tabler/icons-react"

export default function AlertDialogExample() {
  return (
    <ExampleWrapper>
      <AlertDialogBasic />
      <AlertDialogSmall />
      <AlertDialogWithMedia />
      <AlertDialogSmallWithMedia />
      <AlertDialogDestructive />
      <AlertDialogInDialog />
    </ExampleWrapper>
  )
}

function AlertDialogBasic() {
  return (
    <Example title="پایه" className="items-center">
      <AlertDialog>
        <AlertDialogTrigger
          render={<Button variant="outline">Default</Button>}
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>کاملاً مطمئن هستید؟</AlertDialogTitle>
            <AlertDialogDescription>
              این کار برگشت‌پذیر نیست. حساب شما برای همیشه حذف و داده‌هایتان از سرورهای ما پاک می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction>ادامه</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Example>
  )
}

function AlertDialogSmall() {
  return (
    <Example title="کوچک" className="items-center">
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline">کوچک</Button>} />
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>اجازهٔ اتصال به لوازم جانبی داده شود؟</AlertDialogTitle>
            <AlertDialogDescription>
              اجازه می‌دهید لوازم جانبی USB به این دستگاه وصل شود؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>اجازه نده</AlertDialogCancel>
            <AlertDialogAction>اجازه دادن</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Example>
  )
}

function AlertDialogWithMedia() {
  return (
    <Example title="با رسانه" className="items-center">
      <AlertDialog>
        <AlertDialogTrigger
          render={<Button variant="outline">Default (Media)</Button>}
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <IconBluetooth
              />
            </AlertDialogMedia>
            <AlertDialogTitle>کاملاً مطمئن هستید؟</AlertDialogTitle>
            <AlertDialogDescription>
              حساب شما برای همیشه حذف و داده‌هایتان از سرورهای ما پاک می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction>ادامه</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Example>
  )
}

function AlertDialogSmallWithMedia() {
  return (
    <Example title="کوچک با رسانه" className="items-center">
      <AlertDialog>
        <AlertDialogTrigger
          render={<Button variant="outline">Small (Media)</Button>}
        />

        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia>
              <IconBluetooth
              />
            </AlertDialogMedia>
            <AlertDialogTitle>اجازهٔ اتصال به لوازم جانبی داده شود؟</AlertDialogTitle>
            <AlertDialogDescription>
              اجازه می‌دهید لوازم جانبی USB به این دستگاه وصل شود؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>اجازه نده</AlertDialogCancel>
            <AlertDialogAction>اجازه دادن</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Example>
  )
}

function AlertDialogDestructive() {
  return (
    <Example title="Destructive" className="items-center">
      <AlertDialog>
        <AlertDialogTrigger
          render={<Button variant="destructive">حذف گفتگو</Button>}
        />
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
              <IconTrash
              />
            </AlertDialogMedia>
            <AlertDialogTitle>گفتگو حذف شود؟</AlertDialogTitle>
            <AlertDialogDescription>
              این گفتگو برای همیشه حذف می‌شود. ببینید:{" "}
              <a href="#">تنظیمات</a> هر خاطره‌ای که در این گفتگو ذخیره شده حذف می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost">انصراف</AlertDialogCancel>
            <AlertDialogAction variant="destructive">حذف</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Example>
  )
}

function AlertDialogInDialog() {
  return (
    <Example title="در Dialog" className="items-center">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          باز کردن Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>نمونهٔ Alert Dialog</DialogTitle>
            <DialogDescription>
              برای باز کردن پنجرهٔ هشدار، دکمهٔ زیر را بزنید.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <AlertDialog>
              <AlertDialogTrigger render={<Button />}>
                باز کردن Alert Dialog
              </AlertDialogTrigger>
              <AlertDialogContent size="sm">
                <AlertDialogHeader>
                  <AlertDialogTitle>کاملاً مطمئن هستید؟</AlertDialogTitle>
                  <AlertDialogDescription>
                    این کار برگشت‌پذیر نیست. حساب شما برای همیشه حذف و داده‌هایتان از سرورهای ما پاک می‌شود.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>انصراف</AlertDialogCancel>
                  <AlertDialogAction>ادامه</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Example>
  )
}
