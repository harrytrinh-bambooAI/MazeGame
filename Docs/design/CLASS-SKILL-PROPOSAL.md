# Đề xuất v1.02: 3 nghề đánh mạnh nhưng khác chất + hệ chiêu 10/20/30/40/50 (IN-28)
Phiên bản: v1.02 · 2026-12-27
Thẻ: K-251227-107 · (PO) Mia · Trạng thái: ĐỀ XUẤT, chờ Harry duyệt (H-25); chưa ghi PO-DECISIONS, chưa sửa code.
Nguồn: lời Harry IN-28 (27/12 01:39, đọc nguyên văn) + bản v1.00 (26/12, phần hiện trạng A1–A7 vẫn đúng, xem lịch sử git) + đọc lại hôm nay `src/content/data/{classes,skills}.json`, `src/domain/character/{stats,power}.ts`, `src/sim/{hero,skills}.ts`. Chưa chạy test (chỉ tài liệu).
Thay thế: v1.00 (PA-1/2/3) và v1.01 (mỗi mốc chỉ 1 chiêu, trộn các dòng; sai).
Số có chữ **[tạm]** là số đề xuất, chờ playtest chỉnh. Mô hình cân bằng (Mục 4) là bảng tính giả định, KHÔNG phải số đo từ game thật.

## 1. Chỉ số gốc + tăng theo cấp (cũ → mới)
Công thức giữ nguyên: chỉ số cấp L = gốc + (L−1) × tăng/cấp. Tên nghề: Sữa = Hộ vệ, Kem = Pháp sư, Bơ = Cung thủ (Bơ thay "Xạ thủ" trong tài liệu này; tên hiển thị trong game Harry chốt).

| Chỉ số | Sữa hộ vệ: cũ → mới | Kem pháp sư: cũ → mới | Bơ cung thủ: cũ → mới |
|---|---|---|---|
| ❤️ HP (gốc +tăng/cấp; cấp 50) | 120 +14 (806) → **150 +20 (1130)** | 85 +9 (526) → **95 +9 (536)** | 95 +10 (585) → **100 +11 (639)** |
| 💧 Mana | 40 +2 (138) → **30 +1,5 (104)** | 90 +6 (384) → **100 +8 (492)** | 50 +3 (197) → **60 +3,5 (232)** |
| 🗡 Tấn công | 10 +2 (108) → **12 +2,6 (139)** | 11 +2,4 (129) → **13 +2,8 (150)** | 12 +2,6 (139) → **12 +2,4 (130)** |
| 🛡 Phòng thủ | 8 +1,6 (86) → **10 +2,4 (128)** | 4 +0,9 (48) → **3 +0,7 (37)** | 5 +1 (54) → **5 +1 (54)** |
| 👟 Tốc chạy nền | 200 → **200** (không tăng thêm) | 200 → **200** | 215 → **220** (+10%) |
| 💚 Hồi máu (% HP tối đa mỗi giây, mới) | 0 → **1%** | 0 → 0 | 0 → 0 |
| 💧 Hồi mana mỗi giây | 2 → **2** | 2 → **3** | 2 → **2,5** |
| ⏱ Giảm hồi chiêu (mới, cố định) | 0 → 0 | 0 → **15%** | 0 → **10%** |
| 💥 Chí mạng: tỉ lệ cấp 1 → 50 (mới) | 5% → 5% | 5% → 5% | **15% → 30%** |
| 💥 Hệ số chí mạng cấp 1 → 50 (mới) | ×1,5 | ×1,5 | **×2,0 → ×3,0** |
| 🏹 Xuyên mục tiêu (mới) | không | không | **đòn thường + chiêu bắn xuyên hết** |
| Đòn đánh thường | hệ số vũ khí giữ; nội tại **+15% sát thương** (ít phụ thuộc chiêu) | giữ; nổ nhỏ quanh mục tiêu như hiện | giữ; **xuyên** |

Ý nghĩa mỗi nghề (một dòng cho trẻ/đội): Sữa = trâu, đỡ cho cả đội · Kem = phép rộng, xả liên tục, giòn · Bơ = nhanh, bắn xuyên, đòn chí mạng to.
- Mọi số trên chỉ áp khi cờ `classKit` bật (Mục 5). Cột "cũ" là `classes.json` hiện tại, không đổi.
- Chí mạng áp cho cả đòn thường và chiêu có sát thương. Bơ cấp 50: kỳ vọng sát thương ×1,6 so với không chí mạng (tính ra từ 30% × (3−1) + 1).
- Chiến lực (`src/domain/character/power.ts`, `HP/10 + Mana/10 + 2×Tấn công + 2×Phòng thủ + Tốc độ/10`) với chỉ số mới, cấp 50: Sữa 677, Kem 498, Bơ 476 (cũ: 502 / 465 / 486). Sữa lệch +36% chỉ vì công thức nhân đôi Phòng thủ → xem câu hỏi mở Q3. Chiến lực chỉ để so đồ, không phải sức mạnh thật.

## 2. Dòng chiêu: mỗi dòng có chiêu riêng ở từng mốc 10 / 20 / 30 / 40 / 50
Cấu trúc (sửa lỗi v1.01 trộn các dòng thành một lộ trình): **Kem 3 dòng × 5 mốc = 15 chiêu; Bơ 2 dòng × 5 = 10; Sữa 2 dòng × 5 = 10; tổng 35**. Chiêu nhập môn cấp 3 giữ. Ở mỗi mốc người chơi mở **1 chiêu của mỗi dòng** (cấp 10: Kem +3, Bơ +2, Sữa +2 chiêu; đến cấp 50 Kem 15, Bơ 10, Sữa 10 chiêu đã mở). Hồi chiêu gốc chiêu 10/20/30 = 3,5–8 s; chiêu 40 = 14 s; chiêu 50 = 20–22 s (lâu hơn bộ đầu).
Công thức chung:
`Sát thương = 🗡 Tấn công × hệ số chiêu × (1 + 10% × (bậc sách − 1)) × chí mạng (nếu trúng)` → biến thiên 0,9–1,1 → trừ giáp quái `50/(50+thủ quái)` (như sim hiện tại).
`Hồi chiêu thật = gốc × (1 − 10% × (bậc − 1)) × (1 − min(40%, giảm hồi chiêu nghề + đồ))`. Chiêu không sát thương (khiên, giáp, tường): thời gian × (1 + 10% × (bậc − 1)).
**GIỮ** = dữ liệu có sẵn trong `skills.json` (đổi mốc/số khi cờ bật; id ghi kèm). **MỚI** = chiêu mới, **dùng lại hành vi có sẵn trong sim** (ghi trong cột Hành vi), không cơ chế lạ. 6 biến thể sách cũ trở thành chiêu mốc riêng khi cờ bật (xem Q2). Hệ số chiêu 40/50 đã cao hơn mốc đầu vì hồi lâu.

### 2.1 Sữa hộ vệ: dòng ⚔️ Kim (lá chắn, lao, chém) và ⛰️ Thổ (tăng thủ, giáp, đá)
| Mốc | Dòng | Chiêu | GIỮ/MỚI | Hành vi | Hiệu lực / công thức | 💧 | ⏱ gốc | Mô tả cho trẻ |
|---|---|---|---|---|---|---|---|---|
| 3 | – | Khiên Sao nhập môn | GIỮ | shield | chặn 2,2 s | 15 | 6 s | 🛡 Đỡ đòn |
| 10 | Kim | Khiên Sao | GIỮ `star_shield_1` (20→10) | shield | giữ 2,6 s, phản ×1,6 🗡 | 12 | 6 s | 🛡⭐ Đỡ, bắn trả |
| 10 | Thổ | Giáp Đá | MỚI | shield | +30% 🛡 trong 8 s | 14 | 8 s | ⛰️🛡 Mặc giáp đá |
| 20 | Kim | Lao Kim | GIỮ `thunder_step_2` (40→20), thêm sát thương | dash | lao 3,2 ô, ×1,8 🗡 mọi quái trên đường | 16 | 6 s | 🏃⚔️ Lao húc bay |
| 20 | Thổ | Nện Đất | GIỮ `thunder_step_2_v` (Sấm Rền) | slam | ×2,4 🗡 vùng 2,5 ô + choáng 1,5 s | 18 | 6 s | ⛰️💥 Nện, quái choáng |
| 30 | Kim | Khiên Neo | GIỮ `star_shield_1_v` | anchor_shield | khiên đứng yên che đồng đội 4 s | 20 | 8 s | 🛡⚓ Khiên che bạn |
| 30 | Thổ | Tường Đá | MỚI | ice_wall | tường đá chặn đường 4 s | 18 | 8 s | ⛰️🧱 Dựng tường |
| 40 | Kim | Chém Kim | MỚI | slam | ×4,5 🗡 vùng 3 ô | 26 | 14 s | ⚔️✨ Chém lớn |
| 40 | Thổ | Động Đất | MỚI | slam | ×3,9 🗡 vùng 4 ô + choáng 2 s | 28 | 14 s | ⛰️🌋 Đất rung |
| 50 | Kim | Hộ Thần Ánh Sáng | GIỮ `light_dome_3` | shield | vòm 360° 4 s, hồi 10% ❤️ cả đội | 30 | 22 s | 🛡✨ Che cả đội |
| 50 | Thổ | Núi Chắn | MỚI | shield + slam | −50% sát thương nhận 5 s + ×4,2 🗡 vùng 4 ô | 32 | 20 s | ⛰️🏔️ Núi che chở |
Nội tại Sữa: đánh thường +15%, hồi máu 1%/s. Giữ 5, mới 5.

### 2.2 Kem pháp sư: dòng 🔥 Lửa · ❄️ Băng-Nước · ⚡ Sét
| Mốc | Dòng | Chiêu | GIỮ/MỚI | Hành vi | Hiệu lực / công thức | 💧 | ⏱ gốc | Mô tả cho trẻ |
|---|---|---|---|---|---|---|---|---|
| 3 | – | Tia Lửa nhập môn | GIỮ | power_shot | ×1,9, nổ ×0,6 | 14 | 3,5 s | 🔥 Tia lửa |
| 10 | Lửa | Cầu Lửa | GIỮ `fireball_1` (20→10) | power_shot | ×2,3 + nổ ×0,7 vùng 2 ô | 18 | 4 s | 🔥💥 Cầu lửa nổ |
| 10 | Băng | Tia Băng | MỚI | power_shot | ×1,9 🗡 + chậm 2 s | 14 | 3,5 s | ❄️ Tia băng |
| 10 | Sét | Tia Sét | MỚI | power_shot | ×2,0 🗡 + choáng 0,5 s | 14 | 3,5 s | ⚡ Tia sét |
| 20 | Lửa | Lửa Nảy | GIỮ `fireball_1_v` | bounce_shot | ×2,0, nảy 3 lần ×0,7 | 20 | 4,5 s | 🔥🔁 Lửa nảy |
| 20 | Băng | Vòng Băng | GIỮ `ice_ring_2` (40→20), thêm sát thương | slow_zone | ×0,8 🗡 + chậm 5 s, vùng 2,5 ô | 22 | 7 s | ❄️⭕ Băng quanh mình |
| 20 | Sét | Sét Chuỗi | MỚI | bounce_shot | nảy 4 quái ×1,4 🗡 | 22 | 6 s | ⚡⚡ Sét nhảy |
| 30 | Lửa | Mưa Lửa | MỚI | rain | 3 đợt × ×1,6 🗡 | 28 | 10 s | 🔥🌧️ Mưa lửa |
| 30 | Băng | Tường Băng | GIỮ `ice_ring_2_v` | ice_wall | tường băng 4 s, ×0,9 🗡 | 22 | 8 s | ❄️🧱 Tường băng |
| 30 | Sét | Lưới Điện | MỚI | slow_zone | ×1,2 🗡 vùng 3 ô + choáng 1 s | 24 | 8 s | ⚡🕸️ Lưới điện |
| 40 | Lửa | Bão Lửa | GIỮ `light_storm_3` đổi hệ Lửa (50→40) | rain | 3 đợt × ×2,8 🗡 | 36 | 14 s | 🔥🌪️ Bão lửa |
| 40 | Băng | Sóng Nước | MỚI | slow_zone | ×3,6 🗡 vùng 4 ô + chậm 2 s | 34 | 14 s | 💧🌊 Sóng nước |
| 40 | Sét | Mưa Sét | MỚI | rain | 3 đợt × ×2,8 🗡 | 36 | 14 s | ⚡🌧️ Mưa sét |
| 50 | Lửa | Núi Lửa | MỚI | rain (1 đợt) | ×9,1 🗡 vùng 4 ô | 46 | 20 s | 🔥🌋 Núi lửa |
| 50 | Băng | Bão Tuyết | MỚI | rain | 4 đợt × ×2,5 🗡 + chậm | 46 | 20 s | ❄️🌨️ Bão tuyết |
| 50 | Sét | Thiên Lôi | MỚI | rain (1 đợt) | ×8,4 🗡 vùng 4 ô | 44 | 20 s | ⚡🌩️ Sét lớn |
Nội tại Kem: mana lớn, hồi mana 3/s, giảm hồi chiêu 15%. Giữ 5, mới 10.

### 2.3 Bơ cung thủ: dòng 💨 Gió · 🌿 Thực vật
| Mốc | Dòng | Chiêu | GIỮ/MỚI | Hành vi | Hiệu lực / công thức | 💧 | ⏱ gốc | Mô tả cho trẻ |
|---|---|---|---|---|---|---|---|---|
| 3 | – | Tên Xuyên Lá nhập môn | GIỮ | power_shot | ×2,4 | 12 | 4 s | 🏹 Bắn tên |
| 10 | Thực vật | Tên Xuyên Lá | GIỮ `leaf_arrow_1` (20→10) | power_shot | ×2,6 xuyên mọi quái | 16 | 4,5 s | 🏹🌿 Tên xuyên quái |
| 10 | Gió | Tên Gió | MỚI | power_shot | ×2,2 🗡 xuyên + đẩy lùi | 14 | 4 s | 🏹💨 Tên gió |
| 20 | Thực vật | Bẫy Dây Leo | GIỮ `vine_trap_2` (40→20), thêm sát thương | slow_zone | ×1,8 🗡 + chậm 4,5 s, vùng 2,5 ô | 20 | 8 s | 🌿🕸️ Dây leo giữ quái |
| 20 | Gió | Tên Chẻ Ba | GIỮ `leaf_arrow_1_v` | power_shot | 3 mũi quạt × ×1,56, xuyên | 18 | 5 s | 🏹🏹🏹 Ba mũi tên |
| 30 | Thực vật | Dây Trói | GIỮ `vine_trap_2_v` | root_zone | trói 3 s, ×1,0 🗡 | 18 | 7 s | 🌿🔒 Trói quái |
| 30 | Gió | Lốc Xoáy | MỚI | slow_zone | ×1,8 🗡 vùng 3 ô, hút quái vào | 22 | 8 s | 💨🌀 Lốc hút quái |
| 40 | Thực vật | Hạt Nổ | MỚI | power_shot | ×4,5 🗡 nổ vùng 2,5 ô | 30 | 14 s | 🌰💥 Hạt nổ |
| 40 | Gió | Mưa Tên Gió | GIỮ `star_rain_3` (50→40) | rain | 3 đợt × ×2,8 🗡 | 34 | 14 s | 🏹🌧️ Mưa tên |
| 50 | Thực vật | Rừng Gai | MỚI | slow_zone | vùng gai 3 ô 5 s, ×3,5 🗡 + chậm | 40 | 20 s | 🌿🌵 Rừng gai |
| 50 | Gió | Bão Gió | MỚI | rain | 4 đợt × ×2,8 🗡 vùng 3 ô | 44 | 20 s | 💨🌪️ Bão gió |
Nội tại Bơ: chạy +10%, giảm hồi chiêu 10%, chí mạng ×2 → ×3, xuyên. Giữ 5, mới 5.
**Tổng 35 chiêu mốc: GIỮ 15** (9 chiêu gói + 6 biến thể) **+ MỚI 20**. Tên chiêu mới là tên tạm. Mô tả trong game: 1 câu ≤ 8 từ + hàng chip 💧 · ⏱ · icon "mạnh theo" 🗡/🛡 + ⭐ bậc (mẫu D1 của v1.00).

## 3. Luật chọn chiêu và đánh thường
- Trận có **1 đánh thường + 3 chiêu tự chọn** (ô 1, 2, 3 = K / L / Space như hiện, không thêm phím, không thêm nút).
- Mỗi mốc 10/20/30/40/50 mở **1 chiêu mỗi dòng** (Kem 3, Bơ 2, Sữa 2) vào "kho chiêu". Người chơi mang **3 chiêu bất kỳ từ mọi dòng đã mở** (cho phép 3 chiêu cùng dòng); chưa đủ 3 chiêu thì ô trống (Bơ và Sữa ở cấp 10 có 2 chiêu).
- Thay chiêu: **Balo → tab Sách** (màn có sẵn, `skillPopup.tsx`): chạm chiêu trong kho rồi chạm ô 1/2/3 cần thay. Không đổi trong lúc đánh. Mở thêm ở Căn cứ/Làng/Tạm dừng nếu Dev xác nhận không cần màn mới (mặc định chỉ Balo → Sách).
- Cấp 3–9: chiêu nhập môn nằm ô 1, bị thay khi có chiêu cấp 10 (cơ chế K hiện tại). Nghi thức mở gói I/II/III hiện có không dùng khi cờ bật (mở theo cấp thuần).
- Giữ: sách chỉ nâng bậc, không thêm ô; bậc ±10%/bậc áp cho chiêu mốc.

## 4. Mô phỏng cân bằng (bảng tính, giả định)
Mô hình (tệp tạm ngoài repo, 60 s, bước 0,1 s): chỉ số theo Mục 1, chiêu theo Mục 2, bậc sách 1, không đồ phụ. **So theo bộ 3 chiêu mạnh nhất của mỗi nghề** trong kho chiêu đã mở ở cấp đó (thử mọi tổ hợp 3 chiêu, lấy tổ hợp "tổng sức" cao nhất).
Quái chuẩn cấp L: thủ = 2 + 0,9L; đánh = 4 + 1,6L, 2 quái, mỗi quái 1 đòn/s. Diện rộng = bầy 5 quái. Chiêu khiên/giáp/choáng/chậm giảm sát thương nhận theo thời gian hiệu lực ÷ hồi chiêu. Né đòn giả định: Kem 40%, Bơ 30%, Sữa 0%. "Sống" = giây sống trước 2 quái, **cắt ở 45 s** khi tính tổng (sống vô hạn không phải sức mạnh thật). "Tổng sức" = căn bậc ba (DPS đơn × DPS diện rộng × sống); Lệch so với trung bình 3 nghề. **Giả định, chưa đo trên game thật.**

| Cấp | Nghề | Bộ 3 chiêu mạnh nhất | DPS đơn | DPS diện rộng | Sống (s) | Tổng sức | Lệch |
|---|---|---|---|---|---|---|---|
| 10 | Sữa | Khiên Sao, Giáp Đá | 90 | 90 | 26 | 60 | +12% |
| 10 | Kem | Cầu Lửa, Tia Băng, Tia Sét | 97 | 131 | 11 | 51 | −4% |
| 10 | Bơ | Tên Xuyên Lá, Tên Gió | 98 | 133 | 9 | 50 | −7% |
| 30 | Sữa | Nện Đất, Khiên Neo, Tường Đá | 172 | 204 | 51 | 117 | +5% |
| 30 | Kem | Sét Chuỗi, Mưa Lửa, Tường Băng | 221 | 460 | 11 | 104 | −7% |
| 30 | Bơ | Bẫy Dây Leo, Tên Chẻ Ba, Dây Trói | 233 | 360 | 17 | 113 | +2% |
| 50 | Sữa | Chém Kim, Động Đất, Núi Chắn | 245 | 348 | 42 | 152 | −3% |
| 50 | Kem | Vòng Băng, Sét Chuỗi, Bão Tuyết | 327 | 813 | 15 | 157 | −1% |
| 50 | Bơ | Tên Chẻ Ba, Dây Trói, Bão Gió | 391 | 693 | 16 | 164 | +4% |

Kết quả: mọi ô trong ±12% (≤ ±15%). Mặt trội: Sữa sống gấp 2,5–5 lần (cấp 50: 42 s so với 15–16 s; chưa cắt còn lâu hơn), Kem DPS diện rộng cao nhất (cấp 50: 813), Bơ DPS đơn cao nhất từ cấp 30 (cấp 50: 391, chí mạng ×3) và diện rộng gần Kem nhờ xuyên.
Điểm cần chú ý: (1) cấp 10 Sữa +12% vì Sữa sống lâu khi chỉ có 2 chiêu (giảm sát thương Giáp Đá nếu playtest thấy trâu quá); (2) cấp 30 Bơ diện rộng gần Kem (360 so với 460, Kem vẫn dẫn); (3) chiêu 40/50 hồi lâu nên mô hình duy trì ít chọn chúng (Bơ cấp 50 chọn Bão Gió): nên chiêu to dùng làm "nút to" và cần playtest thật xem người chơi có chọn không. Hệ số 40/50 đã nhân 1,4 so với bản đầu để đáng chọn.
Cân bằng tổ đội (2–3 người): không đổi `partyScale`/`maxHitPct`; đo bằng playtest boss Rừng/Mỏ (Hank/Ben).

## 5. Golden n=1: giữ nguyên bằng cờ tắt mặc định
Vì sao có nguy cơ: bot golden dùng chiêu (`sim/bot.ts`), gọi `skillsFor(content, cls, lvl)` không cờ và `referenceHeroStats` đọc `classes.json`. Đổi trực tiếp `classes.json` hoặc `skills.json` sẽ đổi golden (PD-418 cấm Rừng/Làng/lõi).
Cách làm (4 cổng, như tiền lệ sách/Ấn đi qua `applySkillProgress` bằng cờ):
1. **Không sửa** `classes.json`, `skills.json`, `progression.json`, `src/sim/golden/*`. Tạo bảng riêng `classKit.json` (chỉ số mới Mục 1, bảng chiêu mới/mốc/số Mục 2). Chỉ đọc khi cờ `classKit` bật (tùy chọn World/nhân vật, mặc định **tắt**); `skillsFor` và `characterStats` không cờ → đường cũ y hệt.
2. **Chí mạng, hồi máu %, xuyên chỉ chạy khi cờ bật**; ở cờ tắt không gọi RNG thêm (đổi thứ tự RNG sẽ làm lệch bit golden, nên cổng này quan trọng nhất) và không cộng thêm gì vào bước tính.
3. 20 chiêu MỚI có cờ `kitOnly`; 15 chiêu GIỮ đổi mốc/số nằm trong `classKit.json` (không sửa `skills.json`); `skillsFor` bỏ qua cả hai khi không cờ.
4. App bật cờ cho người chơi thật qua tuỳ chọn khởi tạo World (cùng chỗ cờ nhân vật hiện có); bot/golden/`balance.test.ts` không bật.
Xong khi (Dev): `npm run test` phần `src/sim/golden/*` 0 khác biệt, `skills.test`, `skillBooks.test`, `classes.test`, `balance.test` đạt, `node tools/check-boundaries.mjs` sạch; thêm test "cờ tắt = bit cũ" và "cờ bật: chí mạng dùng RNG của World, cùng seed cùng kết quả".
Hệ quả chấp nhận: bản sim online/LAN cần cùng cờ ở mọi người trong phòng (host quyết định, đã là cách cờ World khác hoạt động) → Ben soát.

## 6. Ước tính, tệp, rủi ro, câu hỏi mở
**Ước tính ~12–14 ngày công** (2 Dev + Dom + QC), ~2,4–2,8M token (tăng từ 9–11 ngày của v1.01 vì 35 chiêu, 20 chiêu mới):
- Dev BE sim/domain ~4 ngày: `classKit.json` + schema, `characterStats` đọc bảng mới khi cờ, chí mạng / xuyên / hồi máu %, giảm hồi chiêu nghề, kho chiêu + chọn 3 chiêu tự do, test golden.
- Dev BE content ~3 ngày: 35 chiêu mốc (20 MỚI dùng lại hành vi có sẵn; chỉnh tham số choáng/chậm/hút/đẩy lùi nếu hành vi hiện thiếu, Ben xác nhận).
- Dev FE ~3,5 ngày: Balo → Sách có kho chiêu theo dòng + 3 ô thay chiêu, pop-up chip/⭐, hiện chí mạng/giảm hồi chiêu, Chiến lực.
- Dom ~2 ngày: 20 icon chiêu mới + icon dòng (🔥❄️⚡💨🌿⚔️⛰️), kiểm 667×375 và 932×430 không cuộn.
- QC + playtest ~2 ngày.
**Tệp sẽ đụng (dự kiến, Dev xác nhận):** MỚI `src/content/data/classKit.json`; `src/content/schemas.ts`; `src/domain/character/{stats,skills,power}.ts`; `src/sim/{hero,skills,world,projectiles}.ts`; `src/ui/skillPopup.tsx` + màn Balo → Sách; test tương ứng. KHÔNG đụng `classes.json`, `skills.json`, `src/sim/golden/*`.
**Rủi ro:** (1) RNG chí mạng lệch golden nếu không khoá cờ (cổng 2); (2) số cân bằng chưa đo thật; (3) Sữa hồi 1%/s + Giáp Đá/Núi Chắn có thể quá trâu ở tổ đội; (4) phòng online cần cùng cờ; (5) trẻ chưa đọc: kho 10–15 chiêu + chọn tự do dễ ngợp, cần icon lớn, nhóm theo dòng, gợi ý bộ 3 mặc định; (6) một số hiệu ứng (hút, đẩy lùi, choáng khi bắn) có thể chưa có trong hành vi hiện có, nếu thiếu thì đơn giản hóa thành chậm.
**Câu hỏi mở cho Harry (mặc định ghi sẵn, không chặn việc):**
- Q1. Tên và dòng 20 chiêu mới có ổn? Cần anh trả lời: OK hay đổi tên. Mặc định: OK, tên tạm.
- Q2. 6 biến thể sách cũ (Khiên Neo, Sấm Rền, Tên Chẻ Ba, Dây Trói, Lửa Nảy, Tường Băng) thành chiêu mốc riêng khi cờ bật, sách biến thể không còn dùng trong chế độ mới? Cần anh trả lời: đồng ý / giữ sách biến thể song song. Mặc định: đồng ý (tránh hai hệ chồng nhau).
- Q3. Chiến lực: chỉnh công thức (Phòng thủ ×1 thay ×2, cộng quy đổi hồi máu/chí mạng/giảm hồi chiêu) hay giữ? Mặc định: chỉnh, làm cùng đợt.
Giả định tạm PO (ghi PO-DECISIONS sau khi Harry duyệt): giữ 3 phím; chiêu nhập môn cấp 3 giữ tới cấp 10; bậc sách ±10%/bậc; số [tạm] chỉnh bằng playtest.

## Lịch sử
- v1.02 · 2026-12-27 · Sửa lỗi v1.01: mỗi dòng chiêu có chiêu riêng ở mốc 10/20/30/40/50 (Kem 3×5, Bơ 2×5, Sữa 2×5 = 35; GIỮ 15, MỚI 20), chọn 3 chiêu tự do từ kho, mô phỏng theo bộ 3 mạnh nhất (±12%), ước tính 12–14 ngày · (PO) Mia · K-251227-107
- v1.01 · 2026-12-27 · Viết lại theo IN-28: chỉ số 3 nghề cũ → mới, 15 chiêu mốc 10/20/30/40/50 theo dòng hệ, luật 3 chiêu + đánh thường, mô phỏng cân bằng (±12%), golden qua cờ `classKit`, ước tính 9–11 ngày · (PO) Mia · K-251227-107
- v1.00 · 2026-12-26 · Tạo bản đề xuất (Phần A–D), đo từ code nhánh docs-us-ac-tc; chưa chạy test · (PO) Mia · K-251226-94
