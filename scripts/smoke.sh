#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
scripts/backend.sh run-jar >backend/target/smoke.log 2>&1 &
app=$!
web=''
cleanup() {
  kill "$app" 2>/dev/null || true
  if [ -n "$web" ]; then kill "$web" 2>/dev/null || true; fi
  wait || true
}
trap cleanup EXIT
trap 'exit 1' INT TERM
(cd frontend && exec node node_modules/vite/bin/vite.js --port 5173 --strictPort) &
web=$!
for i in $(seq 1 40); do
  sleep 1
  kill -0 "$app" "$web" || exit 1
  if curl -fs http://127.0.0.1:8080/actuator/health | grep -q '"UP"'; then
    curl -fs http://127.0.0.1:5173/ | grep -q 'Craft'
    curl -fs http://127.0.0.1:5173/actuator/health | grep -q '"UP"'
    python3 scripts/delivery/monitor.py
    echo 'Craft JAR + PostgreSQL + Vite proxy: UP'
    exit 0
  fi
done
exit 1
