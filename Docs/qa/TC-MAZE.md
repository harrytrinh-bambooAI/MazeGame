# TC · MAZE · Sinh mê cung
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-MAZE-01-1 | US-MAZE-01 | Cùng seed cho cùng mê cung, khác seed khác | — | 1. Sinh với seed A hai lần 2. Sinh với seed B | A giống A; A khác B | Tự động | src/sim/maze/generate.test.ts › xác định: cùng seed → cùng bố cục | TBD · Helen · chưa chạy |
| TC-MAZE-01-2 | US-MAZE-01 | Mê cung có tuyến chính, nhánh, ngõ cụt, điểm an toàn, phòng boss | Vùng 1 | 1. Sinh mê cung 2. Đếm thành phần | Có đủ tuyến chính, nhánh phụ, ngõ cụt, điểm an toàn, phòng boss | Tự động | src/sim/maze/generate.test.ts › seed đều giải được và chỉ số trong khoảng | TBD · Helen · chưa chạy |
| TC-MAZE-02-1 | US-MAZE-02 · MAZE-01 | Mê cung hoàn thành được | — | 1. Kiểm mọi chìa, cửa, rương, lối thoát tới được | Tất cả tới được | Tự động | src/sim/sim.test.ts › MAZE-01 · hoàn thành được | TBD · Helen · chưa chạy |
| TC-MAZE-02-2 | US-MAZE-02 · MAZE-01 | Phát hiện màn không giải được | Màn có chìa nằm sau cửa của nó | 1. Chạy validate | Báo màn không giải được | Tự động | src/sim/sim.test.ts › phát hiện màn không giải được | TBD · Helen · chưa chạy |
| TC-MAZE-03-1 | US-MAZE-03 | ≥ 1.000 seed mỗi vùng đều hợp lệ | — | 1. Chạy bộ test sinh mê cung cho mọi vùng | Mọi vùng đạt 1.000 seed giải được, 0 màn hỏng | Tự động | src/sim/maze/generate.test.ts › seed đều giải được và chỉ số trong khoảng | TBD · Helen · chưa chạy |
| TC-MAZE-04-1 | US-MAZE-04 | Độ khó nằm trong khoảng theo vùng | — | 1. Sinh nhiều seed mỗi vùng 2. Đo số ngã rẽ, vòng nối, độ dài tuyến chính, kích thước | Mọi chỉ số trong khoảng của vùng; kích thước tăng theo vùng | Tự động | src/sim/maze/generate.test.ts › seed đều giải được và chỉ số trong khoảng | TBD · Helen · chưa chạy |
| TC-MAZE-08-1 | US-MAZE-08 | Nút Mê cung mới dựng mê cung theo vùng và độ khó đã chọn | Vào màn Hành trình | 1. Chọn vùng và độ khó 2. Bấm "Mê cung mới" | Vào mê cung ngẫu nhiên đúng vùng; bot chơi hết được | Tự động | tests/e2e/core.spec.ts › E5 · mê cung ngẫu nhiên trong trình duyệt: bot chơi hết | TBD · Helen · chưa chạy |
| TC-MAZE-08-2 | US-MAZE-08 | Bot chơi hết mê cung Rừng ngẫu nhiên | Nhân vật cấp 1 | 1. Chạy 20 seed | 20/20 hoàn thành | Tự động | src/sim/maze/generate.test.ts › bot chơi hết mê cung Rừng ngẫu nhiên | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- US-MAZE-05/06/07/09 trạng thái Dở/Chưa nên chưa viết TC. TC-MAZE-03-1 tin vào hằng SEEDS trong test (đã khai 1.000 theo US); Tester cần xác nhận số này khi chạy.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm MAZE (P2c) | Helen (QT-1) |
