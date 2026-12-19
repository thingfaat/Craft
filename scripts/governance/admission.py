"""从 DD09 原表派生准入清单。默认只核对，显式 --write 才生成。"""
import argparse
import csv
from pathlib import Path
from check import require

ROOT = Path('docs/08-detailed-design')
OUTPUT = Path('docs/09-development/admission.md')


def rows(pattern, count):
    file, = ROOT.glob(pattern + '*.csv')
    with file.open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.reader(stream)
        fields = next(reader)
        data = list(reader)
    require(len(data) == count and all(len(r) == len(fields) for r in data), file)
    return data


def keyed(pattern, count):
    data = {r[0]: r for r in rows(pattern, count)}
    require(len(data) == count, pattern)
    return data


def render():
    packs = keyed('15*/*20领域', 20)
    tasks = keyed('15*/*子任务', 85)
    req = keyed('15*/*804', 804)
    api = keyed('15*/*605', 605)
    web = keyed('12*/*605', 605)
    tests = keyed('15*/*716', 716)
    edges = rows('15*/*113', 113)
    static = keyed('09*/*静态依赖边', 113)
    require(all('未执行' in t[4] for t in tests.values()), '测试状态变化')
    require(set(api) == set(web), '接口 ID 漂移')
    modules = {k: p[1].split()[1] for k, p in packs.items()}
    for key, row in api.items():
        require(row[1] == web[key][4] == modules[row[2]] and
                all(x.startswith('BLOCKED') for x in (row[3], web[key][-1])), key)
    expected = []
    for key, t in tasks.items():
        ids = t[4].split(';')
        require(len(ids) == int(t[3]), key)
        expected.extend((i, key, t[1]) for i in ids)
    require(sorted(expected) == sorted((i, r[6], r[4]) for i, r in req.items() if i.startswith('FR:')), '需求族映射')
    require(sum(i.startswith('NFR:') and r[6] == 'DD09-X02' for i, r in req.items()) == 36, 'NFR 验收映射')
    require(all(r[-1].startswith('BLOCKED') for r in req.values()), '需求阻断状态变化')
    require(sorted((r[2], r[3]) for r in edges) == sorted((r[2], r[4]) for r in static.values()), '依赖方向')
    for caller, provider, src, dst, a, b, _ in edges:
        require((src, dst) == (modules[caller], modules[provider]) and int(a) > int(b)
                and ('W'+a, 'W'+b) == (packs[caller][4], packs[provider][4]), caller)
    lines = ['# 业务工作包准入清单', '',
             '依据 [DD-09-B、C、F](../08-detailed-design/15-研发交接及工作包/README.md) 和[工程底座准出复核](../10-testing/wp00-review.md)。由 [admission.py](../../scripts/governance/admission.py) 派生，默认核对，原表复核后用 --write 更新。', '',
             '20 包当前均为 G0，未获业务实施授权。共同前置 WP-00 单列，表内数字为 DD09-WP 后缀。113 条调用方到提供方的静态依赖只代表方向。FR 计主归属，NFR 计牵头候选，HTTP 全部阻断。零主归属仍有协作责任。', '',
             '| 波次 | 包及领域 | 直接业务提供方 | FR / NFR / HTTP | 切片顺序建议 | 重点验收 |',
             '|---|---|---|---|---|---|']
    for k, p in sorted(packs.items(), key=lambda item: (item[1][4], item[0])):
        deps = sorted(e[1] for e in edges if e[0] == k)
        require(set(p[5].strip(';').split(';')) == {'DD09-WP-00', *deps}, k)
        counts = [sum(r[4] == k and i.startswith(t) for i, r in req.items()) for t in ('FR:', 'NFR:')]
        counts.append(sum(r[2] == k for r in api.values()))
        require(counts == list(map(int, p[10:13])) and '未授权' in p[-1], k)
        values = [p[4], k[-2:]+' '+p[2], '、'.join(d[-2:] for d in deps) or '无',
                  ' / '.join(p[10:13]), p[7], p[9]]
        lines.append('| ' + ' | '.join(v.replace('|', r'\|') for v in values) + ' |')
    lines.extend(['', '## 每个切片分别核验', '',
        '- [ ] G1 记录用户授权、工作包、切片、可执行操作及禁止范围。',
        '- [ ] G2 从 804 项索引、85 个 FR 子任务及 X02 的 36 项 NFR回到原文，锁定需求 ID、版本、源角色、资格、动作、对象状态机、字段、DTO、错误和验收。',
        '- [ ] 核对提供方已验收切片、公开方法白名单、源命令、事务锁、共同保护、幂等、审计与外部结果不明时的处置。',
        '- [ ] 关联 716 项候选中的适用原 ID，补充并发、撤权、回滚和拒绝测试。列出关联待决项及证据位置。',
        '- [ ] G3 相关决定明确且依赖可用后，取得该切片实施授权。G4 留存真实运行结果，G5 独立验收交接。',
        '', '首先建议审计追溯 WP-19 做合同核对。SYS-AUD-001～002 由 workflow 主责，audit 协作。之后按依赖准备 WP-12 和 WP-13。DD09-X01 按真实跨域用例组织联调，DD09-X02 按验收证据交接，均须单独授权。'])
    return '\n'.join(lines) + '\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    content = render()
    if parser.parse_args().write:
        OUTPUT.write_text(content)
    require(OUTPUT.read_text() == content, '工作包清单与来源不一致')
    print('工作包 20，依赖 113，需求 804，子任务 85，HTTP 605，测试候选 716')
