# P6G · Đầm Lầy Sương (Vùng 3) · chạy TC Tự động (vitest)
Phiên bản: v1.01 · 2026-12-13 · June (QT-4) + Helen (QT-1) mục 5

Nguồn: `Docs/qa/TC-M4SWAMP.md` v1.08 (48 TC), code `origin/integrate/0.4.0` (43cd55b). Chạy từng tệp `npx vitest run <tệp> --maxWorkers=2 --reporter=json` (trần 300 s, perl alarm), JSON ở /tmp/p6g-swamp/ (01–14). `story.test.ts` lọc `-t "MQ05"` (15.json) và `-t "MQ06"` (16.json), trần 900 s. Load 1′ < 20 mọi lần.
Ánh xạ: qua → Pass; `it.fails` → Fail "BUG? đã biết"; `it.skip`/tệp treo → TBD. Kiểm `grep it.fails|it.skip` trong 14 tệp nguồn: 0 ca (chỉ có dòng chú thích), nên không có Fail/TBD ẩn.

## 1. Tóm tắt
- 40 TC Loại Tự động: Pass 40 · Fail 0 · TBD 0. 15 tệp vitest (14 tệp + story.test.ts lọc MQ05/MQ06) đều rc=0, không treo.
- 8 TC Thiếu / Thủ công → Hàng đợi e2e (mục 3, Helen).
- TC-M4SWAMP-13-2 có thêm ca đột xuất "không có sương / sương đã bị đèn xua" (4 ca qua).

## 2. Kết quả vitest
| Mã TC | tệp › ca | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| TC-M4SWAMP-02-1 | src/sim/mist.test.ts › bùn làm chậm, sương thu tầm nhìn khi đứng trong | Pass | 1 ca qua | 01.json |
| TC-M4SWAMP-02-2 | src/sim/mist.test.ts › mê cung hợp lệ và có bùn/sương | Pass | 1 ca qua | 01.json |
| TC-M4SWAMP-03-1 | src/sim/mist.test.ts › bùn làm chậm, sương thu tầm nhìn khi đứng trong; src/sim/mushroom.test.ts › nước chặn đường đi nhưng không chặn tầm nhìn | Pass | 2 ca qua | 01.json, 09.json |
| TC-M4SWAMP-03-2 | src/sim/vision.test.ts › sương ban đêm không co tầm nhìn dưới 4 ô; ban ngày co theo hệ số | Pass | 1 ca qua | 05.json |
| TC-M4SWAMP-04-1 | src/sim/mist.test.ts › TC-M4SWAMP-04-1 bật đèn: sương trong bán kính 3 ô tan ngay (≤ 1,5 s), có vòng sóng bán kính 3 ô; sương ngoài 3 ô giữ nguyên; đứng trong sương đã tan thì tầm nhìn không bị thu | Pass | 1 ca qua | 01.json |
| TC-M4SWAMP-04-2 | src/sim/mist.test.ts › TC-M4SWAMP-04-2 nối đủ mạng đèn mở đường: đèn xua sương có data.opens; bật hết đèn thì cầu ánh sáng liên kết hiện (ô chắn → nền); TC-M4SWAMP-04-2 thiếu 1 đèn thì cầu chưa hiện; đèn cuối bật thì cầu hiện ngay; mạng 2–3 đè | Pass | 2 ca qua | 01.json |
| TC-M4SWAMP-05-1 | src/sim/bridge.test.ts › bot nhặt bộ phận, sửa cầu, mở rương sau cầu; đa số mê cung Đầm có cầu gãy; màn vẫn hợp lệ (giải được) | Pass | 2 ca qua | 02.json |
| TC-M4SWAMP-05-2 | src/sim/bridge.test.ts › TC-M4SWAMP-05-2 cầu đã nối không bị phá lại: 60 s quái/bẫy hoạt động quanh cầu, cầu vẫn là sàn; lưu–nạp giữa màn giữ cầu | Pass | 1 ca qua | 02.json |
| TC-M4SWAMP-06-1 | src/sim/hazard.test.ts › mê cung có bẫy rockfall; báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu; mê cung có bẫy geyser; báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu; mê cung có bẫy piston; báo trước ≥ 1 s rồi đánh; đứng trong vùng; … | Pass | 4 ca qua | 03.json |
| TC-M4SWAMP-06-2 | src/sim/hazard.test.ts › mê cung có bẫy rockfall; báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu; mê cung có bẫy geyser; báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu; mê cung có bẫy piston; báo trước ≥ 1 s rồi đánh; đứng trong vùng; … | Pass | 4 ca qua | 03.json |
| TC-M4SWAMP-07-1 | src/sim/valve.test.ts › TC-M4SWAMP-07-1 gạt cần: đèn đỏ → lime, van mở | Pass | 1 ca qua | 04.json |
| TC-M4SWAMP-07-2 | src/sim/valve.test.ts › TC-M4SWAMP-07-2 gạt lại: về trạng thái đầu, không tính lượt thử hỏng (gạt 10 lần liên tiếp, PD-423), đường không bị khóa; PD-423 không bao giờ kẹt: đứng trong ngõ gạt cần phía trong mở được; gạt đóng khi có bé đứng trong | Pass | 2 ca qua | 04.json |
| TC-M4SWAMP-09-1 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-09-1: Nấm Búa Thép (Nấm Lao Sương) báo 1,2 s (±0,05), vùng tròn cam bán kính 1,2 ô rồi đập | Pass | 1 ca qua | 06.json |
| TC-M4SWAMP-09-2 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-09-2: búa cắm đất nghỉ 2,0 s sau cú đập, bất động và đánh được | Pass | 1 ca qua | 06.json |
| TC-M4SWAMP-10-1 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-10-1: Nấm Pháo Bào Tử nạp 1,0 s (±0,05, nòng sáng hồng) rồi bắn quả bào tử bay chậm theo dải đã báo | Pass | 1 ca qua | 06.json |
| TC-M4SWAMP-10-2 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-10-2: bào tử chạm tường vỡ 6 hạt, không để vũng | Pass | 1 ca qua | 06.json |
| TC-M4SWAMP-11-1 | src/sim/heroGear.test.ts › TC-M4SWAMP-11-1: Nấm Khiên Mũ đối mặt Bé thì đòn phía trước bị chặn; TC-M4SWAMP-11-1: viền lóe trắng 0,7 s (±0,05) trước khi húc | Pass | 2 ca qua | 07.json |
| TC-M4SWAMP-11-2 | src/sim/heroGear.test.ts › TC-M4SWAMP-11-2: đánh điểm sáng vàng sau lưng Nấm Khiên Mũ thì trúng (> 0), mặt trước = 0 | Pass | 1 ca qua | 07.json |
| TC-M4SWAMP-12-1 | src/sim/enemyAttacks.test.ts › Nấm Đèn hồi máu đồng đội trong vòng; quái hỗ trợ không gây sát thương | Pass | 1 ca qua | 06.json |
| TC-M4SWAMP-12-2 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-12-2: hạ Nấm Đèn thì vòng hồi biến mất (không hồi nữa), nấm đèn không gây sát thương | Pass | 1 ca qua | 06.json |
| TC-M4SWAMP-13-1 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-13-1: tinh anh Nấm Ảo Sương (tinh anh Nấm Lao Sương) ẩn trong sương thì không trúng đòn; TC-M4SWAMP-13-1: vòng hồng–cam chỗ trồi hiện 1,2 s (±0,05) trước khi Ảo Sương trồi lên | Pass | 2 ca qua | 06.json |
| TC-M4SWAMP-13-2 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-13-2: tinh anh trồi lên đứng thở 2,0 s, nhận sát thương bình thường; TC-M4SWAMP-13-2: không ẩn được thì Bé áp sát vẫn thấy vòng cam ≥ 0,9 s rồi mới bị đập | Pass | 2 ca qua | 06.json |
| TC-M4SWAMP-14-1 | src/sim/regionBosses.test.ts › phòng hợp lệ, có boss của vùng | Pass | 1 ca qua | 08.json |
| TC-M4SWAMP-15-1 | src/sim/regionBosses.test.ts › bot guardian thắng, đủ giai đoạn, đòn báo trước ≥ 0,8 s; bot ranger thắng, đủ giai đoạn, đòn báo trước ≥ 0,8 s; bot mage thắng, đủ giai đoạn, đòn báo trước ≥ 0,8 s; src/sim/mushroom.test.ts › bot guardian thắp 3 đèn, nối 2 cầu rồi thắng; bot ranger thắp 3 đèn, nối 2 cầu rồi thắng; bot mage thắp 3 đèn, nối 2 cầu rồi thắng | Pass | 6 ca qua | 08.json, 09.json |
| TC-M4SWAMP-15-2 | src/sim/mushroom.test.ts › bùn tím làm người chơi chậm một nửa, tan sau 6 s | Pass | 1 ca qua | 09.json |
| TC-M4SWAMP-16-1 | src/sim/mushroom.test.ts › TC-M4SWAMP-16-1 Lốc Bào Tử GĐ2: 2 dải chéo (4 tia vuông góc), báo trước bằng vệt cam, xoay 45° mỗi lần; vùng sáng trong sương 5 ô; TC-M4SWAMP-16-1 PD-417 dải Lốc đứng yên trong lúc báo cam, đòn trúng đúng dải đã báo, đòn | Pass | 2 ca qua | 09.json |
| TC-M4SWAMP-16-2 | src/sim/mushroom.test.ts › TC-M4SWAMP-16-2 đứng cạnh đèn 1,0 s thì thắp; đèn đã thắp giữ nguyên; đủ 3 đèn sương tan, cánh kẹt 3,0 s | Pass | 1 ca qua | 09.json |
| TC-M4SWAMP-17-1 | src/sim/mushroom.test.ts › TC-M4SWAMP-17-1 Sóng Bùn GĐ3: 5 lần đều chừa 1 khe (bé đứng ở khe không trúng) và báo trước ≥ 1,0 s | Pass | 1 ca qua | 09.json |
| TC-M4SWAMP-17-2 | src/sim/mushroom.test.ts › TC-M4SWAMP-17-2 đứng ô lime 2,0 s nối 1 đoạn; nối đủ 2 đoạn → cánh khựng 4,0 s, sát thương lõi ×1,5; cầu đã nối không sập lại (kể cả khi cả đội ngã, boss về mốc 30% — PD-407) | Pass | 1 ca qua | 09.json |
| TC-M4SWAMP-18-1 | src/sim/mushroom.test.ts › TC-M4SWAMP-18-1 thanh tẩy Nấm: lối thoát khóa khi boss còn, hạ về 0 → bossDefeated giant_mushroom, lối thoát mở; src/services/local/swampRewards.test.ts › TC-M4SWAMP-18-1 thanh tẩy Nấm Lò Phản Ứng: đặt cờ boss:giant_mushroom, mở vùng kế (Thành Cổ) | Pass | 2 ca qua | 09.json, 12.json |
| TC-M4SWAMP-18-2 | src/sim/mushroom.test.ts › TC-M4SWAMP-18-2 thanh tẩy xong: nấm ở lại làng làm trạm lọc sương; src/game/view/bossPurify.test.ts › TC-M4SWAMP-18-2 sương tím tan thành đốm sáng: hạt tím + hạt sáng; lời báo nói cầu tự nối và trạm lọc ở làng | Pass | 2 ca qua | 09.json, 13.json |
| TC-M4SWAMP-19-1 | src/sim/swampQuests.test.ts › TC-M4SWAMP-19-1 Trung bình: tuyến ngắn 1 điểm dừng; xe theo bé khi ở gần, chờ khi bé dừng/đi xa; tới đích thì hoàn thành | Pass | 1 ca qua | 10.json |
| TC-M4SWAMP-19-2 | src/sim/swampQuests.test.ts › TC-M4SWAMP-19-2 Khó: nhiều điểm dừng (3); Rất khó: chọn tuyến (cần gạt) + dọn 3 vật cản, xe chờ tới khi chọn tuyến; bot hoàn thành cả hai; TC-M4SWAMP-19-2 Khó có phục kích (quái thuộc nhiệm vụ trên tuyến) và xe/NPC có má | Pass | 3 ca qua | 10.json |
| TC-M4SWAMP-20-1 | src/sim/bridge.test.ts › bot nhặt bộ phận, sửa cầu, mở rương sau cầu; src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát | Pass | 16 ca qua | 02.json, 11.json |
| TC-M4SWAMP-21-1 | src/sim/swampQuests.test.ts › TC-M4SWAMP-21-1 Trung bình: theo dấu (1) → hạ quái trộm → nhặt lại vật tư, đúng thứ tự; quái trộm khóa tới khi theo dấu xong | Pass | 1 ca qua | 10.json |
| TC-M4SWAMP-21-2 | src/sim/swampQuests.test.ts › TC-M4SWAMP-21-2 Rất khó: phải chặn 2 lối thoát (cổng) trước khi hạ quái trộm; bot hoàn thành; Khó cần 3 dấu; TC-M4SWAMP-21-2 Khó/Rất khó có dấu giả: đi theo dấu giả không tiến bước; TC-M4SWAMP-21-2 Khó: bot theo dấu thật | Pass | 3 ca qua | 10.json |
| TC-M4SWAMP-22-1 | src/sim/swampQuests.test.ts › TC-M4SWAMP-22-1 Rất khó ở Đầm: 5 đèn trụ; nối đủ mạng đèn thì hoàn thành; TC-M4SWAMP-22-1 đủ mạng đèn thì "đường mở" (cửa/cầu liên kết đổi trạng thái); thiếu 1 đèn thì chưa mở; Thắp sáng ở Đầm: bot hoàn thành cả 3 độ khó | Pass | 3 ca qua | 10.json |
| TC-M4SWAMP-22-2 | src/sim/swampQuests.test.ts › TC-M4SWAMP-22-2 mạng chưa đủ: thiếu 1 đèn thì chưa hoàn thành, tiến độ báo n/N (4/5) | Pass | 1 ca qua | 10.json |
| TC-M4SWAMP-23-1 | src/sim/story.test.ts › vùng sau · MQ05-01..MQ05-04; MQ06-01..MQ06-03; MQ06-04 · trận boss mist_swamp hoàn thành được | Pass | 8 ca qua | 15.json, 16.json |
| TC-M4SWAMP-23-2 | src/services/local/swampRewards.test.ts › TC-M4SWAMP-23-2 thưởng cố định nhiệm vụ cốt truyện Đầm (MQ05-01) chỉ nhận 1 lần; TC-M4SWAMP-23-2 thưởng cố định nhiệm vụ cốt truyện Đầm (MQ06-04) chỉ nhận 1 lần | Pass | 2 ca qua | 12.json |

## 3. Hàng đợi e2e / thủ công (cho Helen)
| Mã TC | Loại | Ghi chú / spec gợi ý |
|---|---|---|
| TC-M4SWAMP-01-1 | Thiếu | — (mở rộng: tests/e2e/regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss) |
| TC-M4SWAMP-01-2 | Thiếu | — (mở rộng: tests/e2e/vision_visual.spec.ts › ${region}: phòng / hành lang / góc tường × 4 pha) |
| TC-M4SWAMP-08-1 | Thiếu | — (mở rộng: tests/e2e/vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏng) — đêm, đèn trụ và vùng sương) |
| TC-M4SWAMP-08-2 | Thủ công | — |
| TC-M4SWAMP-08-3 | Thiếu | — |
| TC-M4SWAMP-14-2 | Thủ công | — |
| TC-M4SWAMP-24-1 | Thiếu | — |
| TC-M4SWAMP-24-2 | Thủ công | — |

## 4. Ghi chú
- Không có Fail: không có ca `it.fails` hay `it.skip` ở 14 tệp (TC-M4SWAMP-07-1/07-2 đã bỏ `it.skip` ở S3-c; 04-2, 16-1, 18-2 đã chuyển `it.fails` → `it`). Không đề xuất bug mới.
- Cột "Kết quả gần nhất" của TC-M4SWAMP.md vẫn ghi "TBD · chưa chạy": QC cập nhật theo bảng này.
- Độ tin cậy: Pass = ca vitest cùng tên chạy qua; con số chi tiết (±0,05 s, bán kính ô) chưa đối chiếu từng assertion (như giả định của TC). TC-M4SWAMP-20-1 ghi 16 ca vì `quests.test.ts` chạy cả bộ quest theo tham số (Đầm chỉ chiếm một phần).
- Việc chưa làm (đúng phạm vi): 8 TC e2e/thủ công; `contracts.test.ts` không liên quan TC Đầm.

## 5. e2e (Helen QT-1, 2026-12-13)
Lệnh: `playwright test <spec> -c pw.helen232.config.ts --workers=1` (cổng 5232, outputDir /tmp, perl alarm), load 1′ 4–9. Config + spec thăm dò tạm đã xoá; code `origin/integrate/0.4.0`.
| Mã TC | Loại | spec / cách đo | Kết quả | Ghi chú |
|---|---|---|---|---|
| TC-M4SWAMP-01-1 | Thiếu | regions.spec › REGION · mist_swamp (4/4 vùng pass) + thăm dò hook 667×375 | Pass | vùng `mist_swamp`, texture `tiles_mist_swamp` có, 36 ván hẹp 1 ô (narrowLanes), cơ chế `mud` + boss chạy, 0 pageerror. "Thử bước vào nước": theo định nghĩa nước là ô đặc (không giả lập đi vào) |
| TC-M4SWAMP-01-2 | Thiếu | vision_visual.spec › mist_swamp: phòng / hành lang / góc tường × 4 pha; ảnh 667×375 + 932×430 | Pass | ngày/hoàng hôn/đêm/bình minh ổn (bán kính 9 / 6,75 / 4,5); không cuộn dọc (scrollHeight = innerHeight ở cả hai cỡ). Không có ảnh mẫu so ngưỡng điểm ảnh cho `region-mist_swamp` (chỉ jpg minh họa) nên kiểm bằng mắt + số, độ tin cậy trung bình |
| TC-M4SWAMP-08-1 | Thiếu | vision_visual.spec › quái hiện/ẩn (forest + mist_swamp, pass 1/1) + đo lưới ánh sáng ban đêm quanh cọc đèn | Pass | cọc đèn cô lập: 13/13 ô trống trong 2,5 ô sáng, 0 ô sáng ngoài ~2,8 ô (tâm ô chéo); đo số, chưa kiểm bằng mắt người "xuyên sương" |
| TC-M4SWAMP-08-3 | Thiếu | thăm dò `swampView.state()` đêm, lấy mẫu rAF 6 s | Pass (có ghi chú) | logic `signalFrame` đổi mỗi 500 ms (2 fps), 6 cọc đèn; đo giờ thật 1472/1615/1584/835/517 ms vì headless chỉ ~19 fps (đồng hồ game chậm theo khung) → cần xác nhận lại trên máy thật. Không đề xuất bug |
| TC-M4SWAMP-24-1 | Thiếu | đọc cấu hình tracks.ts + MazeScene.updateMusic | Pass (kiểm cấu hình) | mist_swamp_day 100 BPM, mist_swamp_night 80 BPM, boss 120 BPM, chuyển ngày↔đêm 8000 ms (boss vào 1500 ms); chưa nghe, headless không có âm |
| TC-M4SWAMP-08-2 | Thủ công | — | TBD | cần người đi trong sương đêm đánh giá định hướng theo đèn. PIC: Helen, chờ lượt thủ công |
| TC-M4SWAMP-14-2 | Thủ công | — | TBD | "thấy cửa từ ~2 ngã rẽ", điểm an toàn là đánh giá của người chơi; chưa có định nghĩa "cửa" đo được (như BUG-H-02 ở Mỏ). PIC: Helen thủ công + QC |
| TC-M4SWAMP-24-2 | Thủ công | — | TBD | cần người nghe âm bùn sủi tăng dần. PIC: Helen thủ công |

Tổng e2e: Pass 5 · Fail 0 · TBD 3 (8 TC). Hồi quy regions.spec 4/4 Pass; ca quái hiện/ẩn của vision_visual Pass (BUG-H-11 ở Mỏ không tái hiện ở Đầm).
Bug mới: không.

## Lịch sử
- v1.01 · 2026-12-13 · +mục 5 e2e (8 TC hàng đợi) · Helen (QT-1)
- v1.00 · 2026-12-13 · tạo, S3-QA · June (QT-4)
