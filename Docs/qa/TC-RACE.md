# TC · RACE · Đợt 2: hợp đồng Nhanh và Đường Đua Ánh Sáng
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-RACE-01-1 | US-RACE-01 | Hợp đồng ⏱ Nhanh: mê cung 4×4, đồng hồ 3 phút có vạch, giữ mê cung dở | Màn Hành trình; 667×375 và 932×430 | 1) Chọn ⏱ Nhanh 2) Chơi tới đích dưới 3 phút 3) Mở lại mê cung đang dở | Mê cung 4×4 ô lớn, 1 cửa khóa, đồng hồ đếm lên + vạch 3 phút (quá giờ không thua); thắng có tem ⏱; không xóa mê cung đang dở | Tự động | `tests/e2e/wave2race.spec.ts › ⏱ Nhanh: mê cung nhỏ`; `src/sim/race.test.ts › "Nhanh": mọi vùng × 60 seed hợp lệ` | TBD · Anna · chưa chạy |
| TC-RACE-01-2 | US-RACE-01 | Bot về đích Nhanh dưới 3 phút | Bot có đồ ở Rừng | 1) Chạy bot | Trung bình < 3 phút; hợp đồng nhiều bước khóa đúng thứ tự | Tự động | `src/sim/race.test.ts › "Nhanh": bot (người chơi có đồ)`; `src/sim/contracts.test.ts › hợp đồng nhiều bước` | TBD · Anna · chưa chạy |
| TC-RACE-02-1 | US-RACE-02 | Đường Đua: chọn đường, chạy, xem kết quả và kỷ lục | Màn Hành trình; 667×375 và 932×430 | 1) Chạm chip 🏁 2) Chọn đường 3) Chạy tới đích 4) Xem kết quả | Hành lang cố định theo (vùng, đường), không quái; kết quả có thời gian, kỷ lục, huy chương | Tự động | `tests/e2e/wave2race.spec.ts › 🏁 chọn đường → chạy → kết quả`; `src/sim/race.test.ts › đường đua + hành lang bẫy` | TBD · Anna · chưa chạy |
| TC-RACE-03-1 | US-RACE-03 | Lần chạy sau có bóng ma của mình | Đã có kỷ lục | 1) Chạy lần 2 2) So bóng ma mờ xanh với mình | Có bóng ma 👻; chậm hơn giữ kỷ lục + bóng cũ, nhanh hơn thay bóng ma; mã hóa/giải mã khớp; dữ liệu hỏng → rỗng | Tự động | `src/app/raceStore.test.ts › lần đầu = kỷ lục`; `src/sim/race.test.ts › bóng ma: ghi theo tick`; `src/app/raceStore.test.ts › dữ liệu hỏng / phiên bản khác` | TBD · Anna · chưa chạy |
| TC-RACE-04-1 | US-RACE-04 | Bóng ma anh chị em cùng máy, kết quả so tên + icon | Hai nhân vật cùng máy; 667×375 và 932×430 | 1) Bơ chạy 2) Sữa chạy cùng đường | Sữa thấy bóng ma của Bơ; kết quả so icon + tên + thời gian; mỗi nhân vật một kỷ lục; không gửi đi đâu | Tự động | `tests/e2e/wave2race.spec.ts › 👥 bóng ma anh em cùng máy`; `src/app/raceStore.test.ts › mỗi nhân vật một kỷ lục` | TBD · Anna · chưa chạy |
| TC-RACE-05-1 | US-RACE-05 | Hành lang bẫy nhịp | Chọn ⚡ hành lang bẫy | 1) Chạy qua hàng gai lệch nhịp | Hàng gai chắn hết bề ngang, lệch pha 400 ms; về đích được | Tự động | `tests/e2e/wave2race.spec.ts › ⚡ hành lang bẫy`; `src/sim/race.test.ts › bot về đích đường đua và hành lang bẫy` | TBD · Anna · chưa chạy |
| TC-RACE-05-2 | US-RACE-05 | Độ khó nhịp bẫy với ngón tay trẻ | Máy thật, bé 5 tuổi | 1) Bé chạy hành lang bẫy | Bé qua được sau vài lần; ghi nhận nếu cần nới phaseMs | Thủ công | — | TBD · Anna · chưa chạy |
| TC-RACE-06-1 | US-RACE-06 | Huy chương ★ chỉ để trang trí | Hoàn thành đường đua | 1) Nhận ★ 2) Xem chỉ số và thưởng | ★ theo thời gian chuẩn (giữ mức cao nhất); không đổi chỉ số, vàng hay đồ | Tự động | `tests/e2e/wave2race.spec.ts › 🏁 chọn đường → chạy → kết quả`; `src/app/raceStore.test.ts › lần đầu = kỷ lục` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-RACE-07/08 trạng thái Chưa nên không có TC.
- TC-RACE-05-2 Thủ công: độ dễ của hành lang bẫy với ngón tay 5 tuổi cần máy thật (PROGRESS.md đã ghi mục 'Cần máy thật').

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm RACE cho P2c | Anna (QT-2) |
