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
| `npm run e2e` | Playwright: e2e (bàn phím, lưu/tải, bot chơi hết màn) + perf |
| F3 trong game | bảng hiệu năng |
| `?dev` trên URL | bật `window.__mca` (hook test) ở bản build |

## Trạng thái Epic
Ký hiệu: `[x]` xong · `[~]` đang làm · `[ ]` chưa

| Epic | Nội dung | Trạng thái |
|---|---|---|
| E0 | git, cấu trúc lớp, Vitest, kiểm ranh giới lớp, scripts | [x] (Playwright, perf HUD, CI: làm cùng E3) |
| E1 | RNG seed, schema nội dung (zod), EXP/cấp/chỉ số | [x] lõi — dữ liệu đồ/quái/loot thêm dần ở E3, E7 |
| E2 | Lưu trữ: StorageAdapter (IndexedDB + bộ nhớ), lệnh/sổ giao dịch, chống trùng, backup 2 khe, xuất/nhập, migration | [x] |
| E3 | Gameplay lõi Hộ vệ + màn forest_01 (sim tách Phaser, HUD, menu Preact, thưởng, điểm an toàn, e2e, perf, bot) | [x] |
| E4a | Pipeline ảnh (`npm run assets`) + Hộ vệ nam 86 khung | [x] — còn transform, búa, Hộ vệ nữ |
| E4b | Tileset Rừng 46, 3 quái Rừng, 17 icon | [x] — còn quái hỗ trợ/tinh anh, đạo cụ môi trường |
| E5 | Sinh mê cung theo seed (5 vùng), validator, Maze Lab (`/maze-lab.html`), lưu & tiếp tục giữa màn | [x] — tường động/công tắc làm cùng vùng 2–4 (E15) |
| E6 | Tầm nhìn theo ô (tường che), ngày 5'/đêm 5' co dần, lớp tối, bản đồ nhỏ, đồng hồ HUD | [x] — đèn lồng/pet tăng sáng: E11 |
| E7 | Đồ rơi 2 bước, tự nhặt, balo vô hạn (lọc/tìm/trang), mặc/tháo 11 ô, tự bán (bảo vệ trước), lịch sử + mua lại, bình máu (H) | [x] |
| E8 | Cửa hàng 8 ô/lượt ghé, ≥4 dùng được, ghim 3, quầy thiết yếu | [x] |
| E9 | Boss Gấu Rêu 2 giai đoạn (phòng boss), thưởng boss, nhiệm vụ mở xưởng, chế tạo + đổi huy hiệu | [x] — chuỗi nhiệm vụ thợ rèn vùng 2–5: E10 |
| E4c | Boss Gấu Rêu 186 khung, 45 icon vật phẩm, Hộ vệ nữ, bộ clip búa (m/f) | [x] |
| E10 | Nhiệm vụ phụ: 5 mẫu Vùng 1 × 3 độ khó (thắp sáng, giải cứu, kho báu, vật tư, săn thủ lĩnh), ObjectiveRegistry, đặt vật thể trong bộ sinh, không lặp loại vừa làm, gợi ý 3 mức (G), thưởng ×1/1,25/1,5 | [x] — 10 loại còn lại: E15 |
| E11 | Xạ thủ (cung/súng), Pháp sư (gậy/quyền trượng), đạn + ngắm hỗ trợ, mana, kỹ năng K nhập môn 3 nghề (SkillRegistry), tự đỡ khiên, 3 pet (bám theo/vùng sáng/báo bí mật/tia hỗ trợ), đồ khởi đầu | [x] — gói 20/40/50: E15 |
| E12 | Làng hub: quảng trường Đèn Trụ, 6 NPC → dịch vụ, Bệ Đồng Hành, cổng vùng, tháp 5 đoạn, chọn nhân vật → vào làng | [x] |
| E13 | Nhạc tổng hợp 5 bài (tiêu đề/rừng ngày/đêm/boss/làng), crossfade 8 s, bus âm lượng | [x] — file âm thanh thật & giọng đọc: chờ |
| E14 | Cài đặt (âm lượng, cỡ chữ, giảm chuyển động, giữ J, đổi phím, nhắc nghỉ), hướng dẫn theo tình huống 9 thẻ, Cẩm nang (Kỹ sư Lan), nhật ký chơi thử cục bộ | [x] |
| M3 · chơi thử | Phiếu `Docs/PLAYTEST.md` + thống kê ở Cài đặt | [ ] cần người thật |
| E15–E17 | xem PLAN | [ ] |

## Kiến trúc đã dựng (tóm tắt)
- `src/core` RNG sfc32 có seed + fork, EventBus, uuid xác định.
- `src/content` JSON + schema zod + kiểm tham chiếu chéo (`getContent()`).
- `src/domain` hàm thuần: `character/` (progression, stats, newCharacter), `commands/` (types, ChangeSet, registry, lệnh), `records.ts` (bản ghi lưu bền + zod).
- `src/storage` `StorageAdapter`: `IdbStorage`, `MemoryStorage`; `saveBundle` (checksum FNV, migration, validate).
- `src/services` `GameService` (cổng duy nhất cho game/UI), `CommandProcessor` (dùng lại cho server), `LocalGameService`.
- `src/sim` mô phỏng thuần (bước cố định 60 Hz, xác định): lưới + va chạm tròn trượt góc, FlowField, Hero, Enemy + BehaviorRegistry (dasher/shooter/rammer), đạn, bẫy chu kỳ, tương tác, `validate.ts` (màn giải được), `bot.ts` (tự chơi).
- `src/app` App (store + bus) nối GameService ↔ game ↔ UI. `src/game` Phaser: Boot/Maze/Hud scene, LevelView (tilemap dựng từ atlas, tường bitmask), ActorView, FxView (vùng báo trước cam, số sát thương, tia lửa), InputMap (đổi phím + cảm ứng), Sfx tạm, PerfMonitor, testHooks. `src/ui` Preact: tiêu đề, tạo nhân vật, tạm dừng, kết quả, thông báo.
- `tools/check-boundaries.mjs` kiểm quy tắc import giữa các lớp (thay dependency-cruiser vì TypeScript 7 không còn JS API).

## Quyết định tự chốt (theo đề xuất)
- Không dùng ESLint/typescript-eslint/dependency-cruiser: chưa hỗ trợ TypeScript 7 → dùng `tsc` strict + script kiểm ranh giới tự viết. Prettier giữ để định dạng.
- Chỉ số nghề cấp 1 + tăng trưởng (src/content/data/classes.json) là số đề xuất [cân bằng]: Hộ vệ HP 120 +14/cấp…, tốc độ nền Hộ vệ/Pháp sư 200, Xạ thủ 215 px/s; trần tốc độ ×1,3.
- Công thức giảm sát thương: dmg × 50 / (50 + def), tối thiểu 1 [cân bằng].
- Màu độ hiếm theo bảng rarity-frames: Thường #C9D1DE, Tốt #2DE2FF, Hiếm #B266FF (chữ #D2A6FF), Huyền thoại #FF9F1A, Thần thoại #F2FBFF.
- Mã vùng: village, forest, crystal_mine, mist_swamp, gear_citadel, sun_moon_castle.
- Lệnh thất bại (không đủ vàng…) không ghi sổ → gửi lại cùng requestId được đánh giá lại; lệnh thành công gửi lại trả kết quả cũ.
- Bản sao lưu ghi ở điểm an toàn (`backupNow`) và lần đầu mở game, không ghi sau mỗi lệnh (tránh tốn thời gian với balo lớn).
- Ảnh: tỉ lệ render 1× hoặc 2× tùy màn hình (`?res=1|2` để ép); sprite 3 hướng (xuống/ngang/lên), trái = lật ngang (theo bảng Hoạt ảnh).
- Mô phỏng tự viết (không dùng Arcade physics) để chạy được trong test/bot và xác định; Phaser chỉ vẽ + nội suy.
- Quái không gây sát thương khi chạm thường — chỉ trong đòn đã báo trước (công bằng cho trẻ). Đòn đang báo trước không bị ngắt khi trúng đòn (chỉ bị đẩy).
- Ngắm hỗ trợ: chém tự xoay về quái gần nhất trong ±60°. Đệm phím 150 ms. Khi bị hạ: quái còn sống về chỗ & hồi máu, quái đã hạ giữ nguyên, chìa giữ nguyên.
- Khóa thưởng theo lượt chơi (`run:<id>:<spawn>`) — chơi lại màn được thưởng lại; trong một lượt không nhận trùng. Lưu giữa màn (tiếp tục đúng chỗ) để E5 (maze_instance).
- Ghép vào: rương cho vàng + EXP (đồ rơi ở E7). Chỉ Hộ vệ chơi được; Xạ thủ/Pháp sư hiện "Sắp có" (E11). Nữ dùng tạm sprite nam tới khi có atlas guardian_f.
- Font Baloo 2 / Be Vietnam Pro tải từ Google Fonts (E17 đóng gói offline).

## Thêm ở M2 (tự chốt)
- Mê cung: lưới ô lớn (Rừng ô 4×4, vùng khác 5×5) + cây khung "growing tree" + cửa khóa chia chặng trên tuyến chính + vòng nối chỉ trong cùng chặng (không lách qua cửa). Chìa ở ngõ cụt chặng trước cửa, rương ở ngõ cụt. Thông số `src/sim/maze/params.ts` (sẽ chuyển sang content).
- Quái ở xa >~22 ô và chưa phát hiện người chơi thì "ngủ" (không chạy AI).
- Lưu giữa màn: 1 lượt dở/nhân vật; lưu ở điểm an toàn, mỗi 30 s, khi tạm dừng/mở balo/rời tab/về màn chính. Vào lại ở điểm an toàn gần nhất; giữ runId → khóa thưởng không đổi (không nhận trùng).
- Ngày đêm: ngày 9 ô, đêm 4,5 ô, co dần 45 s, báo trước 20 s. Đèn cố định: trạm an toàn 2,5 ô, lối thoát 2 ô, phòng boss 9 ô. Quái ngoài tầm nhìn ẩn; đang báo trước thì hiện mờ; vùng cam luôn vẽ trên lớp tối.
- Boss: GĐ2 giữ mốc 50% HP nếu người chơi bị hạ; phòng boss sáng; cổng thoát khóa tới khi thanh tẩy. Boss phóng to 1,5× (khung chung 128).
- Căn cứ (DOM): Balo/Cửa hàng/Xưởng giữa các hành trình; Tab mở Balo trong mê cung (dừng đồng hồ). Làng thật ở E12.
- Búa (2 tay): đòn chậm hơn (hit 333 ms), tầm 86, cung 200°, ×1,35 sát thương, đẩy lùi mạnh [cân bằng].
- Domain E7–E9 (agent): xem quyết định chi tiết trong lịch sử commit `9911e07` — 112 mẫu đồ, giá nền (40+14·(L−1))×hệ số ô, bộ đồ ×1,0–1,4 theo độ hiếm TB, boss 2–3 mảnh + 25% thêm đồ, cửa hàng 4 ô đầu luôn dùng được, SAVE_VERSION 2 (migration v1→v2).
- Test hiệu năng chạy project `perf` có GPU (ANGLE/Metal) — headless không GPU không đo được khung hình.

## Thêm ở M3 (tự chốt)
- Kỹ năng K (mana/hồi chiêu [cân bằng]): Khiên Sao 15/6 s chặn trước mặt 2,2 s; Tên Xuyên Lá 12/4 s ×2,4; Tia Lửa 14/3,5 s ×1,9 + nổ 72px ×0,6. Hồi mana nền 2/s.
- Khiên: cầm khiên + không đang đánh + đòn trực diện (120°) → nhận 50%, clip block thay hurt.
- Đồ khởi đầu: Hộ vệ kiếm+khiên, Xạ thủ cung, Pháp sư gậy+khiên, +3 bình máu (nguồn STARTER).
- Nỏ dùng thông số/clip cung, pháo tia sáng dùng quyền trượng tới khi có art riêng.
- Pet: Drone bay xuyên tường, Cáo theo đường + dịch chuyển khi xa >6 ô, Rùa trôi cạnh, sáng nhất (3,5 ô); báo bí mật trong 5 ô; tia hỗ trợ 25% ATK mỗi 2,5 s. Chọn/đổi miễn phí ở Căn cứ/Bệ Đồng Hành từ cấp 10.
- Nhiệm vụ: id màn mã hóa nhiệm vụ (`gen:forest:<seed>|q=…`) → tải lại/tiếp tục đúng; rương kho báu thưởng qua nhiệm vụ (bảng kho báu); quái tinh anh HP ×2,2, đòn ×1,3.
- Làng không ngày đêm, không quái, không lưu lượt (vào làng giữ lượt mê cung dở). Cổng vùng 2–5 khóa.
- Cài đặt theo thiết bị lưu localStorage (không thuộc save nhân vật). Nhật ký chơi thử cục bộ, không gửi đi.
- Âm nhạc: tổng hợp WebAudio, lập lịch trước 0,12 s (không lệch nhịp khi game nặng); thay file thật giữ id bài.

## Số đo hiệu năng
| Ngày | Kịch bản | Máy | Xử lý game p95 | Khung p95 | Khung > 50 ms |
|---|---|---|---|---|---|
| 2026-10-15 | PERF-01: 40 quái + đạn, bot chém liên tục | Chromium headless (Mac, không GPU) | 0,3 ms | 23 ms* | 0 |
| 2026-10-15 | PERF-00: màn thường | như trên | 0,1 ms | 25 ms* | 0 |
| 2026-10-15 | PERF-01 (sau M2: lớp tối, bản đồ nhỏ) | Chromium + GPU Metal (Mac) | 0,6 ms | **16,67 ms (60 fps)** | 0 |
| 2026-10-15 | PERF-00 | như trên | 0,1 ms | 16,68 ms | 0 |
| 2026-10-16 | PERF-01 sau M3 (đạn người chơi, pet, nhiệm vụ) | Chromium + GPU Metal | 0,9 ms | 16,67 ms (60 fps) | 0 |

\* Headless tự giới hạn ~48 fps nên "khung p95" không phản ánh game; chỉ số đáng tin là "xử lý game". Cần đo lại trên laptop/tablet thật (mở F3).

## Nhật ký
- 2026-10-15: Plan duyệt. git init + commit gốc. E0, E1 (lõi), E2 xong — 42 test xanh (gồm property test bất biến vàng = sổ giao dịch, chạy trên cả IndexedDB giả lập và bộ nhớ). E4a/E4b giao 2 agent chạy nền.
- 2026-10-15: E4a/E4b xong (agent). E3 xong: tách mô phỏng `src/sim` khỏi Phaser; màn forest_01 25×25 (3 chìa/3 cửa, 3 rương, 10 quái, bẫy gai, 3 điểm an toàn). Bot hoàn thành màn ~1,2 phút, bị hạ ≤1 lần (3 seed). Trong trình duyệt: e2e bàn phím (CORE-01), lưu/tải (SAVE-01), bot chơi tới màn Hoàn thành. 84 unit test + 5 Playwright xanh. Build 383 KB gzip.
- 2026-10-15: M2 xong (E5–E9 + art). 205 unit test (gồm 5.000 mê cung/CI, bot 20 mê cung, bot thắng boss, chi-bình-phương loot/shop, property test kinh tế 10.000 bước) + 11 Playwright (bàn phím, lưu/tải, lưu giữa màn, bot hết màn ngẫu nhiên, boss, Căn cứ, ảnh ngày/đêm). Build 418 KB gzip. Sửa test chập chờn: chờ focus/poll thay vì chờ cố định.
- 2026-10-16: M3 code xong (E10–E14) + art Xạ thủ, Pháp sư, hiệu ứng, 3 pet, đồ vật nhiệm vụ, tileset làng. 2 agent art dừng do hết hạn mức phiên; phần đã vẽ dùng được, NPC giao lại. 270+ unit test (bot 3 nghề × mê cung, boss 3 nghề, 15 tổ hợp nhiệm vụ, pet, 300 mê cung có nhiệm vụ).
- 2026-10-16: M3 code + art hoàn tất (NPC làng xong). 282 unit + 14 e2e + 2 perf xanh; build 439 KB gzip. Sửa: thẻ hướng dẫn tự focus, làng sáng toàn bộ, HUD xếp đồng hồ/bản đồ dưới khung mục tiêu, helper e2e chọn ô tên bằng ↓ tới khi có focus. Còn: chơi thử với trẻ (Docs/PLAYTEST.md).
