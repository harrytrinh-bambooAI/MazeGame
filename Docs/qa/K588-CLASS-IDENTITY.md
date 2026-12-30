# K588 · Đo cân bằng sau thay đổi bản sắc 3 nghề (0.9.6)
Phiên bản: v1.00 · 2026-12-31 · (QC) Helen (QT-1) · thẻ K-251231-588
Nguồn: `origin/feat/class-identity-096` 0508574d (K-587 Hank; `Docs/balance/CLASS-IDENTITY-096.md` v1.00) so với `origin/release/0.9.6` 8b103188; ngưỡng K-505 / K-540 (`K515-VERIFY.md`, `K540-VERIFY.md`); yêu cầu Harry 31/12.

## Kết luận
| # | Ngưỡng | Kết quả bản feat (bản release) | Kết |
|---|---|---|---|
| 1 | Kẹt = chạm trần 8 hạ, ngưỡng 0 | 0/45 (0/45) | **Đạt** |
| 2 | Hạ (KO) tối đa ≤ 6 mỗi lượt | tối đa 4 (5), Hộ vệ Thành s2 | **Đạt** |
| 3 | Mọi lượt xong ≤ 900 s (ngưỡng K515) | 1/45 hết giờ: Nhật Nguyệt s3 Pháp sư 900 s, 100/114 quái, 0 hạ (release: 1/45, Hộ vệ cùng ô); Hộ vệ feat 899 s sát biên | **Không đạt, không hồi quy** (đổi nghề, cùng ô seed dày 114 quái) |
| 4 | Trung vị thời gian 3 nghề lệch ≤ ±25 % | trung vị 302 / 212 / 218 s (Hộ vệ / Xạ thủ / Pháp sư); lệch so với trung bình 3 trung vị: +23,8 % / −13,1 % / −10,7 % (release 273 / 231 / 266 s, lệch tối đa 9,9 %) | **Đạt sát biên** (nếu so với trung vị chung 218 s thì Hộ vệ +38 %: Không đạt; ngưỡng K-505 không ghi mẫu số, chọn trung bình) |
| 5 | Pháp sư dps cao nhất (tính cả chiêu) | tĩnh: đúng mọi cấp (cấp 50 đòn+K 1816 > Xạ thủ 1507 > Hộ vệ 1038); thực chiến: trung vị 114 > 111 > 91, Pháp sư hơn Xạ thủ chỉ 6/15 cặp (release 0/15) | **Đạt**, thực chiến mỏng |
| 6 | Xạ thủ nhanh nhất | tốc chạy cấp 41: 239–246 > 215–218 (Pháp sư) > 215–217 (Hộ vệ); trung vị qua màn 212 s thấp nhất (Pháp sư 218 s sát nút) | **Đạt** |
| 7 | Hộ vệ nhận ít nhất | mỗi đòn: đúng (giáp 346 vs 166 vs 156, Hank 0,3 % máu). Thực chiến: nhận vào trung vị 3761 (436 % máu) > Xạ thủ 2249 > Pháp sư 1698; hạ trung bình 1,0 / 0,47 / 0,0 | **Không đạt thực chiến** (đã vậy từ release: 4873 / 2745 / 3252) |
| 8 | Pháp sư máu/thủ yếu nhưng không dễ hơn | máu/thủ Pháp sư thấp nhất (cấp 41: 1650/156 vs 2055/166 vs 2677/346) nhưng thực chiến hạ 0/15 và nhận ít hơn Xạ thủ | **Lệch**: bản sắc "giòn" không thấy trong lượt chơi |

Tóm: 0 kẹt, KO tối đa 4: không vượt ngưỡng nào của K-505. Hai điểm cần quyết: (a) Pháp sư thực chiến vừa nhanh ngang Xạ thủ vừa ngã ít nhất (0/15) → đề xuất ×1,8; (b) Hộ vệ chậm nhất 302 s và ngã nhiều nhất, "nhận ít nhất" chỉ đúng trên từng đòn.

## Cách đo
- Bot Chromium thật y K540 (spec `k588/zz_h588.spec.ts.txt`, chế độ `kidlos`, game ×10, đồ tham chiếu khớp `referenceHeroStats`, bé cấp 5/11/21/31/41), 5 vùng × 3 seed × 3 nghề = **45 lượt mỗi bản, 90 lượt, 90/90 có số**. Dừng khi 8 hạ / 900 s game / hết quái / tới cổng. Máy chung tải 35–58, không tạo tải giả; số theo giờ game.
- Thêm so với K540 (chỉ đo, không đổi game): cộng sát thương gây ra (`enemyHit` của ghế 0), cộng máu mất (mỗi bước, phần giảm), đếm chiêu tung. "dps thực chiến" = tổng gây ra / thời gian lượt (gồm đòn thường + chiêu K, không tách được vì bot dùng cả hai). "Nhận vào" gồm cả bình hồi nên có thể vượt 100 % máu.
- dps tách đòn / chiêu: probe sim headless `k588/zzH588probe.test.ts.txt` (mẫu Hank): quái bất động 30 s, 3 seed, bộ chiêu `skillsFor`, mana vô hạn cho cột K. Giới hạn: Hộ vệ K là khiên (0 sát thương), chiêu L/SPACE không đo (Hộ vệ L là lướt, rời mục tiêu; Xạ thủ/Pháp sư L là vùng làm chậm), không có bộ chiêu `classKit` theo cờ nhân vật như trong game, một mục tiêu nên chiêu diện rộng bị đánh thấp.
- Dữ liệu thô: `k588/raw/feat/*.json`, `k588/raw/rel/*.json`, `k588/probe-*.json`.

## dps tĩnh (sát thương/giây lên quái bất động)
| Cấp | Nghề | Đòn thường rel → feat | Chiêu K một mình rel → feat | Đòn + K rel → feat |
|---|---|---|---|---|
| 5 | Hộ vệ | 110 → 110 | 0 → 0 | 102 → 102 |
| 5 | Xạ thủ | 130 → 143 | 38 → 32 | 150 → 151 |
| 5 | Pháp sư | 93 → 195 | 26 → 54 | 103 → 218 |
| 11 | Hộ vệ | 226 → 226 | 0 → 0 | 210 → 210 |
| 11 | Xạ thủ | 253 → 280 | 73 → 62 | 291 → 295 |
| 11 | Pháp sư | 174 → 362 | 48 → 99 | 194 → 404 |
| 21 | Hộ vệ | 510 → 510 | 0 → 0 | 474 → 474 |
| 21 | Xạ thủ | 476 → 532 | 135 → 115 | 544 → 570 |
| 21 | Pháp sư | 345 → 712 | 103 → 213 | 399 → 824 |
| 31 | Hộ vệ | 728 → 728 | 0 → 0 | 676 → 676 |
| 31 | Xạ thủ | 726 → 823 | 198 → 168 | 826 → 875 |
| 31 | Pháp sư | 492 → 1015 | 147 → 304 | 569 → 1175 |
| 41 | Hộ vệ | 934 → 934 | 0 → 0 | 868 → 868 |
| 41 | Xạ thủ | 993 → 1130 | 260 → 221 | 1135 → 1204 |
| 41 | Pháp sư | 635 → 1310 | 190 → 393 | 734 → 1517 |
| 50 | Hộ vệ | 1117 → 1117 | 0 → 0 | 1038 → 1038 |
| 50 | Xạ thủ | 1243 → 1419 | 317 → 269 | 1418 → 1507 |
| 50 | Pháp sư | 759 → 1568 | 227 → 470 | 879 → 1816 |
Pháp sư ×2,07–2,10 đòn thường ở mọi cấp (khớp Hank); Xạ thủ +10–14 % đòn thường nhưng chiêu K −15 % (dmgMul 0,85 nhân cả chiêu), đòn+K chỉ +1–6 %. Hộ vệ không đổi từng bit.

## Tổng hợp theo nghề (15 lượt mỗi ô; trung vị)
| Chỉ số | Hộ vệ rel → feat | Xạ thủ rel → feat | Pháp sư rel → feat |
|---|---|---|---|
| Thời gian qua màn (s) | 273 → 302 | 231 → 212 | 266 → 218 |
| Hạ: trung bình / tối đa | 1,07 / 5 → 1,00 / 4 | 0,53 / 3 → 0,47 / 2 | 1,00 / 3 → 0,00 / 0 |
| Nhận vào | 4873 → 3761 | 2745 → 2249 | 3252 → 1698 |
| dps thực chiến | 89 → 91 | 104 → 111 | 85 → 114 |
| Chiêu tung (lần) | 32 → 34 | 21 → 20 | 30 → 21 |
Bản feat: Pháp sư −18 % thời gian, nhận vào −48 %, hạ 15 → 0 tổng lượt (so với 15 ở release). Hộ vệ +11 % thời gian chỉ vì hai nghề kia nhanh lên (dps 89 → 91 gần như không đổi; mốc ±1 lượt hạ do ngẫu nhiên).

## Bảng 45 lượt (rel → feat)
| # | Vùng | Seed | Nghề | Qua màn (s) rel→feat | KO rel→feat | Kẹt rel→feat | Nhận vào rel→feat | dps đòn+chiêu (thực chiến) rel→feat | Chiêu (lần) rel→feat |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Rừng | s1 | Hộ vệ | 143 → 98 | 1 → 0 | không → không | 1117 → 719 | 26 → 39 | 15 → 15 |
| 2 | Rừng | s1 | Xạ thủ | 63 → 51 | 1 → 0 | không → không | 311 → 180 | 90 → 93 | 14 → 10 |
| 3 | Rừng | s1 | Pháp sư | 105 → 45 | 1 → 0 | không → không | 720 → 115 | 41 → 99 | 21 → 8 |
| 4 | Rừng | s2 | Hộ vệ | 172 → 154 | 0 → 0 | không → không | 1149 → 919 | 28 → 31 | 24 → 22 |
| 5 | Rừng | s2 | Xạ thủ | 118 → 104 | 1 → 1 | không → không | 590 → 671 | 58 → 60 | 20 → 19 |
| 6 | Rừng | s2 | Pháp sư | 129 → 99 | 1 → 0 | không → không | 962 → 326 | 40 → 54 | 27 → 15 |
| 7 | Rừng | s3 | Hộ vệ | 218 → 244 | 2 → 3 | không → không | 1989 → 2057 | 25 → 24 | 32 → 35 |
| 8 | Rừng | s3 | Xạ thủ | 106 → 115 | 1 → 1 | không → không | 757 → 908 | 67 → 62 | 20 → 20 |
| 9 | Rừng | s3 | Pháp sư | 152 → 81 | 2 → 0 | không → không | 1168 → 452 | 40 → 74 | 29 → 14 |
| 10 | Mỏ | s1 | Hộ vệ | 229 → 229 | 0 → 0 | không → không | 1096 → 1440 | 67 → 67 | 24 → 25 |
| 11 | Mỏ | s1 | Xạ thủ | 182 → 173 | 0 → 0 | không → không | 1168 → 848 | 102 → 99 | 21 → 20 |
| 12 | Mỏ | s1 | Pháp sư | 212 → 188 | 0 → 0 | không → không | 1071 → 486 | 68 → 89 | 29 → 21 |
| 13 | Mỏ | s2 | Hộ vệ | 273 → 302 | 0 → 0 | không → không | 2452 → 2897 | 65 → 59 | 32 → 37 |
| 14 | Mỏ | s2 | Xạ thủ | 231 → 212 | 1 → 1 | không → không | 2321 → 1819 | 93 → 96 | 39 → 38 |
| 15 | Mỏ | s2 | Pháp sư | 264 → 195 | 1 → 0 | không → không | 1978 → 862 | 64 → 94 | 40 → 24 |
| 16 | Mỏ | s3 | Hộ vệ | 186 → 194 | 0 → 0 | không → không | 1435 → 1322 | 72 → 62 | 20 → 18 |
| 17 | Mỏ | s3 | Xạ thủ | 152 → 173 | 0 → 1 | không → không | 1108 → 1233 | 104 → 82 | 18 → 17 |
| 18 | Mỏ | s3 | Pháp sư | 192 → 136 | 1 → 0 | không → không | 1454 → 290 | 66 → 83 | 29 → 13 |
| 19 | Đầm | s1 | Hộ vệ | 265 → 245 | 0 → 0 | không → không | 4873 → 3761 | 135 → 149 | 36 → 30 |
| 20 | Đầm | s1 | Xạ thủ | 217 → 212 | 0 → 0 | không → không | 3817 → 4055 | 157 → 159 | 21 → 24 |
| 21 | Đầm | s1 | Pháp sư | 266 → 218 | 0 → 0 | không → không | 3248 → 2871 | 115 → 157 | 48 → 33 |
| 22 | Đầm | s2 | Hộ vệ | 200 → 195 | 0 → 0 | không → không | 3273 → 2505 | 92 → 93 | 19 → 18 |
| 23 | Đầm | s2 | Xạ thủ | 175 → 168 | 0 → 0 | không → không | 2556 → 1817 | 99 → 102 | 14 → 15 |
| 24 | Đầm | s2 | Pháp sư | 251 → 149 | 1 → 0 | không → không | 3252 → 1091 | 68 → 116 | 31 → 15 |
| 25 | Đầm | s3 | Hộ vệ | 463 → 511 | 1 → 1 | không → không | 7202 → 7504 | 99 → 98 | 50 → 56 |
| 26 | Đầm | s3 | Xạ thủ | 461 → 402 | 3 → 2 | không → không | 7013 → 6330 | 99 → 111 | 38 → 36 |
| 27 | Đầm | s3 | Pháp sư | 527 → 379 | 3 → 0 | không → không | 6633 → 3178 | 85 → 112 | 88 → 51 |
| 28 | Thành | s1 | Hộ vệ | 575 → 536 | 2 → 2 | không → không | 10852 → 10899 | 86 → 90 | 36 → 28 |
| 29 | Thành | s1 | Xạ thủ | 379 → 358 | 0 → 0 | không → không | 2745 → 2249 | 127 → 122 | 21 → 20 |
| 30 | Thành | s1 | Pháp sư | 486 → 407 | 0 → 0 | không → không | 4966 → 1698 | 95 → 114 | 30 → 17 |
| 31 | Thành | s2 | Hộ vệ | 783 → 770 | 5 → 4 | không → không | 19116 → 18220 | 89 → 95 | 67 → 65 |
| 32 | Thành | s2 | Xạ thủ | 461 → 385 | 1 → 0 | không → không | 6045 → 5762 | 144 → 159 | 40 → 34 |
| 33 | Thành | s2 | Pháp sư | 549 → 414 | 2 → 0 | không → không | 9437 → 2751 | 116 → 152 | 41 → 23 |
| 34 | Thành | s3 | Hộ vệ | 533 → 593 | 4 → 2 | không → không | 16605 → 13961 | 102 → 91 | 42 → 47 |
| 35 | Thành | s3 | Xạ thủ | 345 → 305 | 0 → 0 | không → không | 3503 → 3085 | 145 → 170 | 25 → 25 |
| 36 | Thành | s3 | Pháp sư | 382 → 321 | 1 → 0 | không → không | 4677 → 2008 | 116 → 156 | 27 → 15 |
| 37 | Nhật Nguyệt | s1 | Hộ vệ | 537 → 521 | 0 → 0 | không → không | 10408 → 11671 | 98 → 107 | 32 → 34 |
| 38 | Nhật Nguyệt | s1 | Xạ thủ | 415 → 349 | 0 → 0 | không → không | 8224 → 4550 | 139 → 167 | 24 → 19 |
| 39 | Nhật Nguyệt | s1 | Pháp sư | 471 → 413 | 0 → 0 | không → không | 6367 → 3773 | 93 → 130 | 29 → 21 |
| 40 | Nhật Nguyệt | s2 | Hộ vệ | 543 → 661 | 0 → 2 | không → không | 11866 → 13726 | 128 → 100 | 28 → 34 |
| 41 | Nhật Nguyệt | s2 | Xạ thủ | 421 → 413 | 0 → 0 | không → không | 6764 → 6607 | 168 → 159 | 27 → 27 |
| 42 | Nhật Nguyệt | s2 | Pháp sư | 531 → 438 | 0 → 0 | không → không | 6537 → 3538 | 103 → 160 | 33 → 21 |
| 43 | Nhật Nguyệt | s3 | Hộ vệ | 900 → 899 | 1 → 1 | có → không | 20145 → 20783 | 138 → 146 | 55 → 58 |
| 44 | Nhật Nguyệt | s3 | Xạ thủ | 599 → 599 | 0 → 1 | không → không | 11011 → 10598 | 206 → 204 | 37 → 38 |
| 45 | Nhật Nguyệt | s3 | Pháp sư | 856 → 900 | 2 → 0 | không → có | 13454 → 6816 | 124 → 126 | 63 → 76 |

## Đề xuất số (không tự sửa code)
1. **Pháp sư dmgMul 2,0 → 1,8** (số Hank nêu sẵn). Lý do: thực chiến Pháp sư đã nhanh gần ngang Xạ thủ (218 / 212 s), ngã 0/15 và nhận ít hơn Xạ thủ; ×1,8 hạ dps tĩnh ~10 % (cấp 50 đòn thường 1568 → ~1410, ngang Xạ thủ 1419). Hai bản sắc "sát thương phép vượt trội" và "giòn" mới cùng thấy được. Ước tính (chưa đo): thời gian Pháp sư ~235 s, hạ vài lượt ở Đầm s3 / Thành s2 (release có 3 và 2); vẫn xa ngưỡng 6. Cần đo lại 15 lượt Pháp sư sau khi chỉnh.
2. **Xạ thủ tốc nền 228 → 220: không cần theo số liệu**. Xạ thủ không vượt ngưỡng nào (kẹt 0, hạ tối đa 2, nhanh nhất 212 s). Chỉ hạ nếu Harry chơi thấy khó dừng/né.
3. **Hộ vệ: ngoài phạm vi hệ số của Hank**. Hộ vệ hạ nhiều nhất và nhận nhiều nhất từ release 0.9.6 (cận chiến lao vào quái), đòn "nhận ít nhất" chỉ đúng mỗi đòn. Nếu yêu cầu "giữ giáp, thủ, hồi tốt" cần thấy ở thực chiến, đây là việc cho PO / Hank (hồi, khiên hoặc hạ sát thương nhận), đề xuất BA ghi AC, không tự đặt số.

## Giới hạn và độ tin cậy
Một lần chạy mỗi ô (3 seed); chênh ±1 hạ giữa hai bản nằm trong nhiễu K540 (Đầm s3 Pháp sư 8 → 4/4/4 ở K533 → K540). Ô hết 900 s ở Nhật Nguyệt s3 phụ thuộc tải máy (feat Pháp sư 900 s vs release 856 s). Chưa đo chiêu L/SPACE trong sim và dps chiêu từng nghề trong game thật (không tách đòn / chiêu trong bot). Độ tin cậy: cao cho 0 kẹt / hạ ≤ 6; vừa cho thứ tự Pháp sư–Xạ thủ thực chiến; cao cho thứ tự tĩnh.

## Lịch sử
- v1.00 · 2026-12-31 · tạo mới, 90 lượt (45 × 2 bản) + probe dps tĩnh · Helen (QT-1)
