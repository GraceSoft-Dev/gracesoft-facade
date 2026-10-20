#!/usr/bin/env bash
# Runs the CI pipeline on Linux inside the official Playwright image, from a clean copy of the repo.
# Missing Linux visual baselines are created and copied back into tests/e2e/__screenshots__/linux.
#
#   docker run --rm -v "$PWD:/src" mcr.microsoft.com/playwright:v1.64.1-noble bash /src/scripts/ci-docker.sh
#   (pass UPDATE_SNAPSHOTS=1 with -e to regenerate all Linux baselines)
set -euo pipefail

mkdir -p /work && cd /work
tar -C /src \
  --exclude=./node_modules --exclude='./examples/*/node_modules' --exclude='./examples/*/dist' \
  --exclude=./dist --exclude=./playwright-report --exclude=./test-results \
  --exclude=./playground/assets --exclude=./.git \
  -cf - . | tar -xf -

corepack enable >/dev/null 2>&1 || npm install -g pnpm@9 >/dev/null
export CI=1
pnpm install --frozen-lockfile
# Dry run of what the Release workflow does (no .git in this copy, so back up and restore by hand).
if ls .changeset/*.md 2>/dev/null | grep -qv '/README.md$'; then
  mkdir -p /tmp/cs && cp -r package.json CHANGELOG.md .changeset /tmp/cs/
  pnpm exec changeset version
  rm -rf .changeset && cp -r /tmp/cs/package.json /tmp/cs/CHANGELOG.md /tmp/cs/.changeset .
fi
pnpm lint
pnpm build
pnpm typecheck
pnpm size
pnpm --filter "./examples/*" build
pnpm test
if [ "${UPDATE_SNAPSHOTS:-0}" = "1" ]; then
  pnpm exec playwright test --grep @visual --update-snapshots
fi
pnpm test:e2e

mkdir -p /src/tests/e2e/__screenshots__/linux
cp -r tests/e2e/__screenshots__/linux/. /src/tests/e2e/__screenshots__/linux/
echo "CI pipeline passed on Linux."
