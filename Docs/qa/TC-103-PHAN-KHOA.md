# TC · 1.0.3 Phần chưa mở: hiện khoá, mờ, không màu · AC-103K
Phiên bản: v1.07 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-338 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `1c922ff5`: `US-103-PHAN-KHOA.md` v1.00, PD-1146..1151 (cập nhật tới v1.03 @ `e97610fe`, PD-1154..1166). Chuẩn là US. Mã chỉ để đối chiếu: `origin/wip/103-next` @ `8176ff6d` (trước khi dựng); không lấy mã `feat/103-locked-cards` làm chuẩn.

**102 ca** · AC 24 / 24 · L1..L11 và C1..C9 đều có ca · CHẶN 92 (537 phút) · SAU 10 (57 phút) · tổng ước tính **594 phút** (chưa đo).
Tầng chạy: Đơn vị 7, Một máy 70, Nhiều máy 17, Mắt người 4, Máy thật 4.

## 0. Quy ước

- **Cách:** `VM` vitest · `ES` trình duyệt theo kịch bản · `TB` trình duyệt làm theo bước · `MN` mắt người · `MT` máy thật.
- **1.0.3:** `CHẶN` = chưa Đạt thì không gắn nhãn · `SAU` = chạy sau được, lỗi thì mở thẻ.
- **Chỗ:** L1..L9 = chờ bản mới (US mục 2.1), C1..C8 = mở bằng chơi (mục 2.2), QUÉT = mọi màn.
- **Bé thử:** `B0` mới, chỉ mở Rừng · `B5` mở đủ 5 vùng. Relay chỉ `ws://localhost`, ID thử. Bản cũ = bản 1.0.2 thật. Tay cầm giả lập bằng `navigator.getGamepads`.
- «Khoá» mặc định = bản không có `?gate`, `?lamp`, `?quiz`, `?coop`.
- Ca phụ thuộc câu Q-n (mục 2): đo và ghi; tiêu chí chưa chốt thì ghi TBD + Q-n, không ghi Đạt. L7, L8 chờ hình Dom vẽ.

## 1. Ca kiểm

### 1.1 Thẻ khoá: nhìn, bấm, thông báo, loa

| TC | AC | Chỗ | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-103K-1-1-1 | AC-103K-1-1 | L1 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; 🏰 Giữ Cổng, hàng thẻ chọn trò | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157) | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-2 | AC-103K-1-1 | L2 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; 💡 Giữ Đèn | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157) | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-3 | AC-103K-1-1 | L3 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; 🧩 Đố Vui | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157) | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-4 | AC-103K-1-1 | L4 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; 🔦 Hai Đèn (cờ `coop` chưa mở) | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157); đúng một thẻ, không ẩn | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-5 | AC-103K-1-1 | L5 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; nút vùng nhiệm vụ đội chưa đạt (Xe Mỏ, Cầu Gãy, Tường Đổi Chỗ, Gương Nhật Nguyệt) | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157); đủ 4 nút vùng nhiệm vụ (cả 4 khi chưa đạt), kiểm từng nút | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-6 | AC-103K-1-1 | L6 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; Trấn Phái ô tầng 4 của Hộ vệ, Xạ thủ, Pháp sư (vòng và hàng) | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157); ô không bị giấu ở dạng vòng, đủ ở cả hai dạng, đủ mọi nghề | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-7 | AC-103K-1-1 | L7 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; màn Đua, 🏆 Đua Kỷ Lục | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157); đúng một thẻ | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-8 | AC-103K-1-1 | L8 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** bản phát hành, không công tắc thử; Kho chiêu, ô chiêu học chéo | mở màn, đo kiểu đã tính của thẻ, chụp | hình `grayscale(1)`, độ đục hiệu dụng (nhân dồn cha) ≤ 0,6; chữ xám (không màu), KHÔNG bắt độ đục ≤ 0,6, tên ≥ 4,5:1; 🔒 GIỮ màu, cạnh ≥ 16 px, ≥ 3:1 (PD-1157); đúng MỘT ô, không liệt kê tám chiêu | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-1-9 | AC-103K-1-1 | L1–L8 | ảnh đủ 8 chỗ ở 667×375; bản mô phỏng mù màu | đưa người soát, không giải thích | 8/8 chỗ nhận ra là «chưa dùng được», 🔒 thấy rõ, phân biệt được với thẻ mở; L7, L8 dùng hình Dom vẽ, không ô trống / ảnh vỡ | MN | High | Mắt người | 8 | CHẶN |
| TC-103K-1-2-1 | AC-103K-1-2 | L1–L4, L7 | chạm cảm ứng và chuột; đang ở trong phòng có 2 bé | chạm từng thẻ khoá 1 lần, rồi bấm dồn 5 lần | không chọn (`aria-checked` giữ nguyên), không đổi màn, 0 tin mạng mới, 0 ghi bản lưu (so IndexedDB trước / sau), 0 điểm Trấn Phái bị tiêu; chỉ hiện thông báo | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103K-1-2-2 | AC-103K-1-2 | L1–L4, L7 | chỉ bàn phím | Tab / mũi tên tới thẻ, Enter rồi Space | không chọn (`aria-checked` giữ nguyên), không đổi màn, 0 tin mạng mới, 0 ghi bản lưu (so IndexedDB trước / sau), 0 điểm Trấn Phái bị tiêu; chỉ hiện thông báo; Space không cuộn trang | ES | High | Một máy | 5 | CHẶN |
| TC-103K-1-2-3 | AC-103K-1-2 | L1–L4, L7 | tay cầm giả lập `getGamepads` | đi tới thẻ, bấm nút chọn; giữ nút 2 s | không chọn (`aria-checked` giữ nguyên), không đổi màn, 0 tin mạng mới, 0 ghi bản lưu (so IndexedDB trước / sau), 0 điểm Trấn Phái bị tiêu; chỉ hiện thông báo; giữ nút không mở / đóng lặp | ES | High | Một máy | 5 | CHẶN |
| TC-103K-1-2-4 | AC-103K-1-2 | L5 | 🔦 đã mở (`?coop` hoặc cờ thật), một nhiệm vụ vùng chưa đạt; chạm, Enter, Space, tay cầm | bấm nút vùng khoá rồi ✔ | không chọn (`aria-checked` giữ nguyên), không đổi màn, 0 tin mạng mới, 0 ghi bản lưu (so IndexedDB trước / sau), 0 điểm Trấn Phái bị tiêu; chỉ hiện thông báo; vùng đang chọn không đổi; ✔ không chọn vùng khoá | ES | High | Một máy | 6 | CHẶN |
| TC-103K-1-2-5 | AC-103K-1-2 | L6 | bé đủ cấp và đủ Thử Luyện cho tầng 4, còn điểm; chạm, Enter, Space, tay cầm; cả vòng và hàng | bấm ô tầng 4 | không chọn (`aria-checked` giữ nguyên), không đổi màn, 0 tin mạng mới, 0 ghi bản lưu (so IndexedDB trước / sau), 0 điểm Trấn Phái bị tiêu; chỉ hiện thông báo; điểm còn lại y nguyên, ô không thành ô đang chọn để học | ES | High | Một máy | 6 | CHẶN |
| TC-103K-1-2-6 | AC-103K-1-2 | L8 | bé đủ trang sách / sách chiêu; chạm, Enter, Space, tay cầm | bấm ô khoá | không chọn (`aria-checked` giữ nguyên), không đổi màn, 0 tin mạng mới, 0 ghi bản lưu (so IndexedDB trước / sau), 0 điểm Trấn Phái bị tiêu; chỉ hiện thông báo; trang sách, sách không bị trừ | ES | High | Một máy | 5 | CHẶN |
| TC-103K-1-2-7 | AC-103K-1-2 | L1–L8 | điện thoại thật iOS và Android, ngón cái; tay cầm Bluetooth | bấm từng thẻ khoá | thông báo hiện, không phóng to / cuộn trang, không chọn nhầm thẻ bên cạnh; tay cầm tới được mọi thẻ | MT | High | Máy thật | 12 | CHẶN |
| TC-103K-1-3-1 | AC-103K-1-3 | L1–L8 | **GỘP → K-2-1-3 (M4-103 v1.04, không chạy riêng).** mọi thẻ khoá | đọc thuộc tính DOM | 0 thẻ có `disabled` (kể cả phần tử cha `fieldset`); đều có `aria-disabled="true"` | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-3-2 | AC-103K-1-3 | L1–L8 | chỉ bàn phím, rồi chỉ tay cầm | đi hết hàng / lưới chứa thẻ khoá | tới được từng thẻ khoá, viền tiêu điểm thấy rõ trên thẻ mờ, đi tiếp qua được, không kẹt | ES | High | Một máy | 6 | CHẶN |
| TC-103K-1-3-3 | AC-103K-1-3 | L1–L8 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** đo từ sự kiện bấm tới khi thông báo vẽ | mỗi loại chỗ bấm 5 lần | ≤ 0,3 s mọi lần; ghi số lớn nhất | ES | Medium | Một máy | 4 | CHẶN |
| TC-103K-1-4-1 | AC-103K-1-4 | L1 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** 🏰 Giữ Cổng, hàng thẻ chọn trò, khoá | bấm, đọc chữ thông báo | đúng từng ký tự «Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 2 | CHẶN |
| TC-103K-1-4-2 | AC-103K-1-4 | L2 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** 💡 Giữ Đèn, khoá | bấm, đọc chữ thông báo | đúng từng ký tự «Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 2 | CHẶN |
| TC-103K-1-4-3 | AC-103K-1-4 | L3 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** 🧩 Đố Vui, khoá | bấm, đọc chữ thông báo | đúng từng ký tự «Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 2 | CHẶN |
| TC-103K-1-4-4 | AC-103K-1-4 | L4 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** 🔦 Hai Đèn (cờ `coop` chưa mở), khoá | bấm, đọc chữ thông báo | đúng từng ký tự «Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 2 | CHẶN |
| TC-103K-1-4-5 | AC-103K-1-4 | L7 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** màn Đua, 🏆 Đua Kỷ Lục, khoá | bấm, đọc chữ thông báo | đúng từng ký tự «Chế độ này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 2 | CHẶN |
| TC-103K-1-5-1 | AC-103K-1-5 | L5 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** nút vùng nhiệm vụ đội chưa đạt (Xe Mỏ, Cầu Gãy, Tường Đổi Chỗ, Gương Nhật Nguyệt), khoá; lặp cho cả 4 nút vùng | bấm, đọc chữ thông báo | đúng từng ký tự «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 3 | CHẶN |
| TC-103K-1-5-2 | AC-103K-1-5 | L6 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** Trấn Phái ô tầng 4 (vòng và hàng), khoá | bấm, đọc chữ thông báo | đúng từng ký tự «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 3 | CHẶN |
| TC-103K-1-5-3 | AC-103K-1-5 | L8 | **GỘP → K-1-2-1..6 (M4-103 v1.04, không chạy riêng).** Kho chiêu, ô chiêu học chéo, khoá | bấm, đọc chữ thông báo | đúng từng ký tự «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 3 | CHẶN |
| TC-103K-1-6-1 | AC-103K-1-6 | L1–L8 | Đọc to bật, bắt lời gọi phát giọng | bấm thẻ chế độ, đóng; bấm thẻ phần | mỗi lần phát đúng một lần, đúng tệp của câu đang hiện (chế độ / phần); 🔊 phát lại đúng câu đó | ES | High | Một máy | 5 | CHẶN |
| TC-103K-1-6-2 | AC-103K-1-6 | L1, L6 | Đọc to bật | bấm dồn 10 lần trong 2 s; bấm thẻ chế độ rồi ngay thẻ phần | chỉ một thông báo trên màn; không hai giọng chồng nhau; câu sau thay câu trước | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-6-3 | AC-103K-1-6 | L1, L6 | Đọc to tắt; rồi tắt toàn bộ tiếng | bấm thẻ khoá | vẫn có chữ đủ câu; Đọc to tắt thì không tự phát, 🔊 đọc khi bấm; tắt tiếng thì im (🔊 theo luật chung) | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-6-4 | AC-103K-1-6 | L1–L8 | manifest giọng + nguồn `tts-gen.mjs` | tra hai câu hẹn | mỗi câu đúng 1 mp3, tệp tồn tại, dung lượng > 0, chữ nguồn khớp từng ký tự AC | VM | High | Đơn vị | 1 | CHẶN |
| TC-103K-1-6-5 | AC-103K-1-6 | L1, L6 | điện thoại thật, bật tiếng, cài đặt mới (chưa chạm màn) | mở app, đi tới thẻ, bấm; nghe | loa đọc đúng câu, trọn câu, đúng giọng; iOS chế độ im lặng: ghi lại | MT | High | Máy thật | 6 | CHẶN |
| TC-103K-1-7-1 | AC-103K-1-7 | L1–L8 | thông báo đang mở trên thẻ khoá trong phòng; đóng bằng ✖ (chạm) | đóng, xem tiêu điểm | đóng đúng thông báo, KHÔNG đóng luôn bảng chọn trò / màn bên dưới, không bấm xuyên vào thẻ dưới; tiêu điểm về đúng thẻ vừa bấm | ES | High | Một máy | 3 | CHẶN |
| TC-103K-1-7-2 | AC-103K-1-7 | L1–L8 | thông báo đang mở trên thẻ khoá trong phòng; đóng bằng chạm ngoài thông báo | đóng, xem tiêu điểm | đóng đúng thông báo, KHÔNG đóng luôn bảng chọn trò / màn bên dưới, không bấm xuyên vào thẻ dưới; tiêu điểm về đúng thẻ vừa bấm | ES | High | Một máy | 3 | CHẶN |
| TC-103K-1-7-3 | AC-103K-1-7 | L1–L8 | thông báo đang mở trên thẻ khoá trong phòng; đóng bằng Esc (bàn phím) | đóng, xem tiêu điểm | đóng đúng thông báo, KHÔNG đóng luôn bảng chọn trò / màn bên dưới, không bấm xuyên vào thẻ dưới; tiêu điểm về đúng thẻ vừa bấm | ES | High | Một máy | 3 | CHẶN |
| TC-103K-1-7-4 | AC-103K-1-7 | L1–L8 | thông báo đang mở trên thẻ khoá trong phòng; đóng bằng nút lùi tay cầm | đóng, xem tiêu điểm | đóng đúng thông báo, KHÔNG đóng luôn bảng chọn trò / màn bên dưới, không bấm xuyên vào thẻ dưới; tiêu điểm về đúng thẻ vừa bấm | ES | High | Một máy | 4 | CHẶN |
| TC-103K-1-7-5 | AC-103K-1-7 | L6, L8 | mở bằng bàn phím ở ô Trấn Phái dạng vòng và ô Kho chiêu | đóng bằng Esc rồi mũi tên | đi tiếp từ đúng ô đó | ES | Medium | Một máy | 4 | SAU |
| TC-103K-1-8-1 | AC-103K-1-8 | L1–L8 | hai câu hẹn trong dữ liệu / mã và chữ nguồn giọng | quét chữ số, «bản 1.», «ngày», «tháng», tên thứ, định dạng d/m | không có số bản, ngày, tháng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103K-1-8-2 | AC-103K-1-8 | L1–L8 | mp3 hai câu, ảnh thẻ khoá và thông báo | nghe, nhìn | giọng và hình không nói / ghi số bản, ngày (kể cả trên hình Dom vẽ L7, L8) | MN | Medium | Mắt người | 4 | SAU |

### 1.2 Hàng thẻ, phòng, đường vòng, bản cũ, ca quét

| TC | AC | Chỗ | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-103K-2-1-1 | AC-103K-2-1 | L1–L4 | phát hành 1.0.3 với cả bốn trò khoá; rồi cấu hình chỉ Giữ Cổng khoá | mở tạo phòng và bảng trong phòng | mọi thẻ mở đứng trước mọi thẻ khoá (kể cả khi trò khoá nằm trước trong `modes.json`); không thẻ nào trong 6 bị ẩn | ES | High | Một máy | 5 | CHẶN |
| TC-103K-2-1-2 | AC-103K-2-1 | L1–L4 | 6 thẻ, trang 5 thẻ (`MODE_PAGE`) | ◀ ▶ bằng chạm, phím, tay cầm tới thẻ cuối rồi về | tới được mọi thẻ khoá; chấm trang đúng; mở lại bảng đứng ở trang có trò đang chọn, không ở trang thẻ khoá | ES | High | Một máy | 6 | CHẶN |
| TC-103K-2-2-1 | AC-103K-2-2 | L1–L4 | hàm chọn trò: giá trị đã lưu = `gate`, `lamp`, `quiz`, `coop`, mã lạ, rỗng; cờ tắt | gọi hàm chọn | không thẻ khoá nào được chọn; chọn về 🌀; ✔ và 🚀 chạy 🌀, không bao giờ vào ván của trò khoá | VM | High | Đơn vị | 1 | CHẶN |
| TC-103K-2-2-2 | AC-103K-2-2 | L1–L3 | bé vừa chơi trò giữ bằng `?gate` (lựa chọn còn trong phiên phòng); tải lại không tham số | mở lại phòng, bấm ✔ rồi 🚀 | không thẻ khoá nào được chọn; chọn về 🌀; ✔ và 🚀 chạy 🌀, không bao giờ vào ván của trò khoá | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103K-2-2-3 | AC-103K-2-2 | L1–L3 | 🔁 chơi lại: chủ phòng có công tắc rời ở bảng thắng / thua, quyền sang máy không công tắc; và nhánh chơi một mình (không còn phòng) | ở máy nhận quyền bấm 🔁; rồi bấm «Về làng» (đội đủ cờ: cả đội vào Làng chung, K-251227-223) và mở lại bảng chọn trò | không vào được ván trò khoá bằng 🔁; nút 🔁 mờ hoặc đưa về chỗ chọn trò với 🌀; không treo bảng; nếu quyền sang vì đội trưởng mất sóng (PD-1192): trong hạn giữ chỗ 150 s bạn «⏳ Chờ đội trưởng…», 🚪 bấm được; ≤ 170 s thì bạn đang nối ở chỗ nhỏ nhất lên đội trưởng và có nút đi tiếp (TC-103B-7-1) | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103K-2-2-4 | AC-103K-2-2 | L1–L4 | ván tiếp: xong ván 📜 / 🌀 / 🔦, sảnh dựng lại; đổi chủ phòng sang máy có lựa chọn cũ là trò khoá **Bản 1.0.4 (PD-1217):** đường bấm thật là «Cùng bạn» từ làng chung (AC-102A-4-10); mở sảnh bằng lệnh `openJourneys()` không được ghi Đạt thay | xem trò đang chọn, bấm 🚀 | không thẻ khoá nào được chọn; chọn về 🌀; ✔ và 🚀 chạy 🌀, không bao giờ vào ván của trò khoá | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103K-2-2-5 | AC-103K-2-2 | L1–L4 | mời vào: bé mới vào phòng đang mở (qua danh sách phòng và mã / mật khẩu) sau khi phòng từng chọn trò khoá bằng công tắc rồi chủ có công tắc rời | vào phòng, thành chủ nếu là người còn lại | không thẻ khoá nào được chọn; chọn về 🌀; ✔ và 🚀 chạy 🌀, không bao giờ vào ván của trò khoá; khách thấy đúng trò chủ chọn, không thẻ lạ | ES | High | Nhiều máy | 7 | CHẶN |
| TC-103K-2-2-6 | AC-103K-2-2 | L1–L5 | màn Hành trình: Chơi cùng, thẻ tiếp tục ván dở, bảng nhiệm vụ Làng, biểu tượng giữa Làng, nút Chơi cùng ở bảng Tạm dừng | đi từng lối tới sảnh / ván | không lối nào đặt sẵn hay khởi chạy trò khoá, vùng nhiệm vụ khoá | ES | High | Một máy | 10 | CHẶN |
| TC-103K-2-2-7 | AC-103K-2-2 | L1–L5 | đường dẫn cũ: dấu trang có tham số lạ / cũ (`?md=gate`, `?mode=quiz`, `?gate=0`), lượt chơi dở lưu từ bản có công tắc | mở app bằng từng đường, bấm vào tiếp | tham số lạ không mở trò; `?gate=0` là TẮT: thẻ khoá (PD-1161); lượt dở của trò khoá không vào lại được, app không lỗi | ES | High | Một máy | 7 | CHẶN |
| TC-103K-2-2-8 | AC-103K-2-2 | L5 | vùng đang chọn của 🔦 là vùng nhiệm vụ nay bị khoá (chọn từ trước, hoặc theo đội trưởng cũ) | mở lại phòng, bấm 🚀 | không bắt đầu nhiệm vụ khoá; về vùng nhiệm vụ đạt hoặc 🌀 | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103K-2-3-1 | AC-103K-2-3 | L1–L4 | phòng 2 bé | đội trưởng bấm thẻ khoá; chụp hai máy, bắt tin | chỉ máy đội trưởng hiện thông báo và đọc loa; máy bạn không đổi gì; 0 tin mạng mới | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103K-2-3-2 | AC-103K-2-3 | L1–L4 | phòng 6 bé (`party6`), trong đó 1 bé chờ ở làng riêng | đội trưởng bấm lần lượt thẻ khoá | 5 máy kia không đổi; không bé nào bị đổi trò, mất ✅ hay văng phòng | ES | Medium | Nhiều máy | 8 | SAU |
| TC-103K-2-3-3 | AC-103K-2-3 | L1–L5 | khách (không phải đội trưởng), chạm / phím / tay cầm | thử mở bảng chọn trò; bấm thẻ theo đội trưởng và 🔒 | khách vẫn chỉ thấy trò đội trưởng chọn, cử chỉ nhắc như nay; không thấy hàng thẻ khoá, không nghe câu hẹn | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103K-2-3-4 | AC-103K-2-3 | L1–L4 | chuyển quyền đội trưởng trong phòng | đội trưởng mới mở bảng và bấm thẻ khoá | thông báo hiện ở máy đội trưởng mới; máy cũ không thấy gì | ES | Medium | Nhiều máy | 5 | SAU |
| TC-103K-2-4-1 | AC-103K-2-4 | L1–L3 | đội trưởng có `?gate` / `?lamp` / `?quiz`; bạn dùng bản 1.0.2 thật | đội trưởng chọn trò đã mở trên máy mình, bấm 🚀 | 🚀 mờ 🔒, 🔒🔄 ở dòng bạn; không có câu hẹn ở bất cứ máy nào; thẻ trên máy đội trưởng vẫn sáng; đổi 🌀 thì chơi được | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103K-2-4-2 | AC-103K-2-4 | L4, L5 | đội trưởng mở nhiệm vụ đội; bạn dùng bản cũ thiếu cờ `coop` hoặc cờ riêng của nhiệm vụ | chọn trò, chọn vùng, bấm 🚀 | thẻ 🔦 KHÔNG bị ẩn khi bạn thiếu cờ; 🔒🔄 ở dòng bạn, 🚀 mờ, không câu hẹn (PD-1154) | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103K-2-4-3 | AC-103K-2-4 | L1–L3 | bạn cùng bản mới nhưng không bật công tắc, đội trưởng bật | chọn trò đã bật | xử như bạn thiếu khả năng: 🔒🔄, không câu hẹn, không ai vào ván lỗi | ES | Medium | Nhiều máy | 5 | SAU |
| TC-103K-2-4-4 | AC-103K-2-4 | L1–L3 | một máy thật bản cũ (chưa cập nhật) + một máy thật bản 1.0.3 | vào cùng phòng, đội trưởng 1.0.3 chọn trò | bé bản cũ thấy 🔒🔄, không thấy câu hẹn | MT | Medium | Máy thật | 10 | SAU |
| TC-103K-2-5-1 | AC-103K-2-5 | L1–L4 | khách bản 1.0.2 trong phòng của đội trưởng 1.0.3 | đội trưởng xem bảng, bấm từng thẻ khoá; ghi log tin hai đầu | máy cũ không nhận tin mới hay khoá mới trong tin, 0 lỗi console, không thẻ lạ | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103K-2-1-3 | AC-103K-2-1 | QUÉT | bé mới, bản phát hành, 667×375, chạy kịch bản đi qua MỌI màn: tạo phòng, trong phòng (chủ, khách), chọn vùng, xem to cách chơi, Hành trình (3 bảng con), Đua, Làng, Căn cứ (mọi tab), Trấn Phái (vòng, hàng), album, cẩm nang, cài đặt, bảng thắng / thua; lặp bằng B5 | ở mỗi màn liệt kê phần tử có 🔒 / `aria-disabled` / `disabled` và đo `filter`, độ đục; đối chiếu danh sách L1–L8 + C2 | đo cả 8 chỗ L1..L9 theo tiêu chí AC-103K-1-1 (gồm trạng thái 🔦 đã mở mà một nhiệm vụ chưa đạt cho L5); đọc `disabled` / `aria-disabled`; 0 thẻ khoá 2.1 còn màu (hình hoặc chữ) hoặc hình có độ đục > 0,6; 0 mục L1–L8, C2 bị ẩn (`display:none`, không dựng, giấu ở vòng); 0 nút khoá bấm im (`disabled`) ở C4, C5, C7; mục 2.3 (Thử Đội, truyện tranh, luật trong ván, trần phòng) không có thẻ khoá | ES | High | Một máy | 20 | CHẶN |
| TC-103K-2-1-4 | AC-103K-2-1 | QUÉT | bộ ảnh của ca quét | người soát lật từng ảnh | không thẻ khoá nào còn màu; không chỗ nào «thiếu» so với mục 2.1, 2.2; không có thẻ khoá ngoài danh sách | MN | High | Mắt người | 12 | CHẶN |

### 1.3 Khổ màn, giảm chuyển động

| TC | AC | Chỗ | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-103K-3-1-1 | AC-103K-3-1 | L1–L8, C1–C7 | 667×375 + `?sa=0,44,21,44` rồi `?sa=0,0,21,59`, tay phải và tay trái | mở từng chỗ, bấm thẻ khoá; đo `scrollHeight`, hộp bấm, hộp thông báo | không cuộn dọc; vùng chạm ≥ 44×44 px; thông báo nằm trọn màn, ngoài `--sa-*`, 🔊 và ✖ bấm được | ES | High | Một máy | 15 | CHẶN |
| TC-103K-3-1-2 | AC-103K-3-1 | L1–L8, C1–C7 | 932×430 + `?sa=0,44,21,44` rồi `?sa=0,0,21,59`, tay phải và tay trái | mở từng chỗ, bấm thẻ khoá; đo `scrollHeight`, hộp bấm, hộp thông báo | không cuộn dọc; vùng chạm ≥ 44×44 px; thông báo nằm trọn màn, ngoài `--sa-*`, 🔊 và ✖ bấm được | ES | High | Một máy | 15 | CHẶN |
| TC-103K-3-1-3 | AC-103K-3-1 | L1–L8 | iPad 1024×768, 1180×820, cầm thật một chiếc | như trên | thẻ khoá và thông báo đúng cỡ, không vỡ hàng, không cuộn dọc | ES | High | Một máy | 8 | CHẶN |
| TC-103K-3-1-4 | AC-103K-3-1 | L1–L8 | PC 1280×720, 1920×1080, chuột + bàn phím; thu cửa sổ khi thông báo đang mở | như trên | không cuộn dọc, thông báo giữ trong cửa sổ; rê chuột lên thẻ khoá không làm hiện màu | ES | High | Một máy | 8 | CHẶN |
| TC-103K-3-1-5 | AC-103K-3-1 | L1–L8 | iPhone tai thỏ thật, xoay hai chiều | mở từng chỗ, bấm | tai thỏ / mép không cắt thông báo, 🔒 | MT | Medium | Máy thật | 8 | SAU |
| TC-103K-3-2-1 | AC-103K-3-2 | L1–L8 | bật giảm chuyển động (công tắc game; rồi chỉ theo máy) | bấm thẻ khoá, chụp 2 khung cách 0,2 s | thẻ không rung; thông báo hiện thẳng, không trượt / nhấp nháy | ES | High | Một máy | 5 | CHẶN |
| TC-103K-3-2-2 | AC-103K-3-2 | L1–L8 | giảm chuyển động tắt, quay video | bấm thẻ khoá | ghi hiệu ứng đang có để so; không nhấp nháy quá 3 lần / s | MN | Medium | Mắt người | 4 | SAU |

### 1.4 Công tắc thử và cấu hình phát hành

| TC | AC | Chỗ | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-103K-4-1-1 | AC-103K-4-1 | L1 | `?gate` | xem hàng thẻ, chọn thẻ, ✔, 🚀 (đủ số bé), chơi vào ván | thẻ sáng, có màu, không 🔒, chọn và vào ván được, không hiện câu hẹn; L2, L3, L4 vẫn khoá y như không công tắc | ES | High | Một máy | 5 | CHẶN |
| TC-103K-4-1-2 | AC-103K-4-1 | L2 | `?lamp` | xem hàng thẻ, chọn thẻ, ✔, 🚀 (đủ số bé), chơi vào ván | thẻ sáng, có màu, không 🔒, chọn và vào ván được, không hiện câu hẹn; L1, L3, L4 vẫn khoá y như không công tắc | ES | High | Một máy | 5 | CHẶN |
| TC-103K-4-1-3 | AC-103K-4-1 | L3 | `?quiz` | xem hàng thẻ, chọn thẻ, ✔, 🚀 (đủ số bé), chơi vào ván | thẻ sáng, có màu, không 🔒, chọn và vào ván được, không hiện câu hẹn; L1, L2, L4 vẫn khoá y như không công tắc | ES | High | Một máy | 5 | CHẶN |
| TC-103K-4-1-4 | AC-103K-4-1 | L4 | `?coop` | xem hàng thẻ, chọn thẻ, ✔, 🚀 (đủ số bé), chơi vào ván | thẻ 🔦 sáng và mở cả năm nhiệm vụ đội (mọi nút vùng sáng), chọn và vào ván được; L1, L2, L3 vẫn khoá (PD-1156) | ES | High | Nhiều máy | 5 | CHẶN |
| TC-103K-4-1-5 | AC-103K-4-1 | L1–L4 | `?gate&lamp&quiz&coop` cùng lúc; L6, L7, L8 | xem | bốn thẻ sáng; L6, L7, L8 vẫn khoá | ES | Medium | Một máy | 4 | SAU |
| TC-103K-4-1-6 | AC-103K-4-1 | L1–L4 | `?gate=0`, `?lamp=0`, `?quiz=0`, `?coop=0`; cả trên bản phát hành đã mở trò đó | xem hàng thẻ, bấm từng thẻ | `=0` là tắt: thẻ khoá, đúng câu hẹn chế độ, không vào ván được (PD-1156, PD-1161) | ES | High | Một máy | 6 | CHẶN |
| TC-103K-4-2-1 | AC-103K-4-2 | L1–L4 | 2 cấu hình dữ liệu: `open: false` / cờ tắt, và `open: true`; cho từng trò riêng | dựng danh sách thẻ bằng cùng mã giao diện | khoá thì có trong danh sách với trạng thái khoá và đứng sau; mở thì sáng; không cần sửa tệp `src/ui` | VM | High | Đơn vị | 2 | CHẶN |
| TC-103K-4-2-2 | AC-103K-4-2 | L1–L4 | bản dựng sẽ phát hành, danh sách trò đã qua / chưa qua kiểm trước deploy | mở bản dựng không tham số, đối chiếu từng thẻ | trò qua kiểm sáng, trò không qua khoá; không trò nào biến mất | TB | High | Một máy | 8 | CHẶN |
| TC-103K-4-3-1 | AC-103K-4-3 | L5 | mỗi nhiệm vụ vùng một khoá (`open` của nhiệm vụ): lần lượt tắt từng cái | đọc danh sách nút vùng | đúng một vùng khoá, các vùng kia mở | VM | High | Đơn vị | 2 | CHẶN |
| TC-103K-4-3-2 | AC-103K-4-3 | L5 | bé B5, 🔦 mở, một nhiệm vụ chưa đạt, 2 bé; lặp với bé chưa hạ trùm vùng đó | bấm vùng khoá; rồi chọn và chơi một vùng khác | vùng khoá đọc «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» kể cả khi cũng chưa hạ trùm (PD-1155); vùng khác vào ván bình thường | ES | High | Nhiều máy | 10 | CHẶN |
| TC-103K-4-4-1 | AC-103K-4-4 | L6 | `t4Live` tắt; Hộ vệ, Xạ thủ, Pháp sư, cả hai Lối (6 Lối), vòng và hàng; đối chứng Sát Thủ, Dược Sĩ, Gọi Thú (PD-1166) | mở Trấn Phái, bấm ô tầng 4 | 6 Lối đều có ô tầng 4 khoá, đọc «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!», kể cả bé chưa đủ cấp (không hiện «Cấp n»); Sát Thủ, Dược Sĩ, Gọi Thú KHÔNG có ô tầng 4 | ES | High | Một máy | 10 | CHẶN |
| TC-103K-4-4-2 | AC-103K-4-4 | L6 | bản dựng đổi cấu hình `t4Live` bật (không có công tắc đường dẫn, PD-1160): bé thiếu cấp, thiếu Thử Luyện, đủ cả hai | mở Trấn Phái, bấm ô tầng 4 | về đúng khoá theo cấp / Thử Luyện, có màu theo thiết kế, không câu hẹn; đủ điều kiện thì dùng được | ES | High | Một máy | 8 | CHẶN |
| TC-103K-4-5-1 | AC-103K-4-5 | L9 | đã mở 5 vùng (B5), không công tắc; và lần nữa với `?coop=0`; 667×375 | Hành trình → bảng nhiệm vụ của lần lượt 5 vùng, chụp | mỗi vùng có nhiệm vụ đội chưa mở: dòng VẪN CÓ (tên, hình thấy), xám mờ, 🔒 giữ màu, không bị ẩn; nhiệm vụ phụ khác như cũ | ES | High | Một máy | 10 | CHẶN |
| TC-103K-4-5-2 | AC-103K-4-5 | L9 | như trên; chạm, Enter, Space, tay cầm; Đọc to bật | bấm dòng khoá của từng vùng | đọc và hiện đúng «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» trong ≤ 0,3 s; nút không `disabled`; không vào ván, không ghi bản lưu, không gửi tin; đóng thì tiêu điểm về dòng vừa bấm | ES | High | Một máy | 10 | CHẶN |
| TC-103K-4-5-3 | AC-103K-4-5 | L9 | `?coop`; và cấu hình nhiệm vụ đã mở; một bé | mở bảng 5 vùng, bấm dòng nhiệm vụ đội | dòng sáng, không 🔒, một mình vào được ván | ES | High | Một máy | 8 | CHẶN |
| TC-103K-4-5-4 | AC-103K-4-5 | L9 | bé thiếu cấp VÀ nhiệm vụ chưa mở | bấm dòng | nói câu «chưa mở» («Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!»), không phải «Lên cấp {n} để mở» | ES | High | Một máy | 3 | CHẶN |
| TC-103K-4-6-1 | AC-103K-4-6 | L10 | hệ tắt (`?he=0`); Cẩm nang, 667×375 | bấm thẻ «Hệ» bằng chạm, Enter, Space, tay cầm | thẻ xám mờ CẢ CHỮ, 🔒 giữ màu, không `disabled`; không đổi trang; hiện và đọc «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!» | ES | High | Một máy | 5 | CHẶN |
| TC-103K-4-6-2 | AC-103K-4-6 | L11 | hệ bật, phản ứng tắt (`?he&hx=0`) | mở trang «Hệ», bấm từng ô phản ứng (chạm, phím, tay cầm) | đủ 6 ô, xám mờ, 🔒; bấm nghe «Phần này sẽ mở ở phiên bản tiếp theo. Hẹn gặp lại nhé!», không đọc tên phản ứng | ES | High | Một máy | 6 | CHẶN |
| TC-103K-4-6-3 | AC-103K-4-6 | L10, L11 | `?he&hx` bật, bé chưa thấy phản ứng nào nổ; rồi `=0` | mở Cẩm nang, bấm thẻ và ô | thẻ sáng, mở trang; ô chưa nổ chỉ mờ, KHÔNG 🔒, bấm đọc tên; đặt `=0` thì khoá lại | ES | High | Một máy | 5 | CHẶN |

### 1.5 Khoá mở bằng chơi

| TC | AC | Chỗ | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-103K-5-1-1 | AC-103K-5-1 | C2 | bé mới làm chủ phòng, 🌀 rồi 🔦, vùng chưa mở | bấm bằng chạm, rồi Enter / Space, rồi tay cầm; Đọc to bật | «Hạ 👑 {boss} để mở» đúng tên trùm vùng liền trước; 4 vùng khoá hiện đủ (không ẩn), vùng đang chọn không đổi; không đổi màn; loa đọc bằng giọng thu sẵn cùng giọng, bỏ hình 👑 📜 (PD-1158); nút tới được bằng phím và tay cầm | ES | High | Một máy | 6 | CHẶN |
| TC-103K-5-1-2 | AC-103K-5-1 | C4 | Hành trình, thẻ Boss khoá (còn 1, rồi còn nhiều nhiệm vụ chính) | bấm bằng chạm, rồi Enter / Space, rồi tay cầm; Đọc to bật | «Xong thêm {N} nhiệm vụ 📜 để mở», N đúng số còn thiếu; không mở bảng độ khó; không đổi màn; loa đọc bằng giọng thu sẵn cùng giọng, bỏ hình 👑 📜 (PD-1158); nút tới được bằng phím và tay cầm | ES | High | Một máy | 6 | CHẶN |
| TC-103K-5-1-3 | AC-103K-5-1 | C5 | boss vùng cuối, chưa thanh tẩy Rồng, mức Rất khó | bấm bằng chạm, rồi Enter / Space, rồi tay cầm; Đọc to bật | «Mở sau khi thanh tẩy Rồng»; mức đang chọn không đổi, không vào trận; không đổi màn; loa đọc bằng giọng thu sẵn cùng giọng, bỏ hình 👑 📜 (PD-1158); nút tới được bằng phím và tay cầm | ES | High | Một máy | 6 | CHẶN |
| TC-103K-5-1-4 | AC-103K-5-1 | C6 | nhiệm vụ 🔒 cấp; nhiệm vụ 🔒 vì nhiệm vụ trước | bấm bằng chạm, rồi Enter / Space, rồi tay cầm; Đọc to bật | lần lượt «Lên cấp {n} để mở» / «Xong nhiệm vụ trước để mở», n đúng cấp yêu cầu; không bắt đầu nhiệm vụ; không đổi màn; loa đọc bằng giọng thu sẵn cùng giọng, bỏ hình 👑 📜 (PD-1158); nút tới được bằng phím và tay cầm; vừa thiếu cấp vừa thiếu nhiệm vụ trước thì nói câu cấp (PD-1159) | ES | High | Một máy | 6 | CHẶN |
| TC-103K-5-1-5 | AC-103K-5-1 | C7 | Căn cứ, ba bộ trang trí map khoá | bấm bằng chạm, rồi Enter / Space, rồi tay cầm; Đọc to bật | mỗi bộ «Hạ 👑 {boss} để mở» đúng trùm của cờ mở bộ; bộ đang dùng không đổi; không đổi màn; loa đọc bằng giọng thu sẵn cùng giọng, bỏ hình 👑 📜 (PD-1158); nút tới được bằng phím và tay cầm | ES | High | Một máy | 6 | CHẶN |
| TC-103K-5-1-6 | AC-103K-5-1 | C1 | Hành trình, 4 vùng khoá (bé mới); chạm, phím, tay cầm | bấm vùng khoá | giữ «Hạ 👑 {boss} để mở» như trước; vùng không đổi; không câu hẹn | ES | High | Một máy | 4 | CHẶN |
| TC-103K-5-1-7 | AC-103K-5-1 | C3 | Làng, 4 cổng khoá (bé mới); «Dùng» chạm, E, tay cầm | bấm ở từng cổng | giữ câu cổng hiện có «Cổng <tên> còn khóa — thanh tẩy boss vùng trước để mở.»; không mở màn | ES | High | Một máy | 5 | CHẶN |
| TC-103K-5-1-8 | AC-103K-5-1 | C8 | chiêu khoá cấp, tầng Trấn Phái khoá cấp / Thử Luyện, đồ 🔒 cấp, lò rèn, ô thú, tem album; so bản f851ccfd | bấm từng mục | y như bản trước: cùng lời / tiến độ, không câu hẹn, không bị đổi sang kiểu thẻ khoá 2.1 | ES | Medium | Một máy | 10 | CHẶN |
| TC-103K-5-1-9 | AC-103K-5-1 | C2 | phòng 2 bé: đội trưởng bấm vùng khoá ở 🌀 (🔦 là thẻ khoá với bé mới) | chụp hai máy, bắt tin | chỉ máy đội trưởng hiện cách mở; bạn không đổi; không bắt đầu được ván ở vùng khoá | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103K-5-1-10 | AC-103K-5-1 | C9 | đội trưởng đã mở ít vùng, có nhiệm vụ đội mở nhưng không nằm ở vùng đội trưởng đã mở; và trường hợp vùng đang chọn không có nhiệm vụ nhưng vùng đã mở khác có | mở hàng thẻ, bấm 🔦 | có vùng đã mở mang nhiệm vụ: thẻ mở và chọn vùng đó; không có: thẻ khoá (không ẩn), «Hạ 👑 {boss} để mở» của vùng gần nhất có nhiệm vụ mở (PD-1154) | ES | High | Một máy | 6 | CHẶN |
| TC-103K-5-1-11 | AC-103K-5-1 | C2, C4–C7, C9 | danh sách mọi câu cách mở (đủ mọi {boss}, {N}, {n}) + manifest giọng | tra từng câu | mỗi câu có mp3 thu sẵn cùng giọng, chữ nguồn bỏ 👑 📜, tệp tồn tại | VM | High | Đơn vị | 1 | CHẶN |
| TC-103K-5-2-1 | AC-103K-5-2 | C1–C8 | mọi chuỗi của khoá «mở bằng chơi» (hàm dựng câu + dữ liệu) | quét chuỗi | 0 chỗ chứa «phiên bản tiếp theo» hay «Hẹn gặp lại» | VM | High | Đơn vị | 2 | CHẶN |
| TC-103K-5-2-2 | AC-103K-5-2 | C1–C8 | **GỘP → K-5-1-1..7 (M4-103 v1.04, không chạy riêng).** bé mới, mọi màn ở mục 2.2, bắt mọi thông báo và lời đọc | bấm hết mục khoá | không lần nào hiện / đọc câu hẹn | ES | High | Một máy | 10 | CHẶN |
| TC-103K-5-3-1 | AC-103K-5-3 | C1, C2, C3 | B0 hạ boss Rừng | mở lại Hành trình, phòng, vào Làng | Mỏ hết mờ, hết 🔒, chọn / vào được ở cả ba chỗ; vùng khác vẫn khoá | ES | High | Một máy | 7 | CHẶN |
| TC-103K-5-3-2 | AC-103K-5-3 | C4, C5, C6 | xong nhiệm vụ cuối trước boss; thanh tẩy Rồng; lên đủ cấp; xong nhiệm vụ trước | mở lại màn (không tải lại app) | thẻ Boss, mức Rất khó, nhiệm vụ: sáng, không 🔒, bấm vào làm đúng việc, không hiện câu cách mở | ES | High | Một máy | 10 | CHẶN |
| TC-103K-5-3-3 | AC-103K-5-3 | C7 | hạ trùm của cờ bộ map | mở lại Căn cứ | bộ hết 🔒, chọn dùng được, giữ sau tải lại | ES | Medium | Một máy | 5 | SAU |

## 2. AC mơ hồ hoặc chưa đo được (cho Mia)

**Q-1..Q-8 ĐÃ TRẢ LỜI** (PD-1154..1161, US v1.01 @ `6dcfd19c`); bảng giữ để truy vết, ca ở mục 1 đã theo câu trả lời.

| # | AC / mục | Vướng | Đề xuất (chỉ đề xuất) |
|---|---|---|---|
| Q-1 | L4, 2-4 | PD-897 ẩn thẻ 🔦 khi bạn thiếu cờ `coop`; mã còn ẩn khi vùng đang chọn không có nhiệm vụ đội. PD-1146 bỏ luật ẩn nhưng US không nói hai trường hợp này | Luôn hiện thẻ; thiếu cờ bạn thì 🚀 mờ + 🔒🔄; vùng không có nhiệm vụ thì chọn vùng khác |
| Q-2 | L5, C2 | Một nút vùng vừa chưa mở (trùm) vừa nhiệm vụ chưa đạt thì nói câu nào | «Phần này…» (bé làm gì cũng chưa được) |
| Q-3 | 4-1, 4-3 | Không nêu tên công tắc thử cho cờ riêng từng nhiệm vụ (K-260101-310); `?coop` có mở cả 4 nút vùng không | `?coop` mở cả bốn |
| Q-4 | 1-1 | `grayscale(1)`, độ đục ≤ 0,6 áp cho cả thẻ hay chỉ hình; cả thẻ thì tên khó đạt 4,5:1; «🔒 rõ» không có số | Chỉ hình; 🔒 cạnh ≥ 16 px, tương phản ≥ 3:1 |
| Q-5 | 5-1, 1-6 | Câu có {boss}, {N}, {n} đọc bằng giọng thu sẵn hay giọng máy; manifest chỉ kiểm được hai câu hẹn | Nói rõ nguồn giọng |
| Q-6 | C6 | Nhiệm vụ vừa thiếu cấp vừa thiếu nhiệm vụ trước thì nói câu nào | Câu cấp trước (như `storyStatus`) |
| Q-7 | 4-4 | Không có công tắc thử cho `t4Live`: ca «bật» cần bản dựng cấu hình khác | Ghi chấp nhận kiểm bằng cấu hình |
| Q-8 | 2-2, 4-1 | Công tắc thử bật khi có tham số, kể cả `?gate=0`; bản phát hành vẫn nhận tham số này nên ai biết đường dẫn thì vào được trò khoá | PO xác nhận chấp nhận |

H-c (bày L7, L8) còn chờ chủ dự án; ca viết theo mặc định.

## 3. Ma trận AC ↔ TC (24 / 24, AC chưa phủ: 0)

| AC | Số ca | TC |
|---|---|---|
| AC-103K-1-1 | 9 | TC-103K-1-1-1, TC-103K-1-1-2, TC-103K-1-1-3, TC-103K-1-1-4, TC-103K-1-1-5, TC-103K-1-1-6, TC-103K-1-1-7, TC-103K-1-1-8, TC-103K-1-1-9 |
| AC-103K-1-2 | 7 | TC-103K-1-2-1, TC-103K-1-2-2, TC-103K-1-2-3, TC-103K-1-2-4, TC-103K-1-2-5, TC-103K-1-2-6, TC-103K-1-2-7 |
| AC-103K-1-3 | 3 | TC-103K-1-3-1, TC-103K-1-3-2, TC-103K-1-3-3 |
| AC-103K-1-4 | 5 | TC-103K-1-4-1, TC-103K-1-4-2, TC-103K-1-4-3, TC-103K-1-4-4, TC-103K-1-4-5 |
| AC-103K-1-5 | 3 | TC-103K-1-5-1, TC-103K-1-5-2, TC-103K-1-5-3 |
| AC-103K-1-6 | 5 | TC-103K-1-6-1, TC-103K-1-6-2, TC-103K-1-6-3, TC-103K-1-6-4, TC-103K-1-6-5 |
| AC-103K-1-7 | 5 | TC-103K-1-7-1, TC-103K-1-7-2, TC-103K-1-7-3, TC-103K-1-7-4, TC-103K-1-7-5 |
| AC-103K-1-8 | 2 | TC-103K-1-8-1, TC-103K-1-8-2 |
| AC-103K-2-1 | 4 | TC-103K-2-1-1, TC-103K-2-1-2, TC-103K-2-1-3, TC-103K-2-1-4 |
| AC-103K-2-2 | 8 | TC-103K-2-2-1, TC-103K-2-2-2, TC-103K-2-2-3, TC-103K-2-2-4, TC-103K-2-2-5, TC-103K-2-2-6, TC-103K-2-2-7, TC-103K-2-2-8 |
| AC-103K-2-3 | 4 | TC-103K-2-3-1, TC-103K-2-3-2, TC-103K-2-3-3, TC-103K-2-3-4 |
| AC-103K-2-4 | 4 | TC-103K-2-4-1, TC-103K-2-4-2, TC-103K-2-4-3, TC-103K-2-4-4 |
| AC-103K-2-5 | 1 | TC-103K-2-5-1 |
| AC-103K-3-1 | 5 | TC-103K-3-1-1, TC-103K-3-1-2, TC-103K-3-1-3, TC-103K-3-1-4, TC-103K-3-1-5 |
| AC-103K-3-2 | 2 | TC-103K-3-2-1, TC-103K-3-2-2 |
| AC-103K-4-1 | 6 | TC-103K-4-1-1, TC-103K-4-1-2, TC-103K-4-1-3, TC-103K-4-1-4, TC-103K-4-1-5, TC-103K-4-1-6 |
| AC-103K-4-2 | 2 | TC-103K-4-2-1, TC-103K-4-2-2 |
| AC-103K-4-3 | 2 | TC-103K-4-3-1, TC-103K-4-3-2 |
| AC-103K-4-4 | 2 | TC-103K-4-4-1, TC-103K-4-4-2 |
| AC-103K-4-5 | 4 | TC-103K-4-5-1, TC-103K-4-5-2, TC-103K-4-5-3, TC-103K-4-5-4 |
| AC-103K-4-6 | 3 | TC-103K-4-6-1, TC-103K-4-6-2, TC-103K-4-6-3 |
| AC-103K-5-1 | 11 | TC-103K-5-1-1, TC-103K-5-1-2, TC-103K-5-1-3, TC-103K-5-1-4, TC-103K-5-1-5, TC-103K-5-1-6, TC-103K-5-1-7, TC-103K-5-1-8, TC-103K-5-1-9, TC-103K-5-1-10, TC-103K-5-1-11 |
| AC-103K-5-2 | 2 | TC-103K-5-2-1, TC-103K-5-2-2 |
| AC-103K-5-3 | 3 | TC-103K-5-3-1, TC-103K-5-3-2, TC-103K-5-3-3 |

## Lệnh đếm (chạy ở gốc repo)

```
grep -c '^| TC-103K' Docs/qa/TC-103-PHAN-KHOA.md
grep '^| TC-103K' Docs/qa/TC-103-PHAN-KHOA.md | awk -F'|' '{print $2}' | sort | uniq -d   # phải rỗng
```

## Lịch sử

- v1.01 · 2027-01-02 · (QC) June · K-260101-341: theo US v1.01 (PD-1154..1161); +3 ca (4-1-6, 5-1-10 C9, 5-1-11); 95 ca.
- v1.00 · 2027-01-02 · (QC) June · bản đầu, thẻ K-260101-338: 92 ca, 22 AC. Chưa chạy.
- GỘP (2027-01-02, K-260101-341, June): 19 ca đánh dấu «GỘP →», chi tiết ở M4-103 mục 4.3.
- v1.02 (2027-01-02, K-260101-352, June): theo US v1.03: +4 ca AC-103K-4-5 (L9), 1-1-x chữ xám không bắt mờ, 4-4-1 ba nghề (PD-1162, 1166); 99 ca.
- v1.03 (2027-01-02, K-260101-365, June): +3 ca AC-103K-4-6 (L10, L11, PD-1172).
- v1.04 (2027-01-02, K-260101-372, June): K-2-2-3 gắn «chờ 379».
- v1.05 (2027-01-02, K-260101-387, June): K-2-2-3 nối PD-1192; K-5-1-9 thử ở 🌀 (ghi chú K-350).
- v1.06 (2027-01-02, K-260101-434, June): K-2-2-3 theo K-251227-223.
- v1.07 (2027-01-03, K-260101-472, June): K-2-2-4 dời 1.0.4 (PD-1217).
