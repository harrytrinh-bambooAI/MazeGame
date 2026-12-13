# P6H · Chạy lại TC nhạc 4 vùng bằng hook ép pha (music-rerun)
Phiên bản: v1.01 · 2026-12-14 · Anna (QT-2)

Nguồn: nhánh `feat/qa-music-hook` 2a4b2eb (hook `__mca.setMusicPhase` / `__mca.music`, `Docs/qa/README.md` v1.03). Chạy: vite dev cổng 5254 với `?dev`, Chromium Playwright 640×360, hero có god, ghi âm bằng MediaRecorder gắn vào nút ra loa + log lịch phát `OscillatorNode.start` / `linearRamp`; video trang bằng recordVideo (không có tiếng). Mỗi vùng: ngày 12 s → ép đêm (crossfade 8 s) → ép boss (1,5 s) → trả tự động (2 s). Không sửa code. Script ở /tmp/anna-qa (không vào repo). Số liệu đầy đủ: `Docs/qa/evidence/music-rerun/analysis.txt`, `*_music.json`.

## Kết quả
| TC | Kết quả | Tải lúc bắt đầu quay | BPM ngày / đêm / boss (lịch phát; âm ghi) | Crossfade | Im / bụp / lịch muộn |
|---|---|---|---|---|---|
| TC-M4CASTLE-23-1 | Pass | 2,5 | 120 / 96 / 140 (120,0 / 96,15 / 140,19; 119,75 / 95,75 / 139,5) | ngày→đêm 8,0 s; boss 1,5 s | 0 đoạn im trong crossfade; bước mẫu lớn nhất 0,099; muộn tối đa 9 ms |
| TC-M4MINE-23-1 | Pass | 7,3 | 112 / 80 / 126 (âm 111,75 / 79,75 / 125,75) | 8,0 s; 1,5 s | 0 im; muộn 0 ms |
| TC-M4SWAMP-24-1 | Pass | 9,4 | 100 / 80 / 120 (âm 99,75 / —* / 119,75) | 8,0 s; 1,5 s | 0 im; muộn tối đa 35 ms |
| TC-M4GEAR-24-1 | Pass (lượt 2) | 4,5 | 120 / 90 / 132 (âm 119,75 / 89,75 / 131,75) | 8,0 s; 1,5 s | đoạn im 0,14–0,25 s chu kỳ 5,33 s = nghỉ nhịp (khoảng cách nốt lớn nhất 0,334 s); lượt 2 muộn 0 ms |
*Đêm Đầm ít nốt: ước lượng từ âm ghi nhiễu (159), lịch phát cho 80 BPM khớp lưới 100 %.

Lớp boss Lâu Đài (phụ): đổi mood bằng `Music.setMood` (không qua UI): số nốt 183 (GĐ1) → 223 (GĐ2 ngày) → 222 (GĐ2 đêm) → 254 (GĐ3): lớp thêm có bật; không phân biệt được nhạc cụ từ tín hiệu, chi tiết lớp dựa vào vitest `regionMusic.test`.

## Ghi chú
- Tải: chỉ bắt đầu quay khi `uptime` 1 phút < 10 (ghi ở `*_music.json` mục loadBefore/loadAfter); tải tăng dần trong chuỗi là do chính lượt quay (Chromium + vite) và agent khác.
- TC-M4GEAR-24-1 đóng ở lượt 2 (nhánh `qa/music-rerun-2`, hook 17a621a, `evidence/music-rerun-2/`): lớp boss Thành Cổ GĐ2 `[[guitar]]`, GĐ3 `[[guitar],[strings,choir]]`; Lâu Đài GĐ2 ngày `[[brass]]`, đêm `[[pad,bell]]`, GĐ3 `[[lead,brass]]` (từ `__mca.music()`, khớp `tracks.ts`). Đoạn im 5,33 s ở Thành Cổ đêm là nghỉ nhịp: arp đặt nốt mỗi 2 bước (0,333 s), nốt ngắn tắt trước nốt kế; vị trí im giống hệt lượt tải 15 (70 lịch muộn, tối đa 129 ms) và lượt tải 4,5 (0 muộn) nên không do rớt tiếng; trong crossfade khoảng cách nốt lớn nhất 0,125 s.
- Giới hạn: lớp xác nhận bằng trạng thái `music()` + lịch phát, chưa có tai người nghe; độ tin cậy cao cho "lớp có bật đúng", trung bình cho "nghe hay").
- Hook: `setMusicPhase(null)` trả về trạng thái cũ (boss) rồi mới đổi sau; `music()` đọc sau vài giây đã đúng bài ngày (không phải lỗi, chỉ lưu ý khi viết test).
- Độ tin cậy: BPM/crossfade cao (đo từ lịch phát và âm ghi khớp); "không rớt tiếng" trung bình (tín hiệu, không có tai người).
- Bug mới: không.

## Lịch sử
- v1.01 · 2026-12-14 · +lượt 2: TC-M4GEAR-24-1 Pass, lớp boss GĐ2/GĐ3 Thành Cổ + Lâu Đài, đoạn im 5,33 s = nghỉ nhịp · Anna (QT-2)
- v1.00 · 2026-12-14 · tạo · Anna (QT-2)
