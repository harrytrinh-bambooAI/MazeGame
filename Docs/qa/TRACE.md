Phiên bản: v1.00 · 2026-12-13

# Trace kiểm thử — test gameplay không cần nhìn màn hình

Ghi mỗi tick vị trí + **hình tròn va chạm** của mọi thực thể và các sự kiện ra JSONL, rồi kiểm bằng máy (`tools/trace-check.mjs`).
Chỉ đọc mô phỏng (không đổi kết quả: test `src/sim/trace.test.ts` so băm trạng thái bật/tắt trace; golden n=1 qua). **Tắt mặc định**, chỉ có ở bản dev/test:
hook nằm trong chunk riêng `src/game/dev/testHooks.ts`, chỉ tải khi `devMode` (dev, `MODE=test` hoặc `?dev`).

Mã: `src/sim/trace.ts` (`WorldTrace`, `mapDump`, `traceHash`), runner `src/sim/trace.test.ts`, kiểm `tools/trace-check.mjs`, e2e `tests/e2e/trace_api.spec.ts`.

## Lệnh

| Việc | Lệnh |
|---|---|
| Sinh trace không giao diện (sim thuần, không Phaser) | `npx vitest run src/sim/trace` → `trace-out/gen_forest_trace-ranger-sample.jsonl` (mặc định Rừng × Xạ thủ, 5400 tick, bot chơi) |
| Đổi màn / nghề / hạt giống / số tick / nhịp ghi | `TRACE_LEVEL=gen:crystal_mine:x TRACE_CLS=guardian TRACE_SEED=g1 TRACE_TICKS=3600 TRACE_EVERY=2 npx vitest run src/sim/trace -t RUNNER` |
| Kiểm hình học | `node tools/trace-check.mjs trace-out/<tệp>.jsonl [--tol 2] [--max 10] [--json]` → báo cáo; mã thoát 0 đạt · 1 có lỗi · 2 tệp hỏng |
| Trên trình duyệt (Playwright) | xem "Hook" dưới; ví dụ `tests/e2e/trace_api.spec.ts` |

`trace-out/` nằm trong `.gitignore`.

## Định dạng (JSONL, `mca-trace/1`)

- **Đơn vị**: tọa độ và bán kính tính bằng **px** (1 ô = `tile` = 64 px; ô `(tx,ty)` có tâm `tx*64+32`). `t` = **tick** (60 Hz, 16,67 ms).
- Dòng 1 `header`: `{k:"header", fmt, unit:"px", tile, everyTicks, tick0, ms0, level, seats:[{id:"h0", cls, weapon}], seed, …}`.
- Dòng 2 `map` (cũng là `__mca.mapDump()`): `{k:"map", level, region, tile, w, h, rows[], legend, spawns[], enemies[], boss, heroR}`
  - `rows`: `.` sàn · `#` tường · `D` cửa đóng · `G` cổng cơ chế · `~` hố/nước (chặn đi, không chặn đạn) · `s` rêu/bùn (đi chậm).
  - `spawns`: `{kind, id, tx, ty, x, y, enemy?, elite?}` — cửa ra (`exit`), chìa (`key`), cửa khóa (`door`), rương (`chest`), dấu an toàn (`safe`), quái (`enemy`), boss, cổng sinh quái (`spawner`), NPC…
  - `enemies`: `{id:"e<uid>", type, r, hp, telegraphMs, triggerTiles}` (số liệu cấu hình đòn).
- **Thực thể** (mỗi `everyTicks` tick): `{t, id, k, cls?, type?, x, y, r, dir?, act, hp?, maxHp?, mana?, msLeft?, tgMs?, vx?, vy?, owner?}`
  - `k`: `hero` (`h<chỗ>`) · `enemy` (`e<uid>`) · `boss` · `proj` (`p<id>` đạn quái, `s<id>` đạn anh hùng; `owner`) · `zone` · `pet`.
  - `r` = bán kính hitbox thật (anh hùng `combat.hero.radius`, quái `def.radius` × elite, đạn, boss).
  - `act`: anh hùng `idle|move|attack:windup|attack:active|attack:recover|cast:<kỹ năng>|hurt|block|down`; quái `idle|move|attack:telegraph|attack:active|recover|hurt|transform`; boss `<trạng thái>:p<pha>`.
  - `msLeft` = ms còn lại của trạng thái/vùng; `tgMs` = thời lượng báo trước đã đặt (khi `attack:telegraph`); `vx,vy` px/s.
  - `zone`: `type` = `telegraph` (vùng báo trước, kèm `shape`: circle/ring/fan/lane/aim và tham số; `x,y,r` = vòng bao) · `slow` · `heroSlow` · `strike:<fx>` · `root`.
- **Sự kiện** (mọi tick): `{t, ev, …}`
  - `dmg {from, to, amount, x, y, kind}` — `kind`: `melee` (kèm `dist` tâm–tâm lúc vung, `reach` = tầm + r) · `shot_or_skill` · `proj` · `enemy` · `boss` · `hit`/`exposed` (boss bị đánh).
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
| `wall` | anh hùng/quái: tâm không nằm hẳn trong ô đặc (`#`,`D`,`~`), vòng tròn không lấn ô đặc quá `tol` px | cửa mở theo sự kiện `door`; bỏ qua quái đang chui đất, bóng (rớt mạng), boss |
| `proj` | tâm đạn không nằm hẳn trong ô chặn đạn (`#`,`D`) | đạn phải dừng ở tường |
| `reach` | `dmg` cận chiến: `dist ≤ reach + tol` | |
| `telegraph` | quái báo trước → ra đòn: thời gian thấy ≥ min(`tgMs`, `telegraphMs` cấu hình) − một nhịp ghi | bị ngắt (trúng đòn) thì không tính |

Kết quả mẫu: Rừng × Xạ thủ (5400 tick, 18 737 dòng) và Mỏ × Hộ vệ (140 468 dòng, 69 đòn cận chiến, 15 lần báo trước) đều ĐẠT.

## Hook `window.__mca` (dev/test)

| Hook | Việc |
|---|---|
| `load(levelId, cls = 'ranger', seed = 'trace')` | vào thẳng màn bằng nhân vật thử `Thử <nghề>` (tạo nếu chưa có), hạt giống cố định → cùng màn, cùng quái. Trả `true` khi màn đã dựng |
| `trace(on, {everyTicks?})` | bật (trace mới, header + map ngay) / tắt ghi |
| `traceDump()` | JSONL đang/đã ghi (giữ sau khi tắt) |
| `mapDump()` | bản đồ màn hiện tại (như dòng `map`) |
| `bossHp(ratio)` | đặt máu boss = ratio × máu tối đa; pha đổi ở đòn trúng kế tiếp |
| `god(on)` | bất tử: đầy máu mỗi bước **và** không bao giờ ngã (`World.godMode`, máu dừng ở 1) — sửa lỗi T-03 (ngã một mình làm boss về đầu) |

Ghi chú: trace trên trình duyệt chỉ ghi ở máy chạy sim (một mình hoặc host). Trần 400 000 dòng (tránh tràn bộ nhớ khi quên tắt).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: định dạng, lệnh, hook, trace-check | Will (FE-1) |
