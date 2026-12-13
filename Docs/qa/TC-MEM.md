# TC · MEM · Thẻ kỷ niệm và chia sẻ
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-MEM-01-1 | US-MEM-01 | Thẻ kỷ niệm 📸 sau boss tải về được | Vừa hạ boss; 667×375 và 932×430 | 1) Hạ boss 2) Bấm 📸 3) Tải ảnh | Thẻ có ảnh nhân vật, pet, vùng, ngày, đom đóm; tải về được | Tự động | `tests/e2e/wave1b.spec.ts › boss: chọn 1 trong 3, món khác xám, thẻ kỷ niệm 📸 tải được` | TBD · Anna · chưa chạy |
| TC-MEM-01-2 | US-MEM-01 | Nội dung thẻ không có dữ liệu cá nhân | Thẻ vừa tải | 1) Mở ảnh đã tải | Chỉ có tên nhân vật, pet, vùng, ngày, đom đóm; không email/vị trí/dữ liệu cá nhân | Thủ công | — | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-MEM-02/03 (Dở/Chưa) không có TC ở đây.
- TC-MEM-01-2 Thủ công: kiểm nội dung ảnh tải về có dữ liệu cá nhân hay không chưa có test.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm MEM cho P2c | Anna (QT-2) |
