#!/bin/sh
# 仅在全新的无网络容器内生成数据，无宿主卷挂载，无应用凭据。
set -eu
case "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" in
  unix://*) ;;
  *) echo '需要本机 Docker'; exit 1 ;;
esac
case "${DOCKER_HOST:-}" in ''|unix://*) ;; *) exit 1 ;; esac
image=$(docker image inspect postgres:18 --format '{{.Id}}')
echo "PostgreSQL 18 本机镜像 $image"
docker run --pull=never --network=none --rm -i --user postgres --entrypoint sh "$image" -eu <<'DRILL'
umask 077
base=$(mktemp -d)
cd "$base"
export PGHOST=$base PGDATA=$base/cluster
initdb --no-locale -E UTF8 -A trust >/dev/null
pg_ctl -o "-c listen_addresses='' -k $base" -w start >server.log
trap 'pg_ctl -m fast -w stop >/dev/null' EXIT
createdb rehearsal
psql -X -v ON_ERROR_STOP=1 -d rehearsal -c 'show server_version'
printf 'sample only\n' > attachment
digest=$(sha256sum attachment | cut -d' ' -f1)
psql -X -v ON_ERROR_STOP=1 -d rehearsal <<SQL
CREATE TABLE probe(id int generated always as identity primary key, file_hash text, state text);
INSERT INTO probe(file_hash,state) VALUES ('$digest','UNKNOWN');
SQL
# 无并发写入。保留文件和数据库的同一静止点。
cp attachment file.copy
pg_dump -Fc rehearsal > snapshot.dump
sha256sum snapshot.dump file.copy > checksums
psql -X -v ON_ERROR_STOP=1 -d rehearsal -c "ALTER TABLE probe ADD COLUMN revision int NOT NULL DEFAULT 2"
test "$(psql -XAt -d rehearsal -c 'select revision from probe')" = 2
printf 'changed\n' > attachment
if echo "$digest  attachment" | sha256sum -c - >/dev/null 2>&1; then exit 1; fi
sha256sum -c checksums
createdb restored
pg_restore --exit-on-error --single-transaction -d restored snapshot.dump
cp file.copy recovered
test "$(psql -XAt -d restored -c 'select id,file_hash,state from probe')" = "1|$digest|UNKNOWN"
test "$(psql -XAt -d restored -c "select count(*) from information_schema.columns where table_name='probe' and column_name='revision'")" = 0
test "$(psql -XAt -d restored -c 'insert into probe default values returning id' | head -1)" = 2
echo "$digest  recovered" | sha256sum -c -
echo '恢复通过，保留 UNKNOWN，未连接外部服务'
DRILL
