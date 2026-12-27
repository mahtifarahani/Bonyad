# apps/demo: agent instructions

- `apps/demo`: a full panel on an MSW mock API (`src/mocks`): orders (offset list, board, bulk
  delete, tabs, form page, form dialog), returns (a queue in three panes, and a form in steps), discounts (a long form),
  customers, products, assistant (scripted answers drawn by `@bonyad/agent`), logs (cursor list), reports (denied), settings (route tabs, team, roles), login
  and notifications. `createPanelAgent` is on `window` when `localStorage['bonyad-demo-agent']` is `on`
  (`modules/Assistant/panelAgent.ts`), for `tests/panel-agent.spec.ts`. Its data ends today on every visit (`src/mocks/db.ts`). Uses thin
  `routes/(app)/<feature>/…` files, behaviour in recursive `modules/<Feature>/` (`Page.tsx`,
  `modules/<Sub>/Page.tsx`, `api.ts`, `schemas.ts`, `components/<Name>/<Name>.tsx` + `index.ts`),
  `@/` for `src/`. Keep route files in folders: a flat `orders.new.tsx` without an `orders.tsx`
  layout hits a router-plugin generator bug.
