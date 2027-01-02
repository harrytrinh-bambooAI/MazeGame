# TC · 1.0.3 bật hệ, bật tầng 4, Phản Ứng Hệ (và khung học chéo) · AC-103E, 103T, 103R
Phiên bản: v1.00 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-268 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `7dd76732`: `US-103-BAT-HE.md` v1.01, `US-103-BAT-TANG-4.md` v1.01, `US-103-PHAN-UNG-HE.md` v1.01, `US-103-HOC-CHEO.md` v1.01 (chỉ khung), PD-1081..1094. TECH-103 **không** phủ ba mục này. Mẫu: `TC-102-GIU-CONG.md` @ `a4fbd582`.

43 TC · ưu tiên High 31 / Medium 12 · cách: VS 9, VM 21, ES 8, TB 4, MT 1 · tầng: L1 24, L2 6, L4 12, L5 1 · AC 41 / 41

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
| TC-103E-1-1-1 | AC-103E-1-1 | cờ `he` mặc định và `?he=0` | VM app: dựng World cho mê cung, hợp đồng, Giữ Cổng, Giữ Đèn | Mặc định `elements: true` ở cả 4; `?he=0` tắt ở cả 4 | VM | High | L1 | #15 |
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
| TC-103E-3-4-1 | AC-103E-3-4 | đổi đội trưởng giữa ván bật hệ, chủ mới là máy đủ cờ và máy thiếu cờ | VM | Hệ số giữ nguyên tới hết ván; máy cũ làm chủ: ghi hành vi thật, AC đòi giữ luật | VM | High | L2 | #15 |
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

## 6. Ma trận AC ↔ TC (41 / 41, AC chưa phủ: 0; HOC-CHEO ngoài đếm)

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
| AC-103E-3-4 | 1 | L2 | TC-103E-3-4-1 |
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
