# syntax=docker/dockerfile:1
# Local image for running sketch in OrbStack. Build context is the repo root:
#   docker compose -f apps/sketch/compose.yaml up --build
FROM node:24-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates chromium fonts-noto-core git lsof \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@12.18.0 --activate

WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/sketch/package.json apps/sketch/
COPY apps/demo/package.json apps/demo/
COPY packages/ui/package.json packages/ui/
COPY packages/ravand/package.json packages/ravand/
COPY packages/ui-mcp/package.json packages/ui-mcp/
COPY packages/ravand-mcp/package.json packages/ravand-mcp/
COPY tooling/knowledge/package.json tooling/knowledge/
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
  pnpm install --frozen-lockfile --filter "@bonyad/sketch..." --filter "@bonyad/ui-mcp..."

COPY . .
# Demos run the ui and Ravand sources; the agent's MCP servers (and ravand check) run from dist/.
RUN pnpm --filter "@bonyad/ui-mcp..." --filter "@bonyad/ravand-mcp..." build

WORKDIR /repo/apps/sketch
ENV SKETCH_HOST=0.0.0.0 \
  SKETCH_BROWSER_EXECUTABLE=/usr/bin/chromium \
  SKETCH_STATE_DIR=/data/state \
  SKETCH_DEMOS_DIR=/data/demos
CMD ["node", "--experimental-strip-types", "--no-warnings", "server/main.ts"]
