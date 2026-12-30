# K565 · Soát độc lập TC-096-SAT-THU v1.01 (nghề Sát Thủ 0.9.6)
Phiên bản: v1.00 · 2026-12-31 · (QC) Tiara (QT-3) · thẻ K-251231-565 · chỉ báo lỗi, không sửa TC · kết luận: **ĐẠT CÓ ĐIỀU KIỆN**

Đối tượng: `Docs/qa/TC-096-SAT-THU.md` v1.01 (Helen, `e76b0c72` trên `docs/tc-093`; 178 TC).
Đối chiếu (nhánh `origin/docs/us-093`, đọc 31/12/2026): `US-096-SAT-THU.md` **v1.04** (`6a7a33e6`, mới hơn bản v1.03 mà TC đã đồng bộ), `SAT-THU-SKILL-NUMBERS.md` v1.02, `PO-DECISIONS.md` PD-639..647, `Docs/tech/TECH-SAT-THU-096.md` v1.00. Không chạy test (chưa có mã).

## 1. Kết quả kiểm bằng máy

| Kiểm | Kết quả |
|---|---|
| Truy vết AC → TC (script riêng: lấy mã AC/FC từ US v1.04, mã AC ở cột 2 của TC) | 141 / 141 AC có ≥ 1 TC; 0 AC thiếu; 0 TC trỏ AC lạ; 178 mã TC, 0 trùng |
| 30 ô ma trận 8-14 so bảng số v1.02 (mana, hồi chiêu, tầm, sát thương tổng) | 30 / 30 khớp, 0 lệch |
| Phép cộng build mẫu (Bóng Đông, Phi Tiêu Gió, Vuốt Mèo) và lịch điểm 2/3/3/4 | đúng (8 điểm; cổng cấp xếp được) |
| Số TC theo ưu tiên | High 116 · Med 60 · Low 2, khớp bảng master |
| Co-op máy cũ gặp nghề lạ (cờ `cls2`) | có: 11-5, 11-6, 11-7, X-2, 1-13 |
| Golden không đổi | có: 2-7, 3-9, 4-6, 5-8, 6-6, 7-2, 9-4, 13-1, 13-3 |
| Câu mở Q-Ben / Q-Dom có đánh dấu | có (Q-Ben-2: 3-6; Q-Ben-5: 6-1; Q-Dom-1: 1-12, 3-7, 12-1, 12-3, 12-9) |

## 2. Danh sách lỗi

| # | Mã TC | Mức | Lý do | Gợi ý |
|---|---|---|---|---|
| 1 | 5-1, 5-9, 4-1, 8-6, X-1 (và thiếu TC) | **High** | "Quái nhìn +x" không nói dựng bằng gì. AC-4-1 định nghĩa hướng nhìn `f` = vector quái → mục tiêu của nó; nhưng tổ hợp chính của nghề (Hóa Bóng / Màn Đêm rồi Nhát Sau Lưng, đòn hiểm trong vùng) xảy ra đúng lúc quái đã bỏ mục tiêu (lang thang) nên `f` không xác định. Build sai (f = 0, hoặc dùng hướng cũ) vẫn qua cả 4 TC vì quái trong TC luôn có mục tiêu | Đề xuất BA bổ AC: `f` khi quái không có mục tiêu (hướng nhìn cuối / hướng về ô canh); Helen thêm TC: quái lang thang vì tàng hình bị Nhát Sau Lưng và bị đánh sau lưng ở 119° / 121°; nêu cách dựng `f` trong Tiền điều kiện |
| 2 | 8-4, 2-3, 8-14-02, 8-14-03 | **High** | AC-2-3: chiêu gây sát thương làm hết tàng hình. Hóa Bóng dạng b / c có sát thương riêng (bóng ném, bóng cào, 1,8). TC-8-4 chỉ đo "tàng hình 3000 ms" lúc cast; bản sai tự huỷ tàng hình ngay tick sau vẫn Pass. Chưa nói bóng của Hóa Bóng / Bóng Đánh Theo / nổ Phân Thân (ghi công Sát Thủ) có làm hết tàng hình không | Thêm vào 8-4: `stealthUntil` vẫn `T0+3000` ở các tick sau, kể cả sau khi bóng gây sát thương; đề xuất BA nói rõ "sát thương do bóng" có tính là "ra đòn" của AC-2-3 hay không |
| 3 | 8-14, 8-14-01..30, 8-2 | Med | Kết quả mong đợi chung chỉ gồm: không ném lỗi, có hiệu ứng, mana, hồi chiêu. Bán kính / số nhát / sát thương tổng nằm ở cột "Hiệu ứng riêng" nhưng không nói đó có phải tiêu chí Pass. Cũng viết "≥ 1 thực thể hiệu ứng" trong khi TECH §7.3: bóng không phải thực thể. Build sai bán kính / số nhát vẫn qua 30 ca | Định nghĩa "có hiệu ứng" = số bản ghi `strikes` / đạn / vùng; ghi rõ sát thương tổng, bán kính, số lần là tiêu chí Pass (sai số 0 so dữ liệu) |
| 4 | 8-2 | Med | AC-8-2: "mỗi ô có mana, hồi chiêu, **tầm > 0**" (cả 30 ô). TC tự nới: tầm chỉ cần ở ô "có tầm đánh" (Hóa Bóng, Màn Đêm "—"), không ghi là đề xuất BA. Bảng số v1.02 đúng là "—" ở 4 ô | Ghi vào cột Mở: đề xuất BA sửa AC-8-2 theo bảng số; hoặc giữ chữ AC và báo Fail dự kiến |
| 5 | 4-3 | Med | AC-4-3: tầm chọn quái 3 / 2 / 2,5 ô (a / b / c). TC chỉ kiểm dạng a (quái ở 4 ô). Thiếu biên b (2 ô vs 2,1) và c (2,5 vs 2,6). Bảng số v1.02 lại ghi tầm 8 ô cho Nhát Sau Lưng b (tầm ném) và 3,0 / 2,5 cho a / c: "tầm chọn mục tiêu" và "tầm ném" chưa phân biệt | Tách 4-3 thành 3 dạng với biên 2 phía; đề xuất BA làm rõ tầm b (2 ô hay 8 ô) |
| 6 | 8-10, 5-9 | Med | AC-8-10: trong vùng Màn Đêm "đánh **hoặc trúng đòn** không hết ẩn", "ra vùng thì 250 ms sau vào lại pool", "boss chỉ giảm ưu tiên". TC-8-10 chỉ có ca đánh; thiếu ca bị trúng đòn, mốc 250 ms, boss. TECH §7.2 đặt ẩn bằng `stealthUntil = max(…, time+250)` mỗi tick nên "ẩn do vùng" và "tàng hình thật" khó phân biệt: 5-9 thiếu ca Hóa Bóng + Màn Đêm cùng lúc (đánh từ trước mặt: ×2,5 hay ×1?) | Thêm ca trúng đòn trong vùng, đo 250 ms (mốc 0 / 249 / 250), ca boss; thêm ca 5-9(d) Hóa Bóng đang chạy trong vùng; đề xuất BA ghi luật |
| 7 | 6-7 (6-2..6-4) | Med | 6-7 là e2e cần quái hệ Sét / Sinh Vật; PD-641: 0 quái trong game có hệ. Tiền điều kiện không nói cách dựng (móc dev / dữ liệu thử), repo e2e không có sẵn quái hệ | Ghi cách dựng (hook dữ liệu thử trong e2e) hoặc hạ 6-7 xuống kiểm cờ + dữ liệu ở vitest và đánh dấu "chờ hook" |
| 8 | 11-5, X-2(a), 1-9 | Med | "Máy giả `cls2` tắt" gộp 2 biến thể: hello có `f` nhưng thiếu `cls2`, và hello cũ không có `f` (đúng 0.9.5 thật). TECH §5: host 0.9.5 thật nhận ghế Sát Thủ thì sim ném lỗi "Hành vi kỹ năng chưa đăng ký". 1-9 dùng "trình đọc giả lập `maxSaveVersion = 3`" tự khẳng định chính nó | Thêm biến thể hello không `f`; 1 TC `lan_party` / đọc bản lưu bằng bundle v0.9.5 thật (worktree `--detach v0.9.5`, cách đã dùng ở TC-093) |
| 9 | 8-8 (thiếu TC) | Med | AC-8-8: "snapshot chỉ thêm `sdu` khi > 0". Không TC nào kiểm `sdu`; TC-11-1 chỉ có `st`. TECH G7: test snapshot cũ (`party6`, `netSnapshot`) phải xanh | Thêm vào 8-8 hoặc 11-1: `sdu` vắng khi 0 và khi không có Sát Thủ; snapshot ván 3 nghề cũ giống bản 0.9.5 |
| 10 | 9-5 | Med | PD-643 (tỉ lệ rơi "như bộ nghề hiện có") đánh dấu ở cột Mở nhưng Expected không đo tỉ lệ; "mô phỏng N lượt" không có số N | Ghi N và seed; đo tỉ lệ rơi mỗi ô bằng bộ nghề đang có (sai số theo dữ liệu); 0 nguồn rơi mới (đã có ở 9-9) |
| 11 | Đầu tệp, §4.2, §4.3, 7-9, 8-7, 8-11, 8-16, 9-7, 10-3, 1-13 | Low | TC đồng bộ US v1.03, nay US v1.04 (`6a7a33e6`) và bảng số v1.02 đã nhận 3 quyết định Jarvis và số ô lướt. §4.3 "đề xuất BA" và cột Mở "đề xuất BA sửa" lỗi thời; §4.2 còn liệt Q-Ben-1 / 3 / 4 là "còn mở" (đã trả lời trong TECH). AC-8-12 thêm "bóng nhử quái = backlog K-564": 8-14-01 "bóng nhử" cần ghi chú không kiểm nhử | Nâng TC lên v1.02 đồng bộ US v1.04; còn mở thật chỉ Q-Ben-2, Q-Ben-5, Q-Dom-1 |
| 12 | 1-5, 10-15, 12-5, 13-6, X-7 | Low | Khổ C 812×375 sa21 (`l: 47, r: 47, b: 21`): TC chỉ đo cách mép dưới ≥ 21 px; thiếu mép trái / phải ≥ 47 px | Thêm đo 4 mép theo `sa` |
| 13 | 1-2 | Low | "0 % điểm ảnh lệch" so mẫu 0.9.5: dễ đỏ giả (font, hoạt ảnh) | Chụp sau khi bật giảm chuyển động, ngưỡng nêu rõ (vd ≤ 0,1 %) + so số thẻ DOM |
| 14 | 7-3, 8-9 | Low | 7-3 tầm 60 đo tâm-tâm hay tâm-mép quái chưa rõ; 8-9 thiếu "dừng ở bán kính quái + 16 px" của TECH §7.1 / AC | Ghi cách đo; thêm biên 16 px |
| 15 | 10-2 | Low | "khác 5 cây còn lại": game chỉ có 4 nghề; cần có sẵn 6 bố cục trong `RING_LAYOUT` mới so được | Ghi nguồn 6 cây (TRAN-PHAI); nếu chỉ có 4 thì sửa số |
| 16 | 13-5, 6-6 | Low | 13-5 ghi loại "tay" nhưng bench đo bằng máy; 6-6 "0 lần đọc `element`" cần cách đếm (spy / getter) nhưng không nêu | Ghi lệnh bench; ghi cách đếm lần đọc |

Tổng: High 2 · Med 8 · Low 6.

## 3. Kết luận: ĐẠT CÓ ĐIỀU KIỆN

- Điểm đạt: phủ AC 141/141, số ma trận đúng nguồn 30/30, golden / co-op máy cũ / khổ màn / câu mở đều có TC.
- Điều kiện trước khi giao Tester lô L1 (sim): sửa #1 và #2 (cùng đề xuất BA kèm mã AC); #3 trước lô L2 (dữ liệu); #4..#10 trước lô L3; #11..#16 gộp vào v1.02.
- QC lead duyệt TC theo bản v1.02 sau khi Helen sửa. Reviewer không sửa TC.

## Tư duy phía sau
Nguồn: TC v1.01 `e76b0c72`, US v1.04, bảng số v1.02, PD-639..647, TECH v1.00 (§4, §5, §7). Cách soát: script truy vết và script so ma trận (số, không đếm tay), đọc từng AC đối chiếu "bản code sai nào vẫn qua". Giả định: US v1.04 là bản chính thức (mới hơn bản Helen dùng). Độ tin cậy: cao với #2, #3, #4, #11; trung bình với #1, #6 (dựa trên chữ AC / TECH, chưa có mã), #7, #15 (chưa xem repo e2e / `RING_LAYOUT`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát TC-096 v1.01 (178 TC), 16 lỗi (2 High, 8 Med, 6 Low), kết luận Đạt có điều kiện; thẻ K-251231-565 | (QC) Tiara (QT-3) |
