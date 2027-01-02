# TC · 1.0.2 «Giữ Đèn» (US-102D, #21) · AC-102D-1..9
Phiên bản: v1.03 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-233 · trước đó K-260101-96 · trước đó K-260101-86 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 01/01/2027): `origin/docs/us-093` @ `8c338b69`: `US-102-GIU-DEN.md` v1.04 (63 AC), `PO-DECISIONS.md` v1.117 (PD-904..912, 924..940, TẠM), `Docs/tech/TECH-102-GIU-CONG.md` v1.01 (thẻ Đ1..Đ5, ma trận mục 8.2); @ `8c338b69`: `BALANCE-101-102.md` v1.02 phần 3 (**CHƯA ĐO**; AC ↔ số ở mục 3.6).

**v1.01:** theo `origin/docs/us-093` @ `875e5b95`, `US-102-GIU-DEN.md` v1.05 (PD-944, 945); lỗi phòng ma khi một mình tải lại đã sửa ở `origin/fix/101-room-small` @ `eb0c5f88`.

133 TC · ưu tiên High 116 / Medium 16 / Low 1 · cách: VS 1, VM 64, ES 0, TB 63, MT 5 · AC 63 / 63

**v1.02:** theo `origin/docs/us-093` @ `e076d774`: `US-102-GIU-DEN.md` v1.06 (63 AC), `BALANCE-101-102.md` v1.07, `TECH-102-GIU-DEN.md` v1.01, PD-1047..1060. Ca ghi «Phải đạt trước khi mở trò»: 7-6-7, 7-6-8, 7-9-2, 7-9-3. Đoạn «Nguồn» phía trên là của bản v1.00, v1.01.

## 0. Quy ước
- Quy ước cột, cách, tầng / lô, trạng thái chạy, relay `ws://localhost`, mốc giữ cũ: như `TC-102-GIU-CONG.md` mục 0.
- **Ca dùng chung:** bước ghi «(= TC-102-x-y-z)» nghĩa là cùng cấu trúc với ca Giữ Cổng đó; nội dung trong dòng này đã đổi sang Đèn và là bản chạy. Chế độ là 💡, cờ và mã máy `lamp`, câu đọc D1..D7 (D3 = V3), V8..V10 dùng chung.
- **Khác Giữ Cổng** (viết kỹ): Đèn ở giữa; quái từ hai phía (BALANCE 3.2; A = trái, B = phải); không ô vai, một vòng sáng 2 ô tính từ mép Đèn, vào ván và dậy ngay ngoài vòng, dừng 1000 ms; có quái phá Đèn như Giữ Cổng (số khởi điểm BALANCE mục 2.9, khoá `lamp` đè); máu Đèn 100; trần 6 chỗ đánh cho CẢ hai phía; danh hiệu «Người Giữ Đèn»; không đèn phụ.
- **Quái bắn xa:** bỏ bé khi cách quá 7 ô VÀ 3 s không trúng đòn (BALANCE v1.02 mục 2.2). Khớp US v1.04 AC-102D-4-4.
- **Thẻ chờ:** `Đ1`..`Đ12` theo `TECH-102-GIU-DEN.md` v1.01 mục 5 (thay Đ1..Đ5 cũ); đợt chạy ở mục 6.
- **Số máy:** ca `TB`, `MT` ghi ở cột «Cách» (số trang / máy, gồm máy chỉ xem danh sách phòng); `VM`, `VS` không cần trình duyệt (0 máy).
- **Số cân bằng (PD-1060):** không chép vào ca; đọc BALANCE và `src/content/data/hold.json` của bản đang kiểm.

## 1. Ca kiểm

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102D-1-1-1 | AC-102D-1-1 | cờ Giữ Đèn, Giữ Cổng, `coop` mở; relay cục bộ; 667×375 (`&sa=0,59,21,59`) và 932×430 | (= TC-102-1-1-1) TB: mở tạo phòng, đo khung thẻ 💡 | Đúng 1 thẻ 💡 «Giữ Đèn», riêng với 🏰 và 🔦; 5 thẻ một trang, 0 ◀ ▶; thẻ ≥ 44×44 px; `scrollHeight` ≤ `clientHeight`; **[CHỜ H-63]** | TB (1 máy) | High | L4 | Đ9 |
| TC-102D-1-2-1 | AC-102D-1-2 | như trên, chặn tải ảnh thẻ ở lượt 2 | (= TC-102-1-2-1) MT: chụp thẻ, Dom soát; TB: lượt ảnh hỏng | Ảnh thấy đủ: Đèn Trụ ở giữa, quái đi tới, bé đứng giữ; icon 💡 đứng trước chữ; ảnh và icon khác 🏰 và 🔦; ảnh không tải: icon 💡 to, vẫn chọn được | MT (1 máy) | Medium | L4 | Đ9 |
| TC-102D-1-3-1 | AC-102D-1-3 | như trên, bật âm | (= TC-102-1-3-1) TB: chạm thẻ, ghi lời đọc; chạm lần 2 | Thẻ viền sáng + ✓; đọc D1 đúng 1 lần mỗi lần chạm; 3 hình không chữ theo thứ tự đứng cạnh Đèn, đánh quái đang tới, Đèn còn sáng là thắng | TB (1 máy) | High | L4 | Đ9 |
| TC-102D-1-4-1 | AC-102D-1-4 | đội trưởng bản mới; ghế 2 là (a) bản `v0.9.6`, (b) tắt cờ `lamp`, (c) có `gate` nhưng thiếu `lamp` | (= TC-102-1-6-1) TB: chọn 💡; chạm 🚀; lặp với giảm chuyển động; rồi đổi sang 🌀 | Cả (a)(b)(c): 🚀 mờ 🔒, 0 tin `start`, không đếm; chạm: rung (giảm chuyển động: 0 rung) + đọc V9; dòng bé đó 🔒🔄; đổi sang trò bé đó chơi được thì 🚀 sáng lại. Ở (c) chọn 🏰 thì bắt đầu được | TB (2 máy) | High | L4 | Đ4, Đ9 |
| TC-102D-1-5-1 | AC-102D-1-5 | cờ Giữ Đèn tắt, Giữ Cổng bật | (= TC-102-1-7-1) TB: mở tạo phòng, vào phòng, chơi 1 ván 🌀 | 0 thẻ 💡, 0 chữ «sắp có»; ván 🏰 và 🌀 chạy tới kết quả; 0 lỗi console | TB (1 máy) | High | L4 | Đ1, Đ9 |
| TC-102D-1-5-2 | AC-102D-1-5 | cờ Giữ Đèn tắt | VS: chạy lại TC-102-K-1, K-2, K-7 với cờ `lamp` tắt và bật | golden + bitparity xanh, diff golden chỉ 1 dòng `scenarios.ts`; mê cung 0 bit khác; tin mạng chế độ cũ 0 byte khác | VS | High | L1 | Đ1 |
| TC-102D-2-1-1 | AC-102D-2-1 | 1 bé tạo phòng, có mạng; thêm ca phòng 2 ghế: bạn đóng tab chưa quá 150 s (ghế còn giữ), và bạn rời hẳn (PD-938) | (= TC-102-2-1-1) TB: chọn 💡, 🚀; đổi sang 📜, 🌀 và nhìn nút; lặp với 2 ca có bạn | Một mình: 🚀 sáng, vào tới ván thật (thấy map Giữ Đèn trong 10 s), ván đúng 1 ghế; 📜 / 🌀: 🚀 mờ 👤+. Bạn vắng ≤ 150 s: còn 2 ghế, và vì không còn bạn nào đang nối nên ⏸ dừng ván (PD-1055). Bạn rời hẳn: 1 ghế, ⏸ dừng ván | TB (1 máy) | High | L4 | Đ4 |
| TC-102D-2-1-2 | AC-102D-2-1 | 1 bé, không có mạng (cắt relay trước khi mở tạo phòng) **[CHỜ H-63 · ca này sẽ đổi]** | (= TC-102-2-1-2) TB: mở Làng, thử tạo phòng, rồi chơi mê cung thường; tìm mọi lối vào 💡 | Không có thẻ 💡 và 0 lối vào Giữ Đèn nào khác; mê cung thường chơi được; 0 lỗi console | TB (1 máy) | High | L4 | Đ4 |
| TC-102D-2-2-1 | AC-102D-2-2 | phòng 2 bé, rồi 3 bé | (= TC-102-2-2-1) TB: 🚀; đọc máu Đèn, số đợt, mã màn trên mọi máy ở lúc vào và sau đợt 1 | Đếm 3-2-1; 100 % bé vào cùng map Giữ Đèn (không phải map Giữ Cổng); mọi máy cùng máu Đèn, cùng số đợt (lệch ≤ 1 tin ảnh) | TB (3 máy) | High | L4 | Đ4 |
| TC-102D-2-3-1 | AC-102D-2-3 | 667×375 (`&sa=0,59,21,59`) và 932×430, ngay khi vào | (= TC-102-2-3-1) TB: chụp, đo | Đèn Trụ ở giữa map, thanh sáng đầy, dãy chấm đợt (0 sáng), icon quái đợt 1 kèm mũi tên phía quái tới (một mình: 1 mũi tên bên trái; đội: đợt 1 chỉ bên trái, BALANCE mục 3.2), ▶ ≥ 44 px trong `--sa-*`; không cuộn dọc | TB (1 máy) | High | L4 | Đ6, Đ7 |
| TC-102D-2-4-1 | AC-102D-2-4 | đội 1, 2, 3; đợt 1..3 + boss | (= TC-102-2-4-1) VM: đếm quái sinh theo loại mỗi đợt, nhịp ra | TBD (chưa đo): số quái mỗi đợt đúng bảng BALANCE mục 2.9 (bảng đã đo của Giữ Cổng), số nào khoá `lamp` của `hold.json` đè thì theo `lamp` (PD-1050); 1 bé ít hơn 3 bé; 0 đèn phụ, 0 vật tự đánh (PD-910) | VM | High | L1 | Đ2, Đ10, Đ11 |
| TC-102D-2-4-2 | AC-102D-2-4 | cùng cấp; boss và quái 1, 2, 3 bé | (= TC-102-2-4-2) VM: đọc máu, sát thương quái lúc sinh | TBD (chưa đo): máu quái và boss lúc sinh theo công thức BALANCE mục 2.3 (sai ≤ 1); đòn lên bé đúng % máu tối đa của chính bé bị đánh ghi ở BALANCE mục 2.3 | VM | High | L1 | Đ2, Đ11 |
| TC-102D-2-5-1 | AC-102D-2-5 | một bé cấp 1, cấp 50; đội {5, 40}; đội {1, 1, 50} | (= TC-102-2-9-1) VM: sinh 3 đợt + boss | Vào thẳng, 0 nút chọn mức, 0 khoá; loại quái theo bé cấp thấp nhất lúc bấm 🚀; đòn lên bé cấp thấp không quá trần BALANCE mục 2.3; không đòn nào hạ bé đầy máu | VM | High | L1 | Đ1, Đ3, Đ11 |
| TC-102D-2-5-2 | AC-102D-2-5 | probe cấp 5, 20, 40 và đội 5+40 | (= TC-102-2-9-2) VM: đọc bảng của ca probe AC-102-2-5 theo cấp | TBD (PIC Kane): mỗi cấp và đội lệch cấp đạt cùng ngưỡng BALANCE mục 2.9, đọc «cổng» là «Đèn» (PD-1052) | VM | High | L1 | Đ1, Đ3, Đ11 |
| TC-102D-2-6-1 | AC-102D-2-6 | mỗi nghề đang mở; đồ, cây, pet bất kỳ; 2 bộ đồ khác hẳn Phòng thủ; 2 cấp | (= TC-102-2-6-1) VM: dựng World mê cung thường và Giữ Đèn cùng bản lưu, so chỉ số và chiêu | Công, máu, chiêu, hồi chiêu, pet dùng được giống mê cung thường 100 %; 0 chỉ số hay đồ chỉ có ở chế độ; bản lưu không bị ghi đè trang bị (giảm đòn theo % máu: TC-102D-2-6-2) | VM | High | L1 | Đ1, Đ3 |
| TC-102D-2-6-2 | AC-102D-2-6 | cùng cấp: (a) giáp rất cao, (b) không giáp, (c) bật chiêu khiên, (d) nghề Hộ vệ; đòn quái thường, boss, đòn dưới chân (PD-401); cấp 5 và 50 | (= TC-102-2-6-2) VM: mỗi đòn đo % máu tối đa mất đi | (a) và (b) mất cùng %; (c) và (d) mất ít hơn (b) đúng theo luật chiêu / nghề; cấp 5 và 50 mất cùng %; đòn dưới chân giữ luật PD-401 (PD-936) | VM | High | L1 | Đ1, Đ3 |
| TC-102D-2-7-1 | AC-102D-2-7 | bản lưu có nhiệm vụ cốt truyện, hợp đồng, nhiệm vụ đội đếm quái và «bảo vệ cổng làng» đang dở | (= TC-102-2-7-1) VM: chạy trọn ván thắng, một ván thua | Mọi bộ đếm nhiệm vụ, hợp đồng trước = sau | VM | High | L1 | Đ5 |
| TC-102D-2-8-1 | AC-102D-2-8 | phòng trần 4, 5, 6 đủ bé, đội trưởng chọn 💡 | (= TC-102-2-8-1) TB: 🚀; chơi xong, 🚀 ván kế; bé chờ chạm ⏳ | Mỗi ván ≤ 3 bé; bé còn lại thấy ⏳, đọc V10 đúng 1 lần lúc ở lại và 1 lần mỗi lần chạm ⏳; ván kế người chờ được vào lượt (xoay vòng); 0 màn mới | TB (6 máy) | High | L4 | Đ4, Đ9 |
| TC-102D-2-8-2 | AC-102D-2-8 | `cap` 4, 5, 6, vùng Giữ Đèn | (= TC-102-2-8-2) VM: relay nhận `start` kèm 4..6 ghế | Số ghế trong ván ≤ 3; 0 đường nào (bắt đầu, thử lại, vào giữa) tạo ghế thứ 4 | VM | High | L2 | Đ4 |
| TC-102D-2-8-3 | AC-102D-2-8 | bảng lời đọc | (= TC-102-2-8-3) VM: gọi đọc V10 ở 2 mốc, so M10 | Đúng câu «Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.», V10 = M10; không đọc lặp mỗi nhịp | VM | Medium | L1 | Đ4, Đ8 |
| TC-102D-2-9-1 | AC-102D-2-9 | bot 1, 2, 3 bé; cấp 5, 20, 40; 9 seed; thêm bot «dính nhau» (BALANCE mục 2.6) | (= TC-102-2-5) VM: probe, xuất thời gian ván, tỉ lệ thắng, máu Đèn còn, số lần ngã mỗi bé | TBD (PIC Kane, chưa đo) theo PD-1052: thời gian ván giữa 2,3–5 phút; bot «thường» thắng ≥ 7 / 9 và số lần ngã giữa ≤ 3 mỗi bé; bot «bé nhỏ» thắng ≥ 5 / 9 mỗi ô (BALANCE mục 2.9, đọc «cổng» là «Đèn»); chưa đo thì không ghi Đạt | VM | High | L1 | Đ10, Đ11 |
| TC-102D-2-9-2 | AC-102D-2-9 | bot đứng yên và bot «quên Đèn»; 1, 2, 3 bé × cấp 5, 20, 40 × 9 hạt giống | VM: probe, đọc kết quả và máu Đèn từng ván | TBD (chưa đo) theo PD-1052: đứng yên thì Đèn tắt 81 / 81 ván; «quên Đèn» có ≥ 5 / 81 ván Đèn còn < 100 | VM | Medium | L1 | Đ10, Đ11 |
| TC-102D-3-1-1 | AC-102D-3-1 | vừa vào ván; camera đi xa Đèn | (= TC-102-3-1-1) TB: chụp HUD ở 2 khung khi Đèn trong và ngoài màn hình | Thanh đầy (100/100, BALANCE mục 3.1), luôn thấy kể cả Đèn ngoài màn hình; không cần số; khách chưa có ảnh đầu thì không vẽ thanh rỗng | TB (1 máy) | High | L4 | Đ7 |
| TC-102D-3-2-1 | AC-102D-3-2 | 1 quái thường (không phải quái phá Đèn), 1 bắn xa, 1 giáp, boss; không bé nào can; thêm ca 4 đánh gần + 3 bắn xa cùng tới | (= TC-102-3-2-1) VM: sim 30 s từng loại; ca 7 con đếm số con trừ máu mỗi nhịp | TBD: mỗi loại trừ đúng máu Đèn theo nhịp BALANCE mục 3.1 (± 1 nhịp); quái đứng đánh tới khi bị hạ; ≤ 6 con trừ máu kể cả bắn xa | VM | High | L1 | Đ2, Đ3 |
| TC-102D-3-2-2 | AC-102D-3-2 | đội 3, đợt 2 và 3: quái tới từ CẢ hai phía, không ai giữ | (= TC-102-3-2-2) VM: sim tới Đèn tối | Tổng cả hai phía ≤ 6 quái trừ máu cùng lúc (không phải 6 mỗi phía, BALANCE mục 3.1); con đến sau chờ ngoài, vào thế chỗ khi có con bị hạ | VM | High | L1 | Đ2, Đ3 |
| TC-102D-3-2-3 | AC-102D-3-2, 4-4 | đợt có quái phá Đèn và quái cận chiến thường cùng loại cùng đứng đánh Đèn; đội 1 và 3 | VM: sim, đo máu Đèn trừ mỗi nhịp của từng con; đếm số con trừ máu khi 6 chỗ đã đầy | Một nhịp của quái phá Đèn trừ = đòn của quái thường × `rusherDamageMul` (`hold.json`, đang 2); vẫn ≤ 6 con trừ máu, con đến sau chờ ngoài (PD-1050) | VM | High | L1 | Đ2, Đ3 |
| TC-102D-3-3-1 | AC-102D-3-3 | máu Đèn ép = 100, 61, 60, 31, 30, 1, 0 (ngưỡng BALANCE mục 3.1) | (= TC-102-3-3-1) TB: ảnh Đèn và thanh từng mức + bản ảnh xám; Dom soát | 100, 61 sáng; 60, 31 mờ; 30, 1 tối; 0 màn thua; 3 hình phân biệt được trên ảnh xám | TB (1 máy) | Medium | L4 | Đ6, Đ7 |
| TC-102D-3-4-1 | AC-102D-3-4 | Đèn còn 70 khi hết đợt 1 | (= TC-102-3-4-1) VM: sim qua quãng chuẩn bị dài 10 phút sim, sang đợt 2, rồi boss | Máu giữ đúng 70 tới khi quái đánh; không hồi do chờ, cấp, chiêu hồi máu, pet | VM | High | L1 | Đ1 |
| TC-102D-3-5-1 | AC-102D-3-5 | mỗi nghề: đòn thường, chiêu vùng, chiêu ném, thú, pet đứng sát Đèn | (= TC-102-3-5-1) VM: đánh liên tục 60 s, không có quái | Máu Đèn = 100 | VM | High | L1 | Đ3 |
| TC-102D-3-6-1 | AC-102D-3-6 | Đèn bị 6 quái đánh, qua sáng → mờ → tối | (= TC-102-3-6-1) TB: quay khung hình 3 s mỗi mức; đếm lời đọc | Thanh và Đèn báo bị đánh, chớp ≤ 3 lần/s; D5 đúng 1 lần khi vào mờ, 1 lần khi vào tối; không đọc thêm | TB (1 máy) | High | L4 | Đ6, Đ7 |
| TC-102D-3-6-2 | AC-102D-3-6 | như trên, giảm chuyển động bật | (= TC-102-3-6-2) TB: so 2 khung cách 500 ms; nghe | 0 rung, 0 chớp; chỉ đổi hình; D5 như trên | TB (1 máy) | Medium | L4 | Đ6, Đ7 |
| TC-102D-3-6-3 | AC-102D-3-6 | ván thua rồi 🔁 | (= TC-102-3-6-3) TB: để Đèn xuống mờ ở ván mới | D5 đọc lại được một lần ở ván mới | TB (1 máy) | Low | L4 | Đ6, Đ7 |
| TC-102D-4-1-1 | AC-102D-4-1 | 1 bé và 3 bé; trước đợt 1, 2, 3 và boss | (= TC-102-4-1-1) TB: ở mỗi quãng đứng ngoài vòng sáng 60 s | 0 quái đang tới; có icon quái đợt sắp tới, mũi tên phía quái tới, ▶; 0 ô vai; 0 đồng hồ đếm ngược; đợt không tự bắt đầu; D2 chỉ ở lần chuẩn bị đầu | TB (1 máy) | High | L4 | Đ6, Đ7 |
| TC-102D-4-1-2 | AC-102D-4-1 | đội 2 và 3, đợt 2 (hai phía), còn nhóm chưa ra; và đợt 3; 667×375, 932×430 | TB: trong lúc đang đánh, chụp mũi tên trước khi mỗi nhóm kế ra; ghi cửa nhóm đó ra | Mũi tên hiện cả trong lúc đánh và chỉ đúng phía của **nhóm kế** ở 100 % lần (đổi phía theo nhóm); hết nhóm chưa ra thì không chỉ nhóm nào; không đè nút (PD-1051) | TB (3 máy) | High | L4 | Đ6, Đ7 |
| TC-102D-4-2-1 | AC-102D-4-2 | 1, 2, 3 bé; vòng sáng 2 ô tính từ mép Đèn (PD-1057), dừng 999 ms, 1000 ms (BALANCE mục 3.1); đứng ngay trong / ngay ngoài 2 ô; đi ngang không dừng | (= TC-102-4-2-1) VM: sim đếm bước | 999 ms rồi ra: không tính; 1000 ms trong 2 ô: tính; ngoài 2 ô: không tính; đi ngang: không tính; đợt chỉ tự bắt đầu khi MỌI bé đang nối đã được tính | VM | High | L1 | Đ2, Đ3 |
| TC-102D-4-2-2 | AC-102D-4-2 | bé đứng sẵn trong vòng sáng lúc đợt kết thúc | (= TC-102-4-2-2) VM: giữ yên 10 s; rồi bước ra, vào lại, dừng T | Giữ yên: không tính, vòng không đổi hình cho bé đó, đợt không bắt đầu; ra vào lại đủ 1000 ms: đợt bắt đầu đúng 1 lần | VM | High | L1 | Đ2, Đ3 |
| TC-102D-4-2-3 | AC-102D-4-2 | 3 bé: 2 được tính, 1 bỏ máy ngoài vòng; khách và đội trưởng chạm ▶; ca 0 bé được tính; ca 1 bé một mình | (= TC-102-4-2-3) TB: khách ▶ trước, đội trưởng ▶ sau; một mình chạm ▶ | Khách ▶: đọc V8, đợt chưa bắt đầu; đội trưởng ▶: bắt đầu ngay dù 0 bé được tính; đọc D3 = V3 (boss: D4) đúng 1 lần; 0 đếm ngược | TB (1 máy) | High | L4 | Đ2, Đ3, Đ7 |
| TC-102D-4-2-4 | AC-102D-4-2 | đội trưởng chạm ▶ 5 lần liên tiếp; ▶ đúng nhịp bé cuối vừa được tính | (= TC-102-4-2-4) VM: sim | Chỉ 1 đợt bắt đầu, chấm đợt tăng đúng 1, số quái sinh bằng đúng 1 đợt | VM | Medium | L1 | Đ2, Đ3 |
| TC-102D-4-2-5 | AC-102D-4-2 | 1 bé và 3 bé; một bé còn nằm khi quãng chuẩn bị bắt đầu, xác trong vòng sáng | (= TC-102-4-2-5) VM: sim đếm bước; (a) chờ tự dậy rồi đứng yên, (b) đội trưởng ▶ khi bé còn nằm, (c) dậy xong bước ra, vào lại, dừng T | Bé dậy theo giờ; lúc nằm không được tính, đợt không tự bắt đầu; (a) đứng yên 10 s: không được tính (PD-940); (b) ▶ bắt đầu đợt; (c) ra vào lại đủ nhịp: được tính | VM | High | L1 | Đ2, Đ3 |
| TC-102D-4-2-6 | AC-102D-4-2 | 1 bé và 3 bé; bé ngã trong vòng sáng lúc chuẩn bị, được đỡ dậy hoặc tự dậy rồi đứng yên | (= TC-102-4-2-6) TB: đỡ dậy, đợi 10 s; rồi bé bước ra, vào lại, dừng T; lượt khác đội trưởng ▶ | Đứng yên: vòng không đổi hình cho bé đó, đợt không tự bắt đầu; ra vào lại đủ 1000 ms: được tính; ▶ dùng được mọi lúc | TB (1 máy) | High | L4 | Đ2, Đ3, Đ7 |
| TC-102D-4-2-7 | AC-102D-4-2 | 1 và 3 bé: lúc vào ván và lúc dậy sau khi ngã; ô cách mép Đèn đúng 2 ô và 3 ô | VM: đọc vị trí vào và dậy; đặt bé ở hai ô thử rồi dừng 1000 ms | Vào ván và dậy đứng ngay ngoài vòng, cạnh Đèn, chưa được tính cho tới khi bước vào; ô cách **mép** Đèn ≤ 2 ô được tính, ô thứ 3 không (PD-1057) | VM | High | L1 | Đ2, Đ3 |
| TC-102D-4-3-1 | AC-102D-4-3 | 1 bé; đợt 1, 2, 3, boss; 20 seed (bảng BALANCE mục 3.2) | VM: ghi cửa sinh của từng quái và hướng mũi tên trước đợt | Đợt 1..boss lần lượt trái, phải, trái, phải ở 100 % seed; mỗi đợt chỉ 1 phía; mũi tên khớp phía, hiện trước con quái đầu tiên | VM | High | L1 | Đ2 |
| TC-102D-4-3-2 | AC-102D-4-3 | 2 và 3 bé; đợt 1, 2, 3, boss; 20 seed | VM: ghi (nhóm, cửa, mũi tên) | Đợt 1 chỉ trái; đợt 2 hai phía, nhóm xen kẽ bắt đầu bên phải; đợt 3 xen kẽ bắt đầu bên trái; boss bên phải; mỗi nhóm một phía, nhóm kế ra theo nhịp của TC-102D-4-5-2; mũi tên báo đủ các phía của đợt | VM | High | L1 | Đ2 |
| TC-102D-4-3-3 | AC-102D-4-3 | cỡ đội đổi giữa ván: 2 → 1 lúc đợt 2 đang ra; 1 → 2 lúc chuẩn bị đợt 3 | VM: máy giả | Phía của đợt chọn theo cỡ đội tính quái LÚC đợt bắt đầu: đợt đang chạy không đổi phía; đợt kế theo cỡ mới; mũi tên khớp | VM | High | L3 | Đ2, Đ4 |
| TC-102D-4-3-4 | AC-102D-4-3 | map Giữ Đèn, mỗi đợt, 30 seed, không có bé; 667×375 và 932×430 | VM: theo vị trí quái mỗi bước; TB: chụp quãng chuẩn bị | 100 % quái sinh ở 2 cửa; 0 bước trong tường; hai đường dài bằng nhau, đi hết trong 20 s ± 2 s (BALANCE mục 3.1, chưa đo); đường, cửa và mũi tên thấy được trước khi quái ra | VM | High | L1 | Đ2, Đ6 |
| TC-102D-4-4-1 | AC-102D-4-4 | quái cận chiến không phải quái phá Đèn: bé ở ngay trong và ngay ngoài khoảng rẽ / bỏ (BALANCE mục 2.2); bé đánh, đi khỏi, ngã | (= TC-102-4-5-1) VM: sim | Trong khoảng rẽ hoặc bị đánh: quái quay sang bé; ngoài khoảng bỏ hoặc bé ngã: quái về đường, đi tiếp tới Đèn; giữa 2 khoảng: giữ mục tiêu đang có, không đổi qua lại mỗi bước (số chưa đo: TBD) | VM | High | L1 | Đ3 |
| TC-102D-4-4-2 | AC-102D-4-4 | quái bắn xa (BALANCE mục 2.2; quái phá Đèn không bao giờ là bắn xa): bé bắn nó rồi chạy; (a) cách quá 7 ô nhưng lần trúng đòn cuối chưa tới 3 s, (b) trong 7 ô và đã 3 s không trúng đòn, (c) quá 7 ô VÀ 3 s không trúng đòn; bé bắn lại ở giây thứ 2,9 | (= TC-102-4-5-3) VM: sim; ghi lúc quái đánh trả và lúc quay về đường | Bị bắn thì quái đánh trả trong 1 nhịp đánh; (a)(b) vẫn đuổi bé; chỉ (c) mới bỏ bé, về đường, đi tiếp tới Đèn; trúng đòn lại thì 3 s tính lại từ đầu; không đổi qua lại mỗi bước (số chưa đo) | VM | High | L1 | Đ3 |
| TC-102D-4-4-3 | AC-102D-4-4 | đợt có quái phá Đèn; bé đứng sát, chặn đường, đánh thường, chiêu xa; thú, pet, cỗ máy, chim mồi chắn đường và đánh nó; bé cho choáng, trói, đẩy lùi, hạ; đối chứng quái cận chiến thường | VM: sim từng tình huống, ghi mục tiêu, vị trí, máu bé tới khi nó tới Đèn hoặc bị hạ | Quái phá Đèn không lần nào rẽ sang bé, không làm bé mất máu, không bị thú / pet / cỗ máy / chim mồi dụ; đi thẳng tới Đèn; đòn vẫn trừ máu, choáng, đẩy lùi, hạ được nó; đối chứng quái thường vẫn rẽ (PD-1050) | VM | High | L1 | Đ3 |
| TC-102D-4-4-4 | AC-102D-4-4 | đội 1, 2, 3 × đợt 1, 2, 3, boss; thêm: bé rời hẳn hoặc vào giữa đợt 2; chủ rời giữa đợt 2 | VM: máy giả; đếm quái phá Đèn theo đợt, trước và sau đổi số bé / đổi chủ | Số quái phá Đèn đúng `rushers` của bản đang kiểm (BALANCE mục 2.9, `lamp`) theo số bé chốt lúc đợt bắt đầu; đợt đang chạy không đổi, đợt sau theo số bé mới; đổi chủ thì vẫn đúng những con đó; đợt boss theo bảng | VM | High | L3 | Đ3 |
| TC-102D-4-4-5 | AC-102D-4-4 | 2 máy (chủ + khách), đợt có quái phá Đèn lẫn quái thường; 667×375 (`&sa=0,59,21,59`) và 932×430; bật giảm chuyển động ở lượt 2 | TB: chụp cùng lúc hai máy khi quái đang đi, bị choáng, đang đánh Đèn | Mỗi quái phá Đèn sống có hình Đèn nhỏ trên đầu, quái khác không có; hai máy cùng những con đó; hình đứng yên, không nhấp nháy; hạ thì hình mất | TB (2 máy) | High | L4 | Đ6 |
| TC-102D-4-5-1 | AC-102D-4-5 | đợt 1, còn đúng 1 quái; quái cuối bị hạ bởi bé, thú, sát thương theo thời gian | (= TC-102-4-6-1) VM: giữ quái cuối 5 phút sim rồi hạ | Còn 1 quái thì không có đợt kế; hạ xong: sang chuẩn bị, chấm đợt sáng thêm đúng 1 | VM | High | L1 | Đ1 |
| TC-102D-4-5-2 | AC-102D-4-5 | 1 bé và 3 bé, một đợt nhiều nhóm; (a) hạ sạch sân sớm, (b) giữ một quái sống thật lâu | VM: sim đếm bước từ lúc sân sạch / từ lúc nhóm trước ra | (a) nhóm kế ra sau khi sân sạch `groupClearDelayMs` (khoảng 3 s) ± 1 bước. (b) vẫn ra muộn nhất ở mốc `groupIntervalMs` (15 s theo PD-1051); đọc số ở `hold.json` | VM | High | L1 | Đ1, Đ3 |
| TC-102D-4-6-1 | AC-102D-4-6 | 1, 2, 3 bé, sau đợt 3 | (= TC-102-4-7-1) VM: chờ chuẩn bị, ▶, đọc thực thể boss | Đúng 1 tinh anh to từ hình và đòn có sẵn, ra theo đường quái đi từ 1 phía: 1 bé bên phải (đợt 3 bên trái), đội bên phải (BALANCE mục 3.2); máu, công BALANCE mục 2.3, 2.9 (TBD); đánh được Đèn | VM | High | L1 | Đ2 |
| TC-102D-4-7-1 | AC-102D-4-7 | 20 seed × 1, 2, 3 bé | (= TC-102-4-8-1) VM: ghi chuỗi (đợt, loại, số) | Đúng 3 đợt + boss (BALANCE mục 3.1); chuỗi (đợt, loại, số, phía) giống hệt giữa các seed cùng cỡ đội | VM | High | L1 | Đ2 |
| TC-102D-4-8-1 | AC-102D-4-8 | 20 seed | (= TC-102-4-9-1) VM: so lưới tường, cửa, đường | Lưới giống hệt giữa các seed và khác lưới map Giữ Cổng; 0 bẫy, 0 lối ra vùng khác, 0 rương | VM | High | L1 | Đ2 |
| TC-102D-4-8-2 | AC-102D-4-8 | 2 bé | (= TC-102-4-9-2) TB: đi hết map, thử mọi mép; mở bảng dừng | Không rời được map ngoài màn kết quả và 🏠 | TB (1 máy) | Medium | L4 | Đ2, Đ12 |
| TC-102D-4-9-1 | AC-102D-4-9 | mọi đợt + boss, CẢ hai đường: bé kéo quái vào góc rồi bỏ chạy sang phía kia; đẩy lùi; 3 bé chắn đường; choáng, giữ chân 8 s | (= TC-102-4-5-2) VM: 30 seed, theo từng quái 120 s; bot chạy hết các đợt | Mọi quái về được đường và tới Đèn hoặc bị hạ; 0 quái đứng yên > 5 s, trừ khi đang đánh Đèn, chờ chỗ ở Đèn, giao chiến với bé, bị choáng / giữ chân (PD-930); bị đẩy lùi thì đo tiến độ lại từ chỗ rơi xuống, không bị «cứu» nhảy chỗ (PD-1053); hết choáng thì đi tiếp trong ≤ 5 s; 0 quái trong tường; đợt luôn kết thúc được | VM | High | L1 | Đ3, Đ10 |
| TC-102D-4-9-2 | AC-102D-4-9 | quái đang đi: (a) bị đánh bật lùi liên tục 10 s, (b) bị 3 bé chắn đường, (c) bị làm chậm 50 % trong 20 s | VM: sim; ghi mọi lần bộ chống kẹt «cứu» quái | 0 lần cứu, 0 lần quái nhảy chỗ; (a) tiến độ đo lại từ chỗ rơi; (b) bé chắn không đẩy được quái; (c) đồng hồ kẹt chạy chậm theo (PD-1053) | VM | High | L1 | Đ3, Đ10 |
| TC-102D-5-1-1 | AC-102D-5-1 | 1, 3 bé; boss còn ít máu, Đèn còn 1; ghi số đom đóm và chuỗi Lời Nhắn trong bản lưu trước ván | (= TC-102-5-1-1) VM: hạ boss | Thắng đúng 1 lần, quái hết, Đèn giữ 1; đom đóm và chuỗi Lời Nhắn trong bản lưu trước = sau (PD-935); 0 vật rơi | VM | High | L1 | Đ3, Đ8 |
| TC-102D-5-1-2 | AC-102D-5-1 | như trên trên trình duyệt | (= TC-102-5-1-2) TB: hạ boss; xem hết màn thắng | Quái tan thành đom đóm (chỉ là hình), màn thắng, D6 đọc đúng 1 lần; 0 thẻ đom đóm, 0 bộ đếm đom đóm tăng; không máu, không trái tim | TB (1 máy) | High | L4 | Đ6, Đ7, Đ8 |
| TC-102D-5-2-1 | AC-102D-5-2 | Đèn còn 1, 1 quái đang đánh; ở đợt 1, đợt 3, đợt boss | (= TC-102-5-2-1) VM: sim 1 đòn | Đèn = 0 (không âm), thua đúng 1 lần, quái dừng, không thắng | VM | High | L1 | Đ3, Đ6 |
| TC-102D-5-2-2 | AC-102D-5-2 | màn thua 1 bé và 3 bé | (= TC-102-5-2-2) TB: đợi 60 s ở màn thua | Đèn tối, D7 1 lần; 2 nút 🔁, 🏠 ≥ 44 px; 0 đếm ngược, không tự chuyển màn | TB (1 máy) | High | L4 | Đ6, Đ7, Đ8 |
| TC-102D-5-3-1 | AC-102D-5-3 | boss 1 máu, Đèn 1 điểm; đòn bé và đòn boss / quái cùng bước, cả 2 thứ tự thực thể | (= TC-102-5-3-1) VM: sim 1 bước | Cả 2 thứ tự: thắng, 0 tin thua, thưởng 1 lần | VM | High | L1 | Đ1 |
| TC-102D-5-4-1 | AC-102D-5-4 | 3 bé, màn thua | (= TC-102-5-4-1) TB: khách tìm 🔁; khách 2 bấm 🏠; đội trưởng bấm 🔁 | Khách 2 rời riêng về Làng; ván mới từ đợt 1, Đèn 100, mọi bé còn lại đứng, đầy máu, cỡ đội = 2; khách không khởi động lại được | TB (3 máy) | High | L4 | Đ7, Đ8, Đ12 |
| TC-102D-5-4-2 | AC-102D-5-4 | 1 bé | (= TC-102-5-4-2) TB: thua rồi 🔁 5 lần liền | 5 ván mới đều từ đợt 1; không giới hạn, không màn chặn; quái, đạn, vật rơi ván cũ = 0 | TB (1 máy) | Medium | L4 | Đ7, Đ8, Đ12 |
| TC-102D-5-5-1 | AC-102D-5-5 | bản lưu đầy đủ; (a) thua, (b) 🏠 giữa đợt 2, (c) 🏠 giữa chuẩn bị | (= TC-102-5-5-1) VM: so bản lưu trước và sau | Đồ, vàng, EXP, cấp, trang sách bằng nhau; 0 tin / màn mua | VM | High | L1 | Đ5 |
| TC-102D-5-5-2 | AC-102D-5-5 | bé có 3 bình, uống 2 rồi thua, 🔁 | (= TC-102-5-6-1) VM: đọc số bình | Còn 1 bình ở ván mới và trong bản lưu; không hoàn | VM | Medium | L1 | Đ5 |
| TC-102D-5-6-1 | AC-102D-5-6 | 1 bé, Đèn 100, bé bị hạ ở xa Đèn giữa đợt 3 | (= TC-102-5-7-1) VM: sim hết giờ nằm | Dậy cạnh Đèn, ngay ngoài vòng sáng, sau đúng giờ nằm của chế độ (không phải giờ nằm của luật đội), máu và bất tử khi dậy theo BALANCE mục 3.1 / `hold.json` (PD-924, 1057, 1060; số chưa đo); đợt, quái đang sống, máu từng quái, chấm đợt giữ nguyên; không đặt lại màn | VM | High | L1 | Đ3 |
| TC-102D-5-6-2 | AC-102D-5-6 | tệ nhất: 1 bé đợt 3 (quái một phía) và đợt boss; Đèn 100, quái sát Đèn có cả quái phá Đèn, không ai giữ, 20 seed | (= TC-102-5-7-2) VM: ngã 1 lần (giờ nằm theo `hold.json`), đo Đèn lúc dậy và sau 4 s đi lại | Đèn > 0 lúc bé dậy ở 100 % lượt; máu còn đạt phép kiểm BALANCE mục 3.1 (TBD) | VM | High | L1 | Đ3 |
| TC-102D-5-7-1 | AC-102D-5-7 | 2, 3 bé; một bé ngã: bạn đỡ; bạn bỏ đỡ giữa chừng; không ai đỡ | (= TC-102-5-8-1) VM: sim đếm bước | Đỡ đủ 1,5 s thì dậy; bỏ giữa chừng không dậy; không ai đỡ thì tự dậy sau giờ nằm của chế độ (BALANCE mục 3.1, `hold.json`; PD-1060), không phải giờ nằm của luật đội, máu khi dậy theo BALANCE mục 2.1; không thua, không đặt lại | VM | High | L1 | Đ3 |
| TC-102D-5-8-1 | AC-102D-5-8 | 2 và 3 bé cùng ngã một bước, Đèn 100, đợt 3 quái cả hai phía | (= TC-102-5-9-1) VM: sim 30 s | 0 lần đặt lại; quái vẫn đi tới Đèn; bé lần lượt tự dậy; Đèn > 0 lúc dậy (phép kiểm BALANCE mục 3.1, TBD); chỉ thua khi Đèn = 0 | VM | High | L1 | Đ3 |
| TC-102D-5-8-2 | AC-102D-5-8 | cả đội ngã khi Đèn còn 5 | (= TC-102-5-9-2) VM: sim | Thua vì Đèn về 0, đúng 1 lần, trước khi bé dậy; không đặt lại đội | VM | High | L1 | Đ3 |
| TC-102D-6-1-1 | AC-102D-6-1 | thắng lần đầu, cấp 1, 10, 50; bé có và không có +% vàng (đồ, cây, pet) | (= TC-102-6-1-1) VM: đọc lệnh thưởng và bản lưu | Vàng đúng mức lần đầu theo cấp của bé ở BALANCE mục 2.5 / `hold.json` (PD-1060), không nhân +% nào (PD-929); EXP, đồ, sách, rương = 0; 0 lần gọi ngẫu nhiên trong lệnh thưởng | VM | High | L1 | Đ5 |
| TC-102D-6-1-2 | AC-102D-6-1 | 2 bé đều chưa từng thắng; bé B đang vắng lúc thắng và không nối lại được nữa (đã tự rời); ván sau B có mặt và thắng | (= TC-102-6-1-3) VM: máy giả, 2 ván, đọc lệnh thưởng và bản lưu của B | Ván 1: B không vàng, không danh hiệu, không mất gì. Ván 2: B nhận đủ vàng lần đầu theo cấp (BALANCE mục 2.5, `hold.json`) và danh hiệu; ván 3 mới nhận mức thắng lại (PD-928) | VM | High | L3 | Đ5 |
| TC-102D-6-1-3 | AC-102D-6-1 | 3 bé lần đầu, cấp khác nhau; lúc thắng 1 bé đang ngã, 1 bé đang vắng | (= TC-102-6-1-2) TB: màn thắng | Bé đứng và bé đang ngã: mỗi máy hiện icon + số vàng của chính bé + danh hiệu; bé đã vắng quá 150 giây, tự rời hoặc tải lại trang thì về sau không được cộng ván này (đứt đúng lúc thắng rồi nối lại: TC-102D-7-9-2); không bảng xếp hạng (PD-928, PD-1058) | TB (3 máy) | High | L4 | Đ5, Đ8 |
| TC-102D-6-1-4 | AC-102D-6-1 | thắng Đèn lần đầu rồi thắng thêm 2 lần; bé (a) chưa danh hiệu, (b) đã có «Người Mở Lối», (c) «Người Đưa Thư», (d) «Người Giữ Cổng», (e) có danh hiệu Hai Đèn `title:giu_den`, (f) có cả «Người Giữ Cổng» và «Người Đưa Thư» | (= TC-102-6-2-1) VM: đọc cờ, bảng kỷ vật, Chiến lực, chuỗi danh hiệu; xem màn thắng | Cờ mới `title:nguoi_giu_den` ghi đúng 1 lần, không đụng `title:giu_den`; 0 mục kỷ vật, Tấn công và Chiến lực không đổi; màn thắng lần đầu hiện icon + «Người Giữ Đèn»; dưới tên: (a) «Người Giữ Đèn», (b)(c)(d) vẫn danh hiệu cũ; (e) «Người Giữ Đèn» («Người Thắp Đèn» hôm nay không hiện dưới tên); (f) «Người Đưa Thư»; thứ tự Mở Lối → Đưa Thư → Giữ Cổng → Giữ Đèn (PD-945 TẠM) | VM | High | L1 | Đ5 |
| TC-102D-6-2-1 | AC-102D-6-2 | đã có danh hiệu, cấp 1, 10, 50; thắng lại 20 lần trong một ngày | (= TC-102-6-4-1) VM: lệnh thưởng 20 lần | Mỗi lần đúng mức vàng lần lại theo cấp của bé (BALANCE mục 2.5, `hold.json`; PD-1060), không nhân +% nào, không trần ngày, không thưởng chuỗi; EXP, đồ, sách, danh hiệu thêm = 0; có túi vàng + số | VM | High | L1 | Đ5, Đ10, Đ11 |
| TC-102D-6-2-2 | AC-102D-6-2 | probe ván Giữ Đèn ngắn nhất và lượt mê cung thường cùng cấp 10..50 | (= TC-102-6-4-2) VM: tính vàng/phút cả 2 bằng cùng cách | TBD (PIC Kane): vàng / phút của Giữ Đèn thấp hơn mê cung cùng cấp ở mọi cấp (BALANCE mục 3.5); tính bằng ván thắng ngắn nhất | VM | Medium | L1 | Đ5, Đ10, Đ11 |
| TC-102D-6-3-1 | AC-102D-6-3 | cùng cấp 20, đội 1, 2, 3; một bé đánh nhiều, một bé đứng yên, một bé đang ngã lúc thắng | (= TC-102-6-3-1) VM: so phần thưởng | Mỗi bé có mặt cùng cấp nhận bằng nhau (đúng mức lần đầu của cấp 20, BALANCE mục 2.5); không chia đầu người; bé ngã vẫn nhận; bé đã vắng quá 150 giây không nhận (PD-928, PD-1058) | VM | High | L1 | Đ5 |
| TC-102D-6-4-1 | AC-102D-6-4 | trọn ván 1 và 3 bé, thắng và thua; quái bị hạ bởi bé, thú, pet; mang 2 bình thuốc | (= TC-102-6-5-1) VM: đếm vật rơi (kể cả vật bổ trợ), EXP, vàng, đom đóm, chuỗi Lời Nhắn; uống 1 bình giữa đợt | Trong ván: 0 đồ, 0 trang sách, 0 vật bổ trợ trên đất, 0 vàng lẻ, 0 EXP. Màn kết quả (cả thua): 0 thẻ đom đóm; đom đóm và chuỗi Lời Nhắn trước = sau. Bình uống được, trừ đúng 1 (PD-935) | VM | High | L1 | Đ1, Đ5 |
| TC-102D-6-5-1 | AC-102D-6-5 | màn thắng lần đầu, thưởng đã hiện | (= TC-102-6-6-1) VM: lưu, nạp lại, chạy lại lệnh cùng mã ván | Vàng cộng 1 lần, danh hiệu còn, không đổi từ lần đầu sang thắng lại | VM | High | L1 | Đ5 |
| TC-102D-6-5-2 | AC-102D-6-5 | 1 bé và đội 2 bé | (= TC-102-6-6-2) TB: tải lại ngay khi màn thắng hiện (kể cả trước khi lưu xong), mở lại, «↩ Về đội» nếu có | Đúng một phần thưởng; không mất, không nhân đôi | TB (2 máy) | High | L4 | Đ5, Đ12 |
| TC-102D-6-5-3 | AC-102D-6-5 | bé đã thắng Giữ Cổng, chưa thắng Giữ Đèn; và ngược lại; cấp 10 | VM: thắng chế độ còn lại, rồi tải lại ở màn thắng | Chế độ chưa thắng trả đủ mức lần đầu của cấp 10 (BALANCE mục 2.5, `hold.json`) + danh hiệu riêng; chế độ kia không đổi; tải lại không trả 2 lần | VM | High | L1 | Đ5 |
| TC-102D-7-1-1 | AC-102D-7-1 | 3 bé, đợt 2; khách đứng sát quái | (= TC-102-7-1-1) TB: đóng socket khách 60 s | Bé vắng đứng yên, máu không đổi; đợt, Đèn chạy tiếp; máu, số quái đang sống không đổi; 0 đếm ngược | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-1-2 | AC-102D-7-1 | quãng chuẩn bị: 2 bé được tính, bé thứ 3 rớt | (= TC-102-7-1-2) VM: máy giả | Đợt bắt đầu (bé vắng không phải «đang nối»); không kẹt chờ | VM | High | L3 | Đ4 |
| TC-102D-7-2-1 | AC-102D-7-2 | khách rớt 10 s và 149 s, giữa đợt | (= TC-102-7-2-1) TB: nối lại, «↩ Về đội» | Đúng ghế cũ, đứng cạnh Đèn, số đợt và máu Đèn bằng máy chủ; 1 nhân vật | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-2-2 | AC-102D-7-2 | 2 ghế, 3 máy: chủ A, khách B, máy C xem danh sách phòng; đợt 2; B đang mất mạng (còn ghế), không còn bạn nào đang nối; ghi vàng, EXP, đồ của B | TB: A bấm 🏠 rời; C đọc danh sách sau 5 s; B có mạng lại ở giây 149 kể từ lúc B mất mạng | Phòng đóng ngay (không chờ 150 s). B ở Làng: 0 thưởng, không «thua», vàng / EXP / đồ = trước; 0 lỗi console (PD-1047, 1054) | TB (3 máy) | High | L4 | Đ4 |
| TC-102D-7-3-1 | AC-102D-7-3 | khách rớt 151 s, ván còn chạy | (= TC-102-7-3-1) TB: vào bằng mã phòng | Vào như bé mới (cạnh Đèn, bất tử ngắn); đúng 1 nhân vật của bé; ghế ≤ 3 | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-3-2 | AC-102D-7-3 | ghế trống: đội 3, bé C rời hẳn (🏠, hoặc vắng quá 150 s), rồi bé D (lượt khác: chính C) vào bằng mã | (= TC-102-7-3-2) TB: D vào; đọc ghế, đồ, vàng, cỡ đội đợt sau | Vào được đúng chỗ C bỏ, đứng cạnh Đèn; ván đúng 3 ghế, 1 nhân vật mỗi bé; D không thừa hưởng đồ, danh hiệu, vòng sáng hay trạng thái của C; đợt sau theo 3 bé (PD-933; cần G1 + G2 của TECH-101) | TB (3 máy) | High | L4 | Đ4 |
| TC-102D-7-4-1 | AC-102D-7-4 | 3 bé; đợt 2 đã ra một phần nhóm, Đèn 55, vài quái đang đánh Đèn | (= TC-102-7-4-1) VM: chủ rời, khách nhận; so ảnh trước và sau | Máu Đèn 55, đợt 2, quái đang sống (loại, máu, vị trí) giữ; số quái chưa ra đúng bằng còn lại, không sinh lại đủ đợt, không mất | VM | High | L3 | Đ4 |
| TC-102D-7-4-2 | AC-102D-7-4 | đợt boss, boss còn 40 % | (= TC-102-7-4-2) TB: đóng tab chủ; rồi biến thể chủ bấm 🏠 | Boss còn 40 % ± 1, đợt và Đèn giữ; người mới là đội trưởng, dùng được ▶ và 🔁; 0 lỗi console | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-4-3 | AC-102D-7-4 | 3 bé, quãng chuẩn bị (▶ đang hiện); 667×375 (`&sa=0,59,21,59`) và 932×430 | (= TC-102-7-4-5) TB: chụp khung ▶ khi không có thông báo; (a) một khách cắt mạng («Một bạn mất sóng»); (b) chủ rời, chụp ở máy chủ mới («Đội trưởng mới»); đo khung ▶, thông báo và mọi nút; lưu 4 ảnh | **Phải đạt trước khi mở trò.** (PD-1049, áp cho cả hai trò) Cả 4 ảnh: thông báo giao 0 px với ▶ và mọi nút, đọc trọn câu; khung ▶ trước, trong, sau thông báo lệch 0 px, không bị ẩn; chạm ▶ khi thông báo còn hiện vẫn bắt đầu được đợt | TB (3 máy) | High | L4 | Đ4, Đ7 |
| TC-102D-7-5-1 | AC-102D-7-5 | đổi chủ đúng lúc chuẩn bị (1 bé đã được tính), và đúng bước đợt bắt đầu | (= TC-102-7-5-1) VM: máy giả | ▶ hiện cho chủ mới; đợt bắt đầu đúng 1 lần; không kẹt | VM | High | L3 | Đ4 |
| TC-102D-7-5-2 | AC-102D-7-5 | đổi chủ đúng bước quái đánh Đèn còn 1; và đúng bước boss ngất | (= TC-102-7-5-2) VM: máy giả, cắt chủ ở bước −1, 0, +1 | Mỗi ca thắng hoặc thua đúng 1 lần, mọi máy cùng kết quả; thưởng không trả 2 lần | VM | High | L3 | Đ4 |
| TC-102D-7-6-1 | AC-102D-7-6 | 1 bé (phòng 1 ghế), đợt 2, Đèn 55; cắt mạng 14 s, 16 s, 149 s (16 s vượt mốc đóng phòng 15 s cũ) | (= TC-102-7-6-1) TB: 3 lượt cắt mạng rồi nối lại; đọc máu Đèn, đợt, vị trí quái trước cắt và sau nối | Cả 3 mốc: nối lại được; Đèn 55, đợt 2, quái đứng đúng chỗ lúc cắt; chạy tiếp; không hiện «thua», không về Làng (PD-931) | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-6-2 | AC-102D-7-6 | 1 bé, đợt 2; cắt mạng 151 s và 200 s; ghi vàng, EXP, đồ trước khi cắt | (= TC-102-7-6-2) TB: nối lại | Ván kết thúc, bé ở Làng; hiện đúng «😴 Ván nghỉ rồi», không có chữ «Đội», không hiện «thua»; vàng, EXP, đồ = trước; 0 thưởng; không có «↩ Về đội»; 0 lỗi console, không màn trắng | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-6-3 | AC-102D-7-6 | 1 bé đang chơi (ván một ghế), bạn đang chờ trong cùng phòng và còn nối; đợt 2; ghi vàng, EXP, đồ | (= TC-102-7-6-3) TB: cắt mạng bé đang chơi 14 s rồi nối lại; lượt khác 16 s | 14 s: bé nối lại, vẫn làm chủ, ván chạy tiếp đúng chỗ (máu Đèn, đợt). 16 s: bạn lên chủ, ván của bé kết thúc: 0 thưởng, không «thua», vàng / EXP / đồ = trước; không thêm màn, không thêm chữ (PD-944 TẠM) | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-6-4 | AC-102D-7-6 | như 7-6-3; bạn đang chờ (a) bấm rời phòng, (b) rớt mạng, ở giây thứ 5 kể từ lúc bé mất mạng | (= TC-102-7-6-4) TB: bé nối lại ở giây 149; lượt khác giây 151; mỗi lượt làm cả (a), (b) | (a)(b) giây 149: phòng còn, bé nối lại, chơi tiếp đúng chỗ (không bị đóng ở giây 15). Giây 151: ván kết thúc, bé về Làng, «😴 Ván nghỉ rồi», không mất gì, 0 thưởng | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-6-5 | AC-102D-7-6 | phòng 2 ghế, đợt 2; giây 5 sau khi chủ mất mạng, bạn (a) rời hẳn, (b) rớt mạng; (c) bạn rớt cùng lúc với chủ; ghi vàng, EXP, đồ của chủ | TB: mỗi nhánh hai lượt, chủ có mạng lại ở giây 149 và giây 151 | Giây 149: phòng còn (không đóng ở giây 15), chủ nối lại, Đèn, đợt, vị trí quái đúng như lúc cắt. Giây 151: ván kết thúc, chủ ở Làng, «😴 Ván nghỉ rồi», không «thua», 0 thưởng, không mất gì (PD-1054) | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-6-6 | AC-102D-7-6 | 1 bé chơi, không còn bạn nào đang nối, chủ mất mạng đợt 2; bạn vào bằng mã ở giây 20; (a) chủ về ở giây 100; (b) chủ không về; (c) bạn thoát ở giây 60 | TB: ghi ai làm chủ ở giây 20, 40, 100, 151 | Bạn vào sau mốc 15 giây chỉ chờ, không lên chủ (PD-1042). (a) chủ vẫn làm chủ, ván chạy tiếp đúng chỗ. (b) sau giây 150 phòng đóng, máy bạn không kẹt. (c) bạn thoát được, lập phòng mới; chủ về trước giây 150 vẫn chơi tiếp | TB (2 máy) | Medium | L4 | Đ4 |
| TC-102D-7-6-7 | AC-102D-7-6 | 2 ghế, 3 máy: chủ A, khách B, máy C xem danh sách; đợt 2, Đèn 55; giây 0 A mất mạng, giây 3 B tải lại trang rồi «↩ Về đội» (B được chọn làm chủ, không dựng được ván nên từ chối) | TB: A có mạng lại ở **giây 149**; ghi ai là chủ ở giây 5, 20, 100 | **Phải đạt trước khi mở trò.** (PD-1047, 1054) Giây 20 phòng vẫn còn; quyền chủ trả về A; A chơi tiếp đúng đợt 2, Đèn 55, quái đúng chỗ; không «thua»; B không kẹt, 0 lỗi console | TB (3 máy) | High | L4 | Đ4 |
| TC-102D-7-6-8 | AC-102D-7-6 | như TC-102D-7-6-7; ghi vàng, EXP, đồ của A | TB: A có mạng lại ở **giây 151** | **Phải đạt trước khi mở trò.** Phòng đóng sau giây 150; A ở Làng, «😴 Ván nghỉ rồi», không «thua», 0 thưởng, không mất gì; B không kẹt, lập được phòng mới | TB (3 máy) | High | L4 | Đ4 |
| TC-102D-7-7-1 | AC-102D-7-7 | ván 1 bé cấp 30 ở đợt 1; bé mới cấp 3 vào giữa đợt, bé thứ 3 vào lúc chuẩn bị | (= TC-102-7-7-1) VM: máy giả; đọc loại quái, máu từng quái, số quái đợt kế; rồi thua và 🔁 | Vào cạnh Đèn, bất tử theo luật vào giữa hiện nay; Đèn giữ máu; quái đang sống giữ hệ số; đợt kế số quái theo cỡ mới (BALANCE mục 2.2) nhưng loại quái không đổi; sau 🔁 loại quái **giữ nguyên** như lúc bấm 🚀, máu và đòn vẫn tính theo bé đang có mặt (PD-1059) | VM | High | L3 | Đ4 |
| TC-102D-7-7-2 | AC-102D-7-7 | 2 máy đang ván, máy thứ 3 (cấp thấp hơn) vào bằng mã, cả lúc đợt boss | (= TC-102-7-7-2) TB: vào | Thấy đúng map, đợt, máu Đèn, quái; loại quái giữ như lúc bấm 🚀; boss đang sống giữ máu | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-7-3 | AC-102D-7-7 | phòng trần 6, ván đã đủ 3 bé | (= TC-102-7-7-3) TB: bé thứ 4 vào bằng mã | Không vào ván, thấy ⏳, đọc V10 đúng 1 lần; ván không đổi (số ghế = 3) | TB (4 máy) | High | L4 | Đ4 |
| TC-102D-7-8-1 | AC-102D-7-8 | ván đang chạy; máy mới là (a) `v0.9.6`, (b) tắt cờ `lamp`, (c) có `gate` nhưng thiếu `lamp` | (= TC-102-7-8-1) TB: xin vào | Cả (a)(b)(c): hiện 🔄, không vào ván, cả khi xin bằng mã lẫn được mời giữa ván; máy đang chơi: 0 tin đổi trạng thái, 0 lỗi | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-7-9-1 | AC-102D-7-9 | bé A đã thắng trước đây, bé B chưa; B vào lúc boss còn ít máu; bé C đang ngã, bé D đã vắng quá 150 giây lúc thắng (2 lượt, mỗi lượt ≤ 3 bé) | (= TC-102-7-9-1) VM: thắng, đọc thưởng | A nhận thắng lại, B nhận lần đầu + danh hiệu, theo cấp từng bé; C đang ngã vẫn nhận; D không nhận; vàng không nhân +% (PD-928, PD-929, PD-1058) | VM | High | L1 | Đ5 |
| TC-102D-7-9-2 | AC-102D-7-9, 6-1 | 2 bé A (chủ), B (khách) chưa từng thắng Đèn, cấp khác nhau; boss còn ít máu; ghi vàng, danh hiệu | TB: cắt mạng B ngay trước đòn cuối, nối lại ở (a) giây 10, (b) **giây 149**; sau khi nhận thưởng cắt rồi nối lại lần nữa, rồi tải lại trang | **Phải đạt trước khi mở trò.** (PD-1058) Cả (a)(b): B thấy kết quả thắng, nhận đúng **một lần** thưởng lần đầu (BALANCE mục 2.5, `hold.json`) + «Người Giữ Đèn»; nối lại và tải lại không cộng thêm; A cũng đúng một phần; 0 lỗi console | TB (2 máy) | High | L4 | Đ4, Đ5 |
| TC-102D-7-9-3 | AC-102D-7-9 | như TC-102D-7-9-2; ghi vàng, EXP, đồ, danh hiệu của B | TB: ba lượt: (a) nối lại ở **giây 151**; (b) tải lại trang trong lúc đứt; (c) bấm 🏠 tự rời khi đang đứt; sau đó B thắng thêm một ván | **Phải đạt trước khi mở trò.** (a)(b)(c): ván đó B nhận 0 vàng, 0 danh hiệu, không mất gì; ván thắng sau nhận đủ lần đầu + danh hiệu đúng một lần (PD-1022, 1058) | TB (2 máy) | High | L4 | Đ4, Đ5 |
| TC-102D-7-10-1 | AC-102D-7-10 | 3 bé, một khách rời hẳn giữa đợt 1: (a) 🏠, (b) vắng quá 150 s; 3 → 2, rồi 2 → 1 | (= TC-102-7-1-3) VM: máy giả, sang đợt 2, boss; thua rồi 🔁 | Quái, boss đang sống giữ nguyên; đợt sau và boss chưa ra theo số còn lại (BALANCE mục 2.9); phía quái theo cỡ mới (còn 1 bé: mỗi đợt một phía, mục 3.2); vòng sáng không đòi bé đã rời; 🔁 theo số bé hiện có | VM | High | L3 | Đ3, Đ4 |
| TC-102D-7-10-2 | AC-102D-7-10 | 3 trang: khách bấm 🏠 giữa đợt 1; lượt hai: đóng tab quá 150 s | (= TC-102-7-1-4) TB: đồng hồ giả của relay cục bộ; sang đợt 2; để thua rồi 🔁 | Các máy còn lại: ván chạy tiếp, quái đang sống không đổi, đợt 2 theo 2 bé, vòng sáng không chờ bé đã rời; 🔁 dựng ván 2 bé; 0 lỗi console | TB (3 máy) | High | L4 | Đ3, Đ4 |
| TC-102D-8-1-1 | AC-102D-8-1 | 1 ghế: (a) phòng một mình, (b) phòng 2 ghế mà bạn đã rời hẳn; đợt 2 có đạn đang bay, đang nằm 💤 | (= TC-102-8-1-1) TB: ⏸ rồi Esc, đợi 60 s, chơi tiếp; lặp ở quãng chuẩn bị | (a)(b): quái, đạn, máu Đèn, giờ nằm, giờ dừng trong vòng sáng đứng yên suốt 60 s; chơi tiếp đúng chỗ, không chạy bù | TB (2 máy) | High | L4 | Đ4, Đ7 |
| TC-102D-8-1-2 | AC-102D-8-1 | 1 ghế đang ⏸ giữa đợt, không có bạn chờ trong phòng: (a) ẩn trang 149 s, (b) ẩn trang 151 s, (c) cắt mạng 151 s; ghi vàng, EXP, đồ trước | (= TC-102-8-1-2) TB: giả ẩn trang và cắt relay (đồng hồ giả của relay cục bộ), rồi hiện lại | (a) vẫn ở ván đang ⏸, chơi tiếp đúng chỗ. (b)(c) phòng đóng, bé ở Làng, hiện «😴 Ván nghỉ rồi», không «thua», không chữ «Đội», vàng / EXP / đồ = trước (PD-939) | TB (2 máy) | High | L4 | Đ4, Đ7 |
| TC-102D-8-1-3 | AC-102D-8-1 | điện thoại thật, 1 bé đang ⏸ giữa đợt; (a) khoá máy 60 s, (b) khoá máy quá 150 s, (c) chuyển app quá 150 s | (= TC-102-8-1-3) MT (CHỈ máy thật): khoá bằng nút nguồn / chuyển app, rồi mở lại | (a) còn ván đang ⏸, chơi tiếp đúng chỗ; (b)(c) ở Làng, «😴 Ván nghỉ rồi», không mất gì, không màn trắng (TBD: máy của Harry) | MT (2 máy thật) | High | L5 | Đ4, Đ7 |
| TC-102D-8-1-4 | AC-102D-8-1 | 1 bé đang ⏸ giữa đợt, bạn đang chờ trong phòng; (a) ẩn trang / khoá máy 14 s, (b) 16 s; ghi vàng, EXP, đồ | (= TC-102-8-1-4) TB: ⏸ rồi giả ẩn trang và cắt relay, rồi hiện lại | (a) vẫn ở ván đang ⏸, chơi tiếp đúng chỗ. (b) bạn lên chủ, ván của bé kết thúc: 0 thưởng, không «thua», không mất đồ, vàng, EXP; không thêm màn, không thêm chữ (PD-944 TẠM) | TB (2 máy) | High | L4 | Đ4, Đ7 |
| TC-102D-8-1-5 | AC-102D-8-1 | đợt 2; (a) 2 bé, khách cắt mạng, còn giữ ghế; (b) 3 bé, cả hai khách cắt mạng; (c) 3 bé, chỉ một khách cắt mạng; lặp (a) ở quãng chuẩn bị | TB: chủ bấm ⏸ (lượt khác Esc), đợi 60 s, chơi tiếp | (a)(b): quái, đợt, máu Đèn, giờ nằm đứng yên suốt 60 s, chơi tiếp không chạy bù (PD-1055). (c) còn một bạn đang nối: ván không dừng, chỉ khoá điều khiển của chủ | TB (3 máy) | High | L4 | Đ4, Đ7 |
| TC-102D-8-1-6 | AC-102D-8-1 | 2 bé, khách cắt mạng, chủ đang ⏸ giữa đợt (và lặp ở quãng chuẩn bị); khách nối lại ở giây 30 | TB: ghi đồng hồ ván, máu Đèn, vị trí quái trên hai máy trước và sau khi khách nối lại | Khách nối lại thì ván chạy lại ở cả hai máy từ đúng chỗ dừng, không chạy bù, chủ không phải bấm ▶ (PD-1055) | TB (2 máy) | High | L4 | Đ4, Đ7 |
| TC-102D-8-2-1 | AC-102D-8-2 | 2 bé; khách ⏸ 20 s | (= TC-102-8-2-1) TB: 2 trang | Ván chạy ở cả 2 máy (Đèn, quái đổi); chỉ điều khiển của khách khoá | TB (2 máy) | High | L4 | Đ12 |
| TC-102D-8-2-2 | AC-102D-8-2 | 1 bé đang ⏸ giữa đợt (và lặp ở quãng chuẩn bị); bạn vào bằng mã | (= TC-102-8-2-2) TB: 2 trang | Bạn vào thì ván chạy lại ở cả 2 máy (quái, Đèn, giờ nằm chạy tiếp từ chỗ dừng, không chạy bù); bảng của bé đầu chỉ còn khoá điều khiển bé đó (PD-929) | TB (2 máy) | High | L4 | Đ12 |
| TC-102D-8-3-1 | AC-102D-8-3 | 2 bé, đội trưởng ẩn trang 60 s | (= TC-102-8-3-1) TB: ẩn rồi hiện | Trong lúc ẩn Đèn không mất máu, quái không tiến; hiện lại chạy tiếp, không chạy bù | TB (2 máy) | High | L4 | Đ12 |
| TC-102D-8-4-1 | AC-102D-8-4 | 1 bé (ván 1 ghế, kể cả bạn đã rời hẳn), có lượt mê cung dở; đang ở đợt 2 Giữ Đèn | (= TC-102-8-4-1) TB: tải lại; và đóng tab mở lại | Về Làng; không «Chơi tiếp» cho Giữ Đèn; không «↩ Về đội» (PD-938); đồ, EXP, vàng như trước ván; lượt mê cung dở còn và chơi tiếp được | TB (1 máy) | High | L4 | Đ4 |
| TC-102D-8-4-2 | AC-102D-8-4 | như trên | (= TC-102-8-4-2) VM: xếp loại lượt, bản lưu ghế và bản lưu bé | Giữ Đèn thuộc loại không lưu dở; ván 1 ghế bỏ ghế đã lưu (0 vé về đội); khoá lượt dở chế độ khác không bị ghi | VM | High | L1 | Đ4 |
| TC-102D-8-4-3 | AC-102D-8-4 | phòng chỉ có mình, đang trong ván; đối chứng: (b) có bạn đang chờ, (c) ván đội còn một bé vì bạn đã rời | (= TC-102-8-4-3) VS: `tools/relay/soloHold.test.ts` «trang đóng hẳn khi chơi một mình (R-2)»; TB: tải lại, và đóng tab; máy thứ hai xem danh sách phòng | (a) phòng biến mất ngay (không chờ 150 s), 0 phòng ma trong danh sách, bé ở Làng. (b)(c) phòng và chỗ vẫn giữ như cũ | TB (2 máy) | High | L4 | Đ4 |
| TC-102D-8-5-1 | AC-102D-8-5 | 3 bé; khách tải lại; rồi đội trưởng tải lại | (= TC-102-8-5-1) TB: mở lại trong 150 s, «↩ Về đội» | Vào đúng ghế, đúng đợt và máu Đèn; đội trưởng tải lại thì chủ mới giữ ván (như AC-102D-7-4); 1 nhân vật mỗi bé | TB (3 máy) | High | L4 | Đ4 |
| TC-102D-8-6-1 | AC-102D-8-6 | 2 bé giữa ván; rồi 1 bé | (= TC-102-8-6-1) TB: mở Balo, thử đổi chiêu, vũ khí, cây ở cả chuẩn bị và giữa đợt | Đội: 🔒 chỉ xem, trạng thái không đổi; một mình: đổi được như ván thường | TB (1 máy) | Medium | L4 | Đ12 |
| TC-102D-9-1-1 | AC-102D-9-1 | 1 ván tắt âm và 1 ván bật âm, đủ chuẩn bị, đợt, boss, thắng, thua | (= TC-102-9-1-1) MT: Dom soát với ảnh che chữ | Chuẩn bị, đang đợt, phía quái tới, boss, thắng, thua nhận ra được chỉ bằng icon, hình Đèn, thanh, mũi tên, chấm; chữ nếu có đứng sau icon | MT (1 máy thật) | Medium | L5 | Đ6, Đ7 |
| TC-102D-9-2-1 | AC-102D-9-2 | bảng lời đọc D1, D2, D3, D4–D7, V8–V10 | (= TC-102-9-2-1) VM: phát từng sự kiện, ghi câu được đọc; phát lặp mỗi bước 5 s; tắt công tắc âm | Đúng từng câu ở US mục 5, mỗi mốc 1 lần, ≤ 20 từ; tắt âm: 0 lần đọc | VM | High | L1 | Đ8 |
| TC-102D-9-2-2 | AC-102D-9-2 | 1 ván thắng, 1 ván thua, bật âm | (= TC-102-9-2-2) TB: ghi hàng đợi giọng đọc | Không 2 câu chồng nhau; D5 trùng lúc D3 thì đọc lần lượt hoặc bỏ câu cũ như luật giọng sẵn có | TB (1 máy) | Medium | L4 | Đ8 |
| TC-102D-9-2-3 | AC-102D-9-2 | 1 ván đủ mốc D2, D3 và kết quả; «Đọc to» tắt rồi bật × ba trạng thái: bật tiếng và giọng > 0, tắt tiếng, âm lượng giọng 0 | TB: đặt bằng nút cài đặt, vào ván, ghi hàng đợi giọng đọc | Bật tiếng và giọng > 0: câu trong ván được đọc cả khi «Đọc to» tắt. Tắt tiếng hoặc giọng 0: 0 câu, dù «Đọc to» bật; chữ và icon vẫn hiện (PD-1056) | TB (1 máy) | High | L4 | Đ8 |
| TC-102D-9-3-1 | AC-102D-9-3 | giảm chuyển động bật: Đèn bị đánh, đợt mới, mũi tên, boss ra, thắng, thua, vòng sáng, thẻ chế độ | (= TC-102-9-3-1) TB: quay từng sự kiện | 0 rung máy, 0 rung màn, 0 chớp, 0 phóng to; đổi hình đặc hoặc mờ dần; đủ thông tin như bản thường | TB (1 máy) | High | L4 | Đ6, Đ7, Đ8 |
| TC-102D-9-4-1 | AC-102D-9-4 | 667×375 (`&sa=0,59,21,59`) và 932×430; 3 bé: chuẩn bị, đợt, thắng, thua, bảng dừng | (= TC-102-9-4-1) TB: đo khung, chụp | 0 cuộn dọc, 0 chữ cắt; HUD Đèn giao cần, nút chiêu, HUD đội ≤ 1 px; mọi nút ≥ 44 px | TB (1 máy) | High | L4 | Đ7, Đ8 |
| TC-102D-9-4-2 | AC-102D-9-4 | 2 điện thoại thật cầm ngang hai tay, tai thỏ trái và phải | (= TC-102-9-4-2) MT: chơi 1 ván | Ngón cái không che thanh Đèn, ▶ bấm được, không kẹt vùng an toàn (TBD: máy của Harry) | MT (2 máy thật) | Medium | L5 | Đ7, Đ8 |
| TC-102D-9-5-1 | AC-102D-9-5 | mọi màn của chế độ | (= TC-102-9-5-1) MT: soát theo danh sách; đếm ô nhập | 0 ô chữ tự do, 0 nhập tên mới, 0 xếp hạng, 0 đếm ngược giành thưởng, 0 mua bán, 0 hộp may rủi, 0 streak | MT (1 máy) | Medium | L4 | Đ12 |

## 2. Khó đo, mặc định, lệch nguồn
- AC-102D-2-9, 6-2, 2-5: chỉ đo được bằng bot, số chưa đo: ghi TBD (PIC Kane).
- AC-102D-1-2, 9-1: soát bằng mắt (Dom). AC-102D-7-5: phải cắt chủ đúng bước, cần móc máy giả.
- AC-102D-6-1 xếp danh hiệu sau «Người Mở Lối», «Người Đưa Thư», «Người Giữ Cổng»; đã chốt PD-945 (TẠM): «Người Thắp Đèn» (`title:giu_den`) hôm nay không hiện dưới tên, sau này có hiện thì đứng trước «Giữ Cổng».
- AC-102D-5-6, 5-7, 6-1, 6-2 trỏ số sang BALANCE và `hold.json` (PD-1060); ca không chép số.
- Khoá máy thật chỉ kiểm được ở L5 (TC-102D-8-1-3).

## 3. Chia lô chạy

| Lô | Số TC | High | Medium | Low | Cần | TC |
|---|---|---|---|---|---|---|
| L1 · đơn vị (sim, dữ liệu, soát) | 55 | 50 | 5 | 0 | worktree mã; từng tệp, `--maxWorkers=2`; golden `--maxWorkers=1` | TC-102D-1-5-2, TC-102D-2-4-1, TC-102D-2-4-2, TC-102D-2-5-1, TC-102D-2-5-2, TC-102D-2-6-1, TC-102D-2-6-2, TC-102D-2-7-1, TC-102D-2-8-3, TC-102D-2-9-1, TC-102D-3-2-1, TC-102D-3-2-2, TC-102D-3-4-1, TC-102D-3-5-1, TC-102D-4-2-1, TC-102D-4-2-2, TC-102D-4-2-4, TC-102D-4-2-5, TC-102D-4-3-1, TC-102D-4-3-2, TC-102D-4-3-4, TC-102D-4-4-1, TC-102D-4-4-2, TC-102D-4-5-1, TC-102D-4-6-1, TC-102D-4-7-1, TC-102D-4-8-1, TC-102D-4-9-1, TC-102D-5-1-1, TC-102D-5-2-1, TC-102D-5-3-1, TC-102D-5-5-1, TC-102D-5-5-2, TC-102D-5-6-1, TC-102D-5-6-2, TC-102D-5-7-1, TC-102D-5-8-1, TC-102D-5-8-2, TC-102D-6-1-1, TC-102D-6-1-4, TC-102D-6-2-1, TC-102D-6-2-2, TC-102D-6-3-1, TC-102D-6-4-1, TC-102D-6-5-1, TC-102D-6-5-3, TC-102D-7-9-1, TC-102D-8-4-2, TC-102D-9-2-1, TC-102D-2-9-2, TC-102D-3-2-3, TC-102D-4-2-7, TC-102D-4-4-3, TC-102D-4-5-2, TC-102D-4-9-2 |
| L2 · relay + sim | 1 | 1 | 0 | 0 | như L1; relay trong tiến trình, đồng hồ giả | TC-102D-2-8-2 |
| L3 · nhiều máy giả | 9 | 9 | 0 | 0 | như L1; `src/party/testkit.ts`, `src/net/fake.ts` | TC-102D-4-3-3, TC-102D-6-1-2, TC-102D-7-1-2, TC-102D-7-4-1, TC-102D-7-5-1, TC-102D-7-5-2, TC-102D-7-7-1, TC-102D-7-10-1, TC-102D-4-4-4 |
| L4 · trình duyệt | 65 | 55 | 9 | 1 | tới 6 trang; PW_PORT riêng, `--workers=1`, relay `ws://localhost`; bản `v0.9.6` cho ca hai bản | TC-102D-1-1-1, TC-102D-1-2-1, TC-102D-1-3-1, TC-102D-1-4-1, TC-102D-1-5-1, TC-102D-2-1-1, TC-102D-2-1-2, TC-102D-2-2-1, TC-102D-2-3-1, TC-102D-2-8-1, TC-102D-3-1-1, TC-102D-3-3-1, TC-102D-3-6-1, TC-102D-3-6-2, TC-102D-3-6-3, TC-102D-4-1-1, TC-102D-4-2-3, TC-102D-4-2-6, TC-102D-4-8-2, TC-102D-5-1-2, TC-102D-5-2-2, TC-102D-5-4-1, TC-102D-5-4-2, TC-102D-6-1-3, TC-102D-6-5-2, TC-102D-7-1-1, TC-102D-7-2-1, TC-102D-7-3-1, TC-102D-7-3-2, TC-102D-7-4-2, TC-102D-7-4-3, TC-102D-7-6-1, TC-102D-7-6-2, TC-102D-7-7-2, TC-102D-7-7-3, TC-102D-7-8-1, TC-102D-7-10-2, TC-102D-8-1-1, TC-102D-8-1-2, TC-102D-8-2-1, TC-102D-8-2-2, TC-102D-8-3-1, TC-102D-8-4-1, TC-102D-8-5-1, TC-102D-8-6-1, TC-102D-9-2-2, TC-102D-9-3-1, TC-102D-9-4-1, TC-102D-9-5-1, TC-102D-7-6-3, TC-102D-7-6-4, TC-102D-8-1-4, TC-102D-8-4-3, TC-102D-4-1-2, TC-102D-4-4-5, TC-102D-7-2-2, TC-102D-7-6-5, TC-102D-7-6-6, TC-102D-7-6-7, TC-102D-7-6-8, TC-102D-7-9-2, TC-102D-7-9-3, TC-102D-8-1-5, TC-102D-8-1-6, TC-102D-9-2-3 |
| L5 · máy thật (CHỈ kiểm được trên máy thật) | 3 | 1 | 2 | 0 | điện thoại thật; Tester + người cầm máy | TC-102D-8-1-3, TC-102D-9-1-1, TC-102D-9-4-2 |
| **Tổng** | **133** | **116** | **16** | **1** | - | - |

Thứ tự: L1 → L2 → L3 → L4 → L5. Lô quá 40 ca thì tách theo US khi giao.

## 4. Ma trận AC ↔ TC (63 / 63, AC chưa phủ: 0)

| AC | Số TC | Tầng | TC |
|---|---|---|---|
| AC-102D-1-1 | 1 | L4 | TC-102D-1-1-1 |
| AC-102D-1-2 | 1 | L4 | TC-102D-1-2-1 |
| AC-102D-1-3 | 1 | L4 | TC-102D-1-3-1 |
| AC-102D-1-4 | 1 | L4 | TC-102D-1-4-1 |
| AC-102D-1-5 | 2 | L1, L4 | TC-102D-1-5-1, TC-102D-1-5-2 |
| AC-102D-2-1 | 2 | L4 | TC-102D-2-1-1, TC-102D-2-1-2 |
| AC-102D-2-2 | 1 | L4 | TC-102D-2-2-1 |
| AC-102D-2-3 | 1 | L4 | TC-102D-2-3-1 |
| AC-102D-2-4 | 2 | L1 | TC-102D-2-4-1, TC-102D-2-4-2 |
| AC-102D-2-5 | 2 | L1 | TC-102D-2-5-1, TC-102D-2-5-2 |
| AC-102D-2-6 | 2 | L1 | TC-102D-2-6-1, TC-102D-2-6-2 |
| AC-102D-2-7 | 1 | L1 | TC-102D-2-7-1 |
| AC-102D-2-8 | 3 | L1, L2, L4 | TC-102D-2-8-1, TC-102D-2-8-2, TC-102D-2-8-3 |
| AC-102D-2-9 | 2 | L1 | TC-102D-2-9-1, TC-102D-2-9-2 |
| AC-102D-3-1 | 1 | L4 | TC-102D-3-1-1 |
| AC-102D-3-2 | 3 | L1 | TC-102D-3-2-1, TC-102D-3-2-2, TC-102D-3-2-3 |
| AC-102D-3-3 | 1 | L4 | TC-102D-3-3-1 |
| AC-102D-3-4 | 1 | L1 | TC-102D-3-4-1 |
| AC-102D-3-5 | 1 | L1 | TC-102D-3-5-1 |
| AC-102D-3-6 | 3 | L4 | TC-102D-3-6-1, TC-102D-3-6-2, TC-102D-3-6-3 |
| AC-102D-4-1 | 2 | L4 | TC-102D-4-1-1, TC-102D-4-1-2 |
| AC-102D-4-2 | 7 | L1, L4 | TC-102D-4-2-1, TC-102D-4-2-2, TC-102D-4-2-3, TC-102D-4-2-4, TC-102D-4-2-5, TC-102D-4-2-6, TC-102D-4-2-7 |
| AC-102D-4-3 | 4 | L1, L3 | TC-102D-4-3-1, TC-102D-4-3-2, TC-102D-4-3-3, TC-102D-4-3-4 |
| AC-102D-4-4 | 6 | L1, L3, L4 | TC-102D-3-2-3, TC-102D-4-4-1, TC-102D-4-4-2, TC-102D-4-4-3, TC-102D-4-4-4, TC-102D-4-4-5 |
| AC-102D-4-5 | 2 | L1 | TC-102D-4-5-1, TC-102D-4-5-2 |
| AC-102D-4-6 | 1 | L1 | TC-102D-4-6-1 |
| AC-102D-4-7 | 1 | L1 | TC-102D-4-7-1 |
| AC-102D-4-8 | 2 | L1, L4 | TC-102D-4-8-1, TC-102D-4-8-2 |
| AC-102D-4-9 | 2 | L1 | TC-102D-4-9-1, TC-102D-4-9-2 |
| AC-102D-5-1 | 2 | L1, L4 | TC-102D-5-1-1, TC-102D-5-1-2 |
| AC-102D-5-2 | 2 | L1, L4 | TC-102D-5-2-1, TC-102D-5-2-2 |
| AC-102D-5-3 | 1 | L1 | TC-102D-5-3-1 |
| AC-102D-5-4 | 2 | L4 | TC-102D-5-4-1, TC-102D-5-4-2 |
| AC-102D-5-5 | 2 | L1 | TC-102D-5-5-1, TC-102D-5-5-2 |
| AC-102D-5-6 | 2 | L1 | TC-102D-5-6-1, TC-102D-5-6-2 |
| AC-102D-5-7 | 1 | L1 | TC-102D-5-7-1 |
| AC-102D-5-8 | 2 | L1 | TC-102D-5-8-1, TC-102D-5-8-2 |
| AC-102D-6-1 | 5 | L1, L3, L4 | TC-102D-6-1-1, TC-102D-6-1-2, TC-102D-6-1-3, TC-102D-6-1-4, TC-102D-7-9-2 |
| AC-102D-6-2 | 2 | L1 | TC-102D-6-2-1, TC-102D-6-2-2 |
| AC-102D-6-3 | 1 | L1 | TC-102D-6-3-1 |
| AC-102D-6-4 | 1 | L1 | TC-102D-6-4-1 |
| AC-102D-6-5 | 3 | L1, L4 | TC-102D-6-5-1, TC-102D-6-5-2, TC-102D-6-5-3 |
| AC-102D-7-1 | 2 | L3, L4 | TC-102D-7-1-1, TC-102D-7-1-2 |
| AC-102D-7-2 | 2 | L4 | TC-102D-7-2-1, TC-102D-7-2-2 |
| AC-102D-7-3 | 2 | L4 | TC-102D-7-3-1, TC-102D-7-3-2 |
| AC-102D-7-4 | 3 | L3, L4 | TC-102D-7-4-1, TC-102D-7-4-2, TC-102D-7-4-3 |
| AC-102D-7-5 | 2 | L3 | TC-102D-7-5-1, TC-102D-7-5-2 |
| AC-102D-7-6 | 8 | L4 | TC-102D-7-6-1, TC-102D-7-6-2, TC-102D-7-6-3, TC-102D-7-6-4, TC-102D-7-6-5, TC-102D-7-6-6, TC-102D-7-6-7, TC-102D-7-6-8 |
| AC-102D-7-7 | 3 | L3, L4 | TC-102D-7-7-1, TC-102D-7-7-2, TC-102D-7-7-3 |
| AC-102D-7-8 | 1 | L4 | TC-102D-7-8-1 |
| AC-102D-7-9 | 3 | L1, L4 | TC-102D-7-9-1, TC-102D-7-9-2, TC-102D-7-9-3 |
| AC-102D-7-10 | 2 | L3, L4 | TC-102D-7-10-1, TC-102D-7-10-2 |
| AC-102D-8-1 | 6 | L4, L5 | TC-102D-8-1-1, TC-102D-8-1-2, TC-102D-8-1-3, TC-102D-8-1-4, TC-102D-8-1-5, TC-102D-8-1-6 |
| AC-102D-8-2 | 2 | L4 | TC-102D-8-2-1, TC-102D-8-2-2 |
| AC-102D-8-3 | 1 | L4 | TC-102D-8-3-1 |
| AC-102D-8-4 | 3 | L1, L4 | TC-102D-8-4-1, TC-102D-8-4-2, TC-102D-8-4-3 |
| AC-102D-8-5 | 1 | L4 | TC-102D-8-5-1 |
| AC-102D-8-6 | 1 | L4 | TC-102D-8-6-1 |
| AC-102D-9-1 | 1 | L5 | TC-102D-9-1-1 |
| AC-102D-9-2 | 3 | L1, L4 | TC-102D-9-2-1, TC-102D-9-2-2, TC-102D-9-2-3 |
| AC-102D-9-3 | 1 | L4 | TC-102D-9-3-1 |
| AC-102D-9-4 | 2 | L4, L5 | TC-102D-9-4-1, TC-102D-9-4-2 |
| AC-102D-9-5 | 1 | L4 | TC-102D-9-5-1 |

## 5. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess,collections
us=subprocess.check_output(['git','show','e076d774:Docs/product/US-102-GIU-DEN.md'],text=True)
tc=open('Docs/qa/TC-102-GIU-DEN.md',encoding='utf-8').read()
ac=set(re.findall(r'^\| (AC-102D-\d+-\d+) \|',us,re.M))
rows=[l.strip('| ').split(' | ') for l in tc.splitlines() if re.match(r'^\| TC-102D-\S+ \| AC-102D-',l) and l.count(' | ')==8]
got={r[1] for r in rows}
print(len(ac),len(got&ac),sorted(ac-got),len(rows),collections.Counter(r[7] for r in rows),collections.Counter(r[5].split()[0] for r in rows))
PY
```

## 6. Đợt chạy theo thẻ (TECH-102-GIU-DEN v1.01 mục 5)

Cột «Thẻ chờ» của mỗi ca ghi đủ thẻ phải gộp xong. Đợt = lượt muộn nhất trong các thẻ đó (mục 5.3 của TECH). Ca trình duyệt và máy thật vào ván qua sảnh nên sớm nhất là đợt 4 (cần Đ4 và thẻ 💡 của Đ9). Ca cần lô sửa phòng PD-1041, 1043, 1047 và thông báo PD-1049 nằm sau Đ4, Đ7. Mã ca bỏ «TC-102D-».

| Đợt | Sau lượt thẻ | Số ca | Ca |
|---|---|---|---|
| Đợt 1 | Đ1 | 4 | 1-5-2, 3-4-1, 4-5-1, 5-3-1 |
| Đợt 2 | Đ2, Đ5, Đ8 | 17 | 2-7-1, 4-3-1, 4-3-2, 4-6-1, 4-7-1, 4-8-1, 5-5-1, 5-5-2, 6-1-1, 6-1-2, 6-1-4, 6-3-1, 6-4-1, 6-5-1, 6-5-3, 7-9-1, 9-2-1 |
| Đợt 3 | Đ3, Đ4, Đ6, Đ10 | 36 | 2-6-1, 2-6-2, 2-8-2, 2-8-3, 3-2-1, 3-2-2, 3-2-3, 3-5-1, 4-2-1, 4-2-2, 4-2-4, 4-2-5, 4-2-7, 4-3-3, 4-3-4, 4-4-1, 4-4-2, 4-4-3, 4-4-4, 4-5-2, 4-9-1, 4-9-2, 5-1-1, 5-2-1, 5-6-1, 5-6-2, 5-7-1, 5-8-1, 5-8-2, 7-1-2, 7-4-1, 7-5-1, 7-5-2, 7-7-1, 7-10-1, 8-4-2 |
| Đợt 4 | Đ7, Đ9, Đ11 | 66 | 1-1-1, 1-2-1, 1-3-1, 1-4-1, 1-5-1, 2-1-1, 2-1-2, 2-2-1, 2-3-1, 2-4-1, 2-4-2, 2-5-1, 2-5-2, 2-8-1, 2-9-1, 2-9-2, 3-1-1, 3-3-1, 3-6-1, 3-6-2, 3-6-3, 4-1-1, 4-1-2, 4-2-3, 4-2-6, 4-4-5, 5-1-2, 5-2-2, 6-1-3, 6-2-1, 6-2-2, 7-1-1, 7-2-1, 7-2-2, 7-3-1, 7-3-2, 7-4-2, 7-6-1, 7-6-2, 7-6-3, 7-6-4, 7-6-5, 7-6-6, 7-6-7, 7-6-8, 7-7-2, 7-7-3, 7-8-1, 7-9-2, 7-9-3, 7-10-2, 8-1-1, 8-1-2, 8-1-3, 8-1-4, 8-1-5, 8-1-6, 8-4-1, 8-4-3, 8-5-1, 9-1-1, 9-2-2, 9-2-3, 9-3-1, 9-4-1, 9-4-2 |
| Đợt 5 | Đ12 | 9 | 4-8-2, 5-4-1, 5-4-2, 6-5-2, 8-2-1, 8-2-2, 8-3-1, 8-6-1, 9-5-1 |

| Thẻ | Số ca chạm | Ca |
|---|---|---|
| Đ1 | 11 | 1-5-1, 1-5-2, 2-5-1, 2-5-2, 2-6-1, 2-6-2, 3-4-1, 4-5-1, 4-5-2, 5-3-1, 6-4-1 |
| Đ2 | 20 | 2-4-1, 2-4-2, 3-2-1, 3-2-2, 3-2-3, 4-2-1, 4-2-2, 4-2-3, 4-2-4, 4-2-5, 4-2-6, 4-2-7, 4-3-1, 4-3-2, 4-3-3, 4-3-4, 4-6-1, 4-7-1, 4-8-1, 4-8-2 |
| Đ3 | 31 | 2-5-1, 2-5-2, 2-6-1, 2-6-2, 3-2-1, 3-2-2, 3-2-3, 3-5-1, 4-2-1, 4-2-2, 4-2-3, 4-2-4, 4-2-5, 4-2-6, 4-2-7, 4-4-1, 4-4-2, 4-4-3, 4-4-4, 4-5-2, 4-9-1, 4-9-2, 5-1-1, 5-2-1, 5-6-1, 5-6-2, 5-7-1, 5-8-1, 5-8-2, 7-10-1, 7-10-2 |
| Đ4 | 44 | 1-4-1, 2-1-1, 2-1-2, 2-2-1, 2-8-1, 2-8-2, 2-8-3, 4-3-3, 7-1-1, 7-1-2, 7-2-1, 7-2-2, 7-3-1, 7-3-2, 7-4-1, 7-4-2, 7-5-1, 7-5-2, 7-6-1, 7-6-2, 7-6-3, 7-6-4, 7-6-5, 7-6-6, 7-6-7, 7-6-8, 7-7-1, 7-7-2, 7-7-3, 7-8-1, 7-9-2, 7-9-3, 7-10-1, 7-10-2, 8-1-1, 8-1-2, 8-1-3, 8-1-4, 8-1-5, 8-1-6, 8-4-1, 8-4-2, 8-4-3, 8-5-1 |
| Đ5 | 17 | 2-7-1, 5-5-1, 5-5-2, 6-1-1, 6-1-2, 6-1-3, 6-1-4, 6-2-1, 6-2-2, 6-3-1, 6-4-1, 6-5-1, 6-5-2, 6-5-3, 7-9-1, 7-9-2, 7-9-3 |
| Đ6 | 14 | 2-3-1, 3-3-1, 3-6-1, 3-6-2, 3-6-3, 4-1-1, 4-1-2, 4-3-4, 4-4-5, 5-1-2, 5-2-1, 5-2-2, 9-1-1, 9-3-1 |
| Đ7 | 24 | 2-3-1, 3-1-1, 3-3-1, 3-6-1, 3-6-2, 3-6-3, 4-1-1, 4-1-2, 4-2-3, 4-2-6, 5-1-2, 5-2-2, 5-4-1, 5-4-2, 8-1-1, 8-1-2, 8-1-3, 8-1-4, 8-1-5, 8-1-6, 9-1-1, 9-3-1, 9-4-1, 9-4-2 |
| Đ8 | 13 | 2-8-3, 5-1-1, 5-1-2, 5-2-2, 5-4-1, 5-4-2, 6-1-3, 9-2-1, 9-2-2, 9-2-3, 9-3-1, 9-4-1, 9-4-2 |
| Đ9 | 6 | 1-1-1, 1-2-1, 1-3-1, 1-4-1, 1-5-1, 2-8-1 |
| Đ10 | 7 | 2-4-1, 2-9-1, 2-9-2, 4-9-1, 4-9-2, 6-2-1, 6-2-2 |
| Đ11 | 8 | 2-4-1, 2-4-2, 2-5-1, 2-5-2, 2-9-1, 2-9-2, 6-2-1, 6-2-2 |
| Đ12 | 9 | 4-8-2, 5-4-1, 5-4-2, 6-5-2, 8-2-1, 8-2-2, 8-3-1, 8-6-1, 9-5-1 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | K-260101-86: tạo mới, 63 AC, 109 TC; dùng chung cấu trúc và mã ca với TC-102 Giữ Cổng v1.02 | (QC) June (QT-4) |
| v1.01 | 2027-01-01 | K-260101-96: PD-944, 945; sửa 8-1-2, 6-1-4; +7-6-3, 7-6-4, 8-1-4, 8-4-3 (một ghế tải lại, eb0c5f88). 113 TC | (QC) June (QT-4) |
| v1.02 | 2027-01-02 | K-260101-233: US-102 Đèn v1.06, PD-1047, 1050..1060, TECH-102-GIU-DEN v1.01. Thẻ chờ đổi sang Đ1..Đ12, ghi số máy, thêm mục 6 đợt chạy; +19 ca; sửa ca theo PD mới, mã ca cũ không đổi. 113 → 132 TC, 63 AC | (QC) June (QT-4) |
| v1.03 | 2027-01-02 | K-260101-243: +TC-102D-7-4-3 (PD-1049 áp cho cả hai trò, Jarvis chốt): thông báo không đè nút ▶. 132 → 133 TC. Bảng đợt ở mục 6: ca mới vào đợt của Đ7 | (QC) June (QT-4) |
