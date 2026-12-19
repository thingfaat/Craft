"""本机只读探针，仅输出可用性与耗时。"""
import json
import time
from http.client import HTTPConnection, HTTPException


def probe(port, path, expected):
    start = time.monotonic()
    conn = HTTPConnection('127.0.0.1', port, timeout=3)
    ok = False
    try:
        conn.request('GET', path)
        response = conn.getresponse()
        ok = response.status == expected
        if expected == 200:
            body = json.loads(response.read(1024))
            ok = ok and isinstance(body, dict) and body.get('status') == 'UP' and set(body) <= {'status', 'groups'}
            ok = ok and isinstance(body.get('groups', []), list) and all(
                group in ('liveness', 'readiness') for group in body.get('groups', []))
    except (HTTPException, OSError, ValueError):
        ok = False
    finally:
        conn.close()
    print(json.dumps({'port': port, 'path': path, 'ok': ok,
                      'ms': round((time.monotonic() - start) * 1000)}))
    return ok


if __name__ == '__main__':
    results = [probe(8080, '/actuator/health', 200), probe(8080, '/actuator/metrics', 401),
               probe(8080, '/actuator/env', 401)]
    raise SystemExit(0 if all(results) else 1)
