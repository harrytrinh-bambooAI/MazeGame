# TC · STORY · Cốt truyện và nhiệm vụ chính/phụ Vùng 1
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-STORY-01-1 | US-STORY-01 | Nhận MQ01-01 từ bảng NPC, nghe thoại, làm, nhận thưởng một lần | Nhân vật mới ở làng | 1) Mở bảng nhiệm vụ của NPC 2) Nhận MQ01-01 3) Đọc thoại 4) Hoàn thành 5) Nhận lại | Thưởng cố định nhận đúng một lần; thoại hiện trước khi làm | Tự động | `tests/e2e/story.spec.ts › STORY · nhận MQ01-01 từ bảng nhiệm vụ` | TBD · Anna · chưa chạy |
| TC-STORY-01-2 | US-STORY-01 | MQ đầu mở ngay, MQ sau cần tiền đề rồi mới xét cấp | Dữ liệu story.json | 1) Kiểm điều kiện mở của MQ đầu 2) Của MQ sau | MQ đầu mở ngay; MQ sau khóa tới khi xong tiền đề | Tự động | `src/domain/story/story.test.ts › MQ đầu mở ngay` | TBD · Anna · chưa chạy |
| TC-STORY-02-1 | US-STORY-02 | Làm hết chuỗi MQ01-01…04 | Nhân vật cấp 1 | 1) Bot làm lần lượt MQ01-01…04 2) Xem EXP | Cả 4 nhiệm vụ hoàn thành được, tổng đạt cấp 5 (1.100 EXP), quà mốc MQ01-04 nhận đúng | Tự động | `src/sim/story.test.ts › nhiều seed: mọi nhiệm vụ cốt truyện Rừng`; `src/services/local/rewards.test.ts › chuỗi MQ chặng 1 → cấp 5` | TBD · Anna · chưa chạy |
| TC-STORY-03-1 | US-STORY-03 | Chuỗi chặng 2 kết bằng "Ánh Lửa Trong Xưởng" mở xưởng | Đã xong chặng 1 | 1) Làm MQ02-01…04 2) Mở menu Xưởng | MQ02-04 chỉ có bước boss; xong thì Xưởng mở | Tự động | `src/domain/story/story.test.ts › MQ trận boss của Rừng là MQ02-04` | TBD · Anna · chưa chạy |
| TC-STORY-03-2 | US-STORY-03 | Mốc mở xưởng theo câu chuyện (E2E boss) | Nhân vật cấp 10 | 1) Thắng boss Gấu Rêu 2) Xem nguyên liệu và Xưởng | Nhận nguyên liệu và Xưởng mở | Tự động | `tests/e2e/core.spec.ts › E9 · boss Gấu Rêu` | TBD · Anna · chưa chạy |
| TC-STORY-04-1 | US-STORY-04 | Nhiệm vụ phụ Rừng mở sau tiền đề và đúng cấp | Nhân vật chưa xong MQ01-03 | 1) Xem SQ-THU-01 2) Xong MQ01-03 3) Xem lại | Trước tiền đề: khóa; sau tiền đề và đủ cấp: mở | Tự động | `src/domain/story/story.test.ts › nhiệm vụ phụ chỉ mở sau tiền đề` | TBD · Anna · chưa chạy |
| TC-STORY-05-1 | US-STORY-05 | Thoại NPC giữ nguyên văn kịch bản | story.json | 1) Đối chiếu thoại với kịch bản duyệt 2) Kiểm NPC có tên | Mọi lời thoại trỏ nhiệm vụ có thật; không có thoại tự viết | Tự động | `src/domain/story/story.test.ts › lời thoại tham chiếu nhiệm vụ có thật` | TBD · Anna · chưa chạy |
| TC-STORY-05-2 | US-STORY-05 | Thưởng giữ nguyên bản | story.json | 1) Đọc thưởng các mốc đã biết | Thưởng khớp giá trị bản duyệt | Tự động | `src/domain/story/story.test.ts › thưởng giữ nguyên bản` | TBD · Anna · chưa chạy |
| TC-STORY-06-1 | US-STORY-06 | Bước nhiệm vụ có cơ chế riêng (tương tác, hộ tống, cứu lồng, đèn trụ) | Màn có bước đặc biệt | 1) Làm từng loại bước 2) Thử làm bước khóa trước bước trước | Mỗi loại có cơ chế riêng; bước khóa không nhận tiến độ trước bước trước | Tự động | `src/sim/story.test.ts › bước khóa không nhận tiến độ trước bước trước` | TBD · Anna · chưa chạy |
| TC-STORY-06-2 | US-STORY-06 | Mọi nhiệm vụ cốt truyện Rừng hoàn thành được | Nhiều seed | 1) Bot làm từng nhiệm vụ (trừ boss) | Tất cả hoàn thành, không kẹt | Tự động | `src/sim/story.test.ts › nhiều seed: mọi nhiệm vụ cốt truyện Rừng` | TBD · Anna · chưa chạy |
| TC-STORY-07-1 | US-STORY-07 | Nhân vật cũ đã thanh tẩy Gấu Rêu coi như xong MQ chặng 1–2 | Save cũ đã thanh tẩy Gấu Rêu | 1) Mở nhân vật cũ 2) Xem bảng nhiệm vụ | MQ chặng 1–2 hiện hoàn thành, không phải làm lại, không mất tiến độ | Tự động | `src/domain/story/story.test.ts › nhân vật cũ đã thanh tẩy Gấu Rêu` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-STORY-08 trạng thái Dở nên không có TC.
- Thoại giữ nguyên văn kịch bản (STORY-05) chỉ kiểm được cấu trúc (tham chiếu, NPC có tên, thưởng); việc khớp chữ từng câu với kịch bản duyệt là việc rà soát tay của BA/PO.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm STORY cho P2c | Anna (QT-2) |
