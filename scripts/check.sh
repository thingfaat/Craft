#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
umask 077
python3 scripts/delivery/preflight.py
python3 scripts/governance/check.py
python3 scripts/governance/test_check.py
python3 scripts/governance/admission.py
python3 scripts/delivery/test_checks.py
offline=''
if [ "${CRAFT_OFFLINE:-0}" = 1 ]; then
  . scripts/delivery/offline.sh
  offline=-o
fi
echo '== 工具版本 =='
(cd backend && ./mvnw -v)
(
  cd frontend
  node --version
  pnpm --version
  echo '== 前端锁定安装、规范、测试与生产构建 =='
  if [ -n "$offline" ]; then
    pnpm install --offline --frozen-lockfile
  else
    pnpm install --frozen-lockfile
  fi
  pnpm peers check
  pnpm check
  echo '== 模拟环境构建及浏览器回归 =='
  pnpm e2e
)
echo '== 后端架构、本机数据库、打包与格式检查 =='
scripts/backend.sh $offline clean verify
echo '== 检查打包制品中的数据库探针 =='
entries=$(jar tf backend/target/craft-0.1.0-SNAPSHOT.jar)
if printf '%s\n' "$entries" | grep -E '^BOOT-INF/classes/(probe(-failure)?/|.*/V[0-9]+__[^/]*probe[.]sql$)'; then
  echo '测试探针不能进入应用制品' >&2
  exit 1
fi
echo '== 本机冒烟检查 =='
scripts/smoke.sh
python3 scripts/delivery/inventory.py
if [ "${CRAFT_RECOVERY:-0}" = 1 ]; then
  scripts/delivery/restore.sh
fi
python3 scripts/delivery/bundle.py
