# Tiến độ phát triển — Mê Cung Ánh Sáng

Kế hoạch: `Docs/PLAN.md` (đã duyệt 2026-10-15). User: lưu DB local trước, sau chuẩn bị deploy server cloud; **tự chốt mọi câu hỏi theo đề xuất** (ghi vào mục Quyết định bên dưới). Tối đa 2 agent song song.

## Cách tiếp tục (session mới)
1. Đọc file này → tìm Epic `[~]`/`[ ]` kế tiếp.
2. `npm run check` (typecheck + ranh giới lớp + unit test) phải xanh trước khi làm tiếp.
3. Làm xong mỗi Epic: cập nhật bảng + nhật ký, commit git.

## Lệnh
| Lệnh | Việc |
|---|---|
| `npm run dev` | chạy game http://localhost:5173 |
| `npm run check` | typecheck → boundaries → vitest |
| `npm run assets` | build atlas từ `art/` (E4) |
| `npm run e2e` | Playwright (E3+) |

## Trạng thái Epic
Ký hiệu: `[x]` xong · `[~]` đang làm · `[ ]` chưa

| Epic | Nội dung | Trạng thái |
|---|---|---|
| E0 | git, cấu trúc lớp, Vitest, kiểm ranh giới lớp, scripts | [x] (Playwright, perf HUD, CI: làm cùng E3) |
| E1 | RNG seed, schema nội dung (zod), EXP/cấp/chỉ số | [x] lõi — dữ liệu đồ/quái/loot thêm dần ở E3, E7 |
| E2 | Lưu trữ: StorageAdapter (IndexedDB + bộ nhớ), lệnh/sổ giao dịch, chống trùng, backup 2 khe, xuất/nhập, migration | [x] |
| E3 | Gameplay lõi Hộ vệ + maze nhỏ | [ ] |
| E4a | Pipeline ảnh + sprite Hộ vệ nam | [~] agent |
| E4b | Tileset Rừng, 3 quái Rừng, icon | [~] agent |
| E5–E17 | xem PLAN | [ ] |

## Kiến trúc đã dựng (tóm tắt)
- `src/core` RNG sfc32 có seed + fork, EventBus, uuid xác định.
- `src/content` JSON + schema zod + kiểm tham chiếu chéo (`getContent()`).
- `src/domain` hàm thuần: `character/` (progression, stats, newCharacter), `commands/` (types, ChangeSet, registry, lệnh), `records.ts` (bản ghi lưu bền + zod).
- `src/storage` `StorageAdapter`: `IdbStorage`, `MemoryStorage`; `saveBundle` (checksum FNV, migration, validate).
- `src/services` `GameService` (cổng duy nhất cho game/UI), `CommandProcessor` (dùng lại cho server), `LocalGameService`.
- `src/proto` prototype cũ — sẽ bị thay ở E3.
- `tools/check-boundaries.mjs` kiểm quy tắc import giữa các lớp (thay dependency-cruiser vì TypeScript 7 không còn JS API).

## Quyết định tự chốt (theo đề xuất)
- Không dùng ESLint/typescript-eslint/dependency-cruiser: chưa hỗ trợ TypeScript 7 → dùng `tsc` strict + script kiểm ranh giới tự viết. Prettier giữ để định dạng.
- Chỉ số nghề cấp 1 + tăng trưởng (src/content/data/classes.json) là số đề xuất [cân bằng]: Hộ vệ HP 120 +14/cấp…, tốc độ nền Hộ vệ/Pháp sư 200, Xạ thủ 215 px/s; trần tốc độ ×1,3.
- Công thức giảm sát thương: dmg × 50 / (50 + def), tối thiểu 1 [cân bằng].
- Màu độ hiếm theo bảng rarity-frames: Thường #C9D1DE, Tốt #2DE2FF, Hiếm #B266FF (chữ #D2A6FF), Huyền thoại #FF9F1A, Thần thoại #F2FBFF.
- Mã vùng: village, forest, crystal_mine, mist_swamp, gear_citadel, sun_moon_castle.
- Lệnh thất bại (không đủ vàng…) không ghi sổ → gửi lại cùng requestId được đánh giá lại; lệnh thành công gửi lại trả kết quả cũ.
- Bản sao lưu ghi ở điểm an toàn (`backupNow`) và lần đầu mở game, không ghi sau mỗi lệnh (tránh tốn thời gian với balo lớn).
- Ảnh: tỉ lệ render 1× hoặc 2× tùy màn hình; sprite 3 hướng (xuống/ngang/lên), trái = lật ngang (theo bảng Hoạt ảnh).

## Nhật ký
- 2026-10-15: Plan duyệt. git init + commit gốc. E0, E1 (lõi), E2 xong — 42 test xanh (gồm property test bất biến vàng = sổ giao dịch, chạy trên cả IndexedDB giả lập và bộ nhớ). E4a/E4b giao 2 agent chạy nền.
