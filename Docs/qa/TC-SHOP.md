# TC · SHOP · Cửa hàng
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-SHOP-01-1 | US-SHOP-01 · SHOP-01 | Mỗi lần mở là lượt mới 8 đề nghị | — | 1. Mở shop 2. Đóng 3. Mở lại | Mỗi lần có lượt mới gồm 8 ô theo bảng xác suất | Tự động | src/services/local/economy.test.ts › SHOP-01/02 · mỗi lần mở = lượt mới 8 ô; src/domain/shop/shop.test.ts › 8 ô; ≥ 4 món dùng được ngay | TBD · Helen · chưa chạy |
| TC-SHOP-02-1 | US-SHOP-02 · SHOP-02 | Xem chi tiết/gửi lại cùng yêu cầu không tạo lượt mới | — | 1. Mở shop 2. Xem chi tiết món 3. Gửi lại cùng requestId | Số lượt không tăng; đề nghị không đổi | Tự động | src/services/local/economy.test.ts › SHOP-01/02 · mỗi lần mở = lượt mới 8 ô; src/services/local/LocalGameService.test.ts › CRAFT-05/SHOP-02 | TBD · Helen · chưa chạy |
| TC-SHOP-03-1 | US-SHOP-03 · SHOP-03 | Ghim giữ giá/thuộc tính qua mở lại, thoát game, lên cấp | — | 1. Ghim 1 món 2. Đóng/mở shop 3. Thoát game vào lại 4. Lên cấp | Món ghim giữ nguyên giá/thuộc tính; quầy chính vẫn đổi | Tự động | src/services/local/economy.test.ts › SHOP-03 · ghim giữ nguyên giá/thuộc tính qua mở lại shop | TBD · Helen · chưa chạy |
| TC-SHOP-03-2 | US-SHOP-03 | Ghim tối đa 3 món, bỏ ghim để dành chỗ | — | 1. Ghim 3 món 2. Ghim món thứ 4 3. Bỏ ghim 1 rồi ghim lại | Món thứ 4 bị từ chối; sau bỏ ghim ghim được | Tự động | src/services/local/economy.test.ts › ghim tối đa 3 món, bỏ ghim để dành chỗ | TBD · Helen · chưa chạy |
| TC-SHOP-03-3 | US-SHOP-03 | Ghim bằng bàn phím trong Căn cứ | — | 1. Vào shop 2. Dùng phím ghim | Ghim được, biểu tượng ghim hiện | Tự động | tests/e2e/base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim | TBD · Helen · chưa chạy |
| TC-SHOP-04-1 | US-SHOP-04 · SHOP-04 | Mua hàng đã bán/hết hạn/thiếu vàng bị từ chối an toàn | — | 1. Mua món đã bán 2. Mua đề nghị cũ 3. Mua khi thiếu vàng | Cả 3 bị từ chối; vàng không đổi; không cấp đồ | Tự động | src/services/local/economy.test.ts › SHOP-04 · hàng đã bán, đề nghị cũ hết hiệu lực, thiếu vàng | TBD · Helen · chưa chạy |
| TC-SHOP-05-1 | US-SHOP-05 · SHOP-05 | Tỉ lệ độ hiếm hội tụ về 55/30/12/2,8/0,2 | — | 1. Tạo 1.000.000 ô 2. Kiểm χ² | Tỉ lệ mỗi độ hiếm hội tụ về cấu hình | Tự động | src/domain/shop/shop.test.ts › SHOP-05 · độ hiếm mỗi ô hội tụ 55/30/12/2,8/0,2 | TBD · Helen · chưa chạy |
| TC-SHOP-06-1 | US-SHOP-06 · SHOP-06 | Mua rồi bán ngay không có lãi | — | 1. Mua món 2. Bán lại ngay | Số vàng nhận ≤ 20% giá trả; không có lời | Tự động | src/services/local/economy.test.ts › SHOP-06 · mua rồi bán ngay không có lời; src/domain/items/items.test.ts › giá bán = floor(20% tham chiếu) | TBD · Helen · chưa chạy |
| TC-SHOP-07-1 | US-SHOP-07 | ≥ 4 món dùng được ngay, cấp tối đa theo trần vùng +3 | Nhân vật cấp bất kỳ | 1. Mở shop nhiều lần | Mỗi lượt ≥ 4 món dùng được ngay; cấp ≤ tham chiếu + 3 và ≤ trần vùng; ≤ 2 món nghề khác | Tự động | src/domain/shop/shop.test.ts › 8 ô; ≥ 4 món dùng được ngay; src/domain/shop/shop.test.ts › cấp tham chiếu = min(cấp, trần vùng đã mở, 50) | TBD · Helen · chưa chạy |
| TC-SHOP-08-1 | US-SHOP-08 | Quầy thiết yếu cố định không đổi mỗi lượt | — | 1. Mở shop hai lượt liên tiếp 2. So quầy thiết yếu | Quầy thiết yếu (bình máu, vật tư) giống nhau; giá = nền × hệ số hiếm × 1,15 nếu bộ | Tự động | src/domain/shop/shop.test.ts › giá = nền(ô, cấp) × hệ số hiếm × 1,15 nếu bộ | TBD · Helen · chưa chạy |
| TC-SHOP-09-1 | US-SHOP-09 · CORE-01 | Mua, ghim, mặc chỉ bằng bàn phím | — | 1. Vào shop bằng phím 2. Mua 3. Ghim 4. Mặc | Hoàn thành không cần chuột | Tự động | tests/e2e/base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim | TBD · Helen · chưa chạy |
| TC-SHOP-09-2 | US-SHOP-09 | Mua, ghim, mặc chỉ bằng chạm | iPad ngang / điện thoại ngang | 1. Chạm vào Căn cứ 2. Mua, ghim, mặc | Hoàn thành chỉ bằng chạm; nút ≥ 44 px | Tự động | tests/e2e/touch.spec.ts › TOUCH · iPad ngang: tạo nhân vật, cần ảo, đánh, balo, NPC, mê cung | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- SHOP-01..06 đều có test mang mã; SHOP-05 dùng χ² trên 1.000.000 ô nên chạy lâu.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm SHOP (P2c) | Helen (QT-1) |
