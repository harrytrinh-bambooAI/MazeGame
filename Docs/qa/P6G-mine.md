# P6G · Mỏ Pha Lê (Vùng 2) · chạy TC Tự động (vitest)
Phiên bản: v1.01 · 2026-12-13 · June (QT-4) + Helen (QT-1) mục 5

Nguồn: `Docs/qa/TC-M4MINE.md` (55 TC), code `origin/integrate/0.4.0` (c7b9e7c). Chạy từng tệp `npx vitest run <tệp> --maxWorkers=2 --reporter=json` (trần 300 s, perl alarm), JSON ở /tmp/p6g-mine/. Load 1′ < 20 mọi lần.
Ánh xạ: qua → Pass; `it.fails` → Fail "BUG? đã biết"; `it.skip`/tệp treo → TBD.

## 1. Tóm tắt
- 45 TC Loại Tự động: Pass 40 · Fail 4 (đều là it.fails đã biết, không có ca đỏ bất ngờ) · TBD 1 (story.test.ts treo).
- 10 TC Thiếu / Thủ công → Hàng đợi e2e (mục 3). 13 tệp vitest, 12 chạy xong rc=0.

## 2. Kết quả vitest
| Mã TC | tệp › ca | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| TC-M4MINE-02-1 | src/sim/crystal.test.ts › 300 mê cung hợp lệ, có cửa pha lê và công tắc đi cặp; src/sim/crystal.test.ts › bot giẫm công tắc → cửa mở → hết mê cung; src/sim/crystal.test.ts › lưu/khôi phục giữ trạng thái cửa | Pass | 3 ca qua | 05.json |
| TC-M4MINE-02-2 | src/sim/crystal.test.ts › TC-M4MINE-02-2 chuỗi N=2 công tắc: giẫm 1 → cửa vẫn đóng; src/sim/crystal.test.ts › giẫm đủ 2 → cửa mở | Fail | BUG? đã biết (it.fails) · BUG-L2-01 | 05.json |
| TC-M4MINE-02-3 | src/sim/crystal.test.ts › TC-M4MINE-02-3 gạt lại công tắc đã gạt → cửa về đóng; src/sim/crystal.test.ts › TC-M4MINE-02-3 gạt lại không khóa đường: 300 mê cung, công tắc luôn ở phía trước cửa nó mở, mở dần được tới lối thoát | Fail | BUG? đã biết (it.fails) · BUG-L2-02 | 05.json |
| TC-M4MINE-03-1 | src/sim/minecart.test.ts › bot gạt bộ ghi, đẩy xe, phá đá; src/sim/minecart.test.ts › nhiều mê cung Mỏ có xe mỏ; src/sim/minecart.test.ts › màn hợp lệ (giải được) | Pass | 3 ca qua | 11.json |
| TC-M4MINE-03-2 | src/sim/minecart.test.ts › nhánh cụt → xe dừng, nút đặt lại đưa xe về; src/sim/minecart.test.ts › nhánh thẳng → phá đá; src/sim/minecart.test.ts › ngồi lên xe thì đi cùng; src/sim/minecart.test.ts › bot gạt bộ ghi, đẩy xe, phá đá | Pass | 4 ca qua | 11.json |
| TC-M4MINE-03-3 | src/sim/minecart.test.ts › nhánh cụt → xe dừng, nút đặt lại đưa xe về; src/sim/minecart.test.ts › nhánh thẳng → phá đá; src/sim/minecart.test.ts › ngồi lên xe thì đi cùng | Pass | 3 ca qua | 11.json |
| TC-M4MINE-03-4 | src/sim/minecart.test.ts › TC-M4MINE-03-4 sau nút đặt lại: còi/đèn báo ≥ 1 s trước khi xe chạy | Fail | BUG? đã biết (it.fails) · BUG-L2-03 | 11.json |
| TC-M4MINE-04-1 | src/sim/minecart.test.ts › quái đứng trên ray bị xe chạy qua → choáng 2 s | Pass | 1 ca qua | 11.json |
| TC-M4MINE-04-2 | src/sim/minecart.test.ts › TC-M4MINE-04-2 quái ngoài ray (sát cạnh ray) không bị choáng, không mất máu khi xe chạy qua | Pass | 1 ca qua | 11.json |
| TC-M4MINE-05-1 | src/sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; src/sim/hazard.test.ts › đứng trong vùng bị mất máu | Pass | 8 ca qua | 07.json |
| TC-M4MINE-05-2 | src/sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; src/sim/hazard.test.ts › đứng trong vùng bị mất máu | Pass | 8 ca qua | 07.json |
| TC-M4MINE-05-3 | src/sim/hazard.test.ts › TC-M4MINE-05-3 chu kỳ cố định 4,0 s (3 lần liên tiếp); src/sim/hazard.test.ts › bé ngoài vòng không mất máu; src/sim/hazard.test.ts › validator đạt (luôn có đường vòng) | Pass | 3 ca qua | 07.json |
| TC-M4MINE-07-1 | src/sim/crystal.test.ts › TC-M4MINE-07-1 mỗi nhánh lớn có đúng 1 máy khoan, đèn mắt mỗi nhánh khác màu | Pass | 1 ca qua | 05.json |
| TC-M4MINE-08-1 | src/sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên thì trúng; src/sim/enemyAttacks.test.ts › mọi quái vùng 2–5 dùng hành vi đã đăng ký, đòn mới báo trước ≥ 0,9 s | Pass | 9 ca qua | 06.json |
| TC-M4MINE-08-2 | src/sim/enemyAttacks.test.ts › TC-M4MINE-08-2: Golem Đấm Thạch nện xong cắm đất bất động đúng 1,0 s, đánh trúng bình thường | Pass | 1 ca qua | 06.json |
| TC-M4MINE-09-1 | src/sim/enemyAttacks.test.ts › TC-M4MINE-09-1: Tinh Thể chiếu 3 đường ngắm 1,0 s (±0,05) rồi phóng 3 mảnh theo quạt hẹp | Pass | 1 ca qua | 06.json |
| TC-M4MINE-09-2 | src/sim/enemyAttacks.test.ts › TC-M4MINE-09-2: mảnh pha lê không xuyên tường (cột chắn giữa quái và Bé); src/sim/enemyAttacks.test.ts › TC-M4MINE-09-2: Bé đứng giữa 2 đường ngắm thì 3 mảnh bay sượt qua, không trúng | Pass | 2 ca qua | 06.json |
| TC-M4MINE-10-1 | src/sim/heroGear.test.ts › Golem Khiên: đạn trúng mặt trước bật lệch sang bên, vô hại; src/sim/heroGear.test.ts › đánh từ sau vẫn trúng | Pass | 2 ca qua | 08.json |
| TC-M4MINE-10-2 | src/sim/heroGear.test.ts › Golem Khiên: đạn trúng mặt trước bật lệch sang bên, vô hại; src/sim/heroGear.test.ts › đánh từ sau vẫn trúng | Pass | 2 ca qua | 08.json |
| TC-M4MINE-10-3 | src/sim/heroGear.test.ts › TC-M4MINE-10-3: Golem Khiên húc xong nhấc khiên 1,5 s (đánh mặt trước trúng), hết 1,5 s khiên chặn lại | Pass | 1 ca qua | 08.json |
| TC-M4MINE-11-1 | src/sim/enemyAttacks.test.ts › Trụ Cộng Hưởng phủ khiên 1 đòn; src/sim/enemyAttacks.test.ts › trụ bị hạ → khiên vỡ | Pass | 2 ca qua | 06.json |
| TC-M4MINE-11-2 | src/sim/enemyAttacks.test.ts › Trụ Cộng Hưởng phủ khiên 1 đòn; src/sim/enemyAttacks.test.ts › trụ bị hạ → khiên vỡ | Pass | 2 ca qua | 06.json |
| TC-M4MINE-12-1 | src/sim/enemyAttacks.test.ts › TC-M4MINE-12-1: tinh anh Mỏ biến hình bất tử, xong biến hình lộ lõi (đánh trúng); src/sim/enemyAttacks.test.ts › TC-M4MINE-12-1: Golem Thạch Anh Tím biến hình tách 4 mảnh vỏ, bất tử lúc biến hình, xong lộ lõi (đánh trúng) | Pass | 2 ca qua | 06.json |
| TC-M4MINE-12-2 | src/sim/enemyAttacks.test.ts › TC-M4MINE-12-2: sau biến hình nạp 1,0 s rồi mọc hàng gai 3,0 s chặn đạn; src/sim/enemyAttacks.test.ts › TC-M4MINE-12-2: nạp 1,0 s với chuỗi ô cam về phía Bé, gai mọc dần (ô gần trước), mỗi gai đứng 3,0 s; src/sim/enemyAttacks.test.ts › TC-M4MINE-12-2: gai chặn đạn (mảnh pha lê bay vào gai thì vỡ), hết 3,0 s gai biến mất | Pass | 3 ca qua | 06.json |
| TC-M4MINE-13-1 | src/sim/crystal.test.ts › TC-M4MINE-13-1 độ khó Trung bình: quái thường đi nhóm 2–3 mỗi ô lớn (20 màn); src/sim/crystal.test.ts › TC-M4MINE-13-1 độ khó Trung bình: không có quái đánh xa (Tinh Thể) canh cửa pha lê (≤ 3 ô) trong 20 màn | Pass | 2 ca qua | 05.json |
| TC-M4MINE-13-2 | src/sim/crystal.test.ts › TC-M4MINE-13-2 Khó: Trụ đứng sau cửa pha lê; src/sim/crystal.test.ts › Rất khó: có Thạch Anh Tím + Tinh Thể; src/sim/crystal.test.ts › TC-M4MINE-13-2 Rất khó: Thạch Anh Tím là tinh anh, Golem Khiên chắn trước Trụ sau cửa; src/sim/crystal.test.ts › mê cung Khó/Rất khó vẫn hợp lệ; src/sim/crystal.test.ts › TC-M4MINE-13-2 Khó / Rất khó: báo trước đòn quái không ngắn hơn bản Trung bình | Pass | 5 ca qua | 05.json |
| TC-M4MINE-14-1 | src/sim/regionBosses.test.ts › phòng hợp lệ, có boss của vùng | Pass | 4 ca qua | 12.json |
| TC-M4MINE-15-1 | src/sim/regionBosses.test.ts › thắng, đủ giai đoạn, đòn báo trước ≥ 0,8 s | Pass | 12 ca qua | 12.json |
| TC-M4MINE-15-2 | src/sim/crab.test.ts › dùng xe mỏ lật cua ở GĐ1 rồi thắng | Pass | 3 ca qua | 04.json |
| TC-M4MINE-16-1 | src/sim/crab.test.ts › tia làm cột nứt, vỡ sau 3 lần; src/sim/crab.test.ts › đứng công tắc 2 s dựng lại | Pass | 2 ca qua | 04.json |
| TC-M4MINE-16-2 | src/sim/crab.test.ts › tia làm cột nứt, vỡ sau 3 lần; src/sim/crab.test.ts › đứng công tắc 2 s dựng lại | Pass | 2 ca qua | 04.json |
| TC-M4MINE-16-3 | src/sim/crab.test.ts › TC-M4MINE-16-3 sau tia: quá nhiệt 3,0 s, sát thương lên lõi tăng; src/sim/crab.test.ts › Mưa Pha Lê 3 vòng, 1 vòng ngay chỗ Bé; src/sim/crab.test.ts › TC-M4MINE-16-3 Mưa Pha Lê báo trước 1,0 s | Fail | BUG? đã biết (it.fails) · BUG-L2-07 | 04.json |
| TC-M4MINE-17-1 | src/sim/crab.test.ts › cua tự lật sau 2 lần lướt nếu không ai bấm công tắc (chống kẹt) | Pass | 1 ca qua | 04.json |
| TC-M4MINE-17-2 | src/sim/crab.test.ts › tia làm cột nứt, vỡ sau 3 lần; src/sim/crab.test.ts › đứng công tắc 2 s dựng lại | Pass | 2 ca qua | 04.json |
| TC-M4MINE-18-1 | src/sim/crab.test.ts › TC-M4MINE-18-1 hạ cua (HP về 0): thanh tẩy (hoạt ảnh defeat), cờ boss:crystal_crab, lối thoát mở; src/services/local/mineRewards.test.ts › TC-M4MINE-18-1 thanh tẩy Cua Xe Khoan: đặt cờ boss:crystal_crab, mở vùng kế (lối đi tiếp); src/game/view/bossPurify.test.ts › TC-M4MINE-18-1 cua HP về 0 → tô cyan thanh tẩy (cả khi có art); src/game/view/bossPurify.test.ts › TC-M4MINE-18-1 lời báo thanh tẩy đúng boss | Pass | 4 ca qua | 04.json |
| TC-M4MINE-18-2 | src/sim/crab.test.ts › TC-M4MINE-18-2 đã thanh tẩy cua → về làng thấy cua làm "máy đào"; src/sim/crab.test.ts › TC-M4MINE-18-2 chưa thanh tẩy cua → làng chưa có cua máy đào | Pass | 2 ca qua | 04.json |
| TC-M4MINE-19-1 | src/sim/mineQuests.test.ts › TC-M4MINE-19-1 Trung bình: 1 chìa → mở cửa phụ → hoàn thành, thưởng ×1,0; src/services/local/mineRewards.test.ts › TC-M4MINE-19-1 / TC-M4MINE-19-3 thưởng Tìm chìa ở Mỏ: Trung bình ×1,0, Rất khó ×1,5 (EXP); src/domain/regionKeys.test.ts › TC-M4MINE-19-1 Mỏ: mọi chữ của mẫu find_key nêu "chìa khóa pha lê"; src/sim/mineQuests.test.ts › TC-M4MINE-19 bot hoàn thành find_key ở Mỏ (medium/hard/very_hard) | Pass | 6 ca qua | 10.json |
| TC-M4MINE-19-2 | src/sim/mineQuests.test.ts › TC-M4MINE-19-2 Khó: đúng 2 chìa ở 2 nhánh khác nhau; src/sim/mineQuests.test.ts › 1 chìa chưa mở được, đủ 2 mới mở | Pass | 2 ca qua | 10.json |
| TC-M4MINE-19-3 | src/sim/mineQuests.test.ts › TC-M4MINE-19-3 Rất khó: làm sai thứ tự (chìa/cửa trước chuỗi công tắc) không mở; src/sim/mineQuests.test.ts › đúng thứ tự thì mở, thưởng ×1,5; src/services/local/mineRewards.test.ts › TC-M4MINE-19-1 / TC-M4MINE-19-3 thưởng Tìm chìa ở Mỏ: Trung bình ×1,0, Rất khó ×1,5 (EXP) | Pass | 3 ca qua | 10.json |
| TC-M4MINE-20-1 | src/sim/mechStages.test.ts › cổng sinh quái còn mở thì sinh quái (tối đa 2 con sống), đóng thì thôi | Pass | 1 ca qua | 09.json |
| TC-M4MINE-20-2 | src/sim/mechStages.test.ts › cổng sinh quái còn mở thì sinh quái (tối đa 2 con sống), đóng thì thôi; src/sim/mechStages.test.ts › xoay: mỗi E một nấc, khóa khi đúng đích; src/sim/mechStages.test.ts › thứ tự sai thì làm lại từ 1 | Pass | 3 ca qua | 09.json |
| TC-M4MINE-21-1 | src/sim/mineQuests.test.ts › TC-M4MINE-21-1 Trung bình: thu 2 bộ phận → lắp được → hoàn thành; src/sim/mineQuests.test.ts › TC-M4MINE-21-1 Trung bình: xe chạy trên ray sau khi lắp; src/sim/mineQuests.test.ts › TC-M4MINE-21-1 vùng không có cờ repairCart (Đầm: sửa cầu) thì không có xe chạy; src/sim/mineQuests.test.ts › TC-M4MINE-21 bot hoàn thành repair ở Mỏ (medium/hard/very_hard) | Pass | 6 ca qua | 10.json |
| TC-M4MINE-21-2 | src/sim/mineQuests.test.ts › TC-M4MINE-21-2 Khó: lắp khi chưa có bộ phận / chỗ không phát sáng thì không nhận; src/sim/mineQuests.test.ts › lắp đúng 2 vị trí thì xong; src/sim/mineQuests.test.ts › TC-M4MINE-21-2 Rất khó: phải đổi ray (sau khi lắp) và bảo vệ chỗ sửa (hạ 3 quái) mới xong | Pass | 3 ca qua | 10.json |
| TC-M4MINE-22-1 | src/sim/story.test.ts › vùng sau · %s · %s | TBD | story.test.ts treo: hết giờ 300 s (và lần 2 --maxWorkers=1 200 s), không có JSON — BUG? vitest treo (như contracts.test.ts); Dev xem | 13.log |
| TC-M4MINE-22-2 | src/services/local/mineRewards.test.ts › TC-M4MINE-22-2 thưởng cố định nhiệm vụ cốt truyện Mỏ (MQ03-01) chỉ nhận 1 lần | Pass | 1 ca qua | 03.json |

## 3. Hàng đợi e2e / thủ công (cho Helen)
| Mã TC | Loại | Ghi chú / spec gợi ý |
|---|---|---|
| TC-M4MINE-01-1 | Thiếu | — (mở rộng: tests/e2e/regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss) |
| TC-M4MINE-01-2 | Thiếu | — (mở rộng: tests/e2e/vision_visual.spec.ts › ${region}: phòng / hành lang / góc tường × 4 pha) |
| TC-M4MINE-06-1 | Thiếu | — (mở rộng: tests/e2e/vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏng) — đêm, đèn trụ và vùng sương) |
| TC-M4MINE-06-2 | Thủ công | — |
| TC-M4MINE-06-3 | Thiếu | — (mở rộng: tests/e2e/vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏng) — đêm, đèn trụ và vùng sương) |
| TC-M4MINE-07-2 | Thủ công | — |
| TC-M4MINE-14-2 | Thủ công | — |
| TC-M4MINE-15-3 | Thủ công | — |
| TC-M4MINE-23-1 | Thiếu | — |
| TC-M4MINE-23-2 | Thiếu | — |

## 4. Ghi chú
- Fail đều do Dev/QC đánh dấu `it.fails` (BUG-L2-01 chuỗi công tắc, BUG-L2-02 gạt lại công tắc; 03-4 = BUG-L2-03 còi xe mỏ 600 ms vs AC 1 s; 16-3 = BUG-L2-07 Mưa Pha Lê 900 ms vs AC 1,0 s; cả hai chờ PO chốt sửa game hay sửa AC).
- TC-M4MINE-07-1 hiện không còn it.fails (code đã sửa) nên Pass dù cột nguồn TC còn ghi "BUG?": QC nên cập nhật cột nguồn.
- story.test.ts (TC-M4MINE-22-1) treo ở cả hai lần thử, không phải do tải (load < 4); tệp mồ côi đã dừng.
- TC-M4MINE-18-1/18-2 đã có Pass từ Sven; lần chạy này xác nhận lại bằng vitest.

## 5. e2e (Helen QT-1, 2026-12-13)
Lệnh: `playwright test <spec> -c pw.helen232.config.ts --workers=1` (cổng 5232, outputDir /tmp, một spec mỗi lệnh, perl alarm 900 s), load 1′ 3–6 mọi lần. Config tạm đã xoá.
| Mã TC | Loại | spec › ca | Kết quả | Ghi chú |
|---|---|---|---|---|
| TC-M4MINE-01-1 | Thiếu | regions.spec › REGION · crystal_mine: mê cung + cơ chế + boss | Pass | 4/4 ca vùng pass (hồi quy 4 vùng: Mỏ, Đầm, Thành Cổ, Lâu Đài) |
| TC-M4MINE-01-2 | Thiếu | vision_visual.spec › crystal_mine: phòng / hành lang / góc tường × 4 pha | Pass | chạy `-g "crystal_mine|quái"` |
| TC-M4MINE-06-1 | Thiếu | vision_visual.spec › quái: hiện đúng khi trong tầm nhìn… | TBD | Spec chỉ chạy forest + mist_swamp, không có Mỏ; ca Fail 2/2 (BUG-H-11). PIC: QC (thêm ca Mỏ) / Dev (BUG-H-11) |
| TC-M4MINE-06-3 | Thiếu | như 06-1 | TBD | như 06-1 |
| TC-M4MINE-06-2 | Thủ công | — | TBD | Cần mắt người đánh giá độ tối đêm; không có hook đọc sáng/tối. PIC: Helen, chờ lượt thủ công |
| TC-M4MINE-07-2 | Thủ công | — | TBD | Không có spec/hook (`mapDump().mine` không tồn tại) kiểm clip `drill_idle`. PIC: Helen thủ công |
| TC-M4MINE-14-2 | Thủ công | — | TBD | Theo BUG-H-02 (P6B BFS): trạm an toàn gần lối ra nhất 14–22 ô; định nghĩa "cửa" chờ QC. PIC: QC |
| TC-M4MINE-15-3 | Thủ công | — | TBD | Cần quan sát dải cam boss bằng mắt/đo ms; không có spec. PIC: Helen thủ công |
| TC-M4MINE-23-1 | Thiếu | — | TBD | chưa có spec (nhạc). PIC: QC viết spec |
| TC-M4MINE-23-2 | Thiếu | — | TBD | chưa có spec (nhạc). PIC: QC viết spec |

Tổng e2e: Pass 2 · Fail 0 · TBD 8 (10 TC). Hồi quy regions.spec 4/4 Pass.
Bug mới: BUG-H-11 (ca "quái: hiện đúng/ẩn…" của vision_visual.spec Fail 2/2: alpha quái ngoài tầm 0,328 ≥ 0,2; dòng 226).

## Lịch sử
- v1.01 · 2026-12-13 · +mục 5 e2e (10 TC hàng đợi + regions) · Helen (QT-1)
- v1.00 · 2026-12-13 · tạo, S2-QA · June (QT-4)
