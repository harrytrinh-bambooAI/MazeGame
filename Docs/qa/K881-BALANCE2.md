# K881 · Đo cân bằng vòng 2: Vạc Thuốc và Sát Thủ sau PD-802 / PD-803
Phiên bản: v1.00 · 2027-01-01 · (Tester) Tiara (QT-3) · thẻ K-251231-881

Mã đo: `origin/fix/class-balance2-098` @64386f96 (số mới 1860f40b, nền rc/0.9.8 36e41a55). Thước: `NGUONG-DO-NGHE-AN.md` v1.00, PD-804 (gộp mọi lượt như K776), PD-803, BALANCE v1.02 mục 8.6. Mô phỏng headless.

## Kết luận
- **Vạc Thuốc: CHƯA ĐẠT N3** (+49,7 %, trần +25 %). N1, N2, N5 đạt; dps 86 % Pháp sư (không phải trả `damageMul` về 1,55 theo PD-802).
- **Sát Thủ: CHƯA ĐẠT «Pháp sư trội nhất».** Trung vị dps cả nghề 112,6 %; dao 112,4, Phi Tiêu 120,7, Vuốt 112,9 %. N3: Song Đao +34 % và Vuốt +31 % không đạt; Phi Tiêu −3 % đạt.
- **Kết luận dps của Dao, Vuốt phụ thuộc cách gộp.** Theo vùng (tham khảo) Dao 95 %, Vuốt 93 %, dưới 100 %. **Chỉ Phi Tiêu vượt theo mọi cách** (104–121 % tuỳ cách gộp; theo vùng 104–130 %, cả 5 vùng).
- N1, N2, N5 đạt ở mọi ô. Vuốt không làm bé bị hạ quá trần (tối đa 4), nên chưa tới điều kiện nâng 1,35 của PD-803.

## Ngưỡng (chấm theo cách gộp cũ, s1–s3, đối chứng K776 231 s, Pháp sư dps 109,1)
| Ngưỡng | Đạt khi | Vạc trước → sau | Dao | Phi Tiêu | Vuốt | Cả Sát Thủ |
|---|---|---|---|---|---|---|
| N1 không kẹt | 0 lượt | Đạt → **Đạt** | **Đạt** | **Đạt** | **Đạt** | **Đạt** |
| N2 hạ tối đa | ≤ 6 | 5 → 2 **Đạt** | 4 **Đạt** | 1 **Đạt** | 4 **Đạt** | 4 **Đạt** |
| N3 giờ | ±25 % | +44 → **+49,7 % Không** | +13 → **+34 % Không** | −20 → −3 % **Đạt** | +18 → **+31 % Không** | +13 → +18 % **Đạt** |
| dps % Pháp sư (N4: nghề ≤ +20, vũ khí ≤ +30) | sàn 60 | 83 → 86 % **Đạt** | 109 → 112 % Đạt N4 | 124 → 121 % Đạt N4 | 124 → 113 % Đạt N4 | 118 → 113 % Đạt N4 |
| Lời Harry: dps ≤ 100 % | ≤ 100 | **Đạt** | **Không** | **Không** | **Không** | **Không** |
| Chiêu + độc mỗi lượt | ≤ 70 % | tối đa 31 % **Đạt** | 32 % **Đạt** | 45 % **Đạt** | 60 % **Đạt** | **Đạt** |
| N5 trung vị hạ theo ô | ≤ 3 (NN ≤ 4) | **Đạt** | **Đạt** | **Đạt** | **Đạt** | **Đạt** |

«Trước» của Vạc: K815 (cùng công cụ). «Trước» của Sát Thủ: K634 (Chromium, 0.9.6, số đã công bố, đối chứng K610), nên so trước / sau của Sát Thủ chỉ là xấp xỉ.
Cả Dược Sĩ (Bình, Ống dùng lại K815 + Vạc mới): giờ +24,1 % (Đạt, sát biên), dps 84 %, chiêu + độc ≤ 41 %. Bình +15 %, Ống +24,1 % không đổi.

## Tham khảo (KHÔNG dùng để chấm)
| Cách nhìn | Vạc | Dao | Phi Tiêu | Vuốt | Cả Sát Thủ |
|---|---|---|---|---|---|
| Giờ, trung vị tỉ lệ theo vùng (cách C) | +14 % | −3 % | −6 % | +18 % | +2 % |
| Giờ, gộp cả Rừng s4–s6 (54 lượt) | — | −8 % | −21 % | −1 % | −9 % |
| dps, trung vị tỉ lệ theo ô | 86 % | 95 % | 120 % | 93 % | 104 % |
| dps, so cặp cùng vùng cùng seed | 91 % | 96 % | 113 % | 91 % | 104 % |
| dps, gộp 54 lượt | — | 97 % | 104 % | 95 % | 103 % |

Gộp 54 lượt nghiêng về Rừng (đối chứng Mỏ..Nhật Nguyệt chỉ có s1–s3), nên tôi không dùng để chấm.

## AC của S98-36
| AC | Kết | Bằng chứng |
|---|---|---|
| AC-CB-1 | **Đạt** | So `combat.json` với 36e41a55: đúng 5 khoá đổi (`cauldron.range` 160, `cauldron.damageMul` 1,70, `dagger` 0,60, `ranged.shuriken` 0,52, `claw` 1,20) |
| AC-CB-2 | **Đạt** (trong phạm vi đã chạy) | `vitest` golden, alchemistBasic, armorParity, bitparity: 125 đạt, 3 bỏ qua. Bình Mỏ, Ống Mỏ trùng khít K815. Không chạy toàn bộ suite |
| AC-CB-3 | **Đạt** (báo cáo đủ 73 lượt, đủ ngưỡng) | Bảng ngưỡng trên. Không ngưỡng nào ở mức Đạt* |
| AC-CB-4 | Vạc **Đạt**; Sát Thủ **Không đạt** | 86 %; 112,4 / 120,7 / 112,9 % |

## Bảng trước → sau theo vũ khí × vùng (s1–s3; dps và giờ so đối chứng cùng vùng, tham khảo)
| Vũ khí | Vùng | dps % Pháp sư | Giờ (s) | Giờ so đối chứng | Số hạ | N1·N2·N5 | Ghi chú sau đổi | Nguồn «trước» |
|---|---|---|---|---|---|---|---|---|
| Vạc Thuốc | Rừng | 63 → 76 % | 111 → 100 | +48 → +34 % | 1 · 1 · 2 → 0 · 0 · 1 | Đạt | giờ ngoài ±25 % | K815 |
| Vạc Thuốc | Mỏ | 88 → 95 % | 250 → 195 | +41 → +11 % | 1 · 1 · 0 → 0 · 0 · 0 | Đạt | — | K815 |
| Vạc Thuốc | Đầm | 83 → 86 % | 333 → 369 | +60 → +77 % | 1 · 0 · 5 → 1 · 0 · 1 | Đạt | giờ ngoài ±25 % | K815 |
| Vạc Thuốc | Thành | 93 → 97 % | 423 → 423 | +9 → +9 % | 0 · 1 · 0 → 0 · 1 · 1 | Đạt | — | K815 |
| Vạc Thuốc | Nhật Nguyệt | 80 → 86 % | 515 → 493 | +20 → +14 % | 1 · 0 · 3 → 0 · 0 · 2 | Đạt | — | K815 |
| Song Đao | Rừng | 99 → 104 % | 75 → 73 | +1 → -3 % | 0 · 0 · 0 → 0 · 0 · 0 (s4–s6: 0 · 0 · 0) | Đạt | dps > 100 % | K815 |
| Song Đao | Mỏ | 87 → 71 % | 231 → 269 | +31 → +52 % | 1 · 1 · 0 → 2 · 2 · 0 | Đạt | giờ ngoài ±25 % | K634 |
| Song Đao | Đầm | 130 → 122 % | 168 → 157 | -18 → -24 % | 0 · 0 · 0 → 0 · 0 · 0 | Đạt | dps > 100 % | K634 |
| Song Đao | Thành | 98 → 89 % | 351 → 402 | -9 → +3 % | 0 · 1 · 0 → 0 · 4 · 1 | Đạt | — | K634 |
| Song Đao | Nhật Nguyệt | 104 → 95 % | 395 → 398 | -9 → -7 % | 0 · 0 · 0 → 0 · 0 · 0 | Đạt | — | K634 |
| Phi Tiêu | Rừng | 111 → 104 % | 71 → 73 | -5 → -3 % | 0 · 0 · 0 → 0 · 0 · 0 (s4–s6: 0 · 0 · 0) | Đạt | dps > 100 % | K815 |
| Phi Tiêu | Mỏ | 128 → 120 % | 158 → 165 | -10 → -6 % | 0 · 0 · 0 → 0 · 0 · 0 | Đạt | dps > 100 % | K634 |
| Phi Tiêu | Đầm | 130 → 124 % | 149 → 224 | -27 → +8 % | 0 · 0 · 0 → 0 · 0 · 0 | Đạt | dps > 100 % | K634 |
| Phi Tiêu | Thành | 121 → 130 % | 311 → 337 | -19 → -13 % | 0 · 0 · 0 → 0 · 1 · 1 | Đạt | dps > 100 % | K634 |
| Phi Tiêu | Nhật Nguyệt | 123 → 109 % | 365 → 384 | -16 → -11 % | 0 · 0 · 0 → 0 · 0 · 0 | Đạt | dps > 100 % | K634 |
| Móng Vuốt | Rừng | 97 → 76 % | 93 → 104 | +25 → +40 % | 0 · 0 · 0 → 0 · 0 · 1 (s4–s6: 0 · 0 · 0) | Đạt | giờ ngoài ±25 % | K815 |
| Móng Vuốt | Mỏ | 109 → 88 % | 195 → 239 | +10 → +36 % | 0 · 2 · 1 → 1 · 3 · 1 | Đạt | giờ ngoài ±25 % | K634 |
| Móng Vuốt | Đầm | 121 → 117 % | 195 → 199 | -5 → -4 % | 1 · 0 · 0 → 0 · 0 · 2 | Đạt | dps > 100 % | K634 |
| Móng Vuốt | Thành | 100 → 93 % | 383 → 458 | -1 → +18 % | 0 · 1 · 1 → 0 · 4 · 1 | Đạt | — | K634 |
| Móng Vuốt | Nhật Nguyệt | 126 → 109 % | 432 → 471 | -0 → +9 % | 0 · 0 · 0 → 0 · 0 · 1 | Đạt | dps > 100 % | K634 |

## Ô / ngưỡng chưa đạt: vì sao
**Vạc, N3.**
- Đã kiểm: 4/5 vùng nhanh hơn hoặc bằng trước (Rừng +48 → +34, Mỏ +41 → +11, Nhật Nguyệt +20 → +14, Thành giữ +9). Tổng giờ 15 lượt giảm 5 %, so cặp giảm 4 %.
- Đã kiểm: số gộp tăng 44 → 49,7 % vì trung vị gộp là đúng một lượt (Thành s3, 346 s, trước là một lượt 333 s).
- Đã kiểm: Đầm xấu đi (+60 → +77 %). Vung hụt ở Đầm 34–38 %, Nhật Nguyệt 35–41 %; Rừng 12–19 %, Mỏ 0–7 %, Thành 4–10 % (trước đổi không đo tỉ lệ này).
- Đoán, chưa kiểm: bot bấm đánh khi quái cách ≤ 3 ô, xa hơn tầm 2,5 ô, nên một phần hụt là do công cụ đo.

**Dao, Vuốt, N3.**
- Đã kiểm: chậm nhất ở Mỏ (Dao +52, Vuốt +36 %), Rừng Vuốt +40 %; Đầm Dao nhanh hơn đối chứng (−24 %). Trung vị theo vùng nằm trong ±25 %.
- Đoán: số gộp cao do trung vị 15 lượt rơi vào lượt Thành / Nhật Nguyệt dài hơn mốc 231 s của đối chứng.

**Sát Thủ, dps > 100 %.**
- Đã kiểm: Phi Tiêu trên 100 % ở cả 5 vùng (cao nhất Thành 130, Đầm 124, Mỏ 120), gần như không bị hạ. Giảm `damageMul` 0,70 → 0,52 làm chậm hơn ở vài vùng nhưng dps vẫn cao.
- Đã kiểm: Dao và Vuốt chỉ vượt ở 2/5 vùng (Đầm; thêm Rừng với Dao, Nhật Nguyệt với Vuốt).
- Đoán: trung vị gộp so một lượt Sát Thủ với một lượt Pháp sư ở vùng khác nhau nên phóng to tỉ lệ.

**Gợi ý cho PO (không đề xuất số):** Phi Tiêu cần PD mới. Dao, Vuốt: chốt cách tính dps trước khi giảm thêm, vì giảm nữa sẽ làm N3 gộp xấu hơn.

## Cách đo, kiểm trôi, giới hạn
- 73 lượt: kiểm trôi 4 (Bình Mỏ s1, Ống Mỏ s1, Pháp sư Rừng s1, Xạ thủ Đầm s1) chạy trước, **trùng khít** (giờ, sát thương, máu mất, số hạ, số đòn); Vạc 15; Sát Thủ 45 + Rừng s4–s6 9. `OUT` mới (`ti881-tmp`).
- Không ngưỡng «mỗi lượt» nào bị vượt, nên không cần thêm seed.
- Tối đa 2 tiến trình, `nice 10`; máy tải 60–85 (kế hoạch ghi < 40). Mô phỏng tính theo thời gian game nên tải không đổi số (kiểm trôi trùng).
- **TBD · Chromium 1 ô mỗi vũ khí đổi (PD-805) · PIC Tiara, Jarvis xếp · lý do: máy tải > 40.**
- Bot chỉ bấm K; không boss, pet, lên cấp giữa màn. Tỉ lệ «chiêu» của Sát Thủ là cận trên (K815).

## Từng lượt (thô ở `k881/sim-runs.jsonl`)
| Nghề / vũ khí | Vùng | seed | t (s) | hạ | dps | chiêu + độc % | vung hụt % | kết thúc |
|---|---|---|---|---|---|---|---|---|
| Ống Phun | Mỏ | s1 | 210 | 0 | 66 | 15 | — | cleared |
| Vạc Thuốc | Rừng | s1 | 74 | 0 | 62 | 20 | 12 | cleared |
| Vạc Thuốc | Rừng | s2 | 103 | 0 | 53 | 22 | 13 | cleared |
| Vạc Thuốc | Rừng | s3 | 100 | 1 | 65 | 18 | 19 | cleared |
| Vạc Thuốc | Mỏ | s1 | 195 | 0 | 89 | 15 | 7 | cleared |
| Vạc Thuốc | Mỏ | s2 | 245 | 0 | 83 | 15 | 1 | exit |
| Vạc Thuốc | Mỏ | s3 | 147 | 0 | 83 | 12 | 0 | exit |
| Vạc Thuốc | Đầm | s1 | 369 | 1 | 94 | 29 | 38 | exit |
| Vạc Thuốc | Đầm | s2 | 189 | 0 | 91 | 24 | 34 | cleared |
| Vạc Thuốc | Đầm | s3 | 427 | 1 | 105 | 31 | 36 | exit |
| Vạc Thuốc | Thành | s1 | 423 | 0 | 107 | 24 | 4 | exit |
| Vạc Thuốc | Thành | s2 | 486 | 1 | 134 | 21 | 10 | exit |
| Vạc Thuốc | Thành | s3 | 346 | 1 | 151 | 23 | 7 | exit |
| Vạc Thuốc | Nhật Nguyệt | s1 | 410 | 0 | 117 | 18 | 40 | exit |
| Vạc Thuốc | Nhật Nguyệt | s2 | 493 | 0 | 128 | 25 | 35 | exit |
| Vạc Thuốc | Nhật Nguyệt | s3 | 732 | 2 | 162 | 26 | 41 | exit |
| Móng Vuốt | Rừng | s1 | 87 | 0 | 67 | 48 | — | cleared |
| Móng Vuốt | Rừng | s2 | 104 | 0 | 63 | 49 | — | cleared |
| Móng Vuốt | Rừng | s3 | 119 | 1 | 61 | 53 | — | cleared |
| Móng Vuốt | Rừng | s4 | 77 | 0 | 82 | 51 | — | cleared |
| Móng Vuốt | Rừng | s5 | 75 | 0 | 28 | 41 | — | exit |
| Móng Vuốt | Rừng | s6 | 80 | 0 | 64 | 48 | — | cleared |
| Móng Vuốt | Mỏ | s1 | 239 | 1 | 84 | 32 | — | exit |
| Móng Vuốt | Mỏ | s2 | 302 | 3 | 77 | 36 | — | exit |
| Móng Vuốt | Mỏ | s3 | 221 | 1 | 71 | 43 | — | exit |
| Móng Vuốt | Đầm | s1 | 199 | 0 | 190 | 56 | — | cleared |
| Móng Vuốt | Đầm | s2 | 147 | 0 | 128 | 46 | — | cleared |
| Móng Vuốt | Đầm | s3 | 398 | 2 | 123 | 60 | — | exit |
| Móng Vuốt | Thành | s1 | 396 | 0 | 128 | 39 | — | exit |
| Móng Vuốt | Thành | s2 | 591 | 4 | 123 | 42 | — | exit |
| Móng Vuốt | Thành | s3 | 458 | 1 | 129 | 43 | — | exit |
| Móng Vuốt | Nhật Nguyệt | s1 | 369 | 0 | 162 | 25 | — | exit |
| Móng Vuốt | Nhật Nguyệt | s2 | 471 | 0 | 156 | 26 | — | exit |
| Móng Vuốt | Nhật Nguyệt | s3 | 688 | 1 | 196 | 23 | — | exit |
| Song Đao | Rừng | s1 | 53 | 0 | 91 | 30 | — | cleared |
| Song Đao | Rừng | s2 | 94 | 0 | 60 | 24 | — | exit |
| Song Đao | Rừng | s3 | 73 | 0 | 85 | 23 | — | cleared |
| Song Đao | Rừng | s4 | 56 | 0 | 95 | 20 | — | cleared |
| Song Đao | Rừng | s5 | 69 | 0 | 27 | 19 | — | exit |
| Song Đao | Rừng | s6 | 72 | 0 | 58 | 17 | — | cleared |
| Song Đao | Mỏ | s1 | 269 | 2 | 62 | 0 | — | exit |
| Song Đao | Mỏ | s2 | 354 | 2 | 57 | 0 | — | exit |
| Song Đao | Mỏ | s3 | 151 | 0 | 86 | 0 | — | exit |
| Song Đao | Đầm | s1 | 157 | 0 | 214 | 31 | — | cleared |
| Song Đao | Đầm | s2 | 137 | 0 | 123 | 27 | — | cleared |
| Song Đao | Đầm | s3 | 311 | 0 | 133 | 32 | — | exit |
| Song Đao | Thành | s1 | 359 | 0 | 116 | 12 | — | exit |
| Song Đao | Thành | s2 | 548 | 4 | 123 | 13 | — | exit |
| Song Đao | Thành | s3 | 402 | 1 | 127 | 13 | — | exit |
| Song Đao | Nhật Nguyệt | s1 | 337 | 0 | 141 | 0 | — | exit |
| Song Đao | Nhật Nguyệt | s2 | 398 | 0 | 141 | 0 | — | exit |
| Song Đao | Nhật Nguyệt | s3 | 571 | 0 | 193 | 0 | — | exit |
| Bình Ném | Mỏ | s1 | 187 | 0 | 82 | 17 | — | cleared |
| Pháp sư | Rừng | s1 | 45 | 0 | 94 | 36 | — | cleared |
| Xạ thủ | Đầm | s1 | 219 | 1 | 161 | 27 | — | cleared |
| Phi Tiêu | Rừng | s1 | 53 | 0 | 93 | 41 | — | cleared |
| Phi Tiêu | Rừng | s2 | 73 | 0 | 83 | 32 | — | cleared |
| Phi Tiêu | Rừng | s3 | 80 | 0 | 86 | 45 | — | cleared |
| Phi Tiêu | Rừng | s4 | 55 | 0 | 109 | 39 | — | cleared |
| Phi Tiêu | Rừng | s5 | 66 | 0 | 31 | 38 | — | exit |
| Phi Tiêu | Rừng | s6 | 63 | 0 | 70 | 34 | — | cleared |
| Phi Tiêu | Mỏ | s1 | 165 | 0 | 105 | 36 | — | exit |
| Phi Tiêu | Mỏ | s2 | 200 | 0 | 105 | 32 | — | exit |
| Phi Tiêu | Mỏ | s3 | 139 | 0 | 99 | 33 | — | exit |
| Phi Tiêu | Đầm | s1 | 224 | 0 | 154 | 37 | — | cleared |
| Phi Tiêu | Đầm | s2 | 145 | 0 | 119 | 36 | — | cleared |
| Phi Tiêu | Đầm | s3 | 312 | 0 | 135 | 34 | — | exit |
| Phi Tiêu | Thành | s1 | 337 | 0 | 132 | 36 | — | exit |
| Phi Tiêu | Thành | s2 | 373 | 1 | 180 | 34 | — | exit |
| Phi Tiêu | Thành | s3 | 274 | 1 | 181 | 35 | — | exit |
| Phi Tiêu | Nhật Nguyệt | s1 | 315 | 0 | 152 | 22 | — | exit |
| Phi Tiêu | Nhật Nguyệt | s2 | 384 | 0 | 161 | 26 | — | exit |
| Phi Tiêu | Nhật Nguyệt | s3 | 495 | 0 | 225 | 25 | — | exit |

## Lịch sử
- v1.00 · 2027-01-01 · tạo: vòng 2, 73 lượt @64386f96 · (Tester) Tiara
