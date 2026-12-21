#!/usr/bin/env bash
# Regenerate the Linux visual baselines that CI compares against. Requires
# Docker. Screenshots differ per OS (fonts, antialiasing), so baselines are
# always made in the same Playwright image CI uses, never on macOS.
#
# Storybook is built on the host (static files are platform independent).
# Only that build and the test files enter the container, so the host's
# node_modules (darwin binaries) are never touched.
#
#   pnpm test:visual:baselines                        rebuild Storybook, update all
#   SKIP_BUILD=1 pnpm test:visual:baselines -- --grep Button
#   CHECK=1 SKIP_BUILD=1 pnpm test:visual:baselines   compare only, write nothing
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IMAGE="${PLAYWRIGHT_IMAGE:-mcr.microsoft.com/playwright:v1.55.0-noble}"
REGISTRY="${NPM_REGISTRY:-https://registry.npmjs.org/}"
SB="${ROOT}/apps/storybook"

if [ -z "${SKIP_BUILD:-}" ]; then
  pnpm --filter @bonyad/storybook build
fi

[ "${1:-}" = "--" ] && shift
# "all": rewrite every baseline, not only the ones over the diff threshold.
UPDATE="--update-snapshots=all"
COPY_BACK="cp -r tests/visual.spec.ts-snapshots /sb/tests/"
if [ -n "${CHECK:-}" ]; then
  UPDATE=""
  COPY_BACK="true"
fi
docker run --rm --platform=linux/amd64 \
  -v "${SB}:/sb" \
  -e CI=1 \
  "${IMAGE}" \
  bash -lc "
    set -e
    mkdir -p /tmp/vr && cd /tmp/vr
    cp -r /sb/storybook-static /sb/tests /sb/playwright.config.ts .
    npm init -y >/dev/null && npm pkg set type=module
    npm install --registry '${REGISTRY}' --no-audit --no-fund @playwright/test@1.55.0 @axe-core/playwright@4 http-server@14 >/dev/null
    status=0
    npx playwright test --project=visual ${UPDATE} $* || status=\$?
    ${COPY_BACK}
    exit \$status
  "
