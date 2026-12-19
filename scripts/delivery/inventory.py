"""从实际 Spring Boot 嵌套库和 pnpm 安装树生成 CycloneDX 清单。"""
import base64
import hashlib
import io
import json
import re
import subprocess
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from urllib.parse import quote

OUT = Path('output/delivery')
REPO = Path.home() / '.m2/repository'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def component(purl, name, version, license_name, alg, checksum):
    if 'SNAPSHOT' in version.upper() or version.startswith(('[', '(', '~', '^')):
        raise ValueError('不稳定依赖 ' + name)
    row = {'type': 'library', 'name': name, 'version': version, 'purl': purl,
           'bom-ref': purl, 'hashes': [{'alg': alg, 'content': checksum}]}
    if license_name:
        row['licenses'] = [{'license': {'name': str(license_name)}}]
    return row


def maven_license(pom, depth=0):
    if not pom.is_file() or depth > 10:
        return None
    root = ET.parse(pom)
    names = [n.text.strip() for n in root.findall('./{*}licenses/{*}license/{*}name') if n.text]
    if names:
        return ' / '.join(names)
    parent = root.find('./{*}parent')
    if parent is not None:
        group, artifact, version = [parent.findtext('{*}' + k) for k in ('groupId', 'artifactId', 'version')]
        path = REPO / group.replace('.', '/') / artifact / version / f'{artifact}-{version}.pom'
        if REPO in path.resolve().parents:
            return maven_license(path, depth + 1)


def java(jar):
    with zipfile.ZipFile(jar) as archive:
        libs = {Path(k).name: k for k in archive.namelist() if k.startswith('BOOT-INF/lib/') and k.endswith('.jar')}
        index = {}
        for path in REPO.rglob('*.jar'):
            if path.name in libs:
                index[path.name, digest(path.read_bytes())] = path
        for name, entry in sorted(libs.items()):
            data = archive.read(entry)
            checksum = digest(data)
            path = index.get((name, checksum))
            if path:
                version, artifact = path.parent.name, path.parents[1].name
                group = '.'.join(path.parents[2].relative_to(REPO).parts)
                license_name = maven_license(path.parent / f'{artifact}-{version}.pom')
            elif name.startswith('spring-boot-jarmode-tools-'):
                group, artifact = 'org.springframework.boot', 'spring-boot-jarmode-tools'
                version = name[len(artifact)+1:-4]
                with zipfile.ZipFile(io.BytesIO(data)) as tools:
                    license_name = 'Apache License 2.0' if b'Apache License' in tools.read('META-INF/LICENSE.txt') else None
            else:
                raise ValueError('本地仓库无法核对 ' + name)
            yield component(f'pkg:maven/{group}/{artifact}@{version}', artifact, version, license_name, 'SHA-256', checksum)


def npm():
    lock = Path('frontend/pnpm-lock.yaml').read_text()
    pins = dict(re.findall(r"^  '?([^'\n]+?)'?:\n    resolution: \{integrity: sha512-([^}]+)\}", lock, re.M))
    tree = json.loads(subprocess.check_output(['pnpm', 'list', '--depth', 'Infinity', '--json'], cwd='frontend'))[0]
    if not tree.get('dependencies') or not tree.get('devDependencies'):
        raise ValueError('依赖树缺失')
    seen = set()
    def walk(node, optional=()):
        for category in ['dependencies', 'devDependencies', 'optionalDependencies']:
            for child in node.get(category, {}).values():
                path = Path(child['path']) / 'package.json'
                if (category == "optionalDependencies" or child.get("from") in optional) and not path.exists():
                    continue
                if not child.get('resolved', '').startswith('https://registry.npmmirror.com/'):
                    raise ValueError('前端依赖来源发生变化，请复核')
                meta = json.loads(path.read_text())
                name, version = meta['name'], meta['version']
                key = f'{name}@{version}'
                if key not in seen:
                    seen.add(key)
                    checksum = base64.b64decode(pins[key], validate=True).hex()
                    purl = 'pkg:npm/' + quote(name) + '@' + quote(version)
                    yield component(purl, name, version, meta.get('license'), 'SHA-512', checksum)
                yield from walk(child, meta.get('optionalDependencies', {}))
    yield from walk(tree)


def main():
    jar, = Path('backend/target').glob('*.jar')
    runtime = list(java(jar))
    web = list(npm())
    if not runtime or not web:
        raise ValueError('清单为空')
    rows = sorted(runtime + web, key=lambda c: c['purl'])
    if len({r['purl'] for r in rows}) != len(rows):
        raise ValueError('组件标识冲突')
    missing = [r['purl'] for r in rows if not r.get('licenses')]
    bom = {'bomFormat': 'CycloneDX', 'specVersion': '1.5', 'version': 1, 'components': rows}
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'sbom.json').write_text(json.dumps(bom, indent=2) + '\n')
    print('JAR', len(runtime), 'pnpm', len(web), '无许可声明', len(missing), *missing)


if __name__ == '__main__':
    main()
