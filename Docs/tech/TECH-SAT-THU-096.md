# TECH-SAT-THU-096 · Kế hoạch kỹ thuật nghề Sát Thủ (0.9.6)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-549 (S96-02)

Nguồn: mã `origin/release/0.9.6` @ 8c096b1e (đọc 31/12); `Docs/product/SPRINT-096.md` v1.00 (thẻ S96-07..13); `Docs/product/SAT-THU-SKILL-NUMBERS.md` v1.00 (Kane, @9d808dae); `GAMEPLAY-NEXT-TECH.md` v1.04 mục v1.02 (kế hoạch cũ, số 12–15); `TRAN-PHAI-ASCENDANCY.md` v1.07; `Docs/product/US-096-SAT-THU.md` v1.00 (Celine, @c9e60612: G4, G11, AC-096-8-8..10, Q-Ben-1, Q-Ben-4).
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
| **S96-07** Nền `cls2` | `src/content/schemas.ts` (ClassId `:12`); `content/data/classes.json` (dòng `assassin`, `weapons: ["sword","bow","hammer"]` [TẠM theo PLAN: Song Đoản Đao / Phi Tiêu / Móng Vuốt]); `classKit.json` (`classes[]` chỉ số gốc, crit, `lines` Ám/Gió); `itemization.json` (`classStats`, `defaultVariant`); `recipes.json` (mọi `byClass`); `src/domain/records.ts` (`SAVE_VERSION = 4`); `src/storage/saveBundle.ts` (migrate 3→4 rỗng); `src/net/protocol.ts` (`CLS2_FLAG = 'cls2'`); `src/net/session.ts:471` (gửi cờ); `src/ui/screens.tsx` (`CLASS_INFO`), `src/domain/character/packReveal.ts` (`CLASS_COLOR`) | `Record<ClassId>` chỉ 3 chỗ; tsc bắt đủ. 23 tệp có tên nghề cứng (UI glyph/portrait, `render3d/models.ts` `HeroClass`, `party/summary.ts`, `domain/testing/heroes.ts`, `domain/story/milestone.ts`…): soát từng tệp, đa số có fallback `?? '⭐'`. **Không** sửa `src/sim/golden/scenarios.ts:130` và `sim/quests/coopKit.ts:10` |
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
| S96-07 | 2 | enum + 3 bảng zod bắt đủ khoá + save 4 + cờ + soát 23 tệp |
| S96-08 | 4,5 | `stealth`, `pickTarget`, quái lang thang, `dash.behind/repeat/throwCount`, `backstabMul`, `pull`, bot; test bảng n = 1/2/3 |
| S96-09 | 2 | hệ làm từ đầu (schema + hệ số + test cờ tắt/bật) |
| S96-10 | 3 | 40 mục dữ liệu + `shadow` + bộ đồ + 30 test |
| S96-11 | 2,5 | UI + gắn atlas/icon (không tính vẽ) |
| S96-12 | 1,5 | chỉ dữ liệu + layout + test 16 nút |
| S96-13 | 2 | `st`, chặn phòng, vẽ mờ, e2e host + 1 khách |
| **Tổng** | **17,5 (khoảng 16–19)** | Cao hơn số cũ vì hệ chưa có, save đã ở 3, bảng zod bắt đủ khoá; thấp đi nhờ hàm Trấn Phái đọc theo dữ liệu và khoá Balo co-op |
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
- Bé (mọi nghề trong đội, không riêng Sát Thủ) đứng **trong** vùng Màn Đêm thì được coi là ẩn y như Hóa Bóng: mỗi tick đặt `stealthUntil = max(stealthUntil, time + 250)`; ra khỏi vùng thì 250 ms sau hết ẩn.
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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu (đối chiếu US-096 @c9e60612) trên release/0.9.6 @8c096b1e: tệp đụng S96-07..13, thứ tự, 17,5 agent-ngày, 8 điểm golden, cờ `cls2`, rủi ro; trả lời Kane (Lốc Dao hút, Màn Đêm khó thấy, ánh xạ bóng → behavior) | (Tech Lead) Ben |
