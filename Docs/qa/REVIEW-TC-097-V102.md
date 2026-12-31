# Soát độc lập TC-097 Dược Sĩ v1.02
Phiên bản: v1.03 · 2026-12-31 · (QC) Helen K-251231-709 (v1.03: +mục Soát lại v1.05) · trước đó (QC) Helen (QT-1) · thẻ K-251231-680, K-251231-687 (v1.01: +mục Soát lại v1.03) · soát `Docs/qa/TC-097-DUOC-SI.md` v1.02 (Tiara, `086c2530`). Chỉ báo lỗi: không sửa TC, US, TECH; không chạy TC; không đụng TC-097G.

Nguồn đối chiếu (đọc 31/12/2026, nhánh `origin/docs/us-093`): `US-097-DUOC-SI.md` v1.02 (`60949781`), `DUOC-SI-SKILL-NUMBERS.md` v1.02 (`1b99dceb`), `TECH-DUOC-SI-097.md` v1.03 mục 11.4 (Ben, `393bbf4f`), `REVIEW-C1C2-DUOC-SI.md` (R2).

## 1. Kết luận: ĐẠT CÓ ĐIỀU KIỆN
Số đếm, 30 ô ma trận và 17 TC đổi đạt. Ba lỗi Cao (A1 điều kiện C11, A2 TC 9-22 theo B11, A3 TC 9-9 theo B12) phải sửa trước khi giao Tester; phần còn lại không chặn.

| Kiểm | Kết quả |
|---|---|
| 1. B11 / B12 theo TECH v1.03 | ❌ chưa áp: 2 TC còn `[TẠM]`, nội dung 2 TC lệch TECH (A2, A3, B1, B2) |
| 2. 17 TC đổi đo được bằng máy, có ca bản sai đỏ | ✅ (3-1, 3-14, 6-5, 6-7, 7-2…7-10, 9-4, 9-21 đo được; vài điểm Thấp C1, C2) |
| 3. Ma trận 7-12: 30 ô khớp bảng số v1.02 | ✅ 30/30 (script, mục 3) |
| 4. Đếm truy vết 163/163, 71 [TẠM] | ✅ đếm lại bằng script trùng số trong tệp (mục 3) |
| 5. TC chơi chung `?cls3` ghi "sau C11" | ❌ 0 TC ghi C11 (A1) |

## 2. Phát hiện
| # | Mức | TC | Phát hiện | Đề xuất |
|---|---|---|---|---|
| A1 | **Cao** | 10-1, 10-4, 10-5, 10-6, 10-7, 10-8, 10-9, X-7, X-8, 6-8 (khoá 🔒, `cls3ForParty`, tin `start`, snapshot `pz`) | Tệp có **0** lần nhắc C11 (S97-18, `cls3ForParty`, sảnh 🔒, snapshot `ab` / `pz`). Theo Ben R2 (`REVIEW-C1C2` dòng R2, dòng 36): tới khi C11 xong, host 0.9.7 bật `?cls3` mà khách 0.9.6 (cả bundle thật) VẪN vào được phòng, không có 🔒. Các TC này đòi 🔒 / 0 tin lạ nên sẽ đỏ giả trước C11, hoặc tệ hơn Tester chạy khách 0.9.6 vào ván có Dược Sĩ. Mục 1.2 chỉ ghi "S97-18" ở lô L3, không ghi ở từng TC | Mỗi TC trên: thêm vào Tiền điều kiện "**chạy sau C11 (S97-18) đã merge**; trước C11 không bật `?cls3` trong phòng có khách 0.9.6 / bundle thật (R2)", ghi C11 trong cột Mở; sửa mục 1.2: L3 ghi "sau C11" bằng chữ |
| A1b | Trung | 3-9, 10-2, 10-3, 10-11, 10-12, X-11, X-15 (e2e `coop` có buff / độc tới khách) | Buff, độc, hạn tới khách đi qua snapshot `ab` / `pz` (C11, TECH mục 11.4 bảng C11). Chưa ghi điều kiện | Tiara xác định TC nào cần `pz`; TC đó ghi "sau C11". Khách cả hai là 0.9.7 thì không cần 🔒 nhưng vẫn cần `pz` |
| A2 | **Cao** | 9-22 (AC-097-9-22) | Còn `[TẠM-B11]` và câu "nếu `slow_zone` bắt buộc có `slowMul` thì 0,6". TECH B11: dữ liệu chiêu ghi **`slowMul: 1`** (vắng thì mặc định **0,5**, `skills.ts:318`); **bỏ phương án 0,6**. Câu còn lại cho lọt bản sai chậm 0,6. "Tốc độ quái không đổi" chưa nêu cách đo | Đổi Kết quả: dữ liệu `loi1.f0` có `slowMul` = 1 (đếm = 1); `slowAt` tại điểm trong vùng = 1 (tốc độ quái = gốc); chồng với vùng chậm Vạc Bong Bóng Lớn (0,45) thì `slowAt` = 0,45, tức vùng Vạc Độc không làm chậm thêm hay bớt; `fx` của vùng ≠ `ice` (mặc định là băng: đo bằng đọc dữ liệu). Bản sai 0,5 (mặc định), 0,6 đều đỏ. Gỡ `[TẠM-B11]`. Celine cần cập nhật AC-097-9-22 (US còn `[TẠM-B11]`, "0,6") |
| A3 | **Cao** | 9-9 (AC-097-9-9) | Còn `[TẠM-B12]`. TC viết "hồi 1 % `maxHp` mỗi nhịp … **sai số 0**". TECH B12a: mỗi nhịp `skillHeal` = `min(maxHp − hp, max(1, round(maxHp × 0,01)))`; sai số làm tròn **≤ 5 HP** cho 10 nhịp. Ví dụ `maxHp` 150: round(1,5) = 2 → 20 HP = 13 %; `maxHp` 40: max(1, 0) = 1 → 10 HP = 25 %. "Sai số 0" sẽ đỏ oan, và bản đúng không còn đo được 10 % ở `maxHp` nhỏ. Bé đang ngã (`down`) không được hồi: chưa có ca | Ghi `maxHp` dùng đo (vd 100 và 200, nơi 1 % là số nguyên) và dung sai ≤ 5 HP cho `maxHp` lẻ; ca `maxHp` nhỏ kiểm đúng công thức `max(1, round(...))`; dữ liệu `healTeamPct` = **0,01** mỗi nhịp, `ignoreLock` = true; ca bé ngã: hồi = 0; bé đầy máu 0 hồi. Ca chồng: 2 Dược Sĩ, mỗi nhịp bé ở giữa nhận **một** lần hồi (10 % sau 5 s, không 20 %), nhịp theo mốc chung `floor(time / 500)` nên 2 vùng lệch pha vẫn chỉ một lần mỗi mốc. Gỡ `[TẠM-B12]` |
| B1 | Trung | 9-22, 7-8, 2-5 | B12c chưa có ca: (1) quái 6 lớp bị trúng bình → còn 6 lớp, `poisonUntil` được làm mới (2-5 đã phủ ca này); (2) trần riêng `poisonMax` (Vạc Độc 2, Vạc Bong Bóng Lớn): quái đã ≥ `poisonMax` thì nhịp vùng **không** làm mới mốc: chưa có ca trực tiếp. Có gián tiếp: tổng 2,2 (9-22) và 9,0 / 7,4 (7-8) chỉ đúng khi không làm mới (làm mới ở trần: Vạc Độc ~3,8 theo TECH; Vạc Bong Bóng Lớn a ≈ 10,2 theo tính nhanh của tôi) nhưng khi đỏ không chỉ ra nguyên nhân | Thêm vào cột Bước / Kết quả 9-22: "quái 2 lớp đứng trong vùng: `poisonStacks` = 2 và `poisonUntil` không đổi qua các nhịp vùng tới khi hết"; tương tự 7-8 với 6 / 5 / 5. Nếu cần AC riêng thì đề xuất Celine (TECH 11.4 B12c "Celine thêm AC") kèm mã; chưa có AC thì không thêm TC (giữ 163/163) |
| B2 | Trung | 9-22, 9-9 | Pha nhịp. TECH B12b: nhịp vùng chạy theo mốc chung `floor(time / 500)`, không theo pha riêng từng vùng. 9-22 đòi "thêm 1 lớp mỗi 1000 ms", tổng "2,2 … sai số 0" (0,2 + 2,0), tính từ lúc đặt vùng; nếu mốc 1000 ms của vùng bám mốc chung thì lớp đầu có thể trễ tới 500 ms và tổng lệch | Ghi cách đặt: đặt vùng đúng bội 500 ms (hoặc đọc mốc thật) cho ca 2,2 sai số 0; ca đặt lệch pha cho dung sai ±1 nhịp. Hỏi Ben mốc 1000 ms bám mốc chung hay từ lúc đặt (giả định của tôi: bám mốc chung vì cùng vòng nhịp độc B7; độ tin cậy 65 %) |
| B3 | Trung | Đầu tệp (dòng 4, 12), mục 4.2 bảng (dòng B11, B12 và câu "chỉ B11, B12 chờ TECH v1.03"), mục 7 (9-9, 9-22), "Số sau v1.02", Lịch sử | Dọn nhãn khi áp TECH v1.03: danh sách các chỗ còn `B11` / `B12` (dòng 4, 12, 260, 273, 422, 423, 442, 495, 497, 501, 507 của v1.02). Dòng 4 còn ghi "TECH v1.02, v1.03 chưa có" | Đổi nguồn sang TECH v1.03 (`393bbf4f`); gỡ 2 nhãn; cập nhật nhánh Q: 17 → **15** (B11 và B12 từng đếm vào Q); tổng nhãn **71 giữ nguyên** vì hai TC vẫn còn `[TẠM-số-Kane]`; sửa master (hàng US-097-9: Q 2 → 0 nếu không còn Q khác) và câu đếm |
| C1 | Thấp | 6-5, 6-7 | 6-5: "5 / 5 bong bóng cùng trúng quái ở 3,9 ô" phụ thuộc bán kính va chạm quái, chưa ghi (lệch ngang ở 3,9 ô với 3° ≈ 13 px). 6-7 lặp phép đo `spreadDeg` đã ở 6-5 (luật "nơi đo duy nhất") | 6-5: ghi bán kính quái dùng đo; 6-7: bỏ "đọc `spreadDeg`", chỉ trỏ 6-5 và giữ phần Dom ký hình |
| C2 | Thấp | 7-3, 7-5, 7-6, 7-10 | Dạng c "chỉ bong bóng giữa mang độc (4 bong bóng còn lại 0 độc)" đo được nhưng không ghi bản sai (cả 5 bong bóng mang độc) đỏ | Thêm câu "bản sai: 5 bong bóng đều mang độc → đỏ" |
| C3 | Thấp | Mục 7, 7-12 | Diff v1.01 → v1.02 đổi **18** TC 1-1 (gồm 7-12, trỏ mục 2.1) nhưng mục 7 liệt kê 17 và không có dòng 7-12 | Thêm dòng 7-12 hoặc ghi "7-12 đổi lời trỏ, không đổi tiêu chí" |

## 3. Số đo bằng script (chạy 31/12/2026 14:40, `python3 -I`, đọc tệp, không sửa)
| Mục | Kết quả | Khớp tệp |
|---|---|---|
| Hàng `TC-097-…` | 212, 0 trùng | ✅ 212 |
| Dòng AC / FC của US v1.02 | 163, 0 trùng | ✅ 163 |
| AC không có TC / AC có hơn 1 TC / TC trỏ AC lạ | 0 / 0 / 0 (30 ô ma trận và 19 TC chéo nằm ngoài tính 1-1) | ✅ |
| TC "bỏ" | 6 (2-8, 6-11, 9-19, 10-14, 11-4, 11-7) | ✅ |
| Ưu tiên | High 151, Medium 55, bỏ 6 | ✅ |
| TC có `[TẠM` (không tính bỏ) | **71** | ✅ 71 |
| Nhánh Q / G / PD / số | 15 (+2 B11, B12 = 17) / 7 / 15 / 45 (+2 chỉ K1 = 47) | ✅ 17 / 7 / 15 / 47 |
| Từng US (TC / có nhãn) | 1: 14/7 · 2: 13/4 · 3: 14/4 · 4: 9/0 · 5: 10/1 · 6: 12/1 · 7: 47/41 · 8: 12/3 · 9: 22/4 · 10: 17/1 · 11: 13/1 · 12: 10/1 · X: 19/3 | ✅ |
| Ma trận 7-12-01…30 so bảng số v1.02 mục 3 | mana, hồi chiêu, tầm, sát thương = đúng 30/30; mọi số của cột hiệu ứng (bán kính, lớp, thời gian, hệ số) có trong TC; 1 chênh định dạng "9" so "9,0" ở 7-12-19 (cùng giá trị) | ✅ 30/30 |
| Ô đổi so v1.01 | 16 ô (03, 06, 07, 09, 12–15, 18–21, 24–27) | ✅ 16 |

## 4. Hành động
- Tiara (QT-3): sửa A1, A2, A3, B1…B3, C1…C3 → TC v1.03, gửi lại Helen soát nhanh các dòng đổi.
- Celine (BA): cập nhật AC-097-9-9, 9-22 theo TECH 11.4 (`slowMul` 1, tổng hồi theo `maxHp` có làm tròn, trần riêng của vùng); quyết AC riêng cho B12c hay gộp.
- Ben: trả B2 (mốc 1000 ms của vùng độc bám mốc chung hay từ lúc đặt).
- Không chạy TC mang `?cls3` trong phòng chơi chung trước C11.

## Tư duy phía sau
Nguồn: 3 tệp trên `origin/docs/us-093` + TC trên `origin/docs/tc-093`, đọc bằng `git show`; số đếm và ma trận do script đọc trực tiếp, không tin bảng tóm tắt trong TC. Lựa chọn: xếp A1 là Cao vì đỏ giả hoặc khách 0.9.6 vào ván có Dược Sĩ là rủi ro an toàn; A3 Cao vì "sai số 0" mâu thuẫn rõ với công thức làm tròn của TECH. Giả định: B2 (pha nhịp) và con số ≈ 10,2 là suy ra của tôi, chưa có trong TECH; độ tin cậy 65 %. Phần chưa kiểm: không mở US từng AC ngoài 9-9, 9-22; 17 TC đổi chỉ soát độ đo được, không chạy.

## Soát lại v1.03 (thẻ K-251231-687)
Soát `git diff 086c2530 02d9641f` của `TC-097-DUOC-SI.md` (Tiara, v1.03) so với mục 2 ở trên, đối chiếu US v1.03 (`d06cae29`). Chỉ đọc, không sửa TC / US.

| Mã | Kết quả | Lý do |
|---|---|---|
| A1 | Đóng | 10 TC (6-8, 10-1, 10-4..10-9, X-7, X-8) có "Chạy sau C11" ở Tiền điều kiện và cột Mở; 10-1, 10-8 ghi cần `pz` + `ab` |
| A1b | Đóng | 3-9, 10-2, 10-3, 10-11, 10-12, X-11, X-15 đều có "chạy sau C11" kèm loại snapshot (`ab` / `pz`) |
| A2 | Đóng | 9-22: `slowMul` = 1, `slowAt` = 1, chồng vùng 0,45 thì 0,45, `fx` ≠ `ice`; bản 0,5 và 0,6 đỏ; gỡ `[TẠM-B11]` |
| A3 | Đóng, còn 1 chỗ theo N1 | 9-9: gỡ "sai số 0" và `[TẠM-B12]`; công thức `max(1, round(...))`, `maxHp` 100 / 200 / 150 / 40, ca bé ngã / đầy máu / thiếu 1 HP, chồng 2 vùng = 10 % không 20 %. Còn câu dung sai "≤ 5 HP" (xem N1) |
| B1 | Đóng | B12c là bước đo trong 9-22 (2 lớp: `poisonUntil` không đổi; 6 lớp: làm mới) và 7-8 (6 / 5 / 5); giữ 163 / 163, không thêm TC |
| B2 | Chưa đóng (phần Ben) | Phần TC xong (vùng đúng bội 500 ms, ca lệch pha ±1 nhịp, 9-9 lệch 250 ms); nhãn `[TẠM-B2]` ở 9-9, 9-22, 7-8 chờ Ben (Q-Ben-8), đúng và chấp nhận được |
| B3 | Đóng | Nguồn đổi sang v1.03, B11 / B12 gạch bỏ ở mục 4.2, thêm B2; 212 TC, 71 TC `[TẠM]` giữ (đếm lại bằng script trùng). Còn chữ `[TẠM-B11]`, `[TẠM-B12]` trong mục 7 chỉ là bản ghi lịch sử v1.02, có chú dẫn v1.03: không vướng |
| C1 | Đóng | 6-5 đọc bán kính va chạm quái, ≈ 13 px phải ≤ bán kính; 6-7 bỏ đo `spreadDeg`, trỏ 6-5 |
| C2 | Đóng | 7-3 (và 7-5, 7-6, 7-10 theo bảng xử lý) có "bản sai: cả 5 bong bóng mang độc → đỏ"; đã thấy tận mắt ở 7-3 |
| C3 | Đóng | Mục 7 có dòng 7-12, ghi v1.02 đổi 18 TC |

### Hai quyết định Jarvis 31/12
- **N1 (9-9): cần sửa nhỏ.** TC so khớp đúng công thức mỗi nhịp `min(maxHp − hp, max(1, round(maxHp × 0,01)))` với tổng đo cụ thể, nhưng vẫn giữ câu "dung sai làm tròn: tổng 10 nhịp lệch ≤ 5 HP so với 10 % `maxHp` ở `maxHp` ≥ 50". Đó là ngưỡng ≤ 5 HP cố định mà quyết định N1 bỏ. Sửa: xoá câu dung sai, đối chiếu từng nhịp và tổng bằng chính công thức ở mọi `maxHp` (kể cả ≥ 50); số "≈ 10 %" chỉ là ghi chú, không là tiêu chí Pass.
- **N2 (10-10): cần sửa.** TC-097-10-10 còn 0 lần nhắc C11, cột Mở trống, dù phần e2e (icon buff trên đầu 2 Dược Sĩ) cần `ab`. Sửa: thêm "Chạy sau C11 (S97-18), cần `ab`" ở Tiền điều kiện và cột Mở; phần vitest (n = 2) có thể chạy trước. X-19 (vitest đường thật) không cần.

### Kết luận v1.03: ĐẠT CÓ ĐIỀU KIỆN
9 / 10 mục Đóng, B2 chờ Ben (không chặn). Điều kiện trước khi giao Tester: Tiara sửa 2 chỗ trên (N1 xoá dung sai 5 HP ở 9-9; N2 thêm C11 cho 10-10 e2e) rồi gửi lại, tôi chỉ soát 2 dòng này. Không còn mục Cao.

Tư duy phía sau (v1.01): nguồn là diff git đúng 2 commit và grep từng TC trong tệp v1.03, không tin bảng xử lý mục 8 của TC. Chọn "cần sửa" cho N1 vì tệp vẫn còn ngưỡng 5 HP dù đã có công thức; giả định Jarvis muốn bỏ hẳn dung sai chứ không chỉ thêm công thức (tin cậy 75 %). Chưa mở lại US v1.03 từng AC ngoài 9-9, 9-22; C2 mới thấy tận mắt ở 7-3.

## Soát lại v1.04 (thẻ K-251231-697)

Đối tượng: `TC-097-DUOC-SI.md` v1.04 (Tiara, `9f45daaa`) so với v1.03 (`02d9641f`). Đối chiếu: US v1.04 (`cf31a7ab`) mục 6.8, bảng số v1.03 (`41d60575`), cả hai trên `origin/docs/us-093`. Không chạy TC, không sửa TC / US. **Kết luận: ĐẠT CÓ ĐIỀU KIỆN** (0 Cao, 2 Trung, 3 Thấp): giao Tester được sau khi Tiara sửa D-1 và D-2; ba mục còn lại không chặn.

| Dòng | Kiểm | Kết quả |
|---|---|---|
| 7-8 | Nhịp 950 / 1150 ms, lớp 1 ở +950 / +1150, lớp cuối +5700 / +5750, trần 6 / 5 / 5, không lớp lúc đặt: khớp AC 7-8 v1.04. Tính lại bằng tay: a 19 nhịp = 1 / 2 / 2 / 2 / 2 / 10 nhịp ở 1..6 lớp, (1 + 4 + 6 + 8 + 10 + 60) × 0,1 = **8,9**; b / c 19 nhịp = 2 / 2 / 2 / 3 / 10 nhịp ở 1..5 lớp, (2 + 4 + 6 + 12 + 50) × 0,1 = **7,4** | Đóng |
| 9-22 | Mốc lớp 0 / 1 / 2 ở +1000 / +2000, tổng 2,2 ± 0,1 = [2,1; 2,3], bỏ ca bội 500, làm mới ở trần 2,9 / 3,1 đỏ, `slowMul` = 1: khớp AC. Còn lỗ ở D-1 | Đóng có D-1 |
| 9-9 | **N1 đóng:** Pass so đúng `min(maxHp − hp, max(1, round(maxHp × 0,01)))` từng nhịp; `maxHp` 100 / 200 / 150 / 40 = 10 / 20 / 20 / 10 HP đúng công thức (150: round(1,5) = 2; 40: sàn 1); không còn "≤ 5 HP" trong TC (`grep`: chỉ còn 4 dòng lịch sử / bảng xử lý ở mục 8, 9, Lịch sử) | Đóng |
| 10-10 | **N2 đóng:** Tiền điều kiện + cột Mở ghi "chạy sau C11, cần `ab`"; 10-10 nằm trong danh sách C11 mục 1 (f); đếm lại "18 TC chạy sau C11" = 8 + 2 + 3 + 1 + 3 + 1 = 18 khớp cột Master; vitest n = 2 chạy trước, e2e chưa chạy được thì TBD "chờ C11", không Fail. X-19 (AC mẹ có 10-10) ghi rõ vitest đường thật, không cần C11: chấp nhận | Đóng |
| 7-2, 7-12-19..21 | 7-2 ô 40 = 8,9 / 7,4 / 7,4, đọc bảng v1.03; 7-12-19 sát thương 8,9, 950 ms; 7-12-20 / 21 nhịp 1150 ms; không còn 9,0 / 4,2 + 4,8 / 3,6 + 3,8 / 1000 / 1200 ms ở TC (chỉ còn trong bảng lịch sử mục 7) | Đóng; xem D-3, D-4 |

**Ca lệch pha 250 ms ở 7-8 (Tiara tự thêm): GIỮ.** Lý do: AC 7-8 cấm rõ "không theo mốc chung `floor(time / 500)`, không làm tròn lên bội 500"; đặt vùng đúng bội 500 chạy tốt cả với bản sai, chỉ ca lệch 250 ms mới làm bản sai "bám mốc chung" lộ ra (tổng 7,4 của b / c cũng không phân biệt được nhịp, nên mốc lớp là tiêu chí chính). Không thêm hành vi: chỉ đổi thời điểm cast trong vitest sim. Cùng kiểu với 9-22 (AC cho phép) và 9-9 (chồng vùng lệch 250 ms, AC B12b). Đề xuất (không chặn) cho Celine: thêm 5 chữ "đặt lệch pha 250 ms" vào AC 7-8 để TC không đi trước AC.

### Phát hiện mới

| # | Mức | TC | Phát hiện | Đề xuất |
|---|---|---|---|---|
| D-1 | Trung | 9-22 | Bước đo ghi "tổng sát thương hết 5 s" nhưng không ghi "gồm độc chạy tiếp sau khi vùng tắt (tới +7000 ms)"; 7-8 thì có. Công thức 2,3 = 0,1 + 11 × 0,2 của bảng số v1.03 là 12 nhịp tới +7000 ms. Tester đọc ở +5000 ms sẽ ra khoảng 1,4 và ghi Fail oan | Thêm câu "đo tới khi độc hết (+7000 ms), gồm độc chạy tiếp" vào bước và kết quả 9-22 |
| D-2 | Trung | 3-1, 3-14, 6-5, 6-7, 7-4, 7-7, 7-9, 7-12-06 / 12 / 18 / 24, 7-12 tổng (mục "Mỗi dòng"), bảng bảng số mục 2.1 (dòng 207, 213, 219, 225), đầu TC ([TẠM-K1]) | **`spreadDeg` là GÓC TOÀN PHẦN (Jarvis chốt):** các TC viết "nửa góc `spreadDeg` 30°" và đòi đọc dữ liệu `spreadDeg` = 30. Theo chốt: chùm buff `spreadDeg` = **60** (nửa góc 30°; ca biên 29° nhận / 31° không giữ nguyên). Đọc 30 là bản sai | Sửa các TC trên: đọc `spreadDeg` = 60 (nửa góc 30°). Cần Celine / Kane sửa cùng chữ ở US (AC 3-1, 3-14, 7-4, 7-7, 7-9) và bảng số mục 7 để ba nơi khớp |
| D-3 | Thấp | 6-5 (và 6-7, 7-3, 7-5, 7-6, 7-10, 7-12-03 / 09 / 15 / 27, mục "Mỗi dòng") | Chùm độc ghi "`spreadDeg` ≤ 3° (nửa góc)". Theo chốt toàn phần, "≤ 3" là toàn phần (nửa góc ≤ 1,5°); nhãn "(nửa góc)" ở 6-5 sai nghĩa. Ngưỡng ≤ 3 vẫn đo được, 5 / 5 bong bóng trúng còn dễ hơn | Bỏ chữ "nửa góc" ở 6-5; ghi "toàn phần ≤ 3°" (Kane xác nhận số 3 vẫn là toàn phần) |
| D-4 | Thấp | 7-2; 7-12-21 | (a) 7-2 trỏ bảng số v1.03, AC 7-2 của US v1.04 vẫn ghi "v1.02 mục 3": TC đúng hơn US, đề xuất Celine đổi chữ AC. (b) 7-12-21 (dạng c) viết "không có lớp lúc đặt" nhưng thiếu mốc "lớp 1 ở +1150 ms" như 7-12-20 | Đồng nhất 7-12-21 với 7-12-20 |

Số đếm: 212 TC, 212 mã không trùng, 71 TC có `[TẠM` (script `python3 -I`, khớp bảng master). Truy vết 163 / 163 giữ.

**Điều kiện giao Tester:** Tiara sửa D-1, D-2 (D-3, D-4 cùng lượt); không cần soát lại toàn bộ, chỉ `git diff` các dòng đó.

Tư duy phía sau (v1.04): chỉ soát 4 TC bị kéo theo + 7-2 / 7-12-19..21 bằng `git diff` và tính lại số 8,9 / 7,4 bằng tay thay vì tin bảng xử lý Tiara tự khai. Nguồn: US v1.04 mục 6.8, bảng số v1.03, chốt `spreadDeg` toàn phần của Jarvis. Giả định: "đo hết 5 s" của US 9-22 là mơ hồ chứ không cố ý chặn ở +5000 ms (vì 2,3 chỉ ra được khi tính tới +7000). Độ tin cậy: cao cho N1 / N2 / số học; trung bình cho D-2 (cần Kane xác nhận số 60 ở dữ liệu).

## Soát lại v1.05 (thẻ K-251231-709)

Đối tượng: `TC-097-DUOC-SI.md` v1.05 (Tiara, `46015f35`) so với v1.04 (`9f45daaa`). Đối chiếu: US v1.05 và bảng số v1.04 (`d34eff33`), mã `106e7bcb` (chỉ đọc), `REVIEW-DUOC-SI-C3C11.md` (Ben, `c7c493b7`). Không chạy TC / test, không sửa TC / US / mã. **Kết luận: ĐẠT CÓ ĐIỀU KIỆN** (1 Cao, 0 Trung, 1 Thấp; 5 lỗ phủ P2..P6).

| Mục | Kết quả |
|---|---|
| D-1 (9-22 đo tới +7000 ms) | Đóng |
| D-2 (chùm buff `spreadDeg` 60) | Đóng: khớp mã (`potion` dạng nón dùng cos(`spreadDeg`/2), 29° nhận / 31° không); các dòng 3-1, 3-14, 6-7, 7-4, 7-7, 7-9, 7-12-06 / 12 / 18 / 24 đã đổi |
| D-3 (chùm độc / đòn thường "góc toàn phần") | Đã sửa chữ, nhưng **chữ này sai so với mã**: đề xuất v1.02 của chính tôi cũng sai, xem D-5 |
| D-4 (7-2 bảng số v1.04; 7-12-21 mốc +1150 / +5750) | Đóng (1150 × 5 = 5750) |
| Đếm | 212 TC, 71 TC `[TẠM]` (script `python3 -I`, khớp) |

### Tính lại 6-5 (độ lệch bong bóng ngoài cùng ở 3,9 ô)

Phép tính của Tiara đúng số học (249,6 × tan 1,5° = 6,5 px) nhưng sai tiền đề. Với đạn, mã coi `spreadDeg` là **góc giữa hai bong bóng kề nhau**, không phải góc toàn phần: `world.ts` (đòn thường) và `skills.ts` `power_shot` (chiêu) đều dùng góc `(i − 2) × spreadDeg`. `spreadDeg` 3 cho 5 góc −6°, −3°, 0°, +3°, +6° (toàn phần **12°**). Chỉ nón buff coi là toàn phần.

Đường bong bóng đi qua tâm bé, nên lệch ngang ở 249,6 px: góc 3° = 13,1 px; góc 6° = **26,1 px**. Trúng khi lệch ≤ bán kính quái + 9. Quái có bán kính 15..18 nên bong bóng ngoài cùng chỉ trúng quái bán kính 18; bán kính 15..17 chỉ trúng **3 / 5** (tính tay + mô phỏng nhịp 60 Hz; chưa chạy game).

| # | Mức | TC | Phát hiện | Đề xuất |
|---|---|---|---|---|
| D-5 | **Cao** | 6-5 (kèm 7-3, 7-5, 7-6, 7-10, 7-12-03 / 09 / 15 / 27, "Mỗi dòng") | AC 6-5 đòi chùm ≤ 3° toàn phần, 5 bong bóng cùng trúng 1 quái ở 2..4 ô; mã cho 12°. TC kiểm dữ liệu `spreadDeg` ≤ 3 nên xanh dù góc thật sai. Câu "≈ 7 px ≤ bán kính, lớn hơn thì đổi quái to hơn" làm Tester chọn quái to cho tới khi xanh, che mất lỗi | Jarvis / PO chốt: (a) giữ AC, Dev đổi góc bước còn 0,75 (toàn phần 3°), TC đo góc của `vel` 5 viên (max − min ≤ 3°); hoặc (b) AC đổi thành "3° giữa hai viên". Dù chọn gì: 6-5 dùng quái mẫu **bán kính 15**, kỳ vọng 5 / 5 ở 2 ô và 3,9 ô, không đổi quái; bỏ số 7 px (mã hiện tại: 3,9 ô ra 3 / 5) |
| D-6 | Thấp | 9-22 | "đọc ở +5000 ms chỉ ra khoảng 1,4": đếm nhịp ra 1,5 (tới đúng +5000) hoặc 1,3 (trước +5000) | Ghi "1,3–1,5" |

### P1..P6 của Ben đã có TC nào bắt chưa (đọc TC, không chạy)

| Ben | Trạng thái | TC gần nhất | Ca đề xuất (chưa viết vào tệp TC) |
|---|---|---|---|
| P1 Vạc nổ quá 3 lần | **Có** (suy luận): 7-10 đòi tổng ≤ 3 lần nổ mỗi cast, cả 3 vũ khí | 7-10 | Không bắt buộc: thêm ca dạng b 10 quái sẵn 4 lớp → đúng 3 lần nổ (mã `106e7bcb`: 26) |
| P2 "Chơi tiếp", mời giữa ván | **Chưa**: 10-8 chỉ bắt tin `start` từ sảnh; không TC nào nhắc hai cửa này | 10-8 | Host Dược Sĩ + khách 0.9.6 thắng màn → bấm lần lượt Chơi tiếp / Chơi lại / Về làng: `buildNextStart` = `null`, 0 tin `start` / `seat` chứa `alchemist` / `flask`. Mời giữa ván 2 chiều (máy 0.9.6 vào tổ có Dược Sĩ; Dược Sĩ vào tổ có máy 0.9.6): `inviteBlock` = 🔄, 0 tin |
| P3 giật khi buff tốc độ | **Chưa chắc bắt**: 3-9, X-11 không buộc gắn buff ở host, chỉ chạy thẳng, so trị tuyệt đối (RTT 220 ms: 25,6 ≤ 25,8 vẫn xanh), ngưỡng kéo lại > 1 ô (64 px) trong khi trượt 45 px | 3-9, X-11 | Dược Sĩ ở HOST thả Chạy Nhanh (+25 %) thật lên bé khách; RTT 80 và 220 ms; chạy phải 100 khung rồi thả cần. Kỳ vọng: khách dẫn host (dương) khi đang chạy; trượt sau thả ≤ 6 px [TẠM] (không buff 3,6; khách biết mức 4,6; lỗi 45 / 81); bước mỗi khung 4,57 ± 0,1 |
| P4 chuyển chủ phòng khi quái đang độc | **Chưa**: 0 TC | — | Quái thường 3 lớp độc ở phút 5 → `promoteMirror` → đọc `poisonStacks`, `poisonUntil` = 0; thêm 1 lớp, chạy 1 giây: mất ≤ 2 nhịp × (số lớp × 0,1 × ATK), không nhịp nào trước +500 ms (lỗi: 601 nhịp, 5409 máu). Boss giữ nguyên lớp và nhịp |
| P5 4 chiêu Vạc không nhận thưởng hệ lên boss | **Chưa chắc bắt**: 8-7 ghi "cùng chiêu Độc dược", không buộc dạng b | 8-7, 5-2 | 6 món Pháp Chế, `elements` bật, boss: Độc mốc 10, 20, 30, 50 × dạng b, đo có / không bộ: ×1,08 (± 1 HP mỗi đòn), bằng quái thường đối chứng (lỗi: ×1,00) |
| P6 đòn nổ mất hệ Độc dược | **Chưa**: 5-10 chỉ đo 4 nhịp độc dù AC 5-10 ghi "nhịp **và nổ**"; 8-7 không tách phần nổ | 5-10, 8-7 | Quái thử hệ Sinh Vật: Độc Tích Lớp và Dịch Bùng Phát đủ lớp → đo riêng phần nổ: ×1,25 (3,16 ATK → 3,95); phần lan của Bong Bóng Ngủ Gật a ×1,25 (0,90 → 1,13). Lỗi: ×1,00 |

**Điều kiện giao Tester:** giao được ngay các TC còn lại; giữ 6-5 ở TBD (PIC Jarvis / PO) đến khi chốt D-5; Tiara bổ sung ca P2, P4, P6 (AC đã có: 10-8, 5-10) và siết 3-9 / 8-7 (P3, P5) trước khi Tester chạy các TC đó. Ở `106e7bcb`, P1..P6 là lỗi Ben đã đo: TC chạy trên bản này có thể đỏ đúng.

Tư duy phía sau (v1.05): tính lại 6-5 từ mã thay vì từ chữ US, vì số 7 px chưa ai đo; đọc `git diff` và các TC dính P1..P6, không soát lại phần không đổi. Giả định: số đo P1..P6 của Ben đúng (không chạy lại). Độ tin cậy: cao cho công thức góc (đọc hai chỗ mã); trung bình cho số trúng 3 / 5 và cho "7-10 bắt được P1" (chưa chạy).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-31 | +mục Soát lại v1.05: D-1, D-2, D-4 đóng; D-5 Cao (`spreadDeg` của đạn là góc bước, chùm thật 12°), D-6 Thấp; P1 có TC, P2..P6 chưa đủ; Đạt có điều kiện (K-251231-709) | (QC) Helen |
| v1.02 | 2026-12-31 | +mục Soát lại v1.04: N1, N2 đóng; ca lệch pha 250 ms ở 7-8 giữ; 2 Trung (đo 9-22 thiếu "độc chạy tiếp", `spreadDeg` toàn phần = 60), 2 Thấp; Đạt có điều kiện (K-251231-697) | (QC) Helen |
| v1.01 | 2026-12-31 | +mục Soát lại v1.03: 9 / 10 mục Đóng, B2 chờ Ben; N1 và N2 cần sửa nhỏ; kết luận Đạt có điều kiện (K-251231-687) | (QC) Helen |
| v1.00 | 2026-12-31 | Bản đầu: soát TC-097 v1.02 theo US v1.02, bảng số v1.02, TECH v1.03 mục 11.4; 3 Cao, 3 Trung (+1), 3 Thấp; kết luận Đạt có điều kiện (K-251231-680) | (QC) Helen |
