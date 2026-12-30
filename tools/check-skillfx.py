#!/usr/bin/env python3
"""Kiểm bảng hiệu ứng chiêu mạnh dần (FX-PROGRESSION-094) trên DỮ LIỆU THẬT src/content/data/skillFx.json.
Luật: mỗi mốc so với mốc trước tăng ≥ 2 trục (cỡ, hạt, sáng, lõi, thời gian) và không giảm trục nào; 7 hệ × 4 bước = 28.
Thêm: thời gian ≤ 700 ms, hạt ≤ 60 (ENGINE_PARTICLE_CAP). Thoát 1 nếu có vi phạm."""
import json, os, sys
AX = ['size', 'hat', 'bright', 'hot', 'ms']
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'content', 'data', 'skillFx.json')
d = json.load(open(path))['elements']
bad = []
steps = 0
for e, v in d.items():
    rows = v['rows']
    for i in range(1, len(rows)):
        a, b = rows[i - 1], rows[i]
        steps += 1
        up = sum(b[x] > a[x] for x in AX)
        down = [x for x in AX if b[x] < a[x]]
        if up < 2 or down:
            bad.append(f"{e}{b['level']}(tăng {up}, giảm {down})")
    for r in rows:
        if r['ms'] > 700 or r['hat'] > 60:
            bad.append(f"{e}{r['level']}(ms {r['ms']}, hạt {r['hat']} vượt trần)")
print(f"skillFx.json: {len(bad)}/{steps} bước vi phạm (cần ≥2 trục tăng, 0 trục giảm)")
for x in bad:
    print('  ', x)
sys.exit(1 if bad else 0)
