# SPEC · TC-PARTY-05-1 và TC-PARTY-08-1 · chạy bằng 2–4 cửa sổ Chrome
Phiên bản: v1.00 · 2026-12-14 · June (QT-4)

Mục đích: hai TC này hiện chỉ có vitest `src/sim/party.test.ts` (một World, không qua mạng). Spec này mô tả cách chạy trên ván LAN thật để kiểm host ↔ client đồng bộ. Khung dùng lại `tests/e2e/lan_party.spec.ts` (hàm `newPlayer`, `view`, `startLanServer`) và cách chạy của `Docs/qa/P6H-lan.md` (symlink `node_modules` → dùng cấu hình Vite có `server.fs.allow`; mở sẵn đủ cửa sổ trước khi bắt đầu ván; tải máy > 25 làm `expect` 5 s rớt giả nên dùng timeout 30 s). Thiết kế chỉ là test design: chưa chạy, chưa viết `.spec.ts`; người viết/chạy: Helen (hoặc Dev) → ghi kết quả vào TC-PARTY.md.

## 0. Chuẩn bị chung
- 1 relay thật `startLanServer({ port: 0, host: '127.0.0.1' })` + vite `?dev`. Mỗi "máy" = 1 `browser.newContext()` riêng (localStorage riêng): **A** = Bơ (host, 667×375 cảm ứng), **B** = Sữa (932×430 cảm ứng), **C** = Kem (1280×720 bàn phím). Hai máy (A, C) đủ cho ca §A; 3 máy cho ca §B.
- A tạo phòng, B và C vào bằng mã 4 số, sẵn sàng, A bắt đầu màn rừng (`gen:forest`); `waitForMaze` cả 3. Đặt `tutorialSeen` bỏ thẻ hướng dẫn.
- Hook (chỉ host dùng được, cần `?dev`): `window.__mca.partyCalm()` (quái ngừng đánh), `partyMove(seat,tx,ty)`, `partyDown(seat)`, `partyHurt(seat,ratio)`, `party()` (đọc `heroes[i].hp/maxHp/state/reviveMs/keys`, `time`), `maze().world` (đọc `enemies`, `safes`, `usedSafes`, `heroShots`, `doors`, `partyKeys`).
- Mỗi bước kiểm ở **cả host và client** (đọc `party()` trên A, B, C): số liệu hai bên lệch ≤ 1 tick; vị trí ≤ 40 px (nội suy ~100 ms).
- Quét lỗi: 0 `pageerror`, 0 tin quá cỡ, log `resyncs` như P6H-lan.

## A. TC-PARTY-05-1 · ngã, giữ E 1,5 s cứu, tự dậy sau 12 s
Hằng số (từ `src/sim/party.ts`): giữ cứu 1,5 s (`REVIVE_CHANNEL_MS` 1500); cửa sổ chờ 12 s (`REVIVE_WINDOW_MS` 12000); dậy nhờ bạn 40% máu (`REVIVE_HP_PCT`), tự dậy 50% (`TIMEOUT_HP_PCT`); bất tử 2 s sau dậy (`REVIVE_IFRAMES_MS` 2000); tầm cứu 1,5 ô.
| Bước | Thao tác | Kiểm (đo được) |
|---|---|---|
| A0 | A `partyCalm()`; `partyMove` seat 1 và 2 tới ô của seat 0; ghi `enemies` còn sống `E0` và `maxHp` mỗi bé | cả 3 cùng ô; `E0` ghi lại |
| A1 | A `partyDown(1)` (Sữa ngã) | ở A, B, C: `heroes[1].state === 'down'` ≤ 10 s; camera B (`camSeat`) sang bạn |
| A2 | Nhả sớm: C giữ phím E ~1,0 s rồi nhả | `heroes[1].reviveMs` > 0 trong lúc giữ; sau nhả về **0**; `state` vẫn `down` |
| A3 | C giữ E liên tục ≥ 1,6 s (thử lại tới 4 lần nếu máy nuốt keydown, như `lan_party`) | `state !== 'down'` ở cả 3 máy; thời gian giữ ghi nhận 1,5–2,2 s; `hp` = 40% `maxHp` ±2% |
| A4 | Ngay sau dậy: quan sát 2 s đầu (không tự gây sát thương) | không có `hp` giảm trong 2,0 s đầu (bất tử); ở phần còn lại không bị đặt lại |
| A5 | Quái không bị đặt lại: so `enemies` | số quái sống = `E0` (không hồi sinh, không đứng lại chỗ cũ) |
| A6 | Tự dậy: A `partyDown(2)` (Kem ngã), không ai cứu; đo từ lúc ngã bằng `party().time` | `state` về không-`down` sau **12 s** (cho phép 11,5–13,5 s vì host tick + mạng); `hp` = 50% `maxHp` ±2%; vị trí = **dấu an toàn riêng** (trạm an toàn gần nhất của bé đó), không phải chỗ ngã |
| A7 | Quái không bị đặt lại khi tự dậy | số quái sống vẫn = `E0` |
| A8 | Cả đội ngã (chỉ làm ở A và B, 2 máy): `partyDown` mọi seat | boss/quái **đặt lại** như chơi một mình (`partyWipe`); ca này đã có vitest, e2e chỉ xác nhận hai máy thấy cùng kết quả |
Kết quả mong đợi tổng: A2 "nhả sớm → tiến độ về 0", A3 "dậy 40% + 2 s bất tử", A6 "tự dậy 50% ở dấu an toàn riêng sau ~12 s", A5/A7 "quái không đặt lại". Pass khi cả 3 máy khớp ở mọi bước; Fail ghi bước + giá trị đo.

## B. TC-PARTY-08-1 · chìa dùng chung, trạm an toàn hồi riêng, đạn không bắn đồng đội
Cần 3 máy (A, B, C) và màn có cửa khóa. Nếu `maze().world.doors` rỗng thì đổi sang màn có cửa (`gen:forest:<seed>` khác) hoặc thêm cửa bằng hook dev; ghi hạt giống đã dùng vào kết quả.
| Bước | Thao tác | Kiểm (đo được) |
|---|---|---|
| B0 | A `partyCalm()`; đọc `doors[0]` (ô `tx,ty`) và `safes[0]`; ghi `partyKeys` và `heroes[i].keys` | cả 3 máy thấy cùng cửa và cùng số chìa |
| B1 | Chìa chung: chỉ **seat 1 (Sữa)** có chìa (`keys` = 1); seat 0 (Bơ, không có chìa) `partyMove` sát cửa; A bấm nút tương tác (E trên bàn phím; trên cảm ứng nút tương tác — xác nhận ở lần chạy đầu) | cửa mở (`grid` ô cửa = 0) ở A, B, C; `partyKeys` giảm từ 1 về 0; chìa chỉ bị trừ **một lần** |
| B2 | Trạm an toàn riêng: `partyHurt` seat 1 và 2 về ~20% máu; `partyMove` seat 1 tới ô trạm; chờ 1 s | `heroes[1].hp` = `maxHp` ở cả 3 máy; `heroes[2].hp` vẫn ~20% (bạn không cướp phần) |
| B3 | `partyMove` seat 2 tới cùng trạm; chờ 1 s | `heroes[2].hp` = `maxHp`; `usedSafes` có 2 khóa (`id` và `id#<chỗ>`), seat 1 không hồi lần hai: hạ lại ~20% rồi vào trạm → KHÔNG hồi |
| B4 | Đạn xuyên đồng đội: đội có người tầm xa (Xạ thủ hoặc Pháp sư; chọn nghề ở sảnh); xếp seat 0 (bắn), seat 1 và 2 cùng hàng thẳng phía trước, `setFacing` về phía họ; ghi `hp` 3 bé | trước bắn ghi `hp0` |
| B5 | Seat 0 bấm đánh (J) vài phát, chờ đạn bay hết | `hp` seat 1 và 2 **không đổi** (= `hp0`), không có hiệu ứng trúng lên họ; `heroShots` về rỗng; nếu có quái trên đường thì quái vẫn bị trúng |
| B6 | Đạn quái trúng bé đầu tiên (đã có vitest, chỉ xác nhận hai máy): chưa cần làm trong e2e | ghi "bỏ qua, vitest" |
Pass khi B1–B5 đạt ở cả 3 máy; Fail ghi bước + `hp`/`keys` đo được.

## C. Giả định và rủi ro
- Giả định (độ tin cậy: trung bình): phím tương tác của B1 là E; cửa khóa có trong màn rừng đã chọn. Xác nhận ở lần chạy đầu, sửa spec nếu sai.
- Hook `partyDown/partyHurt/partyMove` chỉ có ở host: mọi bước thao tác chạy trên A, mọi bước đọc chạy trên cả ba.
- Thời gian A6 chịu ảnh hưởng tải máy; chỉ kết luận khi tải 1′ < 8 (như TC-PERF).
- Ngoài phạm vi spec này: giới hạn tốc độ/MIME (TC-PARTY-11-1), tiến trình riêng EXP/đồ (TC-PARTY-07-1, đã Pass).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-14 | Tạo: spec TC-PARTY-05-1 (A) và TC-PARTY-08-1 (B) chạy bằng 2–4 cửa sổ Chrome | June (QT-4) |
