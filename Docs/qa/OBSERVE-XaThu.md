# OBSERVE · Xạ thủ (Bơ) · 6 map
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

Ghi chú quan sát chơi thật bằng UI trên Chrome (Playwright, channel chrome, headless) với nghề **Xạ thủ**, nhân vật Bơ, vũ khí cung. Code = nhánh `docs/us-ac-tc` (khớp main). Chưa sửa code/US/AC/TC.

## 0. Cách đo và giới hạn
- Dev server riêng cổng 5232; viewport chính 667×375, kiểm lại 932×430 (không cuộn dọc ở cả hai, scrollY=0). Hồ sơ trình duyệt riêng mỗi lượt, cấu hình tạm đã xoá.
- Mỗi map sinh `gen:<vùng>:p6a` (cùng hạt giống → cùng bố cục). Bé được cấp EXP bằng `dev.grant` để đủ cấp vùng (Rừng cấp 5, Mỏ 16, Đầm 24, Thành 33, Lâu Đài 43). Bật `god` (bất tử) để quan sát hết đòn; bot (`autoplay`, tua x4) đi hết map.
- Số đo thời gian lấy từ mô phỏng (`world.time`), ghi bằng bộ ghi trong trang mỗi bước mô phỏng. Ca 1-1 (đứng bé, đo ở 1x) cho số báo trước/ra đòn/hồi; số trong lượt bot tua x4 bị làm tròn thô nên không dùng.
- Không tự chơi bằng tay thật từng giây (headless, không mắt người): các TC cần 'cảm giác', âm thanh, chuyển động liên tục ghi UT.
- Mô tả hành vi quái (chui đất, khiên, lob…) lấy từ cấu hình `enemies.json` + chuỗi trạng thái/thời gian đo được; chưa xem từng clip chuyển động bằng mắt người.
- Ảnh nằm ở `test-results-p6a-anna/` (đường dẫn trong tệp này tính từ `Docs/qa/`).

## 1. Xạ thủ: điều khiển và đạn của bé (chung mọi map)
- **Chỉ số** (cấu hình `classes.json`): máu 95 (+10/cấp), mana 50, công 12 (+2,6/cấp), thủ 5, tốc độ 215 px/s (≈3,4 ô/s; nhanh hơn Hộ vệ 200). Vũ khí khởi đầu cung (`bow`); 3 nút kỹ năng ở góc phải HUD: J = Bắn, K = kỹ năng (tên 'Tên Xuyên Lá'), L mở ở cấp 40, nút dưới 'Cấp 50'.
- **Điều khiển**: di chuyển WASD/mũi tên (cảm ứng: cần ảo trái), đánh thường J, kỹ năng K/L/Space, tương tác E. Quan sát: bé quay mặt theo hướng đi; khi bấm bắn có **tự nhắm**: nếu có quái trong 7 ô, nằm trong ±50° hướng mặt và không bị tường chắn thì mũi tên quay về quái gần nhất (hướng khóa lúc bắn); không có thì bay thẳng theo hướng mặt. Hướng đi quá nhỏ (0,05) không đổi hướng mặt (deadzone) nên phải đi thật một nhịp.
- **Chu trình tấn công bé**: bấm J → khởi (windup) 214 ms (đứng chậm, hệ số di chuyển 0,45) → nhả đạn → hồi (recover) 214 ms. Tối đa khoảng 2,3 phát/s.
- **Đường đạn bé**: **thẳng** (vận tốc không đổi, không cong, không rơi), 560 px/s, bán kính 7 px, xuất phát cách tâm bé ~20 px (một đầu mũi tên), tầm tối đa **448 px = 7 ô** (đo: 448 px ở Rừng/Mỏ/Thành, đúng cấu hình), **dừng ngay biên tường** (đo: Rừng 196 px, Mỏ 75 px, Thành 262 px: điểm tan trùng mép ô tường, ví dụ y=321 với tường ô 5 = 320), trúng quái thì tan (xuyên 0), đẩy lùi nhẹ 120 và hit-stop 60 ms; không bắn nhầm đồng đội. Không thấy đạn cong/nảy ở đánh thường.
- **Dội gương / bật khiên**: khiên lăng kính (Tê Tê, Golem Khiên, Nấm Chiến Giáp, Lính Khiên, Rùa Long) làm đạn trúng mặt trước bật lệch hoặc dội (mã `deflectShot`); mai gương Rùa Long dội đạn ngược chỉ ở màn Khó (`hardLevel`). **Chưa quan sát trực tiếp dội gương** trong ca này (Blocked: cần bật Khó/đêm).
- **Quái chung**: 4 kiểu tấn công đều theo báo trước → ra đòn → hồi: telegraph (cam, ≥ 600 ms theo cấu hình `minTelegraphMs`) → active → recover → cooldown. Báo trước đo được khớp cấu hình (±1 bước 16 ms): 600/700/1000/1100 ms.

## 2. Làng Đom Đóm (`village`, 27×19 ô)
Căn cứ an toàn, không quái. Bé vào ở (13,11); Đèn Trụ (13,8); điểm an toàn (18,13); 6 NPC: (8,4) (18,4) (13,4) (8,13) (5,9) (20,14); 5 cổng vùng: (13,1) Rừng theo e2e cũ `m3.spec` (teleport(13,2) + E mở danh sách hành trình), (25,8), (20,17), (6,17), (1,8) cho các vùng còn lại (chưa đi từng cổng bằng tay). 0 pageerror. Ảnh: [village-00-start](../../test-results-p6a-anna/village-00-start.png). Không có TC Thủ công trong phạm vi.

## 3. Rừng Đom Đóm (`gen:forest:p6a`)

**Bố cục.** Lưới 26×26 ô (1 ô = 64 px). Điểm đầu (23, 13), lối ra (23, 8). 2 cửa, 2 chìa, 3 rương, 1 bẫy gai; 3 điểm an toàn ((23, 13), (8, 18), (13, 3)). Cửa: (10, 4), (10, 19); chìa: (3, 18), (8, 8); rương: (23, 23), (23, 18), (3, 23). Sơ đồ tường: `test-results-p6a-anna/map-forest.txt` (# = tường).
**Chơi từ đầu tới lối ra** (Xạ thủ, bot tự chơi, bất tử, tua x4): hoàn thành; mô phỏng 80 s, còn 0 quái sống, chìa cầm 0. Bot đi hết lối ra.

**Quái** (vị trí xuất hiện ban đầu, thời gian đo ở tốc độ 1x trong ca 1-1; 'báo trước' = telegraph):

| Quái | Số | Vai·kiểu | Tốc độ đi/đuổi (px/s) | Nhìn thấy / kích hoạt (ô) | Báo trước (cấu hình → đo) | Ra đòn → hồi (ms, đo) | Vị trí mẫu (ô) |
|---|---|---|---|---|---|---|---|
| Sói Thép Rêu (`moss_wolf`) | 2 | melee·dasher | 60/110 | 6 / 3.5 | 600 → 550 | 367 → 1008 (cấu hình 420→1000) | [(19, 3), (13, 16)] |
| Bọ Pháo Lá (`leaf_beetle`) | 2 | ranged·shooter | 55/80 | 7 / 6 | 600 → 600 | — → 500 (cấu hình 100→500) | [(3, 13), (23, 19)] |
| Tê Tê Giáp Lá (`leaf_pangolin`) | 2 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 733 | 267 → 1567 (cấu hình 300→1500) | [(16, 19), (7, 22)] |

**Đạn của quái** (đo từ vị trí đạn mỗi bước):
- `leaf_beetle`: 8 viên quan sát, tốc độ 200 px/s, bay thẳng theo hướng khóa lúc báo trước (vận tốc không đổi), quãng bay dài nhất quan sát 507 px (tầm cấu hình 8 ô = 512 px), bán kính 8 px; dừng khi chạm tường/trúng bé.

**Đạn của bé (mũi tên cung)**: ô thoáng: bắn từ ô (2,1) hướng (0,1), bay 448 px rồi tan tại (160,573); sát tường: bắn từ ô (1,1) hướng (0,1), bay 196 px rồi tan tại (96,321).

**Quan sát chơi thật.** Bé vào ở điểm an toàn (23,13); Bọ Pháo Lá ở cách 6 ô báo trước ngay (xem BUG-A-03). Sói Thép Rêu đi rình 60 px/s, khi thấy bé (≤ 6 ô) chuyển sang đuổi 110 px/s; vào tầm 3,5 ô thì báo trước 0,6 s (vòng/mũi cam), lao 3,5 ô (khoảng 0,4 s) rồi đứng thở 1,0 s (lúc này bé bắn thoải mái). Tê Tê Giáp Lá chậm (45/70), có khiên mặt trước, báo 0,7 s rồi húc 1,6 ô, hồi 1,5 s. Bọ Pháo Lá đứng xa bắn đạn chậm 200 px/s: báo 0,6 s, bắn, hồi 0,5 s, nghỉ 1,4 s. Bé nhanh hơn mọi quái (215 px/s so với 110 px/s đuổi) nên kéo-bắn-lùi (kiting) rất hiệu quả. Đạn bé nhanh 560 px/s, quái bị đẩy lùi nhẹ khi trúng.

**Ảnh**: [forest-00-start](../../test-results-p6a-anna/forest-00-start.png), [forest-A01-tele0-es1-hs0](../../test-results-p6a-anna/forest-A01-tele0-es1-hs0.png), [forest-B-moss_wolf-1-wait](../../test-results-p6a-anna/forest-B-moss_wolf-1-wait.png), [forest-B-moss_wolf-3-shot-a](../../test-results-p6a-anna/forest-B-moss_wolf-3-shot-a.png), [forest-B-leaf_beetle-3-shot-b](../../test-results-p6a-anna/forest-B-leaf_beetle-3-shot-b.png), [geom-forest-wall-a](../../test-results-p6a-anna/geom-forest-wall-a.png), [boss-forest-S03-walk-p1](../../test-results-p6a-anna/boss-forest-S03-walk-p1.png), [extra-boss-win-2](../../test-results-p6a-anna/extra-boss-win-2.png), [extra-vis-soon-932](../../test-results-p6a-anna/extra-vis-soon-932.png)


## 4. Mỏ Pha Lê (`gen:crystal_mine:p6a`)

**Bố cục.** Lưới 37×37 ô (1 ô = 64 px). Điểm đầu (3, 21), lối ra (27, 15). 2 cửa, 2 chìa, 4 rương, 1 cửa pha lê, 1 công tắc pha lê, 2 đá đổ, 2 xe mỏ, 2 cần xe mỏ, 2 nút đặt lại xe, 5 vùng nguy hiểm, 4 bẫy gai; 4 điểm an toàn ((3, 21), (15, 27), (27, 33), (33, 21)). Cửa: (34, 24), (12, 25); chìa: (33, 3), (33, 27); rương: (27, 21), (3, 27), (27, 27), (21, 15). Sơ đồ tường: `test-results-p6a-anna/map-crystal_mine.txt` (# = tường).
**Chơi từ đầu tới lối ra** (Xạ thủ, bot tự chơi, bất tử, tua x4): hoàn thành; mô phỏng 189 s, còn 1 quái sống, chìa cầm 0. Bot đi hết lối ra.

**Quái** (vị trí xuất hiện ban đầu, thời gian đo ở tốc độ 1x trong ca 1-1; 'báo trước' = telegraph):

| Quái | Số | Vai·kiểu | Tốc độ đi/đuổi (px/s) | Nhìn thấy / kích hoạt (ô) | Báo trước (cấu hình → đo) | Ra đòn → hồi (ms, đo) | Vị trí mẫu (ô) |
|---|---|---|---|---|---|---|---|
| Golem Khiên Lăng Kính (`golem_khien`) | 7 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 733 | 233 → 1558 (cấu hình 300→1500) | [(9, 7), (10, 10), (27, 7), (34, 7)] |
| Tinh Thể Phóng Mảnh (`tinh_the`) | 6 | ranged·fan | 55/80 | 7 / 6 | 1000 → 1017 | — → 592 (cấu hình 100→600) | [(28, 8), (34, 8), (20, 15), (22, 15)] |
| Golem Đấm Thạch (`golem_dam`) | 5 | melee·slam | 60/110 | 6 / 1.3 | 1000 → 1017 | — → 1000 (cấu hình 100→1000) | [(10, 9), (9, 19), (14, 21), (34, 26)] |
| Trụ Cộng Hưởng (`tru_cong_huong`) | 4 | support·support | 30/50 | 6 / 0.1 | 1000 → 1017 | — → 267 (cấu hình 0→300) | [(25, 9), (22, 14), (15, 19), (7, 31)] |

**Đạn của quái** (đo từ vị trí đạn mỗi bước):
- `tinh_the`: 56 viên quan sát, tốc độ 210 px/s, bay thẳng theo hướng khóa lúc báo trước (vận tốc không đổi), quãng bay dài nhất quan sát 490 px (tầm cấu hình 8 ô = 512 px), bán kính 8 px; dừng khi chạm tường/trúng bé.

**Đạn của bé (mũi tên cung)**: ô thoáng: bắn từ ô (1,1) hướng (0,1), bay 448 px rồi tan tại (96,573); sát tường: bắn từ ô (2,1) hướng (0,1), bay 75 px rồi tan tại (160,200).

**Quan sát chơi thật.** Mê cung lớn hơn (37×37) và có đường ray xe mỏ, cửa pha lê mở bằng công tắc, đá đổ, 5 vùng nguy hiểm. Tinh Thể Phóng Mảnh bắn 3 mảnh quạt (210 px/s) sau báo trước 1,0 s; Golem Đấm Thạch đập sát (1,3 ô) báo 1,0 s; Golem Khiên Lăng Kính như Tê Tê (khiên mặt trước, mũi tên trúng khiên không gây sát thương: cần bắn từ bên hông/sau); Trụ Cộng Hưởng đứng yên, báo 1,0 s rồi dựng khiên pha lê cho quái quanh nó (hạ trụ thì khiên vỡ). Ban đêm trạm an toàn vẫn sáng một vòng, bé thấy đường (TC-M4MINE-06-2).

**Ảnh**: [crystal_mine-00-start](../../test-results-p6a-anna/crystal_mine-00-start.png), [crystal_mine-A01-tele0-es3-hs0](../../test-results-p6a-anna/crystal_mine-A01-tele0-es3-hs0.png), [crystal_mine-B-tinh_the-1-wait](../../test-results-p6a-anna/crystal_mine-B-tinh_the-1-wait.png), [crystal_mine-B-tinh_the-3-shot-a](../../test-results-p6a-anna/crystal_mine-B-tinh_the-3-shot-a.png), [tc-crystal_mine-667x375-night-safe](../../test-results-p6a-anna/tc-crystal_mine-667x375-night-safe.png), [boss-crystal_mine-S05-sweep-p1](../../test-results-p6a-anna/boss-crystal_mine-S05-sweep-p1.png)


## 5. Đầm Lầy Sương (`gen:mist_swamp:p6a`)

**Bố cục.** Lưới 43×43 ô (1 ô = 64 px). Điểm đầu (39, 21), lối ra (33, 3). 3 cửa, 3 chìa, 5 rương, 11 sương, 11 đèn sương, 3 bùn, 3 cầu khuyết, 2 mảnh cầu, 2 vùng nguy hiểm, 4 bẫy gai; 4 điểm an toàn ((39, 21), (21, 33), (9, 15), (27, 9)). Cửa: (24, 7), (6, 13), (23, 36); chìa: (27, 33), (3, 3), (21, 3); rương: (39, 15), (9, 27), (9, 33), (27, 21), (27, 27). Sơ đồ tường: `test-results-p6a-anna/map-mist_swamp.txt` (# = tường).
**Chơi từ đầu tới lối ra** (Xạ thủ, bot tự chơi, bất tử, tua x4): hoàn thành; mô phỏng 254 s, còn 3 quái sống, chìa cầm 0. Bot đi hết lối ra.

**Quái** (vị trí xuất hiện ban đầu, thời gian đo ở tốc độ 1x trong ca 1-1; 'báo trước' = telegraph):

| Quái | Số | Vai·kiểu | Tốc độ đi/đuổi (px/s) | Nhìn thấy / kích hoạt (ô) | Báo trước (cấu hình → đo) | Ra đòn → hồi (ms, đo) | Vị trí mẫu (ô) |
|---|---|---|---|---|---|---|---|
| Nấm Lao Sương (`nam_lao`) | 11 | melee·burrow | 60/110 | 6 / 4.5 | 1000 → 1192 | — → 2017 (cấu hình 100→2000) | [(16, 1), (41, 4), (40, 2), (33, 15)] |
| Nấm Phun Bào Tử (`nam_bao_tu`) | 10 | ranged·lob | 55/80 | 7 / 6 | 1000 → 958 | — → 733 (cấu hình 100→700) | [(14, 1), (37, 2), (33, 16), (4, 20)] |
| Nấm Chiến Giáp (`nam_dam`) | 6 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 734 | 242 → 1342 (cấu hình 300→1500) | [(38, 3), (13, 29), (32, 31), (9, 37)] |
| Nấm Đèn Hồi Năng (`nam_den`) | 1 | support·support | 40/60 | 6 / 0.1 | 1000 → chưa đo | — → — (cấu hình 0→300) | [(31, 31)] |

**Đạn của quái**: không quan sát đạn bay trong lượt này (quái ở map này đánh cận chiến/tia/hỗ trợ).

**Đạn của bé (mũi tên cung)**: ô thoáng: bắn từ ô (13,1) hướng (0,1), bay 262 px rồi tan tại (864,387); sát tường: bắn từ ô (2,1) hướng (0,1), bay 448 px rồi tan tại (160,573).

**Quan sát chơi thật.** Có 11 vùng sương + 11 đèn sương, 3 vùng bùn (làm chậm), 3 chỗ cầu khuyết cần mảnh cầu (2 mảnh). Nấm Lao Sương chui đất (tàng hình lúc chui: không bắn trúng được), báo 1,0–1,2 s vòng trồi lên rồi đấm; Nấm Phun Bào Tử bắn đạn cầu 200 px/s, 'lob' rơi vào điểm đã khóa; Nấm Chiến Giáp có khiên như Tê Tê; Nấm Đèn Hồi Năng hỗ trợ hồi cho quái gần. Nhiều quái (28) tụ thành cụm 2–3 con nên bé hay bị 2 báo trước chồng nhau.

**Ảnh**: [mist_swamp-00-start](../../test-results-p6a-anna/mist_swamp-00-start.png), [mist_swamp-B-nam_bao_tu-1-wait](../../test-results-p6a-anna/mist_swamp-B-nam_bao_tu-1-wait.png), [tc-mist_swamp-667x375-fog-a](../../test-results-p6a-anna/tc-mist_swamp-667x375-fog-a.png), [boss-mist_swamp-S04-telegraph_rain-p1](../../test-results-p6a-anna/boss-mist_swamp-S04-telegraph_rain-p1.png), [boss-mist_swamp-end](../../test-results-p6a-anna/boss-mist_swamp-end.png)


## 6. Thành Cổ Bánh Răng (`gen:gear_citadel:p6a`)

**Bố cục.** Lưới 55×55 ô (1 ô = 64 px). Điểm đầu (51, 27), lối ra (39, 3). 4 cửa, 4 chìa, 6 rương, 39 tường đổi chỗ, 12 vùng nguy hiểm, 12 cần piston, 35 băng chuyền, 2 phòng xoay, 4 cần phòng xoay, 2 nút đặt lại phòng xoay, 2 cổng phòng xoay, 19 bẫy gai; 5 điểm an toàn ((51, 27), (39, 51), (21, 33), (3, 21), (15, 9)). Cửa: (14, 12), (4, 24), (23, 36), (42, 50); chìa: (51, 45), (51, 3), (3, 39), (3, 3); rương: (15, 51), (45, 3), (27, 9), (23, 13), (23, 25), (21, 51). Sơ đồ tường: `test-results-p6a-anna/map-gear_citadel.txt` (# = tường).
**Chơi từ đầu tới lối ra** (Xạ thủ, bot tự chơi, bất tử, tua x4): KHÔNG hoàn thành; mô phỏng 499 s, còn 35 quái sống, chìa cầm 1. Bot kẹt (xem BUG-A-01).

**Quái** (vị trí xuất hiện ban đầu, thời gian đo ở tốc độ 1x trong ca 1-1; 'báo trước' = telegraph):

| Quái | Số | Vai·kiểu | Tốc độ đi/đuổi (px/s) | Nhìn thấy / kích hoạt (ô) | Báo trước (cấu hình → đo) | Ra đòn → hồi (ms, đo) | Vị trí mẫu (ô) |
|---|---|---|---|---|---|---|---|
| Pháo Bánh Răng (`phao_banh_rang`) | 33 | ranged·rivet | 55/80 | 7 / 6 | 1000 → 1017 | 550 → 733 (cấu hình 100→700) | [(11, 5), (10, 4), (13, 1), (47, 5)] |
| Lính Máy Dây Cót (`linh_cot`) | 27 | melee·saw | 60/110 | 6 / 1.5 | 1100 → 1100 | 650 → 2017 (cấu hình 600→2000) | [(8, 2), (14, 3), (46, 4), (8, 7)] |
| Lính Khiên Thành Lũy (`linh_khien`) | 12 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 733 | 283 → 1550 (cấu hình 300→1500) | [(32, 10), (37, 16), (43, 15), (17, 20)] |
| Thợ Vặn Ốc (`tho_van_oc`) | 6 | support·support | 40/60 | 6 / 0.1 | 1000 → chưa đo | — → — (cấu hình 0→300) | [(14, 2), (26, 7), (25, 11), (46, 16)] |

**Đạn của quái** (đo từ vị trí đạn mỗi bước):
- `phao_banh_rang`: 68 viên quan sát, tốc độ 170 px/s, bay thẳng theo hướng khóa lúc báo trước (vận tốc không đổi), quãng bay dài nhất quan sát 508 px (tầm cấu hình 8 ô = 512 px), bán kính 7 px; dừng khi chạm tường/trúng bé.

**Đạn của bé (mũi tên cung)**: ô thoáng: bắn từ ô (9,1) hướng (0,1), bay 448 px rồi tan tại (608,573); sát tường: bắn từ ô (2,1) hướng (0,1), bay 262 px rồi tan tại (160,387).

**Quan sát chơi thật.** Mê cung 55×55 với 39 tường đổi chỗ, 35 băng chuyền (mũi tên vàng chạy dọc hành lang), 12 búa piston + cần, 2 phòng xoay. Pháo Bánh Răng bắn loạt 3 đinh tán chậm 170 px/s sau báo 1,0 s (rất dễ né nhưng 33 con rải đều nên đạn dày); Lính Máy Dây Cót cưa gần báo 1,1 s hồi 2,0 s; Lính Khiên húc nhanh báo 0,7 s; Thợ Vặn Ốc nối tia sửa chữa cho quái khác. Bot không xong map trong 500 s mô phỏng (xem BUG-A-01).

**Ảnh**: [gear_citadel-00-start](../../test-results-p6a-anna/gear_citadel-00-start.png), [long-gear_citadel-A-end](../../test-results-p6a-anna/long-gear_citadel-A-end.png), [tc-gear_citadel-932x430-conveyor-a](../../test-results-p6a-anna/tc-gear_citadel-932x430-conveyor-a.png), [tc-gear_citadel-667x375-night-safe](../../test-results-p6a-anna/tc-gear_citadel-667x375-night-safe.png), [zones-gear-montage](../../test-results-p6a-anna/zones-gear-montage.png), [stuck-gear_citadel](../../test-results-p6a-anna/stuck-gear_citadel.png), [boss-gear_citadel-S04-telegraph_slam-p1](../../test-results-p6a-anna/boss-gear_citadel-S04-telegraph_slam-p1.png)


## 7. Lâu Đài Nhật Nguyệt (`gen:sun_moon_castle:p6a`)

**Bố cục.** Lưới 67×67 ô (1 ô = 64 px). Điểm đầu (3, 39), lối ra (27, 21). 5 cửa, 5 chìa, 7 rương, 69 cửa nhật-nguyệt, 72 đĩa áp lực, 4 cổng ánh sáng, 2 thấu kính, 2 gương, 2 bộ thu sáng, 12 vùng nguy hiểm, 6 cầu thang tầng, 18 bẫy gai; 6 điểm an toàn ((3, 39), (21, 45), (39, 39), (63, 27), (51, 3), (33, 21)). Cửa: (54, 1), (36, 20), (60, 28), (19, 42), (39, 42); chìa: (33, 9), (57, 33), (33, 27), (51, 9), (45, 21); rương: (21, 9), (33, 3), (63, 3), (63, 33), (63, 57), (57, 57), (27, 39). Sơ đồ tường: `test-results-p6a-anna/map-sun_moon_castle.txt` (# = tường).
**Chơi từ đầu tới lối ra** (Xạ thủ, bot tự chơi, bất tử, tua x4): KHÔNG hoàn thành; mô phỏng 510 s, còn 57 quái sống, chìa cầm 0. Bot kẹt (xem BUG-A-01).

**Quái** (vị trí xuất hiện ban đầu, thời gian đo ở tốc độ 1x trong ca 1-1; 'báo trước' = telegraph):

| Quái | Số | Vai·kiểu | Tốc độ đi/đuổi (px/s) | Nhìn thấy / kích hoạt (ô) | Báo trước (cấu hình → đo) | Ra đòn → hồi (ms, đo) | Vị trí mẫu (ô) |
|---|---|---|---|---|---|---|---|
| Long Giáp Nhật Thực (`long_giap`) | 31 | melee·dive | 60/110 | 6 / 5 | 1000 → 1200 | — → 2017 (cấu hình 100→2000) | [(64, 2), (17, 11), (14, 10), (28, 9)] |
| Long Phun Tia Nguyệt (`long_phun`) | 19 | ranged·beam | 55/80 | 7 / 6 | 1000 → 1017 | 500 → 825 (cấu hình 500→800) | [(16, 1), (17, 5), (58, 3), (59, 3)] |
| Rùa Long (`long_khien`) | 14 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 733 | 183 → 1467 (cấu hình 300→1500) | [(17, 2), (58, 7), (50, 17), (17, 20)] |
| Xà Long Nhật Quang (`xa_long`) | 4 | support·support | 40/60 | 6 / 0.1 | 1000 → chưa đo | — → — (cấu hình 0→300) | [(62, 2), (40, 7), (51, 29), (41, 58)] |

**Đạn của quái** (đo từ vị trí đạn mỗi bước):
- `long_khien`: 7 viên quan sát, tốc độ 280 px/s, bay thẳng theo hướng khóa lúc báo trước (vận tốc không đổi), quãng bay dài nhất quan sát 271 px (tầm cấu hình None ô = 0 px), bán kính 8 px; dừng khi chạm tường/trúng bé.

**Đạn của bé (mũi tên cung)**: chưa có số đo ở map này (ca đo không bắn được).

**Quan sát chơi thật.** Mê cung 67×67, 69 cửa nhật-nguyệt + 72 đĩa áp lực (đổi mở theo pha), 4 cổng ánh sáng, 2 thấu kính, 2 gương, 6 cầu thang tầng. Long Phun Tia Nguyệt phun tia (báo 1,0 s, tia 0,5 s, hồi 0,8 s) — đo được tia chứ không phải đạn bay; Long Giáp Nhật Thực lao từ xa 5 ô, báo 1,0 s hồi 2,0 s; Rùa Long có khiên mai; Xà Long hỗ trợ. Ngay lúc vào màn đã có vòng cam (báo trước) quanh bé (xem BUG-A-03, ảnh `sun_moon_castle-00-start`).

**Ảnh**: [sun_moon_castle-00-start](../../test-results-p6a-anna/sun_moon_castle-00-start.png), [long-sun_moon_castle-A-end](../../test-results-p6a-anna/long-sun_moon_castle-A-end.png), [tc-sun_moon_castle-667x375-night-safe](../../test-results-p6a-anna/tc-sun_moon_castle-667x375-night-safe.png), [tc-sun_moon_castle-932x430-day](../../test-results-p6a-anna/tc-sun_moon_castle-932x430-day.png), [stuck-sun_moon_castle](../../test-results-p6a-anna/stuck-sun_moon_castle.png), [boss-sun_moon_castle-S05-telegraph_breath-p1](../../test-results-p6a-anna/boss-sun_moon_castle-S05-telegraph_breath-p1.png)


## 8. Boss từng vùng (phòng `boss:<vùng>`)
Phòng đều 21×17 ô; bé vào ở (10,15) phía dưới; boss đứng (10,6) phía trên, trạng thái `dormant` rồi tỉnh ('Gấu Rêu thức giấc!…'). Số đo từ ghi trạng thái mỗi bước (trung vị), bot bất tử bắn trong 80–90 s thực:
- **Gấu Rêu** (`boss:forest`): phòng 21×17 ô, bé vào tại (10, 15), boss đứng (10, 6), máu 5580, ngưỡng đổi pha [0.5]; pha quan sát [1]; quái phụ tối đa 0; đạn quái tối đa cùng lúc 0; trạng thái kéo dài (trung vị): recover 1000 ms (n=16); walk 667 ms (n=16); telegraph_charge 1000 ms (n=16); charge 2200 ms (n=15). Kết thúc lượt: chưa hạ trong thời gian canh (bot ít sát thương); đổi pha chưa quan sát bằng bot.
- **Cua Xe Khoan** (`boss:crystal_mine`): phòng 21×17 ô, bé vào tại (10, 15), boss đứng (10, 6), máu 5980, ngưỡng đổi pha [0.5]; pha quan sát [1]; quái phụ tối đa 0; đạn quái tối đa cùng lúc 0; trạng thái kéo dài (trung vị): recover 900 ms (n=17); walk 700 ms (n=17); burrow 700 ms (n=11); telegraph_sweep 1000 ms (n=10); sweep 1850 ms (n=10); parked 3508 ms (n=10); flipped 3017 ms (n=5); telegraph_clamp 900 ms (n=6). Kết thúc lượt: chưa hạ trong thời gian canh (bot ít sát thương); đổi pha chưa quan sát bằng bot.
- **Nấm Lò Phản Ứng** (`boss:mist_swamp`): phòng 21×17 ô, bé vào tại (10, 15), boss đứng (10, 6), máu 21915, ngưỡng đổi pha [0.65, 0.3]; pha quan sát [1]; quái phụ tối đa 0; đạn quái tối đa cùng lúc 0; trạng thái kéo dài (trung vị): recover 1208 ms (n=2); walk 700 ms (n=21); telegraph_rain 1016 ms (n=13); open 2008 ms (n=20); telegraph_slam 1016 ms (n=7); idle 1400 ms (n=1). Kết thúc lượt: chưa hạ trong thời gian canh (bot ít sát thương); đổi pha chưa quan sát bằng bot.
- **Hiệp Sĩ Máy** (`boss:gear_citadel`): phòng 21×17 ô, bé vào tại (10, 15), boss đứng (10, 6), máu 19305, ngưỡng đổi pha [0.65, 0.3]; pha quan sát [1]; quái phụ tối đa 0; đạn quái tối đa cùng lúc 0; trạng thái kéo dài (trung vị): recover 916 ms (n=22); walk 700 ms (n=31); telegraph_slam 1000 ms (n=11); open 2000 ms (n=11); telegraph_sweep 916 ms (n=20); idle 1383 ms (n=1). Kết thúc lượt: chưa hạ trong thời gian canh (bot ít sát thương); đổi pha chưa quan sát bằng bot.
- **Rồng Vành Nhật Thực** (`boss:sun_moon_castle`): phòng 21×17 ô, bé vào tại (10, 15), boss đứng (10, 6), máu 30218, ngưỡng đổi pha [0.7, 0.35]; pha quan sát [1]; quái phụ tối đa 0; đạn quái tối đa cùng lúc 0; trạng thái kéo dài (trung vị): recover 1217 ms (n=4); walk 700 ms (n=42); telegraph_breath 1000 ms (n=42); open 2000 ms (n=41); idle 1400 ms (n=3). Kết thúc lượt: chưa hạ trong thời gian canh (bot ít sát thương); đổi pha chưa quan sát bằng bot.
- **Gấu Rêu hạ được** (ép máu còn 40): sang `phase_change` rồi `defeated`; thông báo + cúp 🏆 (TC-JUICE-05-1).
- Chu trình điển hình của boss: đi (walk ~0,7 s) → báo trước (telegraph_*) 0,9–1,0 s → ra đòn/mở sơ hở (open 2,0 s) → hồi ~0,9–1,2 s. Bé nên bắn vào lúc 'open'/'recover'.
- Đổi pha bằng bot: chưa quan sát (bot ít sát thương); chỉ Gấu Rêu qua ép máu. Blocked cho 4 boss còn lại: cần cách hạ máu nhanh trong dev hook (đề xuất `__mca.boss.hp`).

## 9. Kết quả TC Thủ công liên quan (đã đối chiếu `Docs/qa/TC-*.md`)
| Mã TC | Map/điều kiện | Kết quả | Quan sát / lý do | Ảnh |
|---|---|---|---|---|
| TC-VIS-02-2 | Rừng (932×430) | Pass | Còn 20 s trước đêm hiện "Sắp tối · 0:18" (chấm cam) trước khi tầm nhìn co; giữa chuyển (dusk) độ tối 0,54; sang đêm 1,0 | extra-vis-soon-932, extra-vis-dusk-mid-932, extra-vis-night-932 |
| TC-JUICE-05-1 | Rừng boss Gấu Rêu | UT | Hạ boss (đặt máu còn 40 rồi bắn): thấy cúp 🏆, thông báo mở Xưởng/Cổng Mỏ, "Lên cấp 7"; chậm hình/boss vỡ mảnh/bé tạo dáng cần video, ảnh tĩnh không đủ | extra-boss-win-1..4 |
| TC-LOOT-06-2 | Rừng (667×375) | Blocked | HUD chỉ có J/K/L/Space, không có nút bình máu vì nhân vật mới chưa có bình; cần: QC cấp dữ liệu có bình (dev.grant vật phẩm) rồi chạy lại | forest-00-start |
| TC-M4MINE-06-2 | Mỏ (667×375, Xạ thủ) | Pass | Đêm, đứng ở trạm an toàn (15,27): quanh trạm vẫn sáng, thấy hành lang, không tối đen | tc-crystal_mine-667x375-night-safe |
| TC-M4MINE-15-3 | Mỏ boss Cua (932×430) | UT | Báo trước dải quét (telegraph_sweep) đo 1000–1017 ms khớp 1,0 s; độ rộng 2 ô chưa đo được bằng ảnh | boss-crystal_mine-S05-sweep-p1 |
| TC-M4MINE-14-2 | Mỏ | TBD | TBD · Anna · chưa đi tới cửa phòng boss từ 2 ngã rẽ (ngoài ngân sách ca này) |  |
| TC-M4MINE-07-2 | Mỏ (932×430) | TBD | TBD · Anna · không thấy vật máy khoan trong mê cung sinh `gen:crystal_mine:*` (spawn: cửa/công tắc pha lê, xe mỏ…); cần biết máy khoan nằm ở màn nào |  |
| TC-M4GEAR-01-1 | Thành Cổ (667×375) | Pass | Sàn tấm thép có bu-lông, lưới thoát hơi, vạch cam; tường khối đồng viền cam; 0 pageerror | gear_citadel-00-start, zones-gear-montage |
| TC-M4GEAR-01-2 | Thành Cổ (932×430) | UT | Không cuộn dọc (scrollY=0, canvas 932×430). Vạch dẫn 3 màu khu (đỏ/cam/lime) chưa thấy rõ ở 8 điểm lấy mẫu (chủ yếu cam/vàng; mẫu so sánh region-gear_citadel không có để đối chiếu) | zones-gear-montage, tc-gear_citadel-932x430-conveyor-a (xem BUG-A-05) |
| TC-M4GEAR-07-1 | Thành Cổ đêm | UT | Đêm: thấy vùng sáng quanh trạm; thứ tự bật đèn xưởng lần lượt chưa quan sát (cần quay nhiều giây) | tc-gear_citadel-667x375-night-safe |
| TC-M4GEAR-07-2 | Thành Cổ đêm | UT | Đèn đỏ cảnh báo thấy sáng trong vùng tối ở ảnh đêm; chưa đối chiếu mã màu #FF4D2E | tc-gear_citadel-667x375-night-safe |
| TC-M4GEAR-02-1 | Thành Cổ | TBD | TBD · Anna · chưa đo chu kỳ vạch nhấp nháy trước khi tường trượt (39 tường đổi chỗ có trong map) |  |
| TC-M4GEAR-05-1 | Thành Cổ | TBD | TBD · Anna · chưa đo chu kỳ 3 s của búa piston (12 cần piston trong map) |  |
| TC-M4CASTLE-01-1 | Lâu Đài (667×375) | UT | Sàn đá chàm khảm kim cương vàng, tường đá trắng viền vàng; kim cương xuất hiện ở mọi ô (~43 px = 1 ô) chứ chưa thấy nhịp "mỗi 3 ô"; 0 pageerror | tc-sun_moon_castle-667x375-day (xem BUG-A-04) |
| TC-M4CASTLE-01-2 | Lâu Đài (932×430) | UT | Không cuộn dọc (scrollY=0); chưa có ảnh mẫu region-sun_moon_castle để so | tc-sun_moon_castle-932x430-day |
| TC-M4CASTLE-08-2 | Lâu Đài đêm | UT | Đêm: vùng sáng quanh bé thấy rõ, hơi trắng chứ không rõ cyan; bán kính 2 ô/4,5 ô chưa đo | tc-sun_moon_castle-667x375-night-safe |
| TC-M4CASTLE-07-1 | Lâu Đài | TBD | TBD · Anna · chưa đi dưới cầu tầng trên (6 cầu thang tầng trong map) |  |

Tổng: 17 TC thủ công đã đối chiếu; ghi kết quả (Pass/UT/Blocked) **12** (Pass 3, UT 8, Blocked 1); còn TBD 5 (kèm lý do). Không có Fail. TC Thủ công khác (máy thật, bé 5–10 tuổi, offline, nhạc…) không thuộc phạm vi Xạ thủ/6 map ca này.


## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: 6 map Xạ thủ (Chrome, 667×375 + 932×430), quái, đạn, boss, kết quả TC Thủ công, lỗi ở `bugs/Anna.md` | Anna (QT-2) |
