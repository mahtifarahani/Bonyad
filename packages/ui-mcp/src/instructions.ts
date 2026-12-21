export const INSTRUCTIONS = `@bonyad/ui is Bonyad's bilingual (RTL & LTR) HeroUI-inspired shadcn UI kit (Base UI, base-vega, Tabler icons) plus Persian additions.
Use these tools instead of reading node_modules:
- ui_find_component for each element of a screen (once per element), then ui_get_component for its import, parts, variants and example.
- Any shadcn example works after one change: @/components/ui/<name> → @bonyad/ui/<name>. cn/tv come from tailwind-variants.
- Persian needs (dates, money, numbers, passwords, files) have dedicated components: prefer them.
- ui_doctor checks an app's setup (stylesheet, direction, providers, imports) after you change it.
Rules: no root import, no hex colours or success/warning tokens (use Badge variants), logical classes only (ms-/me-/start-/end-).`
