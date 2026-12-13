# TC · FIRE · Đợt 1B: thẻ Ba Đom Đóm và thưởng boss
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-FIRE-01-1 | US-FIRE-01 | Thẻ Ba Đom Đóm cuối chuyến, sáng lần lượt, bay vào bộ đếm, lưu theo nhân vật | Hoàn thành một màn; 667×375 và 932×430 | 1) Tới lối ra 2) Xem thẻ 3) Mở lại game, xem bộ đếm | Đom đóm 1 luôn sáng khi tới lối ra; ba đom đóm sáng lần lượt rồi bay vào bộ đếm; hai nút lớn; đếm lưu theo nhân vật, gửi lại cùng chuyến không cộng trùng | Tự động | `tests/e2e/wave1b.spec.ts › thẻ Ba Đom Đóm: sáng lần lượt`; `src/app/fireflies.test.ts › tới lối ra luôn là đom đóm 1`; `src/services/local/wave1b.test.ts › đom đóm cộng dồn` | TBD · Anna · chưa chạy |
| TC-FIRE-01-2 | US-FIRE-01 | Giảm chuyển động hiện đủ ngay | Bật giảm chuyển động | 1) Xong màn | Thẻ đom đóm hiện đủ ngay, không hoạt hình | Tự động | `tests/e2e/wave1b.spec.ts › giảm chuyển động: thẻ đom đóm hiện đủ ngay` | TBD · Anna · chưa chạy |
| TC-FIRE-02-1 | US-FIRE-02 | Bị hạ mất đom đóm 2; hợp đồng/rương chưa xong mất đom đóm 3, không phạt vàng | Hoàn thành màn có bé ngã / có hợp đồng dở | 1) Bị hạ rồi tới lối ra 2) Để hợp đồng/rương chưa xong | Không ai ngã mới có đom đóm 2; có hợp đồng thì xét hợp đồng (bỏ qua rương), không hợp đồng thì xét rương, không gì cả = đạt; vàng không đổi; thẻ vẫn hiện | Tự động | `src/app/fireflies.test.ts › mục 3: có hợp đồng thì xét hợp đồng`; `src/app/fireflies.test.ts › không ai ngã`; `tests/e2e/wave1b.spec.ts › mất đom đóm 2 khi bị hạ` | TBD · Anna · chưa chạy |
| TC-FIRE-03-1 | US-FIRE-03 | Chọn 1 trong 3 thưởng sau boss, món khác xám | Vừa hạ boss; 667×375 và 932×430 | 1) Hạ boss 2) Xem 3 món 3) Chạm một món | 3 món cố định (trang sách đúng 1, không ngẫu nhiên); nhận đúng món chọn, món khác xám; một lần mỗi (nhân vật, boss); cần đã thanh tẩy | Tự động | `tests/e2e/wave1b.spec.ts › boss: chọn 1 trong 3`; `src/services/local/wave1b.test.ts › chọn thưởng boss: cần đã thanh tẩy` | TBD · Anna · chưa chạy |
| TC-FIRE-04-1 | US-FIRE-04 | Đóng app trước khi chọn thưởng boss → lần sau mời chọn lại | Vừa hạ boss, chưa chọn | 1) Đóng app 2) Mở lại, vào làng 3) Chọn 4) Vào làng lần nữa | Được mời chọn lại một lần, chọn xong không mời nữa; save cũ không bị mời hồi tố; khóa của boss khác không dùng làm bằng chứng | Tự động | `tests/e2e/smallfixes.spec.ts › lượt chọn boss còn treo`; `src/services/local/wave1b.test.ts › lượt chọn boss còn treo` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm FIRE cho P2c | Anna (QT-2) |
