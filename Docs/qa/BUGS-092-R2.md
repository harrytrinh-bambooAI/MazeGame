# Bug · TC-092 R2 · Helen (QT-1)
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen · thẻ K-251229-380 · bản thử `origin/release/0.9.2` 4e48ef98

Không mở bug mới ở R2. Trạng thái bug R1 phần Helen / Tiara:
| ID | Trạng thái | Bằng chứng |
|---|---|---|
| BUG-092-H-01 (⭐1 Phép Kích Phép ~100 phút) | Đạt lại (Pass*): Phép T1 8,5 phút; T0 = 0 là giới hạn đã biết | `ev/star.json` |
| BUG-092-H-02 (Dấu Chồng 17 ms/tick) | **Đóng: không phải lỗi** (probe để xác tích tụ trong `w.enemies`); đo lại 0,082 ms/tick | `ev/x7.log` |
| BUG-092-H-03 / T-02 (chữ Lối bị cắt) | Đã sửa: `talent_tab` 56/56 | `ev/x22_b2.log` |
| BUG-092-T-01 (số nổi chồng) | Đã sửa: 0 cặp ≥ 25% | `ev/b3.log` |
| BUG-092-T-03 (sảnh 6 đè nút) | Đã sửa (phần `lobby_overlap` 4/4); Tiara verify nốt `tiara_p6` | `ev/b3.log` |

## Lịch sử
- v1.00 · 2026-12-29 · tạo · (Tester) Helen, K-251229-380
