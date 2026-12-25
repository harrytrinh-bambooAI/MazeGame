#!/usr/bin/env python3
"""Sinh REPORT.md (Phiên bản v1.00) cho bộ video vùng từ markers + ffprobe. Ghi chú lỗi game đọc từ <ROOT>/report-notes.json {vùng: "…"}.
Dùng: python3 tools/video/make-report.py
"""
import json, os, subprocess, datetime
ROOT = os.environ.get('OUT', '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/regions-v1.00')
ORDER = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']


def probe(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,codec_type,width,height:format=duration', '-of', 'json', f], capture_output=True, text=True)
    d = json.loads(r.stdout)
    s = {x['codec_type']: x for x in d['streams']}
    ok = s.get('video', {}).get('codec_name') == 'h264' and s['video'].get('width') == 1920 and s['video'].get('height') == 1080 and s.get('audio', {}).get('codec_name') == 'aac' and s.get('subtitle', {}).get('codec_name') == 'mov_text'
    return float(d['format']['duration']), ok


notes = json.load(open(os.path.join(ROOT, 'report-notes.json'))) if os.path.exists(os.path.join(ROOT, 'report-notes.json')) else {}
rows, detail = [], []
for i, r in enumerate(ORDER, 1):
    f = os.path.join(ROOT, f'{i:02d}-{r}.mp4')
    dur, ok = probe(f) if os.path.exists(f) else (0, False)
    runs = {}
    for k in ('maze', 'boss'):
        p = os.path.join(ROOT, 'raw', r, f'markers-{k}.json')
        if os.path.exists(p):
            runs[k] = json.load(open(p))
    def st(v):
        ex = any(m['type'] == 'exit' for m in v['markers'])
        bd = any(m['type'] == 'boss' and m['note'] == 'boss ngã' for m in v['markers'])
        return 'ra cổng' if ex else ('không có cổng ra (Làng): cả 3 người ở lại Làng' if v.get('level') == 'village' else None) or ('hạ boss, chưa ra cổng' if bd else 'KHÔNG')
    reached = ' / '.join(f"{k}: {st(v)}" for k, v in runs.items())
    solo = any(v.get('solo') for v in runs.values())
    skips = sum(v['skips'] for v in runs.values())
    probs = sorted({x for v in runs.values() for x in v.get('problems', [])})
    nar = os.path.join(ROOT, f'narration_{r}.json')
    est = json.load(open(nar)).get('markers_estimated', []) if os.path.exists(nar) else []
    rows.append(f"| {r} | {'1 người (Làng không vào LAN được)' if solo else '3 người LAN'} | {reached} | {skips} | {dur:.0f} s | {'đủ 3 stream' if ok else 'THIẾU / SAI'} | {notes.get(r, '')} |")
    detail.append(f"- **{r}**: bot kẹt/lỗi quay: {', '.join(probs) or 'không'}; mốc cảnh phải ước lượng (không có sự kiện thật): {', '.join(est) or 'không'}.")

now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
out = f"""# REPORT · 6 video vùng (walkthrough cho trẻ) · MazeGame 0.4.0
Phiên bản: v1.00 · {now} · (Dev FE) Hank · thẻ K-251225-02

Nguồn quay: nhánh `feat/video-regions` (từ `integrate/0.4.0`), relay LAN thật, 3 trình duyệt headless 1280×720. Công cụ: `tools/video/record-party.mjs`, `tools/video/build-region.py`.
Lời thoại: `script/<vùng>.json` của Celine (BA); TTS Google Cloud `vi-VN-Chirp3-HD-Charon`, tốc độ 0,9.

| Vùng | Quay | 3 người tới đích? (màn mê cung / phòng boss) | Số lần skip | Thời lượng | ffprobe (h264 1920×1080 + aac + mov_text) | Lỗi game thấy được |
|---|---|---|---|---|---|---|
""" + '\n'.join(rows) + f"""

## Chi tiết quay
""" + '\n'.join(detail) + f"""

## Lỗi / hạn chế chung
- Cả đội dùng lệnh thử (cheat) nâng cấp 50 để có đủ chiêu K/L/Space và bất tử (video để xem, không phải chơi thật).
- Bot chỉ lái Bơ (host). Sữa và Kem do bộ bám theo + đánh gần quái: bot của client tính theo anh hùng chỗ 0 nên lệch.
- Ngã, đỡ dậy (giữ E) và Giúp (phím F) được dàn cảnh bằng hook test (`partyDown`, `partyHurt`) giống `tests/e2e/lan_party.spec.ts`.
- Chỗ bot kẹt: dịch cả đội tới ô cổng ra bằng hook `partyMove` rồi bấm E, ghi mốc `skip` (video hiện chữ "tua nhanh").
- Boss không hạ được bằng bot trong thời gian quay: khi boss đã thức và hết bất tử, hook đặt máu 1% rồi gọi `boss.takeHit` liên tiếp tới khi ngã (pha boss đổi theo từng đòn, đòn bị trần), ghi mốc `skip`. Bảng thưởng boss (bossPick) được bấm tự động ở cả 3 máy để mở lối ra.
- **Cảnh cơ chế vùng (mechanic:*) chưa có mốc thật** ở các mục ghi "ước lượng" ở trên: video đặt thẻ ở thời điểm nội suy trong đoạn quay, nên hình phía sau thẻ có thể chưa đang chiếu đúng cơ chế đó. Cần quay bổ sung có dàn cảnh từng cơ chế (việc kế tiếp).
- Chiêu L của Bơ/Sữa hiếm khi phát ra trong cảnh quay (mốc `skill:<nghề>:L` ít); thẻ chiêu khớp theo nghề, nên thẻ có thể hiện lúc đang chiếu chiêu K.

## Lịch sử
- v1.00 · {now} · tạo · (Dev FE) Hank
"""
open(os.path.join(ROOT, 'REPORT.md'), 'w').write(out)
print('REPORT.md ok')
