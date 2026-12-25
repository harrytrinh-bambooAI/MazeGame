# TC · VIS · Ngày đêm và tầm nhìn
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-VIS-01-1 | US-VIS-01 · DAY-01 | Chu kỳ ngày 5 phút, đêm 5 phút | Đang trong mê cung | 1. Chạy đủ một chu kỳ | Ngày 300 s, đêm 300 s; đồng hồ dừng khi tạm dừng | Tự động | src/sim/vision.test.ts › ngày 5 phút, đêm 5 phút; co dần đầu đêm | TBD · Helen · chưa chạy |
| TC-VIS-01-2 | US-VIS-01 | Làng không có ngày đêm | Đang ở làng | 1. Chờ hơn 10 phút | Luôn ban ngày, không co tầm nhìn | Tự động | src/sim/vision.test.ts › làng không có ngày đêm | TBD · Helen · chưa chạy |
| TC-VIS-02-1 | US-VIS-02 · DAY-01 | Tầm nhìn co dần đầu đêm, không giật, không dưới tối thiểu | — | 1. Đo bán kính nhìn mỗi giây từ chiều sang đêm 2. Đo lúc sáng | Bán kính giảm đều, thay đổi ≤ 0,5 ô/giây; không dưới mức tối thiểu 4 ô; tăng đều khi sáng | Tự động | src/sim/safeNight.test.ts › bán kính nhìn giảm đều (không tăng) suốt đầu đêm; src/sim/safeNight.test.ts › bước đổi bán kính mỗi giây ≤ 0,5 ô; src/sim/vision.test.ts › tầm nhìn ban đêm không dưới mức tối thiểu | TBD · Helen · chưa chạy |
| TC-VIS-02-2 | US-VIS-02 | Có báo trước khi trời tối | Máy 932×430, đang chơi lúc chiều | 1. Đợi tới cuối ngày | Thấy dấu hiệu báo trước trước khi tầm nhìn co | Thủ công | — | TBD · Helen · chưa chạy |
| TC-VIS-03-1 | US-VIS-03 | Tường che tầm nhìn | — | 1. Đứng cạnh tường dày 2. Kiểm ô thấy được phía sau | Không thấy phòng bên kia tường; thấy chính bức tường; bản đồ đã khám phá lưu/khôi phục được | Tự động | src/sim/vision.test.ts › tường che: không thấy phòng bên kia tường; src/sim/sim.test.ts › tầm nhìn bị tường chặn | TBD · Helen · chưa chạy |
| TC-VIS-03-2 | US-VIS-03 | Vòng sáng đối xứng, tâm là vị trí thật anh hùng | — | 1. Đứng giữa phòng trống 2. Bước qua mép ô | Vòng sáng đối xứng, không tụt lại ở mép ô | Tự động | src/sim/vision.test.ts › vòng sáng đối xứng quanh anh hùng giữa phòng trống; src/sim/vision.test.ts › tâm vòng sáng là vị trí thật của anh hùng | TBD · Helen · chưa chạy |
| TC-VIS-04-1 | US-VIS-04 | Vùng tối đêm có mặt nạ sáng mềm | Máy 932×430, ban đêm | 1. Vào mê cung lúc đêm 2. Chụp ảnh | Vùng gần sáng, xa tối dần mềm; ảnh khớp mẫu mỗi vùng × 4 pha | Tự động | tests/e2e/vision_visual.spec.ts › phòng / hành lang / góc tường × 4 pha | TBD · Helen · chưa chạy |
| TC-VIS-04-2 | US-VIS-04 | Quái ngoài tầm nhìn không hiện | Ban đêm, quái ngoài vòng sáng | 1. Nhìn quái ngoài vòng sáng 2. Lại gần | Quái ẩn khi ngoài tầm, hiện khi vào tầm; khớp với mô phỏng | Tự động | tests/e2e/vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn; src/sim/safeNight.test.ts › quái ngoài vùng sáng đêm bị ẩn khỏi tầm nhìn | TBD · Helen · chưa chạy |

## Giả định
- Nguồn: US-BACKLOG.md (US trạng thái Xong), Input §21.1, tên ca test lấy bằng grep ở nhánh này (2026-12-13). Độ tin cậy: cao với tên ca, trung bình với kết quả mong đợi suy từ tên ca.
- US-VIS-05/06/07 trạng thái Dở nên chưa viết TC. Mã DAY-01 chia cho VIS-01 (chu kỳ) và VIS-02 (tầm nhìn tối thiểu).
- Chưa chạy lại test ở pha này; cột Kết quả gần nhất do Tester cập nhật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm VIS (P2c) | Helen (QT-1) |
