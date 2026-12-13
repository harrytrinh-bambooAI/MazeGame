# TC · CLASS · Ba nghề và vũ khí (E11)
Phiên bản: v1.02 · 2026-12-13 · June (QT-4)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-CLASS-01-1 | US-CLASS-01 | Chơi Hộ vệ (kiếm, búa, khiên) | Tạo nhân vật Hộ vệ | 1) Đánh quái gần 2) Cầm khiên đỡ đòn | Hộ vệ đánh gần được; có khiên đỡ; bot nghề này xong boss cấp 10 | Tự động | `src/sim/classes.test.ts › cầm khiên tự đỡ đòn trực diện` | TBD · Anna · chưa chạy |
| TC-CLASS-02-1 | US-CLASS-02 | Xạ thủ đánh xa, ngắm hỗ trợ | Tạo Xạ thủ, quái đứng xa | 1) Bấm J về phía quái xa | Đạn trúng quái xa (ngắm hỗ trợ); cung, nỏ, pháo, súng đều bắn được | Tự động | `src/sim/classes.test.ts › cung bắn trúng quái ở xa` | TBD · Anna · chưa chạy |
| TC-CLASS-02-2 | US-CLASS-02 | Xạ thủ E2E trình duyệt | Trình duyệt, 3 nghề | 1) Chọn nghề 2) Bắn và dùng K 3) Bot hết mê cung | Bắn được, K trừ mana, xong mê cung | Tự động | `tests/e2e/m3.spec.ts › bắn đánh xa + kỹ năng K` | TBD · Anna · chưa chạy |
| TC-CLASS-03-1 | US-CLASS-03 | Pháp sư dùng mana | Tạo Pháp sư | 1) Đánh bằng gậy 2) Dùng K | Gậy phép, quyền trượng bắn được; K trừ mana | Tự động | `src/sim/classes.test.ts › gậy phép, súng, quyền trượng đều bắn được` | TBD · Anna · chưa chạy |
| TC-CLASS-04-1 | US-CLASS-04 | Đạn không xuyên tường | Quái sau tường | 1) Bắn vào tường chắn 2) Bắn đạn rất nhanh sát tường mỏng | Đạn dừng ở tường, không trúng quái phía sau | Tự động | `src/sim/projectiles.test.ts › đạn nhanh không xuyên tường` | TBD · Anna · chưa chạy |
| TC-CLASS-05-1 | US-CLASS-05 | Búa 2 tay tự cất khiên | Đang cầm kiếm 1 tay + khiên | 1) Mặc búa 2 tay 2) Xem ô khiên | Khiên về balo, ô khiên khóa; kiếm 1 tay đi cùng khiên được | Tự động | `src/domain/items/items.test.ts › cầm búa 2 tay → khiên tự cất về balo` | TBD · Anna · chưa chạy |
| TC-CLASS-06-1 | US-CLASS-06 | Khiên chỉ đỡ đòn trực diện (đòn rơi xuống chân là ngoại lệ, PD-401) | Hộ vệ cầm khiên | 1) Bị quái đánh từ phía trước 2) Từ sau lưng | Đòn trước giảm sát thương; đòn sau lưng không giảm. Phạm vi: chỉ đòn trực diện của 12/15 loại quái; NGOẠI LỆ có chủ ý: đòn rơi xuống chân (Nấm Phun Bào Tử, Nấm Lao Sương, Long Giáp) KHÔNG được giảm (PD-401), không báo là lỗi; các đòn này phải có vòng cam báo trước dưới chân | Tự động | `src/sim/classes.test.ts › cầm khiên tự đỡ đòn trực diện (ít sát thương hơn)` | TBD · Anna · chưa chạy |
| TC-CLASS-06-2 | US-CLASS-06 | Đòn rơi xuống chân là ngoại lệ: khiên không giảm sát thương, nhưng luôn có vòng cam báo trước để bé né (PD-401) | Hộ vệ cầm khiên; gần Nấm Phun Bào Tử, Nấm Lao Sương, Long Giáp | 1) Đứng trong vùng đòn rơi chân của từng quái, quay mặt khiên về phía quái 2) Quan sát vòng báo trước trước khi đòn rơi 3) So sát thương nhận với khi không cầm khiên | Cả 3 quái: sát thương KHÔNG giảm dù cầm khiên (không báo lỗi); vòng cam xuất hiện dưới chân trước mỗi đòn, đủ thời gian để né; bé né ra khỏi vòng thì không bị trúng | Thiếu | — (đề xuất: `src/sim/classes.test.ts` › đòn rơi chân không bị khiên giảm; kiểm vòng báo trước ở `enemyAttacks`/UI) | TBD · June · chờ test |
| TC-CLASS-07-1 | US-CLASS-07 | Cả ba nghề qua tuyến chính Vùng 1 bằng bot | Bot 3 nghề | 1) Chạy bot từng nghề hạ Gấu Rêu cấp 10 | Mỗi nghề thắng, bị hạ ≤ 1 lần | Tự động | `src/sim/boss.test.ts › thắng được Gấu Rêu ở cấp 10` | TBD · Anna · chưa chạy |
| TC-CLASS-08-1 | US-CLASS-08 | Đồ khởi đầu theo nghề | Nhân vật mới mỗi nghề | 1) Tạo nhân vật 2) Mở balo/trang bị | Mỗi nghề có vũ khí đúng loại, đã mặc sẵn (khiên nếu 1 tay), chỉ cấp một lần | Tự động | `src/services/local/rewards.test.ts › mỗi nghề nhận vũ khí đúng loại` | TBD · Anna · chưa chạy |
| TC-CLASS-08-2 | US-CLASS-08 | Chỉ số nền khác nhau theo nghề | Cấp bất kỳ | 1) So máu/mana ba nghề | Hộ vệ máu nhiều nhất, Pháp sư mana nhiều nhất ở mọi cấp | Tự động | `src/domain/character/character.test.ts › Hộ vệ trâu nhất` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-13 | Thêm TC-CLASS-06-2 (đòn rơi chân: khiên không giảm + luôn có vòng cam báo trước) theo PD-401 | June (QT-4) |
| v1.01 | 2026-12-13 | TC-CLASS-06-1: thu hẹp phạm vi, ghi ngoại lệ đòn rơi xuống chân (3 quái) theo PD-401 và US-CLASS-06 v1.01; đề xuất thêm TC-CLASS-06-2 (ngoại lệ: khiên không giảm + có vòng cam báo trước) | June (QT-4) |
| v1.00 | 2026-12-13 | Tạo TC nhóm CLASS cho P2c | Anna (QT-2) |
