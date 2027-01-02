#!/usr/bin/env python3
# Bảng tổng hợp từ runs.jsonl:  python3 -I Docs/balance/xe-mo/table.py Docs/balance/xe-mo/runs.jsonl
import json, sys
from statistics import median
R = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
def hold(r):  # giữ ga = từ lúc xe tới gần (≤ 8 ô) tới khi xe đã qua VÀ hết quái phục, chỉ ga có quái
    return [max(s['pass'], s['clear'] or s['pass']) - s['at'] for s in r['stations'] if s['guards'] and s['pass'] is not None]
print('## số hiện tại (ambush 2)\n| cấp | đội | ván | quái mỗi ga | giữ ga giữa / dài nhất (s) | hộ tống giữa / dài nhất (s) | ngã (tổng) | ngã cả đội | ngã cả đội trước ga đầu | kẹt |')
print('|---|---|---|---|---|---|---|---|---|---|')
for lv, n in sorted({(r['lv'], r['n']) for r in R}):
    g = [r for r in R if r['lv'] == lv and r['n'] == n and r['ambush'] == 2]
    if not g: continue
    h = [x for r in g for x in hold(r)]
    q = sorted({s['guards'] for r in g for s in r['stations'] if s['guards']})
    print(f"| {lv} | {n} | {len(g)} | {'/'.join(map(str,q))} | {median(h):.0f} / {max(h):.0f} | {median(r['secs'] for r in g):.0f} / {max(r['secs'] for r in g):.0f} | {sum(r['downs'] for r in g)} | {sum(r['wipes'] for r in g)} | {sum(r['firstWipes'] for r in g)} | {sum(not r['done'] for r in g)} |")
print('\n## so cùng hạt giống: 0 / 2 / 3 ga có quái (chỉ ô đủ cả ba)\n| cấp | đội | hạt | hộ tống s (0 / 2 / 3) | ngã (0 / 2 / 3) | ngã cả đội (0 / 2 / 3) |')
print('|---|---|---|---|---|---|')
by = {(r['lv'], r['n'], r['seed'], r['ambush']): r for r in R}
tot = {a: [0, 0, 0, 0] for a in (0, 2, 3)}
for k in sorted({k[:3] for k in by}):
    t = [by.get((*k, a)) for a in (0, 2, 3)]
    if not all(t): continue
    print(f"| {k[0]} | {k[1]} | {k[2]} | " + ' / '.join(f"{r['secs']:.0f}" for r in t) + ' | ' + ' / '.join(str(r['downs']) for r in t) + ' | ' + ' / '.join(str(r['wipes']) for r in t) + ' |')
    for a, r in zip((0, 2, 3), t):
        for i, v in enumerate((1, r['secs'], r['downs'], r['wipes'])): tot[a][i] += v
for a, v in tot.items():
    print(f"tổng ambush {a}: {v[0]} ván · hộ tống {v[1]:.0f} s · ngã {v[2]} · ngã cả đội {v[3]}")
two = [r for r in R if r['ambush'] == 2]
late = sum(1 for r in two if r['stations'][sorted(range(3), key=lambda i: r['stations'][i]['pass'] or 1e9)[2]]['guards'])
print(f"\nambush 2: {late}/{len(two)} ván có quái phục ở ga xe qua SAU CÙNG (không phải «hai ga đầu»)")
