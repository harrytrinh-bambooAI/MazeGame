# Bảng đo cỗ máy Lối · AC-091-6-8

Phiên bản: v1.02 · 2026-12-29 · Ben (Tech Lead) · thẻ B-K-251229-335 (v1.01 Ben B-K-251229-329, v1.00 Will B-K-251229-328)

Mọi số là [tạm]. Công cụ CHỈ ĐO; số trong `engines.json` chỉnh tay ở B-K-251229-329 và B-K-251229-335. Dữ liệu thô: `bench-engine.json` (v1.00: `bench-engine.v1.00.json`, v1.01: `bench-engine.v1.01.json`). Chạy lại: `node tools/bench-engine.mjs`.

## Cách đo

- Sim headless tất định (`World`), bé nghề của Lối với đồ tham chiếu `referenceHeroStats/Gear` đúng cấp; 5 quái thường (Sói Thép Rêu) cùng cấp quanh bé, chết thì thế con mới; bé đuổi quái gần nhất, đánh thường mỗi 0,5 s, không dùng chiêu; bé không ngã (godMode) để đủ 60 s.
- Mỗi ô: trung bình 5 seed (b1, b2, b3, b4, b5). DPS = tổng sát thương báo bởi `enemyHit` (gồm đòn cỗ máy) ÷ giây; số này tính cả phần dư khi quái đã hết máu (overkill), nên chỉ số rất cao ở T3–T4 là trần trên, không phải tốc độ hạ quái.
- **Chỉ số 100** = cùng bé, cấp, đồ, seed nhưng KHÔNG có Lối. Chỉ số = DPS có Lối ÷ DPS không Lối × 100 (min–max là chỉ số từng seed).
- Tầng theo cấp: 1→T0, 10→T1, 20→T2, 30→T3, 40→T4; cấp 35 đo hai dòng: T4 mở sớm (⭐4) và T3 (⭐0). Chiêu lớn T4 (phím K) không dùng, chỉ đo phần cỗ máy bị động.
- Dòng cấp 35 T3 ⭐0 (chưa mở T4 sớm) xét theo khuôn T3 (> 100), không theo ≥ 400: kế hoạch §0.3 đặt mốc ≥ 400 cho T4 ("Cấp 35–40 · T4 · 3đ"), T3 là 140. Theo luật cũ (≥ 400) thì dòng này thêm 2 ô lệch (Khiên, Dấu Chồng).
- Khiên Dày Lên chỉ nổ khi bé chặn (bé Hộ vệ cầm khiên, không đang đánh, đòn trực diện): có quái đánh vào bé, cột "chặn" là số lần chặn / 60 s.

## Bảng chỉ số

| Lối | Cấp | Tầng · ⭐ | DPS tắt | DPS bật | **Chỉ số** | min–max | Khuôn mẫu | Kết luận | % sát thương từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s | Đòn thường / quái chết |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Khiên Dày Lên | 1 | T0 · ⭐0 | 34.3 | 34.3 | **100** | 100–100 | ≈ 90 | khớp | 0% | 0 | 8.2 | 2.0 |
| Khiên Dày Lên | 10 | T1 · ⭐0 | 102.4 | 109.3 | **107** | 91–119 | < 100 | **LỆCH** | 3% | 4 | 7.0 | 3.1 |
| Khiên Dày Lên | 20 | T2 · ⭐0 | 168.6 | 184.2 | **109** | 99–134 | ≈ 100 | khớp | 5% | 4 | 6.0 | 3.1 |
| Khiên Dày Lên | 30 | T3 · ⭐0 | 325.7 | 414.0 | **127** | 106–160 | > 100 | khớp | 20% | 13 | 7.2 | 3.0 |
| Khiên Dày Lên | 35 | T4 · ⭐4 | 359.9 | 441.0 | **123** | 104–138 | ≥ 400 | **LỆCH** | 20% | 11 | 6.4 | 3.1 |
| Khiên Dày Lên | 35 | T3 · ⭐0 | 359.9 | 441.6 | **123** | 104–140 | > 100 | khớp | 19% | 11 | 6.0 | 3.1 |
| Khiên Dày Lên | 40 | T4 · ⭐0 | 407.9 | 455.2 | **112** | 106–119 | ≥ 400 | **LỆCH** | 17% | 9 | 5.0 | 3.1 |
| Sét Nhảy | 1 | T0 · ⭐0 | 28.1 | 27.5 | **98** | 94–101 | ≈ 90 | khớp | 4% | 59 | 0.0 | 2.0 |
| Sét Nhảy | 10 | T1 · ⭐0 | 79.8 | 79.1 | **99** | 94–102 | < 100 | khớp | 1% | 53 | 0.0 | 2.8 |
| Sét Nhảy | 20 | T2 · ⭐0 | 137.9 | 134.3 | **97** | 86–108 | ≈ 100 | khớp | 5% | 71 | 0.0 | 3.2 |
| Sét Nhảy | 30 | T3 · ⭐0 | 194.5 | 1454.5 | **748** | 660–809 | > 100 | khớp | 86% | 302 | 0.0 | 3.1 |
| Sét Nhảy | 35 | T4 · ⭐4 | 224.8 | 1896.5 | **844** | 809–918 | ≥ 400 | khớp | 88% | 347 | 0.0 | 3.2 |
| Sét Nhảy | 35 | T3 · ⭐0 | 224.8 | 1669.4 | **743** | 704–808 | > 100 | khớp | 86% | 311 | 0.0 | 3.2 |
| Sét Nhảy | 40 | T4 · ⭐0 | 247.1 | 1783.3 | **722** | 677–777 | ≥ 400 | khớp | 86% | 313 | 0.0 | 3.1 |
| Dấu Chồng | 1 | T0 · ⭐0 | 38.9 | 38.9 | **100** | 100–100 | ≈ 90 | khớp | 0% | 0 | 0.0 | 2.0 |
| Dấu Chồng | 10 | T1 · ⭐0 | 113.3 | 108.0 | **95** | 92–103 | < 100 | khớp | 6% | 110 | 0.0 | 2.0 |
| Dấu Chồng | 20 | T2 · ⭐0 | 171.3 | 185.5 | **108** | 100–119 | ≈ 100 | khớp | 6% | 121 | 0.0 | 2.0 |
| Dấu Chồng | 30 | T3 · ⭐0 | 231.3 | 432.8 | **187** | 166–204 | > 100 | khớp | 47% | 150 | 0.0 | 2.0 |
| Dấu Chồng | 35 | T4 · ⭐4 | 273.8 | 545.3 | **199** | 183–218 | ≥ 400 | **LỆCH** | 53% | 193 | 0.0 | 2.1 |
| Dấu Chồng | 35 | T3 · ⭐0 | 273.8 | 520.5 | **190** | 175–203 | > 100 | khớp | 48% | 166 | 0.0 | 2.1 |
| Dấu Chồng | 40 | T4 · ⭐0 | 284.9 | 527.2 | **185** | 173–200 | ≥ 400 | **LỆCH** | 47% | 156 | 0.0 | 2.4 |

Ô lệch khuôn mẫu: 5 / 21.

- Khiên Dày Lên cấp 10 (T1, ⭐0): chỉ số 107, mong đợi < 100. Lý do: Lối không có giá phải trả: chỉ số 100 = bé không Lối, mà mọi lần nổ khiên (dù rất nhỏ) đều làm quái khựng nên đòn thường tăng ~7–19%; tắt hẳn nổ thì đúng 100, không bao giờ < 100. Khuôn "< 100" so với bé đi rải, mà 0.9.1 mỗi nghề chỉ có 1 Lối nên chưa dựng được bé đi rải. 0.9.2: đo lại khi có Lối thứ 2 (bé đi rải thật).
- Khiên Dày Lên cấp 35 (T4, ⭐4): chỉ số 123, mong đợi ≥ 400. Lý do: Cỗ máy chỉ nổ khi bé chặn (6–10 lần / 60 s với quái thường). Đạt ≥ 400 cần ngưỡng 1 + nổ ~12× công: thử thì đạt 445–662 nhưng đơn mục tiêu (quái đánh liên tục, 30 lần chặn / 60 s) lên 1705 DPS, gấp ~13 lần bản hiện tại (133) và trái mốc đánh boss ~130 của kế hoạch §0.3. 0.9.2: cho khiên thêm lớp từ nguồn tỉ lệ số quái (vd. mỗi quái trong vùng), cần đổi cỗ máy.
- Khiên Dày Lên cấp 40 (T4, ⭐0): chỉ số 112, mong đợi ≥ 400. Lý do: Như cấp 35: chặn ít nên nổ ít; đẩy số lên để đạt ≥ 400 thì Khiên phá boss. Giữ T4 như v1.00 (đơn mục tiêu 133). 0.9.2: như trên.
- Dấu Chồng cấp 35 (T4, ⭐4): chỉ số 199, mong đợi ≥ 400.
- Dấu Chồng cấp 40 (T4, ⭐0): chỉ số 185, mong đợi ≥ 400.

Số đã chỉnh trong `engines.json` (B-K-251229-329): Khiên T0 cap 1 (lớp khiên, chưa nổ), T3 ngưỡng 2 · cap 2 · nổ 2,0×; Sét T0 1 nhảy · 0,02× (sét nhỏ, gần như không sát thương), T1 1 nhảy · tầm 1 ô · 0,02×, T2 2 nhảy · tầm 1,5 ô · 0,1×; Dấu Chồng T1–T4 ngưỡng 1 · cap 1 (quái thường chết sau 2–2,4 đòn nên ngưỡng ≥ 2 không bao giờ nổ), nổ 0,05 / 0,03 / 0,5 / 1,8×. Ô cấp 1–10 của Sét và cấp 10 của Dấu Chồng đạt ≤ 100 nhờ cỗ máy rất nhỏ (1–6% sát thương) và dao động sim; biên mỏng, đổi sim có thể lật.

Số đã chỉnh thêm (B-K-251229-335, O-5 TC-091 R2: tầng sau không được yếu hơn tầng trước): Khiên T2 ngưỡng 4 → 3, cap 4 → 3 (T2 = T1 nhưng nổ to hơn, vùng rộng hơn); Sét T0 tầm 2,0 → 1,2 ô, T1 tầm 1,0 → 1,3 ô (T2 giữ 1,5 ô); Dấu Chồng T0 nổ 0,6 → 0,05 (bằng T1, ngưỡng 2 nên kém T1), T2 nổ 0,03 → 0,05 (bằng T1), vùng nổ 2,0 → 2,1 ô. Không đổi T3, T4 (T4 khoá, t4Live=false).

## Tầng theo cấp (cùng cấp, T0 → T3, ⭐0)

Mỗi ô: **chỉ số** (sát thương cỗ máy tính bằng % DPS không Lối). Tầng sau không yếu hơn tầng trước khi (1) tham số trội: tầm / số nhảy / hệ số nổ / vùng nổ không giảm, ngưỡng nổ không tăng; (2) sát thương cỗ máy đo được không giảm. Chỉ số tổng dao động ±10 theo seed khi cỗ máy < 10% sát thương (một đòn cỗ máy làm lệch nhịp quái chết, quái thế chỗ), nên cột "chỉ số" chỉ để tham khảo: vd. Sét T0 tầm 1,0 ô đo 107 còn tầm 2,0 ô đo 96 ở cấp 1. T4 khoá (t4Live=false), không đo.

| Lối | Cấp | T0 | T1 | T2 | T3 | Cỗ máy tăng dần | Chỉ số tăng dần |
|---|---|---|---|---|---|---|---|
| Khiên Dày Lên | 1 | 100 (0.0) | 125 (6.7) | 127 (9.1) | 156 (34.7) | có | có |
| Khiên Dày Lên | 10 | 100 (0.0) | 107 (2.9) | 118 (5.1) | 122 (18.3) | có | có |
| Khiên Dày Lên | 20 | 100 (0.0) | 101 (2.2) | 109 (5.0) | 124 (14.9) | có | có |
| Khiên Dày Lên | 30 | 100 (0.0) | 106 (4.2) | 110 (5.2) | 127 (25.0) | có | có |
| Khiên Dày Lên | 35 | 100 (0.0) | 102 (4.6) | 109 (7.1) | 123 (22.9) | có | có |
| Khiên Dày Lên | 40 | 100 (0.0) | 116 (6.0) | 126 (14.6) | 112 (18.9) | có | không (dao động) |
| Sét Nhảy | 1 | 98 (3.5) | 98 (3.9) | 101 (11.1) | 765 (665.6) | có | có |
| Sét Nhảy | 10 | 99 (1.1) | 99 (1.1) | 108 (7.5) | 765 (660.3) | có | có |
| Sét Nhảy | 20 | 90 (0.9) | 89 (1.0) | 97 (5.2) | 685 (587.2) | có | không (dao động) |
| Sét Nhảy | 30 | 106 (1.2) | 107 (1.3) | 105 (6.3) | 748 (644.5) | có | không (dao động) |
| Sét Nhảy | 35 | 96 (0.9) | 93 (1.0) | 101 (6.7) | 743 (642.4) | có | không (dao động) |
| Sét Nhảy | 40 | 91 (1.0) | 85 (1.0) | 92 (6.1) | 722 (619.4) | có | không (dao động) |
| Dấu Chồng | 1 | 100 (0.0) | 99 (5.0) | 99 (5.8) | 166 (71.8) | có | không (dao động) |
| Dấu Chồng | 10 | 100 (0.0) | 95 (5.6) | 99 (5.7) | 174 (82.7) | có | không (dao động) |
| Dấu Chồng | 20 | 100 (0.0) | 98 (5.1) | 108 (6.9) | 201 (100.3) | có | không (dao động) |
| Dấu Chồng | 30 | 100 (0.0) | 114 (5.8) | 115 (7.4) | 187 (87.3) | có | có |
| Dấu Chồng | 35 | 101 (0.2) | 97 (5.6) | 97 (6.0) | 190 (90.7) | có | không (dao động) |
| Dấu Chồng | 40 | 108 (1.5) | 106 (6.0) | 107 (7.1) | 185 (86.8) | có | không (dao động) |

Ô cỗ máy giảm khi lên tầng: 0 / 18.

### Trước / sau (v1.01 → v1.02, chỉnh `engines.json` B-K-251229-335)

| Lối | Cấp | v1.01 T0 | v1.01 T1 | v1.01 T2 | v1.01 T3 | v1.02 T0 | v1.02 T1 | v1.02 T2 | v1.02 T3 | Cỗ máy tăng dần v1.01 → v1.02 |
|---|---|---|---|---|---|---|---|---|---|---|
| Khiên Dày Lên | 1 | 100 (0.0) | 125 (6.7) | 119 (3.1) | 156 (34.7) | 100 (0.0) | 125 (6.7) | 127 (9.1) | 156 (34.7) | không → có |
| Khiên Dày Lên | 10 | 100 (0.0) | 107 (2.9) | 101 (1.8) | 122 (18.3) | 100 (0.0) | 107 (2.9) | 118 (5.1) | 122 (18.3) | không → có |
| Khiên Dày Lên | 20 | 100 (0.0) | 101 (2.2) | 102 (3.5) | 124 (14.9) | 100 (0.0) | 101 (2.2) | 109 (5.0) | 124 (14.9) | có → có |
| Khiên Dày Lên | 30 | 100 (0.0) | 106 (4.2) | 103 (5.0) | 127 (25.0) | 100 (0.0) | 106 (4.2) | 110 (5.2) | 127 (25.0) | có → có |
| Khiên Dày Lên | 35 | 100 (0.0) | 102 (4.6) | 104 (5.1) | 123 (22.9) | 100 (0.0) | 102 (4.6) | 109 (7.1) | 123 (22.9) | có → có |
| Khiên Dày Lên | 40 | 100 (0.0) | 116 (6.0) | 110 (2.7) | 112 (18.9) | 100 (0.0) | 116 (6.0) | 126 (14.6) | 112 (18.9) | không → có |
| Sét Nhảy | 1 | 96 (3.8) | 107 (3.3) | 101 (11.1) | 765 (665.6) | 98 (3.5) | 98 (3.9) | 101 (11.1) | 765 (665.6) | không → có |
| Sét Nhảy | 10 | 102 (1.6) | 98 (0.9) | 108 (7.5) | 765 (660.3) | 99 (1.1) | 99 (1.1) | 108 (7.5) | 765 (660.3) | không → có |
| Sét Nhảy | 20 | 96 (1.7) | 96 (0.8) | 97 (5.2) | 685 (587.2) | 90 (0.9) | 89 (1.0) | 97 (5.2) | 685 (587.2) | không → có |
| Sét Nhảy | 30 | 104 (1.8) | 104 (0.8) | 105 (6.3) | 748 (644.5) | 106 (1.2) | 107 (1.3) | 105 (6.3) | 748 (644.5) | không → có |
| Sét Nhảy | 35 | 103 (1.7) | 93 (0.7) | 101 (6.7) | 743 (642.4) | 96 (0.9) | 93 (1.0) | 101 (6.7) | 743 (642.4) | không → có |
| Sét Nhảy | 40 | 95 (1.5) | 95 (0.9) | 92 (6.1) | 722 (619.4) | 91 (1.0) | 85 (1.0) | 92 (6.1) | 722 (619.4) | không → có |
| Dấu Chồng | 1 | 100 (0.0) | 99 (5.0) | 99 (5.7) | 166 (71.8) | 100 (0.0) | 99 (5.0) | 99 (5.8) | 166 (71.8) | có → có |
| Dấu Chồng | 10 | 100 (0.0) | 95 (5.6) | 93 (3.3) | 174 (82.7) | 100 (0.0) | 95 (5.6) | 99 (5.7) | 174 (82.7) | không → có |
| Dấu Chồng | 20 | 100 (0.0) | 98 (5.1) | 107 (4.2) | 201 (100.3) | 100 (0.0) | 98 (5.1) | 108 (6.9) | 201 (100.3) | không → có |
| Dấu Chồng | 30 | 100 (0.0) | 114 (5.8) | 106 (3.6) | 187 (87.3) | 100 (0.0) | 114 (5.8) | 115 (7.4) | 187 (87.3) | không → có |
| Dấu Chồng | 35 | 103 (2.3) | 97 (5.6) | 95 (3.3) | 190 (90.7) | 101 (0.2) | 97 (5.6) | 97 (6.0) | 190 (90.7) | không → có |
| Dấu Chồng | 40 | 123 (17.6) | 106 (6.0) | 105 (3.8) | 185 (86.8) | 108 (1.5) | 106 (6.0) | 107 (7.1) | 185 (86.8) | không → có |

## Trước / sau (v1.01 → v1.02, chỉnh `engines.json` B-K-251229-335)

| Lối | Cấp | Tầng · ⭐ | Khuôn mẫu | Chỉ số v1.01 | Chỉ số v1.02 | Kết luận v1.02 |
|---|---|---|---|---|---|---|
| Khiên Dày Lên | 1 | T0 · ⭐0 | ≈ 90 | 100 | **100** | khớp |
| Khiên Dày Lên | 10 | T1 · ⭐0 | < 100 | 107 | **107** | **LỆCH** |
| Khiên Dày Lên | 20 | T2 · ⭐0 | ≈ 100 | 102 | **109** | khớp |
| Khiên Dày Lên | 30 | T3 · ⭐0 | > 100 | 127 | **127** | khớp |
| Khiên Dày Lên | 35 | T4 · ⭐4 | ≥ 400 | 123 | **123** | **LỆCH** |
| Khiên Dày Lên | 35 | T3 · ⭐0 | > 100 | 123 | **123** | khớp |
| Khiên Dày Lên | 40 | T4 · ⭐0 | ≥ 400 | 112 | **112** | **LỆCH** |
| Sét Nhảy | 1 | T0 · ⭐0 | ≈ 90 | 96 | **98** | khớp |
| Sét Nhảy | 10 | T1 · ⭐0 | < 100 | 98 | **99** | khớp |
| Sét Nhảy | 20 | T2 · ⭐0 | ≈ 100 | 97 | **97** | khớp |
| Sét Nhảy | 30 | T3 · ⭐0 | > 100 | 748 | **748** | khớp |
| Sét Nhảy | 35 | T4 · ⭐4 | ≥ 400 | 844 | **844** | khớp |
| Sét Nhảy | 35 | T3 · ⭐0 | > 100 | 743 | **743** | khớp |
| Sét Nhảy | 40 | T4 · ⭐0 | ≥ 400 | 722 | **722** | khớp |
| Dấu Chồng | 1 | T0 · ⭐0 | ≈ 90 | 100 | **100** | khớp |
| Dấu Chồng | 10 | T1 · ⭐0 | < 100 | 95 | **95** | khớp |
| Dấu Chồng | 20 | T2 · ⭐0 | ≈ 100 | 107 | **108** | khớp |
| Dấu Chồng | 30 | T3 · ⭐0 | > 100 | 187 | **187** | khớp |
| Dấu Chồng | 35 | T4 · ⭐4 | ≥ 400 | 199 | **199** | **LỆCH** |
| Dấu Chồng | 35 | T3 · ⭐0 | > 100 | 190 | **190** | khớp |
| Dấu Chồng | 40 | T4 · ⭐0 | ≥ 400 | 185 | **185** | **LỆCH** |

## Đơn mục tiêu theo ⭐ (cấp 40, T4, một quái máu rất lớn)

| Lối | ⭐ | Sát thương mỗi đòn thường | DPS tổng (gồm cỗ máy) | % từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s |
|---|---|---|---|---|---|---|
| Khiên Dày Lên | 0 | 163.00 | 214.3 | 63% | 15 | 30.0 |
| Khiên Dày Lên | 5 | 163.00 | 214.3 | 63% | 15 | 30.0 |
| Sét Nhảy | 0 | 153.90 | 77.0 | 0% | 0 | 0.0 |
| Sét Nhảy | 5 | 153.90 | 77.0 | 0% | 0 | 0.0 |
| Dấu Chồng | 0 | 190.62 | 143.1 | 33% | 30 | 0.0 |
| Dấu Chồng | 5 | 190.62 | 143.1 | 33% | 30 | 0.0 |

Sát thương mỗi đòn thường giữa ⭐0 và ⭐5: giống từng bit ở cả 3 Lối (khớp AC: ⭐ không tăng sát thương đơn).

## Lịch sử

- v1.02 · 2026-12-29 · thêm bảng tầng theo cấp (T0 → T3 cùng cấp) + trước/sau; chỉnh `engines.json` để tầng sau không yếu hơn tầng trước (O-5 TC-091 R2) · Ben (Tech Lead)
- v1.01 · 2026-12-29 · đo lại sau khi chỉnh `engines.json`; dòng cấp 35 T3 xét theo khuôn T3; thêm bảng trước/sau · Ben (Tech Lead)
- v1.00 · 2026-12-29 · tạo bằng `tools/bench-engine.mjs` · Will (Dev FE)
