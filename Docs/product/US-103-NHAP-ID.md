Phiên bản: v1.01 · 2027-01-03 · (PO) Mia · thẻ K-260101-481

# US-103 · Nhập lại ID: nhận bản máy chủ rồi mới cho chơi

Là bé đã bị máy khác lấy chỗ, khi nhập lại ID con chỉ được vào chơi bản mới nhất, để phần vừa chơi không bị bản máy chủ đè mất.

Nguồn: `review/K-465-BEN.md` lỗi B-1 (cấp 9 về 1), PD-1223. «Còn nợ» = máy từng bị đá, nhập đúng ID, chưa nhận được bản máy chủ (`mca.acc.owed`). Không thêm màn hay câu mới.

| AC | Nguồn | Given | When | Then | Kiểm |
|---|---|---|---|---|---|
| AC-103ID-1-1 | B-1 | Máy bị đá; máy chủ có bản cấp 9 | Nhập đúng ID, mỗi lượt hỏi chậm 1,7 giây, rồi 2,5 giây | Không vào chơi bằng bản cũ: chờ ở màn nhập ID; bỏ chờ thì hiện và đọc câu «📶 Chưa có mạng» sẵn có, nhập lại để thử | vitest độ trễ dựng + Tester trình duyệt |
| AC-103ID-1-2 | B-1 | Như trên | Bản máy chủ về và nhập xong | Lúc đó mới vào; cấp, vàng, đồ đúng bản máy chủ; không lượt nào đẩy bản cũ lên trước đó | vitest |
| AC-103ID-1-3 | PD-1223 | Mạng chậm đều (mỗi lượt 2,5 giây) nhưng không đứt | Chờ, hoặc thử lại một lần | Vào được. Giờ chờ không được ngắn đến mức lần nào cũng bỏ | vitest |
| AC-103ID-1-4 | PD-1223 | Còn nợ | Đóng hẳn app, mở lại, chọn bé đó trong danh sách (kể cả khi mất mạng) | Vẫn chưa cho chơi; đưa về cách thử lại như AC-1-1 | vitest + Tester |
| AC-103ID-1-5 | PD-1223 | Còn nợ ở một bé | Bấm quay lại, chọn bé khác | Bé khác chơi bình thường; màn chờ không bao giờ mất nút quay lại | Tester |
| AC-103ID-1-6 | giữ nguyên | Máy không bị đá | Mất mạng, chọn bé, chơi | Chơi offline như cũ | vitest |
| AC-103ID-1-7 | K-389, PD-774, PD-1225 | Máy bị đá | Máy chủ chưa có bản nào; hoặc app này thật sự cũ hơn bản lưu (AC-103ID-2-4) | Chưa có bản: vào ngay. App cũ: vào bằng bản trên máy và «🔄» như hiện nay | vitest |
| AC-103ID-1-8 | B-4 | Còn nợ; nhập bản máy chủ lỗi mãi (máy đầy, tên trùng bé khác) | Thử lại nhiều lần | Không vào, không đẩy, bản máy chủ nguyên; bé quay ra được; ghi một dòng nhật ký lỗi | vitest |

**Giới hạn đã biết (AC-103ID-1-8):** bé đó không chơi được trên máy này cho tới khi hết nguyên nhân, và câu «📶 Chưa có mạng» không nói đúng lý do. Đồ vẫn an toàn trên máy chủ. Sổ nợ, không thêm màn ở 1.0.3. Tương tự: mạng mà mỗi lượt quá 8 giây thì lần nào cũng hết giờ (F-4), chấp nhận theo AC-1-1.

## Bị máy khác lấy chỗ khác với app cũ (F-1, PD-1225)

Máy chủ trả cùng mã 409 cho hai việc. App phải tách ra: gặp 409 mà lượt hỏi có gửi phiên cũ thì bỏ phiên, hỏi lại một lần; vẫn 409 mới là app cũ.

| AC | Nguồn | Given | When | Then | Kiểm |
|---|---|---|---|---|---|
| AC-103ID-2-1 | F-1 (H1) | Máy đã bị lấy chỗ nhưng chưa biết; máy chủ có bản mới nhất | Gõ ID | Không vào bằng bản cũ: nhận bản máy chủ rồi mới vào (theo AC-1-1..1-2); không «🔄» | vitest |
| AC-103ID-2-2 | F-1 (H2) | Như trên | Chọn bé trong danh sách trước khi lượt đồng bộ đầu xong, đang có mạng; máy chủ trả 409 | Không vào bản cũ: về màn nhập ID | vitest + Tester |
| AC-103ID-2-3 | F-1 (A) | Còn nợ, còn phiên, máy kia lại lấy chỗ | Nhập lại ID | Xin phiên mới, nhận bản máy chủ rồi mới vào; chơi thêm rồi về màn chính không mất | vitest |
| AC-103ID-2-4 | AC-BL-2 | Máy chủ giữ bản app này không đọc được | Nhập ID; hỏi lại không kèm phiên cũ vẫn 409, hoặc bản trả về mới hơn | Như hiện nay: vào bằng bản trên máy, «🔄», bàn phím không đơ; bản trên máy không bị ghi đè | vitest |
| AC-103ID-2-5 | onKicked | Bé đang ở Làng, đồng bộ nền gặp 409 do bị lấy chỗ | Lượt đồng bộ về | Như hiện nay: «🔒 📱», về màn đầu; chọn lại bé thì tới màn nhập ID | vitest |

## Mỗi bé một lượt đăng nhập (F-2)

| AC | Nguồn | Given | When | Then | Kiểm |
|---|---|---|---|---|---|
| AC-103ID-3-1 | F-2 | Lượt nhập ID đầu còn đang chờ (chậm 3 giây, rồi 6 giây) | Bấm quay lại, nhập lại ID, lượt sau xong trước, bé vào chơi | Lượt đầu về muộn **không ghi gì**: không nhập bản lưu, không ghi phiên, không đổi cờ bị đá / còn nợ, không chuyển màn | vitest |
| AC-103ID-3-2 | F-2 | Như trên, đã chơi thêm | Về màn chính, đồng bộ | Lưu được, không bị báo bị đá, phần vừa chơi còn nguyên | vitest |

## Bé bị lấy chỗ chưa nhập lại ID không vào ván đội (F-3, PD-1224)

| AC | Nguồn | Given | When | Then | Kiểm |
|---|---|---|---|---|---|
| AC-103ID-4-1 | F-3 | Máy biết bé A đã bị lấy chỗ (chưa nhập lại ID, hoặc còn nợ); còn bé B | Mở «Chơi cùng», bằng bất cứ đường nào | Danh sách bé của máy này không có A (như bé còn nợ); B được chọn sẵn; không thêm chữ hay màn | vitest + Tester |
| AC-103ID-4-2 | F-3 | Mọi bé trên máy đều thế | Mở «Chơi cùng» | Đóng sảnh, về màn chọn bé; chọn bé đó thì tới màn nhập ID (sẵn có) | Tester |
| AC-103ID-4-3 | F-3 | Bé A như trên | Chủ phòng chờ bạn | A không vào phòng nên không có ghế, không có thông báo mới; ván của chủ phòng không đổi | Tester 2 máy |
| AC-103ID-4-4 | F-3 | A đang ở sảnh thì máy mới biết bị lấy chỗ | Đồng bộ trả 409 | A rời sảnh trước khi ván bắt đầu, về màn nhập ID được; chủ phòng thấy ghế trống như khi bạn rời phòng | Tester 2 máy |

Đang giữa ván đội mới biết bị lấy chỗ: giữ như hiện nay, không đổi ở 1.0.3.

## Bản lùi với máy chủ giữ bản số 5, 6 (B-2, thẻ 474)

| AC | Nguồn | Given | When | Then | Kiểm |
|---|---|---|---|---|---|
| AC-103ID-5-1 | B-2 | Web và máy chủ tài khoản cùng là bản lùi có chốt `sv`; máy chủ giữ bản lưu số 5, rồi số 6 | Nhập đúng ID (máy mới, và máy từng bị lấy chỗ) | Vào được, đủ cấp, vàng, đồ; không 🔒, không 409; chơi thêm thì `saved:true` | vitest bằng app + máy chủ nhánh lùi |
| AC-103ID-5-2 | B-2 | Như trên, máy còn phiên | Chọn bé, chơi, đồng bộ | Vào và lưu được; kéo về ở máy khác đúng | vitest |

## Đổi mã AC (cho June, Anna)

`AC-103N` đã dùng cho nhiệm vụ đội vùng (`US-103-NHIEM-VU-DOI-3-VUNG.md`) nên tài liệu này đổi sang `AC-103ID`. Nhiệm vụ đội giữ nguyên mã. Chỉ đổi mã trong bối cảnh nhập ID (`TC-103-NHAP-ID.md`, tên bài, commit `5e26c4bd`).

| Mã cũ | Mã mới |
|---|---|
| AC-103N-1-1 | AC-103ID-1-1 |
| AC-103N-1-2 | AC-103ID-1-2 |
| AC-103N-1-3 | AC-103ID-1-3 |
| AC-103N-1-4 | AC-103ID-1-4 |
| AC-103N-1-5 | AC-103ID-1-5 |
| AC-103N-1-6 | AC-103ID-1-6 |
| AC-103N-1-7 | AC-103ID-1-7 |
| AC-103N-1-8 | AC-103ID-1-8 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-03 | Bản đầu, 8 AC (PD-1223) | (PO) Mia, K-260101-476 |
| v1.01 | 2027-01-03 | Đổi mã AC-103N → AC-103ID; +AC 2 (409 hai nghĩa), 3 (một lượt đăng nhập), 4 (ván đội), 5 (bản lùi); sửa 1-7 (PD-1224..1226) | (PO) Mia, K-260101-481 |
