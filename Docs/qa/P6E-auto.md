# P6E · Chạy TC Tự động chưa chạy (vitest)
Phiên bản: v1.02 · 2026-12-13 · June (QT-4)

Nguồn: `node tools/qa-coverage.mjs --list-pending` (124 TC Loại Tự động, có tệp test, chưa có kết quả). Chạy `npx vitest run <tệp> --reporter=json` tại worktree docs-us-ac-tc (nhánh integrate/0.4.0), JSON ở /tmp/p6e/. Lô 00-01 chạy 8 tệp/lần (16:52); từ lô 02 chạy từng tệp `--maxWorkers=1` trần 300 s vì một tệp (src/sim/contracts.test.ts) treo (xem Ghi chú).

## 1. Tóm tắt
- Tổng 124: vitest 59 (Pass 58 · Fail 0 · TBD 1) · e2e/Playwright 65 chuyển Hàng đợi e2e (không chạy theo lệnh).
- Không dùng `it.fails` trong 34 tệp này nên không có ca "expected fail".

## 2. Kết quả vitest
| Mã TC | tệp › ca | Kết quả | Bằng chứng (json:file, thời gian) |
|---|---|---|---|
| TC-ART-01-1 | tools/asset-pipeline/pipeline.test.ts › mọi atlas trong spec có mặt | Pass | f16.json.json, 0.00 s |
| TC-ART-02-1 | tools/asset-pipeline/pipeline.test.ts › khung nằm trong ảnh, không chồng nhau | Pass | f16.json.json, 0.01 s |
| TC-ART-02-2 | tools/asset-pipeline/pipeline.test.ts › atlas anh hùng theo đúng chuẩn số khung/fps; tools/asset-pipeline/pipeline.test.ts › clip khớp spec | Pass | f16.json.json, 0.03 s |
| TC-ART-04-2 | tools/asset-pipeline/pipeline.test.ts › clip khớp spec | Pass | f16.json.json, 0.03 s |
| TC-ART-06-1 | src/content/icons.test.ts › khung icon khai báo trong items.json | Pass | 00.json.json, 0.03 s |
| TC-DATA-01-1 | src/core/rng.test.ts › int nằm trong khoảng; src/core/rng.test.ts › weightedIndex hội tụ về tỉ lệ trọng số; src/core/rng.test.ts › fork độc lập | Pass | 01.json.json, 0.13 s |
| TC-DATA-01-2 | src/sim/maze/generate.test.ts › xác định: cùng seed → cùng bố cục | Pass | f07.json.json, 0.00 s |
| TC-DATA-02-1 | src/content/content.test.ts › dữ liệu mặc định hợp lệ; src/content/content.test.ts › công thức trỏ đúng nguyên liệu/mẫu | Pass | 00.json.json, 0.22 s |
| TC-DATA-02-2 | src/content/content.test.ts › bảng tỉ lệ loot/shop phải cộng 100%; src/content/content.test.ts › báo lỗi tiếng Việt khi dữ liệu sai | Pass | 00.json.json, 0.01 s |
| TC-DATA-02-3 | src/content/content.test.ts › báo lỗi khi thiếu mẫu ở một dải cấp; src/content/content.test.ts › đủ mẫu đồ cho mọi ô | Pass | 00.json.json, 0.04 s |
| TC-DATA-03-1 | src/content/content.test.ts › công thức trỏ đúng nguyên liệu/mẫu | Pass | 00.json.json, 0.01 s |
| TC-DATA-03-2 | src/domain/items/items.test.ts › tỉ lệ giá theo độ hiếm; src/domain/items/items.test.ts › đồ bộ ×1,15; src/domain/items/items.test.ts › giá bán = floor(20% tham chiếu) | Pass | 01.json.json, 0.00 s |
| TC-DATA-04-2 | src/domain/character/character.test.ts › cùng nguồn không cộng hai lần; src/domain/character/character.test.ts › phòng thủ giảm sát thương nhưng luôn ≥ 1 | Pass | 01.json.json, 0.00 s |
| TC-DATA-05-1 | src/domain/character/character.test.ts › khớp bảng Input 5.2; src/domain/character/character.test.ts › tổng EXP 1→50 = 458.150 | Pass | 01.json.json, 0.01 s |
| TC-DATA-05-2 | src/domain/character/character.test.ts › cộng nhiều lần = cộng một lần; src/domain/character/character.test.ts › từ chối EXP âm | Pass | 01.json.json, 0.03 s |
| TC-DATA-06-1 | src/domain/character/character.test.ts › nhận thêm EXP ở cấp 50 không lên 51; src/domain/character/character.test.ts › đủ tổng EXP thì vừa chạm 50 | Pass | 01.json.json, 0.00 s |
| TC-DATA-06-2 | src/domain/character/character.test.ts › tốc độ +2% mỗi mốc 10/20/30/40/50; src/domain/character/character.test.ts › tốc độ bị chặn trần | Pass | 01.json.json, 0.00 s |
| TC-DATA-07-1 | src/services/local/rewards.test.ts › MAP-01 · cấp quái bị kẹp vào khoảng của vùng; src/services/local/rewards.test.ts › từ chối quái không tồn tại | Pass | f04.json.json, 0.00 s |
| TC-DATA-07-2 | src/content/content.test.ts › khoảng cấp vùng không chồng lấn và đúng Input 7.1; src/content/content.test.ts › phát hiện khoảng cấp chồng lấn | Pass | 00.json.json, 0.02 s |
| TC-DATA-08-1 | src/content/names.test.ts › đổi tên kỹ năng, NPC, pet; src/content/names.test.ts › id lạ (gõ sai) | Pass | 00.json.json, 0.03 s |
| TC-DATA-08-2 | src/content/icons.test.ts › khung icon khai báo trong items.json; src/content/icons.test.ts › mọi món của bộ vùng | Pass | 00.json.json, 0.03 s |
| TC-FND-05-1 | src/core/rng.test.ts › cùng seed → cùng chuỗi số; src/core/rng.test.ts › khôi phục từ state | Pass | 01.json.json, 0.00 s |
| TC-FND-05-2 | src/sim/golden/golden.test.ts › có fixture; src/sim/sim.test.ts › xác định: cùng seed + cùng input → cùng trạng thái | Pass | f06.json.json,f13.json.json, 0.01 s |
| TC-FND-06-1 | src/app/cheats.test.ts › vàng cộng/đặt, EXP, cấp | Pass | 00.json.json, 0.01 s |
| TC-FND-07-1 | src/app/debugActions.test.ts › xong đúng MQ chính kế tiếp | Pass | 00.json.json, 0.04 s |
| TC-FND-08-1 | src/app/errorLog.test.ts › chỉ giữ 50 mục cuối; src/app/errorLog.test.ts › không có localStorage vẫn chạy; src/app/errorLog.test.ts › kv ném lỗi cũng không làm sập | Pass | 00.json.json, 0.08 s |
| TC-FND-09-1 | src/core/sessionLog.test.ts › dòng đầu là hdr có phiên bản | Pass | 01.json.json, 0.01 s |
| TC-FND-09-2 | src/core/sessionLog.test.ts › không vượt maxBytes; src/core/sessionLog.test.ts › trần số dòng | Pass | 01.json.json, 0.00 s |
| TC-FND-09-3 | tools/log-report.test.ts › báo cáo tiếng Việt có đủ mục; tools/log-report.test.ts › dòng hỏng được bỏ qua | Pass | f18.json.json, 0.00 s |
| TC-FND-10-1 | src/content/overrides.test.ts › ghi đè đổi giá trị getContent(); src/content/overrides.test.ts › không có ghi đè → nội dung gốc | Pass | 01.json.json, 0.19 s |
| TC-FND-10-2 | src/content/overrides.test.ts › ghi đè sai → dùng dữ liệu gốc; src/content/overrides.test.ts › lỗi kiểm chéo (validate) cũng rơi về mặc định | Pass | 01.json.json, 0.12 s |
| TC-KID-01-2 | src/ui/coachLayout.test.ts › mũi tên nằm trong màn | Pass | f14.json.json, 0.00 s |
| TC-PARTY-03-2 | src/net/net.test.ts › kết nối thứ hai cùng chỗ | Pass | 01.json.json, 0.00 s |
| TC-PARTY-05-2 | src/party/link.test.ts › ngã + cứu: client giữ nút cứu | Pass | 01.json.json, 0.05 s |
| TC-PARTY-07-1 | src/sim/party.test.ts › quái hạ: sự kiện mang chỗ người hạ; src/sim/party.test.ts › taunt mềm; src/sim/party.test.ts › chọn bé gần nhất | Pass | f10.json.json, 0.00 s |
| TC-PARTY-08-1 | src/sim/party.test.ts › chìa dùng chung; src/sim/party.test.ts › trạm an toàn: mỗi bé hồi một lần riêng; src/sim/party.test.ts › đạn của anh hùng xuyên qua đồng đội | Pass | f10.json.json, 0.00 s |
| TC-PARTY-11-1 | tools/lan-server.test.ts › giới hạn tốc độ theo phòng và cỡ tin tối đa; tools/lan-server.test.ts › ping trả giờ máy chủ; tools/lan-server.test.ts › MIME + cache như vercel.json | Pass | f17.json.json, 0.14 s |
| TC-PARTY-12-1 | src/sim/netSnapshot.test.ts › trận đông 3 bot; src/party/link.test.ts › client nhận ảnh đầy đủ; src/sim/party.test.ts › gói tới KHÔNG theo thứ tự | Pass | f09.json.json,01.json.json,f10.json.json, 2.52 s |
| TC-PARTY-12-2 | src/net/net.test.ts › đối xứng: offset; src/net/net.test.ts › tin lạ/sai dạng không đổi trạng thái | Pass | 01.json.json, 0.00 s |
| TC-PARTY-13-1 | src/sim/golden/golden.test.ts › có fixture; src/sim/party.test.ts › chỉ có heroStats → một chỗ như xưa | Pass | f06.json.json,f10.json.json, 0.00 s |
| TC-RACE-01-2 | src/sim/race.test.ts › "Nhanh": bot (người chơi có đồ); src/sim/contracts.test.ts › hợp đồng nhiều bước | TBD · contracts.test.ts hết giờ 300 s, không có JSON (nghi treo; lô 8 tệp cũng treo 16 phút ở tệp này) — BUG? vitest treo; Dev xem | f11.json.json, 1.32 s |
| TC-RACE-07-4 | src/sim/raceCart.test.ts › bé không bấm gì | Pass | f12.json.json, 0.01 s |
| TC-RACE-07-8 | src/sim/raceCart.test.ts › đụng đá: tốc độ còn 35 %; src/sim/raceCart.test.ts › bé không bấm gì | Pass | f12.json.json, 0.01 s |
| TC-RACE-07-9 | src/sim/raceCart.test.ts › 3 đường cố định theo (vùng, đường); src/sim/raceCart.test.ts › kịch bản né đá | Pass | f12.json.json, 0.03 s |
| TC-RACE-07-19 | src/sim/minecart.test.ts › nhánh cụt → xe dừng, nút đặt lại đưa xe về; src/sim/minecart.test.ts › bot gạt bộ ghi, đẩy xe, phá đá | Pass | f08.json.json, 0.29 s |
| TC-SAVE-01-2 | src/services/local/economy.test.ts › SHOP-03 · ghim giữ nguyên giá/thuộc tính; src/services/local/economy.test.ts › CRAFT-02 · hạ Gấu Rêu → mở xưởng vĩnh viễn | Pass | f03.json.json, 0.00 s |
| TC-SAVE-02-2 | src/sim/sim.test.ts › snapshot → restore giữ cửa, rương, chìa | Pass | f13.json.json, 0.00 s |
| TC-SAVE-03-1 | src/services/local/LocalGameService.test.ts › CRAFT-05/SHOP-02 · gửi lại cùng requestId | Pass | 01.json.json, 0.00 s |
| TC-SAVE-03-2 | src/services/local/LocalGameService.test.ts › lỗi giữa giao dịch → không thay đổi gì; src/services/local/LocalGameService.test.ts › bất biến: vàng hiện có = tổng biến động | Pass | 01.json.json, 0.02 s |
| TC-SAVE-04-1 | src/services/local/LocalGameService.test.ts › dữ liệu hỏng khi mở game → khôi phục từ bản sao lưu gần nhất | Pass | 01.json.json, 0.00 s |
| TC-SAVE-04-2 | src/services/local/LocalGameService.test.ts › bản sao lưu xoay vòng 2 khe | Pass | 01.json.json, 0.00 s |
| TC-SAVE-05-1 | src/services/local/characterJson.test.ts › xuất → sửa → nhập; src/services/local/characterJson.test.ts › id mới → thêm nhân vật | Pass | f02.json.json, 0.02 s |
| TC-SAVE-05-2 | src/services/local/characterJson.test.ts › từ chối dữ liệu sai và không ghi gì; src/services/local/LocalGameService.test.ts › xuất/nhập save giữ nguyên dữ liệu; file bị sửa bị từ chối | Pass | f02.json.json,01.json.json, 0.03 s |
| TC-SAVE-06-1 | src/services/local/bagAndMigration.test.ts › nhập file save v1 → tự nâng lên v2; src/services/local/bagAndMigration.test.ts › IndexedDB v1 | Pass | f01.json.json, 0.01 s |
| TC-SAVE-06-2 | src/services/local/LocalGameService.test.ts › migration chạy tuần tự từng bước | Pass | 01.json.json, 0.00 s |
| TC-SAVE-08-1 | src/domain/character/character.test.ts › khớp bảng Input 5.2; src/services/local/LocalGameService.test.ts › tạo nhân vật với chỉ số cấp 1 và tên đã chuẩn hóa | Pass | 01.json.json, 0.09 s |
| TC-TEL-01-2 | src/app/logSinks.test.ts › trần dung lượng; src/app/logSinks.test.ts › POST {file, lines} | Pass | 00.json.json, 0.01 s |
| TC-UI-04-1 | src/content/icons.test.ts › mọi món của bộ vùng; src/app/coach.test.ts › stepComplete tính theo số đếm | Pass | 00.json.json, 0.00 s |
| TC-UI-11-1 | src/ui/updateNotice.test.ts › đang chơi: đợi tới khi rời màn | Pass | f15.json.json, 0.00 s |

## 3. Hàng đợi e2e (cho Helen chạy sau, tối đa 1 lượt e2e)
65 TC. Chạy xong ghi vào P6C-e2e.md hoặc P6D-trace.md (ưu tiên cao hơn P6E).
| Mã TC | spec › ca |
|---|---|
| TC-ART-04-1 | tests/e2e/visual.spec.ts › VIS · Hộ vệ nữ cầm búa |
| TC-ART-05-1 | tests/e2e/visual.spec.ts › VIS · ngày và đêm trong mê cung sinh |
| TC-ART-07-1 | tests/e2e/art.spec.ts › ART · chân dung tài khoản |
| TC-CLASS-02-2 | tests/e2e/m3.spec.ts › bắn đánh xa + kỹ năng K |
| TC-FIRE-01-2 | tests/e2e/wave1b.spec.ts › giảm chuyển động: thẻ đom đóm hiện đủ ngay |
| TC-FND-03-1 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng |
| TC-FND-03-2 | tests/e2e/touch.spec.ts › TOUCH · điện thoại ngang 844x390 |
| TC-FND-04-1 | tests/perf/stress.spec.ts › PERF-01 · 40 quái + đạn + hiệu ứng vẫn mượt; tests/perf/stress.spec.ts › PERF-00 · màn bình thường |
| TC-FND-06-2 | tests/e2e/cheat.spec.ts › CHEAT · bật bằng mã |
| TC-FND-07-2 | tests/e2e/debug.spec.ts › DEBUG · chip thu gọn |
| TC-FND-08-2 | tests/e2e/errorlog.spec.ts › ERR · lỗi chưa bắt vào nhật ký |
| TC-FND-09-4 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng |
| TC-FND-10-3 | tests/e2e/config.spec.ts › CONFIG · ghi đè dữ liệu áp dụng sau khi tải lại |
| TC-KID-01-1 | tests/e2e/kid_tutorial.spec.ts › coach đi → đánh → balo → E theo thao tác chạm thật; src/app/coach.test.ts › đi → đánh → balo → E, ghi nhớ khi xong |
| TC-KID-02-1 | tests/e2e/kid_tutorial.spec.ts › mọi thẻ hướng dẫn là tranh, vừa màn hình |
| TC-KID-03-1 | tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được, được nhớ |
| TC-KID-03-2 | tests/e2e/accounts.spec.ts › ACC · hướng dẫn tính theo từng người chơi |
| TC-KID-04-1 | tests/e2e/kid_tutorial.spec.ts › đọc to: bật ở Tạm dừng; src/app/speech.test.ts › có giọng Việt: speak đặt lang vi-VN |
| TC-KID-05-1 | tests/e2e/kid_tutorial.spec.ts › không có giọng Việt: không bao giờ đọc; src/app/speech.test.ts › không có giọng Việt: không nói |
| TC-KID-06-1 | tests/e2e/kid_tutorial.spec.ts › bàn phím (máy tính): coach hiện phím W A S D |
| TC-KID-07-1 | tests/e2e/smallfixes.spec.ts › Bé học chơi: có đồ chưa mặc; src/app/coach.test.ts › bước mặc đồ chỉ khi có đồ để mặc |
| TC-KID-08-1 | tests/e2e/kid_tutorial.spec.ts › KID · giảm chuyển động: coach và tranh đứng yên |
| TC-MEM-01-1 | tests/e2e/wave1b.spec.ts › boss: chọn 1 trong 3, món khác xám, thẻ kỷ niệm 📸 tải được |
| TC-MOBILE-01-2 | tests/e2e/touch.spec.ts › TOUCH · iPad ngang |
| TC-MOBILE-03-1 | tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang; cài đặt Tắt/Bật; tests/e2e/touch.spec.ts › TOUCH · máy tính (chuột) |
| TC-MOBILE-06-1 | tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang; tests/e2e/mobile_shell.spec.ts › MATRIX · iPad: dọc → nhắc xoay |
| TC-MOBILE-07-1 | tests/e2e/mobile_shell.spec.ts › MOBILE · Android: beforeinstallprompt; tests/e2e/mobile_shell.spec.ts › MOBILE · iOS Safari |
| TC-MOBILE-08-1 | tests/e2e/mobile_shell.spec.ts › MOBILE · giữ màn hình sáng khi chơi |
| TC-MOBILE-09-1 | tests/e2e/touch.spec.ts › TOUCH · D9 điện thoại dpr 3; src/game/viewport.test.ts › zoom: máy tính dpr 2 giữ 2 |
| TC-PARENT-03-1 | tests/e2e/wave1b.spec.ts › nhắc nghỉ: hoạt hình không chặn chơi, 🏡 chỉ hiện ở điểm an toàn |
| TC-PARENT-04-1 | tests/e2e/wave1b.spec.ts › góc phụ huynh: cổng sai/đúng |
| TC-PARTY-09-1 | tests/e2e/party_guide.spec.ts › hướng dẫn chơi cùng: tự hiện lần đầu |
| TC-PARTY-10-1 | tests/e2e/party_guide.spec.ts › hướng dẫn chơi cùng: tự hiện lần đầu |
| TC-PET-03-1 | tests/e2e/smallfixes.spec.ts › tab Pet: nhãn "Đang đi cùng" không đè tên Tí Tách |
| TC-PET-04-1 | tests/e2e/wave3a.spec.ts › Tí Tách: 3 sao trên thẻ pet; src/services/local/wave3a.test.ts › điểm chỉ tăng khi đang đi cùng pet |
| TC-PET-05-1 | tests/e2e/art_rua.spec.ts › ART · Rùa Long Khó (ngày/đêm) + hình nhân 4 hướng |
| TC-QUEST-07-1 | tests/e2e/smallfixes.spec.ts › rương nhiệm vụ "chọn 1": nút icon trước |
| TC-RACE-04-1 | tests/e2e/wave2race.spec.ts › 👥 bóng ma anh em cùng máy; src/app/raceStore.test.ts › mỗi nhân vật một kỷ lục |
| TC-RACE-07-1 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › id màn: race:<vùng>:<n>; src/sim/raceCart.test.ts › 3 đường cố định theo (vùng, đường) |
| TC-RACE-07-2 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › id màn: race:<vùng>:<n> |
| TC-RACE-07-5 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › đổi làn: bấm xuống/lên |
| TC-RACE-07-10 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › kịch bản né đá |
| TC-RACE-07-12 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › kịch bản né đá |
| TC-RACE-07-13 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › bóng ma: cùng input |
| TC-RACE-07-14 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › Bot tự chơi (autoplay) |
| TC-RACE-07-17 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma (audit hộp chọn, ▲▼, kết quả ở cả hai cỡ) |
| TC-REL-01-1 | tests/offline/offline.spec.ts › OFFLINE · tải một lần, tắt mạng vẫn chơi được |
| TC-SAVE-01-1 | src/services/local/LocalGameService.test.ts › SAVE-01 · lưu, đóng, mở lại vẫn giữ tiến trình; tests/e2e/core.spec.ts › SAVE-01 · tải lại trang vẫn còn nhân vật và vàng |
| TC-SAVE-02-1 | tests/e2e/core.spec.ts › E5 · lưu giữa màn: tải lại trang → tiếp tục |
| TC-SAVE-07-1 | src/services/local/accounts.test.ts › so trùng không phân biệt hoa/thường; tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên, chặn trùng |
| TC-SAVE-07-2 | src/services/local/accounts.test.ts › đăng ký trùng tên bị từ chối; mỗi người tiến độ riêng; tests/e2e/accounts.spec.ts › ACC · hướng dẫn tính theo từng người chơi |
| TC-SAVE-07-3 | tests/e2e/accounts.spec.ts › ACC · ngữ cảnh không an toàn |
| TC-SAVE-08-2 | src/services/local/accounts.test.ts › tóm tắt: trang bị khởi đầu, boss, điểm lưu mê cung dở; tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên |
| TC-SKILL-06-1 | tests/e2e/wave1a.spec.ts › Pin kỹ năng: nhặt → dùng thử phím L; src/game/skillTrial.test.ts › đồng hồ dùng thử hết giờ đúng một lần |
| TC-STORY-03-2 | tests/e2e/core.spec.ts › E9 · boss Gấu Rêu |
| TC-TEL-01-1 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng; src/app/logSinks.test.ts › ghi theo lô, xuất đúng thứ tự |
| TC-UI-01-1 | tests/e2e/splash.spec.ts › SPLASH · Enter bắt đầu; Thoát hiện lời tạm biệt |
| TC-UI-01-2 | tests/e2e/splash.spec.ts › SPLASH · hiện, Bắt đầu đi tiếp (chuột) |
| TC-UI-02-1 | tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên, chặn trùng |
| TC-UI-02-2 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng |
| TC-UI-03-2 | tests/e2e/touch.spec.ts › TOUCH · đổi cỡ màn |
| TC-UI-06-1 | tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được |
| TC-UI-06-2 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng |
| TC-UI-10-1 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng |
| TC-VIL-01-2 | tests/e2e/m3.spec.ts › E12 · làng: NPC mở dịch vụ |

## 4. Ghi chú
- Tải máy lúc bắt đầu 46 (≥ 20), chờ tới 16:52 (còn 17,6) mới chạy lô 00-01. Lô 02 (8 tệp) treo > 16 phút CPU 99% ở `src/sim/contracts.test.ts`; đã dừng tiến trình do mình khởi chạy, chạy lại từng tệp: contracts.test.ts hết 300 s không ra JSON → TBD (không phải Fail vì chưa có ca hỏng cụ thể; nghi treo/quá chậm khi máy tải cao).
- 4 tên ca TC trỏ cạnh nhau có thể lệch; mọi TBD "tên ca không khớp" để QC sửa.

## 5. Đợt 2 (P6E-2, sau khi gộp test tự động Lô 1–6)
Nguồn: `node tools/qa-coverage.mjs --list-pending` (137 TC: vitest 85 · e2e/Playwright 52). Chạy từng tệp `npx vitest run <tệp> --maxWorkers=2 --reporter=json`, 31 tệp, tất cả thoát rc=0 trong ≤ 10 s, JSON ở /tmp/p6e2/. Bỏ qua `src/sim/contracts.test.ts` (treo). `tests/perf/stress.spec.ts` và `tests/offline/offline.spec.ts` là Playwright nên chuyển hàng đợi e2e.
Ánh xạ: qua → Pass; `it.fails` (expected fail) → Fail "BUG? đã biết"; `it.skip` → TBD; tệp/ca không khớp → TBD. Ghép TC↔ca theo mã TC trong tên ca hoặc tên ca có trong cột nguồn; TC có nhiều ca mà có ít nhất 1 `it.fails` thì ghi Fail.
Tóm tắt đợt 2: vitest 83 TC (Pass 47 · Fail 33 · TBD 3) · e2e 54 TC thêm vào hàng đợi (tổng hàng đợi e2e = 65 + 54 = 119).
Lưu ý: Fail ở đây là lỗi nghi ngờ đã biết do Dev/QC đánh dấu `it.fails` (BUG-L2..L6 trong BUGS.md), không phải ca đỏ bất ngờ; không có ca fail thật nào.

### 2.1 Kết quả vitest đợt 2
| Mã TC | tệp › ca | Kết quả | Bằng chứng / ghi chú |
|---|---|---|---|
| TC-M4GEAR-03-2 | src/sim/gear.test.ts › TC-M4GEAR-03-2 · mọi trạng thái tường đổi chỗ | Pass | 14.json, 0.10 s |
| TC-M4GEAR-06-2 | src/sim/gear.test.ts › TC-M4GEAR-06-2 · đi ngược băng chuyền | Pass | 14.json, 0.01 s |
| TC-M4GEAR-06-3 | src/sim/gear.test.ts › TC-M4GEAR-06-3 · BUG? hộp trên băng chuyền (it.fails: chưa có hộp/công tắc đè) | Fail | BUG? đã biết · BUG-L5-01 (1 ca it.fails) · 14.json, 0.04 s |
| TC-M4GEAR-08-1 | src/sim/gear.test.ts › TC-M4GEAR-08-1 · BUG? tường vừa đổi chỗ (it.fails, mức sim thay e2e: chưa có trạng thái chớp vàng; cần hook minimapFlash) | Fail | BUG? đã biết · BUG-L5-02 (1 ca it.fails) · 14.json, 0.00 s |
| TC-M4GEAR-08-2 | src/sim/gear.test.ts › TC-M4GEAR-08-2 · BUG? hết 2,0 s (it.fails, cùng lý do 08-1) | Fail | BUG? đã biết · BUG-L5-03 (1 ca it.fails) · 14.json, 0.00 s |
| TC-M4GEAR-09-2 | src/sim/gearEnemies.test.ts › TC-M4GEAR-09-2 · quái cận chiến Thành Cổ (linh_cot thay) + TC-M4GEAR-09-2 · BUG? có quái Lính Chốt Búa (it.fails: chưa có quái) | Fail | BUG? đã biết · BUG-L5-04 (1 ca it.fails) · 15.json, 0.01 s |
| TC-M4GEAR-11-1 | src/sim/gearEnemies.test.ts › TC-M4GEAR-11-1 · Khiên Bánh Răng (linh_khien) chặn đòn phía trước + TC-M4GEAR-11-1 · BUG? khiên quay chậm (it.fails: xoay 180° tro | Fail | BUG? đã biết · BUG-L5-05 (1 ca it.fails) · 15.json, 0.00 s |
| TC-M4GEAR-11-2 | src/sim/gearEnemies.test.ts › TC-M4GEAR-11-2 · sau cú đập khiên | Pass | 15.json, 0.00 s |
| TC-M4GEAR-12-2 | src/sim/gearEnemies.test.ts › TC-M4GEAR-12-2 · tường chắn giữa Thợ Vặn Ốc và đồng đội | Pass | 15.json, 0.00 s |
| TC-M4GEAR-13-1 | src/sim/gearEnemies.test.ts › TC-M4GEAR-13-1 · tinh anh Đội Trưởng Dây Cót (chưa đo hình "chìa quay nhanh dần / mở giáp ngực") | Pass | 15.json, 0.00 s |
| TC-M4GEAR-13-2 | src/sim/gearEnemies.test.ts › TC-M4GEAR-13-2 · sau xoay cưa + TC-M4GEAR-13-2 · BUG? choáng lúc nạp cưa → ngắt đòn (it.fails: đòn đã báo không bị ngắt) | Fail | BUG? đã biết · BUG-L5-06 (1 ca it.fails) · 15.json, 0.01 s |
| TC-M4GEAR-14-1 | src/sim/gear.test.ts › TC-M4GEAR-14-1 · BUG? quái không sinh trong phòng xoay + TC-M4GEAR-14-1 · BUG? độ khó Trung bình (cả hai it.fails; "bẫy và đòn quái không | Fail | BUG? đã biết · BUG-L5-07, BUG-L5-08 (2 ca it.fails) · 14.json, 0.01 s |
| TC-M4GEAR-14-2 | src/sim/gear.test.ts › TC-M4GEAR-14-2 · BUG? Khó (it.fails: bộ sinh chưa có độ khó) | Fail | BUG? đã biết · BUG-L5-09 (1 ca it.fails) · 14.json, 0.00 s |
| TC-M4GEAR-15-2 | src/sim/knight.test.ts › TC-M4GEAR-15-2 · cửa phòng ngai vàng nhìn thấy từ lối vào; điểm an toàn ngay ngoài cửa (đo trên phòng boss: lối vào thẳng, không có ngã | Pass | 19.json, 0.00 s |
| TC-M4GEAR-19-1 | src/sim/knight.test.ts › TC-M4GEAR-19-1 · HP về 0: thanh tẩy Hiệp Sĩ Máy (bossDefeated mech_knight), lối thoát mở; src/services/local/knightPurify.test.ts › TC- | Pass | 19.json,4.json, 0.07 s |
| TC-M4GEAR-20-1 | src/sim/gearQuests.test.ts › TC-M4GEAR-20-1 · Trung bình: tới cổng trước rồi chặn quái một hướng; hoàn thành khi hạ hết quái; BUG? it.fails src/sim/gearQuests.t | Fail | BUG? đã biết · BUG-L6-03 (1 ca it.fails) · 16.json, 0.04 s |
| TC-M4GEAR-20-2 | src/sim/gearQuests.test.ts › TC-M4GEAR-20-2 · Khó nhiều quái hơn Trung bình; Rất khó có bước thu vật liệu → sửa cổng → chặn quái; BUG? it.fails src/sim/gearQues | Pass | 16.json, 0.01 s |
| TC-M4GEAR-21-1 | src/sim/gearQuests.test.ts › TC-M4GEAR-21-1 · Trung bình tắt 1, Khó tắt 2, Rất khó tắt 2 rồi dọn quái; tắt đủ cơ cấu thì hoàn thành; BUG? it.fails src/sim/gearQ | Fail | BUG? đã biết · BUG-L6-05 (1 ca it.fails) · 16.json, 0.02 s |
| TC-M4MINE-02-2 | src/sim/crystal.test.ts › TC-M4MINE-02-2 chuỗi N=2 công tắc: giẫm 1 → cửa vẫn đóng; giẫm đủ 2 → cửa mở (it.fails · BUG?) | Fail | BUG? đã biết · BUG-L2-01 (1 ca it.fails) · 12.json, 0.01 s |
| TC-M4MINE-02-3 | src/sim/crystal.test.ts › TC-M4MINE-02-3 gạt lại công tắc đã gạt → cửa về đóng (it.fails · BUG?); src/sim/crystal.test.ts › TC-M4MINE-02-3 gạt lại không khóa đư | Fail | BUG? đã biết · BUG-L2-02 (1 ca it.fails) · 12.json, 1.01 s |
| TC-M4MINE-03-4 | src/sim/minecart.test.ts › TC-M4MINE-03-4 sau nút đặt lại: còi/đèn báo ≥ 1 s trước khi xe chạy (it.fails · BUG?) | Fail | BUG? đã biết · BUG-L2-03 (1 ca it.fails) · 22.json, 0.01 s |
| TC-M4MINE-04-2 | src/sim/minecart.test.ts › TC-M4MINE-04-2 quái ngoài ray (sát cạnh ray) không bị choáng, không mất máu khi xe chạy qua | Pass | 22.json, 0.00 s |
| TC-M4MINE-05-3 | src/sim/hazard.test.ts › TC-M4MINE-05-3 chu kỳ cố định 4,0 s (3 lần liên tiếp); bé ngoài vòng không mất máu; validator đạt (luôn có đường vòng) | Pass | 17.json, 0.01 s |
| TC-M4MINE-09-2 | src/sim/enemyAttacks.test.ts › TC-M4MINE-09-2: mảnh pha lê không xuyên tường (cột chắn giữa quái và Bé); src/sim/enemyAttacks.test.ts › TC-M4MINE-09-2: Bé đứng  | Pass | 13.json, 0.00 s |
| TC-M4MINE-10-3 | src/sim/heroGear.test.ts › TC-M4MINE-10-3: Golem Khiên húc xong nhấc khiên 1,5 s (đánh mặt trước trúng), hết 1,5 s khiên chặn lại | Pass | 18.json, 0.00 s |
| TC-M4MINE-12-1 | src/sim/enemyAttacks.test.ts › TC-M4MINE-12-1: tinh anh Mỏ biến hình bất tử, xong biến hình lộ lõi (đánh trúng); src/sim/enemyAttacks.test.ts › TC-M4MINE-12-1:  | Fail | BUG? đã biết · BUG-L3-01 (1 ca it.fails) · 13.json, 0.01 s |
| TC-M4MINE-12-2 | src/sim/enemyAttacks.test.ts › TC-M4MINE-12-2: sau biến hình nạp 1,0 s rồi mọc hàng gai 3,0 s chặn đạn (BUG? chưa có trong sim) (it.fails — BUG? sim chưa có đòn | Fail | BUG? đã biết · BUG-L3-02 (1 ca it.fails) · 13.json, 0.00 s |
| TC-M4MINE-13-1 | src/sim/crystal.test.ts › TC-M4MINE-13-1 độ khó Trung bình: quái thường đi nhóm 2–3 mỗi ô lớn (20 màn); src/sim/crystal.test.ts › TC-M4MINE-13-1 độ khó Trung bì | Fail | BUG? đã biết · BUG-L2-05 (1 ca it.fails) · 12.json, 0.02 s |
| TC-M4MINE-13-2 | src/sim/crystal.test.ts › TC-M4MINE-13-2 Khó: Trụ đứng sau cửa pha lê; Rất khó: có Thạch Anh Tím + Tinh Thể (it.fails · BUG?); src/sim/crystal.test.ts › TC-M4MI | Fail | BUG? đã biết · BUG-L2-06 (1 ca it.fails) · 12.json, 0.02 s |
| TC-M4MINE-16-3 | src/sim/crab.test.ts › TC-M4MINE-16-3 sau tia: quá nhiệt 3,0 s, sát thương lên lõi tăng; Mưa Pha Lê 3 vòng, 1 vòng ngay chỗ Bé; src/sim/crab.test.ts › TC-M4MINE | Fail | BUG? đã biết · BUG-L2-07 (1 ca it.fails) · 11.json, 0.01 s |
| TC-M4MINE-18-1 | src/sim/crab.test.ts › TC-M4MINE-18-1 hạ cua (HP về 0): thanh tẩy (hoạt ảnh defeat), cờ boss:crystal_crab, lối thoát mở; src/services/local/mineRewards.test.ts  | Pass | 11.json,5.json, 0.08 s |
| TC-M4MINE-18-2 | src/sim/crab.test.ts › TC-M4MINE-18-2 đã thanh tẩy cua → về làng thấy cua làm "máy đào" (it.fails · BUG?) | Fail | BUG? đã biết · BUG-L2-08 (1 ca it.fails) · 11.json, 0.00 s |
| TC-M4MINE-19-1 | src/sim/mineQuests.test.ts › TC-M4MINE-19-1 Trung bình: 1 chìa → mở cửa phụ → hoàn thành, thưởng ×1,0; src/services/local/mineRewards.test.ts › TC-M4MINE-19-1 / | Pass | 21.json,5.json, 0.02 s |
| TC-M4MINE-19-2 | src/sim/mineQuests.test.ts › TC-M4MINE-19-2 Khó: đúng 2 chìa ở 2 nhánh khác nhau; 1 chìa chưa mở được, đủ 2 mới mở | Pass | 21.json, 0.01 s |
| TC-M4MINE-19-3 | src/sim/mineQuests.test.ts › TC-M4MINE-19-3 Rất khó: làm sai thứ tự (chìa/cửa trước chuỗi công tắc) không mở; đúng thứ tự thì mở, thưởng ×1,5; src/services/loca | Pass | 21.json,5.json, 0.00 s |
| TC-M4MINE-21-1 | src/sim/mineQuests.test.ts › TC-M4MINE-21-1 Trung bình: thu 2 bộ phận → lắp được → hoàn thành; src/sim/mineQuests.test.ts › TC-M4MINE-21-1 Trung bình: xe chạy t | Fail | BUG? đã biết · BUG-L2-09 (1 ca it.fails) · 21.json, 0.01 s |
| TC-M4MINE-21-2 | src/sim/mineQuests.test.ts › TC-M4MINE-21-2 Khó: lắp khi chưa có bộ phận / chỗ không phát sáng thì không nhận; lắp đúng 2 vị trí thì xong; src/sim/mineQuests.te | Pass | 21.json, 0.01 s |
| TC-M4MINE-22-2 | src/services/local/mineRewards.test.ts › TC-M4MINE-22-2 thưởng cố định nhiệm vụ cốt truyện Mỏ (MQ03-01) chỉ nhận 1 lần | Pass | 5.json, 0.00 s |
| TC-M4SWAMP-04-1 | src/sim/mist.test.ts › TC-M4SWAMP-04-1 bật đèn: sương trong bán kính 3 ô tan ngay (≤ 1,5 s), có vòng sóng bán kính 3 ô; sương ngoài 3 ô giữ nguyên; đứng trong s | Pass | 23.json, 0.03 s |
| TC-M4SWAMP-04-2 | src/sim/mist.test.ts › TC-M4SWAMP-04-2 BUG? nối đủ mạng đèn mở đường: đèn xua sương chưa nối với cửa/cầu nào (mlamp không có data.opens, bật hết đèn không đổi ô | Fail | BUG? đã biết · BUG-L4-01 (1 ca it.fails) · 23.json, 0.05 s |
| TC-M4SWAMP-05-2 | src/sim/bridge.test.ts › TC-M4SWAMP-05-2 cầu đã nối không bị phá lại: 60 s quái/bẫy hoạt động quanh cầu, cầu vẫn là sàn; lưu–nạp giữa màn giữ cầu | Pass | 10.json, 0.12 s |
| TC-M4SWAMP-07-1 | src/sim/valve.test.ts › TC-M4SWAMP-07-1 gạt cần: đèn đỏ → lime, van mở (chưa có trong code) (it.skip · chưa có trong code) | TBD | it.skip chưa có trong code: TC-M4SWAMP-07-1 gạt cần: đèn đỏ → lime, van mở (ch · 31.json, 0.00 s |
| TC-M4SWAMP-07-2 | src/sim/valve.test.ts › TC-M4SWAMP-07-2 gạt lại: về trạng thái đầu, không tính lượt thử hỏng, đường không bị khóa (chưa có trong code) (it.skip · chưa có trong  | TBD | it.skip chưa có trong code: TC-M4SWAMP-07-2 gạt lại: về trạng thái đầu, không  · 31.json, 0.00 s |
| TC-M4SWAMP-10-1 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-10-1: Nấm Pháo Bào Tử nạp 0,7 s rồi bắn bào tử bay chậm (BUG? sim báo 1,0 s, không có đạn bay) (it.fails — BUG? sim bá | Fail | BUG? đã biết · BUG-L3-03 (1 ca it.fails) · 13.json, 0.00 s |
| TC-M4SWAMP-10-2 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-10-2: bào tử chạm tường vỡ 6 hạt, không để vũng (BUG? sim để mây bào tử) (it.fails — BUG? sim luôn để mây bào tử làm c | Fail | BUG? đã biết · BUG-L3-04 (1 ca it.fails) · 13.json, 0.00 s |
| TC-M4SWAMP-11-1 | src/sim/heroGear.test.ts › TC-M4SWAMP-11-1: Nấm Khiên Mũ đối mặt Bé thì đòn phía trước bị chặn; src/sim/heroGear.test.ts › TC-M4SWAMP-11-1: viền lóe trắng 0,6 s | Fail | BUG? đã biết · BUG-L3-05 (1 ca it.fails) · 18.json, 0.00 s |
| TC-M4SWAMP-11-2 | src/sim/heroGear.test.ts › TC-M4SWAMP-11-2: đánh điểm sáng vàng sau lưng Nấm Khiên Mũ thì trúng (> 0), mặt trước = 0 | Pass | 18.json, 0.00 s |
| TC-M4SWAMP-12-2 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-12-2: hạ Nấm Đèn thì vòng hồi biến mất (không hồi nữa), nấm đèn không gây sát thương | Pass | 13.json, 0.00 s |
| TC-M4SWAMP-13-1 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-13-1: tinh anh Nấm Ảo Sương (tinh anh Nấm Lao Sương) ẩn thì không trúng đòn; src/sim/enemyAttacks.test.ts › TC-M4SWAMP | Fail | BUG? đã biết · BUG-L3-06 (1 ca it.fails) · 13.json, 0.00 s |
| TC-M4SWAMP-13-2 | src/sim/enemyAttacks.test.ts › TC-M4SWAMP-13-2: tinh anh trồi lên đứng thở 2,0 s, nhận sát thương bình thường; src/sim/enemyAttacks.test.ts › TC-M4SWAMP-13-2: k | Fail | BUG? đã biết · BUG-L3-07 (1 ca it.fails) · 13.json, 0.00 s |
| TC-M4SWAMP-16-1 | src/sim/mushroom.test.ts › TC-M4SWAMP-16-1 Lốc Bào Tử GĐ2: 2 dải chéo (4 tia vuông góc), báo trước bằng vệt cam, xoay 45° mỗi lần; vùng sáng trong sương 5 ô; sr | Fail | BUG? đã biết · BUG-L4-02 (1 ca it.fails) · 24.json, 0.01 s |
| TC-M4SWAMP-16-2 | src/sim/mushroom.test.ts › TC-M4SWAMP-16-2 đứng cạnh đèn 1,0 s thì thắp; đèn đã thắp giữ nguyên; đủ 3 đèn sương tan, cánh kẹt 3,0 s | Pass | 24.json, 0.00 s |
| TC-M4SWAMP-17-1 | src/sim/mushroom.test.ts › TC-M4SWAMP-17-1 Sóng Bùn GĐ3: 5 lần đều chừa 1 khe (bé đứng ở khe không trúng) và báo trước ≥ 1,0 s | Pass | 24.json, 0.00 s |
| TC-M4SWAMP-17-2 | src/sim/mushroom.test.ts › TC-M4SWAMP-17-2 đứng ô lime 2,0 s nối 1 đoạn; nối đủ 2 đoạn → cánh khựng 4,0 s, sát thương lõi ×1,5; cầu đã nối không sập lại (kể cả  | Pass | 24.json, 0.00 s |
| TC-M4SWAMP-18-1 | src/sim/mushroom.test.ts › TC-M4SWAMP-18-1 thanh tẩy Nấm: lối thoát khóa khi boss còn, hạ về 0 → bossDefeated giant_mushroom, lối thoát mở; src/services/local/s | Pass | 24.json,8.json, 0.08 s |
| TC-M4SWAMP-18-2 | src/sim/mushroom.test.ts › TC-M4SWAMP-18-2 BUG? thanh tẩy xong: cầu tiếp theo tự nối, nấm ở lại làm trạm lọc sương — chưa có trong code (làng không có trạm lọc  | Fail | BUG? đã biết · BUG-L4-03 (1 ca it.fails) · 24.json, 0.00 s |
| TC-M4SWAMP-19-1 | src/sim/swampQuests.test.ts › TC-M4SWAMP-19-1 Trung bình: tuyến ngắn 1 điểm dừng; xe theo bé khi ở gần, chờ khi bé dừng/đi xa; tới đích thì hoàn thành | Pass | 30.json, 0.66 s |
| TC-M4SWAMP-19-2 | src/sim/swampQuests.test.ts › TC-M4SWAMP-19-2 Khó: nhiều điểm dừng (3); Rất khó: chọn tuyến (cần gạt) + dọn 3 vật cản, xe chờ tới khi chọn tuyến; bot hoàn thành | Fail | BUG? đã biết · BUG-L4-04 (1 ca it.fails) · 30.json, 3.79 s |
| TC-M4SWAMP-21-1 | src/sim/swampQuests.test.ts › TC-M4SWAMP-21-1 Trung bình: theo dấu (1) → hạ quái trộm → nhặt lại vật tư, đúng thứ tự; quái trộm khóa tới khi theo dấu xong | Pass | 30.json, 1.77 s |
| TC-M4SWAMP-21-2 | src/sim/swampQuests.test.ts › TC-M4SWAMP-21-2 Rất khó: phải chặn 2 lối thoát (cổng) trước khi hạ quái trộm; bot hoàn thành; Khó cần 3 dấu; src/sim/swampQuests.t | Fail | BUG? đã biết · BUG-L4-05 (1 ca it.fails) · 30.json, 2.11 s |
| TC-M4SWAMP-22-1 | src/sim/swampQuests.test.ts › TC-M4SWAMP-22-1 Rất khó ở Đầm: 5 đèn trụ; nối đủ mạng đèn thì hoàn thành; src/sim/swampQuests.test.ts › TC-M4SWAMP-22-1 BUG? đủ mạ | Fail | BUG? đã biết · BUG-L4-06 (1 ca it.fails) · 30.json, 0.01 s |
| TC-M4SWAMP-22-2 | src/sim/swampQuests.test.ts › TC-M4SWAMP-22-2 mạng chưa đủ: thiếu 1 đèn thì chưa hoàn thành, tiến độ báo n/N (4/5) | Pass | 30.json, 0.00 s |
| TC-M4SWAMP-23-2 | src/services/local/swampRewards.test.ts › TC-M4SWAMP-23-2 thưởng cố định nhiệm vụ cốt truyện Đầm (%s) chỉ nhận 1 lần | Pass | 8.json, 0.01 s |
| TC-M4X-01-2 | src/services/local/regionProgress.test.ts › TC-M4X-01-2: thanh tẩy boss vùng N → unlockedRegions thêm đúng vùng N+1, theo thứ tự Rừng → Mỏ → Đầm → Thành Cổ → Lâ | Pass | 6.json, 0.03 s |
| TC-M4X-02-1 | src/services/local/regionProgress.test.ts › TC-M4X-02-1: hạ boss nhưng chưa ra lối thoát → về làng, vùng kế vẫn khóa (BUG? mở ngay khi hạ boss) (it.fails — BUG? | Fail | BUG? đã biết · chưa có mã trong BUGS.md (1 ca it.fails) · 6.json, 0.01 s |
| TC-M4X-02-2 | src/services/local/regionProgress.test.ts › TC-M4X-02-2: hạ boss → tới lối thoát, rời mê cung → vùng kế mở vĩnh viễn, còn sau khi tải lại ($name) | Pass | 6.json, 0.02 s |
| TC-M4X-03-2 | src/services/local/regionProgress.test.ts › TC-M4X-03-2: thoát mê cung phụ (quái, tinh anh, rương, kho báu, nhiệm vụ rồi rời) không mở vùng kế; src/sim/boss.tes | Pass | 6.json,9.json, 0.05 s |
| TC-M4X-05-2 | src/services/local/regionProgress.test.ts › TC-M4X-05-2: bé cấp thấp hơn gợi ý vẫn vào được vùng đã mở (không khóa cấp cứng); src/sim/maze/generate.test.ts › TC | Pass | 20.json,6.json, 0.04 s |
| TC-M4X-08-2 | src/services/local/rewards.test.ts › TC-M4X-08-2: quái thường và tinh anh vùng 2–5 không bao giờ rơi Mảnh/Lõi vùng; chỉ boss rơi | Pass | 7.json, 0.17 s |
| TC-M4X-13-1 | src/sim/quests.test.ts › TC-M4X-13-1: quest vùng 2–5 sinh được đủ 5 loại (kho báu, giải cứu, săn thủ lĩnh, thu hồi vật tư, thắp sáng) ở cả 3 độ khó | Pass | 25.json, 0.13 s |
| TC-M4X-14-1 | src/sim/quests.test.ts › TC-M4X-14-1: mỗi mê cung có nhiệm vụ: đúng 1 mục tiêu chính (lối thoát) + 1–3 nhiệm vụ phụ khác loại | Pass | 25.json, 0.04 s |
| TC-M4X-15-1 | src/sim/quests.test.ts › TC-M4X-15-1: vật phẩm nhiệm vụ (thùng tiếp tế) chỉ tăng tiến độ nhiệm vụ, không vào balo/chìa → không bán, vứt hay tiêu nhầm được (vật  | Pass | 25.json, 0.00 s |
| TC-M4X-20-2 | src/services/local/craftRegions.test.ts › TC-M4X-20-2: có < 4 Huy hiệu vùng 2–5 → đổi lỗi NOT_ENOUGH, số dư huy hiệu/lõi/vàng không đổi | Pass | 3.json, 0.00 s |
| TC-M4X-22-1 | src/services/local/craftRegions.test.ts › TC-M4X-22-1: món rèn vùng 2–5 có đủ 3 biến thể Tấn công / Chống chịu / Năng lượng, mỗi biến thể ra thuộc tính khác nha | Pass | 3.json, 0.00 s |
| TC-M4X-22-2 | src/services/local/craftRegions.test.ts › TC-M4X-22-2: không chọn biến thể → mặc định theo nghề (%s → %s) | Pass | 3.json, 0.00 s |
| TC-M4X-31-1 | src/domain/character/skills.test.ts › TC-M4X-31-1: đạt cấp + xong nhiệm vụ của mốc → gói mở; kỹ năng cốt lõi không cần sách/trang (nhiệm vụ mở gói là nghi thức  | Pass | 2.json, 0.00 s |
| TC-M4X-31-2 | src/domain/character/skills.test.ts › TC-M4X-31-2: đạt cấp nhưng chưa làm nhiệm vụ của mốc → gói chưa mở, có hướng dẫn tên nhiệm vụ | Pass | 2.json, 0.00 s |
| TC-M4X-34-1 | src/services/local/regionProgress.test.ts › TC-M4X-34-1: sau game cấp bé không vượt 50 dù nhận thêm EXP; src/sim/maze/generate.test.ts › TC-M4X-34-1: sau game c | Pass | 20.json,6.json, 0.02 s |
| TC-M4X-35-1 | src/sim/regionBosses.test.ts › TC-M4X-35-1: Rồng Nhật Thực Rất khó cấp 50 HP +10%%; 4 boss còn lại Khó: thêm đòn, nghỉ ngắn hơn, báo trước giữ nguyên, HP không  | Pass | 28.json, 0.01 s |
| TC-RACE-01-2 | src/sim/race.test.ts › "Nhanh": bot (người chơi có đồ); src/sim/contracts.test.ts › hợp đồng nhiều bước | TBD | test treo, Dev xem (contracts.test.ts) · 26.json, 1.41 s |
| TC-RACE-07-11 | src/sim/raceCart.test.ts › TC-RACE-07-11: tốc độ xe bắt đầu 170 px/s, tăng +8 px/s², dừng ở 300 px/s | Pass | 27.json, 0.01 s |
| TC-RACE-07-16 | src/app/raceStore.test.ts › TC-RACE-07-16: bấm ▲ lúc Tạm dừng / mở bản đồ rồi tiếp tục → lệnh cũ hơn 300 ms bị bỏ, xe không tự nhảy làn | Pass | 1.json, 0.00 s |
| TC-VIL-04-2 | src/sim/safeNight.test.ts › TC-VIL-04-2: quái đứng ngoài không đánh trúng bé đứng trong điểm an toàn (BUG? chưa có ranh giới); src/sim/safeNight.test.ts › TC-VI | Fail | BUG? đã biết · chưa có mã trong BUGS.md (2 ca it.fails) · 29.json, 0.02 s |

### 5.2 Hàng đợi e2e đợt 2 (cho Helen chạy, cùng lượt với mục 3)
| Mã TC | spec › ca |
|---|---|
| TC-ART-04-1 | tests/e2e/visual.spec.ts › VIS · Hộ vệ nữ cầm búa |
| TC-ART-05-1 | tests/e2e/visual.spec.ts › VIS · ngày và đêm trong mê cung sinh |
| TC-ART-07-1 | tests/e2e/art.spec.ts › ART · chân dung tài khoản |
| TC-FND-03-1 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng |
| TC-FND-03-2 | tests/e2e/touch.spec.ts › TOUCH · điện thoại ngang 844x390 |
| TC-FND-04-1 | tests/perf/stress.spec.ts › PERF-01 · 40 quái + đạn + hiệu ứng vẫn mượt; tests/perf/stress.spec.ts › PERF-00 · màn bình thường |
| TC-FND-06-2 | tests/e2e/cheat.spec.ts › CHEAT · bật bằng mã |
| TC-FND-07-2 | tests/e2e/debug.spec.ts › DEBUG · chip thu gọn |
| TC-FND-08-2 | tests/e2e/errorlog.spec.ts › ERR · lỗi chưa bắt vào nhật ký |
| TC-FND-09-4 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng |
| TC-FND-10-3 | tests/e2e/config.spec.ts › CONFIG · ghi đè dữ liệu áp dụng sau khi tải lại |
| TC-KID-01-1 | tests/e2e/kid_tutorial.spec.ts › coach đi → đánh → balo → E theo thao tác chạm thật; src/app/coach.test.ts › đi → đánh → balo → E, ghi nhớ khi xong |
| TC-KID-02-1 | tests/e2e/kid_tutorial.spec.ts › mọi thẻ hướng dẫn là tranh, vừa màn hình |
| TC-KID-03-1 | tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được, được nhớ |
| TC-KID-03-2 | tests/e2e/accounts.spec.ts › ACC · hướng dẫn tính theo từng người chơi |
| TC-KID-04-1 | tests/e2e/kid_tutorial.spec.ts › đọc to: bật ở Tạm dừng; src/app/speech.test.ts › có giọng Việt: speak đặt lang vi-VN |
| TC-KID-05-1 | tests/e2e/kid_tutorial.spec.ts › không có giọng Việt: không bao giờ đọc; src/app/speech.test.ts › không có giọng Việt: không nói |
| TC-KID-06-1 | tests/e2e/kid_tutorial.spec.ts › bàn phím (máy tính): coach hiện phím W A S D |
| TC-KID-07-1 | tests/e2e/smallfixes.spec.ts › Bé học chơi: có đồ chưa mặc; src/app/coach.test.ts › bước mặc đồ chỉ khi có đồ để mặc |
| TC-KID-08-1 | tests/e2e/kid_tutorial.spec.ts › KID · giảm chuyển động: coach và tranh đứng yên |
| TC-MOBILE-01-2 | tests/e2e/touch.spec.ts › TOUCH · iPad ngang |
| TC-MOBILE-03-1 | tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang; cài đặt Tắt/Bật; tests/e2e/touch.spec.ts › TOUCH · máy tính (chuột) |
| TC-MOBILE-06-1 | tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang; tests/e2e/mobile_shell.spec.ts › MATRIX · iPad: dọc → nhắc xoay |
| TC-MOBILE-07-1 | tests/e2e/mobile_shell.spec.ts › MOBILE · Android: beforeinstallprompt; tests/e2e/mobile_shell.spec.ts › MOBILE · iOS Safari |
| TC-MOBILE-08-1 | tests/e2e/mobile_shell.spec.ts › MOBILE · giữ màn hình sáng khi chơi |
| TC-MOBILE-09-1 | tests/e2e/touch.spec.ts › TOUCH · D9 điện thoại dpr 3; src/game/viewport.test.ts › zoom: máy tính dpr 2 giữ 2 |
| TC-PARTY-09-1 | tests/e2e/party_guide.spec.ts › hướng dẫn chơi cùng: tự hiện lần đầu |
| TC-PARTY-10-1 | tests/e2e/party_guide.spec.ts › hướng dẫn chơi cùng: tự hiện lần đầu |
| TC-RACE-04-1 | tests/e2e/wave2race.spec.ts › 👥 bóng ma anh em cùng máy; src/app/raceStore.test.ts › mỗi nhân vật một kỷ lục |
| TC-RACE-07-1 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › id màn: race:<vùng>:<n>; src/sim/r |
| TC-RACE-07-2 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › id màn: race:<vùng>:<n> |
| TC-RACE-07-5 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › đổi làn: bấm xuống/lên |
| TC-RACE-07-10 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › kịch bản né đá |
| TC-RACE-07-12 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › kịch bản né đá |
| TC-RACE-07-13 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › bóng ma: cùng input |
| TC-RACE-07-14 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › Bot tự chơi (autoplay) |
| TC-RACE-07-17 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma (audit hộp chọn, ▲▼, kết quả ở cả hai cỡ) |
| TC-REL-01-1 | tests/offline/offline.spec.ts › OFFLINE · tải một lần, tắt mạng vẫn chơi được |
| TC-SAVE-01-1 | src/services/local/LocalGameService.test.ts › SAVE-01 · lưu, đóng, mở lại vẫn giữ tiến trình; tests/e2e/core.spec.ts › SAVE-01 · tải lại trang vẫn còn nhân vật  |
| TC-SAVE-02-1 | tests/e2e/core.spec.ts › E5 · lưu giữa màn: tải lại trang → tiếp tục |
| TC-SAVE-07-1 | src/services/local/accounts.test.ts › so trùng không phân biệt hoa/thường; tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên, chặn trùng |
| TC-SAVE-07-2 | src/services/local/accounts.test.ts › đăng ký trùng tên bị từ chối; mỗi người tiến độ riêng; tests/e2e/accounts.spec.ts › ACC · hướng dẫn tính theo từng người c |
| TC-SAVE-07-3 | tests/e2e/accounts.spec.ts › ACC · ngữ cảnh không an toàn |
| TC-SAVE-08-2 | src/services/local/accounts.test.ts › tóm tắt: trang bị khởi đầu, boss, điểm lưu mê cung dở; tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên |
| TC-STORY-03-2 | tests/e2e/core.spec.ts › E9 · boss Gấu Rêu |
| TC-TEL-01-1 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng; src/app/logSinks.test.ts › ghi theo lô, xuất đúng thứ tự |
| TC-UI-01-1 | tests/e2e/splash.spec.ts › SPLASH · Enter bắt đầu; Thoát hiện lời tạm biệt |
| TC-UI-01-2 | tests/e2e/splash.spec.ts › SPLASH · hiện, Bắt đầu đi tiếp (chuột) |
| TC-UI-02-1 | tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên, chặn trùng |
| TC-UI-02-2 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng |
| TC-UI-03-2 | tests/e2e/touch.spec.ts › TOUCH · đổi cỡ màn |
| TC-UI-06-1 | tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được |
| TC-UI-06-2 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng |
| TC-UI-10-1 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng |


## 6. Đợt 3 (P6E-3, Lô 7 Lâu Đài + Lô 8 + vài ca Đầm Lầy)
Nguồn: `node tools/qa-coverage.mjs --list-pending` bỏ dòng e2e/perf/offline: 19 TC vitest, 8 tệp. Chạy từng tệp `perl -e 'alarm 300' npx vitest run <tệp> --maxWorkers=2 --reporter=json`, tải máy 10–11 (< 20), tất cả rc=0, JSON ở /tmp/p6e3/ (1..8). Bỏ `contracts.test.ts`. Ánh xạ như đợt 2.
Tóm tắt đợt 3: 19 TC = 8 Pass · 9 Fail (it.fails, BUG-L7-02..09, BUG-L8-01..02, đều đã có trong BUGS.md) · 2 TBD (it.skip van Đầm Lầy). Không có ca đỏ thật.

| Mã TC | tệp › ca (ca đầu) | Kết quả | Ghi chú · bằng chứng |
|---|---|---|---|
| TC-M4CASTLE-03-1 | Lô 7 · gương xoay Lâu Đài TC-M4CASTLE-03-1 · gương lệch vẫn xoay tiếp được (mỗi E một nấc, vòng 4 nấc), cửa ch | Fail | BUG? đã biết · BUG-L7-08 (1 ca it.fails) · 1.json, 0.12 s |
| TC-M4CASTLE-08-1 | Lô 7 · Lâu Đài — chu kỳ ngày/đêm TC-M4CASTLE-08-1 · đêm: quái ngoài vùng sáng bị ẩn, tới gần (trong vùng sáng) | Pass |  · 2.json, 0.01 s |
| TC-M4CASTLE-09-2 | Lô 7 · Lâu Đài — quái TC-M4CASTLE-09-2 · BUG? Long Vuốt Thép: sau vồ trượt thêm 0,5 ô rồi dừng, quay đầu; đánh | Fail | BUG? đã biết · BUG-L7-06 (1 ca it.fails) · 2.json, 0.00 s |
| TC-M4CASTLE-10-2 | Lô 7 · Lâu Đài — quái TC-M4CASTLE-10-2 · Long Phun Nguyệt (code: tia): đêm vẫn phun, tia dừng ở tường (không x | Fail | BUG? đã biết · BUG-L7-07 (1 ca it.fails) · 2.json, 0.01 s |
| TC-M4CASTLE-12-2 | Lô 7 · Lâu Đài — quái TC-M4CASTLE-12-2 · Xà Long bị hạ giữa lúc nạp: vòng hồi biến mất, quái gần không được hồ | Pass |  · 2.json, 0.01 s |
| TC-M4CASTLE-13-2 | Lô 7 · Lâu Đài — quái TC-M4CASTLE-13-2 · Phi Long (code: Long Giáp, kiểu bổ nhào) đáp: sóng tròn gây sát thươn | Pass |  · 2.json, 0.00 s |
| TC-M4CASTLE-14-1 | Lô 7 · Lâu Đài — chu kỳ ngày/đêm TC-M4CASTLE-14-1 · Khó + ban ngày: Rùa Long mang mai mặt trời (chỉ dội đạn vậ | Fail | BUG? đã biết · BUG-L7-05 (1 ca it.fails) · 2.json, 0.01 s |
| TC-M4CASTLE-15-2 | Lô 7 · Rồng Vành Nhật Thực — phòng, 3 pha, thanh tẩy TC-M4CASTLE-15-2 · cửa phòng ngai nhìn thấy từ lối vào; đ | Pass |  · 3.json, 0.01 s |
| TC-M4CASTLE-16-2 | Lô 7 · Rồng Vành Nhật Thực — phòng, 3 pha, thanh tẩy TC-M4CASTLE-16-2 · GĐ1 (guardian): sau Hơi Thở rồng cúi đ | Fail | BUG? đã biết · BUG-L7-02, BUG-L7-03 (2 ca it.fails) · 3.json, 0.01 s |
| TC-M4CASTLE-18-3 | Lô 7 · Rồng Vành Nhật Thực — phòng, 3 pha, thanh tẩy TC-M4CASTLE-18-3 · sau 2 vòng tia không xoay gương: vẫn c | Fail | BUG? đã biết · BUG-L7-04 (1 ca it.fails) · 3.json, 0.01 s |
| TC-M4CASTLE-20-1 | Lô 7 · Giải mật mã cổ (cipher, Lâu Đài) TC-M4CASTLE-20-1 · Trung bình: ghép ký hiệu rồi mở phòng phụ; Khó: nhi | Fail | BUG? đã biết · BUG-L7-09 (1 ca it.fails) · 4.json, 0.07 s |
| TC-M4CASTLE-21-1 | Lô 7 · Vận chuyển ngọc năng lượng (energy_gem, Lâu Đài) TC-M4CASTLE-21-1 · Trung bình: nhặt ngọc → 1 trụ; Khó: | Pass |  · 4.json, 0.03 s |
| TC-M4SWAMP-07-1 | Đầm Lầy Sương · cần gạt van (Lô 4) TC-M4SWAMP-07-1 gạt cần: đèn đỏ → lime, van mở (chưa có trong code) | TBD | it.skip chưa có trong code (1 ca) · 5.json, 0.00 s |
| TC-M4SWAMP-07-2 | Đầm Lầy Sương · cần gạt van (Lô 4) TC-M4SWAMP-07-2 gạt lại: về trạng thái đầu, không tính lượt thử hỏng, đường | TBD | it.skip chưa có trong code (1 ca) · 5.json, 0.00 s |
| TC-M4X-23-1 | Lô 8 · cứu NPC vùng TC-M4X-23-1 · có nhiệm vụ giải cứu Thợ mỏ Đá ở Mỏ Pha Lê | Fail | BUG? đã biết · BUG-L8-01 (1 ca it.fails) · 6.json, 0.01 s |
| TC-M4X-24-1 | Lô 8 · cứu NPC vùng TC-M4X-24-1 · có nhiệm vụ giải cứu ở Thành Cổ do Ốc Vít giao (TẠM: Ốc Vít thay Robot Bin) | Fail | BUG? đã biết · BUG-L8-02 (1 ca it.fails) · 6.json, 0.00 s |
| TC-M4X-36-2 | TC-M4X-36-2 · gói vùng = module cơ chế + dữ liệu, sim lõi không đổi TC-M4X-36-2 · node tools/check-boundaries. | Pass |  · 7.json, 0.35 s |
| TC-REL-03-1 | TC-REL-03-1 · checklist phát hành chạy bằng lệnh TC-REL-03-1 · package.json có lệnh release:check gọi tools/re | Pass |  · 8.json, 0.73 s |
| TC-REL-04-1 | TC-REL-04-1 · tag vX.Y.Z → GitHub Release lấy ghi chú từ CHANGELOG TC-REL-04-1 · release-notes v1.2.0 → đúng n | Pass |  · 8.json, 1.06 s |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-13 | Đợt 3 (mục 6): 19 TC vitest (8 Pass · 9 Fail it.fails · 2 TBD) | June (QT-4) |
| v1.01 | 2026-12-13 | Đợt 2: 83 TC vitest (47 Pass · 33 Fail it.fails · 3 TBD) + 54 TC e2e vào hàng đợi | June (QT-4) |
| v1.00 | 2026-12-13 | Bản đầu: kết quả vitest 59 TC + hàng đợi e2e | June (QT-4) |
