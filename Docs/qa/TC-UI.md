# TC · UI · Giao diện, cài đặt, trợ năng (E14)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-UI-01-1 | US-UI-01 | Màn splash bắt đầu bằng chạm, Enter, Space; Thoát về màn mở lại | Mở game lần đầu; 667×375 và 932×430 | 1) Chạm Bắt đầu 2) Mở lại, bấm Enter 3) Mở lại, bấm Space 4) Bấm Thoát rồi Quay lại | Mỗi cách đều vào game; Thoát hiện lời tạm biệt, Quay lại về splash; giảm chuyển động vẫn dùng được | Tự động | `tests/e2e/splash.spec.ts › SPLASH · Enter bắt đầu; Thoát hiện lời tạm biệt` | TBD · Anna · chưa chạy |
| TC-UI-01-2 | US-UI-01 | Splash chuột và bỏ qua khi tự động hóa | Trình duyệt | 1) Bấm Bắt đầu bằng chuột 2) Mở ?nosplash | Splash biến mất sau khi bắt đầu; ?nosplash bỏ qua splash | Tự động | `tests/e2e/splash.spec.ts › SPLASH · hiện, Bắt đầu đi tiếp (chuột)` | TBD · Anna · chưa chạy |
| TC-UI-02-1 | US-UI-02 | Tạo nhân vật: chọn nghề, giới, đặt tên | Màn tạo nhân vật; 667×375 | 1) Chạm bệ đèn chọn nghề 2) Chọn Nam/Nữ 3) Nhập tên 4) Bắt đầu | Vào chơi nhanh; tên trùng bị chặn; đổi người chơi giữ tiến độ riêng | Tự động | `tests/e2e/accounts.spec.ts › ACC · đăng ký bằng tên, chặn trùng` | TBD · Anna · chưa chạy |
| TC-UI-02-2 | US-UI-02 (CORE-01) | Tạo nhân vật rồi chơi bằng bàn phím (CORE-01 §21.1) | Máy tính, không dùng chuột | 1) Tạo nhân vật 2) Đi, đánh, tạm dừng bằng phím | Đi, đánh, tạm dừng được chỉ bằng bàn phím | Tự động | `tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng` | TBD · Anna · chưa chạy |
| TC-UI-03-1 | US-UI-03 | HUD đầy đủ đọc được, không cuộn | Trong màn chơi; 667×375 và 932×430 | 1) Xem máu, mana, chìa, mục tiêu, bản đồ nhỏ, bình | Mọi thành phần HUD hiện, đọc được, không che nhau, không cuộn dọc | Tự động | `tests/e2e/touch.spec.ts › TOUCH · điện thoại` | TBD · Anna · chưa chạy |
| TC-UI-03-2 | US-UI-03 | HUD dựng lại khi đổi cỡ màn | Điện thoại → tablet → điện thoại | 1) Đổi cỡ cửa sổ 2) Xem HUD | HUD dựng lại theo khung mới, không lỗi | Tự động | `tests/e2e/touch.spec.ts › TOUCH · đổi cỡ màn` | TBD · Anna · chưa chạy |
| TC-UI-04-1 | US-UI-04 | Tên, biểu tượng hình dạng, hướng dẫn không tự biến mất | Người chơi khó phân biệt màu | 1) Xem icon đồ 2) Mở thẻ hướng dẫn, chờ lâu | Icon có hình dạng riêng, atlas đủ; hướng dẫn chỉ đóng khi bé bấm | Tự động | `src/content/icons.test.ts › mọi món của bộ vùng`; `src/app/coach.test.ts › stepComplete tính theo số đếm` | TBD · Anna · chưa chạy |
| TC-UI-06-1 | US-UI-06 | Bảng tạm dừng (tiếp tục, cài đặt, ❓, về làng) | Trong màn chơi; 667×375 | 1) Bấm tạm dừng 2) Chạm từng nút | Bảng hiện đủ 4 nút ≥ 44 px; ❓ chạy lại hướng dẫn; tiếp tục về ván | Tự động | `tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được` | TBD · Anna · chưa chạy |
| TC-UI-06-2 | US-UI-06 | Tạm dừng bằng bàn phím | Trong màn chơi | 1) Bấm phím tạm dừng 2) Bấm tiếp tục | Game dừng rồi chạy tiếp đúng chỗ | Tự động | `tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng` | TBD · Anna · chưa chạy |
| TC-UI-10-1 | US-UI-10 | Xem và xuất nhật ký chơi thử | Đã chơi một màn | 1) Mở Cài đặt → nhật ký 2) Xuất 3) Chạy log:report | Nhật ký NDJSON đủ loại sự kiện (hạ, gợi ý, mở shop lặp); xuất được | Tự động | `tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng` | TBD · Anna · chưa chạy |
| TC-UI-11-1 | US-UI-11 | Thông báo "có bản mới" không tự tải lại giữa màn | Có bản mới khi đang chơi | 1) Có bản mới 2) Đang trong màn chơi 3) Rời màn chơi | Ngoài màn chơi: báo ngay; đang chơi: đợi tới khi rời màn, báo đúng một lần; không mất ván | Tự động | `src/ui/updateNotice.test.ts › đang chơi: đợi tới khi rời màn` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-UI-05/07/08/09/12 (Dở) không có TC ở đây.
- CORE-01 (§21.1: chơi chỉ bằng bàn phím) gắn vào TC-UI-02-2; ca mua đồ và craft của CORE-01 thuộc nhóm của Helen.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm UI cho P2c | Anna (QT-2) |
