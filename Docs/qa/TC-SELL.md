# TC · SELL · Tự bán
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-SELL-01-1 | US-SELL-01 · SELL-01 | Bật tự bán vẫn giữ đồ tím/vàng/bạch kim, đồ bộ, nguyên liệu | — | 1. Bật tự bán 2. Nhận đồ tím, vàng, bạch kim, đồ bộ (kể cả trắng), nguyên liệu | Tất cả được giữ; không thể bật tự bán đồ tím trở lên | Tự động | src/services/local/economy.test.ts › SELL-01 · bật tự bán rồi nhận đồ tím/vàng/bạch kim; src/domain/autosell/autosell.test.ts › không cho bật tự bán đồ tím trở lên | TBD · Helen · chưa chạy |
| TC-SELL-02-1 | US-SELL-02 · SELL-02 | Điểm thấp nhưng có mana hữu ích thì giữ | Đang mặc kiếm điểm cao hơn | 1. Nhận đồ điểm thấp hơn có hồi mana, nghề dùng mana | Không tự bán; thuộc tính vô dụng với nghề không được tính | Tự động | src/domain/autosell/autosell.test.ts › SELL-02 · điểm thấp hơn nhưng tăng hồi mana hữu ích | TBD · Helen · chưa chạy |
| TC-SELL-03-1 | US-SELL-03 · SELL-03 | Đồ chưa đủ cấp/nghề khác/mới mua/vừa craft không tự bán | — | 1. Nhận lần lượt 4 loại đồ | Cả 4 không bị tự bán; đồ đánh dấu "không cần" mới được bán | Tự động | src/domain/autosell/autosell.test.ts › SELL-03 · chưa đủ cấp, nghề khác, vừa mua, vừa craft → giữ; src/services/local/economy.test.ts › SELL-03 · đồ vừa mua / vừa craft / chưa đủ cấp không tự bán | TBD · Helen · chưa chạy |
| TC-SELL-04-1 | US-SELL-04 · SELL-04 | Đổi quy tắc phải xem trước và xác nhận | Balo có đồ cũ | 1. Đổi quy tắc tự bán 2. Xem trước 3. Xác nhận | Xem trước chỉ liệt kê, không đổi gì; không bán hàng loạt trước khi xác nhận | Tự động | src/domain/autosell/autosell.test.ts › xem trước chỉ liệt kê, không đổi gì | TBD · Helen · chưa chạy |
| TC-SELL-04-2 | US-SELL-04 | Phụ huynh xác nhận bán đồ hiếm | Có đồ hiếm trong balo | 1. Bán thủ công món hiếm | Cần xác nhận; không bán món đang mặc/khóa | Tự động | src/services/local/economy.test.ts › bán thủ công: không bán đồ đang mặc/khóa | TBD · Helen · chưa chạy |
| TC-SELL-05-1 | US-SELL-05 · SELL-05 | Mua lại đúng giá đã nhận, không lấy lần hai | Một món đã bị tự bán | 1. Mở lịch sử tự bán 2. Mua lại 3. Mua lại lần hai | Trừ đúng vàng đã nhận; khôi phục nguyên trạng; lần hai bị từ chối; thiếu vàng thì từ chối | Tự động | src/services/local/economy.test.ts › SELL-05 · mua lại món đã bán; src/services/local/economy.test.ts › mua lại cần đủ vàng | TBD · Helen · chưa chạy |
| TC-SELL-06-1 | US-SELL-06 | Tự bán mặc định tắt | Hồ sơ mới | 1. Tạo nhân vật 2. Nhận đồ trắng | Không có đồ nào bị bán; cài đặt tự bán đang tắt | Tự động | src/domain/autosell/autosell.test.ts › mặc định tắt → không bán | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- Mọi mã SELL-01..05 §21.1 đều có test mang đúng tên mã; SELL-04 gộp trong ca SELL-03 của economy.test.ts nên dùng thêm ca "xem trước chỉ liệt kê".
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm SELL (P2c) | Helen (QT-1) |
