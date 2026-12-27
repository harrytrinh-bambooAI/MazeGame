Phiên bản: v1.01 · 2026-12-27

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

## 6. DQ mở
| DQ | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|
| DQ-VFX-01 | Chiêu một id có hai phần (Khiên Sao, Núi Chắn, Tia Băng, Hạt Nổ): phần phụ đặt hậu tố `_counter` / `_shield` / `_hit` | Giữ hậu tố như lô 1 | Dev BE (Justin) | TẠM · tin cậy cao |
| DQ-VFX-02 | Clip mới để chung atlas `fx_skills` (cả đạn/trúng, không ở `fx_magic`/`fx_ranged`) | Giữ chung `fx_skills`, Dev thêm atlas vào danh sách tra | Tech Lead (Ben) | TẠM · tin cậy trung bình |
| DQ-VFX-03 | Hệ Sét đổi sang tím-trắng (clip cũ dùng vàng) | Tím-trắng để tách khỏi hệ ánh sáng | Owner duyệt design | TẠM |

## Lịch sử
- v1.01 · 2026-12-27 · +§5b lô 2 đã vẽ: 16 chiêu, 22 clip, 131 khung + bảng chiêu → clip → nơi nối · (Designer) Heather, K-251227-154
- v1.00 · 2026-12-27 · Tạo chuẩn hiệu ứng (màu 7 hệ, khung/thời lượng 9 loại clip) + lô 1: 19 chiêu, 23 clip, 142 khung; kế hoạch lô 2 · (Designer) Dom, K-251227-132
