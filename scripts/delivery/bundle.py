"""只生成本机工程验证包，外部校验值应单独保留。"""
import json
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from inventory import digest, OUT
from preflight import fingerprint, violations


def verify(path, expected):
    if digest(path.read_bytes()) != expected:
        raise ValueError('校验值不符')
    with ZipFile(path) as package:
        manifest = json.loads(package.read('manifest.json'))
        names = package.namelist()
        if (set(names) != set(manifest['files']) | {'manifest.json'} or
                len(names) != len(set(names)) or manifest['purpose'] != 'verification'):
            raise ValueError('清单不符')
        for name, checksum in manifest['files'].items():
            if Path(name).is_absolute() or '..' in Path(name).parts or digest(package.read(name)) != checksum:
                raise ValueError('文件核验失败')


def build():
    jar, = Path('backend/target').glob('*.jar')
    files = [jar, OUT / 'sbom.json', Path('frontend/pnpm-lock.yaml'), Path('backend/pom.xml'),
             Path('scripts/delivery/monitor.py'), Path('deploy/README.md')]
    files.extend(sorted(Path('deploy/environments').glob('*.properties')))
    web = Path('frontend/dist')
    if not (web / 'index.html').is_file():
        raise ValueError('缺少正式前端')
    for file in sorted(web.rglob('*')):
        if file.is_file():
            if file.suffix not in {'.js', '.css', '.svg', '.html'}:
                raise ValueError('前端产物超范围')
            files.append(file)
    manifest = {'purpose': 'verification', 'head': subprocess.check_output(
        ['git', 'rev-parse', 'HEAD'], text=True).strip(), 'sourceSha256': fingerprint(), 'files': {}}
    path = OUT / 'craft-verification.zip'
    with ZipFile(path, 'w', ZIP_DEFLATED) as package:
        for file in files:
            data = file.read_bytes()
            if file == jar:
                with ZipFile(jar) as archive:
                    for entry in archive.namelist():
                        if entry.startswith('BOOT-INF/classes/') and any(violations(Path(entry), archive.read(entry))):
                            raise ValueError('JAR 资源命中秘密规则 ' + entry)
            if file.is_symlink() or (file != jar and any(violations(file, data))):
                raise ValueError('文件不符合打包条件 ' + str(file))
            if web in file.parents and any(marker in data for marker in (b'WorkspaceShell', b'DEMO-001', b'PreviewPage')):
                raise ValueError('发现模拟入口')
            manifest['files'][str(file)] = digest(data)
            package.writestr(str(file), data)
        package.writestr('manifest.json', json.dumps(manifest, indent=2))
    checksum = digest(path.read_bytes())
    verify(path, checksum)
    (OUT / 'SHA256SUMS').write_text(f'{checksum}  {path.name}\n')
    print(path, checksum)


if __name__ == '__main__':
    if len(sys.argv) == 3:
        verify(Path(sys.argv[1]), sys.argv[2])
    elif len(sys.argv) == 1:
        build()
    else:
        sys.exit('核验时需传入路径与独立取得的 SHA-256')
