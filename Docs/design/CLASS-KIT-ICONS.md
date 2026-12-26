Phiên bản: v1.00 · 2026-12-27

# Icon hệ chiêu theo dòng (IN-28): 20 chiêu MỚI + 7 icon dòng

Nguồn: `Docs/design/CLASS-SKILL-PROPOSAL.md` v1.02 (Harry duyệt 27/12), mục 2. Thẻ K-251227-109, (Designer) Dom.

- **Nơi để:** atlas `icons_skills` (cùng chỗ icon chiêu cũ). SVG 64×64 ở `art/icons/icons_skills/<tên tệp>.svg`, nguồn vẽ `art/src/class_kit_icons.mjs` (gọi từ `art/src/skills_packs.mjs`), atlas `public/assets/atlases/icons_skills{,@2x}.{png,json}`.
- **Cách nạp:** `src/assets/iconFrames.ts` tự nạp mọi atlas `icons_*`, khung tên `icons_skills/<tên tệp>`. Không cần sửa code nạp.
- **Tên tệp:** = id chiêu trong `src/content/data/classKit.json` (Justin tạo trong lúc vẽ; bản nháp đầu dùng kebab-case, đã đổi theo id thật). Icon dòng: `kit_line_<id dòng>` theo `classes[].lines[].id`. Id đổi thì sửa tên trong `class_kit_icons.mjs` rồi chạy `node art/src/skills_packs.mjs && npm run assets`.
- **Phong cách:** viền mực #14122B, cel-shading, quầng sáng; mỗi chiêu một hình bóng riêng (không dựa vào màu); màu theo dòng. Icon dòng là huy hiệu tròn viền kép, khác khối với icon chiêu. Soát ở 96 px và 44 px: `Docs/qa/class-kit-icons/sheet.png`.

## 1. 20 chiêu MỚI

| Nghề | Mốc | Dòng | Chiêu | Tên tệp = id chiêu | Hình |
|---|---|---|---|---|---|
| Sữa | 10 | Thổ | Giáp Đá | `kit_guardian_tho_10` | giáp ngực ghép đá nứt, lõi lục giác cyan |
| Sữa | 30 | Thổ | Tường Đá | `kit_guardian_tho_30` | tường đá xây so le, đỉnh răng cưa |
| Sữa | 40 | Kim | Chém Kim | `kit_guardian_kim_40` | lưỡi trăng khuyết kim loại + mảnh kiếm, vòng vùng |
| Sữa | 40 | Thổ | Động Đất | `kit_guardian_tho_40` | đất nứt chữ Z, đá bật lên, sao choáng |
| Sữa | 50 | Thổ | Núi Chắn | `kit_guardian_tho_50` | núi đá đỉnh tuyết + khiên lục giác |
| Kem | 10 | Băng | Tia Băng | `kit_mage_bang_10` | giáo băng lao chéo, vệt sương |
| Kem | 10 | Sét | Tia Sét | `kit_mage_set_10` | cầu điện + đuôi zigzag, tia toả quanh |
| Kem | 20 | Sét | Sét Chuỗi | `kit_mage_set_20` | 4 mục tiêu nối tia sét chữ W |
| Kem | 30 | Lửa | Mưa Lửa | `kit_mage_lua_30` | 3 giọt lửa rơi, đất cháy |
| Kem | 30 | Sét | Lưới Điện | `kit_mage_set_30` | lưới thoi điện trên mặt đất |
| Kem | 40 | Băng | Sóng Nước | `kit_mage_bang_40` | con sóng lớn cuộn bọt |
| Kem | 40 | Sét | Mưa Sét | `kit_mage_set_40` | mây giông + 3 tia sét |
| Kem | 50 | Lửa | Núi Lửa | `kit_mage_lua_50` | núi lửa phun dung nham |
| Kem | 50 | Băng | Bão Tuyết | `kit_mage_bang_50` | bông tuyết lớn giữa xoáy gió |
| Kem | 50 | Sét | Thiên Lôi | `kit_mage_set_50` | tia sét khổng lồ + nổ chớp mặt đất |
| Bơ | 10 | Gió | Tên Gió | `kit_ranger_gio_10` | mũi tên ngang, gió xoắn quanh thân |
| Bơ | 30 | Gió | Lốc Xoáy | `kit_ranger_gio_30` | phễu lốc xoáy hút lá |
| Bơ | 40 | Thực vật | Hạt Nổ | `kit_ranger_thucvat_40` | hạt dẻ giữa vụ nổ gai |
| Bơ | 50 | Thực vật | Rừng Gai | `kit_ranger_thucvat_50` | 3 thân gai mọc từ vòng đất |
| Bơ | 50 | Gió | Bão Gió | `kit_ranger_gio_50` | mắt bão 4 tay xoắn (nhìn từ trên) |

## 2. 7 icon dòng

| Dòng | Tên tệp (khung) | Ký hiệu |
|---|---|---|
| 🔥 Lửa | `kit_line_lua` | ngọn lửa 3 lưỡi, nền nâu đỏ |
| ❄️ Băng-Nước | `kit_line_bang` | giọt nước chứa bông tuyết, nền lam đậm |
| ⚡ Sét | `kit_line_set` | tia sét đặc, nền tím |
| 💨 Gió | `kit_line_gio` | 3 vệt gió cuộn, nền xanh ngọc |
| 🌿 Thực vật | `kit_line_thucvat` | mầm 2 lá, nền xanh lá |
| ⚔️ Kim | `kit_line_kim` | 2 kiếm bắt chéo, nền thép |
| ⛰️ Thổ | `kit_line_tho` | 2 đỉnh núi đá, nền nâu |

## 3. DQ mở
- DQ-CK-01: tên khung icon dòng `kit_line_*` do Designer đặt (classKit.json chưa có trường icon); Dev FE nối theo bảng mục 2.
- DQ-CK-02: 15 chiêu GIỮ dùng lại icon cũ (`skills.json`); chưa vẽ icon mới cho chúng.

## Lịch sử
- v1.00 · 2026-12-27 · Tạo: 20 icon chiêu MỚI + 7 icon dòng, bảng tên → tệp · (Designer) Dom · K-251227-109
