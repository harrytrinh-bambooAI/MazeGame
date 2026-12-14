# P6I · RACE: chạy tay + vitest + e2e (Đua Ánh Sáng)
Phiên bản: v1.00 · 2026-12-14 · Tiara (QT-3)

Nguồn: `integrate/0.4.0` e392a87. Môi trường: vite dev cổng 5255, Chrome headless giả lập 667×375 / 932×430 (không phải điện thoại thật); hook `__mca`; video + ảnh ở `Docs/qa/evidence/race-manual/`.
Lệnh: `vitest run --maxWorkers=2 src/sim/race.test.ts src/sim/raceCart.test.ts src/app/raceStore.test.ts src/sim/minecart.test.ts` (28/28 xanh); `contracts.test.ts -t "hợp đồng nhiều bước"` (1/1, ca khác trong tệp bị bỏ qua); `playwright test wave2race.spec.ts raceCart.spec.ts` (12/12 xanh sau chạy lại); script thủ công `manual-results.json`.

## Bảng
| Mã TC | Cách chạy / bằng chứng | Kết quả | Ghi chú |
|---|---|---|---|
| TC-RACE-01-1 | vitest race.test.ts (60 seed × 5 vùng: 4×4 ô lớn, 1 cửa khóa) + e2e wave2race Nhanh 2 cỡ màn (đồng hồ + vạch 3 phút, tem ⏱, giữ mê cung dở) 14/12 | Pass | |
| TC-RACE-01-2 | vitest race.test.ts bot Rừng < 3 phút + contracts.test.ts › hợp đồng nhiều bước (chạy riêng -t; cả tệp treo >40′ ở ca bot khác, không thuộc TC) 14/12 | Pass | |
| TC-RACE-02-1 | e2e wave2race 🏁 chọn đường → chạy → kết quả 2 cỡ màn; bot về đích ~10 s 14/12 | Pass | |
| TC-RACE-03-1 | e2e wave2race lần 2 có bóng ma 👻 2 cỡ màn + vitest raceStore (nhanh hơn thay bóng, dữ liệu hỏng → rỗng) + race.test.ts mã hóa/giải mã 14/12 | Pass | |
| TC-RACE-04-1 | e2e wave2race 👥 bóng ma anh em 2 cỡ màn + raceStore 14/12 | Pass | |
| TC-RACE-05-1 | e2e wave2race ⚡ hành lang bẫy 2 cỡ màn 14/12 | Pass | |
| TC-RACE-05-2 | Cần bé 5 tuổi + máy thật; số đo thay thế: 27 điểm gai, bot 0:19.5 ★★★. Cần: PO/chủ dự án – lượt thử với trẻ | Blocked | |
| TC-RACE-06-1 | vitest raceStore (huy chương giữ mức cao nhất) + e2e raceCart: máu không đổi sau lượt chạy 14/12 | Pass | |
| TC-RACE-07-3 | Chrome 667×375: trong xe mỏ touch-j/k/l/␣/bình/E ẩn, chỉ cart-up/down hiện; ngoài xe các nút hiện. Docs/qa/evidence/race-manual/manual-results.json, 07-3-cart-hud-*.png | Pass | |
| TC-RACE-07-6 | Bàn phím ↑/↓ đổi 1 làn, giữ ↓/↑ chạm làn cuối và dừng; joystick cảm ứng (CDP) kéo xuống làn 1→2, lên 2→1. video-07-6-* | Pass | |
| TC-RACE-07-7 | ↓↓ cách ~80 ms từ làn 0 → làn 2 (2 làn); giữ ↑ từ làn 2: 1 ngay, chờ vào hẳn làn rồi 0 (~300 ms). Chạm nhanh 2 lần trên nút ▲▼ phủ bằng vitest raceStore (hàng lệnh), chưa đo bằng ngón thật. video-07-6-7-input | Pass | |
| TC-RACE-07-15 | Anh hùng ở 21% chiều ngang màn (≈1/4 trái), thấy trước 726 px / sau 259 px (zoom 1,3). 07-15-camera-667x375.png | Pass | |
| TC-RACE-07-18 | Cùng màn: giảm chuyển động bật → camera không rung khi đụng đá (shook=false); tắt → rung (shook=true). video-07-18-* | Pass | |
| TC-RACE-07-20 | Cần bé 5 tuổi + máy thật. Đo thay thế: nút ▲▼ 76×68 px ở cả 667×375 và 932×430 (≥ 44), xe 170→300 px/s. Cần: PO/chủ dự án – lượt thử với trẻ | Blocked | |

## Ghi chú
- Lượt e2e đầu: 2 ca 🏁 (667×375) và 👥 treo ~16′ mỗi ca rồi fail, máy bận/ngủ (load 17–25, đồng hồ nhảy); chạy lại riêng 4 ca 🏁/👥 cả hai cỡ: 4/4 Pass (21 s/ca), probe tay bot về đích sau ~10 s. Không coi là lỗi game.
- `contracts.test.ts` chạy cả tệp treo >40′ (các ca bot treasure/find_key… cũ, đã ghi ở P6E); TC-RACE-01-2 chỉ cần ca "hợp đồng nhiều bước" (Pass 1,2 s).
- Giới hạn: chạm cảm ứng nhanh 2 lần trên nút ▲▼ chưa đo bằng ngón thật; 07-20 và 05-2 cần bé 5 tuổi + máy thật → giữ Blocked.
- Bug mới: không.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-14 | Tạo: 14 TC RACE có kết quả (12 Pass, 2 Blocked) | Tiara (QT-3) |
