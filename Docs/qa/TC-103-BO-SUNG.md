# TC · 1.0.3 bổ sung: Phép Kích Phép tầng 3 và nhận bản lưu
Phiên bản: v1.00 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-434 · trạng thái: chờ QC lead duyệt; chưa chạy ca nào

Nguồn: `.claude/review/K-317.md` (đề xuất `threshold: 2` cho tầng 3; thẻ 431 đang làm, chưa thấy commit và chưa có PD: ca 1-x là **TẠM**), `.claude/review/K-416.md` V-2 (thẻ 419).

**10 ca** · CHẶN 10 (52 phút, chưa đo). Cột AC ghi mã bản soát vì chưa có AC.

## 1. Phép Kích Phép tầng 3

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103S-1-1 | K-317 | vitest sim: Pháp Sư, Phép Kích Phép tầng 3, chiêu kế đã hồi và đủ mana | tự tung chiêu 6 lần liền | chỉ lần 2, 4, 6 kích chiêu nối (3 lần); chiêu nối không tự đếm tiếp; sát thương nối ×2 như cũ | VM | High | Đơn vị | 1 | CHẶN |
| TC-103S-1-2 | K-317 | vitest: tầng 0, 1, 2, 4 và Lối khác | đọc số lần kích như trên | không đổi so trước thẻ 431 (T0 mỗi 3, T1 / T2 mỗi 2, T4 mỗi lần) | VM | Medium | Đơn vị | 1 | CHẶN |
| TC-103S-1-3 | K-317 | một mình, Pháp Sư tầng 3, đấu quái và trùm | tung chiêu 6 lần, đếm số lần chiêu nối bắn (hình / tiếng / số sát thương) | đúng 3 lần, ở lần thứ 2, 4, 6; thanh / dấu đếm (nếu có) khớp | ES | High | Một máy | 6 | CHẶN |
| TC-103S-1-4 | K-317 | phòng 2 bé, Pháp Sư là CHỦ rồi là KHÁCH (trễ 220 ms) | mỗi vai tung 6 lần | đúng 3 lần trên cả hai máy; máy khách không bắn thừa hay thiếu; bạn không bị đổi bộ đếm | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103S-1-5 | K-317 | như 1-4; tung lẻ 1 lần rồi hết ván / rời ván | 🔁 hoặc về Làng, vào ván mới, tung 2 lần; làm cả một mình | ván mới đếm lại từ 0: lần 1 không kích, lần 2 kích | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103S-1-6 | K-317 | bảng Trấn Phái và mọi chỗ mô tả tầng 3; 667×375, 932×430 | đọc chữ mô tả tầng 3 | nói đúng «mỗi 2 lần tung» (không còn nghĩa «mỗi lần»), không cắt chữ, không cuộn; câu chữ chính xác lấy theo thẻ 431 | ES | High | Một máy | 4 | CHẶN |

## 2. Nhận bản lưu không nuốt việc của bé khác

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103S-2-1 | K-416-V2 | vitest: kho giả ghi chậm; một máy có bé A, bé B | kéo bản máy chủ của bé A (`importCharacter`); trong lúc đợi sao lưu, bé B bán đồ / nhận vàng | sau cùng: A là bản máy chủ, B giữ đủ lệnh vừa ghi; lặp 12 lượt không mất lần nào | VM | High | Đơn vị | 1 | CHẶN |
| TC-103S-2-2 | K-416-V2 | hai bé một máy; bé A đã chơi thêm ở máy khác cùng ID; máy này đang chơi bé B ở Căn cứ | chờ đồng bộ tự chạy (60 s) trong lúc bé B bán / rèn / nhận thưởng liên tục 2 phút; tải lại app | bé B còn đủ mọi việc vừa làm (vàng, đồ, cấp); bé A nhận bản mới; 0 lỗi console | ES | High | Một máy | 10 | CHẶN |
| TC-103S-2-3 | K-416-V2 | hai máy một tài khoản (ID), mỗi máy một bé đang chơi | máy 1 chơi bé B, máy 2 chơi bé A và đồng bộ; rồi máy 1 đồng bộ trong lúc bé B đang ghi | không việc nào của bé B bị nuốt; bản bé A trên máy 1 đúng bản máy 2; không nhân đôi đồ / vàng. Luật «mỗi ID một phiên» giữ như cũ | ES | High | Nhiều máy | 12 | CHẶN |
| TC-103S-2-4 | K-416-V2 | vitest: đang có một lượt sao lưu chạy (cửa sổ dài hơn) | như 2-1 | như 2-1 | VM | Medium | Đơn vị | 1 | CHẶN |

## Lịch sử
- v1.00 · 2027-01-02 · (QC) June · bản đầu, K-260101-434.
