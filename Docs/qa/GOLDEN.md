Phiên bản: v1.00 · 2026-12-13 · Will (FE-1)

# Golden n=1 tách nhóm (PD-418)

Golden `src/sim/golden/` khoá mô phỏng một người chơi giống từng bit. PD-418 (Docs/product/PO-DECISIONS.md, Harry chốt phương án A) tách 32 kịch bản làm hai nhóm, danh sách tường minh trong `scenarios.ts`:

| Nhóm | Số | Kịch bản | Luật |
|---|---|---|---|
| `frozen` (`FROZEN_IDS`) | 14 | Rừng (gen, tay, boss, story), Làng | KHÔNG BAO GIỜ tạo lại. Khoá bằng `baseline.frozen.lock.json` (sha256 từng kịch bản). |
| `m4` (`M4_IDS`) | 18 | mine / swamp / citadel / castle (gen, boss, story) | Chỉ tạo lại bằng lệnh dưới, đủ 4 điều kiện. |

Kịch bản mới phải được xếp vào đúng một nhóm, nếu không test "mỗi kịch bản thuộc đúng một nhóm" đỏ.

## Test (`npx vitest run src/sim/golden/golden.test.ts --maxWorkers=2`)
- `golden n=1`: mọi kịch bản so `baseline.json` (như trước).
- `frozen-guard`: baseline của 14 kịch bản frozen phải khớp `baseline.frozen.lock.json`. Ai sửa tay hay tạo lại baseline frozen → đỏ. Không sửa bản khoá; chỉ đổi khi Harry duyệt baseline mới (v2.00).
- `GOLDEN_WRITE=1` chỉ chạy khi chưa có `baseline.json`; có rồi thì bị chặn.

## Quy trình tạo lại baseline M4
1. Story M4 đã duyệt, code đổi sim Vùng 2–5 → golden M4 đỏ (frozen vẫn xanh; frozen đỏ là sai, phải sửa code).
2. `npm run golden:update-m4 -- <id M4…>`: từ chối khi không có id, id frozen hoặc id lạ (thoát mã 2). Chỉ thay baseline của các id đã nêu, giữ nguyên phần còn lại.
3. Lệnh in báo cáo khác biệt (kịch bản, trường đổi: `hashes` mốc lệch, `final`, `summary.ticks`, `summary.events.*`) và nối vào `Docs/qa/golden-m4-diff.md` có ngày giờ. Điền dòng "Lý do / story / Ben soát / dòng PD".
4. Ben soát diff + báo cáo; thêm 1 dòng PD vào PO-DECISIONS; commit baseline + báo cáo cùng nhánh story.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo: nhóm frozen/m4, frozen-guard, `golden:update-m4` | Will (FE-1) |
