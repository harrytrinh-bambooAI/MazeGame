Phiên bản: v1.03 · 2026-12-27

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

## Phụ lục · 15 icon riêng cho chiêu đang dùng lại icon cũ (Heather, K-251227-154)
Nguồn vẽ `art/src/class_kit_icons_own.mjs` (gọi từ `skills_packs.mjs`), atlas `icons_skills`, tên khung = id chiêu. Sheet soát 128 / 44 / 30 px: `Docs/qa/heather-lot1/skill-icons.png`.
Việc Dev (Designer không sửa `src/`): `kitIconFrame` ưu tiên khung `icons_skills/<id chiêu>` nếu có, không có mới lấy `from` như cũ.

| Id chiêu | Chiêu | Hình bóng |
|---|---|---|
| `kit_guardian_kim_10` | Khiên Sao | khiên lục giác thép, sao vàng giữa |
| `kit_guardian_kim_20` | Lao Kim | mũi giáo thép lao phải + vạch tốc độ cyan |
| `kit_guardian_kim_30` | Khiên Neo | mỏ neo trước tấm khiên |
| `kit_guardian_kim_50` | Hộ Thần Ánh Sáng | vòm vàng toả 8 tia quanh khiên nhỏ |
| `kit_guardian_tho_20` | Nện Đất | nắm đấm giáp đập đất, đá văng |
| `kit_mage_lua_10` | Cầu Lửa | cầu lửa tròn, 3 lưỡi lửa kéo đuôi |
| `kit_mage_lua_20` | Lửa Nảy | đường nảy zích-zắc 3 cầu lửa |
| `kit_mage_lua_40` | Bão Lửa | lốc lửa phễu 4 tầng |
| `kit_mage_bang_20` | Vòng Băng | vòng 6 mảnh băng quanh bông tuyết |
| `kit_mage_bang_30` | Tường Băng | 3 cột băng nhọn |
| `kit_ranger_thucvat_10` | Tên Xuyên Lá | mũi tên xuyên chiếc lá |
| `kit_ranger_thucvat_20` | Bẫy Dây Leo | vòng dây leo gai trên đất |
| `kit_ranger_thucvat_30` | Dây Trói | thân giáp bị 3 vòng dây quấn |
| `kit_ranger_gio_20` | Tên Chẻ Ba | 3 mũi tên xoè quạt |
| `kit_ranger_gio_40` | Mưa Tên Gió | 4 mũi tên rơi xuống vòng gió |

Icon bộ chiêu theo vũ khí: xem phụ lục kế tiếp.

## Phụ lục · 25 icon riêng cho bộ chiêu theo vũ khí (Heather, K-251227-157, IN-59 B)
Nguồn vẽ `art/src/weapon_skill_icons.mjs` (gọi từ `skills_packs.mjs`), atlas `icons_skills`, tên khung = id chiêu (`classKit.json` khối `weaponSkills`). Sheet soát 96 / 44 px, kèm icon chiêu gốc 44 px để so "cùng họ": `Docs/qa/heather-weapon-icons/sheet.png`.
Quy ước: giữ ý hình chính của chiêu gốc (cùng họ), thêm dấu vũ khí: **Búa** = đầu búa khối nặng 2 mảng sáng-tối, chỏm 2 đầu màu hệ (Kim bạc + vàng, Thổ đá nâu), cán gỗ; **Gậy 2 tay** = cầu phép to trên ngàm vàng 3 chấu, luôn ở góc dưới trái (trừ Vòng Băng Rộng, Lưới Điện Rộng: cầu nằm giữa / trên cao vì là tâm vùng). Chiêu "rộng / lớn" vẽ hiệu ứng tràn gần hết khung để khác bản gốc.
Việc Dev (Designer không sửa `src/`): `kitIconFrame` ưu tiên khung `icons_skills/<id chiêu>` nếu có (áp cả `_hammer` / `_scepter`), không có mới lấy `counterpart` / `from` như cũ.

| Id chiêu | Chiêu | Hình bóng |
|---|---|---|
| `kit_guardian_kim_10_hammer` | Giáp Búa Kim | vòng lục giác giáp thép kín quanh búa đứng, sao vàng |
| `kit_guardian_tho_10_hammer` | Giáp Đá Nặng | 6 tảng đá ghép vòng quanh búa đá đứng |
| `kit_guardian_kim_20_hammer` | Búa Lao | búa nằm ngang lao phải, vạch tốc độ, chớp va chạm |
| `kit_guardian_tho_20_hammer` | Chấn Địa | búa dộng xuống, sóng chấn elip rộng hết khung |
| `kit_guardian_kim_30_hammer` | Búa Neo | búa cắm đầu xuống trước tấm chắn ngang rất rộng |
| `kit_guardian_tho_30_hammer` | Tường Búa Đá | tường đá 2 hàng rộng hết khung, búa đập đỉnh tường |
| `kit_guardian_kim_40_hammer` | Búa Kim Bổ | búa bổ chéo, vệt trăng khuyết vàng lớn |
| `kit_guardian_tho_40_hammer` | Địa Chấn | khe nứt chữ Z, búa đập giữa, đá bật + sao choáng |
| `kit_guardian_kim_50_hammer` | Búa Hộ Thần | vòm vàng toả tia, búa giữa, dấu cộng xanh hồi máu |
| `kit_guardian_tho_50_hammer` | Núi Đổ | núi đá đỉnh tuyết, búa đá đập đỉnh, đá văng |
| `kit_mage_lua_10_scepter` | Cầu Lửa Khổng Lồ | cầu lửa rất to giữa vòng nổ |
| `kit_mage_bang_10_scepter` | Tia Băng Nặng | giáo băng dày phóng chéo, sao choáng |
| `kit_mage_set_10_scepter` | Tia Sét Lớn | tia sét dày tới cầu điện lớn có vòng tia |
| `kit_mage_lua_20_scepter` | Lửa Nảy Nặng | 1 cú nảy cung lớn, 2 cầu lửa to |
| `kit_mage_bang_20_scepter` | Vòng Băng Rộng | vòng elip băng 8 gai rộng hết khung, cầu băng giữa |
| `kit_mage_set_20_scepter` | Sét Chuỗi Nặng | tia sét dày nối 2 quái-mục tiêu lớn |
| `kit_mage_lua_30_scepter` | Mưa Lửa Lớn | 4 thiên thạch lửa to trên vệt đất cháy |
| `kit_mage_bang_30_scepter` | Tường Băng Dày | tường băng khối dày, đỉnh 4 mũi nhọn |
| `kit_mage_set_30_scepter` | Lưới Điện Rộng | lưới thoi điện rộng, cầu điện trên cao chiếu xuống |
| `kit_mage_lua_40_scepter` | Bão Lửa Lớn | lốc lửa phễu rất rộng 4 tầng |
| `kit_mage_bang_40_scepter` | Sóng Nước Lớn | con sóng khổng lồ cuộn bọt hết khung |
| `kit_mage_set_40_scepter` | Mưa Sét Lớn | mây giông rộng, 4 tia sét đặc |
| `kit_mage_lua_50_scepter` | Núi Lửa Khổng Lồ | núi lửa rộng đáy, cột dung nham to |
| `kit_mage_bang_50_scepter` | Bão Tuyết Lớn | bông tuyết 6 nhánh rất to giữa 2 cung gió |
| `kit_mage_set_50_scepter` | Thiên Lôi Khổng Lồ | tia sét đặc khổng lồ, nổ sao lớn ở đất |

## Phụ lục · 30 icon riêng cho bộ chiêu Xạ thủ theo vũ khí (Heather, K-251227-162, IN-59)
Nguồn vẽ `art/src/weapon_skill_icons.mjs` (cùng module K-157), atlas `icons_skills`, tên khung = id chiêu (`classKit.json` khối `weaponSkills`: `<id gốc>_gun` / `_crossbow` / `_beam_cannon`). Sheet soát 96 / 44 px kèm icon gốc 44 px: `Docs/qa/heather-weapon-icons/sheet-ranger.png`.
Quy ước: giữ ý hình chính của chiêu gốc (cùng họ); dấu vũ khí cố định góc dưới trái, hướng lên phải: **Súng** = nòng súng nhỏ thép, báng gỗ (đạn = viên vàng có vệt khói); **Nỏ** = thân gỗ + cánh nỏ thép + mũi tên nặng (đạn = mũi nỏ đầu thép rộng, đuôi cánh vuông); **Pháo tia sáng** = nòng pháo tối 2 đai cyan, miệng loé cyan (đạn = tia sáng lõi trắng / cầu năng lượng). Súng = hiệu ứng nhỏ, nhiều viên; Nỏ = rộng, nặng; Pháo = năng lượng cyan, nổ.
Việc Dev: như phụ lục K-157 (`kitIconFrame` ưu tiên khung `icons_skills/<id chiêu>`).

| Id chiêu | Chiêu | Hình bóng |
|---|---|---|
| `kit_ranger_thucvat_10_gun` | Đạn Xuyên Lá | lá lớn, 2 viên đạn vàng bay chéo xuyên lá |
| `kit_ranger_thucvat_10_crossbow` | Nỏ Xuyên Lá | lá lớn, mũi nỏ nặng đầu thép rộng xuyên chéo |
| `kit_ranger_thucvat_10_beam_cannon` | Tia Pháo Xuyên | lá lớn, tia sáng dày xuyên chéo, đầu tia loé |
| `kit_ranger_gio_10_gun` | Đạn Gió | 2 viên đạn bay ngang ra khỏi 2 xoắn gió |
| `kit_ranger_gio_10_crossbow` | Mũi Tên Nỏ | mũi nỏ nặng nằm ngang dài hết khung, xoắn gió quanh thân |
| `kit_ranger_gio_10_beam_cannon` | Chùm Pháo | tia pháo ngang, nổ sao 8 cánh ở đích |
| `kit_ranger_thucvat_20_gun` | Lưới Dây Nhỏ | vòng bẫy dây gai thu nhỏ, 5 gai |
| `kit_ranger_thucvat_20_crossbow` | Bẫy Nỏ Rộng | vòng bẫy rộng 8 gai, mũi nỏ cắm giữa |
| `kit_ranger_thucvat_20_beam_cannon` | Lưới Năng Lượng | vòng bẫy đan lưới sáng, nút trắng |
| `kit_ranger_gio_20_gun` | Chùm Đạn Gió | quạt 5 viên đạn từ một điểm |
| `kit_ranger_gio_20_crossbow` | Nỏ Chẻ Đôi | 2 mũi nỏ nặng xoè từ một điểm |
| `kit_ranger_gio_20_beam_cannon` | Pháo Chẻ Ba | 3 tia pháo xoè từ một điểm |
| `kit_ranger_thucvat_30_gun` | Dây Trói Nhanh | thân giáp, 2 vòng dây, vạch tốc độ |
| `kit_ranger_thucvat_30_crossbow` | Dây Trói Dài | thân giáp, 4 vòng dây dày |
| `kit_ranger_thucvat_30_beam_cannon` | Dây Trói Năng Lượng | thân giáp, 3 vòng dây lõi sáng, sao choáng |
| `kit_ranger_gio_30_gun` | Lốc Nhỏ | phễu lốc thu nhỏ |
| `kit_ranger_gio_30_crossbow` | Lốc Xoáy Lớn | phễu lốc to chiếm khung, gió quét 2 bên |
| `kit_ranger_gio_30_beam_cannon` | Lốc Pháo | phễu lốc vòng cyan, lõi tia sáng dọc |
| `kit_ranger_thucvat_40_gun` | Đạn Nổ | hạt dẻ trong vụ nổ gai thu nhỏ |
| `kit_ranger_thucvat_40_crossbow` | Hạt Nổ Nỏ | vụ nổ gai lớn, mũi nỏ cắm vào hạt |
| `kit_ranger_thucvat_40_beam_cannon` | Pháo Hạt Nổ | vụ nổ gai lớn trong vòng năng lượng nét đứt |
| `kit_ranger_gio_40_gun` | Mưa Đạn | 6 viên đạn rơi chéo xuống vòng gió |
| `kit_ranger_gio_40_crossbow` | Mưa Tên Nỏ | 3 mũi nỏ nặng rơi xuống vòng gió rộng |
| `kit_ranger_gio_40_beam_cannon` | Mưa Pháo | 4 cầu năng lượng rơi, 2 nổ sao trên đất |
| `kit_ranger_thucvat_50_gun` | Gai Nhỏ Dày | 5 thân gai nhỏ sát nhau trên vòng đất |
| `kit_ranger_thucvat_50_crossbow` | Rừng Gai Lớn | 3 thân gai cao trên vòng đất rất rộng |
| `kit_ranger_thucvat_50_beam_cannon` | Rừng Pháo | 3 thân gai đầu sáng trên vòng năng lượng cyan |
| `kit_ranger_gio_50_gun` | Xả Đạn | mắt bão 4 tay, đạn văng ra 3 phía |
| `kit_ranger_gio_50_crossbow` | Bão Nỏ | mắt bão to, 2 mũi nỏ văng ra |
| `kit_ranger_gio_50_beam_cannon` | Bão Pháo | mắt bão lõi năng lượng sáng, vòng nét đứt |

## Lịch sử
- v1.03 · 2026-12-27 · +Phụ lục 30 icon riêng cho bộ chiêu Xạ thủ theo vũ khí (10 Súng + 10 Nỏ + 10 Pháo tia sáng) · (Designer) Heather, K-251227-162
- v1.02 · 2026-12-27 · +Phụ lục 25 icon riêng cho bộ chiêu theo vũ khí (10 Búa + 15 Gậy 2 tay) · (Designer) Heather, K-251227-157
- v1.01 · 2026-12-27 · +Phụ lục 15 icon riêng cho chiêu đang dùng lại icon cũ · (Designer) Heather, K-251227-154
- v1.00 · 2026-12-27 · Tạo: 20 icon chiêu MỚI + 7 icon dòng, bảng tên → tệp · (Designer) Dom · K-251227-109
