# TC · REL · Phát hành (E17)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-REL-01-1 | US-REL-01 | Chơi offline sau lần tải đầu | Trình duyệt, đã tải một lần | 1) Tải game 2) Tắt mạng 3) Mở lại và chơi | Game chạy offline, tài nguyên lấy từ cache | Tự động | `tests/offline/offline.spec.ts › OFFLINE · tải một lần, tắt mạng vẫn chơi được` | TBD · Anna · chưa chạy |
| TC-REL-01-2 | US-REL-01 | Chơi offline trên máy thật | Điện thoại thật đã cài app | 1) Bật chế độ máy bay 2) Mở app | Vào được, chơi 1 màn, lưu được | Thủ công | — | TBD · Anna · chưa chạy |
| TC-REL-03-1 | US-REL-03 | Checklist phát hành chạy bằng lệnh | Repo sạch | 1) Chạy npm run release:check 2) Xem từng bước | Lệnh in từng mục kiểm và thoát 0 khi đạt, khác 0 khi thiếu; chưa có test tự động cho chính công cụ | Thiếu | — | TBD · Anna · chưa chạy |
| TC-REL-04-1 | US-REL-04 | Tag vX.Y.Z tự tạo GitHub Release từ CHANGELOG | Có mục [X.Y.Z] trong CHANGELOG | 1) Đẩy tag vX.Y.Z 2) Xem tab Releases | Release được tạo, ghi chú đúng mục CHANGELOG; chưa có test tự động cho workflow/tools | Thiếu | — | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-REL-02/05/06/07 trạng thái Dở nên không có TC ở đây.
- REL-03 (`tools/release-check.mjs`) và REL-04 (`release.yml`, `release-notes.mjs`, `bump-version.mjs`) chưa có test tự động: Loại `Thiếu`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm REL cho P2c | Anna (QT-2) |
