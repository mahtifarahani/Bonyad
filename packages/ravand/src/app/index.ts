'use client'

// @bonyad/ravand/app — one-time panel setup.
export {
  createQueryClient,
  type CreateQueryClientOptions,
  type RavandMutationMeta,
} from './createQueryClient/createQueryClient'
export {
  defaultErrors,
  type ErrorsAdapter,
  ErrorsContext,
  isErrorHandled,
  markErrorHandled,
  useErrors,
} from './errors'
export { HotkeyKbd, type HotkeyKbdProps } from './HotkeyKbd/HotkeyKbd'
export { outsideOverlay, ravandHotkeys } from './hotkeys'
export {
  RavandProvider,
  type RavandProviderProps,
} from './RavandProvider/RavandProvider'
export {
  createRavandStrings,
  enRavandStrings,
  faRavandStrings,
  type RavandDateValue,
  type RavandStrings,
  RavandStringsContext,
} from './strings'
export { ThemeToggle, type ThemeToggleProps } from './ThemeToggle/ThemeToggle'
export { useRavandStrings } from './useRavandStrings/useRavandStrings'
export { type Shortcut, useShortcuts } from './useShortcuts/useShortcuts'
export {
  type RavandTheme,
  type ThemeConfig,
  type ThemeTransitionOrigin,
  transitionTheme,
  useTheme,
} from './useTheme/useTheme'
