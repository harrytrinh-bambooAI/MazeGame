Phiên bản: v1.01 · 2026-12-13

# Báo cáo khác biệt golden M4 (PD-418)

Nhật ký nối thêm do `npm run golden:update-m4` ghi (mỗi lần chạy một mục `## <ngày giờ>`, mới nhất ở cuối); quy trình: Docs/qa/GOLDEN.md.

## Lịch sử (mục nhật ký nối ở cuối tệp)
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | + mục citadel ×3 (GEAR-08 `wallShift`) | Will (FE-1) |
| v1.00 | 2026-12-13 | Tạo | Will (FE-1) |


## 2026-12-13 19:48 · golden:update-m4 citadel-gen-mage-bot citadel-gen-guardian-bot citadel-story-escort-bot

- `citadel-gen-mage-bot`: 3 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: 58d0599e → c1fba5be
  - summary.events.wallShift: - → 820
- `citadel-gen-guardian-bot`: 3 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: c4ee6bb9 → 18fdd0a1
  - summary.events.wallShift: - → 1089
- `citadel-story-escort-bot`: 3 trường đổi
  - hashes: 48 mốc → 48 mốc, lệch 48 mốc, đầu tiên mốc 0
  - final: 4a5a422 → 6fa01c1f
  - summary.events.wallShift: - → 1512

Lý do / story đã duyệt / Ben soát / dòng PD: S4-d Will (FE-1) · US-M4GEAR-08 (sim phát sự kiện mới `wallShift` khi tường đổi chỗ; chỉ thêm sự kiện, không rng, không đổi trạng thái — mọi `summary.events` khác và `ticks` giữ nguyên, hash đổi vì băm sự kiện) · Ben soát: _(chờ)_ · dòng PD: _(Ben thêm khi gộp)_
