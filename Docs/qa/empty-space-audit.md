# Rà khoảng trống giao diện (chưa sửa)
Phiên bản: v1.01 · 2026-12-27 · Tommy (Dev FE) · thẻ K-251227-193

Nguồn: `tests/e2e/empty_space_audit.spec.ts` (cổng 5261), ảnh khoanh đỏ + số đo ở `Docs/qa/empty-space/` (`<màn>-<w>x<h>.png`, `results-<w>x<h>.json`). Cách đo: ô 8 px, tìm hình chữ nhật trống lớn nhất trong khung panel; vượt ngưỡng nếu rộng ≥ 25% panel (cao ≥ 60 px) hoặc ≥ 200×150 px. Ô có chữ, icon, nút, khung viền/nền (thẻ) tính là "có nội dung".

Giới hạn (nói thẳng): (1) ảnh 1920×1080 của Trạm NPC (08) và Phụ huynh (10) chưa chuyển màn đúng ở lần chạy 1920 nên bỏ; 667 và 932 đã đúng. (2) Mê cung HUD, làng (HUD), Hành trình, Trợ giúp, Cửa hàng đo ra nhỏ hoặc 0 do khung đo là toàn màn: cần soát mắt thay số. (3) Chưa chụp: sảnh chơi chung, kho chiêu/kit vault, bảng nhân vật, Huy hiệu (tab "Bộ sưu tập" đã có), cẩm nang; cần dữ liệu/mạng riêng. (4) Phép đo là gợi ý; ưu tiên dựa trên ảnh + số.

| # | Màn · cỡ | Vùng trống (số đo) | Đề xuất | Giờ | Ưu tiên |
|---|---|---|---|---|---|
| 1 | Xưởng Rèn khi chưa mở (07-craft) · cả 3 cỡ | 647×72 (667), 256×360 (932, cao 100%), 1244×400 (1920) | Màn khóa chỉ có 4 bóng + 1 dòng: thêm hình minh hoạ búa/đe + 3 icon công thức sắp mở (icon sẵn có `icons_items`) | 2 | Cao |
| 2 | Bộ sưu tập (07-collection) · 667/932/1920 | 647×88 (667), 912×136 (932), 424×976 (1920) | Dải cuối còn trống: thêm thanh tiến độ sưu tập + biểu tượng các nhóm Tem/Kỷ vật/Pet/Làng (bố cục lại thành 4 ô đều) | 3 | Cao |
| 3 | Tab Đồng hành (07-pet) sau đợt này | 368×104 (667), 520×152 (932), 1244×464 (1920): dưới lưới 4 pet và dưới hình xem trước | 1920: cho lưới + khung giữa dãn đầy; 932: đưa 4 thẻ pet thành cột dọc để hình xem trước cao hơn | 2 | Trung bình |
| 4 | Balo (07-bag, bag-doll) · 667/932/1920 | 344×152 (667), 336×208 (932), 960×648 (1920) | 1920: panel nên co theo nội dung hoặc phóng hình búp bê lớn hơn + chỉ số; 667/932: cột chỉ số dưới búp bê | 3 | Trung bình |
| 5 | Cửa hàng (07-shop) · 1920 | 400×904 (cột phải gần trống) | Thêm hình NPC bán hàng + gợi ý "hàng đổi mỗi ngày" (sprite NPC sẵn có) | 2 | Trung bình |
| 6 | Tạm dừng (03) · 3 cỡ | 224×168 (667/932), 224×160 (1920) | Thẻ nút xếp dọc còn 2 bên trống: thêm hình nhân vật + pet đang đi cùng (sprite sẵn có) bên cạnh nút | 1,5 | Trung bình |
| 7 | Đăng ký (01) · 3 cỡ | 280×88 (667), 456×88 (932), 440×216 (1920) | Chèn hình 3 nhân vật Bơ/Sữa/Kem chạy anim phía dưới thẻ nghề | 1,5 | Thấp |
| 8 | Màn thắng (11) · 3 cỡ | 416×72 (667/932), 464×72 (1920) | Dải trên/dưới thẻ Ba Đom Đóm: thêm hình nhân vật ăn mừng (clip sẵn có) | 1 | Thấp |
| 9 | Cài đặt (06) · 667/1920 | 328×80 (667), 200×616 (1920, cột phải) | 1920: giới hạn bề ngang panel hoặc thêm hình minh hoạ cho nhóm âm thanh/chuyển động | 1 | Thấp |
| 10 | Trạm NPC (08) · 667/932 | 224×64 (667), 392×64 (932) | Hình NPC lớn hơn bên trái lời thoại | 1 | Thấp |

Tổng ước: ~18 giờ cho cả 10 mục; làm 1–2 (5 giờ) trước vì trẻ chưa biết đọc cần hình thay chữ ở màn khóa/sưu tập.

## Đo lại sau K-251227-203 (v1.01)
Ô trống lớn nhất (rộng×cao px), trước → sau; ảnh sau ở `Docs/qa/empty-space-sau/`, ảnh so sánh ở `Docs/qa/blank-fix/`.
| Màn | 667×375 | 932×430 | 1920×1080 |
|---|---|---|---|
| Xưởng chưa mở | 647×72 → 120×305 | 256×360 → 256×360 | 1244×400 → 1244×376 |
| Bộ sưu tập | 647×88 → 376×24 | 912×136 → 912×56 | 424×976 → 712×440 |
| Đồng hành | 368×104 → 368×104 | 520×152 → 368×112 | 1244×464 → 1244×248 |
Nhận xét thẳng: Bộ sưu tập và Đồng hành giảm rõ. Xưởng chưa mở chỉ hết dải trống dọc; nội dung nằm giữa nên hai bên trái/phải vẫn trống (ô trống đo được giờ là dải bên), chưa coi là xong hẳn nếu Harry muốn lấp cả hai bên.

Lịch sử: v1.01 · 2026-12-27 · thêm bảng đo lại sau K-251227-203 · Tommy ‖ v1.00 · 2026-12-27 · tạo mới · Tommy
