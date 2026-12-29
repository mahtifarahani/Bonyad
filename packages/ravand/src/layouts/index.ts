'use client'

// @bonyad/ravand/layouts — panel shell and page chrome, driven by route staticData.
export {
  CommandPalette,
  type CommandPaletteProps,
} from './CommandPalette/CommandPalette'
export {
  CreateButton,
  type CreateButtonProps,
} from './CreateButton/CreateButton'
export {
  MainLayout,
  type MainLayoutBottomNavOptions,
  type MainLayoutProps,
} from './MainLayout/MainLayout'
export {
  MainLayoutError,
  type MainLayoutErrorProps,
} from './MainLayoutError/MainLayoutError'
export { PageLayout, type PageLayoutProps } from './PageLayout/PageLayout'
export {
  clearRememberedLists,
  readRememberedList,
  saveRememberedList,
  useRememberList,
} from './RecordPager/listMemory'
export {
  RecordPager,
  type RecordPagerItem,
  type RecordPagerProps,
  useRecordPager,
  type UseRecordPagerOptions,
  type UseRecordPagerResult,
} from './RecordPager/RecordPager'
export {
  TabLayout,
  type TabLayoutItem,
  type TabLayoutProps,
} from './TabLayout/TabLayout'
