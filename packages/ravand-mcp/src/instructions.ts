export const INSTRUCTIONS = `Ravand builds bilingual (RTL/LTR) admin panels on TanStack Router/Query/Table/Form with @bonyad/ui (shadcn).

- Before writing pages, use ravand_find in English or Persian, or browse with ravand_list_recipes and fetch a working example with ravand_get_recipe.
- Use ravand_get_api with name or a batch of names. Query "fields" or "field" for form bindings, "staticData" for route metadata, or a module name for a compact index. Fetch individual exports for signatures and examples.
- Start a feature with ravand_scaffold, then run ravand_check after editing. Use // ravand-escape: <reason> for deliberate exceptions.
- Keep routes thin. Export <Feature><Role>Page from <Role>Page.tsx, or <Feature>Page from <Feature>Page.tsx (singular allowed): modules/Claims/NewPage.tsx exports ClaimNewPage. Import another module with @/modules/<Other>/…, your own with relative paths. Use useTableSearch(route, schema) for URL-backed lists, Base UI's render prop rather than asChild, and meta: { successMessage, invalidates } on mutations.
- Use @bonyad/ui-mcp for component lookup and checks: ui_find_component, ui_get_component, ui_doctor.`
