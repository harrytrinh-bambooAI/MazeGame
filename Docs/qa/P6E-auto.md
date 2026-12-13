# P6E · Chạy TC Tự động chưa chạy (vitest)
Phiên bản: v1.00 · 2026-12-13 · June (QT-4)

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: kết quả vitest 59 TC + hàng đợi e2e | June (QT-4) |
