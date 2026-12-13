# TC · VIL · Làng hub và điểm an toàn (E12)
Phiên bản: v1.01 · 2026-12-13 · Anna (QT-2); Lô 1 tự động hoá Mason (FE-3)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-VIL-01-1 | US-VIL-01 | Vào làng an toàn, mọi NPC và cổng tới được | Vào làng | 1) Vào làng 2) Đi tới từng NPC, cổng, trạm sạc | Tới được tất cả; không có quái | Tự động | `src/sim/sim.test.ts › hợp lệ: mọi NPC, cổng, trạm sạc tới được; không quái` | TBD · Anna · chưa chạy |
| TC-VIL-01-2 | US-VIL-01 | Làng E2E ảnh chụp | Trình duyệt | 1) Vào làng 2) Bấm NPC 3) Qua cổng Rừng | NPC mở dịch vụ, cổng Rừng mở hành trình | Tự động | `tests/e2e/m3.spec.ts › E12 · làng: NPC mở dịch vụ` | TBD · Anna · chưa chạy |
| TC-VIL-02-1 | US-VIL-02 | 6 NPC (Bảo, Thiết, Hải, Lan, Đá, Bin) mỗi người một dịch vụ | Ở làng; 667×375 và 932×430 | 1) Chạm từng NPC 2) Xem bảng dịch vụ | Có đủ 6 NPC, mỗi người mở một dịch vụ, bảng vừa màn không cuộn | Tự động | `tests/e2e/village.spec.ts › VIL · NPC trạm vùng giao hợp đồng` | TBD · Anna · chưa chạy |
| TC-VIL-03-1 | US-VIL-03 | NPC trạm vùng chỉ có mặt khi vùng mở | Vùng chưa mở rồi đã mở | 1) Vào làng khi vùng chưa mở 2) Mở vùng 3) Vào lại | NPC trạm chỉ xuất hiện khi vùng đã mở và giao hợp đồng; hợp đồng vùng chia hết cho NPC trạm, không trùng | Tự động | `src/sim/sim.test.ts › NPC trạm vùng chỉ có mặt khi vùng đã mở`; `src/services/local/collection.test.ts › trạm vùng: mỗi vùng có NPC trạm` | TBD · Anna · chưa chạy |
| TC-VIL-04-1 | US-VIL-04 | Trạm sạc/Đèn Trụ ở làng hồi máu không giới hạn | Ở làng, máu thấp | 1) Đứng trạm sạc nhiều lần 2) Đi cổng vùng | Luôn hồi, dấu không bị tiêu; cổng vùng mở hành trình | Tự động | `src/sim/safeNight.test.ts › làng: dấu luôn hồi, không bị tiêu` | TBD · Anna · chưa chạy |
| TC-VIL-04-2 | US-VIL-04 (SAFE-01) | Không đánh xuyên ranh giới vùng bảo vệ (§21.1 SAFE-01) | Quái và bé đứng hai bên ranh giới điểm an toàn | 1) Bé đứng trong vùng bảo vệ 2) Quái đứng ngoài đánh/bắn 3) Bé đánh ra ngoài | Không bên nào đánh xuyên ranh giới để lợi dụng | Tự động | `src/sim/safeNight.test.ts › TC-VIL-04-2: quái đứng ngoài không đánh trúng bé đứng trong điểm an toàn (BUG? chưa có ranh giới)`; `src/sim/safeNight.test.ts › TC-VIL-04-2: bé đứng trong điểm an toàn không đánh xuyên ra quái bên ngoài (BUG? chưa có ranh giới)` (it.fails — BUG? sim chưa có ranh giới vùng bảo vệ quanh điểm an toàn) | TBD · Anna · chưa chạy |
| TC-VIL-08-1 | US-VIL-08 | Sưu tập trong làng | Ở làng; 667×375 và 932×430 | 1) Mở Sưu tập 2) Xem mục đã gom | Bộ sưu tập đọc theo cờ; tem cần Sổ Tem + boss vùng; hiện đúng món đã gom | Tự động | `src/services/local/collection.test.ts › bộ sưu tập đọc theo cờ; tem cần Sổ Tem + boss vùng`; `tests/e2e/village.spec.ts › VIL · NPC trạm vùng giao hợp đồng` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-VIL-05/06/07 trạng thái Dở/Chưa nên không có TC ở đây.
- TC-VIL-04-2 gắn §21.1 SAFE-01 (đánh xuyên ranh giới vùng bảo vệ): có test tự động từ Lô 1 (v1.01), đang `it.fails` vì sim chưa có ranh giới (BUG?).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | Lô 1 tự động hoá — Mason: 1 TC Thiếu → Tự động, trỏ tệp › tên ca (AUTOMATION-PLAN Lô 1) | Mason (FE-3) |
| v1.00 | 2026-12-13 | Tạo TC nhóm VIL cho P2c | Anna (QT-2) |
