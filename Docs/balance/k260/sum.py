#!/usr/bin/env python3
"""Gộp jsonl của k260.test.ts và chấm từng AC: Đạt / Không đạt / Chưa đủ. Chạy: python3 -I sum.py out.jsonl [...]
Ván trùng khoá (chạy lại) lấy dòng sau cùng. Chạy thêm hạt (K_SEED0=3 K_SEEDS=9) vào cùng tệp thì được gộp (TECH-103-HE câu M5)."""
import json, sys, statistics as st
from collections import defaultdict

OLD = ["guardian", "mage", "ranger"]
CLASSES = OLD + ["assassin", "alchemist", "beastmaster"]
REGIONS = ["forest", "crystal_mine", "mist_swamp", "gear_citadel", "sun_moon_castle"]
BOSS_CELLS = [("gear_citadel", 40), ("sun_moon_castle", 50)]
LANES = ["khien_day_len", "giao_xuyen_nay", "set_nhay", "phep_kich_phep", "dau_chong", "ha_mot_no_nhieu"]
SEEDS = 3

rows, revs = {}, set()
for f in sys.argv[1:]:
    for line in open(f):
        try: r = json.loads(line)
        except ValueError: continue
        rows[tuple(r.get(x) for x in ("kind", "arm", "cls", "region", "level", "n", "seed", "order", "adds", "he"))] = r
        revs.add(r.get("rev", ""))
cells = defaultdict(dict)  # (kind, cls, region, level, n, order, adds, arm) -> seed -> ván
for r in rows.values():
    cells[(r["kind"], r["cls"], r["region"], r["level"], r["n"], r.get("order", ""), r.get("adds", False), r["arm"])][r["seed"]] = r

if len(revs) > 1:
    print(f"**CẢNH BÁO:** các ván đến từ nhiều bản mã khác nhau ({', '.join(sorted(map(str, revs)))}): không so được, đo lại trên cùng một bản.\n")

def med(d, seeds, f): return st.median(d[x][f] for x in seeds)
def div(a, b): return a / b if b else (1.0 if not a else float("inf"))
def mark(ok): return "Đạt" if ok else "Không đạt"
def table(head, body):
    print("| " + " | ".join(head) + " |\n|" + "---|" * len(head))
    for row in body: print("| " + " | ".join(map(str, row)) + " |")
    print()

def pair(key, base_key):
    """Hai ô cùng hạt: (ván nhánh, ván đối chứng, danh sách hạt chung)."""
    a, b = cells.get(key, {}), cells.get(base_key, {})
    return a, b, sorted(set(a) & set(b))

# ---------- bảng chung: mỗi ô, mỗi nhánh so với base cùng hạt ----------
body = []
for k in sorted(cells):
    if k[-1] == "base": continue
    a, b, s = pair(k, k[:-1] + ("base",))
    if not s: continue
    sb, sa = med(b, s, "secs"), med(a, s, "secs")
    kind, cls, region, level, n, order, adds, arm = k
    body.append([f"{kind}/{cls}/{region}/{level}/{n}" + (f"/{order}" if order else "") + ("/quái phụ" if adds else ""), arm,
                 f"{sum(b[x]['won'] for x in s)} → {sum(a[x]['won'] for x in s)} / {len(s)}", f"{sb} → {sa}", f"{100 * (1 - div(sa, sb)):+.1f}",
                 f"{med(b, s, 'downs')} → {med(a, s, 'downs')}", f"{med(b, s, 'hpLostPerMin')} → {med(a, s, 'hpLostPerMin')}",
                 "/".join(str(sum(a[x].get(f, 0) for x in s)) for f in ("strong", "weak", "casts"))])
print("## Số đo")
table(["ô", "nhánh", "thắng (base → nhánh)", "giây giữa", "% rút", "ngã", "% máu/phút", "▲/▽/bấm K"], body)

verdicts = []
def verdict(ac, results, have, want, note=""):
    """results: danh sách (đạt?, đủ hạt?) của các ô đã có."""
    if any(not ok for ok, _ in results): v = "Không đạt"
    elif have < want or not all(full for _, full in results): v = "Chưa đủ"
    else: v = "Đạt"
    verdicts.append([ac, v, f"{have}/{want}", note])

# ---------- Đ1: AC-103E-4-1 / 4-2 (mê cung, elem so base) ----------
cell_rows, ratio, hp, e41, e42 = [], {}, {}, [], []
for (kind, cls, region, level, n, order, adds, arm), a in sorted(cells.items()):
    if kind != "maze" or arm != "elem" or n not in (1, 3): continue
    b = cells.get((kind, cls, region, level, n, order, adds, "base"), {})
    s = sorted(x for x in set(a) & set(b) if not b[x].get("he"))
    if not s: continue
    t = div(med(a, s, "secs"), med(b, s, "secs"))
    h = div(med(a, s, "hpLostPerMin"), med(b, s, "hpLostPerMin"))
    wa, wb = sum(a[x]["won"] for x in s), sum(b[x]["won"] for x in s)
    ratio[(cls, region, n)], hp[(cls, region, n)] = t, h
    full = len(s) >= SEEDS
    e41.append((0.85 <= t <= 1.15, full)); e42.append((wa >= wb, full))
    cell_rows.append([cls, region, n, len(s), f"{t:.3f}", mark(0.85 <= t <= 1.15), f"{h:.3f}", f"{wb} → {wa}", mark(wa >= wb)])
if cell_rows:
    print("## AC-103E-4-1 / 4-2 · từng ô (elem / base)")
    table(["nghề", "vùng", "bé", "hạt", "thời gian ×", "4-1 ô (0,85–1,15)", "% máu ×", "thắng", "4-2 thắng"], cell_rows)
    body = []
    for n in (1, 3):
        meds = {}
        for cls in CLASSES:
            v = [ratio[(cls, r, n)] for r in REGIONS if (cls, r, n) in ratio]
            if not v: continue
            meds[cls] = st.median(v)
            ok, full = 0.92 <= meds[cls] <= 1.05, len(v) == len(REGIONS)
            e41.append((ok, full))
            body.append([n, f"{cls}: trung vị {len(v)} vùng ×{meds[cls]:.3f}", "0,92–1,05", mark(ok) if full or not ok else "Chưa đủ"])
        if meds:
            gap = max(meds.values()) - min(meds.values())
            ok, full = gap <= 0.08, len(meds) == len(CLASSES)
            e41.append((ok, full))
            body.append([n, f"chênh giữa nghề {gap:.3f}", "≤ 0,08", mark(ok) if full or not ok else "Chưa đủ"])
        if "mage" in meds and all(c in meds for c in OLD):
            lim = st.median(meds[c] for c in OLD)
            ok = meds["mage"] <= lim
            full = all((c, r, n) in ratio for c in OLD for r in REGIONS)
            e42.append((ok, full))
            body.append([n, f"Pháp sư ×{meds['mage']:.3f}", f"≤ trung vị ba nghề cũ {lim:.3f}", mark(ok) if full or not ok else "Chưa đủ"])
        g = [hp[("guardian", r, n)] for r in REGIONS if ("guardian", r, n) in hp]
        if g:
            ok, full = st.median(g) <= 1.10, len(g) == len(REGIONS)
            e42.append((ok, full))
            body.append([n, f"Hộ vệ % máu mất ×{st.median(g):.3f} (ô cao nhất ×{max(g):.3f})", "≤ 1,10", mark(ok) if full or not ok else "Chưa đủ"])
    table(["bé", "số", "ngưỡng", "kết"], body)
    for n in (1, 3):
        for c in OLD:
            if (c, REGIONS[0], n) not in ratio: e42.append((True, False))
want = len(CLASSES) * len(REGIONS) * 2
verdict("AC-103E-4-1", e41, len(ratio), want)
verdict("AC-103E-4-2", e42, len(ratio), want, "tốc chạy / đánh Xạ thủ kiểm bằng vitest, không đo ở đây")

# ---------- Đ2 trùm: AC-103T-1-2 (một mình) / 1-3 (quái phụ) ----------
for ac, want_adds in (("AC-103T-1-2", False), ("AC-103T-1-3", True)):
    body, res = [], []
    for lane in LANES:
        for tier in (3, 4):
            for region, level in BOSS_CELLS:
                for k in sorted(cells):
                    kind, cls, reg, lv, n, order, adds, arm = k
                    if kind != "boss" or arm != f"lane:{lane}:{tier}" or (reg, lv) != (region, level) or n != 1 or adds != want_adds or order not in "ABC" or not order: continue
                    a, b, s = pair(k, k[:-1] + ("base",))
                    if not s: continue
                    p = 1 - div(med(a, s, "secs"), med(b, s, "secs"))
                    killed = all(a[x]["won"] and b[x]["won"] for x in s)
                    ok = abs(p) <= 0.167 and killed
                    res.append((ok, len(s) >= SEEDS))
                    body.append([lane, f"T{tier}", region, order, len(s), f"{100 * p:+.1f} %", mark(ok) + ("" if killed else " (có ván không hạ được trùm)")])
    if body:
        print(f"## {ac} · trùm{' có quái phụ' if want_adds else ''} (dương = nhanh hơn không Lối)")
        table(["Lối", "tầng", "vùng", "thứ tự", "hạt", "% rút", "kết (±16,7 %)"], body)
    verdict(ac, res, len(res), len(LANES) * 2 * len(BOSS_CELLS) * 3)

# ---------- AC-103T-1-4: mê cung T4 so T3 ----------
body, res = [], []
for lane in LANES:
    for region, level in BOSS_CELLS:
        for k in sorted(cells):
            kind, cls, reg, lv, n, order, adds, arm = k
            if kind != "maze" or arm != f"lane:{lane}:4" or (reg, lv) != (region, level): continue
            a, b, s = pair(k, k[:-1] + (f"lane:{lane}:3",))
            if not s: continue
            p = 1 - div(med(a, s, "secs"), med(b, s, "secs"))
            ok = p <= 0.15
            res.append((ok, len(s) >= SEEDS))
            he = "bật" if all(a[x].get("he") and b[x].get("he") for x in s) else "TẮT"
            body.append([lane, region, n, he, len(s), f"{100 * p:+.1f} %", mark(ok)])
if body:
    print("## AC-103T-1-4 · mê cung, T4 so T3 (dương = T4 nhanh hơn)")
    table(["Lối", "vùng", "bé", "hệ", "hạt", "T4 rút so T3", "kết (≤ 15 %)"], body)
verdict("AC-103T-1-4", res, len(res), len(LANES) * len(BOSS_CELLS))

# ---------- AC-103T-1-5: trùm choáng ≤ 1/7 thời gian trận ----------
body, res = [], []
for k in sorted(cells):
    kind, cls, region, level, n, order, adds, arm = k
    if kind != "boss" or not arm.startswith("lane:"): continue
    d = cells[k]
    frac = max(div(x.get("stunSecs", 0), x["secs"]) for x in d.values())
    ok = frac <= 1 / 7
    res.append((ok, len(d) >= SEEDS))
    b = cells.get(k[:-1] + ("base",), {})
    bf = f"{100 * max(div(x.get('stunSecs', 0), x['secs']) for x in b.values()):.1f} %" if b else "?"
    body.append([arm[5:], region, order or "-", "có" if adds else "không", len(d), f"{100 * frac:.1f} %", bf, mark(ok)])
if body:
    print("## AC-103T-1-5 · thời gian trùm bị choáng (ván xấu nhất của ô)")
    table(["Lối:tầng", "vùng", "thứ tự", "quái phụ", "hạt", "choáng / trận", "không Lối", "kết (≤ 14,3 %)"], body)
verdict("AC-103T-1-5", res, len(res), len(LANES) * 2 * len(BOSS_CELLS) * 3 * 2, "ô = Lối × tầng × vùng × thứ tự × quái phụ")

# ---------- AC-103T-1-7: bảng thời gian hạ trùm sáu nghề, không Lối ----------
body, have = [], 0
for cls in CLASSES:
    row = [cls]
    for region, level in BOSS_CELLS:
        v = [x for k, d in cells.items() if k[:5] == ("boss", cls, region, level, 1) and k[6] is False and k[7] == "base" for x in d.values()]
        have += bool(v)
        row.append(f"{st.median(x['secs'] for x in v)} s · hạ {sum(x['won'] for x in v)}/{len(v)}" if v else "-")
    body.append(row)
if have:
    print("## AC-103T-1-7 · hạ trùm một mình, không Lối (không ngưỡng)")
    table(["nghề", "Thành 40", "Lâu Đài 50"], body)
verdicts.append(["AC-103T-1-7", "Đạt" if have == 12 else "Chưa đủ", f"{have}/12", "chỉ cần đủ bảng"])

print("## Kết luận")
table(["AC", "kết", "ô có / cần", "ghi chú"], verdicts)
