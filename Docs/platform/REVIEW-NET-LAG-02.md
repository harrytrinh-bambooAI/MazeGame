Phiên bản: v1.00 · 2026-12-26

# REVIEW-NET-LAG-02 · Soát độc lập commit bde028e (giảm lag Internet: P1-a đệm co giãn + đoán trước, P1-b tự đoán bước đi)

Thẻ K-251226-86 · (Tech Lead) Ben · chỉ đọc code và chạy test, không sửa code, không deploy.
Nguồn: `git show bde028e` (21:12 26/12), `src/party/{interp,predict,link}.ts`, `src/sim/world.ts` (tick di chuyển 836–867, `moveHero` 1458), `src/sim/netSnapshot.ts` (`apply` 577), `src/sim/skills.ts` (`dash` 151), đề xuất gốc `Docs/platform/REVIEW-NET-LAG-01.md` v1.00.

## Kết luận nhanh

- **9 phát hiện: 0 Cao · 3 Trung · 6 Thấp.** Không có lỗi làm hỏng ván, mất tiến độ hay lệch sim.
- Tiêu chí (3) đạt: `git show bde028e --stat -- src/sim` rỗng, không đụng golden. Giao thức không đổi (không có tin mới), nên máy bản cũ vẫn chơi được.
- Tiêu chí (1) đạt về cơ chế: đệm 100–200 ms, đoán trước ≤ 100 ms rồi đứng, `renderT` không nhảy lùi. Chỗ chưa đạt là ngưỡng "nhảy xa" quá lỏng (R2).
- Tiêu chí (2) đạt khi **đi thẳng trên nền thường** (có test tường + RTT 220 ms). Chưa đạt ở ba ca: đánh/niệm khi đang chạy (R1), vùng chậm của boss, sàn kéo, băng chuyền (R3), và đổi bùn trễ (R4).
- Tiêu chí (4): bộ đoán chính mình chỉ bật khi `session.kind === 'internet'`. Riêng đệm co giãn và đoán trước cho bạn/quái chạy cả trên LAN (R8). Rủi ro thấp.
- **Deploy cho bé thử: NÊN, kèm ghi chú.** Bản này tốt hơn bản cũ ở ca thường gặp nhất (đi lại trong mê cung). Các lỗi Trung chỉ làm giật nhẹ ở ca cụ thể (một cú trượt lùi chừng 1/3 ô khi đánh, giật khi đánh boss có vùng chậm), không làm hỏng ván. Nên sửa R1–R3 trong lô kế tiếp, trước khi mở rộng người thử. Muốn an toàn khi đánh boss thì có thể tắt `predictSelf` lúc `w.boss?.alive` (một dòng) cho tới khi sửa R3.
- Test: `npx vitest run src/party/interp.test.ts src/party/predict.test.ts src/party/link.test.ts` → **34/35**. Ca đỏ "chủ phòng nghỉ quá thời gian giữ chỗ" cũng đỏ ở `bde028e~1` (worktree tạm tách rời, load ~27), tức là lỗi có từ trước, **không do commit này** (R9).

## Lỗi

### NL2-R1 · Trung · Đánh, niệm hoặc đỡ khi đang chạy: nhân vật của mình trượt lùi về vị trí host cũ, và trong lúc đánh lại lag như bản cũ
- Code: `link.ts` `predictOwn`: `const free = me.state === 'idle' || me.state === 'run'`. Khi bận, `predict.ts` `step` gọi `reset()` rồi trả `null`, và `smoothSelf` kéo `selfPos` về `nf.h[mySeat]` với hằng số 60 ms.
- Tái hiện (Internet, RTT 50–100 ms): giữ cần chạy rồi bấm đánh (J). Host chuyển sang `attack` thì máy khách bỏ đoán. Vị trí host trong ảnh mới nhất chậm hơn vị trí đã đoán khoảng (RTT + 50 ms ảnh + 1 tick) × tốc độ, tức ~15–25 px. Bé thấy nhân vật lùi lại một đoạn ở **mỗi cú đánh**. Trong cả thời gian `attack` (host vẫn cho đi với `moveFactor`), nhân vật bám ảnh cũ, cảm giác lag trở lại. Hết đánh thì `step` khởi động lại từ vị trí host cũ, mất phần dẫn trước thêm một lần. Lỗi xảy ra liên tục vì đánh là thao tác chính.
- Ghi chú: `free` đọc `me.state` do `mirror.apply` gán theo ảnh **nội suy** (trễ thêm 100–200 ms so với ảnh mới nhất), nên lúc bắt đầu và kết thúc chế độ bận đều lệch pha (xem R5).
- Đề xuất: với `attack` / `cast` / `block` vẫn đoán, nhân tốc độ với cùng hệ số host dùng (`sw.moveFactor` / 0,3 / 0,5), không `reset()` đường. Chỉ nhường `smoothSelf` khi `hurt`, đang bị đẩy (`knock`), `down` hoặc `removed`. Test cần có: chạy + đánh 5 lần với RTT 220 ms, vị trí vẽ không bao giờ lùi quá 2 px theo hướng chạy.

### NL2-R2 · Trung · Đoán trước cho bạn khi bạn dùng chiêu lướt hoặc về điểm hồi sinh gần: bay vọt xuyên tường tới gấp đôi quãng
- Code: `interp.ts` `extrapolate`: `Math.hypot(dx, dy) > 400` mới coi là nhảy. `k = min(over, 100) / gapMs` với gap danh nghĩa 50 ms, nên k tối đa là 2. `link.ts` `extrapolateOthers` gán thẳng `pos` / `prev` và không chặn tường.
- Tái hiện: bạn dùng `dash` (3 ô = 192 px trong **một** tick, `skills.ts` 151–181). Ảnh kế tiếp tới trễ hơn đệm (thường gặp khi jitter tăng, đúng lúc đệm đang co về 100 ms). `extrapolateOthers` đẩy bạn thêm 192 × 2 = 384 px theo hướng lướt, xuyên tường, rồi giật về khi ảnh mới tới. Cùng lỗi khi bạn ngã rồi về checkpoint cách < 400 px (`world.ts` 1782/1861/1956), hoặc khi quái lướt (`dashSpeed` 380–520 px/s, ~26 px mỗi ảnh, nhân 2 ra ~52 px, không chặn tường, mức nhẹ).
- Đề xuất: ngưỡng theo tốc độ thật. Ví dụ quãng giữa hai ảnh > 2 × `speed` × gap / 1000 (với anh hùng khoảng 20–30 px) thì không đoán. Chỉ đoán khi cả hai ảnh có state `run` (anh hùng) hoặc state di chuyển (quái). Nếu đoán, dùng `w.grid.moveCircle` để không xuyên tường. Test cần có: hai ảnh cách nhau 192 px rồi ảnh thứ ba trễ, vị trí bạn không vượt ảnh cuối.

### NL2-R3 · Trung · Host có hệ số tốc độ và lực kéo mà máy khách không đoán: chạy trước rồi giật về (boss có vùng chậm, sàn xoay, băng chuyền)
- Code: host (`world.ts` 846) tính `slow = speedMulAt × boss.heroSpeedMul × heroZoneMul`, rồi cộng `boss.heroPush` (sàn của knight, `boss/knight.ts` 129) và `mech.heroPush` (băng chuyền, `mechanisms/conveyor.ts` 86). Máy khách (`link.ts` `predictOwn`) chỉ nhân `w.speedMulAt`.
- Tái hiện 1 (boss có vùng chậm 0,5): giữ cần đi thẳng 2 s. Host đi chậm hơn, vị trí host vẫn nằm **trên** đường đã đoán nhưng ở điểm cũ. `reconcile` không chỉnh cho tới khi điểm khớp cũ hơn `PRED_MAX_AGE_MS` = 700 ms, nên máy khách dẫn trước tới ~(700 − trễ) ms đường đi (~60 px với tốc độ ~180 px/s × 0,5). Sau đó kéo về, `hist` bị đặt lại một điểm, ảnh kế thường lệch > 64 px nên gán thẳng. Kết quả là giật lặp lại khoảng mỗi 0,7 s.
- Tái hiện 2 (băng chuyền đẩy ngang): host trôi ngang. Mỗi khung `reconcile` kéo cả đường về host với tau 100 ms, nên nhân vật luôn chậm hơn host (vốn đã cũ) một quãng ~ v_kéo × 0,1 s, chậm hơn cả `smoothSelf` cũ (tau 60). Nếu lực kéo cùng chiều đường đi thì rơi vào ca 1.
- Đề xuất: tính `slow` giống host bằng các hàm đọc của World phản chiếu (`w.speedMulAt`, `w.boss?.alive ? w.boss.heroSpeedMul(w, p) : 1`, `w.heroSlowZones.length ? w.heroZoneMul(p) : 1`), cộng `heroPush` vào bước đoán (không sửa `src/sim`, chỉ gọi). Nếu trạng thái boss phản chiếu không đủ tin cậy thì tắt đoán khi `w.boss?.alive` hoặc khi dưới chân là băng chuyền. Hạ `PRED_MAX_AGE_MS` về khoảng `RTT đo + 200` (đã có `JitterMeter` và RTT) để lệch dọc được chỉnh sớm và êm.

### NL2-R4 · Thấp · Hệ số bùn tính tại vị trí phản chiếu (trễ), không phải vị trí đang đoán
- Code: `link.ts` `predictOwn`: `w.speedMulAt(Math.floor(me.pos.x / TILE), …)`. Lúc này `me.pos` là vị trí `mirror.apply` vừa gán (ảnh nội suy, trễ đệm + RTT).
- Tái hiện: chạy vào ô rêu hoặc bùn (0,55). Máy khách giảm tốc muộn ~0,2–0,3 s đường đi, ra khỏi bùn cũng tăng tốc muộn. Lệch dọc nhỏ, rồi bị kéo lại (ca R3 thu nhỏ).
- Đề xuất: dùng `this.predictor.pos ?? me.pos` để tính ô.

### NL2-R5 · Thấp · Cờ `free` lấy từ ảnh nội suy, còn vị trí hoà giải lấy từ ảnh mới nhất
- Code: `free` dựa trên `me.state` (ảnh A tại `renderT`), còn `{x, y}` lấy từ `nf.h[mySeat]`.
- Tái hiện: bị quái đánh, host chuyển sang `hurt` và đẩy lùi `knockbackSpeed × knockbackMs`. Trong 100–200 ms đầu, ảnh mới nhất đã có vị trí bị đẩy nhưng `free` vẫn true. Nếu lệch ≤ 64 px, `reconcile` coi đó là "lệch ngang" và kéo cả đường. Sau đó `free` thành false, chuyển sang `smoothSelf`, thành hai lần chỉnh liên tiếp.
- Đề xuất: đọc trạng thái từ `HERO_STATES[nf.h[mySeat].s]` (cùng ảnh với vị trí).

### NL2-R6 · Thấp · Mất ảnh > 800 ms: bộ đoán vẫn cho đi tự do không giới hạn
- Code: `predict.ts` `step`: `fresh = false` thì bỏ qua `reconcile` nhưng vẫn `move`.
- Tái hiện: Wi-Fi kẹt 2 s (trạng thái `stalled` hiện sau 700 ms), bé vẫn giữ cần. Nhân vật đi xa trong khi host và quái đứng yên. Khi ảnh về thì lệch > 64 px, gán thẳng, giật mạnh. Biên độ cỡ tốc độ × thời gian kẹt.
- Đề xuất: khi `!fresh` thì dừng đoán sau ~300 ms (giữ nguyên chỗ), hoặc khi `state() !== 'ok'` thì không đoán.

### NL2-R7 · Thấp · Ảnh đầy đủ định kỳ (8 s) xoá `prevNewest`, nên mất đoán trước đúng lúc ảnh lớn nhất dễ tới trễ nhất
- Code: `link.ts` `onMsg`: `this.prevNewest = full ? null : this.newest`. Dòng này áp cho **mọi** ảnh đầy đủ, kể cả ảnh định kỳ không resync.
- Đề xuất: chỉ đặt null trong nhánh `resyncing || awaitHostFull` (đã có ở trên).

### NL2-R8 · Thấp · LAN cũng đổi hành vi: đệm co giãn và đoán trước cho bạn/quái không gắn theo `internet`
- Code: `JitterMeter` và `extrapolateOthers` chạy cho mọi `ClientLink`, chỉ `predictSelf` có điều kiện theo loại kết nối.
- Ảnh hưởng: LAN jitter thấp nên đệm vẫn 100 ms như cũ, đoán trước chỉ chạy khi ảnh trễ. Tác dụng phụ nhỏ, nhưng lỗi R2 cũng xuất hiện trên LAN. Đúng nghĩa đen tiêu chí (4) là "không ảnh hưởng".
- Đề xuất: giữ (có lợi khi Wi-Fi nhà giật) và ghi một dòng PD, hoặc gắn theo `session.kind === 'internet'` như P1-b. Sửa R2 trước thì giữ là an toàn.

### NL2-R9 · Thấp (thông tin) · Test đỏ có sẵn và chỗ thiếu test
- `link.test.ts` › US-PARTY-18 "chủ phòng nghỉ quá thời gian giữ chỗ…" đỏ (`closeReason` null) ở cả `bde028e` và `bde028e~1`, worktree sạch, load ~27. Lỗi không do commit này; cần người phụ trách US-PARTY-18 xem lại, nghi do hẹn giờ giả.
- Test mới chưa phủ: đánh/niệm khi chạy (R1), bạn lướt rồi ảnh trễ (R2), vùng chậm hoặc băng chuyền (R3), mất ảnh dài khi giữ cần (R6).

## Đã soát, không thấy lỗi

- **NaN / dt = 0:** `JitterMeter` bỏ qua `dT ≤ 0` hoặc `≥ 500`. `extrapolate` trả nguyên khi `gapMs ≤ 0`, `overMs ≤ 0` hoặc không hữu hạn. `reconcile` với dt = 0 cho k = 0. `nearest` với đoạn dài 0 (`l2 = 0`) cho u = 0. `predictOwn` kiểm `Number.isFinite` cho x/y host. `setFacing(mx / max(1, len))` không chia 0.
- **Rò bộ nhớ:** `hist` cắt theo `PRED_HISTORY_MS` (~60–120 mẫu ở 60–120 Hz, `nearest` O(n) mỗi khung, nhẹ). Bị gán thẳng hoặc bận thì đặt lại. `frames` ≤ 16. Không có listener mới.
- **Đồng hồ:** bộ đoán dùng thống nhất `clock.now()` (cho `t` lịch sử, `fresh`, tuổi điểm khớp). `renderT` / jitter dùng giờ sim của ảnh, cùng cách với bản cũ. `Math.min(dtMs, 50)` chặn bước lớn khi tab ngủ. Máy yếu < 20 fps thì đoán thiếu, nhưng `reconcile` kéo tới (host nằm trước điểm cuối, xử lý như lệch ngang).
- **`renderT` không lùi:** trần `nf.t + 100`, ngưỡng nhảy `err < −(interp + 200)` không bao giờ bị chạm khi đang đoán trước (err ≥ −(interp + 100)). Chỉnh 5 % mỗi khung nhỏ hơn dt nên thời gian vẽ chỉ chậm lại, không đi lùi.
- **Tường:** bước đoán dùng `World.moveHero` của World phản chiếu, gồm `heroSolid` theo tầng (đặt tạm `me.pos` rồi trả lại). Nếu tường host và khách khác nhau (cửa vừa mở hoặc đóng, cột vỡ): khách bị chặn còn host đi thì thành lệch ngang hoặc gán thẳng khi > 64 px; khách đi còn host bị chặn thì điểm khớp già hơn 700 ms hoặc > 64 px rồi gán thẳng. Không xuyên tường lâu.
- **Đổi màn, nối lại, đổi chủ phòng:** ảnh đầy đủ ở nhánh `resyncing || awaitHostFull` gọi `predictor.reset()`, `jitter.gap()`, `prevNewest = null`. `attach()` đặt `resyncing` qua `requestFull()`.
- **Ngã / cứu / bị loại:** `down` → `free = false` → `smoothSelf` (đã xử lý `down`). `removed` → không đoán. Chiêu `dash` của chính mình nằm trong `cast` nên không đoán; nếu ảnh tới lúc đã về `idle` thì `nearest` > 64 px và gán thẳng.
- **Đua xe (`cartrun`):** `heroDrive` chỉ cho seat 0 (host) nên máy khách không bị ảnh hưởng.
- **Máy bản cũ:** `protocol.ts` không đổi trong commit. Host bản cũ vẫn gửi ảnh như trước, khách bản mới tự đoán ở phía mình. Khách bản cũ không biết gì về P1.

## Lịch sử

- v1.00 · 2026-12-26 · Tạo mới: soát độc lập bde028e (K-251226-86), 9 phát hiện (0 Cao, 3 Trung, 6 Thấp), kết luận nên deploy cho bé thử kèm ghi chú · (Tech Lead) Ben
