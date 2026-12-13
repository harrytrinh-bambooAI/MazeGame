# TC · PET · Pet đồng hành (E11, đợt 3A)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-PET-01-1 | US-PET-01 | Pet Drone, Cáo, Rùa bám theo bé qua mê cung | Có pet trong đội | 1) Chọn pet 2) Đi xa khỏi pet 3) Đi qua hành lang | Pet bám theo, tìm đường, dịch chuyển bắt kịp khi bị bỏ xa | Tự động | `src/sim/classes.test.ts › bám theo qua mê cung, cộng vùng sáng, báo bí mật` | TBD · Anna · chưa chạy |
| TC-PET-02-1 | US-PET-02 | Pet cộng vùng sáng, báo bí mật, bắn tia hỗ trợ | Có pet | 1) Đi vào chỗ tối 2) Đến gần bí mật 3) Gặp quái | Vùng sáng rộng hơn, pet báo bí mật, bắn tia hỗ trợ | Tự động | `src/sim/classes.test.ts › bám theo qua mê cung, cộng vùng sáng, báo bí mật` | TBD · Anna · chưa chạy |
| TC-PET-03-1 | US-PET-03 | Chọn pet ở Bệ Đồng Hành và khi tạo nhân vật | Ở làng; 667×375 và 932×430 | 1) Mở tab Pet 2) Chọn pet 3) Tạo nhân vật mới và chọn pet | Pet được chọn hiện "Đang đi cùng" không đè tên Tí Tách; không cuộn | Tự động | `tests/e2e/smallfixes.spec.ts › tab Pet: nhãn "Đang đi cùng" không đè tên Tí Tách` | TBD · Anna · chưa chạy |
| TC-PET-03-2 | US-PET-03 | Tí Tách khóa trước cấp 10 | Nhân vật dưới cấp 10 và cấp 10 | 1) Chọn Tí Tách ở cấp thấp 2) Ở cấp 10 | Khóa trước cấp 10; từ cấp 10 chọn miễn phí và đổi được | Tự động | `src/services/local/collection.test.ts › chọn Tí Tách từ cấp 10` | TBD · Anna · chưa chạy |
| TC-PET-04-1 | US-PET-04 | Tí Tách lớn lên 3 nấc theo boss | Có Tí Tách, đã hạ 0/1/2 boss | 1) Hạ boss 2) Xem thẻ pet và hình trong game | Chặng theo ngưỡng 2/8/18, tối đa 3 sao; hình đổi; điểm chỉ tăng khi đang đi cùng pet, không trùng khóa | Tự động | `tests/e2e/wave3a.spec.ts › Tí Tách: 3 sao trên thẻ pet`; `src/services/local/wave3a.test.ts › điểm chỉ tăng khi đang đi cùng pet` | TBD · Anna · chưa chạy |
| TC-PET-05-1 | US-PET-05 | Rùa có hình ngày/đêm và 4 hướng | Có pet Rùa | 1) Đi 4 hướng 2) Chuyển ngày/đêm | Hình Rùa đổi theo ngày/đêm và hướng, không lỗi hình | Tự động | `tests/e2e/art_rua.spec.ts › ART · Rùa Long Khó (ngày/đêm) + hình nhân 4 hướng` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-PET-06 trạng thái Chưa nên không có TC.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm PET cho P2c | Anna (QT-2) |
