# TC · MOBILE · PWA điện thoại ngang và điều khiển chạm
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-MOBILE-01-1 | US-MOBILE-01 | Cần ảo và cụm nút J/K/L/Space/E đa điểm | Điện thoại ngang 844×390 (chạm) | 1) Kéo cần ảo 2) Giữ cần và bấm J cùng lúc | Đi và đánh cùng lúc bằng hai ngón; nút không che HUD | Tự động | `tests/e2e/touch.spec.ts › TOUCH · điện thoại` | TBD · Anna · chưa chạy |
| TC-MOBILE-01-2 | US-MOBILE-01 | Chơi trọn bằng chạm trên iPad ngang | iPad ngang | 1) Tạo nhân vật 2) Cần ảo, đánh, balo, NPC, mê cung chỉ bằng chạm | Hoàn thành không cần bàn phím | Tự động | `tests/e2e/touch.spec.ts › TOUCH · iPad ngang` | TBD · Anna · chưa chạy |
| TC-MOBILE-02-1 | US-MOBILE-02 | Mọi phím có đường chạm tương ứng | Bảng phím mặc định | 1) Đối chiếu từng Action và phím tắt HUD với phần tử chạm | Mọi Action và phím HUD (trừ dev) có phần tử chạm; phím mới phải khai báo và có nút chạm | Tự động | `src/game/input/actions.test.ts › mỗi Action trong DEFAULT_BINDINGS có phần tử chạm` | TBD · Anna · chưa chạy |
| TC-MOBILE-03-1 | US-MOBILE-03 | Chỉnh cỡ nút, độ mờ, đổi bên, tắt/bật nút cảm ứng | Phụ huynh vào Cài đặt; 667×375 | 1) Đổi cỡ nút 2) Chỉnh độ mờ 3) Đổi bên 4) Tắt rồi bật nút cảm ứng | Nút đổi theo cài đặt; tắt thì ẩn; máy tính chế độ Tự động thì ẩn, bật được trong cài đặt | Tự động | `tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang; cài đặt Tắt/Bật`; `tests/e2e/touch.spec.ts › TOUCH · máy tính (chuột)` | TBD · Anna · chưa chạy |
| TC-MOBILE-04-1 | US-MOBILE-04 | Lấp đầy màn 16:9 tới 21:9, né tai thỏ | Máy có vùng an toàn | 1) Mở trên 16:9, 19,5:9, 21:9 2) Xoay 180° 3) Xem HUD và nút | Không viền đen (4:3 giữ 1280 có viền trên/dưới); HUD và nút nằm ngoài vùng bị che; dời theo khi xoay | Tự động | `src/game/viewport.test.ts › 16:9 giữ 1280`; `tests/e2e/mobile_shell.spec.ts › MATRIX · xoay 180°`; `src/app/safeArea.test.ts › đủ 4 cạnh` | TBD · Anna · chưa chạy |
| TC-MOBILE-05-1 | US-MOBILE-05 | Mọi bảng DOM vừa màn 667×375 và 932×430, nút ≥ 44 px | Mở lần lượt balo, shop, xưởng, pet, cài đặt, NPC | 1) Mở từng bảng ở 667×375 2) Lặp ở 932×430 | Mọi bảng vừa màn, nút ≥ 44 px, không cuộn ngang/dọc | Tự động | `tests/e2e/mobile_shell.spec.ts › MOBILE ·` | TBD · Anna · chưa chạy |
| TC-MOBILE-06-1 | US-MOBILE-06 | Màn dọc nhắc xoay ngang; cửa sổ hẹp báo mở rộng | Điện thoại/iPad | 1) Xoay dọc 2) iPad Split View cửa sổ hẹp | Màn dọc hiện nhắc xoay; cửa sổ ~507 px nhắc mở rộng, ~678 px chơi được | Tự động | `tests/e2e/touch.spec.ts › TOUCH · màn dọc hiện nhắc xoay ngang`; `tests/e2e/mobile_shell.spec.ts › MATRIX · iPad: dọc → nhắc xoay` | TBD · Anna · chưa chạy |
| TC-MOBILE-07-1 | US-MOBILE-07 | Cài như ứng dụng (Android nút Cài, iOS hướng dẫn) | Android Chrome / iOS Safari | 1) Android: bấm Cài app 2) iOS: xem tấm hướng dẫn 3) Mở ở chế độ standalone | Android gọi prompt(); iOS hiện tấm hướng dẫn một lần, tắt được; standalone không nhắc cài | Tự động | `tests/e2e/mobile_shell.spec.ts › MOBILE · Android: beforeinstallprompt`; `tests/e2e/mobile_shell.spec.ts › MOBILE · iOS Safari` | TBD · Anna · chưa chạy |
| TC-MOBILE-07-2 | US-MOBILE-07 | Cài app trên máy thật | Điện thoại thật Android và iPhone | 1) Cài từ trình duyệt 2) Mở từ màn hình chính | Chạy toàn màn hình, biểu tượng đúng | Thủ công | — | TBD · Anna · chưa chạy |
| TC-MOBILE-08-1 | US-MOBILE-08 | Màn hình không tắt, tự tạm dừng khi ẩn app | Đang chơi | 1) Chơi 2) Ẩn app/mất focus 3) Quay lại | Giữ màn sáng khi chơi, nhả khi tạm dừng; ẩn app tự tạm dừng; xin lại khi quay về | Tự động | `tests/e2e/mobile_shell.spec.ts › MOBILE · giữ màn hình sáng khi chơi` | TBD · Anna · chưa chạy |
| TC-MOBILE-09-1 | US-MOBILE-09 | Giữ khung hình ổn trên máy dpr 3 | Điện thoại dpr 3 | 1) Mở game 2) Xem kích thước canvas | Canvas không vượt trần điểm ảnh; khung hình ổn | Tự động | `tests/e2e/touch.spec.ts › TOUCH · D9 điện thoại dpr 3`; `src/game/viewport.test.ts › zoom: máy tính dpr 2 giữ 2` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-MOBILE-10/11 (Dở/Chưa) không có TC ở đây.
- Máy thật (iPhone/Android) chưa có bằng chứng chạy: TC-MOBILE-07-2 để Thủ công.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm MOBILE cho P2c | Anna (QT-2) |
