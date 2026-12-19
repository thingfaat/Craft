"""检查候选源码，诊断只记录路径与规则，不打印命中内容。"""
import hashlib
import re
import subprocess
import sys
from pathlib import Path

PATTERNS = {
    'private-key': rb'-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----',
    'token': rb'(?:gh[pousr]_[a-zA-Z0-9]{30,}|AKIA[A-Z0-9]{16}|github_pat_[A-Za-z0-9_]{40,})',
    'credential-url': rb'://[^\s/:]+:[^\s/@$]{3,}@',
    'literal': rb'''(?im)^\s*["']?(?:[\w.-]*[_.-])?(?:password|passwd|api[_-]?key|secret|token)["']?\s*[:=]\s*["']?[a-z0-9+/_.!@#%-]{6,}["']?\s*[,;]?\s*$''',
}


def sources():
    files = subprocess.check_output(['git', 'ls-files', '-z', '-co', '--exclude-standard'])
    for item in sorted(set(files.split(b'\0')) - {b''}):
        path = Path(item.decode())
        if path.is_symlink():
            raise SystemExit(f'拒绝符号链接 {path}')
        if path.is_file():
            yield path


def fingerprint():
    digest = hashlib.sha256()
    for file in sources():
        digest.update(str(file).encode() + b'\0')
        digest.update(bytes([bool(file.stat().st_mode & 0o111)]))
        digest.update(hashlib.sha256(file.read_bytes()).digest())
    return digest.hexdigest()


def violations(path, data):
    if (path.name.startswith('.env') and path.name != '.env.example') or path.suffix in {'.p12', '.pfx', '.key', '.jks'}:
        yield 'secret-file'
    for rule, pattern in PATTERNS.items():
        # 源码中对象属性引用不是字符串字面量，配置文件仍检查未加引号的值。
        if rule == 'literal' and path.suffix in {'.ts', '.js', '.mjs', '.vue', '.java'}:
            pattern = pattern.replace(b"""["']?[a-z""", b"""["'][a-z""")
        if re.search(pattern, data):
            yield rule


def main():
    failed = False
    for path in sources():
        for rule in violations(path, path.read_bytes()):
            print(path, rule)
            failed = True
    if failed:
        sys.exit('发现疑似凭据，停止构建')
    lock = Path('frontend/pnpm-lock.yaml').read_text()
    pins = re.findall(r'^    resolution: (.*)$', lock, re.M)
    if not pins or any(not re.fullmatch(r'\{integrity: sha512-[A-Za-z0-9+/]{86}==\}', p) for p in pins):
        sys.exit('存在未固定完整性的前端依赖')
    print('源码秘密规则检查通过，锁文件完整性条目', len(pins))


if __name__ == '__main__':
    main()
