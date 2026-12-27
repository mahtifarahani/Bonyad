import Image from "next/image"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@bonyad/ui/item"
import { IconArchive } from "@tabler/icons-react"

export default function ItemExample() {
  return (
    <ExampleWrapper>
      <DefaultVariantItems />
      <OutlineVariantItems />
      <MutedVariantItems />
      <DefaultVariantItemsSmall />
      <OutlineVariantItemsSmall />
      <MutedVariantItemsSmall />
      <DefaultVariantItemsExtraSmall />
      <OutlineVariantItemsExtraSmall />
      <MutedVariantItemsExtraSmall />
      <DefaultLinkItems />
      <OutlineLinkItems />
      <MutedLinkItems />
      <DefaultItemGroup />
      <OutlineItemGroup />
      <MutedItemGroup />
      <ItemSeparatorExample />
      <ItemHeaderExamples />
      <ItemFooterExamples />
      <ItemHeaderAndFooterExamples />
      <DefaultVariantItemsWithImage />
      <OutlineVariantItemsWithImage />
      <OutlineVariantItemsWithImageSmall />
      <OutlineVariantItemsWithImageExtraSmall />
      <MutedVariantItemsWithImage />
    </ExampleWrapper>
  )
}

function DefaultVariantItems() {
  return (
    <Example title="Default">
      <Item>
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline">اقدام</Button>
        </ItemActions>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline">اقدام</Button>
        </ItemActions>
      </Item>
      <Item>
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item>
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function OutlineVariantItems() {
  return (
    <Example title="خطی">
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function MutedVariantItems() {
  return (
    <Example title="Muted">
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function DefaultVariantItemsSmall() {
  return (
    <Example title="کوچک">
      <Item size="sm">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item size="sm">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item size="sm">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item size="sm">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item size="sm">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function OutlineVariantItemsSmall() {
  return (
    <Example title="Outline - کوچک">
      <Item variant="outline" size="sm">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="outline" size="sm">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline" size="sm">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function MutedVariantItemsSmall() {
  return (
    <Example title="Muted - کوچک">
      <Item variant="muted" size="sm">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="muted" size="sm">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="sm">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted" size="sm">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="muted" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted" size="sm">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="sm">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function DefaultVariantItemsExtraSmall() {
  return (
    <Example title="خیلی کوچک">
      <Item size="xs">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item size="xs">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item size="xs">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item size="xs">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item size="xs">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function OutlineVariantItemsExtraSmall() {
  return (
    <Example title="Outline - خیلی کوچک">
      <Item variant="outline" size="xs">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="outline" size="xs">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="xs">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline" size="xs">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="outline" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="xs">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function MutedVariantItemsExtraSmall() {
  return (
    <Example title="Muted - خیلی کوچک">
      <Item variant="muted" size="xs">
        <ItemContent>
          <ItemTitle>فقط عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="muted" size="xs">
        <ItemContent>
          <ItemTitle>عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="xs">
        <ItemContent>
          <ItemTitle>عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این توضیحی است که زمینهٔ بیشتری می‌دهد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted" size="xs">
        <ItemContent>
          <ItemTitle>عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            این آیتم عنوان، توضیح و دکمهٔ اقدام دارد.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            اقدام
          </Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="muted" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + دکمه</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح</ItemTitle>
          <ItemDescription>
            این آیتم رسانه، عنوان و توضیح دارد.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted" size="xs">
        <ItemMedia variant="icon">
          <IconArchive
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>رسانه + عنوان + توضیح + دکمه</ItemTitle>
          <ItemDescription>
            آیتم کامل با همهٔ اجزا: رسانه، عنوان، توضیح و دکمه.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">اقدام</Button>
        </ItemActions>
      </Item>
      <Item variant="muted" size="xs">
        <ItemContent>
          <ItemTitle>چند اقدام</ItemTitle>
          <ItemDescription>
            آیتمی با چند دکمهٔ اقدام در بخش اقدام‌ها.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            انصراف
          </Button>
          <Button size="sm">تأیید</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function DefaultLinkItems() {
  return (
    <Example title="asChild">
      <ItemGroup role="group">
        <Item render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>Title Only (Link)</ItemTitle>
          </ItemContent>
        </Item>
        <Item render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>Title + Description (Link)</ItemTitle>
            <ItemDescription>
              آیتم قابل کلیک با عنوان و توضیح.
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item render={<a href="#" />}>
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Media + Title (Link)</ItemTitle>
          </ItemContent>
        </Item>
        <Item render={<a href="#" />}>
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Media + Title + Description (Link)</ItemTitle>
            <ItemDescription>
              آیتم پیوند کامل با رسانه، عنوان و توضیح.
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>With Actions (Link)</ItemTitle>
            <ItemDescription>
              آیتم پیوندی که دکمهٔ اقدام هم دارد.
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              اشتراک‌گذاری
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>
    </Example>
  )
}

function OutlineLinkItems() {
  return (
    <Example title="Outline - asChild">
      <ItemGroup role="group">
        <Item variant="outline" render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>Title Only (Link)</ItemTitle>
          </ItemContent>
        </Item>
        <Item variant="outline" render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>Title + Description (Link)</ItemTitle>
            <ItemDescription>
              آیتم قابل کلیک با عنوان و توضیح.
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="outline" render={<a href="#" />}>
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Media + Title (Link)</ItemTitle>
          </ItemContent>
        </Item>
        <Item variant="outline" render={<a href="#" />}>
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Media + Title + Description (Link)</ItemTitle>
            <ItemDescription>
              آیتم پیوند کامل با رسانه، عنوان و توضیح.
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="outline" render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>With Actions (Link)</ItemTitle>
            <ItemDescription>
              آیتم پیوندی که دکمهٔ اقدام هم دارد.
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              اشتراک‌گذاری
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>
    </Example>
  )
}

function MutedLinkItems() {
  return (
    <Example title="Muted - asChild">
      <ItemGroup role="group">
        <Item variant="muted" render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>Title Only (Link)</ItemTitle>
          </ItemContent>
        </Item>
        <Item variant="muted" render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>Title + Description (Link)</ItemTitle>
            <ItemDescription>
              آیتم قابل کلیک با عنوان و توضیح.
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="muted" render={<a href="#" />}>
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Media + Title (Link)</ItemTitle>
          </ItemContent>
        </Item>
        <Item variant="muted" render={<a href="#" />}>
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Media + Title + Description (Link)</ItemTitle>
            <ItemDescription>
              آیتم پیوند کامل با رسانه، عنوان و توضیح.
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="muted" render={<a href="#" />}>
          <ItemContent>
            <ItemTitle>With Actions (Link)</ItemTitle>
            <ItemDescription>
              آیتم پیوندی که دکمهٔ اقدام هم دارد.
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              اشتراک‌گذاری
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>
    </Example>
  )
}

function DefaultItemGroup() {
  return (
    <Example title="ItemGroup">
      <ItemGroup>
        <Item role="listitem">
          <ItemContent>
            <ItemTitle>آیتم ۱</ItemTitle>
            <ItemDescription>اولین آیتم گروه.</ItemDescription>
          </ItemContent>
        </Item>
        <Item role="listitem">
          <ItemContent>
            <ItemTitle>آیتم ۲</ItemTitle>
            <ItemDescription>دومین آیتم گروه.</ItemDescription>
          </ItemContent>
        </Item>
        <Item role="listitem">
          <ItemContent>
            <ItemTitle>آیتم ۳</ItemTitle>
            <ItemDescription>سومین آیتم گروه.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </Example>
  )
}

function OutlineItemGroup() {
  return (
    <Example title="Outline - ItemGroup">
      <ItemGroup>
        <Item role="listitem" variant="outline">
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>آیتم ۱</ItemTitle>
            <ItemDescription>اولین آیتم با آیکن.</ItemDescription>
          </ItemContent>
        </Item>
        <Item role="listitem" variant="outline">
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>آیتم ۲</ItemTitle>
            <ItemDescription>دومین آیتم با آیکن.</ItemDescription>
          </ItemContent>
        </Item>
        <Item role="listitem" variant="outline">
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>آیتم ۳</ItemTitle>
            <ItemDescription>سومین آیتم با آیکن.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </Example>
  )
}

function MutedItemGroup() {
  return (
    <Example title="Muted - ItemGroup">
      <ItemGroup>
        <Item role="listitem" variant="muted">
          <ItemContent>
            <ItemTitle>آیتم ۱</ItemTitle>
            <ItemDescription>اولین آیتم در گروه کم‌رنگ.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              اقدام
            </Button>
          </ItemActions>
        </Item>
        <Item role="listitem" variant="muted">
          <ItemContent>
            <ItemTitle>آیتم ۲</ItemTitle>
            <ItemDescription>دومین آیتم در گروه کم‌رنگ.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              اقدام
            </Button>
          </ItemActions>
        </Item>
        <Item role="listitem" variant="muted">
          <ItemContent>
            <ItemTitle>آیتم ۳</ItemTitle>
            <ItemDescription>سومین آیتم در گروه کم‌رنگ.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              اقدام
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>
    </Example>
  )
}

function ItemSeparatorExample() {
  return (
    <Example title="ItemSeparator">
      <ItemGroup role="group">
        <Item variant="outline">
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>صندوق ورودی</ItemTitle>
            <ItemDescription>همهٔ پیام‌های دریافتی را ببینید.</ItemDescription>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item variant="outline">
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>ارسال‌شده</ItemTitle>
            <ItemDescription>همهٔ پیام‌های ارسالی را ببینید.</ItemDescription>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item variant="outline">
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>پیش‌نویس‌ها</ItemTitle>
            <ItemDescription>همهٔ پیش‌نویس‌ها را ببینید.</ItemDescription>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item variant="outline">
          <ItemMedia variant="icon">
            <IconArchive
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>بایگانی</ItemTitle>
            <ItemDescription>پیام‌های بایگانی‌شده را ببینید.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </Example>
  )
}

function ItemHeaderExamples() {
  return (
    <Example title="ItemHeader">
      <Item>
        <ItemHeader>
          <span className="text-sm font-medium">سیستم طراحی</span>
        </ItemHeader>
        <ItemContent>
          <ItemTitle>کتابخانهٔ کامپوننت</ItemTitle>
          <ItemDescription>
            مجموعه‌ای کامل از کامپوننت‌های قابل استفادهٔ مجدد برای ساخت رابط‌های یکدست.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemHeader>
          <span className="text-sm font-medium">بازاریابی</span>
        </ItemHeader>
        <ItemContent>
          <ItemTitle>تحلیل کمپین</ItemTitle>
          <ItemDescription>
            شاخص‌های عملکرد و میزان تعامل را در همهٔ کانال‌های بازاریابی دنبال کنید.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemHeader>
          <span className="text-sm font-medium">مهندسی</span>
        </ItemHeader>
        <ItemContent>
          <ItemTitle>مستندات API</ItemTitle>
          <ItemDescription>
            راهنمای مرجع کامل همهٔ نشانی‌ها و روش‌های احراز هویت.
          </ItemDescription>
        </ItemContent>
      </Item>
    </Example>
  )
}

function ItemFooterExamples() {
  return (
    <Example title="ItemFooter">
      <Item>
        <ItemContent>
          <ItemTitle>گزارش فصل چهارم ۲۰۲۴</ItemTitle>
          <ItemDescription>
            نمای مالی فصل چهارم شامل درآمد، هزینه‌ها و شاخص‌های رشد.
          </ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-sm text-muted-foreground">
            آخرین به‌روزرسانی ۲ ساعت پیش
          </span>
        </ItemFooter>
      </Item>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>یافته‌های پژوهش کاربری</ItemTitle>
          <ItemDescription>
            یافته‌های مصاحبه و نظرسنجی با بیش از ۵۰ کاربر از گروه‌های مختلف.
          </ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-sm text-muted-foreground">
            ساختهٔ سارا چمنی
          </span>
        </ItemFooter>
      </Item>
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>نقشهٔ راه محصول</ItemTitle>
          <ItemDescription>
            امکانات و بهبودهای برنامه‌ریزی‌شده برای سه ماه آینده.
          </ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-sm text-muted-foreground">۱۲ دیدگاه</span>
        </ItemFooter>
      </Item>
    </Example>
  )
}

function ItemHeaderAndFooterExamples() {
  return (
    <Example title="ItemHeader + ItemFooter">
      <Item>
        <ItemHeader>
          <span className="text-sm font-medium">پروژهٔ تیمی</span>
        </ItemHeader>
        <ItemContent>
          <ItemTitle>بازطراحی وب‌سایت</ItemTitle>
          <ItemDescription>
            بازسازی کامل وب‌سایت شرکت با اصول طراحی مدرن و تجربهٔ کاربری بهتر.
          </ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-sm text-muted-foreground">
            ۵ دقیقه پیش به‌روز شد
          </span>
        </ItemFooter>
      </Item>
      <Item variant="outline">
        <ItemHeader>
          <span className="text-sm font-medium">کار مشتری</span>
        </ItemHeader>
        <ItemContent>
          <ItemTitle>توسعهٔ اپلیکیشن موبایل</ItemTitle>
          <ItemDescription>
            ساخت یک اپلیکیشن موبایل چندسکویی برای iOS و Android با React Native.
          </ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-sm text-muted-foreground">
            وضعیت: در حال انجام
          </span>
        </ItemFooter>
      </Item>
      <Item variant="muted">
        <ItemHeader>
          <span className="text-sm font-medium">مستندات</span>
        </ItemHeader>
        <ItemContent>
          <ItemTitle>راهنمای اتصال به API</ItemTitle>
          <ItemDescription>
            راهنمای گام‌به‌گام اتصال به APIهای دیگر، با احراز هویت و مدیریت خطا.
          </ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-sm text-muted-foreground">
            دسته: فنی • ۳ پیوست
          </span>
        </ItemFooter>
      </Item>
    </Example>
  )
}

function DefaultVariantItemsWithImage() {
  return (
    <Example title="Default - تصویر ItemMedia">
      <Item>
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Project"
            alt="پروژه"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>داشبورد پروژه</ItemTitle>
          <ItemDescription>
            نمای کلی تنظیمات و پیکربندی پروژه.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Document"
            alt="سند"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>سند</ItemTitle>
          <ItemDescription>سندی که فراداده‌اش نمایش داده شده است.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            نمایش
          </Button>
        </ItemActions>
      </Item>
      <Item>
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/File"
            alt="فایل"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>پیوست فایل</ItemTitle>
          <ItemDescription>
            فایل کامل با تصویر، عنوان، توضیح و دکمهٔ اقدام.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">دریافت</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function OutlineVariantItemsWithImage() {
  return (
    <Example title="Outline - تصویر ItemMedia">
      <Item variant="outline">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Project"
            alt="پروژه"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>داشبورد پروژه</ItemTitle>
          <ItemDescription>
            نمای کلی تنظیمات و پیکربندی پروژه.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Document"
            alt="سند"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>سند</ItemTitle>
          <ItemDescription>سندی که فراداده‌اش نمایش داده شده است.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            نمایش
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/File"
            alt="فایل"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>پیوست فایل</ItemTitle>
          <ItemDescription>
            فایل کامل با تصویر، عنوان، توضیح و دکمهٔ اقدام.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">دریافت</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function OutlineVariantItemsWithImageSmall() {
  return (
    <Example title="Outline - تصویر ItemMedia - کوچک">
      <Item variant="outline" size="sm">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Project"
            alt="پروژه"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>داشبورد پروژه</ItemTitle>
          <ItemDescription>
            نمای کلی تنظیمات و پیکربندی پروژه.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Document"
            alt="سند"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>سند</ItemTitle>
          <ItemDescription>سندی که فراداده‌اش نمایش داده شده است.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            نمایش
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/File"
            alt="فایل"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>پیوست فایل</ItemTitle>
          <ItemDescription>
            فایل کامل با تصویر، عنوان، توضیح و دکمهٔ اقدام.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">دریافت</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function OutlineVariantItemsWithImageExtraSmall() {
  return (
    <Example title="Outline - تصویر ItemMedia - خیلی کوچک">
      <Item variant="outline" size="xs">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Project"
            alt="پروژه"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>داشبورد پروژه</ItemTitle>
        </ItemContent>
      </Item>
      <Item variant="outline" size="xs">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Document"
            alt="سند"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>سند</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            نمایش
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="xs">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/File"
            alt="فایل"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>پیوست فایل</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button size="sm">دریافت</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}

function MutedVariantItemsWithImage() {
  return (
    <Example title="Muted - تصویر ItemMedia">
      <Item variant="muted">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Project"
            alt="پروژه"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>داشبورد پروژه</ItemTitle>
          <ItemDescription>
            نمای کلی تنظیمات و پیکربندی پروژه.
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/Document"
            alt="سند"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>سند</ItemTitle>
          <ItemDescription>سندی که فراداده‌اش نمایش داده شده است.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            نمایش
          </Button>
        </ItemActions>
      </Item>
      <Item variant="muted">
        <ItemMedia variant="image">
          <Image
            src="https://avatar.vercel.sh/File"
            alt="فایل"
            width={40}
            height={40}
            className="object-cover grayscale"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>پیوست فایل</ItemTitle>
          <ItemDescription>
            فایل کامل با تصویر، عنوان، توضیح و دکمهٔ اقدام.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">دریافت</Button>
        </ItemActions>
      </Item>
    </Example>
  )
}
