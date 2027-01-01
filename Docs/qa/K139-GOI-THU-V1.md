# K139 · Đo cân bằng Người Gọi Thú vòng 1 và Gấu Rêu (K-260101-07)
Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1) · thẻ K-260101-139

Mã đo: `origin/rc/1.0.0` @3771b182 (Xạ Thủ đánh Gấu Rêu đo thêm trên `v0.9.6`). Thước: `BALANCE-100-GOI-THU.md` v1.02, PD-956..964 (`origin/docs/us-093` @7407f1d6; đã fetch lại tới 32416346, ngưỡng không đổi). Mọi số ngưỡng là [TẠM]. Mô phỏng headless tất định, giờ theo game.

## Kết luận
- **Người Gọi Thú đạt cả 7 tiêu chí chặn mở** (N1, N2, N4, trần vùng, T2b, T3a, T3b), cả Còi, Trượng, Roi. Bốn số ghi nhận (T1, T2a, N3, N5) cũng đạt, kể cả theo ngưỡng N5 cũ. Không ô nào cần thêm seed nhiễu.
- **Sát ngưỡng nhất:** T2b kẹt 1/15 (trần 1/15): Còi, Đầm, tắt thú, s7 bị hạ 8 lần (`maxDowns`). T1 của Roi 18,3 % (sàn 15 %).
- **Gấu Rêu (PD-870, không thuộc 7 tiêu chí trên):** tổ 1 đạt cả bốn bộ. Tổ 3 **Roi không đạt** (thắng 1/6, trùm còn 33–44 % máu khi hết 8 phút). Còi tổ 3 thắng 5/6 nhưng lượt thua có bé bị hạ 8 lần (trần 6).
- **Chưa đo:** ô Chromium mỗi vũ khí (PD-958): TBD, brief để ngoài phạm vi.
- Kiểm trôi: 4/4 dòng đối chứng (Pháp Sư Rừng s1, Song Đao Mỏ s1, Xạ Thủ Rừng s7, Hộ Vệ Mỏ s7) trùng mọi cột với `k890.csv`, nên dùng lại đối chứng K890 s7–s9.

## Đếm lượt: đủ 146
45 chính + 2 kiểm trôi + 15 T2b + 15 T3a + 9 T3b + 48 Gấu Rêu + 12 Xạ Thủ `v0.9.6` = 146. Thêm ngoài số đếm (chẩn đoán): 2 dòng kiểm trôi, 48 + 12 lượt Gấu Rêu không bình máu, 9 lượt T3b kiểu «quay lại trùm».

## Từng vũ khí
S = tổng 5 vùng, trung bình s7–s9. Giờ so Pháp Sư + Xạ Thủ; dps so Pháp Sư.

| Vũ khí | N1 kẹt | N2 hạ nhiều nhất (≤ 6) | N4 S dps (≤ 100 %, nghề ≥ 60 %) | Trần vùng | T3a | T3b | **Chặn mở** | N3 S giờ (±25 %) | T1 thú (15–60 %) | T2a tự đánh (≥ 35 %) | N5 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Còi | 0 | 5 | 73,8 % | đạt | 0/5 | 0/3 | **Đạt** | +14,0 % | 38,9 % | 45,1 % | đạt (Đầm 3) |
| Trượng | 0 | 4 | 94,9 % | đạt | 0/5 | 0/3 | **Đạt** | +2,5 % | 23,1 % | 73,0 % | đạt |
| Roi | 0 | 3 | 92,0 % | đạt | 0/5 | 0/3 | **Đạt** | −3,5 % | 18,3 % | 75,1 % | đạt |
| **Cả nghề** | 0 | 5 | 86,3 % | đạt | 0/15 | 0/9 | **Đạt** (T2b 1/15, Rừng 0) | +4,3 % | 26,4 % (20–60 %) | 63,5 % | đạt |

## Từng vũ khí × từng vùng
Giờ và dps so đối chứng cùng vùng (trần: giờ +50 %, dps 125 %). Thú: phần sát thương của thú trong ô (trần 70 %).

| Vũ khí | Vùng | Giây | Giờ so | dps % Pháp Sư | Số lần hạ s7 · s8 · s9 | Thú | Cạn mana | Kết thúc |
|---|---|---|---|---|---|---|---|---|
| Còi | Rừng | 71 | +11 % | 79 % | 0 · 0 · 0 | 33 % | 0 % | cleared, cleared, cleared |
| Còi | Mỏ | 213 | -26 % | 78 % | 2 · 2 · 0 | 33 % | 0 % | exit, exit, cleared |
| Còi | Đầm | 449 | +27 % | 72 % | 5 · 3 · 2 | 31 % | 0 % | cleared, exit, exit |
| Còi | Thành | 541 | +36 % | 74 % | 2 · 2 · 2 | 27 % | 0 % | exit, exit, exit |
| Còi | Nhật Nguyệt | 537 | +11 % | 76 % | 2 · 1 · 1 | 54 % | 0 % | exit, exit, exit |
| Trượng | Rừng | 69 | +8 % | 103 % | 0 · 0 · 0 | 17 % | 0 % | cleared, cleared, cleared |
| Trượng | Mỏ | 182 | -37 % | 102 % | 0 · 1 · 0 | 18 % | 0 % | exit, exit, cleared |
| Trượng | Đầm | 390 | +10 % | 96 % | 4 · 1 · 0 | 15 % | 0 % | cleared, exit, exit |
| Trượng | Thành | 457 | +15 % | 94 % | 1 · 1 · 1 | 8 % | 0 % | exit, exit, exit |
| Trượng | Nhật Nguyệt | 529 | +9 % | 95 % | 1 · 1 · 1 | 40 % | 0 % | exit, exit, exit |
| Roi | Rừng | 76 | +18 % | 86 % | 0 · 0 · 0 | 17 % | 0 % | cleared, cleared, cleared |
| Roi | Mỏ | 186 | -35 % | 95 % | 1 · 1 · 0 | 12 % | 0 % | exit, exit, cleared |
| Roi | Đầm | 382 | +8 % | 86 % | 3 · 0 · 0 | 13 % | 0 % | exit, exit, exit |
| Roi | Thành | 432 | +9 % | 94 % | 0 · 0 · 0 | 7 % | 0 % | exit, exit, exit |
| Roi | Nhật Nguyệt | 457 | -6 % | 98 % | 0 · 0 · 0 | 31 % | 0 % | exit, exit, exit |

Không ô nào vượt trần. Cao nhất: giờ Còi Thành +36 %, dps Trượng Rừng 103 %.

## Phần thú, bé tự đánh, đứng yên, mana
| Mục | Còi | Trượng | Roi |
|---|---|---|---|
| Thú đóng góp (5 vùng) | 38,9 % | 23,1 % | 18,3 % |
| Bé tự đánh, % dps Pháp Sư | 45,1 % | 73,0 % | 75,1 % |
| Bình máu đã uống (15 lượt) | 40 | 38 | 34 |
| Số lần đứng yên ≥ 3 s / đứng lâu nhất | 0 / 2,2 s | 0 / 2,0 s | 0 / 2,7 s |
| Cạn mana (mana < 12) | 0 % | 0 % | 0 % |

Mana không lúc nào cạn, nên theo PD-959 không điều kiện đổi `energy` hay bộ đồ nào bật. Số lần tung từng chiêu (`castBy`) nằm trong `k139-maze.csv`: mọi chiêu thú cấp 10–40 đều được bấm.

## Biến thể
| Mã | Cách làm | Kết quả |
|---|---|---|
| T2b tắt thú | gỡ chiêu `beast_call` / `beast_rush`, Còi không ra thú nhỏ; s7 | 14/15 qua màn, 1 kẹt (Còi, Đầm, 574 s, hạ 8, còn 2/44 quái). **Đạt** |
| T3a đứng yên, mê cung | `mx = my = 0`, không đánh thường, vẫn bấm chiêu; dừng khi 120 s không ai đánh ai | 0/15 xong màn, cả 15 lượt sát thương 0. **Đạt**, nhưng phép thử yếu: bé đứng ở điểm xuất phát, quái không tới |
| T3b đứng yên, Gấu Rêu | đi tới khi trùm thức rồi đứng | 0/9 thắng; bé bị hạ 1 lần, trùm giữ mốc 50 % máu tới hết giờ. **Đạt** |
| T3b kiểu 2 (chẩn đoán) | hồi sinh thì đi lại tới trùm rồi đứng | 0/9 thắng; trùm còn 50–73 %, bé bị hạ tới 21 lần |

Đáng chú ý: ở T3b thú một mình lấy được tới 50 % máu trùm khi bé đứng yên (sát thương thú 100 %). Không thắng nên không vi phạm ngưỡng.
Bản đánh bình thường tổ 1 thắng 18/18 (Còi, Trượng, Roi), nên T3b kết luận được.

## Gấu Rêu (K-260101-07, PD-870)
Cấp 10, đồ tham chiếu, mức Dễ, `creepLive`, trần 8 phút, 6 seed s1–s6, máy tự chơi. Số chính: mỗi bé có 3 bình máu (như bài đo mê cung). Cột «không bình» là chẩn đoán, vì PD-870 không nói có bình hay không.
Đạt khi: thắng ≥ 5/6, trung vị tổ 3 ≤ 360 s, mỗi bé bị hạ ≤ 6 mọi lượt.

| Bộ | Tổ | 3 bình: thắng · trung vị · hạ nhiều nhất | Kết quả | Không bình: thắng · trung vị · hạ nhiều nhất | Kết quả | Thú (3 bình) |
|---|---|---|---|---|---|---|
| Còi | 1 | 6/6 · 112 s · 0 | Đạt | 6/6 · 112 s · 0 | Đạt | 35 % |
| Trượng | 1 | 6/6 · 88 s · 0 | Đạt | 6/6 · 118 s · 2 | Đạt | 18 % |
| Roi | 1 | 6/6 · 92 s · 0 | Đạt | 6/6 · 92 s · 0 | Đạt | 13 % |
| Xạ Thủ | 1 | 6/6 · 132 s · 1 | Đạt | 6/6 · 133 s · 1 | Đạt | |
| Còi | 3 | 5/6 · 334 s · **8** | **Không** (số lần hạ) | 6/6 · 357 s · 6 | Đạt | 38 % |
| Trượng | 3 | 6/6 · 283 s · 4 | Đạt | 5/6 · **401 s** · **9** | **Không** | 25 % |
| Roi | 3 | **1/6** · **480 s** · **9** | **Không** | **2/6** · **480 s** · **8** | **Không** | 21 % |
| Xạ Thủ | 3 | 6/6 · 231 s · 1 | Đạt | **4/6** · 316 s · 5 | **Không** | |
| Xạ Thủ `v0.9.6` | 1 | 6/6 · như rc | Đạt | 6/6 · như rc | Đạt | |
| Xạ Thủ `v0.9.6` | 3 | 6/6 · như rc | Đạt | 4/6 · như rc | **Không** | |

- Xạ Thủ trên `v0.9.6` trùng từng số với rc/1.0.0 (cả 24 dòng): không có thay đổi do bản mới. Tổ 3 không bình thua 2/6 cũng có ở bản đang chạy.
- Lượt thua đều hết giờ 8 phút (không phải lỗi treo). Vì sao Roi tổ 3 yếu: **chưa biết**. Quan sát: cả 3 bé bị hạ nhiều, đội bị đổ cả tổ 2–5 lần mỗi lượt thua.
- Giới hạn của máy tự chơi: ở trận trùm, Xạ Thủ không bấm chiêu nào (`casts` 0), Gọi Thú chỉ có chiêu cấp 10. Số Xạ Thủ vì vậy thấp hơn người chơi thật có thể đạt.
- Bước kế theo `SPRINT-098.md` mục 8: ô trượt thì chơi tay trên Chromium ≥ 3 trận (chưa làm, ngoài phạm vi thẻ). Bốn nghề còn lại do Justin đo.

## Lỗi game
Không thấy lỗi game mới: mọi lượt chạy hết không văng lỗi, không lượt chính nào kẹt; tổng các cột sát thương bằng `dealt` ở mọi lượt mê cung.

## Cách chạy lại
`k139/harness.ts.txt` → `src/sim/zzH139.test.ts`, `k139/harness-boss.ts.txt` → `src/sim/zzH139boss.test.ts` (sửa đường dẫn `OUT`, `CSV`, `DIR`).
`H_CELLS=mist_swamp:whistle:7:nobeast npx vitest run src/sim/zzH139.test.ts --pool=forks --maxWorkers=1`
`B_CELLS=vinewhip:3:1 npx vitest run src/sim/zzH139boss.test.ts --pool=forks --maxWorkers=1` (`B_NOPOT=1` = không bình)
Tổng hợp: `k139/an139.py.txt` (cần thêm `k890.csv` cạnh CSV).

## Chưa chắc
- Đối chứng và Gọi Thú mỗi ô chỉ 3 seed; Gấu Rêu tổ 3 6 seed.
- Đồ Trượng, Roi là đồ Còi cộng phần ATK chênh của vũ khí bộ Bạn Thú (không có mẫu theo vùng), theo BALANCE-100 §3.1.
- Nhãn «sát thương thú» do bài đo gắn: đòn vùng của vật thú, thú chớp, sói con, thú nhỏ của Còi. Phần dấu chim cộng vào đòn của bé không tính cho thú.
- Đĩa: dòng mê cung dừng một lần lúc 7,9 GB rồi chạy tiếp; lượt đã có không đo lại, không ảnh hưởng số.

## Lịch sử
- v1.00 · 2027-01-01 · tạo: 146 lượt vòng 1 và Gấu Rêu · (Tester) Helen
