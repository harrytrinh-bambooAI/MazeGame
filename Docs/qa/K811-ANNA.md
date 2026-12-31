# K-251231-811 · 4 bộ e2e còn nợ sau K-778 (MazeGame 0.9.7)

Phiên bản: v1.00 · 2027-01-01 · (Tester) Anna (QT-2)
Bản kiểm: origin/release/0.9.7 = 89bec1c0. Đối chiếu: tag v0.9.6 = 49a957c2.
Máy: Chromium, cổng 5382, --workers=1, tải máy 46–224 trong suốt lượt.

## Kết luận
81/83 ca đạt, 2 ca đỏ, 0 bỏ qua. Không thấy lỗi mới của 0.9.7 trong 4 bộ này. Có 1 lỗi thật **đã có sẵn từ v0.9.6** (BUG-K811-01). Ca đỏ còn lại do tải máy.

| Bộ | Số ca | Lần đầu | Cuối (sau chạy riêng) | Đỏ | Bỏ qua |
|---|---|---|---|---|---|
| class_kit_run_* (3 tệp) | 59 | 59 đạt | 59 đạt | 0 | 0 |
| will71 | 4 | 4 đạt | 4 đạt | 0 | 0 |
| skill_vfx_lot2 | 4 | 1 đạt | 4 đạt | 0 | 0 |
| ui_high_hotfix | 16 | 12 đạt | 14 đạt | 2 | 0 |

## Từng ca đỏ
| Ca | Nguyên nhân | Bằng chứng |
|---|---|---|
| vfx Hộ vệ, Pháp sư, Xạ thủ | Do tải | Đỏ vì chờ giờ mô phỏng quá 30 s / ca quá 90 s. Chạy riêng: Hộ vệ, Xạ thủ đạt; Pháp sư đỏ thêm 1 lần (v0.9.6 cũng đỏ y hệt), rồi đạt 2 lần |
| UR-01/02/03 · 932 | Do tải | Quá 90 s (2 lần). Đạt với `--timeout=300000` |
| UR-13 · 932 | Do tải, test mong manh | Đỏ 2 lần, đạt 1 lần lúc tải thấp hơn. v0.9.6 cũng đỏ |
| UR-13 · 667 (**còn đỏ**) | Do tải, test mong manh | Toast tự tắt sau 3200 ms, còn trace cho thấy test đếm toast ở mốc +4,2 đến +4,9 s (chụp ảnh mất 1,6–2 s). Ca đo riêng cùng các bước: có đúng 1 toast hiện ở mốc 1,2–1,4 s trên cả 0.9.7 và v0.9.6. Chưa có lần đạt nào ở khổ 667 trên 0.9.7; v0.9.6 đạt 1/1 |
| UR-01/02/03 · 667 (**còn đỏ**) | **Lỗi thật, có sẵn** | BUG-K811-01. Đỏ ở khẳng định "bảng chỉ số thấy đủ": lệch 18,39 px và 3,39 px |

## BUG-K811-01 · Khổ 667×375: hàng chỉ số thứ ba của món đồ bị dải nút che · mức Trung
- **Tái hiện:** khổ 667×375 → mở Balo → chọn món có 5 chỉ số, hoặc 4 chỉ số mà số so sánh làm xuống dòng (đang mặc món khác cùng ô). Gặp ở Găng Rêu Sáng, Kiếm Rêu Sáng, Găng Lõi Rêu, Pháo Tia Đom Đóm.
- **Mong đợi:** thấy đủ chỉ số khi chưa cuộn (yêu cầu của UR-01 / BUG-R3-02).
- **Thực tế:** hàng cuối (thường là Mana) nằm dưới nút "Mặc vào / Khóa": che 1,39 px đến 18,39 px; mức nặng nhất mất cả dòng.
- **Có sẵn:** đo 40 món trên v0.9.6 thấy 6 món bị che (18,39 / 16,39 × 4 / 1,39 px). Mã `base.tsx` phần khung đồ và CSS khung đồ không đổi giữa v0.9.6 và 89bec1c0. Lượt đo 40 món trên 0.9.7 không gặp món bị che vì đồ rơi ngẫu nhiên (tối đa 4 chỉ số); ca e2e trên 0.9.7 thì gặp.
- **Ảnh:** `k811/ur01-667-v097-hang-mana-bi-che.jpg` (0.9.7), `k811/ur01-667-v096-mana-bi-che-hoan-toan.png` (v0.9.6).

## Chưa kiểm
- Chưa thử cuộn khung đồ xem hàng bị che có đọc được không.
- Chưa thử trên thiết bị thật.
- Ca UR-01 chính thức trên v0.9.6 đạt 2/2 (đồ ngẫu nhiên không trúng món nhiều dòng); kết luận "có sẵn" dựa trên lượt đo 40 món.

## Đề xuất cho chủ test (không tự sửa)
- UR-13: đếm toast trước khi chụp ảnh.
- UR-01: cố định món đồ nhiều chỉ số thay vì đồ rơi ngẫu nhiên.

## Lịch sử
- v1.00 · 2027-01-01 · bản đầu · Anna.
