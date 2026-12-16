#!/bin/sh
set -eu
cd "$(dirname "$0")/../backend"
env_file=${CRAFT_MIDDLEWARE_ENV:-"$PWD/.env"}
if [ ! -r "$env_file" ]; then
  echo '请配置 backend/.env 或指定 CRAFT_MIDDLEWARE_ENV' >&2
  exit 1
fi
CRAFT_DB_PASSWORD=$(sed -n 's/^POSTGRES_PASSWORD=//p' "$env_file" | tr -d '\r')
[ -n "$CRAFT_DB_PASSWORD" ] || { echo '缺少 POSTGRES_PASSWORD' >&2; exit 1; }
export CRAFT_DB_PASSWORD
export SPRING_PROFILES_ACTIVE=local
if [ "${1:-}" = "run-jar" ]; then
  shift
  exec java -jar target/craft-0.1.0-SNAPSHOT.jar "$@"
fi
exec ./mvnw "$@"
