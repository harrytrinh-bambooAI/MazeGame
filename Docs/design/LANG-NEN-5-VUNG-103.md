Phiên bản: v1.00 · 2027-01-02

# Design spec — Làng: sàn 5 vùng, biểu tượng giữa, 5 lối (1.0.3)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-260101-324 · (Designer) Heather (DES-2).
- Mục tiêu: nhìn sàn là biết đang ở phía vùng nào; đứng giữa làng chọn được mọi cổng; theo lối màu tới đúng cổng.
- Nguồn: lời chủ dự án 02/01/2027 (hai tin, ảnh `harry-goc.png`, `harry-pc-rung.jpg`); mã `origin/wip/103-next` @ `3f3baa3f`; `LANG-BIEN-KHU-103.md`.
- Xong khi: dựng đúng ảnh trong `.claude/boards/K-324/` (bản trong kho: `Docs/design-art/lang-nen-103/`); kiểm theo mục 9.
- Ngoài phạm vi: `src/sim`, ô đi, ô chặn, chỗ đứng NPC, chỗ cổng; khu, NPC, cổng, màn mới; bản 3D; vẽ lại mê cung.

**Khi lệch nhau:** spec này thắng ảnh; với `LANG-BIEN-KHU-103.md` thì spec này thắng ở phần lối sáng, màu lòng thảm và chỗ biển Đổi Nghề. Ảnh là game thật chạy trong trình duyệt, hình mới được đặt thử vào cảnh Làng lúc chạy; chưa có dòng mã nào trong `src`.

## 1. Yêu cầu → màn
| Yêu cầu | Màn | Ghi chú |
|---|---|---|
| Sàn mỗi phía mang chất liệu bản đồ của vùng | N1 Sàn vùng | Hai mức A, B; đề xuất B |
| Giữa làng là biểu tượng game, bấm vào chọn được mọi cổng | N2 Bệ biểu tượng | Mở màn Hành trình đang có |
| Năm lối tới năm cổng, lối của nhiệm vụ nổi nhất | N3 Năm lối | |
| Dùng được ở ba kiểu bản đồ của Làng | N1 Sàn vùng | Gốc, Neon, Nhà Cây: cùng hình, khác tint |

## 2. Luồng
| Luồng | Các bước | Nhánh lỗi / quay lại |
|---|---|---|
| Đi bằng lối | Vào Làng → lối của nhiệm vụ sáng nhất → đi theo → cổng → Dùng | Nhiệm vụ không trỏ vùng nào: mọi lối đã mở cùng mức dịu |
| Chọn cổng ở giữa | Tới gần bệ → viền sáng, có bàn tay, nút Dùng sáng → Dùng, E, tay cầm, hoặc chạm thẳng vào bệ → màn Hành trình | Đóng màn: đứng nguyên chỗ cũ. Vùng khoá: màn Hành trình đã khoá và nói cách mở |
| Đi vào lối vùng khoá | Lối xám, có ổ khoá ở đầu → tới cổng → báo khoá như đang có | Không đổi |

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
| N1 Sàn vùng | Đồ trang trí `<vùng>_deco_0..5` | N/A: giữ màu gốc | Đồ rải đang có: cùng chỗ, đổi sang hình của vùng. Bỏ các món nằm trong thảm hoặc trên lối. Thêm 15 món cố định, mục 5.3 | Đứng yên | N/A: hình trang trí | Không chặn đường; đồ rải đang đè lên NPC Ốc Vít và lối Mỏ |
| N2 Bệ biểu tượng | `plaza` | `size/plaza` | Thay 9 khung `tower_*` và cột 5 đoạn. Lót 9 ô `floor_0` của kiểu đang dùng (độ sâu 11), rồi `plaza` (11,1) | Mở, khoá: tấm màu của vùng khoá phủ mực 72 %. Vùng đã hạ boss: chấm trắng giữa tấm | N/A: chỉ là hình của nút dưới | Giữ tin «vùng nào đã xong» của cột cũ |
| N2 Bệ biểu tượng | `emblem` (logo màn chào) + `emblem_glow` | `color/ink` | Cỡ 102, tâm bệ. Bé cách mép bệ ≤ 61 đơn vị (bằng `INTERACT_RANGE`): quầng sáng đầy, hiện bong bóng `icons_ui/interact` (tâm lệch +74, +22 so với tâm bệ, để không bị hàng nút trên che), nút Dùng sáng | Thường: quầng 35 %. Gần tới: quầng 100 %, nhịp 1,2 s. Đang chọn: logo còn 90 %, quầng 112 % trong 120 ms | button «Chọn cổng» (nút Dùng mang tên này khi đứng gần) | Bé chưa biết đọc: bàn tay giống hệt hình trên nút Dùng |
| N2 Bệ biểu tượng | Vùng chạm | `size/plaza` | Chạm thẳng vào bệ từ xa cũng mở; chỉ nhận cú chạm < 250 ms, trượt < 10 px, không trúng nút HUD | Như trên | button «Chọn cổng» | 100 px ở 667, lớn hơn 44 px |
| N3 Năm lối | Lối đích | `size/lane-hot`, `time/arrow` | Viền trắng, mũi tên 0,7 cách 96, chạy. Vẽ sau cùng | Giảm chuyển động: mũi tên đứng yên, mũi đầu cách 62; vẫn nổi nhờ viền trắng, bề rộng và vòng trắng ở đầu lối | N/A: hình trang trí | Một lối duy nhất có viền trắng |
| N3 Năm lối | Lối thường | `size/lane` | Mũi tên 0,4, cách 192, alpha 0,8, đứng yên | Đã mở | N/A: hình trang trí | Dịu hơn, không tranh mắt |
| N3 Năm lối | Lối khoá | `size/lane-off` | Không mũi tên | Chưa mở: huy hiệu tint #6A6F8C + `icons_ui/lock` cỡ 29 ở góc phải dưới | N/A: hình trang trí | |
| N3 Năm lối | Huy hiệu đầu lối `head_<vùng>` | N/A: giữ màu gốc | Ở điểm đầu lối, 48; lối đích 60 kèm vòng trắng r 34 nét 4 | Mở, khoá, đích | N/A: hình trang trí | Cùng hình với biển vùng nên không chỉ dựa vào màu |

Mở màn chọn cổng: gọi `app.openJourneys(<vùng của lối đích>)`; không có lối đích thì không kèm vùng, màn tự đứng ở vùng đang chọn. Gọi ở `MazeScene` khi `nearbyInteractable()` trả null; không thêm sự kiện vào `src/sim`. NPC và cổng ở gần luôn được ưu tiên. Bệ nằm trên 9 ô vốn đã chặn nên không cản thêm đường. Làng chung: mỗi máy tự mở màn của mình.

### 5.1 Tint ô sàn theo kiểu bản đồ
Số nhân đều ba kênh (0,56 = #8F8F8F). Viền, lối, bệ không tint.
| Kiểu | Rừng | Mỏ | Đầm | Thành Cổ | Lâu Đài |
|---|---|---|---|---|---|
| Gốc | 1 | 1 | 1 | 1 | 1 |
| Neon | 0,56 | 0,70 | 0,55 | 0,46 | 0,85 |
| Nhà Cây | 0,80 | 0,95 | 0,75 | 0,72 | 1 |

### 5.2 Ô nào thuộc vùng nào
Hình chữ nhật (x, y, rộng, cao) là phần lõi. Một đỉnh ô thuộc vùng khi chạm lõi; ô có đủ 4 đỉnh là ô đầy, ô có 1–3 đỉnh là ô mép với số `m` = 1 trái trên + 2 phải trên + 4 phải dưới + 8 trái dưới. Chỉ vẽ ô x 1–25, y 1–17. Không ô nào thuộc hai vùng (đã soát).
| Vùng | B (đề xuất) | A (gọn) |
|---|---|---|
| Rừng | 7,1,12,4 | 7,1,11,3 |
| Mỏ | 22,1,4,10 và 18,7,8,4 | 19,6,7,5 |
| Đầm | 15,14,11,4 và 21,13,5,1 | 16,15,10,3 và 22,13,4,2 |
| Thành Cổ | 1,14,12,4 | 1,15,11,3 |
| Lâu Đài | 1,1,4,11 và 1,7,7,5 | 1,4,4,6 |

B phủ 388 trên 425 ô, chừa quảng trường thép ở giữa và khe thép giữa các vùng. A chỉ phủ quanh cổng và khu nhiệm vụ, còn nhiều thép xám. Đề xuất **B**: đứng đâu cũng biết mình ở phía vùng nào; hai mức tốn như nhau, đổi qua lại chỉ là đổi bảng này.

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

Máy soát: 5 lối, 15 NPC và Bệ, 12 biển, 13 mảnh thảm: **0 lỗi** (không qua tường, không trùng ô, không chạm nhau, không đè thảm, biển, NPC).

Đồ cố định, toạ độ ô của tâm, độ sâu như đồ rải (chọn mức A thì bỏ món nằm ngoài vùng; ảnh mức A còn sót vài món):
| Vùng | Chỗ và hình |
|---|---|
| Rừng | (17,5; 1,6) deco_1 · (16,4; 3,3) deco_0 · (12; 1,5) deco_5 |
| Mỏ | (24,4; 1,7) deco_0 · (23,3; 3) deco_3 · (25,3; 4,3) deco_0 |
| Đầm | (25,4; 17,4) deco_1 · (15,5; 16,2) deco_0 · (21,4; 14,4) deco_1 |
| Thành Cổ | (1,6; 17,3) deco_0 · (11,3; 16,4) deco_4 · (1,5; 15,4) deco_5 |
| Lâu Đài | (2,9; 1,7) deco_1 · (4,3; 3,2) deco_0 · (1,6; 10,4) deco_1 |

## 6. Ma trận data × UI
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Sàn vùng | Đủ 5 vùng với mọi bé, kể cả vùng chưa mở | N/A: luôn có | N/A: cố định | N/A: không chữ | N/A: cố định | N/A: atlas tải cùng bộ lõi | Thiếu atlas: còn sàn làng như cũ | N/A: không có quyền |
| Bệ biểu tượng | Logo + 5 tấm | N/A: luôn có | N/A: cố định | N/A: không chữ | N/A: cố định | N/A: atlas tải cùng bộ lõi | Thiếu atlas: giữ tháp cũ, vẫn bấm được | Vùng khoá: tấm tối |
| Năm lối | Đích, thường | Không có đích: các lối đã mở đều là lối thường | Đích đổi: vẽ lại ngay | N/A: năm lối cố định | Bé mới: một lối Rừng, bốn lối khoá | N/A: dữ liệu trong máy | Thiếu hình mũi hoặc huy hiệu: còn dải màu | Vùng khoá: lối xám + ổ khoá |
| Màn chọn cổng | Màn Hành trình đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | N/A: màn đang có | Vùng khoá: bóng boss + ổ khoá như đang có |

## 7. Tương phản đo được
Cách đo: độ sáng theo WCAG. Sàn = trung vị điểm ảnh. Nhân vật = bách phân vị 80 của phần không phải viền (mảng sáng mắt bám vào). Ngưỡng chữ 4,5, hình 3.

| Kiểu | Sàn | RGB | Độ sáng | Viền lối vùng | Viền lối khoá | Viền biển | 6 nghề, thấp nhất | Nhiễu sàn |
|---|---|---|---|---|---|---|---|---|
| Gốc | Làng | 59, 69, 96 | 69 | 3,4 | 3,7 | 3,1 | 1,8 (Sát Thủ) | 1,70 |
| Gốc | Rừng | 39, 77, 50 | 63 | 7,6 | 3,7 | 7,6 | 1,9 (Sát Thủ) | 1,12 |
| Gốc | Mỏ | 34, 57, 84 | 53 | 7,5 | 4,6 | 7,5 | 2,3 (Sát Thủ) | 1,11 |
| Gốc | Đầm | 61, 76, 69 | 71 | 3,5 | 3,5 | 3,5 | 1,8 (Sát Thủ) | 1,54 |
| Gốc | Thành Cổ | 69, 66, 74 | 68 | 3,5 | 3,8 | 3,5 | 1,9 (Sát Thủ) | 1,05 |
| Gốc | Lâu Đài | 38, 39, 85 | 44 | 9,7 | 5,4 | 9,7 | 2,7 (Sát Thủ) | 1,08 |
| Neon | Làng | 23, 29, 56 | 30 | 5,9 | 6,4 | 5,4 | 3,2 (Sát Thủ) | 1,63 |
| Neon | Rừng | 21, 43, 28 | 35 | 12,0 | 5,8 | 12,0 | 2,9 (Sát Thủ) | 1,05 |
| Neon | Mỏ | 23, 39, 58 | 37 | 9,6 | 5,8 | 9,6 | 2,9 (Sát Thủ) | 1,07 |
| Neon | Đầm | 33, 41, 37 | 39 | 5,8 | 5,7 | 5,8 | 2,9 (Sát Thủ) | 1,21 |
| Neon | Thành Cổ | 31, 30, 34 | 31 | 5,8 | 6,4 | 5,8 | 3,2 (Sát Thủ) | 1,02 |
| Neon | Lâu Đài | 32, 33, 72 | 37 | 10,6 | 5,9 | 10,6 | 3,0 (Sát Thủ) | 1,06 |
| Nhà Cây | Làng | 58, 40, 30 | 44 | 4,9 | 5,4 | 4,6 | 2,7 (Sát Thủ) | 1,26 |
| Nhà Cây | Rừng | 31, 61, 40 | 50 | 9,5 | 4,6 | 9,5 | 2,3 (Sát Thủ) | 1,09 |
| Nhà Cây | Mỏ | 32, 54, 79 | 51 | 7,9 | 4,8 | 7,9 | 2,4 (Sát Thủ) | 1,11 |
| Nhà Cây | Đầm | 45, 57, 51 | 53 | 4,7 | 4,6 | 4,7 | 2,3 (Sát Thủ) | 1,35 |
| Nhà Cây | Thành Cổ | 49, 47, 53 | 49 | 4,6 | 5,1 | 4,6 | 2,5 (Sát Thủ) | 1,03 |
| Nhà Cây | Lâu Đài | 38, 39, 85 | 44 | 9,7 | 5,4 | 9,7 | 2,7 (Sát Thủ) | 1,08 |

- **Chữ:** trắng trên viền mực 18,2; thấp nhất là nhãn Thành Cổ 6,5. Đạt ở mọi sàn vì viền mực luôn đi kèm.
- **Lối, biển, huy hiệu:** thấp nhất 3,1. Đạt.
- **NPC trên thảm:** lòng thảm làm đậm hơn (#6E7488 → #3A3E50) nên 11 trên 12 NPC đạt 3,0 trở lên ở cả ba kiểu (trước chỉ 4 trên 12 ở Gốc). **Chưa đạt: Robot Bin 2,4** (thân xám tối, trước 1,6).
- **Nghề của bé:** Hộ vệ, Xạ thủ, Gọi thú đạt ở mọi sàn. **Chưa đạt ở Gốc: Sát Thủ 1,8–2,7; Pháp sư 2,8–2,9; Dược sĩ 2,9 (Đầm).** Không phải do sàn mới: trên sàn làng đang chơi Sát Thủ cũng 1,8. Muốn hết phải sửa hình Sát Thủ, ngoài thẻ này.
- **Nhiễu sàn** (sáng nhất chia tối nhất trong một ô): sàn mới 1,05–1,54, đều thấp hơn sàn làng Gốc 1,70. Không rối hơn nhân vật.

## 8. Dung lượng và số lượt vẽ
| Mục | Số |
|---|---|
| Atlas mới `props_village_floor` (gói `core`) | 1 trang, 142 khung; @1x 154 KB, @2x 367 KB |
| Nguồn hình | `art/src/village_floor.mjs`; dựng lại: `node art/src/village_floor.mjs && npm run assets -- --only props_village_floor` |
| Lớp sàn vùng + lớp viền | 2 lượt vẽ. Dựng như tileset đang có, nhưng xếp 104 khung thành lưới 16 cột (2048 × 896 ở @2x) vì một hàng dài sẽ vượt cỡ hình tối đa của điện thoại; khoảng 7 MB bộ nhớ hình ở @2x |
| Năm lối | 1 `Graphics` dựng một lần cho cả 5 lối (bằng số đang có); huy hiệu, mũi tên, ổ khoá: 3 lượt theo atlas |
| Bệ | 1–2 lượt; bớt 9 khung tháp và 1 `Graphics` cột |
| Tổng ước tính | thêm khoảng 5 lượt vẽ so với Làng hiện tại. **Ước tính, chưa đo**; Dev đo lại khi dựng |
| Mỗi khung hình | chỉ mũi tên của lối đích chạy (tối đa 9) |

Kiểu Neon và Nhà Cây không cần atlas mới.

## 9. Kiểm khi dựng
1. `LANES` không đi qua ô tường, NPC, thảm, tấm biển; không hai lối nào trùng ô.
2. Bảng ô mục 5.2: 388 ô, không ô nào thuộc hai vùng.
3. Bé mới: 1 lối đích, 4 lối khoá. Mở đủ 5 vùng, nhiệm vụ ở Đầm: 1 lối đích, 4 lối thường.
4. Đứng ở ô sinh ra (13,11): nút Dùng chưa sáng. Bước lên một ô: sáng, bấm ra màn Hành trình. Đứng cạnh Bệ hoặc NPC: Dùng vẫn nói với NPC.
5. Đổi ba kiểu ở Căn cứ: sàn vùng, bệ, lối còn đủ.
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
Ảnh `so-sanh-san.png`: bốn ảnh cùng chỗ đứng, cùng tỉ lệ.
1. **Nguyên nhân chính: kiểu bản đồ Neon.** Chụp game thật với Neon bật cho đúng sàn xanh đen, ốc lấm tấm, tường tím sáng như ảnh PC của chủ dự án. Sàn Neon sáng 30, Gốc 69: tối hơn hơn một nửa. Mẫu cũ vẽ trên kiểu Gốc. Còn cách một bước: chưa đọc được bản lưu của chủ dự án, kết luận dựa trên đối chiếu hình.
2. **Mẫu cũ của Designer cũng sai ba chỗ so với game Gốc:** rải đều bốn loại ô sàn (game: 70 % ô trơn) nên lưới thoát hơi dày gấp 2,5 lần; thiếu đồ trang trí rải và cột năm màu ở tháp; góc nhìn phóng gần hơn game 1,25 lần. Màu từng ô thì đúng.

## 12. DQ mở
| DQ | Màn | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|---|
| DQ-1 | N1 | Mức hoà A hay B | B | Chủ dự án | Chờ duyệt |
| DQ-2 | N2 | Cột 5 màu ở tháp cho biết vùng đã hạ boss. Bỏ cột, chuyển tin đó thành chấm trắng trên tấm màu có được không | Được: không mất tin, biểu tượng không bị che | PO (Mia) | TẠM |
| DQ-3 | N2 | Chạm thẳng vào bệ từ xa có mở màn chọn cổng không | Có: lời gốc là «có thể kích vào đó» | PO (Mia) | TẠM |
| DQ-4 | N3 | Nhiệm vụ trỏ vùng chưa mở | Không lối nào là đích, như luật đang có | PO (Mia) | TẠM |

## 13. Căn cứ quyết định
Đã đọc mã vẽ Làng, màn Hành trình, ba kiểu bản đồ; dựng thử trong game thật ở 667×375 và 932×430. Chọn lấy lại ô sàn của vùng thay vì vẽ mới để bé gặp đúng chất liệu khi vào mê cung. Mép lục giác thay cho mờ dần vì hợp nét viền đậm và trùng dáng logo. Kéo năm sàn về cùng độ đậm vì sàn Đầm gốc sáng gấp đôi, đặt cạnh nhau sẽ chói. Chưa kiểm: máy thật, tay cầm, Làng chung nhiều bé, số lượt vẽ đo bằng máy, bản 3D. Tin cậy: cao với sàn và lối (đã thấy trong game), khá với cách bấm bệ (chưa có mã).

## Lịch sử
- v1.00 · 2027-01-02 · (Designer) Heather · bản đầu, K-260101-324.
