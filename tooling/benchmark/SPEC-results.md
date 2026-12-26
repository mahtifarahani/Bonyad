Shape of `apps/landing/src/content/benchmark.json` (written by `report.mjs`):

{
"date": "2026-12-26", "maxPrompts": 3,
"models": [{ "id": "claude-haiku-5-5", "name": "Claude Haiku 5.5" }, { "id": "claude-sonnet-5-6", "name": "Claude Sonnet 5.6" }, { "id": "muse-ember-1.1", "name": "Muse Ember 1.1" }],
"stacks": [{ "id": "bonyad" | "react-admin" | "refine" | "shadcn", "name": "Bonyad", "versions": { "@bonyad/ui": "1.0.0" } }],
"tasks": [{ "id": "customers" | "orders" | "persian", "prompt": "…", "words": 60, "checks": [{ "id": "search", "label": "…" }] }],
"rows": [Row],
"looks": { "model": id, "judges": ["Claude Opus 5.6"], "votes": 54, "shots": ["customers-bonyad-list"] } // files in public/benchmark
}

Row = { "stack": id, "model": id | "all", "task": id | "all" | "english", ...metrics }
("english" = customers + orders; "all" = every task. Every combination that has runs is present.)
metrics = {
"runs": 9,
"firstPrompt": 5, // runs with every check passing after the one prompt
"finished": 8, // runs with every check passing within maxPrompts
"firstScore": 0.91, // mean share of checks passing after the first prompt, 0..1
"score": 0.97, // mean share after the last prompt
"prompts": 1.6, // mean number of prompts sent (an unfinished run counts maxPrompts)
"seconds": 184, // median agent time, all prompts of the run
"firstSeconds": 150, // median agent time of the first prompt
"costUsd": 0.12 | null, // median, null when a model had no price
"outputTokens": 9100, // median
"lines": 420, // median lines added
"bestLooking": 0.7 | null, // share of the blind votes that ranked it first
"barriers": 2.5 | null, // mean elements per screen that fail WCAG A or AA
"fitsPhone": 1 | null // share of panels whose list fits a phone
}
