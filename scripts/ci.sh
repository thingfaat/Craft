#!/bin/sh
# 仅限受信任、预装工具的专用本机构建节点。
set -eu
umask 077
cd "$(dirname "$0")/.."
test -z "$(git status --porcelain)" || { echo 'CI 要求干净检出'; exit 1; }
git rev-parse HEAD
export CRAFT_OFFLINE=1 CRAFT_RECOVERY=1
. scripts/delivery/offline.sh
test "$(node -v)" = v22.23.1
test "$(cd frontend && pnpm --version)" = 11.11.0
test -n "${CRAFT_MIDDLEWARE_ENV:-}" && test -r "$CRAFT_MIDDLEWARE_ENV" || exit 1
scripts/check.sh
test -z "$(git status --porcelain)"
