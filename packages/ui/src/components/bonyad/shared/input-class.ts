/**
 * The look of shadcn's `Input`, for a text field that is a part of another UI SDK component. Rendering
 * `Input` there would make it a second field to the agent bridge. A test keeps the two the same.
 */
export const INPUT_CLASS =
  'h-10 w-full min-w-0 rounded-md border border-input bg-(--field-surface) px-3.5 py-1 text-base shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:border-(--input-hover) file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground placeholder-shown:text-ellipsis focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40'

/** The same for shadcn's `InputGroupInput`, over `INPUT_CLASS`. */
export const INPUT_GROUP_INPUT_CLASS =
  'flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent'
