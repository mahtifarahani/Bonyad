'use client'

import { createContext } from 'react'

/**
 * Where `FormActions` renders. `undefined` (the default) means "in place"; a frame that has its
 * own footer, like `FormDialog`, provides its footer element (`null` until it has mounted).
 * Lives in `dialog` so frames can provide it without importing `form`; `form` re-exports it.
 *
 * @example
 * // a custom frame with its own footer
 * const [footer, setFooter] = useState<HTMLElement | null>(null)
 * <FormActionsTarget value={footer}>
 *   <SheetBody>{children}</SheetBody>
 *   <SheetFooter><span ref={setFooter} className="contents" /></SheetFooter>
 * </FormActionsTarget>
 */
export const FormActionsTarget = createContext<HTMLElement | null | undefined>(
  undefined,
)
