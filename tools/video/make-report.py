#!/usr/bin/env python3
"""Sinh REPORT.md (Phiên bản v1.01) cho bộ video vùng từ markers + narration + ffprobe.
Ghi chú lỗi game đọc từ <ROOT>/report-notes.json {vùng: "…"}; phần "Lỗi / hạn chế" viết tay đọc từ <ROOT>/report-extra.md (nếu có).
Dùng: python3 tools/video/make-report.py
"""
import json, os, subprocess, datetime
ROOT = os.environ.get('OUT', '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.01')
ORDER = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']


def probe(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,codec_type,width,height:format=duration', '-of', 'json', f], capture_output=True, text=True)
    d = json.loads(r.stdout)
    s = {x['codec_type']: x for x in d['streams']}
    ok = s.get('video', {}).get('codec_name') == 'h264' and s['video'].get('width') == 1920 and s['video'].get('height') == 1080 and s.get('audio', {}).get('codec_name') == 'aac' and s.get('subtitle', {}).get('codec_name') == 'mov_text'
    return float(d['format']['duration']), ok


def rd(name, default=''):
    p = os.path.join(ROOT, name)
    return open(p).read() if os.path.exists(p) else default


notes = json.loads(rd('report-notes.json', '{}'))
rows, detail, cards = [], [], []
tot_ok = tot_pz = 0
for i, r in enumerate(ORDER, 1):
    f = os.path.join(ROOT, f'{i:02d}-{r}.mp4')
    dur, ok = probe(f) if os.path.exists(f) else (0, False)
    runs = {}
    for k in ('maze', 'room', 'boss'):
        p = os.path.join(ROOT, 'raw', r, f'markers-{k}.json')
        if os.path.exists(p):
            runs[k] = json.load(open(p))

    def st(v):
        ex = any(m['type'] == 'exit' for m in v['markers'])
        bd = any(m['type'] == 'boss' and m['note'] == 'boss ngã' for m in v['markers'])
        if v.get('kind') == 'room':
            return 'cảnh riêng 1 người'
        return 'ra cổng' if ex else ('không có cổng ra (Làng): cả 3 người ở lại Làng' if v.get('level') == 'village' else None) or ('hạ boss, chưa ra cổng' if bd else 'KHÔNG')

    reached = ' / '.join(f"{k}: {st(v)}" for k, v in runs.items())
    skips = sum(v['skips'] for v in runs.values())
    probs = sorted({x for v in runs.values() for x in v.get('problems', [])})
    nd = json.loads(rd(f'narration_{r}.json', '{}'))
    est = nd.get('markers_estimated', [])
    pz = [x for x in nd.get('items', []) if x['kind'].startswith('pause:')]
    okp = [x for x in pz if x.get('focus_real') and not x.get('marker_estimated')]
    tot_ok += len(okp)
    tot_pz += len(pz)
    quay = '3 người LAN' + (' (+ cảnh phòng xoay quay riêng 1 người)' if 'room' in runs else '')
    rows.append(f"| {r} | {quay} | {reached} | {skips} | {dur:.0f} s | {'đủ 3 stream' if ok else 'THIẾU / SAI'} | {len(okp)}/{len(pz)} | {notes.get(r, '')} |")
    cards.append(f"| {r} | {len(okp)}/{len(pz)} | " + '; '.join(f"{x['id']} {x['cue']}{'' if x in okp else ' ✗'}" for x in pz) + ' |')
    detail.append(f"- **{r}**: lỗi/vấn đề khi quay: {'; '.join(probs) or 'không'}. Mốc cảnh (segment) còn ước lượng: {', '.join(est) or 'không'}.")

now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
out = f"""# REPORT · 6 video vùng (walkthrough cho trẻ) · MazeGame 0.4.0
Phiên bản: v1.01 · {now} · (Dev FE) Hank · thẻ K-251225-04 (thay v1.00 của K-251225-02: mốc cơ chế THẬT, thẻ khoanh đúng vật)

Nguồn quay: nhánh `feat/video-regions`, relay LAN thật, 3 trình duyệt headless 1280×720. Công cụ: `tools/video/record-party.mjs` (+ `stage.mjs`, `cues.mjs`, `ui-cues.mjs`, `record-room.mjs`), `tools/video/build-region.py`.
Lời thoại: `script/<vùng>.json` của Celine (BA, v1.01–v1.02); TTS Google Cloud `vi-VN-Chirp3-HD-Charon`, tốc độ 0,9 (cache dùng lại từ v1.00).

| Vùng | Quay | 3 người tới đích? (màn mê cung / phòng boss) | Số lần skip | Thời lượng | ffprobe (h264 1920×1080 + aac + mov_text) | Thẻ khoanh đúng? (đúng/tổng thẻ pause) | Lỗi game thấy được |
|---|---|---|---|---|---|---|---|
""" + '\n'.join(rows) + f"""

**Tổng thẻ pause khoanh đúng vật: {tot_ok}/{tot_pz}.** Thẻ "đúng" = mốc thật phát ra lúc dàn cảnh, kèm toạ độ màn hình của đúng vật thể (chìa, bẫy, công tắc, cần gạt, boss, nhân vật ra chiêu, khung giao diện); không nội suy.

## Thẻ pause từng vùng
| Vùng | Đúng/tổng | Thẻ (✗ = mốc nội suy hoặc không có toạ độ) |
|---|---|---|
""" + '\n'.join(cards) + f"""

Khung kiểm tra: `frames/<NN>-<vùng>_<id thẻ>.png` (1 khung giữa mỗi thẻ pause) và `frames/<NN>-<vùng>_1..4.png` (4 khung rải trong video).

## Chi tiết quay
""" + '\n'.join(detail) + "\n\n" + rd('report-extra.md') + f"""
## Lịch sử
- v1.01 · {now} · dàn cảnh từng cơ chế bằng hook test (VID-02), mốc có toạ độ vật thể, thẻ chiêu ép đúng phím, thẻ boss khoanh đúng boss · (Dev FE) Hank
- v1.00 · 2026-12-25 17:43 · tạo (regions-v1.00) · (Dev FE) Hank
"""
open(os.path.join(ROOT, 'REPORT.md'), 'w').write(out)
print('REPORT.md ok', tot_ok, '/', tot_pz)
