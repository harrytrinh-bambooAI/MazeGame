# Test case (TC) — quy ước chung
Phiên bản: v1.05 · 2026-12-14 · Sven (FE-4)

TC của Mê Cung Ánh Sáng viết từ user story trong `Docs/product/stories/` (US-BACKLOG, US-M4) và AC (AC-M4). Mỗi TC trỏ được tới test tự động nếu có.

## Tệp
- `TC-<NHÓM>.md`: một tệp cho mỗi nhóm US (ví dụ `TC-CORE.md`, `TC-RACE.md`, `TC-M4MINE.md`).
- `TC-INDEX.md`: bảng tổng hợp gồm Nhóm, Số US, Số TC, Tự động, Thủ công, Thiếu test tự động.

## Mã
`TC-<NHÓM>-<nn>-<k>`: `<NHÓM>-<nn>` là mã US bỏ tiền tố `US-`, `k` là số thứ tự TC của US đó. Ví dụ `TC-CORE-01-1`.

## Khuôn mỗi tệp
```
# TC · <NHÓM> · <tên nhóm>
Phiên bản: v1.00 · <ngày> · <Tên> (<ghế>)

| Mã TC | US / AC | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Loại | Test tự động | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| v1.02 | 2026-12-13 | +cách dùng lớp thông số hiệu năng `?perf=1` | Will (FE-1) |
```
- **US / AC**: mã US, kèm mã AC nếu có (Vùng 2–5). Với nhóm không có AC, ghi kèm mã kiểm tra bắt buộc của Input §21.1 nếu có (CORE-01, SELL-03…).
- **Bước**: đánh số, bằng thao tác bé làm được (chạm/phím). Ghi kích thước màn hình nếu là ca UI: 667×375, 932×430.
- **Kết quả mong đợi**: kiểm được, có số hoặc trạng thái cụ thể.
- **Loại**: `Tự động` (đã có test) · `Thủ công` (chơi thử hoặc máy thật) · `Thiếu` (cần viết test tự động).
- **Test tự động**: `đường/dẫn.test.ts › tên ca` hoặc `tests/e2e/x.spec.ts › tên ca`. Tên ca phải có thật (đã grep).
- **Kết quả gần nhất**: chỉ dùng `Pass` · `Fail` · `Blocked` (ghi cần gì) · `UT` (ghi lý do) · `TBD` (ghi PIC và lý do). Ở pha viết TC chưa chạy lại thì để `TBD · Helen · chưa chạy`.
- Cuối tệp có mục `## Giả định` và mục `## Lớp thông số hiệu năng khi quay video (`?perf=1`)
Thêm `?perf=1` vào URL (ví dụ `http://<máy>:5173/?perf=1`, chạy được cả bản build) để hiện lớp thông số ở góc trên-trái: đồng hồ `⏱` ms kể từ khi mở trang (dùng để khớp khung video với log), FPS trung bình 1 s, ms/khung trung bình và max trong 1 s, số khung > 33 ms trong 1 s, "Chạm→hình" (từ lúc nhận chạm/phím đến khung Phaser đầu tiên vẽ xong sau đó — chưa tính độ trễ màn hình; giá trị gần nhất + max 10 s), cảnh (màn hình + mã màn), vùng và số quái còn sống. Mỗi giây ghi một mẫu cùng dữ liệu vào `window.__perfLog` (giữ tối đa 3600 mẫu); lấy ra bằng `copy(JSON.stringify(__perfLog))` trong DevTools hoặc `page.evaluate(() => window.__perfLog)` trong Playwright, rồi đối chiếu cột `t` với đồng hồ trên video. Không có `?perf=1` thì không tải mã này, không có lớp và không có `__perfLog`; lớp không nhận chạm (`pointer-events: none`). Mã: `src/game/perf/`.

## Lịch sử`.

## Chạy test (ghi chú QA)
- Ép pha nhạc (TC-M4CASTLE-23-1, chỉ bản dev hoặc `?dev`): vào mê cung vùng cần nghe, mở DevTools gõ `__mca.setMusicPhase('day' | 'night' | 'boss')` (tuỳ chọn tham số 2 = ms crossfade; mặc định như game: ngày ↔ đêm 8000, boss 1500). `__mca.music()` trả bài, BPM, crossfade, pha đang ép; `__mca.setMusicPhase(null)` trả lại nhạc tự động. Cần chạm/bấm một lần trước để trình duyệt cho phát tiếng.
- Ép giai đoạn boss (TC-M4GEAR-24-1, TC-M4CASTLE GĐ2/GĐ3): `__mca.setMusicPhase('boss', fadeMs?, stage?, sky?)` với `stage` 1 | 2 | 3 (mặc định 1; số khác báo lỗi) và `sky` 'day' | 'night' (chỉ Lâu Đài GĐ2: ngày kèn đồng, đêm pad + chuông). Ví dụ Thành Cổ GĐ3: `__mca.setMusicPhase('boss', undefined, 3)`. `__mca.music()` trả thêm `stage`, `sky`, `layers` (nhạc cụ của từng lớp GĐ đang bật, vd Thành Cổ GĐ2 `[['guitar']]`, GĐ3 `[['guitar'], ['strings','choir']]`) và `instruments` (mọi nhạc cụ đang phát: nền + lớp) → kiểm lớp bằng số liệu, không cần nghe.
- Trần thời gian khi chạy vitest: `src/sim/story.test.ts` ≥ 900 s, `src/sim/contracts.test.ts` ≥ 1200 s (chậm, gộp chung một lệnh dễ bị treo). Đặt `--testTimeout` và timeout lệnh theo mức này, chạy từng tệp riêng.
- Cổng riêng cho từng agent (e2e/perf/offline): đặt `PW_PORT`, ví dụ `PW_PORT=5252 npx playwright test --workers=1 tests/e2e/touch.spec.ts` hoặc `PW_PORT=5253 npm run e2e:offline`. Không đặt thì giữ mặc định cũ (5199 cho `playwright.config.ts`, 5198 cho bản offline). Spec không gắn cứng cổng: dùng `page.goto('/')` theo `baseURL` của config; context tự tạo bằng `browser.newContext` phải truyền `baseURL: test.info().project.use.baseURL` (hoặc fixture `baseURL`). `PW_BASE` cũ không còn dùng. Relay LAN đổi cổng bằng `LAN_RELAY_PORT`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-14 | +cách chạy test ở cổng riêng bằng `PW_PORT` (bỏ cổng gắn cứng trong spec) | Sven (FE-4) |
| v1.04 | 2026-12-14 | +ép GĐ boss (`stage`, `sky`) và `music()` trả `stage/layers/instruments` | Mason (FE-3) |
| v1.03 | 2026-12-14 | +cách gọi hook ép pha nhạc `__mca.setMusicPhase` | Mason (FE-3) |
| v1.01 | 2026-12-13 | +ghi chú QA trần thời gian story.test.ts ≥ 900 s, contracts.test.ts ≥ 1200 s | Anna (QT-2) |
| v1.00 | 2026-12-13 | Tạo quy ước TC cho P2c / P3b | Jarvis |
