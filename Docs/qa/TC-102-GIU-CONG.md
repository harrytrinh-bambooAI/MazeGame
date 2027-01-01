# TC · 1.0.2 «Giữ Cổng» (US-102) · AC-102-1..9
Phiên bản: v1.01 · 2027-01-01 · (QC) June (QT-4) · thẻ K-260101-77 (tạo ở K-260101-71) · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 01/01/2027, `origin/docs/us-093` @ `fdda1381`): `US-102-GIU-CONG.md` v1.05 (68 AC), `PO-DECISIONS.md` v1.116 (PD-631, 632, 873..883, 884, 891, 895, 902, 915, 924..930; các PD-924..930 là TẠM của Mia), `BALANCE-101-102.md` v1.01 phần 2 (**CHƯA ĐO**), `US-102-CHON-CHE-DO.md` v1.02 mục 7 (chỉ điểm nối; ca riêng của màn chọn chế độ làm lượt khác). Không gồm «Giữ Đèn».

113 TC · ưu tiên High 96 / Medium 16 / Low 1 · cách: VS 1, VM 59, ES 1, TB 48, MT 4 · AC 68 / 68

## 0. Quy ước

- **Cách:** `VS` = vitest (hoặc lệnh) có sẵn · `VM` = vitest cần viết hoặc mở rộng · `ES` = e2e Playwright có sẵn · `TB` = trình duyệt cần viết · `MT` = máy thật hoặc soát tay.
- **Tầng (cũng là lô):** L1 đơn vị · L2 relay + sim · L3 nhiều máy giả · L4 trình duyệt · L5 máy thật.
- **Thẻ chờ** (chưa có TECH cho Giữ Cổng; chia nhóm là *giả định*): `55a` danh sách chế độ · `S` sim đợt / cổng · `M` map · `N` phòng / mạng · `U` giao diện, hình, giọng · `R` thưởng, bản lưu. Nhóm chưa xong thì ca ghi TBD.
- **Cờ:** tên cờ Giữ Cổng do Ben đặt (TBD); tên đổi không làm đổi kết quả mong đợi.
- **Số cân bằng** chưa đo: mong đợi viết theo biên BALANCE, ghi `TBD`; chưa đo thì không ghi Đạt. `(PD-9xx)` = quyết định TẠM của Mia, đã đóng câu hỏi tương ứng ở mục 11. **[CHỜ H-63]** = sẽ đổi khi Harry trả lời «chơi không có mạng» (mặc định: cần mạng).
- **Mốc giữ cũ:** golden `v0.9.6`; hành vi khác so commit ngay trước thẻ Giữ Cổng đầu tiên (*giả định*; ghi mã commit khi chạy). «Máy cũ» = bản dựng `v0.9.6`.
- **Trạng thái chạy:** Pass / Fail / Blocked / UT / TBD (TBD kèm người và lý do). Relay chỉ `ws://localhost`.

## 1. US-102-1 · chọn chế độ bằng hình (chỉ phần thẻ 🏰)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-1-1-1 | AC-102-1-1 | cờ Giữ Cổng + danh sách chế độ bật, relay cục bộ; 667×375 (`&sa=0,59,21,59`) và 932×430 | TB: mở tạo phòng, đo khung thẻ 🏰 | Đúng 1 thẻ «Giữ Cổng» cùng các thẻ đã ra mắt; thẻ ≥ 44×44 px; `scrollHeight` ≤ `clientHeight`; **[CHỜ H-63]** | TB | High | L4 | 55a, U |
| TC-102-1-2-1 | AC-102-1-2 | như trên, chặn tải ảnh thẻ ở lượt 2 | MT: chụp thẻ, Dom soát; TB: lượt ảnh hỏng | Ảnh thấy đủ 3 thứ: cổng, quái đi theo đường, bé đứng giữ; icon 🏰 đứng trước chữ; ảnh không tải: icon 🏰 to, vẫn chọn được | MT | Medium | L4 | 55a, U |
| TC-102-1-3-1 | AC-102-1-3 | như trên, bật âm | TB: chạm thẻ, ghi lời đọc; chạm lần 2 | Thẻ có viền sáng; V1 đọc đúng 1 lần mỗi lần chạm, không chồng; 3 hình nhỏ theo thứ tự chỗ đứng, đánh trên đường, cổng sáng | TB | High | L4 | 55a, U |
| TC-102-1-4-1 | AC-102-1-4 | 2 máy, phòng ở sảnh, khách đã ✅ | TB: đội trưởng đổi 🏰 → 🌀 → 🏰; khách chạm các thẻ | Đổi được, mã phòng giữ nguyên; khách thấy đúng thẻ trong ≤ 2 s; chạm của khách không đổi gì; ✅ bị bỏ khi đổi (AC-102A-4-1) | TB | High | L4 | 55a, N |
| TC-102-1-5-1 | AC-102-1-5 | 2 máy; bản đồ vùng đang chọn trước đó là vùng khác 1 | TB: đội trưởng chọn 🏰, 🚀 | Cả 2 máy vào map Giữ Cổng: cùng mã màn, 0 máy ở mê cung vùng; chọn lại 🌀 ván sau thì vùng cũ còn nguyên | TB | High | L4 | 55a, N |
| TC-102-1-6-1 | AC-102-1-6 | máy đội trưởng bản mới; ghế 2 là (a) bản `v0.9.6`, (b) bản mới tắt cờ | TB: chọn 🏰; chạm 🚀; lặp với giảm chuyển động; rồi đổi sang 🌀 | 🚀 mờ 🔒, 0 tin `start`, không đếm 3-2-1; chạm: rung (giảm chuyển động: 0 rung), đọc V9; dòng bé đó 🔒🔄; sang 🌀 nút sáng lại | TB | High | L4 | 55a, N |
| TC-102-1-7-1 | AC-102-1-7 | cờ Giữ Cổng tắt | TB: mở tạo phòng, vào phòng, chơi 1 ván 🌀 | 0 thẻ 🏰, 0 chữ «sắp có», 0 thẻ mờ; ván 🌀 chạy tới kết quả; 0 lỗi console | TB | High | L4 | 55a |

## 2. US-102-2 · vào ván 1, 2, 3 bé; cấp thấp, cấp cao

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-2-1-1 | AC-102-2-1 | 1 bé tạo phòng, có mạng | TB: chọn 🏰, 🚀; đổi sang 📜, 🌀 và nhìn nút | 🏰: 🚀 sáng, vào ván, ⏸ dừng được ván; 📜 / 🌀: 🚀 mờ 👤+ như cũ | TB | High | L4 | 55a, N |
| TC-102-2-1-2 | AC-102-2-1 | 1 bé, không có mạng (cắt relay trước khi mở tạo phòng) **[CHỜ H-63 · ca này sẽ đổi]** | TB: mở Làng, thử tạo phòng, rồi chơi mê cung thường | Không có thẻ 🏰 và không có lối vào Giữ Cổng nào khác; mê cung thường chơi được | TB | High | L4 | 55a |
| TC-102-2-2-1 | AC-102-2-2 | phòng 2 bé, rồi 3 bé | TB: 🚀; đọc máu cổng, số đợt, mã màn trên mọi máy ở lúc vào và sau đợt 1 | Đếm 3-2-1; 100 % bé vào; mọi máy cùng máu cổng, cùng số đợt, cùng cổng (lệch ≤ 1 tin ảnh) | TB | High | L4 | S, N |
| TC-102-2-3-1 | AC-102-2-3 | 667×375 (`&sa=0,59,21,59`) và 932×430, ngay khi vào | TB: chụp, đo | Thanh sáng cổng đầy, dãy chấm đợt (0 sáng), icon quái đợt 1, nút ▶ ≥ 44 px trong vùng `--sa-*`; không cuộn dọc | TB | High | L4 | U |
| TC-102-2-4-1 | AC-102-2-4 | đội 1, 2, 3; đợt 1..3 + boss | VM: đếm quái sinh theo loại mỗi đợt, nhịp ra | TBD (chưa đo) theo BALANCE 2.2: đợt 1/2/3 = 4·6·8 (1 bé), 6·9·12 (2), 8·12·16 (3); bắn xa đợt 2 = 1·2·3; giáp đợt 3 = 2·3·4; nhóm 2·3·4 mỗi 8 s; một bé: 0 cổng phụ, 0 vật tự đánh | VM | High | L1 | S |
| TC-102-2-4-2 | AC-102-2-4 | cùng cấp; boss và quái 1, 2, 3 bé | VM: đọc máu, sát thương quái lúc sinh | TBD: máu = S × sát thương đánh thường/giây trung bình (S = 2,5 thường; 4 giáp; boss 30·50·70), sai ≤ 1; đòn lên bé = 6 % / 8 % / 12 % máu tối đa của bé bị đánh | VM | High | L1 | S |
| TC-102-2-5-1 | AC-102-2-5 | bot 1, 2, 3 bé × cấp 5, 20, 40 × 9 seed; thêm đội 5+40 và một mình mỗi nghề cấp 5 | VM: probe theo BALANCE 2.6, xuất bảng | TBD (PIC Kane, chưa đo) biên: bot thường thắng ≥ 7/9, giữa 3–5 phút, cổng còn 30–80, ≤ 3 lần ngã mỗi bé; bot bé nhỏ ≥ 5/9; bot đứng yên thua 9/9 | VM | High | L1 | S |
| TC-102-2-6-1 | AC-102-2-6 | mỗi nghề đang mở; đồ, cây, pet bất kỳ; 2 bộ đồ khác nhau | VM: dựng World mê cung thường và Giữ Cổng cùng bản lưu, so chỉ số và chiêu | Công, thủ, máu, chiêu, hồi chiêu, pet giống nhau 100 %; 0 chỉ số hay đồ chỉ có ở chế độ; bản lưu không bị ghi đè trang bị | VM | High | L1 | S |
| TC-102-2-7-1 | AC-102-2-7 | bản lưu có nhiệm vụ cốt truyện, hợp đồng, nhiệm vụ đội đếm quái và «bảo vệ cổng làng» đang dở | VM: chạy trọn ván thắng, một ván thua | Mọi bộ đếm nhiệm vụ, hợp đồng trước = sau | VM | High | L1 | S, R |
| TC-102-2-8-1 | AC-102-2-8 | phòng trần 4, 5, 6 đủ bé, đội trưởng chọn 🏰 | TB: 🚀; chơi xong, 🚀 ván kế; bé chờ chạm ⏳ | Mỗi ván ≤ 3 bé; bé còn lại thấy ⏳, đọc V10 đúng 1 lần lúc ở lại và 1 lần mỗi lần chạm ⏳; ván kế người chờ được vào lượt (xoay vòng); 0 màn mới | TB | High | L4 | 55a, N, U |
| TC-102-2-8-2 | AC-102-2-8 | `cap` 4, 5, 6, vùng Giữ Cổng | VM: relay nhận `start` kèm 4..6 ghế | Số ghế trong ván ≤ 3; 0 đường nào (bắt đầu, thử lại, vào giữa) tạo ghế thứ 4 | VM | High | L2 | N |
| TC-102-2-8-3 | AC-102-2-8 | bảng lời đọc | VM: gọi đọc V10 ở 2 mốc, so M10 | Đúng câu «Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.», V10 = M10; không đọc lặp mỗi nhịp | VM | Medium | L1 | U |
| TC-102-2-9-1 | AC-102-2-9 | một bé cấp 1, cấp 50; đội {5, 40}; đội {1, 1, 50} | VM: sinh 3 đợt + boss | Vào thẳng, 0 nút chọn mức, 0 khoá; hình quái theo bé cấp thấp nhất (1–10 Rừng … 41–50 Lâu Đài); đòn thường lên bé cấp thấp ≤ 6 % / 8 % máu tối đa của bé đó, boss ≤ 12 % và báo trước ≥ 1 s; không đòn nào hạ bé đầy máu | VM | High | L1 | S |
| TC-102-2-9-2 | AC-102-2-9 | probe cấp 5, 20, 40 và đội 5+40 | VM: đọc bảng của ca probe AC-102-2-5 theo cấp | TBD (PIC Kane): mỗi cấp thắng ≥ 7/9 và bot đứng yên thua 9/9; đội lệch cấp nằm trong cùng biên | VM | High | L1 | S |

## 3. US-102-3 · cổng có máu

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-3-1-1 | AC-102-3-1 | vừa vào ván; camera đi xa cổng | TB: chụp HUD ở 2 khung khi cổng trong và ngoài màn hình | Thanh đầy (100/100 trong trạng thái), luôn thấy; không cần số; khách chưa có ảnh đầu thì không vẽ thanh rỗng | TB | High | L4 | U, N |
| TC-102-3-2-1 | AC-102-3-2 | 1 quái thường, 1 bắn xa, 1 giáp, boss; không bé nào can; thêm ca 4 đánh gần + 3 bắn xa cùng tới | VM: sim 30 s từng loại; ca 7 con đếm số con trừ máu mỗi nhịp | TBD biên BALANCE 2.1: thường, bắn xa 1 điểm / 2 s; giáp 2 / 2 s; boss 6 / 3 s (±1 nhịp); quái đứng đánh tới khi bị hạ, không biến mất; ca 7 con: ≤ 6 con trừ máu kể cả bắn xa (PD-925) | VM | High | L1 | S |
| TC-102-3-2-2 | AC-102-3-2 | 16 quái đợt 3 của 3 bé cùng tới cổng, không ai giữ | VM: sim tới cổng tối | TBD: cùng lúc ≤ 6 quái trừ máu, bắn xa tính chung trong 6 (PD-925), con thứ 7 chờ ngoài, vào thế chỗ khi có con bị hạ; cổng đầy chịu được ≥ 20 s | VM | High | L1 | S |
| TC-102-3-3-1 | AC-102-3-3 | máu cổng ép = 100, 61, 60, 31, 30, 1, 0 | TB: ảnh cổng và thanh từng mức + bản ảnh xám; Dom soát | TBD: > 60 sáng, 31–60 mờ, 1–30 tối, 0 màn thua; 3 hình phân biệt được trên ảnh xám | TB | Medium | L4 | U |
| TC-102-3-4-1 | AC-102-3-4 | cổng còn 70 khi hết đợt 1 | VM: sim qua quãng chuẩn bị dài 10 phút sim, sang đợt 2, rồi boss | Máu giữ đúng 70 tới khi quái đánh; không hồi do chờ, cấp, chiêu hồi máu, pet | VM | High | L1 | S |
| TC-102-3-5-1 | AC-102-3-5 | mỗi nghề: đòn thường, chiêu vùng, chiêu ném, thú, pet đứng sát cổng | VM: đánh liên tục 60 s, không có quái | Máu cổng = 100 | VM | High | L1 | S |
| TC-102-3-6-1 | AC-102-3-6 | cổng bị 6 quái đánh, qua sáng → mờ → tối | TB: quay khung hình 3 s mỗi mức; đếm lời đọc | Thanh và cổng báo bị đánh, chớp ≤ 3 lần/s; V5 đúng 1 lần khi vào mờ, 1 lần khi vào tối; không đọc thêm | TB | High | L4 | U |
| TC-102-3-6-2 | AC-102-3-6 | như trên, giảm chuyển động bật | TB: so 2 khung cách 500 ms; nghe | 0 rung, 0 chớp; chỉ đổi hình; V5 như trên | TB | Medium | L4 | U |
| TC-102-3-6-3 | AC-102-3-6 | ván thua rồi 🔁 | TB: để cổng xuống mờ ở ván mới | V5 đọc lại được một lần ở ván mới | TB | Low | L4 | U |

## 4. US-102-4 · chuẩn bị, đợt, đường quái đi

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-4-1-1 | AC-102-4-1 | 1 bé; trước đợt 1, 2, 3 và boss | TB: ở mỗi quãng đứng ngoài ô 60 s | 0 quái đang tới; có icon quái đợt sắp tới (boss: icon riêng), 3 ô vai, ▶; 0 đồng hồ đếm ngược; đợt không tự bắt đầu; V2 chỉ ở lần chuẩn bị đầu | TB | High | L4 | S, U |
| TC-102-4-2-1 | AC-102-4-2 | 1, 2, 3 bé; dừng trong ô 999 ms, 1000 ms; đi ngang ô không dừng | VM: sim đếm bước | TBD (1000 ms): 999 ms rồi bước ra không tính; đủ 1000 ms tính; đi ngang không tính; chỉ khi **mọi** bé đang nối được tính thì đợt bắt đầu | VM | High | L1 | S |
| TC-102-4-2-2 | AC-102-4-2 | bé đứng sẵn trong ô lúc đợt kết thúc (PD-891) | VM: giữ yên 10 s; rồi bước ra, vào lại, dừng | Giữ yên: không tính, đợt không bắt đầu; vào lại đủ nhịp: đợt bắt đầu | VM | High | L1 | S |
| TC-102-4-2-3 | AC-102-4-2 | 3 bé: 2 được tính, 1 bỏ máy ngoài ô; khách và đội trưởng chạm ▶; cả ca 0 bé được tính | TB: khách ▶ trước, đội trưởng ▶ sau | Khách ▶: đọc V8, đợt chưa bắt đầu; đội trưởng ▶: bắt đầu ngay dù 0 bé được tính; đọc V3 (boss: V4) đúng 1 lần; 0 đếm ngược | TB | High | L4 | S, N, U |
| TC-102-4-2-4 | AC-102-4-2 | đội trưởng chạm ▶ 5 lần liên tiếp; ▶ đúng nhịp bé cuối vừa được tính | VM: sim | Chỉ 1 đợt bắt đầu, không nhảy đợt, quái không sinh đôi | VM | Medium | L1 | S |
| TC-102-4-2-5 | AC-102-4-2 | 1 bé và 3 bé; một bé còn đang nằm khi quãng chuẩn bị bắt đầu, xác đặt trong ô vai (3 bé: hai bạn đã được tính) | VM: sim đếm bước; (a) chờ dậy, (b) đội trưởng ▶ khi bé còn nằm | Bé vẫn dậy theo giờ; lúc còn nằm không được tính, đợt không tự bắt đầu; dậy trong ô rồi đứng yên: chỉ tính sau khi bước ra, vào lại, dừng đủ nhịp [giả định: như bé đứng sẵn, PD-891]; ▶ của đội trưởng vẫn bắt đầu đợt (PD-929) | VM | High | L1 | S |
| TC-102-4-3-1 | AC-102-4-3 | bé ở ô 🛡, ⚔️, ➕ (dấu cộng xanh lá, PD-915): được tính, chưa đủ nhịp, đứng sẵn từ đợt trước, ngoài ô; 3 bé cùng một ô | TB: chụp ô ở từng tình huống trên 2 máy | Chỉ bé đã được tính làm ô sáng + hiện chân dung; 3 bé một ô hiện đủ 3; đợt tới thì đi lại tự do | TB | High | L4 | S, U |
| TC-102-4-3-2 | AC-102-4-3 | cùng bé, đo trong và ngoài 3 ô | VM: so chỉ số, chiêu dùng được | 0 chỉ số đổi, 0 chiêu bị khoá, không ép mỗi bé một ô | VM | High | L1 | S |
| TC-102-4-4-1 | AC-102-4-4 | map Giữ Cổng; mỗi đợt, 30 seed | VM: theo vị trí quái mỗi bước, không có bé | 100 % quái sinh ở cửa đường; 0 bước đứng trong tường; tới cổng sau 20 s ± 2 s (TBD) | VM | High | L1 | S, M |
| TC-102-4-4-2 | AC-102-4-4 | quãng chuẩn bị đầu | TB: chụp toàn đường trước khi quái ra; Dom soát | Thấy được cửa vào, đường và cổng ở 2 khung | TB | Medium | L4 | M, U |
| TC-102-4-5-1 | AC-102-4-5 | bé cách quái 1,9 / 2,1 / 2,9 / 3,1 ô; bé đánh từ xa; bé đi khỏi; bé ngã | VM: sim | TBD (khoảng «gần» chưa đo): ≤ 2 ô hoặc bị đánh thì quái quay sang bé; > 3 ô hoặc bé ngã thì quái về đường và đi tiếp tới cổng; 2–3 ô giữ mục tiêu đang có, không đổi qua lại mỗi bước | VM | High | L1 | S |
| TC-102-4-5-2 | AC-102-4-10 | mọi đợt + boss: bé kéo quái vào góc / sau vật cản rồi bỏ chạy; đẩy lùi quái ra khỏi đường; 3 bé đứng chắn đường; quái bị choáng, bị giữ chân 8 s | VM: 30 seed, theo từng quái 120 s; bot chạy hết các đợt | Mọi quái về được đường và tới cổng hoặc bị hạ; 0 quái đứng yên > 5 s, trừ khi đang đánh cổng, chờ chỗ ở cổng, giao chiến với bé, bị choáng / giữ chân (PD-930); hết choáng thì đi tiếp trong ≤ 5 s; 0 quái trong tường; đợt luôn kết thúc được | VM | High | L1 | S, M |
| TC-102-4-6-1 | AC-102-4-6 | đợt 1, còn đúng 1 quái; quái cuối bị hạ bởi bé, thú, sát thương theo thời gian | VM: giữ quái cuối 5 phút sim rồi hạ | Còn 1 quái thì không có đợt kế; hạ xong: sang chuẩn bị, chấm đợt sáng thêm đúng 1 | VM | High | L1 | S |
| TC-102-4-7-1 | AC-102-4-7 | 1, 2, 3 bé, sau đợt 3 | VM: chờ chuẩn bị, ▶, đọc thực thể boss | Đúng 1 tinh anh to dùng hình và đòn có sẵn (0 sprite trùm mới), ra từ cửa đường; máu, công theo BALANCE 2.1, 2.3 (TBD); boss đánh cổng được | VM | High | L1 | S |
| TC-102-4-8-1 | AC-102-4-8 | 20 seed × 1, 2, 3 bé | VM: ghi chuỗi (đợt, loại, số) | TBD: đúng 3 đợt + boss; chuỗi giống hệt nhau giữa các seed cùng cỡ đội | VM | High | L1 | S |
| TC-102-4-9-1 | AC-102-4-9 | 20 seed | VM: so lưới tường, cửa, đường | Lưới giống hệt; 0 bẫy, 0 lối ra vùng khác, 0 rương | VM | High | L1 | M |
| TC-102-4-9-2 | AC-102-4-9 | 2 bé | TB: đi hết map, thử mọi mép; mở bảng dừng | Không rời được map ngoài màn kết quả và 🏠 | TB | Medium | L4 | M, U |

## 5. US-102-5 · thắng, thua, bé ngã

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-5-1-1 | AC-102-5-1 | 1, 3 bé; boss còn ít máu, cổng còn 1 | VM: hạ boss | Trạng thái thắng đúng 1 lần, quái hết, cổng giữ 1 | VM | High | L1 | S |
| TC-102-5-1-2 | AC-102-5-1 | như trên trên trình duyệt | TB: hạ boss | Quái tan thành đom đóm, màn thắng, V6 đọc 1 lần; không máu, không trái tim | TB | High | L4 | S, U |
| TC-102-5-2-1 | AC-102-5-2 | cổng còn 1, 1 quái đang đánh; ở đợt 1, đợt 3, đợt boss | VM: sim 1 đòn | Cổng = 0 (không âm), thua đúng 1 lần, quái dừng, không thắng | VM | High | L1 | S |
| TC-102-5-2-2 | AC-102-5-2 | màn thua 1 bé và 3 bé | TB: đợi 60 s ở màn thua | Cổng tối, V7 1 lần; 2 nút 🔁, 🏠 ≥ 44 px; 0 đếm ngược, không tự chuyển màn | TB | High | L4 | U |
| TC-102-5-3-1 | AC-102-5-3 | boss 1 máu, cổng 1 điểm; đòn bé và đòn boss / quái cùng bước, cả 2 thứ tự thực thể | VM: sim 1 bước | Cả 2 thứ tự: thắng, 0 tin thua, thưởng 1 lần | VM | High | L1 | S, R |
| TC-102-5-4-1 | AC-102-5-4 | 3 bé, màn thua | TB: khách tìm 🔁; khách 2 bấm 🏠; đội trưởng bấm 🔁 | Khách 2 rời riêng về Làng; ván mới từ đợt 1, cổng 100, mọi bé còn lại đứng, đầy máu, cỡ đội = 2; khách không khởi động lại được | TB | High | L4 | S, N, U |
| TC-102-5-4-2 | AC-102-5-4 | 1 bé | TB: thua rồi 🔁 5 lần liền | 5 ván mới đều từ đợt 1; không giới hạn, không màn chặn; quái, đạn, vật rơi ván cũ = 0 | TB | Medium | L4 | S, U |
| TC-102-5-5-1 | AC-102-5-5 | bản lưu đầy đủ; (a) thua, (b) 🏠 giữa đợt 2, (c) 🏠 giữa chuẩn bị | VM: so bản lưu trước và sau | Đồ, vàng, EXP, cấp, trang sách bằng nhau; 0 tin / màn mua | VM | High | L1 | R |
| TC-102-5-6-1 | AC-102-5-6 | bé có 3 bình, uống 2 rồi thua, 🔁 | VM: đọc số bình | Còn 1 bình ở ván mới và trong bản lưu; không hoàn | VM | Medium | L1 | S, R |
| TC-102-5-7-1 | AC-102-5-7 | 1 bé, cổng 100, bé bị hạ ở nơi xa cổng giữa đợt 3 | VM: sim hết giờ nằm | Dậy cạnh cổng sau 8 s, không phải 12 s (PD-924; số chưa đo), 50 % máu, bất tử 2 s; đợt, quái đang sống, máu từng quái, chấm đợt giữ nguyên; không đặt lại màn | VM | High | L1 | S |
| TC-102-5-7-2 | AC-102-5-7 | tệ nhất: 1 bé đợt 3 và đợt boss; 2, 3 bé đợt 3; cổng 100, quái đang sát cổng, không ai giữ, 20 seed | VM: ngã 1 lần (nằm 8 s, PD-924), đo cổng lúc dậy và sau 4 s đi lại | Cổng > 0 ở 100 % lượt; TBD biên BALANCE 2.1: còn ≥ 52 (1 bé), ≥ 40 (3 bé), boss một mình mất ≤ 24 | VM | High | L1 | S |
| TC-102-5-8-1 | AC-102-5-8 | 2, 3 bé; một bé ngã: bạn đỡ; bạn bỏ đỡ giữa chừng; không ai đỡ | VM: sim đếm bước | Đỡ đủ 1,5 s thì dậy; bỏ giữa chừng không dậy; không ai đỡ thì tự dậy sau 8 s, không phải 12 s (PD-924; số chưa đo); không thua, không đặt lại | VM | High | L1 | S |
| TC-102-5-9-1 | AC-102-5-9 | 2 và 3 bé cùng ngã một bước, cổng 100, đợt 3 đủ quái | VM: sim 30 s | 0 lần đặt lại màn hay đội; quái vẫn đi và đánh cổng; bé tự dậy; cổng > 0 lúc dậy (TBD ≥ 40); chỉ thua khi cổng = 0 | VM | High | L1 | S |
| TC-102-5-9-2 | AC-102-5-9 | cả đội ngã khi cổng còn 5 | VM: sim | Thua vì cổng về 0, đúng 1 lần, trước khi bé dậy; không đặt lại đội | VM | High | L1 | S |

## 6. US-102-6 · thưởng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-6-1-1 | AC-102-6-1 | thắng lần đầu, cấp 1, 10, 50; bé có và không có +% vàng (đồ, cây, pet) | VM: đọc lệnh thưởng và bản lưu | Vàng +195 / +600 / +2400 (150 + 45 × cấp) đúng, không nhân +% nào (PD-929); EXP, đồ, sách, rương = 0; 0 lần gọi ngẫu nhiên trong lệnh thưởng | VM | High | L1 | R |
| TC-102-6-1-3 | AC-102-6-1 | 2 bé đều chưa từng thắng; bé B đang vắng lúc thắng; ván sau B có mặt và thắng | VM: máy giả, 2 ván, đọc lệnh thưởng và bản lưu của B | Ván 1: B không vàng, không danh hiệu, không mất gì. Ván 2: B nhận đủ vàng lần đầu 150 + 45 × cấp và danh hiệu; ván 3 mới nhận mức thắng lại (PD-928) | VM | High | L3 | R, N |
| TC-102-6-1-2 | AC-102-6-1 | 3 bé lần đầu, cấp khác nhau; lúc thắng 1 bé đang ngã, 1 bé đang vắng | TB: màn thắng | Bé đứng và bé đang ngã: mỗi máy hiện icon + số vàng của chính bé + danh hiệu; bé vắng về sau không được cộng ván này; không bảng xếp hạng (PD-928) | TB | High | L4 | R, U |
| TC-102-6-2-1 | AC-102-6-2 | thắng lần đầu, rồi thắng nữa 2 lần | VM: đọc cờ danh hiệu và Chiến lực | Danh hiệu «Người Giữ Cổng» ghi đúng 1 lần, icon sẵn có; chỉ số và Chiến lực trước = sau | VM | High | L1 | R |
| TC-102-6-3-1 | AC-102-6-3 | cùng cấp 20, đội 1, 2, 3; một bé đánh nhiều, một bé đứng yên, một bé đang ngã lúc thắng | VM: so phần thưởng | Mỗi bé có mặt cùng cấp nhận bằng nhau (lần đầu 1050); không chia đầu người; bé ngã vẫn nhận; bé đang vắng không nhận (PD-928) | VM | High | L1 | R |
| TC-102-6-4-1 | AC-102-6-4 | đã có danh hiệu, cấp 1, 10, 50; thắng lại 20 lần trong một ngày | VM: lệnh thưởng 20 lần | Mỗi lần +65 / +200 / +800 (TBD), không nhân +% nào (bé có +% vàng vẫn đúng số, PD-929), không trần, không cộng chuỗi; EXP, đồ, sách, danh hiệu thêm = 0; màn thắng có túi vàng + số | VM | High | L1 | R |
| TC-102-6-4-2 | AC-102-6-4 | probe ván Giữ Cổng ngắn nhất và lượt mê cung thường cùng cấp 10..50 | VM: tính vàng/phút cả 2 bằng cùng cách | TBD (PIC Kane): Giữ Cổng ≤ 0,8 × mê cung thường ở mọi cấp, vàng Giữ Cổng tính không nhân +%; số mê cung phải đo trên bản đang chạy, không dùng ước tính cũ | VM | Medium | L1 | R |
| TC-102-6-5-1 | AC-102-6-5 | trọn ván 1 và 3 bé | VM: đếm vật rơi, EXP, vàng tới trước màn thắng | 0 đồ, 0 trang sách, 0 vàng lẻ, 0 EXP, 0 cấp lên; quái hạ bởi thú, pet cũng vậy | VM | High | L1 | S, R |
| TC-102-6-6-1 | AC-102-6-6 | màn thắng lần đầu, thưởng đã hiện | VM: lưu, nạp lại, chạy lại lệnh cùng mã ván | Vàng cộng 1 lần, danh hiệu còn, không đổi từ lần đầu sang thắng lại | VM | High | L1 | R |
| TC-102-6-6-2 | AC-102-6-6 | 1 bé và đội 2 bé | TB: tải lại ngay khi màn thắng hiện (kể cả trước khi lưu xong), mở lại, «↩ Về đội» nếu có | Đúng một phần thưởng; không mất, không nhân đôi | TB | High | L4 | R, N |

## 7. US-102-7 · rớt mạng, rời hẳn, đổi chủ, vào giữa

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-7-1-1 | AC-102-7-1 | 3 bé, đợt 2; khách đứng sát quái | TB: đóng socket khách 60 s | Bé vắng đứng yên, máu không đổi; đợt, cổng chạy tiếp; máu, số quái đang sống không đổi; 0 đếm ngược | TB | High | L4 | N |
| TC-102-7-1-2 | AC-102-7-1 | quãng chuẩn bị: 2 bé được tính, bé thứ 3 rớt | VM: máy giả | Đợt bắt đầu (bé vắng không phải «đang nối»); không kẹt chờ | VM | High | L3 | S, N |
| TC-102-7-1-3 | AC-102-7-10 | 3 bé, một khách rời hẳn giữa đợt 1: (a) 🏠, (b) vắng quá 150 s; 3 → 2, rồi 2 → 1 | VM: máy giả, sang đợt 2, boss; thua rồi 🔁 | Quái và boss đang sống giữ nguyên; đợt sau và boss chưa ra theo số còn lại (TBD: đợt 2 = 9 rồi 6; boss 50 rồi 30); 0 ô vai đòi bé đã rời; 🔁 dựng ván theo số bé hiện có; còn 1 bé vẫn chơi tiếp và thắng được (PD-926) | VM | High | L3 | S, N |
| TC-102-7-1-4 | AC-102-7-10 | 3 trang: khách bấm 🏠 giữa đợt 1; lượt hai: đóng tab quá 150 s | TB: đồng hồ giả của relay cục bộ; sang đợt 2; để thua rồi 🔁 | Các máy còn lại: ván chạy tiếp, quái đang sống không đổi, đợt 2 theo 2 bé, 0 ô vai chờ bé đã rời; 🔁 dựng ván 2 bé; 0 lỗi console | TB | High | L4 | S, N |
| TC-102-7-2-1 | AC-102-7-2 | khách rớt 10 s và 149 s, giữa đợt | TB: nối lại, «↩ Về đội» | Đúng ghế cũ, đứng cạnh cổng, số đợt và máu cổng bằng máy chủ; 1 nhân vật | TB | High | L4 | N |
| TC-102-7-3-1 | AC-102-7-3 | khách rớt 151 s, ván còn chạy | TB: vào bằng mã phòng | Vào như bé mới (cạnh cổng, bất tử ngắn); đúng 1 nhân vật của bé; ghế ≤ 3 | TB | High | L4 | N |
| TC-102-7-4-1 | AC-102-7-4 | 3 bé; đợt 2 đã ra một phần nhóm, cổng 55, vài quái đang đánh cổng | VM: chủ rời, khách nhận; so ảnh trước và sau | Máu cổng 55, đợt 2, quái đang sống (loại, máu, vị trí) giữ; số quái chưa ra đúng bằng còn lại, không sinh lại đủ đợt, không mất | VM | High | L3 | S, N |
| TC-102-7-4-2 | AC-102-7-4 | đợt boss, boss còn 40 % | TB: đóng tab chủ; rồi biến thể chủ bấm 🏠 | Boss còn 40 % ± 1, đợt và cổng giữ; người mới là đội trưởng, dùng được ▶ và 🔁; 0 lỗi console | TB | High | L4 | S, N |
| TC-102-7-5-1 | AC-102-7-5 | đổi chủ đúng lúc chuẩn bị (1 bé đã được tính), và đúng bước đợt bắt đầu | VM: máy giả | ▶ hiện cho chủ mới; đợt bắt đầu đúng 1 lần; không kẹt | VM | High | L3 | S, N |
| TC-102-7-5-2 | AC-102-7-5 | đổi chủ đúng bước quái đánh cổng còn 1; và đúng bước boss ngất | VM: máy giả, cắt chủ ở bước −1, 0, +1 | Mỗi ca thắng hoặc thua đúng 1 lần, mọi máy cùng kết quả; thưởng không trả 2 lần | VM | High | L3 | S, N, R |
| TC-102-7-6-1 | AC-102-7-6 | 1 bé, đợt 2, cổng 55; cắt mạng 30 s và 149 s | TB: cắt mạng 30 s, nối lại | Trong lúc cắt: cổng 55, quái đứng yên; nối lại chạy tiếp đúng chỗ; không hiện «thua» (PD-927) | TB | High | L4 | N |
| TC-102-7-6-2 | AC-102-7-6 | 1 bé, đợt 2; cắt mạng 151 s và 200 s; ghi vàng, EXP, đồ trước khi cắt | TB: nối lại | Ván kết thúc, bé về Làng; không hiện «thua»; vàng, EXP, đồ như trước khi cắt; không thưởng; không màn trắng, 0 lỗi console (PD-927) | TB | Medium | L4 | N |
| TC-102-7-7-1 | AC-102-7-7 | ván 1 bé ở đợt 1; bé mới vào, rồi bé thứ 3 vào lúc chuẩn bị | VM: máy giả | Vào cạnh cổng, bất tử số ms như vào giữa hiện nay; cổng giữ máu; quái đang sống giữ hệ số; đợt kế theo cỡ mới (TBD 9 rồi 12 quái) | VM | High | L3 | S, N |
| TC-102-7-7-2 | AC-102-7-7 | 2 máy đang ván, máy thứ 3 vào bằng mã (cả lúc đợt boss) | TB: vào | Thấy đúng map, đợt, máu cổng, quái; boss đang sống giữ máu | TB | High | L4 | S, N |
| TC-102-7-7-3 | AC-102-7-7 | phòng trần 6, ván đã đủ 3 bé | TB: bé thứ 4 vào bằng mã | Không vào ván, thấy ⏳, đọc V10 1 lần; ván không đổi | TB | High | L4 | N, U |
| TC-102-7-8-1 | AC-102-7-8 | ván đang chạy; máy mới là `v0.9.6` hoặc tắt cờ | TB: xin vào | Hiện 🔄, không vào ván; máy đang chơi: 0 tin đổi trạng thái, 0 lỗi | TB | High | L4 | N |
| TC-102-7-9-1 | AC-102-7-9 | bé A đã thắng trước đây, bé B chưa; B vào lúc boss còn ít máu; bé C đang ngã, bé D đang vắng lúc thắng (2 lượt, mỗi lượt ≤ 3 bé) | VM: thắng, đọc thưởng | A nhận thắng lại, B nhận lần đầu + danh hiệu, theo cấp từng bé; C đang ngã vẫn nhận; D vắng không nhận; vàng không nhân +% (PD-928, PD-929) | VM | High | L1 | R |

## 8. US-102-8 · tải lại, tạm dừng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-8-1-1 | AC-102-8-1 | 1 bé (kể cả một mình trong phòng tổ), đợt 2 có đạn đang bay, đang nằm 💤 | TB: ⏸ rồi Esc, đợi 60 s, chơi tiếp; lặp ở quãng chuẩn bị | Quái, đạn, cổng, giờ nằm, giờ dừng trong ô đứng yên; chơi tiếp đúng chỗ | TB | High | L4 | S, U |
| TC-102-8-2-1 | AC-102-8-2 | 2 bé; khách ⏸ 20 s | TB: 2 trang | Ván chạy ở cả 2 máy (cổng, quái đổi); chỉ điều khiển của khách khoá | TB | High | L4 | N |
| TC-102-8-2-2 | AC-102-8-2 | 1 bé đang ⏸ giữa đợt (và lặp ở quãng chuẩn bị); bạn vào bằng mã | TB: 2 trang | Bạn vào thì ván chạy lại ở cả 2 máy (quái, cổng, giờ nằm chạy tiếp từ chỗ dừng, không chạy bù); bảng của bé đầu chỉ còn khoá điều khiển bé đó (PD-929) | TB | High | L4 | S, N |
| TC-102-8-3-1 | AC-102-8-3 | 2 bé, đội trưởng ẩn trang 60 s | TB: ẩn rồi hiện | Trong lúc ẩn cổng không mất máu, quái không tiến; hiện lại chạy tiếp, không chạy bù | TB | High | L4 | N |
| TC-102-8-4-1 | AC-102-8-4 | 1 bé, có lượt mê cung dở; đang ở đợt 2 Giữ Cổng | TB: tải lại; và đóng tab mở lại | Về Làng; không có «Chơi tiếp» cho Giữ Cổng; đồ, EXP, vàng như trước ván; lượt mê cung dở còn và chơi tiếp được | TB | High | L4 | S, R |
| TC-102-8-4-2 | AC-102-8-4 | như trên | VM: xếp loại lượt và bản lưu | Giữ Cổng thuộc loại không lưu dở; khoá lượt dở của chế độ khác không bị ghi | VM | High | L1 | S, R |
| TC-102-8-5-1 | AC-102-8-5 | 3 bé; khách tải lại; rồi đội trưởng tải lại | TB: mở lại trong 150 s, «↩ Về đội» | Vào đúng ghế, đúng đợt và máu cổng; đội trưởng tải lại thì chủ mới giữ ván (như AC-102-7-4); 1 nhân vật mỗi bé | TB | High | L4 | N |
| TC-102-8-6-1 | AC-102-8-6 | 2 bé giữa ván; rồi 1 bé | TB: mở Balo, thử đổi chiêu, vũ khí, cây ở cả chuẩn bị và giữa đợt | Đội: 🔒 chỉ xem, trạng thái không đổi; một mình: đổi được như ván thường | TB | Medium | L4 | U |

## 9. US-102-9 · chưa biết đọc, giảm chuyển động, hai cỡ màn

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-9-1-1 | AC-102-9-1 | 1 ván tắt âm và 1 ván bật âm, đủ chuẩn bị, đợt, boss, thắng, thua | MT: Dom soát với ảnh che chữ | Cả 5 trạng thái nhận ra chỉ bằng icon, hình cổng, thanh, chấm; chữ nếu có đứng sau icon | MT | Medium | L5 | U |
| TC-102-9-2-1 | AC-102-9-2 | bảng V1–V10 | VM: phát từng sự kiện, ghi câu được đọc; phát lặp mỗi bước 5 s; tắt công tắc âm | Đúng từng câu ở US mục 5, mỗi mốc 1 lần, ≤ 20 từ; tắt âm: 0 lần đọc | VM | High | L1 | U |
| TC-102-9-2-2 | AC-102-9-2 | 1 ván thắng, 1 ván thua, bật âm | TB: ghi hàng đợi giọng đọc | Không 2 câu chồng nhau; V5 và V3 trùng lúc vẫn đọc lần lượt hoặc bỏ câu cũ như luật giọng sẵn có | TB | Medium | L4 | U |
| TC-102-9-3-1 | AC-102-9-3 | giảm chuyển động bật: cổng bị đánh, đợt mới, boss ra, thắng, thua, ô vai, thẻ chế độ | TB: quay từng sự kiện | 0 rung máy, 0 rung màn, 0 chớp, 0 phóng to; đổi hình đặc hoặc mờ dần; đủ thông tin như bản thường | TB | High | L4 | U |
| TC-102-9-4-1 | AC-102-9-4 | 667×375 (`&sa=0,59,21,59`) và 932×430; 3 bé: chuẩn bị, đợt, thắng, thua, bảng dừng | TB: đo khung, chụp | 0 cuộn dọc, 0 chữ cắt; HUD cổng giao cần, nút chiêu, HUD đội ≤ 1 px; mọi nút ≥ 44 px | TB | High | L4 | U |
| TC-102-9-4-2 | AC-102-9-4 | 2 điện thoại thật cầm ngang hai tay, tai thỏ trái và phải | MT: chơi 1 ván | Ngón cái không che thanh cổng, ▶ bấm được, không kẹt vùng an toàn (TBD: máy của Harry) | MT | Medium | L5 | U |
| TC-102-9-5-1 | AC-102-9-5 | mọi màn của chế độ | MT: soát theo danh sách; đếm ô nhập | 0 ô chữ tự do, 0 nhập tên mới, 0 xếp hạng, 0 đếm ngược giành thưởng, 0 mua bán, 0 hộp may rủi, 0 streak | MT | Medium | L4 | U |

## 10. Giữ cũ · có Giữ Cổng thì mê cung, cốt truyện, kết quả ván cũ không đổi

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102-K-1 | AC-102-1-7 | mọi kịch bản golden, n = 1 | VS: `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --maxWorkers=1`; `git diff --stat v0.9.6 -- src/sim/golden` | Xanh; diff golden chỉ 1 dòng `scenarios.ts` | VS | High | L1 | S |
| TC-102-K-2 | AC-102-1-7 | mê cung tự do 2, 3 bé, cùng phím, 3 seed; cờ Giữ Cổng tắt và bật | VM: so trạng thái từng bước với mốc | 0 bit khác (chơi mê cung không đổi khi bật cờ) | VM | High | L1 | S |
| TC-102-K-3 | AC-102-1-7 | cốt truyện: nhiệm vụ «Bảo vệ cổng làng» (`defend_gate`, dùng chung `gate_wave`) | VM: chạy kịch bản nhiệm vụ trên mốc và bản mới | Đợt, quái, nhắm mục tiêu, thưởng giống hệt; không có máu cổng (PD-448) | VM | High | L1 | S |
| TC-102-K-4 | AC-102-1-7 | chế độ khác: 1 bé ngã; đội 3 cùng ngã | VM: sim | Một mình vẫn đặt lại màn, đội vẫn đặt lại đội, giờ nằm như cũ: luật Giữ Cổng không lọt sang | VM | High | L1 | S |
| TC-102-K-5 | AC-102-1-7 | bản lưu tạo ở mốc: vàng, cấp, danh hiệu, lượt mê cung dở | VM: nạp ở bản mới; lưu; nạp lại ở mốc | Không mất trường nào; lượt dở chơi tiếp được; bản cũ không lỗi khi gặp danh hiệu mới | VM | High | L1 | R |
| TC-102-K-6 | AC-102-1-7 | mốc và bản mới: kết quả ván mê cung, ván cốt truyện cùng kịch bản | VM: so thưởng, bản lưu | Bằng nhau | VM | High | L1 | R |
| TC-102-K-7 | AC-102-1-7 | phòng 1–3 bé chế độ cũ, cờ tắt | VM: ghi tin mạng tạo, vào, bắt đầu, vào giữa, đổi chủ, kết quả; so mốc | 0 byte khác (bỏ giờ, mã ngẫu nhiên); `PROTOCOL_VERSION` không đổi | VM | High | L3 | N |
| TC-102-K-8 | AC-102-1-7 | relay mới + 3 máy `v0.9.6` | VM: so tin relay với relay mốc | Giống từng byte | VM | High | L2 | N |
| TC-102-K-9 | AC-102-1-7 | e2e tổ đội có sẵn (`lan_party`, `internet_party`, `party_keep`, `party_respawn`, `party_leader`, `party_presence`) | ES: chạy ở mốc và bản mới cùng máy | Số Pass bằng nhau, 0 ca mới đỏ | ES | High | L4 | N, U |
| TC-102-K-10 | AC-102-1-7 | HUD, màn kết quả, bảng dừng của 📜 và 🌀; 667×375, 932×430 | TB: ảnh đóng băng khung so mốc | 0 điểm ảnh khác ngoài vùng hoạt ảnh; không thấy thanh cổng, chấm đợt, ▶ | TB | High | L4 | U |

## 11. Câu hỏi (đã đóng; còn mở: H-63 của Harry)

| Mã | Hỏi | Đóng bằng | TC |
|---|---|---|---|
| Q-1 | Bé nằm 8 s hay 12 s? | PD-924: 8 s mọi cỡ đội, đỡ 1,5 s | TC-102-5-7-1, 5-7-2, 5-8-1 |
| Q-2 | Trần quái đánh cổng, bắn xa có tính? | PD-925: 6, bắn xa tính chung | TC-102-3-2-1, 3-2-2 |
| Q-3 | Khách rời hẳn giữa ván? | PD-926 (AC-102-7-10) | TC-102-7-1-3, 7-1-4 |
| Q-4 | Một mình mất mạng quá lâu? | PD-927: quá 150 s ván kết thúc, về Làng, không «thua» | TC-102-7-6-1, 7-6-2 |
| Q-5 | Đang ngã, đang vắng lúc thắng? | PD-928: ngã có, vắng không | TC-102-6-1-2, 6-1-3, 6-3-1, 7-9-1 |
| Q-6 | Vàng thưởng có nhân +%? | PD-929: không | TC-102-6-1-1, 6-4-1, 6-4-2 |
| Q-7 | Bé còn nằm lúc chuẩn bị? | PD-929: dậy theo giờ; chưa dậy chưa được tính | TC-102-4-2-5 |
| Q-8 | Một mình đang ⏸ thì bạn vào? | PD-929: thành đội, ván chạy lại | TC-102-8-2-2 |
| Q-9 | Quái kẹt đường? | PD-930 (AC-102-4-10) | TC-102-4-5-2 |

**AC khó kiểm:** 102-2-5, 2-9, 6-4 («không quá dễ», vàng/phút: chỉ đo được bằng bot, số chưa đo); 102-1-2, 9-1 (soát bằng mắt); 102-7-5 (phải cắt chủ đúng bước, cần móc máy giả). AC-102-7-6: Ben chưa xác nhận mã kết thúc ván sau 150 s; chưa có thì TC-102-7-6-2 ghi TBD.

## 12. Chia lô chạy


| Lô | Số TC | High | Medium | Low | Cần | TC |
|---|---|---|---|---|---|---|
| L1 · đơn vị (sim, dữ liệu, soát) | 50 | 46 | 4 | 0 | worktree mã; từng tệp, `--maxWorkers=2`; golden `--maxWorkers=1` | TC-102-2-4-1, TC-102-2-4-2, TC-102-2-5-1, TC-102-2-6-1, TC-102-2-7-1, TC-102-2-8-3, TC-102-2-9-1, TC-102-2-9-2, TC-102-3-2-1, TC-102-3-2-2, TC-102-3-4-1, TC-102-3-5-1, TC-102-4-2-1, TC-102-4-2-2, TC-102-4-2-4, TC-102-4-2-5, TC-102-4-3-2, TC-102-4-4-1, TC-102-4-5-1, TC-102-4-5-2, TC-102-4-6-1, TC-102-4-7-1, TC-102-4-8-1, TC-102-4-9-1, TC-102-5-1-1, TC-102-5-2-1, TC-102-5-3-1, TC-102-5-5-1, TC-102-5-6-1, TC-102-5-7-1, TC-102-5-7-2, TC-102-5-8-1, TC-102-5-9-1, TC-102-5-9-2, TC-102-6-1-1, TC-102-6-2-1, TC-102-6-3-1, TC-102-6-4-1, TC-102-6-4-2, TC-102-6-5-1, TC-102-6-6-1, TC-102-7-9-1, TC-102-8-4-2, TC-102-9-2-1, TC-102-K-1, TC-102-K-2, TC-102-K-3, TC-102-K-4, TC-102-K-5, TC-102-K-6 |
| L2 · relay + sim | 2 | 2 | 0 | 0 | như L1; relay trong tiến trình, đồng hồ giả | TC-102-2-8-2, TC-102-K-8 |
| L3 · nhiều máy giả | 8 | 8 | 0 | 0 | như L1; `src/party/testkit.ts`, `src/net/fake.ts` | TC-102-6-1-3, TC-102-7-1-2, TC-102-7-1-3, TC-102-7-4-1, TC-102-7-5-1, TC-102-7-5-2, TC-102-7-7-1, TC-102-K-7 |
| L4 · trình duyệt | 51 | 40 | 10 | 1 | tới 6 trang; PW_PORT riêng, `--workers=1`, relay `ws://localhost`; bản `v0.9.6` cho ca hai bản | TC-102-1-1-1, TC-102-1-2-1, TC-102-1-3-1, TC-102-1-4-1, TC-102-1-5-1, TC-102-1-6-1, TC-102-1-7-1, TC-102-2-1-1, TC-102-2-1-2, TC-102-2-2-1, TC-102-2-3-1, TC-102-2-8-1, TC-102-3-1-1, TC-102-3-3-1, TC-102-3-6-1, TC-102-3-6-2, TC-102-3-6-3, TC-102-4-1-1, TC-102-4-2-3, TC-102-4-3-1, TC-102-4-4-2, TC-102-4-9-2, TC-102-5-1-2, TC-102-5-2-2, TC-102-5-4-1, TC-102-5-4-2, TC-102-6-1-2, TC-102-6-6-2, TC-102-7-1-1, TC-102-7-1-4, TC-102-7-2-1, TC-102-7-3-1, TC-102-7-4-2, TC-102-7-6-1, TC-102-7-6-2, TC-102-7-7-2, TC-102-7-7-3, TC-102-7-8-1, TC-102-8-1-1, TC-102-8-2-1, TC-102-8-2-2, TC-102-8-3-1, TC-102-8-4-1, TC-102-8-5-1, TC-102-8-6-1, TC-102-9-2-2, TC-102-9-3-1, TC-102-9-4-1, TC-102-9-5-1, TC-102-K-9, TC-102-K-10 |
| L5 · máy thật | 2 | 0 | 2 | 0 | điện thoại thật; Tester + người cầm máy | TC-102-9-1-1, TC-102-9-4-2 |
| **Tổng** | **113** | **96** | **16** | **1** | | |

Thứ tự: L1 → L2 → L3 → L4 → L5. Lô quá 40 ca thì tách theo US khi giao. Ca TC-102-K-* chạy lại sau **mỗi** thẻ đụng `world.ts`, `session.ts`, `core.mjs`.

## 13. Ma trận AC ↔ TC (68 / 68, AC chưa phủ: 0)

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
| AC-102-2-9 | 2 | L1 | TC-102-2-9-1, TC-102-2-9-2 |
| AC-102-3-1 | 1 | L4 | TC-102-3-1-1 |
| AC-102-3-2 | 2 | L1 | TC-102-3-2-1, TC-102-3-2-2 |
| AC-102-3-3 | 1 | L4 | TC-102-3-3-1 |
| AC-102-3-4 | 1 | L1 | TC-102-3-4-1 |
| AC-102-3-5 | 1 | L1 | TC-102-3-5-1 |
| AC-102-3-6 | 3 | L4 | TC-102-3-6-1, TC-102-3-6-2, TC-102-3-6-3 |
| AC-102-4-1 | 1 | L4 | TC-102-4-1-1 |
| AC-102-4-2 | 5 | L1, L4 | TC-102-4-2-1, TC-102-4-2-2, TC-102-4-2-3, TC-102-4-2-4, TC-102-4-2-5 |
| AC-102-4-3 | 2 | L1, L4 | TC-102-4-3-1, TC-102-4-3-2 |
| AC-102-4-4 | 2 | L1, L4 | TC-102-4-4-1, TC-102-4-4-2 |
| AC-102-4-5 | 1 | L1 | TC-102-4-5-1 |
| AC-102-4-6 | 1 | L1 | TC-102-4-6-1 |
| AC-102-4-7 | 1 | L1 | TC-102-4-7-1 |
| AC-102-4-8 | 1 | L1 | TC-102-4-8-1 |
| AC-102-4-9 | 2 | L1, L4 | TC-102-4-9-1, TC-102-4-9-2 |
| AC-102-4-10 | 1 | L1 | TC-102-4-5-2 |
| AC-102-5-1 | 2 | L1, L4 | TC-102-5-1-1, TC-102-5-1-2 |
| AC-102-5-2 | 2 | L1, L4 | TC-102-5-2-1, TC-102-5-2-2 |
| AC-102-5-3 | 1 | L1 | TC-102-5-3-1 |
| AC-102-5-4 | 2 | L4 | TC-102-5-4-1, TC-102-5-4-2 |
| AC-102-5-5 | 1 | L1 | TC-102-5-5-1 |
| AC-102-5-6 | 1 | L1 | TC-102-5-6-1 |
| AC-102-5-7 | 2 | L1 | TC-102-5-7-1, TC-102-5-7-2 |
| AC-102-5-8 | 1 | L1 | TC-102-5-8-1 |
| AC-102-5-9 | 2 | L1 | TC-102-5-9-1, TC-102-5-9-2 |
| AC-102-6-1 | 3 | L1, L3, L4 | TC-102-6-1-1, TC-102-6-1-3, TC-102-6-1-2 |
| AC-102-6-2 | 1 | L1 | TC-102-6-2-1 |
| AC-102-6-3 | 1 | L1 | TC-102-6-3-1 |
| AC-102-6-4 | 2 | L1 | TC-102-6-4-1, TC-102-6-4-2 |
| AC-102-6-5 | 1 | L1 | TC-102-6-5-1 |
| AC-102-6-6 | 2 | L1, L4 | TC-102-6-6-1, TC-102-6-6-2 |
| AC-102-7-1 | 2 | L3, L4 | TC-102-7-1-1, TC-102-7-1-2 |
| AC-102-7-2 | 1 | L4 | TC-102-7-2-1 |
| AC-102-7-3 | 1 | L4 | TC-102-7-3-1 |
| AC-102-7-4 | 2 | L3, L4 | TC-102-7-4-1, TC-102-7-4-2 |
| AC-102-7-5 | 2 | L3 | TC-102-7-5-1, TC-102-7-5-2 |
| AC-102-7-6 | 2 | L4 | TC-102-7-6-1, TC-102-7-6-2 |
| AC-102-7-7 | 3 | L3, L4 | TC-102-7-7-1, TC-102-7-7-2, TC-102-7-7-3 |
| AC-102-7-8 | 1 | L4 | TC-102-7-8-1 |
| AC-102-7-9 | 1 | L1 | TC-102-7-9-1 |
| AC-102-7-10 | 2 | L3, L4 | TC-102-7-1-3, TC-102-7-1-4 |
| AC-102-8-1 | 1 | L4 | TC-102-8-1-1 |
| AC-102-8-2 | 2 | L4 | TC-102-8-2-1, TC-102-8-2-2 |
| AC-102-8-3 | 1 | L4 | TC-102-8-3-1 |
| AC-102-8-4 | 2 | L1, L4 | TC-102-8-4-1, TC-102-8-4-2 |
| AC-102-8-5 | 1 | L4 | TC-102-8-5-1 |
| AC-102-8-6 | 1 | L4 | TC-102-8-6-1 |
| AC-102-9-1 | 1 | L5 | TC-102-9-1-1 |
| AC-102-9-2 | 2 | L1, L4 | TC-102-9-2-1, TC-102-9-2-2 |
| AC-102-9-3 | 1 | L4 | TC-102-9-3-1 |
| AC-102-9-4 | 2 | L4, L5 | TC-102-9-4-1, TC-102-9-4-2 |
| AC-102-9-5 | 1 | L4 | TC-102-9-5-1 |

## 14. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess,collections
us=subprocess.check_output(['git','show','fdda1381:Docs/product/US-102-GIU-CONG.md'],text=True)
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
