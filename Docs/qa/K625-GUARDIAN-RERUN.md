# K625 · Đo lại Hộ vệ sau sửa H1 (K-624), `dmgTakenMul` 0,5
Phiên bản: v1.00 · 2026-12-31 · (QC) Helen (QT-1) · thẻ K-251231-625

Nguồn: `origin/release/0.9.6` 176bb3d0 (K-624 Justin: cờ đỡ đòn tính trước khi nhân `dmgTakenMul`, pet không nhận `dmgMul`, 3 chiêu lên boss nhân `kitDmgMul`); `combat.classIdentity.guardian` `dmgTakenMul` 0,5, `dmgMul` 1,3. Đối chứng: Pháp sư và Xạ thủ 15 + 15 lượt đo lại ở K-610 (bản 50e5eb45; hai nghề này không có `dmgTakenMul`, K-624 không đổi đường đánh thường của họ), bảng `Docs/qa/K610-SAT-THU-BALANCE.md`. Ngưỡng như K-609 (`Docs/qa/K609-GUARDIAN.md`).

## Kết luận
**Giữ `dmgTakenMul` = 0,5**: sau sửa H1 Hộ vệ vẫn đạt 5/5 ngưỡng chung (15 lượt). Riêng vùng Thành, Hộ vệ vẫn nhận nhiều hơn Xạ thủ (+36 %); đề xuất giữ 0,5 và để PO quyết có chấp nhận ngoại lệ vùng Thành hay không (phương án hạ mức: xem cuối mục).

| # | Ngưỡng (K-609) | Kết quả (Hộ vệ 0,5, 176bb3d0) | Kết |
|---|---|---|---|
| 1 | Hộ vệ KHÔNG ngã nhiều nhất | Hộ vệ hạ 0 / 15 lượt (Xạ thủ 8, Pháp sư 1) | **Đạt** |
| 2 | Hộ vệ KHÔNG nhận nhiều nhất (nhận vào trung vị) | Hộ vệ 1596 (Pháp sư 1455, Xạ thủ 2438); trung bình 3109 (1902 / 3507) | **Đạt** (theo trung vị; theo vùng Thành không, xem dưới) |
| 3 | Thời gian qua màn trong ±25 % trung vị 3 nghề | Hộ vệ 237 s so với trung vị 45 lượt 234 s: **+1,1 %** | **Đạt** |
| 4 | Kẹt 0 (8 hạ hoặc hết giờ 900 s) | 0 / 15 | **Đạt** |
| 5 | Không bất tử: ngã > 0 vùng khó, hoặc nhận ≥ 50 % mức Pháp sư | ngã 0; nhận 1596 / 1455 = **110 %** của Pháp sư | **Đạt** (qua nhánh nhận vào) |
| 6 | (phụ) dps Hộ vệ thấp nhất | Hộ vệ 101, Pháp sư 114, Xạ thủ 113 | **Đạt** |
| 7 | Vùng Thành: Hộ vệ nhận nhiều hơn Xạ thủ | Hộ vệ 5468 (3 seed: 4377 / 7489 / 5468) so với Xạ thủ 4017 (15 seed; trên 3 seed s1 đến s3: 4118): **+36 %** (+33 % cùng 3 seed) | **Có** (Hộ vệ nhận nhiều hơn) |

So với K-609 (trước sửa H1): nhận vào trung vị chung 2054 → 1596, thời gian 232 → 237 s, hạ 0 → 0. Phần chênh nằm trong dao động bot (3 seed mỗi ô); không còn dấu hiệu Hộ vệ được lợi quá mức nhờ lỗi đỡ đòn (số nhận vào còn gần mức Pháp sư).

## Số đề xuất
- `guardian.dmgTakenMul`: **0,5** (đã đo, đạt cả 6 ngưỡng chung).
- Vùng Thành: Hộ vệ +36 % so với Xạ thủ. Nếu PO muốn Hộ vệ không nhận nhiều hơn Xạ thủ ở Thành: nội suy (nhận vào tỉ lệ thuận mức) mức ≈ **0,4** cho Thành ≈ 4400 (+10 % Xạ thủ), chung ≈ 1280 (88 % Pháp sư, vẫn ≥ 50 %); mức dưới ≈ 0,35 không nên (K-609: 0,25 có 1 lượt hết giờ ở Thành s3 và nhận chỉ 47 % Pháp sư). Nội suy chưa đo, Thành chỉ 3 seed Hộ vệ nên độ tin cậy trung bình-thấp: cần đo thêm seed Thành nếu muốn chốt. QC đề xuất giữ 0,5, coi Thành là vùng Hộ vệ gánh đòn.

## Bảng 15 lượt Hộ vệ
| # | Vùng | Seed | Qua màn (s) | Hạ | Kẹt / hết giờ | Nhận vào | Quái hạ | dps |
|---|---|---|---|---|---|---|---|---|
| 1 | Rừng | s1 | 88 | 0 | không (hết quái) | 243 | 12/12 | 44 |
| 2 | Rừng | s2 | 109 | 0 | không (hết quái) | 360 | 15/15 | 46 |
| 3 | Rừng | s3 | 107 | 0 | không (hết quái) | 510 | 16/16 | 49 |
| 4 | Mỏ | s1 | 230 | 0 | không (hết quái) | 713 | 26/26 | 68 |
| 5 | Mỏ | s2 | 237 | 0 | không (tới cổng) | 754 | 30/35 | 74 |
| 6 | Mỏ | s3 | 181 | 0 | không (tới cổng) | 584 | 21/23 | 68 |
| 7 | Đầm | s1 | 233 | 0 | không (hết quái) | 1596 | 34/34 | 157 |
| 8 | Đầm | s2 | 180 | 0 | không (hết quái) | 1320 | 17/17 | 100 |
| 9 | Đầm | s3 | 403 | 0 | không (tới cổng) | 3342 | 42/45 | 108 |
| 10 | Thành | s1 | 473 | 0 | không (tới cổng) | 4377 | 34/39 | 101 |
| 11 | Thành | s2 | 549 | 0 | không (tới cổng) | 7489 | 45/55 | 125 |
| 12 | Thành | s3 | 461 | 0 | không (tới cổng) | 5468 | 41/45 | 124 |
| 13 | Nhật Nguyệt | s1 | 456 | 0 | không (tới cổng) | 4881 | 47/61 | 129 |
| 14 | Nhật Nguyệt | s2 | 517 | 0 | không (tới cổng) | 5489 | 54/74 | 133 |
| 15 | Nhật Nguyệt | s3 | 723 | 0 | không (tới cổng) | 9515 | 106/114 | 187 |

Nhận vào trung vị theo vùng (Hộ vệ; Pháp sư; Xạ thủ, hai nghề sau từ K-610): Rừng 360; 391; 620. Mỏ 713; 447; 1119. Đầm 1596; 2100; 3250. Thành 5468; 2041; 3812 (Xạ thủ 15 seed: 4017). Nhật Nguyệt 5489; 4423; 6068.

## Xạ thủ vùng Thành, 15 seed (s1 đến s15, cùng spec, 176bb3d0)
Trung vị qua màn 379 s, hạ 6 tổng (tối đa 2), kẹt 0, nhận vào trung vị 4017 (trung bình 4270).
| Seed | Qua màn (s) | Hạ | Kẹt / hết giờ | Nhận vào |
|---|---|---|---|---|
| s1 | 355 | 0 | không (tới cổng) | 1872 |
| s2 | 402 | 1 | không (tới cổng) | 6176 |
| s3 | 327 | 0 | không (tới cổng) | 4118 |
| s4 | 391 | 0 | không (tới cổng) | 4017 |
| s5 | 371 | 0 | không (tới cổng) | 3733 |
| s6 | 436 | 1 | không (tới cổng) | 5734 |
| s7 | 381 | 0 | không (tới cổng) | 3635 |
| s8 | 373 | 0 | không (tới cổng) | 4369 |
| s9 | 413 | 0 | không (tới cổng) | 5580 |
| s10 | 419 | 0 | không (tới cổng) | 2636 |
| s11 | 459 | 2 | không (tới cổng) | 7593 |
| s12 | 379 | 1 | không (tới cổng) | 5038 |
| s13 | 329 | 0 | không (tới cổng) | 2930 |
| s14 | 351 | 1 | không (tới cổng) | 3727 |
| s15 | 317 | 0 | không (tới cổng) | 2888 |

## Cách đo
Bot Chromium y K-609 / K-610 (spec `Docs/qa/k625/zz_h625.spec.ts.txt`, chế độ `kidlos`, game ×10, đồ tham chiếu, cấp 5/11/21/31/41), nghề Hộ vệ, 5 vùng × 3 seed = 15 lượt; Xạ thủ Thành cấp 31, seed s1 đến s15. Cờ mặc định (không `?cls2` cho nghề cũ vẫn chạy được; spec vẫn nạp `?cls2` như K-610). Dừng khi 8 hạ / 900 s / hết quái / tới cổng. Vite riêng cổng 5410 (PID do mình khởi), 2 dòng Playwright, 30/30 lượt có số. Dữ liệu thô: `Docs/qa/k625/raw/*.json`.

## Giới hạn
- Hộ vệ vùng Thành chỉ 3 seed; Xạ thủ Thành 15 seed (so sánh trung vị khác cỡ mẫu; trên cùng 3 seed s1 đến s3 vẫn +33 %).
- Pháp sư và Xạ thủ (5 vùng) lấy số K-610 trên 50e5eb45, không đo lại trên 176bb3d0 (K-624 không đổi hai nghề này ngoài pet / chiêu lên boss).
- Bot đơn giản, dao động lớn giữa seed; mức khác 0,5 là nội suy.

## Lịch sử
- v1.00 · 2026-12-31 · tạo; Hộ vệ 15 lượt + Xạ thủ Thành 15 lượt sau K-624; giữ 0,5 · (QC) Helen
