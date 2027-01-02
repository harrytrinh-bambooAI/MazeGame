# TC · 1.0.2 «Giữ Cổng» (US-102) · AC-102-1..9
Phiên bản: v1.08 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-259 · trước đó K-260101-233 · trước đó K-260101-228 · trước đó K-260101-221 · trước đó K-260101-204 · trước đó K-260101-96 · trước đó K-260101-86 (tạo ở K-260101-71) · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 01/01/2027): `origin/docs/us-093` @ `8c338b69`: `US-102-GIU-CONG.md` v1.07 (68 AC), `PO-DECISIONS.md` v1.117 (gồm PD-931..940, TẠM của Mia), `Docs/tech/TECH-102-GIU-CONG.md` v1.01 (thẻ C1..C16, ma trận mục 8.1); @ `8c338b69`: `BALANCE-101-102.md` v1.02 (**CHƯA ĐO**; AC ↔ số ở mục 2.7, ca trỏ mục, không chép số, trừ luật quái bắn xa 7 ô + 3 s). Ca màn chọn chế độ: `TC-102-CHON-CHE-DO.md`. «Giữ Đèn»: `TC-102-GIU-DEN.md`.

**v1.03:** theo `origin/docs/us-093` @ `875e5b95`, `US-102-GIU-CONG.md` v1.08 (PD-944); lỗi phòng ma khi một mình tải lại đã sửa ở `origin/fix/101-room-small` @ `eb0c5f88`.

204 TC · ưu tiên High 174 / Medium 28 / Low 2 · cách: VS 1, VM 100, ES 1, TB 97, MT 5 · AC 93 / 93

**v1.04:** theo `origin/docs/us-093` @ `d37f3092`: `US-102-GIU-CONG.md` v1.10 (84 AC, mục 12), `PO-DECISIONS.md` PD-1026..1028, `Docs/design/GIU-CONG-HUD-102.md` v1.01 (màn hình; «mẫu mục n» trong ca). Số độ khó không chép: đọc BALANCE mục 2.1..2.3 và `src/content/data/hold.json` của bản đang kiểm.

**v1.05:** theo `origin/docs/us-093` @ `2d26d245`: `US-102-GIU-CONG.md` v1.12 (86 AC, mục 12), `BALANCE-101-102.md` v1.05 mục 2.9, PD-1029..1032. +8 ca (AC 4-18, 4-19); đổi kết quả 4-16-1; sửa 2-5-1, 2-9-2, 2-6-2, 2-12-1, 4-5-1, 4-5-3, 4-11-1, 4-16-2; đóng Q-20; mở Q-21..Q-23.

**v1.06:** theo `origin/docs/us-093` @ `3129a649`: `US-102-GIU-CONG.md` v1.13 (mục 12), `BALANCE-101-102.md` v1.06 mục 2.9, PD-1034..1044. +7 ca (4-14-2, 4-18-6, 7-6-5, 7-6-6, 8-1-6, 8-1-7, 9-2-3); sửa 2-5-1, 2-9-2, 4-18-1, 4-18-2, 9-2-1; đóng Q-21..Q-23.

**v1.07:** theo `origin/docs/us-093` @ `e076d774`: `US-102-GIU-CONG.md` v1.15, PD-1047, 1049, 1058, 1059. +6 ca (7-2-2, 7-4-3..7-4-5, 7-9-2, 7-9-3); sửa 2-1-1 (⏸ khi bạn vắng, PD-1043), 6-1-2, 6-1-3, 6-3-1, 7-7-1, 7-9-1. Ca ghi «Phải đạt trước khi mở trò»: 7-4-3, 7-4-4, 7-4-5, 7-9-2, 7-9-3.

**v1.08:** theo `origin/docs/us-093` @ `900f13cd`: `US-102-GIU-CONG.md` v1.16 (93 AC), PD-1061..1065. Mã đọc: `origin/fix/102-replay` @ `515fc3a4` (K-253 sửa K-251; chưa gộp vào `wk/102-int` @ `f7ecec5b`); bài `tools/relay/holdReplay.test.ts`, chưa chạy. +20 ca (2-9-3, 2-12-3, 2-14-1..4, 2-15-1, 2-16-1, 2-16-2, 2-17-1, 5-4-3, 5-12-1, 5-12-2, 5-13-1, 5-13-2, 7-7-4, 7-11-1..4); sửa 7-7-1. «K-253» ở cột Thẻ chờ = cần bản sửa này được gộp. 204 TC, AC 93 / 93. Ma trận cửa vào ván: mục 12b.

## 0. Quy ước

- **Cách:** `VS` = vitest (hoặc lệnh) có sẵn · `VM` = vitest cần viết hoặc mở rộng · `ES` = e2e Playwright có sẵn · `TB` = trình duyệt cần viết · `MT` = máy thật hoặc soát tay.
- **Số máy và tự động:** `VS`, `VM` = tự động, không cần trình duyệt; `ES`, `TB` = tự động được bằng Playwright; `MT` = làm tay. Ca `TB` ghi số máy ở cột «Cách»; ca cũ không ghi thì số máy là số bé / trang nêu trong ca.
- **Tầng (cũng là lô):** L1 đơn vị · L2 relay + sim · L3 nhiều máy giả · L4 trình duyệt · L5 máy thật.
- **Thẻ chờ:** theo TECH-102 mục 7.1, 8.1: `C1`..`C16`, `#55a` (màn chọn chế độ, Tommy), `G1`, `G2` (TECH-101). Thẻ chưa xong thì ca ghi TBD.
- **Cờ:** tên cờ Giữ Cổng do Ben đặt (TBD); tên đổi không làm đổi kết quả mong đợi.
- **Quái phá cổng (PD-1029):** ca về rẽ, đuổi, quay về (TC-102-4-5-*, 4-11-*, 4-12-*, 4-13-1) dùng quái **không** phải quái phá cổng; quái phá cổng chỉ kiểm ở TC-102-4-18-*, 4-19-*.
- **Số cân bằng** chưa đo: mong đợi viết theo biên BALANCE, ghi `TBD`; chưa đo thì không ghi Đạt. `(PD-9xx)` = quyết định TẠM của Mia, đã đóng câu hỏi tương ứng ở mục 11. **[CHỜ H-63]** = sẽ đổi khi Harry trả lời «chơi không có mạng» (mặc định: cần mạng).
- **Mốc giữ cũ:** golden `v0.9.6`; hành vi khác so commit ngay trước thẻ Giữ Cổng đầu tiên (*giả định*; ghi mã commit khi chạy). «Máy cũ» = bản dựng `v0.9.6`.
- **Trạng thái chạy:** Pass / Fail / Blocked / UT / TBD (TBD kèm người và lý do). Relay chỉ `ws://localhost`.

## 1. US-102-1 · chọn chế độ bằng hình (chỉ phần thẻ 🏰)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-1-1-1 | AC-102-1-1 | cờ Giữ Cổng + danh sách chế độ bật, relay cục bộ; 667×375 (`&sa=0,59,21,59`) và 932×430 | TB: mở tạo phòng, đo khung thẻ 🏰 | Đúng 1 thẻ «Giữ Cổng» cùng các thẻ đã ra mắt; thẻ ≥ 44×44 px; `scrollHeight` ≤ `clientHeight`; **[CHỜ H-63]** | TB | High | L4 | C13 |
| TC-102-1-2-1 | AC-102-1-2 | như trên, chặn tải ảnh thẻ ở lượt 2 | MT: chụp thẻ, Dom soát; TB: lượt ảnh hỏng | Ảnh thấy đủ 3 thứ: cổng, quái đi theo đường, bé đứng giữ; icon 🏰 đứng trước chữ; ảnh không tải: icon 🏰 to, vẫn chọn được | MT | Medium | L4 | C13 |
| TC-102-1-3-1 | AC-102-1-3 | như trên, bật âm | TB: chạm thẻ, ghi lời đọc; chạm lần 2 | Thẻ có viền sáng; V1 đọc đúng 1 lần mỗi lần chạm, không chồng; 3 hình nhỏ theo thứ tự chỗ đứng, đánh trên đường, cổng sáng | TB | High | L4 | C13 |
| TC-102-1-4-1 | AC-102-1-4 | 2 máy, phòng ở sảnh, khách đã ✅ | TB: đội trưởng đổi 🏰 → 🌀 → 🏰; khách chạm các thẻ | Đổi được, mã phòng giữ nguyên; khách thấy đúng thẻ trong ≤ 2 s; chạm của khách không đổi gì; ✅ bị bỏ khi đổi (AC-102A-4-1) | TB | High | L4 | #55a, C16 |
| TC-102-1-5-1 | AC-102-1-5 | 2 máy; bản đồ vùng đang chọn trước đó là vùng khác 1 | TB: đội trưởng chọn 🏰, 🚀 | Cả 2 máy vào map Giữ Cổng: cùng mã màn, 0 máy ở mê cung vùng; chọn lại 🌀 ván sau thì vùng cũ còn nguyên | TB | High | L4 | C2, C8 |
| TC-102-1-6-1 | AC-102-1-6 | máy đội trưởng bản mới; ghế 2 là (a) bản `v0.9.6`, (b) bản mới tắt cờ | TB: chọn 🏰; chạm 🚀; lặp với giảm chuyển động; rồi đổi sang 🌀 | 🚀 mờ 🔒, 0 tin `start`, không đếm 3-2-1; chạm: rung (giảm chuyển động: 0 rung), đọc V9; dòng bé đó 🔒🔄; sang 🌀 nút sáng lại | TB | High | L4 | #55a, C8 |
| TC-102-1-7-1 | AC-102-1-7 | cờ Giữ Cổng tắt | TB: mở tạo phòng, vào phòng, chơi 1 ván 🌀 | 0 thẻ 🏰, 0 chữ «sắp có», 0 thẻ mờ; ván 🌀 chạy tới kết quả; 0 lỗi console | TB | High | L4 | C1, C13 |

## 2. US-102-2 · vào ván 1, 2, 3 bé; cấp thấp, cấp cao

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-2-1-1 | AC-102-2-1 | 1 bé tạo phòng, có mạng; thêm ca phòng 2 ghế: bạn đóng tab chưa quá 150 s (ghế còn giữ), và bạn rời hẳn (PD-938) | TB: chọn 🏰, 🚀; đổi sang 📜, 🌀 và nhìn nút; lặp với 2 ca có bạn | Một mình: 🚀 sáng, vào tới ván thật (thấy map Giữ Cổng trong 10 s), ván đúng 1 ghế; 📜 / 🌀: 🚀 mờ 👤+. Bạn vắng ≤ 150 s: còn 2 ghế, và vì không còn bạn nào đang nối nên ⏸ dừng ván (PD-1043). Bạn rời hẳn: 1 ghế, ⏸ dừng ván | TB | High | L4 | #55a, C8 |
| TC-102-2-1-2 | AC-102-2-1 | 1 bé, không có mạng (cắt relay trước khi mở tạo phòng) **[CHỜ H-63 · ca này sẽ đổi]** | TB: mở Làng, thử tạo phòng, rồi chơi mê cung thường; tìm mọi lối vào 🏰 ở màn chọn bản đồ và bảng nhiệm vụ | Không có thẻ 🏰 và 0 lối vào Giữ Cổng nào khác; mê cung thường chơi được; 0 lỗi console | TB | High | L4 | #55a, C8 |
| TC-102-2-2-1 | AC-102-2-2 | phòng 2 bé, rồi 3 bé | TB: 🚀; đọc máu cổng, số đợt, mã màn trên mọi máy ở lúc vào và sau đợt 1 | Đếm 3-2-1; 100 % bé vào; mọi máy cùng máu cổng, cùng số đợt, cùng cổng (lệch ≤ 1 tin ảnh) | TB | High | L4 | C7, C16 |
| TC-102-2-3-1 | AC-102-2-3 | 667×375 (`&sa=0,59,21,59`) và 932×430, ngay khi vào | TB: chụp, đo | Thanh sáng cổng đầy, dãy chấm đợt (0 sáng), icon quái đợt 1, nút ▶ ≥ 44 px trong vùng `--sa-*`; không cuộn dọc | TB | High | L4 | C12 |
| TC-102-2-4-1 | AC-102-2-4 | đội 1, 2, 3; đợt 1..3 + boss | VM: đếm quái sinh theo loại mỗi đợt, nhịp ra | TBD (chưa đo): số quái từng loại, số nhóm và nhịp ra đúng bảng BALANCE mục 2.2, 3.3 theo cỡ đội (đọc bảng lúc chạy); 1 bé ít quái hơn 3 bé ở mọi đợt; 0 cổng phụ, 0 vật tự đánh | VM | High | L1 | C2, C5 |
| TC-102-2-4-2 | AC-102-2-4 | cùng cấp; boss và quái 1, 2, 3 bé | VM: đọc máu, sát thương quái lúc sinh | TBD (chưa đo): máu quái và boss lúc sinh theo công thức BALANCE mục 2.3 (sai ≤ 1); đòn lên bé đúng % máu tối đa của chính bé bị đánh ghi ở BALANCE mục 2.3 | VM | High | L1 | C2, C5 |
| TC-102-2-5-1 | AC-102-2-5 | bot «thường», «bé nhỏ», «quên cổng», đứng yên × 1, 2, 3 bé × cấp 5, 20, 40 × 9 seed; thêm đội 5+40 và một mình mỗi nghề cấp 5 | VM: probe theo BALANCE mục 2.9 (bot «quên cổng» chỉ đánh quái phá cổng khi không còn con khác), xuất bảng | TBD (PIC Kane): mỗi loại bot đạt đúng dòng của nó ở bảng «Ngưỡng máy», BALANCE mục 2.9, tính trên 9 ô × 9 seed = 81 ván mỗi loại: «thường» (thắng mỗi ô, thời gian giữa, số lần ngã giữa), «bé nhỏ» (thắng mỗi ô), «quên cổng» (số ván cổng dưới 100 không ít hơn mức tối thiểu), đứng yên (cổng về 0 ở mọi ván). Không còn ngưỡng «cổng còn trong khoảng» và «thường» không có sàn số ván cổng bị đụng (PD-1039, 1040). Phần 2.9 không thay thì đọc mục 2.4, 2.6 (PD-1036). Chưa có bảng thì không ghi Đạt | VM | High | L1 | C14, C15 |
| TC-102-2-6-1 | AC-102-2-6 | mỗi nghề đang mở; đồ, cây, pet bất kỳ; 2 bộ đồ khác hẳn Phòng thủ; 2 cấp | VM: dựng World mê cung thường và Giữ Cổng cùng bản lưu, so chỉ số và chiêu | Công, máu, chiêu, hồi chiêu, pet dùng được giống mê cung thường 100 %; 0 chỉ số hay đồ chỉ có ở chế độ; bản lưu không bị ghi đè trang bị (đòn lên bé: TC-102-2-10-*, 2-11-*) | VM | High | L1 | C1, C5 |
| TC-102-2-6-2 | AC-102-2-10 | 12 ô của bảng ví dụ AC-102-2-10 (loại quái × khiên đeo × Hộ vệ), hết nhịp bất tử, không bật chiêu khiên; lặp mỗi ô với Phòng thủ 0 và 500 | VM: mỗi đòn đo máu mất; tính số mong đợi từ p đang chạy (BALANCE mục 2.3, `src/content/data/hold.json`), không lấy số chép trong AC | 12 / 12 ô: mất = làm tròn(M × p × k × n), ít nhất 1; khiên đeo, không đang đánh, đòn trong 120° trước mặt thì còn một nửa (mọi nghề đeo khiên); Hộ vệ còn một nửa; Phòng thủ 0 và 500 mất như nhau (PD-936) (PD-1032: số đọc ở bảng, không đọc trong AC) | VM | High | L1 | C5 |
| TC-102-2-10-1 | AC-102-2-10 | đòn dưới chân; đòn từ sau lưng và lúc bé đang đánh, khi có khiên đeo; cấp 5 và 50; đòn làm tròn ra dưới 1 | VM: sim từng đòn | Đòn dưới chân khiên đeo không đỡ (PD-401); ngoài cung hoặc đang đánh thì k = 1; cấp 5 và 50 mất cùng % máu tối đa; đòn nào trúng cũng mất ít nhất 1 | VM | High | L1 | C5 |
| TC-102-2-10-2 | AC-102-2-10 | Dược Sĩ bật chiêu tăng Phòng thủ; đối chứng không bật | VM: cùng đòn, đo máu mất và các tác dụng khác của chiêu | Máu mất bằng đối chứng (chiêu tăng Phòng thủ không đỡ đòn % máu, PD-1027); phần còn lại của chiêu vẫn chạy; đây là đúng, không ghi lỗi | VM | Medium | L1 | C5 |
| TC-102-2-11-1 | AC-102-2-11 | Khiên Sao, Giáp Đá, Khiên Neo, Khiên bong bóng; đòn trước mặt và sau lưng | VM: sim từng chiêu | Chạy y như mê cung thường cùng đầu vào: chiêu khiên chặn trọn đòn trong cung của chiêu (mất 0), ngoài cung mất theo 2-10; khiên hút trừ vào khiên trước, dư mới trừ máu | VM | High | L1 | C5 |
| TC-102-2-11-2 | AC-102-2-11 | (a) nghề khác Hộ vệ đeo khiên; (b) đủ bộ 6 món có khiên tự bật, đang bật | VM: sim đòn trước mặt, so với mê cung thường | (a) còn đỡ (k = một nửa); (b) khiên tự bật trừ vào khiên trước, dư mới trừ máu; cả hai đúng như mê cung thường (PD-1026) | VM | High | L1 | C5 |
| TC-102-2-7-1 | AC-102-2-7 | bản lưu có nhiệm vụ cốt truyện, hợp đồng, nhiệm vụ đội đếm quái và «bảo vệ cổng làng» đang dở | VM: chạy trọn ván thắng, một ván thua | Mọi bộ đếm nhiệm vụ, hợp đồng trước = sau | VM | High | L1 | C10 |
| TC-102-2-8-1 | AC-102-2-8 | phòng trần 4, 5, 6 đủ bé, đội trưởng chọn 🏰 | TB: 🚀; chơi xong, 🚀 ván kế; bé chờ chạm ⏳ | Mỗi ván ≤ 3 bé; bé còn lại thấy ⏳, đọc V10 đúng 1 lần lúc ở lại và 1 lần mỗi lần chạm ⏳; ván kế người chờ được vào lượt (xoay vòng); 0 màn mới | TB | High | L4 | C8 |
| TC-102-2-8-2 | AC-102-2-8 | `cap` 4, 5, 6, vùng Giữ Cổng | VM: relay nhận `start` kèm 4..6 ghế | Số ghế trong ván ≤ 3; 0 đường nào (bắt đầu, thử lại, vào giữa) tạo ghế thứ 4 | VM | High | L2 | C8 |
| TC-102-2-8-3 | AC-102-2-8 | bảng lời đọc | VM: gọi đọc V10 ở 2 mốc, so M10 | Đúng câu «Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.», V10 = M10; không đọc lặp mỗi nhịp | VM | Medium | L1 | C8 |
| TC-102-2-9-1 | AC-102-2-9 | một bé cấp 1, cấp 50; đội {5, 40}; đội {1, 1, 50} | VM: sinh 3 đợt + boss | Vào thẳng, 0 nút chọn mức, 0 khoá; loại quái theo bé cấp thấp nhất lúc bấm 🚀; đòn lên bé cấp thấp không quá trần BALANCE mục 2.3; không đòn nào hạ bé đầy máu | VM | High | L1 | C5, C15 |
| TC-102-2-9-2 | AC-102-2-9 | probe cấp 5, 20, 40 và đội 5+40 | VM: đọc bảng của ca probe AC-102-2-5 theo cấp | TBD (PIC Kane): mỗi cấp và đội lệch cấp đạt ngưỡng ở bảng «Ngưỡng máy», BALANCE mục 2.9; phần 2.9 không thay thì đọc mục 2.6 (PD-1036, 1039, 1040) | VM | High | L1 | C5, C15 |
| TC-102-2-9-3 | AC-102-2-9 | bé cấp 1 chỉ mở Rừng, trong phòng của đội trưởng cấp cao đã mở mọi vùng, đang chọn Lâu Đài trước khi đổi sang 🏰 | VM: 🚀 | Bé vào ván như mọi bé: 0 khoá, 0 đòi mở vùng hay đủ cấp; vùng quái và cấp màn theo bé cấp thấp nhất (Rừng) | VM | High | L3 | C8 |
| TC-102-2-12-1 | AC-102-2-12 | từng vũ khí của mọi nghề đang mở (đủ đồ, cây, bản sắc nghề); quái thường, giáp; đánh bia đứng yên 20 s | VM: so D tính với sát thương đo được mỗi giây; đọc máu quái lúc sinh | D lệch ≤ 10 % so đo 20 s ở mọi vũ khí; máu = làm tròn(S × D), ít nhất 1, S đọc ở BALANCE mục 2.3 và `hold.json` của bản đang kiểm (PD-1032); chiêu, pet, thú, cỗ máy, vật phẩm, buff tạm không đổi D | VM | High | L1 | C5 |
| TC-102-2-12-2 | AC-102-2-12 | đội {1, 20, 50}; một bé đang ngã; một bé đang vắng; cả đội vắng; boss với 1, 2, 3 bé chưa rời hẳn; đổi đồ sau khi quái đã ra | VM: sinh quái ở từng tình huống | D là trung bình các bé đang nối (bé ngã vẫn tính); cả đội vắng thì sim dừng, 0 quái sinh; boss lấy S theo số bé (BALANCE mục 2.3); máu quái đã sống không đổi | VM | High | L1 | C5 |
| TC-102-2-12-3 | AC-102-2-12 | đội trưởng cấp 45, bạn cấp 5; ván 1 thắng; bạn rời trước 🔁 (và chiều ngược: bạn cấp 5 vào sau ván 1) | VM: 🔁 sau thắng, sinh quái đợt 1, đọc cấp màn, giáp và máu quái | Giáp theo cấp màn của bé cấp thấp nhất **lúc bấm 🔁** (không phải lúc bấm 🚀 ván trước), kẹp trong dải vùng; máu = làm tròn(S × D), ít nhất 1, D theo đội đang nối lúc quái ra (PD-1063) | VM | High | L3 | K-253 |
| TC-102-2-13-1 | AC-102-2-13 | 5 vùng × 3 loại quái + boss; đòn nhiều viên, đạn phản, quái tinh anh, đội 1 và 3; khiên đeo | VM: đo từng lần trúng | Mỗi lần trúng dùng p của loại đó; không nhân thêm hệ số đòn nặng, tinh anh, cỡ đội của mê cung; mỗi viên trúng là một lần, nhịp bất tử như mê cung thường; đạn phản giữ hệ số riêng sẵn có; khiên đeo đỡ một nửa với mọi loại | VM | High | L1 | C5 |
| TC-102-2-13-2 | AC-102-2-13 | 3 bé đang ở đợt 3; chủ rời, khách nhận; lặp 2 lần đổi chủ | VM: máy giả; đo cùng loại đòn trước và sau | Máu mất mỗi đòn và máu tối đa quái đang sống không đổi sau mỗi lần đổi chủ (chênh 0); không nhân thêm lần nào | VM | High | L3 | C5, C7 |
| TC-102-2-14-1 | AC-102-2-14 | 2 máy: đội trưởng chơi ván một mình, bạn dùng bản mới **tắt cờ** vào giữa ván (đứng ⏳); thắng | TB: đội trưởng bấm 🔁; đọc ghế, cỡ đội, console hai máy. Lặp 3 lần 🔁 | **Phải đạt trước khi mở trò** (K-251 lỗi 1). Ván mới chỉ có đội trưởng; bạn vẫn ⏳ ở sảnh, không đứng trong đội, đợt quái tính theo 1 bé; 0 lỗi console ở cả hai máy | TB (2 máy) | High | L4 | K-253 |
| TC-102-2-14-2 | AC-102-2-14 | như 2-14-1 nhưng bạn dùng **bản 1.0.0** (bản dựng `origin/rc/1.0.0`) | TB hai bản: đội trưởng bấm 🔁; xem màn và console máy 1.0.0 tới khi ván mới kết thúc | **Phải đạt trước khi mở trò.** Máy 1.0.0 ở lại sảnh ⏳: không màn trắng, 0 lỗi «Màn không tồn tại», 0 lỗi console; ván mới không tính bé đó | TB (2 máy, 2 bản) | High | L4 | K-253 |
| TC-102-2-14-3 | AC-102-2-14 | bạn đủ trò nhưng chưa mở vùng / chưa đủ cấp mê cung thường của đội trưởng; đợi quá 3,5 s ở bảng thắng | VM: đọc nút 🔁, bấm | 🔁 không mờ, không 🔒 trên ảnh bạn; bấm thì cả hai vào ván mới | VM | High | L3 | K-253 |
| TC-102-2-14-4 | AC-102-2-14 | (a) phòng 4 bé đủ trò, ván 3 bé thắng; (b) máy đội trưởng đang nối lại lúc bấm 🔁 | VM: máy giả; 🔁 hai ván liền | (a) mỗi ván ≤ 3 bé, bé chờ ván trước được vào (xoay vòng); (b) bấm chưa vào, **không** mở ván riêng ngoài phòng; nối xong bấm lại thì cả đội vào | VM | High | L3 | K-253 |
| TC-102-2-15-1 | AC-102-2-15 | một bé một mình trong phòng vừa thắng, còn mạng; lượt (b): bạn đang vắng, còn hạn giữ chỗ | TB: bấm 🔁; máy thứ hai gõ mã phòng cũ; (b) bạn vắng nối lại | Ván mới chạy trong phòng, mã phòng không đổi; máy thứ hai vào giữa ván được; (b) chỗ bạn vắng còn nguyên, nối lại vào được | TB (2 máy) | High | L4 | K-253 |
| TC-102-2-16-1 | AC-102-2-16 | ván 1: đội trưởng cấp 45 + bạn cấp 5 (quái Rừng); bạn rời; 🔁. Ván 3: bạn cấp 5 vào lại lúc ở bảng thắng; 🔁 | VM: đọc hạt giống, mã màn, cấp màn mỗi ván | Mỗi 🔁 sau thắng: hạt giống mới; vùng quái và cấp màn chọn lại theo bé cấp thấp nhất trong nhóm vào ván lúc đó (ván 2 theo cấp 45, ván 3 lại theo cấp 5) | VM | High | L3 | K-253 |
| TC-102-2-16-2 | AC-102-2-16 | 2 bé, thắng 2 ván liền bằng 🔁; ghi vàng từng bé | VM: đếm lệnh thưởng và vàng sau mỗi ván; đọc lại ván 1 sau ván 2 | Mỗi ván mỗi bé được thưởng đúng một lần (ván 2 mức «lần sau», không danh hiệu mới); tin thắng ván 1 đến muộn không cộng thêm | VM | High | L3 | K-253 |
| TC-102-2-17-1 | AC-102-2-17 | 2 bé ở bảng thắng; tắt máy chủ chuyển tiếp cục bộ cho phòng mất; lượt (b) chỉ tắt rồi bật lại sau khi phòng đã đóng **[CHỜ H-63]** cho ca không có mạng | TB: đội trưởng lúc thắng bấm 🔁; khách nhìn, chạm 🔁; ở lượt khác mỗi bé bấm 🏠 | Đội trưởng: 🔁 mở lại đúng map vừa chơi cho một mình, đánh thắng vẫn nhận thưởng; khách: 🔁 mờ ⏳; mọi bé 🏠 về Làng được; 0 lỗi console | TB (2 máy) | High | L4 | K-253 |

## 3. US-102-3 · cổng có máu

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-3-1-1 | AC-102-3-1 | vừa vào ván; camera đi xa cổng | TB: chụp HUD ở 2 khung khi cổng trong và ngoài màn hình | Thanh đầy (100/100 trong trạng thái), luôn thấy; không cần số; khách chưa có ảnh đầu thì không vẽ thanh rỗng | TB | High | L4 | C12 |
| TC-102-3-1-2 | AC-102-3-1 | vào ván 1 và 3 bé; 667×375, 932×430; lặp với atlas hình cổng bị chặn | TB: nhìn góc phải trên, chạm vào khung (mẫu mục 2, 5, 6) | Khung cổng thay khung nhiệm vụ: 0 chữ «Tìm lối thoát»; chạm khung không mở bảng nhiệm vụ; thiếu atlas thì bỏ hình cổng, thanh vẫn có; khung không đè nút, bản đồ nhỏ, khung máu, hàng đội | TB (1 và 3 máy) | High | L4 | C12 |
| TC-102-3-2-1 | AC-102-3-2 | 1 quái thường, 1 bắn xa, 1 giáp, boss; không bé nào can; thêm ca 4 đánh gần + 3 bắn xa cùng tới | VM: sim 30 s từng loại; ca 7 con đếm số con trừ máu mỗi nhịp | TBD: mỗi loại trừ đúng số máu cổng theo đúng nhịp BALANCE mục 2.1 (± 1 nhịp mô phỏng); quái đứng đánh tại chỗ của nó (6 chỗ: TC-102-3-7-1) tới khi bị hạ hoặc rẽ sang bé, không biến mất; ca 7 con: ≤ 6 con trừ máu kể cả bắn xa (PD-925) | VM | High | L1 | C3 |
| TC-102-3-2-2 | AC-102-3-2 | 16 quái đợt 3 của 3 bé cùng tới cổng, không ai giữ | VM: sim tới cổng tối | Cùng lúc ≤ 6 quái trừ máu, bắn xa tính chung (PD-925); con thứ 7 chờ ngoài (TC-102-3-8-1), vào thế chỗ khi có con bị hạ; thời gian cổng đầy chịu được đạt phép kiểm BALANCE mục 2.1 (TBD) | VM | High | L1 | C3 |
| TC-102-3-3-1 | AC-102-3-3 | máu cổng ép = đầy, ngay trên và ngay dưới 2 ngưỡng đổi hình (BALANCE mục 2.1), 1, 0 | TB: ảnh cổng và thanh từng mức + bản ảnh xám; Dom soát | Đổi hình sáng → mờ → tối đúng tại 2 ngưỡng; 0 là màn thua; 3 hình phân biệt được trên ảnh xám | TB | Medium | L4 | C11 |
| TC-102-3-3-2 | AC-102-3-3 | 3 mức cổng (BALANCE mục 2.1), ảnh thường và ảnh xám | TB: chụp khung cổng và hình cổng nhỏ; Dom soát (mẫu mục 5.1) | Lành: mép phẳng, viền liền. Nứt: răng cưa, 1 vết nứt. Sắp vỡ: răng cưa, 2 vết nứt, viền đứt, dấu «!». Hình cổng nhỏ 3 mức khác nhau; không dùng màu cam | TB (1 máy) | High | L4 | C12 |
| TC-102-3-4-1 | AC-102-3-4 | cổng còn 70 khi hết đợt 1 | VM: sim qua quãng chuẩn bị dài 10 phút sim, sang đợt 2, rồi boss | Máu giữ đúng 70 tới khi quái đánh; không hồi do chờ, cấp, chiêu hồi máu, pet | VM | High | L1 | C4 |
| TC-102-3-5-1 | AC-102-3-5 | mỗi nghề: đòn thường, chiêu vùng, chiêu ném, thú, pet đứng sát cổng | VM: đánh liên tục 60 s, không có quái | Máu cổng = 100 | VM | High | L1 | C3 |
| TC-102-3-6-1 | AC-102-3-6 | cổng bị 6 quái đánh, qua sáng → mờ → tối | TB: quay khung hình 3 s mỗi mức; đếm lời đọc | Thanh và cổng báo bị đánh, chớp ≤ 3 lần/s; V5 đúng 1 lần khi vào mờ, 1 lần khi vào tối; không đọc thêm | TB | High | L4 | C11, C13 |
| TC-102-3-6-4 | AC-102-3-6 | đợt ra, boss ra, cổng xuống mức, 2 sự kiện cùng lúc; bé là Sát Thủ có dấu 🌙 | TB: quay khung hình; chạm vào đĩa (mẫu mục 5.3) | Một đĩa mỗi lúc, không chữ, không nhận chạm; 🌊 và 👑 hiện khoảng 1,5 s, 🏰❗ khoảng 3 s; 🏰❗ thắng 👑, 👑 thắng 🌊; dấu 🌙 dời sang phải, không đè | TB (1 máy) | Medium | L4 | C12 |
| TC-102-3-6-2 | AC-102-3-6 | như trên, giảm chuyển động bật | TB: so 2 khung cách 500 ms; nghe | 0 rung, 0 chớp; chỉ đổi hình; V5 như trên | TB | Medium | L4 | C11, C13 |
| TC-102-3-6-3 | AC-102-3-6 | ván thua rồi 🔁 | TB: để cổng xuống mờ ở ván mới | V5 đọc lại được một lần ở ván mới | TB | Low | L4 | C11, C13 |
| TC-102-3-7-1 | AC-102-3-7 | 4 quái đánh gần + 3 bắn xa cùng còn ≤ 3 ô đường tới cổng; 2 con cách đều một chỗ cùng nhịp | VM: sim; ghi chỗ mỗi con giữ và ô nó đứng | Đúng 6 con giữ chỗ, không hai con một chỗ; chỗ 1..6 = (17,6), (17,7), (17,8), (17,9), (18,5), (18,10); giữ chỗ trống gần nhất, bằng nhau lấy số nhỏ, cùng nhịp con ra trước chọn trước; bắn xa đứng lùi ở (15,6), (15,7), (15,8), (15,9), (18,3), (18,12); đạn vào cổng chỉ là hình, khiên không chặn | VM | High | L1 | C3 |
| TC-102-3-7-2 | AC-102-3-7 | 6 quái gần và xa cùng đánh cổng; giảm chuyển động tắt và bật | TB: quay khung hình 5 s (mẫu mục 5.4, 5.5) | Quái bắn xa có đạn hình của loại đó bay tới mặt trái cổng, chạm đúng lúc máu trừ; mỗi lần trừ một dấu trúng (cận chiến, boss cũng có, không đạn); không dấu báo đòn cam; bé đứng chắn không mất máu, đạn không dừng. Giảm chuyển động: đạn không bay, vẽ đường chấm, dấu trúng không phóng, không chớp | TB (1 máy) | High | L4 | C11, C12 |
| TC-102-3-8-1 | AC-102-3-8 | 16 quái không ai giữ; hạ 1 con đang đánh; rồi một bé đứng gần con đang chờ | VM: sim 60 s | 6 đánh, phần còn lại dừng khi còn ≤ 4 ô đường, quay mặt về cổng, không trừ máu, không bị cứu kẹt; hạ 1 con thì con chờ gần cổng nhất (bằng nhau: ra trước) vào thay ngay; con đang chờ vẫn rẽ sang bé | VM | High | L1 | C3 |
| TC-102-3-9-1 | AC-102-3-9 | 1 con mỗi loại (thường, bắn xa, giáp, boss) đã tới chỗ đứng | VM: sim, ghi mốc và số mỗi lần trừ | Lần trừ đầu và nhịp sau, số điểm mỗi loại đúng BALANCE mục 2.1 (± 1 nhịp mô phỏng), so tổng sau 10 s (boss: 9 s) với bảng; không trừ trước khi tới đúng chỗ | VM | High | L1 | C3 |
| TC-102-3-9-2 | AC-102-3-9 | quái đang đánh cổng bị choáng, đóng băng, trói giữa chừng; quái rời chỗ đánh bé rồi quay lại | VM: sim | Trong lúc choáng / băng / trói đồng hồ đứng, hết thì chạy tiếp phần còn; quay lại chỗ thì đếm lại từ đầu, không trừ dồn | VM | High | L1 | C3 |

## 4. US-102-4 · chuẩn bị, đợt, đường quái đi

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-4-1-1 | AC-102-4-1 | 1 bé; trước đợt 1, 2, 3 và boss | TB: ở mỗi quãng đứng ngoài ô 60 s | 0 quái đang tới; có icon quái đợt sắp tới (boss: icon riêng), 3 ô vai, ▶; 0 đồng hồ đếm ngược; đợt không tự bắt đầu; V2 chỉ ở lần chuẩn bị đầu | TB | High | L4 | C4, C12 |
| TC-102-4-1-2 | AC-102-4-1 | 1 và 3 bé; chuẩn bị đợt 2 và trước boss | TB: chụp khung cổng và cửa quái | Icon khung cổng đúng các loại của đợt sắp tới, cùng loại với quái ra thật; trước boss có hình quái và vương miện ở cửa; 0 số, 0 đồng hồ | TB (1 và 3 máy) | Medium | L4 | C12 |
| TC-102-4-2-1 | AC-102-4-2 | 1, 2, 3 bé; T = nhịp dừng trong ô (BALANCE mục 2.2); dừng T−1 ms, T ms; đi ngang ô không dừng | VM: sim đếm bước | T−1 ms rồi bước ra: không tính; đủ T: tính; đi ngang: không tính; đợt chỉ tự bắt đầu khi MỌI bé đang nối đã được tính | VM | High | L1 | C4, C12 |
| TC-102-4-2-2 | AC-102-4-2 | bé đứng sẵn trong ô lúc đợt kết thúc (PD-891) | VM: giữ yên 10 s; rồi bước ra, vào lại, dừng T | Giữ yên: không tính, ô không sáng, đợt không bắt đầu; ra vào lại đủ T: ô sáng, đợt bắt đầu đúng 1 lần | VM | High | L1 | C4, C12 |
| TC-102-4-2-3 | AC-102-4-2 | 3 bé: 2 được tính, 1 bỏ máy ngoài ô; khách và đội trưởng chạm ▶; ca 0 bé được tính; ca 1 bé một mình | TB: khách ▶ trước, đội trưởng ▶ sau; một mình chạm ▶ | Khách ▶: đọc V8, đợt chưa bắt đầu; đội trưởng ▶ (một mình cũng là đội trưởng): bắt đầu ngay dù 0 bé được tính; đọc V3 (boss: V4) đúng 1 lần; 0 đếm ngược | TB | High | L4 | C4, C12 |
| TC-102-4-2-7 | AC-102-4-2 | 1 và 3 bé; 667×375, 932×430; tay phải và tay trái; đội trưởng và khách; chuyển chủ giữa quãng chuẩn bị | TB: chụp nút ▶ và chạm; cả nút «Dùng» (mẫu mục 3, 5) | ▶ chỉ có lúc chuẩn bị, ≥ 64 px, giữa cần ảo và nút «Dùng», không đè nút khác; không nhấp nháy; khách thấy mờ kèm ⏳; lên chủ thì sáng ngay; đợt ra thì ẩn; nút «Dùng» không bắt đầu đợt | TB (1 và 3 máy) | High | L4 | C12 |
| TC-102-4-2-8 | AC-102-4-2 | bàn phím và tay cầm; lúc chuẩn bị; có bạn ngã nằm cạnh | TB: Tab, E, R1 (mẫu mục 5.7) | E / R1 bằng ▶ lúc chuẩn bị (đội trưởng); đang cạnh bạn ngã thì là đỡ bạn, đợt không bắt đầu; ▶ không nằm trong thứ tự Tab; máy không cảm ứng: ▶ ở giữa, chỗ dòng nhắc | TB (2 máy) | Medium | L4 | C12 |
| TC-102-4-2-4 | AC-102-4-2 | đội trưởng chạm ▶ 5 lần liên tiếp; ▶ đúng nhịp bé cuối vừa được tính | VM: sim | Chỉ 1 đợt bắt đầu, chấm đợt tăng đúng 1, số quái sinh bằng đúng 1 đợt | VM | Medium | L1 | C4, C12 |
| TC-102-4-2-5 | AC-102-4-2 | 1 bé và 3 bé; một bé còn đang nằm khi quãng chuẩn bị bắt đầu, xác đặt trong ô vai (3 bé: hai bạn đã được tính) | VM: sim đếm bước; (a) chờ tự dậy rồi đứng yên, (b) đội trưởng ▶ khi bé còn nằm, (c) dậy xong bước ra, vào lại, dừng T | Bé dậy theo giờ; lúc nằm không được tính, đợt không tự bắt đầu. (a) đứng yên 10 s: không được tính, ô không sáng (PD-940). (b) ▶ bắt đầu đợt. (c) được tính, đợt bắt đầu | VM | High | L1 | C4, C12 |
| TC-102-4-2-6 | AC-102-4-2 | 1 bé và 3 bé; bé ngã trong ô vai lúc chuẩn bị, bạn đỡ dậy tại chỗ (một mình: tự dậy) rồi đứng yên | TB: đỡ dậy, đợi 10 s; rồi bé bước ra, vào lại, dừng T; lượt khác đội trưởng ▶ | Đứng yên: ô không sáng, không chân dung, đợt không tự bắt đầu; ra vào lại đủ T: ô sáng, được tính; ▶ dùng được ở mọi lúc (PD-940) | TB | High | L4 | C4, C12 |
| TC-102-4-15-1 | AC-102-4-15 | bé đang đứng trong ô vai: lướt, dịch chuyển, đánh tại chỗ, bật khiên tại chỗ (từng thao tác ngay trước khi đủ nhịp) | VM: sim đếm bước | Đi, lướt, dịch chuyển đặt lại đồng hồ; đánh, bật khiên tại chỗ thì không; «trong ô» tính theo tâm bé | VM | High | L1 | C4 |
| TC-102-4-15-2 | AC-102-4-15 | 3 bé: một bé mở Balo, một bé ⏸ trong đội, đội trưởng 💤; một bé đang vắng; một bé mới vào giữa quãng chuẩn bị; quãng chuẩn bị đầu | VM: sim | Bé mở Balo / ⏸ vẫn phải được tính, đội trưởng ▶ được; đội trưởng 💤 vẫn bấm ▶; bé vắng không phải chờ; bé mới vào phải chờ; quãng đầu bắt đầu sau 3-2-1 | VM | High | L3 | C4, C8 |
| TC-102-4-3-1 | AC-102-4-3 | bé ở ô 🛡, ⚔️, ➕ (dấu cộng xanh lá, PD-915): được tính, chưa đủ nhịp, đứng sẵn từ đợt trước, ngoài ô; 3 bé cùng một ô | TB: chụp ô ở từng tình huống trên 2 máy | Chỉ bé đã được tính làm ô sáng + hiện chân dung; 3 bé một ô hiện đủ 3; đợt tới thì đi lại tự do | TB | High | L4 | C4, C11 |
| TC-102-4-3-2 | AC-102-4-3 | cùng bé, đo trong và ngoài 3 ô | VM: so chỉ số, chiêu dùng được | 0 chỉ số đổi, 0 chiêu bị khoá, không ép mỗi bé một ô | VM | High | L1 | C4, C11 |
| TC-102-4-4-1 | AC-102-4-4 | map Giữ Cổng; mỗi đợt, 30 seed | VM: theo vị trí quái mỗi bước, không có bé | 100 % quái sinh ở cửa đường; 0 bước đứng trong tường; tới cổng sau 20 s ± 2 s (TBD) | VM | High | L1 | C2, C3 |
| TC-102-4-4-2 | AC-102-4-4 | quãng chuẩn bị đầu | TB: chụp toàn đường trước khi quái ra; Dom soát | Thấy được cửa vào, đường và cổng ở 2 khung | TB | Medium | L4 | C2, C3 |
| TC-102-4-5-1 | AC-102-4-5 | quái cận chiến: bé ngay trong / ngay ngoài khoảng rẽ và khoảng bỏ; bé đánh nó từ xa rồi chạy; bé ngã (khoảng và thời gian: BALANCE mục 2.2, AC-102-4-11, 4-12); không phải quái phá cổng (AC-102-4-18) | VM: sim | Trong khoảng rẽ hoặc bị trúng đòn: quái quay sang bé. **Đổi (PD-932, v1.09):** trúng đòn từ xa thì đuổi đủ thời gian không trúng đòn của bảng, chạy ra ngoài khoảng bỏ sớm hơn vẫn đuổi; chỉ bỏ khi vừa quá khoảng bỏ VÀ đủ thời gian đó; mọi bé 💤 hoặc tàng hình thì bỏ ngay. Giữa 2 khoảng: giữ mục tiêu, không đổi qua lại mỗi bước | VM | High | L1 | C3 |
| TC-102-4-5-2 | AC-102-4-10 | mọi đợt + boss: bé kéo quái vào góc / sau vật cản rồi bỏ chạy; đẩy lùi quái ra khỏi đường; 3 bé đứng chắn đường; quái bị choáng, bị giữ chân 8 s | VM: 30 seed, theo từng quái 120 s; bot chạy hết các đợt | Mọi quái về được đường và tới cổng hoặc bị hạ; 0 quái đứng yên > 5 s, trừ khi đang đánh cổng, chờ chỗ ở cổng, giao chiến với bé, bị choáng / giữ chân (PD-930); hết choáng thì đi tiếp trong ≤ 5 s; 0 quái trong tường; đợt luôn kết thúc được | VM | High | L1 | C3, C14 |
| TC-102-4-5-3 | AC-102-4-5 | quái bắn xa (BALANCE mục 2.2): bé bắn nó rồi chạy; (a) cách quá 7 ô nhưng lần trúng đòn cuối chưa tới 3 s, (b) trong 7 ô và đã 3 s không trúng đòn, (c) quá 7 ô VÀ 3 s không trúng đòn; bé bắn lại ở giây thứ 2,9; không phải quái phá cổng (AC-102-4-18) | VM: sim; ghi lúc quái đánh trả và lúc quay về đường | Bị bắn thì quái đánh trả trong 1 nhịp đánh; (a)(b) vẫn đuổi bé; chỉ (c) mới bỏ bé, về đường, đi tiếp tới cổng; trúng đòn lại thì 3 s tính lại từ đầu; mọi bé 💤 hoặc tàng hình thì bỏ ngay, đi tiếp từ chỗ đang đứng; không đổi qua lại mỗi bước (số chưa đo) | VM | High | L1 | C3 |
| TC-102-4-11-1 | AC-102-4-11 | bé đứng không 💤: ngay trong / ngay ngoài khoảng rẽ; có tường chắn giữa; đòn trực tiếp từ bé, thú, pet, chiêu, cỗ máy từ xa hơn khoảng rẽ; bé đang tàng hình; không phải quái phá cổng (AC-102-4-18) | VM: sim (BALANCE mục 2.2) | Trong khoảng và không tường: rẽ; ngoài 1 px hoặc có tường: không; mọi nguồn đòn trực tiếp ở mọi khoảng đều làm rẽ; bé 💤 hoặc tàng hình không được chọn; đánh bằng đòn sẵn có của quái | VM | High | L1 | C3 |
| TC-102-4-11-2 | AC-102-4-11 | quái dính độc / cháy, sau đó bé đi khỏi; chỉ còn nhịp độc trừ máu | VM: sim | Nhịp độc, cháy không tính là đòn mới: không làm rẽ, không gia hạn thời gian đuổi | VM | High | L1 | C3 |
| TC-102-4-12-1 | AC-102-4-12 | quái bị kéo khỏi đường rồi bé đi khỏi, ngừng đánh; đang báo trước / chui đất / bổ nhào lúc đủ điều kiện bỏ; máu đang vơi | VM: sim; ghi vị trí và máu lúc bỏ | Làm xong đòn rồi đi tiếp về cổng từ chỗ đang đứng theo đường ngắn nhất (không quay lại điểm rẽ), máu giữ nguyên, tốc độ đi đường; mỗi lần trúng đòn tính lại thời gian | VM | High | L1 | C3 |
| TC-102-4-12-2 | AC-102-4-12 | một bé tầm xa bắn liên tục một quái cận chiến và giữ nó xa cổng 60 s | VM: sim | Quái đuổi bé chừng nào còn trúng đòn, không tự bỏ, cổng không bị nó đánh; được phép (PD-1028), không ghi lỗi; ngừng bắn và ra ngoài khoảng bỏ thì quái về đường | VM | Medium | L1 | C3 |
| TC-102-4-13-1 | AC-102-4-13 | 6 chỗ đầy + 2 con chờ; bé kéo 1 con đang đánh và 1 con đang chờ ra khỏi chỗ rồi bỏ đi | VM: sim | Rẽ là nhả chỗ ngay, con chờ vào; con cũ quay về xếp như con mới: còn chỗ thì nhận chỗ trống gần nhất, hết thì chờ; không bao giờ quá 6 con trừ máu | VM | High | L1 | C3 |
| TC-102-4-14-1 | AC-102-4-14 | 30 hạt giống, mọi đợt; một ca ép quái đi đường bị chặn đủ mốc AC-102-4-14; đối chứng quái đang đánh, chờ chỗ, choáng, trói | VM: đếm số lần cứu | Map chuẩn: 0 lần cứu, 0 con đứng yên quá 5 s; ca ép: đưa về giữa ô đường gần nhất đi được, máu không đổi; 4 trạng thái đối chứng không bị cứu | VM | High | L1 | C3, C14 |
| TC-102-4-14-2 | AC-102-4-14 | 30 hạt giống; (a) quái đang đi bị đánh bật lùi liên tục quá 3000 ms; (b) quái phá cổng đang đi, bé đứng chắn giữa đường; (c) quái bị làm chậm nặng, hệ số k; đối chứng: ép quái bị chặn thật, có và không làm chậm | VM: sim từng tình huống; ghi số lần cứu, vị trí từng nhịp, thời điểm cứu | (a)(b)(c) 0 lần cứu, 0 lần nhảy chỗ: (a) tiến độ đo lại từ chỗ rơi xuống; (b) thân bé không đẩy quái lùi hay lệch đường; (c) đồng hồ 3000 ms chạy chậm cùng tỉ lệ k. Đối chứng: vẫn được cứu, sau 3000 ms khi không chậm và sau 3000/k ms khi chậm (PD-1038) | VM | High | L1 | C3 |
| TC-102-4-6-1 | AC-102-4-6 | đợt 1, còn đúng 1 quái; quái cuối bị hạ bởi bé, thú, sát thương theo thời gian | VM: giữ quái cuối 5 phút sim rồi hạ | Còn 1 quái thì không có đợt kế; hạ xong: sang chuẩn bị, chấm đợt sáng thêm đúng 1 | VM | High | L1 | C4 |
| TC-102-4-7-1 | AC-102-4-7 | 1, 2, 3 bé, sau đợt 3 | VM: chờ chuẩn bị, ▶, đọc thực thể boss | Đúng 1 tinh anh to dùng hình và đòn có sẵn (0 sprite trùm mới), ra từ cửa đường; máu, công theo BALANCE 2.1, 2.3 (TBD); boss đánh cổng được | VM | High | L1 | C5 |
| TC-102-4-17-1 | AC-102-4-17 | boss nhỏ 5 vùng; đánh choáng, đẩy lùi; bé dụ rẽ rồi bỏ đi; boss đứng ở cổng | VM: sim; ghi mọi đòn | Giữ đòn và kiểu đi của loại quái cận chiến vùng; 0 đòn chí tử, 0 khiên bất tử; mọi đòn báo trước đủ mốc AC-102-4-17; chịu choáng, đẩy như tinh anh; rẽ / quay về như cận chiến; chiếm 1 trong 6 chỗ; 0 quái được gọi thêm | VM | High | L1 | C5 |
| TC-102-4-17-2 | AC-102-4-17 | boss nhỏ 5 vùng, 667×375 | TB: chụp lúc đi, báo đòn, đánh cổng; Dom soát | Cỡ vẽ như tinh anh trong mê cung; nhìn ra đòn sắp đánh; không che thanh cổng | TB (1 máy) | Medium | L4 | C11 |
| TC-102-4-18-1 | AC-102-4-18 | đợt có quái phá cổng; 1 bé và 3 bé; bé đứng sát, đứng chặn giữa đường, đánh đòn thường, chiêu từ xa; thú, pet, cỗ máy, chim mồi đứng cạnh hoặc chắn đường và đánh nó; đối chứng quái cận chiến thường cạnh đó | VM: sim từng tình huống, ghi mục tiêu, vị trí, máu bé tới khi nó tới cổng | Quái phá cổng không lần nào rẽ sang bé, không ra đòn vào bé; bé chỉ có nó bên cạnh mất 0 máu (cả chạm thân). Thú, pet, cỗ máy, chim mồi không dụ được nó: mục tiêu vẫn là cổng, không đứng lại đánh chúng (PD-1035); nhưng đòn của bé, thú, pet, cỗ máy vẫn trừ máu, làm choáng, trói, đẩy lùi, hạ được nó. Nó vẫn đi, giữ chỗ và đánh cổng theo AC-102-3-7..3-9; đối chứng quái thường vẫn rẽ | VM | High | L1 | C3 |
| TC-102-4-18-2 | AC-102-4-18 | quái phá cổng: bị choáng, bị trói, bị đẩy lùi (cả khỏi đường và khỏi chỗ đánh), bị hạ; 6 chỗ đánh đã đầy; đối chứng quái cận chiến thường cùng đợt | VM: sim; so máu, tốc độ, số máu cổng bị trừ mỗi nhịp với đối chứng | Máu, tốc độ, nhịp đánh cổng bằng quái thường; một nhịp đánh cổng trừ = sát thương của quái thường × `rusherDamageMul` (`hold.json`, đang 2: trừ gấp đôi, PD-1037); choáng, trói thì đứng và đồng hồ đánh cổng dừng, hết thì đi tiếp tới cổng; đẩy lùi có tác dụng rồi về đường (không kẹt quá mốc AC-102-4-10); hạ được, đợt đếm đúng; hết chỗ thì chờ như quái thường, vẫn không rẽ sang bé kể cả đang chờ | VM | High | L1 | C3 |
| TC-102-4-18-3 | AC-102-4-18 | đội 1, 2, 3 bé × đợt 1, 2, 3 và đợt boss; 2 hạt giống | VM: sinh đợt, đếm theo loại và theo nhóm, đọc `rushers` (BALANCE mục 2.9, `hold.json`) | Số quái phá cổng mỗi ô đúng `rushers` theo số bé và đợt; đều là cận chiến thường (0 con bắn xa, giáp, boss); nằm trong số cận chiến của đợt (tổng quái và số cận chiến không đổi so bảng đợt); đợt boss 0 con; chia từ nhóm cuối ngược lên, mỗi vòng mỗi nhóm 1 con, trong nhóm là con cận chiến cuối; 2 hạt giống cho cùng vị trí | VM | High | L1 | C3, C5 |
| TC-102-4-18-4 | AC-102-4-18 | 3 bé, đợt 2: có quái phá cổng đang đi, đang đánh cổng, và còn nhóm chưa ra; chủ rời, khách nhận; lặp 2 lần đổi chủ | VM: máy giả; ghi danh sách quái phá cổng (mã thực thể, máu, vị trí) và số chưa ra trước, sau; đánh thử từng con | Cùng những con đó vẫn là quái phá cổng: đánh không rẽ, bé mất 0 máu; máu, vị trí giữ; số chưa ra đúng bằng còn lại, không thêm, không mất, không con thường hoá thành quái phá cổng | VM | High | L3 | C3, C7 |
| TC-102-4-18-6 | AC-102-4-18 | đợt 2 đang chạy, còn nhóm chưa ra; (a) 3 bé, 1 bé rời hẳn giữa đợt; (b) 2 bé, bé thứ ba vào giữa đợt | VM: máy giả; đếm quái phá cổng và tổng quái của đợt 2, rồi của đợt 3 | Đợt 2: số quái phá cổng và tổng quái giữ theo số bé lúc đợt bắt đầu ((a) theo 3 bé, (b) theo 2 bé), kể cả các nhóm ra sau khi số bé đổi. Đợt 3: theo số bé mới ((a) 2, (b) 3), đúng `rushers` của BALANCE mục 2.9 (PD-1034) | VM | High | L3 | C3, C7 |
| TC-102-4-18-5 | AC-102-4-18, 4-19 | 2 máy (chủ + khách), đợt có quái phá cổng | TB 2 máy: khách đứng chặn và đánh một con; chụp cùng lúc hai máy ở 3 thời điểm | Hai máy cùng số con mang hình cổng và cùng là những con đó (cùng chỗ, lệch ≤ 1 tin ảnh); trên máy khách con đó vẫn đi tới cổng, bé khách không mất máu; hạ thì mất trên cả hai máy | TB | High | L4 | C7, C12 |
| TC-102-4-19-1 | AC-102-4-19 | đợt có quái phá cổng lẫn quái thường; 667×375 (`&sa=0,59,21,59`) và 932×430; con đang đi, bị choáng, bị đẩy lùi, đang đánh cổng | TB: chụp, quay khung hình 3 s (1 máy) | Mỗi quái phá cổng sống có hình cổng nhỏ (`gate_icon_whole`, cỡ theo AC) trên đầu suốt thời gian sống; hình đứng yên so với con quái, không nhấp nháy; 0 quái khác có; hạ thì hình mất theo; 0 chữ mới, 0 lời đọc mới | TB | High | L4 | C12 |
| TC-102-4-19-2 | AC-102-4-19 | như trên, bật giảm chuyển động; bản ảnh xám | TB: chụp; Dom soát (1 máy) | Hình vẫn hiện đủ, đứng yên; trên ảnh xám phân biệt được quái phá cổng với quái cận chiến thường chỉ nhờ hình | TB | Medium | L4 | C12 |
| TC-102-4-19-3 | AC-102-4-19, 4-16 | 1 và 3 bé; quãng chuẩn bị trước đợt 1, 2, 3 và boss | TB: chụp hàng icon quái đợt sắp tới, ghi lời đọc; đối chiếu quái ra thật (1 máy) | Đợt 1..3 có icon riêng cho quái phá cổng kèm cùng hình cổng, tách khỏi icon cận chiến, không số; trước boss không có icon đó; không thêm chữ, không thêm lời đọc | TB | Medium | L4 | C12 |
| TC-102-4-8-1 | AC-102-4-8 | 20 seed × 1, 2, 3 bé | VM: ghi chuỗi (đợt, loại, số) | TBD: đúng 3 đợt + boss; chuỗi giống hệt nhau giữa các seed cùng cỡ đội | VM | High | L1 | C2, C4 |
| TC-102-4-16-1 | AC-102-4-16 | đợt 1..3: (a) hạ sạch sân sớm khi còn nhóm chưa ra; (b) để lại đúng 1 con sống; (c) hạ sạch khi chỉ còn ít hơn `groupClearDelayMs` là tới mốc muộn nhất; rồi hạ hết cả đợt | VM: ghi mốc sân sạch và mốc ra từng nhóm (`groupClearDelayMs`: BALANCE mục 2.9; `groupIntervalMs`, `groupsPerWave`: mục 2.2 và `hold.json`) | **Đổi (PD-1031):** nhóm đầu ra ở đầu đợt; nhóm kế ra ở mốc đến trước: (a) sân sạch + `groupClearDelayMs` (sai ≤ 1 nhịp), không đợi mốc muộn nhất; (b) còn 1 con sống thì đúng `groupIntervalMs` sau nhóm trước; (c) vẫn không muộn hơn mốc đó. Không nhóm nào ra hai lần; đợt chỉ xong khi đủ nhóm và 0 con sống; xong dấu nào sáng dấu đó | VM | High | L1 | C4 |
| TC-102-4-16-2 | AC-102-4-16 | 1 và 3 bé; chuẩn bị, đang giữ, trước boss, đang boss; 667×375 và 932×430; ảnh xám | TB: chụp khung cổng và cửa quái; Dom soát (mẫu mục 5.2) | 4 dấu: 3 chấm + vương miện từ đợt 1; 4 trạng thái chưa tới / sắp tới / đang đánh / xong phân biệt không cần màu; icon mỗi loại 1 hình, không số, thứ tự gần, xa, giáp; đang giữ nhỏ và tối hơn; đang boss không hiện; cửa quái không còn «×n»; trước boss vẽ quái cận chiến có vương miện; đợt có quái phá cổng thì thêm 1 icon riêng của nó (TC-102-4-19-3) | TB (1 và 3 máy) | High | L4 | C12 |
| TC-102-4-9-1 | AC-102-4-9 | 20 seed | VM: so lưới tường, cửa, đường | Lưới giống hệt; 0 bẫy, 0 lối ra vùng khác, 0 rương | VM | High | L1 | C2 |
| TC-102-4-9-2 | AC-102-4-9 | 2 bé | TB: đi hết map, thử mọi mép; mở bảng dừng | Không rời được map ngoài màn kết quả và 🏠 | TB | Medium | L4 | C2 |

## 5. US-102-5 · thắng, thua, bé ngã

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-5-1-1 | AC-102-5-1 | 1, 3 bé; boss còn ít máu, cổng còn 1; ghi số đom đóm và chuỗi Lời Nhắn trong bản lưu trước ván | VM: hạ boss | Thắng đúng 1 lần, quái hết, cổng giữ 1; đom đóm và chuỗi Lời Nhắn trong bản lưu trước = sau (PD-935); 0 vật rơi | VM | High | L1 | C4, C12 |
| TC-102-5-1-2 | AC-102-5-1 | như trên trên trình duyệt | TB: hạ boss; xem hết màn thắng | Quái tan thành đom đóm (chỉ là hình), màn thắng, V6 đọc đúng 1 lần; 0 thẻ đom đóm, 0 bộ đếm đom đóm tăng; không máu, không trái tim | TB | High | L4 | C4, C12 |
| TC-102-5-1-3 | AC-102-5-1 | thắng 1 bé và 3 bé, lần đầu và lần sau; đội trưởng và khách; 667×375, 932×430 | TB: chụp màn thắng (mẫu mục 2, 5, 6) | Hình cổng bên trái, 2 nút bên phải 🔁 và 🏠 «Về làng»; 0 EXP, rương, đom đóm, giờ, số đếm, nút mua; túi vàng + số một dòng, lần đầu thêm huy hiệu «Người Giữ Cổng»; một mình không có hàng ảnh đội, bạn đã rời không còn ảnh; không nút 👢; bảng không tràn | TB (1 và 3 máy) | High | L4 | C12 |
| TC-102-5-2-1 | AC-102-5-2 | cổng còn 1, 1 quái đang đánh; ở đợt 1, đợt 3, đợt boss | VM: sim 1 đòn | Cổng = 0 (không âm), thua đúng 1 lần, quái dừng, không thắng | VM | High | L1 | C4, C12 |
| TC-102-5-2-2 | AC-102-5-2 | màn thua 1 bé và 3 bé | TB: đợi 60 s ở màn thua | Cổng tối, V7 1 lần; 2 nút 🔁, 🏠 ≥ 44 px; 0 đếm ngược, không tự chuyển màn | TB | High | L4 | C4, C12 |
| TC-102-5-2-3 | AC-102-5-2 | màn thắng và màn thua; bàn phím, tay cầm; đội trưởng và khách | TB: Tab, mũi tên, Enter, Esc, cần, ✕, ○ (mẫu mục 5.7) | Đội trưởng: đứng sẵn ở 🔁 rồi 🏠; khách: đứng sẵn ở 🏠; Enter / ✕ bấm nút đang đứng; Esc / ○ = 🏠; viền đang đứng thấy rõ | TB (2 máy) | Medium | L4 | C12 |
| TC-102-5-10-1 | AC-102-5-10 | đạn quái đang bay, quái đang báo đòn, nhóm sau chưa ra; (a) boss vừa ngất khi cổng > 0, (b) cổng vừa về 0 | VM: sim thêm 10 s | Quái đứng lại, đạn bị xoá, bé không mất máu, cổng không đổi thêm, 0 quái sinh; giữ vậy tới khi rời màn kết quả hoặc 🔁 | VM | High | L1 | C4 |
| TC-102-5-3-1 | AC-102-5-3 | boss 1 máu, cổng 1 điểm; đòn bé và đòn boss / quái cùng bước, cả 2 thứ tự thực thể | VM: sim 1 bước | Cả 2 thứ tự: thắng, 0 tin thua, thưởng 1 lần | VM | High | L1 | C4 |
| TC-102-5-4-1 | AC-102-5-4 | 3 bé, màn thua | TB: khách tìm 🔁; khách 2 bấm 🏠; đội trưởng bấm 🔁 | Khách 2 rời riêng về Làng; ván mới từ đợt 1, cổng 100, mọi bé còn lại đứng, đầy máu, cỡ đội = 2; khách không khởi động lại được | TB | High | L4 | C4, C12 |
| TC-102-5-4-2 | AC-102-5-4 | 1 bé | TB: thua rồi 🔁 5 lần liền | 5 ván mới đều từ đợt 1; không giới hạn, không màn chặn; quái, đạn, vật rơi ván cũ = 0 | TB | Medium | L4 | C4, C12 |
| TC-102-5-4-3 | AC-102-5-4 | màn **thua**; đang chờ ⏳: bé A tắt cờ (hoặc bản 1.0.0), bé B đủ trò nhưng chưa mở vùng (vào giữa ván lúc đã đủ 3 bé) | TB: đội trưởng bấm 🔁 Thử lại | Ván đặt lại với đúng nhóm đang chơi; bé A không bị kéo vào, không đứng trong đội; bé B chờ như cũ; loại quái giữ nguyên (PD-1059); 0 lỗi console | TB (5 máy) | High | L4 | C4, C8 |
| TC-102-5-11-1 | AC-102-5-11 | thua sau khi đã dùng mana, chiêu đang hồi, uống bình, gọi thú, có vùng hiệu ứng và đạn | VM: đội trưởng 🔁; đọc trạng thái | Cổng đầy, đợt 1 quãng chuẩn bị, mọi bé đầy máu và mana, hồi chiêu 0, đứng ở chỗ vào; quái, đạn, thú, vùng hiệu ứng cũ mất; bình đã uống không trả | VM | High | L1 | C4 |
| TC-102-5-11-2 | AC-102-5-11 | 2 máy ở màn thua; đổi chủ khi đang ở màn thua | TB: khách nhìn, chạm 🔁; đội trưởng rời; chủ mới chạm 🔁 | Khách thấy 🔁 mờ kèm ⏳, chạm thì đọc V8, ván không dựng lại; con trỏ khách đứng sẵn ở 🏠, đội trưởng ở 🔁; thành chủ thì 🔁 sáng ngay và dùng được | TB (2 máy) | High | L4 | C12, C16 |
| TC-102-5-5-1 | AC-102-5-5 | bản lưu đầy đủ; (a) thua, (b) 🏠 giữa đợt 2, (c) 🏠 giữa chuẩn bị | VM: so bản lưu trước và sau | Đồ, vàng, EXP, cấp, trang sách bằng nhau; 0 tin / màn mua | VM | High | L1 | C10 |
| TC-102-5-6-1 | AC-102-5-6 | bé có 3 bình, uống 2 rồi thua, 🔁 | VM: đọc số bình | Còn 1 bình ở ván mới và trong bản lưu; không hoàn | VM | Medium | L1 | C10 |
| TC-102-5-7-1 | AC-102-5-7 | 1 bé, cổng 100, bé bị hạ ở nơi xa cổng giữa đợt 3 | VM: sim hết giờ nằm | Dậy cạnh cổng sau 8 s, không phải 12 s (PD-924; số chưa đo), 50 % máu, bất tử 2 s; đợt, quái đang sống, máu từng quái, chấm đợt giữ nguyên; không đặt lại màn | VM | High | L1 | C6 |
| TC-102-5-7-2 | AC-102-5-7 | tệ nhất: 1 bé đợt 3 và đợt boss; 2, 3 bé đợt 3; cổng 100, quái đang sát cổng, không ai giữ, 20 seed | VM: ngã 1 lần (nằm 8 s, PD-924), đo cổng lúc dậy và sau 4 s đi lại | Cổng > 0 lúc bé dậy ở 100 % lượt; máu cổng còn lại đạt phép kiểm BALANCE mục 2.1 (TBD) | VM | High | L1 | C6 |
| TC-102-5-7-3 | AC-102-5-7 | 1 bé và 3 bé ngã giữa đợt | TB: chụp màn lúc nằm và lúc dậy (mẫu mục 5.6) | 💤 và vòng cam rút dần; bạn đỡ thì vòng xanh (một mình không có); 0 câu «chờ bạn đỡ dậy», 0 câu «đưa về điểm an toàn»; khung cổng vẫn sáng | TB (1 và 3 máy) | Medium | L4 | C12 |
| TC-102-5-8-1 | AC-102-5-8 | 2, 3 bé; một bé ngã: bạn đỡ; bạn bỏ đỡ giữa chừng; không ai đỡ | VM: sim đếm bước | Đỡ đủ 1,5 s thì dậy; bỏ giữa chừng không dậy; không ai đỡ thì tự dậy sau 8 s, không phải 12 s (PD-924; số chưa đo); không thua, không đặt lại | VM | High | L1 | C6 |
| TC-102-5-9-1 | AC-102-5-9 | 2 và 3 bé cùng ngã một bước, cổng 100, đợt 3 đủ quái | VM: sim 30 s | 0 lần đặt lại màn hay đội; quái vẫn đi và đánh cổng; bé tự dậy; cổng > 0 lúc dậy (phép kiểm BALANCE mục 2.1, TBD); chỉ thua khi cổng = 0 | VM | High | L1 | C6 |
| TC-102-5-9-2 | AC-102-5-9 | cả đội ngã khi cổng còn 5 | VM: sim | Thua vì cổng về 0, đúng 1 lần, trước khi bé dậy; không đặt lại đội | VM | High | L1 | C6 |
| TC-102-5-12-1 | AC-102-5-12 | bảng thắng 3 bé đủ trò; ghi giờ | TB: đội trưởng bấm 🏠 (rồi lượt khác đóng tab); đo từ lúc rời tới lúc 🔁 máy bé lên thay mất ⏳; bé đó bấm | ≤ 2 s trên máy chủ cục bộ: 🔁 của đội trưởng mới sáng, bấm được, cả đội còn lại vào ván mới; bé kia vẫn ⏳. Đóng tab (không bấm 🏠): tính từ lúc máy chủ đổi chủ, ghi số giây thực | TB (3 máy) | High | L4 | K-253 |
| TC-102-5-12-2 | AC-102-5-12 | đội trưởng mới là (a) bé cấp 5 chỉ mở Rừng; (b) bé duy nhất còn lại | VM: chủ rời ở bảng thắng; 🔁 | (a) bấm được, không đòi mở vùng / đủ cấp; vùng quái theo bé cấp thấp nhất còn lại; (b) ván một ghế trong phòng, đúng ghế của bé | VM | High | L3 | K-253 |
| TC-102-5-13-1 | AC-102-5-13 | đội trưởng ghế 0; bạn bản mới **tắt cờ** vào giữa ván, ngồi ghế nhỏ hơn bạn đủ trò còn lại (vào đúng chỗ một bé vừa rời) để được đưa lên; thắng | TB: đội trưởng rời hẳn; xem cả hai máy còn lại; đội trưởng mới đổi sang 🌀 rồi 🚀, sau đó làm lại với đổi trò khác chơi được | Bé thiếu cờ là đội trưởng mới (không đổi cách chọn). Bé ở bảng thắng: 🔁 giữ ⏳, chạm đọc V8, 🏠 bấm được. Đội trưởng mới: thẻ 🔄, 🚀 mờ tới khi đổi cách chơi; đổi rồi 🚀 thì bé kia (đã 🏠 hoặc ở sảnh) vào nhóm được; 0 lỗi console | TB (4 máy) | High | L4 | K-253 |
| TC-102-5-13-2 | AC-102-5-13 | như 5-13-1 nhưng đội trưởng mới là **bản 1.0.0** | TB hai bản: đội trưởng rời hẳn | Bé ở bảng thắng: 🔁 ⏳, chạm đọc V8, **🏠 luôn bấm được** và về Làng; máy 1.0.0 không treo, không màn trắng, 0 lỗi console; thẻ 🔄 / 🚀 mờ theo AC-102A-5-2 (PD-946) | TB (4 máy, 2 bản) | High | L4 | K-253 |

## 6. US-102-6 · thưởng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-6-1-1 | AC-102-6-1 | thắng lần đầu, cấp 1, 10, 50; bé có và không có +% vàng (đồ, cây, pet) | VM: đọc lệnh thưởng và bản lưu | Vàng +195 / +600 / +2400 (150 + 45 × cấp) đúng, không nhân +% nào (PD-929); EXP, đồ, sách, rương = 0; 0 lần gọi ngẫu nhiên trong lệnh thưởng | VM | High | L1 | C10 |
| TC-102-6-1-3 | AC-102-6-1 | 2 bé đều chưa từng thắng; bé B đang vắng lúc thắng và không nối lại được nữa (đã tự rời); ván sau B có mặt và thắng | VM: máy giả, 2 ván, đọc lệnh thưởng và bản lưu của B | Ván 1: B không vàng, không danh hiệu, không mất gì. Ván 2: B nhận đủ vàng lần đầu 150 + 45 × cấp và danh hiệu; ván 3 mới nhận mức thắng lại (PD-928) | VM | High | L3 | C10 |
| TC-102-6-1-2 | AC-102-6-1 | 3 bé lần đầu, cấp khác nhau; lúc thắng 1 bé đang ngã, 1 bé đang vắng | TB: màn thắng | Bé đứng và bé đang ngã: mỗi máy hiện icon + số vàng của chính bé + danh hiệu; bé đã vắng quá 150 giây, tự rời hoặc tải lại trang thì về sau không được cộng ván này (đứt đúng lúc thắng rồi nối lại: TC-102-7-9-2); không bảng xếp hạng (PD-928, PD-1058) | TB | High | L4 | C10 |
| TC-102-6-2-1 | AC-102-6-2 | thắng lần đầu rồi thắng thêm 2 lần; bé (a) chưa có danh hiệu, (b) đã có «Người Mở Lối», (c) đã có «Người Đưa Thư» | VM: đọc cờ, bảng kỷ vật, chỉ số, Chiến lực, chuỗi danh hiệu dưới tên; xem màn thắng | Cờ «Người Giữ Cổng» ghi đúng 1 lần, 0 mục mới trong bảng kỷ vật, Tấn công và Chiến lực trước = sau. Màn thắng lần đầu hiện icon sẵn có + chữ danh hiệu. Dưới tên: (a) «Người Giữ Cổng», (b)(c) vẫn danh hiệu cũ (PD-934) | VM | High | L1 | C10 |
| TC-102-6-3-1 | AC-102-6-3 | cùng cấp 20, đội 1, 2, 3; một bé đánh nhiều, một bé đứng yên, một bé đang ngã lúc thắng | VM: so phần thưởng | Mỗi bé có mặt cùng cấp nhận bằng nhau (lần đầu 1050); không chia đầu người; bé ngã vẫn nhận; bé đã vắng quá 150 giây không nhận (PD-928, PD-1058) | VM | High | L1 | C10 |
| TC-102-6-4-1 | AC-102-6-4 | đã có danh hiệu, cấp 1, 10, 50; thắng lại 20 lần trong một ngày | VM: lệnh thưởng 20 lần | Mỗi lần đúng số vàng «thắng lại» của BALANCE mục 2.5 theo cấp (TBD), không nhân +% nào (bé có +% vàng vẫn đúng số, PD-929), không trần, không cộng chuỗi; EXP, đồ, sách, danh hiệu thêm = 0; màn thắng có túi vàng + số | VM | High | L1 | C10, C15 |
| TC-102-6-4-2 | AC-102-6-4 | probe ván Giữ Cổng ngắn nhất và lượt mê cung thường cùng cấp 10..50 | VM: tính vàng/phút cả 2 bằng cùng cách | TBD (PIC Kane): vàng / phút của Giữ Cổng thấp hơn mê cung cùng cấp ở mọi cấp, biên theo BALANCE mục 2.5; số mê cung đo trên bản đang chạy | VM | Medium | L1 | C10, C15 |
| TC-102-6-5-1 | AC-102-6-5 | trọn ván 1 và 3 bé, thắng và thua; quái bị hạ bởi bé, thú, pet; mang 2 bình thuốc | VM: đếm vật rơi (kể cả vật bổ trợ), EXP, vàng, đom đóm, chuỗi Lời Nhắn; uống 1 bình giữa đợt | Trong ván: 0 đồ, 0 trang sách, 0 vật bổ trợ trên đất, 0 vàng lẻ, 0 EXP. Màn kết quả (cả thua): 0 thẻ đom đóm; đom đóm và chuỗi Lời Nhắn trước = sau. Bình uống được, trừ đúng 1 (PD-935) | VM | High | L1 | C1, C10 |
| TC-102-6-6-1 | AC-102-6-6 | màn thắng lần đầu, thưởng đã hiện | VM: lưu, nạp lại, chạy lại lệnh cùng mã ván | Vàng cộng 1 lần, danh hiệu còn, không đổi từ lần đầu sang thắng lại | VM | High | L1 | C10 |
| TC-102-6-6-2 | AC-102-6-6 | 1 bé và đội 2 bé | TB: tải lại ngay khi màn thắng hiện (kể cả trước khi lưu xong), mở lại, «↩ Về đội» nếu có | Đúng một phần thưởng; không mất, không nhân đôi | TB | High | L4 | C10 |

## 7. US-102-7 · rớt mạng, rời hẳn, đổi chủ, vào giữa

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-7-1-1 | AC-102-7-1 | 3 bé, đợt 2; khách đứng sát quái | TB: đóng socket khách 60 s | Bé vắng đứng yên, máu không đổi; đợt, cổng chạy tiếp; máu, số quái đang sống không đổi; 0 đếm ngược | TB | High | L4 | C6, C16 |
| TC-102-7-1-2 | AC-102-7-1 | quãng chuẩn bị: 2 bé được tính, bé thứ 3 rớt | VM: máy giả | Đợt bắt đầu (bé vắng không phải «đang nối»); không kẹt chờ | VM | High | L3 | C6, C16 |
| TC-102-7-1-3 | AC-102-7-10 | 3 bé, một khách rời hẳn giữa đợt 1: (a) 🏠, (b) vắng quá 150 s; 3 → 2, rồi 2 → 1 | VM: máy giả, sang đợt 2, boss; thua rồi 🔁 | Quái và boss đang sống giữ nguyên; đợt sau và boss chưa ra tính theo số bé còn lại (hàng cỡ đội BALANCE mục 2.2, 2.3); 0 ô vai đòi bé đã rời; 🔁 dựng ván theo số bé hiện có; còn 1 bé vẫn chơi tiếp và thắng được (PD-926) | VM | High | L3 | C6, C8 |
| TC-102-7-1-4 | AC-102-7-10 | 3 trang: khách bấm 🏠 giữa đợt 1; lượt hai: đóng tab quá 150 s | TB: đồng hồ giả của relay cục bộ; sang đợt 2; để thua rồi 🔁 | Các máy còn lại: ván chạy tiếp, quái đang sống không đổi, đợt 2 theo 2 bé, 0 ô vai chờ bé đã rời; 🔁 dựng ván 2 bé; 0 lỗi console | TB | High | L4 | C6, C8 |
| TC-102-7-2-1 | AC-102-7-2 | khách rớt 10 s và 149 s, giữa đợt | TB: nối lại, «↩ Về đội» | Đúng ghế cũ, đứng cạnh cổng, số đợt và máu cổng bằng máy chủ; 1 nhân vật | TB | High | L4 | C7, C16 |
| TC-102-7-2-2 | AC-102-7-2 | 2 ghế, 3 máy: chủ A, khách B, máy C xem danh sách phòng; đợt 2; B đang mất mạng (còn ghế), không còn bạn nào đang nối; ghi vàng, EXP, đồ của B | TB: A bấm 🏠 rời; C đọc danh sách phòng sau 5 s; B có mạng lại ở giây 149 kể từ lúc B mất mạng | Phòng đóng ngay lúc A rời (C không còn thấy, không chờ 150 s). B ở Làng: 0 thưởng, không hiện «thua», vàng / EXP / đồ = trước; không kẹt màn chờ, 0 lỗi console (PD-1047 a) | TB (3 máy) | High | L4 | C9 |
| TC-102-7-3-1 | AC-102-7-3 | khách rớt 151 s, ván còn chạy | TB: vào bằng mã phòng | Vào như bé mới (cạnh cổng, bất tử ngắn); đúng 1 nhân vật của bé; ghế ≤ 3 | TB | High | L4 | C8, G1, G2 |
| TC-102-7-3-2 | AC-102-7-3 | ghế trống: đội 3, bé C rời hẳn (🏠, hoặc vắng quá 150 s), rồi bé D (lượt khác: chính C) vào bằng mã | TB: D vào; đọc ghế, đồ, vàng, cỡ đội đợt sau | Vào được đúng chỗ C bỏ, đứng cạnh cổng; ván đúng 3 ghế, 1 nhân vật mỗi bé; D không thừa hưởng đồ, danh hiệu, ô vai hay trạng thái của C; đợt sau theo 3 bé (PD-933; cần G1 + G2 của TECH-101) | TB | High | L4 | C8, G1, G2, G1, G2 |
| TC-102-7-4-1 | AC-102-7-4 | 3 bé; đợt 2 đã ra một phần nhóm, cổng 55, vài quái đang đánh cổng | VM: chủ rời, khách nhận; so ảnh trước và sau | Máu cổng 55, đợt 2, quái đang sống (loại, máu, vị trí) giữ; số quái chưa ra đúng bằng còn lại, không sinh lại đủ đợt, không mất | VM | High | L3 | C7 |
| TC-102-7-4-2 | AC-102-7-4 | đợt boss, boss còn 40 % | TB: đóng tab chủ; rồi biến thể chủ bấm 🏠 | Boss còn 40 % ± 1, đợt và cổng giữ; người mới là đội trưởng, dùng được ▶ và 🔁; 0 lỗi console | TB | High | L4 | C7 |
| TC-102-7-4-3 | AC-102-7-4 | 2 ghế, 3 máy: chủ A, khách B, máy C xem danh sách phòng; đợt 2, cổng 55; giây 0 A mất mạng, giây 3 B tải lại trang rồi «↩ Về đội» (B được chọn làm chủ nhưng không dựng được ván nên từ chối) | TB: A có mạng lại ở **giây 149**; ghi ai là chủ ở giây 5, 20, 100, sau khi A về; đọc cổng, đợt, vị trí quái trước và sau | **Phải đạt trước khi mở trò.** (PD-1047 b) Giây 20 phòng vẫn còn trong danh sách (không đóng ngay, không đóng ở giây 15). Quyền chủ trả về A; A chơi tiếp đúng đợt 2, cổng 55, quái đúng chỗ lúc cắt; không «thua», không thưởng sớm; B không kẹt, 0 lỗi console | TB (3 máy) | High | L4 | C7, C9 |
| TC-102-7-4-4 | AC-102-7-4 | như TC-102-7-4-3; ghi vàng, EXP, đồ của A trước khi cắt | TB: A có mạng lại ở **giây 151** | **Phải đạt trước khi mở trò.** (PD-1047 b) Phòng đóng sau giây 150 (C không còn thấy); A ở Làng, «😴 Ván nghỉ rồi», không «thua», 0 thưởng, vàng / EXP / đồ = trước; B không kẹt màn chờ, lập được phòng mới, 0 lỗi console | TB (3 máy) | High | L4 | C7, C9 |
| TC-102-7-4-5 | AC-102-7-4 | 3 bé, quãng chuẩn bị (▶ đang hiện); 667×375 (`&sa=0,59,21,59`) và 932×430 | TB: chụp khung ▶ khi không có thông báo; (a) một khách cắt mạng («Một bạn mất sóng»); (b) chủ rời, chụp ở máy chủ mới («Đội trưởng mới»); đo khung ▶, thông báo và mọi nút; lưu 4 ảnh (2 cỡ × 2 thông báo) | **Phải đạt trước khi mở trò.** (PD-1049) Ở cả 4 ảnh: thông báo giao 0 px với ▶ và mọi nút, đọc trọn câu (không cắt, không «…»); khung ▶ trước, trong và sau thông báo trùng nhau (lệch 0 px), không bị ẩn; chạm ▶ khi thông báo còn hiện vẫn bắt đầu được đợt | TB (3 máy) | High | L4 | C7, C12 |
| TC-102-7-5-1 | AC-102-7-5 | đổi chủ đúng lúc chuẩn bị (1 bé đã được tính), và đúng bước đợt bắt đầu | VM: máy giả | ▶ hiện cho chủ mới; đợt bắt đầu đúng 1 lần; không kẹt | VM | High | L3 | C7 |
| TC-102-7-5-2 | AC-102-7-5 | đổi chủ đúng bước quái đánh cổng còn 1; và đúng bước boss ngất | VM: máy giả, cắt chủ ở bước −1, 0, +1 | Mỗi ca thắng hoặc thua đúng 1 lần, mọi máy cùng kết quả; thưởng không trả 2 lần | VM | High | L3 | C7 |
| TC-102-7-6-1 | AC-102-7-6 | 1 bé (phòng 1 ghế), đợt 2, cổng 55; cắt mạng 14 s, 16 s, 149 s (16 s vượt mốc đóng phòng 15 s cũ) | TB: 3 lượt cắt mạng rồi nối lại; đọc máu cổng, đợt, vị trí quái trước cắt và sau nối | Cả 3 mốc: nối lại được; cổng 55, đợt 2, quái đứng đúng chỗ lúc cắt; chạy tiếp; không hiện «thua», không về Làng (PD-931) | TB | High | L4 | C9 |
| TC-102-7-6-2 | AC-102-7-6 | 1 bé, đợt 2; cắt mạng 151 s và 200 s; ghi vàng, EXP, đồ trước khi cắt | TB: nối lại | Ván kết thúc, bé ở Làng; hiện đúng «😴 Ván nghỉ rồi», không có chữ «Đội», không hiện «thua»; vàng, EXP, đồ = trước; 0 thưởng; không có «↩ Về đội»; 0 lỗi console, không màn trắng | TB | High | L4 | C9 |
| TC-102-7-6-3 | AC-102-7-6 | 1 bé đang chơi (ván một ghế), bạn đang chờ trong cùng phòng và còn nối; đợt 2; ghi vàng, EXP, đồ | TB: cắt mạng bé đang chơi 14 s rồi nối lại; lượt khác 16 s | 14 s: bé nối lại, vẫn làm chủ, ván chạy tiếp đúng chỗ (máu cổng, đợt). 16 s: bạn lên chủ, ván của bé kết thúc: 0 thưởng, không «thua», vàng / EXP / đồ = trước; không thêm màn, không thêm chữ (PD-944 TẠM) | TB | High | L4 | C9 |
| TC-102-7-6-4 | AC-102-7-6 | như 7-6-3; bạn đang chờ (a) bấm rời phòng, (b) rớt mạng, ở giây thứ 5 kể từ lúc bé mất mạng | TB: bé nối lại ở giây 149; lượt khác giây 151; mỗi lượt làm cả (a), (b) | (a)(b) giây 149: phòng còn, bé nối lại, chơi tiếp đúng chỗ (không bị đóng ở giây 15). Giây 151: ván kết thúc, bé về Làng, «😴 Ván nghỉ rồi», không mất gì, 0 thưởng | TB | High | L4 | C9 |
| TC-102-7-6-5 | AC-102-7-6 | phòng 2 ghế, 2 bé trong ván Giữ Cổng, đợt 2; ở giây 5 sau khi chủ mất mạng, bạn (a) rời hẳn, (b) rớt mạng; (c) bạn rớt cùng lúc với chủ; ghi vàng, EXP, đồ của chủ; đối chứng: cùng (a) ở mê cung | TB: mỗi nhánh hai lượt, chủ có mạng lại ở giây 149 và giây 151 | Giây 149: phòng còn (không đóng ở giây 15), chủ nối lại được, máu cổng, đợt, vị trí quái đúng như lúc cắt, chơi tiếp. Giây 151: ván kết thúc, chủ ở Làng, «😴 Ván nghỉ rồi», không «thua», 0 thưởng, vàng / EXP / đồ = trước (PD-1041). Đối chứng mê cung: phòng đóng theo mốc như trước thẻ này | TB (2 máy) | High | L4 | C9, PD-1041 |
| TC-102-7-6-6 | AC-102-7-6 | 1 bé chơi, không còn bạn nào đang nối, chủ mất mạng đợt 2; bạn vào bằng mã ở giây 20; (a) chủ về ở giây 100; (b) chủ không về; (c) bạn tự bấm thoát ở giây 60 | TB: ghi ai làm chủ ở bạn và ở chủ tại giây 20, 40, 100, 151 | Bạn vào sau mốc 15 giây chỉ chờ: không lên chủ, ván không đổi chủ (PD-1042). (a) chủ vẫn làm chủ, ván chạy tiếp đúng chỗ. (b) sau giây 150 phòng đóng; máy bạn không kẹt ở màn chờ, 0 lỗi. (c) bạn thoát được và lập được phòng mới; chủ về trước giây 150 vẫn chơi tiếp | TB (2 máy) | Medium | L4 | C9 |
| TC-102-7-7-1 | AC-102-7-7 | ván 1 bé cấp 30 ở đợt 1; bé mới cấp 3 vào giữa đợt, bé thứ 3 vào lúc chuẩn bị | VM: máy giả; đọc loại quái, máu từng quái, số quái đợt kế; rồi thua và 🔁 | Vào cạnh cổng, bất tử theo luật vào giữa hiện nay; cổng giữ máu; quái đang sống giữ hệ số; đợt kế số quái theo cỡ mới (BALANCE mục 2.2) nhưng loại quái không đổi; sau 🔁 loại quái **giữ nguyên** như lúc bấm 🚀, máu và đòn vẫn tính theo bé đang có mặt (PD-1059); ván mới từ sảnh hoặc từ 🔁 ở bảng **thắng** mới chọn lại (PD-1063, TC-102-2-16-1) | VM | High | L3 | C6, C8 |
| TC-102-7-7-2 | AC-102-7-7 | 2 máy đang ván, máy thứ 3 (cấp thấp hơn) vào bằng mã, cả lúc đợt boss | TB: vào | Thấy đúng map, đợt, máu cổng, quái; loại quái giữ như lúc bấm 🚀; boss đang sống giữ máu | TB | High | L4 | C6, C8 |
| TC-102-7-7-3 | AC-102-7-7 | phòng trần 6, ván đã đủ 3 bé | TB: bé thứ 4 vào bằng mã | Không vào ván, thấy ⏳, đọc V10 đúng 1 lần; ván không đổi (số ghế = 3) | TB | High | L4 | C6, C8 |
| TC-102-7-7-4 | AC-102-7-7 | ván 2 bé đang chạy ở đợt 2; bé thứ 3 đủ trò, **chưa mở vùng** của đội trưởng, cấp 1 | TB: vào bằng mã | Vào cạnh cổng như bé mới, không 🔒, không bị đẩy ra; loại quái không đổi | TB (3 máy) | High | L4 | C8 |
| TC-102-7-8-1 | AC-102-7-8 | ván đang chạy; máy mới là `v0.9.6` hoặc tắt cờ | TB: xin vào | Hiện 🔄, không vào ván; máy đang chơi: 0 tin đổi trạng thái, 0 lỗi | TB | High | L4 | C8 |
| TC-102-7-9-1 | AC-102-7-9 | bé A đã thắng trước đây, bé B chưa; B vào lúc boss còn ít máu; bé C đang ngã, bé D đã vắng quá 150 giây lúc thắng (2 lượt, mỗi lượt ≤ 3 bé) | VM: thắng, đọc thưởng | A nhận thắng lại, B nhận lần đầu + danh hiệu, theo cấp từng bé; C đang ngã vẫn nhận; D không nhận; vàng không nhân +% (PD-928, PD-929, PD-1058) | VM | High | L1 | C10 |
| TC-102-7-9-2 | AC-102-7-9, 6-1 | 2 bé A (chủ), B (khách) chưa từng thắng, cấp khác nhau; boss còn ít máu; ghi vàng, danh hiệu cả hai | TB: cắt mạng B ngay trước đòn cuối (tin thắng không tới B), nối lại ở (a) giây 10, (b) **giây 149**; sau khi nhận thưởng cắt rồi nối lại lần nữa, rồi tải lại trang | **Phải đạt trước khi mở trò.** (PD-1058) Cả (a)(b): B thấy kết quả thắng và nhận đúng **một lần** thưởng lần đầu (BALANCE mục 2.5, `hold.json`) + danh hiệu «Người Giữ Cổng»; nối lại lần nữa và tải lại không cộng thêm; bản lưu B = trước + đúng một phần; A cũng đúng một phần; 0 lỗi console | TB (2 máy) | High | L4 | C9, C10 |
| TC-102-7-9-3 | AC-102-7-9 | như TC-102-7-9-2, B đứt ngay trước đòn cuối; ghi vàng, EXP, đồ, danh hiệu | TB: ba lượt: (a) nối lại ở **giây 151**; (b) tải lại trang trong lúc đứt rồi có mạng; (c) B bấm 🏠 tự rời khi đang đứt rồi có mạng; sau đó B thắng thêm một ván | **Phải đạt trước khi mở trò.** (a)(b)(c): ván đó B nhận 0 vàng, 0 danh hiệu, không mất gì; ván thắng sau B nhận đủ thưởng lần đầu + danh hiệu đúng một lần; A nhận đúng một phần ở ván đầu (PD-1022, 1058) | TB (2 máy) | High | L4 | C9, C10 |
| TC-102-7-11-1 | AC-102-7-11 | bé đã chơi trong phòng, đang vắng lúc bấm 🚀 (lượt khác: lúc bấm 🔁); (a) đủ trò; (b) tắt cờ hoặc bản cũ; nối lại ở giây 1 của đếm 3-2-1 | VM: máy giả, đồng hồ giả; đọc nhóm và giờ bắt đầu | (a) còn chỗ thì vào nhóm, giờ đếm không đổi; (b) không thêm, **không huỷ đếm**, ván bắt đầu đúng giờ, bé đó ⏳ | VM | High | L3 | K-253 |
| TC-102-7-11-2 | AC-102-7-11 | ván đang chạy (bắt đầu bằng 🚀; lượt khác bằng 🔁), < 3 bé; bé vắng lúc bấm, đủ trò, cấp 1, chưa mở vùng; lượt một ghế: chỉ đội trưởng đang chơi | TB: bé nối lại, bấm «↩ Về đội» | Vào ván cạnh cổng, đúng 1 nhân vật, ghế ≤ 3, loại quái không đổi; đội trưởng không phải bấm gì; 0 lỗi console | TB (2 máy) | High | L4 | K-253 |
| TC-102-7-11-3 | AC-102-7-11 | như 7-11-2 nhưng máy bé đó tắt cờ; lượt khác bản 1.0.0 (bé từng chơi mê cung trong phòng trước khi đội trưởng đổi sang 🏰) | TB: nối lại; nếu thấy «↩ Về đội» thì bấm 3 lần | Không vào ván, giữ ⏳, ván của đội không đổi, 0 lỗi console. Đọc mã `515fc3a4` (chưa chạy): nút «↩ Về đội» không xét cờ trò nên có thể vẫn hiện mà bấm không có gì: nếu vậy ghi Remark, không ghi Fail theo AC này | TB (2 máy) | High | L4 | K-253 |
| TC-102-7-11-4 | AC-102-7-11 | ván đã đủ 3 bé; bé thứ 4 vắng lúc bấm, nối lại | VM: máy giả, «↩ Về đội» | Giữ ⏳, ván vẫn 3 bé; có chỗ trống (một bé rời hẳn) thì được đưa vào một lần | VM | Medium | L3 | K-253 |

## 8. US-102-8 · tải lại, tạm dừng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-8-1-1 | AC-102-8-1 | 1 ghế: (a) phòng một mình, (b) phòng 2 ghế mà bạn đã rời hẳn; đợt 2 có đạn đang bay, đang nằm 💤 | TB: ⏸ rồi Esc, đợi 60 s, chơi tiếp; lặp ở quãng chuẩn bị | (a)(b): quái, đạn, máu cổng, giờ nằm, giờ dừng trong ô đứng yên suốt 60 s; chơi tiếp đúng chỗ, không chạy bù | TB | High | L4 | C12 |
| TC-102-8-1-5 | AC-102-8-1 | 1 ghế đang ⏸ giữa đợt và lúc chuẩn bị, 667×375 | TB: chụp màn Dừng (mẫu DQ-4) | Không có ba khối Nhiệm vụ, Chú ý, Việc phụ (0 câu «Mở cổng ra khỏi map», «Ra lối thoát», «Trời tối»); còn «Quái ở đây», bản đồ, hàng nút; ▶ Tiếp tục chạy đúng chỗ | TB (1 máy) | High | L4 | C12 |
| TC-102-8-1-2 | AC-102-8-1 | 1 ghế đang ⏸ giữa đợt, không có bạn chờ trong phòng: (a) ẩn trang 149 s, (b) ẩn trang 151 s, (c) cắt mạng 151 s; ghi vàng, EXP, đồ trước | TB: giả ẩn trang và cắt relay (đồng hồ giả của relay cục bộ), rồi hiện lại | (a) vẫn ở ván đang ⏸, chơi tiếp đúng chỗ. (b)(c) phòng đóng, bé ở Làng, hiện «😴 Ván nghỉ rồi», không «thua», không chữ «Đội», vàng / EXP / đồ = trước (PD-939) | TB | High | L4 | C12 |
| TC-102-8-1-3 | AC-102-8-1 | điện thoại thật, 1 bé đang ⏸ giữa đợt; (a) khoá máy 60 s, (b) khoá máy quá 150 s, (c) chuyển app quá 150 s | MT (CHỈ máy thật): khoá bằng nút nguồn / chuyển app, rồi mở lại | (a) còn ván đang ⏸, chơi tiếp đúng chỗ; (b)(c) ở Làng, «😴 Ván nghỉ rồi», không mất gì, không màn trắng (TBD: máy của Harry) | MT | High | L5 | C12 |
| TC-102-8-1-4 | AC-102-8-1 | 1 bé đang ⏸ giữa đợt, bạn đang chờ trong phòng; (a) ẩn trang / khoá máy 14 s, (b) 16 s; ghi vàng, EXP, đồ | TB: ⏸ rồi giả ẩn trang và cắt relay, rồi hiện lại | (a) vẫn ở ván đang ⏸, chơi tiếp đúng chỗ. (b) bạn lên chủ, ván của bé kết thúc: 0 thưởng, không «thua», không mất đồ, vàng, EXP; không thêm màn, không thêm chữ (PD-944 TẠM) | TB | High | L4 | C12 |
| TC-102-8-1-6 | AC-102-8-1 | đợt 2; (a) 2 bé, khách cắt mạng, còn giữ ghế; (b) 3 bé, cả hai khách cắt mạng; (c) 3 bé, chỉ một khách cắt mạng; lặp (a) ở quãng chuẩn bị | TB: chủ bấm ⏸ (lượt khác Esc), đợi 60 s, chơi tiếp | (a)(b): quái, đợt, máu cổng, giờ nằm đứng yên suốt 60 s; chơi tiếp đúng chỗ, không chạy bù (PD-1043). (c) còn một bạn đang nối: ván không dừng (cổng, quái đổi), chỉ khoá điều khiển của chủ (AC-102-8-2) | TB (3 máy) | High | L4 | C12, PD-1043 |
| TC-102-8-1-7 | AC-102-8-1 | 2 bé, khách cắt mạng, chủ đang ⏸ giữa đợt (và lặp ở quãng chuẩn bị); khách nối lại ở giây 30 | TB: ghi đồng hồ ván, máu cổng, vị trí quái trên hai máy trước và sau khi khách nối lại | Khách nối lại thì ván chạy lại ở cả hai máy từ đúng chỗ dừng, không chạy bù, chủ không phải bấm ▶; ghế của khách và các mốc giữ phòng không đổi (PD-1043) | TB (2 máy) | High | L4 | C12, PD-1043 |
| TC-102-8-2-1 | AC-102-8-2 | 2 bé; khách ⏸ 20 s | TB: 2 trang | Ván chạy ở cả 2 máy (cổng, quái đổi); chỉ điều khiển của khách khoá | TB | High | L4 | C12 |
| TC-102-8-2-2 | AC-102-8-2 | 1 bé đang ⏸ giữa đợt (và lặp ở quãng chuẩn bị); bạn vào bằng mã | TB: 2 trang | Bạn vào thì ván chạy lại ở cả 2 máy (quái, cổng, giờ nằm chạy tiếp từ chỗ dừng, không chạy bù); bảng của bé đầu chỉ còn khoá điều khiển bé đó (PD-929) | TB | High | L4 | C12 |
| TC-102-8-3-1 | AC-102-8-3 | 2 bé, đội trưởng ẩn trang 60 s | TB: ẩn rồi hiện | Trong lúc ẩn cổng không mất máu, quái không tiến; hiện lại chạy tiếp, không chạy bù | TB | High | L4 | C16 |
| TC-102-8-4-1 | AC-102-8-4 | 1 bé (ván 1 ghế, kể cả bạn đã rời hẳn), có lượt mê cung dở; đang ở đợt 2 Giữ Cổng | TB: tải lại; và đóng tab mở lại | Về Làng; không «Chơi tiếp» cho Giữ Cổng; không «↩ Về đội» (PD-938); đồ, EXP, vàng như trước ván; lượt mê cung dở còn và chơi tiếp được | TB | High | L4 | C9, C10 |
| TC-102-8-4-2 | AC-102-8-4 | như trên | VM: xếp loại lượt, bản lưu ghế và bản lưu bé | Giữ Cổng thuộc loại không lưu dở; ván 1 ghế bỏ ghế đã lưu (0 vé về đội); khoá lượt dở chế độ khác không bị ghi | VM | High | L1 | C9, C10 |
| TC-102-8-4-3 | AC-102-8-4 | phòng chỉ có mình, đang trong ván; đối chứng: (b) có bạn đang chờ, (c) ván đội còn một bé vì bạn đã rời | VS: `tools/relay/soloHold.test.ts` «trang đóng hẳn khi chơi một mình (R-2)»; TB: tải lại, và đóng tab; máy thứ hai xem danh sách phòng | (a) phòng biến mất ngay (không chờ 150 s), 0 phòng ma trong danh sách, bé ở Làng. (b)(c) phòng và chỗ vẫn giữ như cũ | TB | High | L4 | C9 |
| TC-102-8-5-1 | AC-102-8-5 | 3 bé; khách tải lại; rồi đội trưởng tải lại | TB: mở lại trong 150 s, «↩ Về đội» | Vào đúng ghế, đúng đợt và máu cổng; đội trưởng tải lại thì chủ mới giữ ván (như AC-102-7-4); 1 nhân vật mỗi bé | TB | High | L4 | C7, C16 |
| TC-102-8-6-1 | AC-102-8-6 | 2 bé giữa ván; rồi 1 bé | TB: mở Balo, thử đổi chiêu, vũ khí, cây ở cả chuẩn bị và giữa đợt | Đội: 🔒 chỉ xem, trạng thái không đổi; một mình: đổi được như ván thường | TB | Medium | L4 | C16 |

## 9. US-102-9 · chưa biết đọc, giảm chuyển động, hai cỡ màn

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-9-1-1 | AC-102-9-1 | 1 ván tắt âm và 1 ván bật âm, đủ chuẩn bị, đợt, boss, thắng, thua | MT: Dom soát với ảnh che chữ | Cả 5 trạng thái nhận ra chỉ bằng icon, hình cổng, thanh, chấm; chữ nếu có đứng sau icon | MT | Medium | L5 | C11, C12 |
| TC-102-9-1-2 | AC-102-9-1 | ván 1 bé; chuẩn bị và giữa đợt | TB: bấm nút «Gợi ý» (mẫu DQ-2) | Nút còn; bấm không ra mũi tên, không câu chỉ tới lối thoát, 0 lỗi console | TB (1 máy) | Low | L4 | C12 |
| TC-102-9-2-1 | AC-102-9-2 | bảng V1–V10 | VM: phát từng sự kiện, ghi câu được đọc; phát lặp mỗi bước 5 s; lặp ở ba trạng thái: bật tiếng và giọng > 0; tắt tiếng; âm lượng giọng 0 | Bật tiếng và giọng > 0: đúng từng câu ở US mục 5, mỗi mốc 1 lần, ≤ 20 từ. Tắt tiếng: 0 lần đọc. Giọng 0: 0 lần đọc (PD-1044) | VM | High | L1 | C13 |
| TC-102-9-2-2 | AC-102-9-2 | 1 ván thắng, 1 ván thua, bật âm | TB: ghi hàng đợi giọng đọc | Không 2 câu chồng nhau; V5 và V3 trùng lúc vẫn đọc lần lượt hoặc bỏ câu cũ như luật giọng sẵn có | TB | Medium | L4 | C13 |
| TC-102-9-2-3 | AC-102-9-2 | 1 ván, đủ mốc V2, V3 và kết quả; «Đọc to» tắt rồi bật × ba trạng thái: bật tiếng và giọng > 0, tắt tiếng, âm lượng giọng 0 | TB: đặt bằng nút trong phần cài đặt, vào ván, ghi hàng đợi giọng đọc | Bật tiếng và giọng > 0: câu trong ván được đọc cả khi «Đọc to» tắt. Tắt tiếng hoặc giọng 0: 0 câu, dù «Đọc to» bật; chữ và icon trên màn vẫn hiện. Màn chọn trò không kiểm ở ca này (PD-1044) | TB (1 máy) | High | L4 | C13 |
| TC-102-9-3-1 | AC-102-9-3 | giảm chuyển động bật: cổng bị đánh, đợt mới, boss ra, thắng, thua, ô vai, thẻ chế độ | TB: quay từng sự kiện | 0 rung máy, 0 rung màn, 0 chớp, 0 phóng to; đổi hình đặc hoặc mờ dần; đủ thông tin như bản thường | TB | High | L4 | C11, C12 |
| TC-102-9-4-1 | AC-102-9-4 | 667×375 (`&sa=0,59,21,59`) và 932×430; 3 bé: chuẩn bị, đợt, thắng, thua, bảng dừng | TB: đo khung, chụp | 0 cuộn dọc, 0 chữ cắt; HUD cổng giao cần, nút chiêu, HUD đội ≤ 1 px; mọi nút ≥ 44 px | TB | High | L4 | C12 |
| TC-102-9-4-3 | AC-102-9-4 | ván 1 ghế và 2 bé; 667×375, 932×430; tay trái; vùng an toàn dưới 21 px | TB: nhìn nút «Giúp bạn», khung cổng, ▶ (mẫu DQ-3, mục 3) | Một ghế: không có nút «Giúp bạn»; có bạn: nút ở chỗ cũ; khung cổng, ▶, đĩa báo không đè nút, bản đồ nhỏ, khung máu, hàng đội; mọi nút ≥ 44 px, 0 cuộn dọc | TB (1 và 2 máy) | Medium | L4 | C12 |
| TC-102-9-4-2 | AC-102-9-4 | 2 điện thoại thật cầm ngang hai tay, tai thỏ trái và phải | MT: chơi 1 ván | Ngón cái không che thanh cổng, ▶ bấm được, không kẹt vùng an toàn (TBD: máy của Harry) | MT | Medium | L5 | C12 |
| TC-102-9-5-1 | AC-102-9-5 | mọi màn của chế độ | MT: soát theo danh sách; đếm ô nhập | 0 ô chữ tự do, 0 nhập tên mới, 0 xếp hạng, 0 đếm ngược giành thưởng, 0 mua bán, 0 hộp may rủi, 0 streak | MT | Medium | L4 | C16 |

## 10. Giữ cũ · có Giữ Cổng thì mê cung, cốt truyện, kết quả ván cũ không đổi

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-K-1 | AC-102-1-7 | mọi kịch bản golden, n = 1 | VS: `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --maxWorkers=1`; `git diff --stat v0.9.6 -- src/sim/golden` | Xanh; diff golden chỉ 1 dòng `scenarios.ts` | VS | High | L1 | C1, C13 |
| TC-102-K-2 | AC-102-1-7 | mê cung tự do 2, 3 bé, cùng phím, 3 seed; cờ Giữ Cổng tắt và bật | VM: so trạng thái từng bước với mốc | 0 bit khác (chơi mê cung không đổi khi bật cờ) | VM | High | L1 | C1, C13 |
| TC-102-K-3 | AC-102-1-7 | cốt truyện: nhiệm vụ «Bảo vệ cổng làng» (`defend_gate`, dùng chung `gate_wave`) | VM: chạy kịch bản nhiệm vụ trên mốc và bản mới | Đợt, quái, nhắm mục tiêu, thưởng giống hệt; không có máu cổng (PD-448) | VM | High | L1 | C1, C13 |
| TC-102-K-4 | AC-102-1-7 | chế độ khác: 1 bé ngã; đội 3 cùng ngã | VM: sim | Một mình vẫn đặt lại màn, đội vẫn đặt lại đội, giờ nằm như cũ: luật Giữ Cổng không lọt sang | VM | High | L1 | C1, C13 |
| TC-102-K-5 | AC-102-1-7 | bản lưu tạo ở mốc: vàng, cấp, danh hiệu, lượt mê cung dở | VM: nạp ở bản mới; lưu; nạp lại ở mốc | Không mất trường nào; lượt dở chơi tiếp được; bản cũ không lỗi khi gặp danh hiệu mới | VM | High | L1 | C1, C13 |
| TC-102-K-6 | AC-102-1-7 | mốc và bản mới: kết quả ván mê cung, ván cốt truyện cùng kịch bản | VM: so thưởng, bản lưu | Bằng nhau | VM | High | L1 | C1, C13 |
| TC-102-K-7 | AC-102-1-7 | phòng 1–3 bé chế độ cũ, cờ tắt | VM: ghi tin mạng tạo, vào, bắt đầu, vào giữa, đổi chủ, kết quả; so mốc | 0 byte khác (bỏ giờ, mã ngẫu nhiên); `PROTOCOL_VERSION` không đổi | VM | High | L3 | C1, C13 |
| TC-102-K-8 | AC-102-1-7 | relay mới + 3 máy `v0.9.6` | VM: so tin relay với relay mốc | Giống từng byte | VM | High | L2 | C1, C13 |
| TC-102-K-9 | AC-102-1-7 | e2e tổ đội có sẵn (`lan_party`, `internet_party`, `party_keep`, `party_respawn`, `party_leader`, `party_presence`) | ES: chạy ở mốc và bản mới cùng máy | Số Pass bằng nhau, 0 ca mới đỏ | ES | High | L4 | C1, C13 |
| TC-102-K-10 | AC-102-1-7 | HUD, màn kết quả, bảng dừng của 📜 và 🌀; 667×375, 932×430 | TB: ảnh đóng băng khung so mốc | 0 điểm ảnh khác ngoài vùng hoạt ảnh; không thấy thanh cổng, chấm đợt, ▶ | TB | High | L4 | C1, C13 |

## 11. Câu hỏi (Q-1..Q-23 đã đóng; còn mở: H-63 của Harry)

| Mã | Hỏi | Đóng bằng | TC |
|---|---|---|---|
| Q-1 | Bé nằm 8 s hay 12 s? | PD-924: 8 s mọi cỡ đội, đỡ 1,5 s | TC-102-5-7-1, 5-7-2, 5-8-1 |
| Q-2 | Trần quái đánh cổng, bắn xa có tính? | PD-925: 6, bắn xa tính chung | TC-102-3-2-1, 3-2-2 |
| Q-3 | Khách rời hẳn giữa ván? | PD-926 (AC-102-7-10) | TC-102-7-1-3, 7-1-4 |
| Q-4 | Một mình mất mạng quá lâu? | PD-927: quá 150 s ván kết thúc, về Làng, không «thua» | TC-102-7-6-1, 7-6-2 |
| Q-5 | Đang ngã, đang vắng lúc thắng? | PD-928: ngã có, vắng không; đứt đúng lúc thắng rồi nối lại trong 150 s thì có (PD-1058) | TC-102-6-1-2, 6-1-3, 6-3-1, 7-9-1, 7-9-2, 7-9-3 |
| Q-6 | Vàng thưởng có nhân +%? | PD-929: không | TC-102-6-1-1, 6-4-1, 6-4-2 |
| Q-7 | Bé còn nằm lúc chuẩn bị? | PD-929: dậy theo giờ; chưa dậy chưa được tính | TC-102-4-2-5 |
| Q-8 | Một mình đang ⏸ thì bạn vào? | PD-929: thành đội, ván chạy lại | TC-102-8-2-2 |
| Q-9 | Quái kẹt đường? | PD-930 (AC-102-4-10) | TC-102-4-5-2 |
| Q-10 | Máy chủ đóng phòng một bé sau 15 s? | PD-931: giữ đủ 150 s | TC-102-7-6-1, 7-6-2 |
| Q-11 | Quái bắn xa đánh trả? | PD-932; số: BALANCE v1.02 (7 ô + 3 s) | TC-102-4-5-3 |
| Q-12 | Ghế bé đã rời hẳn? | PD-933 | TC-102-7-3-2 |
| Q-13 | Danh hiệu hiện ở đâu? | PD-934 | TC-102-6-2-1 |
| Q-14 | Vật rơi, đom đóm? | PD-935: không có | TC-102-5-1-1, 5-1-2, 6-5-1 |
| Q-15 | Giáp, khiên, Hộ vệ? | PD-936 | TC-102-2-6-2 |
| Q-16 | Vào giữa có đổi loại quái? | PD-937: không; 🔁 cũng giữ loại (PD-1059) | TC-102-7-7-1, 7-7-2 |
| Q-17 | Một mình là gì? | PD-938: ván một ghế | TC-102-2-1-1, 8-1-1, 8-4-1, 8-4-2 |
| Q-18 | ⏸ rồi khoá máy quá 150 s? | PD-939 | TC-102-8-1-2, 8-1-3 |
| Q-19 | Được đỡ dậy trong ô? | PD-940: chưa tính | TC-102-4-2-5, 4-2-6 |

**AC khó kiểm:** 102-2-5, 2-9, 6-4 («không quá dễ», vàng/phút: chỉ đo được bằng bot, số chưa đo); 102-1-2, 9-1 (soát bằng mắt); 102-7-5 (phải cắt chủ đúng bước, cần móc máy giả). AC-102-7-6: phần ≤ 150 s cần thẻ C9 (máy chủ); chưa xong thì TC-102-7-6-1 ghi TBD. Khoá máy thật chỉ kiểm được ở L5 (TC-102-8-1-3); L4 chỉ giả lập.
| Q-20 | AC chép số hay trỏ bảng? (đóng) | PD-1032: AC trỏ số sang BALANCE và `hold.json` | TC-102-2-6-2, 2-12-1, 4-16-1 |
| Q-21 | số quái phá cổng «theo số bé» là số bé lúc nào, khi có bé rời hẳn hoặc vào giữa đợt? | **Đóng (PD-1034):** số bé chốt lúc đợt bắt đầu; rời hay vào giữa đợt thì đợt sau mới đổi | TC-102-4-18-3, 4-18-4, 4-18-6 |
| Q-22 | quái phá cổng có quay sang đánh thú, pet, cỗ máy, chim mồi của bé không? AC chỉ nói không rẽ sang bé. | **Đóng (PD-1035):** không; thú, pet, cỗ máy, chim mồi không dụ được, vẫn đánh được nó | TC-102-4-18-1 |
| Q-23 | AC-102-2-5 cột «Thì» trỏ BALANCE 2.9 nhưng cột «Kiểm» còn ghi mục 2.4, 2.6. | **Đóng (PD-1036):** BALANCE mục 2.9; mục 2.4, 2.6 chỉ cho phần 2.9 không thay | TC-102-2-5-1, 2-9-2 |

## 12. Chia lô chạy

| Lô | Số TC | High | Medium | Low | Cần | TC |
|---|---|---|---|---|---|---|
| L1 · đơn vị (sim, dữ liệu, soát) | 78 | 72 | 6 | 0 | worktree mã; từng tệp, `--maxWorkers=2`; golden `--maxWorkers=1` | TC-102-2-4-1, TC-102-2-4-2, TC-102-2-5-1, TC-102-2-6-1, TC-102-2-6-2, TC-102-2-10-1, TC-102-2-10-2, TC-102-2-11-1, TC-102-2-11-2, TC-102-2-7-1, TC-102-2-8-3, TC-102-2-9-1, TC-102-2-9-2, TC-102-2-12-1, TC-102-2-12-2, TC-102-2-13-1, TC-102-3-2-1, TC-102-3-2-2, TC-102-3-4-1, TC-102-3-5-1, TC-102-3-7-1, TC-102-3-8-1, TC-102-3-9-1, TC-102-3-9-2, TC-102-4-2-1, TC-102-4-2-2, TC-102-4-2-4, TC-102-4-2-5, TC-102-4-15-1, TC-102-4-3-2, TC-102-4-4-1, TC-102-4-5-1, TC-102-4-5-2, TC-102-4-5-3, TC-102-4-11-1, TC-102-4-11-2, TC-102-4-12-1, TC-102-4-12-2, TC-102-4-13-1, TC-102-4-14-1, TC-102-4-6-1, TC-102-4-7-1, TC-102-4-17-1, TC-102-4-8-1, TC-102-4-16-1, TC-102-4-9-1, TC-102-5-1-1, TC-102-5-2-1, TC-102-5-10-1, TC-102-5-3-1, TC-102-5-11-1, TC-102-5-5-1, TC-102-5-6-1, TC-102-5-7-1, TC-102-5-7-2, TC-102-5-8-1, TC-102-5-9-1, TC-102-5-9-2, TC-102-6-1-1, TC-102-6-2-1, TC-102-6-3-1, TC-102-6-4-1, TC-102-6-4-2, TC-102-6-5-1, TC-102-6-6-1, TC-102-7-9-1, TC-102-8-4-2, TC-102-9-2-1, TC-102-K-1, TC-102-K-2, TC-102-K-3, TC-102-K-4, TC-102-K-5, TC-102-K-6, TC-102-4-18-1, TC-102-4-18-2, TC-102-4-18-3, TC-102-4-14-2 |
| L2 · relay + sim | 2 | 2 | 0 | 0 | như L1; relay trong tiến trình, đồng hồ giả | TC-102-2-8-2, TC-102-K-8 |
| L3 · nhiều máy giả | 21 | 20 | 1 | 0 | như L1; `src/party/testkit.ts`, `src/net/fake.ts` | TC-102-2-13-2, TC-102-4-15-2, TC-102-6-1-3, TC-102-7-1-2, TC-102-7-1-3, TC-102-7-4-1, TC-102-7-5-1, TC-102-7-5-2, TC-102-7-7-1, TC-102-K-7, TC-102-4-18-4, TC-102-4-18-6, TC-102-2-9-3, TC-102-2-12-3, TC-102-2-14-3, TC-102-2-14-4, TC-102-2-16-1, TC-102-2-16-2, TC-102-5-12-2, TC-102-7-11-1, TC-102-7-11-4 |
| L4 · trình duyệt | 100 | 79 | 19 | 2 | tới 6 trang; PW_PORT riêng, `--workers=1`, relay `ws://localhost`; bản `v0.9.6` cho ca hai bản | TC-102-1-1-1, TC-102-1-2-1, TC-102-1-3-1, TC-102-1-4-1, TC-102-1-5-1, TC-102-1-6-1, TC-102-1-7-1, TC-102-2-1-1, TC-102-2-1-2, TC-102-2-2-1, TC-102-2-3-1, TC-102-2-8-1, TC-102-3-1-1, TC-102-3-1-2, TC-102-3-3-1, TC-102-3-3-2, TC-102-3-6-1, TC-102-3-6-4, TC-102-3-6-2, TC-102-3-6-3, TC-102-3-7-2, TC-102-4-1-1, TC-102-4-1-2, TC-102-4-2-3, TC-102-4-2-7, TC-102-4-2-8, TC-102-4-2-6, TC-102-4-3-1, TC-102-4-4-2, TC-102-4-17-2, TC-102-4-16-2, TC-102-4-9-2, TC-102-5-1-2, TC-102-5-1-3, TC-102-5-2-2, TC-102-5-2-3, TC-102-5-4-1, TC-102-5-4-2, TC-102-5-11-2, TC-102-5-7-3, TC-102-6-1-2, TC-102-6-6-2, TC-102-7-1-1, TC-102-7-1-4, TC-102-7-2-1, TC-102-7-3-1, TC-102-7-3-2, TC-102-7-4-2, TC-102-7-6-1, TC-102-7-6-2, TC-102-7-6-3, TC-102-7-6-4, TC-102-7-7-2, TC-102-7-7-3, TC-102-7-8-1, TC-102-8-1-1, TC-102-8-1-5, TC-102-8-1-2, TC-102-8-1-4, TC-102-8-2-1, TC-102-8-2-2, TC-102-8-3-1, TC-102-8-4-1, TC-102-8-4-3, TC-102-8-5-1, TC-102-8-6-1, TC-102-9-1-2, TC-102-9-2-2, TC-102-9-3-1, TC-102-9-4-1, TC-102-9-4-3, TC-102-9-5-1, TC-102-K-9, TC-102-K-10, TC-102-4-18-5, TC-102-4-19-1, TC-102-4-19-2, TC-102-4-19-3, TC-102-7-6-5, TC-102-7-6-6, TC-102-8-1-6, TC-102-8-1-7, TC-102-9-2-3, TC-102-7-2-2, TC-102-7-4-3, TC-102-7-4-4, TC-102-7-4-5, TC-102-7-9-2, TC-102-7-9-3, TC-102-2-14-1, TC-102-2-14-2, TC-102-2-15-1, TC-102-2-17-1, TC-102-5-4-3, TC-102-5-12-1, TC-102-5-13-1, TC-102-5-13-2, TC-102-7-7-4, TC-102-7-11-2, TC-102-7-11-3 |
| L5 · máy thật (CHỈ kiểm được trên máy thật) | 3 | 1 | 2 | 0 | điện thoại thật; Tester + người cầm máy | TC-102-8-1-3, TC-102-9-1-1, TC-102-9-4-2 |
| **Tổng** | **204** | **174** | **28** | **2** | - | - |

Thứ tự: L1 → L2 → L3 → L4 → L5. Lô quá 40 ca thì tách theo US khi giao. Ca TC-102-K-* chạy lại sau **mỗi** thẻ đụng `world.ts`, `session.ts`, `core.mjs`.

## 12b. Ma trận cửa vào ván × tình huống (PD-1064, 1065)

Mã ca ghi phần Cổng (bỏ «TC-102-»); Đèn ghi sau «/» (bỏ «TC-102D-»).

| Cửa vào ván | Máy thiếu trò (cờ tắt) | Máy bản cũ | Bé cấp thấp | Bé chưa mở vùng | Một bé một mình |
|---|---|---|---|---|---|
| 🚀 ở sảnh | 1-6-1 / 1-4-1 | 1-6-1 / 1-4-1 | 2-9-1 / 2-5-1 | 2-9-3 / 2-5-3 | 2-1-1 / 2-1-1 |
| Vào giữa ván | 7-8-1 / 7-8-1 | 7-8-1 / 7-8-1 | 7-7-1, 7-7-2 / 7-7-1, 7-7-2 | 7-7-4 / 7-7-4 | 8-2-2, 2-15-1 / 8-2-2, 2-11-1 |
| 🔁 sau thắng | 2-14-1 / 2-10-1 | 2-14-2 / 2-10-2 | 2-16-1, 2-12-3 / 2-12-1 | 2-14-3 / 2-10-3 | 2-15-1, 2-17-1 / 2-11-1, 2-13-1 |
| 🔁 sau thua | 5-4-3 / 5-4-3 | 5-4-3 / 5-4-3 | 7-7-1 / 7-7-1 | 5-4-3 / 5-4-3 | 5-4-2 / 5-4-2 |
| ↩ Về đội và nối lại lúc đếm | 7-11-1, 7-11-3 / 7-11-1, 7-11-3 | 7-11-3 / 7-11-3 | 7-11-2 / 7-11-2 | 7-11-2 / 7-11-2 | 7-11-2 (ván một ghế) / 7-11-2 |
| Đội trưởng mới | 5-13-1 / 5-10-1 | 5-13-2, 102A-5-2-1 / 5-10-2, 102A-5-2-1 | 5-12-2 / 5-9-2 | 5-12-2 / 5-9-2 | 5-12-2 / 5-9-2 |

0 ô trống. «Bản cũ» ở cửa 🔁 và đội trưởng mới là bản 1.0.0; `v0.9.6` theo PD-946. Lưu ý dựng ca đội trưởng mới (đọc `tools/relay/core.mjs` @ `515fc3a4`): sau khi thắng phòng đã mở khoá nên máy chủ chọn ghế nhỏ nhất, không ưu tiên «bé trong ván trước» như chữ của PD-1061; kết quả mong đợi của AC-102-5-13 không đổi.

## 13. Ma trận AC ↔ TC (93 / 93, AC chưa phủ: 0)

| AC | Số TC | Tầng | TC |
|---|---|---|---|
| AC-102-1-1 | 1 | L4 | TC-102-1-1-1 |
| AC-102-1-2 | 1 | L4 | TC-102-1-2-1 |
| AC-102-1-3 | 1 | L4 | TC-102-1-3-1 |
| AC-102-1-4 | 1 | L4 | TC-102-1-4-1 |
| AC-102-1-5 | 1 | L4 | TC-102-1-5-1 |
| AC-102-1-6 | 1 | L4 | TC-102-1-6-1 |
| AC-102-1-7 | 11 | L1, L2, L3, L4 | TC-102-1-7-1, TC-102-K-1, TC-102-K-2, TC-102-K-3, TC-102-K-4, TC-102-K-5, TC-102-K-6, TC-102-K-7, TC-102-K-8, TC-102-K-9, TC-102-K-10 |
| AC-102-2-1 | 2 | L4 | TC-102-2-1-1, TC-102-2-1-2 |
| AC-102-2-2 | 1 | L4 | TC-102-2-2-1 |
| AC-102-2-3 | 1 | L4 | TC-102-2-3-1 |
| AC-102-2-4 | 2 | L1 | TC-102-2-4-1, TC-102-2-4-2 |
| AC-102-2-5 | 1 | L1 | TC-102-2-5-1 |
| AC-102-2-6 | 1 | L1 | TC-102-2-6-1 |
| AC-102-2-7 | 1 | L1 | TC-102-2-7-1 |
| AC-102-2-8 | 3 | L1, L2, L4 | TC-102-2-8-1, TC-102-2-8-2, TC-102-2-8-3 |
| AC-102-2-9 | 3 | L1, L3 | TC-102-2-9-1, TC-102-2-9-2, TC-102-2-9-3 |
| AC-102-2-10 | 3 | L1 | TC-102-2-6-2, TC-102-2-10-1, TC-102-2-10-2 |
| AC-102-2-11 | 2 | L1 | TC-102-2-11-1, TC-102-2-11-2 |
| AC-102-2-12 | 3 | L1, L3 | TC-102-2-12-1, TC-102-2-12-2, TC-102-2-12-3 |
| AC-102-2-13 | 2 | L1, L3 | TC-102-2-13-1, TC-102-2-13-2 |
| AC-102-2-14 | 4 | L3, L4 | TC-102-2-14-1, TC-102-2-14-2, TC-102-2-14-3, TC-102-2-14-4 |
| AC-102-2-15 | 1 | L4 | TC-102-2-15-1 |
| AC-102-2-16 | 2 | L3 | TC-102-2-16-1, TC-102-2-16-2 |
| AC-102-2-17 | 1 | L4 | TC-102-2-17-1 |
| AC-102-3-1 | 2 | L4 | TC-102-3-1-1, TC-102-3-1-2 |
| AC-102-3-2 | 2 | L1 | TC-102-3-2-1, TC-102-3-2-2 |
| AC-102-3-3 | 2 | L4 | TC-102-3-3-1, TC-102-3-3-2 |
| AC-102-3-4 | 1 | L1 | TC-102-3-4-1 |
| AC-102-3-5 | 1 | L1 | TC-102-3-5-1 |
| AC-102-3-6 | 4 | L4 | TC-102-3-6-1, TC-102-3-6-4, TC-102-3-6-2, TC-102-3-6-3 |
| AC-102-3-7 | 2 | L1, L4 | TC-102-3-7-1, TC-102-3-7-2 |
| AC-102-3-8 | 1 | L1 | TC-102-3-8-1 |
| AC-102-3-9 | 2 | L1 | TC-102-3-9-1, TC-102-3-9-2 |
| AC-102-4-1 | 2 | L4 | TC-102-4-1-1, TC-102-4-1-2 |
| AC-102-4-2 | 8 | L1, L4 | TC-102-4-2-1, TC-102-4-2-2, TC-102-4-2-3, TC-102-4-2-7, TC-102-4-2-8, TC-102-4-2-4, TC-102-4-2-5, TC-102-4-2-6 |
| AC-102-4-3 | 2 | L1, L4 | TC-102-4-3-1, TC-102-4-3-2 |
| AC-102-4-4 | 2 | L1, L4 | TC-102-4-4-1, TC-102-4-4-2 |
| AC-102-4-5 | 2 | L1 | TC-102-4-5-1, TC-102-4-5-3 |
| AC-102-4-6 | 1 | L1 | TC-102-4-6-1 |
| AC-102-4-7 | 1 | L1 | TC-102-4-7-1 |
| AC-102-4-8 | 1 | L1 | TC-102-4-8-1 |
| AC-102-4-9 | 2 | L1, L4 | TC-102-4-9-1, TC-102-4-9-2 |
| AC-102-4-10 | 1 | L1 | TC-102-4-5-2 |
| AC-102-4-11 | 2 | L1 | TC-102-4-11-1, TC-102-4-11-2 |
| AC-102-4-12 | 2 | L1 | TC-102-4-12-1, TC-102-4-12-2 |
| AC-102-4-13 | 1 | L1 | TC-102-4-13-1 |
| AC-102-4-14 | 2 | L1 | TC-102-4-14-1, TC-102-4-14-2 |
| AC-102-4-15 | 2 | L1, L3 | TC-102-4-15-1, TC-102-4-15-2 |
| AC-102-4-16 | 3 | L1, L4 | TC-102-4-19-3, TC-102-4-16-1, TC-102-4-16-2 |
| AC-102-4-17 | 2 | L1, L4 | TC-102-4-17-1, TC-102-4-17-2 |
| AC-102-4-18 | 6 | L1, L3, L4 | TC-102-4-18-1, TC-102-4-18-2, TC-102-4-18-3, TC-102-4-18-4, TC-102-4-18-6, TC-102-4-18-5 |
| AC-102-4-19 | 4 | L4 | TC-102-4-18-5, TC-102-4-19-1, TC-102-4-19-2, TC-102-4-19-3 |
| AC-102-5-1 | 3 | L1, L4 | TC-102-5-1-1, TC-102-5-1-2, TC-102-5-1-3 |
| AC-102-5-2 | 3 | L1, L4 | TC-102-5-2-1, TC-102-5-2-2, TC-102-5-2-3 |
| AC-102-5-3 | 1 | L1 | TC-102-5-3-1 |
| AC-102-5-4 | 3 | L4 | TC-102-5-4-1, TC-102-5-4-2, TC-102-5-4-3 |
| AC-102-5-5 | 1 | L1 | TC-102-5-5-1 |
| AC-102-5-6 | 1 | L1 | TC-102-5-6-1 |
| AC-102-5-7 | 3 | L1, L4 | TC-102-5-7-1, TC-102-5-7-2, TC-102-5-7-3 |
| AC-102-5-8 | 1 | L1 | TC-102-5-8-1 |
| AC-102-5-9 | 2 | L1 | TC-102-5-9-1, TC-102-5-9-2 |
| AC-102-5-10 | 1 | L1 | TC-102-5-10-1 |
| AC-102-5-11 | 2 | L1, L4 | TC-102-5-11-1, TC-102-5-11-2 |
| AC-102-5-12 | 2 | L3, L4 | TC-102-5-12-1, TC-102-5-12-2 |
| AC-102-5-13 | 2 | L4 | TC-102-5-13-1, TC-102-5-13-2 |
| AC-102-6-1 | 4 | L1, L3, L4 | TC-102-6-1-1, TC-102-6-1-3, TC-102-6-1-2, TC-102-7-9-2 |
| AC-102-6-2 | 1 | L1 | TC-102-6-2-1 |
| AC-102-6-3 | 1 | L1 | TC-102-6-3-1 |
| AC-102-6-4 | 2 | L1 | TC-102-6-4-1, TC-102-6-4-2 |
| AC-102-6-5 | 1 | L1 | TC-102-6-5-1 |
| AC-102-6-6 | 2 | L1, L4 | TC-102-6-6-1, TC-102-6-6-2 |
| AC-102-7-1 | 2 | L3, L4 | TC-102-7-1-1, TC-102-7-1-2 |
| AC-102-7-2 | 2 | L4 | TC-102-7-2-1, TC-102-7-2-2 |
| AC-102-7-3 | 2 | L4 | TC-102-7-3-1, TC-102-7-3-2 |
| AC-102-7-4 | 5 | L3, L4 | TC-102-7-4-1, TC-102-7-4-2, TC-102-7-4-3, TC-102-7-4-4, TC-102-7-4-5 |
| AC-102-7-5 | 2 | L3 | TC-102-7-5-1, TC-102-7-5-2 |
| AC-102-7-6 | 6 | L4 | TC-102-7-6-1, TC-102-7-6-2, TC-102-7-6-3, TC-102-7-6-4, TC-102-7-6-5, TC-102-7-6-6 |
| AC-102-7-7 | 4 | L3, L4 | TC-102-7-7-1, TC-102-7-7-2, TC-102-7-7-3, TC-102-7-7-4 |
| AC-102-7-8 | 1 | L4 | TC-102-7-8-1 |
| AC-102-7-9 | 3 | L1, L4 | TC-102-7-9-1, TC-102-7-9-2, TC-102-7-9-3 |
| AC-102-7-10 | 2 | L3, L4 | TC-102-7-1-3, TC-102-7-1-4 |
| AC-102-7-11 | 4 | L3, L4 | TC-102-7-11-1, TC-102-7-11-2, TC-102-7-11-3, TC-102-7-11-4 |
| AC-102-8-1 | 7 | L4, L5 | TC-102-8-1-1, TC-102-8-1-5, TC-102-8-1-2, TC-102-8-1-3, TC-102-8-1-4, TC-102-8-1-6, TC-102-8-1-7 |
| AC-102-8-2 | 2 | L4 | TC-102-8-2-1, TC-102-8-2-2 |
| AC-102-8-3 | 1 | L4 | TC-102-8-3-1 |
| AC-102-8-4 | 3 | L1, L4 | TC-102-8-4-1, TC-102-8-4-2, TC-102-8-4-3 |
| AC-102-8-5 | 1 | L4 | TC-102-8-5-1 |
| AC-102-8-6 | 1 | L4 | TC-102-8-6-1 |
| AC-102-9-1 | 2 | L4, L5 | TC-102-9-1-1, TC-102-9-1-2 |
| AC-102-9-2 | 3 | L1, L4 | TC-102-9-2-1, TC-102-9-2-2, TC-102-9-2-3 |
| AC-102-9-3 | 1 | L4 | TC-102-9-3-1 |
| AC-102-9-4 | 3 | L4, L5 | TC-102-9-4-1, TC-102-9-4-3, TC-102-9-4-2 |
| AC-102-9-5 | 1 | L4 | TC-102-9-5-1 |

## 14. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess,collections
us=subprocess.check_output(['git','show','origin/docs/us-093:Docs/product/US-102-GIU-CONG.md'],text=True)
tc=open('Docs/qa/TC-102-GIU-CONG.md',encoding='utf-8').read()
ac=set(re.findall(r'^\| (AC-102-\d+-\d+) \|',us,re.M))
rows=[l.strip('| ').split(' | ') for l in tc.splitlines() if re.match(r'^\| TC-102-\S+ \| AC-102-',l) and l.count(' | ')==8]
got={r[1] for r in rows}
print(len(ac),len(got&ac),sorted(ac-got),len(rows),collections.Counter(r[7] for r in rows),collections.Counter(r[6] for r in rows))
PY
```

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Tạo mới: 66 AC của US-102 v1.03, 109 TC, 5 lô theo tầng. Thẻ K-260101-71 | (QC) June (QT-4) |
| v1.01 | 2027-01-01 | K-260101-77: theo US-102 v1.05, PD-915, PD-924..930. Sửa ca nhóm 3-2, 4-3, 4-5 (4-5-2 sang AC-102-4-10), 5-7, 5-8, 6-1, 6-3, 6-4, 7-1 (7-1-3 sang AC-102-7-10), 7-6, 7-9; +TC-102-4-2-5, 6-1-3, 7-1-4, 8-2-2; đóng Q-1..Q-9. 113 TC | (QC) June (QT-4) |
| v1.02 | 2027-01-01 | K-260101-86: theo US-102 v1.07, PD-931..940, TECH-102 v1.01, BALANCE v1.02. Sửa ca 2-1, 2-6, 4-2, 4-5, 5-1, 6-2, 6-5, 7-6, 7-7, 8-1, 8-4; thêm 2-6-2, 4-2-6, 4-5-3, 7-3-2, 8-1-2, 8-1-3; số BALANCE chép trong ca đổi thành trỏ mục; cột Thẻ chờ theo TECH-102. 119 TC | (QC) June (QT-4) |
| v1.03 | 2027-01-01 | K-260101-96: PD-944; sửa 8-1-2; +7-6-3, 7-6-4, 8-1-4, 8-4-3 (một ghế tải lại, eb0c5f88). 123 TC | (QC) June (QT-4) |
| v1.04 | 2027-01-02 | K-260101-204: US-102 v1.10 mục 12, PD-1026..1028, mẫu GIU-CONG-HUD-102 v1.01. +40 ca (AC 2-10..2-13, 3-7..3-9, 4-11..4-17, 5-10, 5-11 và phần màn hình); sửa 2-6-1, 2-6-2 (sang AC-102-2-10), 3-2-1, 3-2-2, 4-5-1 (đổi kết quả), 4-5-3; mở Q-20. Bỏ 0 ca. 123 → 163 TC, 84 AC | (QC) June (QT-4) |
| v1.05 | 2027-01-02 | K-260101-221: US-102 v1.12, BALANCE v1.05 mục 2.9, PD-1029..1032. +8 ca (TC-102-4-18-1..5, 4-19-1..3); đổi kết quả 4-16-1; sửa 2-5-1, 2-9-2, 2-6-2, 2-12-1, 4-5-1, 4-5-3, 4-11-1, 4-16-2; đóng Q-20, mở Q-21..Q-23. 163 → 171 TC, 86 AC | (QC) June (QT-4) |
| v1.06 | 2027-01-02 | K-260101-228: US-102 v1.13, BALANCE v1.06 mục 2.9, PD-1034..1044. +7 ca (4-14-2, 4-18-6, 7-6-5, 7-6-6, 8-1-6, 8-1-7, 9-2-3); sửa 2-5-1, 2-9-2, 4-18-1, 4-18-2, 9-2-1; đóng Q-21..Q-23. 171 → 178 TC, 86 AC | (QC) June (QT-4) |
| v1.07 | 2027-01-02 | K-260101-233: US-102 v1.15, PD-1047, 1049, 1058, 1059. +6 ca (7-2-2, 7-4-3, 7-4-4, 7-4-5, 7-9-2, 7-9-3); sửa 2-1-1, 6-1-2, 6-1-3, 6-3-1, 7-7-1, 7-9-1. 178 → 184 TC, 86 AC | (QC) June (QT-4) |
| v1.08 | 2027-01-02 | K-260101-259: US-102 v1.16, PD-1061..1065. +20 ca (AC 2-9, 2-12, 2-14..2-17, 5-4, 5-12, 5-13, 7-7, 7-11), sửa 7-7-1, +mục 12b. 184 → 204 TC, 93 AC | (QC) June (QT-4) |
