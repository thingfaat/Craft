"""核查仓库技能和 ENG-08 路径范围，不推断或授予授权。"""
import argparse
import re
import subprocess
from pathlib import Path

RULES = {'AGENTS.md', 'docs/AGENTS.md', 'backend/AGENTS.md', 'frontend/AGENTS.md'}
FILES = RULES | {
    '.gitignore', 'scripts/check.sh', 'skills/README.md',
    'docs/09-development/README.md', 'docs/10-testing/README.md',
    'docs/99-management/PROJECT-STATUS.md', 'docs/10-testing/wp00-review.md',
    'docs/09-development/admission.md',
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def catalog():
    source, = Path('docs/07-architecture').glob('09-*.md')
    planned = set(re.findall(r'craft-[a-z-]+', source.read_text()))
    require(len(planned) == 11, '需核对 AD-09 技能清单')
    expected = planned | {'craft-engineering-check'}
    index = Path('skills/README.md').read_text()
    for path in RULES:
        require(Path(path).read_text().strip(), path)
    for name in expected:
        file = Path('skills', name, 'SKILL.md')
        text = file.read_text()
        require(text.startswith(f'---\nname: {name}\ndescription: ') and
                re.match(r'---\nname: [a-z-]+\ndescription: .+\n---\n', text), str(file))
        require(f'({name}/SKILL.md)' in index, name)
        for link in re.findall(r'\]\(([^)]+)\)', text):
            target = (file.parent / link.split('#')[0]).resolve()
            require(Path.cwd() in target.parents and target.exists(), link)
    return expected


def allowed(path, names):
    return (path in FILES or path in {f'skills/{n}/SKILL.md' for n in names}
            or path in {'scripts/governance/check.py', 'scripts/governance/test_check.py',
                        'scripts/governance/admission.py'})


def git(*args):
    return subprocess.check_output(['git', *args])


def changes(base):
    require(re.fullmatch('[0-9a-f]{7,40}', base), '指定已复核的基线提交 SHA')
    git('merge-base', '--is-ancestor', base, 'HEAD')
    commands = [('diff', '--no-renames', '--name-only', '-z', *args)
                for args in [(base, 'HEAD'), ('--cached',), ()]]
    commands.append(('ls-files', '-oz', '--exclude-standard'))
    return {p.decode() for cmd in commands for p in git(*cmd).split(b'\0') if p}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--eng08-base')
    args = parser.parse_args()
    names = catalog()
    print('技能与协作规范检查通过', len(names))
    if args.eng08_base:
        paths = changes(args.eng08_base)
        denied = sorted(p for p in paths if not allowed(p, names) or Path(p).is_symlink())
        require(not denied, f'ENG-08 范围外路径 {denied!r}')
        print('ENG-08 路径核对通过', len(paths), '项，内容与授权仍需人工复核')
