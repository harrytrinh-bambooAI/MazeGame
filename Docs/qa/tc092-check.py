#!/usr/bin/env python3
"""Kiểm bao phủ TC-092: mọi AC/FC của US-092 có TC, mọi TC có AC, TC chính khớp 1-1 mã, không trùng. Dùng: python3 Docs/qa/tc092-check.py [US-092.md] [TC-092.md]"""
import re, subprocess, sys
us = open(sys.argv[1]).read() if len(sys.argv) > 1 else subprocess.check_output(
    ['git', 'show', 'origin/docs/us-092:Docs/product/US-092.md'], text=True)
tc = open(sys.argv[2] if len(sys.argv) > 2 else 'Docs/qa/TC-092.md').read()
body = us.split('## 23. Bảng độ phủ')[0]
acs = re.findall(r'^\| ((?:AC|FC)-092-\d+-\d+) \|', body, re.M)
rows = re.findall(r'^\| (TC-092-[\dX]+-\d+) \| [^|]*? · ([^|]*?) \|', tc, re.M)
cov = {a: [] for a in acs}; bad = []
for t, a in rows:
    for x in re.findall(r'(?:AC|FC)-092-\d+-\d+', a):
        if x in cov: cov[x].append(t)
        else: bad.append((t, x))
    m = re.match(r'TC-092-(\d+)-(\d+)$', t)
    if m and f'-092-{m[1]}-{m[2]}' not in a: bad.append((t, '1-1 sai'))
    if not re.search(r'(?:AC|FC)-092-', a): bad.append((t, 'không có AC'))
miss = [a for a, v in cov.items() if not v]
ids = [t for t, _ in rows]
print(f'AC active {len(acs)} · TC {len(ids)} · thiếu {len(miss)} · lỗi {len(bad)} · trùng {len(ids)-len(set(ids))}')
for x in miss: print('thiếu', x)
for x in bad: print('lỗi', x)
sys.exit(1 if miss or bad or len(ids) != len(set(ids)) else 0)
