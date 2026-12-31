# K634 · Đo lại Sát Thủ sau khi đổi số theo PD-653 (45 lượt, release/0.9.6 @1862352a)
Phiên bản: v1.00 · 2026-12-31 · (QC) Helen (QT-1) · thẻ K-251231-634

Nguồn: `origin/release/0.9.6` 1862352a (số mới: dao `damageMul` 0,7; phi tiêu `damageMul` 0,7; vuốt `damageMul` 1,5; Liên Hoàn b `throwCount` 3). Spec, bot, 45 ca và ngưỡng đúng K-610 (`Docs/qa/K610-SAT-THU-BALANCE.md`). Đối chứng: 30 lượt Pháp sư / Xạ thủ của K-610 dùng lại nguyên (nghề cũ không đổi bit), không chạy lại.

## Kết luận: CHƯA ĐẠT, chưa bỏ nhãn [TẠM]
Đạt 1 trong 5 ngưỡng (ngưỡng 3 + điều kiện mỗi vũ khí trong ±25 %). Dao và phi tiêu đã đỡ mạnh hơn trước nhưng vuốt vẫn ngã nhiều ở Rừng.

| # | Ngưỡng | K-610 | K-634 (đo lại) | Kết |
|---|---|---|---|---|
| 1 | Kẹt 0 | 0/45 | **1/45** (vuốt Rừng s3 chạm 8 hạ, mới 222 s, hạ 8/16 quái) | **Không đạt** |
| 2 | Hạ ≤ 6 mỗi lượt | tối đa 5 | tối đa **8** (vuốt Rừng s3); kế tiếp dao Rừng s3 = 4, vuốt Rừng s2 = 3 | **Không đạt** |
| 3 | Thời gian trung vị Sát Thủ trong ±25 % trung vị 3 nghề; mỗi vũ khí trong ±25 % | 230 s, +3 %; phi tiêu -27 %, vuốt +42 % (ngoài) | Sát Thủ **252 s so với 222 s (Pháp sư + Xạ thủ): +13,3 %**. Theo vũ khí: dao 252 s (**+13 %**), phi tiêu 178 s (**-20 %**), vuốt 263 s (**+18 %**): cả ba trong ±25 % | **Đạt** |
| 4 | Sát Thủ KHÔNG vượt Pháp sư về dps phép | bot +14 % (dao +14, phi tiêu +25, vuốt +6); tĩnh dao ×2,4–2,8, phi tiêu ×1,4–1,7 | Bot **+18 %** (dao +9, phi tiêu **+24**, vuốt **+24**). Tĩnh (đòn thường trước mặt, cấp 11–50): dao **×1,66–1,99**, phi tiêu **×1,10–1,32**, vuốt ×0,73–0,85 (sau lưng ×1,55–1,82) | **Không đạt** (dao, phi tiêu; vuốt tăng lên cùng mức phi tiêu theo bot) |
| 5 | Hạ không nhiều nhất quá 2× nghề khác | 19 / 8 = 2,4× Xạ thủ | Tổng hạ Sát Thủ **27** (dao 9, phi tiêu 1, vuốt 17) / Xạ thủ 8 = **3,4×**; Pháp sư 1 | **Không đạt** |

Ghi chú đọc số: dps bot = sát thương gây ra / thời gian game, nên gần như nghịch đảo thời gian qua màn; dps tĩnh (quái bất động) mới là năng lực thật của đòn thường. Hai số cho kết luận ngược nhau ở dao (bot +9 %, tĩnh ×1,7 đến ×2,0): xem đề xuất.

## So từng vũ khí với K-610
Trung vị; "so" = so với trung vị thời gian 30 lượt đối chứng (222 s) hoặc dps bot Pháp sư (114).
| Vũ khí | Đổi số | Qua màn K-610 → K-634 | dps bot so Pháp sư | dps tĩnh ÷ Pháp sư (K-610 → K-634) | Hạ tổng / tối đa | Nhận vào trung vị | Đòn hiểm (số nhát) |
|---|---|---|---|---|---|---|---|
| Dao | 1,0 → 0,7 | 196 s (-12 %) → **252 s (+13 %)** | +14 % → +9 % | ×2,4–2,8 → ×1,66–1,99 | 4 / 2 → **9 / 4** | 1312 → 2193 | 169 → 236 |
| Phi tiêu | 0,9 → 0,7 | 162 s (-27 %) → **178 s (-20 %)** | +25 % → +24 % | ×1,4–1,7 → ×1,10–1,32 | 0 / 0 → 1 / 1 | 958 → 996 | 375 → 469 |
| Vuốt | 1,2 → 1,5 | 315 s (+42 %) → **263 s (+18 %)** | +6 % → +24 % | ×0,6–0,7 → ×0,73–0,85 | 15 / 5 → **17 / 8** | 3076 → 2453 | 296 → 245 |
| Cả Sát Thủ | | 230 s (+3 %) → **252 s (+13 %)** | +14 % → +18 % | | 19 / 5 → **27 / 8** | 1663 → 1917 | 840 → 950 |

Liên Hoàn dạng b (`throwCount` 3): **vẫn chưa đo được** như K-610 (bot chỉ bấm phím K; mọi lần chiêu ghi nhận là chiêu Ám `kit_assassin_am_*`, 0 lần chiêu Gió; probe tĩnh cho `kit_assassin_gio_40_shuriken` 0). Đã có test mã K-633 (3 phi tiêu, tổng 3 × 1,2) nhưng chưa có số thực chiến.

## Đề xuất số (ngoại suy từ độ nhạy đo được, chưa đo lại; QC không sửa mã)
Độ nhạy thời gian theo `damageMul` (thời gian ∝ damageMul^-k): dao k ≈ 0,7, phi tiêu k ≈ 0,4, vuốt k ≈ 0,8 (từ cặp K-610 → K-634; 3 seed mỗi ô nên sai số lớn, chỉ để chọn cỡ chỉnh). Dps tĩnh tỉ lệ thẳng với `damageMul`.
| # | Mục | Hiện | Đề xuất | Lý do và dự kiến |
|---|---|---|---|---|
| 1 | Dao `damageMul` | 0,7 | **0,65** (hoặc giữ 0,7, xem câu hỏi bên dưới) | Thời gian dao đã +13 %; 0,65 đưa lên ≈ 265 s (+19 %), còn trong ±25 %. Tĩnh còn ×1,5–1,8, KHÔNG thể về ≤ ×1,0 mà không làm thời gian ra ngoài dải (cần ≈ 0,39 → ≈ 380 s, +71 %): ngưỡng 4 dạng tĩnh và ngưỡng 3 mâu thuẫn với dao 3 nhát |
| 2 | Phi tiêu `damageMul` | 0,7 | **0,55** | Tĩnh ×0,86–1,04 (về ngang Pháp sư); thời gian ≈ 195 s (-12 %), trong dải |
| 3 | Vuốt `damageMul` | 1,5 | **1,8** | Hạ ở Rừng (11 hạ, s3 chạm 8): tăng sát thương đầu game; thời gian ≈ 225 s (+2 %), nhận vào giảm; tĩnh trước mặt ×0,88–1,02. Rừng s3 chỉ 3 seed và vuốt dps thường chỉ 21 ở đó: nếu sau 1,8 vẫn ≥ 6 hạ thì xét chỉnh riêng vùng đầu (chưa có số) |
| 4 | Liên Hoàn b `throwCount` 3 | 3 | giữ 3 | chưa có số thực chiến; cần thẻ có bot bấm phím L |
| 5 | Đòn hiểm ×2,5, thưởng bộ +8 % | | giữ | tỉ lệ sát thương từ đòn hiểm dao 17 %, phi tiêu 25 %, vuốt 22 % (K-610: 14 / 23 / 26 %); không dạng nào quá mức |

Cần PO quyết (QC không tự đổi): (a) ngưỡng 4 "dps phép" tính bằng bot hay tĩnh. Nếu bằng bot thì dao +9 % và sau đề xuất 0,65 còn khoảng +4 %, phi tiêu 0,55 còn khoảng +15 %: vẫn lệch nhưng nhỏ; nếu bằng tĩnh thì dao 3 nhát không đạt được cùng ngưỡng 3. (b) ngưỡng 5: mẫu số chỉ là 8 hạ của Xạ thủ (Pháp sư 1), tỉ lệ nhạy với số nhỏ; 12 trên 27 hạ của Sát Thủ nằm ở một ô (Rừng s3: vuốt 8, dao 4). Đề nghị cân nhắc giới hạn dạng "hạ tối đa ≤ N mỗi lượt" thay tỉ lệ.
Đo lại sau khi Dev đổi: 45 lượt như bản này (chỉ cần chạy lại 3 vũ khí × 5 vùng × 3 seed, đối chứng giữ).

## Tổng hợp (trung vị; hạ = tổng / tối đa mỗi lượt)
| Nhóm | Lượt | Qua màn (s) | Hạ | Kẹt | Nhận vào | dps | dps đòn thường |
|---|---|---|---|---|---|---|---|
| Sát Thủ (45) | 45 | 252 | 27 / 8 | 1 | 1917 | 135 | 125 |
| Sát Thủ · dao | 15 | 252 | 9 / 4 | 0 | 2193 | 125 | 99 |
| Sát Thủ · phi tiêu | 15 | 178 | 1 / 1 | 0 | 996 | 142 | 131 |
| Sát Thủ · vuốt | 15 | 263 | 17 / 8 | 1 | 2453 | 141 | 125 |
| Pháp sư (đối chứng K-610) | 15 | 202 | 1 / 1 | 0 | 1455 | 114 | 85 |
| Xạ thủ (đối chứng K-610) | 15 | 234 | 8 / 2 | 0 | 2438 | 113 | 90 |

Theo vùng (trung vị qua màn / tổng hạ / nhận vào trung vị; mỗi ô 3 lượt):
| Vùng | Dao | Phi tiêu | Vuốt | Sát Thủ (9) | Pháp sư | Xạ thủ |
|---|---|---|---|---|---|---|
| Rừng | 135 s / hạ 6 / nhận 835 | 76 s / hạ 1 / nhận 346 | 194 s / hạ 11 / nhận 1497 | 81 s / hạ 18 / nhận 540 | 88 s / hạ 1 / nhận 391 | 97 s / hạ 3 / nhận 620 |
| Mỏ | 231 s / hạ 2 / nhận 1819 | 158 s / hạ 0 / nhận 481 | 195 s / hạ 3 / nhận 1504 | 178 s / hạ 5 / nhận 1083 | 180 s / hạ 0 / nhận 447 | 173 s / hạ 2 / nhận 1119 |
| Đầm | 168 s / hạ 0 / nhận 2193 | 149 s / hạ 0 / nhận 996 | 195 s / hạ 1 / nhận 2737 | 168 s / hạ 1 / nhận 1532 | 196 s / hạ 0 / nhận 2100 | 211 s / hạ 2 / nhận 3250 |
| Thành | 351 s / hạ 1 / nhận 4849 | 311 s / hạ 0 / nhận 2434 | 383 s / hạ 2 / nhận 6514 | 351 s / hạ 3 / nhận 4159 | 405 s / hạ 0 / nhận 2041 | 367 s / hạ 1 / nhận 3812 |
| Nhật Nguyệt | 395 s / hạ 0 / nhận 4607 | 365 s / hạ 0 / nhận 2419 | 432 s / hạ 0 / nhận 4290 | 395 s / hạ 0 / nhận 3451 | 453 s / hạ 0 / nhận 4423 | 413 s / hạ 0 / nhận 6068 |

## Bảng 45 lượt Sát Thủ
Ngoặc "K610" là số cùng ô ở K-610. Một lượt thấy "tới cổng" là kết thúc khi tới cổng màn (chưa hạ hết quái), như K-610.
| # | Vùng | Seed | Vũ khí | Qua màn (s) | Hạ | Kẹt / hết giờ | Nhận vào | dps đòn thường | dps chiêu | Quái hạ | Lần chiêu | Đòn hiểm |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Rừng | s1 | dao | 64 (K610 69) | 0 (K610 0) | không (hết quái) | 174 | 72 | 0 | 12/12 | 0 | 4 |
| 2 | Rừng | s2 | dao | 135 (K610 108) | 2 (K610 0) | không (tới cổng) | 835 | 42 | 0 | 14/15 | 0 | 5 |
| 3 | Rừng | s3 | dao | 164 (K610 163) | 4 (K610 2) | không (hết quái) | 1586 | 38 | 0 | 16/16 | 0 | 3 |
| 4 | Rừng | s1 | phi tiêu | 36 (K610 44) | 0 (K610 0) | không (hết quái) | 25 | 125 | 0 | 12/12 | 0 | 18 |
| 5 | Rừng | s2 | phi tiêu | 81 (K610 72) | 0 (K610 0) | không (hết quái) | 346 | 75 | 0 | 15/15 | 0 | 9 |
| 6 | Rừng | s3 | phi tiêu | 76 (K610 65) | 1 (K610 0) | không (hết quái) | 540 | 92 | 0 | 16/16 | 0 | 10 |
| 7 | Rừng | s1 | vuốt | 66 (K610 77) | 0 (K610 1) | không (hết quái) | 294 | 84 | 0 | 12/12 | 0 | 7 |
| 8 | Rừng | s2 | vuốt | 194 (K610 174) | 3 (K610 2) | không (tới cổng) | 1497 | 35 | 0 | 14/15 | 0 | 6 |
| 9 | Rừng | s3 | vuốt | 222 (K610 230) | 8 (K610 5) | có (chạm 8 hạ) | 2453 | 21 | 0 | 8/16 | 0 | 3 |
| 10 | Mỏ | s1 | dao | 231 (K610 177) | 1 (K610 0) | không (hết quái) | 1819 | 73 | 1 | 26/26 | 21 | 14 |
| 11 | Mỏ | s2 | dao | 252 (K610 196) | 1 (K610 0) | không (tới cổng) | 1990 | 76 | 1 | 30/35 | 24 | 6 |
| 12 | Mỏ | s3 | dao | 157 (K610 137) | 0 (K610 0) | không (tới cổng) | 929 | 85 | 1 | 21/23 | 13 | 10 |
| 13 | Mỏ | s1 | phi tiêu | 158 (K610 151) | 0 (K610 0) | không (tới cổng) | 321 | 106 | 7 | 25/26 | 12 | 17 |
| 14 | Mỏ | s2 | phi tiêu | 178 (K610 162) | 0 (K610 0) | không (tới cổng) | 935 | 116 | 4 | 31/35 | 14 | 22 |
| 15 | Mỏ | s3 | phi tiêu | 119 (K610 120) | 0 (K610 0) | không (tới cổng) | 481 | 104 | 10 | 19/23 | 8 | 10 |
| 16 | Mỏ | s1 | vuốt | 195 (K610 198) | 0 (K610 0) | không (tới cổng) | 1083 | 81 | 16 | 25/26 | 16 | 13 |
| 17 | Mỏ | s2 | vuốt | 263 (K610 315) | 2 (K610 2) | không (tới cổng) | 2158 | 84 | 7 | 31/35 | 23 | 10 |
| 18 | Mỏ | s3 | vuốt | 131 (K610 166) | 1 (K610 0) | không (hết quái) | 1504 | 125 | 22 | 23/23 | 14 | 8 |
| 19 | Đầm | s1 | dao | 168 (K610 152) | 0 (K610 0) | không (hết quái) | 2193 | 132 | 75 | 34/34 | 24 | 36 |
| 20 | Đầm | s2 | dao | 133 (K610 144) | 0 (K610 0) | không (hết quái) | 870 | 94 | 31 | 17/17 | 10 | 18 |
| 21 | Đầm | s3 | dao | 284 (K610 290) | 0 (K610 0) | không (tới cổng) | 2196 | 99 | 53 | 43/45 | 29 | 50 |
| 22 | Đầm | s1 | phi tiêu | 149 (K610 145) | 0 (K610 0) | không (hết quái) | 719 | 186 | 46 | 34/34 | 14 | 53 |
| 23 | Đầm | s2 | phi tiêu | 140 (K610 138) | 0 (K610 0) | không (hết quái) | 996 | 104 | 19 | 17/17 | 10 | 34 |
| 24 | Đầm | s3 | phi tiêu | 297 (K610 295) | 0 (K610 0) | không (tới cổng) | 1532 | 131 | 22 | 43/45 | 20 | 65 |
| 25 | Đầm | s1 | vuốt | 195 (K610 212) | 1 (K610 0) | không (hết quái) | 2737 | 134 | 71 | 34/34 | 21 | 38 |
| 26 | Đầm | s2 | vuốt | 154 (K610 155) | 0 (K610 0) | không (hết quái) | 1351 | 98 | 30 | 17/17 | 12 | 20 |
| 27 | Đầm | s3 | vuốt | 346 (K610 377) | 0 (K610 1) | không (tới cổng) | 3905 | 84 | 58 | 43/45 | 34 | 54 |
| 28 | Thành | s1 | dao | 351 (K610 349) | 0 (K610 0) | không (tới cổng) | 3068 | 123 | 0 | 34/39 | 16 | 3 |
| 29 | Thành | s2 | dao | 397 (K610 386) | 1 (K610 1) | không (tới cổng) | 7121 | 152 | 2 | 46/55 | 31 | 5 |
| 30 | Thành | s3 | dao | 319 (K610 347) | 0 (K610 1) | không (tới cổng) | 4849 | 149 | 1 | 37/45 | 22 | 1 |
| 31 | Thành | s1 | phi tiêu | 311 (K610 325) | 0 (K610 0) | không (tới cổng) | 1457 | 138 | 4 | 34/39 | 14 | 10 |
| 32 | Thành | s2 | phi tiêu | 343 (K610 311) | 0 (K610 0) | không (tới cổng) | 3398 | 184 | 2 | 45/55 | 20 | 13 |
| 33 | Thành | s3 | phi tiêu | 264 (K610 255) | 0 (K610 0) | không (tới cổng) | 2434 | 198 | 0 | 38/45 | 12 | 1 |
| 34 | Thành | s1 | vuốt | 383 (K610 398) | 0 (K610 0) | không (tới cổng) | 4159 | 135 | 0 | 35/39 | 19 | 1 |
| 35 | Thành | s2 | vuốt | 425 (K610 528) | 1 (K610 3) | không (tới cổng) | 7469 | 163 | 0 | 44/55 | 27 | 6 |
| 36 | Thành | s3 | vuốt | 360 (K610 364) | 1 (K610 1) | không (tới cổng) | 6514 | 152 | 0 | 37/45 | 21 | 0 |
| 37 | Nhật Nguyệt | s1 | dao | 352 (K610 359) | 0 (K610 0) | không (tới cổng) | 2620 | 131 | 0 | 44/61 | 15 | 14 |
| 38 | Nhật Nguyệt | s2 | dao | 395 (K610 366) | 0 (K610 0) | không (tới cổng) | 4607 | 148 | 2 | 55/74 | 23 | 19 |
| 39 | Nhật Nguyệt | s3 | dao | 535 (K610 477) | 0 (K610 0) | không (tới cổng) | 5094 | 208 | 1 | 105/114 | 35 | 48 |
| 40 | Nhật Nguyệt | s1 | phi tiêu | 295 (K610 289) | 0 (K610 0) | không (tới cổng) | 1356 | 177 | 0 | 45/61 | 15 | 44 |
| 41 | Nhật Nguyệt | s2 | phi tiêu | 365 (K610 365) | 0 (K610 0) | không (tới cổng) | 2419 | 173 | 3 | 56/74 | 21 | 48 |
| 42 | Nhật Nguyệt | s3 | phi tiêu | 419 (K610 413) | 0 (K610 0) | không (tới cổng) | 3451 | 282 | 2 | 103/114 | 25 | 115 |
| 43 | Nhật Nguyệt | s1 | vuốt | 368 (K610 372) | 0 (K610 0) | không (tới cổng) | 1917 | 141 | 0 | 43/61 | 20 | 14 |
| 44 | Nhật Nguyệt | s2 | vuốt | 432 (K610 461) | 0 (K610 0) | không (tới cổng) | 4290 | 181 | 0 | 56/74 | 21 | 26 |
| 45 | Nhật Nguyệt | s3 | vuốt | 573 (K610 596) | 0 (K610 0) | không (tới cổng) | 6005 | 212 | 1 | 103/114 | 40 | 39 |

## Cách đo
- Spec và 45 ca y K-610 (`Docs/qa/k634/zz_h634.spec.ts.txt`, chỉ đổi thư mục ra; chế độ `kidlos`, game ×10, đồ tham chiếu `referenceHeroStats`, cấp 5/11/21/31/41, cờ `?cls2`, bù ATK vũ khí theo `characterStats`). Dừng khi 8 hạ / 900 s / hết quái / tới cổng.
- Bản đo: worktree detached ở release/0.9.6 @1862352a, vite riêng cổng 5410 do mình khởi, 2 dòng Playwright, `--workers=1`; máy chung tải 25–30, không tạo tải giả. 3 ca lỗi môi trường ("Execution context was destroyed" khi vite tối ưu phụ thuộc, và một ca không tìm thấy phần tử) chạy lại riêng, đạt cả 3 (số lấy từ lần chạy lại); 45/45 lượt có số.
- Đối chứng 30 lượt Pháp sư / Xạ thủ lấy từ `Docs/qa/k610/raw` (không chạy lại).
- Probe tĩnh: `Docs/qa/k634/zzH634probe.test.ts.txt` → `Docs/qa/k634/probe.json` (vitest, quái bất động, 3 seed). Dữ liệu thô: `Docs/qa/k634/raw/*.json` (45 tệp).

## Giới hạn
- 3 seed mỗi ô, dao động lớn (vuốt Rừng s3 chạm 8 hạ lần này, 5 hạ lần K-610; dao Rừng s3 4 hạ so với 2). Chênh ở vài ô nhỏ có thể là nhiễu của bot, không chắc là do đổi số.
- Bot không bấm L / Space: chiêu Gió, Liên Hoàn b không có số thực chiến (xem trên). Phi tiêu: dps bot gần như không đổi (142) dù tĩnh giảm khoảng 22 %; dps bot gần nghịch đảo thời gian nên nhiễu hơn tĩnh.
- "dps phép" của Pháp sư chưa có định nghĩa của PO.

## Lịch sử
- v1.00 · 2026-12-31 · tạo, đo lại 45 lượt Sát Thủ sau PD-653, so K-610 theo 5 ngưỡng và theo vũ khí, đề xuất số mới · (QC) Helen
