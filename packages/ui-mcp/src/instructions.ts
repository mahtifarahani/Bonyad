export const INSTRUCTIONS = `@bonyad/ui is Bonyad's HeroUI-inspired shadcn UI kit for any language, RTL or LTR (UI SDK, ui-sdk-vega, Tabler icons) plus Bonyad additions.

Workflow (use these tools instead of reading node_modules):
1. Call ui_find_component with needs[] (up to 10) to find all screen elements in one batch.
2. Call ui_get_component with names[] (up to 10) to fetch compact APIs. Pass detail: "examples" only when needed.
3. Run ui_doctor on the app directory after edits.

App setup (once; ui_doctor checks it):
- One .css file (src/index.css) with @import "@bonyad/ui/styles.css"; and import './index.css' in main.tsx. Never import tailwindcss again.
- Language and direction are separate: <html lang="fa" dir="rtl"> with <DirectionProvider direction="rtl"> (@bonyad/ui/direction) and <LocaleProvider locale="fa-IR"> (@bonyad/ui/locale). Defaults to en-US, ltr; other languages pass strings. In Ravand, <RavandProvider locale="…"> mounts both.
- Dark mode: class "dark" on <html>.

UI SDK (NOT Radix or Base UI):
- Compose with render (e.g. render={<Link to="/orders" />}), NEVER asChild or nativeButton.
- Pass items ({ label, value }[] or string[]) on <Select items={items}> so SelectValue shows labels instead of raw values.

Ravand handoff:
- In Ravand forms, use field.<Name> from @bonyad/ravand/form and @bonyad/ravand-mcp for forms, tables, routes, layouts, and dialogs.

Core rules:
- One component per subpath (@bonyad/ui/<name>); no root import. Swap @/components/ui/<name> → @bonyad/ui/<name>.
- Class utilities: cn and tv from tailwind-variants (never cva, clsx, or @/lib/utils). Icons: @tabler/icons-react.
- Logical classes only (ms-/me-/ps-/pe-/start-/end-/text-start), never ml-/mr-/left-/right-/text-left.
- Theme tokens only (no hex or Tailwind palette classes). Button, Badge, Alert take color apart from variant (default, secondary, outline, ghost, link): <Badge variant="secondary" color="success">. Colours by meaning (light hex):
  - primary #0850d8: main action (save, confirm), links, active item.
  - success #057836: done/approved (paid, active), approve button beside reject.
  - warning #a55104: needs attention (waiting, low stock).
  - info #046e9e: neutral news or in progress (in transit, processing).
  - secondary #eef0f4: quiet button or badge with no meaning.
  - destructive #cd0522: error, delete, cancel, reject.
  Never colour alone: pair with text or an icon. Full tokens: ui_get_component "theme".
- Accessibility: name every repeated action button by its target (aria-label="Change status", never three "Change" buttons). When closing a dialog disables/removes its opener, move focus to a remaining element (heading, tab, next control) instead of body.
- Phones (<768px): every overlay (menu, select, combobox, popover, date picker, dialog, confirm, sheet) opens as a bottom drawer automatically — never swap for Drawer with useIsMobile.
- Prefer @bonyad/ui additions for dates, money, numbers, passwords, files. Components follow LocaleProvider (never DirectionProvider); default money unit is toman only in Persian. Format with useLocale() (@bonyad/ui/locale) or @bonyad/ui/lib/persian. In Persian UI, format every digit: \`\${formatNumber(65)} متری\`, toPersianDigits('۱۳:۳۰').`
