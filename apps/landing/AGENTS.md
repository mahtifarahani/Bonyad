# apps/landing: agent instructions

- The docs' languages: English guides are `apps/landing/content/*.md`, and each folder there
  (`content/<code>/`) is a translation: the guides, plus `reference.json` for the generated
  reference. A changed paragraph shows English until it is translated;
  `node scripts/docs.mjs --check <code>` (in `apps/landing`) lists what is missing.
- Search engines and AI crawlers read the landing without JavaScript: every page in
  `src/landing-routes.tsx` is prerendered per language (`/`, `/fa`, `/fa/sketch`) by
  `scripts/prerender.mjs`, so it must render without `window`. `scripts/site.mjs` holds the site's
  address and the `<head>` tags; `docs.mjs` writes `robots.txt` and `llms.txt`, and `vercel.json`
  sends a client that asks for `text/markdown` to the Markdown copy.
