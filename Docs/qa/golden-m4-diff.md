Phiên bản: v1.06 · 2026-12-13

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

## 2026-12-13 20:51 · golden:update-m4 boss-castle-ranger boss-castle-guardian-hard

- `boss-castle-ranger`: 3 trường đổi
  - hashes: 60 mốc → 60 mốc, lệch 59 mốc, đầu tiên mốc 1
  - final: bcacddb7 → e4ec1a16
  - summary.events.bossFx: 51 → 52
- `boss-castle-guardian-hard`: 3 trường đổi
  - hashes: 60 mốc → 60 mốc, lệch 59 mốc, đầu tiên mốc 1
  - final: 91d836ef → 880b37f6
  - summary.events.bossFx: 65 → 66

Lý do / story đã duyệt / Ben soát / dòng PD: S5-b US-M4CASTLE-16 (nón Hơi Thở giữ 0,8 s, BUG-L7-01: vùng cam còn 0,8 s nên bot né khác → lệch từ mốc 1) + US-M4CASTLE-19 (thanh tẩy: +1 bossFx `pillar_lit` Đèn Trụ cuối thắp); số khung không đổi, frozen không đổi · Ben soát: _(chờ)_ · PD: _(chờ)_

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.06 | 2026-12-13 | Mục S5-b boss-castle-ranger + boss-castle-guardian-hard (nón hơi thở giữ 0,8 s, Đèn Trụ thắp; CASTLE-16/19) | Sven (FE-4) |
| v1.05 | 2026-12-13 | Gộp S3-b: điền "Ben soát" + PD-437 cho mục boss-swamp-mage | Ben (TL-1) |
| v1.04 | 2026-12-13 | Mục S3-b boss-swamp-mage (cầu tiếp theo tự nối, SWAMP-18) | Sven (FE-4) |
| v1.03 | 2026-12-13 | Gộp S4-d: điền "Ben soát" + PD-436 cho mục citadel | Ben (TL-1) |
| v1.02 | 2026-12-13 | + mục citadel ×3 (GEAR-08 `wallShift`) | Will (FE-1) |
| v1.01 | 2026-12-13 | Điền "Ben soát" + PD-435 cho mục S3-a | Ben (TL-1) |
| v1.00 | 2026-12-13 | Mục đầu: golden:update-m4 3 kịch bản Đầm (S3-a) | Mason (FE-3) |
