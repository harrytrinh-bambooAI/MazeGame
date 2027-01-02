# K586-REVIEW · Soát độc lập code Sát Thủ trước khi gộp (S96-16 đợt 1)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben (TL-1) · thẻ K-251231-586 · gốc `origin/release/0.9.6` @ 8b103188 · nhánh soát `feat/sat-thu-096-int` @ 7d597463 (Justin: sim Hank + chiêu Justin + art Dom), `feat/sat-thu-096-hud` @ 38bf16e8 (Charlie), `feat/sat-thu-096-tree` @ 172ce812 (Will) · đối chiếu `Docs/tech/TECH-SAT-THU-096.md` v1.01, `Docs/product/US-096-SAT-THU.md` v1.06

Cách soát: chỉ đọc `git diff origin/release/0.9.6...<nhánh>`, không chạy build / test (theo brief). Số dòng theo tệp ở đầu nhánh `int` (hoặc nhánh ghi rõ). Không sửa code.

## Kết luận
**Đạt có điều kiện.** Đường cũ (golden, tất định, co-op với máy cũ) giữ đúng thiết kế. Phần Sát Thủ còn 3 lỗi High phải sửa ở K-585 trước khi QC chạy TC: cast chiêu không phá ẩn, Nhát Sau Lưng khi không có quái vẫn lướt và trừ mana, và nút VŨ KHÍ của cây Sát Thủ không có tác dụng.
Tổng hợp: **3 High · 10 Medium · 7 Low.**

## Điều kiện để Đạt
1. Sửa H1, H2, H3.
2. M1 đến M10: sửa ở K-585, hoặc ghi vào backlog kèm dòng PD nếu PO chấp nhận để sau.
3. Sau khi gộp: chạy `npx vitest run src/sim/golden` 35/35 và `node tools/check-boundaries.mjs`. Theo §4 TECH, `git diff --stat src/sim/golden` phải bằng 0 (xem L6).

## Tiêu chí 1–3 (tóm tắt)
| Tiêu chí | Kết quả |
|---|---|
| 1. Đúng spec, luật ẩn | ❌ Bắn phá ẩn ngay lúc bắn: đúng. Bóng không phá ẩn và không đòn hiểm: đúng (cờ `shadow`). Lệch: cast chiêu không phá ẩn (H1); đòn tới sau qua `hitEnemy` vẫn phá ẩn và vẫn tính đòn hiểm (M1, M2) |
| 2. Golden, tất định | ✅ `src/sim` không thêm `Math.random` / `Date.now` (git grep: 0 dòng). Không thêm lượt `rng` trên đường cũ: `backstabFor` trả 1 khi `backstabMul ≤ 0`; `elementMul` trả 1 khi cờ tắt; `anyStealth`, `veil`, `shadowJobs` rỗng với nghề cũ; `pickTarget` giữ `pool.length === 1` đứng đầu. Chưa có `assassinGuard.test.ts` (L5) |
| 3. Co-op với máy cũ | ✅ có điều kiện. `cls2` trong `hello.f`, không đổi `PROTOCOL_VERSION`. `st` / `ls` chỉ ghi khi bật; máy cũ bỏ qua khoá lạ; thêm `WEAPONS` ở cuối mảng nên chỉ số cũ giữ nguyên. Còn hở ở sảnh: thiếu 🔒 (M6) và chưa chặn khi host là máy cũ (M7) |

## Lỗi
| Mã | Mức | Tệp:dòng | Lý do | Gợi ý |
|---|---|---|---|---|
| H1 | High | `src/sim/world.ts:1084` (`tryCast`) · `src/sim/skills.ts:338` (`shadow`) | AC-096-2-3 và TECH §8.5 (ii): cast chiêu gây sát thương phải đặt `stealthUntil = 0` ngay ở tick cast. Mã chỉ phá ẩn khi chiêu **trúng** quái (`hitEnemy`). Nên cast trượt vẫn giữ ẩn; cast Bóng Đánh Theo hoặc Phân Thân Bóng không bao giờ phá ẩn (spec ghi rõ là phải phá); Bão Dao / Lốc Dao phá ẩn muộn, ở đợt đầu trúng quái, và đợt đó được ×2,5 | Tại chỗ `release` trong `tryCast`: nếu `behavior !== 'stealth'` và chiêu có sát thương (`damageMul` / `burstMul` / `throwCount` > 0, hoặc `behavior === 'shadow'`) thì gọi `breakStealth(h)` **sau** `release`. Màn Đêm (không sát thương) không phá ẩn. Thêm test AC-096-2-3: cast trượt và cast `shadow` |
| H2 | High | `src/sim/skills.ts:225` (`dash` + `behindPlan`) | AC-096-4-3: không có quái trong tầm thì **không cast, không trừ mana, không bắt đầu hồi chiêu**. Mã trả `null` rồi lướt thẳng theo hướng nhìn như dash thường. Lúc này mana và hồi chiêu đã bị trừ ở `tryCast` | Kiểm trước ở `tryCast` (trước khi trừ mana) bằng chính `behindPlan` khi `params.behind > 0`; không có quái thì bỏ lần bấm. `behindPlan` chỉ đọc, không rút `rng` |
| H3 | High | tree: `src/content/data/talents.json:2101/2153/2228` (`vk1/vk2/vk3.weapon` = `sword` / `bow` / `hammer`) · `src/domain/character/talents.ts:173` | `talentEffectsOf` chỉ cộng nút VŨ KHÍ khi `b.weapon === weapon`. Sát Thủ cầm `dagger` / `shuriken` / `claw` (TECH §8.1), nên 6 nút vk1–vk3 không bao giờ có tác dụng. Lỗi này cũng làm AC-096-10-11 (lệch 3 build ≤ 12 %) đo sai | Đổi `weapon` của 3 nhánh thành `dagger` / `shuriken` / `claw`; đổi khoá `ASSASSIN_WEAPON` (`src/ui/talentModel.ts:157`, tree) theo. Thêm test: Sát Thủ cầm `dagger` có `basicMul` +0,09 |
| M1 | Med | `src/sim/world.ts:1819` (`hitEnemy`) · `src/sim/boss/base.ts` (`takeHit`) | TECH §8.5: **không** phá ẩn trong `hitEnemy` / `updateStrikes` / cập nhật đạn. Mã phá ẩn ở `hitEnemy` cho mọi đòn không có cờ `shadow`. Ví dụ: đạn bắn **trước** khi cast Hóa Bóng, trúng sau khi cast, sẽ làm hết ẩn. Đòn pet (`src/sim/pet.ts:85`, `seat = ownerSeat`) cũng làm hết ẩn của chủ | Sau khi có H1 thì bỏ `breakStealth` ở `hitEnemy` và `takeHit`. Chỉ phá ẩn ở 3 chỗ theo TECH: đánh thường / bắn, cast, bị trúng |
| M2 | Med | `src/sim/world.ts:1816` · `boss/base.ts` (`takeHit`) | TECH §8.3: `backstabMul` chỉ áp cho đòn ra từ thân Sát Thủ, **không** áp trong `updateStrikes`. Mã tính đòn hiểm cho mọi strike không có cờ `shadow`: xé vùng của Móng Vuốt (`:1454`), vùng cuối Nhát Sau Lưng c (`skills.ts:279`), các đợt Bão Dao / Lốc Dao. Góc đòn hiểm lại đo từ chỗ bé đang đứng, không phải tâm vùng. Đòn pet cũng ×2,5 khi chủ đang ẩn | Cho strike thường mang `noBackstab` (hoặc mặc định không đòn hiểm trong `updateStrikes`); pet truyền cờ tương tự |
| M3 | Med | `src/sim/world.ts:1247` (đạn trúng boss) | Đạn bắn lúc đang ẩn có `p.stealthed`, nhưng nhánh boss không truyền cờ này vào `takeHit`. Vì ẩn đã hết ngay lúc bắn, nên phi tiêu bắn lúc ẩn trúng boss chỉ ×2,5 khi đúng góc sau lưng. Lệch AC-096-5-2 và 5-6 | Thêm tham số `stealthed` cho `takeHit`, rồi truyền vào `backstabFor(seat, this, stealthed)` |
| M4 | Med | `src/sim/world.ts` (`backstabFor`) · `src/sim/skills.ts` (`behindPlan`) | AC-096-4-1 và TECH §8.5 (1): quái **có mục tiêu** thì `f = dirTo(e.pos, mục tiêu)`. Mã luôn dùng `e.facing`, mà `facing` chỉ đổi khi quái đi hoặc ra đòn. Nên khi quái đứng (bị choáng, đang đẩy lùi) mà mục tiêu chạy vòng, góc 120° tính sai | Tính `f` đúng như TECH: `e.aggro && targetSeat ≥ 0 && time < targetUntil` và bé còn trong `targetPool` thì lấy `dirTo`, còn lại lấy `facing`. Chỉ đọc, không gọi `targetOf` |
| M5 | Med | `src/content/data/classKit.json` (10 chiêu `kit_assassin_*`) | AC-096-6-5: 10/10 chiêu phải có `element` (Ám / Gió). Dữ liệu có **0** chiêu có `element` (quét JSON). Vì vậy cờ `elements` bật cũng không khắc chế được gì, `elementMul` chỉ chạy trong test | Thêm `"element": "Ám"` / `"Gió"` theo `line`. Viết id cho khớp `combat.elements.cycle`: set ghi `"am"` còn vòng ghi `"Ám"`, xem L4 |
| M6 | Med | `src/ui/lobby.tsx:624` | AC-096-11-5 và 11-6: thiếu `cls2` thì sảnh phải hiện 🔒 trên ghế Sát Thủ và lời nhắc cập nhật ≤ 12 từ. Mã chỉ `return null` (không bắt đầu, không báo gì). Điểm (b) của Jarvis: 🔒 sảnh **có** trong US, chưa làm | Hiện 🔒 + 🔄 theo mẫu `partyInvite.tsx`; e2e `lan_party` với một máy giả tắt `cls2` |
| M7 | Med | `src/ui/lobby.tsx:624` (chỉ host chạy) | TECH §5, ca 1: host 0.9.5, khách là Sát Thủ. `cls2ForParty` chỉ chạy trên host, mà host cũ không có hàm này. Hiện chỉ dựa vào zod của host cũ từ chối `weapon: "dagger"` trong `sum` | Khách có `cls2`, nghề `assassin`: nếu host thiếu cờ `cls2` trong `members[].f` thì khách tự khoá (không gửi sẵn sàng) và hiện 🔒. Cần e2e host cũ (`lc-rel0710`) + khách mới |
| M8 | Med | `src/sim/skills.ts` (`dash` `repeat`) | AC-096-8-11: Lướt Liên Hoàn qua **tối đa 3 quái**, quái thứ 4 không bị lướt qua. Mã gộp `repeat × tiles` thành một lần lướt thẳng, trúng mọi quái trên đường, không có trần 3 | Đếm `struck.size` và dừng lướt khi đủ `maxTargets` (thêm vào dữ liệu chiêu, không ghi cứng trong mã) |
| M9 | Med | tree: nút `loi1.1` `jumps`, `loi1.f0` `radius`, `loi1.f1` `dur`, `loi2.1` `cdr`, `loi2.2` `burstMul` · `vk2.2` `range`, `vk2.3` `jumps`, `vk3.1` `radius` | Nhánh `loi1` / `loi2` không có `laneId` (PD-648) và không có nút lớn mang `skillId`, nên `lanes.ts` không đọc, `applyAuxMinor` cũng không đọc: 5 nút trơ. `talentEffectsOf` có trả `range` / `jumps` / `radius`, nhưng `kitCombat` / `characterGear` chỉ đọc crit / hpRegen / basicMul / chỉ số, nên 3 nút này vẫn trơ sau khi sửa H3. Điểm (c): `loi1.1` nhỏ, `Bóng Lâu` `dur` 1000 khớp chữ US, nhưng không có đường nào đọc. `shadow` đọc `count` / `durationMs`, không đọc `jumps` / `dur` | Nối vào `kitSkillsFor` của Sát Thủ: `loi1.1` → `count` +1 cho `shadow` (theo TECH §7.3, không phải `jumps`), `loi1.f1` → `durationMs` +1000. Hoặc PO ghi PD "nút trơ ở 0.9.6". Viết test cho từng nút |
| M10 | Med | toàn nhánh (không có tệp bot) | AC-096-11-11: bot dùng Hóa Bóng ≥ 1 lần mỗi ván, bench `BENCH=1` chạy xong. Điểm (b): bot dùng stealth **có** trong US, nhưng không nhánh nào sửa bot | Giao thẻ riêng (S96-15 cần bot này để đo), hoặc PO dời AC sang 0.9.7 |
| L1 | Low | tree: `talents.json:2156` `vk2.1` Tiêu Nhanh | Điểm (c): US ghi "tốc độ phi tiêu +5 %", dữ liệu là `cdr` 0,05 (giảm hồi chiêu). Đây là giả định của Will, đổi ý nghĩa nút | Celine / Mia chốt một dòng PD: giữ `cdr`, hoặc thêm khoá `projectileSpeed` (khi đó phải nối thêm, tính là việc mới) |
| L2 | Low | `src/sim/world.ts:1024–1028` | Phi Tiêu: **mọi** phi tiêu của lần bắn lúc ẩn đều ×2,5 (gán lại `stealthUntil = hid`). Song Đoản Đao chỉ nhát đầu ×2,5. AC-096-5-2 ghi "đòn đầu tiên trúng" | Celine chốt cách hiểu; nếu chỉ nhát đầu thì bỏ dòng gán lại |
| L3 | Low | `src/sim/netSnapshot.ts:222` | `stealthUntil` hết hạn tự nhiên không về 0, còn `veilUntil` không bao giờ về 0, nên `st` gửi mãi sau lần ẩn đầu tiên. TECH G7 ghi "chỉ khi > time". Không lệch sim (máy khách so với `time`) | Ghi `st` khi `max(stealthUntil, veilUntil) > w.time` |
| L4 | Low | `src/content/data/sets.json:67` (`element: "am"`) với `combat.json` `cycle: ["Gió", …, "Ám", …]` | Cùng một hệ mà hai kiểu id (`am` và `Ám`). Sau khi làm M5 sẽ dễ khớp nhầm | Thống nhất một kiểu, nên dùng id ASCII `am` / `gio` như `line`, rồi đổi `cycle` theo |
| L5 | Low | `src/sim` (không có `assassinGuard.test.ts`) | TECH G1/G2: chạy mọi kịch bản golden và kiểm mỗi tick `anyStealth === false`, `stealthUntil === veilUntil === 0`, số lượt `rng` bằng nhau. `assassinSim.test.ts` có đếm `rng` nhưng không chạy trên các kịch bản golden | Thêm test này. Rẻ, và giữ đường nóng `pickTarget` |
| L6 | Low | `src/sim/golden/scenarios.ts`, `src/sim/balance.test.ts`, `tools/bench-engine.test.ts` (`assassin: 'sword'`) | Chỉ đổi kiểu (`Record`), không đổi bit golden. Nhưng cổng §4 TECH yêu cầu `git diff --stat src/sim/golden` = 0, và vẫn là chỗ giả định `sword` | Đổi kiểu bảng sang `Partial<Record<…>>` hoặc dùng `'dagger'`; báo trong PR là chỉ đổi kiểu |
| L7 | Low | hud: `src/game/view/ActorView.ts` (vòng 3000 ms ghi cứng) · `src/game/scenes/HudScene.ts` (`querySelectorAll('.tb-top')` và gán `cssText` mỗi khung) · `src/sim/skills.ts:185,277` (`spreadDeg: 12`, `fx 'arrow'` ghi cứng) | Số ghi cứng trong mã, trái AC-096-7-4 (số nằm trong dữ liệu). HUD đọc DOM mỗi khung hình | Đọc `durationMs` của chiêu, đọc `spreadDeg` từ params; chỉ tính lại vị trí 🌙 khi kích thước màn đổi |

## Điểm Jarvis nhờ xét
| Điểm | Kết luận |
|---|---|
| (a) Ám ×0,8 lên Sinh Vật | **Có trong spec**: AC-096-6-3 và PD-641 (Sinh Vật khắc Ám). `elementMul` đúng chiều: Ám → Sét ×1,25, Ám → Sinh Vật ×0,8. Không phải tính năng thêm. Hở dữ liệu: M5 |
| (b) Bot dùng stealth, 🔒 sảnh | **Cả hai có trong US**: AC-096-11-11 (bot) và AC-096-11-5 / 11-6 (🔒). Cả hai chưa làm: M10, M6. Không phải tính năng thêm |
| (c) Giả định cây của Will | Tiêu Nhanh → `cdr`: lệch chữ US (L1). Bóng Lâu `dur` 1000: khớp US nhưng trơ (M9). `loi1.1` nhỏ: đúng loại nút, nhưng khoá `jumps` trơ, nên dùng `count` (M9). Nặng hơn cả là H3 |
| (d) `cls2Only` trong `pickTemplate` (`src/domain/items/items.ts:185`) | **Chấp nhận**, không phải tính năng thêm. Đây là cách thực hiện TECH G6 và AC-096-9-7 (bộ Bóng Đêm Sao không rơi cho 3 nghề cũ). Không có nó thì 9 món giáp (ai cũng mặc được) lọt vào bảng rơi của nghề cũ và đổi phân bố loot. Chỉ còn chuỗi `'assassin'` ghi cứng, nên đọc theo `classAffinity` của set |
| (e) Q-Ben-2, Q-Ben-5 | **Giữ mặc định, đúng.** `combat.stealth.bossPriorityMul 0,5`, `backstabArcDeg 120` có trong `combat.json` và trong default của schema. `combat.elements.cycle` khai đủ 5 hệ |

## Chỗ Sát Thủ còn giả định sword / bow / hammer hoặc thiếu nghề (để đối chiếu K-585)
| Tệp:dòng (nhánh) | Hiện trạng | Cần |
|---|---|---|
| `src/content/data/talents.json:2101/2153/2228` (tree) | `vk1/2/3.weapon` = `sword` / `bow` / `hammer` | `dagger` / `shuriken` / `claw` (H3) |
| `src/ui/talentModel.ts:157` (tree) | `ASSASSIN_WEAPON` khoá theo `sword` / `bow` / `hammer` | khoá theo 3 loại mới |
| `src/game/scenes/MazeScene.ts:1682` (hud, tree) | fallback `assassin: 'sword'` | giữ bản của int: `'dagger'` (dễ chọn nhầm khi gộp) |
| `src/party/summary.ts:19` (hud, tree) | `FALLBACK_WEAPON` chưa có `assassin` | giữ bản của int: có `dagger` |
| `src/game/view/skillProg.ts:6` (hud, tree) | `KIT_FX_RE` chưa có `assassin` / `am` | giữ bản của int |
| `src/domain/commands/characterCommands.ts:97` `STARTER_KIT` (int) | không có `assassin`: Sát Thủ mới tạo không có vũ khí khởi đầu, chạy bằng fallback | thêm món khởi đầu `dagger` (nếu chưa có mẫu thì hỏi Celine) |
| `src/domain/story/milestone.ts:11` `VARIANT` (int) | thiếu `assassin` → biến thể quà mốc là `undefined` | `assassin: 'attack'` (khớp `itemization.defaultVariant`) |
| `src/game/view/partyMarks.ts:16,21`, `src/ui/teamCard.tsx:10`, `src/ui/race.tsx:13`, `src/app/skillPopupApi.ts:51`, `src/render3d/run.ts:32-33`, `src/render3d/models.ts:109` (int) | màu / glyph / tên theo nghề, thiếu `assassin` | AC-096-11-10: 0 chỗ rơi về nghề mặc định. Thêm màu `#4B3B8F`, glyph 🌙 |
| `src/ui/screens.tsx` (int) | ảnh đầu Sát Thủ tạm dùng của Xạ thủ (có ghi chú) | thẻ của Dom |
| `src/sim/golden/scenarios.ts`, `balance.test.ts`, `tools/bench-engine.test.ts` (int) | `assassin: 'sword'` | L6 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Tạo mới: soát 3 nhánh Sát Thủ (int, hud, tree) so với TECH v1.01 và US v1.06; 3 High, 10 Medium, 7 Low; kết luận Đạt có điều kiện | (Tech Lead) Ben (TL-1) |
