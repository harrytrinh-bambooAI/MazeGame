# TC · ALBUM · Đợt 3A: Sổ Quái, rèn theo nhịp
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ALBUM-01-1 | US-ALBUM-01 | Sổ Quái dán tem khi gặp/hạ quái | Đã hạ vài quái; 667×375 và 932×430 | 1) Mở Sổ Quái 2) Xem tem khóa (vòng 7/10) 3) Hạ thêm quái | Có 24 tem = 19 quái + 5 boss; tem khóa có vòng, mở khi đủ số đếm, tinh anh viền vàng, boss theo cờ | Tự động | `tests/e2e/wave3a.spec.ts › Sổ Quái: tem khóa có vòng 7/10`; `src/services/local/wave3a.test.ts › ngưỡng nằm trong dữ liệu; 24 tem` | TBD · Anna · chưa chạy |
| TC-ALBUM-01-2 | US-ALBUM-01 | Đếm bền, không trùng | Hạ quái nhiều lần | 1) Hạ quái 2) Gửi lại cùng khóa 3) Mở lại app | Đếm cộng dồn, chống trùng khóa, bền sau mở lại; save cũ hợp lệ | Tự động | `src/services/local/wave3a.test.ts › đếm qua lệnh nhận thưởng` | TBD · Anna · chưa chạy |
| TC-ALBUM-02-1 | US-ALBUM-02 | Chạm tem thấy tranh né 2 giây | Tem đã mở | 1) Chạm tem | Tranh vùng cam hiện 2 giây; mọi loài có hình vùng cam | Tự động | `tests/e2e/wave3a.spec.ts › Sổ Quái: tem khóa có vòng 7/10`; `src/services/local/wave3a.test.ts › mọi loài có hình vùng cam` | TBD · Anna · chưa chạy |
| TC-ALBUM-03-1 | US-ALBUM-03 | Rèn theo nhịp: 3/3 lấp lánh, trượt không sao, ⏭ bỏ qua | Có món tự rèn; 667×375 và 932×430 | 1) Rèn, bấm 3 nhịp chuẩn 2) Rèn, bấm trượt 3) Bấm ⏭ | Chỉ 3/3 chuẩn mới lấp lánh; trượt không phạt; ⏭ bỏ qua; chỉ số, độ hiếm, giá bán, vàng, nguyên liệu không đổi | Tự động | `tests/e2e/wave3a.spec.ts › Rèn theo nhịp`; `src/services/local/wave3a.test.ts › lấp lánh KHÔNG đổi chỉ số` | TBD · Anna · chưa chạy |
| TC-ALBUM-03-2 | US-ALBUM-03 | Cửa sổ nhịp và quyền lấp lánh | Món tự rèn | 1) Bấm trong ±windowMs 2) Bấm ngoài 3) Thử món của người khác | Chuẩn trong cửa sổ, trượt ngoài; nhịp sau tính tiếp; chỉ món tự rèn của mình, bền sau mở lại | Tự động | `src/services/local/wave3a.test.ts › cửa sổ thời gian`; `src/services/local/wave3a.test.ts › chỉ món tự rèn của mình` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-ALBUM-04 trạng thái Chưa nên không có TC.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm ALBUM cho P2c | Anna (QT-2) |
