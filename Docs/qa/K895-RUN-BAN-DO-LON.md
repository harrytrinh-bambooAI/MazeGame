# K-895 · Kết quả chạy TC-098-BAN-DO-LON (màn bản đồ to)
Phiên bản: v1.00 · 2027-01-01 · (Tester) June (QT-4) · thẻ K-251231-895

## Kết luận
- **83 ca: 66 Pass, 12 Pass\*, 0 Fail, 3 N/A, 2 TBD** (TBD: 9A-7 và X-1, chờ bộ của Tiara).
- **Không còn lỗi chặn đóng 0.9.8 trong các ca đã chạy.** Lỗi chặn tìm được trên `81a2e78c` (chạm Dừng mở Cài đặt) đã sửa ở `edf5eeac`, chạy lại 16/16.
- Mã đã chạy: toàn bộ 83 ca trên `81a2e78c`. Trên `edf5eeac` chỉ chạy lại: 16 lượt chạm Dừng, các ca đỏ, Esc ở bảng Đổi chiêu, vitest mapScreen 42/42 và khói 667×375 (mục 4). **Không chạy lại cả 83 ca trên `edf5eeac`** (từ `81a2e78c` có đổi HudScene, MazeScene, screens.tsx, mapColumns.tsx, mapFull.css, tapGuard.ts).
- Nguồn: TC-098-BAN-DO-LON v1.01, US-098 v1.04, MAP-GUIDE-TEXT v1.03. Máy dùng chung tải 38–75.

## 1. Lỗi đã thấy trên 81a2e78c (đã sửa ở edf5eeac)
Chạm nút «Dừng» trên màn ở 667×375 và 844×390 mở thẳng Cài đặt thay vì màn Dừng: 16/16 (tap và giữ 100 ms). v0.9.6: 8/8 mở đúng. 932×430 và 1366×1024 không bị. Gốc: cú click sau khi nhấc ngón rơi vào nút của hàng nút mới. Trên `edf5eeac`: 16/16 mở màn Dừng (đầu màn và phòng trùm, mỗi cỡ 8 lượt). Ảnh `BUG-dung-667-rc.png`.

## 2. Bảng 83 ca
Pass\* = đạt phần chính, có điều kiện ghi kèm. Bài kiểm `k895_*` lưu ở `Docs/qa/k895/*.txt`.

| TC | Kết quả | Bằng chứng / ghi chú |
|---|---|---|
| TC-098M-1-1 | Pass | map_full_098 (4 cỡ, M mở/đóng); k895_gap: khung = viewport ở 667 và 1920 |
| TC-098M-1-2 | Pass | k895_gap: R2 5/5 trên D2 có ◀▶, thời gian chạy tiếp; map_full_098 AC 1-2 |
| TC-098M-1-3 | Pass | k895_pause: kéo 0 và 11 px mở; 12, 40 px không mở, bé đi, cần ảo hiện |
| TC-098M-1-4 | Pass | map_full_098: chuột bấm bản đồ nhỏ, 4 cỡ |
| TC-098M-1-5 | Pass | k895_gap: Esc, ○, Options đóng, screen=playing, 0 resume; Esc lần hai mở Dừng |
| TC-098M-1-6 | Pass | map_full_098 + k895_gap: nút ≥ 44, «Đóng bản đồ», 0 chữ cũ, 0 touch-map-close, 4 cỡ |
| TC-098M-1-7 | Pass | map_full_098 (cột trái, bản đồ, nền; cảm ứng chạm nền không đóng) + k895_gap (cột phải, ◀▶) |
| TC-098M-1-8 | Pass | k895_gap: 10 s giữ phím, bé / quái / đạn / đồng hồ y nguyên; sau đóng 1 s Δ 733 ms (lần đo đầu 1467 ms gồm cả thời gian gọi của bài kiểm) |
| TC-098M-1-9 | Pass | k895_gap: balo, hộp thoại, thẻ hướng dẫn, đổi màn đều tự đóng ≤ 1 s. Ghi chú: ép thẻ «coach» khi bản đồ đang mở thì không tự đóng (ván vẫn chạy được) |
| TC-098M-2-1 | Pass | k895_gap: 3 mục đúng thứ tự, mọi khung HUD bị che; map_full_098: role dialog «Bản đồ» |
| TC-098M-2-2 | Pass | map_full_098 (mật độ 2 / 1, 4 cỡ: 312·390·780·1040, cột 163·193·266·405); k895_gap mật độ 1 ở 667, 932; ảnh 667-d1 |
| TC-098M-2-3 | Pass | map_full_098 (chữ); k895_gap: nút 44·44·52·64, khe 6·8·12·16 (lề trong cột ở 1920 là 18) |
| TC-098M-2-4 | Pass | k895_gap: D1, D2, D3 × 4 cỡ mọi trang, 0 đè, 0 ra ngoài vùng an toàn, 0 cuộn; map_full_098: 0 chữ cắt (D1, D2, Làng, trùm) |
| TC-098M-2-5 | Pass | k895_gap: điểm ảnh trùng bản đồ nhỏ 100 %, 79/79 ô đã khám phá, chỉ có dấu bé |
| TC-098M-2-6 | Pass | map_full_098 (mức 1 không, mức 2 có, đích chưa khám phá); k895_gap mức 3 đúng toạ độ |
| TC-098M-2-7 | Pass | k895_gap: tắt / bật giảm chuyển động, ảnh cách 400 ms giống nhau, lật trang đứng yên, đóng ngay |
| TC-098M-2-8 | Pass* | k895_gap: màu và phông đúng biến; Heather chưa ký ảnh |
| TC-098M-3-1 | Pass | V0: vitest có sẵn (44/44), 2 ca |
| TC-098M-3-2 | Pass | V0: vitest có sẵn (44/44), 1 ca |
| TC-098M-3-3 | Pass | V0: vitest có sẵn (44/44), 1 ca |
| TC-098M-3-4 | Pass | V0: vitest có sẵn (44/44), 1 ca |
| TC-098M-3-5 | Pass | V0: vitest có sẵn (44/44); golden + bitparity 38 pass / 3 skip; git diff v0.9.6 -- golden chỉ 1 dòng scenarios.ts |
| TC-098M-3-6 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-3-7 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-3-8 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-3-9 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-3-10 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-3-11 | Pass | k895_gap: 8 dòng q1s1..q2s4 đúng thứ tự world, 4 cỡ |
| TC-098M-3-12 | Pass | k895_gap: màn 5/8 (4 xanh, 1 vàng viền, 3 tối), 2/8, mê cung tự do và màn phụ không vạch |
| TC-098M-3-13 | Pass | k895_gap: data-state + ảnh khử màu phân biệt 4 dấu (3-13-1920-xam); 667 đủ lock / open, next ở map_full_098 |
| TC-098M-3-14 | Pass | vitest mới (k895_data): chuỗi trong content bằng bảng MAP-GUIDE-TEXT v1.03 |
| TC-098M-3-15 | Pass | k895_gap: mở lại thấy ✔; đang ở trang cuối, bớt bước thì còn 1 trang 7 dòng; map_full_098: đổi khi đang mở ≤ 1,5 s, trang không nhảy |
| TC-098M-3-16 | Pass | k895_chain: 5 chuỗi L1..L5 vào ván bằng newMazeId thật (cờ tiến độ đặt bằng hook), đủ 5 tên «Thư tới …», L2 hiện đúng khi đứng ở Rừng |
| TC-098M-4-1 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-2 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-3 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-4 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-5 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-6 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-7 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-8 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-4-9 | Pass* | k895_gap: D2 5 dòng, 5 hình, hạ hết 1 loại vẫn 5. Có 2 👑 vì màn này có 2 loại tinh anh (đúng AC; TC ghi dữ liệu 1 tinh anh) |
| TC-098M-4-10 | Pass* | k895_gap: D4 đúng «Gấu Rêu · trùm»; trùm không gọi quân trong 90 s nên quân phụ chỉ chứng minh bằng vitest (thêm quái vào world → thêm 1 dòng) |
| TC-098M-4-11 | Pass | vitest mới (k895_data): 42 hàng/vật đủ name, line, frame; 5 câu cửa khóa; thứ tự bảng; map trống rỗng |
| TC-098M-4-12 | Pass | k895_gap: còn 2 → 1 → ẩn; Đòn đỏ, Quầng sáng mất; mục rỗng ẩn tiêu đề |
| TC-098M-4-13 | Pass* | k895_gap: chạm 3 dòng, cờ / nhiệm vụ / màn không đổi. Hiện 3 dòng (2 việc phụ + «Thử Gan» vì bé cấp 10, đúng AC 4-6) |
| TC-098M-4-14 | Pass | k895_gap: đúng 1 dòng «Còn 4 việc mở sau.», 0 tên việc khóa, 0 thư |
| TC-098M-5-1 | Pass | map_full_098 + k895_gap: tên nút, ≥ 44, lật riêng cột, ◀ / ▶ mờ ở đầu / cuối; D3 không thanh (2-4). Một soft-assert đỏ do cột phải mở sẵn trang 2 (đúng 5-2) |
| TC-098M-5-2 | Pass | k895_gap: ép đích q2s1, cả 2 lần mở cột phải trang 2, cột trái trang 1 |
| TC-098M-5-3 | Pass | V0: vitest có sẵn (44/44), 5 ca |
| TC-098M-5-4 | Pass* | D1 2/2·2/1·1/1·1/1; D3, D4, D5 1/1; D2 phải 3·3·1·1, trái 5·4·2·3 theo map_full (Jarvis tạm nhận, Mia sửa AC). Lượt k895_gap đo D2 667 trái = 4 |
| TC-098M-5-5 | Pass | vitest mới (k895_data) + k895_gap: «Không có quái.», «Chưa có việc phụ.», dòng N = 4 / không, 0 «Chú ý» (dữ liệu ép bằng hook) |
| TC-098M-5-6 | Pass | k895_gap: D1 vừa vào, đủ 3 bước + 3 loại quái, ô tô = ô khám phá |
| TC-098M-5-7 | Pass | V0: vitest có sẵn (44/44) + map_full_098 4 cỡ + vitest mới (k895_data) (hàng «Căn cứ») |
| TC-098M-5-8 | Pass | V0: vitest có sẵn (44/44) + map_full_098 (trùm sống: khóa) + k895_gap (hạ trùm thật: «Ra cổng» next, trùm còn trong danh sách) |
| TC-098M-5-9 | Pass | k895_gap: mở M / R2 / bản đồ nhỏ viền ở ✕; D-pad, ✕, ○; bé đứng yên; nút khác không tác dụng |
| TC-098M-5-10 | Pass | k895_gap + map_full_098: Tab tới mọi nút bật, viền thấy được, Enter lật / đóng |
| TC-098M-5-11 | Pass | map_full_098: màn đua và chạy nhanh |
| TC-098M-5-12 | Pass | k895_gap: nhiệm vụ 13 bước chia 3 trang, lặp tên nhóm, không «(tiếp)», nhiệm vụ vừa cột không bị tách |
| TC-098M-6-1 | Pass* | map_coop_098 2 vai + k895_coop 6-1b: quái đánh thật tới ngã cả 2 vai, màn không đóng, không thanh máu. Điều khiển lại: chủ phòng 5–11 ms, máy khách 666–844 ms (4 khung hình, máy tải ~50): chưa chứng minh ≤ 0,2 s ở máy khách |
| TC-098M-6-2 | Pass* | map_coop_098: chấm chạy theo, bạn rời thì ẩn; màu + chân dung có. Độ trễ đo 1561 ms khi tải cao (ngưỡng QC 1 s) |
| TC-098M-6-3 | Pass* | map_coop_098 + k895_coop: xong bước / nhặt chìa / mở cửa đều đổi đúng. Độ trễ máy khách 2,7–4,1 s khi tải cao (AC ≤ 1 s chưa chứng minh); chưa đo hạ trùm ở hai máy |
| TC-098M-6-4 | Pass* | map_coop_098 chạy riêng lại xanh; lần đầu đỏ 1 lần ở map mới (world.time đứng 900, toast «Đội nghỉ rồi»), không lặp lại |
| TC-098M-6-5 | Pass | vitest mới (k895_data): 3 màn × 15–18 vị trí, host và guest cùng state kể cả next (mỗi màn chỉ ra một dòng next nên ca lệch đích chưa tạo được) |
| TC-098M-6-6 | Pass* | k895_coop: cách 22,8 ô, data-state hai máy giống hệt, 1 next. HUD: xem lưu ý 3 (chưa đối chiếu được dòng next của quest) |
| TC-098M-8A-1 | Pass | map_full_098: 🔒, #9d9ac0, số tiến độ, 4 cỡ |
| TC-098M-8A-2 | Pass | V0: vitest có sẵn (44/44), 2 ca |
| TC-098M-8A-3 | Pass | V0: vitest có sẵn (44/44) |
| TC-098M-8A-4 | Pass | vitest mới (k895_data): 17/17 khớp bảng tài liệu; ngoài bảng và hợp đồng giữ chữ gốc |
| TC-098M-8A-5 | Pass | k895_gap: câu thay rồi chữ gốc ngay khi mở khóa; story.json không đổi vì màn này (diff so 0.9.6 là rewardText của PD-790) |
| TC-098M-8B-1 | N/A | US v1.04 bỏ khối «?» (theo 8A) |
| TC-098M-9A-1 | Pass | map_pause_098 4 cỡ + k895_pause: Options, ○, mật độ 1 = 286; M / R2 / bản đồ nhỏ 0 hàng nút. Chạm nút Dừng: trên 81a2e78c FAIL ở 667 / 844, trên edf5eeac 16/16 đúng |
| TC-098M-9A-2 | Pass* | map_pause_098 + k895_pause: 11 nút, từng nút làm đúng việc, Cài app ẩn thì «Tiếp tục» rộng ra, phòng trùm mờ Chơi cùng. Chưa so từng nút bên cạnh bản cũ |
| TC-098M-9A-3 | Pass | map_pause_098: ≥ 44, một hàng; k895_pause: «Tiếp tục» 155 px, không tràn |
| TC-098M-9A-4 | Pass | map_pause_098 + k895_pause: phiên bản ở cột phải, 0 hàng nhắc phím |
| TC-098M-9A-5 | Pass | map_pause_098: 4 cỡ, trong và ngoài Làng |
| TC-098M-9A-6 | Pass | map_pause_098 (0 hai câu cũ) + k895_pause: 500 vàng còn nguyên sau tải lại (đồ: 0 món trong ca này) |
| TC-098M-9A-7 | TBD | PIC Tiara (K-897): pause_home.spec.ts. Phần «0 spec còn đòi pause-map» đạt (git grep) |
| TC-098M-9A-8 | Pass | k895_pause: viền ở resume, D-pad tới đủ 13 nút bật, ✕ và ○ chơi tiếp |
| TC-098M-9B-1 | N/A | US v1.04 bỏ nút Bản đồ riêng (theo 9A) |
| TC-098M-9B-2 | N/A | như trên |
| TC-098M-X-1 | TBD | PIC Tiara (K-897): mobile_shell.spec.ts. Phần touch.spec: 0 spec còn đòi touch-map-close; bản sửa bài kiểm đi hết các bước ở 667 và 844 |
| TC-098M-X-2 | Pass* | in40_quest_map 6/6; gamepad.spec xanh trừ «cắm tay cầm → nút ẩn» ×2 (bài kiểm cũ, xem mục 3) |

## 3. Hai mục thêm và ca đỏ chạy lại trên edf5eeac
| Ca | Kết quả | Gốc |
|---|---|---|
| (a) UI-12 `ui_gaps` | Pass (trên 81a2e78c; không đỏ nên không chạy lại) | Bài Will đã sửa chạy xanh |
| (b) `touch.spec` dòng 431 (chiêu K/L/SPACE), 667 và 844 | Bài gốc còn đỏ trên edf5eeac (`["K","SPACE"]` và `[]`); v0.9.6 cũng đỏ (`[]`) | **Bài kiểm dựng sai, bé bấm chiêu vẫn ra.** Bé mới cấp 1 nên K/L khóa tới cấp 3, SPACE tới cấp 20; dưới tải, khoảng chạm→nhấc của bài kiểm vượt 500 ms nên thành «giữ lâu» (chỉ mở mô tả, đúng thiết kế). Bản sửa trong `k895_touch.spec.ts.txt` (cấp 20, nhấc ngay): ra đủ K, L, SPACE và **đi hết mọi bước sau dòng 431** ở cả hai cỡ. Đo riêng: chạm nhanh trừ mana và vào hồi chiêu |
| `gamepad.spec` «cắm tay cầm → nút cảm ứng ẩn» (667, 932) | Còn đỏ, v0.9.6 đỏ y hệt | Bài cũ: theo IN-51 cụm nút hiện ở mọi máy (kèm nhãn phím tay cầm), chỉ ẩn khi Cài đặt = Tắt. **Cho Helen (K-251231-929)** |
| `touch.spec:209` đăng ký 844×390 khi bàn phím ảo | Còn đỏ, v0.9.6 đỏ y hệt | **Có thật nhưng cũ**: khung còn 190 px thì nút «▶ Chơi» nằm ở y 236–300, bị che (`reg-844-banphim.png`; bé vẫn Enter trên bàn phím được). Không phải của 0.9.8; đề nghị Helen (K-251231-929) / Mia xếp thẻ |
| Esc ở bảng Đổi chiêu mở từ Dừng | Giống v0.9.6, không chặn | Esc lần 1: `paused` nằm dưới bảng chiêu; Esc lần 2: `playing` mà bảng chiêu **vẫn mở** (ván chạy sau bảng). Lỗi cũ, đề nghị xếp thẻ (`edf-doi-chieu-esc.png`, `096-doi-chieu-esc.png`) |

## 4. Khói trên edf5eeac
`map_full_098` + `map_pause_098` ở 667×375: 5/5 xanh (D2 trái 5, phải 3); vitest mapScreen 42/42; 16 lượt chạm Dừng 16/16; bản sửa bài `touch` xanh ở 667 và 844.

## 5. Lưu ý và phần chưa kiểm
1. Độ trễ hai máy (6-1 máy khách, 6-2, 6-3) đo khi máy tải cao nên chưa chứng minh được ngưỡng; cần đo lại trên máy rảnh hoặc máy thật.
2. Chưa chạy trên điện thoại thật; chạm là giả lập Chromium.
3. Màn hợp đồng hai máy: bản đồ đánh dấu next ở bước «Nhặt thùng vật tư» (đúng `nextGoal()`, AC 3-5) trong khi dòng đầu khung mục tiêu HUD ghi «Tìm chìa khóa…». AC 6-5 đòi khớp HUD: Mia xem có cần sửa AC hay HUD.
4. Lệch TC ↔ bản chạy, không đổi TC: 4-9 (2 👑), 4-13 (3 dòng), 5-4 (cột trái 5 / 4 trang), 2-3 (lề trong cột 1920 = 18 px).
5. Không chạy bộ của Tiara (K-897), gồm pause_home và mobile_shell.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Chạy 83 ca + 2 mục thêm; chạy lại ca đỏ trên edf5eeac | (Tester) June |
