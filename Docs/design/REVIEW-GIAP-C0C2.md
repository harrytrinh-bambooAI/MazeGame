# REVIEW-GIAP-C0C2 · Soát độc lập C0 + C1 + C2 Giáp Cỗ Máy (S97-19)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-693

Nguồn: diff `62b0d367..d8b42f6f` trên `origin/feat/giap-t4-097` (C0 `31fb16e8`, C1 `b898c95a`, C2 `d8b42f6f`, Hank, 12 tệp, +546 / −4), đọc 31/12 15:00–16:30. Tiêu chí: `TECH-GIAP-T4-097.md` v1.01 §4 (J1..J5, GA2, GA13, GA15), §7 (B1..B5), §8 (C0..C2); `US-097-GIAP-T4.md` v1.03 (`77249ea7`); `PO-DECISIONS.md` v1.80 (PD-674..684), cùng nhánh `docs/us-093`. Mọi `tệp:dòng` theo `d8b42f6f`. Chỉ báo lỗi, không sửa mã; không đụng `feat/giap-t4-097`.

## Kết luận: **Đạt có điều kiện**
C0 thật: ảnh băm sinh lại trên mã tag `v0.9.6` khớp **từng byte** tệp của Hank. C1 + C2 đúng J1 / J2 / GA2 / GA13 / GA15 và PD-675 / 676 / 678; golden chỉ 1 dòng (của Dược Sĩ, không phải Giáp); `t4Live = false` giữ 0.9.6 (B4 36 / 36 xanh). Điều kiện (không chặn Hank làm C3..C5): G1 (bản chép điều kiện chặn của `hitEnemy`) xử lý cùng lúc C4 vì C4 đụng `world.ts`; G2 (`cap = 0`) cần Mia ghi PD trước khi lật `t4Live` (C10).

## Lệnh kiểm
| Lệnh | Kết quả |
|---|---|
| C0: `git archive v0.9.6 src tools package.json tsconfig.json vite.config.ts` + `armorParity.test.ts` của `d8b42f6f`, `ARMOR_PARITY_GEN=regen.json npx vitest run src/sim/engines/armorParity.test.ts` | 1 / 1 đạt, 11,9 s; `cmp regen.json armorParity.v096.json` = **giống từng byte** (sha256 `56a63f232f31d4b7…` cả hai) |
| `npx tsc --noEmit` (worktree đọc `d8b42f6f`, sparse `src tools`) | exit 0 |
| `node tools/check-boundaries.mjs` | `boundaries: OK` |
| `npx vitest run src/sim/engines src/sim/golden src/content/engineArmor.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` | **223 đạt / 0 đỏ / 4 bỏ qua** (227), 16 / 18 tệp đạt (2 bỏ qua), 41,6 s |
| `git diff --stat v0.9.6 d8b42f6f -- src/sim/golden` | 1 tệp, `scenarios.ts` +1 / −1: `alchemist: 'wand'` trong `WEAPON` (S97-12, đúng B3); 0 dòng của Giáp |
| Đột biến B4 (tạm, đã hoàn): `lanes.ts:67` gắn `armor` bất kể `t4Live`, chạy `armorParity.test.ts` | **2 đỏ / 35 đạt** (37): `guardian|khien_day_len|T3|elite`, `ranger|dau_chong|T3|elite` → B4 bắt được Giáp rò ra khi cờ tắt, nhưng chỉ qua 2 ca (G4) |

## Phát hiện
| # | Mức | Tệp:dòng | Phát hiện | Đề xuất |
|---|---|---|---|---|
| G1 | **Trung** | `src/sim/engines/armor.ts:46`; `src/sim/world.ts:1837-1852` | Nhánh `room ≤ 0` chép tay điều kiện chặn đầu `hitEnemy` (`targetable`, `transform`, `invulUntil`, `shieldBlocks`, `ward`). Hôm nay khớp (đường cỗ máy không truyền `ignoreShield`), nhưng thêm / đổi điều kiện ở `hitEnemy` thì bản chép lệch âm thầm: tinh anh bất tử kiểu mới vẫn tích thanh và vỡ giáp oan (trái J5, PD-684). Lệch phụ: khi trần đã đầy, đòn cỗ máy không còn làm vỡ khiên pha lê (`ward--`) và không phát `blocked` như 0.9.6 (chỉ khi `t4Live`) | An toàn hơn, không thêm hành vi: tách điều kiện chặn đầu `hitEnemy` thành một vị từ thuần duy nhất (ví dụ `World.hitBlocked(e, from, mods)`), `hitEnemy` và `armor.ts:46` cùng gọi; làm trong C4 vì C4 đã đụng `world.ts` / `boss/base.ts` (bản chép thứ hai cho `invulnerable` của boss sẽ xuất hiện ở GA3). Tối thiểu nếu không tách: test bảng "mỗi điều kiện chặn × (room > 0, room = 0)" (hiện `armor.test.ts:263-277` chỉ có ca `room > 0`, ca `room = 0` chỉ có `invulUntil` ở `:278`). Lệch `ward` khi trần đầy: ghi vào TECH GA2 là hành vi chấp nhận (J5 "trả 0"), không cần PD |
| G2 | **Trung** | `src/sim/engines/armor.ts:26-30, 53-58` | `cap = floor(maxHp × 0,1 × diff)` không có sàn. Tinh anh `maxHp < 20` ở `very_hard` (< 14 ở `hard`, < 10 ở `medium`) → `cap = 0`: cỗ máy không bao giờ trừ máu, mọi đòn vào thanh, `bar ≥ 3 × 0` ⇒ vỡ giáp mỗi đòn sau mỗi 5 s hồi → tinh anh **miễn cỗ máy và bị choáng liên tục**. US §1 (dòng 57) và AC 1-3 / 4-2 chỉ ghi `floor`, không nói biên này | Chuyển Mia ghi PD (không tự sửa): phương án A `cap = max(1, floor(…))`; B giữ 0 nhưng `cap = 0` thì bỏ Giáp cho mục tiêu đó (đi đường quái thường). Ben nghiêng A (1 dòng, không đẻ cơ chế). Thêm 1 dòng bảng `armor.test.ts` 1-3 với `M` nhỏ sau khi có PD. Trước C10 |
| G3 | Thấp | `src/content/schemas.ts:503-511` | Zod `z.object` không `.strict()` (cả `schemas.ts` không có chỗ nào dùng). Khoá lồng `breakCdMs: { boss, elite }` **chỉ** bị từ chối khi đồng thời thiếu khoá phẳng (test `engineArmor.test.ts:16-18` bắt đúng ca đó); nếu dữ liệu có cả hai, khoá lồng bị lặng lẽ bỏ đi | Đạt PD-678 cho ca thực tế (thiếu khoá phẳng = lỗi nạp). Nếu muốn "khoá lồng bị từ chối" tuyệt đối: `.strict()` riêng cho `engineArmor` + 1 ca test; không bắt buộc |
| G4 | Thấp | `src/sim/engines/armorParity.test.ts:20-52`; `armorParity.v096.json` | B4 có 30 / 36 ca boss với `hits = 0` (đúng K1: 0.9.6 cỗ máy chưa đánh boss) và ca tinh anh chỉ 0..7 đòn cỗ máy / 3600 tick; đột biến chỉ làm đỏ 2 ca T3. Đủ cho C2, mỏng cho C4 | Không chụp lại ảnh băm. Ở C4 thêm B5 (false → true → false cùng tiến trình) như TECH §7 và một khẳng định trực tiếp `engines.armor === null` khi cờ tắt trong cùng tệp (hiện chỉ ở `armor.test.ts:41`) |
| G5 | Thấp | `src/sim/engines/armor.ts:33` | Dùng số `60` viết tay; `index.ts:15` đã có `TICKS_PER_SECOND = 60` cho `ENGINE_CAP` (PD-676 đòi "cùng thước") | Xuất `TICKS_PER_SECOND` từ `index.ts` (hoặc `types.ts`) và dùng lại, để hai cửa sổ không bao giờ lệch nhau |
| G6 | Thấp | `src/sim/engines/index.ts:126`; `armor.ts:67-71` | Trạng thái Giáp chỉ xoá ở `onKill` (đi qua `hitEnemy` khi chết). Tinh anh rời trận không qua `hitEnemy` (biến mất, đổi màn) để lại mục trong 3 `Map`; uid không tái dùng nên không sai số, chỉ giữ vài số tới hết `World` | Không cần sửa; `World` mới mỗi màn. Ghi chú ở `armor.ts` |

## Đối chiếu từng điểm được giao
| Điểm | Kết quả | Bằng chứng |
|---|---|---|
| C0: ảnh băm chụp thật trên `v0.9.6` | ✅ | Sinh lại trên cây `git archive v0.9.6` (không phải mã mới), `cmp` giống từng byte; commit `31fb16e8` chỉ thêm 3 tệp (test, json, CHANGELOG), không có mã Giáp |
| C0: B4 bắt được lệch | ✅ (mỏng, G4) | Đột biến rò `armor` → 2 ca đỏ |
| C1: zod, khoá phẳng `breakCdMsBoss` / `breakCdMsElite` | ✅ | `schemas.ts:503-511`; `combat.json:252` đúng số [TẠM] PD-664; thiếu bất kỳ khoá nào = `ContentError` (`engineArmor.test.ts:16`) |
| C1: khoá lồng bị từ chối | ⚠ G3 | Bị từ chối khi thay khoá phẳng; bị bỏ lặng nếu đi kèm khoá phẳng |
| C2: Giáp chỉ ở `Engines.damage` (J1) | ✅ | `index.ts:106` là chỗ gọi duy nhất `hitElite`; `hitEnemy` không đọc `armor`; nhịp độc Dược Sĩ không qua `Engines.damage` nên không bị trần |
| C2: `t4Live` chỉ đọc ở `engineOptionsFor` (J2) | ✅ | `git grep t4Live` trong `src/sim`: chỉ `lanes.ts:67` (còn lại là chú thích); `talents.ts:13/15` và `talentTab.tsx` là domain / UI có từ trước |
| C2: cửa sổ trần `floor(tick/60)` (PD-676) | ✅ (G5) | `armor.ts:33`, `w.tick` toàn cục (`world.ts:881`) cùng gốc `index.ts:132` |
| C2: kiểm bất tử bằng điều kiện đọc thuần | ⚠ G1 | Khớp hôm nay, rủi ro lệch khi `hitEnemy` đổi |
| C2: đo `hp` trước / sau (J4, J5) | ✅ | `armor.ts:39-44`: `dealt = before − e.hp`, `dealt ≤ 0` thì không tính trần, không tích; `used += dealt` (số trừ thật) |
| C2: tinh anh `e.elite \|\| def.role === 'elite'` (PD-675) | ✅ | `armor.ts:21-23`; `enemies.json` đúng 1 quái `role: elite` = `golem_thach_anh`; test 1-13 `armor.test.ts:62` |
| C2: `difficulty ?? 'medium'` (GA15) | ✅ | `armor.ts:27`; `BossDifficulty` chỉ có 3 mức (`boss/base.ts:12`), `?? diff.medium` là dự phòng chết |
| C2: `cap = 0` không có sàn | ❌ G2 | Chờ PD |
| Golden diff 1 dòng (B3) | ✅ | Dòng `alchemist` của S97-12 |
| `t4Live = false` giống 0.9.6 (B1, B4) | ✅ | Golden + bitparity + B4 trong 223 / 223 đạt; `armor = null` khi tắt (`index.ts:50`) |
| Không rút `rng`, không gọi `damageHero`, không `onHit` khi vỡ (J3, GA13) | ✅ | `armor.ts:51-64` chỉ `stunEnemy` + `emit armorBreak`; test 2-9 `armor.test.ts:252` |

## Việc giao lại (đề xuất, PIC chốt ở board)
- Hank: G1 trong C4 (vị từ chặn dùng chung cho `hitEnemy` và Giáp, rồi dùng tiếp cho boss GA3); G4 trong C4 (B5); G5 tuỳ, cùng commit C4.
- Mia: PD cho G2 (sàn `cap`) trước C10. June: thêm ca `M` nhỏ vào TC 1-3 sau PD.

## Tư duy phía sau
Nguồn: diff `d8b42f6f`, TECH v1.01, US v1.03, PD v1.80 (đều 31/12). Chọn sinh lại C0 trên `git archive` chỉ `src` + `tools` (7,5 MB, node_modules liên kết) vì đĩa máy chung dao động 3,5–7 GB lúc đầu phiên. Đột biến B4 để trả lời "có bắt được lệch không" bằng máy thay vì đọc. Giả định: `enemies.json` không có quái `maxHp < 20` khi làm tinh anh ở mức cao là chưa kiểm (G2 nêu biên, không nêu tần suất). Độ tin cậy: cao cho C0 / J1 / J2 / golden (có lệnh), trung bình cho G1 (rủi ro tương lai). Mindset: DV3 (zero-trust bản chép điều kiện), DV8 (fail-loud khoá lồng), test bằng đột biến.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát C0 + C1 + C2 (12 tệp) theo TECH v1.01 §4 / §7 / §8, US v1.03, PD-674..684; 6 phát hiện (Cao 0 · Trung 2 · Thấp 4); kết luận Đạt có điều kiện (K-251231-693) | (Tech Lead) Ben |
