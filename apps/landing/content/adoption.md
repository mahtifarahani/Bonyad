# Adopt Bonyad across teams

Start with one feature that teams keep rebuilding. An orders list is a useful pilot because it touches navigation, permissions, filters, validation and mutations.

## Agree on ownership

| Decision      | Share across the organization                                            | Keep in the feature                                      |
| ------------- | ------------------------------------------------------------------------ | -------------------------------------------------------- |
| Visual design | [Theme variables](/docs/styling), language fonts, focus styles           | Page content and field labels                            |
| Navigation    | [Protected layout](/docs/panel), error adapter and permission vocabulary | Route metadata and required permission                   |
| Data          | Query client defaults and API error mapping                              | Query keys, schemas, request parameters and invalidation |
| Editing       | [Form field conventions](/docs/ravand/fields) and dialog behavior        | Default values, validation rules and the save mutation   |

Start with one version of the packages in each app. Keep version changes in the same review as the smoke tests for the pilot feature.

## Move an existing screen

1. Record a working list URL, one valid edit and one denied route. Keep these as acceptance tests.
2. Install [Bonyad UI](/docs/start). Import its stylesheet once at the app entry and check for conflicting resets. Scope brand overrides to your application stylesheet.
3. Replace one field at a time. For a money input, store the number in form state and format it only at the boundary. Test with Latin, Persian, and Arabic digits. See [Languages and direction](/docs/persian).
4. If the app already uses TanStack, reuse its query client and router. Compare your providers with the [setup recipe](/docs/recipes/setup) before adding Ravand. Avoid creating another client inside a feature.
5. Keep route files thin. Put requests and schemas in the feature module. Move shared editing into an order form that can render inside a page or a [dialog](/docs/ravand/dialog).
6. Enforce permissions on the API. Route guards control navigation and cannot protect a backend endpoint.

## Check the pilot before rollout

- Open the saved link in a new tab. Confirm the same filters, sort and page are applied.
- Save from the page and the dialog. Confirm the list updates and a failed request preserves the draft.
- Test the [keyboard and accessibility checklist](/docs/accessibility) in both directions. Verify the display font, dates and monetary units with a native reader.
- Repeat the pilot on a second feature. Keep helpers local until three real pages need the same behavior.

## Run the reference app

From the [repository](https://github.com/mahtifarahani/Bonyad), use Node 24 and the pnpm version pinned in the root manifest.

```bash
pnpm install --frozen-lockfile
pnpm --filter @bonyad/demo dev
```

Open [the local panel](http://localhost:5190). The demo uses MSW so you can inspect orders, cursor-paginated logs and a denied reports page without a backend. To run the structure checks and end-to-end tests from the repository root, build the workspace first.

```bash
pnpm build
pnpm --filter @bonyad/ravand-mcp exec ravand check ../../apps/demo
pnpm --filter @bonyad/demo test:e2e
```
