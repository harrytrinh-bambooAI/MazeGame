# Bảng đo cỗ máy Lối · AC-091-6-8

Phiên bản: v1.00 · 2026-12-29 · Will (Dev FE) · thẻ B-K-251229-328

Mọi số là [tạm]. CHỈ ĐO, không chỉnh `engines.json`. Dữ liệu thô: `bench-engine.json`. Chạy lại: `node tools/bench-engine.mjs`.

## Cách đo

- Sim headless tất định (`World`), bé nghề của Lối với đồ tham chiếu `referenceHeroStats/Gear` đúng cấp; 5 quái thường (Sói Thép Rêu) cùng cấp quanh bé, chết thì thế con mới; bé đuổi quái gần nhất, đánh thường mỗi 0,5 s, không dùng chiêu; bé không ngã (godMode) để đủ 60 s.
- Mỗi ô: trung bình 5 seed (b1, b2, b3, b4, b5). DPS = tổng sát thương báo bởi `enemyHit` (gồm đòn cỗ máy) ÷ giây.
- **Chỉ số 100** = cùng bé, cấp, đồ, seed nhưng KHÔNG có Lối. Chỉ số = DPS có Lối ÷ DPS không Lối × 100 (min–max là chỉ số từng seed).
- Tầng theo cấp: 1→T0, 10→T1, 20→T2, 30→T3, 40→T4; cấp 35 đo hai dòng: T4 mở sớm (⭐4) và T3 (⭐0). Chiêu lớn T4 (phím K) không dùng, chỉ đo phần cỗ máy bị động.
- Khiên Dày Lên chỉ nổ khi bé chặn (bé Hộ vệ cầm khiên, không đang đánh, đòn trực diện): có quái đánh vào bé, cột "chặn" là số lần chặn / 60 s.

## Bảng chỉ số

| Lối | Cấp | Tầng · ⭐ | DPS tắt | DPS bật | **Chỉ số** | min–max | Khuôn mẫu | Kết luận | % sát thương từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s | Đòn thường / quái chết |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Khiên Dày Lên | 1 | T0 · ⭐0 | 34.3 | 42.1 | **123** | 119–127 | ≈ 90 | **LỆCH** | 3% | 8 | 8.2 | 2.0 |
| Khiên Dày Lên | 10 | T1 · ⭐0 | 102.4 | 109.3 | **107** | 91–119 | < 100 | **LỆCH** | 3% | 4 | 7.0 | 3.1 |
| Khiên Dày Lên | 20 | T2 · ⭐0 | 168.6 | 172.5 | **102** | 88–119 | ≈ 100 | khớp | 3% | 3 | 5.6 | 3.1 |
| Khiên Dày Lên | 30 | T3 · ⭐0 | 325.7 | 331.1 | **102** | 99–104 | > 100 | khớp | 4% | 3 | 5.8 | 3.0 |
| Khiên Dày Lên | 35 | T4 · ⭐4 | 359.9 | 401.7 | **112** | 100–129 | ≥ 400 | **LỆCH** | 6% | 3 | 6.4 | 3.1 |
| Khiên Dày Lên | 35 | T3 · ⭐0 | 359.9 | 382.1 | **106** | 100–118 | ≥ 400 | **LỆCH** | 3% | 2 | 6.2 | 3.1 |
| Khiên Dày Lên | 40 | T4 · ⭐0 | 407.9 | 435.9 | **107** | 104–110 | ≥ 400 | **LỆCH** | 5% | 2 | 7.2 | 3.1 |
| Sét Nhảy | 1 | T0 · ⭐0 | 28.1 | 55.2 | **196** | 177–208 | ≈ 90 | **LỆCH** | 47% | 87 | 0.0 | 2.0 |
| Sét Nhảy | 10 | T1 · ⭐0 | 79.8 | 232.9 | **292** | 248–324 | < 100 | **LỆCH** | 64% | 149 | 0.0 | 2.8 |
| Sét Nhảy | 20 | T2 · ⭐0 | 137.9 | 619.8 | **450** | 430–469 | ≈ 100 | **LỆCH** | 77% | 231 | 0.0 | 3.2 |
| Sét Nhảy | 30 | T3 · ⭐0 | 194.5 | 1454.5 | **748** | 660–809 | > 100 | khớp | 86% | 302 | 0.0 | 3.1 |
| Sét Nhảy | 35 | T4 · ⭐4 | 224.8 | 2839.4 | **1263** | 1188–1326 | ≥ 400 | khớp | 92% | 360 | 0.0 | 3.2 |
| Sét Nhảy | 35 | T3 · ⭐0 | 224.8 | 1669.4 | **743** | 704–808 | ≥ 400 | khớp | 86% | 311 | 0.0 | 3.2 |
| Sét Nhảy | 40 | T4 · ⭐0 | 247.1 | 2512.1 | **1016** | 920–1084 | ≥ 400 | khớp | 91% | 308 | 0.0 | 3.1 |
| Dấu Chồng | 1 | T0 · ⭐0 | 38.9 | 38.9 | **100** | 100–100 | ≈ 90 | khớp | 0% | 0 | 0.0 | 2.0 |
| Dấu Chồng | 10 | T1 · ⭐0 | 113.3 | 113.3 | **100** | 100–100 | < 100 | **LỆCH** | 0% | 0 | 0.0 | 2.0 |
| Dấu Chồng | 20 | T2 · ⭐0 | 171.3 | 171.3 | **100** | 100–100 | ≈ 100 | khớp | 0% | 0 | 0.0 | 2.0 |
| Dấu Chồng | 30 | T3 · ⭐0 | 231.3 | 231.3 | **100** | 100–100 | > 100 | **LỆCH** | 0% | 0 | 0.0 | 2.0 |
| Dấu Chồng | 35 | T4 · ⭐4 | 273.8 | 273.8 | **100** | 100–100 | ≥ 400 | **LỆCH** | 0% | 0 | 0.0 | 2.1 |
| Dấu Chồng | 35 | T3 · ⭐0 | 273.8 | 273.8 | **100** | 100–100 | ≥ 400 | **LỆCH** | 0% | 0 | 0.0 | 2.1 |
| Dấu Chồng | 40 | T4 · ⭐0 | 284.9 | 284.9 | **100** | 100–100 | ≥ 400 | **LỆCH** | 0% | 0 | 0.0 | 2.4 |

Ô lệch khuôn mẫu: 13 / 21.

- Khiên Dày Lên cấp 1 (T0, ⭐0): chỉ số 123, mong đợi ≈ 90.
- Khiên Dày Lên cấp 10 (T1, ⭐0): chỉ số 107, mong đợi < 100.
- Khiên Dày Lên cấp 35 (T4, ⭐4): chỉ số 112, mong đợi ≥ 400.
- Khiên Dày Lên cấp 35 (T3, ⭐0): chỉ số 106, mong đợi ≥ 400.
- Khiên Dày Lên cấp 40 (T4, ⭐0): chỉ số 107, mong đợi ≥ 400.
- Sét Nhảy cấp 1 (T0, ⭐0): chỉ số 196, mong đợi ≈ 90.
- Sét Nhảy cấp 10 (T1, ⭐0): chỉ số 292, mong đợi < 100.
- Sét Nhảy cấp 20 (T2, ⭐0): chỉ số 450, mong đợi ≈ 100.
- Dấu Chồng cấp 10 (T1, ⭐0): chỉ số 100, mong đợi < 100.
- Dấu Chồng cấp 30 (T3, ⭐0): chỉ số 100, mong đợi > 100.
- Dấu Chồng cấp 35 (T4, ⭐4): chỉ số 100, mong đợi ≥ 400.
- Dấu Chồng cấp 35 (T3, ⭐0): chỉ số 100, mong đợi ≥ 400.
- Dấu Chồng cấp 40 (T4, ⭐0): chỉ số 100, mong đợi ≥ 400.

## Đơn mục tiêu theo ⭐ (cấp 40, T4, một quái máu rất lớn)

| Lối | ⭐ | Sát thương mỗi đòn thường | DPS tổng (gồm cỗ máy) | % từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s |
|---|---|---|---|---|---|---|
| Khiên Dày Lên | 0 | 163.00 | 132.9 | 41% | 5 | 30.0 |
| Khiên Dày Lên | 5 | 163.00 | 132.9 | 41% | 5 | 30.0 |
| Sét Nhảy | 0 | 153.90 | 77.0 | 0% | 0 | 0.0 |
| Sét Nhảy | 5 | 153.90 | 77.0 | 0% | 0 | 0.0 |
| Dấu Chồng | 0 | 190.62 | 133.0 | 28% | 5 | 0.0 |
| Dấu Chồng | 5 | 190.62 | 133.0 | 28% | 5 | 0.0 |

Sát thương mỗi đòn thường giữa ⭐0 và ⭐5: giống từng bit ở cả 3 Lối (khớp AC: ⭐ không tăng sát thương đơn).

## Lịch sử

- v1.00 · 2026-12-29 · tạo bằng `tools/bench-engine.mjs` · Will (Dev FE)
