import { toast } from "sonner"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import { Toaster } from "@bonyad/ui/sonner"

export default function SonnerExample() {
  return (
    <ExampleWrapper>
      <Toaster />
      <SonnerBasic />
      <SonnerWithDescription />
    </ExampleWrapper>
  )
}

function SonnerBasic() {
  return (
    <Example title="پایه" className="items-center justify-center">
      <Button
        onClick={() => toast("رویداد ساخته شد")}
        variant="outline"
        className="w-fit"
      >
        نمایش Toast
      </Button>
    </Example>
  )
}

function SonnerWithDescription() {
  return (
    <Example title="با توضیح" className="items-center justify-center">
      <Button
        onClick={() =>
          toast("رویداد ساخته شد", {
            description: "دوشنبه ۳ ژانویه، ساعت ۱۸:۰۰",
          })
        }
        variant="outline"
        className="w-fit"
      >
        نمایش Toast
      </Button>
    </Example>
  )
}
