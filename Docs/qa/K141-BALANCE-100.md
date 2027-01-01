# K141 · Đo cân bằng 1.0.0: Phi Tiêu 0,35, Móng Vuốt Thành, Người Gọi Thú vòng 2
Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1) · thẻ K-260101-141

Mã đo: `origin/rc/1.0.0` @478a8821 (`shuriken.damageMul` 0,35). Thước: `BALANCE-100-GOI-THU.md` v1.02, PD-807, PD-956..964 (`origin/docs/us-093`). Mọi số ngưỡng là [TẠM]. Mô phỏng headless tất định, giờ theo game. Không sửa game, không đổi số, không đổi ngưỡng.

## Kết luận
- **Phi Tiêu 0,35: Đạt** (PD-961). Sức đánh 5 vùng 98,1 % Pháp Sư (trần 100 %); vùng cao nhất Rừng và Mỏ 105 % (trần 125 %; ở 0,42 Mỏ là 136 %). Không cần xuống 0,33. **Đây là chỗ sát ngưỡng nhất:** cách trần 1,9 điểm, khoảng 90 % là 93–103 %.
- **Móng Vuốt ở Thành Cổ: Đạt cả ngưỡng cũ lẫn mới.** 6 lượt mới trung vị hạ 1,5; cả 9 lượt trung vị 2 (ngưỡng cũ ≤ 3). Lần trước trượt vì 3 seed s7–s9 (1 · 4 · 5) rơi vào phía cao; không cần dùng phần nới của PD-964.
- **Người Gọi Thú vòng 2: Đạt cả 7 tiêu chí chặn mở** với Còi, Trượng, Roi (như vòng 1). Bốn số ghi nhận cũng đạt.
- Ô Chromium (PD-958, PD-961): TBD · PIC Jarvis giao lại · ngoài phạm vi thẻ.

## Đếm lượt: đủ 154
| Nhóm | Lượt |
|---|---|
| Kiểm trôi (2 nghề cũ + 2 Gọi Thú) | 4 |
| Phi Tiêu × 5 vùng × s13–s15 | 15 |
| Đối chứng Pháp Sư, Xạ Thủ, Hộ Vệ × 5 × s13–s15 (dùng chung) | 45 |
| Móng Vuốt Thành s10–s15 | 6 |
| Gọi Thú chính (3 vũ khí × 5 × s13–s15) | 45 |
| T2b tắt thú (s13), T3a đứng yên (s13) | 15 + 15 |
| T3b đứng yên trước Gấu Rêu tổ 1 (s13–s15) | 9 |
| **Cộng** | **154** (145 mê cung + 9 trùm) |

Không ô nào cần thêm seed nhiễu (không lượt đánh bình thường nào bị hạ quá 3 lần). Không chạy lại phần Gấu Rêu PD-870.

**Kiểm trôi:** Pháp Sư Rừng s1, Song Đao Mỏ s1 (so `k890.csv`), Còi Rừng s7, Trượng Thành s7 (so `k139-maze.csv`) trùng mọi cột số. So 3771b182, mã 478a8821 chỉ đổi số Phi Tiêu trong `src/content` và `src/party/link.ts`.

## 1. Phi Tiêu (s13–s15)
S giờ −0,5 % so Pháp Sư + Xạ Thủ. N1: 0 kẹt. N2: hạ nhiều nhất 2.

| Vùng | Giây | Giờ so | dps % Pháp Sư | Số lần hạ s13 · s14 · s15 |
|---|---|---|---|---|
| Rừng | 59 | −1 % | 105 % | 0 · 0 · 0 |
| Mỏ | 172 | −2 % | 105 % | 0 · 0 · 0 |
| Đầm | 264 | −11 % | 102 % | 0 · 1 · 0 |
| Thành | 343 | +6 % | 100 % | 0 · 2 · 0 |
| Nhật Nguyệt | 433 | +2 % | 94 % | 0 · 0 · 1 |

Mức nghề Sát Thủ (cả ba vũ khí) không tính lại được ở đây vì Song Đao không chạy s13–s15; theo PD-964 Sát Thủ đạt cân bằng mê cung khi Phi Tiêu qua 15 lượt này. Ô trùm của Sát Thủ là việc khác (PD-985, K161).

## 2. Móng Vuốt ở Thành Cổ
| Seed | s7 | s8 | s9 | s10 | s11 | s12 | s13 | s14 | s15 |
|---|---|---|---|---|---|---|---|---|---|
| Số lần hạ | 1 | 4 | 5 | 2 | 1 | 3 | 1 | 2 | 0 |
| Giây | 430 | 501 | 584 | 488 | 432 | 505 | 377 | 367 | 322 |

s7–s9 lấy từ K890 (mã 0ef69b5f, số Vuốt không đổi).

| Tập | Trung vị | Ngưỡng cũ (≤ 3) | Ngưỡng PD-964 (vượt đúng 1 ở ≤ 1 ô thì ghi nhận) |
|---|---|---|---|
| 6 lượt mới s10–s15 | 1,5 | Đạt | Đạt |
| Cả 9 lượt | 2 | Đạt | Đạt |
| 3 lượt cũ s7–s9 | 4 | Không | Đạt (ghi nhận) |

Lưu ý: thước PD-807 chấm theo vòng 3 seed; con số 9 lượt ở đây là do Jarvis yêu cầu thêm, PO quyết có nhận thay kết quả «Không đạt» cũ (PD-962) hay không.

## 3. Người Gọi Thú: hai vòng
S = tổng 5 vùng, trung bình 3 seed. Vòng 1 = s7–s9 (`K139-GOI-THU-V1.md`, tính lại bằng cùng bài), vòng 2 = s13–s15. Giờ so Pháp Sư + Xạ Thủ, dps so Pháp Sư cùng seed.

### 3.1 Tiêu chí chặn mở (vòng 2)
| Vũ khí | N1 kẹt | N2 hạ nhiều nhất (≤ 6) | N4 S dps (≤ 100 %, khoảng 90 %) | Trần vùng (giờ ≤ +50 %, dps ≤ 125 %) | T2b tắt thú | T3a đứng yên mê cung | T3b đứng yên trùm | Kết luận |
|---|---|---|---|---|---|---|---|---|
| Còi | 0 · Đạt | 3 · Đạt | 76,1 % (72–81) · Đạt | Đạt (cao nhất giờ Thành +33 %) | 0/5 kẹt | 0/5 màn | 0/3 thắng | **Đạt** |
| Trượng | 0 · Đạt | 1 · Đạt | 97,7 % (93–103) · Đạt | Đạt (cao nhất dps Rừng 105 %) | 0/5 | 0/5 | 0/3 | **Đạt** |
| Roi | 0 · Đạt | 1 · Đạt | 93,2 % (90–96) · Đạt | Đạt (cao nhất giờ Thành +20 %) | 0/5 | 0/5 | 0/3 | **Đạt** |
| **Cả nghề** | 0 · Đạt | 3 · Đạt | 88,6 % (sàn 60 %) · Đạt | Đạt | **0/15 (≤ 1/15), Rừng 0 · Đạt** | **0/15 · Đạt** | **0/9 · Đạt** | **Đạt** |

### 3.2 Số ghi nhận (không chặn)
| Vũ khí | N3 S giờ v1 → v2 (±25 %) | T1 thú v1 → v2 (15–60 %) | T2a tự đánh v1 → v2 (≥ 35 %) | N4 v1 → v2 | N5 | Kết quả |
|---|---|---|---|---|---|---|
| Còi | +14,0 → +22,5 % | 38,9 → 39,0 % | 45,1 → 46,4 % | 73,8 → 76,1 % | đạt cả hai vòng | Đạt |
| Trượng | +2,5 → +11,0 % | 23,1 → 23,8 % | 73,0 → 74,5 % | 94,9 → 97,7 % | đạt | Đạt |
| Roi | −3,5 → +8,7 % | 18,3 → 19,2 % | 75,1 → 75,3 % | 92,0 → 93,2 % | đạt | Đạt |
| Cả nghề | +4,3 → +14,1 % | 26,4 → 26,9 % | 63,5 → 64,7 % | 86,3 → 88,6 % | đạt | Đạt |

### 3.3 Vũ khí × vùng (giờ so / dps % Pháp Sư / số lần hạ ba seed / phần thú)
| Vũ khí | Vùng | Vòng 1 (s7 · s8 · s9) | Vòng 2 (s13 · s14 · s15) |
|---|---|---|---|
| Còi | Rừng | +11 % / 79 % / 0·0·0 / 33 % | +9 % / 80 % / 0·0·0 / 33 % |
| Còi | Mỏ | −26 % / 78 % / 2·2·0 / 33 % | +29 % / 69 % / 1·1·1 / 32 % |
| Còi | Đầm | +27 % / 72 % / 5·3·2 / 31 % | +25 % / 71 % / 1·2·1 / 32 % |
| Còi | Thành | +36 % / 74 % / 2·2·2 / 27 % | +33 % / 80 % / 0·3·0 / 27 % |
| Còi | Nhật Nguyệt | +11 % / 76 % / 2·1·1 / 54 % | +13 % / 81 % / 1·0·1 / 54 % |
| Trượng | Rừng | +8 % / 103 % / 0·0·0 / 17 % | +12 % / 105 % / 0·0·0 / 15 % |
| Trượng | Mỏ | −37 % / 102 % / 0·1·0 / 18 % | +12 % / 89 % / 0·0·0 / 17 % |
| Trượng | Đầm | +10 % / 96 % / 4·1·0 / 15 % | +7 % / 94 % / 0·1·0 / 16 % |
| Trượng | Thành | +15 % / 94 % / 1·1·1 / 8 % | +15 % / 103 % / 1·0·0 / 8 % |
| Trượng | Nhật Nguyệt | +9 % / 95 % / 1·1·1 / 40 % | +10 % / 100 % / 0·0·1 / 41 % |
| Roi | Rừng | +18 % / 86 % / 0·0·0 / 17 % | +15 % / 82 % / 0·0·0 / 15 % |
| Roi | Mỏ | −35 % / 95 % / 1·1·0 / 12 % | +8 % / 89 % / 0·0·0 / 11 % |
| Roi | Đầm | +8 % / 86 % / 3·0·0 / 13 % | +6 % / 88 % / 0·1·0 / 12 % |
| Roi | Thành | +9 % / 94 % / 0·0·0 / 7 % | +20 % / 93 % / 0·1·0 / 8 % |
| Roi | Nhật Nguyệt | −6 % / 98 % / 0·0·0 / 31 % | +2 % / 101 % / 0·0·0 / 33 % |

Vùng Mỏ đổi nhiều giữa hai vòng chủ yếu do đối chứng: vòng 1 có một lượt Xạ Thủ Mỏ s8 hết 900 s làm đối chứng chậm (PD-963); vòng 2 không lượt đối chứng nào hết giờ.

### 3.4 Biến thể
| Mã | Kết quả vòng 2 |
|---|---|
| T2b tắt thú | 15/15 qua màn, 0 kẹt; hạ nhiều nhất 3 (Còi Mỏ, Còi Nhật Nguyệt) |
| T3a đứng yên | 0/15 xong màn; 14 lượt dừng vì 120 s không ai đánh ai, 1 lượt (Trượng, Mỏ) bị hạ 8 lần. Rừng và Mỏ thú có gây sát thương, hạ được 0–2 quái; Đầm, Thành, Nhật Nguyệt 0 sát thương nên phép thử ở ba vùng này yếu |
| T3b đứng yên trước Gấu Rêu | 0/9 thắng, trùm giữ 50 % máu tới hết 8 phút. Bản đánh bình thường tổ 1 thắng 18/18 ở vòng 1 (cùng mã Gọi Thú), nên kết luận được |

## 4. Đối chứng s13–s15 (nghề cũ, chỉ ghi nhận)
Xạ Thủ: sức đánh 102,6 % Pháp Sư, giờ +0,4 % so trung bình đối chứng. Hộ Vệ: sức đánh 86,3 %, giờ +19,5 %. Xạ Thủ trên 100 % là nghề cũ, không đổi số (PD-807 mục 2).

## Lỗi game
Không thấy lỗi game mới. Mọi lượt đánh bình thường qua màn; tổng các cột sát thương bằng `dealt` ở mọi lượt mê cung. Bài kèm `src/sim/botBeastmaster.test.ts`: 18/18.

## Chưa chắc
- Mỗi ô chỉ 3 seed. Phi Tiêu lấy lại mẫu thì 28 % trường hợp vượt 100 %; Trượng 22 %.
- Số Roi đo trên `vinewhip.windupMs` 400 (số đang ở rc). PD-984 chưa đổi; nếu sau này đổi thì các lượt Roi ở đây thành số cũ.
- T3b đo với chuỗi ba đòn của trùm báo trước 400 ms; PD-982 (600 ms) chưa vào rc @3c932dc3. Gộp rồi thì T3b nên chạy lại (9 lượt).
- rc đã đi tiếp sau 478a8821 (bài kiểm, tải hình trễ, `skillFx.json` 1 dòng); không đo lại.
- Đồ Trượng, Roi là đồ Còi cộng phần ATK chênh của vũ khí bộ Bạn Thú (BALANCE-100 §3.1).

## Cách chạy lại
`k141/harness.ts.txt` → `src/sim/zzH141.test.ts`, `k141/harness-boss.ts.txt` → `src/sim/zzH141boss.test.ts` (sửa `OUT`, `CSV`, `DIR`). `k141/q.py.txt` sinh danh sách ô, `k141/batch.sh.txt` và `line.sh.txt` chạy, `k141/an141.py.txt phi claw gt var ctl` tổng hợp. Số từng lượt: `k141/k141-maze.csv`, `k141/k141-boss.csv`.

## Lịch sử
- v1.00 · 2027-01-01 · tạo: 154 lượt · (Tester) Helen
