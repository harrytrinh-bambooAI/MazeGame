# FX-PROGRESSION-094: hiệu ứng chiêu và Lối mạnh dần theo mốc

Phiên bản: v1.00 · 2026-12-30
Tác giả: (Designer) Dom, thẻ K-251230-458 (sprint 0.9.4, Medium) · Nguồn: báo cáo Heather K-449; `src/content/data/classKit.json`, `src/content/data/engines.json`, `public/assets/manifest.json`, atlas `public/assets/atlases/fx_skills-*@2x`, `src/game/view/FxView.ts` (`skillSprite`: tỉ lệ = radius / 54), `src/game/view/engineFx.ts` (`tierFx`), `src/game/view/engineFxView.ts` (`engineStyleOf`), tất cả ở `origin/docs/us-093` 36f0f562 (30/12); ảnh hiện trạng gallery `img/c/` (0.9.3). Chỉ là spec. Không sửa code, không vẽ lại icon (H-46).

## 0. Kết luận
- Đo bằng máy 35 clip chiêu mốc. Với luật «mỗi mốc tăng trên ít nhất 2 trục và không giảm trục nào», hiện có **24/28 bước vi phạm**. Bảng đích ở §3 có **0/28** (lệnh `python3 Docs/design/img/fx-094/check.py`).
- Lời Heather khớp số đo: Kim50 nhỏ và tối hơn Kim40 (cỡ 432 → 99, sáng 113 → 89); Thổ30 nhỏ hơn Thổ20 (292 → 192); Lửa20 có lõi nóng ít hơn Lửa10 (1,95 → 1,48 %); Sét40 giảm cả 4 trục so với Sét30; Thực vật30 chỉ cỡ 86 so với 338 của mốc 20; Băng50 cỡ 243, nhỏ hơn Băng40 (522).
- Nguyên nhân gốc: cỡ hiển thị lấy từ bán kính gameplay. Chiêu bắn, khiên và tường không có bán kính nên luôn ở tỉ lệ 1. Code không thêm hạt cho clip `kit_*` (0 hạt, trừ Lao Kim 12 và Dây Trói 14). Độ sáng là của từng clip vẽ tay, không theo thang nào.
- Cách sửa: **không đổi bán kính gameplay hay art**. Chỉ thêm 4 núm vẽ: vòng hào quang, mảnh vỡ (`burst`), lớp sáng ADD và lõi trắng nóng, cộng đuôi mờ (thời gian). Mỗi núm có giá trị đích cho từng mốc.
- Lối: 2 cặp cùng hệ trông giống nhau vì `engineStyleOf` chỉ lấy `colors[0]` và `icons[0]` của hệ (Khiên Dày Lên = Giáo Xuyên Nảy = `#2de2ff` 🛡; Dấu Chồng = Hạ Một Nổ Nhiều = `#9bff3c` 🌿). T0 gần như T1 vì `tierFx` chỉ tăng cỡ +0,1 và hạt +3 mỗi tầng. Xem §4.

## 1. Năm trục và cách đo
| Trục | Nghĩa | Đo hiện trạng (máy) | Núm Dev chỉnh |
|---|---|---|---|
| Cỡ (px thế giới) | đường kính phần nhìn thấy | bề rộng khung lớn nhất của clip (alpha > 0,12) × 128 × (radius / 54); chiêu bắn và khiên lấy radius 54 (*giả định*: tỉ lệ 1, như `skillSprite` khi không có radius); tường lấy `widthTiles × 64`; Lao Kim lấy 56 | **vòng hào quang** (`slamRing` có sẵn), đường kính = cỡ đích. Không phóng clip, để vùng trúng đòn vẫn đúng như thật |
| Hạt | số mảnh vỡ thêm bằng code | đếm lời gọi `burst` cho đường `kit_*` trong `FxView.ts` | `fx.burst(x, y, màu, n)` có sẵn, n = đích, màu theo bậc màu |
| Sáng | độ sáng trung bình đã nhân alpha (0–255) của khung lớn nhất | `measure.py` trên atlas @2x | lớp sáng: vẽ chồng chính clip đó với blend ADD, α như bảng |
| Lõi nóng % | phần trăm điểm ảnh có độ sáng > 200 | như trên | chấm lõi trắng ở tâm (màu bậc 3), diện tích ≈ % đích × diện tích vòng |
| Thời gian (ms) | thời lượng clip nổ (số khung / fps) | `manifest.json` | giữ fps (≥ 12, không kéo chậm clip), thêm **đuôi mờ** = đích − clip (tween alpha có sẵn trong `skillSprite`) |
| Màu | số bậc trong dải 5 bậc của hệ | (định tính) | mốc 10 dùng bậc 1, mốc 50 dùng đủ 5 bậc; bảng ở §2 |

Luật dựng bảng đích (máy dựng `target.json`):
- đích = max(số đo hiện tại, sàn của mốc, mốc trước + bước);
- sàn: cỡ 96 / 128 / 176 / 240 / 320; hạt 8 / 12 / 18 / 24 / 32; sáng 75 / 85 / 95 / 110 / 125; lõi 3 / 5 / 8 / 12 / 16 %; thời gian 300 / 350 / 400 / 450 / 550 ms;
- bước tối thiểu: sáng +8, lõi +2, thời gian +30, hạt +4; cỡ không được giảm;
- trần: thời gian ≤ 700 ms (trẻ cần đọc trận nhanh); tổng hạt vẫn dưới trần chung `ENGINE_PARTICLE_CAP` 60.
- Sàn của mốc 10 (sáng 75, lõi 3 %, α 0,25) chính là cách sửa lỗi «mốc 10 bị mờ».

Giảm chuyển động (`--reduce-motion`, đã có): bỏ mảnh vỡ và đuôi mờ, giữ vòng hào quang và lớp sáng (không chuyển động mà vẫn đọc được mốc).

## 2. Dải màu 5 bậc theo hệ (phong cách anh hùng ngầu)
Bậc: 1 nền · 2 sáng · 3 lõi · 4 điểm nhấn · 5 viền. Mốc 10 dùng bậc 1, mốc 20 dùng bậc 1–2, và cứ thế đến mốc 50 dùng đủ 1–5. Mảnh vỡ là hình thoi hoặc tia sắc, vòng hào quang chia đoạn góc cạnh kiểu giáp công nghệ. Không dùng bong bóng tròn, trái tim hay lấp lánh kiểu dễ thương.

| Hệ | 1 nền | 2 sáng | 3 lõi | 4 nhấn | 5 viền |
|---|---|---|---|---|---|
| Kim | `#7c8ca0` | `#b1c7d7` | `#ffffff` | `#ffd23f` | `#2de2ff` |
| Thổ | `#6a513f` | `#d9a86c` | `#fff2d0` | `#ff7a1a` | `#ffb627` |
| Lửa | `#cb3d1b` | `#ff7a1a` | `#fff2a8` | `#ffd23f` | `#ff4d2e` |
| Băng | `#448dc6` | `#7fe9ff` | `#ffffff` | `#c9f4ff` | `#2de2ff` |
| Sét | `#7746c2` | `#b266ff` | `#ffffff` | `#2de2ff` | `#e0c8ff` |
| Gió | `#488685` | `#59c6b4` | `#ffffff` | `#bfffe8` | `#2de2ff` |
| Thực vật | `#29673a` | `#9bff3c` | `#f4ffd0` | `#ffd23f` | `#4fbf1f` |

Bậc 1 lấy từ màu trung bình đo được trên clip của hệ; các màu `#2de2ff` / `#b266ff` / `#9bff3c` / `#ff7a1a` trùng `engines.json elementStyles`, nên Lối và chiêu cùng hệ cùng tông.

## 3. Bảng đích hệ × mốc (nguồn máy: `Docs/design/img/fx-094/target.json`)
Đọc ô: «số đo nay → **đích**». Cột «đuôi mờ» là số ms thêm sau clip. Thời gian giữ vùng (vd Vòng Băng 5000 ms) là gameplay, giữ nguyên, không tính vào trục.

### Kim (Hộ vệ)

| Mốc · chiêu | Cỡ px (nay → đích) | Hạt (nay → đích) | Sáng (nay → đích) | Lõi nóng % (nay → đích) | Thời gian ms (nay → đích · đuôi mờ) | Lớp sáng α | Màu (bậc đang dùng) | Vòng hào quang |
|---|---|---|---|---|---|---|---|---|
| 10 · Khiên Sao (shield) | 69 → **96** | 0 → **8** | 58 → **75** | 11.72 → **11.7** | 429 → **429** · +0 | 0.25 | `#7c8ca0` | có, đường kính = cỡ đích |
| 20 · Lao Kim (dash) | 90 → **128** | 12 → **12** | 84 → **85** | 2.77 → **13.7** | 333 → **459** · +126 | 0.35 | `#7c8ca0` `#b1c7d7` | có, đường kính = cỡ đích |
| 30 · Khiên Neo (anchor_shield) | 102 → **176** | 0 → **18** | 138 → **138** | 5.27 → **15.7** | 375 → **489** · +114 | 0.45 | `#7c8ca0` `#b1c7d7` `#ffffff` | có, đường kính = cỡ đích |
| 40 · Chém Kim (slam) | 432 → **432** | 0 → **24** | 113 → **146** | 30.72 → **30.7** | 300 → **519** · +219 | 0.55 | `#7c8ca0` `#b1c7d7` `#ffffff` `#ffd23f` | không (clip đã đủ cỡ) |
| 50 · Hộ Thần Sáng (shield) | 99 → **432** | 0 → **32** | 89 → **154** | 36.8 → **36.8** | 500 → **550** · +50 | 0.7 | `#7c8ca0` `#b1c7d7` `#ffffff` `#ffd23f` `#2de2ff` | có, đường kính = cỡ đích |

### Thổ (Hộ vệ)

| Mốc · chiêu | Cỡ px (nay → đích) | Hạt (nay → đích) | Sáng (nay → đích) | Lõi nóng % (nay → đích) | Thời gian ms (nay → đích · đuôi mờ) | Lớp sáng α | Màu (bậc đang dùng) | Vòng hào quang |
|---|---|---|---|---|---|---|---|---|
| 10 · Giáp Đá (shield) | 86 → **96** | 0 → **8** | 47 → **75** | 0.0 → **3** | 500 → **500** · +0 | 0.25 | `#6a513f` | có, đường kính = cỡ đích |
| 20 · Dậm Đất (slam) | 292 → **292** | 0 → **12** | 57 → **85** | 0.0 → **5** | 350 → **530** · +180 | 0.35 | `#6a513f` `#d9a86c` | không (clip đã đủ cỡ) |
| 30 · Tường Đá (ice_wall) | 192 → **292** | 0 → **18** | 77 → **95** | 0.26 → **8** | 375 → **560** · +185 | 0.45 | `#6a513f` `#d9a86c` `#fff2d0` | có, đường kính = cỡ đích |
| 40 · Động Đất (slam) | 552 → **552** | 0 → **24** | 47 → **110** | 0.0 → **12** | 500 → **590** · +90 | 0.55 | `#6a513f` `#d9a86c` `#fff2d0` `#ff7a1a` | không (clip đã đủ cỡ) |
| 50 · Núi Chắn (shield_slam) | 510 → **552** | 0 → **32** | 32 → **125** | 0.0 → **16** | 389 → **620** · +231 | 0.7 | `#6a513f` `#d9a86c` `#fff2d0` `#ff7a1a` `#ffb627` | có, đường kính = cỡ đích |

### Lửa (Pháp sư)

| Mốc · chiêu | Cỡ px (nay → đích) | Hạt (nay → đích) | Sáng (nay → đích) | Lõi nóng % (nay → đích) | Thời gian ms (nay → đích · đuôi mờ) | Lớp sáng α | Màu (bậc đang dùng) | Vòng hào quang |
|---|---|---|---|---|---|---|---|---|
| 10 · Cầu Lửa (power_shot) | 74 → **96** | 0 → **8** | 83 → **83** | 1.95 → **3** | 250 → **300** · +50 | 0.25 | `#cb3d1b` | có, đường kính = cỡ đích |
| 20 · Lửa Nảy (bounce_shot) | 79 → **128** | 0 → **12** | 84 → **91** | 1.48 → **5** | 250 → **350** · +100 | 0.35 | `#cb3d1b` `#ff7a1a` | có, đường kính = cỡ đích |
| 30 · Mưa Lửa (rain) | 260 → **260** | 0 → **18** | 24 → **99** | 0.44 → **8** | 389 → **400** · +11 | 0.45 | `#cb3d1b` `#ff7a1a` `#fff2a8` | không (clip đã đủ cỡ) |
| 40 · Bão Lửa (rain) | 260 → **260** | 0 → **24** | 44 → **110** | 1.94 → **12** | 389 → **450** · +61 | 0.55 | `#cb3d1b` `#ff7a1a` `#fff2a8` `#ffd23f` | không (clip đã đủ cỡ) |
| 50 · Núi Lửa (rain) | 564 → **564** | 0 → **32** | 62 → **125** | 1.66 → **16** | 500 → **550** · +50 | 0.7 | `#cb3d1b` `#ff7a1a` `#fff2a8` `#ffd23f` `#ff4d2e` | không (clip đã đủ cỡ) |

### Băng (Pháp sư)

| Mốc · chiêu | Cỡ px (nay → đích) | Hạt (nay → đích) | Sáng (nay → đích) | Lõi nóng % (nay → đích) | Thời gian ms (nay → đích · đuôi mờ) | Lớp sáng α | Màu (bậc đang dùng) | Vòng hào quang |
|---|---|---|---|---|---|---|---|---|
| 10 · Tia Băng (power_shot) | 74 → **96** | 0 → **8** | 68 → **75** | 1.48 → **3** | 250 → **300** · +50 | 0.25 | `#448dc6` | có, đường kính = cỡ đích |
| 20 · Vòng Băng (slow_zone) | 338 → **338** | 0 → **12** | 68 → **85** | 7.86 → **7.9** | 571 → **571** · +0 | 0.35 | `#448dc6` `#7fe9ff` | không (clip đã đủ cỡ) |
| 30 · Tường Băng (ice_wall) | 192 → **338** | 0 → **18** | 118 → **118** | 5.41 → **9.9** | 375 → **601** · +226 | 0.45 | `#448dc6` `#7fe9ff` `#ffffff` | có, đường kính = cỡ đích |
| 40 · Sóng Nước (slow_zone) | 522 → **522** | 0 → **24** | 54 → **126** | 3.88 → **12** | 438 → **631** · +193 | 0.55 | `#448dc6` `#7fe9ff` `#ffffff` `#c9f4ff` | không (clip đã đủ cỡ) |
| 50 · Bão Tuyết (rain) | 243 → **522** | 0 → **32** | 83 → **134** | 56.53 → **56.5** | 389 → **661** · +272 | 0.7 | `#448dc6` `#7fe9ff` `#ffffff` `#c9f4ff` `#2de2ff` | có, đường kính = cỡ đích |

### Sét (Pháp sư)

| Mốc · chiêu | Cỡ px (nay → đích) | Hạt (nay → đích) | Sáng (nay → đích) | Lõi nóng % (nay → đích) | Thời gian ms (nay → đích · đuôi mờ) | Lớp sáng α | Màu (bậc đang dùng) | Vòng hào quang |
|---|---|---|---|---|---|---|---|---|
| 10 · Tia Sét (power_shot) | 70 → **96** | 0 → **8** | 66 → **75** | 0.53 → **3** | 250 → **300** · +50 | 0.25 | `#7746c2` | có, đường kính = cỡ đích |
| 20 · Sét Chuỗi (bounce_shot) | 128 → **128** | 0 → **12** | 98 → **98** | 2.08 → **5** | 250 → **350** · +100 | 0.35 | `#7746c2` `#b266ff` | không (clip đã đủ cỡ) |
| 30 · Lưới Điện (slow_zone) | 400 → **400** | 0 → **18** | 61 → **106** | 3.34 → **8** | 571 → **571** · +0 | 0.45 | `#7746c2` `#b266ff` `#ffffff` | không (clip đã đủ cỡ) |
| 40 · Mưa Sét (rain) | 243 → **400** | 0 → **24** | 37 → **114** | 1.51 → **12** | 389 → **601** · +212 | 0.55 | `#7746c2` `#b266ff` `#ffffff` `#2de2ff` | có, đường kính = cỡ đích |
| 50 · Thiên Lôi (rain) | 546 → **546** | 0 → **32** | 45 → **125** | 0.91 → **16** | 500 → **631** · +131 | 0.7 | `#7746c2` `#b266ff` `#ffffff` `#2de2ff` `#e0c8ff` | không (clip đã đủ cỡ) |

### Gió (Xạ thủ)

| Mốc · chiêu | Cỡ px (nay → đích) | Hạt (nay → đích) | Sáng (nay → đích) | Lõi nóng % (nay → đích) | Thời gian ms (nay → đích · đuôi mờ) | Lớp sáng α | Màu (bậc đang dùng) | Vòng hào quang |
|---|---|---|---|---|---|---|---|---|
| 10 · Tên Gió (power_shot) | 81 → **96** | 0 → **8** | 80 → **80** | 3.0 → **3.0** | 250 → **300** · +50 | 0.25 | `#488685` | có, đường kính = cỡ đích |
| 20 · Tên Chẻ Ba (power_shot) | 70 → **128** | 0 → **12** | 110 → **110** | 1.55 → **5** | 250 → **350** · +100 | 0.35 | `#488685` `#59c6b4` | có, đường kính = cỡ đích |
| 30 · Lốc Xoáy (slow_zone) | 400 → **400** | 0 → **18** | 51 → **118** | 3.48 → **8** | 571 → **571** · +0 | 0.45 | `#488685` `#59c6b4` `#ffffff` | không (clip đã đủ cỡ) |
| 40 · Mưa Tên Gió (rain) | 214 → **400** | 0 → **24** | 60 → **126** | 0.0 → **12** | 389 → **601** · +212 | 0.55 | `#488685` `#59c6b4` `#ffffff` `#bfffe8` | có, đường kính = cỡ đích |
| 50 · Bão Gió (rain) | 396 → **400** | 0 → **32** | 71 → **134** | 42.38 → **42.4** | 389 → **631** · +242 | 0.7 | `#488685` `#59c6b4` `#ffffff` `#bfffe8` `#2de2ff` | có, đường kính = cỡ đích |

### Thực vật (Xạ thủ)

| Mốc · chiêu | Cỡ px (nay → đích) | Hạt (nay → đích) | Sáng (nay → đích) | Lõi nóng % (nay → đích) | Thời gian ms (nay → đích · đuôi mờ) | Lớp sáng α | Màu (bậc đang dùng) | Vòng hào quang |
|---|---|---|---|---|---|---|---|---|
| 10 · Tên Xuyên Lá (power_shot) | 84 → **96** | 0 → **8** | 61 → **75** | 1.94 → **3** | 286 → **300** · +14 | 0.25 | `#29673a` | có, đường kính = cỡ đích |
| 20 · Bẫy Dây Leo (slow_zone) | 338 → **338** | 0 → **12** | 36 → **85** | 3.52 → **5** | 571 → **571** · +0 | 0.35 | `#29673a` `#9bff3c` | không (clip đã đủ cỡ) |
| 30 · Dây Trói (root_zone) | 86 → **338** | 14 → **18** | 56 → **95** | 3.26 → **8** | 571 → **601** · +30 | 0.45 | `#29673a` `#9bff3c` `#f4ffd0` | có, đường kính = cỡ đích |
| 40 · Hạt Nổ (power_shot) | 69 → **338** | 0 → **24** | 78 → **110** | 0.99 → **12** | 286 → **631** · +345 | 0.55 | `#29673a` `#9bff3c` `#f4ffd0` `#ffd23f` | có, đường kính = cỡ đích |
| 50 · Rừng Gai (slow_zone) | 405 → **405** | 0 → **32** | 34 → **125** | 0.33 → **16** | 571 → **661** · +90 | 0.7 | `#29673a` `#9bff3c` `#f4ffd0` `#ffd23f` `#4fbf1f` | không (clip đã đủ cỡ) |

Ghi chú cho Dev:
- Vòng hào quang chỉ hiện khi cột cuối ghi «có». Ở chiêu vùng (slam, slow_zone, rain) clip đã đủ cỡ, nên chỉ thêm hạt, lớp sáng, lõi và đuôi.
- Kim50 (Hộ Thần Sáng) và Thổ50 (Núi Chắn): vòng 432 / 552 px là vòng hồi máu / chắn của cả tổ. Nó nhỏ hơn hoặc bằng vùng Chém Kim / Động Đất, nên không gây hiểu nhầm là đánh xa hơn.
- Thực vật40 (Hạt Nổ): vòng 338 ≈ đường kính nổ thật (aoeRadius 160 × 2), vẽ lúc nổ, không vẽ khi đạn đang bay.
- Sét40 / Băng50 / Gió40 (rain): vòng đích vẽ một lần ở đợt cuối, bao 3–4 điểm rơi, để chiêu mốc cao không trông như một tia đơn.

## 4. Lối (6 Lối, tầng T0–T4)
### 4.1 Thang tầng mới thay `tierFx`
| Tầng | Cỡ hạt (nay → đích) | Sáng α (nay → đích) | Hạt (nay → đích) | Thêm |
|---|---|---|---|---|
| T0 | 0,9 → **0,8** | 0,6 → **0,5** | 4 → **3** | chỉ hạt |
| T1 | 1,0 → **1,05** | 0,7 → **0,65** | 7 → **6** | + chữ số có icon Lối (§4.2) |
| T2 | 1,1 → **1,3** | 0,8 → **0,8** | 10 → **10** | + vòng mảnh 1 nét màu bậc 2 |
| T3 | 1,2 → **1,55** | 0,9 → **0,9** | 13 → **15** | + lõi trắng ở tâm |
| T4 | 1,3 → **1,85** | 1,0 → **1,0** | 16 → **22** | + vòng chia đoạn 2 nét màu bậc 5 |

- Vì sao T0 thấp hơn hiện tại: muốn T0 và T1 khác nhau rõ thì phải hạ T0, vì nâng T4 lên nữa sẽ chạm trần 60 hạt khi nhiều Lối cùng nổ.
- Bước T0 → T1: cỡ +31 %, hạt ×2, thêm icon. Bước sau mỗi tầng tăng ≥ 2 trục và thêm 1 chi tiết nhìn thấy được (vòng, lõi, vòng đôi).

### 4.2 Phân biệt 2 Lối cùng hệ (Kim: Khiên Dày Lên / Giáo Xuyên Nảy; Thực vật: Dấu Chồng / Hạ Một Nổ Nhiều)
| Lối | Hệ | Màu chính | Màu phụ (mới) | Icon trên số (đã có trong `elementStyles.icons`) | Hình dạng |
|---|---|---|---|---|---|
| Khiên Dày Lên | Kim | `#2de2ff` | `#ffffff` | 🛡 | **co vào**: vòng đóng thu về người, hạt bay vào tâm |
| Giáo Xuyên Nảy | Kim | `#2de2ff` | `#ffd23f` | ⚔️ | **bắn ra**: tia thẳng theo hướng nảy, hạt hình kim dài |
| Dấu Chồng | Thực vật | `#9bff3c` | `#f4ffd0` | 🌿🎯 | **co vào**: vòng dấu trên quái, mỗi lớp thêm 1 vạch |
| Hạ Một Nổ Nhiều | Thực vật | `#9bff3c` | `#ffb627` | 🌿💥 | **bắn ra**: nổ tỏa từ quái bị hạ, mảnh vỡ màu hổ phách |
| Sét Nhảy | Sét | `#b266ff` | `#2de2ff` | ⚡ | bắn ra (tia gấp khúc), đã khác hệ nên giữ |
| Phép Kích Phép | Lửa | `#ff7a1a` | `#fff2a8` | 🔥 | co vào rồi bùng, đã khác hệ nên giữ |

- Luật chung: Lối kiểu **tích / giữ** thì co vào, Lối kiểu **nổ / lan** thì bắn ra. Màu phụ tô cho hạt và vòng T2+; màu chính vẫn theo hệ để người chơi nhận ra hệ.
- Đặt màu phụ và icon theo Lối ở đâu (`lanes[].fxColor2` / `lanes[].icon` trong `engines.json` hay bảng trong code) là việc của Dev (DQ-458-2). Spec chỉ chốt giá trị.

## 5. Ảnh trước / sau (mock), 3 hệ tệ nhất
Chọn bằng máy: tổng số trục giảm qua 4 bước. Thực vật 9; Thổ 7 với 1 bước < 2 trục tăng; Băng 7 với 1 bước < 2 trục tăng; Kim 7 nhưng 0 bước < 2 trục tăng. Mỗi ảnh có 3 hàng: ảnh thật 0.9.3 · clip ở cỡ đo được · mock sau khi áp §3 (cùng thang: 1 px = 2,5 px thế giới).
- ![Thực vật](img/fx-094/fx094-thucvat.png)
- ![Thổ](img/fx-094/fx094-tho.png)
- ![Băng](img/fx-094/fx094-bang.png)

Mock dựng từ chính khung clip trong atlas, cộng vòng hào quang chia đoạn, lớp sáng, lõi và mảnh vỡ hình thoi theo đúng số trong bảng. Mock không phải art cuối.

## 6. DQ mở
| DQ | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|
| DQ-458-1 | Chiêu bắn và khiên có thật sự vẽ ở tỉ lệ 1 (radius 54) không? | TẠM coi là có (tin cậy vừa, suy từ `skillSprite`). Dev đo lại bằng `check.py` sau khi làm; lệch > 20 % thì báo Dom | Dev FE | mở |
| DQ-458-2 | Màu phụ và icon theo Lối để ở data hay code? | data `engines.json lanes[]` (không đụng sim) | Dev FE + Ben | mở |
| DQ-458-3 | Lớp sáng ADD có nặng máy yếu không (iPhone cũ)? | đo FPS ở 932×430. Rớt < 50 fps thì bỏ lớp sáng từ mốc 10–20, giữ từ 30 | Dev FE | mở |

## 7. Đếm kiểm
- `python3 Docs/design/img/fx-094/check.py` → `current: 24/28`, `target: 0/28` bước vi phạm.
- 7 hệ × 5 mốc = 35 dòng bảng; 6 Lối × 5 tầng; 3 ảnh mock.

## Căn cứ quyết định
- Đã đọc: classKit.json (35 chiêu), manifest (fps / khung), 6 trang atlas fx_skills @2x (đo bằng PIL), FxView `skillSprite` / `skillZone` / `skillBarrier`, engineFx `tierFx`, engineFxView `engineStyleOf`, engines.json `elementStyles` / `lanes`, gallery `img/c/` và `img/k506/`.
- Phương án: (A) vẽ lại art 35 clip, tốn nhiều và đụng H-46; (B) phóng clip theo mốc, nhưng vùng nhìn thấy sẽ lệch vùng trúng đòn thật, làm trẻ hiểu sai; (C) giữ clip và bán kính, thêm 4 núm vẽ theo thang. **Chọn C**: rẻ, chỉ code view, không đổi cân bằng.
- Giả định: tỉ lệ 1 cho chiêu bắn và khiên (DQ-458-1); «sáng» đo trên khung có độ phủ lớn nhất. Độ tin cậy: số đo cao, hiệu quả cảm nhận vừa (cần Heather soát lại trên bản chạy).

## Lịch sử
- v1.00 · 2026-12-30 · Tạo bảng đích 7 hệ × 5 mốc, thang tầng Lối, phân biệt 2 Lối cùng hệ, 3 mock trước / sau · (Designer) Dom, K-251230-458
