Phiên bản: v1.05 · 2027-01-02

# 1.0.3 · Phần chưa mở: hiện khoá, mờ, không màu, bấm được để nghe hẹn · User Story + AC

Thẻ K-260101-335 · (PO) Mia. Chỉ tài liệu, chưa sửa mã, chưa chạy test. Mã đọc: `origin/wip/103-next` @ `301db210`.

## 0. Lời chủ dự án (02/01, nguyên văn)
- (a) «Hiện tại đến bản 1.03 có thể sắp xếp qua các hint hoặc qua các giao diện trước, nhưng để với dạng khóa và chưa mở được sẽ disable và hình mờ mờ không có màu sắc.»
- (b) «Khi click vào đó sẽ hiển thị thông báo là hẹn gặp lại ở next version, phiên bản tiếp theo, hoặc là thông báo game sẽ được mở, chế độ game này sẽ được mở ở phiên bản tiếp theo.»

**Thay luật «ẩn»** của PD-994, PD-640, PD-913, AC-102A-4-7 (kèm AC-102-1-7 và phần «vùng chưa mở thì ẩn» của AC-102A-2-6) — PD-1146.

## 1. Hai loại khoá, hai cách nói
| Loại | Khi nào | Bé thấy / nghe |
|---|---|---|
| Chờ bản mới | bản đang chơi chưa mở, bé làm gì cũng chưa được | chế độ: «Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» · không phải chế độ: «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» |
| Mở bằng chơi | bé tự mở được | nói cách mở; **không** dùng câu hẹn |

Hai câu hẹn do Jarvis chốt với chủ dự án: có loa đọc, không ghi số bản, không ghi ngày.

## 2. Mọi chỗ áp dụng ở 1.0.3
### 2.1 Chờ bản mới
| # | Chỗ | Hiện gì khi chưa mở | Câu | Khi nào khoá | Hình |
|---|---|---|---|---|---|
| L0 | **Phạm vi 1.0.3 (PD-1206):** L1–L11 đều khoá ở bản deploy; phần không có chỗ bấm (Pet đi nhặt, đội 4–6 bé) chỉ tắt. Từng mục mở ở 1.0.4 khi ca của nó đạt | — | — | — | — |
| L1 | Hàng thẻ chọn trò (tạo phòng, trong phòng): 🏰 Giữ Cổng | thẻ khoá | chế độ | chưa qua kiểm trước deploy | có `gate_card` |
| L2 | 💡 Giữ Đèn | thẻ khoá | chế độ | như L1 | có `lamp_card` |
| L3 | 🧩 Đố Vui | thẻ khoá | chế độ | như L1 | có `quiz_card` |
| L4 | 🔦 nhiệm vụ đội (Hai Đèn) | thẻ khoá | chế độ | cờ `coop` chưa mở | có `coop_card` |
| L5 | Nút vùng của nhiệm vụ đội chưa đạt (Xe Mỏ, Cầu Gãy, Tường Đổi Chỗ, Gương Nhật Nguyệt), khi thẻ đội đã mở | nút vùng khoá | phần | nhiệm vụ đó chưa qua kiểm; **cần cờ riêng từng nhiệm vụ** (K-260101-310) | có `coop_*_card` |
| L6 | Trấn Phái của Hộ vệ, Xạ thủ, Pháp sư: ô tầng 4 (vòng và dạng hàng) | ô khoá | phần | `talents.t4Live` tắt (đo không đạt). Nay vòng đang **giấu** ô này | có `tal_*_t4` |
| L7 | Màn 🏁 Đua: 🏆 Đua Kỷ Lục (1.1.0) | một thẻ khoá | chế độ | cả 1.0.3 | **Dom vẽ 1** |
| L8 | Kho chiêu: chiêu học chéo (đề xuất 1.1.0) | một ô khoá, không liệt kê tám chiêu | phần | cả 1.0.3; chủ dự án giữ #37 ở 1.0.3 thì mở thật, bỏ ô này | **Dom vẽ 1** |
| L9 | Hành trình → bảng nhiệm vụ vùng: dòng nhiệm vụ đội (PD-1162) | dòng khoá (tên, hình vẫn thấy) | phần | nhiệm vụ đó chưa mở trên máy (khoá riêng tắt, `?coop=0`) | có `coop_*_card` |
| L10 | Cẩm nang: thẻ «Hệ» (PD-1172) | thẻ khoá | phần | bật hệ (`he`) tắt | icon sẵn có |
| L11 | Cẩm nang, trang «bánh xe hệ»: 6 ô phản ứng (PD-1172) | ô khoá | phần | hệ bật, phản ứng (`hx`) tắt | có `fx_react` |

Mờ, mất màu làm bằng kiểu hiển thị, không vẽ thêm hình xám.

### 2.2 Mở bằng chơi
| # | Chỗ | Nay | Câu khi bấm |
|---|---|---|---|
| C1 | Hành trình: vùng khoá | đã báo | «Hạ 👑 {boss} để mở» (giữ) |
| C2 | Phòng: hàng chọn bản đồ của 🌀 và 🔦, vùng đội trưởng chưa mở | ẩn (PD-913) → hiện khoá | «Hạ 👑 {boss} để mở» |
| C3 | Làng: cổng khoá, lối mờ | đã báo | giữ câu cổng hiện có |
| C4 | Hành trình: thẻ Boss khoá | `disabled`, bấm im | «Xong thêm {N} nhiệm vụ 📜 để mở» |
| C5 | Hành trình: mức Rất khó khoá | `disabled`, chỉ có chú thích di chuột | «Mở sau khi thanh tẩy Rồng» |
| C6 | Hành trình: nhiệm vụ 🔒 cấp / 📜 | hiện 🔒 | «Lên cấp {n} để mở» / «Xong nhiệm vụ trước để mở» |
| C7 | Căn cứ: bộ trang trí map khoá | 🔒, bấm im | «Hạ 👑 {boss} để mở» (cả ba bộ khoá đều theo cờ trùm) |
| C8 | Chiêu khoá cấp, tầng Trấn Phái khoá cấp / Thử Luyện, đồ 🔒 cấp, lò rèn, ô thú, tem album | đã nói cách mở hoặc có tiến độ | không sửa |
| C9 | Phòng: thẻ 🔦 khi có nhiệm vụ mở nhưng không nằm ở vùng đội trưởng đã mở (PD-1154) | ẩn → thẻ khoá | «Hạ 👑 {boss} để mở» của vùng gần nhất có nhiệm vụ mở |

Khoá do đang ở tổ (đổi đồ, đổi / thử nghề, Thử Luyện, trạm vùng) không thuộc thẻ này. Ba nghề mới đã mở từ 1.0.0, không có thẻ nghề khoá.

### 2.3 Không hiện thẻ khoá, và vì sao
| Mục | Lý do |
|---|---|
| ⚔ Thử Đội (#10) | Nút nằm trong thẻ nhiệm vụ đội; thêm nút khoá trong thẻ làm rối; còn chờ chủ dự án chọn bản |
| Truyện tranh (#55d) | Chưa có màn xem, chưa có kịch bản (H-75): chưa chắc có |
| Pet đi nhặt, Giáp Cỗ Máy; **luật trong ván** của bật hệ và Phản Ứng Hệ | Không có chỗ để bấm. Riêng thẻ «Hệ» và 6 ô phản ứng trong Cẩm nang thì hiện khoá (L10, L11, PD-1172) |
| Trần phòng 4–6 bé | Không phải thẻ hay nút |
| Tầng 4 của Sát Thủ, Dược Sĩ, Gọi Thú | Ba nghề này không có Lối nên không có tầng 4 (PD-663, PD-729), chưa bản nào có kế hoạch; bày ô khoá là hẹn thứ chưa chắc có (PD-1166) |

**Khi hai lý do cùng đúng:** vùng 🔦 vừa chưa hạ trùm vừa nhiệm vụ chưa đạt → «Phần này…» (PD-1155). Nhiệm vụ ở Hành trình vừa thiếu cấp vừa thiếu nhiệm vụ trước → «Lên cấp {n} để mở» (PD-1159).

**Giọng:** mọi câu ở 2.1, 2.2 là một tập hữu hạn, thu sẵn cùng một giọng (PD-1158).

**Rủi ro đã nhận (PD-1161):** bản phát hành vẫn nhận công tắc trên đường dẫn; ai biết tên thì mở được trò chưa qua kiểm. Bé không biết.

## 3. AC
«Thẻ khoá» = thẻ, nút hoặc ô ở mục 2.1.

| ID | Given | When | Then | Cách kiểm |
|---|---|---|---|---|
| AC-103K-1-1 | Có thẻ khoá | Nhìn | Hình và chữ của thẻ không màu và mờ hơn thẻ mở (hình `grayscale(1)`, độ đục ≤ 0,6; tên vẫn tương phản ≥ 4,5:1); 🔒 **giữ màu**, cạnh ≥ 16 px, tương phản ≥ 3:1 (PD-1157) | e2e đo kiểu + ảnh |
| AC-103K-1-2 | Thẻ khoá | Chạm / bấm chuột / Enter / Space / nút chọn tay cầm | Không chọn, không đổi màn, không gửi tin mạng, không ghi bản lưu, không tiêu điểm Trấn Phái | e2e 3 kiểu nhập |
| AC-103K-1-3 | Như trên | Như trên | Nút **không** có thuộc tính `disabled` (dùng `aria-disabled`), tới được bằng bàn phím / tay cầm; thông báo hiện ≤ 0,3 s | e2e |
| AC-103K-1-4 | Thẻ khoá là chế độ (L1..L4, L7) | Bấm | Đúng từng chữ câu «Chế độ này…» | e2e |
| AC-103K-1-5 | Thẻ khoá không phải chế độ (L5, L6, L8) | Bấm | Đúng từng chữ câu «Phần này…» | e2e |
| AC-103K-1-6 | Đọc to đang bật | Thông báo hiện | Đọc một lần; nút 🔊 đọc lại; tắt tiếng vẫn có chữ; bấm dồn thì chỉ một thông báo, giọng không chồng | e2e + manifest giọng |
| AC-103K-1-7 | Thông báo đang mở | ✖ / chạm ngoài / Esc / nút lùi tay cầm | Đóng, tiêu điểm về đúng thẻ vừa bấm | e2e |
| AC-103K-1-8 | Hai câu hẹn | Soát chữ và giọng | Không có số bản, ngày, tháng | vitest |
| AC-103K-2-1 | Hàng thẻ chọn trò | Nhìn | Thẻ mở đứng trước, thẻ khoá đứng sau; ◀ ▶ tới được thẻ khoá | e2e |
| AC-103K-2-2 | Trò đang chọn không còn mở | Mở lại phòng | Không thẻ khoá nào được chọn sẵn; chọn về 🌀; ✔ và 🚀 không bao giờ chạy trò khoá | vitest + e2e |
| AC-103K-2-3 | Phòng 2–6 bé | Đội trưởng bấm thẻ khoá | Chỉ máy đội trưởng hiện thông báo; bạn trong phòng không đổi gì; ai không phải đội trưởng vẫn chỉ thấy trò đội trưởng chọn như nay | e2e 2 máy |
| AC-103K-2-4 | Trò đã mở trên máy đội trưởng, bạn dùng bản cũ | Chọn trò | Giữ thẻ, 🚀 mờ, 🔒🔄 ở dòng bạn; **không** câu hẹn. Áp cả «Hai Đèn»: thẻ 🔦 không còn bị ẩn khi bạn thiếu cờ `coop` (PD-1154, thay phần ẩn của PD-897) | e2e bản cũ + mới |
| AC-103K-2-5 | Máy bản cũ trong phòng của máy 1.0.3 | Đội trưởng xem và bấm thẻ khoá | Máy cũ không nhận tin gì mới, không lỗi, không thẻ lạ | e2e bản cũ + mới |
| AC-103K-3-1 | 667×375 và 932×430 | Mở mọi chỗ ở mục 2, bấm thẻ khoá | Không cuộn dọc; vùng chạm ≥ 44 px; thông báo nằm trọn màn, không bị `--sa-*` cắt | e2e 2 khổ + ảnh |
| AC-103K-3-2 | Giảm chuyển động | Bấm thẻ khoá | Không rung, không trượt, không nhấp nháy; thông báo hiện thẳng | ảnh |
| AC-103K-4-1 | Công tắc trên đường dẫn: `?gate`, `?lamp`, `?quiz`, `?coop`; và cùng tên với `=0` (PD-1156, PD-1161) | Xem thẻ tương ứng | Bật: thẻ sáng, không 🔒, chơi được; `?coop` mở cả năm nhiệm vụ đội; thẻ khác không đổi. `=0`: **tắt** (thẻ khoá, kể cả khi bản phát hành đã mở) | e2e |
| AC-103K-4-2 | Lúc phát hành một chế độ L1..L4 không qua kiểm | Chỉ để nguyên `open: false` / cờ tắt | Chế độ đó tự hiện khoá, không phải sửa mã giao diện; chế độ đã qua thì sáng | vitest 2 cấu hình |
| AC-103K-4-3 | Thẻ đội mở, một nhiệm vụ vùng chưa đạt (mỗi nhiệm vụ một khoá riêng, trường `open` của nhiệm vụ) | Hàng nút vùng của 🔦 | Riêng vùng đó khoá, câu «Phần này…» (kể cả khi vùng cũng chưa hạ trùm, PD-1155); vùng khác chơi bình thường | vitest + e2e |
| AC-103K-4-4 | `t4Live` tắt; Hộ vệ, Xạ thủ, Pháp sư, cả hai Lối (PD-1166) | Mở Trấn Phái (vòng và hàng) | Ô tầng 4 hiện khoá, bấm nghe câu «Phần này…»; bật `t4Live` thì về khoá theo cấp / Thử Luyện như thiết kế. Sát Thủ, Dược Sĩ, Gọi Thú **không có** ô tầng 4 | vitest + bản dựng đổi cấu hình (không có công tắc đường dẫn, PD-1160) |
| AC-103K-4-5 | Vùng đã mở, nhiệm vụ đội của vùng chưa mở trên máy · PD-1162 | Mở bảng nhiệm vụ vùng; bấm dòng đó (chạm, phím, tay cầm) | Dòng vẫn có, xám mờ, 🔒 giữ màu; câu «Phần này…»; không vào ván, không ghi bản lưu, không gửi tin; nhiệm vụ phụ khác như cũ. Mở (hoặc `?coop`) thì sáng, một mình vào được. Chưa mở thắng thiếu cấp | e2e 5 vùng |
| AC-103K-4-6 | `he` tắt; hoặc `he` bật và `hx` tắt · PD-1172 | Mở Cẩm nang; bấm thẻ «Hệ» / bấm từng ô phản ứng (chạm, phím, tay cầm) | `he` tắt: thẻ «Hệ» xám mờ (**cả chữ**), 🔒, không đổi trang. `hx` tắt: đủ 6 ô, xám mờ, 🔒. Bấm thì nghe câu «Phần này…». Bật `?he` / `?hx` thì sáng, `=0` thì khoá. Khi đã bật, ô chưa từng nổ chỉ mờ, **không** 🔒, bấm đọc tên | e2e 3 cấu hình |
| AC-103K-5-1 | Mọi chỗ C2, C4..C7, C9 | Bấm | Hiện đúng cách mở ở bảng 2.2; loa đọc bằng giọng thu sẵn cùng giọng, bỏ hình 👑 📜 (PD-1158); không đổi màn, không đổi lựa chọn | e2e |
| AC-103K-5-2 | Mọi khoá «mở bằng chơi» | Soát | Không nơi nào dùng câu hẹn phiên bản | vitest |
| AC-103K-5-3 | Bé vừa đạt điều kiện | Mở lại màn | Hết mờ, hết 🔒, dùng được | e2e |

## 4. Hỏi chủ dự án (không chờ; làm theo mặc định)
| # | Câu | Mặc định |
|---|---|---|
| H-c | Có bày trước Đua Kỷ Lục và học chéo (bản sau) dạng khoá không? | Có, mỗi thứ một ô (L7, L8) |

## Lịch sử
- v1.00 · 2027-01-02 · (PO) Mia · bản đầu, K-260101-335: 22 AC (PD-1146..1151).
- v1.01 · 2027-01-02 · (PO) Mia · trả lời Q-1..Q-8 của June (PD-1154..1161): AC 1-1, 2-4, 4-1, 4-3, 4-4, 5-1; +C9. K-260101-340.
- v1.02 · 2027-01-02 · (PO) Mia · L9 + AC-103K-4-5: bảng nhiệm vụ vùng hiện khoá (PD-1162). 23 AC. K-260101-346.
- v1.03 · 2027-01-02 · (PO) Mia · tầng 4 khoá chỉ ba nghề có Lối (PD-1166), L6, AC-103K-4-4. K-260101-349.
- v1.04 · 2027-01-02 · (PO) Mia · Cẩm nang «Hệ» và 6 ô phản ứng hiện khoá: L10, L11, mục 2.3, AC-103K-4-6 (PD-1172). 24 AC. K-260101-356.
- v1.05 · 2027-01-02 · (PO) Mia · +L0 phạm vi 1.0.3 (PD-1206). K-260101-435.
