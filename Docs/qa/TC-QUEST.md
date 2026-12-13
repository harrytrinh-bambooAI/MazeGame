# TC · QUEST · Nhiệm vụ phụ Vùng 1 (E10)
Phiên bản: v1.07 · 2026-12-13 · Sven (FE-4) fix/m4-qa-gaps; Tiara (QT-3) S6-QA; Anna (QT-2) PD-449; Anna (QT-2); 02-3 test Will (FE-1); gộp Ben (TL-1)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| v1.06 | 2026-12-13 | S6-QA: cột "Kết quả gần nhất" cập nhật cho ca vitest đã chạy (xem P6G-cross.md) | Tiara (QT-3) |
| TC-QUEST-01-1 | US-QUEST-01 | Khung mục tiêu HUD gọn một dòng, chạm mở | Đã vào màn Rừng có nhiệm vụ phụ; màn 667×375 | 1) Vào màn nhiệm vụ phụ 2) Nhìn HUD 3) Chạm khung mục tiêu 4) Lặp ở 932×430 | Khung mục tiêu hiện đúng một dòng, không che HUD khác; chạm mở chi tiết; không cuộn dọc ở cả hai cỡ | Tự động | `tests/e2e/quests.spec.ts › E10 · nhiệm vụ phụ: khung mục tiêu` | TBD · Anna · chưa chạy |
| TC-QUEST-02-1 | US-QUEST-02 | Đủ 5 loại nhiệm vụ Vùng 1 × 3 độ khó | Hợp đồng Vùng 1 | 1) Liệt kê mẫu nhiệm vụ Vùng 1 2) Với mỗi mẫu, nhận 3 độ khó (Dễ/Trung bình/Khó) | Có 5 loại (thắp sáng, giải cứu, kho báu, vật tư, săn thủ lĩnh), mỗi loại 3 độ khó, bot hoàn thành đủ 15 tổ hợp rồi thoát | Tự động | `src/sim/quests.test.ts › bot hoàn thành` | Pass · Tiara · 13/12: quests.test.ts 15/15 ca |
| TC-QUEST-02-2 | US-QUEST-02 | Mỗi lượt chơi thấy việc khác nhau (đủ mẫu, mã hóa id màn) | Không | 1) Mã hóa id màn ↔ danh sách nhiệm vụ 2) Đọc ngược id | Id màn giải mã đúng danh sách nhiệm vụ; không mất nhiệm vụ nào | Tự động | `src/sim/quests.test.ts › mã hóa id màn ↔ danh sách nhiệm vụ` | Pass · Tiara · 13/12: quests.test.ts 1/1 ca |
| TC-QUEST-02-3 | US-QUEST-02 | Hợp đồng Hộ tống / Quái trộm Khó, Rất khó ở Rừng an toàn: không thua, không mất đồ, xe hết máu về ga (PD-445) | Màn Rừng nhận hợp đồng Hộ tống hoặc Quái trộm độ Khó / Rất khó (mẫu `escort`/`thief` dùng chung 5 vùng) | 1) Nhận hợp đồng Hộ tống Khó ở Rừng 2) Để quái phục kích sát xe đến khi xe hết máu 3) Nhận hợp đồng Quái trộm Khó / Rất khó, để dấu giả bị trộm | Không thua màn, không mất đồ; xe hết máu chỉ về ga trước (hồi đầy ở ga), không phạt; Rừng khi mở mặc định Dễ / Trung bình, Khó / Rất khó do bé chọn | Tự động | `src/sim/forestQuests.test.ts › TC-QUEST-02-3` (4 ca `it` Hộ tống/Quái trộm × Khó/Rất khó: bot xong, không heroDown; 2 ca `it` dấu giả Khó/Rất khó; 1 ca `it` xe có máu: quái phục kích sát xe tới khi hết máu → về ga, hồi 100) | Pass · Tiara · 13/12: forestQuests.test.ts 7/7 ca |
| TC-QUEST-03-1 | US-QUEST-03 | Gợi ý 3 mức bằng nút G | Đang kẹt trong màn nhiệm vụ; 667×375 | 1) Bấm G (hoặc nút gợi ý chạm) lần 1 2) Bấm lần 2 3) Bấm lần 3 | Mức 1 nhắc mục tiêu, mức 2 chỉ vùng, mức 3 chỉ bước tiếp theo; bé tự đi tiếp được | Tự động | `tests/e2e/quests.spec.ts › E10 · nhiệm vụ phụ: khung mục tiêu, gợi ý 3 mức` | TBD · Anna · chưa chạy |
| TC-QUEST-03-2 | US-QUEST-03 | Gợi ý hiện đủ trên màn nhỏ | Màn nhiệm vụ; 932×430 | 1) Bấm gợi ý 3 lần 2) Quan sát vị trí chữ/biểu tượng | Gợi ý nằm trong màn, nút ≥ 44 px, không cuộn dọc | Thủ công | — | TBD · Anna · chưa chạy |
| TC-QUEST-04-1 | US-QUEST-04 | Nhiệm vụ mới không lặp loại vừa xong | Vừa hoàn thành một nhiệm vụ loại X | 1) Hoàn thành nhiệm vụ loại X 2) Nhận nhiệm vụ mới nhiều lần | Loại X không xuất hiện ngay ở lần kế | Tự động | `src/sim/quests.test.ts › không lặp loại vừa hoàn thành` | Pass · Tiara · 13/12: quests.test.ts 1/1 ca |
| TC-QUEST-05-1 | US-QUEST-05 | 300 mê cung nhiệm vụ đều giải được | 5 mẫu × 3 độ khó × nhiều seed | 1) Sinh 300 mê cung nhiệm vụ 2) Kiểm giải được và đủ vật thể | 300/300 giải được, đủ vật thể (MAZE-01 §21.1: chìa, cửa, mục tiêu đều tới được) | Tự động | `src/sim/quests.test.ts › MAZE-01 với nhiệm vụ` | Pass · Tiara · 13/12: quests.test.ts 1/1 ca |
| TC-QUEST-05-2 | US-QUEST-05 | Không đòi riêng một nghề | Cả ba nghề Hộ vệ, Xạ thủ, Pháp sư | 1) Cho bot mỗi nghề làm mẫu nhiệm vụ bất kỳ | Cả ba nghề đều xong nhiệm vụ | Tự động | `tests/e2e/quests.spec.ts › E10 · nhiệm vụ phụ` | TBD · Anna · chưa chạy |
| TC-QUEST-06-1 | US-QUEST-06 | Thưởng nhiệm vụ ×1 / ×1,25 / ×1,5 theo độ khó | Một nhân vật cấp 10 | 1) Hoàn thành cùng loại nhiệm vụ ở 3 độ khó 2) So thưởng 3) Nhận lại cùng nhiệm vụ | Thưởng tỉ lệ 1 : 1,25 : 1,5; mỗi nhiệm vụ nhận một lần | Tự động | `src/services/local/rewards.test.ts › độ khó cao thưởng nhiều hơn` | Pass · Tiara · 13/12: rewards.test.ts 1/1 ca |
| TC-QUEST-07-1 | US-QUEST-07 | Chọn rương nhiệm vụ bằng biểu tượng | Hoàn thành nhiệm vụ có rương "chọn 1"; 667×375 và 932×430 | 1) Mở rương chọn 1 2) Chạm một nút icon | Nút icon đứng trước, chữ ngắn 2 dòng, nút ≥ 44 px, không cuộn; chọn xong nhận đúng món | Tự động | `tests/e2e/smallfixes.spec.ts › rương nhiệm vụ "chọn 1": nút icon trước` | TBD · Anna · chưa chạy |
| TC-QUEST-02-4 | US-QUEST-02 (PD-449; chưa có AC riêng) | Hợp đồng Bảo vệ cổng (`defend_gate`) / Vượt hành lang (`trap_corridor`) ở Rừng chỉ cần hoàn thành; Rừng không có bẫy | Màn Rừng nhận hợp đồng `defend_gate` hoặc `trap_corridor`; mẫu dùng chung 5 vùng | 1) Nhận hợp đồng ở Rừng, mặc định Dễ / Trung bình 2) `defend_gate`: hạ hết quái 3) `trap_corridor`: tới cuối hành lang | Hoàn thành được; CHỈ kiểm hoàn thành, KHÔNG kiểm bẫy (Rừng `trap_corridor` không gắn bẫy); không điều kiện thua, không hình phạt; golden frozen không đổi | Tự động | `src/sim/forestQuests.test.ts › TC-QUEST-02-4 · Rừng trap_corridor %s: màn hợp lệ, KHÔNG có bẫy gắn cơ cấu` (3 độ khó); `… Rừng trap_corridor Trung bình: tắt cơ cấu rồi tới cuối hành lang → hoàn thành, không thua`; `… Rừng defend_gate Trung bình: tới cổng rồi hạ hết quái → hoàn thành, không điều kiện thua` | Pass · Sven · 13/12 vitest fix/m4-qa-gaps (5 ca) |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- MAZE-01 (§21.1: sinh maze không tạo tình huống không thể giải) gắn vào TC-QUEST-05-1.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.07 | 2026-12-13 | TC-QUEST-02-4 có test tự động (forestQuests.test.ts, 5 ca), Pass | Sven (FE-4) |
| v1.05 | 2026-12-13 | +TC-QUEST-02-4 Rừng defend_gate/trap_corridor chỉ kiểm hoàn thành, không kiểm bẫy (PD-449) | Anna (QT-2) |
| v1.04 | 2026-12-13 | 02-3 ca xe máu sửa test (đặt quái sát xe, chạy tới khi máu cạn) `it.fails` → `it`; 02-3 Pass | Will (FE-1) |
| v1.03 | 2026-12-13 | B7 sau S3-c: 02-3 dấu giả `it.fails` → `it` (đạt); ca xe máu giữ `it.fails` (test đặt hp = 0 khi không có quái) | Ben (TL-1) |
| v1.02 | 2026-12-13 | 02-3 có test sim `forestQuests.test.ts`; Fail (xe hộ tống không có máu, không dấu giả) | Will (FE-1) |
| v1.01 | 2026-12-13 | +TC-QUEST-02-3 an toàn Rừng Khó (hợp đồng Hộ tống / Quái trộm) theo PD-445 — Anna | Anna (QT-2) |
| v1.00 | 2026-12-13 | Tạo TC nhóm QUEST cho P2c | Anna (QT-2) |
