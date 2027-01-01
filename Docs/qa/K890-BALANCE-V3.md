# K890 · Đo cân bằng vòng 3: Dược Sĩ và Sát Thủ, seed mới (PD-807, PD-809)
Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1) · thẻ K-251231-890

Mã đo: `origin/rc/0.9.9` @0ef69b5f (`shuriken.damageMul` 0,42 · `dagger` 0,60 · `claw` 1,20 · `cauldron` 1,70, tầm 160). Thước: `NGUONG-DO-NGHE-AN.md` v1.01 mục 3b, PD-661, PD-803 (dps ≤ 100 %), PD-807, PD-809 (`origin/docs/us-093`). Mô phỏng headless tất định, giờ theo game.

## Kết luận
- **Dược Sĩ: Đạt** cả ba vũ khí theo thước S và theo cách cũ A.
- **Sát Thủ: Không đạt.** Song Đao đạt (S). Hai vũ khí trượt:
  - **Phi Tiêu** (ô trượt nặng nhất): dps 110,4 % Pháp sư (trần 100 %, vượt 10,4 điểm; khoảng 90 % là 107–114 nên không phải nhiễu); dps Mỏ 136 % (trần vùng 125 %, vượt 11 điểm).
  - **Móng Vuốt:** N5 ở Thành, trung vị hạ 4 (trần 3, vượt 1); ba seed hạ 1 · 4 · 5.
- N2 đạt ở mọi lượt (hạ nhiều nhất 5, trần 6). N1: hai lượt hết 900 s, đều là nghề cũ (Xạ thủ, Hộ vệ, Mỏ s8); thêm s10–s12 cả 6 lượt qua, nên **Đạt\*** (1/6).
- Việc mở nghề ở 1.0.0 (PD-730) do PO quyết; báo cáo này không đổi thước, không đổi số.

## Từng vũ khí, hai thước
S = tổng 5 vùng (dùng để chấm, kèm trần từng vùng: giờ ≤ +50 %, dps ≤ 125 %). A = giữa mọi lượt (tham khảo, không có trần vùng). Giờ so đối chứng Pháp sư + Xạ thủ; dps so Pháp sư. N1, N2, N5, N4 (≤ +20 % nghề, ≤ +30 % vũ khí), B-D (≤ 70 %) và sàn Dược Sĩ 60 % đã tính vào cột kết luận. Khoảng 90 %: lấy lại mẫu 4 000 lần trên 3 seed mỗi vùng. Ba nghề cũ chỉ ghi nhận, không áp lời Harry.

| Vũ khí | S giờ (±25 %) | S dps % Pháp sư (khoảng 90 %) | **Thước S (chấm)** | A giờ | A dps | Cách cũ A (tham khảo) |
|---|---|---|---|---|---|---|
| Vạc Thuốc | +3,0 % | 89,8 % (86–94) | Đạt | +11,5 % | 90,6 % | Đạt |
| Bình Ném | +12,6 % | 72,9 % (67–79) | Đạt | +21,5 % | 72,2 % | Đạt |
| Ống Phun | +16,0 % | 68,8 % (66–72) | Đạt | +24,9 % | 68,4 % | Đạt |
| **Cả Dược Sĩ** | +10,5 % | 76,7 % (73–80) | Đạt | +12,5 % | 75,4 % | Đạt |
| Song Đao | -5,9 % | 90,8 % (87–95) | Đạt | -19,6 % | 106,7 % | **Không đạt**: lời Harry 106,7 % > 100 |
| Phi Tiêu | -19,4 % | 110,4 % (107–114) | **Không đạt**: lời Harry 110,4 % > 100; dps Mỏ 136 % > 125 | -17,7 % | 106,6 % | **Không đạt**: lời Harry 106,6 % > 100 |
| Móng Vuốt | +5,5 % | 96,9 % (92–102) | **Không đạt**: N5 Thành | -4,2 % | 108,7 % | **Không đạt**: lời Harry 108,7 % > 100; N5 Thành |
| **Cả Sát Thủ** | -6,6 % | 98,7 % (95–102) | **Không đạt**: Phi Tiêu dps Mỏ 136 % > 125; N5 Móng Vuốt Thành | -14,8 % | 106,7 % | **Không đạt**: lời Harry 106,7 % > 100; N5 Móng Vuốt Thành |
| Pháp sư | -9,8 % | 100,0 % (100–100) | Đạt | -10,2 % | 100,0 % | Đạt |
| Xạ thủ | +9,8 % | 84,4 % (71–102) | Đạt* | +12,8 % | 90,2 % | Đạt* |
| Hộ vệ kiếm | +18,2 % | 78,6 % (67–93) | Đạt* | +9,9 % | 91,9 % | Đạt* |

Ghi chú: cả Sát Thủ theo S là 98,7 % (95–102), lấy lại mẫu thì 26 % trường hợp vượt 100 %, nên không phân định được. Kết luận «Không đạt» của nghề đến từ hai vũ khí.

## Theo vùng (ô: giờ so đối chứng cùng vùng / dps % Pháp sư cùng vùng / trung vị số hạ)
In đậm = vượt trần vùng hoặc N5.

| Vũ khí | Rừng | Mỏ | Đầm | Thành | Nhật Nguyệt | N1 | N2 (max, ≤ 6) | Chiêu + độc cao nhất |
|---|---|---|---|---|---|---|---|---|
| Vạc Thuốc | +15 % / 86 % / 0 | -32 % / 100 % / 1 | +13 % / 87 % / 3 | +11 % / 92 % / 0 | +8 % / 90 % / 1 | Đạt | 3 | 33 % |
| Bình Ném | +22 % / 76 % / 0 | -34 % / 84 % / 1 | +29 % / 66 % / 0 | +21 % / 78 % / 1 | +20 % / 72 % / 1 | Đạt | 4 | 41 % |
| Ống Phun | +7 % / 77 % / 0 | -16 % / 69 % / 2 | +20 % / 69 % / 3 | +48 % / 66 % / 3 | +7 % / 74 % / 0 | Đạt | 3 | 31 % |
| Song Đao | -8 % / 108 % / 0 | -18 % / 76 % / 1.5 | -21 % / 113 % / 0 | +20 % / 82 % / 2 | -9 % / 97 % / 0 | Đạt | 3 | 34 % |
| Phi Tiêu | -2 % / 108 % / 0 | **-49 % / 136 % / 0** | -19 % / 112 % / 0 | -8 % / 109 % / 0 | -14 % / 109 % / 0 | Đạt | 1 | 55 % |
| Móng Vuốt | +14 % / 100 % / 0 | -8 % / 77 % / 2 | -2 % / 111 % / 1 | **+27 % / 90 % / 4** | +0 % / 108 % / 0 | Đạt | 5 | 65 % |
| Pháp sư | -3 % / 100 % / 0 | -43 % / 100 % / 0 | -9 % / 100 % / 0 | +0 % / 100 % / 0 | +1 % / 100 % / 0 | Đạt | 1 | 51 % |
| Xạ thủ | +3 % / 101 % / 0 | +43 % / 39 % / 0 | +9 % / 85 % / 3 | 0 % / 100 % / 0 | -1 % / 107 % / 1 | Đạt* | 3 | 46 % |
| Hộ vệ kiếm | +28 % / 67 % / 0 | +47 % / 32 % / 0 | -1 % / 97 % / 0 | +18 % / 90 % / 0 | +14 % / 91 % / 0 | Đạt* | 0 | 41 % |

## Cần PO biết: đối chứng ở Mỏ bị một lượt hết giờ kéo lệch
Xạ thủ Mỏ s8 hết 900 s (15/32 quái, 0 lần hạ). Hộ vệ cùng seed cũng vậy, trong khi Pháp sư xong ở 183 s. Lượt này nằm trong đối chứng, làm giờ đối chứng Mỏ thành 288 s. **Đoán, chưa kiểm:** bot đi vòng trên bản đồ đó (đứng yên lâu nhất chỉ 1,5 s nên không phải kẹt tường).

| Cách tính đối chứng giờ | Đối chứng Mỏ | Ống Phun S | Móng Vuốt Mỏ | Đổi kết luận nghề ẩn? |
|---|---|---|---|---|
| **Đúng thước: s7–s9** (đã dùng để chấm) | 288 s | +16,0 % | -8 % | — |
| Xạ thủ Mỏ gộp 6 seed s7–s12 | 234 s | +20,1 % | +13 % | Không |
| Bỏ lượt hết giờ (thước không cho, chỉ thử độ nhạy) | 166 s | **+25,7 %** (> 25) | **+60 %** (> 50) | **Có:** Ống Phun trượt N3; Móng Vuốt thêm trượt trần giờ |

Phi Tiêu trượt ở cả ba cách (dps không dùng giờ đối chứng).

## Kiểm trôi (2 lượt, seed cũ, chạy trước)
| Lượt | t (ms) | hạ | sát thương | dps | So K881 |
|---|---|---|---|---|---|
| Pháp sư Rừng s1 | 44 650 | 0 | 4 213 | 94,356 | trùng khít (cả K776) |
| Song Đao Mỏ s1 | 269 283 | 2 | 16 803 | 62,399 | trùng khít |

## Cách đo và giới hạn
- 137 lượt = 135 (9 vũ khí × 5 vùng × s7–s9) + 2 kiểm trôi; thêm 6 lượt s10–s12 (Xạ thủ, Hộ vệ Mỏ). CSV 143 dòng.
- Bài đo: harness K-881 (gốc K-776), thêm Hộ vệ kiếm (đồ tham chiếu có khiên, `hasShield` bật, chỉ số khớp `referenceHeroStats`) và ghi CSV từng lượt. Không sửa mã game, tệp bài đo không commit vào nhánh mã.
- Tối đa 2 tiến trình, `nice 10`, máy tải khoảng 60 (kế hoạch cũ ghi < 40; số tính theo giờ game, kiểm trôi trùng).
- Dòng Nhật Nguyệt chạm trần lệnh 28 phút một lần; phần còn lại chạy tiếp, lượt đã xong không chạy lại.
- Bot không thay người chơi: Sát Thủ chỉ bấm K (chiêu Gió, Liên Hoàn không có số thực chiến); không trùm, pet, lên cấp giữa màn. Hộ vệ: bot không chủ động đỡ khiên theo tình huống.
- **Chưa chạy (TBD · PIC Helen · ngoài 137 lượt của thẻ):** probe tĩnh cho chiêu bot không bấm và cờ vàng > ×2,0 (PD-661 mục 1, 4); ô Chromium mỗi vũ khí đổi số (PD-805).
- Ngoài phạm vi: Người Gọi Thú (K-251231-997), trùm với `creepLive` (K-260101-07).

## Từng lượt (s7 · s8 · s9)
| Vũ khí | Vùng | Giờ s7·s8·s9 (s) | dps s7·s8·s9 | Số hạ |
|---|---|---|---|---|
| Vạc Thuốc | Rừng | 71 · 53 · 98 | 20 · 52 · 43 | 0 · 0 · 0 |
| Vạc Thuốc | Mỏ | 206 · 259 · 122 | 73 · 78 · 99 | 1 · 1 · 0 |
| Vạc Thuốc | Đầm | 319 · 475 · 402 | 142 · 97 · 112 | 1 · 3 · 3 |
| Vạc Thuốc | Thành | 405 · 413 · 508 | 114 · 160 · 148 | 0 · 0 · 1 |
| Vạc Thuốc | Nhật Nguyệt | 543 · 542 · 489 | 170 · 156 · 160 | 1 · 1 · 0 |
| Bình Ném | Rừng | 57 · 51 · 127 | 23 · 47 · 32 | 0 · 0 · 1 |
| Bình Ném | Mỏ | 225 · 217 · 130 | 53 · 74 · 83 | 1 · 1 · 0 |
| Bình Ném | Đầm | 560 · 437 · 371 | 73 · 94 · 100 | 4 · 0 · 0 |
| Bình Ném | Thành | 475 · 456 · 513 | 90 · 132 · 136 | 1 · 1 · 1 |
| Bình Ném | Nhật Nguyệt | 553 · 642 · 550 | 139 · 124 · 127 | 1 · 2 · 1 |
| Ống Phun | Rừng | 56 · 51 · 99 | 22 · 44 · 36 | 0 · 0 · 0 |
| Ống Phun | Mỏ | 299 · 256 · 173 | 48 · 64 · 57 | 3 · 2 · 1 |
| Ống Phun | Đầm | 450 · 467 · 350 | 88 · 85 · 99 | 3 · 3 · 1 |
| Ống Phun | Thành | 595 · 589 · 580 | 81 · 104 · 117 | 3 · 3 · 3 |
| Ống Phun | Nhật Nguyệt | 510 · 502 · 550 | 145 · 142 · 116 | 0 · 0 · 1 |
| Song Đao | Rừng | 49 · 44 · 84 | 30 · 60 · 52 | 0 · 0 · 0 |
| Song Đao | Mỏ | 232 · 290 · 191 | 56 · 65 · 63 | 1 · 3 · 0 |
| Song Đao | Đầm | 258 · 307 · 278 | 168 · 133 · 144 | 1 · 0 · 0 |
| Song Đao | Thành | 439 · 434 · 558 | 101 · 142 · 132 | 2 · 1 · 3 |
| Song Đao | Nhật Nguyệt | 506 · 403 · 411 | 158 · 195 · 174 | 1 · 0 · 0 |
| Phi Tiêu | Rừng | 63 · 41 · 85 | 25 · 66 · 56 | 0 · 0 · 0 |
| Phi Tiêu | Mỏ | 140 · 177 · 121 | 112 · 113 · 101 | 0 · 0 · 0 |
| Phi Tiêu | Đầm | 261 · 306 · 296 | 173 · 132 · 136 | 1 · 0 · 0 |
| Phi Tiêu | Thành | 370 · 349 · 374 | 123 · 190 · 188 | 0 · 0 · 0 |
| Phi Tiêu | Nhật Nguyệt | 444 · 388 · 422 | 198 · 216 · 174 | 1 · 0 · 0 |
| Móng Vuốt | Rừng | 66 · 53 · 100 | 25 · 58 · 49 | 0 · 0 · 0 |
| Móng Vuốt | Mỏ | 230 · 315 · 250 | 68 · 67 · 50 | 2 · 3 · 1 |
| Móng Vuốt | Đầm | 373 · 345 · 317 | 139 · 153 · 143 | 2 · 1 · 1 |
| Móng Vuốt | Thành | 430 · 502 · 584 | 110 · 164 · 135 | 1 · 4 · 5 |
| Móng Vuốt | Nhật Nguyệt | 488 · 485 · 487 | 207 · 199 · 179 | 0 · 0 · 0 |
| Pháp sư | Rừng | 52 · 46 · 89 | 26 · 61 · 46 | 0 · 0 · 0 |
| Pháp sư | Mỏ | 186 · 184 · 121 | 63 · 92 · 90 | 0 · 0 · 0 |
| Pháp sư | Đầm | 276 · 361 · 323 | 157 · 114 · 126 | 0 · 0 · 0 |
| Pháp sư | Thành | 380 · 360 · 456 | 124 · 181 · 155 | 0 · 0 · 1 |
| Pháp sư | Nhật Nguyệt | 490 · 454 · 518 | 191 · 198 · 154 | 0 · 0 · 1 |
| Xạ thủ | Rừng | 50 · 56 · 92 | 31 · 51 · 48 | 0 · 0 · 0 |
| Xạ thủ | Mỏ | 190 · 900 · 148 | 75 · 12 · 93 | 0 · 0 · 1 |
| Xạ thủ | Đầm | 408 · 406 · 346 | 112 · 109 · 114 | 3 · 3 · 1 |
| Xạ thủ | Thành | 367 · 416 · 408 | 123 · 159 · 174 | 0 · 1 · 0 |
| Xạ thủ | Nhật Nguyệt | 485 · 515 · 447 | 200 · 193 · 183 | 1 · 1 · 0 |
| Hộ vệ kiếm | Rừng | 61 · 65 · 120 | 21 · 36 · 30 | 0 · 0 · 0 |
| Hộ vệ kiếm | Mỏ | 220 · 900 · 149 | 61 · 10 · 71 | 0 · 0 · 0 |
| Hộ vệ kiếm | Đầm | 311 · 396 · 347 | 152 · 114 · 118 | 0 · 0 · 0 |
| Hộ vệ kiếm | Thành | 434 · 472 · 501 | 106 · 148 · 154 | 0 · 0 · 0 |
| Hộ vệ kiếm | Nhật Nguyệt | 567 · 545 · 543 | 167 · 167 · 158 | 0 · 0 · 0 |

Dữ liệu: `Docs/qa/k890/` (`k890.csv`, `sim-runs.jsonl`, `harness.ts.txt`, `batch.sh.txt`, `an890.py.txt`, `sens.py.txt`).

## Lịch sử
- v1.00 · 2027-01-01 · tạo: vòng 3, 137 lượt + 6 lượt thêm @0ef69b5f · (Tester) Helen
