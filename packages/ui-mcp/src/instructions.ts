export const INSTRUCTIONS = `@bonyad/ui is Bonyad's bilingual (RTL & LTR) HeroUI-inspired shadcn UI kit (Base UI, base-vega, Tabler icons) plus Persian additions.

Workflow (use these tools instead of reading node_modules):
1. Call ui_find_component with needs[] (up to 10) to find all screen elements in one batch (components + persian/theme helpers).
2. Call ui_get_component with names[] (up to 10) to fetch their compact APIs in one batch. Pass detail: "examples" (or example: "<section>") only when you need additional patterns.
3. Run ui_doctor on the app directory after making edits.

App setup (once; ui_doctor checks it):
- A .css file (src/index.css) with the one line @import "@bonyad/ui/styles.css"; and import './index.css' in the entry (main.tsx). Don't import the package's stylesheet from a .ts/.tsx file, and don't import tailwindcss again.
- <html lang="fa" dir="rtl"> or <html lang="en" dir="ltr">, and the same direction around the app: <DirectionProvider direction="rtl"> or <DirectionProvider direction="ltr"> from @bonyad/ui/direction.
- Dark mode is the class "dark" on <html>.

IMPORTANT — Base UI (NOT Radix):
- Use the render prop (e.g. render={<Link to="/orders" />}), NEVER asChild.
- Pass nativeButton={false} when rendering a non-button trigger element.

Ravand handoff:
- In a Ravand app, form fields use field.<Name> from @bonyad/ravand/form. Use @bonyad/ravand-mcp for forms, tables, routes, layouts, and dialogs.

Core rules:
- Import one component per subpath (@bonyad/ui/<name>); there is no root import. Any shadcn example works after swapping @/components/ui/<name> → @bonyad/ui/<name>.
- Class utilities: cn and tv from tailwind-variants (never cva, clsx, or @/lib/utils).
- Icons: Tabler (@tabler/icons-react), never lucide-react.
- Bilingual RTL/LTR: logical classes only (ms-/me-/ps-/pe-/start-/end-/text-start), never ml-/mr-/left-/right-/text-left.
- Theme tokens only: no hex colours or Tailwind palette classes in code. Button, Badge and Alert take the colour in color, apart from the shape in variant (default solid, secondary soft, outline, ghost, link): <Badge variant="secondary" color="success">, <Button color="success">. Elsewhere use the class (text-success). Colours by meaning, with the light hex so you know the colour:
  - primary #0850d8: the main action (save, confirm), links, the active item.
  - success #007742: done or approved (paid, delivered, active), an approve button beside a reject one.
  - warning #925600: needs attention, not failed (waiting, low stock, near a deadline).
  - info #006e8c: neutral news or in progress (in transit, processing).
  - secondary #eef0f4: a quiet button or badge with no meaning.
  - destructive #c91927: an error, or delete, cancel, reject.
  Never decoration, and never colour alone: add a word or an icon. Dark values and recipes: ui_get_component "theme".
- Persian needs (dates, money, numbers, passwords, files): prefer the dedicated @bonyad/ui Persian additions and @bonyad/ui/lib/persian helpers.
- Dates, digits and default texts follow DirectionProvider: Jalali and Persian digits in RTL, Gregorian and Latin digits in LTR. Values never change (number, ISO date). Exception: NumberInput and MoneyInput show Latin digits in both; in a Persian UI give them locale="fa-IR".
- In a Persian UI no Latin digit goes inside Persian text: numbers through formatNumber (\`\${formatNumber(65)} متری\`), times and codes through toPersianDigits ('۱۳:۳۰'), also in labels, options and mock data shown as they are.`
