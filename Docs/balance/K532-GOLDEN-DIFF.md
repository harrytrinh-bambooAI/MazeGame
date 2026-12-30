# K532 · Báo cáo khác biệt golden (trần quái một mình, PD-634)
Phiên bản: v1.00 · 2026-12-30 · (Dev FE) Hank (FE-2) · thẻ K-251230-532 · sprint 0.9.5
Nguồn: `Docs/product/US-K531-CAP-SOLO.md` v1.00 (Mia); `Docs/balance/ROOT-K531.md` v1.00 (Ben); công cụ `npm run golden:update-m4 -- citadel-gen-guardian-bot` (PD-418). Nền: `origin/release/0.9.4` a666cc0a.

## Thay đổi code
- `combat.json`: `soloEnemyCap { mist_swamp: 45, gear_citadel: 55 }` (+ schema `soloEnemyCap`, mặc định rỗng).
- `resolveLevel.ts`: chơi một mình + vùng có khoá → `party` = hàng `partyScale[1]` với `enemyCapLevel` = trần; `generate.ts` không đổi, dùng đúng đường trần nhóm (`rng.fork('cap')`).

## Golden
Chạy `golden.test.ts` sau khi đổi code: 34/35 xanh, đỏ duy nhất `citadel-gen-guardian-bot`. 15 kịch bản Rừng/Làng/lõi và 17 kịch bản M4 còn lại: giữ từng bit. `git diff --stat src/sim/golden` chỉ có `baseline.json` (chỉ khoá c2 đổi); khoá frozen không đổi.

| Kịch bản | Số quái trước → sau | Vì sao |
|---|---|---|
| `citadel-gen-guardian-bot` (gen:gear_citadel:c2, Hộ vệ, 5400 tick) | 70 → 55 (theo ROOT-K531; seed c2 vượt trần Thành 55) | 15 quái thường bị bỏ bằng `rng.fork('cap')` |

Trường đổi (16): hashes 36/36 mốc lệch, đầu tiên mốc 0 · final 977af5b → 569040b · events: blocked 5→7 · enemyAttack 27→24 · enemyDefeated 21→16 · enemyFx 55→47 · enemyHit 83→66 · heroAttack 95→77 · heroBlock 16→45 · heroHurt 7→6 · heroStep 236→248 · projectileFired 15→9 · projectileGone 15→9 · shieldOn 10→11 · strike 30→34 · wallShift 1085→1089.

## Kiểm
- `src/sim/soloCap.test.ts` (mới, 7 ca): 200 seed/vùng; Đầm ≤45, Thành ≤55; seed không vượt trần giữ nguyên spawns; Rừng/Mỏ/Nhật Nguyệt 200 seed giống hệt; nhóm 2 người không bị đè.
- Affected: soloCap + partyScale + partyScaleTable + `src/content` 125/125; tsc 0; boundaries OK.
- Probe sim `kidlos` (hạ / cách dừng / giây game; số quái 45 Đầm, 55 Thành):

| Seed | Hộ vệ | Xạ thủ | Pháp sư |
|---|---|---|---|
| Đầm s3 | 6 exit 673 | 5 exit 533 | 7 exit 616 |
| Đầm s40 | 3 exit 496 | 2 exit 408 | 6 exit 598 |
| Đầm s90 | 5 exit 601 | 4 exit 466 | 6 exit 563 |
| Thành s2 | 6 exit 823 | 0 exit 431 | 5 exit 662 |
| Thành s5 | 4 exit 613 | 0 exit 405 | 4 exit 581 |
| Thành s137 | 5 exit 767 | 0 exit 406 | 2 exit 559 |

Kẹt (8 hạ): 0/18; cao nhất 7 hạ (Đầm s3 Pháp sư, sát biên). Chromium chưa đo (Helen).

Lý do / story đã duyệt / Ben soát / dòng PD: story US-K531 v1.00 đã duyệt (Mia, TẠM) · PD-634 · Ben soát: chờ.

## Lịch sử
- v1.00 · 2026-12-30 · tạo báo cáo K532 · Hank
