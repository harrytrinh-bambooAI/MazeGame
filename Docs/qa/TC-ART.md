# TC · ART · Hình vẽ, atlas và icon
Phiên bản: v1.01 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ART-01-1 | US-ART-01 | SVG tự thành atlas và manifest | Có SVG nguồn trong spec | 1. Chạy pipeline asset 2. Đọc manifest | Mọi atlas trong spec có mặt; bundle khớp spec; mỗi trang thuộc đúng 1 bundle | Tự động | tools/asset-pipeline/pipeline.test.ts › mọi atlas trong spec có mặt | TBD · Helen · chưa chạy |
| TC-ART-02-1 | US-ART-02 | Kích thước atlas ≤ 2048² và khung không chồng | — | 1. Chạy kiểm pipeline ở 1× và 2× | Mọi trang ≤ giới hạn; khung nằm trong ảnh, không chồng nhau | Tự động | tools/asset-pipeline/pipeline.test.ts › khung nằm trong ảnh, không chồng nhau | TBD · Helen · chưa chạy |
| TC-ART-02-2 | US-ART-02 | Số khung/fps/clip khớp chuẩn, báo thiếu clip | — | 1. Kiểm atlas anh hùng 2. Kiểm clip trong spec | Số khung và fps đúng chuẩn; clip khớp số khung, fps, lặp, sự kiện | Tự động | tools/asset-pipeline/pipeline.test.ts › atlas anh hùng theo đúng chuẩn số khung/fps; tools/asset-pipeline/pipeline.test.ts › clip khớp spec | TBD · Helen · chưa chạy |
| TC-ART-04-1 | US-ART-04 | Hộ vệ nam và nữ có đủ clip, hiển thị đúng | Có atlas hộ vệ | 1. Vào mê cung với Hộ vệ nữ cầm búa 2. Đi, đánh, bị đánh | Hình hiển thị, hoạt ảnh phát đúng clip; ảnh chụp khớp mẫu | Tự động | tests/e2e/visual.spec.ts › VIS · Hộ vệ nữ cầm búa | TBD · Helen · chưa chạy |
| TC-ART-04-2 | US-ART-04 | Đủ 7 clip (đi, đánh, đau, ngã, lên cấp, biến hình, đỡ) | Atlas hộ vệ | 1. Kiểm clip khai trong spec | Có đủ 7 clip khai báo | Tự động | tools/asset-pipeline/pipeline.test.ts › clip khớp spec | TBD · Helen · chưa chạy |
| TC-ART-05-1 | US-ART-05 | Tileset Rừng và 3 quái Rừng có hình riêng | Vào màn Rừng | 1. Mở mê cung ban ngày 2. Chụp ảnh | Tường, sàn, 3 quái đúng hình riêng; ảnh khớp mẫu | Tự động | tests/e2e/visual.spec.ts › VIS · ngày và đêm trong mê cung sinh | TBD · Helen · chưa chạy |
| TC-ART-06-1 | US-ART-06 · UI-01 | Icon vật phẩm đủ, không cần đọc chữ | — | 1. Chạy kiểm icon 2. Mở balo ở 667×375 | Mọi món có icon; icon nhận ra được không cần chữ | Tự động | src/content/icons.test.ts › khung icon khai báo trong items.json | TBD · Helen · chưa chạy |
| TC-ART-07-1 | US-ART-07 | Chân dung tài khoản, icon bộ đồ, hiệu ứng biến thể | — | 1. Đăng ký tài khoản 2. Mở balo và kỹ năng | Hiện chân dung, icon bộ vùng, FX biến thể | Tự động | tests/e2e/art.spec.ts › ART · chân dung tài khoản | TBD · Helen · chưa chạy |
| TC-ART-07-2 | US-ART-07 | Icon khác biệt rõ khi đổi biến thể | Hai biến thể của một kỹ năng | 1. Chọn biến thể A rồi B | Icon và hiệu ứng khác nhau nhìn thấy ngay | Thủ công | — | TBD · Helen · 13/12: video bag/Sách kỹ năng chưa ra chip biến thể (kỹ năng chưa "mở" trong fixture flags); cần fixture mở kỹ năng + sở hữu biến thể, lượt sau |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- US-ART-03, US-ART-08 trạng thái Dở nên chưa viết TC. Kiểm hình đẹp/khác biệt là thủ công; ảnh chụp e2e chỉ so mẫu.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | Cột kết quả TC-ART-07-2 theo video V-VIS (P6H-vis.md) | Helen (QT-1) |
| v1.00 | 2026-12-13 | Tạo TC nhóm ART (P2c) | Helen (QT-1) |
