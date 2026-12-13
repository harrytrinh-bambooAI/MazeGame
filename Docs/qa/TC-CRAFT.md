# TC · CRAFT · Chế tạo
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-CRAFT-01-1 | US-CRAFT-01 · CRAFT-01 | Chưa mở xưởng thì thấy điều kiện, không craft được | Chưa làm nhiệm vụ mở xưởng | 1. Vào xưởng 2. Thử chế tạo | Hiện điều kiện cần làm; chế tạo bị từ chối | Tự động | src/services/local/economy.test.ts › CRAFT-01 · chưa làm nhiệm vụ: không craft được | TBD · Helen · chưa chạy |
| TC-CRAFT-02-1 | US-CRAFT-02 · CRAFT-02 | Mở xưởng vĩnh viễn + lượt hướng dẫn miễn phí | — | 1. Hạ Gấu Rêu 2. Vào xưởng 3. Dùng lượt hướng dẫn | Xưởng mở vĩnh viễn; có một lượt miễn phí đủ đầu vào | Tự động | src/services/local/economy.test.ts › CRAFT-02 · hạ Gấu Rêu → mở xưởng vĩnh viễn | TBD · Helen · chưa chạy |
| TC-CRAFT-03-1 | US-CRAFT-03 · CRAFT-03 | Boss không rơi lõi vẫn tích huy hiệu, đổi 4 lấy 1 lõi | — | 1. Hạ boss nhiều lần, lõi không rơi 2. Đổi 4 huy hiệu | Mỗi chiến thắng ≥ 2 mảnh + 1 huy hiệu; đổi được 1 lõi từ 4 huy hiệu | Tự động | src/services/local/economy.test.ts › CRAFT-03 · boss không rơi lõi vẫn tích huy hiệu; src/services/local/rewards.test.ts › mỗi chiến thắng: ≥ 2 mảnh + 1 huy hiệu bảo đảm | TBD · Helen · chưa chạy |
| TC-CRAFT-04-1 | US-CRAFT-04 · CRAFT-04 | Craft hợp lệ ra đúng món, trừ đúng nguyên liệu + phí 25% | Đủ nguyên liệu | 1. Chế tạo 2. Xem balo và vàng 3. Thử tự bán đầu ra | Nhận đúng món 100%; trừ đúng nguyên liệu và phí 25%; đầu ra không bị tự bán | Tự động | src/services/local/economy.test.ts › CRAFT-04 · craft hợp lệ: đúng món 100% | TBD · Helen · chưa chạy |
| TC-CRAFT-05-1 | US-CRAFT-05 | Chọn biến thể Tấn công/Chống chịu/Năng lượng | Công thức có biến thể | 1. Chế một món chọn từng biến thể | Món ra đúng biến thể; chế đủ bộ Pha Lê thì mốc 2/4/6 kích hoạt | Tự động | src/services/local/craftRegions.test.ts › rèn đủ bộ Pha Lê (7 món, cả dây chuyền) | TBD · Helen · chưa chạy |
| TC-CRAFT-05-2 | US-CRAFT-05 | Danh sách xưởng xem trước công thức 10 cấp tới | — | 1. Mở danh sách xưởng | Chỉ thấy công thức trong 10 cấp tới; mỗi cờ SQ-REN mở đúng vũ khí + 7 món | Tự động | src/services/local/craftRegions.test.ts › danh sách xưởng chỉ xem trước công thức trong 10 cấp tới; src/services/local/craftRegions.test.ts › mỗi cờ SQ-REN mở vũ khí | TBD · Helen · chưa chạy |
| TC-CRAFT-06-1 | US-CRAFT-06 · CRAFT-05 | Bấm lặp hoặc ngắt giữa chừng chỉ một kết quả | — | 1. Bấm chế tạo nhiều lần cùng requestId 2. Ngắt giữa giao dịch | Một kết quả; không mất đầu vào; không nhân đôi | Tự động | src/services/local/economy.test.ts › CRAFT-05 · bấm lặp cùng requestId → một kết quả; src/services/local/LocalGameService.test.ts › CRAFT-05/SHOP-02 | TBD · Helen · chưa chạy |
| TC-CRAFT-07-1 | US-CRAFT-07 | Xưởng dùng được bằng bàn phím và chạm | Điện thoại ngang | 1. Vào xưởng bằng phím 2. Lặp lại bằng chạm trên 667×375 | Chế tạo được cả hai; bảng vừa màn, không cuộn | Tự động | tests/e2e/base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim, xưởng chế tạo; tests/e2e/mobile_shell.spec.ts › MOBILE · ${ph.id} | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- CRAFT-01..05 đều có test mang mã trong economy.test.ts.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm CRAFT (P2c) | Helen (QT-1) |
