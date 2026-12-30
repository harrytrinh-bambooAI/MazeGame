# Soát E2-2a · nút nhỏ của Lối trong sim (commit 676b1a7a, Justin K-251230-429)
Phiên bản: v1.01 · 2026-12-30

Người soát: (Tech Lead) Ben (TL-1) · thẻ K-251230-433. Nguồn (30/12): `origin/release/0.9.3` @ 676b1a7a (cha a9d46a70; nền c8d0de8e, 6e455165, fa718cd2) · `origin/docs/us-093` @ ebc88611: `EST-093.md` v1.01 §8, `PO-DECISIONS.md` v1.49 (PD-571..577), `TRAN-PHAI-ASCENDANCY.md` v1.02. Đọc diff + chạy lệnh kiểm; không sửa `src/`.

## Kết luận: **Duyệt có điều kiện**

Phần sim đúng thiết kế, trùng bit, host không tin số của khách, không phá máy 0.9.2. Chưa đóng E2-2a khi chưa có thẻ cho R1 (đồng hồ cỗ máy hiện sai số khi đã mua nút nhỏ). R1 không chặn việc gộp phần sim.

| Tiêu chí (EST-093 §8.2 Q-E2-5) | Kết quả |
|---|---|
| Tầng chỉ tính nút `major` (`lanes.ts:34`) | ✅ |
| `withStars` rồi `applyMinor`; khoá vắng thì bỏ qua; \|δ\| ≤ `cap`; `threshold` / `jumps` / `cap` sàn 1 (`lanes.ts:9-17`) | ✅ |
| Không có nút nhỏ thì trả đúng object như cũ (không cộng 0) | ✅ G1 / G2 `toStrictEqual` ảnh chụp, 96 + 96 ca |
| Loadout có `m?`; host áp lại bằng dữ liệu của mình sau khi kiểm `m` thuộc Lối `id`, là `minor`, tầng nút ≤ `t` (`lanes.ts:43-50`) | ✅ (chặt hơn thiết kế "tầng ≥ 2": dùng `n.tier ≤ t` sau khi kẹp `t4Live`) |
| Cờ tắt / không nút nhỏ: n=1 Rừng / Làng / lõi trùng bit | ✅ golden 35/35, 0 tệp golden đổi; băm Rừng cha = con (bảng dưới) |
| Host zero-trust: không tin `params`, không tin `m` | ✅ số luôn tính từ `content` của host; `m` chỉ so bằng `===` với id trong cây (không tra khoá object, `__proto__` vô hại, G6) |
| Determinism: không `Math.random` / `Date.now`, thứ tự áp ổn định | ✅ `applyMinor` thuần; chỉ một nút nhỏ được áp, chọn theo thứ tự `branch.nodes` của JSON |
| Máy 0.9.2 trong tổ đội (`m` vắng) | ✅ 0.9.2 → host 0.9.3: `m` vắng nên không áp; 0.9.3 → host 0.9.2: `EngLoadout` của 0.9.2 là `z.object` không `.strict()` nên bỏ `m`, host tự tính không có nút nhỏ. Không đổi `PROTOCOL_VERSION`, không đổi `ENG_FLAG` |
| `node tools/check-boundaries.mjs` sạch, `tsc --noEmit` sạch | ✅ |

3 lỗi + 2 ghi chú: 0 Cao · 1 Trung bình · 2 Thấp · 2 Thông tin.

## Lệnh kiểm (chạy 30/12 06:2x, worktree tách rời)

| Lệnh | Kết quả |
|---|---|
| `npx vitest run src/sim/golden` | 35 passed · 3 skipped (38) |
| `npx vitest run src/sim/engines/lanesMinor.test.ts` | 13/13 |
| `npx vitest run src/sim/golden src/sim/engines/lanesMinor.test.ts src/net/eng.test.ts src/domain/character/talentsAscendancy.test.ts src/domain/character/talents.test.ts src/party` | 25 tệp, 321 passed · 3 skipped (324) |
| `git diff --stat 676b1a7a~1 676b1a7a -- src/sim/golden` | rỗng |
| `node tools/check-boundaries.mjs` · `npx tsc --noEmit -p .` | `boundaries: OK` · 0 lỗi |
| Probe Rừng `gen:forest:g1`, n=1, hạt `a1`, 1800 tick, Bot; băm `sha256(stateKey | eventsKey)` + số đòn cỗ máy; chạy ở cha a9d46a70 và ở 676b1a7a (tệp probe tạm, đã xoá) | 9/9 dòng trùng, bảng dưới |

| Ca (nội dung mặc định, `talents.live` = true) | a9d46a70 (cha) | 676b1a7a |
|---|---|---|
| Hộ vệ, `engines` = null (cờ cỗ máy tắt) | `2952a89a3ecab716:0` | `2952a89a3ecab716:0` |
| Pháp sư, `engines` = null | `05209f5ebeb933b7:0` | `05209f5ebeb933b7:0` |
| Xạ thủ, `engines` = null | `6ed7ba705ae18fd5:0` | `6ed7ba705ae18fd5:0` |
| Hộ vệ Khiên T1–T3, không nút nhỏ | `f41a1760cbcec517:3` | `f41a1760cbcec517:3` |
| Pháp sư Phép T1–T3, không nút nhỏ | `d4018141579729aa:0` | `d4018141579729aa:0` |
| Xạ thủ Dấu T1–T3, không nút nhỏ | `a3aa94f2298f1b3b:3` | `a3aa94f2298f1b3b:3` |

Ba băm có cỗ máy khớp hằng `EXPECT` của G4 trong `lanesMinor.test.ts`, nên hằng đó đúng là lấy từ mã trước `applyMinor` như chú thích ghi. Với `live: true, t4Live: true` kết quả cũng y hệt.

## Lỗi

### R1 · Trung bình · Đồng hồ cỗ máy (HUD) chưa áp nút nhỏ: số lớp tối đa hiện sai
- Tệp: `src/game/view/engineGauge.ts:41-44`. Hàm tự tính lại `tier` (không lọc `major`, không kẹp `talentMaxTier`) và `params = engineParamsAt(...)`, không gọi `applyMinor`.
- Tái hiện: Hộ vệ, Lối Khiên Dày Lên T2, mua `khien_day_len.m2a` "Nổ Sớm". Sim nổ ở 2 lớp (`engineLoadoutOf(...).params.threshold` = 2, ca G5 "Nổ Sớm"), nhưng `gaugeModel(...).max` = 3, nên nhãn đọc "1 trên 3 lớp" và khiên nổ trước khi vạch đầy. T3: sim 1, HUD 2. Lối LAN mua "Nảy Thêm" / "Nhảy Thêm" (`jumps` +1) cũng lệch 1 ở `max`.
- Ảnh hưởng: chỉ hiển thị, không lệch sim, không lệch mạng. Nhưng `talents.live` đang bật mặc định ở 0.9.3, và từ 676b1a7a nút nhỏ đã mua được, nên bé thấy số sai ngay trên `release/0.9.3`.
- Đề xuất: **sửa nhỏ ngay**, thẻ riêng S (~0,1 agent-ngày), không chờ E2-3. E2-3 làm 4 tab Trấn Phái (`ui/talentTab.tsx`), không đụng `engineGauge`. Cách sửa: ở `gaugeModel` lấy `params` (và ⭐) từ `engineLoadoutOf(content, g.classId, g.flags)`, bỏ phép tính `tier` riêng. Như vậy HUD và sim dùng một nguồn số, cũng vá luôn chỗ thiếu lọc `major` mà EST §8.1 đã ghi. Test: thêm 2 ca vào test của `engineGauge` (Nổ Sớm T2 có `max` = 2; Nhảy Thêm T2 có `max` = `jumps` + 1). Vai: Dev FE (lớp `game/view`) hoặc Justin làm nốt E2-2a; không chạm sim, golden 0.

### R2 · Thấp · "Tối đa 1 nút nhỏ" chỉ được giữ bằng dữ liệu `excludes`
- Tệp: `src/sim/engines/lanes.ts:37`. `branch.nodes.find(...)` chỉ lấy nút nhỏ ĐẦU TIÊN đã mua. Dữ liệu hiện tại đúng (mỗi Lối có đúng 2 nút nhỏ T2 loại trừ nhau). Nhưng nếu sau này có thêm nút nhỏ ở tầng khác mà không `excludes`, nút thứ hai vẫn bán được (tốn điểm) và lặng lẽ không có tác dụng, trái DV8 (lỗi phải lộ ra).
- Tái hiện: trong test, thêm nút `X.m3a` (minor, T3, `requires X.t3`, không `excludes`) và cờ cho cả `m2a` lẫn `m3a`: `engineLoadoutOf` chỉ áp `m2a`, không báo gì.
- Đề xuất: thêm ràng buộc khi nạp ở `talentSchemas.ts`: mọi nút nhỏ của cùng một nhánh có `laneId` phải loại trừ nhau từng đôi (fail-loud lúc nạp). Không đổi `lanes.ts`. Làm ở E2-4 (cùng tệp dữ liệu).

### R3 · Thấp · G1 / G2 không phủ T4
- Tệp: `src/sim/engines/lanesMinor.test.ts` (G1, G2 lặp `t` 0..3). Đường T4 (`t4Live`) dùng chung code nên rủi ro thấp, nhưng ảnh chụp sẽ không bắt được nếu số T4 vô tình đổi.
- Đề xuất: lần sau sửa tệp test thì mở vòng lặp tới `t ≤ 4`. Không bắt buộc cho E2-2a.

### N1 · Thông tin · Host vẫn tin khách ĐÃ MUA `m`
- `laneOfLoadout` kiểm `m` có hợp lệ với dữ liệu hay không, không kiểm khách có thật sự mua hay không, cùng mức tin với `t` / `s` hiện nay (B-K-251229-321: host không có save của khách). Giá trị luôn do host tính, |δ| bị kẹp theo `cap` của host, nên khách sửa tay chỉ được tối đa một nút nhỏ hợp lệ. Chấp nhận được, không cần sửa.

### N2 · Thông tin · Tên thẻ lệch EST
- Commit gọi việc này là "E2-2a", còn EST-093 §8.3 gọi `applyMinor` + `m` + G1–G6 là **E2-2b** (E2-2a là trường `skill` + khoá `dur` / `slow`). Commit cũng làm luôn S2 dữ liệu (Lớp Dày → Nổ Sớm, PD-574), vốn thuộc E2-4. Hai việc đều đúng quyết định đã ghi. Khi tính lại E2-4 thì trừ phần S2 để không đếm hai lần, và gọi đúng mã khi đóng thẻ.

## Đề xuất PD-575: Nối Nhanh / Nối Mạnh bị trùng

**Vấn đề.** PD-575 đổi `phep_kich_phep.m2a` sang `burstMul` và đặt tên "Nối Mạnh". Nhưng `phep_kich_phep.m2b` vốn đã là "Nối Mạnh" `burstMul` +0,1 (`TRAN-PHAI-ASCENDANCY.md` v1.02 dòng 112–113 và sơ đồ dòng 94–95 đều ghi hai nút "Nối Mạnh"). Hai nút loại trừ nhau mà cùng một tác dụng thì việc chọn nhánh không còn ý nghĩa. Code hiện vẫn để m2a "Nối Nhanh" `threshold −1` (`talents.json:542-543`, chưa áp PD-575 vì đó là việc E2-4).

**Khoá dùng được.** Lối Phép Kích Phép (`chain`) chỉ có `onCast`, `threshold` (T0–T2) và `burstMul` (`engines.json:529`). `threshold` vô dụng từ T3, vì vắng = 1 = mỗi lần, mà sàn là 1. `onCast` là cờ bật (> 0). `maxDepth` là hằng an toàn `ENGINE_CAP`, không phải khoá của Lối. Vì vậy nếu chỉ dùng khoá đang có trong params thì không có khoá thứ hai nào khác `burstMul` mà còn tác dụng ở mọi tầng.

**Đề xuất (Ben chọn): m2a = `onKill` +1, nghĩa là hạ quái cũng kích chiêu.**
- Dữ liệu `engines.json`: thêm `"onKill": 0` vào `params` của `phep_kich_phep` T0–T4. Giá trị 0 là trung tính, vì `chain.ts:24` chỉ chạy khi `onKill > 0`. `talents.json`: `phep_kich_phep.m2a.effect = { "param": "onKill", "delta": 1, "cap": 1 }`.
- Tác dụng: ngoài kích khi tung chiêu (mọi tầng), bé còn kích thêm khi hạ quái có quái khác ở gần, đi đúng đường `onHit` → `run` mà Lối "Hạ Một Nổ Nhiều" đang dùng, vẫn qua cổng hồi chiêu / mana / `maxDepth`. Nút này có tác dụng ở T2, T3, T4, và khác hẳn m2b: m2a là **kích nhiều lần hơn**, m2b là **mỗi lần kích mạnh hơn**.
- **Không thêm code sim, không thêm cơ chế mới.** Chỉ là dữ liệu bật một đường đã có của động cơ `chain`. Golden n=1 không đổi (`applyMinor` chỉ chạy khi có cờ nút). Băm G4 Pháp sư phải giữ nguyên (`onKill: 0` trung tính), cần chạy lại để xác nhận.
- Giá phải trả: ảnh chụp G1 / G2 của Lối `phep_kich_phep` (32 dòng) có thêm khoá `onKill: 0`. Đây là ngoại lệ "chỉ thêm 1 khoá, giá trị khác giữ nguyên": cần Ben soát diff ảnh chụp và một dòng PD. Tầm đánh khi hạ quái dùng mặc định `range ?? 3` ô (`chain.ts:25`). Nếu E2-4 đo 3 build mẫu vượt trần 12 % thì thêm `range` nhỏ hơn hoặc hạ `burstMul` m2a ở dữ liệu.
- **Cần Mia (PO) đổi tên: CÓ.** Không được để hai nút cùng tên "Nối Mạnh". Đề xuất "Hạ Là Nối" ⛓💀 (hoặc "Nối Khi Hạ"), 3 chữ, icon xích + quái ngã. Mia sửa PD-575 (TẠM → bản mới), sửa `TRAN-PHAI-ASCENDANCY.md` dòng 94 và 112, sau đó E2-4 sửa dữ liệu.
- Phương án đã loại:
  - (a) Giữ m2a `burstMul` với số khác: vẫn cùng một khoá, không khác nhau thật.
  - (b) Giữ "Nối Nhanh" `threshold −1`: PD-575 đã bác vì nút chết từ T3.
  - (c) Khoá mới cần code sim, ví dụ giảm mana của chiêu kích: thêm cơ chế, trái luật cấm tự thêm tính năng, +0,5 ngày.

## Đề xuất `engineGauge.gaugeModel`
Đã xác nhận lỗi (R1): HUD tính số riêng, không qua `applyMinor`. **Sửa nhỏ ngay** bằng thẻ S riêng. Không đưa vào E2-3, vì E2-3 là tab Trấn Phái, khác tệp, và lỗi đã lộ trên `release/0.9.3` (`talents.live` bật). Chỗ sửa: `src/game/view/engineGauge.ts:41-44`, đổi sang `engineLoadoutOf(content, classId, flags)` (một nguồn số với sim) + 2 ca test. Không chạm sim / golden / giao thức.

## Tư duy phía sau
- Nguồn: diff `git show 676b1a7a` (10 tệp), `chain.ts`, `stack.ts` (qua EST §8.1), `party/summary.ts`, `protocol.ts` của 0.9.2 và 0.9.3, `engines.json`, `talents.json`, EST-093 v1.01 §8, PD-571..577, TRAN-PHAI v1.02 (tất cả đọc 30/12).
- Lựa chọn: chứng minh trùng bit bằng cách chạy cùng một probe trên cha và con (không tin hằng trong test). Với PD-575, chọn khoá đã có đường code trong động cơ thay vì thêm cơ chế.
- Giả định: `talents.live` = true là mặc định của 0.9.3 (probe in ra `defaultLive=true`). Trần 12 % của E2-4 sẽ đo lại sau khi m2a đổi.
- Độ tin cậy: kết luận sim / mạng cao (95 %, có lệnh kiểm); cân bằng của đề xuất `onKill` trung bình (70 %, chưa đo).
- Mindset dev-core đã áp: DV3 (zero-trust ở host), DV7 (save cũ / máy cũ), DV8 (lỗi phải lộ ra, R2).

## Soát K-436 (f034818d, f4bad4ab, 2f4cd42d · Justin) · thẻ K-251230-438

Kết luận: **Nhận** cả 3 commit. Điều kiện PD-578 (PO-DECISIONS v1.50) đạt; không có lỗi chặn. Nguồn (30/12): `origin/release/0.9.3` @ 2f4cd42d, worktree tách rời; không sửa `src/`.

| Điều kiện | Kết quả | Bằng chứng |
|---|---|---|
| Snapshot `lanesMinor.fa718cd2.json`: đúng 32 khoá đổi, chỉ thêm `"onKill":0` | ✅ | So cha f4bad4ab^ với con: `loadouts` 144 khoá (16 đổi), `lanes` 112 khoá (16 đổi) ⇒ 32 đổi, tất cả là `phep_kich_phep` t0–3 × s0–3; bỏ `onKill` ra thì trùng cha; tệp tăng đúng 352 byte = 32 × `,"onKill":0` (11 byte) |
| Các khoá còn lại trùng byte | ✅ | 224/224 khoá còn lại (128 + 96) trùng chuỗi. Ghi chú: brief ghi "112 khoá còn lại"; thực tế tệp có 256 khoá (2 nhóm), 112 là cỡ nhóm `lanes` |
| G4 băm Rừng không đổi | ✅ | `lanesMinor.test.ts` khối G4 (dòng 64) qua, 13/13; `src/sim/golden` không đổi trong 3 commit (`git diff --stat` rỗng) |
| `onKill: 0` trùng bit với vắng khoá | ✅ | `chain.ts:24` `(onKill ?? 0) > 0` ⇒ 0 và vắng cùng nhánh return; `perStar` của Lối Phép là `{}` nên `withStars` (`index.ts:25`) không đẩy 0 lên; không chỗ nào duyệt khoá của params; `applyMinor` (`lanes.ts:14`) cần khoá có mặt mới áp ⇒ `onKill: 0` là bắt buộc để m2a có tác dụng |
| R1 không đổi hành vi sim | ✅ | f034818d chỉ đụng `src/game/view/engineGauge.ts` (+ test), sim không đổi; gauge dùng đúng `engineLoadoutOf` như `engineOptionsFor` (`lanes.ts:55`), nên tầng chỉ tính nút lớn ≤ `talentMaxTier` như sim |
| R2 không chặn dữ liệu hợp lệ | ✅ | `talentSchemas.ts:166-174` chỉ xét nhánh có `laneId`; dữ liệu thật nạp được (mọi test dựng `buildContent` qua); chiều ngược đã có kiểm đối xứng `talentSchemas.ts:159` |

Lệnh kiểm (chạy riêng từng tệp, 30/12 07:4x): `golden.test.ts` 35/35 · `lanesMinor.test.ts` 13/13 · `engineGauge.test.ts` 4/4 · `talentsAscendancy.test.ts` 17/17 · `bitparity.test.ts` 3/3 · `talents.test.ts` 29/29 · `node tools/check-boundaries.mjs` OK.

Lỗi (không chặn):
- K1 · Thấp · Chưa có test khẳng định "Hạ Nối" thật sự cho `onKill` = 1 ở T2–T4 (ví dụ `engineLoadoutOf(mage, phep_kich_phep T2 + m2a).params.onKill === 1`). Hiện chỉ suy ra từ dữ liệu + `applyMinor`. Đề xuất thêm 1 ca vào `src/sim/engines/lanesMinor.test.ts` ở thẻ kế.
- K2 · Thông tin · Tên ca test cũ `src/sim/engines/lanesMinor.test.ts:117` còn ghi "Nối Nhanh" (effect viết tay, không đọc dữ liệu nên vẫn đúng); đổi tên khi sửa tệp lần sau.

## Lịch sử
- v1.01 · 2026-12-30 · thêm mục "Soát K-436": Nhận f034818d / f4bad4ab / 2f4cd42d; snapshot 32/256 khoá chỉ thêm `onKill:0`, 224 trùng byte; golden 35/35, G4 không đổi; 1 Thấp (K1 thiếu test Hạ Nối), 1 Thông tin · (Tech Lead) Ben (TL-1), K-251230-438
- v1.00 · 2026-12-30 · tạo mới: Duyệt có điều kiện 676b1a7a; 1 Trung bình (R1 gauge), 2 Thấp, 2 Thông tin; đề xuất PD-575 m2a = `onKill` +1 (cần Mia đổi tên); probe băm Rừng cha = con 9/9 · (Tech Lead) Ben (TL-1), K-251230-433
