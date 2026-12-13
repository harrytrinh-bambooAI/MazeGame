# Test case (TC) — quy ước chung
Phiên bản: v1.01 · 2026-12-13 · Jarvis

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
```
- **US / AC**: mã US, kèm mã AC nếu có (Vùng 2–5). Với nhóm không có AC, ghi kèm mã kiểm tra bắt buộc của Input §21.1 nếu có (CORE-01, SELL-03…).
- **Bước**: đánh số, bằng thao tác bé làm được (chạm/phím). Ghi kích thước màn hình nếu là ca UI: 667×375, 932×430.
- **Kết quả mong đợi**: kiểm được, có số hoặc trạng thái cụ thể.
- **Loại**: `Tự động` (đã có test) · `Thủ công` (chơi thử hoặc máy thật) · `Thiếu` (cần viết test tự động).
- **Test tự động**: `đường/dẫn.test.ts › tên ca` hoặc `tests/e2e/x.spec.ts › tên ca`. Tên ca phải có thật (đã grep).
- **Kết quả gần nhất**: chỉ dùng `Pass` · `Fail` · `Blocked` (ghi cần gì) · `UT` (ghi lý do) · `TBD` (ghi PIC và lý do). Ở pha viết TC chưa chạy lại thì để `TBD · Helen · chưa chạy`.
- Cuối tệp có mục `## Giả định` và mục `## Lịch sử`.

## Chạy test (ghi chú QA)
- Trần thời gian khi chạy vitest: `src/sim/story.test.ts` ≥ 900 s, `src/sim/contracts.test.ts` ≥ 1200 s (chậm, gộp chung một lệnh dễ bị treo). Đặt `--testTimeout` và timeout lệnh theo mức này, chạy từng tệp riêng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | +ghi chú QA trần thời gian story.test.ts ≥ 900 s, contracts.test.ts ≥ 1200 s | Anna (QT-2) |
| v1.00 | 2026-12-13 | Tạo quy ước TC cho P2c / P3b | Jarvis |
