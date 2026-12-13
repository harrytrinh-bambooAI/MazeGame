# TC · JRN · Hành trình
Phiên bản: v1.01 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-JRN-01-1 | US-JRN-01 | Chọn vùng, độ khó và vào chơi từ màn Hành trình | Có nhân vật, đang ở làng | 1. Bấm cổng Rừng mở Hành trình 2. Chọn vùng và độ khó 3. Vào chơi | Vào đúng vùng/độ khó; độ khó cao thưởng nhiều hơn (×1/×1,25/×1,5) | Tự động | tests/e2e/m3.spec.ts › E12 · làng: NPC mở dịch vụ, cổng Rừng mở hành trình; tests/e2e/core.spec.ts › E5 · mê cung ngẫu nhiên trong trình duyệt | TBD · Helen · chưa chạy |
| TC-JRN-01-2 | US-JRN-01 | Bé không bị lạc khi chọn Hành trình | Máy 667×375, bé chưa chơi | 1. Nhờ bé tìm cách vào mê cung | Bé vào được mê cung trong 1 phút không hỏi | Thủ công | — | UT · Helen · 13/12: cần bé thật chưa chơi (không thay bằng agent); đã ghi video màn Hành trình 667×375 cho người xem (P6H-vis.md) |
| TC-JRN-03-1 | US-JRN-03 | Điểm an toàn lưu tiến trình, hồi máu một lần | Hết máu | 1. Tới dấu an toàn 2. Vào lại dấu đã dùng | Lần 1 hồi, dấu chuyển "đã dùng"; lần sau không hồi nhưng vẫn lưu checkpoint; đầy máu thì chưa tiêu dấu | Tự động | src/sim/safeNight.test.ts › đầy máu thì chưa tiêu dấu; hết máu → hồi 1 lần; src/sim/safeNight.test.ts › vào lại dấu đã dùng | TBD · Helen · chưa chạy |
| TC-JRN-03-2 | US-JRN-03 | Làng: dấu luôn hồi; trạng thái sống qua lưu/tải | — | 1. Dùng dấu ở làng nhiều lần 2. Lưu, tải lại mê cung | Làng luôn hồi; "đã dùng" giữ qua lưu/tải; mê cung mới có dấu mới | Tự động | src/sim/safeNight.test.ts › làng: dấu luôn hồi, không bị tiêu; src/sim/safeNight.test.ts › trạng thái "đã dùng" sống qua lưu/tải | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- US-JRN-02 trạng thái Dở nên chưa có TC (MAP-03 chờ US xong). Chưa có ca e2e riêng cho chọn độ khó; TC-JRN-01-1 dùng ca E12 làng và ca E5 mê cung ngẫu nhiên.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | Cột kết quả TC-JRN-01-2 theo video V-VIS (P6H-vis.md) | Helen (QT-1) |
| v1.00 | 2026-12-13 | Tạo TC nhóm JRN (P2c) | Helen (QT-1) |
