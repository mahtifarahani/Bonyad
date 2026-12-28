/**
 * The look of shadcn's `Input`, for a text field that is a part of another UI SDK component. Rendering
 * `Input` there would make it a second field to the agent bridge. A test keeps the two the same.
 */
export const INPUT_CLASS =
  "h-8 w-full min-w-0 bg-background px-2.5 py-1 text-body-s font-regular text-foreground inset-ring inset-ring-input transition-[color,box-shadow] outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-body-s file:font-strong file:text-foreground placeholder:text-muted-foreground focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-shadow-color-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground disabled:inset-ring-disabled-border disabled:placeholder:text-disabled-foreground aria-invalid:inset-ring-input-invalid aria-invalid:ring-3 aria-invalid:ring-shadow-color-error rounded-lg"

/** The same for shadcn's `InputGroupInput`, over `INPUT_CLASS`. */
export const INPUT_GROUP_INPUT_CLASS =
  "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 inset-ring-0 focus-visible:ring-0 focus-visible:inset-ring-0 disabled:bg-transparent disabled:inset-ring-0 aria-invalid:ring-0 aria-invalid:inset-ring-0"
