#!/usr/bin/env python3
# Đo tương phản nhân vật trên sàn Làng mức A (spec LANG-NEN-5-VUNG-103 mục 7, AC-103L-1-5).
# Chạy ở gốc kho: python3 Docs/design-art/lang-nen-103/do_tuong_phan.py  (cần Pillow, numpy)
import glob, json
import numpy as np
from PIL import Image
A = 'public/assets/atlases/'
def frame(atlas, name):
    for f in sorted(glob.glob(f'{A}{atlas}@2x.json') + glob.glob(f'{A}{atlas}-?@2x.json')):
        d = json.load(open(f))['frames'].get(name)
        if d:
            r = d['frame']
            im = Image.open(glob.glob(f[:-5] + '.[pw]*')[0]).convert('RGBA').crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h']))
            a = np.asarray(im).reshape(-1, 4)
            return a[a[:, 3] > 200][:, :3].astype(float)
    raise SystemExit(f'thiếu {atlas}/{name}')
def lum(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4) @ np.array([.2126, .7152, .0722])
def ratio(a, b): return float((max(a, b) + .05) / (min(a, b) + .05))
def bright(p):  # mảng sáng: bách phân vị 80 của điểm không phải viền mực
    v = lum(p); return np.percentile(v[v > .012], 80)
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
REG = dict(forest='Rừng', crystal_mine='Mỏ', mist_swamp='Đầm', gear_citadel='Thành Cổ', sun_moon_castle='Lâu Đài')
GATE = dict(forest='#9BFF3C', crystal_mine='#2DE2FF', mist_swamp='#FF6FB5', gear_citadel='#D08A4E', sun_moon_castle='#FFD23F')
SKIN = dict(Gốc=('tiles_village', (1, 1, .95, 1, 1)), Neon=('tiles_neon_village', (.56, .7, .55, .46, .85)), **{'Nhà Cây': ('tiles_treebase_village', (.8, .95, .75, .72, 1))})
JOB = [('Hộ vệ', 'guardian_m_bo'), ('Xạ thủ', 'ranger_m'), ('Pháp sư', 'mage_m'), ('Sát Thủ', 'assassin_m'), ('Dược Sĩ', 'alchemist_m'), ('Gọi Thú', 'beastmaster_m')]
# NPC: tên, atlas, màu thảm, sàn nằm dưới thảm ở ô đứng (ô mép: lấy số thấp hơn trong hai sàn)
V = 'village'
NPC = [('Cô Bông', 'bao', '#FF9A3C', ('forest', V)), ('Bác Mộc', 'thiet', '#FF5A5A', ('forest', V)), ('Bác Lâm', 'hai', '#F4F1E8', ('forest', V)), ('Kỹ sư Lan', 'lan', '#7FE0C2', (V,)), ('Robot Bin', 'bin', '#8FA8FF', ('sun_moon_castle', V)),
       *[(n, a, GATE[r], (r,)) for n, a, r in [('Gấu Rêu', 'bear', 'forest'), ('Thợ mỏ Đá', 'da', 'crystal_mine'), ('Bà Sậy', 'say', 'mist_swamp'), ('Miên', 'mien', 'mist_swamp'), ('Ốc Vít', 'ocvit', 'gear_citadel'), ('Hiệp Sĩ Máy', 'knight', 'gear_citadel'), ('Người Giữ Lối', 'guardian', 'sun_moon_castle')]]]
RUG = np.median(frame('props_village', 'rug_mid'), 0)
FL = {}
for s, (base, dim) in SKIN.items():
    FL[s, V] = np.median(frame(base, 'floor_0'), 0)
    for (r, _), k in zip(REG.items(), dim): FL[s, r] = np.median(frame('props_village_floor', f'{r}_{2 if r == "sun_moon_castle" else 0}'), 0) * k
TIM = 'castle_tim'  # Lâu Đài có hai tông: ô chàm (khung 0, 2) và ô tím (khung 1, 3)
for s, (_, dim) in SKIN.items(): FL[s, TIM] = np.median(frame('props_village_floor', 'sun_moon_castle_1'), 0) * dim[4]
vn = lambda x: f'{x:.2f}'.replace('.', ',')
mark = lambda x: f'**{vn(x)}**' if x < 3 else vn(x)
def npc(s, a, col, under):
    b = bright(frame('npc_' + a, 'idle_down/00'))
    return min(ratio(b, lum(.7 * rgb(col) / 255 * RUG + .3 * FL[s, u])) for u in under)
if __name__ == '__main__':
    H = {n: bright(frame(a, 'idle_down/00')) for n, a in JOB}
    print('| Kiểu | Sàn | RGB | ' + ' | '.join(H) + ' | Viền lối vùng | Viền lối khoá |'); print('|' + '---|' * (len(H) + 5))
    for s in SKIN:
        for r in (V, *REG, TIM):
            f = FL[s, r]; l = lum(f); lane = min(ratio(lum(rgb(GATE[q])), l) for q in ([r] if r in REG else ['sun_moon_castle'] if r == TIM else REG))
            print(f'| {s} | {"Lâu Đài, ô tím" if r == TIM else REG.get(r, "Giữa làng")} | {f[0]:.0f}, {f[1]:.0f}, {f[2]:.0f} | ' + ' | '.join(mark(ratio(v, l)) for v in H.values()) + f' | {vn(lane)} | {vn(ratio(lum(rgb("#9AA0BC")), l))} |')
    print('\n| NPC (trên thảm của mình) | ' + ' | '.join(SKIN) + ' |'); print('|' + '---|' * 4)
    for n, a, c, u in NPC: print(f'| {n} | ' + ' | '.join(mark(npc(s, a, c, u)) for s in SKIN) + ' |')
