Phiên bản: v1.01 · 2027-01-01

# Màn chào 0.9.8: đủ 6 nhân vật bên trái, đủ 5 boss bên phải
Thẻ K-251231-784, K-251231-865 · (Designer) Dom (DES-1) · **Harry chốt mẫu B ngày 01/01/2027 (H-56)**. Dev làm được ngay.
- **Mục tiêu:** bên trái đủ 6 nghề, bên phải đủ 5 boss, nhận ra được từng con; tên game, số phiên bản và nút vẫn rõ; tải nhẹ hơn hôm nay.
- **Nguồn:** lời Harry 31/12 và 01/01; `src/ui/splashArt.ts`, `src/ui/splash.tsx` trên `rc/0.9.8` (9e68ad8b); hình trong `art/sprites`.
- **Ngoài phạm vi:** nghề Người Gọi Thú trong game; chữ, nút, âm thanh của màn chào (giữ nguyên).

Ảnh chuẩn để dev so: **`splash-098/splash_B_v2.jpg`** (v1 và v2 cạnh nhau, 4 khổ màn, ca có hai nút). Ảnh Harry duyệt: `splash-098/splash_v1.jpg`.
Mã thử đã chạy được trong app: `splash-098/splashArt.proto.ts.txt` (đọc tờ ảnh mới). Dùng để tham khảo, không chép nguyên vào game.

## 1. Mẫu đã chốt
Mẫu B: Rồng Nhật Thực, Hiệp sĩ máy, Nấm khổng lồ, Gấu rêu, Cua pha lê; bỏ 2 quái thường đang có ở màn chào. Mẫu A (một rồng lớn) không làm.

v2 so với ảnh đã duyệt: phe trái giữ nguyên từng số; phe phải chỉ đổi vị trí, cỡ và lớp để bớt che nhau.

| Boss | Cỡ v1 → v2 | Phần nhìn thấy v1 → v2 (đo trên khung tĩnh) |
|---|---|---|
| Rồng Nhật Thực | 2,9 → 3,5 | 69 % → 79 % |
| Hiệp sĩ máy | 2,2 → 2,0 | 75 % → 90 % |
| Nấm khổng lồ | 2,2 → 1,95 | 99 % → 99 % |
| Gấu rêu | 2,05 → 1,85 | 100 % → 99 % |
| Cua pha lê | 1,95 → 1,85 | 100 % → 100 % |

## 2. Toạ độ và cỡ
Dùng hệ toạ độ sẵn có: khung 1280×720 nằm giữa màn, `s = min(rộng / 1280, cao / 720)`; (x, y) là điểm dưới chân; k là độ phóng của ô 128. **Một bảng dùng cho mọi khổ.** Neo của mọi hình: điểm (64, 112) trong ô 128, giống atlas game.

Bảng này có sẵn trong `splash_cast.json`, mục `slots`: dev đọc từ đó, không gõ lại số. Lớp 1 vẽ trước (xa nhất).

| Lớp | Hình | Bên | x | y | k | Khung tĩnh (clip / khung, đếm từ 0) |
|---|---|---|---|---|---|---|
| 1 | Rồng Nhật Thực `boss_eclipse_dragon` | phải, lật | 1012 | 560 | 3,5 | `attack` / 1 |
| 2 | Dược Sĩ `alchemist_f` | trái | 162 | 562 | 2,3 | `idle` / 0 |
| 3 | Pháp sư `mage_m` | trái | 500 | 563 | 2,3 | `attack` / 2 |
| 4 | Người Gọi Thú `summoner_f` | trái | 312 | 564 | 2,3 | `attack` / 2 |
| 5 | Nấm khổng lồ `boss_giant_mushroom` | phải, lật | 1184 | 564 | 1,95 | `idle` / 0 |
| 6 | Hiệp sĩ máy `boss_mech_knight` | phải, lật | 838 | 566 | 2,0 | `idle` / 0 |
| 7 | Hộ vệ `guardian_m` | trái | 380 | 634 | 2,55 | `block` / 1 |
| 8 | Sát Thủ `assassin_m` | trái | 86 | 642 | 2,55 | `idle` / 0 |
| 9 | Gấu rêu `boss_moss_bear` | phải, lật | 968 | 648 | 1,85 | `idle` / 0 |
| 10 | Xạ thủ `ranger_f` | trái | 234 | 650 | 2,55 | `attack` / 2 |
| 11 | Cua pha lê `boss_crystal_crab` | phải, lật | 1156 | 655 | 1,85 | `idle` / 0 |

Số tính sẵn theo khổ, để dev đối chiếu. Mỗi ô là `x, y chân · cạnh ô 128`, đơn vị px của màn hình:

| Hình | 667×375 | 932×430 (tai thỏ) | iPad 1024×768 | PC 1920×1080 |
|---|---|---|---|---|
| Dược Sĩ | 85, 293 · 153 | 181, 336 · 176 | 130, 546 · 236 | 243, 843 · 442 |
| Người Gọi Thú | 163, 294 · 153 | 270, 337 · 176 | 250, 547 · 236 | 468, 846 · 442 |
| Pháp sư | 261, 293 · 153 | 382, 336 · 176 | 400, 546 · 236 | 750, 844 · 442 |
| Sát Thủ | 45, 334 · 170 | 135, 383 · 195 | 69, 610 · 261 | 129, 963 · 490 |
| Xạ thủ | 122, 339 · 170 | 224, 388 · 195 | 187, 616 · 261 | 351, 975 · 490 |
| Hộ vệ | 198, 330 · 170 | 311, 379 · 195 | 304, 603 · 261 | 570, 951 · 490 |
| Rồng Nhật Thực | 527, 292 · 233 | 688, 334 · 268 | 810, 544 · 358 | 1518, 840 · 672 |
| Hiệp sĩ máy | 437, 295 · 133 | 584, 338 · 153 | 670, 549 · 205 | 1257, 849 · 384 |
| Nấm khổng lồ | 617, 294 · 130 | 791, 337 · 149 | 947, 547 · 200 | 1776, 846 · 374 |
| Gấu rêu | 504, 338 · 123 | 662, 387 · 141 | 774, 614 · 189 | 1452, 972 · 355 |
| Cua pha lê | 602, 341 · 123 | 774, 391 · 141 | 925, 620 · 189 | 1734, 982 · 355 |

- **Tai thỏ:** ở 932×430 khung đã lùi vào 84 px mỗi bên, lớn hơn vùng tai thỏ (dưới 60 px), nên không cộng thêm `--sa-*` cho hình.
- **Nút Bắt đầu:** không che hình nào ở khung tĩnh (đo với bề rộng nút lớn nhất, ở PC).
- **Khi hàng nút có từ 2 nút** (Thoát hoặc Cài app): dời cả khung lên **56** đơn vị (`oy -= 56 * s`; v1.00 ghi 40, tính lại thì nút Thoát còn chạm chân Gấu rêu). Đã chụp 2 nút ở 667×375; **chưa thử** 3 nút.

## 3. Thứ tự lớp (dưới → trên)
1. Nền, mê cung, hai chùm sáng, sàn, tia quanh quả cầu: giữ như hôm nay.
2. **Viền tối (vignette): dời xuống đây**, trước nhân vật. Hôm nay nó nằm trên cùng nên hai bạn ngoài rìa bị chìm.
3. **Mới:** hai vầng sáng sau lưng hai phe, `lighter`, tâm y 470, bán kính 330: trái x 305 `rgba(70,130,255,.42)`, phải x 1005 `rgba(255,96,40,.36)`.
4. Nhân vật và boss, xếp theo y tăng dần (cột Lớp ở §2).
5. Quả cầu, đạn, vòng sóng, hạt, chớp sáng; rồi tên game, số phiên bản, nút (HTML, không đổi).

## 4. Chuyển động
- **Vào sân, phe trái:** 6 bạn chạy từ trái (x − 760), bạn gần quả cầu đi trước: bắt đầu 900 ms, cách nhau 150 ms, mỗi bạn 1600 ms.
- **Vào sân, phe phải:** boss chạy vào từ x + 700. Rồng bắt đầu 1200 ms, dài 2100 ms; sau đó Hiệp sĩ máy, Nấm, Gấu, Cua bắt đầu lúc 1450 / 1600 / 1750 / 1900 ms, mỗi con dài 1700 ms. Tất cả đứng yên trước 3,7 s.
- **Vòng lặp 6,6 s, từ 3,7 s**, mỗi lúc chỉ một bạn ra đòn để bé kịp nhìn:

| Mốc trong vòng | Ai | Hiệu ứng (có sẵn, trừ sóng còi nằm trong khung hình mới) |
|---|---|---|
| 0 | Xạ thủ | mũi tên → Hiệp sĩ máy |
| 850 ms | Người Gọi Thú | thổi còi, vòng sóng hổ phách |
| 1700 ms | Pháp sư | cầu lửa → Rồng Nhật Thực |
| 2550 ms | Sát Thủ | vung song đao, tia tím |
| 3400 ms | Dược Sĩ | ném bình, tia xanh chanh |
| 4250 ms | Hộ vệ | chém kiếm, vòng xanh |
| 5300 ms | Rồng Nhật Thực | ra đòn, rung nhẹ; Hộ vệ giơ khiên |

- **Khung có trong tờ ảnh:** 6 nhân vật có `idle` 4, `run` 8, `attack` 6 (Sát Thủ 8); Hộ vệ thêm `block` 4. Rồng có `idle` 4, `move` 6, `attack` 4. Bốn boss còn lại chỉ có `idle` 4, `move` 6: vào sân rồi đứng thở.
- **Giảm chuyển động:** một khung tĩnh theo cột "Khung tĩnh" ở §2, không chạy vòng lặp (như cơ chế hôm nay).

## 5. Hình có sẵn và hình mới
- **Có sẵn:** 5 nghề, 5 boss, hiệu ứng, sàn.
- **Mới:** Người Gọi Thú, 18 khung SVG hướng ngang (`idle` 4, `run` 8, `attack_horn` 6), nguồn `art/src/summoner_rig.mjs`. Harry nhận hình này (H-56). Đã vào tờ ảnh màn chào, **chưa vào atlas của game**. Cho nghề trong game còn thiếu: mặt trước, lưng, Trượng Bạn Thú, các clip còn lại.
- **Dấu nhận ra ở cỡ nhỏ:** Sát Thủ = song đao, áo tím hồng · Dược Sĩ = giáp than, bồn xanh chanh · Xạ thủ = mũ nhọn xanh lá, cung · Người Gọi Thú = mõm và tai sói, sừng vàng · Hộ vệ = khiên lam · Pháp sư = áo choàng dài, gậy sáng · Rồng = quầng nhật thực, cánh trắng · Hiệp sĩ máy = kiếm dựng · Nấm = mũ tím chấm hồng · Gấu = lưng rêu xanh · Cua = gai pha lê.

## 6. Tờ ảnh `splash_cast`
Nhánh `art/098-splash`. Nguồn: `art/splash/cast.json` + SVG có sẵn. Đóng lại: `npm run assets:splash` (cần `cwebp`). Atlas và `manifest.json` của game không đổi.

| Cách | Máy @1x | Máy @2x |
|---|---|---|
| Hôm nay (nạp nguyên atlas) | 5,6 MB | 14,5 MB |
| Mục tiêu cho B ở v1.00 | 1,3 MB | 2,9 MB |
| **Tờ ảnh thật, WebP 86, cả JSON** | **0,81 MB** (1 trang) | **1,99 MB** (4 trang) |

- Ở `public/assets/splash/`: `splash_cast.json` + `splash_cast-0.webp`; `splash_cast@2x.json` + `splash_cast-0@2x.webp` … `splash_cast-3@2x.webp`. 194 khung, gồm cả hiệu ứng và 4 ô sàn.
- JSON tự đủ: `images` (các trang), `clips` (tên, khung, nhịp, lặp), `frames` (`page`, `res`, `frame`, `spriteSourceSize`), `slots` (§2), `anchor`. Màn chào **không cần tải `manifest.json`** nữa.
- Mỗi khung có `res` riêng (rồng 2 / 4, nhân vật và boss 1,5 / 3, hiệu ứng 1 / 2): khi vẽ, dùng `res` của khung thay cho số 1 hoặc 2 chung. `spriteSourceSize.y` của rồng có thể âm vì quầng nhật thực vượt ô 128.
- Tên clip đã gọn: `idle` của Sát Thủ là `idle_hammer` trong game, `attack` của Xạ thủ là `attack_bow`; ánh xạ đủ ở `art/splash/cast.json`.
- Lưu ý: hôm nay màn chào vô tình tải sẵn atlas 3 nghề cho game. Bỏ cách đó thì phần này tải sau, lúc vào game; dev cần đo thời gian vào làng trước / sau.

## 7. Việc của dev
1. `splashArt.ts`: đọc `splash_cast` thay cho manifest + atlas; vẽ theo `slots`; dùng `res` của từng khung.
2. Đổi lớp theo §3, lịch theo §4, khung tĩnh theo §2.
3. Dời khung lên 56 khi có từ 2 nút; tính lại khi nút Cài app hiện muộn.
4. Lưu ngoại tuyến: `vite.config.ts` đang đưa tệp trong `public/` (trừ atlas, giọng đọc) vào phần tải sẵn lúc cài, nên tờ ảnh sẽ bị tải cả hai cỡ, thêm 2,8 MB. Loại `assets/splash/` khỏi phần đó, chỉ lưu cỡ máy dùng, và thử mở màn chào khi mất mạng.
5. Giữ luật hiện có: thiếu ảnh nào thì bỏ qua hình đó, tên game và nút vẫn dùng được.

**Xong khi:** ảnh ở 667×375, 932×430, 1024×768, 1920×1080 khớp `splash_B_v2.jpg`; không cuộn; nút ≥ 44 px; hình màn chào tải không quá 0,85 / 2,1 MB; các test có mở màn chào xanh: `splash`, `quit_button`, `mobile_shell`, `b392_sharp`.

## 8. Câu đã chốt
| Mã | Câu hỏi | Trả lời |
|---|---|---|
| DQ-784-1 | Bên phải chọn A hay B? | **B, đủ 5 boss** (Harry, 01/01/2027, H-56) |
| DQ-784-2 | Hình Người Gọi Thú (mũ sói, còi vàng) dùng làm gốc cho 0.9.8? | **Được** (Harry, 01/01/2027, H-56) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-01 | chốt mẫu B; xếp lại 5 boss; bảng số 4 khổ màn; tờ ảnh thật và dung lượng; dời 56 khi có 2 nút; việc cho dev (K-251231-865) | (Designer) Dom |
| v1.00 | 2026-12-31 | tạo: 6 nhân vật, 2 phương án boss, toạ độ, lớp, chuyển động, dung lượng | (Designer) Dom |
