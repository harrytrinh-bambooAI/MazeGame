# Nhật ký phiên chơi (session log)

Ghi lại **mọi thứ xảy ra khi chơi** vào một file NDJSON để kiểm tra game chạy đúng không: bé đi đâu, dùng kỹ năng gì lúc nào, gây/nhận bao nhiêu sát thương, quái và boss làm gì, mua bán, nhiệm vụ, lỗi, hiệu năng, và các dòng `warn` khi trạng thái bất thường.

## Bật / tắt, nơi lưu

| Bản | Mặc định | Lấy mẫu | Nơi lưu |
|---|---|---|---|
| Dev (`npm run dev`) | **BẬT** (không tắt được) | `full` (hero 8 Hz, quái gần 4 Hz) | `logs/session-<ngày>-<giờ>-<nhân vật>-<màn>.ndjson` trong repo (git bỏ qua `logs/`) + vòng đệm IndexedDB |
| PROD | **TẮT** (máy của bé không bị nặng thêm) | `low` (hero 2 Hz, quái gần 1 Hz) | Chỉ IndexedDB trên máy (≤ ~20 MB, ≤ 8 phiên gần nhất); không gửi đi đâu |

PROD: **Cài đặt → "Nhật ký chơi (cho nhóm làm game)"** → bật "Ghi nhật ký chơi" → chơi → **Xuất nhật ký** (tải file `.ndjson`, chạy được offline) / **Xóa nhật ký**. Dev có thêm nút **DEBUG → Tải nhật ký**.
Riêng tư: chỉ có tên nhân vật (đã có trong save), id nhân vật, user-agent rút gọn, kích thước màn hình; không có tên thật/email/vị trí địa lý.

Một *phiên* = một lần vào màn (hoặc mở Căn cứ/cửa hàng khi chưa có phiên của nhân vật đó). Mua đồ ở Căn cứ sau khi xong màn được ghi tiếp vào phiên vừa chơi. Khi tới 400 000 dòng/phiên thì bỏ bớt (ghi `log.dropped`).

## Đọc nhật ký

```
npm run log:report -- logs/session-....ndjson          # báo cáo tiếng Việt
npm run log:report -- file.ndjson --json               # cấu trúc JSON (để máy đọc)
npm run log:report -- file.ndjson --strict             # exit 1 nếu có WARN/lỗi
```

Báo cáo gồm: màn đã chơi · dòng thời gian · sát thương gây ra theo nguồn đòn và mục tiêu · sát thương nhận theo nguồn · tỉ lệ trúng của từng loại quái · kỹ năng đã dùng/thất bại · bị hạ (kèm các đòn ngay trước) · thời gian theo đoạn · đứng kẹt · tầm nhìn ngày/đêm · hiệu năng · lệnh domain (kể cả lệnh lỗi) · WARN có số dòng + gợi ý cách xử lý · nghi vấn lỗi (nguồn sát thương không rõ, quái "rung" trạng thái, đạn biến mất ngay, hồi chiêu bấm hụt nhiều…). Số `#123` trong báo cáo là **số dòng trong file** (mở thẳng bằng `sed -n 123p`).
Xem nhanh bằng dòng lệnh: `grep '"k":"warn"' file.ndjson`, `grep '"k":"hero.hurt"' file | head`, `jq -c 'select(.k=="skill")' file`.

## Định dạng

Mỗi dòng là một JSON. Trường chung: `n` số thứ tự trong phiên · `w` mili-giây thực kể từ đầu phiên · `t` giờ mô phỏng (ms, chỉ khi trong màn) · `k` loại sự kiện. NaN/Infinity ghi thành chuỗi `"NaN"`. Tọa độ là pixel thế giới (`TILE` = 64 px/ô); `tx,ty` là ô.

Dòng 1 `hdr` (có `logVersion`): `app, ver, mode (dev|prod|test), profile, startedAt, char{id,name,classId,level}, level{id,regionId}, device{ua,touch,vw,vh,dpr,res,online}, settings`. Dòng `lvl.enter` bổ sung `seed` (khóa tái hiện), `res`, `region`, `resume`.

### Danh mục sự kiện (`k`)

| Nhóm | `k` | Trường chính |
|---|---|---|
| Phiên | `hdr`, `log.end`, `log.dropped`, `log.trimmed` | |
| Màn | `lvl.enter`, `lvl.world` (lưới, số quái theo loại, boss, cơ chế, chỉ số hero, kỹ năng), `en.list` (toàn bộ quái lúc vào), `lvl.sum` (tổng sát thương/hạ/hạ gục…), `lvl.exit` (`result`: complete/quit/leave) | |
| Anh hùng | `h` mẫu vị trí (`x,y,tx,ty,vx,vy` px/s, `fx,fy,st,hp,mp,layer`) · `hero.tp` (nhảy > 3 ô) · `hero.st` (attack/cast/hurt/block/down) · `hero.hp` (đổi máu không có sự kiện: `cause` regen_or_potion / untracked_damage) · `hero.hurt` (`dmg, src, via, u, hp`) · `hero.heal` · `hero.block` (đỡ khiên/Khiên Sao/tường) · `hero.gearShield` · `hero.shield` · `hero.slow` · `hero.down` · `hero.respawn` · `safe` (`healed`) · `potion` | |
| Input | `in` (đổi hướng `mx,my`; nút `atk/use/skill`) | |
| Đòn/kỹ năng | `atk` · `skill` (`key,id,mana,cost,cdMs`) · `skill.fail` (`reason` mana/cooldown/locked, `cdLeftMs`) · `shot`/`shot.end` (đạn của hero) · `strike` · `zone` · `barrier` · `root.on/off` · `skill.bounce` | |
| Sát thương gây ra | `hit` (`id,dmg,hp còn,via,d`) · `hit.blocked` · `bhit` (boss: `exposed`) · `en.dead` | `via`: `basic`, `skill:<id>`, `other` (suy từ ngữ cảnh gần nhất — **xấp xỉ**) |
| Quái | `en.spawn` (sinh thêm) · `en.st` (đổi trạng thái) · `en.aggro` · `e` mẫu vị trí (gần 4 Hz, xa 1/3 s) · `en.tele` (telegraph: hình, thời lượng) · `en.atk` (đòn thật sự bắt đầu) · `en.atk.end` (`hit`) · `en.fx` · `en.stun` | |
| Đạn quái | `proj.fire` (`owner, x,y, dx,dy, speed, dmg, range`) · `proj.end` (`reason`: hero / wall_or_expired, `ageMs`, `travelled`) | |
| Boss | `boss.awake` · `boss.state` · `boss.phase` · `b` mẫu · `boss.fx` · `boss.dead` | |
| Thế giới | `vis` (`r` bán kính nhìn, `phase`, `night`) · `door` · `key` · `chest` · `supply` · `light` · `cage` · `cart.stop` · `exit` · `mech.state` (ảnh chụp cơ chế mỗi khi đổi, ≤ 1/s) · `hint` · `pet.tp/alert` | |
| Nhiệm vụ | `quest.reveal/prog/done/locked` · `story.done` · `npc.talk` · `gate` | |
| Domain/App | `cmd` (mọi lệnh: `cmd, params, ok, err, msg, events[], result, ms` — mua/bán/chế tạo/trang bị/nhận thưởng/nhận nhiệm vụ…) · `dom` (sự kiện domain) · `ui.screen` · `ui.toast` · `ui.tutorial` · `ui.base` · `ui.pause` · `settings` · `cheat` (ghi rõ nếu phiên bị cheat) | |
| Lỗi/hiệu năng | `err` (exception/promise/Phaser, đọc từ `errorLog`) · `perf` (5 s: fps, p95, p99, max, workP95) · `perf.spike` (khung > 100 ms) · `perf.step` (bước sim > 12 ms) | |
| **Bất biến** | `warn` + `code` | xem dưới |

### Mã WARN (bất biến) và cách xử lý

| `code` | Nghĩa | Cách xử lý/work-around |
|---|---|---|
| `nan_pos`, `nan_value` | Vị trí/chỉ số NaN | Thường chia cho 0 khi chuẩn hóa vector; xem sự kiện ngay trước trong log. |
| `hp_over_max`, `mana_over_max`, `negative_value` | Máu/mana vượt tối đa hoặc âm; boss/quái hp lạ | Kẹp `Math.min(max, …)` ở nơi hồi; kiểm cheat (dòng `cheat`). |
| `hero_in_wall`, `enemy_in_wall`, `out_of_map` | Thực thể trong tường/ngoài bản đồ | Lỗi đẩy lùi/dịch chuyển/cửa đóng đè; player tạm thời: đi tới điểm an toàn/để bị hạ để hồi sinh. |
| `hero_stuck` | Giữ phím di chuyển ≥ 3 s mà không nhúc nhích (kèm `solidNESW` ô lân cận) | Xem cửa/cổng/cơ chế quanh vị trí; dev dùng `tp` cheat. |
| `proj_stale` | Đạn tồn tại > 15 s | `rangeLeft` không giảm hoặc đạn kẹt. |
| `dmg_outlier`, `dmg_invalid` | Một đòn > 50% máu tối đa / sát thương NaN-âm | Kiểm hệ số boss/quái, đòn nhiều lần trúng. |
| `bad_vision` | Bán kính nhìn ≤ 0/NaN | Kiểm `combat.dayNight` và `visionMul` của cơ chế. |

Mỗi mã chỉ ghi tối đa 25 dòng/phiên (phần còn lại chỉ đếm trong `lvl.sum.warns`).

**WARN đã biết (bot):** bot đấu boss Đầm Lầy (`mist_swamp`) bị `hero_stuck` ~3 s ở ô (10,5) — bot ép vào tường khi đánh; không ảnh hưởng người chơi, nhưng đáng xem lại nếu người chơi thật cũng hay đứng ở đó. Mọi màn/boss khác chạy bot sạch WARN (`worldLogger.test.ts`).

## Kiến trúc (để mở rộng)

- `src/core/sessionLog.ts` — lõi thuần: `SessionLog` (đánh số dòng, lô, trần dòng), `LogRing` (vòng đệm bộ nhớ có trần byte/phiên), giao diện `LogSink`/`LogTransport`.
- `src/sim/worldLogger.ts` — **người quan sát chỉ đọc** `World`: gọi `afterStep(events, input)` sau mỗi `step()` + `drainEvents()`. Không sửa trạng thái, không dùng rng, không gọi hàm có tác dụng phụ → mô phỏng giống hệt khi bật/tắt (test `không ảnh hưởng mô phỏng`). Chi phí đo được ≈ 0,04 ms/bước.
- `src/app/sessionLogger.ts`, `logSinks.ts` — gom ring + IndexedDB (`IdbLogStore`, có trần) + `DevPostTransport` (dev). `App` bọc `service.dispatch` để ghi `cmd` (không đổi kết quả lệnh), nghe `service.onEvent` (`dom`), đổi màn (`ui.screen`), `errorLog.onAdd` (`err`).
- `vite.config.ts` `sessionLogPlugin` — middleware dev `POST /__mca_log {file, lines[]}` → nối vào `logs/<file>.ndjson` (tên file kiểm chặt `^[A-Za-z0-9_.-]+\.ndjson$`, chỉ khi `vite` dev, không có trong build).
- `src/game/scenes/MazeScene.ts` — gắn `WorldLogger`, ghi `perf`.
- `src/ui/logPanel.tsx` — bảng Cài đặt; `src/ui/debug.tsx` — nút dev.
- Thêm sự kiện sim mới: thêm một `case` trong `WorldLogger.onEvent`; thêm loại lệnh domain: không cần làm gì (đã ghi tự động).

## Test

`src/core/sessionLog.test.ts` (định dạng, trần ring, NaN) · `src/app/logSinks.test.ts` (IndexedDB có trần, POST dev, bật/tắt PROD) · `src/sim/worldLogger.test.ts` (ánh xạ sự kiện, tần suất, boss, **mô phỏng không đổi khi bật logger**, bất biến với trạng thái xấu được tiêm, bot sạch WARN) · `tools/log-report.test.ts` (phân tích file mẫu `tools/fixtures/sample-session.ndjson`) · `tools/session-log-plugin.test.ts` (middleware, chống path traversal) · e2e `tests/e2e/sessionlog.spec.ts` (bot chơi màn thật → đủ loại sự kiện, `log:report`, file dev, xuất ở Cài đặt).
Sinh lại file mẫu: `UPDATE_LOG_FIXTURE=1 npx vitest run src/sim/worldLogger.test.ts`.
