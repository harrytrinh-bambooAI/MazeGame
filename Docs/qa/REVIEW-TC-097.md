# K-251231-667 · Soát QC lead TC-097 Dược Sĩ v1.00 và TC-097G Giáp + T4 v1.00
Phiên bản: v1.00 · 2026-12-31 · (QC) Helen (QT-1) · thẻ K-251231-667 · chỉ báo lỗi, không sửa TC / US · kết luận cả hai bộ: **ĐẠT CÓ ĐIỀU KIỆN**

Đối tượng: `Docs/qa/TC-097-DUOC-SI.md` v1.00 (Tiara, `e6e01001`; 204 TC) và `Docs/qa/TC-097G-GIAP-T4.md` v1.00 (June, `fe33f133`; 90 TC), nhánh `docs/tc-093`.
Đối chiếu (đọc 31/12/2026, `origin/docs/us-093` @ `b667b1e2`): `US-097-DUOC-SI.md` v1.00 (sẽ lên v1.01 ở K-662), `US-097-GIAP-T4.md` v1.00, `DUOC-SI-SKILL-NUMBERS.md` v1.01 (sau PD-666..673), `PO-DECISIONS.md` v1.77 (PD-666..673), `K565-REVIEW-TC-096.md`. Không chạy TC (chưa có mã).

## 1. Kiểm bằng máy (script riêng, không dùng số tự báo)

| Kiểm | TC-097 Dược Sĩ | TC-097G Giáp |
|---|---|---|
| Mã AC / FC lấy từ US hiện tại (cột 1 của bảng AC) | 156 (149 AC + 7 FC), 0 trùng | 82, 0 trùng |
| AC / FC không có TC | 0 | 0 |
| TC trỏ AC lạ | 0 | 0 |
| Mã TC | 204, 0 trùng | 90, 0 trùng |
| TC không có AC ở cột 2 | 48 (30 ma trận 7-12-xx + 18 X chéo: đúng thiết kế, các AC của chúng đã có TC 1-1) | 3 (P-1..P-3: đúng thiết kế) |
| Master: ưu tiên | High 149 · Med 55: khớp | High 79 · Med 11: khớp |
| Master: TC có nhãn | `[TẠM-Q]` 68: khớp. Thêm 4 TC `[TẠM-G..]` / `[TẠM-ngưỡng]` (2-6, 3-5, 5-9, 12-5) nên tổng TC có `[TẠM]` ở cột Mở là **72**, không phải 68 | `[TẠM]` ở cột Mở 24: khớp |
| Số học trong expected (mẫu kiểm tay bằng công thức) | n/a | 1-2, 1-3, 1-9, 2-2, 4-2, 4-3: floor(M × 0,04 × diff) đúng cả 10 số (400/493/250/99/300/200/370/246/125/49) |

Độ phủ AC → TC: **156/156** và **82/82**. Kết luận truy vết: ĐẠT. Các lỗi dưới đây là lỗi chất lượng và đồng bộ, không phải thiếu phủ.

## 2. Phát hiện: TC-097-DUOC-SI v1.00 (Tiara)

| # | Mã TC | Mức | Lý do | Đề xuất sửa |
|---|---|---|---|---|
| D1 | 7-12-02, 03, 05, 06, 08, 09, 11, 12, 14, 15, 17, 18, 20, 21, 23, 24, 26, 27, 29, 30 (20/30 ô, mọi ô dạng b và c) | **Cao** | Cột mana và hồi chiêu ghi "dữ liệu [TẠM-Q-Kane-1]" trong khi `DUOC-SI-SKILL-NUMBERS` v1.01 mục 3 đã có số cho 30/30 ô (vd. b: mana 16 / hồi 4,4 s; c: 16 / 4,5 s). Không số thì không đo được: build sai mana dạng b, c vẫn Pass 20 ô. Lặp lỗi #3 K565 | Điền 20 ô theo bảng mục 3 (sai số 0); nhãn đổi thành `[TẠM]` theo số Kane, không phải "dữ liệu" |
| D2 | 7-12-04..06, 10..12, 16..18, 22..24, 28..30; 7-4, 7-7, 7-9, 7-11 | **Cao** | Expected viết "3 dạng giống số buff và hạn, chỉ khác vùng nhận" và "+20 % 6000 ms" cho cả a / b / c. Bảng số v1.01: dạng b = 80 % giá trị (Sức Mạnh +16 %, Chạy Nhanh +20 %, Giáp +20 %, Phước 5 %, Mưa 12 %), dạng c = 70 % thời gian (4,2 s / 3,5 s). Bản build đúng bảng số sẽ Fail, bản sao số dạng a sang b, c lại Pass | Mỗi ô ghi đúng giá trị và hạn của ô đó theo bảng số; 7-4 / 7-7 bỏ câu "3/3 giống" |
| D3 | 3-1, 3-2, 7-4, 3-7 | **Cao** | PD-668: bình dạng a ném tới **1 bạn gần nhất** trong tầm (không pet, không bạn ngã), hết bạn rơi lên mình; b vùng quanh mình; c bạn trúng chùm; bỏ "vùng nổ tại điểm rơi". 3-1 viết ngược: "A trong bán kính vùng nhận, B ngoài không, bình KHÔNG tự nhắm bạn gần nhất" | **Đổi ngay.** 3-1 tách 3 dạng; dạng a: 2 bạn ở 2 khoảng cách khác nhau, đúng 1 bạn gần hơn nhận, bạn ngã / pet bỏ qua, hết bạn thì lên mình. Cách chọn khi hòa khoảng cách: chờ Ben (B5), ghi `[TẠM-Q-Ben-B5]`. Bỏ `[TẠM-Q-PO-2]` |
| D4 | 3-5, 4-8, 10-10, X-6, 7-11; 4-7 | **Cao** | PD-666: hai nguồn Dược Sĩ cùng loại **cộng dồn tới +30 %**, cùng nguồn không chồng (làm mới), không nhân. TC đang đòi "lấy mạnh nhất, +20 % không +40 %" (3-5, 4-8, 10-10 "trùng loại lấy mạnh nhất"). Bản đúng PD-666 sẽ Fail 4-8 và 10-10 | **Đổi ngay.** 2 bình +20 % + 20 % = +30 % (không +40 %), đảo thứ tự A→B / B→A cùng kết quả; cùng nguồn bấm lại: làm mới hạn, vẫn +20 %; 3 nguồn trở lên vẫn +30 %. Thêm TC trần (AC mới Celine sẽ có): bình đơn + Mưa + Phước ≤ +30 % mỗi loại, 4-7 thêm ca có buff ở mức trần. Bỏ nhãn `[TẠM-G6]` ở 3-5 |
| D5 | 2-5, 2-7, 7-6, 7-10, X-12; 7-12-13..15, 19..21 | **Cao** | PD-667: trần lớp độc **6** (Vạc a lên 6, b / c 5). 2-5 viết trần 5 ("không bao giờ 6, lớp 7"), X-12 "Lớp ≤ 5". 2-7 trần độc "(dữ liệu)": số có rồi, 6 lớp × 0,1 ÷ 0,5 s = **1,2 hệ số / s** mỗi quái. 7-6 và 7-12-13..15 viết "+1 lớp mỗi lần trúng": bảng số v1.01 là 2 lớp mỗi lần (dạng c: tối đa 2). 7-10 thiếu "tối đa 3 lần nổ chuyền" của bảng số | **Đổi ngay.** 2-5: áp 8 lần, lớp tăng 1..6 rồi dừng, lần 7, 8 chỉ làm mới `poisonUntil`; 2-7: mọi cửa sổ 1 s ≤ 1,2 × hệ số trên mỗi quái (n = 1, 2, 3); 7-6: +2 lớp, nổ ở lần đạt ≥ 3 lớp; 7-10: thêm đếm nổ chuyền ≤ 3. Bỏ `[TẠM-Q-PO-3]` |
| D6 | 7-5, 7-12-07..09 | **Cao** | PD-672 + bảng số: quái trúng đầu **tính vào** 3 quái (a 3, b 0 vì không nhảy, c 2). 7-5: "tối đa 3 quái nhận thêm (không tính quái trúng đầu); quái thứ 4 không nhận". Cho nhầm b: 7-12-08 vẫn "nhảy tối đa 3" trong khi dạng b không nhảy | Sửa theo từng dạng a 3 / b 0 / c 2; ghi `[TẠM-Q-Ben-B3]` (Ben chưa chốt cách tính quái đầu, PD-672) |
| D7 | 7-12 (chung), 7-12-01..30 | **Cao** | Expected chung chỉ gồm: không ném lỗi, "có hiệu ứng (≥ 1 bản ghi)", trừ đúng mana, hồi đúng chiêu. Bán kính, số lớp, thời gian, số nổ nằm ở cột "Hiệu ứng riêng" nhưng không nói là tiêu chí Pass. Build sai bán kính / số lớp vẫn qua 30 ô. Đây đúng là lỗi #3 K565 (30 TC thay vì 30 ô) | Ghi rõ: mỗi ô Pass chỉ khi bán kính, số lớp, thời gian, số lần nổ / nhảy, giá trị buff khớp bảng số v1.01 (sai số 0); "có hiệu ứng" = số bản ghi vùng / đạn / buff / lớp, nêu cách đếm |
| D8 | 7-9, 7-12-22..24; 7-11, 7-12-28..30 | Trung | PD-669 đã chốt số: Phước **+6 % mỗi bạn** (b 5 %, c 6 % 4,2 s), tối đa 5 bạn = +30 %, tính cả mình, không pet; ca n = 5 và n = 6 (n = 6 vẫn +30 %). Mưa **+15 %** mỗi loại 5 s (b 12 %, c 3,5 s), dưới trần +30 %. TC còn viết "trần `blessCap` (dữ liệu)", "mỗi bé mạnh hơn khi n tăng" (không đo được) | Thay bằng số: n = 1 → 6 %, 2 → 12 %, 5 → 30 %, 6 → 30 %; ca Mưa + bình đơn kẹp trần. Bỏ `[TẠM-Q-PO-5]`, `[TẠM-Q-PO-6]` (còn `[TẠM]` tới khi đo S97-23) |
| D9 | 3-4, 4-2, 4-3, X-3, 7-7, 7-12-16..18 | Trung | PD-672: cơ chế buff Giáp quy đổi thế nào **chờ Ben (B6)**; ràng buộc PO chỉ là không dùng hệ số < 1 lên sát thương nhận trước kiểm đỡ đòn. 4-3 / X-3 cứng "sát thương = đỡ đòn × Giáp 1 lần, tính tay" và 3-4 cứng "`def` × 1,25" như đã chốt | Giữ ca 4-2 (cấm đảo đỡ đòn: đã đúng PD-659 d). 3-4, 4-3, X-3 thêm nhãn `[TẠM-Q-Ben-B6]`, công thức tính tay đổi khi Ben trả lời |
| D10 | 1-9, 1-10, 10-4, 10-5, X-16, 11-6 | Trung | PD-671: **O2 bỏ** (chỉ migrate 4 → 5), **O3 bỏ** (không lời nhắc chữ ở sảnh, chỉ 🔒), **O1 giữ** (60 hạt, nguồn "tiền lệ AC-096-12-6"). 1-9 vẫn kiểm bản lưu v3, v2; 10-4 "lời nhắc ≤ 12 từ"; 10-5 "🔒 + lời nhắc" | **Đổi ngay.** 1-9 chỉ 4 → 5 (2 ca có / không Sát Thủ); 10-4, 10-5: ô khoá có 🔒 và **0 node chữ** (đếm text node = 0); 11-6 ghi nguồn tiền lệ. 1-10, X-16 (bản lưu 5 bị bundle cũ đọc, chữ "cập nhật game" là lỗi đọc file, không phải sảnh bé) giữ |
| D11 | 1-2, 1-3, 1-4, 10-9, X-8; 2-4, 7-3, 7-8, X-17; 8-5, 8-7; 1-1, 1-8, 6-6 | Trung | PD-670 nhận mặc định: Q-PO-1 (`cls3` độc lập `cls2`), Q-PO-4 (độc boss chỉ trừ máu, không chậm / 💤), Q-PO-7 (Pháp Chế +8 % `elementDamage`, chỉ khi `elements` bật, **áp cả boss**, Thầy Thuốc không thưởng hệ), Q-PO-8 (G11, G13 nhận). 8-7 còn "ghi rõ 1 trong 2 trong Remark" và `tay (PO)` | Bỏ nhãn `[TẠM-Q-PO-1/4/7/8]` ở 14 TC liệt kê (còn `[TẠM]` theo PD, độ tin cậy 80 %). 8-7: đổi thành vitest: số boss = số quái thường × cùng hệ số; 0 `elementDamage` ở Thầy Thuốc; `elements` tắt = 0 |
| D12 | X-1, 11-1, 11-4, 12-8 (bài 0 hình tạm) | Trung | Cổng "0 hình tạm" cho phép "ngoại lệ có `tệp:dòng` + Mia ký": 1 ngoại lệ là cổng xanh, bài 0.9.6 lặp lại. Thêm xung đột: grep glyph tạm có 💤 (X-1 b, 11-4) trong khi 11-3 / 2-3 đòi quái chậm có "icon 💤 hình thật" | Ngoại lệ nằm trong 1 tệp danh sách, cổng in số ngoại lệ; ở 10 điểm gắn hình ngoại lệ = 0 (không có ngoại lệ). Nói rõ 💤 là khung atlas, không phải ký tự Unicode; grep quét ký tự, so khung atlas bằng tên |
| D13 | 4-5, 8-11, 8-12, 10-17, 11-13, 12-7, 12-8 | Thấp | Expected kết thúc bằng "Ben ký" / "Mia ký 'ngầu'" / "Jarvis ký": không đo được bằng máy. 4-5 chờ bảng đường `takeHit` của Ben (chưa có) | Tách phần quét bằng máy (grep, đếm, so băm) khỏi phần ký; phần chỉ người ký ghi loại `tay`. 4-5: TBD tới khi có bảng Ben |
| D14 | X-7, X-8 | Thấp | X-7 có 3 biến thể (host tắt / khách bật; host bật / khách tắt; bundle thật) nhưng thiếu "hello không có `f`" (đã có ở 10-4). X-8 7 tổ hợp không nói máy nào là host (lỗi #8 K565 nhẹ) | Thêm biến thể hello không `f`; X-8 ghi host cố định hoặc lặp tổ hợp theo vai host |
| D15 | 12-1, X-9, X-10 | Thấp | "35/35" không nói cách đếm: `baseline.json` ở tag v0.9.6 có **32** kịch bản (đã đếm), nên 35 = 32 + 3 bitparity? Mốc `scenarios.ts:15` là số dòng: dòng đổi thì đỏ oan (đã kiểm ở v0.9.6, dòng 15 là `WEAPON = {…, assassin: 'sword'}`) | Ghi cách đếm (32 + 3); kiểm "đúng 1 hunk trong `scenarios.ts`, nội dung thêm `alchemist`" thay cho số dòng |
| D16 | 10-11, 10-14 | Thấp | 10-11 "ván chạy trọn không lỗi; buff / độc hoạt động" không số. 10-14 "Xem TC-097-3-9; kết quả giống nhau" tham chiếu nhau, không đo | 10-11: nêu mốc (số lần buff áp, số nhịp độc, 0 `console.error`); 10-14 bỏ hoặc nêu số riêng |
| D17 | Đầu tệp, §4.2, 12-5 | Thấp | TC đồng bộ US v1.00 và bảng Kane trước PD-666..673; 12-5 "ghi Đạt / Không đạt từng ngưỡng" không chép số ngưỡng (nằm ở `NGUONG-DO-NGHE-AN.md`) | TC lên v1.01 sau khi US v1.01 (K-662): đồng bộ nhãn, PD-666..673, bảng số v1.01; chép số ngưỡng vào 12-5 |

Tổng TC-097: **Cao 7 · Trung 5 · Thấp 5** (17 phát hiện).

## 3. Phát hiện: TC-097G-GIAP-T4 v1.00 (June)

| # | Mã TC | Mức | Lý do | Đề xuất sửa |
|---|---|---|---|---|
| G1 | 9-6, X-1 | **Cao** | (a) "máy cũ (`t4Live` tắt)" là máy giả lập; bộ Dược Sĩ dùng bundle v0.9.6 THẬT (10-4, 1-10) và K565 #8 đã đòi như vậy. (b) 9-6 gộp 2 hướng ("host bật, khách tắt và ngược lại") vào 1 expected. (c) Expected "máy cũ bị chặn rõ ràng, **hoặc** cỗ máy tắt cho cả ván": hai hành vi khác nhau, bản nào cũng qua | Chốt 1 hành vi theo luật `eng` có sẵn (Ben xác nhận); tách 9-6 thành 2 ca (host bật / khách tắt, host tắt / khách bật) mỗi ca 1 expected; thêm ca bundle thật v0.9.6 (worktree `--detach v0.9.6`) và hello cũ không có cờ |
| G2 | 10-7, 2-7, 5-9, 5-10 | **Cao** | Bài "0 hình tạm": 10-7 chỉ "hình là hình thật; PO review ký", không có quét máy (TC-097 có X-1: đếm khung atlas, grep glyph, so băm). 2-7 yêu cầu "icon 🛡💥 đứng trước chữ": emoji là hình tạm đúng loại bài 0.9.6. 5-9 tương tự (📜, 🔒) | Thêm TC quét: 10 điểm gắn hình T4 / Vỡ giáp, đếm khung atlas thật, grep glyph (🛡, 💥, 📜, ★) ở màn T4 / Kho / Vỡ giáp, so băm tên khung; ngoại lệ = 0 ở 10 điểm. Nếu AC chính US cho phép emoji: đề xuất BA kèm mã AC |
| G3 | 1-6, 3-3 (thiếu TC) | Trung | Bài "buff đường thật": cỗ máy có trần `cap` tuyệt đối, nhưng không TC nào cho bé có **buff Sức Mạnh của Dược Sĩ (đến +30 %, PD-666)** đánh boss qua `characterGear → applyGear → applyKit`: `engine: true` có vượt `cap` không; nguồn khác nhân đúng 1 lần. 1-6 liệt "5 nguồn" không có buff. 3-3 chỉ có `kitDmgMul` | Thêm TC: bé có cỗ máy + buff +30 % dựng bằng đường thật; `engine: true` ≤ `cap` mỗi giây; các nguồn khác ×1,3 đúng 1 lần; so với bản không buff |
| G4 | 8-1, 8-3, 8-5, 8-9 | Trung | 8-1 "đủ 3 trường" không nói 3 trường nào (không đo được); 8-3, 8-5 tính từ log lượt nên chạy được bằng script nhưng ghi loại `tay`; 8-9 chỉ "PO review" | 8-1 liệt 3 trường (ví dụ: thời gian hạ boss, dps cỗ máy tối đa mỗi giây, số vỡ giáp); 8-3, 8-5 đổi thành script `vitest` đọc log, người chỉ xem kết quả; 8-9 giữ `tay` |
| G5 | 5-10, 4-6 | Trung | 5-10 "T4 lớn và sáng hơn T0 … QC chụp" không có số; 4-6 "ảnh lệch ≤ 3 % [tạm, QC chỉnh]" chưa bật giảm chuyển động, ngưỡng chưa chốt (lỗi #13 K565) | 5-10: đo bằng số (kích thước px T4 / T0 ≥ tỉ số nêu rõ; độ sáng trung bình T4 > T0) trên 12 ảnh; 4-6: bật giảm chuyển động, chốt ngưỡng, kèm đếm nút DOM (đã có) |
| G6 | 10-5 | Thấp | Khổ 812×375 sa21 chỉ đo mép dưới ≥ 21 px; thiếu trái / phải ≥ 47 px (lỗi #12 K565; TC-097 12-6 đã đủ) | Đo 4 mép theo `sa: { t:0, r:47, b:21, l:47 }` |
| G7 | 3-1, 3-3, 3-4, 5-8, 5-7, 6-2 | Thấp | Dẫn số dòng (`world.ts:1838`, `lanes.ts:51`, `talentKit.test.ts:105`, `SPEC-093-D2 dòng 139`) dễ lệch; 3-1 dẫn `helen/boss91.probe.test.ts`: không có trên `origin/main` (đã `git ls-tree`) | Dẫn bằng tên hàm / hunk; 3-1 ghi nhánh chứa probe hoặc dựng lại probe từ đầu |
| G8 | 7-7, 8-9, 10-8 | Thấp | 7-7 expected có nhánh "chưa sửa SPRINT: TBD PIC Jarvis": PD-673 / K-661 đã sửa chữ S97-20 ở SPRINT-097; 8-9, 10-8 kết thúc bằng người ký | 7-7: kiểm bằng grep (0 dòng "Dược Sĩ mua được T4" ở SPRINT), bỏ nhánh TBD |
| G9 | 1-8, 7-1, 10-1, P-1 | Thấp | 1-8 chứng minh không có nhánh solo bằng grep tên (`n === 1` / `soloOnly`): bản sai đặt tên khác lọt (nhưng bước so n = 1 với n = 2 đã đo hành vi nên rủi ro thấp). "35/35" như D15 | Giữ so hành vi, coi grep là phụ; ghi cách đếm 35 |

Tổng TC-097G: **Cao 2 · Trung 3 · Thấp 4** (9 phát hiện).

## 4. Có lặp lỗi cũ không (16 lỗi K565)

| Lỗi K565 | TC-097 Dược Sĩ | TC-097G Giáp |
|---|---|---|
| #1 hướng nhìn / dựng điều kiện không rõ | tránh được (5-2 nêu hook dữ liệu thử) | tránh được |
| #3 "có hiệu ứng", tiêu chí nằm cột khác | **lặp** (D7) | không |
| #4 TC tự nới AC | không | không |
| #5 thiếu biên | có biên ở 3-1 và 9-x; thiếu biên chọn bạn gần nhất (D3) | tốt (M = 999, 12 345, 749 / 750) |
| #7 e2e cần dữ liệu không có | tránh được (hook dữ liệu thử ở vitest) | tránh được |
| #8 biến thể máy cũ / hello | 10-4 tốt; X-7, X-8 thiếu nhẹ (D14) | **lặp** (G1) |
| #10 không nêu N / seed | tránh được (8-8: 2000 lượt, seed cố định) | tránh được |
| #11 lệch phiên bản US | có (D17, và D1..D11 vì PD-666..673 mới) | nhẹ (G8) |
| #12 khổ C chỉ mép dưới | tốt (12-6, X-14) | **lặp** (G6) |
| #13 "0 % điểm ảnh lệch" | tốt (ngưỡng 0,1 % + DOM) | lặp nhẹ (G5, 4-6) |
| #2, #6, #9, #14, #15, #16 | không thấy lặp | không thấy lặp |

## 5. Đủ TC cho 4 bài học 0.9.6 chưa

| Bài | Dược Sĩ | Giáp |
|---|---|---|
| 0 hình tạm | Có (X-1, 11-1..4, 12-8); điều kiện: sửa D12 | **Thiếu quét máy** (G2) |
| Buff đi đường thật | Có (4-1..4-8, X-2..X-6); 4-8, X-6, 10-10 phải đổi theo PD-666 (D4) | Có `kitDmgMul` (3-3); thiếu buff Dược Sĩ lên cỗ máy (G3) |
| Cờ ẩn co-op / lệch cờ | Có (10-4..10-9, X-7, X-8, X-16) | Có nhưng yếu (9-6, X-1: G1) |
| Golden n = 1 | Có (12-1, 12-3, X-9, X-10) | Có (7-1, 7-2, 10-1, P-1..P-3) |

## 6. PD-666..673 làm TC [TẠM] nào đổi được ngay (đưa Tiara / June sửa)

Tiara (`TC-097-DUOC-SI`):
- PD-666 (cộng dồn tới +30 %): 3-5, 4-8, 10-10, X-6, 7-11, thêm TC trần; 4-7 thêm ca (D4).
- PD-667 (trần lớp 6, 1,2 hệ số / s): 2-5, 2-7, 7-6, 7-10, X-12, 7-12-19..21 (D5).
- PD-668 (bình a ném 1 bạn gần nhất): 3-1, 3-2, 3-7, 7-4 (D3).
- PD-669 (số Phước, Mưa): 7-9, 7-11, 7-12-22..24, 28..30 (D8).
- PD-670 (Q-PO-1, 4, 7, 8 nhận mặc định): bỏ nhãn ở 1-1, 1-2, 1-3, 1-4, 1-8, 2-4, 6-6, 7-3, 7-8, 8-5, 8-7, 10-9, X-8, X-17; 8-7 thành vitest (D11).
- PD-671 (O1 giữ, O2 O3 bỏ): 1-9, 10-4, 10-5, 11-6 (D10).
- PD-672 (chờ Ben B3, B4, B6, Q-Ben-5): 7-5, 7-12-07..09 giữ theo Kane gắn `[TẠM-Q-Ben-B3]`; 3-4, 4-3, X-3 gắn `[TẠM-Q-Ben-B6]` (D6, D9).
- PD-673 (nhãn): TC dùng "bài 0.9.6" chưa gắn chữ cái (a)..(e): chỉ cần đối chiếu (a) hình, (b) đo, (d) đường thật, (e) đổi số; cờ ẩn không thuộc "3 cổng" (cột 1.1 của tệp coi cờ là 1 trong 4 bài: ghi rõ "bài học", không "cổng").

June (`TC-097G-GIAP-T4`): đổi được ngay chỉ **3 chỗ**: 7-6 (PD-667 + PD-670: độc lên boss theo trần 6 lớp, 1,2 hệ số / s mỗi quái, chỉ trừ máu; thay "trần độc của Dược Sĩ" bằng số), 7-7 (PD-673: SPRINT đã sửa, bỏ nhánh TBD), thêm TC buff +30 % × cỗ máy (G3, từ PD-666). Các `[TẠM]` còn lại của Giáp dựa PD-662..665 và câu Ben, không đổi bởi PD-666..673.

## 7. Kết luận: ĐẠT CÓ ĐIỀU KIỆN (cả hai bộ)

- TC-097 Dược Sĩ: truy vết 156/156, ma trận 30 ô có đủ. Điều kiện trước khi giao Tester lô L1 / L2: sửa D1..D7 (số bảng Kane v1.01 + PD-666..668, 672) trong **v1.01**, đồng thời với US v1.01 (K-662). D8..D12 trước lô L3; D13..D17 gộp v1.01.
- TC-097G Giáp: truy vết 82/82, số học đúng. Điều kiện: sửa G1, G2 trước lô L3 (e2e / co-op); G3..G5 trước L5 (cổng đo); G6..G9 gộp v1.01.
- QC lead duyệt theo bản v1.01 của từng người. Reviewer không sửa TC. Câu cần BA / PO: không phát sinh thêm ngoài đề xuất BA ở G2 (nếu AC cho emoji).

## Tư duy phía sau
Nguồn: hai TC trên `docs/tc-093`, US v1.00 / bảng số v1.01 / PD v1.77 trên `docs/us-093` @ `b667b1e2`, `K565-REVIEW-TC-096.md`, tag `v0.9.6` (kiểm golden và `scenarios.ts:15`). Cách làm: script truy vết riêng (mã AC cột 1 trong US, mã TC cột 1 trong TC), đếm lại ưu tiên / nhãn, đọc từng TC đối chiếu "bản sai nào vẫn qua", so 30 ô ma trận với bảng số v1.01 và 10 con số của Giáp bằng công thức. Giả định: US Dược Sĩ v1.01 theo đúng PD-666..673 (Celine sửa ở K-662); bảng số Kane v1.01 là nguồn số. Độ tin cậy: cao với D1..D7, G1, G2 (đối chiếu trực tiếp chữ); trung bình với D9, D12, G3 (suy từ ý định bài học, chưa thấy mã); thấp hơn với G7 (chỉ kiểm tệp trên `origin/main`, probe có thể ở nhánh khác).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát TC-097 Dược Sĩ v1.00 (17 phát hiện: Cao 7, Trung 5, Thấp 5) và TC-097G Giáp + T4 v1.00 (9 phát hiện: Cao 2, Trung 3, Thấp 4); thẻ K-251231-667 | (QC) Helen (QT-1) |
