# Bug · Anna (QT-2) · P6A Xạ thủ 6 map
Phiên bản: v1.03 · 2026-12-14 · Mia (PO-1) BUG-A-08 Hoãn (PD-470)

Khuôn: `BUG-A-nn | TC | map | nghề | bước | mong đợi | thực tế | ảnh | mức`. Ảnh ở `test-results-p6a-anna/` (từ `Docs/qa/bugs/` là `../../../test-results-p6a-anna/`).

| ID | TC | Map | Nghề | Bước | Mong đợi | Thực tế | Ảnh | Mức |
|---|---|---|---|---|---|---|---|---|
| BUG-A-01 | (chạy map đầy đủ) | Thành Cổ, Lâu Đài | Xạ thủ | `gen:<vùng>:p6a`, bot tự chơi tua x4, bất tử, 240 s thực | Bot (và người) đi hết map tới lối ra | Bot kẹt: Thành Cổ ở ô (19,29) từ ~260 s tới 500 s mô phỏng (còn 35 quái, 1 chìa); Lâu Đài ở ô (35,25) từ ~166 s (còn 57 quái, 0 chìa), cạnh đĩa áp lực/cửa nhật-nguyệt. Chưa chắc là lỗi game (có thể bot không giải được cơ chế phòng xoay/đĩa áp lực); cần Dev xác nhận map giải được bằng tay | stuck-gear_citadel.png, stuck-sun_moon_castle.png, long-gear_citadel-A-end.png, long-sun_moon_castle-A-end.png | nhỏ |
| BUG-A-02 | (boss, không có TC Thủ công) | Boss Đầm Lầy Sương | Xạ thủ | `boss:mist_swamp`, bot bất tử, ~64 s sau `telegraph_slam` | Boss giữ máu giữa trận; bé bất tử không bị đưa về điểm đầu | Boss thành `idle` rồi `dormant`: máu hồi 16425 → 21915 (đầy), bé bị đưa về điểm đầu (672,992). Không rõ quy tắc reset; có thể do bé bị đòn đẩy/rơi vùng nguy hiểm dù bật god | boss-mist_swamp-S14-walk-p1.png, boss-mist_swamp-end.png | nên sửa (cần xác nhận quy tắc) |
| BUG-A-03 | (vào màn) | Rừng, Mỏ, Thành Cổ, Lâu Đài | Xạ thủ | Vào mê cung, chưa di chuyển | Có khoảng đệm đầu màn trước khi quái gần điểm đầu tấn công | Quái báo trước ngay lúc tải: Bọ Pháo Lá (Rừng) tại 17 ms cách 6,0 ô; Tinh Thể (Mỏ) 417 ms cách 5,9 ô; Pháo Bánh Răng (Thành) 217 ms cách 6,0 ô; Long Giáp (Lâu Đài) 17 ms cách 5,0 ô, ảnh Lâu Đài có vòng cam quanh bé ở khung đầu. Bé 5–10 tuổi chưa kịp nhìn màn | forest-00-start.png, sun_moon_castle-00-start.png, crystal_mine-00-start.png | nên sửa |
| BUG-A-04 | TC-M4CASTLE-01-1 | Lâu Đài | Xạ thủ | Vào mê cung, chụp 667×375 | Kim cương vàng khảm mỗi 3 ô | Kim cương cách nhau ~43 px = 1 ô (camera zoom 1,3, tỉ lệ màn 0,52) trên mọi ô; chưa thấy nhịp 3 ô | tc-sun_moon_castle-667x375-day.png | nhỏ (cần Designer xác nhận kỳ vọng) |
| BUG-A-05 | TC-M4GEAR-01-2 | Thành Cổ | Xạ thủ | Lấy mẫu 8 điểm trên map, chụp | Vạch dẫn có ≥ 3 màu khu (đỏ, cam, lime) | Chủ yếu vạch cam/vàng và băng chuyền vàng; không thấy lime/đỏ ở 8 điểm; sàn một số khu xám-xanh | zones-gear-montage.png, tc-gear_citadel-932x430-conveyor-a.png | nhỏ |
| BUG-A-06 | (HUD mục tiêu) | Mỏ, Đầm, Thành Cổ, Lâu Đài | Xạ thủ | Mở màn, đọc khung "MỤC TIÊU" | Nội dung theo vùng (kiểu chìa của vùng) | Câu "Tìm chìa khóa hình lá mở cổng · còn N cửa" y hệt ở mọi vùng (kể cả Mỏ/Thành/Lâu Đài); chữ "hình lá" chỉ đúng với Rừng nếu chìa vùng khác khác hình | tc-gear_citadel-667x375-day.png, tc-sun_moon_castle-667x375-day.png | nhỏ |
| BUG-A-07 | (công cụ trace-check) | Mỏ Pha Lê | Xạ thủ | `gen:crystal_mine:a1`/`a2`, bot hết màn, trace-check | trace-check ĐẠT khi bé đi qua cửa pha lê đã mở | trace-check báo LỖI "lấn tường" (a1: 28 điểm, từ t=3872, ô (30,15); a2: 67 điểm, từ t=3032, ô (8,12)). Đúng ô `cdoor1`: `mapDump` ghi `#` (cửa đóng lúc đầu) và trace không có sự kiện mở cửa pha lê (chỉ có `door` cho cửa khóa), nên cửa pha lê đã mở (sàn) vẫn bị coi là tường. Không phải lỗi game: `crystal.ts` đổi ô thành sàn khi bé giẫm công tắc. a3 (cửa ở ô (18,32), bé không qua) ĐẠT | trace-out/anna/gen_crystal_mine_a1-ranger-a1.jsonl t=3872; trace-out/anna/gen_crystal_mine_a2-ranger-a2.jsonl t=3032 | nhỏ (cho Will: thêm sự kiện `cdoor` mở, hoặc trace-check bỏ qua ô `cdoor`) |
| BUG-A-08 | TC-VIL-04-2 | Làng/mọi vùng có điểm an toàn | mọi nghề | `src/sim/safeNight.test.ts` (2 ca `it.fails`): bé đứng trên dấu an toàn, sói rêu/bọ lá đứng ngoài 8 s; rồi bé tấn công liên tục 4 s | Không bên nào đánh xuyên ranh giới vùng bảo vệ | Quái vẫn gây `heroHurt`, bé vẫn gây `enemyHit` xuyên ranh giới (world.ts chỉ dùng `safes` cho hồi máu/vùng sáng) | Docs/qa/evidence/rerun-fails2/vitest-02-vil.log | Medium · Hoãn – bản sau (PD-470) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-14 | BUG-A-08 → Hoãn – bản sau (PD-470): không sửa ở 0.4.0 vì đổi 2 golden Rừng đóng băng | Mia (PO-1) |
| v1.02 | 2026-12-14 | +BUG-A-08 (TC-VIL-04-2: sim chưa có ranh giới vùng bảo vệ), từ P6I-rerun.md | Anna (QT-2) |
| v1.01 | 2026-12-13 | P6B: +BUG-A-07 (trace-check coi cửa pha lê đã mở là tường); cập nhật A-02/A-03 xem P6B-XaThu.md (không đổi dòng cũ) | Anna (QT-2) |
| v1.00 | 2026-12-13 | Bản đầu, 6 lỗi (1 nên sửa × 2, 4 nhỏ) | Anna (QT-2) |
