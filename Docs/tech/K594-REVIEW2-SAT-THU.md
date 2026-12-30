# K594-REVIEW2 · Soát vòng 2 phần sửa Sát Thủ sau K586 (S96-16 vòng 2)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben (TL-1) · thẻ K-251231-594 · nhánh soát `origin/feat/sat-thu-096` · diff `8f8499b9..02cf2e00` (Charlie 924c6114, Justin dbcfac9a / 96c217e7 / 02cf2e00) + phần gộp `8f8499b9` (K-585) · đối chiếu `Docs/tech/K586-REVIEW-SAT-THU.md` v1.00

Cách soát: chỉ đọc `git diff` / `git show`, không build, không chạy test (theo brief). Số dòng theo tệp ở `02cf2e00`. Không sửa code.

## Kết luận
**Không đạt** cho tới khi sửa N1, rồi **Đạt có điều kiện**. Các mục K586 được giao (H1–H3, M1–M3, M5, M9, L5) đã đóng, trừ M9 đóng một phần. Có 1 lỗi mới mức High do K-592 (96c217e7): nút giảm hồi chiêu / hồi mana của cây Trấn Phái bị **cộng hai lần**, ảnh hưởng cả Hộ vệ và Pháp sư (chơi thật, không phải golden).
Tổng hợp mục mới: **1 High · 1 Medium · 2 Low.**

## Điều kiện để Đạt
1. Sửa N1: hoàn tác 96c217e7 (`git revert`, không sửa chồng). Thay test của K-592 bằng test đi qua đường thật: `characterGear` + `applyGear` + `applyKit`, kiểm `cdMul` giảm đúng 0,06 (không phải 0,12).
2. N2: sửa, hoặc PO ghi một dòng PD "loi2.2 áp cho Phân Thân Bóng ở 0.9.6".
3. Sau khi sửa: `npx vitest run src/sim/golden` 35/35, `node tools/check-boundaries.mjs` sạch, `git diff --stat src/sim/golden` = 0.

## Bảng mục
| Mã | Mức | Trạng thái | Tệp:dòng (@02cf2e00) | Ghi chú |
|---|---|---|---|---|
| H1 | High | Đóng | `src/sim/world.ts:1122` | `tryCast` phá ẩn ngay tick cast khi chiêu có `damageMul` / `burstMul` / `throwCount` > 0 hoặc là `shadow`. `stealth` (Hóa Bóng) và Màn Đêm không phá. Cast trượt cũng phá |
| H2 | High | Đóng | `src/sim/world.ts:1111` | Kiểm `behindPlan` trước khi trừ mana và đặt hồi chiêu. Không có quái thì `return` (không lướt, không mất mana). `behindPlan` chỉ đọc |
| H3 | High | Đóng | `src/content/data/talents.json` (`vk1/vk2/vk3.weapon` = `dagger` / `shuriken` / `claw`) · `src/domain/character/talents.ts:173` | Nút VŨ KHÍ được tính khi cầm đúng loại |
| M1 | Med | Đóng | `world.ts:1701–1730` (strike `shadow: true`) · `src/sim/pet.ts:85` · `src/sim/boss/base.ts:399` | `hitEnemy` và `takeHit` không còn phá ẩn. Chỉ còn 4 chỗ: cast (`:1122`), bắn (`:1182`), đánh thường (`:1473`), bị trúng (`:2148`) |
| M2 | Med | Đóng | `world.ts:1834` · `updateStrikes` mods `shadow: true` · pet `shadow: true` | Strike và pet không tính đòn hiểm. Nhát 2, 3 của Song Đoản Đao cũng không (`swordHit(h, false)`, `:1011`) |
| M3 | Med | Đóng | `world.ts:1265` → `boss/base.ts:392` | Đạn trúng boss truyền `p.stealthed` vào `takeHit` → `backstabFor(seat, this, stealthed)` |
| M5 | Med | Đóng | `src/content/data/classKit.json` | 30/30 chiêu `kit_assassin_*` (10 gốc + 20 theo vũ khí) có `element` `am` / `gio`. `combat.json` `cycle` đổi sang id ASCII (L4 cũng đóng) |
| M9 | Med | Đóng một phần | `src/domain/character/classKit.ts:274–284` (`lineFx`) · `talents.ts:173` | Nhánh Dòng không Lối nay được `talentEffectsOf` đọc. `loi1.1` `jumps` → `count` +1, `loi1.f1` `dur` → `durationMs` +1000: có tác dụng. Còn hở: `loi1.f0` `radius` chỉ có tác dụng khi chiêu `shadow` đã có `radius` > 0 (dagger `am_50` không có, shuriken `radius 0`). `loi2.1` / `loi2.2`: xem N2, N3. `vk2.2` / `vk3.1` có tác dụng qua `weaponFx` (`classKit.ts:263–269`) |
| L1 | Low | Đóng | `talents.json` `vk2.1` `projSpeed` · `world.ts:1042` · `weaponFx:269` | Tiêu Nhanh tăng tốc đạn đánh thường và chiêu phi tiêu ×1,05, đúng chữ US |
| L2 | Low | Mở (chờ PD) | `src/sim/world.ts:1041` | Song Đoản Đao: chỉ nhát đầu là đòn hiểm. Phi Tiêu: vẫn gán lại `h.stealthUntil = hid` cho phi tiêu thứ 2, nên **mọi** phi tiêu của lần bắn lúc ẩn đều ×2,5. Hai vũ khí đang hiểu AC-096-5-2 khác nhau. Celine / Mia chốt một dòng PD |
| L3 | Low | Đóng | `src/sim/netSnapshot.ts:222` | Chỉ ghi `st` khi `stealthUntil` hoặc `veilUntil` > `time` |
| L4 | Low | Đóng | `combat.json` `elements.cycle` | Một kiểu id ASCII |
| L5 | Low | Đóng | `src/sim/assassinGuard.test.ts` | Chạy mọi kịch bản golden, kiểm mỗi tick không ẩn, `backstabMul` 0, `shadowJobs` rỗng. Phần so `rng` chỉ so hai lần chạy cùng mã (luôn bằng). Golden 35/35 đã khoá bit nên chấp nhận |
| L7 | Low | Đóng | `src/game/view/ActorView.ts` (`stealthMax`) · `HudScene.ts` (`markAnchor`, cache theo kích thước màn) · `skills.ts:185,279` (`spreadDeg` từ params) | |
| M4 | Med | Đóng | `world.ts:692–705` (`lookDirOf`) · `skills.ts:206` | Quái có mục tiêu nhìn về mục tiêu. Chỉ đọc, không `rng`, không gọi `targetOf`. `backstabFor` thoát sớm khi `backstabMul ≤ 0` nên nghề cũ không chạy tới |
| M6 / M7 | Med | Đóng | `src/ui/lobby.tsx` · `src/party/summary.ts:118` (`cls2HostLock`) | Xem câu (e) |
| M10 | Med | Đóng (theo test) | `src/sim/botAssassin.test.ts` | Bot không có nhánh riêng cho stealth; test khẳng định bot cast Hóa Bóng ≥ 1 lần mỗi ván qua đường cast chung. Chưa chạy (theo brief) |
| L6 | Low | Mở (ngoài phạm vi vòng này) | `src/sim/golden/scenarios.ts:15` · `balance.test.ts:13` · `tools/bench-engine.test.ts:20` | Vẫn `assassin: 'sword'`. Không đổi bit. Ghi lại để không quên |
| **N1** | **High** | **Mới** | `src/domain/character/classKit.ts:62–63` (96c217e7) · `src/domain/items/equipment.ts:214` · `src/sim/hero.ts:173–174` | Nút `cdr` / `manaRegen` của Trấn Phái đã có tác dụng từ K-535 (97d77244) qua đường đồ: `equipmentBonuses` gọi `addExtra('cdr' / 'manaRegen', tal[k])` → `characterGear` → `applyGear` → `gearCdr`. K-592 cộng thêm lần nữa ở `kitCombat` → `kitCdr`. Hero tính `cdMul = 1 − min(cap, kitCdr + gearCdr)` nên **cộng hai lần**. Hộ vệ `vk1.2` 6 % thành 12 %; Pháp sư `vk1.2` và `ht1.1` hồi mana +0,5 thành +1,0 mỗi nút (phần `kitCombat` không bị kẹp `manaRegenCap`); Pháp sư `ht1.2` 3 % thành 6 %; Sát Thủ `vk1.2` và `loi2.1` cũng gấp đôi. Test K-592 chỉ gọi `kitCombat` + `applyKit`, không qua `applyGear`, nên không thấy. Không đụng golden (xem câu b) | `git revert 96c217e7`. Test mới qua `characterGear` + `applyGear` + `applyKit` |
| **N2** | **Med** | **Mới** | `talents.json` `loi2.2` (Lối Nhát, "💥 nhát lớn mạnh hơn") · `classKit.ts:278,283` | `burstMul` chỉ áp cho chiêu `shadow` (Phân Thân Bóng), không áp cho Nhát Sau Lưng / Lướt (`dash`) của nhánh Nhát. Với shuriken / claw `am_50` có `burstMul 0` nên nút trơ | Nối vào `dash` theo dữ liệu, hoặc PD chấp nhận |
| **N3** | **Low** | **Mới** | `talents.json` `loi2.1` ("⏱ lướt sang quái kế nhanh hơn") | Là `cdr` toàn cục 3 % cho cả 3 ô chiêu, không riêng lướt. Có tác dụng thật (qua đường đồ). Chữ nút và hiệu ứng lệch nhau | PD: giữ `cdr` toàn cục và sửa chữ nút, hoặc làm khoá riêng cho `dash` (việc mới) |
| **N4** | **Low** | **Mới** | `tests/e2e/assassin_int.spec.ts:43` | Ngưỡng 2,0 đúng toán nhưng không phân biệt ×2,5 với ×2,0–2,2. Xem câu (d) | Thêm `expect(w.backstabFor(0, back)).toBe(2.5)` trong cùng `evaluate` |

## Câu Jarvis hỏi
| Câu | Trả lời |
|---|---|
| (a) Mục K586 còn mở / sửa sai | Mở: M9 (một phần), L2 (chờ PD), L6 (ngoài phạm vi). Sửa sai: K-592 làm sinh lỗi mới N1. Còn lại đóng đúng |
| (b) vk1.2 Hộ vệ / Pháp sư có đổi golden hay sim nghề cũ? | **Golden: không.** `src/sim/golden/scenarios.ts` dùng `skillsFor` + `referenceHeroStats` / `referenceHeroGear`, không gọi `kitCombat` / `talentEffectsOf` (git grep: 0 dòng trong `src/sim/golden`); nhân vật golden không có cờ cây; `talentEffectsOf` trả `{}` khi không có cờ. n=1 golden giữ bit. **Chơi thật: có**, và là lỗi: số gấp đôi (N1). Trước K-592 nút đã có tác dụng đúng 1 lần qua đường đồ, nên tiền đề "nút trơ do ghi đè" của K-592 sai |
| (c) `loi2.1` (`cdr`, nhánh Lối) có tác dụng thật? | **Có.** `talentEffectsOf` (`talents.ts:173`) đọc nhánh `dir L` không `laneId` → `tal.cdr` 0,03 → `equipment.ts:214` → `gearCdr`. Sau K-592 bị nhân đôi thành 0,06 (N1). Nhưng là giảm hồi chiêu toàn cục, không riêng "lướt sang quái kế" (N3) |
| (d) Ngưỡng 2,0 có che lỗi đòn hiểm ×2,5? | **Không che lỗi bật / tắt.** Dao động mỗi đòn `0,9 + rng × 0,2` ∈ [0,9; 1,1), `noCrit`, `defense 0`, không hệ: có đòn hiểm thì tỉ lệ ≥ 2,5 × 0,9 / 1,1 ≈ 2,045 > 2,0; không có đòn hiểm thì ≤ 1,1 / 0,9 ≈ 1,22. Nhưng nếu số trong dữ liệu sai thành ~2,0–2,2 thì vẫn lọt; số đúng 2,5 được khoá chính xác ở test sim (`assassinK590.test.ts:67,74` `toBe(2.5)`). Gợi ý N4 |
| (e) `cls2HostLock` có hỏng ca host mới + khách mới? | **Không.** `summary.ts:118`: mình là host hoặc chưa vào phòng → `false`; host chưa hello (chưa có `hero`) → `false`; host có `cls2` trong `f` → `false`. `f` của host đến khách qua `hello` (`room.ts:179`). Test relay giả `cls2HostLock.test.ts:48` phủ đúng ca này. Chỉ khoá khi host đã hello mà thiếu cờ (host 0.9.5). `swapFrom` chỉ tính khi `cls2Locked`, nên ca mới–mới không đổi nhân vật, không toast |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Tạo mới: soát vòng 2 diff `8f8499b9..02cf2e00` và phần gộp `8f8499b9`; K586 H1–H3, M1–M5, M6/M7, M10, L1, L3–L5, L7 đóng; M9 một phần; L2, L6 mở; mới 1 High (N1 cộng hai lần cdr / manaRegen), 1 Med, 2 Low; kết luận Không đạt tới khi sửa N1 | (Tech Lead) Ben (TL-1) |
