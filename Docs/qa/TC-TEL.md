# TC · TEL · Telemetry và bảng sức khỏe (3l)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-TEL-01-1 | US-TEL-01 | Sự kiện chơi ghi cục bộ | Chơi một màn không có server | 1) Chơi tới khi hạ, kẹt, gợi ý, mở shop lặp 2) Xuất nhật ký | NDJSON đủ loại sự kiện, ghi theo lô, đúng thứ tự, đọc lại sau mở lại; không gửi đi đâu; PROD mặc định tắt | Tự động | `tests/e2e/sessionlog.spec.ts › nhật ký: bot chơi màn rừng`; `src/app/logSinks.test.ts › ghi theo lô, xuất đúng thứ tự` | TBD · Anna · chưa chạy |
| TC-TEL-01-2 | US-TEL-01 | Trần dung lượng và ngừng sau lỗi liên tiếp | Nhật ký đầy / máy chủ lỗi | 1) Ghi tới trần 2) POST lỗi 3 lần | Bỏ phiên cũ, không bỏ phiên đang ghi; ngừng sau 3 lỗi liên tiếp | Tự động | `src/app/logSinks.test.ts › trần dung lượng`; `src/app/logSinks.test.ts › POST {file, lines}` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-TEL-02 (Chưa) và US-TEL-03 (Dở) không có TC ở đây.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm TEL cho P2c | Anna (QT-2) |
