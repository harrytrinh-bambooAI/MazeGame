Phiên bản: v1.00 · 2026-12-28

# Soát icon ↔ hiệu ứng chiêu và icon giao diện · 0.8.0 so với 0.8.1 (B-K-251228-272)

(Designer) Dom · theo lời Harry 28/12: "hàng loạt icon bị mất hiệu ứng, bị thay đổi có vẻ sai và không hợp lý" và "có những cái skin với icon là một kiểu nhưng hiệu ứng lại một kiểu".

**Tổng: đã soát 112/112 chiêu (35 chiêu gốc + 55 chiêu theo vũ khí + 22 dạng 2) trên cả 0.8.0 và 0.8.1; 33 icon giao diện trên 27 màn (HUD, Balo + 6 nhóm, Tạm dừng × 3 khổ 667×375 / 844×390 / 932×430).**
Lệch: **1 Cao · 3 Vừa · 2 Thấp.**

## 1. Kết luận chính (đọc trước)
- **0.8.1 không đổi gì về hiệu ứng chiêu và icon chiêu so với 0.8.0.** Máy so: `git diff v0.8.0 v0.8.1` không chạm `public/assets/**`, `classKit.json`, `combat.json`, `src/game/view/FxView.ts`, `ActorView.ts`, `HudScene.ts`, `art/**`. Chạy thật: 112/112 chiêu phát cùng một clip hiệu ứng ở hai bản (2 chiêu khác nhau chỉ do lúc chụp có quái dính dây hay không, không phải lỗi).
- Các chỗ "icon một kiểu, hiệu ứng một kiểu" **đã có từ 0.8.0** (bản gom icon mới + chiêu theo vũ khí + dạng 2). Harry thấy ở 0.8.1 vì đây là lần đầu chơi các chiêu này trên điện thoại.
- Ảnh trước/sau bên dưới vì vậy giống nhau ở phần chiêu; mỗi lệch có thêm **1 ảnh dải clip** (icon bên trái, các khung hiệu ứng bên phải) để thấy rõ chỗ không khớp.
- 0.8.1 có đổi icon giao diện (dấu so ▲▼ → icon `cmp_up/cmp_down`, 🪙 → icon vàng, ô Balo xếp 2 cột ở khổ thấp): chỉ 1 chỗ đáng sửa (L06).

## 2. Bảng lệch
Cột **Đồng bộ** = skin (vũ khí / hình nhân vật cầm khi tung) · icon · hiệu ứng · hệ có cùng một kiểu không.

| # | Mục | 0.8.0 | 0.8.1 | Ảnh (trái 0.8.0 / phải 0.8.1) | Đồng bộ (skin · icon · hiệu ứng · hệ) | Mức | Đề xuất đúng | Commit nghi gây ra |
|---|---|---|---|---|---|---|---|---|
| L01 | **Búa Lao Xa** (Hộ vệ, Búa, Kim, dạng 2 của Búa Lao) | rơi về clip sấm cũ `thunder_step_2` | như 0.8.0 | `dom/L01-bua-lao-xa-ingame.png` · dải clip `dom/L01-bua-lao-xa.png` | skin Búa ✔ · icon búa lao bạc ✔ · **hiệu ứng tia sét vàng + vòng ✖** · hệ Kim ✖ (sét vàng là kiểu hệ Sét/Ánh sáng) | **Cao** | Dùng clip búa lao `kit_guardian_kim_20_hammer` như dạng 1 (lao xa hơn: kéo vệt dài hơn). Gốc: `MazeScene.ts:833` chỉ nhận đúng id `kit_guardian_kim_20` và `kit_guardian_kim_20_hammer`, dạng 2 id `…_v1` lọt ra ngoài → hình mặc định. Sửa: so theo id gốc (`counterpart`/bỏ hậu tố `_v1`) | `0cf377e2` (nối 22 dạng 2, K-251227-183) |
| L02 | **Sét Chuỗi** (Phù thuỷ, Gậy 1 tay, Sét) | đạn bay là quả cầu **vàng** `fx_magic.light_orb_big`; chỉ dải nảy là tím | như 0.8.0 | `dom/L02-set-chuoi-ingame.png` · `dom/L02-set-chuoi.png` | skin Gậy ✔ · icon xích vàng + nút tím ½ · **đạn vàng ✖** · hệ Sét ✖ (SKILL-VFX §2: Sét tím-trắng, "KHÔNG vàng") | Vừa | Đạn bay đổi sang đạn tím-trắng hệ Sét (vẽ 1 clip đạn 4 khung theo §3, hoặc dùng đầu đạn `kit_mage_set_10`); icon đổi xích sang tím `#B266FF` nút trắng | `e05f07b1` (K-251227-121, gán `light_orb_big` tạm cho Sét Chuỗi), không do 0.8.1 |
| L03 | **Lưới Dây Trói** (Xạ thủ, Súng, Thực vật, dạng 2) | đổi kiểu chiêu sang trói (`root_zone`) nhưng hiện bẫy dây leo cũ `vine_trap_2_v` (bẫy của Cung) | như 0.8.0 | `dom/L03-luoi-day-troi-ingame.png` · `dom/L03-luoi-day-troi.png` | skin Súng ✔ · icon lưới trên súng ✔ · **hiệu ứng vòng dây leo của Cung ✖** · hệ Thực vật ✔ | Vừa | Dùng lưới chấm của Súng `kit_ranger_thucvat_20_gun` + lớp quấn `…_wrap` khi trói (như Dây Trói Nhanh của Súng) thay vì bẫy Cung | `0cf377e2` (dạng 2 đổi `slow_zone` → `root_zone`, `rootOn()` mặc định `vine_trap_2_v`) |
| L04 | **21 chiêu dạng 2 còn lại** (Búa 3, Gậy 2 tay 6, Súng 3, Nỏ 4, Pháo 4 + L01/L03 ở trên) | dùng nguyên clip dạng 1; chỉ khác số viên / cỡ vùng | như 0.8.0 | `dom/L04-dang2-lua-doi-ingame.png` · `dom/L04-dang2-chung-clip.png` | skin ✔ · icon riêng (huy hiệu 2, hình khác: 2 cầu, 3 đạn quạt, 1 quả lớn…) · hiệu ứng = dạng 1 ½ · hệ ✔ | Vừa | Ngắn hạn: chấp nhận (cùng hệ, cùng hình bóng); đợt sau vẽ biến thể nhẹ cho dạng 2 (màu viền đậm hơn + dấu "2" nhỏ trên khung chớp đầu) để bé thấy đang dùng dạng 2. Cần PO chốt có làm không | `0cf377e2` (dạng 2 chỉ chép JSON, không có clip) |
| L05 | **Giáp Búa Kim** (Hộ vệ, Búa, Kim) | icon búa trong khung lục giác năng lượng; hiệu ứng là vòng cọc kim loại đứng quanh bé | như 0.8.0 | `dom/L05-giap-bua-kim-ingame.png` · `dom/L05-giap-bua-kim.png` | skin Búa ✔ · icon khiên năng lượng · hiệu ứng tường cọc ½ · hệ Kim ✔ | Thấp | Thêm viền cyan sáng + chớp đầu sao 4 cánh lên vòng cọc cho giống "giáp năng lượng" của icon; hoặc icon đổi thành búa + vòng cọc | `88f17e1f` (clip Búa, K-251227-169) |
| L06 | **Balo: ô trang bị ở khổ thấp** (667×375, 844×390, 932×430) | 6 ô mỗi bên xếp 1 cột, dây nối gọn | ô xếp 2 cột × 3 hàng; ô vũ khí / tay phụ đè lên người nhân vật, dây nối bắt chéo qua thân | `dom/ui-667-03-bag-g1.png` (+ 844, 932) | không phải chiêu | Thấp | Giữ 2 cột nhưng thu nhỏ hình nhân vật (scale ~0,8) để ô không đè; dây nối đi vòng ngoài, không cắt qua mặt / thân | `c9504af2` (B-K-251228-266) |

## 3. Không lệch (đã soát, đúng)
- **Chiêu gốc 35/35** (Kiếm, Gậy 1 tay, Cung): mỗi chiêu phát đúng clip riêng của nó (Khiên Sao, Giáp Đá, Lao Kim, Dậm Đất, Khiên Neo, Tường Đá, Chém Kim, Động Đất, Hộ Thần Sáng, Núi Chắn, 15 chiêu Phù thuỷ trừ L02, 10 chiêu Xạ thủ). Tường Đá / Dây Trói có `fx` là `rock` / `vine` không có trong atlas nhưng code tra sang clip riêng `kit_guardian_tho_30` / `kit_ranger_thucvat_30` → hiện đúng.
- **Chiêu theo vũ khí 55/55** (Búa 10, Gậy 2 tay 15, Súng 10, Nỏ 10, Pháo 10): đúng clip riêng, đúng màu hệ.
- **Dạng 2: 22/22 có icon riêng** (huy hiệu số 2), icon khớp tên.
- **Icon chiêu ở HUD và Balo → Sách**: 112/112 chiêu có khung icon riêng trong `icons_skills`, HUD hiện đúng icon chiêu đang gắn ở K.
- **HUD** (Dừng, Balo, Gợi ý, Máu, Dùng, K/L/Space, nút đánh J, minimap): giống hệt 0.8.0 ở 3 khổ.
- **Balo 6 nhóm** (Trang bị, Bình, Sách, Đá, Sao, Đã bán): icon nhóm không đổi; dấu so ▲▼ đổi sang icon `cmp_up/cmp_down` và 🪙 sang icon vàng ở 0.8.1 là cố ý (K-245) và rõ hơn.
- **Tạm dừng**: 3 nút icon (🔄 🏠 🔒) nay đều 52 px; chữ "Đổi người chơi" ngắn lại. Đúng hướng.

## 4. Cách soát (để chạy lại)
- Hai worktree tạm: v0.8.1 (`53a6c5a6`, cổng 5370) và v0.8.0 (`405a67ad`, cổng 5371); khổ 667×375 cảm ứng (isMobile, hasTouch, ×2).
- Mỗi chiêu: tạo nhân vật đúng nghề, ép vũ khí, gán chiêu vào ô K, bấm nút cảm ứng `touch-k`, chụp ở +230 ms và +480 ms, ghi tên mọi clip `fx_*` đang phát. Script: `/tmp/b272/sweep.mjs` (không đưa vào repo).
- Ảnh dải clip: icon `icons_skills@2x` + khung clip từ atlas `fx_*@2x`.
- Giới hạn: vùng giữ (băng, lưới) của chiêu trước đôi khi còn trên màn ở ảnh chiêu sau; chiêu lao (dash) xong trước lúc chụp nên L01 dựa vào tên clip ghi được (`fx_skills.thunder_step_2.side`) + ảnh dải clip. Font Be Vietnam Pro không nạp được trong worktree (node_modules liên kết ngoài) nên chữ dùng font dự phòng; không ảnh hưởng icon.

## 5. Luật dùng lâu dài (Harry 28/12)
Khi vẽ, đối chiếu hay sáng tác mới (Dom, Heather): mô tả skin phải tương ứng với **hệ**, với **icon** và với **thuộc tính** (sau này gồm cả trấn phái). Mỗi bảng soát / spec hiệu ứng có cột "Đồng bộ".

## Lịch sử
- v1.00 · 2026-12-28 · tạo bản đầu: 112/112 chiêu × 2 bản, 27 màn UI, 6 lệch · (Designer) Dom, B-K-251228-272
