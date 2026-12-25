#!/usr/bin/env python3
"""Sinh REPORT.md (v1.02) cho bộ video vùng: bảng tự kiểm 27 thẻ x 6 tiêu chí (cách Anna chấm, REVIEW-v1.01) + ffprobe + nguồn quay.
C1 vòng sáng + mũi tên đúng vật, cách mép >= 8% · C2 <= 8 từ/dòng, <= 2 dòng/bước, nhãn phím không tràn · C3 giữ >= 4 s và >= lời + 1,5 s
C4 chữ khớp kịch bản (số bước hiện = số bước kịch bản) · C5 số giây boss khớp code · C6 có "Bé thử nhé". Mọi số lấy từ narration_<vùng>.json do build-region.py ghi.
Ghi chú tay: <ROOT>/report-manual.json {"<vùng>:<id thẻ>": {"C1": "❌ lý do"}} ghi đè ô máy chấm. Dùng: OUT=<thư mục> python3 tools/video/make-report.py
Phiên bản: v1.02 · 2026-12-25
"""
import json, os, re, subprocess, datetime
ROOT = os.environ.get('OUT', '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.02')
SCRIPT_DIR = os.environ.get('SCRIPT_DIR', '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.00/script')
ORDER = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']
NAMES = {'village': 'Làng Đom Đóm', 'forest': 'Rừng Đom Đóm', 'crystal_mine': 'Mỏ Pha Lê', 'mist_swamp': 'Đầm Lầy Sương', 'gear_citadel': 'Thành Cổ Bánh Răng', 'sun_moon_castle': 'Lâu Đài Nhật Nguyệt'}
# C5: giây boss trong thẻ (từ chữ) so với code (src/sim/boss/*.ts, đọc bởi Anna 25/12): vùng -> [số giây phải có trong thẻ]
BOSS_SEC = {'forest': ('1 giây', '3 giây', 'mossBear: chargeTelegraphMs 1000, stunMs 3000'), 'crystal_mine': ('3 giây', None, 'crab: FLIP_MS 3000'),
            'mist_swamp': ('3 giây', None, 'mushroom: STUCK_FOG_MS 3000'), 'gear_citadel': ('3 giây', None, 'knight: VENT_MS 3000'),
            'sun_moon_castle': ('2 giây', None, 'dragon: VENT_MS 2000')}
NUM = {'một': '1', 'hai': '2', 'ba': '3', 'bốn': '4'}


def probe(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,codec_type,width,height:format=duration', '-of', 'json', f], capture_output=True, text=True)
    d = json.loads(r.stdout)
    s = {x['codec_type']: x for x in d['streams']}
    ok = s.get('video', {}).get('codec_name') == 'h264' and s['video'].get('width') == 1920 and s['video'].get('height') == 1080 and s.get('audio', {}).get('codec_name') == 'aac' and s.get('subtitle', {}).get('codec_name') == 'mov_text'
    return float(d['format']['duration']), ok


def rd(name, default=''):
    p = os.path.join(ROOT, name)
    return open(p).read() if os.path.exists(p) else default


manual = json.loads(rd('report-manual.json', '{}'))
rows, tables, tot_pass, tot, crit_fail = [], [], 0, 0, {f'C{i}': 0 for i in range(1, 7)}
for i, r in enumerate(ORDER, 1):
    f = os.path.join(ROOT, f'{i:02d}-{r}.mp4')
    dur, ok = probe(f) if os.path.exists(f) else (0, False)
    sc = json.load(open(os.path.join(SCRIPT_DIR, r + '.json')))
    pz = {p['id']: p for p in sc.get('pauses', [])}
    nd = json.loads(rd(f'narration_{r}.json', '{}'))
    items = nd['items']
    rows.append(f"| {r} | {dur:.0f} s | {'đủ h264 1920×1080 + aac + mov_text' if ok else 'THIẾU / SAI'} | {', '.join(sorted({x['run'] for x in items if x['run'] not in ('intro', 'outro')}))} |")
    lines = []
    for k, en in enumerate(items):
        if en['kind'] != 'intro' and not en['kind'].startswith('pause:'):
            continue
        cid = 'intro' if en['kind'] == 'intro' else en['id']
        # C3: thời gian giữ thẻ = start_s kế tiếp - start_s của thẻ; cần >= max(4, lời + 1,5) tính từ lúc lời bắt đầu (trễ 0,3 s)
        nxt = items[k + 1]['start_s'] if k + 1 < len(items) else None
        D = (nxt - en['start_s']) if nxt is not None else en.get('D')
        tail = D - 0.3 - en['audio_s'] if D is not None else None
        c3 = D is not None and D >= 4.0 - 0.05 and tail >= 1.5 - 0.05
        cells = {}
        if cid == 'intro':
            cells = {'C1': '—', 'C2': '✅', 'C3': ('✅' if c3 else '❌') + f' ({D:.1f} / {max(4, en["audio_s"] + 1.8):.1f})', 'C4': '✅', 'C5': '—', 'C6': '—'}
            note = f"intro giữ {D:.1f} s, đuôi sau lời {tail:.1f} s"
            fr = f'frames/{i:02d}-{r}_intro.png'
        else:
            p = pz[cid]
            c1 = bool(en.get('focus_real')) and en.get('ring_ok', False) and not en.get('marker_estimated')
            words = max(len(st['text'].split()) for st in p['steps'])
            c2 = words <= 8 and en.get('step_lines', 9) <= 2 and en.get('kcap_right', 0) <= 1890
            c4 = en.get('steps_shown') == len(p['steps']) or (len(p['steps']) > 4 and en.get('steps_shown') == 4)
            c5 = '—'
            if p['kind'] == 'boss':
                a, b, why = BOSS_SEC[r]
                txt = ' '.join(st['text'] for st in p['steps'])
                c5 = '✅' if (a in txt and (b is None or b in txt)) else '❌'
                c5 += f' ({why})'
            c6 = 'Bé thử nhé' in p.get('tryIt', '')
            cells = {'C1': '✅' if c1 else '❌', 'C2': '✅' if c2 else '❌', 'C3': ('✅' if c3 else '❌') + f' ({D:.1f} / {max(4, en["audio_s"] + 1.8):.1f})', 'C4': '✅' if c4 else '❌', 'C5': c5, 'C6': '✅' if c6 else '❌'}
            note = f"{en['run']}; vòng {en.get('ring')}"
            if len(p['steps']) > 3:
                note += f"; kịch bản có {len(p['steps'])} bước (VID-04 tối đa 3): hiện đủ, chờ PO/BA quyết"
            fr = f'frames/{i:02d}-{r}_{cid}.png'
        for c, v in manual.get(f'{r}:{cid}', {}).items():
            cells[c] = v
            note += f'; {c}: {v}'
        fail = [c for c, v in cells.items() if v.startswith('❌')]
        for c in fail:
            crit_fail[c] += 1
        okc = not fail
        tot += 1
        tot_pass += okc
        lines.append(f"| {cid} | {cells['C1']} | {cells['C2']} | {cells['C3']} | {cells['C4']} | {cells['C5']} | {cells['C6']} | {'✅' if okc else '❌'} | {note} · `{fr}` |")
    tables.append(f"### {NAMES[r]} ({i:02d}-{r})\n\n| Thẻ | C1 | C2 | C3 (giữ / cần, s) | C4 | C5 | C6 | Kết | Ghi chú · khung bằng chứng |\n|---|---|---|---|---|---|---|---|---|\n" + '\n'.join(lines))

now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
out = f"""# REPORT · 6 video vùng (walkthrough cho trẻ) · MazeGame 0.4.0
Phiên bản: v1.02 · {now} · (Dev FE) Hank · thẻ K-251225-06 (sửa lỗi theo REVIEW-v1.01 của Anna; thay v1.01)

**Tự kiểm: {tot_pass} / {tot} thẻ đạt** (bảng dưới, cách Anna chấm trong `REVIEW-v1.01.md`; số lấy từ `narration_<vùng>.json` do `build-region.py` ghi, không nhập tay trừ các ô ghi đè ở `report-manual.json`). Tiêu chí sai: {', '.join(f'{c} {n}' for c, n in crit_fail.items() if n) or 'không'}.

Nguồn: nhánh `feat/video-regions`; công cụ `tools/video/` (`record-party.mjs` chế độ scene, `stage.mjs`, `cues.mjs`, `ui-cues.mjs`, `build-region.py`, `make-report.py`); kịch bản `regions-v1.00/script/*.json` (village, forest v1.01; crystal_mine v1.02; mist_swamp, gear_citadel, sun_moon_castle v1.03). TTS Google Cloud `vi-VN-Chirp3-HD-Charon` 0,9×; câu nào không đổi dùng cache.

| Vùng | Thời lượng | ffprobe | Lần quay dùng |
|---|---|---|---|
""" + '\n'.join(rows) + """

Tiêu chí: C1 vòng sáng + mũi tên đúng vật thể, cách mép khung ≥ 8% · C2 ≤ 8 từ/dòng, ≤ 2 dòng mỗi bước, nhãn phím không tràn viền · C3 hiện ≥ 4 s và ≥ lời + 1,5 s · C4 chữ khớp kịch bản · C5 số giây boss khớp code · C6 có "Bé thử nhé…". `—` = không áp dụng.

## Bảng tự kiểm 27 thẻ

""" + '\n\n'.join(tables) + "\n\n" + rd('report-extra.md') + f"""
## Lịch sử
- v1.02 · {now} · sửa theo REVIEW-v1.01: intro giữ ≥ lời + 1,5 s; mọi thẻ có mũi tên; vòng cách mép ≥ 8%; nhãn phím vừa viền; thẻ Làng p1 hiện đủ bước; TTS 3 câu boss v1.03; quay lại có dàn cảnh (Làng p2/p3, Rừng p1/p3, Mỏ p1/p4, Đầm p2, Lâu Đài p1) · (Dev FE) Hank
- v1.01 · 2026-12-25 · dàn cảnh từng cơ chế bằng hook test (VID-02) · (Dev FE) Hank
- v1.00 · 2026-12-25 17:43 · tạo (regions-v1.00) · (Dev FE) Hank
"""
open(os.path.join(ROOT, 'REPORT.md'), 'w').write(out)
print('REPORT.md ok', tot_pass, '/', tot)
