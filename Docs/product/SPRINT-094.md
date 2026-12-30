# SPRINT-094 · Phạm vi sprint 0.9.4 (Mê Cung Ánh Sáng)
Phiên bản: v1.00 · 2026-12-30 · Mia (PO-1) · thẻ K-251230-512
Nguồn: `Docs/qa/K507-VERIFY.md` v1.00 (Helen, 30/12, 30 lượt Chromium, nhánh `docs/tc-093`); DECISIONS K507-DONE (30/12 15:34); queue.md K-505/-458/-439/-477; PO-DECISIONS v1.59 (PD-618b). Bản đã phát hành: 0.9.3 (tag v0.9.3 `cd999975`).
Tất cả là chốt TẠM (Harry xem lại sau). Không thêm tính năng mới: chỉ xếp và đo các thẻ đã có.

## 1. Mục tiêu sprint
Lâu Đài Nhật Nguyệt (cấp 41) và nghề Pháp sư chơi được với bé "kid" của Helen: số lần hạ gục thấp, xong màn đủ nhanh, không bị kẹt. Kèm 1 thẻ hình hiệu ứng chiêu (K-458) và 1 thẻ dọn chữ bị cắt (K-439). Đo trước 0.9.3 (K507): Mỏ 0,5 · Đầm 1,5 · Thành 2,5 · Nhật Nguyệt 8 · Rừng cấp 5 là 1 hạ (trung vị).

## 2. Thẻ theo ưu tiên
| # | Thẻ | Ưu tiên | Vai làm | Tiêu chí đo được (xong khi) |
|---|---|---|---|---|
| 1 | K-251230-505 Cân bằng Nhật Nguyệt + Pháp sư + cơ chế tinh anh + Thành chậm | Critical | Dev BE: Ben (Tech Lead) đề xuất số, Hank/Justin làm; QC/Tester: Helen đo lại | Đạt toàn bộ ngưỡng mục 3; golden 35/35 không đổi, bitparity 3/3, core e2e xanh |
| 2 | K-251230-458 Chiêu/Lối mạnh dần theo mốc (bảng fx tăng dần Dom đề xuất) | Medium | Designer: Dom (bảng đề xuất) → Heather (ảnh kiểm); phần code do Jarvis cấp thẻ Dev sau khi bảng được duyệt, thẻ đó chưa có | Bảng fx của Dom ghi rõ từng chiêu mốc 10/20/30/40/50 mạnh dần (không ≥ 2 mốc giống nhau, không mốc cao yếu hơn mốc thấp cùng hệ); ảnh kiểm của Heather 0 chiêu ngược thứ tự |
| 3 | K-251230-439 Rà `.btn` đè padding/kích thước (mẫu L1-02 .qb-door) | Low | Dev FE: Sven (hoặc ghế FE rảnh) | Danh sách chỗ bị cắt chữ ở 667/932/812 sa21 = 0 chỗ chưa xử lý; mobile_shell xanh; chỉ chạy khi tải máy < 40 |
| 4 | K-251230-477 Sửa chữ "🎁 +◆2", aria "2 điểm", talentEarned +2/+3/+3/+4, tên nút T3/T4 (AC-E2-5-13) | Medium, **blocked H-49** | Dev FE: Charlie | Chỉ vào sprint khi H-49 có trả lời; xong khi AC-E2-5-13 Pass. Chưa có trả lời thì chuyển sang 0.9.5, không chặn phát hành |
| 5 | Ứng viên backlog PD-618b: «Giữ Đèn» hiện trong Sưu tập + `titleOf` ưu tiên (chưa có mã thẻ, đề nghị Jarvis cấp) | Low | Dev BE: Justin, Ben soát | AC-E2-10-4 giữ xanh; thứ tự «Người Mở Lối» > «Giữ Đèn» > «Người Đưa Thư»; Chiến lực trước/sau bằng nhau |

## 3. K-251230-505: ngưỡng số (Helen đo lại đúng cách K507)
Cách đo: Chromium thật, bé "kid", đồ tham chiếu đúng cấp, `gen:<vùng>:s1|s2|s3`, 3 nghề × 3 seed = 9 lượt mỗi vùng, 5 vùng = 45 lượt (thêm seed s3 để trung vị 3 lượt bớt nhiễu). Trung vị tính theo từng ô vùng × nghề (3 lượt). Máy tải < 40 khi đo; không tạo tải giả.

**3.1 Trung vị số lần hạ tối đa theo ô** (hiện tại là trung vị 2 seed của K507 để đối chiếu)
| Vùng (cấp) | Hộ vệ | Xạ thủ | Pháp sư | Hiện tại H / X / P |
|---|---|---|---|---|
| Nhật Nguyệt (41) | ≤ 3 | ≤ 4 | ≤ 5 | 8 / 7 / 8 |
| Thành Cổ (31) | ≤ 3 | ≤ 3 | ≤ 4 | 3,5 / 1 / 5 |
| Đầm Lầy (21) | ≤ 3 | ≤ 3 | ≤ 4 | 1 / 0,5 / 4,5 |
| Mỏ Pha Lê (11) | ≤ 3 | ≤ 3 | ≤ 4 | 0 / 3 / 4 |
| Rừng (5) | ≤ 3 | ≤ 3 | ≤ 3 | 0,5 / 1 / 2,5 |
- Gộp theo vùng: trung vị cả 9 lượt ≤ 4 ở Nhật Nguyệt, ≤ 3 ở 4 vùng còn lại.
- Pháp sư không yếu hơn Hộ vệ quá 3 hạ ở bất kỳ vùng nào (trung vị Pháp sư − trung vị Hộ vệ ≤ 3).
- Không hồi quy: 4 vùng cũ (Rừng, Mỏ, Đầm, Thành) không được tệ hơn cột "Hiện tại" quá 1 hạ ở ô nào ngoài những ô đã có ngưỡng trên.

**3.2 Thời gian xong màn tối đa** (giờ game; xong màn = tới cổng ra hoặc hạ hết quái)
- Trung vị thời gian xong màn mỗi vùng ≤ 600 s; mọi lượt ≤ 900 s.
- "Chậm" = hết 900 s game mà bé còn sống: tối đa 1/9 lượt mỗi vùng (K507 hiện Thành 4/6, Đầm 1/6, Mỏ 0/6, Nhật Nguyệt 5/6 chưa xong). Chậm không phải kẹt.

**3.3 Định nghĩa "kẹt"** (Jarvis chốt 30/12, Mia ghi): kẹt = lượt chạm trần 8 lần hạ.
- Ngưỡng: 0 lượt kẹt ở Rừng, Mỏ, Đầm, Thành (K507: Mỏ Pháp sư s2 hiện 1/6); Nhật Nguyệt tối đa 1/9 lượt kẹt.

**3.4 Ngoài ngưỡng (giữ nguyên):** n=1 giống từng bit: `src/sim/golden/*` không tạo lại (chỉ 18 kịch bản M4 Vùng 2–5 theo PD-418, cần duyệt story + báo cáo khác biệt + Ben soát + dòng PD). Số cân bằng và cơ chế tinh anh do Ben đề xuất; PO chỉ đặt ngưỡng đo. Không thêm quái, chiêu hay chế độ mới.

## 4. Thứ tự làm
1. K-505: Ben đề xuất số (≤ 2 phương án, có đo sim) → Hank/Justin làm → Helen đo lại 45 lượt. Lặp tối đa 2 vòng; vòng 3 chưa đạt thì báo Mia để chốt hạ ngưỡng (ghi PD, TẠM).
2. K-458 song song (Designer, không đụng code): Dom bảng fx → Heather ảnh kiểm.
3. K-439 khi tải máy < 40 và FE rảnh (không chạy chung lô đo K-505).
4. K-477 chỉ khi H-49 có trả lời, kéo vào ngay đầu hàng Dev FE.
5. Mục 5 backlog (Giữ Đèn): chỉ làm nếu 1–3 xong sớm và Jarvis cấp thẻ.
Cổng phát hành 0.9.4: mục 3 đạt, golden 35/35, bitparity 3/3, hồi quy mobile_shell/core/coop xanh (chỉ phần bị ảnh hưởng, vitest related).

## 5. Đề xuất thẻ cho Harry (Mia không tự sửa OWNER.md)
- Đề xuất H-nn: "H-49 còn mở: cây Trấn Phái kiểu vòng 16 nút, 8 điểm. Cần anh trả lời: duyệt / sửa bản mock Dom. Mặc định nếu không trả: K-477 và 34 TC lô 4 chuyển 0.9.5, 0.9.4 phát hành không có." Xem thẻ H-49 hiện có; chỉ cần Jarvis nhắc, không thêm thẻ mới nếu H-49 đã nằm trên board.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: mục tiêu, 5 thẻ theo ưu tiên, ngưỡng K-505 (hạ theo vùng × nghề, thời gian, kẹt), thứ tự (K-251230-512) | Mia (PO-1) |
