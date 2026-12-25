# TC · BAL · Cân bằng tổ đội (partyScale)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-BAL-01-1 | US-BAL-01 | Quái, máu, mê cung tăng theo số bé | n = 1, 2, 3 | 1) So hệ số n=2 và n=3 2) Sinh mê cung rừng co giãn | n=1 nhân 1; n=2 ×1,3/×1,4/×1,12; n=3 ×1,55/×1,8/×1,2; số quái tăng nhưng dưới ×n; mê cung hợp lệ; n=1 y hệt cũ | Tự động | `src/sim/partyScale.test.ts › n = 2, 3: quái dày hơn`; `src/sim/partyScale.test.ts › n = 1: màn, quái và boss y hệt cũ` | TBD · Anna · chưa chạy |
| TC-BAL-02-1 | US-BAL-02 | Boss, quái phụ, chiêu phụ tăng theo n | Boss từng vùng | 1) Đánh boss với n=2 và n=3 | Mỗi boss có mẫu riêng; n≥2 báo trước ≥ 1 giây; không bé nào bị hạ trong một nhát (maxHitPct); quái phụ giai đoạn 2 thêm bossAdds | Tự động | `src/sim/partyScale.test.ts › quái phụ ở giai đoạn 2`; `src/sim/partyScale.test.ts › không bé nào bị hạ trong một nhát` | TBD · Anna · chưa chạy |
| TC-BAL-03-1 | US-BAL-03 | Thời gian qua màn của đội trong khoảng −12% đến +26% | Bot đo từng vùng, n = 1, 2, 3 | 1) Chạy đo cân bằng bot 2) So với Docs/balance/party-measurements.json 3) Lệnh: PARTY_BALANCE=1 npx vitest run src/sim/partyBalance | Chênh thời gian qua màn nằm trong −12%…+26% (bot đo có bật PARTY_BALANCE, ngoài CI thường) | Thủ công | — | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-BAL-04 trạng thái Chưa nên không có TC.
- TC-BAL-03-1 là Thủ công vì `src/sim/partyBalance.test.ts` chỉ chạy khi đặt `PARTY_BALANCE=1` (tên ca là id động, tốn vài phút), không nằm trong CI thường. Lệnh: `PARTY_BALANCE=1 PARTY_OUT=/tmp/pb.md npx vitest run src/sim/partyBalance`; số đo gần nhất: `Docs/balance/party-measurements.json`. Nếu muốn tự động hóa, đề xuất Dev bọc một ca đo nhỏ chạy mặc định.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm BAL cho P2c | Anna (QT-2) |
