# TC · BAG · Balo và trang bị
Phiên bản: v1.01 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-BAG-01-1 | US-BAG-01 · BAG-01 | Balo 100.000 món vẫn nhặt được, không báo đầy | — | 1. Nạp 100.000 món 2. Nhặt thêm 3. Mở balo | Nhặt được, không có thông báo đầy; truy vấn trang nhanh | Tự động | src/services/local/bagAndMigration.test.ts › 100.000 món: vẫn nhặt được, không báo đầy | TBD · Helen · chưa chạy |
| TC-BAG-01-2 | US-BAG-01 | Lọc và tìm đồ có phân trang | Balo nhiều món | 1. Lọc theo ô, độ hiếm, tìm tên không dấu | Kết quả đúng, phân trang | Tự động | src/services/local/economy.test.ts › truy vấn balo: lọc slot/độ hiếm | TBD · Helen · chưa chạy |
| TC-BAG-03-1 | US-BAG-03 · UI-01 | Độ hiếm có khung, biểu tượng hình dạng và tên | — | 1. Mở balo 2. Xem đồ mỗi độ hiếm (dùng chế độ thang xám) | Phân biệt được độ hiếm qua khung, hình và tên không cần màu | Thủ công | — | Pass · Helen · 13/12: video vis bag03_1 hd (thang xám CSS): 5 độ hiếm phân biệt bằng icon hình (◉ ✦ ◆ ■ ❋) + tên chữ; khung riêng theo hiếm khó thấy (P6H-vis.md) |
| TC-BAG-03-2 | US-BAG-03 | Dữ liệu độ hiếm có icon tương ứng | — | 1. Chạy kiểm icon | Khung icon khai báo có trong atlas | Tự động | src/content/icons.test.ts › khung icon khai báo trong items.json | TBD · Helen · chưa chạy |
| TC-BAG-04-1 | US-BAG-04 | Mặc/tháo trang bị, kiểm cấp và nghề | Nhân vật cấp 5, có đồ cấp 20 và đồ nghề khác | 1. Mặc đồ cấp 20 2. Mặc đồ nghề khác 3. Mặc đồ hợp lệ | Hai lần đầu bị từ chối; lần 3 mặc được; chỉ số cộng đúng một lần mỗi món | Tự động | src/domain/items/items.test.ts › kiểm cấp và nghề; src/domain/items/items.test.ts › trang bị cộng vào finalStats, mỗi món một lần | TBD · Helen · chưa chạy |
| TC-BAG-04-2 | US-BAG-04 | Búa 2 tay tự cất khiên | Đang mặc khiên | 1. Mặc búa 2 tay | Khiên cất về balo; ô khiên bị khóa | Tự động | src/domain/items/items.test.ts › cầm búa 2 tay → khiên tự cất về balo; src/domain/items/items.test.ts › ô khiên bị khóa khi cầm vũ khí 2 tay | TBD · Helen · chưa chạy |
| TC-BAG-04-3 | US-BAG-04 | Mặc đồ trong Căn cứ bằng bàn phím | Có đồ trong balo | 1. Vào Căn cứ 2. Chọn đồ bằng phím 3. Mặc | Đồ lên đúng ô trong 11 ô | Tự động | tests/e2e/base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ | TBD · Helen · chưa chạy |
| TC-BAG-05-1 | US-BAG-05 | Bộ đồ cho thưởng khi đủ món | Có 6 món cùng bộ | 1. Mặc lần lượt 2, 4, 6 món | Mốc 2/4/6 cộng dồn đúng; hệ số theo độ hiếm trung bình ×1,0–1,4 | Tự động | src/domain/items/items.test.ts › mốc bộ 2/4/6 cộng dồn | TBD · Helen · chưa chạy |
| TC-BAG-05-2 | US-BAG-05 | Món giữ thuộc tính đã ghi | Có món sinh theo seed | 1. Sinh cùng món hai lần theo seed 2. Tải lại hồ sơ | Thuộc tính không đổi; số thuộc tính phụ đúng 0/1/2/3/4 theo độ hiếm | Tự động | src/domain/items/items.test.ts › xác định theo seed; src/domain/items/items.test.ts › số thuộc tính phụ đúng theo độ hiếm | TBD · Helen · chưa chạy |
| TC-BAG-06-1 | US-BAG-06 | Bảng balo ở Căn cứ vừa màn điện thoại ngang | Điện thoại ngang 667×375 và 932×430 | 1. Vào Căn cứ, mở balo | Không cuộn dọc, không cuộn ngang; nút ≥ 44 px | Tự động | tests/e2e/mobile_shell.spec.ts › MOBILE · ${ph.id} | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- Ca độ hiếm thang xám (BAG-03-1) là thủ công, chưa có test tự động kiểm màu mù.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | Cột kết quả TC-BAG-03-1 theo video V-VIS (P6H-vis.md) | Helen (QT-1) |
| v1.00 | 2026-12-13 | Tạo TC nhóm BAG (P2c) | Helen (QT-1) |
