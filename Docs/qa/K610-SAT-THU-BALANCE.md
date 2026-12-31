# K610 · Đo cân bằng Sát Thủ (45 lượt, bản release/0.9.6 @50e5eb45)
Phiên bản: v1.00 · 2026-12-31 · (QC) Helen (QT-1) · thẻ K-251231-610 (S96-15)

Nguồn: `origin/release/0.9.6` 50e5eb45 (đã gộp Sát Thủ + bản sắc 3 nghề: Hộ vệ `dmgTakenMul` 0,5 / `dmgMul` 1,3; Pháp sư ×2,0; Xạ thủ 228), cờ `?cls2`. Số [TẠM] lấy từ `Docs/product/SAT-THU-SKILL-NUMBERS.md` (origin/docs/us-093 b2381cd7). Đối chứng: K-588 (`Docs/qa/K588-CLASS-IDENTITY.md`), K-609 (`Docs/qa/K609-GUARDIAN.md`).

**Cảnh báo H1 (Ben, K-623):** ở 50e5eb45 Hộ vệ bị đánh lần nào cũng tính là đỡ đòn, nên mọi số Hộ vệ (K-609 và bản này) lệch có lợi cho Hộ vệ. Báo cáo này KHÔNG dùng số Hộ vệ để kết luận; mục Hộ vệ vùng Thành ghi "chờ đo lại sau K-624 (thẻ K-625)". Sát Thủ không có `dmgTakenMul` nên không bị H1.

## Kết luận theo ngưỡng
| # | Ngưỡng | Kết quả | Kết |
|---|---|---|---|
| 1 | Kẹt 0 | 0/45 (0 lần chạm 8 hạ, 0 hết giờ 900 s) | **Đạt** |
| 2 | Hạ ≤ 6 mỗi lượt | tối đa 5 (vuốt, Rừng s3); lượt nhiều thứ hai 3 (vuốt, Thành s2) | **Đạt** |
| 3 | Thời gian trung vị Sát Thủ trong ±25 % trung vị 3 nghề | Sát Thủ 230 s; Pháp sư + Xạ thủ (30 lượt đo lại) 222 s: **+3,3 %**; kèm 15 lượt Hộ vệ K-609 (232 s, số thiên lệch H1, chỉ tham khảo): 232 s, -1,1 %. Theo vũ khí: dao 196 s (-12 %), **phi tiêu 162 s (-27 %, ngoài)**, **vuốt 315 s (+42 %, ngoài)** | **Đạt** (tổng); 2 vũ khí lệch |
| 4 | Sát Thủ KHÔNG vượt Pháp sư về dps phép | Bot: dps chung 130 so với Pháp sư 114 (**+14 %**): dao 130, **phi tiêu 142 (+25 %)**, vuốt 121 (+6 %). Tĩnh (quái bất động, đòn thường): dao **×2,4 đến ×2,8** Pháp sư ở cả 5 cấp, phi tiêu ×1,4 đến ×1,7, vuốt ×0,6 (trước mặt) / ×1,2 đến ×1,3 (đánh sau lưng) | **Không đạt** (dao, phi tiêu) |
| 5 | Không yếu hẳn: hạ không nhiều nhất quá 2× nghề khác | Tổng hạ: Sát Thủ 19 (dao 4, phi tiêu 0, **vuốt 15**), Xạ thủ 8, Pháp sư 1. 19 / 8 = **2,4×** Xạ thủ. Hộ vệ: chờ đo lại sau K-624 | **Không đạt** (do vuốt; dao và phi tiêu đạt) |

Tóm lại: Sát Thủ tổng thể nằm trong dải thời gian, nhưng dao và phi tiêu quá mạnh (vượt dps Pháp sư, phi tiêu qua màn nhanh hơn 27 %), vuốt quá yếu (chậm +42 %, hạ 15, nhận vào nhiều nhất). Chưa nên chốt [TẠM] ở mức hiện tại.

## Đề xuất số cho từng mục [TẠM]
Mọi số dưới đây là ĐỀ XUẤT ngoại suy tuyến tính từ số đo, chưa đo lại; QC không sửa mã. Cần đo lại 45 lượt sau khi Dev đổi.

| # | Mục [TẠM] | Số hiện tại | Số đo | Đề xuất |
|---|---|---|---|---|
| 1 | Song Đoản Đao dps (3 nhát × `damageMul` 1,0, chu kỳ 360 ms, `combat.json` `dagger`) | `hits` 3, `damageMul` 1,0 | tĩnh ×2,4 đến ×2,8 Pháp sư (8,2 nhát/s); bot 130 so với 114 | **`damageMul` 1,0 → 0,7** (giữ `hits` 3). Dự kiến dps bot ≈ 97 (-15 % so với Pháp sư), tĩnh ≈ ×1,8, thời gian dao ≈ 230 s (trong ±25 %) |
| 2 | Liên Hoàn dạng b (`kit_assassin_gio_40_shuriken`: `throwCount` 1 × `damageMul` 1,2 = 1,2; biên cấp 40 là 3,6) | 1,2 | **chưa đo được** (xem Giới hạn: bot chỉ bấm phím K, chiêu Gió ở phím L; probe tĩnh không trúng phi tiêu sau lướt). Tính danh nghĩa: 1,2 atk, bằng 31 % dạng a (3 × 1,3 = 3,9) | **`throwCount` 1 → 3** (đúng mô tả "lướt 3 lần, mỗi lần ném 1 phi tiêu"), `damageMul` giữ 1,2 → tổng 3,6 = sàn biên. Cần đo lại bằng thẻ có bot bấm phím L |
| 3 | Đòn hiểm dạng b / c thực chiến (`backstabMul` 2,5) | ×2,5 | Bot 45 lượt: số đòn hiểm dao 169 / 3031 nhát (5,6 %), phi tiêu 375 / 3385 (11 %), vuốt 296 / 2523 (12 %); phần sát thương từ đòn hiểm dao 14 %, phi tiêu 23 %, vuốt 26 %; ở Đầm (Nhát Sau Lưng) lên 40 / 41 / 54 %. Tĩnh: vuốt sau lưng ×2,1 so với trước mặt, dao ×1,5 | **Giữ ×2,5**; không dạng b / c nào vượt dạng a quá mức. Nếu giảm dps phi tiêu (mục 5) thì đòn hiểm phi tiêu giảm theo |
| 4 | Thưởng bộ +8 % Ám (PD-652) | +8 % | Không đo trực tiếp (bot chưa mặc đủ 6 món Bóng Đêm Sao). Phần sát thương do chiêu ở phím K ghi nhận được: 0 đến 1 % ở Rừng, Mỏ, Thành, Nhật Nguyệt; 17 đến 39 % ở Đầm. +8 % của phần đó là ≤ +3 % dps tổng | **Giữ +8 %** (nhỏ, không phá bản sắc Pháp sư); muốn người chơi cảm nhận được (≥ +5 % dps tổng) cần ≥ +15 %: để PO quyết, QC không đề xuất tăng khi dao / phi tiêu đang vượt Pháp sư |
| 5 | Phi tiêu đòn thường (`ranged.shuriken` `damageMul` 0,9, `count` 2) | 0,9 | bot 142 (+25 % Pháp sư), qua màn -27 % | **`damageMul` 0,9 → 0,7**. Dự kiến dps ≈ 113, thời gian ≈ 195 s (-12 %) |
| 6 | Vuốt đòn thường (`claw` `damageMul` 1,2) | 1,2 | bot 121, qua màn +42 %, hạ 15, nhận trung vị 3076 | **`damageMul` 1,2 → 1,5**. Dự kiến thời gian ≈ 250 s (+12 %), hạ giảm. Vuốt Rừng s3 hạ 5 lần: nếu vẫn ≥ 3 hạ/lượt sau đổi thì xét thêm +HP vùng đầu, nhưng chưa có số |
| 7 | Vùng Thành: Hộ vệ nhận nhiều hơn Xạ thủ | — | **Chờ đo lại sau K-624** (số Hộ vệ H1 thiên lệch, không dùng). Tham khảo: ở Thành Sát Thủ nhận trung vị 4325 so với Xạ thủ 3812 (+13 %), Sát Thủ hạ 6 so với Xạ thủ 1 (vuốt 4, dao 2, phi tiêu 0) | không có |

## Tổng hợp (trung vị; hạ = tổng / tối đa mỗi lượt)
| Nhóm | Lượt | Qua màn (s) | Hạ | Kẹt | Nhận vào | Nhận % máu | dps | dps đòn thường | dps chiêu (phím K) |
|---|---|---|---|---|---|---|---|---|---|
| Sát Thủ (45) | 45 | 230 | 19 / 5 | 0 | 1663 | 157 % | 130 | 119 | 1 |
| Sát Thủ · dao | 15 | 196 | 4 / 2 | 0 | 1312 | 137 % | 130 | 109 | 1 |
| Sát Thủ · phi tiêu | 15 | 162 | 0 / 0 | 0 | 958 | 91 % | 142 | 131 | 1 |
| Sát Thủ · vuốt | 15 | 315 | 15 / 5 | 0 | 3076 | 286 % | 121 | 90 | 0 |
| Pháp sư (đo lại 50e5eb45) | 15 | 202 | 1 / 1 | 0 | 1455 | 173 % | 114 | 85 | 16 |
| Xạ thủ (đo lại 50e5eb45) | 15 | 234 | 8 / 2 | 0 | 2438 | 239 % | 113 | 90 | 23 |

dps = sát thương gây ra / thời gian game. "dps chiêu" là sát thương trong 3 s sau mỗi lần bấm chiêu (xấp xỉ: tính theo sự kiện gần nhất giữa `heroAttack` và `skillCast`); do bot chỉ bấm phím K và K của Sát Thủ phần lớn là chiêu Ám không sát thương (Hóa Bóng, Màn Đêm), số này thấp; số chiêu chính xác lấy từ probe tĩnh bên dưới.

Theo vùng (trung vị qua màn / tổng hạ / nhận vào trung vị, 3 seed mỗi ô; dao, phi tiêu, vuốt mỗi ô 3 lượt):
| Vùng | Sát Thủ (9) | Dao | Phi tiêu | Vuốt | Pháp sư | Xạ thủ |
|---|---|---|---|---|---|---|
| Rừng | 77 s / hạ 10 / nhận 470 | 108 s / hạ 2 / nhận 672 | 65 s / hạ 0 / nhận 247 | 174 s / hạ 8 / nhận 1077 | 88 s / hạ 1 / nhận 391 | 97 s / hạ 3 / nhận 620 |
| Mỏ | 166 s / hạ 2 / nhận 877 | 177 s / hạ 0 / nhận 762 | 151 s / hạ 0 / nhận 317 | 198 s / hạ 2 / nhận 1597 | 180 s / hạ 0 / nhận 447 | 173 s / hạ 2 / nhận 1119 |
| Đầm | 155 s / hạ 1 / nhận 1663 | 152 s / hạ 0 / nhận 1147 | 145 s / hạ 0 / nhận 1080 | 212 s / hạ 1 / nhận 3076 | 196 s / hạ 0 / nhận 2100 | 211 s / hạ 2 / nhận 3250 |
| Thành | 349 s / hạ 6 / nhận 4325 | 349 s / hạ 2 / nhận 5246 | 311 s / hạ 0 / nhận 1027 | 398 s / hạ 4 / nhận 6101 | 405 s / hạ 0 / nhận 2041 | 367 s / hạ 1 / nhận 3812 |
| Nhật Nguyệt | 372 s / hạ 0 / nhận 2343 | 366 s / hạ 0 / nhận 2343 | 365 s / hạ 0 / nhận 2195 | 461 s / hạ 0 / nhận 5256 | 453 s / hạ 0 / nhận 4423 | 413 s / hạ 0 / nhận 6068 |

## Bảng 45 lượt Sát Thủ
Cột "Kẹt / hết giờ": không có lượt nào chạm 8 hạ hay hết 900 s; ngoặc ghi lý do kết thúc (hết quái, hoặc tới cổng). "dps" ở đơn vị sát thương / giây game. "Đòn hiểm" = số nhát đòn hiểm.
| # | Vùng | Seed | Vũ khí | Qua màn (s) | Hạ | Kẹt / hết giờ | Nhận vào | dps đòn thường | dps chiêu | Quái hạ | Lần chiêu | Đòn hiểm |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Rừng | s1 | dao | 69 | 0 | không (hết quái) | 344 | 67 | 0 | 12/12 | 0 | 2 |
| 2 | Rừng | s2 | dao | 108 | 0 | không (hết quái) | 672 | 53 | 0 | 15/15 | 0 | 4 |
| 3 | Rừng | s3 | dao | 163 | 2 | không (hết quái) | 1312 | 39 | 0 | 16/16 | 0 | 0 |
| 4 | Rừng | s1 | phi tiêu | 44 | 0 | không (hết quái) | 98 | 106 | 0 | 12/12 | 0 | 6 |
| 5 | Rừng | s2 | phi tiêu | 72 | 0 | không (hết quái) | 273 | 85 | 0 | 15/15 | 0 | 19 |
| 6 | Rừng | s3 | phi tiêu | 65 | 0 | không (hết quái) | 247 | 98 | 0 | 16/16 | 0 | 6 |
| 7 | Rừng | s1 | vuốt | 77 | 1 | không (hết quái) | 470 | 72 | 0 | 12/12 | 0 | 8 |
| 8 | Rừng | s2 | vuốt | 174 | 2 | không (hết quái) | 1077 | 39 | 0 | 15/15 | 0 | 10 |
| 9 | Rừng | s3 | vuốt | 230 | 5 | không (hết quái) | 2133 | 32 | 0 | 16/16 | 0 | 2 |
| 10 | Mỏ | s1 | dao | 177 | 0 | không (hết quái) | 762 | 98 | 2 | 26/26 | 15 | 11 |
| 11 | Mỏ | s2 | dao | 196 | 0 | không (tới cổng) | 1029 | 101 | 0 | 31/35 | 18 | 5 |
| 12 | Mỏ | s3 | dao | 137 | 0 | không (tới cổng) | 718 | 100 | 0 | 21/23 | 11 | 6 |
| 13 | Mỏ | s1 | phi tiêu | 151 | 0 | không (hết quái) | 317 | 119 | 5 | 26/26 | 10 | 21 |
| 14 | Mỏ | s2 | phi tiêu | 162 | 0 | không (tới cổng) | 877 | 127 | 3 | 31/35 | 11 | 21 |
| 15 | Mỏ | s3 | phi tiêu | 120 | 0 | không (tới cổng) | 306 | 113 | 8 | 20/23 | 8 | 11 |
| 16 | Mỏ | s1 | vuốt | 198 | 0 | không (hết quái) | 1163 | 90 | 16 | 26/26 | 16 | 18 |
| 17 | Mỏ | s2 | vuốt | 315 | 2 | không (tới cổng) | 2935 | 64 | 7 | 29/35 | 34 | 8 |
| 18 | Mỏ | s3 | vuốt | 166 | 0 | không (hết quái) | 1597 | 81 | 21 | 23/23 | 17 | 8 |
| 19 | Đầm | s1 | dao | 152 | 0 | không (hết quái) | 1147 | 164 | 62 | 34/34 | 20 | 27 |
| 20 | Đầm | s2 | dao | 144 | 0 | không (hết quái) | 898 | 76 | 43 | 17/17 | 11 | 14 |
| 21 | Đầm | s3 | dao | 290 | 0 | không (tới cổng) | 1663 | 109 | 39 | 43/45 | 27 | 40 |
| 22 | Đầm | s1 | phi tiêu | 145 | 0 | không (hết quái) | 1080 | 213 | 46 | 34/34 | 13 | 48 |
| 23 | Đầm | s2 | phi tiêu | 138 | 0 | không (hết quái) | 958 | 99 | 25 | 17/17 | 9 | 23 |
| 24 | Đầm | s3 | phi tiêu | 295 | 0 | không (tới cổng) | 2400 | 131 | 24 | 43/45 | 21 | 65 |
| 25 | Đầm | s1 | vuốt | 212 | 0 | không (hết quái) | 3076 | 117 | 75 | 34/34 | 23 | 36 |
| 26 | Đầm | s2 | vuốt | 155 | 0 | không (hết quái) | 1791 | 79 | 39 | 17/17 | 12 | 23 |
| 27 | Đầm | s3 | vuốt | 377 | 1 | không (tới cổng) | 4756 | 79 | 56 | 43/45 | 38 | 55 |
| 28 | Thành | s1 | dao | 349 | 0 | không (tới cổng) | 1861 | 130 | 0 | 34/39 | 15 | 1 |
| 29 | Thành | s2 | dao | 386 | 1 | không (tới cổng) | 6152 | 159 | 1 | 45/55 | 26 | 3 |
| 30 | Thành | s3 | dao | 347 | 1 | không (tới cổng) | 5246 | 147 | 1 | 38/45 | 26 | 0 |
| 31 | Thành | s1 | phi tiêu | 325 | 0 | không (tới cổng) | 668 | 142 | 0 | 33/39 | 15 | 7 |
| 32 | Thành | s2 | phi tiêu | 311 | 0 | không (tới cổng) | 2166 | 198 | 1 | 45/55 | 16 | 6 |
| 33 | Thành | s3 | phi tiêu | 255 | 0 | không (tới cổng) | 1027 | 200 | 5 | 38/45 | 13 | 3 |
| 34 | Thành | s1 | vuốt | 398 | 0 | không (tới cổng) | 4325 | 121 | 0 | 34/39 | 21 | 3 |
| 35 | Thành | s2 | vuốt | 528 | 3 | không (tới cổng) | 11118 | 132 | 0 | 46/55 | 40 | 4 |
| 36 | Thành | s3 | vuốt | 364 | 1 | không (tới cổng) | 6101 | 148 | 0 | 40/45 | 22 | 3 |
| 37 | Nhật Nguyệt | s1 | dao | 359 | 0 | không (tới cổng) | 2343 | 152 | 1 | 47/61 | 19 | 11 |
| 38 | Nhật Nguyệt | s2 | dao | 366 | 0 | không (tới cổng) | 2260 | 168 | 1 | 55/74 | 22 | 12 |
| 39 | Nhật Nguyệt | s3 | dao | 477 | 0 | không (tới cổng) | 3625 | 242 | 1 | 105/114 | 32 | 33 |
| 40 | Nhật Nguyệt | s1 | phi tiêu | 289 | 0 | không (tới cổng) | 1798 | 187 | 0 | 46/61 | 15 | 43 |
| 41 | Nhật Nguyệt | s2 | phi tiêu | 365 | 0 | không (tới cổng) | 2229 | 183 | 1 | 56/74 | 22 | 26 |
| 42 | Nhật Nguyệt | s3 | phi tiêu | 413 | 0 | không (tới cổng) | 2195 | 294 | 0 | 101/114 | 27 | 70 |
| 43 | Nhật Nguyệt | s1 | vuốt | 372 | 0 | không (tới cổng) | 3946 | 157 | 0 | 46/61 | 20 | 35 |
| 44 | Nhật Nguyệt | s2 | vuốt | 461 | 0 | không (tới cổng) | 5256 | 175 | 0 | 60/74 | 24 | 26 |
| 45 | Nhật Nguyệt | s3 | vuốt | 596 | 0 | không (tới cổng) | 6280 | 222 | 0 | 103/114 | 36 | 57 |

## Probe tĩnh: dps lên quái bất động, 30 s, 3 seed (đòn thường trước mặt)
| Cấp | Pháp sư (gậy) | Xạ thủ (cung) | Sát Thủ dao | phi tiêu | vuốt | dao ÷ Pháp sư | phi tiêu ÷ Pháp sư | vuốt ÷ Pháp sư |
|---|---|---|---|---|---|---|---|---|
| 11 | 363 | 280 | 900 | 533 | 222 | 2,5 | 1,5 | 0,6 |
| 21 | 712 | 532 | 1695 | 1009 | 414 | 2,4 | 1,4 | 0,6 |
| 31 | 1015 | 823 | 2589 | 1553 | 626 | 2,6 | 1,5 | 0,6 |
| 41 | 1310 | 1130 | 3523 | 2119 | 854 | 2,7 | 1,6 | 0,7 |
| 50 | 1568 | 1419 | 4461 | 2662 | 1071 | 2,8 | 1,7 | 0,7 |

Đánh sau lưng (quái nhìn đi chỗ khác): dao ×1,5, vuốt ×2,1 so với trước mặt (cấp 11 đến 50); phi tiêu không đổi trong probe (đạn bay, giả lập chưa ghi cờ đòn hiểm). Dữ liệu từng chiêu (10 chiêu × 3 vũ khí, sát thương một lần tung và dps vòng lặp): `Docs/qa/k610/probe.json` mục `sk`. Ví dụ Song Đoản Đao dạng a: Nhát Sau Lưng cấp 20 một lần tung 546, Lướt Liên Hoàn cấp 40 một lần tung 394 (trước mặt) / 985 (sau lưng); Bão Dao cấp 50 một lần tung 2443 (dao) / 2065 (phi tiêu) / 2258 (vuốt).

## Cách đo
- Bot Chromium y K-588 / K-609 (spec `Docs/qa/k610/zz_h610.spec.ts.txt`, chế độ `kidlos`, game ×10, đồ tham chiếu `referenceHeroStats`, cấp 5/11/21/31/41, độ hiếm theo mốc), cờ `?cls2`, nghề Sát Thủ, 5 vùng × 3 seed × 3 vũ khí = 45 lượt, 45/45 có số. Dừng khi 8 hạ / 900 s / hết quái / tới cổng. Vũ khí dao: đồ vùng `<vùng>_dagger`; phi tiêu và vuốt: `set_shadow_star_shuriken` / `_claw` (chưa có mẫu vũ khí vùng cho hai loại này), chỉ số ATK bù thêm đúng phần chênh của vũ khí so với dao (đo bằng `characterStats`), HP, mana, thủ, tốc chạy bù về tham chiếu.
- Đối chứng: Pháp sư và Xạ thủ đo lại trên cùng bản 50e5eb45 bằng cùng spec (15 + 15 lượt), vì cả hai đổi so với K-588. Hộ vệ không đo lại ở đây (H1).
- Bot chỉ bấm đòn thường và phím K (như K-588 để so được); không bấm L / Space và không chủ động đi vòng ra sau lưng: đòn hiểm trong bot là ngẫu nhiên.
- Vite riêng cổng 5410 do mình khởi, 2 dòng Playwright. Máy chung tải 30 đến 90, không tạo tải giả. Số theo giờ game. Dữ liệu thô: `Docs/qa/k610/raw/*.json` (75 tệp; Sát Thủ tên `*-assassin-<vũ khí>.json`).

## Giới hạn
- Bot không bấm phím L, nên Lướt Liên Hoàn dạng b (mục 2) và các chiêu Gió không có số thực chiến. Probe tĩnh không cho trúng phi tiêu sau chuỗi lướt (quái giả lập nằm sau bé khi lướt xong), nên Liên Hoàn b, Nhát Sau Lưng cấp 20 b và vài chiêu cấp 40 ghi 0 trong `probe.json`: đó là giới hạn của giả lập, không phải số của game. Cần thẻ riêng: bot bấm L / Space và đặt quái đúng chỗ.
- Một dòng lạ để Ben soát: probe tĩnh ở cấp 41 với phi tiêu và vòng chiêu đủ 3 phím (`rot3Real`) cho dps 0 trong 30 s. Nghi do giả lập, chưa xác minh đó có phải lỗi game không.
- 3 seed mỗi ô; dao động bot lớn (vuốt Rừng s1 77 s, s3 230 s). Ngưỡng 3 sát biên theo vũ khí; số đề xuất là ngoại suy.
- "dps phép" của Pháp sư hiểu là dps đòn thường + chiêu của Pháp sư trong bot và đòn thường tĩnh; chưa có định nghĩa riêng của PO.

## Lịch sử
- v1.00 · 2026-12-31 · tạo, 45 lượt Sát Thủ + 30 lượt đối chứng, kết luận theo 5 ngưỡng, đề xuất 7 mục [TẠM] · (QC) Helen
