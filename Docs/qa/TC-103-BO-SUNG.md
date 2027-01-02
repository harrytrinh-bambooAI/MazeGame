# TC · 1.0.3 bổ sung: Phép Kích Phép tầng 3 và nhận bản lưu
Phiên bản: v1.02 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-434 · trạng thái: chờ QC lead duyệt; chưa chạy ca nào

Nguồn: `.claude/review/K-317.md` (đề xuất `threshold: 2` cho tầng 3; thẻ 431 đang làm, chưa thấy commit và chưa có PD: ca 1-x là **TẠM**), `.claude/review/K-416.md` V-2 (thẻ 419).

**16 ca** · CHẶN 16 (101 phút, chưa đo). Cột AC ghi mã bản soát vì chưa có AC.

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
| TC-103S-2-2 | K-416-V2 | hai bé một máy; bé A đã chơi thêm ở máy khác cùng ID; máy này đang chơi bé B ở Căn cứ | chờ đồng bộ tự chạy (60 s) trong lúc bé B bán / rèn / nhận thưởng liên tục 2 phút; tải lại app | bé B còn đủ mọi việc vừa làm (vàng, đồ, cấp); bé A nhận bản mới sau khi nhập lại ID (PD-1223, PD-1225); không có lỗi console nào khác ngoài đúng dòng 409 của địa chỉ tài khoản (máy chủ từ chối phiên đã bị máy khác thay: đúng, mỗi ID một phiên) | ES | High | Một máy | 10 | CHẶN |
| TC-103S-2-3 | K-416-V2 | hai máy một tài khoản (ID), mỗi máy một bé đang chơi | máy 1 chơi bé B, máy 2 chơi bé A và đồng bộ; rồi máy 1 đồng bộ trong lúc bé B đang ghi | không việc nào của bé B bị nuốt; sau khi nhập lại ID, bản bé A trên máy 1 đúng bản máy 2 (PD-1223, PD-1225); không nhân đôi đồ / vàng. Luật «mỗi ID một phiên» giữ như cũ; không có lỗi console nào khác ngoài đúng dòng 409 của địa chỉ tài khoản (máy chủ từ chối phiên đã bị máy khác thay: đúng, mỗi ID một phiên) | ES | High | Nhiều máy | 12 | CHẶN |
| TC-103S-2-4 | K-416-V2 | vitest: đang có một lượt sao lưu chạy (cửa sổ dài hơn) | như 2-1 | như 2-1 | VM | Medium | Đơn vị | 1 | CHẶN |

## 3. Khách nối lại sau khi thắng (PD-1218, AC-101-6-10; K-260101-487)

«Đội trưởng còn ở màn thắng thì khách chờ» do TC-101-6-10-6 phủ.

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103W-1-1 | AC-101-6-10 · PD-1218 | 2 máy, relay cục bộ + proxy rút mạng; khách rớt đúng lúc đội thắng; đội trưởng đã «Về làng» | cắm lại trong 150 s | màn thắng cũ đóng, khách về Làng, không kẹt; thưởng ván thắng đúng một lần | TB | High | Nhiều máy | 8 | CHẶN |
| TC-103W-1-2 | AC-101-6-10 · PD-1218 | 2 máy, relay cục bộ + proxy rút mạng; khách rớt đúng lúc đội thắng; đội trưởng đã sang ván mới | cắm lại trong 150 s; chạm «↩ Về đội» | màn thắng cũ đóng, khách ở Làng có «↩ Về đội»; chạm thì vào giữa ván, đúng ghế; thưởng ván cũ đúng một lần | TB | High | Nhiều máy | 8 | CHẶN |
| TC-103W-1-3 | AC-101-6-10 · PD-1022 | 2 máy, relay cục bộ + proxy rút mạng; khách rớt đúng lúc đội thắng; (a) đội trưởng còn ở màn thắng, (b) đã sang ván mới | cắm lại sau hơn 150 s | không bù thưởng, không kẹt: nút 🚪 / Làng dùng được, không có «↩ Về đội» sống mãi; đồ, vàng đã có trước còn nguyên | TB | High | Nhiều máy | 10 | CHẶN |
| TC-103W-1-4 | AC-101-6-12 · PD-1228 · TẠM | 2 máy, relay cục bộ + proxy rút mạng; khách rớt đúng lúc đội thắng; đội trưởng rời màn thắng không qua «Về làng», không vào ván: (a) đóng app, (b) rời phòng (chỉ dựng được ở tầng đơn vị: đội trưởng không có nút 🚪 ở màn thắng, chỉ khách có) | cắm lại khách; chờ tới 170 s; khách bấm 🚪 | khách được phép vẫn chờ; 🚪 của khách luôn bấm được, bấm thì về Làng; được lên đội trưởng (PD-1192) thì có nút đi tiếp; không treo, không lỗi. Thưởng: ca W-1-6 | TB | High | Nhiều máy | 12 | CHẶN |
| TC-103W-1-5 | AC-101-6-10 · PD-1218 · K-466-BEN F-1 | 2 máy, relay cục bộ + proxy rút mạng; khách **đã đứng ở màn thắng** («⏳ Chờ đội trưởng») rồi mới rớt mạng; đội trưởng «Về làng» khi khách vắng | cắm lại sau 5 s; lặp với 100 s | màn thắng cũ đóng, khách về Làng, không còn «⏳ Chờ đội trưởng»; đội trưởng mở ván kế thì khách vào được; thưởng không cộng lần hai | TB | High | Nhiều máy | 10 | CHẶN |
| TC-103W-1-6 | AC-101-6-12 · PD-1022 | 2 máy; mạng khách chết trước khi thưởng tới, đội thắng, đội trưởng rời (đóng app, hoặc rời phòng); đối chứng: thưởng tới trước khi rớt, và đội trưởng không rời | cắm lại khách; đọc sổ thưởng, đóng mở lại game | khách nhận thưởng ván vừa thắng đúng một lần (không 0, không 2) ở mọi nhánh | VM | High | Đơn vị | 1 | CHẶN |

## Lịch sử
- v1.00 · 2027-01-02 · (QC) June · bản đầu, K-260101-434.
- v1.01 (2027-01-03, K-260101-487, June): +4 ca W (PD-1218); S-2-2, S-2-3: chỉ cho phép đúng dòng 409, bé A nhận bản sau khi nhập lại ID.
- v1.02 (2027-01-03, K-260101-495, June): W-1-4 theo AC-101-6-12 (chỉ khách có 🚪), tách thưởng sang W-1-6; +W-1-5 (K-466-BEN F-1).
