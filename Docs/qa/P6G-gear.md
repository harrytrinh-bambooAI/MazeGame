# P6G · Thành Cổ Bánh Răng (Vùng 4) · chạy TC Tự động (vitest)
Phiên bản: v1.01 · 2026-12-13 · June (QT-4) + Helen (QT-1) mục 5

Nguồn: `Docs/qa/TC-M4GEAR.md` v1.08 (cột Loại = Tự động), code `origin/integrate/0.4.0` (52e0e0c). Chạy từng tệp `npx vitest run <tệp> --maxWorkers=2 --reporter=json` (trần 300 s, perl alarm), JSON ở /tmp/p6g-gear/ (01–16). `gearQuests.test.ts` trần 1200 s; `story.test.ts` lọc `-t "Thành Cổ|MQ07"` (15.json) rồi `-t "MQ08"` (16.json, vì tên ca MQ08 không chứa "Thành Cổ"), trần 900 s; `sim.test.ts` lọc `-t "đạn không xuyên tường"`. Load 1′ < 20 mọi lần (4–6). 16 lượt chạy, tất cả rc=0, không treo.
Ánh xạ: ca qua → Pass; `it.fails` (ca "BUG?") → Fail + mã bug; `it.skip`/treo → TBD. Kiểm `grep it.fails|it.skip` trên các tệp nguồn: đúng 1 `it.fails` (knight.test.ts "TC-M4GEAR-16-1 · BUG? PD-410"), 0 `it.skip`.

## 1. Tóm tắt
- 42 TC Loại Tự động: Pass 40 · Fail 2 · TBD 0.
- Fail 1: TC-M4GEAR-16-1 (BUG-L6-01: Chém Quét báo 900 ms, PD-410 cần ≥ 1,0 s; ca đã biết, `it.fails` đang đúng).
- Fail 2: TC-M4GEAR-21-1 theo chỉ đạo (BUG-S4C-01, Low, Hank đang sửa: bot kẹt phòng xoay ở hạt giống `gen:gear_citadel:bot-…trap_corridor…medium`). Lưu ý trung thực: 3/3 ca bot + 2 ca logic của 21-1 TRONG test hiện có đều qua vì hạt giống `s4c-` không chạm lỗi; Fail ghi vì lỗi đã biết ở hạt giống ngoài test. Sau khi Hank sửa chỉ cần chạy lại `gearQuests.test.ts` để đổi về Pass.
- TC-M4GEAR-20-1: theo PD-448 chỉ kiểm hạ hết quái = hoàn thành; 2 ca logic + 3 ca bot đều qua (Pass).
- Ngoài danh sách TC: `gearLights.test.ts` 8/8 và `bossPurify.test.ts` 11/11 qua (logic 07-1/07-2 và 19-2).
- Thủ công / chưa có ca tự động: 5 TC (mục 3) + các phần "cần đo/nhìn" trong ghi chú các TC Pass (mục 3b) → Hàng đợi Helen.

## 2. Kết quả vitest
| Mã TC | tệp › ca | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| TC-M4GEAR-02-1 | gear.test.ts › nhịp: mở → báo trước (≥ 1 s) → đóng → mở lại | Pass | 1 ca qua | 01.json |
| TC-M4GEAR-02-2 | gear.test.ts › tường đóng đúng pha, không đóng đè lên người chơi, mở lại sa…; gear.test.ts › 200 mê cung hợp lệ, có tường đổi chỗ | Pass | 2 ca qua | 01.json |
| TC-M4GEAR-03-1 | mechStages.test.ts › điểm neo ở Thành Cổ giữ tường đổi chỗ quanh đó luôn mở | Pass | 1 ca qua | 06.json |
| TC-M4GEAR-03-2 | gear.test.ts › TC-M4GEAR-03-2 · mọi trạng thái tường đổi chỗ (pha 0–8 s, kể… | Pass | 1 ca qua | 01.json |
| TC-M4GEAR-04-1 | rotroom.test.ts › gạt cần: đĩa xoay 90° sau 1 s (lưới khớp mẫu), tối đa 3 lần …; rotroom.test.ts › rotOpen: xoay theo chiều kim đồng hồ, 4 nấc về như cũ | Pass | 2 ca qua | 03.json |
| TC-M4GEAR-04-2 | rotroom.test.ts › người đứng trên đĩa xoay cùng, không bao giờ nằm trong ô đặc | Pass | 1 ca qua | 03.json |
| TC-M4GEAR-04-3 | rotroom.test.ts › nút lime đặt lại về trạng thái đầu | Pass | 1 ca qua | 03.json |
| TC-M4GEAR-05-1 | hazard.test.ts › mê cung có bẫy rockfall; báo trước ≥ 1 s rồi đánh; đứng tron…; hazard.test.ts › mê cung có bẫy geyser; báo trước ≥ 1 s rồi đánh; đứng trong …; hazard.test.ts › mê cung có bẫy piston; báo trước ≥ 1 s rồi đánh; đứng trong …; hazard.test.ts › mê cung có bẫy sunbeam; báo trước ≥ 1 s rồi đánh; đứng trong… | Pass | 4 ca qua | 04.json |
| TC-M4GEAR-05-2 | hazard.test.ts › gạt cần (E) → búa đó thôi báo và thôi đập | Pass | 1 ca qua | 04.json |
| TC-M4GEAR-06-1 | hazard.test.ts › đẩy người chơi theo mũi tên khi đứng yên | Pass | 1 ca qua | 04.json |
| TC-M4GEAR-06-2 | gear.test.ts › TC-M4GEAR-06-2 · đi ngược băng chuyền: vẫn tiến được nhưng c… | Pass | 1 ca qua | 01.json |
| TC-M4GEAR-06-3 | gear.test.ts › TC-M4GEAR-06-3 · hộp trên băng chuyền tới công tắc → công tắ… | Pass | 1 ca qua | 01.json |
| TC-M4GEAR-08-1 | gear.test.ts › TC-M4GEAR-08-1 · tường vừa đổi chỗ → đoạn đó chớp vàng 2,0 s…; gearLights.test.ts › AC-M4GEAR-08-1 · chớp 2,0 s, 2 lần/s (4 nhịp sáng); nhiều đo… | Pass | 2 ca qua | 01.json, 11.json |
| TC-M4GEAR-08-2 | gear.test.ts › TC-M4GEAR-08-2 · hết 2,0 s → đoạn tường về màu thường; gearLights.test.ts › AC-M4GEAR-08-2 · hết 2,0 s → về màu thường; giảm chuyển động… | Pass | 2 ca qua | 01.json, 11.json |
| TC-M4GEAR-09-1 | gearEnemies.test.ts › TC-M4GEAR-09-1 · Lính Chốt Búa áp sát: giơ búa 4 khung ≥ 0,9… | Pass | 1 ca qua | 02.json |
| TC-M4GEAR-09-2 | gearEnemies.test.ts › TC-M4GEAR-09-2 · Lính Chốt Búa sau cú đập: búa cắm đất, đứng… | Pass | 1 ca qua | 02.json |
| TC-M4GEAR-10-1 | gearEnemies.test.ts › TC-M4GEAR-10-1 · Pháo Thủ Đinh Tán cách Bé ≥ 3 ô: tia ngắm đ… | Pass | 1 ca qua | 02.json |
| TC-M4GEAR-10-2 | sim.test.ts › đạn không xuyên tường | Pass | 1 ca qua | 14.json |
| TC-M4GEAR-11-1 | gearEnemies.test.ts › TC-M4GEAR-11-1 · Khiên Bánh Răng (linh_khien) chặn đòn phía …; gearEnemies.test.ts › TC-M4GEAR-11-1 · khiên quay chậm: 1 khung (16 ms) xoay < 45°…; gearEnemies.test.ts › TC-M4GEAR-11-1 · Khiên Bánh Răng không húc khi Bé ở sau lưng… | Pass | 3 ca qua | 02.json |
| TC-M4GEAR-11-2 | gearEnemies.test.ts › TC-M4GEAR-11-2 · sau cú đập khiên: đánh từ sau gây sát thươn…; gearEnemies.test.ts › TC-M4GEAR-11-2 · sau cú đập khiên: van hơi sau lưng sáng cam… | Pass | 2 ca qua | 02.json |
| TC-M4GEAR-12-1 | enemyAttacks.test.ts › Thợ Vặn Ốc nối tia sửa chữa hồi máu 1 đồng đội | Pass | 1 ca qua | 08.json |
| TC-M4GEAR-12-2 | gearEnemies.test.ts › TC-M4GEAR-12-2 · tường chắn giữa Thợ Vặn Ốc và đồng đội → ti… | Pass | 1 ca qua | 02.json |
| TC-M4GEAR-13-1 | gearEnemies.test.ts › TC-M4GEAR-13-1 · tinh anh Đội Trưởng Dây Cót: vòng cam bán k… | Pass | 1 ca qua | 02.json |
| TC-M4GEAR-13-2 | gearEnemies.test.ts › TC-M4GEAR-13-2 · sau xoay cưa: quá nhiệt, đứng phụt hơi (đứn… | Pass | 1 ca qua | 02.json |
| TC-M4GEAR-14-1 | gear.test.ts › TC-M4GEAR-14-1 · quái không sinh trong phòng xoay (ô 5×5 qua…; gearEnemies.test.ts › TC-M4GEAR-14-1 · bẫy và đòn quái không trùng nhịp: quái bắt … | Pass | 2 ca qua | 01.json, 02.json |
| TC-M4GEAR-14-2 | gear.test.ts › TC-M4GEAR-14-2 · Khó: Thợ luôn đi kèm Khiên; Rất khó: nhóm c… | Pass | 1 ca qua | 01.json |
| TC-M4GEAR-15-1 | regionBosses.test.ts › phòng hợp lệ, có boss của vùng | Pass | 1 ca qua | 07.json |
| TC-M4GEAR-15-2 | knight.test.ts › TC-M4GEAR-15-2 · cửa phòng ngai vàng nhìn thấy từ lối vào; đ… | Pass | 1 ca qua | 05.json |
| TC-M4GEAR-16-1 | knight.test.ts › TC-M4GEAR-16-1 · GĐ1: Chém Quét = quạt 120° báo ≥ 0,8 s; Nện…; knight.test.ts › TC-M4GEAR-16-1 · BUG? PD-410: Chém Quét báo trước ≥ 1,0 s | Fail · BUG-L6-01 | 2 ca; ca `it.fails` "BUG? PD-410: Chém Quét báo trước ≥ 1,0 s" = lỗi còn; ca GĐ1 quạt 120°/Nện Khiên qua | 05.json |
| TC-M4GEAR-16-2 | knight.test.ts › GĐ1: khiên chặn đòn từ phía trước, đánh sau lưng thì trúng | Pass | 1 ca qua | 05.json |
| TC-M4GEAR-17-1 | knight.test.ts › TC-M4GEAR-17-1 · GĐ2: Pháo Hơi Nước 2 luồng nhắm bé, báo ≥ 1… | Pass | 1 ca qua | 05.json |
| TC-M4GEAR-17-2 | knight.test.ts › GĐ2: tường đổi chỗ theo chu kỳ, không đóng lên người chơi | Pass | 1 ca qua | 05.json |
| TC-M4GEAR-18-1 | knight.test.ts › TC-M4GEAR-18-1 · GĐ3: Lốc Bánh Răng = vòng quanh thân luôn c… | Pass | 1 ca qua | 05.json |
| TC-M4GEAR-18-2 | knight.test.ts › GĐ3: sàn xoay kéo người chơi ở vành ngoài theo chiều kim đồn…; knight.test.ts › bot guardian thắng, có quỳ nạp lõi ở GĐ3; knight.test.ts › bot ranger thắng, có quỳ nạp lõi ở GĐ3; knight.test.ts › bot mage thắng, có quỳ nạp lõi ở GĐ3 | Pass | 4 ca qua | 05.json |
| TC-M4GEAR-19-1 | knight.test.ts › TC-M4GEAR-19-1 · HP về 0: thanh tẩy Hiệp Sĩ Máy (bossDefeate…; knightPurify.test.ts › TC-M4GEAR-19-1 · nhận thưởng boss: đặt cờ thanh tẩy boss:mec… | Pass | 2 ca qua | 05.json, 09.json |
| TC-M4GEAR-19-2 | knightPurify.test.ts › TC-M4GEAR-19-2 · thanh tẩy xong: cổng vùng kế (Lâu Đài Nhật …; knight.test.ts › TC-M4GEAR-19-2 · sau thanh tẩy, làng có NPC hộ vệ Hiệp Sĩ Má…; bossPurify.test.ts › TC-M4GEAR-19-2 lời báo: quỳ cắm kiếm, cổng thành mở, về làng… | Pass | 3 ca qua | 05.json, 09.json, 12.json |
| TC-M4GEAR-20-1 | gearQuests.test.ts › TC-M4GEAR-20-1 · Trung bình: tới cổng trước rồi chặn quái mộ…; gearQuests.test.ts › TC-M4GEAR-20-1 · Trung bình: 2 đợt quái kéo tới cổng (≤ 12 ô…; gearQuests.test.ts › TC-M4GEAR-20 bot hoàn thành defend_gate ở Thành Cổ (medium); gearQuests.test.ts › TC-M4GEAR-20 bot hoàn thành defend_gate ở Thành Cổ (hard); … (+1) | Pass | 5 ca qua | 13.json |
| TC-M4GEAR-20-2 | gearQuests.test.ts › TC-M4GEAR-20-2 · Khó nhiều quái hơn Trung bình; Rất khó có b…; gearQuests.test.ts › TC-M4GEAR-20-2 · hard: quái kéo tới cổng (≤ 12 ô) từ ≥ 2 lối…; gearQuests.test.ts › TC-M4GEAR-20-2 · very_hard: quái kéo tới cổng (≤ 12 ô) từ ≥ … | Pass | 3 ca qua | 13.json |
| TC-M4GEAR-21-1 | gearQuests.test.ts › TC-M4GEAR-21-1 · Trung bình tắt 1, Khó tắt 2 loại, Rất khó c…; gearQuests.test.ts › TC-M4GEAR-21 bot hoàn thành trap_corridor ở Thành Cổ (medium…; gearQuests.test.ts › TC-M4GEAR-21 bot hoàn thành trap_corridor ở Thành Cổ (hard); gearQuests.test.ts › TC-M4GEAR-21 bot hoàn thành trap_corridor ở Thành Cổ (very_h… | Fail · BUG-S4C-01 | 4 ca qua nhưng BUG-S4C-01 (hạt giống ngoài test, Mở · Hank sửa) | 13.json |
| TC-M4GEAR-22-1 | mechStages.test.ts › bot hoàn thành MQ07-02 (gear_citadel) · Phố xoay ba lần; mechStages.test.ts › bot hoàn thành MQ07-04 (gear_citadel) · Bản vẽ ngày không có…; mechStages.test.ts › bot hoàn thành MQ08-02 (gear_citadel) · Bản mệnh lệnh bị cắt; mechStages.test.ts › bot hoàn thành SQ-BUON-04 (gear_citadel) · Xe hàng qua phố x…; … (+1) | Pass | 5 ca bot Thành Cổ qua (mechStages: 20 ca cả 5 vùng đều qua) | 06.json |
| TC-M4GEAR-23-1 | story.test.ts › vùng sau · MQ07-01 · Người máy quên đường về; story.test.ts › vùng sau · MQ07-02 · Phố xoay ba lần; story.test.ts › vùng sau · MQ07-03 · Một cánh cửa, hai người chờ; story.test.ts › vùng sau · MQ07-04 · Bản vẽ ngày không có đêm; … (+4) | Pass | MQ07-01..04 + MQ08-01..04 qua (8 ca) | 15/16.json |
| TC-M4GEAR-23-2 | rewards.test.ts › EXP/vàng cố định đúng bản gốc, cờ hoàn thành, chỉ một lần | Pass | 1 ca qua | 10.json |

## 3. Hàng đợi e2e / thủ công (cho Helen)
| Mã TC | Loại | Ghi chú / spec gợi ý |
|---|---|---|
| TC-M4GEAR-01-1 | Thủ công | tileset `tiles_gear_citadel` + 3 biến thể sàn; regions.spec › REGION · gear_citadel (tải màn + 0 pageerror), 667×375 rồi 932×430 |
| TC-M4GEAR-01-2 | Thủ công | so ảnh mẫu `region-gear_citadel`, vạch dẫn ≥ 3 màu khu; vision_visual.spec |
| TC-M4GEAR-07-1 | Thủ công | logic `gearLights.test.ts › AC-M4GEAR-07-1` qua (vitest); còn đọc `mapDump().gear.bands` trong e2e + xem mắt |
| TC-M4GEAR-07-2 | Thủ công | logic `gearLights.test.ts › AC-M4GEAR-07-2` qua (vitest); còn `mapDump().gear.beacons` + xem mắt |
| TC-M4GEAR-24-1 | Thủ công | nghe nhạc ngày/đêm/boss, đo BPM (headless không có âm; có thể đọc cấu hình tracks.ts như Đầm) |

### 3b. TC Pass ở vitest nhưng còn phần cần đo/nhìn (ghi trong cột test của TC)
- TC-M4GEAR-02-1: test chỉ khẳng định báo trước ≥ 1 s; số 2,0 s/0,8 s cần Thủ công đo
- TC-M4GEAR-05-1: test phủ báo trước ≥ 1 s; nhịp 3 đèn × 0,5 s cần Thủ công đo
- TC-M4GEAR-15-1: kiểm phòng hợp lệ; 4 cột bánh răng + không tường đổi chỗ cần bổ sung
- TC-M4GEAR-16-2: phủ đánh trước/sau; 2,0 s cắm khiên cần đo
- TC-M4GEAR-18-1: màu cam/trắng cần Thủ công
- TC-M4GEAR-19-1: mắt/lõi cyan cần Thủ công
- TC-M4GEAR-10-1: tia ngắm 1,0 s đã Pass vitest (Will); còn xem bằng mắt ở màn thật.

## 4. Ghi chú
- Bug mới: không. Fail đều là bug đã biết (BUG-L6-01 Mở · cần PD; BUG-S4C-01 Mở · Hank).
- Cột "Kết quả gần nhất" của TC-M4GEAR.md đã cập nhật (v1.09) cho 42 TC Tự động.
- Độ tin cậy: Pass = các ca vitest cùng tên qua; chưa đối chiếu từng assertion với con số AC (±0,05 s, bán kính ô). Ánh xạ TC → ca dựa vào tên ca ghi trong cột "Test tự động" của TC (khớp tiền tố khi có `%s`/tham số hoá).
- Không chạy e2e, không sửa code/test (đúng phạm vi).

## 5. e2e (Helen QT-1, 2026-12-13)
Lệnh: `playwright test <spec thăm dò tạm> -c pw.helen232.config.ts --workers=1` (cổng 5232, outputDir /tmp), 667×375 và 932×430, load 1′ ~5; code `origin/integrate/0.4.0` (d145d07). Đo qua `mapDump().gear`, `world.clock.phase`, `textures.exists`; ảnh ở /tmp/helen-gear (không commit). Config + spec tạm đã xoá.
| Mã TC | Loại | spec / cách đo | Kết quả | Ghi chú |
|---|---|---|---|---|
| TC-M4GEAR-01-1 | Thủ công | regions.spec › REGION · gear_citadel (Pass) + thăm dò hook cả hai cỡ | Pass | `tiles_gear_citadel` có; 0 pageerror; 108 vạch dẫn, khu red/orange/lime; sàn lưới thoát hơi + vạch dẫn thấy bằng mắt; scrollHeight = innerHeight (không cuộn dọc) ở 667×375 và 932×430 |
| TC-M4GEAR-01-2 | Thủ công | ảnh 932×430 + `gear.zones` | Pass (độ tin cậy TB) | vạch dẫn đủ 3 màu khu (zones = red, orange, lime). Không có ảnh mẫu `region-gear_citadel` để so ngưỡng điểm ảnh → so bằng mắt + số |
| TC-M4GEAR-07-1 | Thủ công | `gear.bands` theo `world.time` | Pass | ban ngày [0,0,0,0,0]; hoàng hôn +5 s [1,0,0,0,0]; đêm [1,1,1,1,1] = đèn xưởng bật lần lượt theo dãy; 46 đèn; vùng sáng vàng thấy ở ảnh đêm. Bán kính 2,5 ô chỉ đo bằng mắt |
| TC-M4GEAR-07-2 | Thủ công | `gear.beacons` (57 đèn cảnh báo) + ảnh đêm | Pass (độ tin cậy TB) | beacon bật/tắt theo `on` (mẫu đêm: 2/57 bật), chấm đỏ thấy trong vùng tối; chấm nhỏ, chưa đo `#FF4D2E` bằng điểm ảnh |
| TC-M4GEAR-24-1 | Thủ công | đọc `tracks.ts` + `MazeScene.updateMusic` | Fail (cấu hình) · BUG-H-12 (đề xuất) | ngày 118 BPM, đêm 92 BPM, crossfade 8000 ms: khớp ~120/~90. Boss dùng track `boss` chung 120 BPM (AC ~132), không có lớp guitar GĐ2 / dây+hợp xướng GĐ3 (grep guitar/choir = 0). Chưa nghe (headless không có âm) |
| GEAR-06 (hình) | Xem mắt | ảnh `B-crate` | OK | hộp đồng + bánh răng, công tắc sàn, cửa, mũi tên băng chuyền thấy rõ |
| GEAR-20 (hình) | Xem mắt | `gear.quest.gates` + ảnh | OK | trước khi tới cổng `waves {total 2, next 1}`, tới cổng → `{current 1, next 2}`; chấm đợt đỏ/xám trên cổng + mũi tên cam ở lối vào |
| GEAR-21 (hình) | Xem mắt | `gear.quest.mechs` + ảnh | Một phần · BUG-H-13 (đề xuất) | sau khi gạt: công tắc/cần chuyển lime đúng. TRƯỚC khi gạt: không thấy hình đỏ, chỉ thấy dấu "!" xanh chung đè lên ô cơ cấu (vòng đồng ló ra dưới dấu) → "đỏ→xanh" không đọc được. Bẫy tắt mờ (alpha 0,35): chỉ có logic vitest, chưa quan sát được bằng mắt → TBD · PIC Helen · lý do: ảnh chưa bắt được bẫy gắn cơ cấu ở trạng thái tắt |

Tổng e2e: Pass 4 · Fail 1 (24-1, đề xuất BUG-H-12) · TBD 0 trong 5 TC; hình: GEAR-06/20 OK, GEAR-21 một phần (BUG-H-13), bẫy mờ TBD. Hồi quy regions.spec gear_citadel Pass. Nghe nhạc thật vẫn cần người (Thủ công).

## Lịch sử
- v1.01 · 2026-12-13 · +mục 5 e2e (5 TC + hình mới) · Helen (QT-1)
- v1.00 · 2026-12-13 · tạo, S4-QA Thành Cổ · June (QT-4)
