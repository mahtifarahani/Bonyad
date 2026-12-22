export const INSTRUCTIONS = `@bonyad/ui is Bonyad's bilingual (RTL & LTR) HeroUI-inspired shadcn UI kit (Base UI, base-vega, Tabler icons) plus Persian additions.

Workflow (use these tools instead of reading node_modules):
1. Call ui_find_component with needs[] (up to 10) to find all screen elements in one batch (components + persian/theme helpers).
2. Call ui_get_component with names[] (up to 10) to fetch their compact APIs in one batch. Pass detail: "examples" (or example: "<section>") only when you need additional patterns.
3. Run ui_doctor on the app directory after making edits.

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
- Theme tokens only: no hex colours, Tailwind palette classes, or status tokens (use Badge variants).
- Persian needs (dates, money, numbers, passwords, files): prefer the dedicated @bonyad/ui Persian additions and @bonyad/ui/lib/persian helpers.
- Dates, digits and default texts follow DirectionProvider: Jalali and Persian digits in RTL, Gregorian and Latin digits in LTR. Values never change (number, ISO date).
- In a Persian UI no Latin digit goes inside Persian text: numbers through formatNumber (\`\${formatNumber(65)} متری\`), times and codes through toPersianDigits ('۱۳:۳۰'), also in labels, options and mock data shown as they are.`
