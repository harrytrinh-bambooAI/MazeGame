# P6G · Lâu Đài Nhật Nguyệt (Vùng 5) · chạy TC Tự động (vitest)
Phiên bản: v1.00 · 2026-12-13 · June (QT-4)

Nguồn: `Docs/qa/TC-M4CASTLE.md` v1.06 (cột Loại = Tự động), code `origin/integrate/0.4.0` (7eb6fcb). Chạy từng tệp `npx vitest run <tệp> --maxWorkers=2 --reporter=json` (trần 300 s, perl alarm; `dragon.lot7.test.ts` 600 s; `castleQuests.test.ts` 1200 s), JSON ở /tmp/p6g-castle/ (01–17). `story.test.ts` lọc `-t "vùng sau · MQ09|vùng sau · MQ10"` (17.json; đã kiểm tên ca: MQ09-01..04 + MQ10-01..03 = 7 ca, MQ10-04 là boss nên không có trong ca này), trần 900 s. Tải máy < 20 mọi lần chạy (vòng chờ `for … seq 1 360`). Cả 17 lệnh rc=0, 0 ca hỏng, `ps` sạch.
Ánh xạ: ca qua → Pass; `it.fails` (ca "BUG?") → Fail + mã bug; `it.skip`/treo → TBD. Kiểm `grep it.fails|it.skip` trên tệp nguồn Lâu Đài: đúng 1 `it.fails` (dragon.lot7.test.ts "TC-M4CASTLE-18-3 · BUG? sau 2 vòng, gương gần bé nhất sáng…"), 0 `it.skip`. PD-453: TC-M4CASTLE-21-1 chỉ kiểm thứ tự nạp trạm (Rất khó), không kiểm hơn.

## 1. Tóm tắt
- 36 TC Loại Tự động: Pass 35 · Fail 1 · TBD 0.
- Fail: TC-M4CASTLE-18-3 (BUG-L7-04, Low, Mở · Dev): gợi ý mật mã gương sau 2 vòng chỉ sáng gương kế tiếp trong tia, không sáng gương gần bé nhất; ca `it.fails` đang đúng nghĩa lỗi còn. Ca thường cùng TC (gợi ý vẫn có sau 2 vòng) qua.
- Các BUG-L7-01/02/03/05/06/07/08/09 đã chuyển `it.fails` → `it` ở lô S5 và đều qua; BUG-L7-02 (High, Quật Đuôi) qua ở 16-2.
- Ngoài danh sách TC: `castleLights.test.ts` 14/14 (logic 01-1/01-2/07-1/08-1/08-2), `bossPurify.test.ts` 11/11 (logic 19-2), `dragonPurify.test.ts` 1/1.
- Thủ công: 6 TC (mục 3) + 2 TC mới CIPHER Thiếu test (mục 3c) → Hàng đợi Helen / Dev.

## 2. Kết quả vitest
| Mã TC | tệp › ca | Kết quả | Ghi chú |
|---|---|---|---|
| TC-M4CASTLE-02-1 | src/sim/lightchain.test.ts › xoay gương tới hướng bộ thu → cửa nắng mở; bot làm được | Pass | 1 ca qua |
| TC-M4CASTLE-02-2 | src/sim/lightchain.test.ts › xoay gương tới hướng bộ thu → cửa nắng mở; bot làm được | Pass | 1 ca qua |
| TC-M4CASTLE-03-1 | src/sim/castleMirror.test.ts › TC-M4CASTLE-03-1 · gương lệch vẫn xoay tiếp được …; … › TC-M4CASTLE-03-1 · sau khi gương đã mở cửa, bấm đặt lại: gương về hướng đầu và cửa liên kết…; … › TC-M4CASTLE-03-1 · đặt lại 10 lần liên tiếp (PD-423) …; cửa không đóng đè lên bé đang đứng | Pass | 2 ca qua |
| TC-M4CASTLE-04-1 | src/sim/sunmoon.test.ts › đổi pha đóng cửa đúng loại, không đóng đè người chơi | Pass | 1 ca qua |
| TC-M4CASTLE-04-2 | src/sim/sunmoon.test.ts › 150 mê cung hợp lệ, mỗi cửa có đĩa (≥ 2) ở hai phía; src/sim/sunmoon.test.ts › đổi pha đóng cửa đúng loại, không đóng đè người chơi | Pass | 2 ca qua |
| TC-M4CASTLE-05-1 | src/sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu | Pass | 0 ca qua |
| TC-M4CASTLE-05-2 | src/sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu | Pass | 0 ca qua |
| TC-M4CASTLE-06-1 | src/sim/layers.test.ts › lên cầu bằng cầu thang → tầng 1, đi qua tường, xuống ở cầu thang bên k… | Pass | 1 ca qua |
| TC-M4CASTLE-06-2 | src/sim/layers.test.ts › nhiều mê cung Lâu Đài có cầu tầng trên; màn hợp lệ | Pass | 1 ca qua |
| TC-M4CASTLE-08-1 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-08-1 · đêm: quái ngoài vùng sáng bị ẩn, tới gần (tr…; src/game/view/castleLights.test.ts › AC-M4CASTLE-08-1; › vùng báo đòn cam vẽ trên lớp tối | Pass | 3 ca qua |
| TC-M4CASTLE-09-1 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-09-1 · Long Vuốt Thép: nhún 4 khung (fx claw_crouch…; src/sim/enemyAttacks.test.ts › long_vuot: vùng cam hiện ≥ 0,9 s trước khi trúng | Pass | 2 ca qua |
| TC-M4CASTLE-09-2 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-09-2 · Long Vuốt Thép: sau vồ trượt thêm 0,5 ô rồi … | Pass | 1 ca qua |
| TC-M4CASTLE-10-1 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-10-1 · Long Phun Nguyệt cách Bé ≥ 3 ô: miệng sáng ≥… | Pass | 1 ca qua |
| TC-M4CASTLE-10-2 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-10-2 · đêm: cầu trăng sáng hơn ban ngày (fx moon_or… | Pass | 1 ca qua |
| TC-M4CASTLE-11-1 | src/sim/heroGear.test.ts › Rùa Long: mai gương dội đạn về phía bắn, có vạch báo, chậm → bước ng… | Pass | 1 ca qua |
| TC-M4CASTLE-11-2 | src/sim/heroGear.test.ts › Rùa Long: đánh từ cạnh/lưng hoặc lúc thò đầu cắn thì trúng, không dộ… | Pass | 1 ca qua |
| TC-M4CASTLE-12-1 | src/sim/enemyAttacks.test.ts › mọi quái vùng 2–5 dùng hành vi đã đăng ký, đòn mới báo trước ≥ 0… | Pass | 1 ca qua |
| TC-M4CASTLE-12-2 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-12-2 · Xà Long bị hạ giữa lúc nạp: vòng hồi biến mấ… | Pass | 1 ca qua |
| TC-M4CASTLE-13-1 | src/sim/enemyAttacks.test.ts › chui đất / bay lên: không trúng đòn lúc ẩn, trồi lên đúng vòng c… | Pass | 1 ca qua |
| TC-M4CASTLE-13-2 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-13-2 · Phi Long (code: Long Giáp, kiểu bổ nhào) đáp… | Pass | 1 ca qua |
| TC-M4CASTLE-14-1 | src/sim/castleEnemies.test.ts › TC-M4CASTLE-14-1 · Khó + ban ngày: Rùa Long mang mai mặt trời …; … › TC-M4CASTLE-14-1 · Khó + ban ngày: Long Giáp đuổi nhanh hơn độ thường; … › TC-M4CASTLE-14-1 · Khó + ban ngày: vồ xa hơn … | Pass | 3 ca qua |
| TC-M4CASTLE-14-2 | src/sim/heroGear.test.ts › Khó ban đêm: đạn phép cũng bị dội | Pass | 1 ca qua |
| TC-M4CASTLE-15-1 | src/sim/regionBosses.test.ts › phòng hợp lệ, có boss của vùng | Pass | 1 ca qua |
| TC-M4CASTLE-15-2 | src/sim/dragon.lot7.test.ts › TC-M4CASTLE-15-2 · cửa phòng ngai nhìn thấy từ lối vào; điểm an t… | Pass | 1 ca qua |
| TC-M4CASTLE-16-1 | src/sim/dragon.lot7.test.ts › TC-M4CASTLE-16-1 · mốc pha 70% / 35% (PD-407); … › TC-M4CASTLE-16-1 · GĐ1 (%s): Hơi Thở Nhật Quang = nón cam trước mặt báo ≥ 1,0 s; trúng ở ch…; … › TC-M4CASTLE-16-1 · BUG? nón hơi thở giữ 0,8 s (bước vào nón 0,4 s sau lúc phun vẫn trúng); … › TC-M4CASTLE-16-1 · nón hơi thở hết cháy sau 0,8 s: bước vào nón 0,9 s sau lúc phun không tr… | Pass | 6 ca qua |
| TC-M4CASTLE-16-2 | src/sim/dragon.lot7.test.ts › TC-M4CASTLE-16-2 · GĐ1 (%s): sau Hơi Thở rồng cúi đầu xả nhiệt 2,…; … › TC-M4CASTLE-16-2 · BUG? bé sau lưng: Quật Đuôi = vòng cung 140° sau lưng, báo ≥ 0,8 s, trún…; … › TC-M4CASTLE-16-2 · PD-416: Quật Đuôi báo trước 0,9 s | Pass | 5 ca qua |
| TC-M4CASTLE-17-1 | src/sim/dragon.lot7.test.ts › TC-M4CASTLE-17-1 · GĐ2 ban ngày (%s): Bổ Nhào 3 điểm, mỗi điểm vò…; src/sim/dragon.lot7.test.ts › TC-M4CASTLE-17-1 · GĐ2: mỗi lần bổ nhào là vòng tròn 1,4 ô dưới c… | Pass | 4 ca qua |
| TC-M4CASTLE-17-2 | src/sim/dragon.test.ts › GĐ2: đêm thu tầm nhìn còn 5 ô và bật 4 đèn góc; ngày thì không | Pass | 1 ca qua |
| TC-M4CASTLE-18-1 | src/sim/dragon.lot7.test.ts › TC-M4CASTLE-18-1 · GĐ3 (%s): 1 tia quay 1 vòng / 10 s; luôn đúng … | Pass | 3 ca qua |
| TC-M4CASTLE-18-2 | src/sim/dragon.test.ts › GĐ3: đánh gương sáng → tia phản ngược làm rồng rơi xuống (lõi lộ); src/sim/dragon.test.ts › thắng bằng gương ở GĐ3 | Pass | 1 ca qua |
| TC-M4CASTLE-18-3 | src/sim/dragon.lot7.test.ts › TC-M4CASTLE-18-3 · sau 2 vòng tia không xoay gương: vẫn có gợi ý …; src/sim/dragon.lot7.test.ts › TC-M4CASTLE-18-3 · BUG? sau 2 vòng, gương gần bé nhất sáng (gợi ý… | Fail · BUG-L7-04 | 2 ca; ca `it.fails` "BUG? 18-3" chạy đúng nghĩa lỗi còn (BUG-L7-04, Low, Mở · Dev) |
| TC-M4CASTLE-19-1 | src/sim/dragon.lot7.test.ts › TC-M4CASTLE-19-1 · HP về 0 (%s): thanh tẩy Rồng (bossDefeated ecl…; … › TC-M4CASTLE-19-1 · thanh tẩy: Đèn Trụ cuối ở ngai tắt suốt trận, thắp lại khi rồng hạ (boss…; src/services/local/dragonPurify.test.ts › TC-M4CASTLE-19-1 · nhận thưởng boss: đặt cờ thanh tẩy…; src/game/view/bossPurify.test.ts › TC-M4CASTLE-19-1 rồng HP về 0 → mặt trời #FFF4C2 bừng…; › TC-M4CASTLE-19-1 hạt thanh tẩy: vàng mặt trời + cyan… | Pass | 7 ca qua |
| TC-M4CASTLE-20-1 | src/sim/castleQuests.test.ts › TC-M4CASTLE-20-1 · Trung bình: ghép ký hiệu rồi mở phòng phụ; Kh…; … › TC-M4CASTLE-20-1 · Rất khó: xoay đúng thứ tự mới mở phòng phụ; sai thứ tự …; … › TC-M4CASTLE-20-1 · Trung bình ghép đúng 3 biểu tượng; đủ 3 mới mở phòng phụ | Pass | 2 ca qua |
| TC-M4CASTLE-21-1 | src/sim/castleQuests.test.ts › TC-M4CASTLE-21-1 · Trung bình: nhặt ngọc → 1 trụ; Khó: mở đường …; src/sim/castleQuests.test.ts › TC-M4CASTLE-21-1 · Trung bình: mang ngọc tới trụ hoàn thành; ngọ… | Pass | 2 ca qua |
| TC-M4CASTLE-22-1 | src/sim/story.test.ts › vùng sau · %s · %s | Pass | 7 ca MQ09-01..04, MQ10-01..03 (MQ10-04 boss: không thuộc ca này) đều qua |
| TC-M4CASTLE-22-2 | src/services/local/rewards.test.ts › EXP/vàng cố định đúng bản gốc, cờ hoàn thành, chỉ một lần | Pass | 1 ca qua |

## 3. Hàng đợi e2e / thủ công (cho Helen)
| Mã TC | Loại | Ghi chú / spec gợi ý |
|---|---|---|
| TC-M4CASTLE-01-1 | Thủ công | logic `castleLights.test.ts` qua (vitest); còn ảnh `regions.spec › REGION ·` 667×375 + xem mắt sàn đá chàm / kim cương mỗi 3 ô |
| TC-M4CASTLE-01-2 | Thủ công | logic qua; còn ảnh 932×430, so ảnh mẫu `region-sun_moon_castle` |
| TC-M4CASTLE-07-1 | Thủ công | logic qua (alpha 1 → 0,35 trong 150 ms); còn `mapDump().castle.bridge.deckAlpha` e2e + xem mắt nhân vật không bị cầu che |
| TC-M4CASTLE-08-2 | Thủ công | logic qua (Lõi 4,5 ô, đèn trăng 2 ô); còn `mapDump().castle.moonLamps/moonGlow` + xem mắt quầng cyan |
| TC-M4CASTLE-19-2 | Thủ công | logic chuông 5 tiếng qua (`bossPurify.test.ts`); nghe chuông trên máy thật |
| TC-M4CASTLE-23-1 | Thủ công | nghe nhạc, đo BPM (chờ code; headless không có âm, có thể đọc `tracks.ts` như Đầm/Thành Cổ) |

### 3b. TC Pass ở vitest nhưng còn phần cần đo/nhìn (ghi trong cột test của TC)
- TC-M4CASTLE-05-1: test phủ báo trước ≥ 1 s; tia dài 3 ô, chu kỳ 4 s chưa đo riêng
- TC-M4CASTLE-10-1/10-2: vệt cầu trăng và độ sáng đêm là phần hình, xem mắt
- TC-M4CASTLE-12-1: phủ chung hành vi đã đăng ký; vòng hồi riêng ở 12-2 (Pass)
- TC-M4CASTLE-13-1/13-2: đo trên Long Giáp (code chưa có Phi Long tinh anh riêng)
- TC-M4CASTLE-14-2: clip đổi + vảy tím xem mắt
- TC-M4CASTLE-15-1: 4 cột + 4 đèn + 3 gương cần bổ sung ca
- TC-M4CASTLE-18-1: màu cyan Thủ công

### 3c. TC mới theo PD-452 (mật mã cổ Trung bình 3 biểu tượng) ở Mỏ và Thành Cổ
| Mã TC | Kết quả | Ghi chú |
|---|---|---|
| TC-M4MINE-CIPHER-1 | Thiếu · TBD | Chưa có test cho Mỏ: grep `cipher` chỉ thấy `src/sim/castleQuests.test.ts` (Lâu Đài, TC-M4CASTLE-20-1). Cần: Dev thêm test (mẫu dùng chung) · PIC Anna/Dev |
| TC-M4GEAR-CIPHER-1 | Thiếu · TBD | Chưa có test cho Thành Cổ (như trên). Cần: Dev thêm test · PIC Anna/Dev |

## 4. Ghi chú
- Bug mới: không. Fail duy nhất là bug đã biết (BUG-L7-04 Mở · Dev).
- Cột "Kết quả gần nhất" của TC-M4CASTLE.md đã cập nhật (v1.07) cho 36 TC Tự động.
- Độ tin cậy: Pass = các ca vitest cùng tên qua; chưa đối chiếu từng assertion với con số AC (±0,05 s, bán kính ô). Ánh xạ TC → ca dựa vào tên ca ghi trong cột "Test tự động" của TC (khớp tiền tố khi có `%s`/tham số hoá).
- Không chạy e2e, không sửa code/test (đúng phạm vi).

## Lịch sử
- v1.00 · 2026-12-13 · tạo, S5-QA Lâu Đài · June (QT-4)
