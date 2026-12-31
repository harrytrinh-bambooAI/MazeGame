Phiên bản: v1.00 · 2026-12-31

# Màn chào 0.9.8: đủ 6 nhân vật bên trái, boss hiện trọn bên phải
Thẻ K-251231-784 · (Designer) Dom (DES-1) · **chờ Harry chọn A hay B**, dev làm sau khi có câu trả lời.
- **Mục tiêu:** bên trái đủ 6 nghề, bên phải có boss thấy trọn; tên game, số phiên bản và nút vẫn rõ; tải nhẹ hơn hôm nay.
- **Nguồn:** lời Harry 31/12; `src/ui/splashArt.ts`, `src/ui/splash.tsx` trên `feat/duoc-si-097` (b026a23b); hình trong `art/sprites`.
- **Ngoài phạm vi:** nghề Người Gọi Thú trong game; chữ, nút, âm thanh của màn chào (giữ nguyên).

Ảnh: `splash-098/splash_v1.jpg` (trước / sau, A và B, 4 khổ màn), `splash-098/A_667_hai_nut.jpg` (khi có thêm nút Thoát).
Mã thử đã chạy được trong app: `splash-098/splashArt.proto.ts.txt`. Đây là bản tham khảo để lấy số, không chép nguyên vào game.

## 1. Hai phương án bên phải
| | A (đề xuất) | B |
|---|---|---|
| Hình | Rồng Nhật Thực lớn + Nấm Chiến Giáp + Sói Thép Rêu (2 quái đang có) | cả 5 boss, bỏ 2 quái |
| Được | một điểm nhấn, bóng dáng rõ ở 667×375 | đủ mặt boss |
| Mất | chỉ thấy 1 boss | các boss che nhau, phe phải rối và nặng hơn phe trái |

## 2. Toạ độ và cỡ
Dùng hệ toạ độ sẵn có: khung 1280×720 nằm giữa màn, `s = min(rộng / 1280, cao / 720)`; (x, y) là điểm dưới chân; k là độ phóng của ô 128. **Một bảng dùng cho mọi khổ**, không có toạ độ riêng theo máy.

| Nhân vật (trái → phải) | Hàng | x | y | k | Tư thế ở bản tĩnh (clip hướng ngang / khung) |
|---|---|---|---|---|---|
| Sát Thủ `assassin_m` | trước | 86 | 642 | 2,55 | `idle_hammer` / 0 |
| Dược Sĩ `alchemist_f` | sau | 162 | 562 | 2,3 | `idle` / 0 |
| Xạ thủ `ranger_f` | trước | 234 | 650 | 2,55 | `attack_bow` / 2 |
| Người Gọi Thú (mới) | sau | 312 | 564 | 2,3 | `attack_horn` / 2 |
| Hộ vệ `guardian_m` | trước | 380 | 634 | 2,55 | `block` / 1 |
| Pháp sư `mage_m` | sau | 500 | 563 | 2,3 | `attack_wand` / 2 |

| Phe phải (lật ngang) | x | y | k | Tư thế ở bản tĩnh |
|---|---|---|---|---|
| **A** · `boss_eclipse_dragon` | 1008 | 566 | 3,7 | `attack` / 1 |
| A · `creep_nam_dam` | 896 | 644 | 2,4 | `idle` / 0 |
| A · `creep_soi_thep` | 1136 | 650 | 2,4 | `idle` / 0 |
| **B** · `boss_eclipse_dragon` | 1004 | 562 | 2,9 | `attack` / 1 |
| B · `boss_mech_knight` | 828 | 563 | 2,2 | `idle` / 0 |
| B · `boss_giant_mushroom` | 1162 | 564 | 2,2 | `idle` / 0 |
| B · `boss_moss_bear` | 940 | 646 | 2,05 | `idle` / 0 |
| B · `boss_crystal_crab` | 1148 | 652 | 1,95 | `idle` / 0 |

Kết quả theo khổ (hero trước = 90 px của ô 128 × k × s):

| Khổ | s | Lề trái-phải / trên-dưới của khung | Hero trước cao khoảng | Đã chụp |
|---|---|---|---|---|
| 667×375 | 0,521 | 0 / 0 | 120 px | A, B |
| 932×430 | 0,597 | 84 / 0 px | 137 px | A |
| 1024×768 (iPad) | 0,800 | 0 / 96 px | 184 px | A |
| 1920×1080 | 1,500 | 0 / 0 | 344 px | A, B |

- **Tai thỏ:** ở 932×430 khung đã lùi vào 84 px mỗi bên, lớn hơn vùng tai thỏ (dưới 60 px), nên không cần cộng thêm `--sa-*` cho hình.
- **Khi hàng nút có từ 2 nút** (Thoát hoặc Cài app): dời cả khung lên 40 đơn vị (`oy -= 40 * s`) để nút không che chân. Đã thử 2 nút ở 667×375; **chưa thử** đủ 3 nút.

## 3. Thứ tự lớp (dưới → trên)
1. Nền, mê cung, hai chùm sáng, sàn, tia quanh quả cầu: giữ như hôm nay.
2. **Viền tối (vignette): dời xuống đây**, trước nhân vật. Hôm nay nó nằm trên cùng nên hai bạn ngoài rìa bị chìm.
3. **Mới:** hai vầng sáng sau lưng hai phe, `lighter`, tâm y 470, bán kính 330: trái x 305 `rgba(70,130,255,.42)`, phải x 1005 `rgba(255,96,40,.36)`.
4. Nhân vật và boss, xếp theo y tăng dần (hàng sau vẽ trước).
5. Quả cầu, đạn, vòng sóng, hạt, chớp sáng; rồi tên game, số phiên bản, nút (HTML, không đổi).

## 4. Chuyển động
- **Vào sân:** 6 bạn chạy từ trái, bạn gần quả cầu đi trước: bắt đầu 900 ms, cách nhau 150 ms, mỗi bạn 1600 ms. Boss vào lúc 1200 ms, mất 2100 ms. Tất cả đứng yên trước 3,4 s.
- **Vòng lặp 6,6 s, từ 3,7 s**, mỗi lúc chỉ một bạn ra đòn để bé kịp nhìn:

| Mốc trong vòng | Ai | Hiệu ứng (có sẵn, trừ sóng còi nằm trong khung hình mới) |
|---|---|---|
| 0 | Xạ thủ | mũi tên → quái nấm |
| 850 ms | Người Gọi Thú | thổi còi, vòng sóng hổ phách |
| 1700 ms | Pháp sư | cầu lửa → boss |
| 2550 ms | Sát Thủ | vung song đao, tia tím |
| 3400 ms | Dược Sĩ | ném bình, tia xanh chanh |
| 4250 ms | Hộ vệ | chém kiếm, vòng xanh |
| 5300 ms | Boss | ra đòn, rung nhẹ; Hộ vệ giơ khiên |

- Phương án B: mục tiêu của Xạ thủ là `boss_mech_knight`; các boss khác chỉ đứng thở.
- **Giảm chuyển động:** một khung tĩnh theo cột "Tư thế ở bản tĩnh", không chạy vòng lặp (như cơ chế hôm nay).

## 5. Hình có sẵn và hình mới
- **Có sẵn:** 5 nghề, 5 boss, 2 quái, hiệu ứng, sàn.
- **Mới:** Người Gọi Thú, 18 khung SVG hướng ngang (`idle` 4, `run` 8, `attack_horn` 6), nhánh `art/098-splash` (8c8e99de), nguồn `art/src/summoner_rig.mjs`. **Chưa vào atlas.** Cho 0.9.8 còn thiếu: mặt trước, lưng, Trượng Bạn Thú, các clip còn lại.
- **Dấu nhận ra ở cỡ nhỏ:** Sát Thủ = song đao, áo tím hồng · Dược Sĩ = giáp than, bồn xanh chanh · Xạ thủ = mũ nhọn xanh lá, cung · Người Gọi Thú = mõm và tai sói, sừng vàng · Hộ vệ = khiên lam · Pháp sư = áo choàng dài, gậy sáng.

## 6. Dung lượng tải
Hôm nay màn chào nạp nguyên atlas của từng nhân vật. Nếu cứ thêm nghề theo cách đó (chưa tính Người Gọi Thú) thì tăng lên 9,2 / 23,9 MB. Đề xuất: **một tờ ảnh riêng cho màn chào**, chỉ chứa khung cần dùng.

| Cách | Máy @1x | Máy @2x |
|---|---|---|
| Hôm nay | 5,6 MB | 14,5 MB |
| **A, tờ riêng, PNG** | 2,0 MB | 5,1 MB |
| **A, tờ riêng, WebP 86** (đề xuất) | 1,0 MB | 2,3 MB |
| B, tờ riêng, WebP 86 | 1,3 MB | 2,9 MB |

- Số đo trên tờ ảnh thử, gồm cả hiệu ứng và sàn; chưa tính `manifest.json` (0,45 MB, hôm nay cũng tải). Tờ thử còn chứa 2 quái cả ở phương án B.
- Cỡ khung: @1x hero 1,5 lần, boss 2 lần; @2x hero 3 lần, boss 4 lần. Ở máy tính, hình nét hơn hôm nay vì boss được phóng to nhiều.
- Lưu ý: hôm nay màn chào vô tình tải sẵn atlas 3 nghề cho game. Bỏ cách đó thì phần này tải sau, lúc vào game; dev cần đo thời gian vào làng trước / sau.
- Rồng: xuất khung với `viewBox="0 -24 128 152"`. Quầng nhật thực vượt mép trên của ô 128, để nguyên sẽ thấy vết cắt ngang.

## 7. Việc của dev (sau khi Harry chọn)
1. Dựng tờ ảnh `splash_cast` từ SVG (khung ở §2 và §4, kèm `run` / `move`), hai mức cỡ; không đụng atlas của game.
2. Thay 3 hero + 2 quái + 1 boss trong `splashArt.ts` bằng bảng §2; đổi lớp theo §3, lịch theo §4, khung tĩnh theo §4.
3. Dời khung lên 40 khi có từ 2 nút; tính lại khi nút Cài app hiện muộn.
4. Giữ luật hiện có: thiếu ảnh nào thì bỏ qua hình đó, tên game và nút vẫn dùng được.

**Xong khi:** ảnh ở 667×375, 932×430, 1024×768, 1920×1080 khớp `splash_v1.jpg`; không cuộn; nút ≥ 44 px (hôm nay 190×56 ở 667×375); màn chào tải không quá số của phương án đã chọn; các test có mở màn chào xanh: `splash`, `quit_button`, `mobile_shell`, `b392_sharp`.

## 8. Câu chờ Harry
| Mã | Câu hỏi | Mặc định |
|---|---|---|
| DQ-784-1 | Bên phải chọn A (một rồng lớn) hay B (cả 5 boss)? | A |
| DQ-784-2 | Hình Người Gọi Thú (mũ sói, còi vàng) dùng làm gốc cho 0.9.8 được chưa? | được |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | tạo: 6 nhân vật, 2 phương án boss, toạ độ, lớp, chuyển động, dung lượng | (Designer) Dom |
