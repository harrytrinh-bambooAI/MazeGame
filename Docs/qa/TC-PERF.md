# TC · PERF · Hiệu năng có ngưỡng đo bằng `?perf=1`
Phiên bản: v1.00 · 2026-12-14 · June (QT-4)

Nguồn: `Docs/qa/P6H-perf.md` v1.00 (Tiara, commit 3040003: 12 lượt đo sạch), `src/game/perf/perfMeter.ts` (`PerfSample`), `tools/qa-video-perf.mjs` (quay + lấy log), `tools/qa-perf-stats.mjs` (tính số). Thay "ngưỡng tạm" của P6H-perf (FPS ≥ 55, trễ p95 ≤ 100 ms) bằng ngưỡng chính thức bên dưới. TC-FND-04-1 (40 quái, `tests/perf/stress.spec.ts`) và TC-FND-04-2 (HUD hiệu năng hiện số) giữ ở `TC-FND.md`; nhóm này chỉ đo bằng lớp thông số `?perf=1`.

## 1. Cách đo (chung cho mọi TC)
- Mở bản build (`npm run build` + `vite preview`) với URL `/?res=1&perf=1&dev` (`?dev` chỉ để có `window.__mca.load/god/autoplay/bossHp`). Lớp thông số ghi mỗi giây một mẫu vào `window.__perfLog` (trường `fps`, `msAvg`, `msMax`, `slow` = số khung > 33 ms trong giây đó, `lat` = trễ chạm→khung vẽ xong, `inputs`).
- Quay 60 s, **bỏ 10 s đầu** (khởi động) → ≥ 45 mẫu. Với trễ: từ giây 10, 20 lần bấm Space (desktop) hoặc chạm giữa màn (mobile) cách nhau 1 s; chỉ lấy mẫu có `inputs > 0` (≥ 15 mẫu).
- Ba số chốt cho mỗi lượt:
  - **FPS tb** = trung bình `fps` các mẫu.
  - **Khung > 33 ms** = tổng `slow` các mẫu (đếm khung, không đếm giây).
  - **p95 trễ** = bách phân vị 95 của `lat` các mẫu có `inputs > 0`.
- Desktop = Chrome 1280×720 và 1920×1080. **Mobile giả lập** = viewport 667×375, `deviceScaleFactor` 2, `isMobile` + `hasTouch` (Playwright); KHÔNG phải điện thoại thật.
- **Điều kiện đo sạch** (bắt buộc, ghi vào kết quả): tải 1′ < 8; 0 tiến trình `playwright test`/vitest khác; ghi load đầu từng lượt. Lượt không sạch → kết quả **TBD · PIC · "máy bận, đo lại"**, KHÔNG Fail (lượt bận của Tiara: mobile có khung tới 411 ms và FPS min 36,9 chỉ do nhiễu CPU máy).
- FPS bị khóa 60 Hz của màn hình: 60,0 chỉ nói "không tụt", không nói còn dư bao nhiêu. Trễ đo "nhận chạm → khung Phaser vẽ xong", chưa gồm trễ màn hình.

## 2. Số nền (đo sạch, Tiara 13–14/12) và ngưỡng chốt
| Chỉ số | Nền desktop | Nền mobile giả lập | **Ngưỡng Pass desktop** | **Ngưỡng Pass mobile giả lập** | Lý do chọn |
|---|---|---|---|---|---|
| FPS tb | 60,0 (mọi cảnh, p5 ≥ 59,9) | 60,0 | **≥ 55** | **≥ 55** | giữ ngưỡng tạm; dư 5 FPS cho nhiễu, vẫn sát 60 |
| Khung > 33 ms (tổng 50 mẫu) | 0 | 0 | **≤ 3** (≤ 0,1% khung) | **≤ 3** | nền 0; cho 3 khung để một cú giật hệ điều hành không làm Fail |
| p95 trễ chạm→khung | 11,2–19,3 ms | 46,3–49,6 ms | **≤ 40 ms** (≈ 2× nền) | **≤ 75 ms** (≈ 1,5× nền) | phát hiện hồi quy sớm hơn 100 ms tạm; mobile giả lập cao 3× desktop chưa rõ do Playwright hay do game (Tiara §5), nên cho biên rộng hơn |
| max ms/khung | ≤ 28,8 | ≤ 19,4 | chỉ ghi, không chặn | chỉ ghi, không chặn | 1 mẫu đơn dễ nhiễu |
Chốt TẠM: số nền chỉ từ 1 máy giả lập, 12 lượt; sau đo trên điện thoại thật (TC-PERF-06-1) hạ/nâng ngưỡng mobile. Ngưỡng là quyết định thiết kế TC của QC, không đổi requirement; nếu Dev/PO muốn khác, đổi bảng này (ghi Lịch sử).

## 3. Test case
| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-PERF-01-1 | US-FND-04 | Mê cung thường (10 quái) mượt trên desktop | Build + preview cổng 5244; màn `gen:forest:e2e`; 1280×720 và 1920×1080; máy sạch (mục 1) | 1. Mở URL `?res=1&perf=1&dev` 2. `load` màn, bật `god` + `autoplay` 3. Quay 60 s, 20 lần Space từ giây 10 4. `node tools/qa-perf-stats.mjs <thư mục>` | Cả hai cỡ: FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 40 ms | Tự động | `tools/qa-video-perf.mjs` + `tools/qa-perf-stats.mjs` (cảnh normal) | Pass · Tiara · 14/12 P6H-perf.md §3 (đối chiếu ngưỡng v1.00: 60,0 / 0 / 14,2–17,5 ms) |
| TC-PERF-01-2 | US-FND-04 | Mê cung thường mượt trên mobile giả lập | Như 01-1; viewport 667×375 ×2 cảm ứng | 1. Như 01-1, chạm giữa màn thay Space | FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 75 ms | Tự động | như 01-1 (cảnh normal, mobile) | Pass · Tiara · 14/12 P6H-perf.md §3 (60,0 / 0 / 47,4 ms) |
| TC-PERF-02-1 | US-FND-04 | Mê cung đông quái (76 quái, nhiều nhất trong 15 màn thăm dò) mượt trên desktop | Màn `gen:sun_moon_castle:h5`; 1280×720 và 1920×1080; máy sạch | 1. Như 01-1 2. Xác nhận cột `enemies` của mẫu = 76 | Cột `enemies` ≥ 70; FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 40 ms | Tự động | như 01-1 (cảnh crowd) | Pass · Tiara · 14/12 P6H-perf.md §3 (60,0 / 0 / 11,2–19,3 ms; quái 76) |
| TC-PERF-02-2 | US-FND-04 | Mê cung đông quái mượt trên mobile giả lập | Như 02-1; 667×375 ×2 cảm ứng | 1. Như 02-1 | `enemies` ≥ 70; FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 75 ms | Tự động | như 01-1 (cảnh crowd, mobile) | Pass · Tiara · 14/12 P6H-perf.md §3 (60,0 / 0 / 46,3 ms; quái 76) |
| TC-PERF-03-1 | US-BOSS-01 | Boss giai đoạn 2 (Rồng Vành Nhật Thực, HP 60%) mượt trên desktop | Màn `boss:sun_moon_castle`; 1280×720 và 1920×1080 | 1. Như 01-1 2. `bossHp(0.6)` rồi `bossHp(0.25)` ở giây 12 (video thấy "Giai đoạn 2/3") | FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 40 ms (cột `enemies` = 0 là bình thường: lớp thông số không đếm boss) | Tự động | như 01-1 (cảnh boss2) | Pass · Tiara · 14/12 P6H-perf.md §3 (60,0 / 0 / 13,4–18,5 ms) |
| TC-PERF-03-2 | US-BOSS-01 | Boss giai đoạn 3 (HP 25%) mượt trên desktop | Như 03-1 | 1. Như 03-1, quay riêng cảnh boss3 | Như 03-1 | Tự động | như 01-1 (cảnh boss3) | Pass · Tiara · 14/12 P6H-perf.md §3 (60,0 / 0 / 17,0–19,0 ms) |
| TC-PERF-04-1 | US-RACE-01 | Đường đua xe mỏ mượt trên desktop | Màn `race:crystal_mine:1\|t=cart`; 1280×720 và 1920×1080 | 1. Như 01-1 | FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 40 ms | Tự động | như 01-1 (cảnh race) | Pass · Tiara · 14/12 P6H-perf.md §3 (60,0 / 0 / 18,2–19,3 ms) |
| TC-PERF-04-2 | US-RACE-01 | Đường đua mượt trên mobile giả lập | Như 04-1; 667×375 ×2 cảm ứng | 1. Như 04-1 | FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 75 ms | Tự động | như 01-1 (cảnh race, mobile) | Pass · Tiara · 14/12 P6H-perf.md §3 (60,0 / 0 / 49,6 ms) |
| TC-PERF-05-1 | US-BOSS-01 | Boss GĐ2/GĐ3 mượt trên mobile giả lập (chưa có số đo) | Như 03-1; 667×375 ×2 | 1. Như 03-1 ở viewport mobile | FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 75 ms | Tự động | như 01-1 (thêm cỡ mobile cho cảnh boss2/boss3) | TBD · Tiara · chưa đo (lượt V-PERF chỉ quay boss ở desktop) |
| TC-PERF-06-1 | US-FND-04 | Mượt trên điện thoại thật (đối chiếu số nền giả lập) | 1 điện thoại thật cùng mạng LAN với máy chạy `vite preview --host`; URL `?perf=1` (không cần `dev`) | 1. Mở trang, chơi tay 60 s ở mê cung đông quái (hoặc `?dev` + `autoplay`) 2. Đọc số trên lớp thông số, chụp màn hình lúc giây 30 và 60 3. Chạm liên tục 20 lần, ghi "Chạm→hình" | Ba số đạt ngưỡng mobile; ghi thêm model máy, Chrome/Safari, nhiệt độ | Thủ công | — | TBD · Helen · cần điện thoại thật (như TC-MOBILE-07-2); chưa có máy |
| TC-PERF-07-1 | US-FND-04 | Log đo hợp lệ và khớp video (chất lượng số đo) | Có `perflog-*.json` + video cùng lượt | 1. Đếm mẫu: ≥ 45 sau khi bỏ 10 s đầu 2. Mỗi mẫu có đủ `t, fps, msAvg, msMax, slow, lat, inputs, scene, enemies` 3. Cắt `ffmpeg fps=1`, đọc ≥ 3 khung: đồng hồ ⏱, FPS, ms, "Chạm→hình" khớp mẫu `__perfLog` gần nhất | Đủ mẫu, đủ trường, ≥ 3/3 khung khớp (FPS ±1; trễ ±2 ms) | Thủ công | `tools/qa-perf-stats.mjs` (đếm mẫu) | Pass · Tiara · 14/12 P6H-perf.md §2 (4 khung đối chiếu khớp) |

## 4. Phân loại 26 ca UT cũ (theo P6H-perf.md §4)
Không ca nào là ca hiệu năng: không đổi kết quả TC nào bằng số đo; nơi chuyển như sau.
| Chuyển | Số TC | Ca | Cách làm |
|---|---|---|---|
| **Helen / Anna** (người nhìn, nghe, máy thật, đo DOM/ảnh). Đề xuất chia: ca M4* → Anna; CORE, REL, JUICE, MEM, QUEST → Helen | 17 | TC-CORE-11-2, TC-REL-01-2, TC-JUICE-05-1, TC-M4CASTLE-01-2, -08-2, -19-2, TC-M4X-27-2, -32-1, -33-1, TC-MEM-01-2 (nhìn); TC-M4CASTLE-23-1, TC-M4SWAMP-24-2, TC-M4X-12-1, -12-2 (nghe); TC-M4SWAMP-08-2 (đi tay quãng dài), TC-M4MINE-15-3 (bề rộng 2 ô bằng ảnh), TC-QUEST-03-2 (nút ≥ 44 px đo bằng DOM) | Chạy tay theo bước trong TC, ghi Pass/Fail + bằng chứng; ca cần điện thoại thật gộp 1 lượt với TC-PERF-06-1 |
| **Helen** chạy lại tự động (đã có test, chỉ chưa có kết quả) | 9 | TC-MOBILE-02-1, -04-1, -05-1, TC-PARTY-01-2, -03-1, -04-1, TC-RACE-01-1, -03-1, -06-1 | Chạy lệnh trong cột "Test tự động" của từng TC, 1 lượt; ghi Pass/Fail vào cột kết quả. TC-PARTY-03-1, -04-1 đã Pass bằng 2–4 cửa sổ Chrome (P6H-lan.md) nên chỉ còn TC-PARTY-01-2 trong nhóm PARTY cần ghi lại nếu cột chưa cập nhật |
Tổng 17 + 9 = 26. Số đo FPS/trễ cảnh đua và 667×375 là bằng chứng bổ sung cho RACE/MOBILE (xem TC-PERF-04-x, 01-2).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-14 | Tạo: 11 TC-PERF có ngưỡng (FPS tb ≥ 55 · khung > 33 ms ≤ 3 · p95 trễ ≤ 40 desktop / ≤ 75 mobile giả lập) từ số nền V-PERF; ghi rõ 17 UT chuyển Helen/Anna và 9 TC chạy lại tự động | June (QT-4) |
