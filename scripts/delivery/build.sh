#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")/../.."
. scripts/delivery/offline.sh
python3 scripts/delivery/preflight.py
python3 scripts/delivery/test_checks.py
(cd frontend && pnpm install --offline --frozen-lockfile && pnpm peers check && pnpm check)
scripts/backend.sh -o clean verify -Dtest=EnvironmentGuardTest,ArchitectureTest,ModulesTest
python3 scripts/delivery/inventory.py
