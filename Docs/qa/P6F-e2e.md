# P6F · Chạy hàng đợi e2e (Playwright)
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1) · cập nhật 17:58

Nguồn hàng đợi: `Docs/qa/P6E-auto.md` mục 3 (119 TC). Lệnh: `playwright test <spec> -c <config tạm cổng 5232> --workers=1`, một spec mỗi lệnh, chạy khi load 1′ < 20; spec cứng cổng 5199/5198 chạy bản sao tạm đổi cổng (đã xoá). TC có ca vitest kèm theo: kết quả vitest đã ở P6E, ở đây chỉ chấm phần e2e.

## Tổng
Pass 67 · Fail 1 · Blocked 0 · TBD 0 (tổng 68)

## Bảng
| Mã TC | spec › ca | Kết quả | Ghi chú |
|---|---|---|---|
| TC-ART-04-1 | tests/e2e/visual.spec.ts › VIS · Hộ vệ nữ cầm búa | Pass |  |
| TC-ART-05-1 | tests/e2e/visual.spec.ts › VIS · ngày và đêm trong mê cung sinh | Pass |  |
| TC-ART-07-1 | tests/e2e/art.spec.ts › ART · chân dung tài khoản | Pass |  |
| TC-CLASS-02-2 | tests/e2e/m3.spec.ts › bắn đánh xa + kỹ năng K | Fail | m3 › E11 · ranger: bắn đánh xa + kỹ năng K, bot hết mê : unexpected; m3 › E11 · mage: bắn đánh xa + kỹ năng K, bot hết mê cu: unexpected · trùng BUG-H-09 (200 s không ra "Hoàn thành", load 10, ranger và mage; E12 làng Pass) |
| TC-FIRE-01-2 | tests/e2e/wave1b.spec.ts › giảm chuyển động: thẻ đom đóm hiện đủ ngay | Pass |  |
| TC-FND-03-1 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng | Pass |  |
| TC-FND-03-2 | tests/e2e/touch.spec.ts › TOUCH · điện thoại ngang 844x390 | Pass |  |
| TC-FND-04-1 | tests/perf/stress.spec.ts › PERF-01 · 40 quái + đạn + hiệu ứng vẫn mượt; tests/perf/stress.spec.ts › PERF-00 · màn bình thường | Pass |  |
| TC-FND-06-2 | tests/e2e/cheat.spec.ts › CHEAT · bật bằng mã | Pass |  |
| TC-FND-07-2 | tests/e2e/debug.spec.ts › DEBUG · chip thu gọn | Pass |  |
| TC-FND-08-2 | tests/e2e/errorlog.spec.ts › ERR · lỗi chưa bắt vào nhật ký | Pass |  |
| TC-FND-09-4 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng | Pass |  |
| TC-FND-10-3 | tests/e2e/config.spec.ts › CONFIG · ghi đè dữ liệu áp dụng sau khi tải lại | Pass |  |
| TC-KID-01-1 | tests/e2e/kid_tutorial.spec.ts › coach đi → đánh → balo → E theo thao tác chạm thật; src/app/coach.test.ts › đi → đánh → balo → E, ghi nhớ k | Pass |  |
| TC-KID-02-1 | tests/e2e/kid_tutorial.spec.ts › mọi thẻ hướng dẫn là tranh, vừa màn hình | Pass |  |
| TC-KID-03-1 | tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được, được nhớ | Pass |  |
| TC-KID-03-2 | tests/e2e/accounts.spec.ts › ACC · hướng dẫn tính theo từng người chơi | Pass |  |
| TC-KID-04-1 | tests/e2e/kid_tutorial.spec.ts › đọc to: bật ở Tạm dừng; src/app/speech.test.ts › có giọng Việt: speak đặt lang vi-VN | Pass | Flaky: Fail ở lượt cả spec (kid_tutorial, load 10, dòng 359 `cancels` không tăng sau chạm Ok thẻ), Pass khi chạy lại ca riêng (load 7) · BUG-H-10 |
| TC-KID-05-1 | tests/e2e/kid_tutorial.spec.ts › không có giọng Việt: không bao giờ đọc; src/app/speech.test.ts › không có giọng Việt: không nói | Pass |  |
| TC-KID-06-1 | tests/e2e/kid_tutorial.spec.ts › bàn phím (máy tính): coach hiện phím W A S D | Pass |  |
| TC-KID-07-1 | tests/e2e/smallfixes.spec.ts › Bé học chơi: có đồ chưa mặc; src/app/coach.test.ts › bước mặc đồ chỉ khi có đồ để mặc | Pass |  |
| TC-KID-08-1 | tests/e2e/kid_tutorial.spec.ts › KID · giảm chuyển động: coach và tranh đứng yên | Pass |  |
| TC-MEM-01-1 | tests/e2e/wave1b.spec.ts › boss: chọn 1 trong 3, món khác xám, thẻ kỷ niệm 📸 tải được | Pass |  |
| TC-MOBILE-01-2 | tests/e2e/touch.spec.ts › TOUCH · iPad ngang | Pass |  |
| TC-MOBILE-03-1 | tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang; cài đặt Tắt/Bật; tests/e2e/touch.spec.ts › TOUCH · máy tính (chuột) | Pass |  |
| TC-MOBILE-06-1 | tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang; tests/e2e/mobile_shell.spec.ts › MATRIX · iPad: dọc → nhắc xoay | Pass |  |
| TC-MOBILE-07-1 | tests/e2e/mobile_shell.spec.ts › MOBILE · Android: beforeinstallprompt; tests/e2e/mobile_shell.spec.ts › MOBILE · iOS Safari | Pass |  |
| TC-MOBILE-08-1 | tests/e2e/mobile_shell.spec.ts › MOBILE · giữ màn hình sáng khi chơi | Pass |  |
| TC-MOBILE-09-1 | tests/e2e/touch.spec.ts › TOUCH · D9 điện thoại dpr 3; src/game/viewport.test.ts › zoom: máy tính dpr 2 giữ 2 | Pass |  |
| TC-PARENT-03-1 | tests/e2e/wave1b.spec.ts › nhắc nghỉ: hoạt hình không chặn chơi, 🏡 chỉ hiện ở điểm an toàn | Pass |  |
| TC-PARENT-04-1 | tests/e2e/wave1b.spec.ts › góc phụ huynh: cổng sai/đúng | Pass |  |
| TC-PARTY-09-1 | tests/e2e/party_guide.spec.ts › hướng dẫn chơi cùng: tự hiện lần đầu | Pass |  |
| TC-PARTY-10-1 | tests/e2e/party_guide.spec.ts › hướng dẫn chơi cùng: tự hiện lần đầu | Pass |  |
| TC-PET-03-1 | tests/e2e/smallfixes.spec.ts › tab Pet: nhãn "Đang đi cùng" không đè tên Tí Tách | Pass |  |
| TC-PET-04-1 | tests/e2e/wave3a.spec.ts › Tí Tách: 3 sao trên thẻ pet; src/services/local/wave3a.test.ts › điểm chỉ tăng khi đang đi cùng pet | Pass |  |
| TC-PET-05-1 | tests/e2e/art_rua.spec.ts › ART · Rùa Long Khó (ngày/đêm) + hình nhân 4 hướng | Pass |  |
| TC-QUEST-07-1 | tests/e2e/smallfixes.spec.ts › rương nhiệm vụ "chọn 1": nút icon trước | Pass |  |
| TC-RACE-04-1 | tests/e2e/wave2race.spec.ts › 👥 bóng ma anh em cùng máy; src/app/raceStore.test.ts › mỗi nhân vật một kỷ lục | Pass |  |
| TC-RACE-07-1 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › id màn: race:< | Pass |  |
| TC-RACE-07-2 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › id màn: race:< | Pass |  |
| TC-RACE-07-5 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › đổi làn: bấm x | Pass |  |
| TC-RACE-07-10 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › kịch bản né đá | Pass |  |
| TC-RACE-07-12 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › kịch bản né đá | Pass |  |
| TC-RACE-07-13 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › bóng ma: cùng  | Pass |  |
| TC-RACE-07-14 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › Bot tự chơi (a | Pass |  |
| TC-RACE-07-17 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma (audit hộp chọn, ▲▼, kết quả ở cả hai cỡ) | Pass |  |
| TC-REL-01-1 | tests/offline/offline.spec.ts › OFFLINE · tải một lần, tắt mạng vẫn chơi được | Pass |  |
| TC-SAVE-01-1 | src/services/local/LocalGameService.test.ts › SAVE-01 · lưu, đóng, mở lại vẫn giữ tiến trình; tests/e2e/core.spec.ts › SAVE-01 · tải lại tra | Pass |  |
| TC-SAVE-02-1 | tests/e2e/core.spec.ts › E5 · lưu giữa màn: tải lại trang → tiếp tục | Pass |  |
| TC-SAVE-07-1 | src/services/local/accounts.test.ts › so trùng không phân biệt hoa/thường; tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên, chặn trùng | Pass |  |
| TC-SAVE-07-2 | src/services/local/accounts.test.ts › đăng ký trùng tên bị từ chối; mỗi người tiến độ riêng; tests/e2e/accounts.spec.ts › ACC · hướng dẫn tí | Pass |  |
| TC-SAVE-07-3 | tests/e2e/accounts.spec.ts › ACC · ngữ cảnh không an toàn | Pass |  |
| TC-SAVE-08-2 | src/services/local/accounts.test.ts › tóm tắt: trang bị khởi đầu, boss, điểm lưu mê cung dở; tests/e2e/accounts.spec.ts › ACC · đăng ký bằng | Pass |  |
| TC-SKILL-06-1 | tests/e2e/wave1a.spec.ts › Pin kỹ năng: nhặt → dùng thử phím L; src/game/skillTrial.test.ts › đồng hồ dùng thử hết giờ đúng một lần | Pass |  |
| TC-STORY-03-2 | tests/e2e/core.spec.ts › E9 · boss Gấu Rêu | Pass |  |
| TC-TEL-01-1 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng; src/app/logSinks.test.ts › ghi theo lô, xuất đúng thứ tự | Pass |  |
| TC-UI-01-1 | tests/e2e/splash.spec.ts › SPLASH · Enter bắt đầu; Thoát hiện lời tạm biệt | Pass |  |
| TC-UI-01-2 | tests/e2e/splash.spec.ts › SPLASH · hiện, Bắt đầu đi tiếp (chuột) | Pass |  |
| TC-UI-02-1 | tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên, chặn trùng | Pass |  |
| TC-UI-02-2 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng | Pass |  |
| TC-UI-03-2 | tests/e2e/touch.spec.ts › TOUCH · đổi cỡ màn | Pass |  |
| TC-UI-06-1 | tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được | Pass |  |
| TC-UI-06-2 | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng | Pass |  |
| TC-UI-10-1 | tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng | Pass |  |
| TC-VIL-01-2 | tests/e2e/m3.spec.ts › E12 · làng: NPC mở dịch vụ | Pass |  |
| TC-RACE-07-1 | tests/e2e/raceCart.spec.ts › 🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma; src/sim/raceCart.test.ts › id màn: race:< | Pass |  |
| TC-SAVE-01-1 | src/services/local/LocalGameService.test.ts › SAVE-01 · lưu, đóng, mở lại vẫn giữ tiến trình; tests/e2e/core.spec.ts › SAVE-01 · tải lại tra | Pass |  |
| TC-SAVE-07-2 | src/services/local/accounts.test.ts › đăng ký trùng tên bị từ chối; mỗi người tiến độ riêng; tests/e2e/accounts.spec.ts › ACC · hướng dẫn tí | Pass |  |

## Ngoài hàng đợi
- tests/e2e/lot8_progress.spec.ts (theo yêu cầu P6F): 6 Pass · 2 skipped (it.skip chưa có trong code: TC-M4X-07-2, TC-M4X-27-1) · 0 Fail; chưa ghi theo mã TC (mã nằm ở TC-M4X.md, PIC QC/Anna đối chiếu).
- Hàng đợi thực tế 68 mã TC (không phải 119: mục 3 và 5.2 của P6E-auto.md lặp phần lớn cùng TC).
- tools/qa-coverage.mjs chưa đọc P6F-e2e.md (chỉ P6E/P6C/P6D); không sửa script, PIC QC thêm nguồn P6F.

## Lượt chạy
- splash: exit 0, 10s, load 2.94→3.12
- touch: exit 0, 55s, load 3.06→5.05
- mobile_shell: exit 0, 83s, load 5.05→6.59
- accounts: exit 0, 5s, load 6.59→6.30
- kid_tutorial: exit 1, 220s, load 6.30→10.69
- smallfixes: exit 0, 25s, load 10.69→8.87
- raceCart: exit 0, 39s, load 8.87→10.34
- wave2race: exit 0, 37s, load 10.34→10.20
- offline: exit 0, 5s, load 10.20→9.79
- core: exit 0, 54s, load 9.79→10.85
- sessionlog: exit 0, 17s, load 10.85→9.98
- wave1b: exit 0, 50s, load 9.98→11.23
- party_guide: exit 0, 3s, load 11.23→10.73
- visual: exit 0, 7s, load 10.73→10.99
- art: exit 0, 6s, load 10.99→10.35
- art_rua: exit 0, 4s, load 10.35→9.76
- m3: exit 1, 408s, load 9.76→10.67
- wave1a: exit 0, 5s, load 10.67→9.90
- wave3a: exit 0, 12s, load 9.90→9.41
- errorlog: exit 0, 3s, load 9.41→9.29
- debug: exit 0, 5s, load 9.29→9.67
- config: exit 0, 2s, load 9.67→9.67
- cheat: exit 0, 6s, load 9.67→9.78
- stress: exit 0, 18s, load 9.78→8.08
- lot8_progress: exit 0, 16s, load 8.08→8.69
- kid_rerun: exit 0, 6s, load 6.57→6.85

## Lịch sử
- v1.00 · 2026-12-13 · tạo · Helen
