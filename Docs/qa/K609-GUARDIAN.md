# K609 · Đo lại Hộ vệ sau K-608 (dmgTakenMul 0,25 so với 0,5)
Phiên bản: v1.00 · 2026-12-31 · (QC) Helen (QT-1) · thẻ K-251231-609

Nguồn: `origin/feat/class-identity-096` f8f6e421 (K-608 Hank, `Docs/balance/CLASS-IDENTITY-096.md` v1.01: `dmgTakenMul` 0,25, `dmgMul` 1,3); đối chứng Xạ thủ và Pháp sư lấy nguyên số K588 (`Docs/qa/K588-CLASS-IDENTITY.md`, bản 0508574d; K-608 không đổi hai nghề này); Hộ vệ K588 (chưa giảm nhận) in thêm để so. Mục tiêu do Jarvis chốt 31/12.

## Kết luận
**Đề xuất `combat.classIdentity.guardian.dmgTakenMul` = 0,5** (giữ `dmgMul` 1,3). Mức 0,25 làm Hộ vệ gần như bất tử (nhận 47 % mức Pháp sư); mức 0,5 đạt đủ 6 mục tiêu.

| # | Mục tiêu (Jarvis) | 0,25 (f8f6e421) | 0,5 (sửa số tạm) | Kết 0,25 / 0,5 |
|---|---|---|---|---|
| 1 | Hộ vệ KHÔNG ngã nhiều nhất | hạ tổng 0 (Xạ thủ 7, Pháp sư 0) | hạ tổng 0 | Đạt / Đạt |
| 2 | Hộ vệ KHÔNG nhận nhiều nhất (nhận vào trung vị) | 799 (Xạ thủ 2249, Pháp sư 1698) | 2054 (trung bình 2738 so với 3381 / 2017) | Đạt / Đạt |
| 3 | Thời gian qua màn trong ±25 % trung vị chung | trung vị 237 s, so với trung vị 45 lượt (Xạ thủ + Pháp sư + Hộ vệ) 220 s: +8 % | 232 s so với 218 s: +7 % (so với trung vị 3 nghề K588 218 s: +6 %) | Đạt / Đạt |
| 4 | Kẹt 0 (chạm 8 hạ hoặc hết giờ 900 s) | 0 chạm 8 hạ; **1 hết giờ**: Thành s3 900 s, 33/45 quái, 0 hạ | 0 | **Không đạt** / Đạt |
| 5a | Không bất tử: ngã > 0 ở vùng khó | 0 hạ ở Thành và Nhật Nguyệt | 0 hạ | Không / Không |
| 5b | Không bất tử: nhận ≥ 50 % mức Pháp sư | 799 / 1698 = **47 %** | 2054 / 1698 = 121 % | **Không đạt** / Đạt |
| 6 | dps thực chiến Hộ vệ thấp nhất (phụ) | 106 (Xạ thủ 111, Pháp sư 114) | 104 | Đạt / Đạt |

5a và 5b là "hoặc": chỉ cần một trong hai. 0,25 không đạt cả hai (47 % mức Pháp sư, 0 ngã vùng khó) nên coi là gần bất tử; 0,5 đạt qua 5b. Cả hai mức ngã 0/15, nên 5a không phân biệt được; chỉ 5b phân biệt.

## Số đề xuất và nội suy (ghi rõ là nội suy, chưa đo)
- Đo thật chỉ có 0,25 và 0,5 (và K588 ở mức 1 nhưng kèm dmgMul 1,0 nên chỉ để tham khảo). Nhận vào trung vị tuyến tính theo mức: 799 → 2054, tức khoảng +5020 mỗi 1,0.
- Cận dưới (nhận ≥ 50 % Pháp sư = 849): mức ≈ 0,26. Cận trên (nhận không vượt Xạ thủ 2249, theo trung vị): mức ≈ 0,54; theo trung bình nhận ≈ 0,63 (độ dốc trung bình khoảng +3940 mỗi 1,0). Khoảng an toàn ước lượng 0,26 – 0,54.
- "Giảm ít nhất mà vẫn đạt": 0,5 là mức ít giảm nhất đã đo đạt; nội suy cho phép tới ≈ 0,54 nhưng biên chỉ 8 %, không đủ độ tin cậy với 15 lượt/ô (ngẫu nhiên bot lớn, xem ô Thành s3). Chọn **0,5**.
- Độ tin cậy: trung bình-thấp ở ranh giới 5b/2 (n=15, mỗi ô 3 seed); cao ở kết luận 0,25 bất tử (hạ 0/15, nhận 47 %, mọi vùng).

## Cách đo
- Bot Chromium thật y K588 (spec `Docs/qa/k588/zz_h588.spec.ts.txt`, chế độ `kidlos`, game ×10, đồ tham chiếu `referenceHeroStats`, bé cấp 5/11/21/31/41), nghề Hộ vệ, 5 vùng (Rừng, Mỏ, Đầm, Thành, Nhật Nguyệt) × 3 seed = 15 lượt mỗi mức, 30 lượt, 30/30 có số. Dừng khi 8 hạ / 900 s game / hết quái / tới cổng.
- Mức 0,25: worktree detached từ f8f6e421 nguyên trạng. Mức 0,5: chỉ sửa `dmgTakenMul` 0.25 → 0.5 trong `src/content/data/combat.json` của worktree tạm, không commit. Một vite cổng 5410, 2 dòng Playwright.
- Ghi chú chạy: 4 ca đầu của mức 0,5 lỗi `Execution context was destroyed` (vite nạp lại trang sau khi sửa số), chạy lại riêng 4 ca đó, đủ 15/15; không loại ca nào.
- Số theo giờ game; máy chung tải 10–28, không tạo tải giả. "Nhận vào" = máu mất thực (sau giảm), gồm cả bình hồi nên có thể vượt 100 % máu.
- Đối chứng K588 (feat 0508574d, trung vị 15 lượt mỗi nghề): Hộ vệ 302 s / hạ 15 / nhận 3761; Xạ thủ 212 s / hạ 7 / nhận 2249; Pháp sư 218 s / hạ 0 / nhận 1698 (1 hết giờ).

## Tổng hợp theo mức (15 lượt; trung vị)
| Chỉ số | Hộ vệ K588 (chưa giảm) | Hộ vệ 0,25 | Hộ vệ 0,5 | Xạ thủ K588 | Pháp sư K588 |
|---|---|---|---|---|---|
| Qua màn (s) | 302 | 237 | 232 | 212 | 218 |
| Hạ tổng / tối đa | 15 / 4 | 0 / 0 | 0 / 0 | 7 / 2 | 0 / 0 |
| Nhận vào (trung vị / trung bình) | 3761 / 7492 | 799 / 1754 | 2054 / 2738 | 2249 / 3381 | 1698 / 2017 |
| Nhận vào theo % máu (trung vị) | 436 % | 61 % | 138 % | 235 % | 174 % |
| dps thực chiến | 91 | 106 | 104 | 111 | 114 |
| Kẹt 8 hạ / hết giờ | 0 / 0 | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 1 |

Nhận vào trung vị theo vùng (Hộ vệ 0,25 / 0,5; Xạ thủ; Pháp sư; K588): Rừng 166 / 396; 671; 326. Mỏ 294 / 594; 1233; 486. Đầm 799 / 2054; 4055; 2871. Thành 2517 / 4119; 3085; 2008. Nhật Nguyệt 2642 / 4787; 6607; 3773. Ở 0,5 Hộ vệ nhận ít hơn Xạ thủ ở 4/5 vùng (Thành là ngoại lệ: 4119 so với 3085) và nhiều hơn Pháp sư ở mọi vùng; ở 0,25 Hộ vệ nhận ít hơn Pháp sư ở 4/5 vùng (tỷ lệ Rừng 51 %, Mỏ 60 %, Đầm 28 %, Nhật Nguyệt 70 %), chỉ Thành cao hơn (125 %). Cảnh báo: ở 0,5 Thành, trung vị theo vùng (3 seed) của Hộ vệ cao hơn Xạ thủ; mục tiêu 2 đạt theo trung vị chung 15 lượt, không đạt theo riêng vùng Thành.

## Bảng 30 lượt (Hộ vệ; K588 → 0,25 → 0,5)
| # | Vùng | Seed | Qua màn (s) K588 → 0,25 → 0,5 | Hạ K588 → 0,25 → 0,5 | Nhận vào K588 → 0,25 → 0,5 | Quái hạ 0,25 / 0,5 | dps thực chiến 0,25 / 0,5 |
|---|---|---|---|---|---|---|---|
| 1 | Rừng | s1 | 98 → 90 → 87 | 0 → 0 → 0 | 719 → 166 → 396 | 12/12 · 12/12 | 44 / 46 |
| 2 | Rừng | s2 | 154 → 109 → 108 | 0 → 0 → 0 | 919 → 153 → 357 | 15/15 · 15/15 | 45 / 46 |
| 3 | Rừng | s3 | 244 → 117 → 111 | 3 → 0 → 0 | 2057 → 249 → 401 | 16/16 · 16/16 | 45 / 47 |
| 4 | Mỏ | s1 | 229 → 200 → 211 | 0 → 0 → 0 | 1440 → 294 → 560 | 24/26 · 26/26 | 73 / 75 |
| 5 | Mỏ | s2 | 302 → 237 → 232 | 0 → 0 → 0 | 2897 → 453 → 684 | 31/35 · 31/35 | 76 / 78 |
| 6 | Mỏ | s3 | 194 → 120 → 177 | 0 → 0 → 0 | 1322 → 260 → 594 | 23/23 · 22/23 | 111 / 75 |
| 7 | Đầm | s1 | 245 → 220 → 210 | 0 → 0 → 0 | 3761 → 799 → 2054 | 34/34 · 34/34 | 166 / 172 |
| 8 | Đầm | s2 | 195 → 174 → 184 | 0 → 0 → 0 | 2505 → 548 → 1600 | 17/17 · 17/17 | 102 / 96 |
| 9 | Đầm | s3 | 511 → 395 → 386 | 1 → 0 → 0 | 7504 → 1668 → 2679 | 43/45 · 43/45 | 115 / 118 |
| 10 | Thành | s1 | 536 → 455 → 462 | 2 → 0 → 0 | 10899 → 1713 → 4073 | 34/39 · 34/39 | 106 / 104 |
| 11 | Thành | s2 | 770 → 463 → 469 | 4 → 0 → 0 | 18220 → 2517 → 5344 | 43/55 · 45/55 | 138 / 140 |
| 12 | Thành | s3 | 593 → 900 (hết giờ) → 396 | 2 → 0 → 0 | 13961 → 6848 → 4119 | 33/45 · 39/45 | 52 / 141 |
| 13 | Nhật Nguyệt | s1 | 521 → 418 → 446 | 0 → 0 → 0 | 11671 → 2245 → 4787 | 46/61 · 47/61 | 135 / 127 |
| 14 | Nhật Nguyệt | s2 | 661 → 503 → 484 | 2 → 0 → 0 | 13726 → 2642 → 4206 | 54/74 · 55/74 | 130 / 137 |
| 15 | Nhật Nguyệt | s3 | 899 → 715 → 680 | 1 → 0 → 0 | 20783 → 5751 → 9209 | 108/114 · 105/114 | 188 / 189 |

Dữ liệu thô: `Docs/qa/k609/raw/m25/*.json`, `Docs/qa/k609/raw/m50/*.json`.

## Giới hạn
- Bot đơn giản, 3 seed mỗi vùng: Thành s3 mức 0,25 hết giờ 900 s (dps 52, 143 lần chiêu) nhưng cùng seed mức 0,5 chỉ 396 s và K588 593 s: dao động bot lớn, không kết luận 0,25 gây kẹt thật; vẫn ghi vì mục tiêu "kẹt 0" tính cả hết giờ.
- Chỉ đo Hộ vệ; Xạ thủ và Pháp sư là số K588 (cùng spec, cùng bản mã cho hai nghề này, nhưng khác thời điểm tải máy).
- Mức giữa 0,25 và 0,5 hoặc trên 0,5 là nội suy, chưa đo.

## Lịch sử
- v1.00 · 2026-12-31 · tạo, đo 30 lượt, đề xuất 0,5 · (QC) Helen
