# Bug · TC-093-D2 lô 3 · Tiara (QT-3)
Phiên bản: v1.00 · 2026-12-30 · (Tester) Tiara · thẻ K-251230-508 · nền `origin/release/0.9.3` 391cd6ae

Probe: `Docs/qa/tc093-d2-l3/ev/specs/coop508.spec.ts.txt` (đổi tên `tests/e2e/coop508.spec.ts`, config `pw.t508.config.ts.txt` nếu cần chromium khác; chạy `RELAY_PORT=5342 VITE_RELAY_URL=ws://127.0.0.1:5342/lan PW_PORT=5341 npx playwright test --workers=1 --trace=off -g "T7d" coop508`; không commit vào `tests/`). Chưa tạo thẻ bằng `queue.py bug` (chờ main / QC lead phân PIC và story).

| ID | Mức | Mô tả | Bước tái hiện | Bằng chứng |
|---|---|---|---|---|
| BUG-093-D2-L3-01 | **Medium** | TC-093-D2-X-2 (AC-E2-5-8, 5-9, PD-620): **tổ 2 bé vẫn mở được đường vào Thử Luyện**. Nhật ký ván tổ (phòng thường, không coop) có thẻ Thử Luyện, nút `trial-go` bấm được (`disabled:false`), hộp cảnh báo `talent-trial-warn` hiện, hộp thoại «Thử Gan · Hộ vệ» → «Lên đường»: bé bấm bị **tách khỏi tổ** (`party:false`, `levelId = …\|s=TL-guardian-10`, vào Thử Luyện một mình), bé còn lại ở lại tổ trên màn cũ (`party:true`, `net ok`). PD-620 (a): tổ không vào Thử Luyện, `trial-go` không dùng được ở tổ. Đề xuất: khoá / ẩn thẻ Thử Luyện (`t.available=false`) khi `app.party` có từ 2 bé; hoặc PO chốt tách tổ là chủ ý (khi đó sửa TC). Phần còn lại của Expected X-2 đạt (xem RUN) | Relay LAN cục bộ, 2 context 667×375 (không `coop`): vào phòng, Bắt đầu; ở bé A bật `cheats`, `talents.earnLive = true`, `level 10`; mở Nhật ký ván (`openQuestBoard`), bấm hàng `trial-guardian-10`, bấm `trial-go` → bấm `trial-warn-go` nếu hiện → bấm `story-next` («Lên đường»), chờ 6 s; đọc `levelId` / `party` từng máy | `Docs/qa/tc093-d2-l3/shots/X-2_to-thuong-trial-go.jpg` (khung đỏ quanh nút còn bấm được), `X-2_to-thuong-sau-go.jpg` (A đã ở màn Thử Luyện một mình; nhãn đỏ dưới ảnh là chuỗi cố định cũ của probe, bỏ qua); số đo `ev/p508-x2d.jsonl` dòng `T7d.go` (`dis:false`), `T7d.afterLenDuong` (A `party:false` + `\|s=TL-guardian-10`, B `party:true`) |

## Quan sát (không tính bug)
- **Info** · ván tổ có `coop` (Hai Đèn, `T7c`) mở Nhật ký, chưa bấm hàng `trial-guardian-10` nên chưa đo `trial-go` ở ván coop (chỉ đo ở phòng thường): đề nghị Dev khoá chung cả hai.
- **Low / nhiễu** · `mobile_shell.spec.ts` ca «se 667x375» đỏ 1 lần ở bước `14-shop-detail` (`div.detail` cuộn dọc 321 > 309, 12 px) lúc tải 28–35; chạy lại riêng 4 lần liên tiếp (tải 23–34) đều xanh. Nghi thời điểm vẽ lại bảng chi tiết, chưa có bằng chứng do mã; Dev xem nếu tái hiện.

## Lịch sử
- v1.00 · 2026-12-30 · tạo · (Tester) Tiara, K-251230-508
