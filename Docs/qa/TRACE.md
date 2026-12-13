Phiên bản: v1.01 · 2026-12-13

# Trace kiểm thử — test gameplay không cần nhìn màn hình

Ghi mỗi tick vị trí + **hình tròn va chạm** của mọi thực thể và các sự kiện ra JSONL, rồi kiểm bằng máy (`tools/trace-check.mjs`).
Chỉ đọc mô phỏng (không đổi kết quả: test `src/sim/trace.test.ts` so băm trạng thái bật/tắt trace; golden n=1 qua). **Tắt mặc định**, chỉ có ở bản dev/test:
hook nằm trong chunk riêng `src/game/dev/testHooks.ts`, chỉ tải khi `devMode` (dev, `MODE=test` hoặc `?dev`).

Mã: `src/sim/trace.ts` (`WorldTrace`, `mapDump`, `traceHash`), runner `src/sim/trace.test.ts`, kiểm `tools/trace-check.mjs`, e2e `tests/e2e/trace_api.spec.ts`.

## Lệnh

| Việc | Lệnh |
|---|---|
| Sinh trace không giao diện (sim thuần, không Phaser) | `TRACE_RUN=1 npx vitest run src/sim/trace -t RUNNER` → `trace-out/gen_forest_trace-ranger-sample.jsonl` (mặc định Rừng × Xạ thủ, 5400 tick, bot chơi). Runner **chỉ chạy khi gọi riêng** (`TRACE_RUN=1` hoặc có `TRACE_LEVEL`); `npm test` không ghi `trace-out/` |
| Đổi màn / nghề / hạt giống / số tick / nhịp ghi | `TRACE_LEVEL=gen:crystal_mine:x TRACE_CLS=guardian TRACE_SEED=g1 TRACE_TICKS=3600 TRACE_EVERY=2 npx vitest run src/sim/trace -t RUNNER` |
| Cấp đúng vùng, bất tử, trần dòng | `TRACE_LEVEL_HERO=41` (cấp anh hùng; cấp mê cung theo, đổi riêng `TRACE_LEVEL_MAZE`) · `TRACE_GOD=1` (không ngã) · `TRACE_MAX_LINES=2000000` (mặc định 400 000). Tên tệp thêm `-L<cấp>` / `-god`. Mặc định cấp 6 |
| Kiểm hình học | `node tools/trace-check.mjs trace-out/<tệp>.jsonl [--tol 2] [--max 10] [--json]` → báo cáo; mã thoát 0 đạt · 1 có lỗi · 2 tệp hỏng **hoặc trace bị cắt** (đạt tới chỗ cắt nhưng chưa đủ) |
| Trên trình duyệt (Playwright) | xem "Hook" dưới; ví dụ `tests/e2e/trace_api.spec.ts` |

`trace-out/` nằm trong `.gitignore`.

## Định dạng (JSONL, `mca-trace/1`)

- **Đơn vị**: tọa độ và bán kính tính bằng **px** (1 ô = `tile` = 64 px; ô `(tx,ty)` có tâm `tx*64+32`). `t` = **tick** (60 Hz, 16,67 ms).
- Dòng 1 `header`: `{k:"header", fmt, unit:"px", tile, everyTicks, tick0, ms0, level, seats:[{id:"h0", cls, weapon}], seed, …}`.
- Dòng cuối có thể là `{k:"truncated", t, maxLines}`: trace chạm trần dòng, phần sau không được ghi.
- Dòng 2 `map` (cũng là `__mca.mapDump()`): `{k:"map", level, region, tile, w, h, rows[], legend, spawns[], enemies[], boss, heroR, dyn[], layers[], objective}`
  - `rows`: `.` sàn · `#` tường · `D` cửa đóng · `G` cổng cơ chế · `~` hố/nước (chặn đi, không chặn đạn) · `s` rêu/bùn (đi chậm). Là ảnh **lúc bắt đầu**; ô đổi về sau có sự kiện `tileChange`.
  - `dyn`: ô cơ chế vùng đổi được giữa màn `{kind, id, tx, ty, ch}` (`ch` = ký tự ô lúc dump) — cửa pha lê `cdoor`, đá đổ `mrubble`, hố cầu `bgap`, cầu thang `lstair`, cửa pha `pdoor`, tường bánh răng `gwall`, cổng ánh sáng `lgate`, phòng xoay `rgate`…
  - `layers` (Lâu Đài): cầu tầng trên `{id, tiles:[[tx,ty,k]]}` (`k` 2 = cầu thang, 1 = mặt cầu). Anh hùng tầng 1 (`layer:1` ở dòng thực thể) đi trên các ô này dù ô dưới là tường.
  - `objective`: chữ mục tiêu chính như HUD (`World.mainObjective`); đổi về sau → sự kiện `objective`. Trên trình duyệt lấy đúng dòng HUD đang hiện (màn đua: "🏁 Về đích").
  - Chỉ hook trình duyệt: `keyKind {frame, tint, region}` = hình chìa trên sàn (mọi vùng hiện dùng chung `key` #9bff3c); `decor {tileset, floor[], items[]}` = lớp trang trí đã vẽ: `floor` mỗi ô `0..3` = khung `floor_N` của bộ ô `tiles_<vùng>` (khoảng trắng = không vẽ nền), `items` = đồ trang trí sàn `{tx,ty,x,y,frame}`. Đo A-04: đếm ô theo khung nền (họa tiết kim cương nằm trong ảnh khung nào thì xem bộ ô của vùng).
  - `spawns`: `{kind, id, tx, ty, x, y, enemy?, elite?}` — cửa ra (`exit`), chìa (`key`), cửa khóa (`door`), rương (`chest`), dấu an toàn (`safe`), quái (`enemy`), boss, cổng sinh quái (`spawner`), NPC…
  - `enemies`: `{id:"e<uid>", type, r, hp, telegraphMs, triggerTiles}` (số liệu cấu hình đòn).
- **Thực thể** (mỗi `everyTicks` tick): `{t, id, k, cls?, type?, x, y, r, dir?, act, hp?, maxHp?, mana?, msLeft?, tgMs?, vx?, vy?, owner?, layer?, hidden?, targetable?, ward?}`
  - anh hùng `layer: 1` = đang trên cầu/cầu thang tầng trên (không ghi khi tầng 0); quái `targetable: false` = không trúng đòn được (chui đất, bổ nhào; kèm `hidden`), `ward` = số đòn khiên pha lê còn đỡ.
  - `k`: `hero` (`h<chỗ>`) · `enemy` (`e<uid>`) · `boss` · `proj` (`p<id>` đạn quái, `s<id>` đạn anh hùng; `owner`) · `zone` · `pet`.
  - `r` = bán kính hitbox thật (anh hùng `combat.hero.radius`, quái `def.radius` × elite, đạn, boss).
  - `act`: anh hùng `idle|move|attack:windup|attack:active|attack:recover|cast:<kỹ năng>|hurt|block|down`; quái `idle|move|attack:telegraph|attack:active|recover|hurt|transform`; boss `<trạng thái>:p<pha>`.
  - `msLeft` = ms còn lại của trạng thái/vùng; `tgMs` = thời lượng báo trước đã đặt (khi `attack:telegraph`); `vx,vy` px/s.
  - `zone`: `type` = `telegraph` (vùng báo trước, kèm `shape`: circle/ring/fan/lane/aim và tham số; `x,y,r` = vòng bao) · `slow` · `heroSlow` · `strike:<fx>` · `root`.
- **Sự kiện** (mọi tick): `{t, ev, …}`
  - `dmg {from, to, amount, x, y, kind, attackId?}` — `kind`: `melee` (kèm `dist` tâm–tâm lúc vung, `reach` = tầm + r) · `shot_or_skill` · `proj` · `enemy` · `boss` · `hit`/`exposed` (boss bị đánh). `attackId` khi anh hùng bị đánh: quái = kiểu đòn (`def.behavior`: `slam`, `fan`, `burrow`, `dive`…), boss = tên đòn (`clamp`, `slam`, `breath`…; lúc boss đã về trạng thái nghỉ thì là đòn báo trước gần nhất). `kind: melee` là **suy đoán** (đòn trúng ở đúng bước vung kiếm của chỗ đó), đòn kỹ năng trúng cùng bước có thể bị tính nhầm — xem kỹ trước khi báo "đòn quá tầm".
  - `blocked {id, type?, x, y, reason}` — đòn bị chặn: `reason` `shield` / `glance` (lăng kính) / `mirror` (mai gương) / `ward` (khiên pha lê) / `transform` (tinh anh biến hình) / `boss` (boss bất tử/giáp). Không có chỗ ngồi gây đòn (sim không ghi).
  - `telegraph {id, shape, ms, attackId}` — `id` `e<uid>` / `boss` / `hazard` (bẫy vùng); `attackId` như trên (`hazard` cho bẫy).
  - `tileChange {tx, ty, from, to, kind?, spawn?}` — ô đổi loại (ký tự như `rows`); `kind`/`spawn` khi là ô `dyn`.
  - `objective {text}` — mục tiêu chính đổi.
  - `down {id,x,y}` · `revive {id, by}` · `spawn {id,type,x,y,r,telegraphMs}` · `kill {id,type,x,y}` · `zoneEnter/zoneExit {id, zone, type}` · `pickup {id, item: key|chest|treasure|supply|crystal, spawn}` · `door {spawn, open}` · `bossPhase {phase, hp}` · `exit {id, spawn, locked?}` · `telegraph {id, shape, ms}`.

Ví dụ:
```
{"t":1,"id":"h0","k":"hero","cls":"ranger","x":540.4,"y":224,"r":14,"dir":[-1,0],"act":"move","hp":307,"maxHp":307,"mana":104,"vx":-215,"vy":0}
{"t":1,"id":"e1","k":"enemy","type":"moss_wolf","x":863.7,"y":161,"r":16,"dir":"down","act":"idle","hp":73,"maxHp":73,"vx":-16.2,"vy":57.8}
{"t":204,"ev":"dmg","from":"h0","to":"e2","amount":29,"x":955.7,"y":285.2,"kind":"melee","dist":81.2,"reach":90}   (Mỏ × Hộ vệ)
```

## trace-check kiểm gì

| Mục | Luật | Ghi chú |
|---|---|---|
| `wall` | anh hùng/quái: tâm không nằm hẳn trong ô đặc (`#`,`D`,`~`,`G`), vòng tròn không lấn ô đặc quá `tol` px | lưới **theo thời gian**: `door` + `tileChange`; anh hùng `layer ≥ 1` đi được trên ô `layers`; bỏ qua quái đang chui đất, bóng (rớt mạng), boss |
| `proj` | tâm đạn không nằm hẳn trong ô chặn đạn (`#`,`D`,`G`) | đạn phải dừng ở tường |
| cắt | thấy dòng `truncated` → in cảnh báo "TRACE BỊ CẮT", mã thoát 2 | tăng `TRACE_MAX_LINES` / `trace(true,{maxLines})` hoặc `TRACE_EVERY` |
| `reach` | `dmg` cận chiến: `dist ≤ reach + tol` | |
| `telegraph` | quái báo trước → ra đòn: thời gian thấy ≥ min(`tgMs`, `telegraphMs` cấu hình) − một nhịp ghi | bị ngắt (trúng đòn) thì không tính |

Kết quả mẫu: Rừng × Xạ thủ (5400 tick, 18 737 dòng) và Mỏ × Hộ vệ (140 468 dòng, 69 đòn cận chiến, 15 lần báo trước) đều ĐẠT.
v1.01 (F2): Mỏ × Hộ vệ `gen:crystal_mine:h1` 14 000 tick — trước LỖI "lấn tường" (anh hùng qua cửa pha lê đã mở), nay ĐẠT (4 `tileChange`). Lâu Đài xem mục Lịch sử.

## Hook `window.__mca` (dev/test)

| Hook | Việc |
|---|---|
| `load(levelId, cls = 'ranger', seed = 'trace')` | vào thẳng màn bằng nhân vật thử `Thử <nghề>` (tạo nếu chưa có), hạt giống cố định → cùng màn, cùng quái. Trả `true` khi màn đã dựng |
| `trace(on, {everyTicks?, maxLines?})` | bật (trace mới, header + map ngay) / tắt ghi. Trace gắn với World lúc bật: `load` màn khác hoặc đổi chủ phòng LAN → tự tắt (bật lại) |
| `traceDump()` | JSONL đang/đã ghi (giữ sau khi tắt) |
| `mapDump()` | bản đồ màn hiện tại (như dòng `map`) + `objective` đúng HUD, `keyKind`, `decor` |
| `bossHp(ratio)` | đặt máu boss = ratio × máu tối đa; pha đổi ở đòn trúng kế tiếp |
| `god(on)` | bất tử: đầy máu mỗi bước **và** không bao giờ ngã (`World.godMode`, máu dừng ở 1) — sửa lỗi T-03 (ngã một mình làm boss về đầu). Trên host LAN: "không ngã" áp cho **cả đội**, đầy máu chỉ bé của máy đó |

Ghi chú: trace trên trình duyệt chỉ ghi ở máy chạy sim (một mình hoặc host). Trần mặc định 400 000 dòng (tránh tràn bộ nhớ khi quên tắt), chạm trần thì có dòng `truncated`.
`load` dùng hạt giống làm mã ván: thưởng rương và lưu dở gắn theo hạt giống → `load` lại cùng hạt giống không nhận lại thưởng rương; dùng hạt giống khác nếu cần.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | F2: ô động (`tileChange`, `dyn`, `layers`, `layer`), `G` đặc; dòng `truncated` + mã thoát 2; `blocked`, `targetable`, `attackId`; `objective`/`keyKind`/`decor`; runner `TRACE_RUN`, `TRACE_LEVEL_HERO`, `TRACE_LEVEL_MAZE`, `TRACE_GOD`, `TRACE_MAX_LINES`; ghi chú soát T2 (Ben) | Will (FE-1) |
| v1.00 | 2026-12-13 | Bản đầu: định dạng, lệnh, hook, trace-check | Will (FE-1) |
