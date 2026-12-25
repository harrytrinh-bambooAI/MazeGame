# TC · BOSS · Boss Gấu Rêu
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-BOSS-01-1 | US-BOSS-01 | Gấu Rêu hai giai đoạn (xích rồi chân) | Phòng boss Vùng 1 | 1. Vào phòng boss 2. Đánh tới 50% máu 3. Đánh tiếp | Có 2 giai đoạn; phòng boss hợp lệ; bot thắng đủ 2 giai đoạn | Tự động | src/sim/boss.test.ts › phòng boss hợp lệ; src/sim/boss.test.ts › bot biết né thắng được boss ở cấp 10 | TBD · Helen · chưa chạy |
| TC-BOSS-01-2 | US-BOSS-01 | Gấu Rêu trong trình duyệt | Bản dev | 1. Cho bot đánh boss | Bot thắng, nhận nguyên liệu, mở xưởng | Tự động | tests/e2e/core.spec.ts › E9 · boss Gấu Rêu: bot thắng, nhận nguyên liệu, mở xưởng | TBD · Helen · chưa chạy |
| TC-BOSS-02-1 | US-BOSS-02 | Mọi đòn boss báo trước ≥ 0,8 s | — | 1. Đo thời gian báo của mọi đòn | Mọi đòn ≥ 0,8 s | Tự động | src/sim/boss.test.ts › mọi đòn boss báo trước ≥ 0,8 giây | TBD · Helen · chưa chạy |
| TC-BOSS-03-1 | US-BOSS-03 | Bị hạ ở giai đoạn 2 thì boss giữ mốc 50% máu | Đang giai đoạn 2 | 1. Để nhân vật bị hạ 2. Vào lại phòng boss | Boss còn 50% máu, không hồi đầy | Tự động | src/sim/boss.test.ts › bị hạ ở GĐ2 → boss giữ mốc 50% HP | TBD · Helen · chưa chạy |
| TC-BOSS-04-1 | US-BOSS-04 · MAP-02 | Lối thoát khóa tới khi đánh bại boss | — | 1. Vào phòng boss, đi tới lối thoát khi boss còn sống 2. Hạ boss 3. Tới lối thoát | Bước 1: chưa mở vùng tiếp theo; sau hạ boss lối thoát mở | Tự động | src/sim/boss.test.ts › lối thoát khóa tới khi thanh tẩy boss | TBD · Helen · chưa chạy |
| TC-BOSS-05-1 | US-BOSS-05 | Cả ba nghề thắng Gấu Rêu ở cấp 10 | Cấp 10, 3 nghề | 1. Cho bot mỗi nghề đánh boss | Cả 3 nghề thắng | Tự động | src/sim/boss.test.ts › bot biết né thắng được boss ở cấp 10 (seed | TBD · Helen · chưa chạy |
| TC-BOSS-06-1 | US-BOSS-06 | Thắng boss nhận nguyên liệu, mảnh, huy hiệu, mở xưởng | — | 1. Hạ boss 2. Mở balo | Nhận nguyên liệu, ≥ 2 mảnh, 1 huy hiệu; xưởng mở | Tự động | tests/e2e/core.spec.ts › E9 · boss Gấu Rêu: bot thắng, nhận nguyên liệu, mở xưởng; src/services/local/rewards.test.ts › mỗi chiến thắng: ≥ 2 mảnh + 1 huy hiệu bảo đảm | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- MAP-02 (§21.1) có test tự động ở boss.test.ts nên không tính Thiếu. MAP-03 thuộc US-JRN-02 (Dở) và SAFE-01 thuộc US-VIL-06 (nhóm của Anna), không nằm trong 14 nhóm này.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm BOSS (P2c) | Helen (QT-1) |
