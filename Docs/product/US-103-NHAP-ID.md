Phiên bản: v1.00 · 2027-01-03 · (PO) Mia · thẻ K-260101-476

# US-103 · Nhập lại ID: nhận bản máy chủ rồi mới cho chơi

Là bé đã bị máy khác lấy chỗ, khi nhập lại ID con chỉ được vào chơi bản mới nhất, để phần vừa chơi không bị bản máy chủ đè mất.

Nguồn: `review/K-465-BEN.md` lỗi B-1 (cấp 9 về 1), PD-1223. «Còn nợ» = máy từng bị đá, nhập đúng ID, chưa nhận được bản máy chủ (`mca.acc.owed`). Không thêm màn hay câu mới.

| AC | Nguồn | Given | When | Then | Kiểm |
|---|---|---|---|---|---|
| AC-103N-1-1 | B-1 | Máy bị đá; máy chủ có bản cấp 9 | Nhập đúng ID, mỗi lượt hỏi chậm 1,7 giây, rồi 2,5 giây | Không vào chơi bằng bản cũ: chờ ở màn nhập ID; bỏ chờ thì hiện và đọc câu «📶 Chưa có mạng» sẵn có, nhập lại để thử | vitest độ trễ dựng + Tester trình duyệt |
| AC-103N-1-2 | B-1 | Như trên | Bản máy chủ về và nhập xong | Lúc đó mới vào; cấp, vàng, đồ đúng bản máy chủ; không lượt nào đẩy bản cũ lên trước đó | vitest |
| AC-103N-1-3 | PD-1223 | Mạng chậm đều (mỗi lượt 2,5 giây) nhưng không đứt | Chờ, hoặc thử lại một lần | Vào được. Giờ chờ không được ngắn đến mức lần nào cũng bỏ | vitest |
| AC-103N-1-4 | PD-1223 | Còn nợ | Đóng hẳn app, mở lại, chọn bé đó trong danh sách (kể cả khi mất mạng) | Vẫn chưa cho chơi; đưa về cách thử lại như AC-1-1 | vitest + Tester |
| AC-103N-1-5 | PD-1223 | Còn nợ ở một bé | Bấm quay lại, chọn bé khác | Bé khác chơi bình thường; màn chờ không bao giờ mất nút quay lại | Tester |
| AC-103N-1-6 | giữ nguyên | Máy không bị đá | Mất mạng, chọn bé, chơi | Chơi offline như cũ | vitest |
| AC-103N-1-7 | K-389, PD-774 | Máy bị đá | Máy chủ chưa có bản nào; hoặc bản máy chủ của app mới hơn | Chưa có bản: vào ngay. Bản mới hơn: «🔄» như cũ | vitest |
| AC-103N-1-8 | B-4 | Còn nợ; nhập bản máy chủ lỗi mãi (máy đầy, tên trùng bé khác) | Thử lại nhiều lần | Không vào, không đẩy, bản máy chủ nguyên; bé quay ra được; ghi một dòng nhật ký lỗi | vitest |

**Giới hạn đã biết (AC-103N-1-8):** bé đó không chơi được trên máy này cho tới khi hết nguyên nhân, và câu «📶 Chưa có mạng» không nói đúng lý do. Đồ vẫn an toàn trên máy chủ. Sổ nợ, không thêm màn ở 1.0.3.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-03 | Bản đầu, 8 AC (PD-1223) | (PO) Mia, K-260101-476 |
