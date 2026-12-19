#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
echo '== 工具版本 =='
(cd backend && ./mvnw -v)
(
  cd frontend
  node --version
  pnpm --version
  echo '== 前端锁定安装、规范、测试与生产构建 =='
  pnpm install --frozen-lockfile
  pnpm check
  echo '== 模拟环境构建及浏览器回归 =='
  pnpm e2e
)
echo '== 后端架构、本机数据库、打包与格式检查 =='
scripts/backend.sh clean verify
echo '== 检查打包制品中的数据库探针 =='
entries=$(jar tf backend/target/craft-0.1.0-SNAPSHOT.jar)
if printf '%s\n' "$entries" | grep -E '^BOOT-INF/classes/(probe(-failure)?/|.*/V[0-9]+__[^/]*probe[.]sql$)'; then
  echo '测试探针不能进入应用制品' >&2
  exit 1
fi
echo '== 本机冒烟检查 =='
scripts/smoke.sh
