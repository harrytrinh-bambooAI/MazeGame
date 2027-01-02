# TC · 1.0.3 nhập lại ID, gói gửi thô, máy bản cũ ghi đè
Phiên bản: v1.00 · 2027-01-03 · (QC) June (QT-4) · thẻ K-260101-478 · trạng thái: chờ QC lead duyệt; chưa chạy ca nào

Nguồn: `US-103-NHAP-ID.md` v1.00 (AC-103N-1-1..8, PD-1223), PD-1219, PD-1222 (`docs/us-093` @ `2230918a`); `K-174.md` mục 6, `K-451-BEN.md`, `K-465-BEN.md`. Mã ca dùng chữ **I** (chữ N đã thuộc nhiệm vụ đội vùng).

«Còn nợ» = máy từng bị đá, nhập đúng ID, chưa nhận được bản máy chủ. Lúc viết, phần «còn nợ» **chưa có trong mã** (`wip/103-next` @ `e97d2be2`): ca 1-1, 1-2, 1-4, 1-5, 1-8 chưa chạy được cho tới khi Dev làm.

**22 ca**, tất cả CHẶN. Chỉ ID thử, máy chủ cục bộ; không gọi máy chủ thật.

## 1. Nhập lại ID (US-103-NHAP-ID)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103I-1-1-1 | AC-103N-1-1 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; vitest dựng độ trễ: mỗi lượt hỏi 1,7 giây, rồi 2,5 giây | nhập đúng ID; để chạy tới hết hạn chờ; vào màn chọn bé | không vào chơi bằng bản cũ; chờ ở màn nhập ID; bỏ chờ thì hiện và đọc «📶 Chưa có mạng», nhập lại để thử; máy chủ không nhận lượt `PUT` nào mang bản cũ | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-1-2 | AC-103N-1-1 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; mỗi lượt hỏi 1,3 giây (mốc trước đây chưa dính, K-465 B-1) và 3,5 giây (quá hạn đăng nhập 3 giây) | nhập đúng ID | 1,3 giây: nhận bản máy chủ rồi mới vào, bé cấp 9. 3,5 giây: không vào chơi bằng bản cũ; chờ ở màn nhập ID; bỏ chờ thì hiện và đọc «📶 Chưa có mạng», nhập lại để thử; máy chủ không nhận lượt `PUT` nào mang bản cũ | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-1-3 | AC-103N-1-1 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; trình duyệt, chặn đường gọi `/api/accounts` cho chậm 1,7 rồi 2,5 giây; 667×375 | nhập ID, nhìn màn hình, chờ; bấm quay lại; nhập lại | màn nhập ID giữ nguyên trong lúc chờ, không thêm màn hay câu mới; câu 📶 hiện và đọc; không thấy Làng bằng bé cấp 1 | TB | High | Một máy | 8 | CHẶN |
| TC-103I-1-1-4 | AC-103N-1-1 · PD-1223 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; máy chủ trả 5xx: (a) lượt đăng nhập trả 500 / 503; (b) đăng nhập được nhưng lượt lấy bản lưu trả 5xx; sau đó máy chủ khỏi | nhập ID lúc lỗi; chờ; nhập lại khi máy chủ khỏi | lúc lỗi: không vào chơi bằng bản cũ; chờ ở màn nhập ID; bỏ chờ thì hiện và đọc «📶 Chưa có mạng», nhập lại để thử; máy chủ không nhận lượt `PUT` nào mang bản cũ. Khỏi: nhận bản máy chủ, cấp 9, rồi mới vào | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-1-5 | AC-103N-1-1 · PD-1223 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; mất mạng giữa lúc đang nhập, rồi có mạng lại | nhập ID; cắt mạng; nối lại; nhập lại ID | mất mạng: câu 📶, không vào; có lại: nhận bản máy chủ rồi mới vào; không mất đồ, vàng ở máy chủ | TB | High | Một máy | 8 | CHẶN |
| TC-103I-1-2-1 | AC-103N-1-2 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; bản máy chủ về được (trễ ngắn và trễ 2,5 giây ở lượt thử lại) | nhập ID, ghi nhật ký yêu cầu tới máy chủ | chỉ vào khi đã nhập xong; cấp, vàng, đồ đúng bản máy chủ; trước đó không có lượt `PUT` nào | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-3-1 | AC-103N-1-3 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; mạng chậm đều 2,5 giây mỗi lượt, không đứt | nhập ID, chờ; nếu bỏ thì thử lại đúng một lần | vào được (chờ hoặc một lần thử lại), bé cấp 9; không lặp mãi «📶» | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-4-1 | AC-103N-1-4 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; đang còn nợ; mạng chậm | đóng hẳn app, mở lại, chọn bé đó trong danh sách | không cho chơi; đưa về nhập ID / thử lại như 1-1 | TB | High | Một máy | 8 | CHẶN |
| TC-103I-1-4-2 | AC-103N-1-4 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; đang còn nợ; máy mất mạng | đóng hẳn app, mở lại khi không mạng, chọn bé đó; rồi nối mạng, thử lại | không mạng: vẫn không cho chơi, câu 📶; có mạng: nhận bản máy chủ rồi vào | TB | High | Một máy | 8 | CHẶN |
| TC-103I-1-5-1 | AC-103N-1-5 | máy có 2 bé: bé A còn nợ, bé B bình thường; 667×375 và 932×430 | ở màn chờ của A bấm quay lại; chọn B, chơi; quay lại chọn A | B chơi và lưu bình thường; màn chờ luôn có nút quay lại bấm được (≥ 44 px); A vẫn chờ bản máy chủ | TB | High | Một máy | 8 | CHẶN |
| TC-103I-1-6-1 | AC-103N-1-6 | máy KHÔNG bị đá, đã có ID và bé; mất mạng | mở app, chọn bé, chơi một màn; đóng, mở lại; nối mạng | vào chơi offline như cũ, không hỏi ID; nối mạng thì phần vừa chơi được đẩy lên | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-7-1 | AC-103N-1-7 | máy bị đá; máy chủ có ID nhưng chưa có bản lưu nào | nhập ID | vào ngay, không chờ thêm; bản trên máy được đẩy lên | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-7-2 | AC-103N-1-7 | máy bị đá; bản máy chủ do app mới hơn ghi | nhập ID | «🔄» như hiện nay; không nhận phiên, không ghi gì ở máy hay máy chủ (nối bài TC-100-1-4) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-1-8-1 | AC-103N-1-8 | Máy từng bị đá («còn nợ»); máy chủ giữ bản cấp 9, máy này giữ bản cấp 1; nhập bản máy chủ lỗi mãi: (a) máy đầy, (b) tên trùng bé khác | nhập ID, thử lại 3 lần; bấm quay ra | không vào, không đẩy; bản máy chủ nguyên; quay ra được; đúng một dòng nhật ký lỗi. Giới hạn đã biết: câu 📶 không nói đúng lý do, không ghi lỗi | VM | High | Đơn vị | 1 | CHẶN |

## 2. Gói lớn gửi thô (PD-1222)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103I-2-1-1 | PD-1222 | máy không nén được (không có `CompressionStream`, iOS < 16.4); bé 3.002 món, bản lưu trên 512 KB; token đúng | đồng bộ (`PUT` thân thô); máy khác nhập ID; máy cũ nhập lại ID | `PUT` được nhận; máy khác thấy đủ 3.002 món; máy cũ nhập lại không mất món nào | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-2-1-2 | PD-1222 | như trên; thân thô quá 4 MB, token đúng | gửi `PUT`; đọc lại máy chủ và nhật ký lỗi của app | 413; bản trên máy chủ không đổi; app ghi đúng một dòng nhật ký, không lặp theo lần thử; máy không mất gì. Giới hạn đã biết (K-451-BEN S-2): khoảng 9.600 món | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-2-1-3 | PD-1222 | thân thô trên 512 KB, token sai / đã bị đá; và không gửi token | gửi `PUT`; đọc lại máy chủ | token sai hoặc cũ: 409 `session_replaced`; không token: 404; cả hai không ghi gì, bản máy chủ nguyên | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-2-1-4 | PD-1222 | đăng ký (chưa đăng nhập) gói trên 512 KB | `POST /api/accounts` | 413; trần đăng ký và thân nén giữ như cũ | VM | Medium | Đơn vị | 1 | CHẶN |

## 3. Máy bản cũ ghi đè (K-174 mục 6)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103I-3-1-1 | K-174 mục 6 · PD-1219 | chuỗi 1–6: máy hai 0.9.6 nhập ID; máy một lên bản mới, nhập lại, chơi +1000 vàng; máy hai (0.9.6) nhập lại ID, chơi, rồi lên bản mới; máy một nhập lại ID. Đối chứng: máy hai chạy bản mới từ đầu | chạy chuỗi với mã app 0.9.6 chép trong bài và máy chủ mới | +1000 vàng còn nguyên ở máy chủ và máy một; 0.9.6 không lấy được phiên của bản lưu nó không đọc được | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-3-1-2 | K-174 mục 6 · PD-1219 | hai bản production thật (v0.9.6 và bản ứng viên), service worker bật, ID thử, kho tại máy | như K-174 mục 6, sáu bước, máy hai để tab mở từ trước | không mất dữ liệu ở máy chủ lẫn máy một; máy hai thấy 🔒 📱, không kẹt «game gặp trục trặc»; lên bản mới thì nhận bản máy chủ | TB | High | Nhiều máy | 20 | CHẶN |
| TC-103I-3-1-3 | K-174 mục 6 | máy 0.9.6 chưa có bé; máy chủ giữ bản số 6; máy khác đang chơi | máy 0.9.6 nhập ID | không lấy được phiên; máy đang chơi không bị đá | VM | High | Đơn vị | 1 | CHẶN |
| TC-103I-3-1-4 | K-174 mục 6 | máy 0.9.6 đơn độc; máy chủ bản số 4 | nhập ID, chơi, đóng mở, nhập lại | vẫn lấy phiên, lưu và nhập lại được như trước | VM | Medium | Đơn vị | 1 | CHẶN |

## Lịch sử
- v1.00 · 2027-01-03 · (QC) June · bản đầu.
