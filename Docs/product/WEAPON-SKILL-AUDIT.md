# WEAPON-SKILL-AUDIT · bảng chiêu theo vũ khí
Phiên bản: v1.00 · 2026-12-27
Tác giả: (Dev FE) Charlie (FE-5) · thẻ K-251227-199 · nguồn `src/content/data/classKit.json` (bản ff53378, 27/12) + `classes.json`

Quy tắc (Harry 27/12): mỗi vũ khí của mỗi lớp có bộ chiêu riêng = mọi hệ của lớp × 5 mốc (cấp 10/20/30/40/50); cầm vũ khí nào chỉ dùng chiêu của vũ khí đó. Bộ gốc (35 chiêu `skills`) = bộ của vũ khí khởi đầu của lớp; các vũ khí còn lại dùng `weaponSkills`. Dạng 2 (`variantOf`) là biến thể của chiêu, không tính vào 5 mốc.

**Kết quả kiểm: không thiếu chiêu ở mốc nào** (mọi lớp × vũ khí × hệ đủ 5 mốc; không sáng tác chiêu mới). Máy kiểm: `src/domain/character/classKitWeaponLock.test.ts`.

| Lớp | Vũ khí | Hệ | Cấp 10 | Cấp 20 | Cấp 30 | Cấp 40 | Cấp 50 |
|---|---|---|---|---|---|---|---|
| Hộ vệ | Kiếm (bộ gốc) | Kim | `kit_guardian_kim_10` | `kit_guardian_kim_20` | `kit_guardian_kim_30` | `kit_guardian_kim_40` | `kit_guardian_kim_50` |
| Hộ vệ | Kiếm (bộ gốc) | Thổ | `kit_guardian_tho_10` | `kit_guardian_tho_20` | `kit_guardian_tho_30` | `kit_guardian_tho_40` | `kit_guardian_tho_50` |
| Hộ vệ | Búa | Kim | `kit_guardian_kim_10_hammer` | `kit_guardian_kim_20_hammer` | `kit_guardian_kim_30_hammer` | `kit_guardian_kim_40_hammer` | `kit_guardian_kim_50_hammer` |
| Hộ vệ | Búa | Thổ | `kit_guardian_tho_10_hammer` | `kit_guardian_tho_20_hammer` | `kit_guardian_tho_30_hammer` | `kit_guardian_tho_40_hammer` | `kit_guardian_tho_50_hammer` |
| Xạ thủ | Cung (bộ gốc) | Thực vật | `kit_ranger_thucvat_10` | `kit_ranger_thucvat_20` | `kit_ranger_thucvat_30` | `kit_ranger_thucvat_40` | `kit_ranger_thucvat_50` |
| Xạ thủ | Cung (bộ gốc) | Gió | `kit_ranger_gio_10` | `kit_ranger_gio_20` | `kit_ranger_gio_30` | `kit_ranger_gio_40` | `kit_ranger_gio_50` |
| Xạ thủ | Nỏ | Thực vật | `kit_ranger_thucvat_10_crossbow` | `kit_ranger_thucvat_20_crossbow` | `kit_ranger_thucvat_30_crossbow` | `kit_ranger_thucvat_40_crossbow` | `kit_ranger_thucvat_50_crossbow` |
| Xạ thủ | Nỏ | Gió | `kit_ranger_gio_10_crossbow` | `kit_ranger_gio_20_crossbow` | `kit_ranger_gio_30_crossbow` | `kit_ranger_gio_40_crossbow` | `kit_ranger_gio_50_crossbow` |
| Xạ thủ | Pháo tia sáng | Thực vật | `kit_ranger_thucvat_10_beam_cannon` | `kit_ranger_thucvat_20_beam_cannon` | `kit_ranger_thucvat_30_beam_cannon` | `kit_ranger_thucvat_40_beam_cannon` | `kit_ranger_thucvat_50_beam_cannon` |
| Xạ thủ | Pháo tia sáng | Gió | `kit_ranger_gio_10_beam_cannon` | `kit_ranger_gio_20_beam_cannon` | `kit_ranger_gio_30_beam_cannon` | `kit_ranger_gio_40_beam_cannon` | `kit_ranger_gio_50_beam_cannon` |
| Xạ thủ | Súng ánh sáng | Thực vật | `kit_ranger_thucvat_10_gun` | `kit_ranger_thucvat_20_gun` | `kit_ranger_thucvat_30_gun` | `kit_ranger_thucvat_40_gun` | `kit_ranger_thucvat_50_gun` |
| Xạ thủ | Súng ánh sáng | Gió | `kit_ranger_gio_10_gun` | `kit_ranger_gio_20_gun` | `kit_ranger_gio_30_gun` | `kit_ranger_gio_40_gun` | `kit_ranger_gio_50_gun` |
| Pháp sư | Gậy phép (bộ gốc) | Lửa | `kit_mage_lua_10` | `kit_mage_lua_20` | `kit_mage_lua_30` | `kit_mage_lua_40` | `kit_mage_lua_50` |
| Pháp sư | Gậy phép (bộ gốc) | Băng-Nước | `kit_mage_bang_10` | `kit_mage_bang_20` | `kit_mage_bang_30` | `kit_mage_bang_40` | `kit_mage_bang_50` |
| Pháp sư | Gậy phép (bộ gốc) | Sét | `kit_mage_set_10` | `kit_mage_set_20` | `kit_mage_set_30` | `kit_mage_set_40` | `kit_mage_set_50` |
| Pháp sư | Quyền trượng | Lửa | `kit_mage_lua_10_scepter` | `kit_mage_lua_20_scepter` | `kit_mage_lua_30_scepter` | `kit_mage_lua_40_scepter` | `kit_mage_lua_50_scepter` |
| Pháp sư | Quyền trượng | Băng-Nước | `kit_mage_bang_10_scepter` | `kit_mage_bang_20_scepter` | `kit_mage_bang_30_scepter` | `kit_mage_bang_40_scepter` | `kit_mage_bang_50_scepter` |
| Pháp sư | Quyền trượng | Sét | `kit_mage_set_10_scepter` | `kit_mage_set_20_scepter` | `kit_mage_set_30_scepter` | `kit_mage_set_40_scepter` | `kit_mage_set_50_scepter` |

## Lịch sử
- v1.00 · 2026-12-27 · tạo · (Dev FE) Charlie
