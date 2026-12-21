# SDK runtime rules

These rules apply to the pinned SDK 0.3.322 / bundled CLI 2.1.322.

## Keep doing

- Use the SDK's bundled CLI without an executable override; it is the runtime verified with these options.
- Discover the configured model from the catalog and prefer positive advertised limits; missing limits use the existing defaults (128000 context, 16384 output), not claimed capabilities.
- Clamp maximum output below the context limit; invalid limit combinations fail before a useful response.
- Keep one streaming input iterable open per active query and give each pushed user message a fresh UUID; steering can merge into the current result or produce a later result.
- Enable `replay-user-messages` and acknowledge only `type: 'user'`, `isReplay: true` echoes with a pushed UUID; tool-result user messages do not prove consumption.
- Finalize only after every message pushed for the turn has been echoed before the result; result counts alone cannot distinguish merged steers.
- Sum `result.usage` per result, or take query-local deltas of cumulative `modelUsage`; mixing these counters double-counts tokens.
- Count steps from streamed message starts, not `num_turns`; the SDK's turn counter includes more than model steps.
- Read text only from text deltas; redacted-thinking blocks can appear even with thinking disabled.
- Set `CLAUDE_CODE_MAX_RETRIES=1` and fail promptly on non-429 HTTP errors from `system/api_retry`; the default backoff can hold a chat for tens of seconds.
- Bound interrupt to two seconds and always close afterward; cancellation must release the query and its child process even if interrupt hangs.
- Map an explicitly stopped turn to cancelled regardless of the SDK's error subtype; interrupt can end with `error_during_execution` / `aborted_streaming`.
- Close idle queries and resume with their stored SDK session ID; transcripts live under `CLAUDE_CONFIG_DIR/projects/<encoded-cwd>/<session-id>.jsonl`.
- Start fresh with the current files when a transcript is missing; a lost transcript must not permanently break later turns.
- Keep built-in Read/Write/Edit/Glob/Grep behind callback hooks; deny reasons and post-tool preview reports reach the next model request.
- Keep plugins and Skill off; injected plugin guidance can conflict with your design-system rules and increases prompt size.
- Keep `CLAUDE_CONFIG_DIR` app-local so nothing writes into host configuration.
- Keep `settingSources: []`, `strictMcpConfig: true`, a plain custom system prompt and an explicit child environment; host settings, memory and MCP configuration must not enter chats.
- Treat `system/init.plugins` entries with `path: "builtin"` as CLI-owned, not host leaks (F-ISO); isolation checks must inspect paths, not require an empty plugin list.
- Allow MCP servers only from the configured set (sketch, plus any docs server you plug in) and tools only from the enabled list; unexpected names indicate an isolation regression.
- Use `CLAUDE_CODE_EXTRA_BODY` with `service_tier: 'priority'` unless `SKETCH_FAST=0`; the pinned CLI's `settings.fastMode` alone does not deliver that request field.

## Never do

- Never treat a non-empty built-in plugin list as an F-ISO failure; those plugins ship with the CLI and are not evidence of host configuration leakage.
- Never silently accept host markers, unexpected plugin paths, MCP servers or offered tools; a passing SDK turn does not prove isolation.
- Never inherit or merge host extra-body settings; only the application's explicit priority field is intended.
- Never infer a latency improvement from the short priority samples; they proved request delivery, not a reliable speedup.
- Never use SDK cost estimates or subtract counters from a previous query; configured gateway pricing and resumed-query accounting differ.
- Never persist raw headers, request bodies, SDK stderr or model identifiers in probe output; they can expose credentials or private infrastructure.
