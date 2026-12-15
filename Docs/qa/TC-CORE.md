# TC · CORE · Vòng chơi cốt lõi
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-CORE-01-1 | US-CORE-01 | Đi 8 hướng, trượt dọc tường, không xuyên tường | Đang trong mê cung | 1. Giữ phím đi chéo vào góc tường 2. Đi nhanh vào tường | Anh hùng trượt dọc tường; không xuyên tường kể cả khi đi nhanh | Tự động | src/sim/sim.test.ts › trượt dọc tường, không xuyên tường khi đi nhanh | TBD · Helen · chưa chạy |
| TC-CORE-02-1 | US-CORE-02 | Đánh thường hạ sói, thưởng đúng một lần | Có 1 sói cạnh anh hùng | 1. Bấm nút đánh nhiều lần cho tới khi sói chết | Sói chết; sự kiện thưởng phát đúng 1 lần | Tự động | src/sim/sim.test.ts › đánh thường hạ được sói và phát sự kiện thưởng đúng một lần | TBD · Helen · chưa chạy |
| TC-CORE-03-1 | US-CORE-03 | Sói báo trước ≥ 600 ms mới gây sát thương | — | 1. Cho sói lao tới 2. Đo thời gian từ vòng báo tới lúc trúng | Khoảng báo ≥ 0,6 s; bước ngang khỏi làn lao thì không bị trúng | Tự động | src/sim/sim.test.ts › sói báo trước ≥ 600 ms rồi mới gây sát thương; src/sim/sim.test.ts › bước ngang khỏi làn lao thì không bị trúng | TBD · Helen · chưa chạy |
| TC-CORE-03-2 | US-CORE-03 | Đòn quái vùng 2–5 báo trước, đạn không xuyên tường | — | 1. Chạy kiểm đòn quái mới 2. Bắn đạn vào tường | Vùng cam hiện ≥ 0,9 s trước khi trúng; đạn không xuyên tường | Tự động | src/sim/enemyAttacks.test.ts › mọi quái vùng 2–5 dùng hành vi đã đăng ký; src/sim/sim.test.ts › đạn không xuyên tường | TBD · Helen · chưa chạy |
| TC-CORE-05-1 | US-CORE-05 | Hết máu được giải cứu về điểm an toàn | Đang trong mê cung, cầm chìa | 1. Để quái đánh tới hết máu | Về điểm an toàn, đầy máu, vẫn giữ chìa, không mất đồ | Tự động | src/sim/sim.test.ts › hết máu → được giải cứu về điểm an toàn, đầy máu, giữ chìa | TBD · Helen · chưa chạy |
| TC-CORE-06-1 | US-CORE-06 · CORE-01 | Cửa cần chìa, chìa tự nhặt, rương mở một lần, có lối thoát | Mê cung có cửa, chìa, rương | 1. Tới cửa khi chưa có chìa 2. Nhặt chìa 3. Mở cửa, mở rương hai lần 4. Tới lối thoát | Cửa đóng khi chưa có chìa; chìa tự nhặt; rương chỉ mở một lần; tới lối thoát hoàn thành | Tự động | src/sim/sim.test.ts › cửa cần chìa; nhặt chìa tự động; rương mở một lần; tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng | TBD · Helen · chưa chạy |
| TC-CORE-08-1 | US-CORE-08 · CORE-01 | Chơi trọn vòng chỉ bằng bàn phím | Không dùng chuột | 1. Tạo nhân vật 2. Đi, đánh 3. Mở cửa 4. Vào Căn cứ mua đồ, mặc đồ 5. Chế tạo | Mọi thao tác làm được; không bước nào buộc dùng chuột | Tự động | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng; tests/e2e/base.spec.ts › E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim, xưởng chế tạo | TBD · Helen · chưa chạy |
| TC-CORE-09-1 | US-CORE-09 | Tạm dừng thật: thế giới và đồng hồ ngày đêm đứng yên | Đang trong mê cung có quái | 1. Bấm tạm dừng 2. Chờ 10 giây 3. Bấm tiếp tục | Quái không di chuyển, đồng hồ ngày đêm không chạy, máu không đổi | Tự động | tests/e2e/core.spec.ts › CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng | TBD · Helen · chưa chạy |
| TC-CORE-09-2 | US-CORE-09 | Ẩn app thì tự tạm dừng | Chơi trên điện thoại 667×375 | 1. Chuyển sang app khác rồi quay lại | Game đang ở trạng thái tạm dừng khi quay lại | Tự động | tests/e2e/mobile_shell.spec.ts › MOBILE · giữ màn hình sáng khi chơi, nhả khi tạm dừng/ẩn app | TBD · Helen · chưa chạy |
| TC-CORE-10-1 | US-CORE-10 | Bot chơi hết mọi màn trong sim | Nhân vật cấp đầu vùng | 1. Chạy bot trên từng màn với 3 seed | Mọi lần bot hoàn thành màn | Tự động | src/sim/bot.test.ts › hoàn thành với nhân vật cấp đầu vùng | TBD · Helen · chưa chạy |
| TC-CORE-10-2 | US-CORE-10 | Bot chơi hết màn trong trình duyệt | Bản dev | 1. Cho bot chơi forest_01 trong trình duyệt | Màn Hoàn thành hiện, thưởng được lưu | Tự động | tests/e2e/core.spec.ts › E3 · bot chơi hết forest_01 trong trình duyệt | TBD · Helen · chưa chạy |
| TC-CORE-11-1 | US-CORE-11 | Màn đầu Rừng Đom Đóm · Lối Vào chơi được trọn | Nhân vật mới | 1. Vào Hành trình, chọn Rừng Đom Đóm · Lối Vào 2. Chơi từ đầu đến lối thoát | Hoàn thành màn, thấy bảng Hoàn thành | Tự động | tests/e2e/core.spec.ts › E3 · bot chơi hết forest_01 trong trình duyệt | TBD · Helen · chưa chạy |
| TC-CORE-11-2 | US-CORE-11 | Bé 5–10 tuổi tự chơi hiểu màn đầu | Máy điện thoại ngang 667×375, bé chưa từng chơi | 1. Đưa máy cho bé 2. Quan sát 5 phút không nhắc | Bé đi, đánh, mở cửa được; ghi lại điểm bé bị kẹt | Thủ công | — | TBD · Helen · chưa chạy |
| TC-CORE-12-1 | US-CORE-12 | Bảng Hoàn thành cuối màn hiện thưởng đã nhận | Vừa tới lối thoát | 1. Hoàn thành màn 2. Đọc bảng | Bảng hiện EXP, vàng, đồ đã nhận khớp sổ | Tự động | tests/e2e/core.spec.ts › E3 · bot chơi hết forest_01 trong trình duyệt | TBD · Helen · chưa chạy |
| TC-CORE-13-1 | US-CORE-13 | Hướng dẫn hiện đúng lúc, tạm dừng, Enter đóng | Nhân vật mới | 1. Gặp tình huống kích hoạt hướng dẫn 2. Bấm Enter 3. Gặp lại tình huống | Hiện, game tạm dừng, Enter đóng, không hiện lại | Tự động | tests/e2e/core.spec.ts › E14 · hướng dẫn theo tình huống; src/app/coach.test.ts › đi → đánh → balo → E, ghi nhớ khi xong | TBD · Helen · chưa chạy |
| TC-CORE-13-2 | US-CORE-13 | Bước kỹ năng chỉ khi đã mở khóa; bỏ qua được | — | 1. Chạy chuỗi bước hướng dẫn khi chưa có kỹ năng 2. Bấm bỏ qua | Không có bước kỹ năng; bỏ qua được ghi nhớ; ❓ vẫn chạy lại | Tự động | src/app/coach.test.ts › nextStep bỏ bước kỹ năng khi chưa mở khóa; src/app/coach.test.ts › bỏ qua luôn được và được ghi nhớ | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- US-CORE-04, US-CORE-07 trạng thái Dở nên chưa viết TC. Ca "bé tự chơi" (CORE-11-2) cần bé 5–10 tuổi và phụ huynh đồng ý.
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm CORE (P2c) | Helen (QT-1) |
