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
)
echo '== 后端架构、本机数据库、打包与格式检查 =='
scripts/backend.sh clean verify
echo '== 本机冒烟检查 =='
scripts/smoke.sh
