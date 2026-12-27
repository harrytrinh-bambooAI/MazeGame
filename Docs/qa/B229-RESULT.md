Phiên bản: v1.00 · 2026-12-27
# B229 · MM-217 "bình máu hiện vòng hồi chiêu 30 s" chập chờn (Tiara, K-251227-229)

Mã đã chạy: tag v0.7.9 (f9224f0c). Không có thay đổi src/tests giữa v0.7.9 và release/0.7.9 fce77c43 của Ben (git diff rỗng). Cổng PW_PORT=5289, `--workers=1`.

| # | Lệnh | Điều kiện máy | Kết quả |
|---|---|---|---|
| 1 | ca "bình máu" riêng, repeat 5 (2 khung hình = 10 lượt) | load ~23 | 10/10 xanh |
| 2 | ca "bình máu" riêng, repeat 6 (12 lượt) + 24 vòng đốt CPU | load tăng tới ~71 | 12/12 xanh |
| 3 | cả spec monster_mechanics, repeat 2 (16 lượt) | load ~75-80 | 16/16 xanh |

| Giả thuyết | Kết luận | Bằng chứng |
|---|---|---|
| (a) spec phụ thuộc giờ/thứ tự | Không tái hiện: chạy riêng và chạy đủ đều xanh; ca dựng game mới (browser.newContext) nên không phụ thuộc ca trước | bảng trên |
| (b) lỗi game khi vào thẳng ca | Không tái hiện; không có lỗi cần Dev sửa. Đã đọc mã: MazeScene.drinkPotionNow đặt potionReadyAt đúng, TouchControls.setPotionCd bật lớp `cooling` | ảnh Docs/qa/b229/potion-cooldown-667x375.png, potion-cooldown-1920x1080.png |
| (c) môi trường | Khả năng cao nhất (TẠM · tin cậy trung bình): lượt đỏ của Ben là máy ~30 tải + dev server vite lần đầu (optimizer) chậm; không có log đỏ của Ben để đối chiếu | cần Ben gửi log/trace nếu tái diễn |

Điểm yếu tiềm tàng (chưa chứng minh, KHÔNG sửa): nút bình chỉ nổ khi nhấc ngón trong 900 ms (TouchControls.tap, `quick`); nếu `potion.tap()` bị trễ >900 ms vì máy nghẽn thì không uống, ca hết hạn 8 s ở `cooling`. Nếu Ben còn gặp đỏ, đề xuất Dev/QC thêm thử lại tap trong spec (chờ theo trạng thái `cooling`), việc này cần log đỏ thật.

Không sửa spec, không sửa src, không tạo lại golden.

## Lịch sử
- v1.00 · 2026-12-27 · bảng kết luận B229 · Tiara
