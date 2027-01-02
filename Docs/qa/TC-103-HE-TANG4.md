# TC · 1.0.3 bật hệ, bật tầng 4, Phản Ứng Hệ (và khung học chéo) · AC-103E, 103T, 103R
Phiên bản: v1.04 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-268 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `7dd76732`: `US-103-BAT-HE.md` v1.01, `US-103-BAT-TANG-4.md` v1.01, `US-103-PHAN-UNG-HE.md` v1.01, `US-103-HOC-CHEO.md` v1.01 (chỉ khung), PD-1081..1094. TECH-103 **không** phủ ba mục này. Mẫu: `TC-102-GIU-CONG.md` @ `a4fbd582`. Ca `TC-103E-3-4-2..8` (v1.01) theo `@ 0ba38d21`: `US-103-BAT-HE.md` v1.02, `Docs/tech/TECH-103-HE.md` mục 3.3, PD-1107, 1113. Ca `TC-103E-3-4-1, 3-4-7, 3-4-8` (v1.02) theo `@ 344a2c67`: `US-103-BAT-HE.md` v1.03, PD-1133, 1134.

50 TC · ưu tiên High 37 / Medium 13 · cách: VS 9, VM 26, ES 10, TB 4, MT 1 · tầng: L1 24, L2 11, L4 14, L5 1 · AC 42 / 42

## 0. Quy ước

- **Cách:** `VS` = bài có sẵn hoặc lệnh đo · `VM` = bài vitest máy tự chạy cần viết / mở rộng (thường do thẻ Dev trong cột «Thẻ chờ») · `ES` = e2e Playwright theo TECH-103 / thẻ 265 · `TB` = trình duyệt làm theo bước (viết kịch bản khi chạy) · `MT` = tay hoặc máy thật.
- **Tầng:** L1 đơn vị (máy tự chạy) · L2 relay + sim (máy tự chạy) · L3 nhiều máy giả (máy tự chạy) · L4 trình duyệt · L5 tay / máy thật.
- **Thẻ chờ:** N1..N15 theo `TECH-103-NHIEM-VU-DOI.md` v1.00; `265` = huy hiệu vai (Hank, `feat/103-role-badge` @ `2e475972`); `#15`, `#17`, `S98-xx` chưa có thẻ Dev. Thẻ chưa gộp thì ca ghi TBD.
- **Máy cũ:** `v0.9.6` (không có `coop`) và bản 1.0.2 thật (có `coop`, thiếu `q…`). Relay chỉ `ws://localhost`, ID thử.
- **Trạng thái chạy:** Pass / Pass* / Fail / Blocked / UT / TBD (TBD kèm người và lý do). Chưa chạy ca nào.
- Thứ tự dựng và chạy: bật hệ (#15) → tầng 4 (nối số trước, đo cuối sau khi hệ bật, PD-1091) → Phản Ứng Hệ (sau #15, #35b, nền 4–6 bé #20, PD-1089).
- Số cân bằng TẠM: đọc bảng của bản đang kiểm, không chép; chưa đo thì không ghi Đạt.

## 1. Bật hệ (AC-103E)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103E-1-1-1 | AC-103E-1-1 | không tham số (mặc định 1.0.3) và `?he=0`; mê cung một mình và phòng 2 bé | VM app: dựng World cho mê cung, hợp đồng; với phòng 2 bé dựng cả khi đổi chủ phòng | mặc định `elements` TẮT ở mọi nơi, một mình và chơi chung, đổi chủ vẫn tắt; `?he=0` cũng tắt | VM | High | L1 | #15 |
| TC-103E-1-2-1 | AC-103E-1-2 | dữ liệu `combat.elements` | VM content | Đúng 2 vòng đúng thứ tự; không hệ nào nằm 2 vòng; `yduoc` ngoài vòng; khác vòng ×1 | VM | High | L1 | #15 |
| TC-103E-1-3-1 | AC-103E-1-3 | `enemies.json` | VM content: đối chiếu bảng US 3.1 | 22/22 quái có `element` đúng bảng | VM | High | L1 | #15 |
| TC-103E-1-4-1 | AC-103E-1-4 | mọi chiêu mốc 6 nghề, cả bản theo vũ khí | VM content | `element` = `line`; dòng `yduoc` không có; chiêu nhập môn không hệ | VM | High | L1 | #15 |
| TC-103E-1-5-1 | AC-103E-1-5 | 10 cặp mạnh, 10 cặp yếu × quái thường và tinh anh | VM bảng 40 ca | ×1,25 / ×0,8 đúng từng cặp; còn lại ×1 | VM | High | L1 | #15 |
| TC-103E-1-6-1 | AC-103E-1-6 | đòn thường, pet, đòn cỗ máy Lối, đòn lên trùm; bộ đồ có thưởng hệ | VM | Không khắc chế (×1); thưởng bộ đồ y như PD-652 | VM | High | L1 | #15 |
| TC-103E-1-7-1 | FC-103E-1-7 | cờ tắt | VS golden + bitparity `--maxWorkers=1`; `git diff --stat src/sim/golden` so nhánh gốc | Không đổi một bit; diff trống | VS | High | L1 | #15 |
| TC-103E-2-1-1 | AC-103E-2-1 | mỗi vùng 1 ván, 10 hệ, bản 2D và 3D, cả mô phỏng mù màu | ES ảnh; Dom soát | Vòng màu + hình hệ trên mọi quái; 10 hệ phân biệt được bằng hình khi bỏ màu | ES | High | L4 | #15 |
| TC-103E-2-2-1 | AC-103E-2-2 | 667×375, 932×430; chuột, phím, cảm ứng; nhắm quái hệ mạnh / yếu / không | ES: đọc nút K, L, Space | Hình hệ ở góc; ▲ viền sáng hoặc ▽ mờ theo quái đang nhắm của máy đó; 0 chữ, 0 số | ES | High | L4 | #15 |
| TC-103E-2-2-2 | AC-103E-2-2 | 2 máy nhắm 2 quái khác hệ | ES | Mỗi máy ▲ / ▽ theo hướng nhìn của bé cầm máy đó | ES | Medium | L4 | #15 |
| TC-103E-2-3-1 | AC-103E-2-3 | trúng mạnh, yếu; 5 đòn trong 300 ms; tắt tiếng | TB: ghi tiếng, chụp | Dấu tại quái + tiếng đúng loại; tối đa 1 tiếng mỗi 300 ms; tắt tiếng còn hình | TB | Medium | L4 | #15 |
| TC-103E-2-4-1 | AC-103E-2-4 | giảm chuyển động | TB | Dấu hiện tĩnh, không nảy, không nhấp nháy | TB | Medium | L4 | #15 |
| TC-103E-2-5-1 | AC-103E-2-5 | Cẩm nang, 2 cỡ | ES: mở mục hệ, chạm quái, chạm Y dược | Bánh xe 2 vòng, Y dược đứng ngoài; mỗi quái có hình hệ; đọc V2 / V3; không cuộn dọc | ES | Medium | L4 | #15 |
| TC-103E-2-6-1 | AC-103E-2-6 | hồ sơ chưa từng thấy ▲; rồi vào lại | ES | V1 phát đúng 1 lần cho hồ sơ; 0 hộp chặn, ván không dừng; tải lại không phát lại | ES | Medium | L4 | #15 |
| TC-103E-3-1-1 | AC-103E-3-1 | phòng 2, 3, 6 bé đủ cờ `he` | VS relay + ES 2 máy | Cả ván bật hệ; máu quái trừ như nhau trên mọi máy; mỗi máy vẽ ▲ / ▽ riêng | VM | High | L2 | #15 |
| TC-103E-3-2-1 | AC-103E-3-2 | 1 máy thiếu cờ (bản 1.0.2; `?he=0`), cả vai đội trưởng và khách | VM relay | Cả ván tắt hệ: không vòng, không ▲, sát thương ×1; ai cũng chơi; 0 lỗi | VM | High | L2 | #15 |
| TC-103E-3-3-1 | AC-103E-3-3 | ván đang bật hệ; máy 1.0.2 vào giữa | ES 2 bản | Ván giữ luật; máy cũ chơi được, không thấy dấu, không crash | ES | High | L4 | #15 |
| TC-103E-3-4-1 | AC-103E-3-4 | đổi đội trưởng giữa ván bật hệ; chủ mới là máy bản mới có mã hệ, cờ bật | VM `rehost`: đổi chủ, đánh một cặp mạnh và một cặp yếu trước và sau | Hệ giữ tới hết ván: ×1,25 / ×0,8 như trước, vòng và ▲ / ▽ còn, 0 lỗi (chủ mới không có mã hệ: xem TC-103E-3-4-2..4) | VM | High | L2 | #15 |
| TC-103E-3-4-2 | AC-103E-3-4 | CÓ HỆ → KHÔNG HỆ · ván mê cung bật hệ; đội trưởng A (bản mới), bé B bản mới, máy C bản 1.0.2 thật vào giữa ván (C là ghế nhỏ nhất trong ván sau A, để C nhận chủ) | ES 2 bản: đánh một cặp mạnh, ghi máu; A bấm 🏠 rời; C thành chủ; đánh lại cặp đó | Ván tiếp tục; mọi máy mất vòng chân quái và ▲ / ▽ ngay ảnh đầu của chủ mới; đòn về ×1 (cặp mạnh / yếu mất đúng số máu như đòn thường); phản ứng thôi nổ; máu quái, vị trí, tiến độ, đồ, thưởng giữ nguyên; không hộp báo, không bị đẩy khỏi ván, 0 lỗi console | ES | High | L4 | #15 (E2, E6) |
| TC-103E-3-4-3 | AC-103E-3-4 | CÓ HỆ → KHÔNG HỆ · ván mê cung bật hệ; đội trưởng A (bản mới), bé B bản mới, máy C bản 1.0.2 thật vào giữa ván (C là ghế nhỏ nhất trong ván sau A, để C nhận chủ); A mất mạng | ES 2 bản: tắt mạng A > 15 s cho C nhận chủ; đánh; A nối lại trong 150 s | Ván tiếp tục; mọi máy mất vòng chân quái và ▲ / ▽ ngay ảnh đầu của chủ mới; đòn về ×1 (cặp mạnh / yếu mất đúng số máu như đòn thường); phản ứng thôi nổ; máu quái, vị trí, tiến độ, đồ, thưởng giữ nguyên; không hộp báo, không bị đẩy khỏi ván, 0 lỗi console; A về làm khách cũng không thấy dấu, hệ vẫn tắt | ES | High | L4 | #15 (E2, E6) |
| TC-103E-3-4-4 | AC-103E-3-4 | CÓ → KHÔNG → CÓ · tiếp TC-103E-3-4-2: còn B (bản mới) và C | VM `rehost`: C (chủ, không có mã hệ) rời; B nhận chủ; đánh một cặp mạnh | Hệ vẫn tắt tới hết ván: ×1, không vòng, không ▲ / ▽, không phản ứng, dù mọi máy còn lại đủ cờ | VM | High | L2 | #15 (E2) |
| TC-103E-3-4-5 | AC-103E-3-4 | sau TC-103E-3-4-4, máy thiếu cờ đã rời hết | VM: hết ván, ▶ / 🔁 dựng ván mới | Chủ phòng xét lại từ đầu: mọi bé đủ cờ thì ván mới bật hệ (PD-1083) | VM | Medium | L2 | #15 (E2) |
| TC-103E-3-4-6 | AC-103E-3-4 | KHÔNG HỆ → CÓ HỆ · ván bắt đầu đã tắt hệ vì có máy 1.0.2: (a) máy cũ làm đội trưởng rồi rời; (b) máy cũ là khách, rời trước, rồi đội trưởng bản mới rời | VM `rehost`: chủ mới là máy đủ cờ; đánh một cặp mạnh | Cả (a), (b): hệ vẫn tắt tới hết ván (chủ mới giữ giá trị của ảnh cuối, không tính lại, TECH-103-HE mục 3.3): ×1, không dấu, 0 lỗi | VM | High | L2 | #15 (E2) |
| TC-103E-3-4-7 | AC-103E-3-4 | CÓ HỆ → KHÔNG HỆ · như TC-103E-3-4-2 nhưng đổi chủ đúng lúc quái / bé đang choáng, độc, có bùa tốc do phản ứng (cần #17) | VM `rehost`: ghi hạn còn lại, đổi chủ sang máy không có mã hệ, chạy tới quá hạn; gây lại cặp phản ứng | Choáng, độc, bùa tốc đang có giữ tới đúng hạn rồi hết, không làm mới; không tạo mới (phản ứng không nổ); trạng thái máy cũ không biết thì mất mà không báo lỗi; tiến độ, đồ, thưởng giữ nguyên; 0 hộp báo, 0 crash (PD-1133) | VM | High | L2 | #15, #17 |
| TC-103E-3-4-8 | AC-103E-3-5 | ván đang bật hệ; máy bản mới mở `?he=0` vào giữa ván rồi nhận làm chủ phòng; sau đó ván mới do máy đó mở | VM `rehost`: đổi chủ sang máy `?he=0`, đánh một cặp mạnh; hết ván, máy đó mở ván mới (chiều ngược, ván bắt đầu đã tắt hệ: TC-103E-3-4-6) | Hệ giữ theo ảnh cuối tới hết ván trên mọi máy: ×1,25, dấu còn, 0 lỗi. Ván mới do máy `?he=0` mở thì tắt hệ (PD-1134) | VM | High | L2 | #15 (E2) |
| TC-103E-4-1-1 | AC-103E-4-1 | lượt đo US mục 7: 6 nghề × 5 vùng × 1, 3 bé × 3 hạt | Helen: `run.sh` + `sum.py` | Trung vị mỗi nghề 0,92–1,05× số cũ; chênh giữa nghề ≤ 0,08; không ô > 1,15× hay < 0,85× | VS | High | L1 | #15 |
| TC-103E-4-2-1 | AC-103E-4-2 | cùng lượt đo | `sum.py` + VM | Pháp sư ≤ trung vị 3 nghề cũ; tốc chạy / đánh Xạ thủ không đổi; máu mất Hộ vệ ≤ 1,10×; không ô nào giảm số ván thắng | VM | High | L1 | #15 |

## 2. Bật tầng 4 (AC-103T)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103T-1-1-1 | AC-103T-1-1 | nối `capPctBoss` 0,0015 và `bossBurstMul`; `t4Live` tắt | VS parity + golden so bản không có 2 số | Giống từng bit | VS | High | L1 | S98-11 |
| TC-103T-1-2-1 | AC-103T-1-2 | mỗi Lối T3, T4 × Thành 40, Lâu Đài 50, trùm, 1 bé; ≥ 3 hạt × 3 thứ tự bấm | Helen: đo + `sum.py` trung vị | Nhanh hơn không Lối ≤ 16,7 % và chậm hơn ≤ 16,7 %, từng ô; ô vượt thì Không đạt | VS | High | L1 | S98-13 |
| TC-103T-1-3-1 | AC-103T-1-3 | trùm có quái phụ | như trên | Cùng ngưỡng | VS | High | L1 | S98-13 |
| TC-103T-1-4-1 | AC-103T-1-4 | mê cung vùng 4, 5; T4 so T3; SAU khi bật hệ (PD-1091) | `sum.py` | T4 không nhanh hơn T3 quá 15 % ở ô nào | VS | High | L1 | S98-13 |
| TC-103T-1-5-1 | AC-103T-1-5 | mọi lượt trùm | đọc log choáng | Trùm choáng ≤ 1/7 thời gian trận ở mọi lượt | VS | Medium | L1 | S98-13 |
| TC-103T-1-6-1 | AC-103T-1-6 | báo cáo đo | soát PD | Đạt: `t4Live=true` và có PD ghi số. Không đạt: giữ `false`, deploy vẫn đi | MT | High | L5 | S98-15 |
| TC-103T-1-7-1 | AC-103T-1-7 | 3 nghề mới; 6 nghề cấp 40 / 50 | VM so số 3 nghề mới trước / sau bật; đo bảng thời gian hạ trùm | Số 3 nghề mới không đổi; báo cáo có bảng 6 nghề (không ngưỡng) | VM | Medium | L1 | S98-13 |
| TC-103T-1-8-1 | AC-103T-1-8 | bé đã mở T4, bản lưu có chiêu lớn gắn ô; đổi `t4Live=false` | VM + TB | T4 khoá lại 🔒; bản lưu không mất gì; bật lại thì như cũ | VM | High | L1 | S98-15 |
| TC-103T-1-8-2 | AC-103T-1-8 | phòng chủ `t4Live` tắt, khách có T4 (PD-692) | VM relay | Mọi bé tối đa T3; 0 lỗi | VM | Medium | L2 | S98-15 |

## 3. Phản Ứng Hệ (AC-103R)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103R-1-1-1 | AC-103R-1-1 | `elements` bật; 5 cặp × 2 chiều | VM bảng 10 ca | Đúng 1 phản ứng đúng loại, sát thương / tác dụng theo bảng US mục 1 | VM | High | L1 | #17 |
| TC-103R-1-2-1 | AC-103R-1-2 | cùng hệ; cặp ngoài bảng; đòn 2 ở 2,99 s / 3,01 s | VM | Không phản ứng ở cùng hệ, ngoài bảng, > 3 s; hệ nhớ = hệ mới | VM | High | L1 | #17 |
| TC-103R-1-3-1 | AC-103R-1-3 | quái vừa phản ứng; cặp khác ở 1,99 s / 2,01 s | VM | < 2 s không nổ; ≥ 2 s nổ được | VM | High | L1 | #17 |
| TC-103R-1-4-1 | AC-103R-1-4 | cùng hạt, cùng lệnh | VM chạy 2 lần, đếm lượt RNG | Giống từng bit; 0 lượt RNG thêm | VM | High | L1 | #17 |
| TC-103R-1-5-1 | AC-103R-1-5 | trùm; đòn thường; pet; cỗ máy; phản ứng lan (R3) | VM | Không đặt hệ nhớ, không nổ, không dây chuyền | VM | High | L1 | #17 |
| TC-103R-1-6-1 | AC-103R-1-6 | Dược Sĩ đang có bùa, kích R1–R5 liên tiếp | VM | Bùa +2 s, tối đa 1 lần mỗi phản ứng, không quá 2× thời gian gốc | VM | Medium | L1 | #17 |
| TC-103R-1-7-1 | AC-103R-1-7 | cờ `he` tắt | VS golden + bitparity | Không đổi một bit | VS | High | L1 | #17 |
| TC-103R-2-1-1 | AC-103R-2-1 | quái vừa trúng chiêu hệ | ES ảnh ở 0,5 s và 3,5 s | Hình hệ quay quanh quái; hết 3 s thì tắt | ES | Medium | L4 | #17 |
| TC-103R-2-2-1 | AC-103R-2-2 | nổ đủ 6 phản ứng; 7 phản ứng trong 1 s | TB + Dom soát | 6 hình, 6 tiếng phân biệt được; 0 chữ, 0 số; > 6/s thì gộp hình, sim vẫn tính đủ | TB | Medium | L4 | #17 |
| TC-103R-2-3-1 | AC-103R-2-3 | giảm chuyển động | TB | Hình tĩnh hiện rồi mờ; không xoay, không rung màn | TB | Medium | L4 | #17 |
| TC-103R-2-4-1 | AC-103R-2-4 | 6 bé, 40 quái, phản ứng liên tục | bench (máy rảnh) | Bước sim chậm ≤ 10 % so tắt phản ứng | VS | High | L1 | #17 |
| TC-103R-2-5-1 | AC-103R-2-5 | `?hx`, quái đang nhắm chờ hệ A, một nút chiêu hệ B đúng cặp (mở, hết hồi, đủ mana); 667×375 và 932×430, cảm ứng và phím | ES: nhìn nút | đúng nút đó nhấp sáng và hiện hai hình hệ ghép; nút khác không đổi | ES | High | L4 | K-260101-355 |
| TC-103R-2-5-2 | AC-103R-2-5 | năm cặp, hai chiều | VM `reactHint` | có cặp thì hiện hai hình; cùng hệ hoặc không hệ thì không | VM | High | L1 | K-260101-355 |
| TC-103R-2-6-1 | AC-103R-2-6 | quái khoá 2 s sau phản ứng; hệ chờ quá 3 s; không nhắm quái; phản ứng tắt; sai cặp | VM `reactHint`: từng trường hợp rồi cho điều kiện đúng lại | không nhấp, không hình ghép; điều kiện đúng lại thì theo 2-5 | VM | High | L1 | K-260101-355 |
| TC-103R-2-6-2 | AC-103R-2-6 | nút: chiêu đang hồi, thiếu mana, chiêu chưa mở | VM: từng trường hợp | không nhấp, không hình ghép; hết điều kiện thì nhấp | VM | High | L1 | K-260101-355 |
| TC-103R-2-7-1 | AC-103R-2-7 | giảm chuyển động, đủ điều kiện 2-5 | ES: 2 ảnh cách 0,3 s | sáng đứng yên (hai ảnh giống nhau), vẫn đủ hai hình hệ | ES | High | L4 | K-260101-355 |
| TC-103R-2-8-1 | AC-103R-2-8 | nhân vật chưa thấy phản ứng nào; «Đọc to» bật; nổ 2 lần; rồi nhân vật khác cùng máy | VM: giả phát giọng | đọc «Hai màu gặp nhau, nổ vui chưa!» đúng một lần cho mỗi nhân vật; không hộp, không dừng ván | VM | High | L1 | K-260101-355 |
| TC-103R-2-8-2 | AC-103R-2-8 | «Đọc to» tắt hoặc tắt tiếng; hoặc đang đọc câu khác lúc nổ | VM: nổ, rồi bật đọc / hết câu, nổ lại | không đọc và KHÔNG đánh dấu đã thấy; không cắt câu đang đọc; lần nổ sau mới đọc | VM | High | L1 | K-260101-355 |
| TC-103R-3-1-1 | AC-103R-3-1 | 2, 6 bé đủ cờ; 2 bé khác hệ đánh 1 quái | VM snapshot + ES 2 máy | Đúng 1 phản ứng; mọi máy thấy cùng lúc (≤ 1 tin ảnh) | ES | High | L4 | #17 |
| TC-103R-3-2-1 | AC-103R-3-2 | 1 máy thiếu `hx` | VM relay | Cả ván tắt phản ứng; hệ vẫn theo AC-103E-3 | VM | High | L2 | #17 |
| TC-103R-3-3-1 | AC-103R-3-3 | đổi chủ / vào giữa khi quái đang chờ phản ứng | VM | Không nổ lại phản ứng cũ; hệ nhớ mất tối đa 1 lần; 0 crash | VM | High | L2 | #17 |

## 4. Khung tên ca học chéo (dời 1.1.0 theo PD-1092; không tính vào số ca, chưa viết bước)

- `TC-103C-1-1-1` (AC-103C-1-1): Kho chiêu hiện chiêu học chéo đã mở; chưa đủ thì 🔒 + cấp
- `TC-103C-1-2-1` (AC-103C-1-2): Chỉ 1 chiêu học chéo trong 3 ô
- `TC-103C-1-3-1` (AC-103C-1-3): «Gợi ý» không tự đặt chiêu học chéo
- `TC-103C-1-4-1` (AC-103C-1-4): Ba nghề mới không có hàng dòng ngoại
- `TC-103C-1-5-1` (AC-103C-1-5): Đổi nghề rồi đổi lại giữ lựa chọn ô
- `TC-103C-2-1-1` (AC-103C-2-1): 8 chiêu × 3 nghề cũ: hành vi, mana, hồi, số, hệ
- `TC-103C-2-2-1` (AC-103C-2-2): Hộ vệ dùng `buoc_bong` vẫn giảm đòn, quái đổi mục tiêu ≤ 1 s
- `TC-103C-2-3-1` (AC-103C-2-3): Không gắn chiêu học chéo: golden giống từng bit
- `TC-103C-2-4-1` (AC-103C-2-4): Giảm chuyển động: Mưa Độc, Màn Đêm Nhỏ
- `TC-103C-3-1-1` (AC-103C-3-1): Phòng có máy thiếu `xl`
- `TC-103C-3-2-1` (AC-103C-3-2): Đổi chủ: chiêu đang chạy giữ tới hết hạn
- `TC-103C-4-1-1` (AC-103C-4-1): Đo: không ô nào nhanh hơn quá 5 %, trung vị không chậm quá 30 %
- `TC-103C-4-2-1` (AC-103C-4-2): Đo bùa / thú soi / tàng hình: đội không nhanh quá 8 %

## 5. Câu hỏi cho Mia

| # | Câu | Mặc định |
|---|---|---|
| Q-5 | AC-103E-3-4 đòi giữ luật hệ khi đổi chủ. Nếu chủ mới là máy cũ không có mã hệ thì không giữ được. Xử lý sao? | Chủ mới chọn trong máy đủ cờ trước; chỉ còn máy cũ thì ván tắt hệ, không lỗi, không ghi Fail |
| Q-7 | Đổi chủ sang máy không có mã hệ lúc choáng / độc / bùa tốc do phản ứng còn hạn: giữ tới hết hạn hay mất ngay? | Đã chốt PD-1133: giữ tới hết hạn, không tạo mới (TC-103E-3-4-7) |
| Q-8 | Máy bản mới mở `?he=0` nhận chủ một ván đang bật hệ: hệ giữ hay tắt? | Đã chốt PD-1134: giữ theo ảnh cuối (TC-103E-3-4-8, AC-103E-3-5) |

Q-5 đã được trả lời bằng PD-1107 (AC-103E-3-4, US-103-BAT-HE v1.02): không chọn máy đủ cờ trước, không sửa máy chủ. Từ v1.02, TC-103E-3-4-1 chỉ còn nửa «chủ mới đủ cờ»; chủ mới là máy cũ nằm ở TC-103E-3-4-2..4.

## 6. Ma trận AC ↔ TC (42 / 42, AC chưa phủ: 0; HOC-CHEO ngoài đếm)

| AC | Số TC | Tầng | TC |
|---|---|---|---|
| AC-103E-1-1 | 1 | L1 | TC-103E-1-1-1 |
| AC-103E-1-2 | 1 | L1 | TC-103E-1-2-1 |
| AC-103E-1-3 | 1 | L1 | TC-103E-1-3-1 |
| AC-103E-1-4 | 1 | L1 | TC-103E-1-4-1 |
| AC-103E-1-5 | 1 | L1 | TC-103E-1-5-1 |
| AC-103E-1-6 | 1 | L1 | TC-103E-1-6-1 |
| FC-103E-1-7 | 1 | L1 | TC-103E-1-7-1 |
| AC-103E-2-1 | 1 | L4 | TC-103E-2-1-1 |
| AC-103E-2-2 | 2 | L4 | TC-103E-2-2-1, TC-103E-2-2-2 |
| AC-103E-2-3 | 1 | L4 | TC-103E-2-3-1 |
| AC-103E-2-4 | 1 | L4 | TC-103E-2-4-1 |
| AC-103E-2-5 | 1 | L4 | TC-103E-2-5-1 |
| AC-103E-2-6 | 1 | L4 | TC-103E-2-6-1 |
| AC-103E-3-1 | 1 | L2 | TC-103E-3-1-1 |
| AC-103E-3-2 | 1 | L2 | TC-103E-3-2-1 |
| AC-103E-3-3 | 1 | L4 | TC-103E-3-3-1 |
| AC-103E-3-4 | 7 | L2, L4 | TC-103E-3-4-1, TC-103E-3-4-2, TC-103E-3-4-3, TC-103E-3-4-4, TC-103E-3-4-5, TC-103E-3-4-6, TC-103E-3-4-7 |
| AC-103E-3-5 | 1 | L2 | TC-103E-3-4-8 |
| AC-103E-4-1 | 1 | L1 | TC-103E-4-1-1 |
| AC-103E-4-2 | 1 | L1 | TC-103E-4-2-1 |
| AC-103T-1-1 | 1 | L1 | TC-103T-1-1-1 |
| AC-103T-1-2 | 1 | L1 | TC-103T-1-2-1 |
| AC-103T-1-3 | 1 | L1 | TC-103T-1-3-1 |
| AC-103T-1-4 | 1 | L1 | TC-103T-1-4-1 |
| AC-103T-1-5 | 1 | L1 | TC-103T-1-5-1 |
| AC-103T-1-6 | 1 | L5 | TC-103T-1-6-1 |
| AC-103T-1-7 | 1 | L1 | TC-103T-1-7-1 |
| AC-103T-1-8 | 2 | L1, L2 | TC-103T-1-8-1, TC-103T-1-8-2 |
| AC-103R-1-1 | 1 | L1 | TC-103R-1-1-1 |
| AC-103R-1-2 | 1 | L1 | TC-103R-1-2-1 |
| AC-103R-1-3 | 1 | L1 | TC-103R-1-3-1 |
| AC-103R-1-4 | 1 | L1 | TC-103R-1-4-1 |
| AC-103R-1-5 | 1 | L1 | TC-103R-1-5-1 |
| AC-103R-1-6 | 1 | L1 | TC-103R-1-6-1 |
| AC-103R-1-7 | 1 | L1 | TC-103R-1-7-1 |
| AC-103R-2-1 | 1 | L4 | TC-103R-2-1-1 |
| AC-103R-2-2 | 1 | L4 | TC-103R-2-2-1 |
| AC-103R-2-3 | 1 | L4 | TC-103R-2-3-1 |
| AC-103R-2-4 | 1 | L1 | TC-103R-2-4-1 |
| AC-103R-3-1 | 1 | L4 | TC-103R-3-1-1 |
| AC-103R-3-2 | 1 | L2 | TC-103R-3-2-1 |
| AC-103R-3-3 | 1 | L2 | TC-103R-3-3-1 |

## Lệnh đếm (chạy ở gốc repo)

```
grep -c '^| TC-103' Docs/qa/TC-103-HE-TANG4.md
grep '^| TC-103' Docs/qa/TC-103-HE-TANG4.md | awk -F'|' '{print $2}' | sort | uniq -d   # phải rỗng
```

## Lịch sử

- v1.00 · 2027-01-02 · (QC) June · bản đầu, thẻ K-260101-268: 43 ca, 41 AC, khung tên 13 ca học chéo.
- v1.01 · 2027-01-02 · (QC) June · thẻ K-260101-282: +7 ca đổi chủ phòng giữa ván hai chiều có hệ / không hệ (2 ca TBD: Q-7, Q-8); 50 ca, 41 AC. Chưa chạy.
- v1.02 · 2027-01-02 · (QC) June · thẻ K-260101-297: sửa TC-103E-3-4-1, 3-4-7, 3-4-8 theo PD-1133, 1134; 3-4-8 chuyển sang AC-103E-3-5; 50 ca, 42 AC. Chưa chạy.
- v1.03 (2027-01-02, K-260101-365, June): +7 ca AC-103R-2-5..2-8 (PD-1173..1175).
- v1.04 (2027-01-02, K-260101-443, June): theo CA-103-DOI-104: E-1-1-1 mặc định tắt, thêm phòng 2 bé.
