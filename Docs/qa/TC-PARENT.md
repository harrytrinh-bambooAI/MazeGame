# TC · PARENT · Góc phụ huynh và nhắc nghỉ
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-PARENT-01-1 | US-PARENT-01 | Vào góc phụ huynh qua cổng phép tính | Màn Cài đặt; 667×375 và 932×430 | 1) Mở góc phụ huynh 2) Nhập sai đáp án 3) Nhập đúng | Sai không vào; đúng mới vào; đáp án khớp phép tính, đủ khó (≥ 12) | Tự động | `tests/e2e/wave1b.spec.ts › góc phụ huynh: cổng sai/đúng`; `src/app/parentTime.test.ts › đáp án khớp phép tính` | TBD · Anna · chưa chạy |
| TC-PARENT-02-1 | US-PARENT-02 | Thời gian chơi 7 ngày và nhắc nghỉ | Đã chơi vài ngày | 1) Xem biểu đồ 7 ngày 2) Đặt nhắc nghỉ 3) Chơi quá 20 phút | 7 ngày gần nhất, ngày cuối là hôm nay, ngày trống = 0; giữ 14 ngày; nhắc đúng một lần sau 20 phút rồi chờ ack; đặt 0 thì không bao giờ nhắc | Tự động | `src/app/parentTime.test.ts › 7 ngày gần nhất, ngày cuối là hôm nay`; `src/app/parentTime.test.ts › nhắc đúng một lần sau 20 phút`; `src/app/parentTime.test.ts › tắt (0) thì không bao giờ nhắc` | TBD · Anna · chưa chạy |
| TC-PARENT-02-2 | US-PARENT-02 | Nghỉ lâu thì đếm lại | Menu hoặc làng | 1) Ở menu > 5 phút 2) Vào làng | Đếm lại từ đầu; nghỉ ngắn không đếm lại; không cộng số âm/0 | Tự động | `src/app/parentTime.test.ts › nghỉ lâu (menu > 5 phút) thì đếm lại` | TBD · Anna · chưa chạy |
| TC-PARENT-03-1 | US-PARENT-03 | Nhắc nghỉ là hoạt hình nhẹ, không chặn chơi | Tới giờ nhắc nghỉ; 667×375 và 932×430 | 1) Chơi tới khi nhắc hiện 2) Tiếp tục chơi 3) Đứng ở điểm an toàn | Hoạt hình không chặn thao tác; nút 🏡 chỉ hiện ở điểm an toàn | Tự động | `tests/e2e/wave1b.spec.ts › nhắc nghỉ: hoạt hình không chặn chơi, 🏡 chỉ hiện ở điểm an toàn` | TBD · Anna · chưa chạy |
| TC-PARENT-04-1 | US-PARENT-04 | Bật/tắt đọc to và xuất nhật ký từ góc phụ huynh | Trong góc phụ huynh | 1) Bật đọc to 2) Tắt 3) Xuất nhật ký chơi | Đọc to đổi theo công tắc; nhật ký xuất ra được | Tự động | `tests/e2e/wave1b.spec.ts › góc phụ huynh: cổng sai/đúng` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm PARENT cho P2c | Anna (QT-2) |
