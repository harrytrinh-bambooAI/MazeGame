#!/usr/bin/env python3
"""Kiểm bao phủ TC-091: mọi AC/FC active của US-091 có TC, mọi TC có AC, TC chính khớp 1-1 mã. Dùng: python3 Docs/qa/tc091-check.py [US-091.md] [TC-091.md]"""
import re, subprocess, sys
us = open(sys.argv[1]).read() if len(sys.argv) > 1 else subprocess.check_output(
    ['git', 'show', 'origin/docs/us-091:Docs/product/US-091.md'], text=True)
tc = open(sys.argv[2] if len(sys.argv) > 2 else 'Docs/qa/TC-091.md').read()
body = us.split('## 23. DỜI')[0]
acs = [a for a, r in re.findall(r'^\| ((?:AC|FC)-091-\d+-\d+) \|(.*)$', body, re.M) if 'DỜI 0.9.2' not in r[:30]]
rows = re.findall(r'^\| (TC-091-[\dX]+-\d+) \| [^|]*? · ([^|]*?) \|', tc, re.M)
cov = {a: [] for a in acs}; bad = []
for t, a in rows:
    for x in re.findall(r'(?:AC|FC)-091-\d+-\d+', a):
        if x in cov: cov[x].append(t)
        else: bad.append((t, x))
    m = re.match(r'TC-091-(\d+)-(\d+)$', t)
    if m and f'-091-{m[1]}-{m[2]}' not in a: bad.append((t, '1-1 sai'))
miss = [a for a, v in cov.items() if not v]
ids = [t for t, _ in rows]
print(f'AC active {len(acs)} · TC {len(ids)} · thiếu {len(miss)} · lỗi {len(bad)} · trùng {len(ids)-len(set(ids))}')
sys.exit(1 if miss or bad or len(ids) != len(set(ids)) else 0)
