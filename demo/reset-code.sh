#!/usr/bin/env bash
# Puts the code back to the demo baseline. Penpot is reset separately (see demo/README.md → Reset).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
branch="$(git branch --show-current)"
if [ "$branch" != "demo" ]; then
  echo "Refusing to reset: on '$branch', not 'demo'." >&2
  exit 1
fi
git reset --hard demo-baseline
git clean -fd
npx vitest run tests/storybook-sync.test.ts --reporter=dot
echo "Code is at demo-baseline ($(git rev-parse --short HEAD)). If Storybook shows stale stories, restart it."
