Phiên bản: v1.13 · 2026-12-13

# Báo cáo khác biệt golden M4 (PD-418)

Nhật ký nối thêm do `npm run golden:update-m4` ghi (mỗi lần chạy một mục `## <ngày giờ>`, mới nhất ở cuối); quy trình: Docs/qa/GOLDEN.md.

## 2026-12-13 19:44 · golden:update-m4 swamp-gen-ranger-bot swamp-gen-guardian-bot swamp-story-anchor-bot

- `swamp-gen-ranger-bot`: 14 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: 4f66ab5c → 2c8a6a0a
  - summary.events.blocked: 1 → -
  - summary.events.enemyAttack: 27 → 21
  - summary.events.enemyFx: 49 → 58
  - summary.events.heroAttack: 35 → 31
  - summary.events.heroShot: 45 → 43
  - summary.events.heroShotGone: 45 → 43
  - summary.events.heroStep: 286 → 291
  - summary.events.projectileFired: - → 7
  - summary.events.projectileGone: - → 7
  - summary.events.skillCast: 11 → 13
  - summary.events.strike: 11 → 8
  - summary.events.telegraph: 42 → 31
- `swamp-gen-guardian-bot`: 15 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 19 mốc, đầu tiên mốc 17
  - final: 81d091f7 → b18208ad
  - summary.events.bossFx: 2 → 3
  - summary.events.enemyAttack: 23 → 18
  - summary.events.enemyFx: 38 → 50
  - summary.events.heroAttack: 30 → 38
  - summary.events.heroBlock: 4 → 3
  - summary.events.heroHurt: 4 → 3
  - summary.events.heroStep: 250 → 261
  - summary.events.projectileFired: - → 7
  - summary.events.projectileGone: - → 7
  - summary.events.shieldOn: 5 → 6
  - summary.events.skillCast: 5 → 6
  - summary.events.strike: 10 → 9
  - summary.events.telegraph: 34 → 27
- `swamp-story-anchor-bot`: 17 trường đổi
  - hashes: 48 mốc → 48 mốc, lệch 48 mốc, đầu tiên mốc 0
  - final: a427c4f1 → 561cc3fc
  - summary.events.blocked: 5 → 4
  - summary.events.bossFx: 4 → 3
  - summary.events.enemyAttack: 56 → 38
  - summary.events.enemyDefeated: 19 → 20
  - summary.events.enemyFx: 95 → 134
  - summary.events.enemyHit: 63 → 59
  - summary.events.heroAttack: 59 → 48
  - summary.events.heroHurt: 11 → 8
  - summary.events.heroShot: 69 → 63
  - summary.events.heroShotGone: 69 → 63
  - summary.events.heroStep: 316 → 321
  - summary.events.projectileFired: - → 15
  - summary.events.projectileGone: - → 15
  - summary.events.skillCast: 14 → 16
  - summary.events.telegraph: 74 → 56

Lý do / story đã duyệt / Ben soát / dòng PD: S3-a (Mason) US-M4SWAMP-10/11/13 — Nấm Pháo Bào Tử bắn quả bào tử bay chậm (đạn `spore`, vỡ 6 hạt, bỏ mây làm chậm), Nấm Khiên Mũ thêm sự kiện lóe trắng `shield_flash`, tinh anh Ảo Sương chỉ ẩn trong sương; PD-412/413/414 · Ben soát: ĐẠT 13/12 (Ben TL-1) — khác biệt khớp story: `projectileFired/Gone` mới (bào tử thành đạn bay chậm), `enemyFx` tăng (nạp hồng `spore_charge`, 6 hạt `spore_burst`, `shield_flash`), `telegraph/enemyAttack/strike` giảm (bào tử cần đường bay trống `clearPath` thay vì tầm nhìn; tinh anh ngoài sương không chui) kéo theo lệch nhịp đánh của bé; lock + scenarios.ts không đổi, 29 kịch bản còn lại (gồm 15 frozen) y hệt; `burst` trong world.ts chỉ bật khi `fireProjectile(..., burst>0)` — chỉ `lob` (Đầm) truyền; golden 35/35 sau gộp S2-c + S3-d + S3-a · dòng PD: PD-435

## 2026-12-13 19:48 · golden:update-m4 citadel-gen-mage-bot citadel-gen-guardian-bot citadel-story-escort-bot

- `citadel-gen-mage-bot`: 3 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: 58d0599e → c1fba5be
  - summary.events.wallShift: - → 820
- `citadel-gen-guardian-bot`: 3 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: c4ee6bb9 → 18fdd0a1
  - summary.events.wallShift: - → 1089
- `citadel-story-escort-bot`: 3 trường đổi
  - hashes: 48 mốc → 48 mốc, lệch 48 mốc, đầu tiên mốc 0
  - final: 4a5a422 → 6fa01c1f
  - summary.events.wallShift: - → 1512

Lý do / story đã duyệt / Ben soát / dòng PD: S4-d Will (FE-1) · US-M4GEAR-08 (sim phát sự kiện mới `wallShift` khi tường đổi chỗ; chỉ thêm sự kiện, không rng, không đổi trạng thái — mọi `summary.events` khác và `ticks` giữ nguyên, hash đổi vì băm sự kiện) · Ben soát: ĐẠT 13/12 (Ben TL-1) — chạy lại 3 kịch bản trên code đã gộp, bỏ sự kiện `wallShift` khỏi băm sự kiện → 36/36/48 mốc + `final` trùng khớp baseline cũ (c7b9e7c): `stateKey` không đổi (gear `snapshot` = null, `flashUntil` không vào băm), mọi `summary.events` khác và `ticks` giữ nguyên, chỉ thêm `wallShift` 820/1089/1512; gear.ts chỉ thêm `emit` + gán `flashUntil`, không rng; lock + scenarios.ts 0 diff, 29 kịch bản còn lại y hệt · dòng PD: PD-436

## 2026-12-13 19:55 · golden:update-m4 boss-swamp-mage

- `boss-swamp-mage`: 4 trường đổi
  - hashes: 60 mốc → 60 mốc, lệch 3 mốc, đầu tiên mốc 57
  - final: 3ffebbfc → 9b460068
  - summary.events.bossFx: 47 → 48
  - summary.events.exitReached: 166 → 161

Lý do / story đã duyệt / Ben soát / dòng PD: S3-b (Sven) US-M4SWAMP-18 — hạ nấm thì "cầu tiếp theo tự nối": 3 ô nước giữa 2 đoạn cầu thành sàn (1 sự kiện `bossFx` `bridge_next` mới, +1), bé đi thẳng ra lối thoát nên nhịp tới lối thoát đổi (`exitReached` 166 → 161, lệch 3 mốc cuối từ mốc 57 — sau khi hạ boss); trước khi hạ boss không đổi gì · Ben soát: ĐẠT 13/12 (Ben TL-1) — chạy lại kịch bản trên code đã gộp: `bossDefeated` + `bridge_next` cùng tick 8593 (mốc 57 = mốc lệch đầu tiên), 57 mốc trước trùng y hệt; `ticks` giữ nguyên, chỉ `bossFx` +1 và `exitReached` đổi; mushroom.ts chỉ thêm `onDefeated` (nối ô nước giữa 2 đoạn cầu, không rng) + sương tắt khi boss đã hạ; lock + scenarios.ts 0 diff, 31 kịch bản còn lại y hệt · dòng PD: PD-437

## 2026-12-13 20:08 · golden:update-m4 citadel-gen-mage-bot citadel-gen-guardian-bot citadel-story-escort-bot

- `citadel-gen-mage-bot`: 18 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: c1fba5be → 769d0478
  - summary.events.blocked: 1 → 5
  - summary.events.enemyAttack: 14 → 8
  - summary.events.enemyDefeated: 18 → 17
  - summary.events.enemyFx: 3 → 7
  - summary.events.enemyHit: 54 → 60
  - summary.events.heroAttack: 43 → 56
  - summary.events.heroShot: 56 → 69
  - summary.events.heroShotGone: 55 → 69
  - summary.events.heroStep: 237 → 235
  - summary.events.projectileFired: 26 → 7
  - summary.events.projectileGone: 26 → 7
  - summary.events.safeEntered: 1 → 2
  - summary.events.skillCast: 13 → 14
  - summary.events.strike: 17 → 16
  - summary.events.telegraph: 36 → 27
  - summary.events.wallShift: 820 → 822
- `citadel-gen-guardian-bot`: 21 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: 18fdd0a1 → aa8413a1
  - summary.events.enemyAttack: 46 → 26
  - summary.events.enemyDefeated: 32 → 13
  - summary.events.enemyFx: 33 → 30
  - summary.events.enemyHit: 103 → 50
  - summary.events.heroAttack: 124 → 69
  - summary.events.heroBlock: 23 → 6
  - summary.events.heroHurt: 10 → 7
  - summary.events.heroShot: 13 → 3
  - summary.events.heroShotGone: 13 → 3
  - summary.events.heroStep: 205 → 238
  - summary.events.keyTaken: 1 → -
  - summary.events.projectileFired: 69 → 48
  - summary.events.projectileGone: 67 → 48
  - summary.events.safeEntered: 1 → 3
  - summary.events.shieldOn: 14 → 12
  - summary.events.skillCast: 14 → 12
  - summary.events.strike: 34 → 32
  - summary.events.telegraph: 92 → 67
  - summary.events.wallShift: 1089 → 1079
- `citadel-story-escort-bot`: 19 trường đổi
  - hashes: 48 mốc → 48 mốc, lệch 48 mốc, đầu tiên mốc 0
  - final: 6fa01c1f → d7242e65
  - summary.events.bossFx: 2 → 5
  - summary.events.enemyAttack: 27 → 10
  - summary.events.enemyDefeated: 20 → 6
  - summary.events.enemyFx: 31 → 15
  - summary.events.enemyHit: 71 → 22
  - summary.events.heroAttack: 78 → 26
  - summary.events.heroBlock: 12 → 2
  - summary.events.heroHurt: 11 → 2
  - summary.events.heroShot: 5 → 1
  - summary.events.heroShotGone: 5 → 1
  - summary.events.heroStep: 361 → 408
  - summary.events.projectileFired: 17 → 11
  - summary.events.projectileGone: 17 → 11
  - summary.events.shieldOn: 10 → 4
  - summary.events.skillCast: 11 → 5
  - summary.events.strike: 41 → 40
  - summary.events.telegraph: 80 → 59

Lý do / story đã duyệt / Ben soát / dòng PD: S4-a Mason (FE-3) · US-M4GEAR-09/10/11/13/14 — bộ sinh Thành Cổ đổi phối quái (nhóm 2–3 cùng 1 loại, thêm Lính Chốt Búa vào bảng trọng số, không đặt quái trong phòng xoay; số lần gọi rng giữ nguyên nên bẫy/rương không đổi chỗ) + hành vi quái mới (Khiên quay chậm 90°/s, búa 2×2, quái lệch nhịp bẫy ≥ 1,0 s PD-422) → quái gặp và đòn khác từ mốc 0; frozen-guard xanh, boss-citadel và 29 kịch bản còn lại y hệt · Ben soát: ✅ 20:55 — baseline.json chỉ đổi 3 id citadel, lock/scenarios 0 diff; sinh màn 25 seed × 10 biến thể độ khó ở Rừng/Mỏ/Đầm/Lâu Đài y hệt bản cũ (`dashAttack` không `canTrigger` = đường cũ); Thành Cổ đặt `groupSize` về [2,4] thì bẫy/rương/vật thể trùng bản cũ cả 10 biến thể → luật mới (nhóm 1 loại, tránh phòng xoay, hộ tống) không gọi thêm rng; khác biệt còn lại do dữ liệu story (nhóm 2–3 rút ít lượt hơn nên vị trí bẫy đổi, sửa câu "bẫy/rương không đổi chỗ"), bảng trọng số thêm Lính Chốt Búa, hành vi quái mới · dòng PD: PD-438

## 2026-12-13 20:36 · golden:update-m4 citadel-gen-mage-bot citadel-gen-guardian-bot

- `citadel-gen-mage-bot`: 14 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 28 mốc, đầu tiên mốc 8
  - final: 769d0478 → e8b59bfd
  - summary.events.enemyAttack: 8 → 10
  - summary.events.enemyDefeated: 17 → 16
  - summary.events.enemyFx: 7 → 11
  - summary.events.heroAttack: 56 → 55
  - summary.events.heroHurt: 5 → 7
  - summary.events.heroShot: 69 → 70
  - summary.events.heroShotGone: 69 → 70
  - summary.events.heroStep: 235 → 234
  - summary.events.projectileFired: 7 → 9
  - summary.events.projectileGone: 7 → 9
  - summary.events.skillCast: 14 → 15
  - summary.events.strike: 16 → 13
- `citadel-gen-guardian-bot`: 13 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 5 mốc, đầu tiên mốc 31
  - final: aa8413a1 → 6b2860d0
  - summary.events.blocked: - → 1
  - summary.events.enemyAttack: 26 → 28
  - summary.events.enemyFx: 30 → 29
  - summary.events.enemyHit: 50 → 52
  - summary.events.heroAttack: 69 → 72
  - summary.events.heroBlock: 6 → 7
  - summary.events.heroHurt: 7 → 6
  - summary.events.heroShot: 3 → 4
  - summary.events.heroStep: 238 → 235
  - summary.events.telegraph: 67 → 70
  - summary.events.wallShift: 1079 → 1081

Lý do / story đã duyệt / Ben soát / dòng PD: S4-a Mason (FE-3) · lần 2 (thay số của mục 20:08 cho 2 kịch bản gen; citadel-story-escort-bot giữ mục 20:08) — sửa Khiên Bánh Răng kẹt (khiên hướng về Bé khi đuổi, húc tại chỗ khi Bé đứng chạm khiên) sau khi bot mage enemyAttacks.test kẹt 15 phút · Ben soát: ✅ 20:55 — lần 2 chỉ đổi hành vi Khiên (quay về Bé khi đuổi, húc tại chỗ khi chạm), mốc lệch đầu 8 / 31 sau khi gặp Khiên; escort-bot giữ mục 20:08 · dòng PD: PD-438

## 2026-12-13 20:51 · golden:update-m4 boss-castle-ranger boss-castle-guardian-hard

- `boss-castle-ranger`: 3 trường đổi
  - hashes: 60 mốc → 60 mốc, lệch 59 mốc, đầu tiên mốc 1
  - final: bcacddb7 → e4ec1a16
  - summary.events.bossFx: 51 → 52
- `boss-castle-guardian-hard`: 3 trường đổi
  - hashes: 60 mốc → 60 mốc, lệch 59 mốc, đầu tiên mốc 1
  - final: 91d836ef → 880b37f6
  - summary.events.bossFx: 65 → 66

Lý do / story đã duyệt / Ben soát / dòng PD: S5-b US-M4CASTLE-16 (nón Hơi Thở giữ 0,8 s, BUG-L7-01: vùng cam còn 0,8 s nên bot né khác → lệch từ mốc 1) + US-M4CASTLE-19 (thanh tẩy: +1 bossFx `pillar_lit` Đèn Trụ cuối thắp); số khung không đổi, frozen không đổi · Ben soát: ✅ 21:05 — baseline.json chỉ đổi đúng 2 id (32 id so theo id), lock + scenarios.ts 0 diff, golden 35/35 + frozen-guard xanh trên code đã gộp; dragon.ts: nón giữ qua `warn(…, lingerMs=800)` → vùng cam ở lại nên bot né khác ngay lần phun đầu (giải thích lệch từ mốc 1), sát thương khi giữ khoá bằng iframes, reset ở `onPhase`/`onReset`; `bossFx` +1 = `pillar_lit` (`onDefeated`), đổi tên `beam` → `breath` không đổi số đếm; không gọi rng mới · dòng PD: PD-446

## 2026-12-13 21:13 · golden:update-m4 citadel-gen-mage-bot citadel-gen-guardian-bot

- `citadel-gen-mage-bot`: 15 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: e8b59bfd → 16a54b49
  - summary.events.blocked: 5 → 7
  - summary.events.bossFx: - → 2
  - summary.events.enemyAttack: 10 → 11
  - summary.events.enemyFx: 11 → 12
  - summary.events.heroHurt: 7 → 6
  - summary.events.heroShot: 70 → 71
  - summary.events.heroShotGone: 70 → 71
  - summary.events.heroStep: 234 → 230
  - summary.events.projectileFired: 9 → 6
  - summary.events.projectileGone: 9 → 6
  - summary.events.skillCast: 15 → 17
  - summary.events.strike: 13 → 14
  - summary.events.telegraph: 27 → 28
- `citadel-gen-guardian-bot`: 23 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: 6b2860d0 → 977af5b
  - summary.events.blocked: 1 → 5
  - summary.events.bossFx: - → 2
  - summary.events.enemyAttack: 28 → 27
  - summary.events.enemyDefeated: 13 → 21
  - summary.events.enemyFx: 29 → 55
  - summary.events.enemyHit: 52 → 83
  - summary.events.heroAttack: 72 → 95
  - summary.events.heroBlock: 7 → 16
  - summary.events.heroHurt: 6 → 7
  - summary.events.heroShot: 4 → 9
  - summary.events.heroShotGone: 3 → 9
  - summary.events.heroStep: 235 → 236
  - summary.events.keyTaken: - → 1
  - summary.events.projectileFired: 48 → 15
  - summary.events.projectileGone: 48 → 15
  - summary.events.safeEntered: 3 → 1
  - summary.events.shieldOn: 12 → 10
  - summary.events.skillCast: 12 → 11
  - summary.events.strike: 32 → 30
  - summary.events.telegraph: 70 → 68
  - summary.events.wallShift: 1081 → 1085

Lý do / story đã duyệt / Ben soát / dòng PD: S4-c US-M4GEAR-06 (AC-06-3, BUG-L5-01): bộ trang trí Thành Cổ mới (đăng ký SAU các bộ cũ, RNG cũ giữ nguyên) đặt hộp + 3 ô băng + công tắc sàn, cửa ngõ cụt có rương → 2 kịch bản gen đổi từ mốc 0 (ô băng/hộp làm đổi chỗ quái thường); `bossFx` +2 = `crate_push` + `plate_open` (bot đẩy hộp, cửa mở). Hợp đồng giữ cổng/hành lang bẫy (GEAR-20/21) không đổi golden (kịch bản không có hợp đồng). Frozen 14 + 19 kịch bản M4 khác (cả citadel-story-escort-bot, boss-citadel-guardian) y hệt; golden 35/35 · Ben soát: ✅ 21:45 — baseline.json chỉ đổi đúng 2 id (32 id so theo id), lock + scenarios.ts 0 diff, golden 35/35 + frozen-guard xanh trên code đã gộp (cùng S3-c Đầm); bộ hộp+băng+công tắc đăng ký cuối cùng trong 4 bộ `gear_citadel` (regions.ts) → rng bộ cũ giữ nguyên, rút rng mới sau cùng; GEAR-20/21 chỉ rẽ nhánh khi bước có `waves`/`trapsOf`/`junction`/`marks`/`extra` (bước cũ gọi `spread(target)` y hệt), Rừng không có bẫy (`QUEST_TRAP` không có deep_forest); contracts `defend_gate|trap_corridor` 6/6, forestQuests đạt · dòng PD: PD-447

## 2026-12-13 21:18 · golden:update-m4 castle-gen-ranger-bot castle-gen-guardian-bot castle-story-escort-bot

- `castle-gen-ranger-bot`: 15 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: bdd2a1c6 → 216fba84
  - summary.events.enemyAttack: 28 → 22
  - summary.events.enemyFx: 35 → 33
  - summary.events.enemyHit: 55 → 49
  - summary.events.heroAttack: 48 → 41
  - summary.events.heroHurt: 4 → 3
  - summary.events.heroShot: 59 → 54
  - summary.events.heroShotGone: 59 → 54
  - summary.events.heroStep: 268 → 289
  - summary.events.keyTaken: 1 → 2
  - summary.events.projectileFired: - → 7
  - summary.events.projectileGone: - → 7
  - summary.events.strike: 13 → 16
  - summary.events.telegraph: 45 → 42
- `castle-gen-guardian-bot`: 15 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: 132aeede → 36dd16f6
  - summary.events.enemyAttack: 39 → 38
  - summary.events.enemyFx: 65 → 66
  - summary.events.heroAttack: 76 → 79
  - summary.events.heroHurt: 10 → 11
  - summary.events.heroShot: 2 → 1
  - summary.events.heroShotGone: 2 → 1
  - summary.events.heroStep: 242 → 235
  - summary.events.projectileFired: - → 13
  - summary.events.projectileGone: - → 12
  - summary.events.shieldOn: 8 → 9
  - summary.events.skillCast: 10 → 11
  - summary.events.strike: 10 → 9
  - summary.events.telegraph: 52 → 49
- `castle-story-escort-bot`: 16 trường đổi
  - hashes: 48 mốc → 48 mốc, lệch 48 mốc, đầu tiên mốc 0
  - final: 9332781d → 610ae8
  - summary.events.enemyAttack: 55 → 40
  - summary.events.enemyFx: 78 → 57
  - summary.events.enemyHit: 83 → 66
  - summary.events.heroAttack: 75 → 55
  - summary.events.heroHurt: 9 → 8
  - summary.events.heroShot: 91 → 76
  - summary.events.heroShotGone: 91 → 76
  - summary.events.heroStep: 361 → 355
  - summary.events.projectileFired: 3 → 19
  - summary.events.projectileGone: 3 → 19
  - summary.events.safeEntered: 2 → 1
  - summary.events.skillCast: 20 → 21
  - summary.events.strike: 17 → 22
  - summary.events.telegraph: 83 → 68

Lý do / story đã duyệt / Ben soát / dòng PD: S5-a/S5-c (US-M4CASTLE-09/10/14, 03/20) — Lâu Đài thêm Long Vuốt Thép `long_vuot` vào bảng quái (bộ sinh), Long Phun đổi tia → cầu trăng `moon_orb` (đạn bay chậm), Khó ban ngày rồng nhanh hơn/vồ xa hơn (chỉ Khó, Trung bình không đổi); frozen 14 kịch bản + mine/swamp/citadel/boss y hệt (golden.test 32/35 trước khi tạo lại, chỉ 3 castle đỏ) · Ben soát: ✅ 22:23 — baseline.json sau gộp chỉ khác integrate đúng 3 id castle (= nhánh Sven), lock + scenarios 0 diff, golden 35/35 + frozen-guard xanh trên code đã gộp (cùng bot hộ tống 38fb53e của Hank); `enemies/castle.ts` không gọi rng mới, Khó ban ngày chỉ khi `hardLevel`; `cipher` (dùng chung Mỏ/Thành Cổ/Lâu Đài) + `sunmoon.ts` không đổi golden vùng khác (golden không có hợp đồng) · dòng PD: PD-451

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.13 | 2026-12-13 | Gộp B10 S5-a+c: điền "Ben soát" + PD-451 cho mục castle ×3 | Ben (TL-1) |
| v1.12 | 2026-12-13 | Gộp B9b fix/m4-knight-sweep: mục boss-citadel-guardian (BUG-L6-01) điền "Ben soát", dòng PD dùng PD-410 sẵn có | Ben (TL-1) |
| v1.11 | 2026-12-13 | Gộp B8 S4-b+c: điền "Ben soát" + PD-447 cho mục citadel-gen ×2 | Ben (TL-1) |
| v1.10 | 2026-12-13 | Gộp B7 S3-c: điền "Ben soát" + PD-439 cho mục Đầm ×3 (20:48) | Ben (TL-1) |
| v1.10 (nhánh S4-bc) | 2026-12-13 | S4-c: tạo lại citadel-gen-mage-bot, citadel-gen-guardian-bot (hộp trên băng chuyền GEAR-06) | Mason (FE-3) |
| v1.10 (nhánh S5-ac) | 2026-12-13 | Mục S5-a/S5-c castle-gen-ranger/guardian-bot + castle-story-escort-bot (Long Vuốt Thép, cầu trăng Long Phun, Khó ban ngày; CASTLE-09/10/14) | Sven (FE-4) |
| v1.09 | 2026-12-13 | Gộp S5-b: điền "Ben soát" + PD-446 cho mục boss-castle (20:51) | Ben (TL-1) |
| v1.08 | 2026-12-13 | Mục S5-b boss-castle-ranger + boss-castle-guardian-hard (nón hơi thở giữ 0,8 s, Đèn Trụ thắp; CASTLE-16/19) | Sven (FE-4) |
| v1.07 | 2026-12-13 | Gộp S4-a: điền "Ben soát" + PD-438 cho 2 mục citadel (20:08, 20:36) | Ben (TL-1) |
| v1.06 | 2026-12-13 | + mục citadel ×3 rồi ×2 lần 2 (S4-a quái Thành Cổ GEAR-09/10/11/13/14) | Mason (FE-3) |
| v1.05 | 2026-12-13 | Gộp S3-b: điền "Ben soát" + PD-437 cho mục boss-swamp-mage | Ben (TL-1) |
| v1.04 | 2026-12-13 | Mục S3-b boss-swamp-mage (cầu tiếp theo tự nối, SWAMP-18) | Sven (FE-4) |
| v1.03 | 2026-12-13 | Gộp S4-d: điền "Ben soát" + PD-436 cho mục citadel | Ben (TL-1) |
| v1.02 | 2026-12-13 | + mục citadel ×3 (GEAR-08 `wallShift`) | Will (FE-1) |
| v1.01 | 2026-12-13 | Điền "Ben soát" + PD-435 cho mục S3-a | Ben (TL-1) |
| v1.00 | 2026-12-13 | Mục đầu: golden:update-m4 3 kịch bản Đầm (S3-a) | Mason (FE-3) |
## 2026-12-13 20:48 · golden:update-m4 swamp-gen-ranger-bot swamp-gen-guardian-bot swamp-story-anchor-bot

- `swamp-gen-ranger-bot`: 16 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: 2c8a6a0a → 71ee7f79
  - summary.events.blocked: - → 2
  - summary.events.bossFx: 3 → 6
  - summary.events.enemyAttack: 21 → 26
  - summary.events.enemyDefeated: 17 → 16
  - summary.events.enemyFx: 58 → 75
  - summary.events.enemyHit: 38 → 35
  - summary.events.heroAttack: 31 → 29
  - summary.events.heroShot: 43 → 42
  - summary.events.heroShotGone: 43 → 41
  - summary.events.heroStep: 291 → 294
  - summary.events.projectileFired: 7 → 10
  - summary.events.projectileGone: 7 → 9
  - summary.events.strike: 8 → 9
  - summary.events.telegraph: 31 → 37
- `swamp-gen-guardian-bot`: 17 trường đổi
  - hashes: 36 mốc → 36 mốc, lệch 36 mốc, đầu tiên mốc 0
  - final: b18208ad → fbc83696
  - summary.events.blocked: - → 3
  - summary.events.bossFx: 3 → 4
  - summary.events.enemyAttack: 18 → 15
  - summary.events.enemyFx: 50 → 37
  - summary.events.enemyHit: 31 → 29
  - summary.events.heroAttack: 38 → 30
  - summary.events.heroBlock: 3 → 6
  - summary.events.heroHurt: 3 → 2
  - summary.events.heroShot: 3 → 5
  - summary.events.heroShotGone: 3 → 5
  - summary.events.heroStep: 261 → 269
  - summary.events.shieldOn: 6 → 5
  - summary.events.skillCast: 6 → 5
  - summary.events.strike: 9 → 10
  - summary.events.telegraph: 27 → 25
- `swamp-story-anchor-bot`: 10 trường đổi
  - hashes: 48 mốc → 48 mốc, lệch 48 mốc, đầu tiên mốc 0
  - final: 561cc3fc → 5a144f28
  - summary.events.bossFx: 3 → 7
  - summary.events.enemyAttack: 38 → 40
  - summary.events.enemyFx: 134 → 137
  - summary.events.enemyHit: 59 → 62
  - summary.events.heroAttack: 48 → 53
  - summary.events.heroShot: 63 → 68
  - summary.events.heroShotGone: 63 → 68
  - summary.events.telegraph: 56 → 58

Lý do / story đã duyệt / Ben soát / dòng PD: S3-c (Hank) US-M4SWAMP-04/07/22 — bộ sinh Đầm thêm mạng đèn mở cầu ánh sáng (ô hố `bgap` ở lối vào ngõ có rương), cửa van `vgate` + 2 cần gạt, nên bố cục khác từ mốc 0 (thêm ô chắn/vật, quái đặt lại vì ô `used` đổi); bộ trang trí cũ giữ RNG. Hộ tống/dấu giả không ảnh hưởng (golden không có hợp đồng). Frozen nguyên bit. Ben soát: ✅ 21:05 — baseline.json chỉ đổi 3 id Đầm, lock/scenarios 0 diff; phần thêm nằm trong decorator `mist_swamp` (Rừng/Mỏ/Thành Cổ/Lâu Đài không đổi, golden 29 kịch bản còn lại y hệt); hộ tống/dấu giả là mẫu hợp đồng dùng chung 5 vùng (giữ chung theo PD-445), golden không có hợp đồng. B7 21:20: bản sửa bot 018c606 không đổi baseline so với e86c997 (golden 35/35 chạy lại) · dòng PD: PD-439 (Hank ghi PD-438, đổi số khi gộp)

## 2026-12-13 21:49 · golden:update-m4 boss-citadel-guardian

- `boss-citadel-guardian`: 4 trường đổi
  - hashes: 60 mốc → 60 mốc, lệch 58 mốc, đầu tiên mốc 2
  - final: d2e0a0a4 → 8019ab78
  - summary.events.exitReached: 519 → 437
  - summary.events.heroStep: 252 → 242

Lý do / story đã duyệt / Ben soát / dòng PD: BUG-L6-01 (Mason FE-3, TC-M4GEAR-16-1) — chỉ đổi mốc báo đòn Chém Quét của Hiệp Sĩ Máy 900 → 1000 ms theo PD-410 (mọi đòn boss báo ≥ 1,0 s); boss chém muộn hơn 100 ms nên chuỗi khung lệch từ mốc 2. Không đổi bố cục/quái/kịch bản nào khác; frozen nguyên bit · Ben soát: ✅ 22:03 — baseline.json chỉ id boss-citadel-guardian đổi (32 id so theo id), lock + scenarios 0 diff, knight.ts chỉ đổi sàn 800 → 1000 ms · dòng PD: PD-410 (đã có, không cần dòng mới)

