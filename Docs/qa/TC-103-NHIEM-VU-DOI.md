# TC · 1.0.3 nhiệm vụ đội (Xe Mỏ, huy hiệu vai, ba vùng) · AC-103M, 103H, 103N
Phiên bản: v1.09 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-268 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `7dd76732`: `US-103-XE-MO.md` v1.01, `US-103-HUY-HIEU-VAI.md` v1.01, `US-103-NHIEM-VU-DOI-3-VUNG.md` v1.01, `TECH-103-NHIEM-VU-DOI.md` v1.00, `PO-DECISIONS.md` (PD-1066..1097). Mẫu: `TC-102-GIU-CONG.md` @ `a4fbd582`. Ca `TC-103M-1-6-*`, `TC-103N-1-6-*` (v1.01) theo `@ 0ba38d21`: `US-103-XE-MO.md` v1.02, `US-103-NHIEM-VU-DOI-3-VUNG.md` v1.02, PD-1100, 1109.

123 TC · ưu tiên High 100 / Medium 21 / Low 2 · cách: VS 13, VM 42, ES 52, TB 16 · tầng: L1 28, L2 25, L3 9, L4 61 · AC 103: 80 / 80, thêm 4 AC của US-102 (PD-1192)

## 0. Quy ước

- **Cách:** `VS` = bài có sẵn hoặc lệnh đo · `VM` = bài vitest máy tự chạy cần viết / mở rộng (thường do thẻ Dev trong cột «Thẻ chờ») · `ES` = e2e Playwright theo TECH-103 / thẻ 265 · `TB` = trình duyệt làm theo bước (viết kịch bản khi chạy) · `MT` = tay hoặc máy thật.
- **Tầng:** L1 đơn vị (máy tự chạy) · L2 relay + sim (máy tự chạy) · L3 nhiều máy giả (máy tự chạy) · L4 trình duyệt · L5 tay / máy thật.
- **Thẻ chờ:** N1..N15 theo `TECH-103-NHIEM-VU-DOI.md` v1.00; `265` = huy hiệu vai (Hank, `feat/103-role-badge` @ `2e475972`); `#15`, `#17`, `S98-xx` chưa có thẻ Dev. Thẻ chưa gộp thì ca ghi TBD.
- **Máy cũ:** `v0.9.6` (không có `coop`) và bản 1.0.2 thật (có `coop`, thiếu `q…`). Relay chỉ `ws://localhost`, ID thử.
- **Trạng thái chạy:** Pass / Pass* / Fail / Blocked / UT / TBD (TBD kèm người và lý do). Chưa chạy ca nào.
- **Phải đạt trước khi bật cờ `coop`:** mọi ca `TC-103B-*` (lỗi N2, N3, nghi vấn 256) và TC-103M-3-7-*.

## 1. Xe Mỏ Hộ Tống (AC-103M)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103M-1-1-1 | AC-103M-1-1 | cờ coop bật, bé đã mở Mỏ; 667×375 (`&sa=0,59,21,59`) và 932×430 | TB: mở bảng nhiệm vụ Mỏ, đo thẻ | Đúng 1 thẻ «Xe Mỏ Hộ Tống»: hình xe trước, chữ sau, ô 🎁 không số; nút ≥ 44 px; không cuộn dọc; 0 lỗi console | TB | High | L4 | N7, N14 |
| TC-103M-1-2-1 | AC-103M-1-2 | 2 máy đủ cờ; đội trưởng đã mở Rừng + Mỏ | ES `coop_pick_103`: tạo phòng, chạm thẻ nhiệm vụ đội, chọn nút Mỏ rồi Rừng rồi Mỏ; khách chạm nút | Hàng nút hình vùng chỉ có Rừng, Mỏ; thẻ đổi thành Xe Mỏ trên cả 2 máy ≤ 2 s; chạm của khách không đổi gì; không cuộn dọc ở 2 cỡ; 🚀 vào đúng mã màn `s=coop_mine` trên cả 2 máy | ES | High | L4 | N4 |
| TC-103M-1-3-1 | AC-103M-1-3 | **GỘP → K-5-1-1 + K-5-1-9 (M4-103 v1.04, không chạy riêng).** đội trưởng chưa mở Mỏ, khách đã mở | TB: chạm thẻ nhiệm vụ đội | 0 nút Mỏ, 0 chữ «sắp có», 0 nút mờ; khách không kéo được vùng Mỏ vào phòng | TB | High | L4 | N4 |
| TC-103M-1-4-1 | AC-103M-1-4 | khách cấp 1, chưa mở Mỏ; đội trưởng chọn Xe Mỏ | ES: chơi tới xong; đọc bản lưu khách trước / sau | Khách vào được, làm được vai, nhận EXP + vàng nhiệm vụ đúng 1 lần; vùng Mỏ vẫn khoá ở bản lưu khách | ES | High | L4 | N14 |
| TC-103M-1-5-1 | FC-103M-1-5 | cờ coop tắt | VS golden + bitparity; ES: mở bảng nhiệm vụ Mỏ, tạo phòng, chơi 1 nhiệm vụ Mỏ cũ | Xe Mỏ hiện KHOÁ (dòng bảng nhiệm vụ L9 và nút vùng trong phòng), bấm không vào ván (PD-1146, 1162); nhiệm vụ cũ chạy tới kết quả; golden 0 bit đổi | VS | High | L1 | N5 |
| TC-103M-1-6-1 | AC-103M-1-6 | cờ coop bật; đội trưởng đã mở Rừng + Mỏ, chọn Xe Mỏ ở sảnh; bật tiếng; 667×375 (`&sa=0,59,21,59`) và 932×430 | ES: chạm ba hình, đóng; chạm 🔊; ghi thứ tự tiếng và chụp | Màn phóng to đúng ba hình cách chơi của Xe Mỏ (không phải hình Hai Đèn), không thẻ to; in «Xe Mỏ Hộ Tống» và «Bạn mở đường ray, bạn canh đường, rồi cùng đưa xe đi!»; đọc tên trước, câu sau; không cuộn dọc ở 667×375 và 932×430; 0 lỗi console | ES | High | L4 | N4, N6, N12, N14 |
| TC-103M-1-6-2 | AC-103M-1-6 | như TC-103M-1-6-1 nhưng tắt tiếng | TB: chạm ba hình và 🔊 | Không có tiếng; tên và câu giới thiệu vẫn in đủ, đọc được ở 667×375; 0 lỗi console | TB | Medium | L4 | N4, N6, N12 |
| TC-103M-1-6-3 | AC-103M-1-6 | đội trưởng đã mở Rừng + Mỏ; có ảnh màn phóng to «Hai Đèn» của bản trước thay đổi | TB: chọn Rừng, mở màn phóng to; chọn Mỏ, mở; chọn lại Rừng, mở; so ảnh | «Hai Đèn» giữ hình, tên, câu, tiếng như cũ; không còn hình / câu của Xe Mỏ sau khi đổi về Rừng | TB | Medium | L4 | N4, N6 |
| TC-103M-2-1-1 | AC-103M-2-1 | 2 bé, Xe Mỏ | VM `coopMine`: đọc vai theo ghế; ghế 2 chạm 2 ghi ray, ghế 1 chạm 2 mốc canh, rồi đúng vai làm | Ghế 1 = 🚩, ghế 2 = 👀; chạm sai vai: trạng thái và đếm không đổi; đúng vai: 2/2 và 2/2 | VM | High | L1 | N5 |
| TC-103M-2-1-2 | AC-103M-2-1 | 2 máy; lặp với giảm chuyển động | ES: ghế 2 chạm ghi ray; quan sát cả 2 máy | Vật rung nhẹ chỉ trên máy bé chạm; giảm chuyển động: 0 rung; không gửi trạng thái đổi | ES | Medium | L4 | N8, N14 |
| TC-103M-2-2-1 | AC-103M-2-2 | 2 bé, s1 xong 2/2, s2 mới 1/2 | ES: cả 2 đứng cạnh xe 10 s | Xe đứng yên; khung mục tiêu chỉ còn dòng s2 đang mở (và không có dòng s3) | ES | High | L4 | N14 |
| TC-103M-2-3-1 | AC-103M-2-3 | s1, s2 xong; khoảng cách bé–xe 1, 2, 5, 9, 10 ô | VM: đặt bé từng khoảng, bước sim; cho quái đánh vào xe | 2–9 ô: xe đi; >9 ô và không ai trong khoảng: xe chờ; xe không mất máu, không quay về ga trước (biên 1 ô: ghi đúng hành vi mã đang có) | VM | High | L1 | N5 |
| TC-103M-2-4-1 | AC-103M-2-4 | 1, 2, 3, 6 bé; xe tới ga 1, 2 | VM: đếm quái phục từng ga; đánh hết bằng đòn thường | Quái phục có theo `ambush` của s3 (số đọc ở `coopQuests.json`); đòn thường hạ được; không đồng hồ; không chặn xe vĩnh viễn | VM | High | L1 | N5 |
| TC-103M-2-5-1 | AC-103M-2-5 | 1 bé, mở từ bảng nhiệm vụ, không phòng | VM `solo` + ES một máy chơi hết | Một bé gạt được 2 ghi ray, 2 mốc canh lần lượt; xe qua 3 ga; có màn thắng sau khi ra cổng; không bạn máy | VM | High | L1 | N5, N14 |
| TC-103M-2-6-1 | AC-103M-2-6 | 3 bé | VM: đọc vai 3 ghế; VM: ghế 3 gạt ghi ray | Ghế 1, 3 = 🚩; ghế 2 = 👀; 0 màn chọn vai; bé nào cũng có dấu vai | VM | High | L1 | N5 |
| TC-103M-2-7-1 | AC-103M-2-7 | 4, 5, 6 bé | VM: dựng ván 3 cỡ; chơi hết | Cả đội cùng vào (không bé chờ); vai xen kẽ 🚩👀 theo ghế; 2 ghi, 2 mốc, 3 ga không đổi; chơi xong được | VM | High | L1 | N4, N5 |
| TC-103M-2-8-1 | AC-103M-2-8 | ghi 2/2, mốc 1/2, xe ở ga 2; 1 bé ngã, rồi cả đội ngã | VM: đỡ / hồi sinh | Ghi, mốc, ga đã xong giữ nguyên; xe giữ chỗ; không «thua» | VM | High | L1 | N5 |
| TC-103M-2-9-1 | AC-103M-2-9 | 667×375 (`&sa=0,59,21,59`), 932×430; 6 bé, HUD đội đầy, đang hộ tống | ES chụp ảnh + đo khung | Dấu vai, khung mục tiêu, xe không đè cần điều khiển và 3 nút chiêu; không cuộn dọc; hai vai khác hình (không chỉ khác màu) | ES | High | L4 | N6, N14 |
| TC-103M-2-10-1 | AC-103M-2-10 | giảm chuyển động bật | TB: gạt ghi, qua ga, xong; quay video ngắn | 0 nhấp nháy, 0 rung màn; ghi / mốc đã bật đổi hình và nhận ra được | TB | Medium | L4 | N6 |
| TC-103M-3-1-1 | AC-103M-3-1 | 2 bé; bạn vắng ≥ 5 s lúc (a) s1, s2 dở, (b) đang hộ tống, (c) xe vừa tới ga cuối; lần lượt vắng ghế 1 rồi ghế 2 | VM ma trận 3 × 2; ES ca (a) cắt mạng thật | Bước vai dở hạ về một người, làm được hết; xe không kẹt; 6/6 ca xong; không đếm ngược | VM | High | L2 | N5, N14 |
| TC-103M-3-2-1 | AC-103M-3-2 | 2 bé; bạn vắng 3 s rồi nối lại | VM: ghế còn lại chạm vật của vai bạn ở giây 3 | Không làm thay được; nối lại thì vai không đổi | VM | High | L2 | N5 |
| TC-103M-3-3-1 | AC-103M-3-3 | bạn vắng 7 s (bước đã hạ một người) và 149 s, rồi nối lại | ES: cắt mạng, mở lại | Đúng ghế cũ; bước đã hạ giữ dạng một người; bước chưa mở khoá chia vai theo số ghế lúc mở | ES | High | L4 | N14 |
| TC-103M-3-4-1 | AC-103M-3-4 | bé mới, và bé quá 150 s, vào giữa ván 2/3 bé khi xe ở ga 2 | ES `coop_mine_103`: mời vào | Đứng chỗ an toàn; thấy ghi, mốc, xe đúng tiến độ; nhận vai theo ghế cho bước chưa hạ | ES | High | L4 | N14 |
| TC-103M-3-5-1 | AC-103M-3-5 | 3 bé; đội trưởng (a) bấm 🏠 rời, (b) tắt mạng > 15 s, giữa lúc hộ tống | VM + ES: chuyển chủ, chơi tiếp tới xong | Tiến độ, vị trí xe, dạng một người giữ nguyên; màn không đặt lại; mỗi máy nhận thưởng 1 lần; 0 lỗi console | ES | High | L4 | N2, N14 |
| TC-103M-3-6-1 | AC-103M-3-6 | bé tải lại trang lúc hộ tống, mở lại trong 150 s | ES: tải lại trang, bấm vào lại đội, trở lại đúng ván | Đúng ghế, đúng tiến độ; vàng và đồ không mất | ES | High | L4 | N14 |
| TC-103M-3-7-1 | AC-103M-3-7 | đội trưởng chọn Xe Mỏ; khách là (a) `v0.9.6`, (b) bản 1.0.2 thật (có coop, thiếu qmine) | ES hai bản: xem nút và dòng bé; chạm 🚀 | 🚀 mờ 🔒, dòng bé đó 🔒🔄, 0 tin `start`; 0 lỗi console ở cả 2 máy; đổi sang Rừng: (b) 🚀 sáng lại | ES | High | L4 | N1, N14 |
| TC-103M-3-7-2 | AC-103M-3-7 | ván Xe Mỏ đang chơi; máy (a) 0.9.6, (b) 1.0.2, (c) bản mới `?coop=0` xin vào | VM `coopDoors` + ES ca (b) | Không vào được, thấy 🔒🔄; ván đang chơi không đổi (số ghế, tiến độ); 0 lỗi console | VM | High | L2 | N1 |
| TC-103M-3-7-3 | AC-103M-3-7 | sau thắng Xe Mỏ, bạn thiếu trò trong phòng 2 bé và 3 bé | VM + ES: bấm ▶ / 🔁 | Bé thiếu cờ đứng ngoài và ở lại chờ; 2 bé đủ cờ vẫn chơi; còn 1 bé đủ cờ: báo 🔒🔄, nút không im | ES | High | L4 | N1, N13 |
| TC-103M-3-7-4 | AC-103M-3-7 | bé thiếu cờ nối lại đúng lúc đang đếm 3-2-1 | VM `coopRoom`: rejoin trong lúc đếm | Bé đó không vào nhóm, lượt đếm không huỷ, không đổi sang mê cung thường | VM | High | L2 | N1 |
| TC-103M-3-8-1 | AC-103M-3-8 | phòng Xe Mỏ đang chơi; ghế 2 máy cũ đang chờ, ghế 3 đang trong ván; đội trưởng rời | VS relay: đọc ai làm đội trưởng; lặp khi chỉ còn máy cũ | Ghế 3 nhận; máy cũ chỉ nhận khi không còn ai trong ván; ván không đổi | VM | High | L2 | N1 |
| TC-103M-4-1-1 | AC-103M-4-1 | bé chưa xong Xe Mỏ; 1, 2, 3, 6 bé; cấp thấp / cao; 1 bé đứng xa xe | VM `coopReward` | Mỗi máy nhận đúng EXP + vàng = hợp đồng Trung bình Mỏ theo cấp bé đó (kẹp dải vùng), đúng 1 lần; không đổi theo khoảng cách, vai, số bé | VM | High | L2 | N3 |
| TC-103M-4-2-1 | AC-103M-4-2 | bé đã nhận | VM + ES: chơi lại; tải lại ở màn thắng; mở 2 tab cùng ID; đổi chủ sau khi xong | Không thêm EXP / vàng lần nào; màn thắng vẫn hiện | ES | High | L4 | N3, N14 |
| TC-103M-4-3-1 | AC-103M-4-3 | đứt mạng đúng lúc xong (trang còn mở, ván còn chạy), nối lại ở giây 5 và giây 149 | ES: cắt socket khách ngay trước bước cuối, cho chủ làm nốt, mở lại | Khách nhận thưởng đúng 1 lần, bản lưu có `story:coop_mine` | ES | High | L4 | N3 |
| TC-103M-4-4-1 | AC-103M-4-4 | (a) bé rời hẳn trước khi xong; (b) bé vào sau khi đã xong | VM | Cả hai không nhận thưởng lượt đó; không cờ `story:coop_mine`; lượt sau xong thì nhận đủ | VM | High | L2 | N3 |
| TC-103M-4-5-1 | AC-103M-4-5 | bé xong Xe Mỏ lần đầu, rồi lần hai | VM `coopTitle` + TB: mở Bộ sưu tập, đọc chỉ số | Có đúng 1 «Người Dẫn Xe»; Tấn công và chỉ số không đổi; nhiệm vụ vẫn chơi lại được | VM | Medium | L1 | N7 |

## 2. Huy hiệu vai (AC-103H)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103H-1-1-1 | AC-103H-1-1 | 2 bé, Hai Đèn và Xe Mỏ | ES `role_badge_103`: chơi tới màn thắng | 2 ô, mỗi ô chân dung + màu, số ghế + huy hiệu + chữ; bé của máy có viền sáng | ES | High | L4 | 265, N15 |
| TC-103H-1-2-1 | AC-103H-1-2 | mọi nhiệm vụ đội × 2..6 bé | VS `roleBadge.test.ts` | Mỗi ghế đúng 1 huy hiệu = vai đầu theo thứ tự bước; bé nhiều vai vẫn 1 | VS | High | L1 | 265 |
| TC-103H-1-3-1 | AC-103H-1-3 | 3 bé | ES: màn thắng | 3 ô; 2 bé cùng vai cùng hình, vẫn 2 ô riêng | ES | High | L4 | 265 |
| TC-103H-1-4-1 | AC-103H-1-4 | 4, 5, 6 bé; 667×375 (chừa dưới 21 px), 932×430 | ES ảnh từng cỡ | Đủ 4–6 ô trong 1–2 hàng; huy hiệu ≥ 44 px; không cuộn dọc; nút tiếp tục thấy và bấm được | ES | High | L4 | 265, N15 |
| TC-103H-1-5-1 | AC-103H-1-5 | 1 bé làm nhiệm vụ đội | VS + ES | 0 hàng huy hiệu, 0 ô trống / khoá, 0 chữ rủ bạn; thưởng như không có huy hiệu | VS | High | L1 | 265 |
| TC-103H-1-6-1 | AC-103H-1-6 | bé không chạm vật nào cả ván | VS `roleBadge.test.ts` | Vẫn có huy hiệu vai được giao | VS | Medium | L1 | 265 |
| TC-103H-1-7-1 | AC-103H-1-7 | màn thắng 6 bé | VS quét + MT soát ảnh | 0 điểm, 0 thứ hạng, 0 «MVP», «thua», «nhất»; ô cùng cỡ, thứ tự theo số ghế | VS | High | L1 | 265 |
| TC-103H-1-8-1 | AC-103H-1-8 | giảm chuyển động | ES | Huy hiệu hiện thẳng, không bay, không nhấp nháy | ES | Medium | L4 | 265 |
| TC-103H-1-9-1 | AC-103H-1-9 | chạm huy hiệu của mình, của bạn; lặp khi tắt tiếng | ES: ghi lời đọc | Đọc đúng tên 1 trong 4 vai, 1 lần mỗi chạm; tắt tiếng: không đọc, chữ vẫn có | ES | Medium | L4 | 265 |
| TC-103H-2-1-1 | AC-103H-2-1 | 2 bé, một bé vắng ≥ 5 s, bạn làm nốt | VS `roleBadge.test.ts` | Bé còn lại vẫn có huy hiệu vai đầu của mình | VS | High | L1 | 265 |
| TC-103H-2-2-1 | AC-103H-2-2 | bạn nối lại trong 150 s, (a) trước lúc xong | VS `roleBadgeNet.test.ts` | Bé nối lại thấy huy hiệu vai lúc đầu; bạn khác thấy ô của bé đó | VS | High | L3 | 265 |
| TC-103H-2-2-2 | AC-103H-2-2 | (b) nối lại đúng sau lúc xong | ES: cắt mạng ngay trước bước cuối, mở lại, ra cổng | Bé nối lại có màn thắng kèm ô huy hiệu của mình (nửa này cắt được theo US mục 7: nếu cắt phải ghi) | ES | Medium | L4 | N3, N15 |
| TC-103H-2-3-1 | AC-103H-2-3 | 3 bé, 1 bé rời hẳn trước khi xong | VS `roleBadgeNet.test.ts` | Không ô của bé rời; 2 bé còn lại giữ nguyên vai | VS | High | L3 | 265 |
| TC-103H-2-4-1 | AC-103H-2-4 | bé vào giữa ván; ghế dùng lại sau khi bạn cũ rời | VS `roleBadge.test.ts` | Bé mới có huy hiệu theo vai đầu của ghế lúc vào; không lấy huy hiệu bé cũ; bé khác không đổi | VS | High | L1 | 265 |
| TC-103H-2-5-1 | AC-103H-2-5 | ván bắt đầu 1 bé, bạn vào giữa, xong khi 2 bé | VS + ES | Cả 2 có huy hiệu; bé đầu lấy vai đầu trong danh sách vai | VS | High | L1 | 265 |
| TC-103H-2-6-1 | AC-103H-2-6 | đổi đội trưởng (a) giữa ván, (b) đúng lúc thắng | VS `roleBadgeNet` (a); ES (b) | Huy hiệu mỗi ghế như trước khi đổi chủ; 2 máy giống nhau; nhánh (b) nếu đội trưởng mất sóng (PD-1192): trong hạn giữ chỗ 150 s bạn «⏳ Chờ đội trưởng…», 🚪 bấm được; ≤ 170 s thì bạn đang nối ở chỗ nhỏ nhất lên đội trưởng và có nút đi tiếp (xem B-7-1..7-5) | ES | High | L4 | 265, N15 |
| TC-103H-2-7-1 | AC-103H-2-7 | tải lại trang ở màn thắng | TB: reload | Không lỗi console; thưởng không đổi (không bắt buộc hiện lại huy hiệu) | TB | Low | L4 | 265 |
| TC-103H-2-8-1 | AC-103H-2-8 | (a) đội trưởng mới + khách 1.0.2; (b) ngược lại; Hai Đèn | ES hai bản: chơi xong | Máy có huy hiệu hiện đủ ô; máy cũ thấy màn thắng cũ; 0 lỗi; không ai bị chặn vào ván vì huy hiệu | ES | High | L4 | 265, N15 |
| TC-103H-3-1-1 | AC-103H-3-1 | 2 bé; chụp bản lưu trước / sau | VS `roleBadge.test.ts` + TB so bản lưu | Chỉ số, Chiến lực, túi, vàng, EXP, cờ lưu không đổi vì huy hiệu; 0 khoá mới về huy hiệu | VS | High | L1 | 265 |
| TC-103H-3-2-1 | AC-103H-3-2 | chơi lại nhiệm vụ đã xong | ES | Huy hiệu vẫn hiện; EXP / vàng không thêm | ES | Medium | L4 | 265 |
| TC-103H-3-3-1 | FC-103H-3-3 | màn thắng + gói tin | VS quét + TB nghe cổng relay | 0 bảng xếp hạng; không gửi huy hiệu hay dữ liệu cá nhân ra ngoài phòng | VS | High | L1 | 265 |

## 3. Ba vùng: Cầu Gãy, Tường Đổi Chỗ, Gương Nhật Nguyệt (AC-103N)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103N-1-1-1 | AC-103N-1-1 | cờ coop bật; đã mở Đầm, Thành Cổ, Lâu Đài | ES `coop_zones_103`: mở 3 bảng vùng | Mỗi vùng đúng 1 thẻ đội: hình trước, tên sau, 🎁 không số, ≥ 44 px | ES | High | L4 | N7, N15 |
| TC-103N-1-2-1 | AC-103N-1-2 | 2 máy; đội trưởng đã mở 5 vùng, rồi chỉ 3 vùng; 667×375, 932×430 | ES: đổi lần lượt từng vùng | Tối đa 5 nút hình đúng vùng đã mở; khách thấy đúng lựa chọn mỗi lần, không đổi được; không cuộn dọc | ES | High | L4 | N4, N15 |
| TC-103N-1-3-1 | AC-103N-1-3 | khách cấp 1 chưa mở vùng; cả 3 vùng | ES: chơi xong Cầu Gãy; VM 2 vùng còn lại | Khách vào, làm được, nhận thưởng; vùng không mở khoá cho khách | ES | High | L4 | N15 |
| TC-103N-1-4-1 | AC-103N-1-4 | 1 bé, không phòng, 3 nhiệm vụ | ES: mở từ bảng nhiệm vụ | Vào được cả 3 mà không cần phòng | ES | High | L4 | N7, N15 |
| TC-103N-1-5-1 | FC-103N-1-5 | cờ coop tắt | VS golden + TB: bảng, tạo phòng, nhiệm vụ cũ | 3 nhiệm vụ hiện KHOÁ (L9 và nút vùng), bấm không vào ván (PD-1146, 1162); golden 0 bit đổi | VS | High | L1 | N9 |
| TC-103N-1-6-1 | AC-103N-1-6 | cờ coop bật; đội trưởng đã mở vùng, chọn «Cầu Gãy» ở sảnh; bật tiếng; 667×375 (`&sa=0,59,21,59`) và 932×430 | ES: đổi từ nhiệm vụ khác sang nhiệm vụ này; chạm ba hình, đóng; chạm 🔊; ghi thứ tự tiếng và chụp | Đúng ba hình cách chơi của «Cầu Gãy» (không lẫn hình nhiệm vụ vừa chọn trước), không thẻ to; in «Cầu Gãy» và «Bạn thắp đèn, bạn giữ chốt cầu, rồi cùng đóng cổng quái.»; đọc tên trước, câu sau; không cuộn dọc ở 667×375 và 932×430; 0 lỗi console | ES | High | L4 | N4, N6, N12, N15 |
| TC-103N-1-6-2 | AC-103N-1-6 | cờ coop bật; đội trưởng đã mở vùng, chọn «Tường Đổi Chỗ» ở sảnh; bật tiếng; 667×375 (`&sa=0,59,21,59`) và 932×430 | ES: đổi từ nhiệm vụ khác sang nhiệm vụ này; chạm ba hình, đóng; chạm 🔊; ghi thứ tự tiếng và chụp | Đúng ba hình cách chơi của «Tường Đổi Chỗ» (không lẫn hình nhiệm vụ vừa chọn trước), không thẻ to; in «Tường Đổi Chỗ» và «Cùng giữ tường đứng yên. Bạn giữ then, bạn dẫn đường.»; đọc tên trước, câu sau; không cuộn dọc ở 667×375 và 932×430; 0 lỗi console | ES | High | L4 | N4, N6, N12, N15 |
| TC-103N-1-6-3 | AC-103N-1-6 | cờ coop bật; đội trưởng đã mở vùng, chọn «Gương Nhật Nguyệt» ở sảnh; bật tiếng; 667×375 (`&sa=0,59,21,59`) và 932×430 | ES: đổi từ nhiệm vụ khác sang nhiệm vụ này; chạm ba hình, đóng; chạm 🔊; ghi thứ tự tiếng và chụp | Đúng ba hình cách chơi của «Gương Nhật Nguyệt» (không lẫn hình nhiệm vụ vừa chọn trước), không thẻ to; in «Gương Nhật Nguyệt» và «Xoay gương, thắp đèn, rồi hai bạn cùng gạt một lúc!»; đọc tên trước, câu sau; không cuộn dọc ở 667×375 và 932×430; 0 lỗi console | ES | High | L4 | N4, N6, N12, N15 |
| TC-103N-1-6-4 | AC-103N-1-6 | tắt tiếng; lần lượt ba nhiệm vụ | TB: mỗi nhiệm vụ chạm ba hình và 🔊 | Không có tiếng; cả 3 vẫn in đúng tên và câu giới thiệu của mình; 0 lỗi console | TB | Medium | L4 | N4, N6, N12 |
| TC-103N-2-1-1 | AC-103N-2-1 | 2 bé × 3 nhiệm vụ | VM `coopSwamp`, `coopCitadel`, `coopCastle` | Ghế 1 = vai bước `role` đầu (Đầm: 💡; Thành: ✋; Lâu: 💡), ghế 2 = vai sau (👀; 🚩; ✋); chạm sai vai không đổi; bước khác ai cũng làm | VM | High | L1 | N10, N11 |
| TC-103N-2-2-1 | AC-103N-2-2 | Cầu Gãy 2 bé, làm 3 bước theo 3 thứ tự khác nhau | ES: 1 thứ tự; VM: 3 thứ tự | Xong ở mọi thứ tự; cổng quái còn mở thì còn sinh quái, đóng thì ngừng; cầu liền khi đủ 3 bước | ES | High | L4 | N10, N15 |
| TC-103N-2-3-1 | AC-103N-2-3 | Tường Đổi Chỗ, neo 0, 1, 2 | VM: đếm tường đổi quanh neo; chạm mốc phòng trước khi đủ 2 neo | Tường quanh neo đã bật đứng yên như nhiệm vụ cốt truyện; mốc phòng chỉ dùng được sau 2 neo | VM | High | L1 | N10 |
| TC-103N-2-4-1 | AC-103N-2-4 | Gương: xoay quá đích, đủ đèn, then | ES: xoay quá rồi xoay tiếp tới đúng | Đích gương có ký hiệu (không chỉ màu); xoay tiếp tới đúng được, không phạt; đủ s1–s3 thì 2 đĩa mở | ES | High | L4 | N11, N15 |
| TC-103N-2-5-1 | AC-103N-2-5 | s4 mở, 2 bé; hai lần gạt cách 0, 1.4, 1.5, 1.6 s; một bé gạt 2 đĩa liên tiếp | VM `coopCastle` | Hai bé khác nhau ≤ 1,5 s: xong; > 1,5 s: gạt lại, không phạt, không đồng hồ; 1 bé gạt 2 đĩa: không tính | VM | High | L1 | N11 |
| TC-103N-2-6-1 | AC-103N-2-6 | 1 bé × 3 nhiệm vụ | VM `solo` + ES một máy Gương | Dùng được mọi vật; 2 đĩa gạt lần lượt; Tường và Gương xong được; không bạn máy | VM | High | L1 | N10, N11, N15 |
| TC-103N-2-7-1 | AC-103N-2-7 | 3 bé × 3 nhiệm vụ | VM | Ghế 1, 3 = vai đầu; ghế 2 = vai sau; 0 màn chọn vai | VM | High | L1 | N10, N11 |
| TC-103N-2-8-1 | AC-103N-2-8 | 4, 5, 6 bé × 3 nhiệm vụ | VM | Vai xen kẽ theo ghế; số vật như US mục 2; đĩa Gương cần 2 bé bất kỳ, không cần cả đội; chơi xong được | VM | High | L1 | N10, N11 |
| TC-103N-2-9-1 | AC-103N-2-9 | 1 bé ngã, cả đội ngã, khi đã có đèn / gương / neo bật | VM | Đỡ / hồi sinh theo luật sẵn; vật đã bật, gương đúng giữ nguyên; không «thua» | VM | High | L1 | N10, N11 |
| TC-103N-2-10-1 | AC-103N-2-10 | 667×375 (chừa 21 px), 932×430; giảm chuyển động; Gương 4 dòng mục tiêu, 6 bé | ES chụp ảnh | Khung 4 dòng không đè cần, nút chiêu; không cuộn dọc; trạng thái nhận bằng hình; 0 nhấp nháy | ES | High | L4 | N6, N15 |
| TC-103N-2-11-1 | AC-103N-2-11 | 2 máy, mọi số bé | ES: máy A bật 1 vật, đọc khung mục tiêu máy B; VM 3, 6 bé | Mọi máy thấy cùng tiến độ trong ≤ 2 s | ES | High | L4 | N15 |
| TC-103N-3-1-1 | AC-103N-3-1 | 2 bé; bạn vắng ≥ 5 s ở từng bước của từng nhiệm vụ (Đầm 3, Thành 3, Lâu 4 bước) × ghế vắng | VM ma trận bước × rớt (20 ca) | Bước `role` / `together` dở hạ một người; 20/20 xong được; 0 kẹt | VM | High | L2 | N10, N11 |
| TC-103N-3-2-1 | AC-103N-3-2 | s4 mở, 3 bé, 1 bé vắng | VM `coopCastle` | Vẫn cần 2 bé khác nhau cùng gạt; 1 bé gạt 2 đĩa không xong | VM | High | L2 | N11 |
| TC-103N-3-3-1 | AC-103N-3-3 | nối lại ở giây 7 và 149 (bước đã hạ một người) | ES: cắt mạng, mở lại | Đúng ghế, đúng tiến độ; bước đã hạ giữ nguyên dạng | ES | High | L4 | N15 |
| TC-103N-3-4-1 | AC-103N-3-4 | bé mới vào giữa ván khi đã có đèn, gương, neo; tường đã neo | ES: mời vào; so màn 2 máy | Máy vào sau thấy đúng đèn, nấc gương, neo; tường đã neo đứng yên trên máy đó; vai theo ghế | ES | High | L4 | N15 |
| TC-103N-3-5-1 | AC-103N-3-5 | đội trưởng rời / tắt mạng > 15 s khi (a) gương dở, (b) vừa gạt 1 đĩa | VM + ES | Tiến độ, nấc gương, dạng một người giữ; lần gạt dở bị bỏ, gạt lại được; không thưởng 2 lần; 0 lỗi console | ES | High | L4 | N2, N11, N15 |
| TC-103N-3-6-1 | AC-103N-3-6 | tải lại trang giữa ván, về trong 150 s | ES | Như TC-103N-3-3-1 | ES | High | L4 | N15 |
| TC-103N-3-7-1 | AC-103N-3-7 | phòng đang chọn Cầu Gãy / Tường / Gương; khách 1.0.2, 0.9.6, bản mới `?coop=0` | VM `coopDoors` 3 × 3; ES một ca 1.0.2 | Trước ván 🚀 mờ 🔒 + 🔒🔄; giữa ván không vào, ván không đổi; 0 lỗi console; đội trưởng rời: bé này xếp sau mọi bé trong ván | VM | High | L2 | N1, N13, N15 |
| TC-103N-3-7-2 | AC-103N-3-7 | bản dựng chỉ có 1 trong 3 nhiệm vụ mới (vd thiếu `qcastle`) trong cùng phòng | VM `coopDoors`: ghép bảng cờ thiếu 1 | Chỉ đúng vùng thiếu cờ bị 🔒; 2 vùng kia chơi được | VM | Medium | L2 | N1 |
| TC-103N-4-1-1 | AC-103N-4-1 | 3 nhiệm vụ × 1, 2, 3, 6 bé, chưa xong | VM `coopReward` 12 ca | EXP + vàng hợp đồng Trung bình vùng theo cấp bé, đúng 1 lần mỗi nhiệm vụ; không theo khoảng cách, vai, số bé | VM | High | L2 | N3 |
| TC-103N-4-2-1 | AC-103N-4-2 | đã nhận | VM + ES: chơi lại, tải lại ở màn thắng, 2 tab, đổi chủ | Không nhận thêm | ES | High | L4 | N3, N15 |
| TC-103N-4-3-1 | AC-103N-4-3 | đứt đúng lúc xong, nối lại trong 150 s | ES: Cầu Gãy và Gương (bước cuối là `together`) | Nhận đúng 1 lần | ES | High | L4 | N3, N15 |
| TC-103N-4-4-1 | AC-103N-4-4 | rời hẳn trước khi xong; vào sau khi xong | VM | Không nhận; lần đầu còn cho lượt sau | VM | High | L2 | N3 |
| TC-103N-4-5-1 | AC-103N-4-5 | ≥ 2 bé, 3 nhiệm vụ | ES: màn thắng | Huy hiệu vai đúng theo bước `role` của nhiệm vụ đó (không lẫn bảng Hai Đèn) | ES | High | L4 | 265, N15 |
| TC-103N-4-6-1 | FC-103N-4-6 | mọi chữ, thoại của 3 nhiệm vụ | VS quét `coopQuests.test.ts`, `story.test.ts` | Thoại chỉ là câu ở US mục 3 (gồm N5); nhãn đúng mục 2; 0 chữ giữ chỗ | VM | Medium | L1 | N9 |
| TC-103N-4-7-1 | AC-103N-4-7 | xong lần đầu từng nhiệm vụ (kể cả Hai Đèn), xong lại | VM `coopTitle` + TB Bộ sưu tập | Đúng 4 danh hiệu «Người Thắp Hai Đèn», «Người Nối Cầu», «Người Neo Tường», «Người Xoay Gương», mỗi cái 1 lần, chỉ số không đổi | VM | Medium | L1 | N7 |

## 4. Lỗi có sẵn (N2, N3), «đứt mạng đúng lúc xong» và nghi vấn 256

Các ca `TC-103B-2-*` (N2: đổi đội trưởng quên bạn đang vắng), `TC-103B-3-*` (N3: nối lại đúng lúc xong mất thưởng) phải **đỏ trên mã trước sửa** rồi xanh sau sửa. Mốc đỏ Ben đã chạy: `f7ecec5b` + `515fc3a4`.

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103B-2-1 | AC-103M-3-5 | LỖI N2 · Hai Đèn và Xe Mỏ, phòng 3 bé; bạn vắng 3 s rồi đội trưởng rớt | VM `coopRehost` + chạy thật: bạn còn lại (chủ mới) chạm vật vai của bé vắng sau 5 s | Chờ thêm tối đa 5 s rồi bước hạ một người, làm xong được. Trên mã `f7ecec5b` kẹt 0/3 sau 150 s (Ben đã chạy): ca này phải đỏ trước khi sửa | VM | High | L2 | N2 |
| TC-103B-2-5 | AC-103M-3-5 | PD-1189 · phòng 2 bé, Hai Đèn đang chơi; bạn rớt, rồi đội trưởng rớt khi bạn còn vắng | ES 2 máy: bạn nối lại | phòng đã đóng: bạn thấy «😴 Đội nghỉ rồi», về Làng, KHÔNG có thưởng ván đó; tiến độ và đồ có từ trước còn nguyên; không treo, không lỗi | ES | High | L3 | K-354 |
| TC-103B-2-6 | AC-103M-3-5 | PD-1189 · như trên với một nhiệm vụ đội mới (Xe Mỏ) | ES 2 máy: bạn nối lại | như ca 2-5: «😴 Đội nghỉ rồi», về Làng, không thưởng | ES | High | L3 | K-354 |
| TC-103B-7-1 | AC-102-5-14 | PD-1192 · bảng thắng Giữ Cổng, phòng 2 bé | ES: cắt mạng đội trưởng (không bấm rời); đo tới ≥ 170 s, không dừng ở 150 s | trong 150 s: «⏳ Chờ đội trưởng…», không có nút đi tiếp, 🚪 «Rời đội» bấm được; ≤ 170 s từ lúc mất sóng: bạn đang nối ở chỗ nhỏ nhất lên đội trưởng, trong 2 s hết ⏳, nút đi tiếp (▶ / 🔁) bấm được và 🏡 «Về làng»; 0 lỗi console; không còn bạn nào đang nối thì là ca 2-5 (PD-1189); bấm đi tiếp vào được ván mới | ES | High | L3 | IN-57 |
| TC-103B-7-2 | AC-102-5-14 | PD-1192 · bảng thắng Mê cung tự do, phòng 2 bé và 3 bé; đội trưởng mất sóng (không bấm rời) | ES: cắt mạng đội trưởng; một máy bạn thử bấm 🚪 ở giây ~60; đo tới ≥ 170 s | trong 150 s: «⏳ Chờ đội trưởng…», không có nút đi tiếp, 🚪 bấm được (về Làng, giữ thưởng ván vừa thắng); ≤ 170 s: bạn đang nối ở chỗ nhỏ nhất lên đội trưởng, trong 2 s hết ⏳, có nút đi tiếp; bạn khác vẫn ⏳; 0 lỗi console | ES | High | L3 | IN-57 |
| TC-103B-7-3 | AC-102-5-15 | PD-1192 · bảng thắng Mê cung tự do, phòng 2 và 3 bé; đội trưởng nối lại | ES: đội trưởng nối lại trước 150 s rồi bấm đi tiếp | vẫn là đội trưởng (cùng luật AC-102-5-15); bạn đang chờ vào ván mới cùng; không bé nào nhận thưởng ván cũ lần hai | ES | High | L3 | IN-57 |
| TC-103B-7-4 | AC-102D-5-11 | PD-1192 · bảng thắng Giữ Đèn, phòng 2 bé và 3 bé | ES: cắt mạng đội trưởng (không bấm rời); đo tới ≥ 170 s, không dừng ở 150 s | trong 150 s: «⏳ Chờ đội trưởng…», không có nút đi tiếp, 🚪 «Rời đội» bấm được; ≤ 170 s từ lúc mất sóng: bạn đang nối ở chỗ nhỏ nhất lên đội trưởng, trong 2 s hết ⏳, nút đi tiếp (▶ / 🔁) bấm được và 🏡 «Về làng»; 0 lỗi console; không còn bạn nào đang nối thì là ca 2-5 (PD-1189) | ES | High | L3 | IN-57 |
| TC-103B-7-5 | AC-102D-5-12 | PD-1192 · như 7-4 | ES: đội trưởng nối lại trước 150 s rồi bấm đi tiếp | vẫn là đội trưởng; bạn chờ vào ván mới cùng; không nhận thưởng lần hai | ES | High | L3 | IN-57 |
| TC-103B-2-2 | AC-103M-3-5 | LỖI N2 · đối chứng: bạn vắng 7 s trước khi đội trưởng rớt; và vắng < 5 s rồi nối lại | VM `coopRehost` | 7 s: không kẹt, không hồi vai khi chủ đổi; nối lại < 5 s: vai trả đúng, chủ mới không làm thay | VM | High | L2 | N2 |
| TC-103B-2-3 | AC-103N-3-5 | LỖI N2 · Gương: s4 mở, bạn vắng 3 s, đội trưởng rớt, bé còn 1 mình | VM `coopCastle` / `coopRehost` | Bé còn lại gạt 2 đĩa lần lượt được sau ≤ 5 s; dấu gạt dở `p0..p5` đã xoá | VM | High | L2 | N2, N11 |
| TC-103B-2-4 | AC-103M-3-1 | LỖI N2 · chuỗi sự cố ngẫu nhiên: rớt, nối lại, đổi chủ chồng nhau trong 10 s, 50 hạt, 2–4 bé | VM (theo TECH mục 6: bài theo chuỗi) | 0 hạt nào kẹt bước vai hoặc mất tiến độ; mỗi bé còn lại đều xong được | VM | High | L2 | N2, N3 |
| TC-103B-3-1 | AC-103M-4-3 | LỖI N3 · đứt mạng đúng lúc xong, trang còn mở, ván còn chạy | VM `coopReward`: bỏ hàng đợi tin khi nối lại | Máy khách thấy đủ bước từ ảnh ván và nhận thưởng 1 lần (mã `f7ecec5b`: không nhận, ca phải đỏ trước khi sửa) | VM | High | L2 | N3 |
| TC-103B-3-2 | AC-103M-4-3 | LỖI N3 · tải lại trang đúng lúc xong, ván còn chạy, ghế có từ lúc dựng màn | ES `coop_mine_103` | Phiên khôi phục nhận thưởng 1 lần | ES | High | L4 | N3, N14 |
| TC-103B-3-3 | AC-103M-4-3 | LỖI N3 · bé đứt, đội ra cổng và đóng ván, bé về sau (< 150 s) | VM + ES: kiểm tin `end` gửi bù | `end` mang dấu «nhiệm vụ đã xong», bé nhận 1 lần; nếu đội ra cổng khi CHƯA xong nhiệm vụ thì không nhận | ES | High | L4 | N3 |
| TC-103B-3-4 | AC-103M-4-2 | LỖI N3 · nhận trùng: cả ảnh ván và `end` gửi bù đều tới | VM `coopReward` | Khoá `story:<id>` chặn, đúng 1 lần | VM | High | L2 | N3 |
| TC-103B-3-5 | AC-103M-4-4 | LỖI N3 · giới hạn đã biết: bé vào giữa ván rồi tải lại đúng lúc xong | bé vào giữa ván, tải lại đúng lúc xong; bấm «Xong» ở thoại kết truyện; lượt sau: ĐỘI TRƯỞNG bấm 🔁 ngay trên bảng thắng (đội đủ cờ bấm «Về làng» là cả đội vào Làng chung, không về phòng chờ, K-251227-223) | Không nhận lượt đó (TECH 3.5); lượt 🔁 đó xong thì nhận đủ. Đây là đúng, không ghi lỗi | TB | Low | L4 | N3 |
| TC-103B-3-6 | AC-103N-4-3 | LỖI N3 · bản cũ nhận `end` có thêm dấu mới | VM: máy 1.0.2 xử lý `end` có trường lạ | Bỏ qua dấu, không lỗi | VM | Medium | L2 | N3 |
| TC-103B-6-1 | AC-103M-3-7 | NGHI VẤN 256 · Chơi tiếp / 🔁 Hai Đèn với bạn thiếu cờ coop (lỗi đã xác nhận) | VM `coopDoors`: buildNextStart với máy thiếu cờ | Bạn thiếu cờ đứng ngoài; không có ván 0/1, 0/3 không xong được; một mình còn lại: báo 🔒🔄 | VM | High | L2 | N1 |
| TC-103B-6-2 | AC-103M-3-7 | NGHI VẤN 256 · vào giữa Hai Đèn bằng máy thiếu cờ (mời, ↩ Về đội) | VM `coopDoors` | Bị chặn; ván không đổi số ghế; đội trưởng không bao giờ rơi vào máy thiếu cờ khi còn bé khác | VM | High | L2 | N1 |

## 5. Ma trận nhiệm vụ đội

Ca áp cho Xe Mỏ; ba vùng lặp bằng `TC-103N-3-*` và bài `coopDoors` (cùng một bảng cờ). Mã ca bỏ «TC-103».

### 5.1 Cửa vào ván × số bé

| Cửa vào ván | 1 bé | 2 bé | 3 bé | 4–6 bé |
|---|---|---|---|---|
| 🚀 ở sảnh | X-S-1 | M-1-2-1 | X-S-3, M-2-6-1 | X-S-6, M-2-7-1 |
| Mở từ bảng nhiệm vụ (một mình) | M-2-5-1, N-1-4-1, N-2-6-1 | N/A: bảng nhiệm vụ mở ván một bé | N/A: như cột 2 | N/A: như cột 2 |
| Nối lại lúc đang đếm 3-2-1 | N/A: đếm cần ≥ 2 bé | X-C-2 | X-C-2 | X-C-2 |
| Mời, ↩ Về đội, vào giữa ván | X-V-2, H-2-5-1 | M-3-4-1 | M-3-4-1, X-V-2 | X-V-2, N-3-4-1 |
| ▶ / 🔁 sau thắng | M-4-2-1 | X-R-2, M-3-7-3 | X-R-2, M-3-7-3 | X-R-2 |

### 5.2 Cửa vào ván × tình huống

| Cửa vào ván | Rớt mạng | Đổi đội trưởng | Tải lại | Máy bản cũ | Máy thiếu cờ |
|---|---|---|---|---|---|
| 🚀 ở sảnh | X-S-D | X-S-H | X-S-R | M-3-7-1, N-3-7-1 | M-3-7-1, N-3-7-2 |
| Mở từ bảng nhiệm vụ (một mình) | N/A: ván một bé không qua relay | N/A: không có đội | X-B-R | N/A: máy cũ không có thẻ mới | M-1-5-1, N-1-5-1 |
| Nối lại lúc đang đếm 3-2-1 | X-C-2, M-3-7-4 | X-C-H | X-C-R | M-3-7-4 | M-3-7-4 |
| Mời, ↩ Về đội, vào giữa ván | M-3-3-1, N-3-3-1, B-3-2 | M-3-5-1, B-2-1, N-3-5-1 | M-3-6-1, N-3-6-1 | M-3-7-2, B-6-2 | M-3-7-2, B-6-2 |
| ▶ / 🔁 sau thắng | M-4-3-1, B-3-1, B-3-3 | X-R-H, M-3-8-1 | M-4-2-1 | M-3-7-3, X-R-H | M-3-7-3, B-6-1 |

0 ô trống.

### 5.3 Ca thêm cho ma trận

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103X-S-1 | AC-103M-1-2 | 🚀 phòng 1 bé, chọn nhiệm vụ đội | TB | 🚀 mờ 👤+ (nhiệm vụ đội cần bạn); một mình chơi từ bảng nhiệm vụ | TB | Medium | L4 | N4 |
| TC-103X-S-3 | AC-103M-2-6 | 🚀 phòng 3 trang, Xe Mỏ | ES: tạo phòng, 🚀 | 3 trang cùng vào, đúng 3 dấu vai, cùng mã màn | ES | High | L4 | N4, N14 |
| TC-103X-S-6 | AC-103M-2-7 | 🚀 phòng 4, 5, 6 trang (và 7: bé thứ 7), Xe Mỏ và Hai Đèn; mở với `?party=6` (trần phòng mặc định là 3) | TB: 🚀; đối chiếu bài M7 cũ của Hai Đèn | 4–6 trang cùng vào, 0 bé chờ; bé thứ 7 không vào (trần phòng); Hai Đèn cũng nhận 6 (Q-2) | TB | High | L4 | N4 |
| TC-103X-S-D | AC-103M-3-7 | bạn rớt ở sảnh rồi đội trưởng bấm 🚀, và bạn nối lại sau đó | TB | Không đứng ở đếm; phòng chỉ còn 1 bé đang nối thì 🚀 mờ 👤+; bạn nối lại thấy đúng vùng đã chọn | TB | Medium | L4 | N1, N4 |
| TC-103X-S-H | AC-103M-1-3 | đội trưởng chọn Mỏ rồi rời sảnh; đội trưởng mới chưa mở Mỏ | TB | Thẻ về vùng đội trưởng mới đã mở (Rừng); khách thấy cùng thẻ; 0 nút Mỏ; 0 lỗi console | TB | High | L4 | N4 |
| TC-103X-S-R | AC-103M-1-2 | đội trưởng và khách tải lại trang ở sảnh khi đang chọn Mỏ | TB | Về đúng phòng; đội trưởng và khách cùng thẻ, không lệch nhau | TB | Medium | L4 | N4 |
| TC-103X-B-R | AC-103M-2-5 | 1 bé chơi Xe Mỏ từ bảng nhiệm vụ, tải lại trang giữa chừng | TB | Không lỗi; vàng / đồ không mất; chơi lại được; chưa xong thì chưa nhận thưởng | TB | Medium | L4 | N5 |
| TC-103X-C-2 | AC-103M-3-3 | bạn đủ cờ rớt rồi nối lại đúng lúc đếm 3-2-1; phòng 2, 3, 6 bé (6 bé: `?party=6`) | VM `coopRoom` | Phòng 3, 6 bé: lượt đếm không huỷ, bé nối lại vào cùng nhóm, đúng ghế và vai. Phòng 2 bé còn 1: đếm BỊ HUỶ (luật đang có, `planCount` / `hostGroup`), bạn về lại thì đội trưởng bấm 🚀 lần nữa và vào được (K-354) | VM | High | L2 | N1 |
| TC-103X-C-H | AC-103M-3-5 | đội trưởng rớt đúng lúc đang đếm Xe Mỏ | VM + TB | Đếm huỷ hoặc chủ mới đếm tiếp (ghi hành vi thật), không bao giờ vào mê cung thường; 0 lỗi console | TB | Medium | L4 | N1, N2 |
| TC-103X-C-R | AC-103M-3-6 | bé tải lại đúng lúc đang đếm | TB | Vào đúng ván đội cùng nhóm hoặc chờ; không tự đổi trò | TB | Medium | L4 | N1 |
| TC-103X-V-2 | AC-103M-3-4 | ván đội đang 1 bé nối (bạn đã rời), bạn mới vào giữa; ván 3 bé thêm bé thứ 4, 5, 6 | VM + TB | Bé vào nhận vai theo ghế cho bước chưa hạ; đội 4–6 đều có vai | VM | High | L2 | N5, N2 |
| TC-103X-R-2 | AC-103M-4-2 | ▶ / 🔁 sau thắng Xe Mỏ: 2, 3, 6 bé đủ cờ | ES: 🔁 | Cả đội vào ván mới, vai chia lại theo ghế; không nhận thêm thưởng lần đầu; huy hiệu hiện lại khi xong | ES | High | L4 | N13, 265 |
| TC-103X-R-H | AC-103M-3-8 | đội trưởng rời ở màn thắng trước khi ai bấm 🔁; phòng có máy cũ | VM relay + TB | Bé đủ cờ nhận chủ; nếu máy cũ thành chủ thì 🔁 không kéo cả đội vào ván không thể xong | VM | High | L2 | N1 |

## 6. Câu hỏi cho Mia (kèm mặc định; không câu nào chặn viết ca)

| # | Câu | Mặc định ca đang viết | Ca |
|---|---|---|---|
| Q-1 | Máy `v0.9.6` (không có `coop`) trong phòng đang chọn Xe Mỏ: PD-897 ẩn thẻ và về trò trước, AC-103M-3-7 đòi giữ thẻ + 🔒. Theo bên nào? | Giữ thẻ + 🔒 cho 4 nhiệm vụ mới; Hai Đèn giữ PD-897 (như TECH-103 M1) | M-3-7-1, N-3-7-1 |
| Q-2 | Nâng trần 🔦 từ 3 lên 6 áp cả Hai Đèn (bài M7 «4 bé thì 1 bé chờ» phải đổi)? | Có | X-S-6 |
| Q-3 | US Xe Mỏ mục 2: bé nghe thoại mở đầu. Ván đội hiện không phát thoại mở đầu. Có phải làm thêm? | Giữ như nay: đội chỉ nghe thoại kết, một bé nghe cả hai; không ghi lỗi | M-2-5-1 |
| Q-4 | US ghi «xe tới ga cuối thì màn thắng»; mã: nhận thưởng, thoại, rồi ra cổng mới tới màn thắng. Chấp nhận? | Giữ như nay (giống Hai Đèn); thưởng tính lúc bước cuối xong | M-4-1-1, H-1-1-1 |

## 7. Ma trận AC ↔ TC (80 / 80, AC chưa phủ: 0)

| AC | Số TC | Tầng | TC |
|---|---|---|---|
| AC-103M-1-1 | 1 | L4 | TC-103M-1-1-1 |
| AC-103M-1-2 | 3 | L4 | TC-103M-1-2-1, TC-103X-S-1, TC-103X-S-R |
| AC-103M-1-3 | 2 | L4 | TC-103M-1-3-1, TC-103X-S-H |
| AC-103M-1-4 | 1 | L4 | TC-103M-1-4-1 |
| FC-103M-1-5 | 1 | L1 | TC-103M-1-5-1 |
| AC-103M-1-6 | 3 | L4 | TC-103M-1-6-1, TC-103M-1-6-2, TC-103M-1-6-3 |
| AC-103M-2-1 | 2 | L1, L4 | TC-103M-2-1-1, TC-103M-2-1-2 |
| AC-103M-2-2 | 1 | L4 | TC-103M-2-2-1 |
| AC-103M-2-3 | 1 | L1 | TC-103M-2-3-1 |
| AC-103M-2-4 | 1 | L1 | TC-103M-2-4-1 |
| AC-103M-2-5 | 2 | L1, L4 | TC-103M-2-5-1, TC-103X-B-R |
| AC-103M-2-6 | 2 | L1, L4 | TC-103M-2-6-1, TC-103X-S-3 |
| AC-103M-2-7 | 2 | L1, L4 | TC-103M-2-7-1, TC-103X-S-6 |
| AC-103M-2-8 | 1 | L1 | TC-103M-2-8-1 |
| AC-103M-2-9 | 1 | L4 | TC-103M-2-9-1 |
| AC-103M-2-10 | 1 | L4 | TC-103M-2-10-1 |
| AC-103M-3-1 | 2 | L2 | TC-103M-3-1-1, TC-103B-2-4 |
| AC-103M-3-2 | 1 | L2 | TC-103M-3-2-1 |
| AC-103M-3-3 | 2 | L2, L4 | TC-103M-3-3-1, TC-103X-C-2 |
| AC-103M-3-4 | 2 | L2, L4 | TC-103M-3-4-1, TC-103X-V-2 |
| AC-103M-3-5 | 6 | L2, L3, L4 | TC-103M-3-5-1, TC-103B-2-1, TC-103B-2-5, TC-103B-2-6, TC-103B-2-2, TC-103X-C-H |
| AC-102-5-14 | 2 | L3 | TC-103B-7-1, TC-103B-7-2 |
| AC-102-5-15 | 1 | L3 | TC-103B-7-3 |
| AC-102D-5-11 | 1 | L3 | TC-103B-7-4 |
| AC-102D-5-12 | 1 | L3 | TC-103B-7-5 |
| AC-103M-3-6 | 2 | L4 | TC-103M-3-6-1, TC-103X-C-R |
| AC-103M-3-7 | 7 | L2, L4 | TC-103M-3-7-1, TC-103M-3-7-2, TC-103M-3-7-3, TC-103M-3-7-4, TC-103B-6-1, TC-103B-6-2, TC-103X-S-D |
| AC-103M-3-8 | 2 | L2 | TC-103M-3-8-1, TC-103X-R-H |
| AC-103M-4-1 | 1 | L2 | TC-103M-4-1-1 |
| AC-103M-4-2 | 3 | L2, L4 | TC-103M-4-2-1, TC-103B-3-4, TC-103X-R-2 |
| AC-103M-4-3 | 4 | L2, L4 | TC-103M-4-3-1, TC-103B-3-1, TC-103B-3-2, TC-103B-3-3 |
| AC-103M-4-4 | 2 | L2, L4 | TC-103M-4-4-1, TC-103B-3-5 |
| AC-103M-4-5 | 1 | L1 | TC-103M-4-5-1 |
| AC-103H-1-1 | 1 | L4 | TC-103H-1-1-1 |
| AC-103H-1-2 | 1 | L1 | TC-103H-1-2-1 |
| AC-103H-1-3 | 1 | L4 | TC-103H-1-3-1 |
| AC-103H-1-4 | 1 | L4 | TC-103H-1-4-1 |
| AC-103H-1-5 | 1 | L1 | TC-103H-1-5-1 |
| AC-103H-1-6 | 1 | L1 | TC-103H-1-6-1 |
| AC-103H-1-7 | 1 | L1 | TC-103H-1-7-1 |
| AC-103H-1-8 | 1 | L4 | TC-103H-1-8-1 |
| AC-103H-1-9 | 1 | L4 | TC-103H-1-9-1 |
| AC-103H-2-1 | 1 | L1 | TC-103H-2-1-1 |
| AC-103H-2-2 | 2 | L3, L4 | TC-103H-2-2-1, TC-103H-2-2-2 |
| AC-103H-2-3 | 1 | L3 | TC-103H-2-3-1 |
| AC-103H-2-4 | 1 | L1 | TC-103H-2-4-1 |
| AC-103H-2-5 | 1 | L1 | TC-103H-2-5-1 |
| AC-103H-2-6 | 1 | L4 | TC-103H-2-6-1 |
| AC-103H-2-7 | 1 | L4 | TC-103H-2-7-1 |
| AC-103H-2-8 | 1 | L4 | TC-103H-2-8-1 |
| AC-103H-3-1 | 1 | L1 | TC-103H-3-1-1 |
| AC-103H-3-2 | 1 | L4 | TC-103H-3-2-1 |
| FC-103H-3-3 | 1 | L1 | TC-103H-3-3-1 |
| AC-103N-1-1 | 1 | L4 | TC-103N-1-1-1 |
| AC-103N-1-2 | 1 | L4 | TC-103N-1-2-1 |
| AC-103N-1-3 | 1 | L4 | TC-103N-1-3-1 |
| AC-103N-1-4 | 1 | L4 | TC-103N-1-4-1 |
| FC-103N-1-5 | 1 | L1 | TC-103N-1-5-1 |
| AC-103N-1-6 | 4 | L4 | TC-103N-1-6-1, TC-103N-1-6-2, TC-103N-1-6-3, TC-103N-1-6-4 |
| AC-103N-2-1 | 1 | L1 | TC-103N-2-1-1 |
| AC-103N-2-2 | 1 | L4 | TC-103N-2-2-1 |
| AC-103N-2-3 | 1 | L1 | TC-103N-2-3-1 |
| AC-103N-2-4 | 1 | L4 | TC-103N-2-4-1 |
| AC-103N-2-5 | 1 | L1 | TC-103N-2-5-1 |
| AC-103N-2-6 | 1 | L1 | TC-103N-2-6-1 |
| AC-103N-2-7 | 1 | L1 | TC-103N-2-7-1 |
| AC-103N-2-8 | 1 | L1 | TC-103N-2-8-1 |
| AC-103N-2-9 | 1 | L1 | TC-103N-2-9-1 |
| AC-103N-2-10 | 1 | L4 | TC-103N-2-10-1 |
| AC-103N-2-11 | 1 | L4 | TC-103N-2-11-1 |
| AC-103N-3-1 | 1 | L2 | TC-103N-3-1-1 |
| AC-103N-3-2 | 1 | L2 | TC-103N-3-2-1 |
| AC-103N-3-3 | 1 | L4 | TC-103N-3-3-1 |
| AC-103N-3-4 | 1 | L4 | TC-103N-3-4-1 |
| AC-103N-3-5 | 2 | L2, L4 | TC-103N-3-5-1, TC-103B-2-3 |
| AC-103N-3-6 | 1 | L4 | TC-103N-3-6-1 |
| AC-103N-3-7 | 2 | L2 | TC-103N-3-7-1, TC-103N-3-7-2 |
| AC-103N-4-1 | 1 | L2 | TC-103N-4-1-1 |
| AC-103N-4-2 | 1 | L4 | TC-103N-4-2-1 |
| AC-103N-4-3 | 2 | L2, L4 | TC-103N-4-3-1, TC-103B-3-6 |
| AC-103N-4-4 | 1 | L2 | TC-103N-4-4-1 |
| AC-103N-4-5 | 1 | L4 | TC-103N-4-5-1 |
| FC-103N-4-6 | 1 | L1 | TC-103N-4-6-1 |
| AC-103N-4-7 | 1 | L1 | TC-103N-4-7-1 |

## 8. Thẻ TECH-103 ↔ TC

| Thẻ | Số TC | TC (bỏ «TC-103») |
|---|---|---|
| N1 | 14 | M-3-7-1, M-3-7-2, M-3-7-3, M-3-7-4, M-3-8-1, N-3-7-1, N-3-7-2, B-6-1, B-6-2, X-S-D, X-C-2, X-C-H, X-C-R, X-R-H |
| N2 | 8 | M-3-5-1, N-3-5-1, B-2-1, B-2-2, B-2-3, B-2-4, X-C-H, X-V-2 |
| N3 | 16 | M-4-1-1, M-4-2-1, M-4-3-1, M-4-4-1, H-2-2-2, N-4-1-1, N-4-2-1, N-4-3-1, N-4-4-1, B-2-4, B-3-1, B-3-2, B-3-3, B-3-4, B-3-5, B-3-6 |
| N4 | 17 | M-1-2-1, M-1-3-1, M-2-7-1, N-1-2-1, X-S-1, X-S-3, X-S-6, X-S-D, X-S-H, X-S-R, M-1-6-1, M-1-6-2, M-1-6-3, N-1-6-1, N-1-6-2, N-1-6-3, N-1-6-4 |
| N5 | 12 | M-1-5-1, M-2-1-1, M-2-3-1, M-2-4-1, M-2-5-1, M-2-6-1, M-2-7-1, M-2-8-1, M-3-1-1, M-3-2-1, X-B-R, X-V-2 |
| N6 | 10 | M-2-9-1, M-2-10-1, N-2-10-1, M-1-6-1, M-1-6-2, M-1-6-3, N-1-6-1, N-1-6-2, N-1-6-3, N-1-6-4 |
| N7 | 5 | M-1-1-1, M-4-5-1, N-1-1-1, N-1-4-1, N-4-7-1 |
| N8 | 1 | M-2-1-2 |
| N9 | 2 | N-1-5-1, N-4-6-1 |
| N10 | 8 | N-2-1-1, N-2-2-1, N-2-3-1, N-2-6-1, N-2-7-1, N-2-8-1, N-2-9-1, N-3-1-1 |
| N11 | 11 | N-2-1-1, N-2-4-1, N-2-5-1, N-2-6-1, N-2-7-1, N-2-8-1, N-2-9-1, N-3-1-1, N-3-2-1, N-3-5-1, B-2-3 |
| N12 | 6 | M-1-6-1, M-1-6-2, N-1-6-1, N-1-6-2, N-1-6-3, N-1-6-4; giọng kiểm thêm bằng lệnh của thẻ, mục 6 của hai US |
| N13 | 3 | M-3-7-3, N-3-7-1, X-R-2 |
| N14 | 16 | M-1-1-1, M-1-4-1, M-2-1-2, M-2-2-1, M-2-5-1, M-2-9-1, M-3-1-1, M-3-3-1, M-3-4-1, M-3-5-1, M-3-6-1, M-3-7-1, M-4-2-1, B-3-2, X-S-3, M-1-6-1 |
| N15 | 25 | H-1-1-1, H-1-4-1, H-2-2-2, H-2-6-1, H-2-8-1, N-1-1-1, N-1-2-1, N-1-3-1, N-1-4-1, N-2-2-1, N-2-4-1, N-2-6-1, N-2-10-1, N-2-11-1, N-3-3-1, N-3-4-1, N-3-5-1, N-3-6-1, N-3-7-1, N-4-2-1, N-4-3-1, N-4-5-1, N-1-6-1, N-1-6-2, N-1-6-3 |
| 265 | 22 | H-1-1-1, H-1-2-1, H-1-3-1, H-1-4-1, H-1-5-1, H-1-6-1, H-1-7-1, H-1-8-1, H-1-9-1, H-2-1-1, H-2-2-1, H-2-3-1, H-2-4-1, H-2-5-1, H-2-6-1, H-2-7-1, H-2-8-1, H-3-1-1, H-3-2-1, H-3-3-1, N-4-5-1, X-R-2 |

## Lệnh đếm (chạy ở gốc repo)

```
grep -c '^| TC-103' Docs/qa/TC-103-NHIEM-VU-DOI.md
grep '^| TC-103' Docs/qa/TC-103-NHIEM-VU-DOI.md | awk -F'|' '{print $2}' | sort | uniq -d   # phải rỗng
```

## Lịch sử

- v1.00 · 2027-01-02 · (QC) June · bản đầu, thẻ K-260101-268: 109 ca, 78 AC, ma trận cửa vào ván, ca lỗi N2 / N3 / 256.
- v1.01 · 2027-01-02 · (QC) June · thẻ K-260101-282: +7 ca cho AC-103M-1-6 (3) và AC-103N-1-6 (4); 116 ca, 80 AC. Chưa chạy.
- v1.02 (2027-01-02, K-260101-341, June): 1 ca đánh dấu «GỘP →», chi tiết ở M4-103 mục 4.3.
- v1.03 (2027-01-02, K-260101-352, June): M-1-5-1, N-1-5-1: «không thấy» đổi thành hiện khoá (PD-1162).
- v1.04 (2027-01-02, K-260101-365, June): X-C-2 theo luật huỷ đếm khi phòng còn 1 bé; B-2-1 dùng phòng 3 bé; X-S-6 cần `?party=6` (K-354). Phòng 2 bé mà đội trưởng rớt khi bạn còn vắng thì phòng đóng: chờ Mia xác nhận.
- v1.05 (2027-01-02, K-260101-372, June): +2 ca phòng 2 bé đóng (PD-1189), +1 chỗ trống «chờ 379» (B-7-1); H-2-6-1 và K-2-2-3 cũng chờ 379.
- v1.06 (2027-01-02, K-260101-387, June): PD-1192: B-7-1 viết theo luật, +B-7-2..7-5 (AC-102-5-14/15, AC-102D-5-11/12), bỏ nhãn chờ thẻ 379; K-354 B-2-5/2-6 vào ma trận; 123 ca.
- v1.07 (2027-01-02, K-260101-434, June): B-3-5 theo K-251227-223 (Về làng đưa cả đội vào Làng).
- v1.08 (2027-01-02, K-260101-434, June): M-3-6-1 ghi rõ cách vào lại ván sau khi tải lại.
- v1.09 (2027-01-02, K-260101-443, June): theo CA-103-DOI-104: B-7-2, B-7-3 viết cho Mê cung tự do.
