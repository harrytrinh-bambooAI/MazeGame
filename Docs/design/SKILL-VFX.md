Phiên bản: v1.03 · 2026-12-27

# Hiệu ứng chiêu riêng (IN-41a): chuẩn hiệu ứng + lô 1

Nguồn: lời Harry 27/12 (H-26 = CÓ: chiêu không dùng hiệu ứng có sẵn / mượn nữa); `Docs/design/SKILL-VFX-AUDIT.md` v1.00 (Justin, df9bd48); mẫu phong cách `Docs/design/CLASS-KIT-ICONS.md` v1.00. Thẻ K-251227-132, (Designer) Dom.

- **Nơi để:** atlas `fx_skills` (cùng chỗ 16 clip cũ, chia trang `fx_skills-0/-1…`). SVG ở `art/sprites/fx_skills/<id clip>_side/NN.svg`, nguồn vẽ `art/src/skill_vfx_lot1.mjs` (gọi từ `art/src/skills_packs.mjs` bằng `addSkillVfxLot1(CLIPS, GEN)`). Chạy lại: `node art/src/skills_packs.mjs && npm run assets`.
- **Tên clip:** = id chiêu trong `src/content/data/classKit.json`. Phần phụ thêm hậu tố: `_hit` (lúc trúng), `_counter` (tia trả đòn), `_shield` (phần khiên của chiêu có hai phần).
- **Clip cũ:** giữ nguyên byte (16 clip, 105 khung); chỉ thêm clip mới. Khi Dev nối xong, clip cũ chỉ còn cho đường classKit tắt.
- **Sheet soát:** `Docs/qa/skill-vfx/sheet-lot1.png` (mọi khung, khung 128 px, nền cỏ tối, vòng mờ = bán kính vùng 54 px).

## 1. Phong cách chung
- Anh hùng ngầu, kiểu truyện tranh: viền mực `#14122B` dày 2–3 px, hình góc cạnh (sao 4 cánh, mảnh kim cương, đá góc), quầng sáng tròn. Không mặt cười, không tim, không hình tròn mềm kiểu em bé.
- Mỗi chiêu một hình bóng riêng, nhìn ra được mà không cần màu (lốc phễu, lưới ô vuông, nắm đấm đá, nhát chém vòng…). Màu chỉ để biết hệ.
- Không máu, không khói đen đặc (tro dùng tím xám mờ ≤ 0,35).
- Chớp đầu (sao 4 cánh trắng + quầng màu hệ) ở khung 0–1 của chiêu một lần: báo "đã trúng" cho trẻ chưa biết đọc.

## 2. Bảng màu theo hệ
Mỗi hệ 4 màu: lõi sáng · chính · phụ · đậm. Hằng số `PAL` trong `skill_vfx_lot1.mjs`.

| Hệ | Lõi sáng | Chính | Phụ | Đậm | Ghi chú |
|---|---|---|---|---|---|
| Lửa | `#FFF6C8` | `#FFD23F` | `#FF7A1A` | `#C8321A` | đá núi lửa dùng màu Thổ đậm |
| Băng-Nước | `#DDFBFF` | `#7FE9FF` | `#2FA8FF` | `#1B5FCC` | bông tuyết trắng |
| Sét | `#FFFFFF` | `#D9B8FF` | `#B266FF` | `#6A2BD9` | tím-trắng, KHÔNG vàng (vàng là hệ ánh sáng của clip cũ) |
| Gió | `#FFFFFF` | `#C8FFF1` | `#5FE0C8` | `#2A9C8E` | lá bay dùng màu Thực vật |
| Thực vật | `#E6FFB0` | `#9BFF3C` | `#2F8F4E` | `#1F5F38` | |
| Kim | `#FFFFFF` | `#DDE6F5` | `#B9C6DC` | `#5B6478` | nhấn vàng `#FFD23F` + cyan Hộ vệ `#2DE2FF` |
| Thổ | `#F2D2A0` | `#D9A86C` | `#A8703F` | `#5E4230` | rêu `#6F8F4A` |

## 3. Khung, thời lượng, cỡ theo loại clip
Khung sprite 128 × 128, neo atlas (64,112), chỉ hướng `side`.

| Loại | Vẽ quanh | Số khung | fps | Thời lượng | Lặp | Game dùng thế nào |
|---|---|---|---|---|---|---|
| Đạn | bay ở y = 64, hướng sang phải, bóng (64,112) | 4 | 14–16 | 250–290 ms | có | xoay theo hướng bay |
| Trúng (đạn) | tâm (64,64) | 5–6 | 20–24 | 200–300 ms | không | phát một lần ở điểm trúng |
| Vùng giữ (làm chậm, lưới) | tâm (64,64), vòng r = 54 | 8 | 14 | ~570 ms | không, giữ khung cuối | phóng theo bán kính thật, `holdMs` = thời gian vùng |
| Sóng / chém tại chỗ | tâm (64,64), lan tới r = 54 | 6–8 | 16–20 | 300–500 ms | không | phóng theo bán kính |
| Đòn rơi (mỗi đợt) | tâm (64,64), r = 54 | 7–8 | 16–18 | 390–500 ms | không | phát một lần mỗi đợt `strike` |
| Trụ tường | đứng trên đất, chân (64,112), rộng ~52 | 6 | 16 | 375 ms | không, giữ khung cuối | rải nhiều trụ dọc đoạn tường |
| Dải nảy | ngang hết 128 ở y = 64, mốc 1 px hai mép | 5 | 20 | 250 ms | không | kéo giãn giữa hai quái |
| Khiên trước mặt | tâm (96,66), nhìn nghiêng (ngang × 0,46) | 6 | 14 | 430 ms | có | bám trước mặt, xoay theo hướng nhìn |
| Khiên 360° | tâm (64,64), r ≈ 38–46 | 6 | 12 | 500 ms | có | bám tâm bé, không xoay |

## 4. Lô 1: 19 chiêu, 23 clip mới, 142 khung
Lô 1 = 4 chiêu chỉ có vòng màu (VT) + 15 chiêu mượn khác hệ / khác nghề (KH) trong audit. "Nơi nối" là việc của Dev (Designer không sửa `src/`).

| # | Chiêu | Id chiêu | Hệ | Trước (mượn) | Clip mới | Loại | Nơi nối (cho Dev) |
|---|---|---|---|---|---|---|---|
| 1 | Mưa Lửa | `kit_mage_lua_30` | Lửa | VT: đĩa cam + tia | `kit_mage_lua_30` | đòn rơi | `FxView.skillStrike`: CLIP theo id chiêu thay vì fx `piston` (event strike cần mang id chiêu hoặc fx mới) |
| 2 | Núi Lửa | `kit_mage_lua_50` | Lửa | VT: đĩa cam | `kit_mage_lua_50` | đòn rơi | như #1 |
| 3 | Lốc Xoáy | `kit_ranger_gio_30` | Gió | VT: đĩa `telegraph` | `kit_ranger_gio_30` | vùng giữ | `FxView.skillZone`: thêm CLIP cho fx mới (đổi `params.fx` trong classKit.json), `holdMs = ev.ms` |
| 4 | Bão Gió | `kit_ranger_gio_50` | Gió | VT: chớp tròn | `kit_ranger_gio_50` | đòn rơi | như #1 (fx `telegraph`) |
| 5 | Khiên Sao | `kit_guardian_kim_10` | Kim | lục giác `fx_magic.star_shield` | `kit_guardian_kim_10` | khiên trước mặt | `ActorView.updateShield`: key theo chiêu đang bật (hiện cứng `fx_magic.star_shield`) |
| 6 | Khiên Sao · trả đòn | `kit_guardian_kim_10` | Kim | đạn `arrow_pierce` của Bơ | `kit_guardian_kim_10_counter` | đạn | `params.counterFx` → id clip này; tra đạn thêm atlas `fx_skills` (FxView đang tìm trong `['fx_ranged','fx_magic']`) |
| 7 | Giáp Đá | `kit_guardian_tho_10` | Thổ | lục giác `star_shield` | `kit_guardian_tho_10` | khiên 360° | `ActorView.updateShield` (tách key theo chiêu; vị trí = tâm bé, không cộng hướng nhìn) |
| 8 | Nện Đất | `kit_guardian_tho_20` | Thổ | búa sấm `thunder_step_2_v` | `kit_guardian_tho_20` | sóng | `FxView.skillZone` nhánh `slam`: chọn clip theo chiêu (params slam cần key riêng) |
| 9 | Tường Đá | `kit_guardian_tho_30` | Thổ | trụ khiên vàng `star_shield_1_v` | `kit_guardian_tho_30` | trụ tường | `FxView.skillBarrier`: thêm fx `rock` (`Barrier['fx']` ở sim/world.ts:121), pitch ~40 như băng |
| 10 | Chém Kim | `kit_guardian_kim_40` | Kim | búa sấm + sóng vàng | `kit_guardian_kim_40` | sóng | như #8 |
| 11 | Động Đất | `kit_guardian_tho_40` | Thổ | búa sấm (r 256) | `kit_guardian_tho_40` | sóng | như #8 |
| 12 | Hộ Thần Ánh Sáng | `kit_guardian_kim_50` | Kim | lục giác `star_shield` + tia xanh | `kit_guardian_kim_50` | khiên 360° | như #7 |
| 13 | Núi Chắn · khiên | `kit_guardian_tho_50` | Thổ | lục giác `star_shield` | `kit_guardian_tho_50_shield` | khiên 360° | như #7 (`shield_slam` phát shieldOn) |
| 14 | Núi Chắn · sóng | `kit_guardian_tho_50` | Thổ | búa sấm `thunder_step_2_v` | `kit_guardian_tho_50` | sóng | như #8 (`shield_slam` phát zoneOn) |
| 15 | Tia Băng | `kit_mage_bang_10` | Băng | đạn súng `gun_bolt` của Bơ | `kit_mage_bang_10` | đạn | `params.fx` → id clip; tra đạn thêm atlas `fx_skills` |
| 16 | Tia Băng · trúng | `kit_mage_bang_10` | Băng | `hit_ranger` | `kit_mage_bang_10_hit` | trúng | MazeScene `heroShotGone`: trúng chọn `<fx>_hit` nếu có clip, không thì như cũ |
| 17 | Sét Chuỗi | `kit_mage_set_20` | Sét | vệt LỬA `fireball_1_v` | `kit_mage_set_20` | dải nảy | `FxView.bounceTrail`: key theo fx đạn (event `skillBounce` cần mang fx/id chiêu) |
| 18 | Lưới Điện | `kit_mage_set_30` | Sét | búa sấm + sóng vàng | `kit_mage_set_30` | vùng giữ | `FxView.skillZone` (slow_zone fx `slam` → fx mới), `holdMs = ev.ms` |
| 19 | Bão Lửa | `kit_mage_lua_40` | Lửa | bão ÁNH SÁNG `light_storm_3` | `kit_mage_lua_40` | đòn rơi | như #1 (fx `light`) |
| 20 | Bão Tuyết | `kit_mage_bang_50` | Băng | mưa SAO `star_rain_3` của Bơ | `kit_mage_bang_50` | đòn rơi | như #1 (fx `star`) |
| 21 | Hạt Nổ | `kit_ranger_thucvat_40` | Thực vật | đạn `arrow_pierce` | `kit_ranger_thucvat_40` | đạn | như #15 |
| 22 | Hạt Nổ · nổ | `kit_ranger_thucvat_40` | Thực vật | nổ LỬA `fire_burst` | `kit_ranger_thucvat_40_hit` | trúng (vùng r 54) | `heroShotGone` nhánh `aoe > 0`: dùng `<fx>_hit` nếu có, phóng theo bán kính nổ thay vì 1,2 |
| 23 | Tên Chẻ Ba | `kit_ranger_gio_20` | Gió | đạn `arrow_pierce` | `kit_ranger_gio_20` | đạn | như #15 (3 mũi do `fireHeroShot` count/spread) |

Gợi ý nối ít sửa nhất (đề xuất, Dev/Ben quyết): một chỗ tra "clip theo id chiêu trước, rồi mới theo fx cũ" dùng chung cho skillZone / skillStrike / skillBarrier / bounceTrail / updateShield; đạn và trúng chỉ cần thêm `fx_skills` vào danh sách atlas tra + đổi `params.fx` trong classKit.json.

## 5. Kế hoạch lô 2 (16 chiêu còn lại + phần thiếu chung)
| Nhóm | Chiêu / việc | Clip dự kiến |
|---|---|---|
| Chiêu mượn cùng hệ / clip cũ (CH), 16 chiêu | Lao Kim (`kim_20`), Khiên Neo (`kim_30`), Cầu Lửa (`lua_10`), Tia Sét (`set_10`), Lửa Nảy (`lua_20`), Vòng Băng (`bang_20`), Tường Băng (`bang_30`), Sóng Nước (`bang_40`), Mưa Sét (`set_40`), Thiên Lôi (`set_50`), Tên Xuyên Lá (`thucvat_10`), Tên Gió (`gio_10`), Bẫy Dây Leo (`thucvat_20`), Dây Trói (`thucvat_30`), Mưa Tên Gió (`gio_40`), Rừng Gai (`thucvat_50`) | ~22 clip (đạn + trúng cho 4 chiêu bắn, bẫy + quấn cho Dây Trói) |
| 3 chiêu nhập môn | Khiên Sao · Nhập môn, Tên Xuyên Lá · Nhập môn, Tia Lửa | 3–4 clip, đơn giản hơn bản mốc |
| Clip "lúc tung" | 35 id trong CAST của `FxView.skillCast` | 7 clip theo dòng (Kim/Thổ/Lửa/Băng/Sét/Thực vật/Gió), không phải 35 |
| Hiệu ứng trên quái | chậm / choáng / bị trói | 3 clip nhỏ trên đầu quái |

Animation nhân vật theo dòng (`skill_guard_*`, `skill_cast_*`, `skill_bow_*`) nằm ở rig nhân vật, tách thẻ riêng sau lô 2.

## 5b. Lô 2 đã vẽ: 16 chiêu, 22 clip mới, 131 khung (Heather, K-251227-154)
Nguồn vẽ `art/src/skill_vfx_lot2.mjs` (gọi từ `skills_packs.mjs` bằng `addSkillVfxLot2(CLIPS, GEN)`); cùng atlas `fx_skills`, tên clip = id chiêu, hậu tố `_hit` (trúng) / `_wrap` (quấn trên quái). Sheet soát: `Docs/qa/heather-lot1/clips-a.png`, `clips-b.png`, `clips-c.png` (khung 128 px, vòng mờ = r 54). Clip cũ và lô 1 giữ nguyên. Phần chưa làm ở lô này: 3 chiêu nhập môn, clip "lúc tung" 7 dòng, 3 hiệu ứng trên quái (chậm / choáng / trói) và hình "Tên Chẻ Ba" mới có ở lô 1.

| # | Chiêu | Id chiêu | Hệ | Clip mới (khung · loại) | Nơi nối (cho Dev) |
|---|---|---|---|---|---|
| 1 | Lao Kim | `kit_guardian_kim_20` | Kim | `kit_guardian_kim_20` (6 · sóng/vệt lao, mũi tiến sang phải) | chỗ phát hiệu ứng lúc lao (dash) của chiêu; neo tâm (64,64), lật theo hướng lao |
| 2 | Khiên Neo | `kit_guardian_kim_30` | Kim | `kit_guardian_kim_30` (6 · trụ tường, giữ khung cuối) | `FxView.skillBarrier`: fx mới `steel`/theo id chiêu, chân (64,112), `durationMs` 4000 |
| 3 | Cầu Lửa | `kit_mage_lua_10` | Lửa | `kit_mage_lua_10` (4 · đạn) + `kit_mage_lua_10_hit` (6 · trúng, nổ vùng r 54) | `params.fx` → id clip; `heroShotGone` nhánh `aoe > 0` dùng `<fx>_hit`, phóng theo `aoeRadius` |
| 4 | Tia Sét | `kit_mage_set_10` | Sét | `kit_mage_set_10` (4 · đạn) + `kit_mage_set_10_hit` (5 · trúng) | `params.fx` → id clip; trúng chọn `<fx>_hit` |
| 5 | Lửa Nảy | `kit_mage_lua_20` | Lửa | `kit_mage_lua_20` (4 · đạn) + `kit_mage_lua_20_hit` (5 · trúng, dùng cho mỗi lần nảy) | `params.fx` → id clip; mỗi nảy phát `_hit` tại quái |
| 6 | Vòng Băng | `kit_mage_bang_20` | Băng | `kit_mage_bang_20` (8 · vùng giữ, giữ khung cuối) | `FxView.skillZone`, `holdMs = durationMs` (5000), phóng theo `radius` 160 |
| 7 | Tường Băng | `kit_mage_bang_30` | Băng | `kit_mage_bang_30` (6 · trụ tường, giữ khung cuối) | `FxView.skillBarrier` fx `ice` (đã có nhánh băng), thay clip theo id chiêu |
| 8 | Sóng Nước | `kit_mage_bang_40` | Băng | `kit_mage_bang_40` (7 · sóng lan) | `FxView.skillZone` nhánh sóng, phóng theo `radius` 256 |
| 9 | Mưa Sét | `kit_mage_set_40` | Sét | `kit_mage_set_40` (7 · đòn rơi, 4 tia/đợt) | `FxView.skillStrike`: clip theo id chiêu, mỗi đợt `waves` phát một lần, phóng theo `radius` 118 |
| 10 | Thiên Lôi | `kit_mage_set_50` | Sét | `kit_mage_set_50` (8 · đòn rơi, 1 cột sét to) | như #9, `radius` 256 |
| 11 | Tên Xuyên Lá | `kit_ranger_thucvat_10` | Thực vật | `kit_ranger_thucvat_10` (4 · đạn) + `_hit` (5 · trúng) | `params.fx` → id clip; trúng `<fx>_hit` |
| 12 | Tên Gió | `kit_ranger_gio_10` | Gió | `kit_ranger_gio_10` (4 · đạn) + `_hit` (5 · trúng) | như #11 |
| 13 | Bẫy Dây Leo | `kit_ranger_thucvat_20` | Thực vật | `kit_ranger_thucvat_20` (8 · vùng giữ, giữ khung cuối) | `FxView.skillZone` (đổi `params.fx` `vine` → clip chiêu), `holdMs = durationMs` 4500 |
| 14 | Dây Trói | `kit_ranger_thucvat_30` | Thực vật | `kit_ranger_thucvat_30` (8 · vùng thắt lại r ~44) + `kit_ranger_thucvat_30_wrap` (6 · lặp, quấn thân quái) | vùng như #13 (`radius` 44); `_wrap` gắn lên quái trong `rootMs` 3000, tâm (64,64) |
| 15 | Mưa Tên Gió | `kit_ranger_gio_40` | Gió | `kit_ranger_gio_40` (7 · đòn rơi, 5 mũi tên/đợt) | như #9, `radius` 104 |
| 16 | Rừng Gai | `kit_ranger_thucvat_50` | Thực vật | `kit_ranger_thucvat_50` (8 · vùng giữ, giữ khung cuối) | như #13, `radius` 192, `holdMs` 5000 |

Màu theo bảng §2 (Sét tím-trắng, đúng DQ-VFX-03 TẠM). Dùng cùng gợi ý nối ít sửa nhất của §4 (một chỗ tra "clip theo id chiêu trước, rồi mới theo fx cũ").

## 5d. Chiêu Xạ thủ theo vũ khí: 30 chiêu, 45 clip mới, 270 khung (Dom, K-251227-170)
Nguồn vẽ `art/src/skill_vfx_ranger_weapon.mjs` (chạy riêng: `node art/src/skill_vfx_ranger_weapon.mjs && npm run assets`), atlas RIÊNG `fx_skills_ranger` (bundle core) nên `fx_skills` / `fx_weapons` giữ nguyên byte. Tên clip = id chiêu, hậu tố `_hit` (trúng) / `_wrap` (quấn trên quái). Sheet soát: `Docs/qa/dom-weapon-skill-vfx/gun.png`, `crossbow.png`, `beam_cannon.png` (cột đỏ = clip đang mượn, khung 128 px, vòng mờ = r 54). Màu hệ Thực vật / Gió như chiêu gốc (§2).

Dấu nhận vũ khí: **Súng** = nhiều viên NHỎ, nhanh (hạt/giọt, vạch tốc độ; vùng = nhiều chấm nhỏ dày). **Nỏ** = mũi NẶNG thân gỗ đầu rộng như `crossbow_bolt` (bẫy/trói RỘNG, cọc nỏ cắm đất, dây dày). **Pháo** = năng lượng CYAN lõi trắng như `cannon_shot` (nổ lan vòng kép, lưới ô/lục giác; màu hệ chỉ để nhấn).

Nối cho Dev (ít sửa nhất): (1) thêm `'fx_skills_ranger'` vào danh sách atlas tra đạn (`FxView` dòng tìm clip đạn, cạnh `'fx_skills'`) và tra clip kỹ năng (`skillSprite`, cạnh `'fx_skills', 'fx_weapons'`); (2) đổi `params.fx` của 30 chiêu dưới đây thành id chiêu (các nhánh `kit_*` → clip theo id, `<fx>_hit` đã có sẵn); (3) quấn trên quái: chỗ đang cứng `kit_ranger_thucvat_30_wrap` trong `FxView` (bẫy trói) đổi thành `<id clip vùng>_wrap` nếu có.

| # | Vũ khí | Id chiêu | Mô tả game | Fx đang mượn | Clip mới (khung) | Hình | Nơi nối |
|---|---|---|---|---|---|---|---|
| 1 | Súng | `kit_ranger_thucvat_10_gun` | Hai viên xuyên. | `arrow_pierce` | `kit_ranger_thucvat_10_gun` (4) + `kit_ranger_thucvat_10_gun_hit` (5) | 2 hạt xanh nhọn bay song song, vạch tốc độ trắng. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit` |
| 2 | Súng | `kit_ranger_gio_10_gun` | Hai viên gió. | `arrow` | `kit_ranger_gio_10_gun` (4) + `kit_ranger_gio_10_gun_hit` (5) | 2 giọt gió trắng-ngọc, đuôi gió xoắn ngắn. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit` |
| 3 | Súng | `kit_ranger_thucvat_20_gun` | Lưới dây nhỏ. | `vine` | `kit_ranger_thucvat_20_gun` (8) | hạt bắn rải kín vòng rồi nảy tua dây mảnh nối nhau thành lưới chấm. | `skillZone` `radius` 136, `holdMs` 3500 |
| 4 | Súng | `kit_ranger_gio_20_gun` | Chùm 5 viên. | `kit_ranger_gio_20` | `kit_ranger_gio_20_gun` (4) + `kit_ranger_gio_20_gun_hit` (5) | viên gió mảnh có vòng gió nhỏ quanh, rất ngắn. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit` |
| 5 | Súng | `kit_ranger_thucvat_30_gun` | Trói ngắn, nhanh. | `vine` | `kit_ranger_thucvat_30_gun` (8) + `kit_ranger_thucvat_30_gun_wrap` (6) | 4 vòng dây MẢNH quanh thân + hạt nhỏ (khác bản gốc: dây dày + lá to). | `skillZone` `radius` 40, giữ 5000 ms; `_wrap` lên quái trong `rootMs` 2200 |
| 6 | Súng | `kit_ranger_gio_30_gun` | Lốc nhỏ. | `kit_ranger_gio_30` | `kit_ranger_gio_30_gun` (8) | 3 lốc mini chạy vòng trong vùng, bụi gió chấm. | `skillZone` `radius` 160, `holdMs` 2500 |
| 7 | Súng | `kit_ranger_thucvat_40_gun` | Đạn nổ nhỏ. | `kit_ranger_thucvat_40` | `kit_ranger_thucvat_40_gun` (4) + `kit_ranger_thucvat_40_gun_hit` (6) | quả hạt nhỏ có vỏ sọc, đuôi tia; trúng = vỡ vỏ, hạt văng kín vòng. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit`, phóng theo `aoeRadius` 136 |
| 8 | Súng | `kit_ranger_gio_40_gun` | Mưa đạn dày. | `star` | `kit_ranger_gio_40_gun` (7) | 9 viên nhỏ cắm chéo xuống vùng, mỗi viên một chớp nhỏ. | `skillStrike` mỗi đợt (4), `radius` 88 |
| 9 | Súng | `kit_ranger_thucvat_50_gun` | Gai nhỏ dày. | `vine` | `kit_ranger_thucvat_50_gun` (8) | ~26 gai NHỎ mọc dày khắp vòng, mọc từ ngoài vào. | `skillZone` `radius` 168, `holdMs` 4200 |
| 10 | Súng | `kit_ranger_gio_50_gun` | Xả sáu đợt. | `kit_ranger_gio_50` | `kit_ranger_gio_50_gun` (7) | 3 hàng viên gió quét chéo + vòng gió xoay. | `skillStrike` mỗi đợt (6), `radius` 160 |
| 11 | Nỏ | `kit_ranger_thucvat_10_crossbow` | Mũi nặng xuyên. | `arrow_pierce` | `kit_ranger_thucvat_10_crossbow` (4) + `kit_ranger_thucvat_10_crossbow_hit` (5) | mũi nỏ đầu lá xanh, dây leo quấn thân, vạch tốc độ. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit` |
| 12 | Nỏ | `kit_ranger_gio_10_crossbow` | Mũi nỏ xa, đau. | `arrow` | `kit_ranger_gio_10_crossbow` (4) + `kit_ranger_gio_10_crossbow_hit` (5) | mũi lưỡi gió trắng, 2 vòng gió xoắn quanh thân. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit` |
| 13 | Nỏ | `kit_ranger_thucvat_20_crossbow` | Bẫy rộng, lâu. | `vine` | `kit_ranger_thucvat_20_crossbow` (8) | 5 cọc nỏ cắm quanh mép, dây leo dày căng giữa cọc + chéo qua tâm. | `skillZone` `radius` 192, `holdMs` 5500 |
| 14 | Nỏ | `kit_ranger_gio_20_crossbow` | Hai mũi nặng. | `kit_ranger_gio_20` | `kit_ranger_gio_20_crossbow` (4) + `kit_ranger_gio_20_crossbow_hit` (5) | mũi gió nặng, cánh đuôi kép, lốc vạch. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit` |
| 15 | Nỏ | `kit_ranger_thucvat_30_crossbow` | Trói lâu, rộng. | `vine` | `kit_ranger_thucvat_30_crossbow` (8) + `kit_ranger_thucvat_30_crossbow_wrap` (6) | 3 dây dày + kẹp thép ngang thân. | `skillZone` `radius` 56, giữ 6500 ms; `_wrap` lên quái trong `rootMs` 4000 |
| 16 | Nỏ | `kit_ranger_gio_30_crossbow` | Lốc lớn, lâu. | `kit_ranger_gio_30` | `kit_ranger_gio_30_crossbow` (8) | một lốc phễu TO neo bởi mũi nỏ cắm tâm, 3 tay xoắn dày quét hết vòng. | `skillZone` `radius` 232, `holdMs` 3500 |
| 17 | Nỏ | `kit_ranger_thucvat_40_crossbow` | Nổ lớn, đau. | `kit_ranger_thucvat_40` | `kit_ranger_thucvat_40_crossbow` (4) + `kit_ranger_thucvat_40_crossbow_hit` (6) | mũi nỏ buộc quả hạt nổ ở đầu; trúng = nổ lớn lá văng + cọc ở tâm. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit`, phóng theo `aoeRadius` 192 |
| 18 | Nỏ | `kit_ranger_gio_40_crossbow` | Mưa nỏ rộng. | `star` | `kit_ranger_gio_40_crossbow` (7) | 3 mũi nỏ nặng cắm chéo xuống rộng, đất nứt + vòng gió. | `skillStrike` mỗi đợt (2), `radius` 130 |
| 19 | Nỏ | `kit_ranger_thucvat_50_crossbow` | Gai rất rộng. | `vine` | `kit_ranger_thucvat_50_crossbow` (8) | 8 gai TO cao quanh mép + 1 cọc nỏ ở tâm, dây nối gai. | `skillZone` `radius` 232, `holdMs` 6000 |
| 20 | Nỏ | `kit_ranger_gio_50_crossbow` | Bão nỏ rộng. | `kit_ranger_gio_50` | `kit_ranger_gio_50_crossbow` (7) | xoáy bão rộng, 4 mũi nỏ xoay vòng rồi cắm vào tâm. | `skillStrike` mỗi đợt (3), `radius` 224 |
| 21 | Pháo | `kit_ranger_thucvat_10_beam_cannon` | Tia pháo xuyên. | `arrow_pierce` | `kit_ranger_thucvat_10_beam_cannon` (4) + `kit_ranger_thucvat_10_beam_cannon_hit` (6) | cầu năng lượng cyan, lõi lá lime, vòng quay lime. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit`, phóng theo `aoeRadius` 96 |
| 22 | Pháo | `kit_ranger_gio_10_beam_cannon` | Pháo nổ lan. | `arrow` | `kit_ranger_gio_10_beam_cannon` (4) + `kit_ranger_gio_10_beam_cannon_hit` (6) | cầu cyan lõi xoắn gió, vòng trắng-ngọc. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit`, phóng theo `aoeRadius` 112 |
| 23 | Pháo | `kit_ranger_thucvat_20_beam_cannon` | Lưới năng lượng. | `vine` | `kit_ranger_thucvat_20_beam_cannon` (8) | lưới ô vuông cyan phủ vòng, nút giao là mầm lime, chớp chạy dọc dây. | `skillZone` `radius` 176, `holdMs` 5000 |
| 24 | Pháo | `kit_ranger_gio_20_beam_cannon` | Ba tia pháo. | `kit_ranger_gio_20` | `kit_ranger_gio_20_beam_cannon` (4) + `kit_ranger_gio_20_beam_cannon_hit` (6) | tia năng lượng thuôn dài cyan, viền gió trắng. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit`, phóng theo `aoeRadius` 80 |
| 25 | Pháo | `kit_ranger_thucvat_30_beam_cannon` | Trói, choáng. | `vine` | `kit_ranger_thucvat_30_beam_cannon` (8) + `kit_ranger_thucvat_30_beam_cannon_wrap` (6) | 2 vòng năng lượng cyan quay + dây lime + tia choáng nhỏ. | `skillZone` `radius` 52, giữ 6000 ms; `_wrap` lên quái trong `rootMs` 3200 |
| 26 | Pháo | `kit_ranger_gio_30_beam_cannon` | Lốc năng lượng. | `kit_ranger_gio_30` | `kit_ranger_gio_30_beam_cannon` (8) | lốc là chồng vòng năng lượng cyan xoay lệch, trục sáng ở tâm. | `skillZone` `radius` 208, `holdMs` 3200 |
| 27 | Pháo | `kit_ranger_thucvat_40_beam_cannon` | Pháo nổ lớn. | `kit_ranger_thucvat_40` | `kit_ranger_thucvat_40_beam_cannon` (4) + `kit_ranger_thucvat_40_beam_cannon_hit` (6) | đạn pháo TO cyan, 3 cánh lá lime đằng sau; trúng = nổ vòng kép + cánh lá. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit`, phóng theo `aoeRadius` 224 |
| 28 | Pháo | `kit_ranger_gio_40_beam_cannon` | Mưa pháo. | `star` | `kit_ranger_gio_40_beam_cannon` (7) | 3 cột tia sáng cyan rọi thẳng xuống, mỗi cột nổ vòng nhỏ + gió tạt. | `skillStrike` mỗi đợt (3), `radius` 120 |
| 29 | Pháo | `kit_ranger_thucvat_50_beam_cannon` | Vùng pháo rộng. | `vine` | `kit_ranger_thucvat_50_beam_cannon` (8) | lưới lục giác cyan phủ rộng, tinh thể gai lime mọc ở nút, vòng nhịp. | `skillZone` `radius` 224, `holdMs` 5000 |
| 30 | Pháo | `kit_ranger_gio_50_beam_cannon` | Bão pháo. | `kit_ranger_gio_50` | `kit_ranger_gio_50_beam_cannon` (7) | xoáy năng lượng cyan rộng, 6 tia phóng điện cyan ra mép, chớp tâm. | `skillStrike` mỗi đợt (4), `radius` 224 |

## 5e. Chiêu Búa + Gậy 2 tay theo vũ khí: 25 chiêu, 31 clip mới, 200 khung (Heather, K-251227-169)
Nguồn vẽ `art/src/skill_vfx_hammer_scepter.mjs` (gọi từ `skills_packs.mjs` bằng `addSkillVfxHammerScepter(CLIPS, GEN)`, chạy trong `npm run assets`), cùng atlas `fx_skills` như lô 1/2. Tên clip = id chiêu, hậu tố `_hit` (trúng đạn) / `_shield` (phần khiên của chiêu khiên + sóng, như `kit_guardian_tho_50_shield`). Sheet soát: `Docs/qa/heather-weapon-skill-vfx/hammer.png`, `scepter-shots.png`, `scepter-areas.png` (cột viền đỏ = clip gốc đang mượn, khung 128 px, vòng mờ = r 54, cột cuối = cỡ nhỏ trong trận). Màu hệ giữ như chiêu gốc (§2: Kim, Thổ, Lửa, Băng, Sét tím-trắng). Clip cũ, lô 1, lô 2 giữ nguyên.

Dấu nhận vũ khí: **Búa** = mảng đất / tấm thép nặng, đầu búa vát góc một khối, vòng chấn dày nhiều lớp, sao choáng vàng quay (cả khi chiêu không choáng thì không có sao). **Gậy 2 tay** = cầu phép TO (r 16–20), chậm, đuôi ngắn nặng, vòng phép có ký tự hình thoi quay; trúng / đòn rơi = nổ lớn hai vòng tới r 54.

Nối cho Dev (ít sửa nhất, như §4): (1) chiêu đạn: đổi `params.fx` → id chiêu; trúng chọn `<fx>_hit` (đã có ở `heroShotGone`), nổ vùng phóng theo `aoeRadius`; (2) vùng / sóng / đòn rơi / trụ tường / khiên / lao: chỗ tra clip theo id chiêu trước rồi mới theo fx cũ (`FxView.skillZone` / `skillStrike` / `skillBarrier`, `ActorView.updateShield`, hiệu ứng lao) — với chiêu không có `params.fx` (Búa Lao, Búa Neo, Tường Băng Dày) cũng tra theo id chiêu; (3) `shield_slam` (Núi Đổ): khiên dùng `params.shieldFx` → `kit_guardian_tho_50_hammer_shield`, sóng dùng `kit_guardian_tho_50_hammer`.

| # | Vũ khí | Id chiêu | Tên | Kiểu | Fx đang mượn | Clip mới (khung) | Hình | Nơi nối |
|---|---|---|---|---|---|---|---|---|
| 1 | Búa | `kit_guardian_kim_10_hammer` | Giáp Búa Kim | shield 360° | `kit_guardian_kim_10` | `kit_guardian_kim_10_hammer` (6, lặp) | 6 tấm thép dày có đinh tán xoay quanh thân, vành cyan dưới chân. | `ActorView.updateShield`: khiên 360° tâm bé, `params.fx` → id chiêu |
| 2 | Búa | `kit_guardian_tho_10_hammer` | Giáp Đá Nặng | shield 360° | `kit_guardian_tho_10` | `kit_guardian_tho_10_hammer` (6, lặp) | 8 khối đá vuông to đứng thành vòng, vết nứt sáng, rêu. | như #1 |
| 3 | Búa | `kit_guardian_kim_20_hammer` | Búa Lao | dash | (không có fx) | `kit_guardian_kim_20_hammer` (6) | đầu búa thép đi đầu sang phải, vạch tốc độ, vòng chấn ở mũi, sao choáng (stunMs 500). | hiệu ứng lúc lao: neo (64,64), lật theo hướng lao |
| 4 | Búa | `kit_guardian_tho_20_hammer` | Chấn Địa | slam | `kit_guardian_tho_20` | `kit_guardian_tho_20_hammer` (8) | búa đá nện, vòng chấn nâu dày, phiến đất trồi quanh vành, sao choáng. | `skillZone` nhánh slam, `params.fx` → id chiêu, phóng theo `radius` 192 |
| 5 | Búa | `kit_guardian_kim_30_hammer` | Búa Neo | anchor_shield | (không có fx) | `kit_guardian_kim_30_hammer` (6, giữ cuối) | búa thép khổng lồ cắm ngược xuống đất làm cọc, nứt cyan. | `skillBarrier` theo id chiêu, chân (64,112), `durationMs` 3200 |
| 6 | Búa | `kit_guardian_tho_30_hammer` | Tường Búa Đá | ice_wall | `rock` | `kit_guardian_tho_30_hammer` (6, giữ cuối) | khối đá vuông to bị búa nện, dấu búa mặt trên, sao choáng ngắn. | `skillBarrier`: `params.fx` `rock` → id chiêu, `durationMs` 5200 |
| 7 | Búa | `kit_guardian_kim_40_hammer` | Búa Kim Bổ | slam | `kit_guardian_kim_40` | `kit_guardian_kim_40_hammer` (8) | búa thép bổ từ trên, 2 vòng chấn bạc + vàng, mảnh thép văng, sao choáng. | như #4, `radius` 232 |
| 8 | Búa | `kit_guardian_tho_40_hammer` | Địa Chấn | slam | `kit_guardian_tho_40` | `kit_guardian_tho_40_hammer` (8) | đất vỡ mảng nghiêng, 3 vòng gợn, tảng đá trồi mép, 4 sao choáng. | như #4, `radius` 304 |
| 9 | Búa | `kit_guardian_kim_50_hammer` | Búa Hộ Thần | shield 360° | `kit_guardian_kim_50` | `kit_guardian_kim_50_hammer` (6, lặp) | vòm lưới thép vàng-bạc, 4 đầu búa quay trên vành, hạt sáng bay lên. | như #1 |
| 10 | Búa | `kit_guardian_tho_50_hammer` | Núi Đổ · sóng | shield_slam | `kit_guardian_tho_50` | `kit_guardian_tho_50_hammer` (8) | 3 đỉnh núi đá rơi, vỡ vòng đá + vòng chấn dày, sao choáng. | sóng (zoneOn): `params.fx` → id chiêu, `radius` 304 |
| 10b | Búa | `kit_guardian_tho_50_hammer` | Núi Đổ · khiên | shield_slam | `kit_guardian_tho_50_shield` | `kit_guardian_tho_50_hammer_shield` (6, lặp) | vương miện 6 mỏm đá quanh thân (mỏm trước thấp). | khiên (shieldOn): `params.shieldFx` → clip này |
| 11 | Gậy | `kit_mage_lua_10_scepter` | Cầu Lửa Khổng Lồ | power_shot | `fire_bolt` | `kit_mage_lua_10_scepter` (4, lặp) + `_hit` (7) | cầu lửa r20, vương miện lửa sau, vòng phép quay; nổ lửa lớn 2 vòng. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit`, phóng theo `aoeRadius` 192 |
| 12 | Gậy | `kit_mage_bang_10_scepter` | Tia Băng Nặng | power_shot | `kit_mage_bang_10` | `kit_mage_bang_10_scepter` (4, lặp) + `_hit` (6) | tinh thể băng bát giác to, mảnh băng xoay quanh; băng vỡ mảnh nhọn. | đạn: `params.fx` → id chiêu; trúng `<fx>_hit` |
| 13 | Gậy | `kit_mage_set_10_scepter` | Tia Sét Lớn | power_shot | `light_orb_big` | `kit_mage_set_10_scepter` (4, lặp) + `_hit` (6) | cầu bão tím to, vương miện sét dài; nổ điện lớn tia ngoằn ngoèo. | như #12 |
| 14 | Gậy | `kit_mage_lua_20_scepter` | Lửa Nảy Nặng | bounce_shot | `fire_bolt` | `kit_mage_lua_20_scepter` (4, lặp) + `_hit` (5) | cục dung nham vỏ đá nứt, vệt nảy zích-zắc dày; nổ dung nham. | đạn: `params.fx` → id chiêu; mỗi lần nảy phát `_hit` tại quái |
| 15 | Gậy | `kit_mage_set_20_scepter` | Sét Chuỗi Nặng | bounce_shot | `light_orb_big` | `kit_mage_set_20_scepter` (4, lặp) + `_hit` (5) | cầu sét, 3 vòng xích điện lồng nhau; nổ có mắt xích văng. | như #14 (dải nảy `bounceTrail` giữ clip gốc `kit_mage_set_20`) |
| 16 | Gậy | `kit_mage_bang_20_scepter` | Vòng Băng Rộng | slow_zone | `ice` | `kit_mage_bang_20_scepter` (8, giữ cuối) | vòng phép băng to xoay, 6 tinh thể lớn, bông tuyết giữa. | `skillZone`: `params.fx` → id chiêu, `radius` 192, `holdMs` 6500 |
| 17 | Gậy | `kit_mage_lua_30_scepter` | Mưa Lửa Lớn | rain | `kit_mage_lua_30` | `kit_mage_lua_30_scepter` (8) | 2 thiên thạch TO rơi vào vòng phép, nổ 2 đĩa lửa lớn. | `skillStrike` mỗi đợt (2), `radius` 150 |
| 18 | Gậy | `kit_mage_bang_30_scepter` | Tường Băng Dày | ice_wall | (không có fx; nhánh băng) | `kit_mage_bang_30_scepter` (6, giữ cuối) | khối băng nguyên tảng rộng, vân sương, ký tự phép mờ. | `skillBarrier` theo id chiêu, `durationMs` 5200 |
| 19 | Gậy | `kit_mage_set_30_scepter` | Lưới Điện Rộng | slow_zone | `kit_mage_set_30` | `kit_mage_set_30_scepter` (8, giữ cuối) | vòng phép tím + 2 lục giác lưới điện, sét chạy giữa đỉnh. | `skillZone`, `radius` 240, `holdMs` 3600 |
| 20 | Gậy | `kit_mage_lua_40_scepter` | Bão Lửa Lớn | rain | `kit_mage_lua_40` | `kit_mage_lua_40_scepter` (8) | cột lửa xoáy khổng lồ mọc trên vòng phép rồi bung vòng lửa. | `skillStrike` mỗi đợt (2), `radius` 150 |
| 21 | Gậy | `kit_mage_bang_40_scepter` | Sóng Nước Lớn | slow_zone | `ice` | `kit_mage_bang_40_scepter` (7) | 2 vòng sóng to cuộn bọt, vòng phép dưới nước, giọt bắn. | `skillZone` nhánh sóng, `radius` 320 |
| 22 | Gậy | `kit_mage_set_40_scepter` | Mưa Sét Lớn | rain | `light` | `kit_mage_set_40_scepter` (8) | 2 cầu sét to rơi thẳng có tia nối trời, nổ 2 vòng điện. | `skillStrike` mỗi đợt (2), `radius` 150 |
| 23 | Gậy | `kit_mage_lua_50_scepter` | Núi Lửa Khổng Lồ | rain | `kit_mage_lua_50` | `kit_mage_lua_50_scepter` (8) | 1 thiên thạch khổng lồ rơi, hố + vòng dung nham tới r54, đá nóng văng. | `skillStrike` (1 đợt), `radius` 320 |
| 24 | Gậy | `kit_mage_bang_50_scepter` | Bão Tuyết Lớn | rain | `kit_mage_bang_50` | `kit_mage_bang_50_scepter` (8) | 3 tảng băng to rơi, vỡ 3 nổ băng + bông tuyết xoáy. | `skillStrike` mỗi đợt (3), `radius` 150 |
| 25 | Gậy | `kit_mage_set_50_scepter` | Thiên Lôi Khổng Lồ | rain | `light` | `kit_mage_set_50_scepter` (8) | cầu sét khổng lồ hạ xuống theo cột sét, nổ vòm điện tới r54. | `skillStrike` (1 đợt), `radius` 320 |

25 chiêu = 10 Búa (11 clip, 74 khung) + 15 Gậy (20 clip, 126 khung).

## 6. DQ mở
| DQ | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|
| DQ-VFX-01 | Chiêu một id có hai phần (Khiên Sao, Núi Chắn, Tia Băng, Hạt Nổ): phần phụ đặt hậu tố `_counter` / `_shield` / `_hit` | Giữ hậu tố như lô 1 | Dev BE (Justin) | TẠM · tin cậy cao |
| DQ-VFX-02 | Clip mới để chung atlas `fx_skills` (cả đạn/trúng, không ở `fx_magic`/`fx_ranged`) | Giữ chung `fx_skills`, Dev thêm atlas vào danh sách tra | Tech Lead (Ben) | TẠM · tin cậy trung bình |
| DQ-VFX-03 | Hệ Sét đổi sang tím-trắng (clip cũ dùng vàng) | Tím-trắng để tách khỏi hệ ánh sáng | Owner duyệt design | TẠM |

## Lịch sử
- v1.03 · 2026-12-27 · +§5e 25 chiêu Búa + Gậy 2 tay theo vũ khí: 31 clip, 200 khung (atlas fx_skills) + bảng nối · (Designer) Heather, K-251227-169
- v1.02 · 2026-12-27 · +§5d 30 chiêu Xạ thủ theo vũ khí (Súng/Nỏ/Pháo): 45 clip, 270 khung, atlas riêng fx_skills_ranger + bảng nối · (Designer) Dom, K-251227-170
- v1.01 · 2026-12-27 · +§5b lô 2 đã vẽ: 16 chiêu, 22 clip, 131 khung + bảng chiêu → clip → nơi nối · (Designer) Heather, K-251227-154
- v1.00 · 2026-12-27 · Tạo chuẩn hiệu ứng (màu 7 hệ, khung/thời lượng 9 loại clip) + lô 1: 19 chiêu, 23 clip, 142 khung; kế hoạch lô 2 · (Designer) Dom, K-251227-132
