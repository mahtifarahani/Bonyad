import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@bonyad/ui/pagination'
import { useLocale } from '@bonyad/ui/locale'
import type { Meta } from '@storybook/react-vite'

import { number, playground } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Pagination', tags: ['no-screenshot'] } satisfies Meta

export default meta

function Pages({ page, pages }: { page: number; pages: number }) {
  const { formatNumber } = useLocale()
  return (
    <Pagination aria-label="صفحه‌ها">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" />
        </PaginationItem>
        {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
          <PaginationItem key={item}>
            <PaginationLink href="#" isActive={item === page}>
              {formatNumber(item)}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href="#" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export const Playground = playground(
  {
    page: number(2, 'صفحهٔ فعلی', { min: 1, max: 9 }),
    pages: number(5, 'تعداد صفحه‌ها', { min: 1, max: 9 }),
  },
  Pages,
)
