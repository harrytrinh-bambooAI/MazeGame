# K815 · Đo lại cân bằng Dược Sĩ (sau đổi số) và Sát Thủ ở Rừng (sau chiêu nhập môn)
Phiên bản: v1.00 · 2027-01-01 · (Tester) Tiara (QT-3) · thẻ K-251231-815

Mã đo: `origin/rc/0.9.8` @3a680a27 (chứa ab76c778). Thước: PD-661 (`NGUONG-DO-NGHE-AN.md` v1.00) + BALANCE-NEW-CLASSES §5 (dps ≤ 100 % Pháp sư). Đo headless, mô phỏng, không trình duyệt.

## Kết luận
- **Dược Sĩ: CHƯA ĐẠT, còn một lỗi: Vạc Thuốc N3 +44 %** (trần +25 %). N1, N2, N4-D, B-D, N5 đạt; Bình Ném N3 đạt (+15 %); cả nghề (+24,1 %) và Ống Phun (+24,1 %) đạt sát biên.
- **Sát Thủ ở Rừng: hết lỗi bị hạ, nhưng CHƯA ĐẠT lời Harry «Pháp sư trội nhất»:** 0 lần hạ / 18 lượt, giờ −6 %, nhưng dps cả nghề 104 % Pháp sư, Phi Tiêu 116 %.
- Theo PD-661 nghề ẩn dưới cờ không chặn phát hành. Còn **mở nghề ở 1.0.0**: theo thước này chưa nghề nào đạt đủ; PO / Harry quyết.

## Ngưỡng Dược Sĩ, trước (K776 @e42c0bab) → sau
| Ngưỡng | Đạt khi | Trước | Sau | Kết |
|---|---|---|---|---|
| N1 không kẹt | 0 lượt 8 hạ / 900 s | 1 lượt chạm 8 hạ ở seed chính | 0 / 48 | **Đạt** |
| N2 hạ tối đa mỗi lượt | ≤ 6 | 8 | 5 (Đầm Vạc s3) | **Đạt** |
| N3 giờ so đối chứng 231 s: cả nghề | ±25 % | 371 s, +60 % | 287 s, +24,1 % | **Đạt** (sát biên) |
| N3 Bình Ném | ±25 % | +26 % | 267 s, +15 % | **Đạt** |
| N3 Vạc Thuốc | ±25 % | +101 % | 333 s, **+44 %** | **Không đạt (+19 điểm)** |
| N3 Ống Phun | ±25 % | +48 % | 287 s, +24,1 % | **Đạt** (sát biên) |
| N4-D dps % Pháp sư: nghề | 60–100 % | 72 % | 80 % | **Đạt** |
| dps Bình / Vạc / Ống | 60–100 % | 74 / 68 / 72 % | 78 / 83 / 77 % | **Đạt** |
| B-D chiêu + độc mỗi lượt | ≤ 70 % | tối đa 56 % (s1–s3) | tối đa 41 % | **Đạt** |
| N5 trung vị hạ theo ô | ≤ 3 (Nhật Nguyệt ≤ 4) | Rừng Vạc 7, Thành Ống 4 | cao nhất 3 (Thành Ống) | **Đạt** |

Tổng số lần hạ 45 lượt: 97 → 44.

## Ngưỡng Sát Thủ, Rừng cấp 5 (18 lượt, s1–s6)
Đối chứng Rừng = 12 lượt Pháp sư + Xạ thủ của K776 (trung vị 72 s); Pháp sư dps 78. «Không nhập môn» = cùng mã, cùng công cụ, bỏ chiêu (18 lượt thêm, chỉ để so).
| Ngưỡng | Không nhập môn (đối chiếu) | Sau | Kết |
|---|---|---|---|
| N1 / N2 | 0 kẹt, tối đa 5 hạ (K634 Chromium: 8 hạ) | 0 kẹt, 0 hạ | **Đạt** |
| N3 giờ: nghề; dao / phi tiêu / vuốt | +24 %; +66 / −12 / +70 % | −6 %; −5 / −14 / −3 % | **Đạt** |
| N4 (≤ +20 % nghề, ≤ +30 % vũ khí) | 58 % | 104 %; 98 / 116 / 98 % | **Đạt** |
| Harry: ≤ 100 % Pháp sư | 58 % | **104 %**; dao 98, **phi tiêu 116**, vuốt 98 | **Không đạt** (nghề, phi tiêu) |
| Sàn ≥ 60 % | 58 % (không đạt; dao 55, vuốt 55) | 104 % | **Đạt** |
| Chiêu + độc ≤ 70 % | | tối đa 47 % | **Đạt** |
| N5 trung vị hạ theo ô | 1 / 0 / 1,5 | 0 / 0 / 0 | **Đạt** |

Độ vững của Phi Tiêu: so cặp cùng seed 123 % (cả 6 seed đều trên 100 %), chỉ s1–s3 là 111 %. Cả nghề sát vạch: so cặp 110 %, s1–s3 109 %. Dao, vuốt dao động quanh 100 %.

## Bảng ô Dược Sĩ (trước K776 → sau; trung vị s1–s3)
Đối chứng từng vùng = trung vị Pháp sư + Xạ thủ K776. «Đạt / Không» của ô tính theo ngưỡng từng ô (N2, N5); giờ và dps từng ô chỉ ghi chú vì N3, N4 tính trên cả nghề và từng vũ khí.
| Vùng | Vũ khí | Giờ (s) | So đối chứng vùng | Số hạ s1·s2·s3 | dps % Pháp sư cùng vùng | Chiêu + độc cao nhất | Ô |
|---|---|---|---|---|---|---|---|
| Rừng | Bình Ném | 165 → 114 | +121 % → +52 % | 1 · 2 · 4 → 0 · 1 · 1 | 48 % → 57 % | 22 % | Đạt (giờ ngoài ±25 %, dps < 60 %) |
| Rừng | Vạc Thuốc | 211 → 111 | +182 % → +48 % | 3 · 7 · 8 → 1 · 1 · 2 (s4–s6: 0 · 0 · 0) | 29 % → 63 % | 25 % | Đạt (giờ ngoài ±25 %) |
| Rừng | Ống Phun | 128 → 102 | +71 % → +36 % | 0 · 1 · 2 → 0 · 0 · 1 | 48 % → 61 % | 22 % | Đạt (giờ ngoài ±25 %) |
| Mỏ | Bình Ném | 228 → 191 | +29 % → +8 % | 0 · 2 · 1 → 0 · 2 · 1 | 74 % → 88 % | 20 % | Đạt |
| Mỏ | Vạc Thuốc | 301 → 250 | +70 % → +41 % | 1 · 3 · 0 → 1 · 1 · 0 | 67 % → 88 % | 15 % | Đạt (giờ ngoài ±25 %) |
| Mỏ | Ống Phun | 237 → 210 | +34 % → +19 % | 0 · 4 · 1 → 0 · 2 · 0 | 61 % → 70 % | 18 % | Đạt |
| Đầm | Bình Ném | 292 → 267 | +40 % → +28 % | 1 · 0 · 4 → 1 · 0 · 3 | 74 % → 78 % | 41 % | Đạt (giờ ngoài ±25 %) |
| Đầm | Vạc Thuốc | 491 → 333 | +136 % → +60 % | 3 · 1 · 6 → 1 · 0 · 5 | 68 % → 83 % | 37 % | Đạt (giờ ngoài ±25 %) |
| Đầm | Ống Phun | 283 → 204 | +36 % → -2 % | 1 · 0 · 2 → 0 · 0 · 2 | 72 % → 77 % | 28 % | Đạt |
| Thành | Bình Ném | 503 → 431 | +30 % → +11 % | 1 · 4 · 3 → 0 · 2 · 2 | 75 % → 78 % | 21 % | Đạt |
| Thành | Vạc Thuốc | 546 → 423 | +41 % → +9 % | 0 · 4 · 3 → 0 · 1 · 0 | 71 % → 93 % | 32 % | Đạt |
| Thành | Ống Phun | 520 → 466 | +34 % → +20 % | 1 · 5 · 4 → 0 · 4 · 3 | 69 % → 71 % | 27 % | Đạt |
| Nhật Nguyệt | Bình Ném | 552 → 478 | +28 % → +11 % | 0 · 1 · 4 → 0 · 0 · 1 | 68 % → 79 % | 30 % | Đạt |
| Nhật Nguyệt | Vạc Thuốc | 624 → 515 | +45 % → +20 % | 2 · 1 · 5 → 1 · 0 · 3 | 66 % → 80 % | 32 % | Đạt |
| Nhật Nguyệt | Ống Phun | 504 → 481 | +17 % → +12 % | 0 · 0 · 1 → 0 · 0 · 1 | 69 % → 76 % | 22 % | Đạt |

## Bảng ô Sát Thủ Rừng
Giờ và số hạ: K634 (Chromium, 0.9.6, s1–s3) / không nhập môn (s1–s6) → sau (s1–s6).
| Vùng | Vũ khí | Giờ (s) | So đối chứng Rừng (sau) | Số hạ | dps % Pháp sư (không nhập môn → sau) | Chiêu cao nhất | Ô |
|---|---|---|---|---|---|---|---|
| Rừng | Song Đao | 135 / 119 → 68 | -5 % | 0 · 2 · 4 / 1 · 2 · 4 · 1 · 0 · 1 → 0 · 0 · 0 · 0 · 0 · 0 | 55 % → 98 % | 33 % | Đạt |
| Rừng | Phi Tiêu | 76 / 63 → 61 | -14 % | 0 · 0 · 1 / 0 · 0 · 0 · 0 · 0 · 0 → 0 · 0 · 0 · 0 · 0 · 0 | 102 % → 116 % | 43 % | Không (dps > 100 %) |
| Rừng | Móng Vuốt | 194 / 122 → 70 | -3 % | 0 · 3 · 8 / 1 · 3 · 5 · 2 · 0 · 0 → 0 · 0 · 0 · 0 · 0 · 0 | 55 % → 98 % | 47 % | Đạt |

## Ô không đạt: thấy gì trong dữ liệu
**Vạc Thuốc (N3).** Vượt ở Rừng +48 %, Mỏ +41 %, Đầm +60 %; trong dải ở Thành +9 %, Nhật Nguyệt +20 %.
- Không phải thiếu mana: 0 % thời gian mana dưới 12.
- Không phải thiếu dps ở Mỏ / Đầm: 88 % / 83 % Pháp sư mà vẫn chậm. Mỗi quái tốn nhiều sát thương hơn Bình / Ống (Mỏ 643 so 603 / 538; Đầm 1049 so 941 / 891), suy đoán đánh dư máu (chưa kiểm).
- Thời gian không ra đòn nhiều: Mỏ s1 113 đòn × 0,52 s ≈ 59 s trên 250 s. Tầm 2 ô trong khi quái gần nhất trung bình cách 2,5–4 ô (khi có quái trong 8 ô); suy đoán phải áp sát, quái lại bị đẩy lùi (chưa kiểm).
- Bị hạ làm dài thêm ở Đầm s3 (5 hạ, 523 s; lúc bị hạ có 1–3 quái trong 5 ô). Không bị vây dày.
- Rừng: dps chỉ 63 % Pháp sư; chiêu chiếm ≤ 25 % so ≈ 40 % của Pháp sư.

**Sát Thủ Phi Tiêu (dps > 100 %).** 0 lần hạ. Chưa có chiêu đã ngang Pháp sư (102 %); thêm chiêu lướt nhập môn lên 116 %. Vấn đề là mạnh, không phải đứng xa, mana hay bị vây.

Gợi ý (chưa đo, PO quyết): Vạc dùng bước 2 có sẵn ở BALANCE §3.5 (`cauldron.damageMul` 1,70). Phi tiêu cần giảm đòn thường nếu giữ luật ≤ 100 %.

## Ghi chú cách tính
- Bỏ Rừng ra khỏi trung vị gộp thì giờ Bình / Vạc / Ống là +21 / +11 / +23 %, cả ba đạt. Trung vị gộp nhạy: kết luận N3 của Vạc đổi theo cách gộp; tôi giữ cách K776.
- Kiểm trôi: chạy lại Pháp sư Rừng s1–s3 và Xạ thủ Đầm s1–s3: giờ, dps, số hạ, sát thương **trùng khít** K776. Nên dùng lại số K776.
- Kiểm trước: OUT đã đổi; Dược Sĩ cấp 5 có `K: sleep_bubble_intro`; `t4Live` = false; script trên số K776 ra đúng 371 / 292 / 463 / 341 s.

## Giới hạn, chưa kiểm
- Chưa chạy Chromium (ngoài phạm vi thẻ; K776 thấy lệch tới ±30 % mỗi lượt). Cả nghề, Ống Phun (24,1 %) sát biên nên chưa chắc.
- Sát Thủ Mỏ, Đầm, Thành, Nhật Nguyệt **không đo lại** (TBD · PIC Jarvis giao · ngoài thẻ). K634 (0.9.6) cho phi tiêu và vuốt +24 %, dao +9 % so Pháp sư toàn vùng, tức theo luật ≤ 100 % nhiều khả năng cũng không đạt.
- Bot chỉ bấm K, không boss, không pet, không lên cấp giữa màn. Nhát Sau Lưng lên boss (ab76c778) không nằm trong phép đo. Giáp / T4 khoá.
- Nhãn «chiêu» của Sát Thủ gồm cả một phần đòn vũ khí không khớp vị trí đạn (lượt không nhập môn vẫn ra tới 32 % với 0 lần tung), nên là cận trên.
- Harness gọi chỉ số Phi Tiêu / Móng Vuốt như K634 (chỉ số đao + ATK chênh của vũ khí bộ Bóng Đêm Sao).

## Từng lượt (72 lượt; thô ở `k815/sim-runs.jsonl`)
| Vùng | seed | nghề / vũ khí | t (s) | hạ | dps | chiêu + độc % | bình máu | kết thúc | quái gần nhất (ô) |
|---|---|---|---|---|---|---|---|---|---|
| Rừng | s1 | Ống Phun | 54 | 0 | 70 | 21 | 0 | cleared | 2.99 |
| Rừng | s2 | Ống Phun | 102 | 0 | 47 | 18 | 3 | cleared | 2.66 |
| Rừng | s3 | Ống Phun | 109 | 1 | 50 | 22 | 3 | cleared | 2.88 |
| Rừng | s1 | Vạc Thuốc | 111 | 1 | 42 | 25 | 1 | exit | 3.79 |
| Rừng | s2 | Vạc Thuốc | 111 | 1 | 55 | 22 | 3 | cleared | 2.9 |
| Rừng | s3 | Vạc Thuốc | 136 | 2 | 52 | 25 | 3 | cleared | 3.28 |
| Rừng | s4 | Vạc Thuốc | 72 | 0 | 75 | 18 | 2 | cleared | 2.91 |
| Rừng | s5 | Vạc Thuốc | 75 | 0 | 26 | 15 | 1 | exit | 4.32 |
| Rừng | s6 | Vạc Thuốc | 92 | 0 | 46 | 22 | 2 | cleared | 3.33 |
| Rừng | s1 | Móng Vuốt | 59 | 0 | 90 | 46 | 1 | cleared | 2.52 |
| Rừng | s2 | Móng Vuốt | 98 | 0 | 70 | 36 | 2 | cleared | 2.36 |
| Rừng | s3 | Móng Vuốt | 93 | 0 | 80 | 46 | 3 | cleared | 2.65 |
| Rừng | s4 | Móng Vuốt | 66 | 0 | 93 | 47 | 2 | cleared | 2.74 |
| Rừng | s5 | Móng Vuốt | 69 | 0 | 33 | 36 | 0 | exit | 4.19 |
| Rừng | s6 | Móng Vuốt | 70 | 0 | 73 | 41 | 1 | cleared | 2.92 |
| Rừng | s1 | Song Đao | 50 | 0 | 102 | 33 | 2 | cleared | 2.86 |
| Rừng | s2 | Song Đao | 83 | 0 | 71 | 22 | 1 | cleared | 2.83 |
| Rừng | s3 | Song Đao | 75 | 0 | 82 | 22 | 1 | cleared | 3.12 |
| Rừng | s4 | Song Đao | 56 | 0 | 101 | 29 | 1 | cleared | 2.84 |
| Rừng | s5 | Song Đao | 66 | 0 | 29 | 15 | 0 | exit | 4.54 |
| Rừng | s6 | Song Đao | 70 | 0 | 65 | 29 | 0 | cleared | 3.25 |
| Rừng | s1 | Bình Ném | 67 | 0 | 59 | 19 | 1 | cleared | 3.12 |
| Rừng | s2 | Bình Ném | 114 | 1 | 44 | 18 | 3 | cleared | 3.07 |
| Rừng | s3 | Bình Ném | 120 | 1 | 47 | 22 | 3 | cleared | 3.24 |
| Rừng | s1 | Pháp sư | 45 | 0 | 94 | 36 | 0 | cleared | 3.55 |
| Rừng | s2 | Pháp sư | 76 | 0 | 74 | 41 | 2 | cleared | 3.39 |
| Rừng | s3 | Pháp sư | 74 | 1 | 82 | 43 | 1 | cleared | 3.06 |
| Rừng | s1 | Phi Tiêu | 47 | 0 | 106 | 37 | 0 | cleared | 3.38 |
| Rừng | s2 | Phi Tiêu | 71 | 0 | 91 | 32 | 2 | cleared | 2.99 |
| Rừng | s3 | Phi Tiêu | 73 | 0 | 90 | 43 | 3 | cleared | 3.3 |
| Rừng | s4 | Phi Tiêu | 51 | 0 | 115 | 31 | 1 | cleared | 3.08 |
| Rừng | s5 | Phi Tiêu | 63 | 0 | 32 | 35 | 0 | exit | 4.57 |
| Rừng | s6 | Phi Tiêu | 59 | 0 | 74 | 36 | 0 | cleared | 3.44 |
| Mỏ | s1 | Ống Phun | 210 | 0 | 66 | 15 | 2 | cleared | 2.36 |
| Mỏ | s2 | Ống Phun | 287 | 2 | 61 | 18 | 3 | exit | 3.25 |
| Mỏ | s3 | Ống Phun | 184 | 0 | 60 | 16 | 3 | exit | 2.87 |
| Mỏ | s1 | Vạc Thuốc | 250 | 1 | 70 | 15 | 3 | cleared | 2.97 |
| Mỏ | s2 | Vạc Thuốc | 251 | 1 | 77 | 15 | 3 | exit | 3.35 |
| Mỏ | s3 | Vạc Thuốc | 153 | 0 | 83 | 13 | 3 | exit | 3.12 |
| Mỏ | s1 | Bình Ném | 187 | 0 | 82 | 17 | 3 | cleared | 2.89 |
| Mỏ | s2 | Bình Ném | 246 | 2 | 77 | 20 | 3 | exit | 3.41 |
| Mỏ | s3 | Bình Ném | 191 | 1 | 62 | 16 | 3 | exit | 3.35 |
| Đầm | s1 | Ống Phun | 204 | 0 | 145 | 20 | 3 | cleared | 2.31 |
| Đầm | s2 | Ống Phun | 178 | 0 | 83 | 23 | 2 | cleared | 2.47 |
| Đầm | s3 | Ống Phun | 470 | 2 | 84 | 28 | 3 | exit | 3.17 |
| Đầm | s1 | Vạc Thuốc | 333 | 1 | 105 | 34 | 3 | cleared | 2.54 |
| Đầm | s2 | Vạc Thuốc | 187 | 0 | 91 | 28 | 3 | cleared | 2.68 |
| Đầm | s3 | Vạc Thuốc | 523 | 5 | 87 | 37 | 3 | exit | 3.1 |
| Đầm | s1 | Bình Ném | 267 | 1 | 118 | 33 | 3 | cleared | 2.45 |
| Đầm | s2 | Bình Ném | 184 | 0 | 85 | 41 | 3 | cleared | 2.34 |
| Đầm | s3 | Bình Ném | 506 | 3 | 81 | 41 | 3 | exit | 2.82 |
| Đầm | s1 | Xạ thủ | 219 | 1 | 161 | 27 | 3 | cleared | 2.49 |
| Đầm | s2 | Xạ thủ | 173 | 0 | 97 | 30 | 3 | cleared | 2.4 |
| Đầm | s3 | Xạ thủ | 463 | 3 | 101 | 29 | 3 | exit | 3.2 |
| Thành | s1 | Ống Phun | 466 | 0 | 92 | 18 | 3 | exit | 3.59 |
| Thành | s2 | Ống Phun | 631 | 4 | 98 | 24 | 3 | exit | 3.33 |
| Thành | s3 | Ống Phun | 446 | 3 | 107 | 27 | 3 | exit | 3.15 |
| Thành | s1 | Vạc Thuốc | 423 | 0 | 105 | 23 | 1 | exit | 4.05 |
| Thành | s2 | Vạc Thuốc | 502 | 1 | 129 | 32 | 3 | exit | 3.51 |
| Thành | s3 | Vạc Thuốc | 346 | 0 | 154 | 25 | 3 | exit | 3.29 |
| Thành | s1 | Bình Ném | 431 | 0 | 98 | 19 | 3 | exit | 3.43 |
| Thành | s2 | Bình Ném | 566 | 2 | 108 | 21 | 3 | exit | 3.4 |
| Thành | s3 | Bình Ném | 402 | 2 | 126 | 19 | 3 | exit | 2.86 |
| Nhật Nguyệt | s1 | Ống Phun | 404 | 0 | 105 | 20 | 1 | exit | 3.04 |
| Nhật Nguyệt | s2 | Ống Phun | 481 | 0 | 112 | 21 | 3 | exit | 2.97 |
| Nhật Nguyệt | s3 | Ống Phun | 588 | 1 | 168 | 22 | 3 | exit | 2.75 |
| Nhật Nguyệt | s1 | Vạc Thuốc | 469 | 1 | 108 | 29 | 3 | exit | 3.03 |
| Nhật Nguyệt | s2 | Vạc Thuốc | 515 | 0 | 118 | 26 | 3 | exit | 3.14 |
| Nhật Nguyệt | s3 | Vạc Thuốc | 693 | 3 | 171 | 32 | 3 | exit | 2.82 |
| Nhật Nguyệt | s1 | Bình Ném | 432 | 0 | 101 | 27 | 3 | exit | 2.68 |
| Nhật Nguyệt | s2 | Bình Ném | 478 | 0 | 116 | 25 | 3 | exit | 2.89 |
| Nhật Nguyệt | s3 | Bình Ném | 725 | 1 | 146 | 30 | 3 | exit | 2.8 |

## Cách chạy lại
Chép `k815/harness.ts.txt` thành `src/zzH815.test.ts`, đổi `OUT`, rồi `TI_CELLS=forest:cauldron:1,... npx vitest run src/zzH815.test.ts --maxWorkers=1`. Thêm `TI_NOINTRO=1` để đo bản bỏ chiêu (kết quả ghi riêng vào `res0/`). Bảng: `k815/tb.py.txt` (nạp `an.py.txt`).

## Lịch sử
- v1.00 · 2027-01-01 · tạo: 63 lượt đo (45 Dược Sĩ + 18 Sát Thủ Rừng), thêm 6 lượt kiểm trôi, 3 lượt đo bù Vạc Rừng, 18 lượt đối chiếu không nhập môn · (Tester) Tiara
