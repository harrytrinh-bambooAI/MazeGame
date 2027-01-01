# K169 · Đo cuối 1.0.0: 9 lượt trùm đứng yên ở 600 ms và 4 ô Chromium
Phiên bản: v1.00 · 2027-01-02 · (Tester) Helen (QT-1) · thẻ K-260101-169 (phần đo)

Mã đo: `origin/wk/combo600b` @5afea68b (rc/1.0.0 + trùm mức Dễ báo trước 600 ms, PD-982). Ngưỡng: `PLAN-100-103.md` v1.06 mục 7.4 nhóm E, PD-958, PD-990, PD-992 (`origin/docs/us-093` @43146f23). Không sửa game, không đổi số, không đổi ngưỡng.

## Kết luận
| Mục | Phép đo | Kết quả |
|---|---|---|
| A1–A9 | T3b: Người Gọi Thú đứng yên trước Gấu Rêu, 3 vũ khí × s13–s15, 600 ms | **Đạt** (0/9 thắng) |
| B1 | Chromium Phi Tiêu, Đầm s13 | **Đạt** |
| B2 | Chromium Còi, Đầm s13 | **Không đạt** (giờ lệch −12,5 %, quá 10 %; chạy lại để chẩn đoán: −13,2 %, dps +11,9 %) |
| B3 | Chromium Trượng, Đầm s13 | **Đạt, sát ngưỡng** (giờ +9,0 %) |
| B4 | Chromium Roi, Đầm s13 | **Đạt** |

**Khác điều kiện ghi trong PLAN:** mục 7.4 đòi bản cuối `rc/1.0.0` với cờ mặc định. Lúc đo, `origin/rc/1.0.0` (@3c932dc3) chưa có 600 ms; đo trên `wk/combo600b` và bật nghề bằng `?cls2` / `?cls4`. Gộp PD-982 + DN-13 mà có đổi `src/sim` hoặc số thì phải đo lại.

## A. Trùm, thú đánh một mình
| Vũ khí | Thắng s13 · s14 · s15 | Máu trùm còn ở 600 ms | Ở 400 ms (K141) | Sát thương thú (600 = 400) |
|---|---|---|---|---|
| Còi | 0 · 0 · 0 | 50,0 % cả ba | 50,0 % | 6642 · 6642 · 6696 |
| Trượng | 0 · 0 · 0 | 50,0 % cả ba | 50,0 % | 6984 · 7128 · 7056 |
| Roi | 0 · 0 · 0 | 50,0 % cả ba | 50,0 % | 7516 · 7516 · 7517 |

- Mọi lượt hết trần 8 phút. Máu thấp nhất từng xuống 49,2–50,0 %.
- Số trùng hệt 400 ms nên đã kiểm riêng (s13, 3 vũ khí, ép 400 trong bài đo): 600 ms **có hiệu lực** (nhịp giữa hai đòn combo 1233 ms so 1033 ms), nhưng bé gục đúng cùng thời điểm (280 s, 242 s, 375 s) và không dậy lại, nên sát thương thú không đổi. Số ở `k169/k169-boss-combo.txt`.
- Phép thử này vì vậy ít nhạy với thời gian báo trước: nó đo "thú có tự hạ được trùm không", và không.

## B. Chromium so máy tự chơi (cùng mã, cùng seed, game ×10)
| Ô | Mô phỏng: giây / dps / ngã | Chromium: giây / dps / ngã | Lệch giờ | Lệch dps | Khung/giây (tham khảo) |
|---|---|---|---|---|---|
| Phi Tiêu | 233,8 / 123,8 / 0 | 234,8 / 117,3 / 0 | +0,4 % | −5,2 % | 1,8 |
| Còi | 338,7 / 82,0 / 1 | 296,4 / 89,2 / 0 | **−12,5 %** | +8,7 % | 1,7 |
| Trượng | 268,5 / 118,0 / 0 | 292,5 / 111,0 / 0 | +9,0 % | −5,9 % | 1,7 |
| Roi | 267,7 / 107,7 / 0 | 272,0 / 107,7 / 0 | +1,6 % | 0,0 % | 4,3 |

Khung/giây thấp vì máy chung tải 60–80 và trình duyệt không đầu vẽ bằng phần mềm; không kết luận gì về điện thoại. 0 lỗi trang ở cả 4 ô. Số mô phỏng 4 ô trùng K141 @478a8821.

### B2 · Còi: tìm nguyên nhân (PD-958: lệch thì dừng)
- **Thời điểm máy bắt đầu chơi đã làm số đổi nhiều.** Trong trang, màn chạy 550–630 ms trước khi máy cầm lái; bài mô phỏng bắt đầu ở 0. Cho mô phỏng chờ 0–2,5 s (8 mức): Còi 312,7–372,2 s, dps 78,2–89,9, ngã 1–3; Phi Tiêu 219,4–266,9 s, dps 113,1–125,5. Riêng yếu tố này đã trải khoảng 17 % thời gian.
- Chromium 296,4 s vẫn nhanh hơn mức nhanh nhất của 8 mức 5 %: yếu tố trên **chưa giải thích hết**. Còn hai khác biệt đã thấy: Chromium 0 lần ngã (mô phỏng 1–3); trong trang bé nhặt thêm được bình máu, bài mô phỏng cố định 3 bình.
- **Chạy lại Còi lần 2 trong trang (chỉ chẩn đoán, không thay số lần 1):** 294,0 s / 91,8 dps / 0 ngã, tức giờ −13,2 % và dps **+11,9 %** (lần này cả dps cũng quá 10 %). Hai lượt trong trang gần nhau (296 và 294 s), nên lệch không phải do hai lượt trình duyệt dao động; nó lặp lại được ở ô này. **Nguyên nhân chưa xác định xong.**
- dps 89,2 (lần 1) nằm trong dải 8 mức. Theo seed s13–s15, Còi Đầm mô phỏng đã dao động 339–398 s.
- Hướng lệch là Chromium nhanh hơn, sức đánh Còi cao hơn 8,7 %. Nếu áp tỉ lệ lệch dps (+9 đến +12 %) vào N4 Còi của K141 (76,1 %) thì khoảng 83–85 %, vẫn dưới trần 100 %. Đây là suy luận từ một ô, không phải số đo.
- Ô ghi Không đạt theo ngưỡng đã viết. PD-958 ghi «dừng, tìm nguyên nhân»: bốn ô được xếp chạy liền một lệnh nên Trượng và Roi vẫn chạy.
- Việc tiếp đề xuất: so từng bước hai thế giới (mô phỏng và trong trang) cho Còi s13 để tìm khác biệt (bình máu nhặt được, chỉ số đồ, thời điểm bắt đầu).

## Lỗi game
Không thấy. Ô Roi (và Còi lần 2) có lúc đồng hồ game đứng khoảng 60 s ở cổng ra với dòng "Nhấn E để rời mê cung" (máy chưa bấm E), sau đó tự ghi `exit`: do bài đo, không phải lỗi game.

## Chưa chắc
- Mỗi ô Chromium 1 lượt (riêng Còi 2 lượt).
- Chỉ số công trong trang lệch mô phỏng 0–4 đơn vị (Phi Tiêu 173/177, Còi 157/157, Trượng 180/178, Roi 161/157) vì đồ cấp bằng lệnh thử có dòng chỉ số ngẫu nhiên.
- Bài quét thời điểm chỉ chạy cho Còi và Phi Tiêu.

## Cách chạy lại
`k169/harness.ts.txt` → `src/sim/zzH169.test.ts` (ô `mist_swamp:<vũ khí>:13[:idle<ms>]`), `k169/harness-boss.ts.txt` → `src/sim/zzH169boss.test.ts`, `k169/chromium.spec.ts.txt` → `tests/e2e/zz_h169.spec.ts` với `AN_CASES=k169/chromium-cases.json`. Số: `k169/*.csv`.

## Lịch sử
- v1.00 · 2027-01-02 · tạo: 9 lượt trùm + 4 ô Chromium · (Tester) Helen
