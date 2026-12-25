# TC · LOOT · Rơi đồ và thưởng
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-LOOT-01-1 | US-LOOT-01 | Bảng rơi hai bước: có đồ? độ hiếm gì? | — | 1. Mô phỏng 100.000 quái mỗi loại nguồn 2. Đếm | Độ hiếm hội tụ về cấu hình; quái thường ~20% rơi đồ, tinh anh ~60%, boss ≥ 1 món hợp nghề | Tự động | src/domain/loot/loot.test.ts › tách "có đồ không" | TBD · Helen · chưa chạy |
| TC-LOOT-01-2 | US-LOOT-01 | Đồ rơi không phải món chỉ-craft/pet, cấp đúng nguồn | — | 1. Mô phỏng rơi đồ | Không có món chỉ-craft hoặc pet; cấp đúng cấp nguồn | Tự động | src/domain/loot/loot.test.ts › đồ rơi không bao giờ là món chỉ-craft hoặc pet | TBD · Helen · chưa chạy |
| TC-LOOT-02-1 | US-LOOT-02 · LOOT-01 | Đồ và tiền tự vào balo, không cần nhặt | Đang trong mê cung | 1. Hạ quái 2. Không đi tới món rơi, không bấm nhặt 3. Mở balo | Đồ và vàng đã trong balo ngay, có tóm tắt gọn | Tự động | src/services/local/economy.test.ts › LOOT-01 · hạ quái: đồ ghi thẳng vào balo; src/services/local/rewards.test.ts › LOOT-01 · hạ quái tự nhận EXP và vàng | TBD · Helen · chưa chạy |
| TC-LOOT-03-1 | US-LOOT-03 · LOOT-02 | Thưởng đã ghi thì tải lại không mất, không nhận trùng | Boss vừa bị hạ | 1. Tải lại game 2. Gửi lại yêu cầu thưởng với requestId khác | Thưởng không mất và không cấp lần hai | Tự động | src/services/local/economy.test.ts › LOOT-02 · boss: thưởng bảo đảm, tải lại game không nhận trùng; src/services/local/rewards.test.ts › LOOT-02 · cùng nguồn chỉ cấp một lần | TBD · Helen · chưa chạy |
| TC-LOOT-04-1 | US-LOOT-04 | 10.000 lệnh ngẫu nhiên luôn khớp sổ cái | — | 1. Chạy chuỗi 10.000 lệnh ngẫu nhiên (MemoryStorage) | Tổng vàng và số món luôn khớp sổ; không bán sai | Tự động | src/services/local/economy.property.test.ts › chuỗi lệnh ngẫu nhiên: vàng & món khớp sổ giao dịch | TBD · Helen · chưa chạy |
| TC-LOOT-06-1 | US-LOOT-06 | Dùng bình máu bằng phím H | Có bình máu, máu chưa đầy | 1. Bấm H | Máu hồi theo bình; trừ đúng 1 bình; hết bình thì báo | Tự động | src/services/local/economy.test.ts › dùng vật phẩm: trừ đúng 1, hết thì báo | TBD · Helen · chưa chạy |
| TC-LOOT-06-2 | US-LOOT-06 | Nút chạm dùng bình máu | Điện thoại ngang 667×375, có bình máu | 1. Chạm nút bình máu | Máu hồi; nút ≥ 44 px, không che HUD | Thủ công | — | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- US-LOOT-05 không có trong danh sách Xong của nhóm nên không có TC. Ca nút chạm bình máu là thủ công vì chưa có e2e riêng.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm LOOT (P2c) | Helen (QT-1) |
