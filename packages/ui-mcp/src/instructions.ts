export const INSTRUCTIONS = `@bonyad/ui is Bonyad's shadcn UI kit for any language, RTL or LTR: shadcn's names and props on UI SDK, Tabler icons, and Bonyad's additions (dates, money, numbers, files, charts, and more).

Order of work (instead of reading node_modules):
1. ui_find_component({ needs: [...] }) with up to 10 needs in any words. It says when there is no such component and what to build it from, and when it is not sure: don't treat a guess as an answer.
2. ui_get_component({ names: [...] }) with up to 10 names for imports, props and an example. Never guess a prop. More patterns: detail: "examples". It also takes any export or type an answer mentions. A long answer stops at a whole component and ends with the exact call for the rest: make it.
3. ui_doctor on the app's folder after editing.
In a Ravand app, forms (field.<Name>), tables, routes, page layouts and confirms come from the bonyad-ravand server (@bonyad/ravand-mcp): ravand_find first. If you don't have its tools, that server did not start: stop and tell the user before you build.

App setup (once; ui_doctor checks it):
- One .css file (src/index.css) with @import "@bonyad/ui/styles.css"; and import './index.css' in the entry. Don't import tailwindcss again, or the package's stylesheet from a .ts/.tsx file.
- <html lang="fa" dir="rtl">, <DirectionProvider direction="rtl"> (@bonyad/ui/direction) and <LocaleProvider locale="fa-IR"> (@bonyad/ui/locale). Without them: en-US, ltr. Languages other than English and Persian pass strings. In Ravand, <RavandProvider locale="…"> does both.
- Dark mode is the class "dark" on <html>.

Rules:
- One import per component: @bonyad/ui/<name>. There is no root import. A shadcn example works with @/components/ui/<name> changed to @bonyad/ui/<name>.
- The render prop, never asChild: <Button render={<Link to="/orders" />}>. There is no nativeButton prop. It is not Radix or Base UI.
- <Select items={items}> ({ value, label }[] or string[]) makes SelectValue show the label, not the value.
- cn and tv come from tailwind-variants (never cva, clsx or @/lib/utils). Icons come from @tabler/icons-react (never lucide-react); ui_doctor lists the names that don't exist.
- Logical classes only (ms-, me-, ps-, pe-, start-, end-, text-start), never ml-, mr-, left-, right-, text-left.
- No hex colours and no Tailwind palette classes. Button, Badge and Alert take a colour by meaning in color, and a shape in variant: <Badge variant="secondary" color="success">. Elsewhere use the class (text-success). Always with a word or an icon too:
  - primary #0850d8: the main action, links, the active item.
  - success #057836: done, paid, approved.
  - warning #a55104: needs attention, not failed.
  - info #046e9e: in progress, neutral news.
  - secondary #eef0f4: no meaning.
  - destructive #cd0522: an error, delete, reject.
  Dark values and recipes: ui_get_component({ name: "theme" }).
- On a phone every menu, select, date picker, dialog and sheet becomes a bottom drawer by itself. Use the normal components: don't swap them with useIsMobile or position them by hand.
- Buttons that repeat are named by what they act on (aria-label="Change status", not three "Change"). When a dialog's action removes or disables the button that opened it, move the focus to what remains (a heading, a tab, the next control).
- For dates, money, numbers, passwords and files use Bonyad's components, not a plain input. Values stay plain: a number, an ISO date.
- Format with useLocale() (formatNumber, formatMoney, formatDate, formatRelative, formatDigits). Money is toman in Persian; elsewhere set currency. In Persian text no digit is Latin, also in labels and mock data: \`\${formatNumber(65)} متری\`, toPersianDigits('13:30') from @bonyad/ui/lib/persian.`
