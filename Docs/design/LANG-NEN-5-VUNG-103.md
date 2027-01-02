Phiên bản: v1.07 · 2027-01-03

# Design spec — Làng: sàn 5 vùng, biểu tượng giữa, 5 lối (1.0.3)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-260101-324, K-260101-360, K-260101-373, K-260101-382, K-260101-452 · (Designer) Heather (DES-2).
- Mục tiêu: nhìn sàn là biết đang ở phía vùng nào; đứng giữa làng chọn được mọi cổng; theo lối màu tới đúng cổng.
- Nguồn: lời chủ dự án 02/01/2027 (hai tin, ảnh `harry-goc.png`, `harry-pc-rung.jpg`); mã `origin/wip/103-next` @ `3f3baa3f`; `LANG-BIEN-KHU-103.md`.
- **Đã duyệt 02/01/2027 18:44: mức A.** Mức B bỏ, không dựng.
- AC: `US-103-LANG-5-VUNG.md` v1.02 (PD-1167..1170).
- Xong khi: dựng đúng ảnh trong `.claude/boards/K-360/` (bản trong kho: `Docs/design-art/lang-nen-103/`, tệp `1`–`5-muc-A-*.webp`: Gốc, Neon, Nhà Cây đủ 5 vùng; Gốc, Neon bé mới); kiểm theo mục 9.
- Ngoài phạm vi: `src/sim`, ô đi, ô chặn, chỗ đứng NPC, chỗ cổng; khu, NPC, cổng, màn mới; bản 3D; vẽ lại mê cung.

**Khi lệch nhau:** spec này thắng ảnh; với `LANG-BIEN-KHU-103.md` thì spec này thắng ở phần lối sáng, màu lòng thảm và chỗ biển Đổi Nghề. Ảnh là game thật chạy trong trình duyệt, hình mới được đặt thử vào cảnh Làng lúc chạy; chưa có dòng mã nào trong `src`.

## 1. Yêu cầu → màn
| Yêu cầu | Màn | Ghi chú |
|---|---|---|
| Sàn quanh cổng và khu nhiệm vụ mang chất liệu bản đồ của vùng | N1 Sàn vùng | Mức A; giữa làng và khu dịch vụ giữ sàn làng |
| Giữa làng là biểu tượng game, bấm vào chọn được mọi cổng | N2 Bệ biểu tượng | Mở màn Hành trình đang có |
| Năm lối tới năm cổng, lối của nhiệm vụ nổi nhất | N3 Năm lối | |
| Dùng được ở ba kiểu bản đồ của Làng | N1 Sàn vùng | Gốc, Neon, Nhà Cây: cùng hình, khác tint |

## 2. Luồng
| Luồng | Các bước | Nhánh lỗi / quay lại |
|---|---|---|
| Đi bằng lối | Vào Làng → lối của nhiệm vụ sáng nhất → đi theo → cổng → Dùng | Nhiệm vụ không trỏ vùng nào, hoặc trỏ vùng chưa mở: không lối nào là đích; lối đã mở vẽ kiểu thường, lối khoá vẽ kiểu khoá |
| Chọn cổng ở giữa | Tới gần bệ → viền sáng, có bàn tay, nút Dùng sáng → Dùng, E, tay cầm, hoặc chạm thẳng vào bệ → màn Hành trình | Đóng màn: đứng nguyên chỗ cũ. Vùng khoá: màn Hành trình đã khoá và nói cách mở |
| Đi vào lối vùng khoá | Lối xám, ổ khoá ở đầu lối và ở cổng → tới cổng → báo khoá như đang có | Không đổi |

## 3. Token dùng trong spec
| Token | Giá trị | Nguồn |
|---|---|---|
| `color/region` | Rừng #9BFF3C, Mỏ #2DE2FF, Đầm #FF6FB5, Thành Cổ #D08A4E, Lâu Đài #FFD23F | `gateColor` trong `regions.json` |
| `color/ink` | #14122B | `--bg` |
| `color/lane-in` | màu vùng trộn #1B2040: lối đích 50 %, lối thường 28 % | |
| `color/lane-off` | viền #9AA0BC, lòng #1B2040 | đạt 3:1 trên mọi sàn |
| `size/lane-hot` | 55 trắng, 50 mực, 44 màu vùng, 34 lòng | đơn vị thế giới, 1 ô = 64 |
| `size/lane` | 36 mực, 30 màu vùng, 22 lòng | |
| `size/lane-off` | 32 mực, 26 viền, 21 lòng | |
| `size/plaza` | 192 × 192 | đúng 3 × 3 ô chặn đang có; 100 px ở 667 |
| `time/arrow` | 96 đơn vị mỗi giây | như đang có |
| `tint/<kiểu>` | bảng mục 5.1 | |

## 4. Cặp màu chữ / nền
Chữ trên canvas luôn có viền mực đang có, nên nền của chữ là viền mực, không phụ thuộc sàn.
| Cặp | Chữ / icon | Nền | Cỡ |
|---|---|---|---|
| Nhãn NPC trắng | #FFFFFF | #14122B | thường |
| Nhãn Rừng | #9BFF3C | #14122B | thường |
| Nhãn Mỏ | #2DE2FF | #14122B | thường |
| Nhãn Đầm | #FF6FB5 | #14122B | thường |
| Nhãn Thành Cổ | #D08A4E | #14122B | thường |
| Nhãn Lâu Đài | #FFD23F | #14122B | thường |

## 5. Màn → component → token → hành vi → trạng thái
| Màn | Component | Token | Hành vi | Trạng thái | Role / accessible name | Nguồn / lý do |
|---|---|---|---|---|---|---|
| N1 Sàn vùng | Ô đầy `<vùng>_0..3`, ô mép `<vùng>_m1..14` | `tint/<kiểu>` | Một lớp tilemap, độ sâu 0,5 (ngay trên sàn làng). Ô đầy chọn số bằng `floorFrame(<vùng>, x, y)` đang có | Đứng yên | N/A: hình trang trí | Lấy nguyên ô sàn của từng vùng, kéo về cùng độ đậm |
| N1 Sàn vùng | Viền mảnh `rim_m1..14` | `color/region` | Lớp tilemap thứ hai, độ sâu 0,6, tint màu vùng; alpha 0,5 (Neon 0,85) | Đứng yên | N/A: hình trang trí | Sàn tan thành mảnh lục giác, cùng dáng với logo và biển |
| N1 Sàn vùng | Đồ trang trí `<vùng>_deco_0..5` | N/A: giữ màu gốc | Đồ rải đang có: cùng chỗ, đổi sang hình của vùng. Bỏ các món nằm trong thảm hoặc trên lối. Thêm 12 món cố định, mục 5.3 | Đứng yên | N/A: hình trang trí | Không chặn đường; đồ rải đang đè lên NPC Ốc Vít và lối Mỏ |
| N2 Bệ biểu tượng | `plaza` | `size/plaza` | Thay 9 khung `tower_*` và cột 5 đoạn. Lót 9 ô `floor_0` của kiểu đang dùng (độ sâu 11), rồi `plaza` (11,1) | Mở, khoá: tấm màu của vùng khoá phủ mực 72 %. Vùng đã hạ boss: chấm trắng bán kính 4,5 ở giữa tấm, cách tâm bệ 67 | N/A: chỉ là hình của nút dưới | PD-1167: bỏ cột 5 màu, chấm trắng giữ tin «vùng đã hạ boss» |
| N2 Bệ biểu tượng | `emblem` (logo màn chào) + `emblem_glow` | `color/ink` | Cỡ 102, tâm bệ. Bé đứng ở ô liền cạnh bệ (x 12–14 với y 6 hoặc 10; y 7–9 với x 11 hoặc 15; không tính ô chéo góc) và không có NPC, cổng trong tầm: quầng sáng đầy, hiện bong bóng `icons_ui/interact` (tâm lệch +74, +22 so với tâm bệ, để không bị hàng nút trên che), nút Dùng sáng | Thường: quầng 35 %. Gần tới: quầng 100 %, nhịp 1,2 s (giảm chuyển động: sáng đều, không nhịp). Đang chọn: logo còn 90 %, quầng 112 % trong 120 ms | button «Chọn cổng» (nút Dùng mang tên này khi đứng gần) | Bé chưa biết đọc: bàn tay giống hệt hình trên nút Dùng |
| N2 Bệ biểu tượng | Vùng chạm | `size/plaza` | Chạm hoặc bấm chuột vào bệ từ xa cũng mở: nhấc tay sau ≤ 0,4 giây, xê dịch < 12 px, không trúng nút HUD. Kéo cần ảo bắt đầu trên bệ thì bé đi, không mở | Như trên | button «Chọn cổng» | 100 px ở 667, lớn hơn 44 px |
| N3 Năm lối | Lối đích | `size/lane-hot`, `time/arrow` | Viền trắng, mũi tên 0,7 cách 96, chạy. Vẽ sau cùng | Giảm chuyển động: mũi tên đứng yên, mũi đầu cách 62; vẫn nổi nhờ viền trắng, bề rộng và vòng trắng ở đầu lối | N/A: hình trang trí | Một lối duy nhất có viền trắng |
| N3 Năm lối | Lối thường | `size/lane` | Mũi tên 0,4, cách 192, alpha 0,8, đứng yên | Đã mở | N/A: hình trang trí | Dịu hơn, không tranh mắt |
| N3 Năm lối | Lối khoá | `size/lane-off` | Không mũi tên | Chưa mở: huy hiệu tint #6A6F8C + `icons_ui/lock` cỡ 29 ở góc phải dưới (lệch +15, +14). Cổng khoá: thêm `icons_ui/lock` cỡ 32 giữa cổng, lệch +6 xuống dưới, độ sâu ngay trên cổng | N/A: hình trang trí | AC-103L-3-5: cổng khoá có ổ khoá |
| N2 Bệ biểu tượng | Khung nhìn lúc vào Làng | `size/plaza` | Độ lệch dọc của khung nhìn lúc vào = lớn hơn giữa 30 và (y của bé − 544 − 96); ô sinh ra (13,11) ra **96** (đang là 30). Bé rời tâm bệ quá 5 ô (320) theo x hoặc y thì về 30 và giữ 30 tới khi ra khỏi Làng | Tâm bệ luôn nằm trên giữa màn 96 đơn vị, đủ 6 ghế chơi chung. Chỉ Làng; mê cung giữ 30 | N/A: chỉ là khung nhìn | AC-103L-2-1: hàng nút trên che logo. Không đổi ô sinh ra (AC-103L-4-4), không đổi HUD |
| N2 Bệ biểu tượng | Bệ, ổ khoá so với nút trên màn | | Vật trên sân trôi dưới nút khi bé đi qua là bình thường, nút được trước. Khi bé đứng ở ô liền cạnh bệ, hoặc ở ô cuối lối cạnh một cổng, thì bệ hoặc ổ khoá cổng đó không được bị nút hay khung HUD đè | Áp cho 667×375 và 932×430 | N/A: luật bố cục | AC-103L-4-2; khung nhìn theo bé nên không thể giữ mọi vật trống nút |
| N2 Bệ biểu tượng | Chữ trên nút Dùng | nút có sẵn | Đứng sát bệ: «Chọn» | Câu nhắc dưới màn vẫn ghi đủ «Chọn cổng» | button «Chọn cổng» | «Chọn cổng» rộng 69 px ở 667, nút 61 px (68 px khi sáng) nên bị cắt; một chữ như «Mở», «Nói», «Gạt» |
| N3 Năm lối | Hình cổng | `exit_open`, `exit_closed` | Vùng đã mở (`regionOpen`): `exit_open` màu cổng. Vùng khoá: `exit_closed` + ổ khoá. Cùng điều kiện với lối | Đang dựng: chỉ Rừng dùng `exit_open` | N/A: hình có sẵn | Cổng đã mở mà vẽ tối thì giống cổng khoá, thân chỉ 1,3–2,3 so với sàn |
| N3 Năm lối | Huy hiệu đầu lối `head_<vùng>` | N/A: giữ màu gốc | Ở điểm đầu lối, 48; lối đích 60 kèm vòng trắng r 34 nét 4 | Mở, khoá, đích | N/A: hình trang trí | Cùng hình với biển vùng nên không chỉ dựa vào màu |

Mở màn chọn cổng: gọi `app.openJourneys(<vùng của lối đích>)`; không có lối đích thì không kèm vùng, màn tự đứng ở vùng đang chọn. Gọi ở `MazeScene` khi `nearbyInteractable()` trả null; không thêm sự kiện vào `src/sim`. NPC và cổng ở gần luôn được ưu tiên. Bệ nằm trên 9 ô vốn đã chặn nên không cản thêm đường. Làng chung: mỗi máy tự mở màn của mình.

### 5.1 Tint ô sàn theo kiểu bản đồ
Số nhân đều ba kênh (0,56 = #8F8F8F). Viền, lối, bệ không tint.
| Kiểu | Rừng | Mỏ | Đầm | Thành Cổ | Lâu Đài |
|---|---|---|---|---|---|
| Gốc | 1 | 1 | **0,95** | 1 | 1 |
| Neon | 0,56 | 0,70 | 0,55 | 0,46 | 0,85 |
| Nhà Cây | 0,80 | 0,95 | 0,75 | 0,72 | 1 |

Đầm kiểu Gốc 0,95 (PD-1194): `floorTint` ở `src/game/view/villageArt.ts:103`, nhánh cuối `: 1` đổi thành `: [1, 1, 0.95, 1, 1][i]!`, ra tint `0xf2f2f2`. Không sửa atlas.

### 5.2 Ô nào thuộc vùng nào (mức A)
Hình chữ nhật (x, y, rộng, cao) là phần lõi.
| Vùng | Lõi | Ô sàn dùng | Ô mép dùng (`m`) |
|---|---|---|---|
| Rừng | 7,1,11,3 | 0, 1, 2, 3 | 1, 2, 3, 6, 9 |
| Mỏ | 19,6,7,5 | 0, 1, 2, 3 | 2, 3, 4, 6, 12 |
| Đầm | 16,15,10,3 và 22,13,4,2 | 0, 1, 2, 3 | 4, 6, 12, 14 |
| Thành Cổ | 1,15,11,3 | 0, 1 | 8, 9, 12 |
| Lâu Đài | 1,4,4,6 | 0, 1, 2, 3 | 1, 3, 8, 9, 12 |

Cách tính ô mép: một đỉnh ô thuộc vùng khi chạm lõi. Ô có đủ 4 đỉnh là ô đầy; ô có 1–3 đỉnh là ô mép, số `m` = 1 (trái trên) + 2 (phải trên) + 4 (phải dưới) + 8 (trái dưới). Ô mép vẽ cả `<vùng>_m` lẫn `rim_m`. Chỉ vẽ ô sàn, x 1–25, y 1–17, bỏ ô tường.

Bản đồ đối chiếu, hàng đầu là y = 0 (chữ hoa: ô đầy; chữ thường: ô mép; F Rừng, C Mỏ, M Đầm, G Thành Cổ, S Lâu Đài; `.` giữ sàn làng; `#` tường và bệ):
```
###########################
#.....fFFFFFFFFFFFf.......#
#.....fFFFFFFFFFFFf.......#
#sssssfFFFFFFFFFFFf.......#
#SSSS#fffffffffffff..#....#
#SSSSs............cccccccc#
#SSSSs............cCCCCCCC#
#SSSSs......###...cCCCCCCC#
#SSSSs......###...cCCCCCCC#
#SSSSs......###...cCCCCCCC#
#sssss............cCCCCCCC#
#.................cccccccc#
#....................mmmmm#
#....#...............#MMMM#
#gggggggggggg..mmmmmmmMMMM#
#GGGGGGGGGGGg..mMMMMMMMMMM#
#GGGGGGGGGGGg..mMMMMMMMMMM#
#GGGGGGGGGGGg..mMMMMMMMMMM#
###########################
```
Tổng 163 ô đầy, 85 ô mép; không ô nào thuộc hai vùng. Khung ngoài bảng trên không có trong atlas: đổi lõi thì phải dựng lại hình.

### 5.3 Năm lối và đồ cố định
Điểm gấp là tâm ô.
| Lối | Điểm gấp |
|---|---|
| Rừng | (13,6) → (15,6) → (15,2) → (13,2) |
| Mỏ | (15,8) → (17,8) → (17,10) → (24,10) → (24,8) |
| Đầm | (14,10) → (14,17) → (19,17) |
| Thành Cổ | (12,10) → (12,17) → (7,17) |
| Lâu Đài | (11,7) → (2,7) → (2,8) |

Biển Đổi Nghề dời từ ô (18,11) xuống (18,12): chỗ cũ che lối Mỏ. Chỉ là hình.

`GATE_PATHS` trong `villageArt.ts` đổi sang bảng này; năm đường cũ chồng nhau ở đoạn đầu nên không dùng được khi cả năm cùng hiện. Chỉ là hình, không đổi ô đi.

Máy soát: 5 lối, 15 NPC và Bệ, 12 biển, 13 mảnh thảm: **0 lỗi** (không qua tường, không trùng ô, không chạm nhau, không đè thảm, biển, NPC).

Đồ cố định (12 món), toạ độ ô của tâm (x; y), độ sâu như đồ rải:
| Vùng | Chỗ và hình |
|---|---|
| Rừng | (17,5; 1,6) deco_1 · (16,4; 3,3) deco_0 · (12; 1,5) deco_5 |
| Mỏ | (25,4; 6,5) deco_0 |
| Đầm | (25,4; 17,4) deco_1 · (19,6; 15,6) deco_0 · (21,4; 15,6) deco_1 |
| Thành Cổ | (1,6; 17,3) deco_0 · (11,3; 16,4) deco_4 · (1,5; 15,4) deco_5 |
| Lâu Đài | (1,5; 4,4) deco_0 · (1,5; 9,5) deco_0 (K-260101-460: thay cột trắng deco_1). Đồ rải deco_4 (ngũ giác vàng, K-260101-464) và deco_5 (quả cầu tím) không vẽ ở Làng |

Đồ rải đang có (công thức băm trong `LevelView`): ô nào thuộc vùng, kể cả ô mép, thì lấy hình cùng số của vùng; ô trong 13 mảnh thảm hoặc trên đường lối thì bỏ, kể cả khi NPC của khu chưa có mặt; ô còn lại giữ nguyên hình của kiểu bản đồ đang dùng.

**Khu:** 13 mảnh thảm và 12 biển giữ như `LANG-BIEN-KHU-103.md` v1.01, kể cả năm khu nhiệm vụ vùng. Thảm trong 70 % nên sàn vùng vẫn thấy bên dưới. Nhìn đúng như ảnh đã duyệt.

## 6. Ma trận data × UI
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Sàn vùng | Đủ 5 vùng với mọi bé, kể cả vùng chưa mở | N/A: luôn có | N/A: cố định | N/A: không chữ | N/A: cố định | N/A: atlas tải cùng bộ lõi | Thiếu atlas: còn sàn làng như cũ | N/A: không có quyền |
| Bệ biểu tượng | Logo + 5 tấm | N/A: luôn có | N/A: cố định | N/A: không chữ | N/A: cố định | N/A: atlas tải cùng bộ lõi | Thiếu atlas: giữ tháp cũ, vẫn bấm được | Vùng khoá: tấm tối |
| Năm lối | Đích, thường | Không có đích (gồm cả vùng nhiệm vụ chưa mở): không lối nào nổi | Đích đổi: vẽ lại ngay | N/A: năm lối cố định | Bé mới: một lối Rừng, bốn lối khoá | N/A: dữ liệu trong máy | Thiếu hình mũi hoặc huy hiệu: còn dải màu | Vùng khoá: lối xám, ổ khoá ở đầu lối và ở cổng |
| Màn chọn cổng | Màn Hành trình đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | Vùng khoá: bóng boss + ổ khoá như đang có |

## 7. Tương phản đo được
Cách đo: bộ đo `Docs/design-art/lang-nen-103/do_tuong_phan.py`, chạy ở gốc kho, in lại đúng hai bảng dưới. Độ sáng theo WCAG. Sàn = trung vị điểm ảnh ô trơn (`<vùng>_0`, Lâu Đài `_2`) nhân tint mục 5.1. Nhân vật = bách phân vị 80 của phần không phải viền mực, khung `idle_down/00` @2x. Mỗi nghề đo một hình: `guardian_m_bo`, `ranger_m`, `mage_m`, `assassin_m`, `alchemist_m`, `beastmaster_m`.

Chấm AC-103L-1-5 theo số hai chữ số lẻ trong bảng: cho lệch 0,1 và không ô nào dưới 1,80, không làm tròn (PD-1194). Đo trên ô sàn trơn, tránh ô có đồ rải, quầng sáng, thảm hoặc lối. Ô dùng được khi mở đủ 5 vùng: Giữa làng (10,11), Rừng (16,1), Mỏ (24,6), Đầm (20,16), Thành Cổ (2,17), Lâu Đài (3,8). Các ô (10,2), (22,7), (17,16), (4,16), (3,5) nằm dưới thảm khu nhiệm vụ nên không so được với bảng này. Lâu Đài có hai tông nên bảng có hai dòng; ô tím chiếm khoảng một phần năm. **Chữ đậm** = dưới 3:1, là giới hạn đã biết (PD-1170), không phải lỗi.

| Kiểu | Sàn | RGB | Hộ vệ | Xạ thủ | Pháp sư | Sát Thủ | Dược Sĩ | Gọi Thú | Viền lối vùng | Viền lối khoá |
|---|---|---|---|---|---|---|---|---|---|---|
| Gốc | Giữa làng | 59, 69, 96 | 3,65 | 3,20 | **2,89** | **1,85** | 3,10 | 4,42 | 3,37 | 3,68 |
| Gốc | Rừng | 39, 77, 50 | 3,67 | 3,22 | **2,91** | **1,86** | 3,12 | 4,44 | 7,64 | 3,71 |
| Gốc | Mỏ | 34, 57, 84 | 4,52 | 3,96 | 3,59 | **2,29** | 3,84 | 5,47 | 7,54 | 4,56 |
| Gốc | Đầm | 58, 72, 66 | 3,68 | 3,23 | **2,92** | **1,86** | 3,12 | 4,45 | 3,74 | 3,71 |
| Gốc | Thành Cổ | 69, 66, 74 | 3,78 | 3,31 | **3,00** | **1,91** | 3,21 | 4,57 | 3,49 | 3,81 |
| Gốc | Lâu Đài | 38, 39, 85 | 5,35 | 4,70 | 4,25 | **2,71** | 4,55 | 6,48 | 9,67 | 5,41 |
| Gốc | Lâu Đài, ô tím | 50, 43, 94 | 4,90 | 4,30 | 3,89 | **2,48** | 4,16 | 5,93 | 8,85 | 4,95 |
| Neon | Giữa làng | 23, 29, 56 | 6,34 | 5,56 | 5,03 | 3,21 | 5,39 | 7,68 | 5,85 | 6,40 |
| Neon | Rừng | 22, 43, 28 | 5,76 | 5,05 | 4,57 | **2,91** | 4,89 | 6,97 | 11,99 | 5,82 |
| Neon | Mỏ | 24, 40, 59 | 5,74 | 5,03 | 4,55 | **2,90** | 4,87 | 6,95 | 9,57 | 5,79 |
| Neon | Đầm | 34, 42, 38 | 5,66 | 4,96 | 4,49 | **2,86** | 4,81 | 6,85 | 5,76 | 5,71 |
| Neon | Thành Cổ | 32, 30, 34 | 6,32 | 5,55 | 5,02 | 3,20 | 5,37 | 7,66 | 5,83 | 6,38 |
| Neon | Lâu Đài | 32, 33, 72 | 5,85 | 5,13 | 4,64 | **2,96** | 4,97 | 7,08 | 10,57 | 5,91 |
| Neon | Lâu Đài, ô tím | 42, 37, 80 | 5,46 | 4,79 | 4,33 | **2,76** | 4,63 | 6,61 | 9,86 | 5,51 |
| Nhà Cây | Giữa làng | 58, 40, 30 | 5,36 | 4,70 | 4,25 | **2,71** | 4,55 | 6,49 | 4,94 | 5,41 |
| Nhà Cây | Rừng | 31, 62, 40 | 4,55 | 3,99 | 3,61 | **2,30** | 3,86 | 5,51 | 9,47 | 4,59 |
| Nhà Cây | Mỏ | 32, 54, 80 | 4,71 | 4,13 | 3,74 | **2,38** | 4,00 | 5,71 | 7,86 | 4,76 |
| Nhà Cây | Đầm | 46, 57, 52 | 4,60 | 4,04 | 3,65 | **2,33** | 3,91 | 5,57 | 4,68 | 4,65 |
| Nhà Cây | Thành Cổ | 50, 48, 53 | 5,03 | 4,41 | 3,99 | **2,54** | 4,27 | 6,09 | 4,64 | 5,08 |
| Nhà Cây | Lâu Đài | 38, 39, 85 | 5,35 | 4,70 | 4,25 | **2,71** | 4,55 | 6,48 | 9,67 | 5,41 |
| Nhà Cây | Lâu Đài, ô tím | 50, 43, 94 | 4,90 | 4,30 | 3,89 | **2,48** | 4,16 | 5,93 | 8,85 | 4,95 |

| NPC (trên thảm của mình) | Gốc | Neon | Nhà Cây |
|---|---|---|---|
| Cô Bông | 3,85 | 4,37 | 4,10 |
| Bác Mộc | 3,75 | 4,24 | 4,01 |
| Bác Lâm | 3,41 | 3,94 | 3,66 |
| Kỹ sư Lan | 3,98 | 4,72 | 4,50 |
| Robot Bin | **2,12** | **2,43** | **2,36** |
| Gấu Rêu | 3,98 | 4,57 | 4,24 |
| Thợ mỏ Đá | 3,76 | 4,05 | 3,81 |
| Bà Sậy | 4,60 | 5,15 | 4,87 |
| Miên | 3,03 | 3,40 | 3,21 |
| Ốc Vít | 4,68 | 5,40 | 5,05 |
| Hiệp Sĩ Máy | 4,84 | 5,58 | 5,22 |
| Người Giữ Lối | 8,07 | 8,29 | 8,07 |

- NPC chỉ đứng trên thảm của mình nên mỗi NPC có một số cho mỗi kiểu. Năm NPC dịch vụ đứng ở chỗ sàn pha: lấy số thấp hơn giữa hai loại sàn. Cua Xe Khoan và Nấm Lò Phản Ứng chưa có hình riêng nên không đo.
- **Chữ:** trắng trên viền mực 18,2; thấp nhất trong các nhãn NPC và cổng là Thành Cổ 6,5. Đạt ở mọi sàn vì viền mực luôn đi kèm.
- **Cổng so với sàn vùng:** đo phần sáng của cửa `exit_open` (phân vị 80 trong hộp hình) so với ô sàn trống của vùng, không lấy điểm cạnh cổng: cổng Mỏ và Lâu Đài nằm sát tường. Cửa vẽ chuyển sắc nên tối hơn màu vùng; Đầm và Thành Cổ kiểu Gốc chỉ 2,5–2,6, nên khi mở hai cổng này dùng tint sáng hơn: Đầm `#FFA9D3`, Thành Cổ `#DEAD83` (`GATE_OPEN_TINT` trong `villageArt.ts`), chung cả ba kiểu. Cổng khoá, lối, biển, nhãn giữ màu vùng. Cổng khoá cố ý tối, thân 1,0–2,2; nhận ra nhờ ổ khoá vàng (thấp nhất 6,3) và nhãn tên.
- **Lối, biển, huy hiệu:** thấp nhất 3,1 (biển Đổi Nghề hoặc Xưởng trên sàn làng Gốc). Đạt.
- **Nhiễu sàn** (sáng nhất chia tối nhất trong một ô): sàn vùng 1,05–1,54, đều thấp hơn sàn làng Gốc 1,70.

## 8. Dung lượng và số lượt vẽ
| Mục | Số |
|---|---|
| Atlas mới `props_village_floor` (gói `core`) | 1 trang, 74 khung; @1x 99 KB, @2x 223 KB |
| Nguồn hình | `art/src/village_floor.mjs`; dựng lại: `node art/src/village_floor.mjs && npm run assets -- --only props_village_floor` |
| Lớp sàn vùng + lớp viền | 2 lượt vẽ. Dựng như tileset đang có, nhưng xếp 49 khung (18 ô sàn, 22 ô mép, 9 viền) thành lưới 16 cột, 4 hàng (2048 × 512 ở @2x) vì một hàng dài sẽ vượt cỡ hình tối đa của điện thoại; khoảng 4 MB bộ nhớ hình ở @2x |
| Năm lối | 1 `Graphics` dựng một lần cho cả 5 lối (bằng số đang có); huy hiệu, mũi tên, ổ khoá: 3 lượt theo atlas |
| Bệ | 1–2 lượt; bớt 9 khung tháp và 1 `Graphics` cột |
| Tổng ước tính | thêm khoảng 5 lượt vẽ so với Làng hiện tại. **Ước tính, chưa đo**; Dev đo lại khi dựng |
| Mỗi khung hình | chỉ mũi tên của lối đích chạy (tối đa 9) |

Kiểu Neon và Nhà Cây không cần atlas mới.

## 9. Kiểm khi dựng
1. `LANES` không đi qua ô tường, NPC, thảm, tấm biển; không hai lối nào trùng ô.
2. Bảng ô mục 5.2: 163 ô đầy, 85 ô mép, không ô nào thuộc hai vùng; khớp bản đồ đối chiếu.
3. Bé mới: 1 lối đích, 4 lối khoá, 4 cổng có ổ khoá. Nhiệm vụ trỏ vùng chưa mở: 0 lối đích. Mở đủ 5 vùng, nhiệm vụ ở Đầm: 1 lối đích, 4 lối thường.
4. Đứng ở ô sinh ra (13,11): nút Dùng chưa sáng. Bước lên một ô (13,10): sáng, bấm ra màn Hành trình. Ô chéo góc (11,10): không sáng. Chạm bệ 0,4 giây, trượt 11 px: mở; 0,5 giây hoặc trượt 12 px: không mở. Đứng cạnh Bệ hoặc NPC: Dùng vẫn nói với NPC.
5. Đổi ba kiểu ở Căn cứ: sàn vùng, bệ, lối còn đủ.
   Vào Làng ở 667×375 và 932×430: logo và tấm Rừng nằm hẳn dưới hàng nút trên (667: logo y 88–157, nút hết ở 64; 932: 101–180, nút hết ở 73), cả 6 ghế. Tới cổng Mỏ ở 932: khung nhìn đã về 30, ô bình không đè cổng. Mở đủ 5 vùng: 5 cổng sáng.
6. Giảm chuyển động: không gì chạy, lối đích vẫn là lối duy nhất có viền trắng.
7. `src/sim` không đổi; golden không đổi.

**Lỗi đang có trong mã, cần sửa cùng lúc:** `villageArt.ts` ghi NPC của khu Đổi Nghề là `classpad`, còn mã thật là `class_pad`, nên trong game khu này không có thảm và biển (thấy ở ảnh `so-sanh-san`, cột Gốc thật).

## 10. Mê cung kiểu Neon: số đo và đề xuất (chưa vẽ lại)
Sàn Neon 23, 29, 56 giống nhau ở cả 5 vùng; tường sáng gấp **5,9 lần** sàn (Gốc: 1,0–2,9, riêng Lâu Đài 12,9).
| Vùng | Dưới 3:1 trên sàn Neon |
|---|---|
| Rừng | chông thụt `spike_0` 1,5 |
| Mỏ | `spike_0` 1,5; chông nhô `spike_2` 2,5 |
| Đầm | ba quái nấm: Đèn 2,0, Bào Tử 1,9, Lao 2,2; boss Nấm 2,8; `spike_0` 1,6; `spike_2` 2,5; vòi hơi nghỉ 1,2, phun 2,5 |
| Thành Cổ | băng chuyền 1,3 |
| Lâu Đài | `spike_0` 1,5; `spike_2` 2,2; bẫy nắng nghỉ 1,2 |

- **Đạt:** sáu nghề 3,2 trở lên; chữ trắng trên sàn 16,5; quái và boss bốn vùng còn lại 3,0 trở lên.
- **Viền mực gần như mất** trên sàn Neon (1,1): dáng nhân vật chỉ còn nhờ mảng sáng. Chữ trắng đứng trên nền tường chỉ 2,8, đọc được là nhờ viền mực.
- **Đề xuất** (chờ duyệt thành thẻ riêng): (1) mỗi vùng một sắc sàn Neon bằng tint như Làng; (2) hạ lòng tường 134 xuống khoảng 80, giữ viền sáng, để mắt nhìn sàn trước; (3) viền sáng mảnh cho bẫy lúc nghỉ và ba quái nấm.

## 11. Vì sao chủ dự án thấy sàn khác
Ảnh `6-so-sanh-san.webp`: bốn ảnh cùng chỗ đứng, cùng tỉ lệ.
1. **Nguyên nhân chính: kiểu bản đồ Neon.** Chụp game thật với Neon bật cho đúng sàn xanh đen, ốc lấm tấm, tường tím sáng như ảnh PC của chủ dự án. Sàn Neon sáng 30, Gốc 69: tối hơn hơn một nửa. Mẫu cũ vẽ trên kiểu Gốc. Còn cách một bước: chưa đọc được bản lưu của chủ dự án, kết luận dựa trên đối chiếu hình.
2. **Mẫu cũ của Designer cũng sai ba chỗ so với game Gốc:** rải đều bốn loại ô sàn (game: 70 % ô trơn) nên lưới thoát hơi dày gấp 2,5 lần; thiếu đồ trang trí rải và cột năm màu ở tháp; góc nhìn phóng gần hơn game 1,25 lần. Màu từng ô thì đúng.

## 12. DQ
| DQ | Màn | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|---|
| DQ-1 | N1 | Mức hoà A hay B | A | Chủ dự án | CHỐT mức A, 02/01/2027 18:44 |
| DQ-2 | N2 | Bỏ cột 5 màu, chuyển tin thành chấm trắng | Được | PO (Mia) | CHỐT, PD-1167 |
| DQ-3 | N2 | Chạm bệ từ xa có mở màn chọn cổng không | Có, ≤ 0,4 giây, < 12 px | PO (Mia) | CHỐT, PD-1168 |
| DQ-4 | N3 | Nhiệm vụ trỏ vùng chưa mở | Không lối nào là đích | PO (Mia) | CHỐT, PD-1169 |
| DQ-5 | N3 | US ghi «đường đi giữ `GATE_PATHS`», spec đổi năm đường. Giữ năm đường cũ thì đoạn đầu chồng nhau và lối Mỏ đi dưới biển Đổi Nghề | Dùng năm đường ở mục 5.3, đúng ảnh đã duyệt | PO (Mia) | CHỐT, PD-1190: theo mục 5.3 |
| DQ-6 | N3 | Cổng vùng khoá tối hơn mức 3:1 của AC-103L-1-4, có cần sáng lên không | Không: ổ khoá vàng và nhãn đã đạt, tối để khác cổng mở | PO (Mia) | CHỐT, PD-1193 |

## 13. Căn cứ quyết định
Đã đọc mã vẽ Làng, màn Hành trình, ba kiểu bản đồ; dựng thử trong game thật ở 667×375 và 932×430. Chọn lấy lại ô sàn của vùng thay vì vẽ mới để bé gặp đúng chất liệu khi vào mê cung. Mép lục giác thay cho mờ dần vì hợp nét viền đậm và trùng dáng logo. Kéo năm sàn về cùng độ đậm vì sàn Đầm gốc sáng gấp đôi, đặt cạnh nhau sẽ chói. Chưa kiểm: máy thật, tay cầm, Làng chung nhiều bé, số lượt vẽ đo bằng máy, bản 3D. Tin cậy: cao với sàn và lối (đã thấy trong game), khá với cách bấm bệ (chưa có mã).

## Lịch sử
- v1.07 · 2027-01-03 · (Designer) Heather · cổng Đầm, Thành Cổ khi mở dùng tint sáng hơn để cửa đạt 3:1 ở kiểu Gốc; cách đo cổng; K-260101-468.
- v1.06 · 2027-01-03 · (Designer) Dom · bỏ hai ngũ giác vàng ở viền Lâu Đài; K-260101-464.
- v1.05 · 2027-01-03 · (Designer) Dom · Lâu Đài ở Làng: cột trắng thành cờ, bỏ quả cầu tím; K-260101-460.
- v1.04 · 2027-01-03 · (Designer) Heather · mục 7 thêm dòng «Lâu Đài, ô tím» và danh sách ô để đo; số cũ và hình sàn giữ nguyên; K-260101-452.
- v1.03 · 2027-01-02 · (Designer) Heather · tint sàn Đầm kiểu Gốc 1 → 0,95 (PD-1194), bảng mục 7 đo lại hai số lẻ; DQ-6 chốt PD-1193; K-260101-382.
- v1.02 · 2027-01-02 · (Designer) Heather · sau soát bản dựng K-260101-373: khung nhìn lúc vào Làng lệch 96, cổng đã mở dùng hình mở, nút ghi «Chọn»; DQ-5 chốt, thêm DQ-6.
- v1.01 · 2027-01-02 · (Designer) Heather · chỉ còn mức A (chủ dự án duyệt), bản đồ ô đối chiếu, atlas gọn; ngưỡng chạm, chấm trắng, không lối đích khi vùng chưa mở (PD-1167..1169); ổ khoá ở cổng (AC-103L-3-5); bảng tương phản từng nghề, từng NPC; K-260101-360.
- v1.00 · 2027-01-02 · (Designer) Heather · bản đầu, K-260101-324.
