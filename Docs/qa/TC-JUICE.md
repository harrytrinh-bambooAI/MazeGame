# TC · JUICE · Đợt 1A: cảm giác chiến đấu
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-JUICE-01-1 | US-JUICE-01 | Đòn trúng có khựng, lóe trắng, mảnh vỡ, rung, số nảy ≤ 12 | Trong màn chơi; 667×375 và 932×430 | 1) Đánh quái liên tục 2) Quan sát hiệu ứng 3) Đếm số nảy | Khựng 60 ms, không khựng lại trong khoảng nghỉ; ≤ 12 số nảy cùng lúc; rung tăng dần hit < kill < bossSlam; không cuộn, nút ≥ 44 px | Tự động | `tests/e2e/wave1a.spec.ts › zoom điện thoại 1,3×, số nảy ≤ 12`; `src/game/view/juice.test.ts › khựng 60 ms` | TBD · Anna · chưa chạy |
| TC-JUICE-02-1 | US-JUICE-02 | Điện thoại phóng gần 1,3×, boss 1,45× | Điện thoại ngang; 667×375 và 932×430 | 1) Vào màn thường 2) Vào phòng boss | Zoom 1,3× thường, 1,45× phòng boss; máy tính giữ 1 | Tự động | `src/game/viewport.test.ts › điện thoại 1,3× / phòng boss 1,45×` | TBD · Anna · chưa chạy |
| TC-JUICE-03-1 | US-JUICE-03 | Đánh liên tiếp tạo vòng chuỗi ×N | Đánh trúng ≥ 3 đòn trong 2 giây | 1) Đánh 3 đòn nhanh 2) Ngừng > 2 giây | Từ đòn 3 hiện vòng ×N, cao độ tăng dần rồi chạm trần; quá 2 giây thì đứt | Tự động | `src/game/view/juice.test.ts › 3 đòn trong 2 s hiện vòng` | TBD · Anna · chưa chạy |
| TC-JUICE-04-1 | US-JUICE-04 | Né hoàn hảo có lấp lánh | Quái báo trước vùng cam | 1) Đứng trong vùng cam 2) Ra đúng lúc trước khi đòn rơi 3) Ra quá sớm | Ra đúng lúc → lấp lánh ✨, chậm 0,35×; ra quá sớm/không vào vùng/còn trong vùng → không tính | Tự động | `src/game/view/juice.test.ts › ở trong vùng rồi ra đúng lúc`; `tests/e2e/wave1a.spec.ts › né hoàn hảo` | TBD · Anna · chưa chạy |
| TC-JUICE-05-1 | US-JUICE-05 | Thắng boss có chậm hình và boss vỡ mảnh | Hạ boss Gấu Rêu | 1) Đánh bại boss | Chậm hình, boss vỡ mảnh, cúp 🏆, bé tạo dáng thắng | Thủ công | — | TBD · Anna · chưa chạy |
| TC-JUICE-05-2 | US-JUICE-05 | Chậm hình khi thắng | Hạ boss | 1) Quan sát tốc độ sau đòn cuối | Khựng = 0, chậm = slowScale rồi về 1 | Tự động | `src/game/view/juice.test.ts › khựng = 0, chậm = slowScale` | TBD · Anna · chưa chạy |
| TC-JUICE-06-1 | US-JUICE-06 | Giảm chuyển động tắt rung, khựng, chậm (giữ lóe) | Bật giảm chuyển động; 667×375 | 1) Đánh quái, né hoàn hảo 2) Xem hiệu ứng | Không rung, không khựng, không chậm; vẫn có lóe trắng và số | Tự động | `tests/e2e/wave1a.spec.ts › giảm chuyển động: không rung, không khựng/chậm`; `src/game/view/juice.test.ts › giảm chuyển động = không rung` | TBD · Anna · chưa chạy |

## Giả định
- Chỉ viết TC cho US trạng thái `Xong` trong `US-BACKLOG.md` (v1.00, 2026-12-13); US Dở/Chưa chờ hoàn thành rồi bổ sung.
- Tên ca test lấy bằng grep trên mã nguồn ngày 2026-12-13; một số ca gộp nhiều bước nên 1 TC có thể trỏ nhiều test; ghi bằng tiền tố đủ để tìm.
- Ca UI ghi hai kích thước 667×375 và 932×430; những ca E2E đã chạy cả hai cỡ trong Playwright (theo PROGRESS.md) được trỏ nguyên.
- TC chưa chạy ở pha này: Kết quả gần nhất = `TBD · Anna · chưa chạy`. Tester chạy ở pha sau; QC lead duyệt TC.
- US-JUICE-07 trạng thái Dở nên không có TC.
- TC-JUICE-05-1 là Thủ công (cảm giác chậm hình/vỡ mảnh cần mắt người); `tests/e2e/wave1a.spec.ts` chưa có ca riêng cho thắng boss.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo TC nhóm JUICE cho P2c | Anna (QT-2) |
