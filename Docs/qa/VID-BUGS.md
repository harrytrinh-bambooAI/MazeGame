# VID-BUGS · Xác định 2 mục phát hiện khi quay video walkthrough
Phiên bản: v1.00 · 2026-12-25 · (Tech Lead) Ben · thẻ K-251225-09

## BUG-VID-02 · Thành Cổ chơi chung 3 người không có phòng xoay — LỖI THẬT (Medium)
- Nguyên nhân gốc: `src/content/data/combat.json` `partyScale["3"].cellSizeAdd = 1` → `generate.ts:118` S = 7 → `generate.ts:215` inner = 6; `src/sim/maze/regions.ts:243` `if (ctx.inner !== 5) return;` (khung đĩa cứng 5×5 dòng 257–260).
- Không do `mazeSizeMul`; n=2 có `cellSizeAdd = 0` nên vẫn có phòng xoay.
- Bằng chứng: 40 hạt giống `vid02-*`: n=1 40/40, n=2 40/40, n=3 0/40 (`src/sim/bugVid02.test.ts`).
- Vì sao lỗi: M4-REGIONS.md coi phòng xoay là cơ chế chính của vùng; BALANCE.md:163 chốt `cellSizeAdd 0/0/+1` chỉ để lối rộng cho đội; không PD nào loại phòng xoay khỏi chơi chung.
- Sửa mặc định (A): tổng quát bộ trang trí cho inner ≥ 5, khung 5×5 sát phía lối vào; n=1/n=2 giữ đường cũ; chạy golden + frozen-guard. 2–3 giờ.
- Phương án B: Thành Cổ n=3 giữ `cellSizeAdd 0` (30 phút + đo lại cân bằng; cần PO Mia).

## BUG-VID-03 · Số sát thương 739036818 ở Mỏ — KHÔNG PHẢI LỖI GAME
- Nguồn: `testHooks.ts:251–262` `partyKill()` gọi `hitEnemy(e, 1e9, …)`, được `tools/video/record-party.mjs:191` (nhánh feat/video-regions) gọi ở mốc combat t = 91,3 s; `world.ts:1430` nhân 0,9–1,1, `stats.ts:55` nhân 50/(50+giáp) → 6,0e8–9,2e8, chứa 739036818.
- Đòn thật cấp 50: Hộ vệ 108, Xạ thủ 139, Pháp sư 129; 7,4e8 < 2^31 → không tràn số (`src/sim/bugVid03.test.ts`).
- Đề xuất: `partyKill` dùng `e.hp` (15 phút, chỉ mã dev). Tuỳ chọn: FxView rút gọn số ≥ 10 000 (liên quan L-09) — chờ PO.

## Kiểm (Jarvis chạy lại 25/12)
- `npx vitest run src/sim/bugVid02.test.ts src/sim/bugVid03.test.ts`: 3 passed + 1 expected fail · `npx tsc --noEmit` sạch · `node tools/check-boundaries.mjs` OK.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo từ báo cáo Ben (bị khoá ghi worktree, Jarvis ghi thay) | Ben (TL-1), Jarvis |
