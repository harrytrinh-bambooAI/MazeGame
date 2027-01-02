#!/usr/bin/env python3
"""Gộp jsonl của k260.test.ts: mỗi ô (kind, cls, region, level, n) so từng arm với `base` cùng hạt. Chạy: python3 -I sum.py out.jsonl [...]"""
import json, sys, statistics as st
from collections import defaultdict
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f) if l.strip()]
cell = defaultdict(dict)
for r in rows: cell[(r["kind"], r["cls"], r["region"], r["level"], r["n"], r["arm"])][r["seed"]] = r
print("| ô | arm | thắng (base → arm) | giây giữa (base → arm) | % rút | ngã | % máu/phút | ▲/▽/phản ứng/bấm K |\n|---|---|---|---|---|---|---|---|")
for k in sorted(cell):
    if k[-1] == "base": continue
    a, b = cell[k], cell.get(k[:-1] + ("base",), {})
    s = sorted(set(a) & set(b))
    if not s: continue
    med = lambda d, f: st.median(d[x][f] for x in s)
    sb, sa = med(b, "secs"), med(a, "secs")
    print(f"| {'/'.join(map(str,k[:-1]))} | {k[-1]} | {sum(b[x]['won'] for x in s)} → {sum(a[x]['won'] for x in s)} / {len(s)} | {sb} → {sa} | {100*(1-sa/sb) if sb else 0:+.1f} | {med(b,'downs')} → {med(a,'downs')} | {med(b,'hpLostPerMin')} → {med(a,'hpLostPerMin')} | {sum(a[x]['strong'] for x in s)}/{sum(a[x]['weak'] for x in s)}/{sum(a[x]['react'] for x in s)}/{sum(a[x]['casts'] for x in s)} |")
