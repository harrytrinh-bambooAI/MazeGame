# TECH-SAT-THU-096 · Kế hoạch kỹ thuật nghề Sát Thủ (0.9.6)
Phiên bản: v1.01 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-549 (S96-02), K-251231-568 (mục 8)

Nguồn: mã `origin/release/0.9.6` @ 8c096b1e (đọc 31/12); `Docs/product/SPRINT-096.md` v1.00 (thẻ S96-07..13); `Docs/product/SAT-THU-SKILL-NUMBERS.md` v1.00 (Kane, @9d808dae); `GAMEPLAY-NEXT-TECH.md` v1.04 mục v1.02 (kế hoạch cũ, số 12–15); `TRAN-PHAI-ASCENDANCY.md` v1.07; `Docs/product/US-096-SAT-THU.md` v1.00 (Celine, @c9e60612: G4, G11, AC-096-8-8..10, Q-Ben-1, Q-Ben-4). Mục 8 (v1.01): `US-096-SAT-THU.md` v1.04 (@6a7a33e6), bảng số v1.02, PD-639..647, `Docs/qa/TC-096-SAT-THU.md` v1.02 mục 4.3 (Helen, @c3bbb4eb, chỉ đọc), mã release/0.9.6 @8c096b1e.
Bản này thay phần Sát Thủ của GAMEPLAY-NEXT-TECH v1.02. Chỉ là kế hoạch, chưa sửa mã. Không thêm tính năng ngoài SPRINT-096.

## 0. Khác gì so với kế hoạch cũ (v1.02)
| Điểm | Kế hoạch cũ | Mã hiện tại (8c096b1e) | Hệ quả |
|---|---|---|---|
| Bản lưu | "saveVersion 3 cho nghề mới" | `SAVE_VERSION = 3` đã dùng (K-477, `src/domain/records.ts:7`) | Phải lên **4**, thêm bước migrate 3→4 rỗng |
| Bảng theo nghề trong content | không nhắc | zod 4: `z.record(ClassId, …)` **bắt đủ mọi khoá** ở `schemas.ts:601,603,762` | Thêm `assassin` vào enum thì `itemization.json` (`classStats`, `defaultVariant`) và `recipes.json` (`byClass`) phải có dòng Sát Thủ, nếu không content nạp lỗi |
| Cây Trấn Phái | "cây trấn phái Sát Thủ" chung chung | `talentEffectsOf` (`talents.ts:167`), `laneNodesOf` (`lanes.ts:21`) đọc theo `talentTreeOf(classId)`; `RING_LAYOUT` là `Partial<Record<ClassId>>` | Chỉ thêm dữ liệu (`talents.json` trees + `talentRingLayout.ts`), không sửa hàm |
| Chiêu theo vũ khí | dùng lại loại vũ khí | `weaponSkills` lọc theo `classId` + `weapon` (`classKit.ts:68,129`) | Sát Thủ dùng `sword` không lẫn chiêu Hộ vệ |
| Trần quái một mình | chưa có | `soloEnemyCap` (Đầm 45, Thành 55) qua `resolveLevel.ts:67` | Không đụng; chỉ ảnh hưởng đo cân bằng S96-15 |
| Co-op đổi đồ giữa ván | cần tin `sum` | Balo / vũ khí / chiêu / Trấn Phái khoá giữa ván (ffc6a139) | Không cần gửi lại SeatSummary khi Sát Thủ đổi vũ khí: S96-13 nhỏ đi |
| Hệ (`elements`) | "đã có cờ" | **Chưa có dòng nào** (`grep element` trong schemas / world = 0) | S96-09 làm từ đầu |
| Behavior | 11 có sẵn | `anchor_shield bounce_shot dash ice_wall power_shot rain root_zone shield shield_slam slam slow_zone` | Thêm 2: `stealth`, `shadow` (mục 7.3) |

## 1. Tệp phải đụng theo thẻ
| Thẻ | Tệp | Ghi chú |
|---|---|---|
| **S96-07** Nền `cls2` | `src/content/schemas.ts` (ClassId `:12`); `content/data/classes.json` (dòng `assassin`, `weapons: ["dagger","shuriken","claw"]`, mục 8.1 thay bản `sword/bow/hammer` của v1.00); `WeaponType` (`schemas.ts:15`), `HeroWeapon` + `RANGED_WEAPONS` (`sim/hero.ts:11-12`), `SeatBase.weapon` (`net/protocol.ts:60`), `combat.json` (3 mục vũ khí mới); `classKit.json` (`classes[]` chỉ số gốc, crit, `lines` Ám/Gió); `itemization.json` (`classStats`, `defaultVariant`); `recipes.json` (mọi `byClass`); `src/domain/records.ts` (`SAVE_VERSION = 4`); `src/storage/saveBundle.ts` (migrate 3→4 rỗng); `src/net/protocol.ts` (`CLS2_FLAG = 'cls2'`); `src/net/session.ts:471` (gửi cờ); `src/ui/screens.tsx` (`CLASS_INFO`), `src/domain/character/packReveal.ts` (`CLASS_COLOR`) | `Record<ClassId>` chỉ 3 chỗ; tsc bắt đủ. 23 tệp có tên nghề cứng (UI glyph/portrait, `render3d/models.ts` `HeroClass`, `party/summary.ts`, `domain/testing/heroes.ts`, `domain/story/milestone.ts`…): soát từng tệp, đa số có fallback `?? '⭐'`. **Không** sửa `src/sim/golden/scenarios.ts:130` và `sim/quests/coopKit.ts:10` |
| **S96-08** Sim | `src/sim/hero.ts` (`stealthUntil = 0`); `src/sim/skills.ts` (`registerSkill('stealth')`, `dash` thêm `behind`/`repeat`/`throwCount`); `src/sim/world.ts` (`pickTarget :614`, `hitEnemy` + 2 nhánh crit `:1170`, `:1372` cho `backstabMul`, xử lý `strikes :1585` thêm `pull`); `src/sim/enemy.ts` (mất mục tiêu → về chỗ canh, dấu "?"); `combat.json` (`stealth.bossPriorityMul`, `backstabArcDeg 120`); `src/sim/bot.ts` (bot biết dùng `stealth`) | Đổi hành vi chỉ khi `stealthUntil > time` hoặc có tham số mới (mục 4) |
| **S96-09** Hệ Ám | `schemas.ts` (`combat.elements?`, `EnemyDef.element?`, `SkillDef.element?`); `combat.json`; `enemies.json` (chỉ quái Nhật Nguyệt gắn Sáng/Tối); `world.ts` (hệ số trong `hitEnemy` khi `WorldOptions.elements`); `src/sim/types.ts` (`WorldOptions.elements?`) | Cùng vùng mã `hitEnemy` với S96-08 → làm **sau** S96-08 hoặc cùng người |
| **S96-10** 10 chiêu + 3 vũ khí + bộ đồ | `classKit.json` (`skills` 10 + `weaponSkills` 30 ô theo SAT-THU-SKILL-NUMBERS); `skills.ts` (`registerSkill('shadow')`, mục 7.3); `items.json`, `sets.json`, `setTiers.json` (bộ Bóng Đêm Sao, `classAffinity: "assassin"`); `skillFx.json`; `src/domain/character/classKit.ts` (không sửa hàm, chỉ test) | 30 test (1/ô) trong `src/sim/classKitAssassin.test.ts` |
| **S96-11** UI | `src/ui/screens.tsx` (thẻ chọn nghề), `src/game/scenes/HudScene.ts` (🌙, ô chiêu), `src/game/scenes/MazeScene.ts` (atlas Sát Thủ, mờ khi ẩn), `src/game/view/*` (dấu "?" trên quái), atlas `icons_portraits` (`assassin_male/female`), `src/render3d/models.ts` (`HeroClass`, chỉ bản thử) | MazeScene chia chủ với S96-13 (mục 2) |
| **S96-12** Cây 16 nút | `talents.json` (`trees[]` thêm `assassin`), `src/ui/talentRingLayout.ts` (`RING_LAYOUT.assassin`), `src/ui/talentModel.ts` (chỉ khoá theo `cls2` nếu cần) | Id nút đặt `tal_assassin_<nút>` (K521 L1: tránh trùng `tal_he1_f0`) |
| **S96-13** Co-op | `src/sim/netSnapshot.ts` (`heroRec` thêm `st` **chỉ khi > 0**), `src/party/summary.ts` (chặn khi có ghế Sát Thủ mà máy thiếu `cls2`), `src/ui/lobby.tsx` (🔒 + dấu cập nhật), MazeScene (vẽ bạn mờ 50 %), `bot.ts` | Không đổi `PROTOCOL_VERSION` (mục 5) |

## 2. Thứ tự và song song
```
S96-01 (US) + S96-02 (bản này) duyệt
        │
      S96-07 (nền, 2 ngày) ─────────────┬──────────────┬───────────────┐
        │                               │              │               │
      S96-08 (sim, 4,5)            S96-10 (chiêu,3) S96-12 (cây,1,5) S96-11 (UI,2,5)
        │                               │ (cần stealth/shadow của 08 để chạy test)
      S96-09 (hệ, 2)  ── sau 08 vì cùng `hitEnemy`
        │
      S96-13 (co-op, 2) ── cần `stealthUntil` (08) + cờ (07)
```
- Đường găng: 07 → 08 → 13 = **8,5 agent-ngày lịch** (song song tối đa 3 người sau 07).
- Song song được ngay sau 07: S96-10 (dữ liệu, viết trước phần số), S96-11, S96-12. Chia chủ tệp: `world.ts`/`skills.ts`/`enemy.ts` = người S96-08 (S96-09, S96-10 phần `shadow` đi sau qua PR nối tiếp); `MazeScene.ts` = S96-11, S96-13 chỉ thêm một hàm vẽ mờ (PR sau S96-11); `classKit.json` = S96-10; `talents.json` = S96-12.

## 3. Ước tính agent-ngày (thay số cũ 12–15)
| Thẻ | Ngày | Lý do |
|---|---|---|
| S96-07 | 2,5 | enum + 3 bảng zod bắt đủ khoá + save 4 + cờ + soát 23 tệp; +0,5 cho 3 loại vũ khí mới (mục 8.1) |
| S96-08 | 4,5 | `stealth`, `pickTarget`, quái lang thang, `dash.behind/repeat/throwCount`, `backstabMul`, `pull`, bot; test bảng n = 1/2/3 |
| S96-09 | 2 | hệ làm từ đầu (schema + hệ số + test cờ tắt/bật) |
| S96-10 | 3 | 40 mục dữ liệu + `shadow` + bộ đồ + 30 test |
| S96-11 | 2,5 | UI + gắn atlas/icon (không tính vẽ) |
| S96-12 | 1,5 | chỉ dữ liệu + layout + test 16 nút |
| S96-13 | 2 | `st`, chặn phòng, vẽ mờ, e2e host + 1 khách |
| **Tổng** | **18 (khoảng 16,5–19,5)** | Cao hơn số cũ vì hệ chưa có, save đã ở 3, bảng zod bắt đủ khoá; thấp đi nhờ hàm Trấn Phái đọc theo dữ liệu và khoá Balo co-op |
Không gồm: vẽ (S96-04/05), US/TC (S96-01/06), đo cân bằng S96-15, soát S96-16 (S, 0,5–1).

## 4. Golden (Rừng / Làng / lõi + 18 kịch bản M4 không đổi)
Lệnh cổng mọi thẻ Pha B: `npx vitest run src/sim/golden` (35 kịch bản trong `golden.test.ts`, gồm frozen-guard so `baseline.frozen.lock.json`) **và** `git diff --stat src/sim/golden` = 0 dòng. Không chạy `GOLDEN_UPDATE_M4` (PD-418 không áp cho thẻ này).

| # | Chỗ có nguy cơ đổi golden | Cách tránh | Test kiểm |
|---|---|---|---|
| G1 | `pickTarget` (đường nóng mọi ván) | Giữ `if (pool.length === 1) return` đứng đầu; lọc bé ẩn chỉ khi `this.anyStealth` (đếm bé có `stealthUntil > time`, 0 với nghề cũ); **không** đổi `n = this.partyN` trong `(uid + h.seat) % n` | `assassinGuard.test.ts`: chạy mọi kịch bản golden, mỗi tick `anyStealth === false` và `stealthUntil === 0` |
| G2 | Quái mất mục tiêu (n=1 ẩn) | Xử lý trong `enemy.ts` sau khi gọi `targetOf`, chỉ khi mục tiêu có `stealthUntil > time`; đi về ô sinh bằng `w.flow`, **không gọi `rng`** | như G1 + đếm số lần gọi `rng` trên kịch bản golden trước/sau bằng nhau |
| G3 | `backstabMul` trong `hitEnemy` / crit | Chỉ nhân khi `h.backstabMul > 0` (mặc định 0, chỉ classKit Sát Thủ có); không thêm lần gọi `rng`; crit giữ nguyên | so số `rng` như G2 |
| G4 | `dash` thêm `behind` / `repeat` / `throwCount`; `strikes` thêm `pull`; `slow_zone` thêm `veil` | Tham số vắng → đường cũ y nguyên (giống mẫu `damageMul` của Lao Kim) | test cũ `classKitRun`, `skills` xanh |
| G5 | Hệ (`elements`) | `WorldOptions.elements` vắng → không đọc bảng, không nhân | golden xanh; test riêng cờ bật |
| G6 | Thêm dữ liệu (`classes`, `classKit`, `items`, `sets`, `talents`) | Golden dựng chỉ số bằng `referenceHeroStats` và không đọc `items/sets` trong sim; **không** thêm Sát Thủ vào `scenarios.ts` | golden xanh. Ngoài golden: loot/economy (domain) có thể đổi phân bố khi thêm bộ đồ → `classAffinity: "assassin"` + chạy `vitest related` các tệp loot/shop |
| G7 | Snapshot | `st` chỉ ghi khi `stealthUntil > time` | test snapshot cũ (`party6.test.ts`, `netSnapshot`) xanh |
| G8 | Đăng ký behavior mới | `registerSkill` chỉ thêm vào Map, không chạy gì | — |

## 5. Co-op: có cần cờ trong `hello`? **Có, cờ `cls2`.**
- Máy cũ (0.9.5) làm host, khách là Sát Thủ: `SkillWire.behavior` là `z.string` nên tin qua được, nhưng sim host gọi `getSkill('stealth')` → **ném lỗi "Hành vi kỹ năng chưa đăng ký"** (`skills.ts:19`), ván sập.
- Máy cũ làm khách: `HeroProfile.cls` là `z.string`, không bị từ chối, nhưng ảnh `icons_portraits` `assassin_*` và atlas không có → hình trống, lỗi im lặng.
- Vì zod không chặn, phải chặn bằng cờ: `hello.f` thêm `'cls2'` (hiện gửi tối đa 6/8: `mid vlg soc coop eng p6`, còn chỗ). Luật: phòng có ghế Sát Thủ chỉ bắt đầu khi **mọi** máy có `cls2`; thiếu → sảnh 🔒 trên ghế đó + dấu 🔄 cập nhật (như `partyInvite.tsx:44`). **Không** đổi `PROTOCOL_VERSION` (mẫu 0.9.1 `eng`, 0.9.3 `coop`); relay không đổi.
- Snapshot `st`: gửi ngay trong phòng toàn máy mới, nên không cần cờ riêng.

## 6. Rủi ro
| Mức | Rủi ro | Giảm |
|---|---|---|
| Cao | `pickTarget` + quái lang thang là đường nóng mọi ván | G1/G2 + test bảng n = 1/2/3 + `BENCH=1` so trước/sau |
| Cao | Cân bằng: Màn Đêm 5 s + đòn hiểm ×2,5 có thể quá mạnh; đòn hiểm boss | mục 7.2 bỏ cộng "đang ẩn" trong vùng; S96-15 đo |
| Trung | Trẻ thấy quái "đứng im" | dấu "?" bắt buộc (S96-01, S96-11) |
| Trung | Save 4: máy 0.9.5 không nhập được **mọi** bản xuất 0.9.6 (cả khi không có Sát Thủ) | chấp nhận (fail-loud, thông báo "hãy cập nhật game" sẵn có); cách khác: ghi 4 chỉ khi có nhân vật Sát Thủ (+1 dòng) — chốt TẠM: lên 4 luôn |
| Trung | Xung đột tệp khi chạy song song (`world.ts`, `MazeScene.ts`) | chia chủ mục 2 |
| Thấp | Thiếu `byClass` trong `recipes.json` làm content nạp lỗi toàn app | test `content` bắt ngay; làm trong S96-07 |
| Thấp | Số `repeat` của Lướt Liên Hoàn chưa có trong bảng Kane | hỏi Kane (mục 7.3) |

## 7. Trả lời câu hỏi của Kane (SAT-THU-SKILL-NUMBERS v1.00 mục 5)
### 7.1 Lực hút của Lốc Dao trên sim
- Dạng a, c (vòng quanh người): dùng `rain` có sẵn với `aheadTiles: 0`, `waves` = số vòng (a 4, c 2), `intervalMs` [TẠM 250], `radius` theo bảng (96 / 192). Tâm vòng = chỗ đứng lúc bấm (không chạy theo người).
- Hút: thêm trường tùy chọn `pull` (px/s) cho bản ghi `strikes` (`world.ts:310`). Khi một vòng trúng quái, ngay sau `hitEnemy` (vốn đẩy ra 140 px/s) đặt `e.knock` hướng **về tâm** với tốc `pull`, thời gian `enemyKnockbackMs` (140 ms), không kéo quá tâm (dừng ở `radius quái + 16`). Boss và quái cầm khiên không bị hút (như `slow_zone` không tác dụng boss).
- Số "hút nhẹ" chọn theo mức đẩy 3 nghề cũ: Bước Chân Sấm đẩy 380 px/s × 220 ms ≈ 84 px/lần; đòn thường đẩy 140 × 140 ms ≈ 20 px. Lốc Dao `pull: 160` → ≈ 22 px/vòng, a 4 vòng ≈ 90 px (1,4 ô), c 2 vòng ≈ 45 px [TẠM, Helen đo S96-15].
- Dạng b (3 tia dao ra xa): không hút, dùng `power_shot` `count: 3`, `spreadDeg` [TẠM 30], `rangeTiles: 6`.
- Golden: `pull` vắng → đường cũ (G4). AC-096-8-9 kiểm được: khoảng cách quái tới tâm sau vòng < trước.

### 7.2 Luật "khó thấy" của Màn Đêm, khớp US S96-01
Khớp US-096 G4 / AC-096-8-10 / Q-PO-6 (loại khỏi pool, không hết khi đánh, 5 s, ra khỏi vùng thì lại vào pool). Cách làm trên sim:
- Bé (mọi nghề trong đội, không riêng Sát Thủ) đứng **trong** vùng Màn Đêm thì được coi là ẩn y như Hóa Bóng: mỗi tick đặt `veilUntil = max(veilUntil, time + 250)` (trường riêng, không dùng `stealthUntil`: mục 8.4); ra khỏi vùng thì 250 ms sau hết ẩn.
- Giống Hóa Bóng (cùng luật AC tàng hình): quái thường bỏ mục tiêu, n ≥ 2 thì chọn bé khác, mọi bé đều ẩn (kể cả n = 1) thì quái về chỗ canh và hiện dấu "?"; boss chỉ giảm ưu tiên (`bossPriorityMul`), không mất mục tiêu; bạn trong nhóm thấy bé mờ 50 %.
- Khác Hóa Bóng: trong vùng, **đánh hoặc trúng đòn không làm hết ẩn** (vùng 5 s là luật thời gian). Vùng không che đường đi / bẫy (AC-096-8-10).
- Đề xuất thêm cho Celine/Mia (US chưa nói): đòn hiểm ×2,5 trong vùng **chỉ khi đánh từ sau lưng** (góc > 120°), không cộng vì "đang ẩn", để tránh 5 s đòn hiểm liên tục. Cần một dòng AC nếu Mia đồng ý.
- Mã: `slow_zone` có sẵn thêm tham số `veil: 1` (và `slowMul` 1 = không làm chậm); dạng b đặt vùng xa bằng `aheadTiles: 6`. Nếu Celine/Mia chọn luật khác (vd chỉ Sát Thủ được ẩn) thì chỉ đổi điều kiện trong nhánh `veil`, không đổi ước tính.

### 7.3 Ánh xạ "bóng" và 10 chiêu sang `behavior`
- Trả lời Q-Ben-1 (G11): **"bóng" không phải thực thể mới** (không AI tìm đường, không làm mục tiêu cho quái, không danh sách snapshot riêng). Behavior mới `shadow` đặt trên Hero `shadowUntil` (6 s) + `shadowNextAt`; mỗi `intervalMs` chọn quái gần **Sát Thủ** nhất trong tầm (hòa theo uid) và đẩy một lượt đánh vào hàng `strikes` có sẵn (`radius`, `damageMul`, `stunMs`, ghi công `seat` của Sát Thủ). Như vậy bóng "chạy theo Sát Thủ" (AC-096-8-8): lớp vẽ đặt hình bóng cạnh Sát Thủ và nhảy tới điểm đánh (FX); snapshot chỉ thêm `sdu` (shadowUntil) khi > 0. Nút `loi1.1` "thêm 1 bóng" = `count` +1. Bóng nhử của Hóa Bóng dạng a chỉ là hình (quái đã bỏ mục tiêu vì ẩn). Phần này đã nằm trong 3 ngày của S96-10.
- Trả lời Q-Ben-4: lực kéo Lốc Dao = mục 7.1 (`pull 160`); choáng Phân Thân Bóng theo bảng Kane (1000 / 800 / 1000 ms); tầm Nhát Sau Lưng 3 ô (a), 2 ô (b), 2,5 ô (c) theo bảng Kane.

| Chiêu | Dạng a | Dạng b | Dạng c |
|---|---|---|---|
| Hóa Bóng (10) | `stealth` + FX bóng nhử 1,5 s | `stealth` + `power_shot` `count 2` (tham số `throwCount` gộp trong `stealth`) | `stealth` + `slam` `radius 144` `stunMs 0` (gộp `burstRadius`) |
| Lướt Gió (10) | `dash` `tiles 3` `damageMul 2,0` | `dash` + `throwCount 2` | `dash` `pushRadius 128` `damageMul 1,8` |
| Nhát Sau Lưng (20) | `dash` `behind 1` + `backstabMul 2,5` | `dash` `behind 1` `tiles 2` + `throwCount 2` | `dash` `behind 1` + vùng cuối `burstRadius 112` |
| Lướt Chẻ Đôi (20) | `dash` `repeat 2` | `dash` `repeat 2` `throwCount 1` | `dash` `repeat 2` `pushRadius 96` |
| Bóng Đánh Theo (30) | `shadow` `hits 3` `radius 48` | `shadow` `hits 3` tầm 6 ô | `shadow` `hits 3` `radius 128` |
| Lốc Dao (30) | `rain` `aheadTiles 0` `pull` | `power_shot` `count 3` | `rain` `aheadTiles 0` `pull` |
| Màn Đêm (40) | `slow_zone` `veil 1` | `slow_zone` `veil 1` `aheadTiles 6` | `slow_zone` `veil 1` `radius 224` |
| Lướt Liên Hoàn (40) | `dash` `repeat N` | `dash` `repeat N` `throwCount 1` | `dash` `repeat N` `pushRadius 96` |
| Phân Thân Bóng (50) | `shadow` `count 2` `spacingTiles 3` + nổ `stunMs 1000` | `shadow` `count 2` 2 phi tiêu/bóng + nổ `stunMs 800` | `shadow` `count 2` + nổ `radius 192` |
| Bão Dao (50) | `rain` `waves 4` `intervalMs 300` | `rain` `aheadTiles 4` | `rain` `radius 224` `aheadTiles 2` |
- Behavior mới tổng cộng: **2** (`stealth`, `shadow`); còn lại là tham số tùy chọn trên `dash`, `rain`, `slow_zone`, `strikes`. Đã tính trong S96-08 (`stealth`, `dash`, `pull`, `veil`) và S96-10 (`shadow`).
- Hỏi Kane (không chặn): Lướt Liên Hoàn cần ghi số lần lướt `repeat` (bảng có tầm 6 ô nhưng không có số lần; đề xuất 3 × 2 ô).

## 8. Luật cố định cho các chỗ spec còn trống (v1.01, K-251231-568)
Các luật dưới đây là luật cố định, không rút RNG. Mục này chỉ đặt luật cho những chiêu đã có trong US-096 v1.04 và bảng số v1.02, không thêm chiêu hay tính năng nào. Số ghi [TẠM] là số để Helen đo ở S96-15. Mọi dòng mã dẫn theo release/0.9.6 @8c096b1e. 1 ô = `TILE` = 64 px.

### 8.1 Trả lời Q-Ben-3: dùng loại vũ khí mới, không dùng lại `sword` / `bow` / `hammer`
- Bản v1.00 (§1 S96-07) ghi tạm "dùng lại `sword` / `bow` / `hammer`". Đọc kỹ mã thì cách đó **sai**: khoá nghề của món đồ đi theo loại vũ khí. `templateClasses` (`src/content/validateEconomy.ts:45-47`) cho mọi nghề có `weapons` chứa `t.weaponType` mặc món đó, và `usableByClass` (`domain/items/items.ts:68`) cùng `canEquip` (`equipment.ts`, trả `WRONG_CLASS`) đều dùng hàm này. Nếu Sát Thủ dùng `sword`, Hộ vệ sẽ mặc được Song Đoản Đao, trái AC-096-7-2. `cfg.ranged[h.weapon]` (`world.ts:957`) cũng sẽ cho Phi Tiêu bắn y như cung của Xạ thủ.
- **Chốt:** thêm 3 giá trị `dagger` (Song Đoản Đao), `shuriken` (Phi Tiêu Bóng), `claw` (Móng Vuốt Bóng) vào `WeaponType` (`schemas.ts:15`), `HeroWeapon` (`sim/hero.ts:11`) và `SeatBase.weapon` (`net/protocol.ts:60`). `shuriken` vào `RANGED_WEAPONS` (`hero.ts:12`). `classes.json` của `assassin` có `weapons: ["dagger","shuriken","claw"]`. Ba nghề cũ không đổi `weapons`, nên AC-096-7-2 đúng mà không cần sửa hàm.
- Số nằm trong dữ liệu `combat.json`, mỗi loại một mục, không cứng trong mã (AC-096-7-4):
  - `dagger`: 3 nhát cách nhau 120 ms, tầm 60 (AC-096-7-3), sát thương mỗi nhát lấy từ dữ liệu.
  - `ranged.shuriken`: `count 2`, `spreadDeg` [TẠM 12], `rangeTiles 5`, `bounces 1` (AC-096-7-5, 7-6). Tùy chọn `bounces` đã có sẵn ở `fireHeroShot` (`world.ts:1060`).
  - `claw`: cung quét 120°, `rendEvery 3`, `rendRadius` [TẠM 96] (AC-096-7-7, 7-8). Nhịp đánh của `claw` phải lớn hơn của `dagger` và `shuriken`.
- Golden và co-op:
  - Mở rộng enum không đổi bit nào: không kịch bản golden nào dùng 3 loại mới, và 3 nghề cũ không đọc mục mới.
  - Máy cũ nhận `weapon: "dagger"` thì zod từ chối tin (báo lỗi rõ). Cờ `cls2` (mục 5) chặn trường hợp này từ sảnh.
  - Bản lưu chỉ ghi id mẫu đồ, nên không cần migrate thêm.
- Giá: S96-07 tăng 0,5 ngày, tổng 18 (mục 3). TC 7-1, 7-3, 7-4 viết theo hành vi nên không phải sửa.

### 8.2 Bóng Đánh Theo (mốc 30)
Bóng không phải thực thể (§7.3). Khi cast, đặt `shadowUntil = t0 + 6000` và lưu tham số chiêu trên Hero. Mỗi nhát của bóng đẩy một bản ghi vào `strikes` (`world.ts:310`), xử lý ở `updateStrikes` (`:1585`).

| Luật | Giá trị cố định |
|---|---|
| Nhịp | `hits 3`. Nhát k (k = 1..3) đánh ở tick đầu tiên có `time ≥ t0 + k × 2000`, tức `intervalMs = durationMs / hits`. Nhát cuối rơi đúng lúc `shadowUntil`, sau đó bóng tan. |
| Không có quái | Nhát đó **bỏ**, không dời sang tick sau. Số nhát tối đa luôn là 3. |
| Chọn quái | Ứng viên: quái `alive && targetable` và boss `alive && !invulnerable`. Đo khoảng cách tâm **Sát Thủ** → tâm quái, trừ `e.radius`, phải ≤ tầm chọn. Phải có `grid.lineOfSight(Sát Thủ → quái)`. Lấy quái gần nhất; bằng nhau thì lấy `uid` nhỏ hơn (boss coi như `uid` −1). |
| Tầm chọn và bán kính nhát | a: tầm chọn **1,5 ô = 96 px**, mỗi nhát là vùng `radius 48` đặt tại tâm quái đã chọn. Hai số này khác nhau và giữ cả hai: 96 là tầm bóng tìm quái, 48 là độ rộng một nhát chém (trùng chỗ Kane ghi ở bảng số mục 6). b: tầm chọn 6 ô = 384 px, `radius 0`, trúng quái có thân chạm tâm điểm. c: tầm chọn 2 ô = 128 px, `radius 128`. |
| Thời điểm trúng | Bản ghi `strikes` có `at = time` (trúng ngay trong tick đó, không bay). Hình bóng nhảy tới chỗ đánh chỉ là FX. |
| Sát thương | `dmg = round(h.atk × damageMul)`, `damageMul` mỗi nhát lấy từ bảng số: a 0,8, b 0,9, c 0,9. Ghi công `seat` Sát Thủ. Đi qua `hitEnemy` như mọi strike, nên dao động ±10 % và chí mạng rút `rng` như cũ. |
| `count` (nút `loi1.1`) | Mặc định 1. Khi `count` = N, ở mỗi nhịp bóng thứ i đánh quái gần thứ i (các quái khác nhau). Thiếu quái thì bóng thừa bỏ nhát. |
| Đòn hiểm | **Không** (mục 8.3). Nhát bóng không làm hết tàng hình (mục 8.5). |
| Sát Thủ ngã | Tick nào Sát Thủ `hp ≤ 0` thì bỏ nhát của tick đó. `shadowUntil` không kéo dài thêm. |

### 8.3 Nổ của Phân Thân Bóng (mốc 50)
Ở 0.9.6 bóng chỉ là hình, quái không chọn bóng làm mục tiêu (AC-096-8-12, quyết định Jarvis thẻ 562). Phần bóng nhử quái thuộc backlog K-564.

| Luật | Giá trị cố định |
|---|---|
| Chỗ đứng của 2 bóng | Tính một lần lúc cast và không chạy theo ai. Gọi `p` là vector vuông góc với `h.facing` (`{ x: -f.y, y: f.x }`). B1 = `h.pos + p × 1,5 ô`, B2 = `h.pos − p × 1,5 ô` (cách nhau 3 ô, `spacingTiles 3`). Nếu không có `grid.lineOfSight(h.pos → Bi, walk)` thì Bi = `h.pos`. |
| Lúc nổ | Đúng `t0 + 4000` ms. Mỗi bóng đẩy **một** bản ghi `strikes` có `at = t0 + 4000` ngay lúc cast. Sát Thủ ngã hoặc rời chỗ thì bóng vẫn nổ. |
| Vùng nổ | Tâm ở Bi. a: `radius 160` (2,5 ô), `dmg = round(atk × 1,8)`, `stunMs 1000`. b: `radius` [TẠM 160, bảng số chỉ ghi tầm ném 8 ô; hỏi Kane], `dmg 0`, `stunMs 800`. c: `radius 192` (3 ô), `dmg 0`, `stunMs 1000`. Tổng sát thương trong bảng số đã khớp mà không cần sát thương nổ ở b và c: b 3,6 = 2 bóng × 2 phi tiêu × 0,9; c 4,0 = 2 bóng × 2 lần cào × 1,0. Chỉ a có sát thương nổ: 3,6 = 2 × 1,8. Phép đo trúng giống strike cũ: `khoảng cách ≤ r + e.radius` (`world.ts:1592`). |
| Hai vùng chồng nhau | Quái nằm trong cả 2 vùng trúng 2 lần (số bảng tính "mỗi bóng"). Choáng không cộng dồn: `stunEnemy` lấy `max(freezeUntil, time + ms)` (`world.ts:1747`). |
| b, c không sát thương nổ | Bản ghi có `dmg 0`. Ở `updateStrikes`, khi `st.dmg === 0 && st.stunMs` thì gọi `stunEnemy(e, st.stunMs)` thay cho `hitEnemy`, vì `mitigate` luôn trả ít nhất 1 (`stats.ts:55`). Boss không bị trúng nhánh này. Strike cũ luôn có `dmg ≥ 1`, nên golden không đổi. |
| Boss | Ăn sát thương nổ của a như mọi strike (`world.ts:1595`). Không bị choáng, đúng như strike cũ. |
| Đòn hiểm | **Không.** `backstabMul` chỉ áp cho đòn ra từ thân Sát Thủ: đòn thường `swordHit` (`:1348`), đạn đánh thường và đạn chiêu của Sát Thủ, lướt `dash`. Không áp trong `updateStrikes`, vì ở đó điểm gây đòn là tâm vùng nên góc "sau lưng" không có nghĩa. Luật này đúng cho mọi strike của bóng: Bóng Đánh Theo, nổ Phân Thân, Hóa Bóng c. |
| Ném / cào trong 4 s (b, c) | Theo luật chọn quái ở 8.2, nhưng tâm tính từ Bi thay cho Sát Thủ. Ném / cào 2 lần ở `t0 + 2000` và `t0 + 4000`. Lần ở `t0 + 4000` được xử lý trước vụ nổ cùng tick, vì nó vào hàng `strikes` trước. |

### 8.4 Hóa Bóng chồng Màn Đêm
Bản v1.00 (§7.2) cho Màn Đêm ghi vào `stealthUntil`, nên không phân biệt được hai nguồn ẩn. PD-639 và PD-646 lại cần phân biệt: Hóa Bóng hết khi đánh và cho ×2,5 mọi hướng, còn Màn Đêm không hết khi đánh và chỉ cho ×2,5 khi đánh sau lưng. **Chốt: dùng hai trường**, `stealthUntil` cho Hóa Bóng và `veilUntil` cho Màn Đêm (cùng đặt trên Hero, mặc định 0).

| Luật | Giá trị cố định |
|---|---|
| Có ẩn không (loại khỏi pool, quái bỏ mục tiêu, dấu "?") | `ẩn = stealthUntil > time \|\| veilUntil > time`. `anyStealth` (G1) đếm theo điều kiện này. |
| Thời gian | **Không cộng dồn.** Mỗi trường hết theo luật riêng; trường này không kéo dài trường kia. Bé hết ẩn khi cả hai trường đã hết. |
| Đòn hiểm | ×2,5 mọi hướng chỉ khi `stealthUntil > time` (AC-096-5-2). Khi chỉ còn `veilUntil`, ×2,5 chỉ khi đánh sau lưng, góc > 120° (PD-646, AC-096-5-9). **Không nhân chồng:** hệ số lớn nhất là ×2,5, đòn vừa sau lưng vừa đang Hóa Bóng không thành ×6,25. |
| Đang Hóa Bóng trong vùng Màn Đêm mà đánh từ trước mặt | Đòn đó ×2,5 (Hóa Bóng thắng), rồi `stealthUntil = 0` ngay tick đó. Bé **vẫn ẩn** nhờ `veilUntil`. Từ đòn sau, ×2,5 chỉ khi đánh sau lưng. Khớp TC 5-9 (d). |
| Nhận sát thương trong vùng | `stealthUntil = 0` (PD-639). `veilUntil` giữ nguyên, nên bé vẫn ẩn tới khi ra khỏi vùng 250 ms. |
| Cast Hóa Bóng trong vùng | Được cast như thường: đặt `stealthUntil`, trừ mana, tính hồi chiêu. Màn Đêm không chặn. |
| Snapshot `st`, vẽ mờ 50 % | `st = max(stealthUntil, veilUntil)`, chỉ ghi khi > `time` (G7). Bạn trong nhóm vẽ giống nhau với cả hai nguồn. |
| Golden | Cả hai trường bằng 0 với nghề cũ và với kịch bản golden. `assassinGuard.test.ts` kiểm thêm `veilUntil === 0` mỗi tick. |
- AC-096-8-10 đang ghi "sim đặt `stealthUntil` +250 ms mỗi tick". Đề nghị Celine đổi chữ thành `veilUntil`; hành vi bé thấy không đổi.

### 8.5 Ghi nhận 2 quyết định của Jarvis (K-566)
**(1) Hướng nhìn `f` của quái không có mục tiêu: giữ hướng di chuyển cuối; chưa từng đi thì nhìn xuống (0, +1).**
- Trường dữ liệu: dùng `Enemy.facing` có sẵn (`enemy.ts:38`, mặc định `{ x: 0, y: 1 }`), **không thêm trường**. Chỉ `face()` (`:168`) ghi trường này, khi quái đi (`moveToward :260`, gồm cả lang thang và về chỗ) hoặc quay ra đòn (`:377`, `:425`, `:433`, `:436`). `face()` bỏ qua vector dài < 1e-6, và bị đẩy lùi (`knock`, `:279`) không gọi `face()`, nên quái đứng yên giữ hướng cũ.
- Chỗ dùng: `dash behind` (AC-096-4-1) và góc đòn hiểm (AC-096-5-1, 5-3, 5-9) lấy `f` như sau:
  - Quái có mục tiêu: `e.aggro && e.targetSeat ≥ 0 && time < e.targetUntil`, và bé đó còn trong `targetPool`. Khi đó `f = dirTo(e.pos, heroes[targetSeat].pos)`.
  - Còn lại: `f = e.facing`.
- **Không gọi `targetOf` / `pickTarget`** (`world.ts:614`) trong phép tính này, vì hàm đó ghi `targetSeat` / `targetUntil` (sticky) và sẽ đổi diễn biến ván.
- Golden: chỉ đọc, không ghi trường nào, không rút `rng`, và chỉ chạy khi `backstabMul > 0` hoặc khi có `behind`. Ba nghề cũ không vào nhánh này. Kiểm bằng golden 35/35, `git diff --stat src/sim/golden` = 0, và số lần gọi `rng` bằng nhau (G2, G3).

**(2) Sát thương do bóng của Hóa Bóng b / c không phá tàng hình.**
- Luật chung: chỉ **hành động của bé, tại tick hành động** mới đặt `stealthUntil = 0`. Có 3 chỗ:
  - (i) Đòn thường, ở tick ra đòn `attackHitDone` (`world.ts:955-960`), ngay sau `swordHit` / `fireHeroShot`. Đòn đó đã được tính ×2,5 trước khi đặt về 0. Với đạn, cờ đòn hiểm được ghi vào bản ghi đạn lúc bắn.
  - (ii) `tryCast` (`:941`) chiêu có sát thương mà behavior khác `stealth`. Cast Hóa Bóng không làm hết (PD-639), kể cả khi dạng b / c có phi tiêu hay vùng cào.
  - (iii) Bé bị trúng đòn.
- **Không** có chỗ nào đặt về 0 trong `updateStrikes` (`:1585`), `hitEnemy` (`:1674`) hay cập nhật đạn (`:1141`, `:1156`, `:1196`). Vì vậy phi tiêu của bóng Hóa Bóng b (`power_shot count 2`), vùng cào c (`slam radius 144`), nhát Bóng Đánh Theo và vụ nổ Phân Thân, vốn đều tới sau qua `strikes` hoặc đạn, không làm hết tàng hình. Riêng việc **cast** Bóng Đánh Theo hay Phân Thân Bóng là hành động mới của bé, nên làm hết tàng hình ở tick cast (theo (ii)).
- Trường dữ liệu: `Hero.stealthUntil` (S96-08), không thêm cờ nào trên `strikes` hay `HitMods`.
- Golden: với nghề cũ `stealthUntil` luôn bằng 0, và mọi chỗ ghi đều có điều kiện `if (h.stealthUntil > now)`, nên không ghi gì và không rút `rng`. Kiểm bằng lệnh cổng mục 4.

### 8.6 AC-096-8-2 lệch bảng số ở 4 ô tầm "—"
Chiêu trong dữ liệu không có trường "tầm" chung. Tầm nằm ở `rangeTiles` (đạn), `tiles` (lướt), hoặc `aheadTiles` + `radius` (vùng). Bốn ô "—" trong bảng số là đúng, vì 4 ô này không gây sát thương. Giá trị đúng của 4 ô:

| Ô | Giá trị đúng | Kiểm thay cho "tầm > 0" |
|---|---|---|
| Hóa Bóng a | Không có tầm: `rangeTiles` / `radius` / `tiles` đều vắng, tầm = 0 | `durationMs 3000`, `damageMul` vắng hoặc 0 |
| Màn Đêm a | Vùng quanh người: `aheadTiles 0`, `radius 128` (2 ô) | `radius = 128`, `durationMs 5000`, `veil 1` |
| Màn Đêm b | Vùng đặt xa: `aheadTiles 6`, `radius 128` | `aheadTiles = 6`, `radius = 128` |
| Màn Đêm c | Vùng rộng quanh người: `aheadTiles 0`, `radius 224` (3,5 ô) | `radius = 224` |
- Đề nghị Celine sửa AC-096-8-2: "30 ô, mỗi ô có mana và hồi chiêu. **26 ô gây sát thương** có tầm > 0. 4 ô không sát thương (Hóa Bóng a, Màn Đêm a / b / c) kiểm theo bảng trên." Không giữ chữ cũ để nhận 4 Fail dự kiến.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Thêm mục 8 (K-251231-568): Q-Ben-3 đổi sang 3 loại vũ khí mới `dagger` / `shuriken` / `claw` (khoá nghề theo `weaponType`); luật Bóng Đánh Theo (tầm chọn 96 px, nhát `radius 48`, nhịp 2000 ms); nổ Phân Thân Bóng (t0 + 4000, không đòn hiểm); Hóa Bóng chồng Màn Đêm (`veilUntil` riêng, không cộng dồn, tối đa ×2,5); ghi nhận 2 quyết định Jarvis K-566 kèm chỗ mã và cách giữ golden; giá trị đúng 4 ô "—" của AC-096-8-2. Sửa §1 S96-07, §3 (18 ngày), §7.2 (`veilUntil`) | (Tech Lead) Ben |
| v1.00 | 2026-12-31 | Bản đầu (đối chiếu US-096 @c9e60612) trên release/0.9.6 @8c096b1e: tệp đụng S96-07..13, thứ tự, 17,5 agent-ngày, 8 điểm golden, cờ `cls2`, rủi ro; trả lời Kane (Lốc Dao hút, Màn Đêm khó thấy, ánh xạ bóng → behavior) | (Tech Lead) Ben |
