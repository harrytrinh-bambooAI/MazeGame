# P6H · Chạy lại TC nhạc 4 vùng bằng hook ép pha (music-rerun)
Phiên bản: v1.00 · 2026-12-14 · Anna (QT-2)

Nguồn: nhánh `feat/qa-music-hook` 2a4b2eb (hook `__mca.setMusicPhase` / `__mca.music`, `Docs/qa/README.md` v1.03). Chạy: vite dev cổng 5254 với `?dev`, Chromium Playwright 640×360, hero có god, ghi âm bằng MediaRecorder gắn vào nút ra loa + log lịch phát `OscillatorNode.start` / `linearRamp`; video trang bằng recordVideo (không có tiếng). Mỗi vùng: ngày 12 s → ép đêm (crossfade 8 s) → ép boss (1,5 s) → trả tự động (2 s). Không sửa code. Script ở /tmp/anna-qa (không vào repo). Số liệu đầy đủ: `Docs/qa/evidence/music-rerun/analysis.txt`, `*_music.json`.

## Kết quả
| TC | Kết quả | Tải lúc bắt đầu quay | BPM ngày / đêm / boss (lịch phát; âm ghi) | Crossfade | Im / bụp / lịch muộn |
|---|---|---|---|---|---|
| TC-M4CASTLE-23-1 | Pass | 2,5 | 120 / 96 / 140 (120,0 / 96,15 / 140,19; 119,75 / 95,75 / 139,5) | ngày→đêm 8,0 s; boss 1,5 s | 0 đoạn im trong crossfade; bước mẫu lớn nhất 0,099; muộn tối đa 9 ms |
| TC-M4MINE-23-1 | Pass | 7,3 | 112 / 80 / 126 (âm 111,75 / 79,75 / 125,75) | 8,0 s; 1,5 s | 0 im; muộn 0 ms |
| TC-M4SWAMP-24-1 | Pass | 9,4 | 100 / 80 / 120 (âm 99,75 / —* / 119,75) | 8,0 s; 1,5 s | 0 im; muộn tối đa 35 ms |
| TC-M4GEAR-24-1 | TBD | 10 (lên 14 khi quay) | 120 / 90 / 132 (âm 119,75 / 89,75 / 131,75) | 8,0 s; 1,5 s | 1 đoạn im 0,14 s lúc hết crossfade (chu kỳ 5,33 s = nghỉ nhịp); muộn tối đa 174 ms |
*Đêm Đầm ít nốt: ước lượng từ âm ghi nhiễu (159), lịch phát cho 80 BPM khớp lưới 100 %.

Lớp boss Lâu Đài (phụ): đổi mood bằng `Music.setMood` (không qua UI): số nốt 183 (GĐ1) → 223 (GĐ2 ngày) → 222 (GĐ2 đêm) → 254 (GĐ3): lớp thêm có bật; không phân biệt được nhạc cụ từ tín hiệu, chi tiết lớp dựa vào vitest `regionMusic.test`.

## Ghi chú
- Tải: chỉ bắt đầu quay khi `uptime` 1 phút < 10 (ghi ở `*_music.json` mục loadBefore/loadAfter); tải tăng dần trong chuỗi là do chính lượt quay (Chromium + vite) và agent khác.
- TC-M4GEAR-24-1 chưa đóng: cần hook ép GĐ boss (Mason) để nghe lớp GĐ2 guitar, GĐ3 dây + hợp xướng, và ghi lại lúc tải < 10.
- Hook: `setMusicPhase(null)` trả về trạng thái cũ (boss) rồi mới đổi sau; `music()` đọc sau vài giây đã đúng bài ngày (không phải lỗi, chỉ lưu ý khi viết test).
- Độ tin cậy: BPM/crossfade cao (đo từ lịch phát và âm ghi khớp); "không rớt tiếng" trung bình (tín hiệu, không có tai người).
- Bug mới: không.

## Lịch sử
- v1.00 · 2026-12-14 · tạo · Anna (QT-2)
