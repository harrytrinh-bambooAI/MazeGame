# K532 · Báo cáo khác biệt golden (trần quái một mình, PD-634)
Phiên bản: v1.02 · 2026-12-30 · (Dev FE) Hank (FE-2); mục Ben soát: (Tech Lead) Ben (TL-1), K-251230-532 · thẻ K-251230-532 · sprint 0.9.5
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

Lý do / story đã duyệt / Ben soát / dòng PD: story US-K531 v1.00 đã duyệt (Mia, TẠM) · PD-634 · Ben soát: xem mục dưới (OK sau sửa L1, soát lại 30/12).

## Ben soát
Kết luận: **CHƯA OK, 1 lỗi phải sửa (L1)**; phần hành vi và golden đạt. Soát trên 50e10aca, worktree tách, probe tạm đã xoá.

| # | Điểm soát | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Trần chỉ áp một mình, Đầm/Thành; nhóm, Mỏ, NN, Rừng, Làng không đổi | Đạt | Probe so `resolveLevel` với `soloEnemyCap = {}` trong bộ nhớ (= hành vi 0.9.4): Rừng/Mỏ/NN 1000/1000 seed trùng JSON cả màn; nhóm n=2,3 × 100 seed × 5 vùng: 0 khác. Làng không đi qua `gen:` |
| 2 | Màn dưới trần giữ từng bit | Đạt | Đầm 746/746, Thành 799/799 seed dưới trần trùng JSON cả màn (không chỉ `spawns`); hàng `partyScale[1]` mọi hệ số 1, `corridorWidthMin` 1 ⇒ không lệch rng; vượt trần: max sau = 45 / 55 |
| 3 | Golden chỉ c2; 70→55; 16 trường | Đạt | Tự đếm: c2 70 → 55 (c1 45, s1 34, s2 17 không đổi, trùng JSON). Diff `baseline.json` 1 khối duy nhất nằm trong khoá `citadel-gen-guardian-bot`. 16 trường (36 hash + final + 14 sự kiện) khớp bảng trên; hướng hợp lý: ít quái ⇒ enemyDefeated/Hit/Attack, heroAttack, projectile giảm, heroStep tăng |
| 4 | Fail-loud khi data sai | **Lỗi L1** | Xem dưới |
| 5 | Gate | Đạt | golden 35/35 + bitparity 3/3 + soloCap 7/7 = 45/45; `tsc --noEmit` exit 0; `check-boundaries` OK |

**L1 (Medium, phải sửa trước merge):** khoá vùng trong `combat.soloEnemyCap` không được đối chiếu với `regions`. Gõ sai (`mist_swam`) thì `content.combat.soloEnemyCap[region.id]` trả `undefined` ⇒ lặng lẽ không trần, không lỗi nào. Mọi dữ liệu theo vùng khác đều được kiểm ở `src/content/index.ts` (mapSkins :342, talentQuests :352, coopQuests :358, NPC :371). Sửa: thêm 1 dòng cùng mẫu, ví dụ `for (const r of Object.keys(combat.soloEnemyCap)) if (!regionById.has(r)) errors.push('soloEnemyCap: vùng ' + r + ' không tồn tại');` + 1 ca test data sai → lỗi. Test `soloCap` hiện chỉ khoá đúng giá trị hôm nay, không chặn lần sửa data sau.

Ghi nhận, không phải lỗi: quái canh nhiệm vụ / quái thêm theo độ khó đặt trước hoặc sau trần nên màn có nhiệm vụ vẫn có thể vượt trần (US-K531 mục Rủi ro đã chấp nhận). Phòng nhóm chỉ 1 ghế nhận trần một mình (đúng nghĩa "một mình"). `quick:` (4×4 ô) không đi qua trần, số quái nhỏ hơn trần nhiều.

Bước tiếp: Hank sửa L1 → Ben soát lại diff L1 (không cần chạy lại golden nếu không đổi `src/sim`).

## Ben soát lại L1 + K-534 (v1.02)
Kết luận: **OK, không lỗi**. L1 đã đóng. Soát `e3812782..c2cf5a0b` (597d142e L1, c2cf5a0b K-534) trên worktree tách.

| # | Điểm soát | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Phạm vi diff | Đạt | 4 tệp: `src/content/index.ts` +2, `content.test.ts` +7, `soloCap.test.ts` +6/−1, `CHANGELOG.md` +2; không đụng `src/sim` ngoài test, không đụng golden |
| 2 | Đúng mẫu có sẵn | Đạt | `index.ts:343` (`combat.soloEnemyCap`), `:344` (`quests.templates[].regions`) cùng mẫu `:342` mapSkins: `regionById.has` → `errors.push`, gom và ném `ContentError` ở `:405`. `combat` (:247), `quests` (:324) parse trước, `regionById` (:280) có trước; `soloEnemyCap` mặc định `{}` nên không lỗi khi trống. Không có kiểm `templates` trùng ở chỗ khác |
| 3 | Test chặn data sai | Đạt | `mist_swam` → `ContentError` + `/soloEnemyCap: vùng mist_swam không tồn tại/`; `forrest` → `ContentError` + `/vùng forrest không tồn tại/`; data thật vẫn tải xanh (mọi test content) |
| 4 | Gate | Đạt | `vitest run golden.test.ts + src/content + soloCap.test.ts`: 12 tệp, 131/131 (gồm golden 35 kịch bản + 3 ca nhóm, soloCap 8 ca); `tsc --noEmit` exit 0; `check-boundaries` OK |

## Lịch sử
- v1.02 · 2026-12-30 · +mục Ben soát lại: L1 (597d142e) và K-534 (c2cf5a0b) OK, gate 131/131, tsc 0, boundaries OK · (Tech Lead) Ben
- v1.01 · 2026-12-30 · +mục Ben soát: hành vi/golden đạt, 1 lỗi L1 fail-loud khoá vùng soloEnemyCap · (Tech Lead) Ben
- v1.00 · 2026-12-30 · tạo báo cáo K532 · Hank
