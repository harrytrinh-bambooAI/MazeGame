# Kiểm kê icon chiêu · K-251227-182
Phiên bản: v1.00 · 2026-12-27

(Designer) Heather (DES-2). Nguồn: `src/content/data/skills.json` (gồm `variantOf`), `src/content/data/classKit.json` (skills + weaponSkills, gồm 22 biến thể `_v1` theo `Docs/product/WEAPON-SKILL-VARIANTS.md` v1.00), atlas `public/assets/atlases/icons_skills.json` sau `npm run assets`.
Cách kiểm: script `/tmp/hk182/audit.mjs` — "có" = atlas có khung đúng id chiêu; nếu không thì ghi khung đang mượn theo đúng luật tra của HudScene/kitIconFrame (variantOf → gốc; from; counterpart). Kiểm thêm: không có 2 khung trùng toạ độ (không khung bí danh), 123+22 tệp SVG không trùng md5.

## Tổng
| Nguồn | Số chiêu | Có icon riêng | Thiếu / mượn |
|---|---|---|---|
| skills | 18 | 18 | 0 |
| kit.skills | 35 | 35 | 0 |
| kit.weaponSkills | 77 | 77 | 0 |
| **Tổng** | **130** | **130** | **0** |

Biến thể chờ Mia: không còn (22/22 đã có dữ liệu trong classKit.json và có icon).

## Bảng chi tiết
| # | id | Tên | Nghề | Nguồn | Biến thể của | Có / thiếu | Đang mượn |
|---|---|---|---|---|---|---|---|
| 1 | `star_shield_intro` | Khiên Sao | guardian | skills | — | có | — |
| 2 | `leaf_arrow_intro` | Tên Xuyên Lá | ranger | skills | — | có | — |
| 3 | `fire_spark` | Tia Lửa | mage | skills | — | có | — |
| 4 | `star_shield_1` | Khiên Sao | guardian | skills | — | có | — |
| 5 | `leaf_arrow_1` | Tên Xuyên Lá | ranger | skills | — | có | — |
| 6 | `fireball_1` | Cầu Lửa | mage | skills | — | có | — |
| 7 | `thunder_step_2` | Bước Chân Sấm | guardian | skills | — | có | — |
| 8 | `vine_trap_2` | Bẫy Dây Leo | ranger | skills | — | có | — |
| 9 | `ice_ring_2` | Vòng Băng | mage | skills | — | có | — |
| 10 | `light_dome_3` | Hộ Thần Ánh Sáng | guardian | skills | — | có | — |
| 11 | `star_rain_3` | Mưa Sao | ranger | skills | — | có | — |
| 12 | `light_storm_3` | Bão Ánh Sáng | mage | skills | — | có | — |
| 13 | `star_shield_1_v` | Khiên Neo | guardian | skills | `star_shield_1` | có | — |
| 14 | `thunder_step_2_v` | Sấm Rền | guardian | skills | `thunder_step_2` | có | — |
| 15 | `leaf_arrow_1_v` | Tên Chẻ Ba | ranger | skills | `leaf_arrow_1` | có | — |
| 16 | `vine_trap_2_v` | Dây Trói | ranger | skills | `vine_trap_2` | có | — |
| 17 | `fireball_1_v` | Lửa Nảy | mage | skills | `fireball_1` | có | — |
| 18 | `ice_ring_2_v` | Tường Băng | mage | skills | `ice_ring_2` | có | — |
| 19 | `kit_guardian_kim_10` | Khiên Sao | guardian | kit.skills | — | có | — |
| 20 | `kit_guardian_tho_10` | Giáp Đá | guardian | kit.skills | — | có | — |
| 21 | `kit_guardian_kim_20` | Lao Kim | guardian | kit.skills | — | có | — |
| 22 | `kit_guardian_tho_20` | Nện Đất | guardian | kit.skills | — | có | — |
| 23 | `kit_guardian_kim_30` | Khiên Neo | guardian | kit.skills | — | có | — |
| 24 | `kit_guardian_tho_30` | Tường Đá | guardian | kit.skills | — | có | — |
| 25 | `kit_guardian_kim_40` | Chém Kim | guardian | kit.skills | — | có | — |
| 26 | `kit_guardian_tho_40` | Động Đất | guardian | kit.skills | — | có | — |
| 27 | `kit_guardian_kim_50` | Hộ Thần Ánh Sáng | guardian | kit.skills | — | có | — |
| 28 | `kit_guardian_tho_50` | Núi Chắn | guardian | kit.skills | — | có | — |
| 29 | `kit_mage_lua_10` | Cầu Lửa | mage | kit.skills | — | có | — |
| 30 | `kit_mage_bang_10` | Tia Băng | mage | kit.skills | — | có | — |
| 31 | `kit_mage_set_10` | Tia Sét | mage | kit.skills | — | có | — |
| 32 | `kit_mage_lua_20` | Lửa Nảy | mage | kit.skills | — | có | — |
| 33 | `kit_mage_bang_20` | Vòng Băng | mage | kit.skills | — | có | — |
| 34 | `kit_mage_set_20` | Sét Chuỗi | mage | kit.skills | — | có | — |
| 35 | `kit_mage_lua_30` | Mưa Lửa | mage | kit.skills | — | có | — |
| 36 | `kit_mage_bang_30` | Tường Băng | mage | kit.skills | — | có | — |
| 37 | `kit_mage_set_30` | Lưới Điện | mage | kit.skills | — | có | — |
| 38 | `kit_mage_lua_40` | Bão Lửa | mage | kit.skills | — | có | — |
| 39 | `kit_mage_bang_40` | Sóng Nước | mage | kit.skills | — | có | — |
| 40 | `kit_mage_set_40` | Mưa Sét | mage | kit.skills | — | có | — |
| 41 | `kit_mage_lua_50` | Núi Lửa | mage | kit.skills | — | có | — |
| 42 | `kit_mage_bang_50` | Bão Tuyết | mage | kit.skills | — | có | — |
| 43 | `kit_mage_set_50` | Thiên Lôi | mage | kit.skills | — | có | — |
| 44 | `kit_ranger_thucvat_10` | Tên Xuyên Lá | ranger | kit.skills | — | có | — |
| 45 | `kit_ranger_gio_10` | Tên Gió | ranger | kit.skills | — | có | — |
| 46 | `kit_ranger_thucvat_20` | Bẫy Dây Leo | ranger | kit.skills | — | có | — |
| 47 | `kit_ranger_gio_20` | Tên Chẻ Ba | ranger | kit.skills | — | có | — |
| 48 | `kit_ranger_thucvat_30` | Dây Trói | ranger | kit.skills | — | có | — |
| 49 | `kit_ranger_gio_30` | Lốc Xoáy | ranger | kit.skills | — | có | — |
| 50 | `kit_ranger_thucvat_40` | Hạt Nổ | ranger | kit.skills | — | có | — |
| 51 | `kit_ranger_gio_40` | Mưa Tên Gió | ranger | kit.skills | — | có | — |
| 52 | `kit_ranger_thucvat_50` | Rừng Gai | ranger | kit.skills | — | có | — |
| 53 | `kit_ranger_gio_50` | Bão Gió | ranger | kit.skills | — | có | — |
| 54 | `kit_guardian_kim_10_hammer` | Giáp Búa Kim | guardian | kit.weaponSkills | — | có | — |
| 55 | `kit_guardian_tho_10_hammer` | Giáp Đá Nặng | guardian | kit.weaponSkills | — | có | — |
| 56 | `kit_guardian_kim_20_hammer` | Búa Lao | guardian | kit.weaponSkills | — | có | — |
| 57 | `kit_guardian_tho_20_hammer` | Chấn Địa | guardian | kit.weaponSkills | — | có | — |
| 58 | `kit_guardian_kim_30_hammer` | Búa Neo | guardian | kit.weaponSkills | — | có | — |
| 59 | `kit_guardian_tho_30_hammer` | Tường Búa Đá | guardian | kit.weaponSkills | — | có | — |
| 60 | `kit_guardian_kim_40_hammer` | Búa Kim Bổ | guardian | kit.weaponSkills | — | có | — |
| 61 | `kit_guardian_tho_40_hammer` | Địa Chấn | guardian | kit.weaponSkills | — | có | — |
| 62 | `kit_guardian_kim_50_hammer` | Búa Hộ Thần | guardian | kit.weaponSkills | — | có | — |
| 63 | `kit_guardian_tho_50_hammer` | Núi Đổ | guardian | kit.weaponSkills | — | có | — |
| 64 | `kit_mage_lua_10_scepter` | Cầu Lửa Khổng Lồ | mage | kit.weaponSkills | — | có | — |
| 65 | `kit_mage_bang_10_scepter` | Tia Băng Nặng | mage | kit.weaponSkills | — | có | — |
| 66 | `kit_mage_set_10_scepter` | Tia Sét Lớn | mage | kit.weaponSkills | — | có | — |
| 67 | `kit_mage_lua_20_scepter` | Lửa Nảy Nặng | mage | kit.weaponSkills | — | có | — |
| 68 | `kit_mage_bang_20_scepter` | Vòng Băng Rộng | mage | kit.weaponSkills | — | có | — |
| 69 | `kit_mage_set_20_scepter` | Sét Chuỗi Nặng | mage | kit.weaponSkills | — | có | — |
| 70 | `kit_mage_lua_30_scepter` | Mưa Lửa Lớn | mage | kit.weaponSkills | — | có | — |
| 71 | `kit_mage_bang_30_scepter` | Tường Băng Dày | mage | kit.weaponSkills | — | có | — |
| 72 | `kit_mage_set_30_scepter` | Lưới Điện Rộng | mage | kit.weaponSkills | — | có | — |
| 73 | `kit_mage_lua_40_scepter` | Bão Lửa Lớn | mage | kit.weaponSkills | — | có | — |
| 74 | `kit_mage_bang_40_scepter` | Sóng Nước Lớn | mage | kit.weaponSkills | — | có | — |
| 75 | `kit_mage_set_40_scepter` | Mưa Sét Lớn | mage | kit.weaponSkills | — | có | — |
| 76 | `kit_mage_lua_50_scepter` | Núi Lửa Khổng Lồ | mage | kit.weaponSkills | — | có | — |
| 77 | `kit_mage_bang_50_scepter` | Bão Tuyết Lớn | mage | kit.weaponSkills | — | có | — |
| 78 | `kit_mage_set_50_scepter` | Thiên Lôi Khổng Lồ | mage | kit.weaponSkills | — | có | — |
| 79 | `kit_ranger_thucvat_10_gun` | Đạn Xuyên Lá | ranger | kit.weaponSkills | — | có | — |
| 80 | `kit_ranger_gio_10_gun` | Đạn Gió | ranger | kit.weaponSkills | — | có | — |
| 81 | `kit_ranger_thucvat_20_gun` | Lưới Dây Nhỏ | ranger | kit.weaponSkills | — | có | — |
| 82 | `kit_ranger_gio_20_gun` | Chùm Đạn Gió | ranger | kit.weaponSkills | — | có | — |
| 83 | `kit_ranger_thucvat_30_gun` | Dây Trói Nhanh | ranger | kit.weaponSkills | — | có | — |
| 84 | `kit_ranger_gio_30_gun` | Lốc Nhỏ | ranger | kit.weaponSkills | — | có | — |
| 85 | `kit_ranger_thucvat_40_gun` | Đạn Nổ | ranger | kit.weaponSkills | — | có | — |
| 86 | `kit_ranger_gio_40_gun` | Mưa Đạn | ranger | kit.weaponSkills | — | có | — |
| 87 | `kit_ranger_thucvat_50_gun` | Gai Nhỏ Dày | ranger | kit.weaponSkills | — | có | — |
| 88 | `kit_ranger_gio_50_gun` | Xả Đạn | ranger | kit.weaponSkills | — | có | — |
| 89 | `kit_ranger_thucvat_10_crossbow` | Nỏ Xuyên Lá | ranger | kit.weaponSkills | — | có | — |
| 90 | `kit_ranger_gio_10_crossbow` | Mũi Tên Nỏ | ranger | kit.weaponSkills | — | có | — |
| 91 | `kit_ranger_thucvat_20_crossbow` | Bẫy Nỏ Rộng | ranger | kit.weaponSkills | — | có | — |
| 92 | `kit_ranger_gio_20_crossbow` | Nỏ Chẻ Đôi | ranger | kit.weaponSkills | — | có | — |
| 93 | `kit_ranger_thucvat_30_crossbow` | Dây Trói Dài | ranger | kit.weaponSkills | — | có | — |
| 94 | `kit_ranger_gio_30_crossbow` | Lốc Xoáy Lớn | ranger | kit.weaponSkills | — | có | — |
| 95 | `kit_ranger_thucvat_40_crossbow` | Hạt Nổ Nỏ | ranger | kit.weaponSkills | — | có | — |
| 96 | `kit_ranger_gio_40_crossbow` | Mưa Tên Nỏ | ranger | kit.weaponSkills | — | có | — |
| 97 | `kit_ranger_thucvat_50_crossbow` | Rừng Gai Lớn | ranger | kit.weaponSkills | — | có | — |
| 98 | `kit_ranger_gio_50_crossbow` | Bão Nỏ | ranger | kit.weaponSkills | — | có | — |
| 99 | `kit_ranger_thucvat_10_beam_cannon` | Tia Pháo Xuyên | ranger | kit.weaponSkills | — | có | — |
| 100 | `kit_ranger_gio_10_beam_cannon` | Chùm Pháo | ranger | kit.weaponSkills | — | có | — |
| 101 | `kit_ranger_thucvat_20_beam_cannon` | Lưới Năng Lượng | ranger | kit.weaponSkills | — | có | — |
| 102 | `kit_ranger_gio_20_beam_cannon` | Pháo Chẻ Ba | ranger | kit.weaponSkills | — | có | — |
| 103 | `kit_ranger_thucvat_30_beam_cannon` | Dây Trói Năng Lượng | ranger | kit.weaponSkills | — | có | — |
| 104 | `kit_ranger_gio_30_beam_cannon` | Lốc Pháo | ranger | kit.weaponSkills | — | có | — |
| 105 | `kit_ranger_thucvat_40_beam_cannon` | Pháo Hạt Nổ | ranger | kit.weaponSkills | — | có | — |
| 106 | `kit_ranger_gio_40_beam_cannon` | Mưa Pháo | ranger | kit.weaponSkills | — | có | — |
| 107 | `kit_ranger_thucvat_50_beam_cannon` | Rừng Pháo | ranger | kit.weaponSkills | — | có | — |
| 108 | `kit_ranger_gio_50_beam_cannon` | Bão Pháo | ranger | kit.weaponSkills | — | có | — |
| 109 | `kit_guardian_kim_10_hammer_v1` | Giáp Búa Nhanh | guardian | kit.weaponSkills | `kit_guardian_kim_10_hammer` | có | — |
| 110 | `kit_guardian_tho_10_hammer_v1` | Giáp Đá Hồi | guardian | kit.weaponSkills | `kit_guardian_tho_10_hammer` | có | — |
| 111 | `kit_guardian_kim_20_hammer_v1` | Búa Lao Xa | guardian | kit.weaponSkills | `kit_guardian_kim_20_hammer` | có | — |
| 112 | `kit_guardian_tho_20_hammer_v1` | Chấn Địa Hẹp | guardian | kit.weaponSkills | `kit_guardian_tho_20_hammer` | có | — |
| 113 | `kit_mage_lua_10_scepter_v1` | Lửa Đôi | mage | kit.weaponSkills | `kit_mage_lua_10_scepter` | có | — |
| 114 | `kit_mage_bang_10_scepter_v1` | Băng Xuyên | mage | kit.weaponSkills | `kit_mage_bang_10_scepter` | có | — |
| 115 | `kit_mage_set_10_scepter_v1` | Sét Lan | mage | kit.weaponSkills | `kit_mage_set_10_scepter` | có | — |
| 116 | `kit_mage_lua_20_scepter_v1` | Lửa Lan Xa | mage | kit.weaponSkills | `kit_mage_lua_20_scepter` | có | — |
| 117 | `kit_mage_bang_20_scepter_v1` | Băng Đóng | mage | kit.weaponSkills | `kit_mage_bang_20_scepter` | có | — |
| 118 | `kit_mage_set_20_scepter_v1` | Sét Tập Trung | mage | kit.weaponSkills | `kit_mage_set_20_scepter` | có | — |
| 119 | `kit_ranger_thucvat_10_gun_v1` | Đạn Lá Nổ | ranger | kit.weaponSkills | `kit_ranger_thucvat_10_gun` | có | — |
| 120 | `kit_ranger_gio_10_gun_v1` | Quạt Đạn Gió | ranger | kit.weaponSkills | `kit_ranger_gio_10_gun` | có | — |
| 121 | `kit_ranger_thucvat_20_gun_v1` | Lưới Dây Trói | ranger | kit.weaponSkills | `kit_ranger_thucvat_20_gun` | có | — |
| 122 | `kit_ranger_gio_20_gun_v1` | Tia Gió Dài | ranger | kit.weaponSkills | `kit_ranger_gio_20_gun` | có | — |
| 123 | `kit_ranger_thucvat_10_crossbow_v1` | Nỏ Lá Nổ | ranger | kit.weaponSkills | `kit_ranger_thucvat_10_crossbow` | có | — |
| 124 | `kit_ranger_gio_10_crossbow_v1` | Nỏ Gió Nhanh | ranger | kit.weaponSkills | `kit_ranger_gio_10_crossbow` | có | — |
| 125 | `kit_ranger_thucvat_20_crossbow_v1` | Bẫy Nỏ Gai | ranger | kit.weaponSkills | `kit_ranger_thucvat_20_crossbow` | có | — |
| 126 | `kit_ranger_gio_20_crossbow_v1` | Nỏ Chẻ Ba | ranger | kit.weaponSkills | `kit_ranger_gio_20_crossbow` | có | — |
| 127 | `kit_ranger_thucvat_10_beam_cannon_v1` | Pháo Lá Nặng | ranger | kit.weaponSkills | `kit_ranger_thucvat_10_beam_cannon` | có | — |
| 128 | `kit_ranger_gio_10_beam_cannon_v1` | Pháo Gió Nhanh | ranger | kit.weaponSkills | `kit_ranger_gio_10_beam_cannon` | có | — |
| 129 | `kit_ranger_thucvat_20_beam_cannon_v1` | Lưới Choáng | ranger | kit.weaponSkills | `kit_ranger_thucvat_20_beam_cannon` | có | — |
| 130 | `kit_ranger_gio_20_beam_cannon_v1` | Pháo Gió Nổ | ranger | kit.weaponSkills | `kit_ranger_gio_20_beam_cannon` | có | — |

## Ảnh
- Sheet toàn bộ: `Docs/qa/heather-skill-icons-all/1-skills-json.png`, `2-classkit-skills.png`, `3-classkit-weaponskills.png` (icon 64 + 44 px; ô đỏ = thiếu).
- 22 biến thể mới cạnh chiêu gốc: `4-bien-the-v1.png`.
- E2E cổng 5241: `Docs/qa/heather-skill-icons-all/e2e/` (m667-* cảm ứng; w1920-phim-* nhãn K L ␣; w1920-taycam-* nhãn ○ □ △).

## Lịch sử
- v1.00 · 2026-12-27 · tạo: kiểm kê 130 chiêu, 0 thiếu; vẽ 22 icon biến thể `_v1` · Heather (DES-2), K-251227-182
