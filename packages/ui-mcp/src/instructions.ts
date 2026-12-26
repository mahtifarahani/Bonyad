export const INSTRUCTIONS = `@bonyad/ui is Bonyad's HeroUI-inspired shadcn UI kit for any language, RTL or LTR (Base UI, base-vega, Tabler icons) plus Bonyad additions.

Workflow (use these tools instead of reading node_modules):
1. Call ui_find_component with needs[] (up to 10) to find all screen elements in one batch (components + locale/persian/theme helpers).
2. Call ui_get_component with names[] (up to 10) to fetch their compact APIs in one batch. Pass detail: "examples" (or example: "<section>") only when you need additional patterns.
3. Run ui_doctor on the app directory after making edits.

App setup (once; ui_doctor checks it):
- A .css file (src/index.css) with the one line @import "@bonyad/ui/styles.css"; and import './index.css' in the entry (main.tsx). Don't import the package's stylesheet from a .ts/.tsx file, and don't import tailwindcss again.
- Language and direction are set apart: <html lang="fa" dir="rtl"> with <DirectionProvider direction="rtl"> (@bonyad/ui/direction) and <LocaleProvider locale="fa-IR"> (@bonyad/ui/locale). Default without LocaleProvider is en-US, ltr; Persian and English texts are built in, other languages pass strings. In Ravand, <RavandProvider locale="…"> mounts both and picks dir from the locale.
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
- RTL & LTR: logical classes only (ms-/me-/ps-/pe-/start-/end-/text-start), never ml-/mr-/left-/right-/text-left.
- Theme tokens only: no hex colours or Tailwind palette classes in code. Button, Badge and Alert take the colour in color, apart from the shape in variant (default solid, secondary soft, outline, ghost, link): <Badge variant="secondary" color="success">, <Button color="success">. Elsewhere use the class (text-success). Colours by meaning, with the light hex so you know the colour:
  - primary #0850d8: the main action (save, confirm), links, the active item.
  - success #057836: done or approved (paid, delivered, active), an approve button beside a reject one.
  - warning #a55104: needs attention, not failed (waiting, low stock, near a deadline).
  - info #046e9e: neutral news or in progress (in transit, processing).
  - secondary #eef0f4: a quiet button or badge with no meaning.
  - destructive #cd0522: an error, or delete, cancel, reject.
  Never decoration, and never colour alone: add a word or an icon. Dark values and recipes: ui_get_component "theme".
- On phones (below 768px) every overlay (menu, select, combobox, popover, date picker, dialog, confirm, sheet) opens as a drawer at the bottom by itself. Use the normal components; never swap them for Drawer with useIsMobile, and never position an overlay by hand.
- Dates, money, numbers, passwords, files: prefer the dedicated @bonyad/ui additions, @bonyad/ui/locale (useLocale), @bonyad/ui/lib/locale, and @bonyad/ui/lib/persian (Persian-only extras like numberToWords).
- Dates, digits, currency and default texts follow LocaleProvider (never DirectionProvider). Values stay machine-friendly (number, ISO date). Default money unit is toman only in Persian; else currency or unit.
- In a Persian UI no Latin digit goes inside Persian text: numbers through formatNumber (\`\${formatNumber(65)} متری\`), times and codes through toPersianDigits ('۱۳:۳۰'), also in labels, options and mock data shown as they are. Outside Persian, use useLocale()'s formatters (formatNumber, formatMoney, formatDate, formatRelative, formatDigits).`
