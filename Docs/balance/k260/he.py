#!/usr/bin/env python3
"""K-260101-260: sinh bảng hệ 22 quái và kiểm cân giữa 6 nghề. Chạy: python3 -I he.py"""
import itertools, statistics as st
CYC = [["lua","tho","kim","bang","thucvat"], ["gio","doc","sinhvat","am","set"]]
LINES = {"Hộ vệ":["kim","tho"], "Pháp sư":["lua","bang","set"], "Xạ thủ":["thucvat","gio"],
         "Sát Thủ":["am","gio"], "Dược Sĩ":["doc"], "Gọi Thú":["sinhvat","thucvat"]}
REG = {
 "forest": {"moss_wolf":["sinhvat","thucvat","kim"], "leaf_beetle":["thucvat","sinhvat"], "leaf_pangolin":["thucvat","tho","kim"]},
 "crystal_mine": {"golem_dam":["tho","kim"], "tinh_the":["bang","set","kim"], "golem_khien":["kim","tho","bang"], "tru_cong_huong":["set","bang"], "golem_thach_anh":["tho","am","kim"]},
 "mist_swamp": {"nam_dam":["doc","thucvat"], "nam_den":["lua","set","am"], "nam_bao_tu":["doc","thucvat"], "nam_lao":["bang","gio","doc"]},
 "gear_citadel": {"linh_cot":["kim","tho"], "phao_banh_rang":["kim","set","lua"], "linh_khien":["kim","tho"], "tho_van_oc":["set","kim","gio"], "linh_chot_bua":["kim","tho","lua"]},
 "sun_moon_castle": {"long_giap":["lua","kim","am"], "long_phun":["am","bang","lua"], "long_vuot":["kim","gio","lua"], "long_khien":["tho","kim","lua"], "xa_long":["set","lua","gio"]},
}
def mul(a, d, s=1.25, w=0.8):
    for c in CYC:
        if a in c and d in c:
            i, j = c.index(a), c.index(d)
            return s if j == (i+1) % 5 else w if i == (j+1) % 5 else 1.0
    return 1.0
def stat(els):
    r = {}
    for c, ls in LINES.items():
        m = {l: st.mean(mul(l, e) for e in els) for l in ls}
        r[c] = (max(m.values()), st.mean(m.values()), any(mul(l, e) > 1 for l in ls for e in els), m)
    return r
total = {}
for reg, mon in REG.items():
    best = None
    for combo in itertools.product(*mon.values()):
        r = stat(combo)
        b = [v[0] for v in r.values()]; a = [v[1] for v in r.values()]
        score = -(max(b)-min(b))*3 - (max(a)-min(a))*2 - 0.3*sum(not v[2] for v in r.values()) - 0.2*sum(max(0, 1-v[0]) for v in r.values())*10 \
                - 0.02*sum(list(v).index(e) for v, e in zip(mon.values(), combo)) + 0.3*(r["Pháp sư"][0] - st.mean(b))
        if best is None or score > best[0]: best = (score, combo, r)
    _, combo, r = best
    print(f"\n## {reg}: " + ", ".join(f"{k}={e}" for k, e in zip(mon, combo)))
    for c, (bm, am, up, m) in r.items():
        print(f"  {c:8} tốt nhất {bm:.3f} · trung bình dòng {am:.3f} · có ▲ {'có' if up else 'KHÔNG'} · " + " ".join(f"{l}={v:.2f}" for l, v in m.items()))
        total.setdefault(c, []).append((bm, am))
print("\n## 5 vùng")
for c, v in total.items():
    print(f"  {c:8} tốt nhất {st.mean(x for x,_ in v):.3f} · trung bình dòng {st.mean(y for _,y in v):.3f} · thấp nhất vùng {min(x for x,_ in v):.3f}")
