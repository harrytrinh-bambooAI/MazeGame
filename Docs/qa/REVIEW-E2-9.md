# Soát E2-9 · khung nhiệm vụ đội `together` / `role` (commit 30c46530, Justin K-251230-466)
Phiên bản: v1.00 · 2026-12-30

Người soát: (Tech Lead) Ben (TL-1) · thẻ K-251230-472 (AC-E2-9-14). Nguồn (30/12): `origin/release/0.9.3` @ 30c46530 (cha `30c46530^`) · `origin/docs/us-093`: `DEVREADY-093-D2.md` v1.01 §6, `REVIEW-TP-POE.md` v1.01 §7 (B2), `PO-DECISIONS.md` v1.56 (PD-610..615, 25f6b20f). Đọc diff + chạy lệnh kiểm trong worktree tách rời; không sửa `src/`.

## Kết luận: **Nhận có điều kiện**

Phần sim và cờ mạng đúng thiết kế, trùng bit khi cờ tắt, host quyết, không phá B2. Gộp được vào `release/0.9.3`. **Điều kiện:** R1 phải xong trong E2-10 (trước khi có dữ liệu `coop_forest`), nếu không bé chơi một mình sẽ kẹt quest đội. R1 không chặn việc gộp E2-9 vì 0.9.3 hiện chưa có dữ liệu bước `together` / `role` nào.

| Tiêu chí (brief + DEVREADY-093-D2 §6) | Kết quả |
|---|---|
| n=1 trùng bit khi cờ tắt | ✅ golden 35/35, `git diff --stat 30c46530^ 30c46530 -- src/sim/golden` rỗng; `coopQuests` vắng thì không gọi `updateCoopQuests`, không chép `coop` vào ctx (`world.ts:865, 2433`), `seatGoneAt` chỉ ghi khi cờ bật (`world.ts:2191`) |
| Cờ bật nhưng màn không có bước đội: trùng bit (AC-E2-9-2) | ✅ `coopFlag.test.ts:35` (ảnh mạng giống từng bit); `updateCoopQuests` chỉ đụng `COOP_TEMPLATES`, không gọi RNG |
| Không `Date.now` / `Math.random` trong `src/sim` | ✅ grep 0 dòng (trừ test); cửa sổ và 5 s tính theo `world.time` (`quests.ts:464-467`, `world.ts:2442-2447`) |
| Zero-trust ghế / vai | ✅ `seat` lấy từ `h.seat` của sim host (`world.ts:2629`), không từ tin của khách; vai đọc từ `spawn.data.role` do host đặt; `c.seat < 0` bị chặn (`quests.ts:457, 485`); vai lạ ném lỗi lúc đặt vật (`quests.ts:479`) |
| Host quyết | ✅ `coopQuests` chỉ bật ở host (`MazeScene.ts:460`), theo **mọi ghế** (`summary.ts:101-102`, khuôn `enginesForParty`); khách nhận `progress` / `vals` qua ảnh (`netSnapshot.ts:417, 725`), World của khách không bật cờ nên đoán trước không tự tiến bước |
| `PROTOCOL_VERSION` 6, tương thích 0.9.2 | ✅ `protocol.ts:15` giữ 6; `COOP_FLAG` chỉ thêm (`protocol.ts:27`); `helloMsg` thêm `'coop'` khi `session.coop` (`session.ts:471`); `f` tối đa 6 cờ ≤ 8 ký tự; máy 0.9.2 không cờ ⇒ host tắt cho cả ván (`coop.test.ts:20`); relay không đổi |
| Không phá B2 (REVIEW-TP-POE §7) | ✅ đúng tên `COOP_FLAG = 'coop'` / `coopQuests`, gửi có điều kiện, quyết theo mọi ghế, không tăng giao thức |
| `node tools/check-boundaries.mjs` · `npx tsc --noEmit -p .` | ✅ `boundaries: OK` · 0 lỗi |

4 mục: 0 Cao · 1 Trung bình · 1 Thấp · 2 Thông tin. Thêm trả lời Q6 (Mia) ở cuối.

## Lệnh kiểm (chạy 30/12 09:22–09:40, tip 30c46530, từng tệp)

| Lệnh | Kết quả |
|---|---|
| `npx vitest run src/sim/golden` | 35 passed · 3 skipped (38), 136,9 s |
| `npx vitest run src/sim/engines/bitparity.test.ts` | 3/3 |
| `npx vitest run src/sim/quests/coopFlag.test.ts` | 3/3 |
| `npx vitest run src/sim/quests/together.test.ts` | 6/6 |
| `npx vitest run src/sim/quests/solo.test.ts` | 9/9 |
| `npx vitest run src/party/coop.test.ts` | 5/5 |
| `npx vitest run src/net` (ảnh hưởng `session.ts` / `protocol.ts`) | 7 tệp, 96/96 |
| `git diff --stat 30c46530^ 30c46530 -- src/sim/golden` | rỗng |
| `grep -rn "Date.now\|Math.random" src/sim` (bỏ `*.test.*`) | 0 |
| `node tools/check-boundaries.mjs` · `npx tsc --noEmit -p .` | `boundaries: OK` · 0 lỗi |

Test mới của Justin: 23/23 xanh.

## Lỗi

### R1 · Trung bình · Chơi một mình không bật `coopQuests` ⇒ quest đội sẽ kẹt (điều kiện của E2-10)
- Tệp: `src/game/scenes/MazeScene.ts:443` (World chơi một mình không truyền `coopQuests`); `src/sim/quests.ts:457, 485` (`on` trả `false` khi không có `ctx.coop`).
- Hiện tượng: `st_together` / `st_role` đăng ký toàn cục (`registerQuestLogic` lúc nạp module), nên khi cờ tắt bước đội vẫn **đặt vật** (`place`) nhưng **không bao giờ tiến** (`on` trả `false`). Hôm nay vô hại vì chưa có dữ liệu bước đội. Nhưng PD-614 cho bé **chơi một mình** chọn `coop_forest`, và AC-E2-9-6 đòi n = 1 tự hạ dạng một người. Test `solo.test.ts` chỉ chạy với cờ bật (`coopKit.ts:22` mặc định `coopQuests: true`), nên không bắt được đường chơi một mình thật.
- Tái hiện (khi có dữ liệu E2-10): World một mình (không `coopQuests`) + quest `coop_forest` ⇒ bé bấm E ở vật vai, `progress` đứng ở 0, quest kẹt, không báo gì (trái DV8).
- Đề xuất (làm trong E2-10, không chặn gộp E2-9): (a) World chơi một mình truyền `coopQuests: true`. An toàn bit: AC-E2-9-2 đã chứng minh cờ bật mà màn không có bước đội thì trùng bit, và golden không có bước đội. (b) Fail-loud: World không cờ mà `level.quests` có `COOP_TEMPLATES` ⇒ `throw` lúc dựng (hoặc tầng chọn quest lọc bỏ, theo PD-614 (a)). Test: 1 ca World một mình thật (đường của `MazeScene`) hoàn thành `coop_forest`; 1 ca World không cờ + bước đội ⇒ lỗi rõ.

### R2 · Thấp · Vai sai chỉ lộ lúc dựng màn, không lộ lúc nạp dữ liệu
- Tệp: `src/content/schemas.ts:767, 802` (`StageType` có `role`, `windowMs` nhận ở mọi loại bước); kiểm vai chỉ có ở `quests.ts:479` (`place`, lúc chơi).
- Hiện tượng: bước `role` với `mark` sai chính tả nạp êm, chỉ ném lỗi khi bé vào màn. `windowMs` khai ở bước không phải `together` bị bỏ qua lặng lẽ.
- Đề xuất: `superRefine` ở `StoryStageSchema` (và schema mẫu quest nếu E2-10 dùng): `type === 'role'` ⇒ `mark ∈ COOP_ROLES`; `windowMs` chỉ cho `together`. Làm cùng E2-10 (cùng lúc chép JSON). Không đổi sim.

### R3 · Thông tin · `together` không bắt buộc mỗi bé một vật
- `quests.ts:464-467` đếm số **ghế khác nhau** gạt trong cửa sổ, không xét vật nào. Hai bé cùng gạt một vật vẫn đủ. Đúng chữ AC-E2-9-3 ("N bé khác nhau"); lời gợi ý `stageHint` nói "mỗi bé một vật" là lời khuyên. Nếu PO muốn bắt buộc khác vật thì là đổi yêu cầu, không phải lỗi.

### R4 · Thông tin · Hạ dạng một người giữa bước `together` xoá lượt gạt đôi đã có
- `world.ts:2462-2467`: khi chốt `solo`, `vals` bị thay bằng `{solo: 1}` và `progress` = số vật đã `done` (với `together` là 0). Bé còn lại gạt lại từ đầu (`solo.test.ts:44-67`, ca "giữa"/"cuối"). Không kẹt, không phạt; chỉ ghi để QC biết. Cũng ghi: chưa nơi nào tạo `LanSession({ coop: true })` ⇒ tính năng ngủ tới khi FE bật (E2-10); AC-E2-9-11/12/15 (UI, e2e) không thuộc commit này.

## Q6 (Mia, PD-611): đổi chiều `roleSeat` để bé thứ 3 có vai

**Nhận, có điều kiện về cách viết.** Hiện `roleSeat` (`quests.ts:494`) lấy chỉ số vai trong **4 vai toàn cục** `COOP_ROLES`, ghế = `i mod số bé`. Với `coop_forest` (Giữ Cửa, Thắp Đèn) và 3 bé: ghế 0 Giữ Cửa, ghế 1 Thắp Đèn, **ghế 2 không có vật nào bấm được**. Quest đội sau dùng Dẫn Đường + Canh Gác mà 2 bé thì cả hai vai cũng dồn đúng như ý, nhưng 3 bé vẫn thừa một bé.

Cách chốt (một luật thay cho `roleSeat`, vẫn thuần, không RNG, golden 0):
- `roles` = danh sách vai **của quest** theo thứ tự bước `st_role` (cùng `group.id`, hoặc cùng quest), không dùng `COOP_ROLES` toàn cục; `R = roles.length`, `n` = số ghế, `k = min(R, n)`.
- Ghế `g` làm được vai `roles[r]` khi `r mod k === g mod k`.
  - 3 bé / 2 vai: ghế 0 và 2 Giữ Cửa, ghế 1 Thắp Đèn (đúng ý Mia).
  - 2 bé / 4 vai: ghế 0 vai 0 + 2, ghế 1 vai 1 + 3 (giữ như hiện nay).
  - 3 bé / 4 vai: ghế 0 vai 0 + 3, ghế 1 vai 1, ghế 2 vai 2.
- `coopSolo` (`world.ts:2450`) đổi theo: bước vai hạ dạng một người khi **không còn ghế nào có mặt** làm được vai đó (thay vì chỉ một ghế).
- Test thêm: 3 ca trên (bé đúng vai gạt được, bé khác không), và ca 3 bé / 2 vai với ghế 0 rớt 5 s ⇒ ghế 2 vẫn giữ dạng đôi (không hạ nhầm).
- Ước: ~0,25 agent-ngày, làm trong E2-10 (cùng thẻ chép `coop_forest`). Không đổi giao thức, không đổi dữ liệu PD-610.

Nếu không nhận: bé thứ 3 không có vật vai riêng (chỉ đi theo, vẫn được ghi công khi đứng gần), quest vẫn xong.

## Tư duy phía sau
Nguồn: diff 30c46530 (đọc toàn bộ phần không phải test), DEVREADY-093-D2 v1.01 §6, REVIEW-TP-POE §7 B2, PD-610..615. Chọn "nhận có điều kiện" vì mọi cổng máy xanh và cờ tắt không đổi bit; điều kiện R1 nằm ở đường chơi một mình mà test của Justin không đi qua (kit test luôn bật cờ). Giả định: E2-10 là thẻ đầu tiên đưa dữ liệu bước đội vào 0.9.3. Q6: chọn `k = min(R, n)` vì một luật phủ cả hai chiều (ít bé hơn vai, nhiều bé hơn vai), giữ nguyên hành vi 2 bé. Độ tin cậy: cao cho phần cờ / bit / giao thức (đã chạy); trung bình cho R1 (suy từ code `MazeScene.ts:443`, chưa có dữ liệu để chạy thật). Mindset: DV3 zero-trust, DV8 fail-loud, DV7 tương thích ngược.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Tạo mới: soát 30c46530, nhận có điều kiện (R1 cho E2-10), 2 lỗi + 2 thông tin, trả lời Q6 của Mia (nhận, luật `k = min(R, n)`) | (Tech Lead) Ben, K-251230-472 |
