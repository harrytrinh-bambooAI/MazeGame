# TC · KID · Bé học chơi, đọc to, hướng dẫn bằng tranh
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-KID-01-1 | US-KID-01 | Bé học chơi: mũi tên chỉ vào nút thật (đi, đánh, balo, E) | Nhân vật mới, chạm; 667×375 và 932×430 | 1) Vào màn đầu 2) Làm theo mũi tên: đi → đánh → balo → E | Mũi tên chỉ đúng nút thật từng bước, xong bước thì sang bước kế; ghi nhớ khi xong | Tự động | `tests/e2e/kid_tutorial.spec.ts › coach đi → đánh → balo → E theo thao tác chạm thật`; `src/app/coach.test.ts › đi → đánh → balo → E, ghi nhớ khi xong` | TBD · Anna · chưa chạy |
| TC-KID-01-2 | US-KID-01 | Mũi tên không đè nút khác | Mọi bước coach | 1) Quan sát vị trí mũi tên | Mũi tên nằm trong màn, chỉ vào tâm nút, không đè nút khác khi còn chỗ | Tự động | `src/ui/coachLayout.test.ts › mũi tên nằm trong màn` | TBD · Anna · chưa chạy |
| TC-KID-02-1 | US-KID-02 | 27 thẻ hướng dẫn là tranh, vừa màn, không cuộn, ✅ ≥ 44 px | Mở lần lượt các thẻ; 667×375 và 932×430 | 1) Mở từng thẻ 2) Đo nút ✅ | Thẻ là tranh, vừa màn, không cuộn dọc, nút ✅ ≥ 44 px | Tự động | `tests/e2e/kid_tutorial.spec.ts › mọi thẻ hướng dẫn là tranh, vừa màn hình` | TBD · Anna · chưa chạy |
| TC-KID-03-1 | US-KID-03 | Bỏ qua ⏭ được nhớ; ❓ chạy lại | Đang ở bước coach; 667×375 và 932×430 | 1) Bấm ⏭ 2) Mở lại game 3) Vào Tạm dừng bấm ❓ | Không bị ép xem lại sau khi bỏ qua; ❓ chạy lại được | Tự động | `tests/e2e/kid_tutorial.spec.ts › bỏ qua (⏭) luôn dùng được, được nhớ` | TBD · Anna · chưa chạy |
| TC-KID-03-2 | US-KID-03 | Hướng dẫn tính theo từng người chơi | Hai người chơi cùng máy | 1) Người A bỏ qua hướng dẫn 2) Đổi sang người B | B vẫn được hướng dẫn riêng | Tự động | `tests/e2e/accounts.spec.ts › ACC · hướng dẫn tính theo từng người chơi` | TBD · Anna · chưa chạy |
| TC-KID-04-1 | US-KID-04 | Bật đọc to tiếng Việt | Máy có giọng Việt; 667×375 | 1) Bật đọc to ở Tạm dừng 2) Mở thẻ hướng dẫn và hội thoại 3) Đóng thẻ | Gọi speak đúng chữ, lang vi-VN, rate 0,9; đóng thẻ gọi cancel; chỉ nhận giọng vi* | Tự động | `tests/e2e/kid_tutorial.spec.ts › đọc to: bật ở Tạm dừng`; `src/app/speech.test.ts › có giọng Việt: speak đặt lang vi-VN` | TBD · Anna · chưa chạy |
| TC-KID-05-1 | US-KID-05 | Máy không có giọng Việt: không đọc sai, hiện 🔇 | Máy không có giọng Việt | 1) Bật đọc to 2) Mở thẻ | Không nói gì; hiện 🔇 kèm cách cài giọng; giọng về sau thì sẵn sàng | Tự động | `tests/e2e/kid_tutorial.spec.ts › không có giọng Việt: không bao giờ đọc`; `src/app/speech.test.ts › không có giọng Việt: không nói` | TBD · Anna · chưa chạy |
| TC-KID-06-1 | US-KID-06 | Hướng dẫn đúng phím/đúng nút theo thiết bị | Bàn phím và cảm ứng | 1) Chơi bàn phím, xem coach 2) Chơi chạm, xem coach | Bàn phím hiện W A S D, J, Tab, E, không có mũi tên cảm ứng; chạm hiện mũi tên vào nút | Tự động | `tests/e2e/kid_tutorial.spec.ts › bàn phím (máy tính): coach hiện phím W A S D` | TBD · Anna · chưa chạy |
| TC-KID-07-1 | US-KID-07 | Bước mặc đồ trong balo | Có đồ chưa mặc; 667×375 và 932×430 | 1) Mở balo 2) Xem coach | Coach chỉ vào món rồi nút "Mặc vào"; mặc xong mới sang E; bộ khởi đầu mặc sẵn thì bỏ qua bước | Tự động | `tests/e2e/smallfixes.spec.ts › Bé học chơi: có đồ chưa mặc`; `src/app/coach.test.ts › bước mặc đồ chỉ khi có đồ để mặc` | TBD · Anna · chưa chạy |
| TC-KID-08-1 | US-KID-08 | Giảm chuyển động: hướng dẫn và tranh đứng yên | Bật giảm chuyển động | 1) Mở hướng dẫn | Mũi tên và tranh không chuyển động | Tự động | `tests/e2e/kid_tutorial.spec.ts › KID · giảm chuyển động: coach và tranh đứng yên` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-KID-09/10 trạng thái Chưa nên không có TC.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm KID cho P2c | Anna (QT-2) |
