# TECH-DUOC-SI-097 · Kế hoạch kỹ thuật nghề Dược Sĩ (0.9.7)
Phiên bản: v1.01 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-649 (S97-02)

Nguồn: mã `origin/release/0.9.7` = tag `v0.9.6` @ 49a957c2 (đọc 31/12 13:40; mọi `tệp:dòng` dưới đây theo commit này); `Docs/product/SPRINT-097.md` v1.00 (§2, §3, §4 S97-02 / 12..18 / 24); `PO-DECISIONS.md` v1.75 (PD-656..660); `GAMEPLAY-NEXT-PLAN.md` (3.3 Dược Sĩ chi tiết, 0B.1 vũ khí, 0B.2 bảng 10 chiêu, cây ~dòng 515); `TRAN-PHAI-ASCENDANCY.md` v1.07 (cây Dược Sĩ 13 nút, dòng 316–328); `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.04 (dòng 124–138, 270, 283, 424: kế hoạch cũ và 3 số cũ); `Docs/tech/TECH-SAT-THU-096.md` v1.01 (mẫu); `.claude/DECISIONS.md` K-592/594/623 (bài học H1, cộng hai lần, pet). Tất cả trên `docs/us-093` @ 97f8bc9a.
Chỉ là kế hoạch, chưa sửa mã. Không thêm tính năng ngoài SPRINT-097 / PD-657. Số cân bằng không đặt ở đây (thuộc S97-03 Kane, S97-23 Helen); chỗ nào cần số ghi "[số S97-03]". Giáp Cỗ Máy + T4 chỉ ghi phần ảnh hưởng tới Dược Sĩ (mục 8); kế hoạch đầy đủ là S97-08.

## 0. Khác gì so với kế hoạch cũ (GAMEPLAY-NEXT-TECH v1.03)
| Điểm | Kế hoạch cũ | Mã 0.9.6 (49a957c2) | Hệ quả cho 0.9.7 |
|---|---|---|---|
| Cờ | dùng chung `cls2` | `CLS2_FLAG = 'cls2'` chỉ cho Sát Thủ (`src/net/protocol.ts:29`), cổng ở `src/party/summary.ts:109` | Cờ riêng **`cls3`** (mục 5) |
| Bản lưu | `saveVersion 3` | `SAVE_VERSION = 4` (`src/domain/records.ts:7`), bước 3→4 rỗng (`src/storage/saveBundle.ts:73-75`) | Lên **5**, bước 4→5 rỗng (mục 5) |
| Vũ khí | "dùng lại `wand` bình ném" | Khoá nghề món đồ đi theo loại vũ khí (TECH-SAT-THU §8.1); enum đóng ở `schemas.ts:15`, `sim/hero.ts:11`, `net/protocol.ts:62` | Như Sát Thủ: **3 loại mới** (mục 1, S97-12) |
| Buff có hạn | "chưa có, thêm `Hero.buff`" | Đã có khung vật bổ trợ K-393: `Hero.buffUntil` (`hero.ts:131`), `buffOn()` (`hero.ts:266`), áp ở 4 chỗ (mục 2) | **Không** thêm khung mới; buff Dược Sĩ đi **đúng các chỗ K-393 đang đi** + 1 chỗ phòng thủ (mục 2) |
| Hệ Độc dược | "thêm hàng trong `combat.elements`" | `combat.json` đã có `cycle: [gio, doc, sinhvat, am, set]` | Độc dược **đã có** trong vòng; Y dược ngoài vòng = ×1 sẵn (`world.ts:1804-1814`). S97-14 nhỏ lại |
| Nút DÒNG không động cơ (PD-658) | — | `talentEffectsOf` có nhánh "Dòng không Lối" (`domain/character/talents.ts:173`, PD-648) | Xác nhận: nút DÒNG có hiệu lực mà không cần động cơ; nhưng ánh xạ `jumps` đang cứng cho `shadow` (`classKit.ts:287-289`) → phải thêm ánh xạ cho chiêu độc (S97-17) |
| Chỗ trống cờ `hello.f` | — | `f` tối đa **8** mục (`protocol.ts:175`), đang gửi tối đa 7 (`session.ts:475`: mid vlg soc coop cls2 eng p6) | `cls3` lấp **chỗ cuối cùng** (rủi ro R5) |

## 1. Tệp phải đụng theo thẻ
| Thẻ | Tệp | Ghi chú |
|---|---|---|
| **S97-12** Nền `cls3` | `src/content/schemas.ts` (`ClassId :12` thêm `alchemist`; `WeaponType :15`; bảng bắt đủ khoá `:628`, `:630`, `:793`; `cls2Only :605` → thêm cờ tương tự cho mẫu Dược Sĩ); `content/data/classes.json`, `classKit.json`, `itemization.json`, `recipes.json`, `combat.json` (3 mục vũ khí); `src/sim/hero.ts:11-12` (`HeroWeapon`, `RANGED_WEAPONS`); `src/net/protocol.ts:62` (`SeatBase.weapon`), thêm `CLS3_FLAG`; `src/net/session.ts:475`; `src/app/App.ts:256` (cờ `?cls3`); `src/domain/records.ts:7`, `src/storage/saveBundle.ts:73`; `src/ui/screens.tsx:38,624`; `src/domain/character/packReveal.ts:20`; `src/game/view/ActorView.ts:99` (`HERO_CLIPS: Record<HeroWeapon>`); `src/party/link.ts:673` (danh sách vũ khí cận chiến cứng); `src/sim/golden/scenarios.ts:15` (**1 dòng kiểu dữ liệu**, mục 4) | 4 chỗ `Record<ClassId/HeroWeapon>` tsc bắt đủ. 10 tệp có chữ `'assassin'` cứng (lệnh rà mục 7) phải soát từng tệp |
| **S97-13** Sim độc + buff | `src/sim/enemy.ts` (trường độc trên `Enemy`, chậm do độc ở `:272`); `src/sim/world.ts` (vòng nhịp độc, cờ `anyPoison`, 2 chỗ nhân sát thương `:1837`, buff phòng thủ ở `:2132`, tốc độ `:1071`); `src/sim/boss/base.ts:401`; `src/sim/hero.ts` (hạn buff Dược Sĩ); `src/sim/skills.ts` (behavior `potion`; tham số độc trên `power_shot` / `slow_zone` / `rain`); `src/party/link.ts:674-691` (dự đoán bước đi); `src/sim/bot.ts` | Mục 2, 3. Thêm hành vi chỉ khi có độc / buff đang chạy |
| **S97-14** Hệ | `classKit.json` (`element: "doc"` / `"yduoc"` trên chiêu); `src/sim/world.ts:1817-1819` (`elementGearMul` đang cứng `'am'`) | Chỉ sửa `:1819` nếu S97-03 có thưởng bộ "+% hệ" cho Dược Sĩ |
| **S97-15** Chiêu, vũ khí, bộ đồ | `classKit.json` (10 chiêu + 30 ô `weaponSkills`); `items.json`, `sets.json`, `setTiers.json` (2 bộ × 13 mẫu, PD-657); `skillFx.json` | 30 test (1/ô) trong `src/sim/classKitAlchemist.test.ts` |
| **S97-16** UI / bot | `src/game/scenes/HudScene.ts`, `MazeScene.ts`, `src/game/view/*` (icon buff trên đầu bạn, dấu độc / 💤 trên quái), `src/sim/bot.ts` | Không sửa sim ngoài `bot.ts` |
| **S97-17** Cây 13 nút | `talents.json` (`classId: "alchemist"`, id nút `tal_alchemist_*` như bài K521 L1), `src/ui/talentRingLayout.ts:11`, `src/domain/character/classKit.ts:281-289` (ánh xạ `jumps` / `stack` / `range` cho chiêu độc) | Nhánh DÒNG **không** có `laneId` (PD-658) |
| **S97-18** Co-op | `src/sim/netSnapshot.ts:189-225` (hero), `:228-240` (quái), `:316-318`, `:635-645` (đọc); `src/party/summary.ts:106-117` (`cls3ForParty`, `cls3HostLock`); `src/ui/lobby.tsx:299-320, 536-538, 637, 798-801` | Không đổi `PROTOCOL_VERSION` (mục 5) |

## 2. Bảng mọi đường sát thương / buff / hồi máu Dược Sĩ đi qua (bài học H1, K-623)
Luật chung, áp mọi dòng:
- **L1 (H1):** buff phòng thủ **không** nhân vào `mul`. Ở `damageHero`, cờ đỡ đòn tính từ `mul < 1` (`world.ts:2123`), sau đó mới `mul *= h.kitDmgTaken` (`:2124`). Nhân buff vào `mul` trước dòng `:2123` sẽ biến mọi đòn thành "đỡ" như lỗi H1. Buff phòng thủ đi vào `def` của `mitigate` ở `:2132`.
- **L2 (K-592/594, không cộng hai lần):** buff **không** sửa chỉ số gốc (`h.atk`, `h.def`, `h.speed`), vì `applyKit` (`hero.ts:198`) gọi lại `applyGear` (`hero.ts:175`) và MazeScene gọi lại cả hai khi đổi đồ / lên cấp (`MazeScene.ts:1690-1694, 1808-1809`). Buff là **hạn thời gian** (`until`) đọc tại chỗ dùng, giống `buffUntil` của K-393.
- **L3 (trùng buff):** hai bình cùng loại lên một bé thì **lấy hạn xa hơn, không cộng hệ số** (như K-393 "nhặt lại = làm mới", `buffs.ts:21`). Phước Vô Tận có lớp và trần là ngoại lệ duy nhất, trần theo [số S97-03].
- **L4 (pet):** đòn pet đi `hitEnemy` với `noKit: true` (`pet.ts:85`) nhưng **vẫn ăn** buff `damage` K-393 vì dòng `:1837` chỉ chặn `engine`. Buff sát thương Dược Sĩ phải chặn **cả `noKit`**: `!mods?.engine && !mods?.noKit`. Pet không đánh boss (`pet.ts:76` chỉ tìm trong `w.enemies`) và không có máu (không nhận buff phòng thủ).
- **L5 (một mình):** n = 1 thì bình buff rơi dưới chân, áp lên chính bé (PLAN 3.3). Cùng một hàm chọn người nhận, không có nhánh riêng cho n = 1.

| # | Đường | Chỗ trong mã | Buff sát thương (+20 % [TẠM]) | Buff tốc độ (+25 % [TẠM]) | Buff phòng thủ (+25 % [TẠM]) | Ghi chú / test |
|---|---|---|---|---|---|---|
| D1 | Đánh thường cận chiến lên quái | `world.ts:1455` → `hitEnemy :1821` | nhân ở `:1837-1838` (cùng chỗ K-393) | — | — | test đường thật |
| D2 | Đạn đánh thường / đạn chiêu lên quái (gồm Bình Ném, Ống Phun) | `world.ts:1251` (trúng), `:1291` (nổ vùng) → `hitEnemy` | như D1 | — | — | bình nổ vùng = `aoeDamage :1291` |
| D3 | Strike / mưa / vùng (Vạc, Mưa Thuốc, Dịch Bùng Phát) lên quái | `world.ts:1712`, `skills.ts:139,153,260,279,307`, `world.ts:1959` → `hitEnemy` | như D1 | — | — | |
| D4 | Đòn lên **boss** (mọi đường) | `boss/base.ts:394` `takeHit`; người gọi: `world.ts:1266` (đạn), `:1468` (cận chiến), `:1727` (strike), `skills.ts:160` (slam), `:273` (dash), `:313` (slow_zone) | nhân ở `base.ts:401` (cùng chỗ K-393), **một lần** | — | — | 6 người gọi đều đã nhân `kitDmgMul` (K-624 M1). Test: mỗi người gọi 1 ca, sát thương có buff / không buff = ×1,2 ± làm tròn |
| D5 | Đòn pet | `pet.ts:85` (`noKit`) | **không** (L4) | — | — | test: sát thương pet bằng nhau khi chủ có / không buff |
| D6 | Đòn cỗ máy (Lối nghề cũ) | `engines/index.ts:101` (`engine: true`) | **không** (như K-393) | — | — | Dược Sĩ không có Lối (PD-658) |
| D7 | Nhịp độc lên quái | vòng độc mới (mục 3) → `hitEnemy(..., { seat, engine: true })` | tính **một lần lúc bám**, nhịp sau không nhân lại | — | — | `engine: true` = không rút `rng`, không kích móc cỗ máy (`world.ts:125`) |
| D8 | Nhịp độc lên boss | chưa có đường; US-097 G5 / AC-097-2-4: boss **nhận** sát thương độc (có trần AC-097-2-7), **không** chậm, **không** 💤 | tính một lần lúc bám (như D7). Nhịp gọi `takeHit(w, dmg, seat, true)` (`shadow = true`: không đòn hiểm) **và** thêm tham số tuỳ chọn bỏ nhân buff ở `base.ts:401` cho nhịp độc, nếu không sẽ nhân hai lần | — | — | Test: nhịp độc lên boss bằng nhau khi bật / tắt buff sau lúc bám; trần theo AC-097-2-7 |
| D9 | Bé chạy (host) | `world.ts:1071` | — | nhân cạnh `buffOn('speed')` | — | |
| D10 | Bé chạy (máy khách tự đoán) | `party/link.ts:674-691` | — | **phải** nhân cùng hệ số (bài NET-LAG-02) | — | Hiện `:691` **thiếu** cả buff tốc độ K-393 (lỗi có sẵn, R4) |
| D11 | Quái / đạn / bẫy đánh bé | `damageHero world.ts:2087`; người gọi: `enemy.ts:371`, `enemies/shared.ts:39`, `enemies/castle.ts:129`, `world.ts:2893` (đạn quái), `:2932` (bẫy), `mechanisms/hazard.ts:94` | — | — | `mitigate(atk, h.def × (1 + buffDef))` ở `:2132`, **sau** `blocked` (`:2123`) | Test bắt buộc: Hộ vệ cầm khiên + buff giáp, đòn từ sau lưng → `heroHurt` + bị đẩy, **không** `heroBlock` |
| D12 | Boss đánh bé | `boss/pattern.ts:131,150,167,183`, `crab.ts:156,173,206`, `dragon.ts:140,274,282,297,313`, `mushroom.ts:199,216`, `mossBear.ts:125,151,162`, `knight.ts:190,213,225`, `partyPatterns.ts:58`, `echoTrials.ts:189` → `damageHero` | — | — | như D11; **sàn** `floorDmg` (`:2126-2131`) và trần (`:2152`, `:2154`) đứng **ngoài** `mitigate` nên buff giáp không giảm sàn boss live | AC phải nói rõ (Q-Ben-2) |
| D13 | Đòn chí tử boss | `world.ts:2091-2092` → `lethalHit :2023` | — | — | **không** (bỏ qua mọi giáp, đúng luật) | |
| D14 | Hồi máu nhẹ (Bình Giáp nhỏ "hồi nhẹ", Phước Hồng `loi1.f1`) | `skillHeal world.ts:1902`; mẫu hồi đội `skills.ts:51-53` (`ignoreLock`) | — | — | — | Không hồi tức thì mạnh (PLAN 3.3); khoá 1 s `:1903` |
| D15 | Hồi máu theo giây | `world.ts:976` (`hpRegenPct`, nút `ht1.3`) | — | — | — | Đi qua `applyKit`, không qua buff |

## 3. Độc bám quái (S97-13)
- Trường trên `Enemy` (mặc định 0, nghề cũ luôn 0): `poisonUntil`, `poisonNextAt`, `poisonDmg` (sát thương mỗi nhịp đã chốt lúc bám, D7), `poisonStacks`, `poisonSeat` (ghi công).
- Nhịp **500 ms** (SPRINT §2). Vòng nhịp đặt **trước** vòng quái ngủ ở `world.ts:899` (quái chưa aggro vẫn bị trừ máu), và chỉ chạy khi `this.anyPoison` (cờ đếm như `anyStealth`, `world.ts:284, 591-592`). Không có Dược Sĩ thì vòng không chạy, không rút `rng`.
- Chậm: nhân thêm hệ số chậm của độc ở `enemy.ts:272` **chỉ khi** `poisonUntil > time` (nhánh `if`, không nhân ×1 trên đường cũ, bài v1.03 dòng 136). 💤 là dấu vẽ; nếu AC muốn 💤 là choáng thật thì dùng `stunEnemy` có sẵn (`world.ts:1895`) → Q-Ben-3.
- Nhảy (Độc Truyền Nhiễm, nút Độc Nảy `jumps`), lớp (Độc Tích, nút Độc Chồng), nổ khi đủ lớp (Dịch Bùng Phát): tham số tuỳ chọn trên `power_shot` / `slow_zone` / `rain` (`skills.ts:69, 291, 324`); tham số vắng → đường cũ y nguyên (mẫu G4 của Sát Thủ). Số nhịp, lớp, trần: [số S97-03].
- Behavior mới duy nhất: **`potion`** (ném bình buff: chọn bạn trong bán kính điểm rơi, L5). Mọi chiêu Độc dùng behavior có sẵn + tham số độc. Đăng ký bằng `registerSkill` (`skills.ts`), chỉ thêm vào Map.

## 4. Golden (n = 1 giống từng bit, golden diff = 0)
Lệnh cổng mọi commit Pha B: `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts` (32 kịch bản `scenarios.ts` + frozen-guard + nhóm PD-418, và bitparity 3/3) **và** `git diff --stat src/sim/golden` = **0 dòng**, ngoại lệ duy nhất: `src/sim/golden/scenarios.ts:15` thêm khoá `alchemist` vào hằng `WEAPON` (kiểu `Record` theo `ClassId`, tsc đòi; không đổi kịch bản nào, không đổi `baseline*.json`). Không chạy `GOLDEN_UPDATE_M4`.

| # | Chỗ có nguy cơ đổi golden | Cách tránh | Test kiểm |
|---|---|---|---|
| G1 | Vòng nhịp độc trong `step` | chỉ chạy khi `anyPoison`; không rút `rng` | `alchemistGuard.test.ts`: chạy mọi kịch bản golden, mỗi tick `anyPoison === false`, mọi quái `poisonUntil === 0`; số lần gọi `rng` bằng nhau trước / sau |
| G2 | Chậm do độc `enemy.ts:272` | nhánh `if (e.poisonUntil > w.time)`, không nhân ×1 | như G1 |
| G3 | Buff sát thương `world.ts:1837`, `base.ts:401` | nhánh `if` theo hạn buff, không nhân ×1 | như G1 + hạn buff Dược Sĩ = 0 mỗi tick |
| G4 | Buff giáp `world.ts:2132`, tốc độ `:1071` | như G3 | như G3 |
| G5 | Tham số độc trên behavior cũ | vắng → đường cũ | test cũ `classKitRun`, `skills` xanh |
| G6 | Dữ liệu mới (`classes`, `classKit`, `items`, `sets`, `talents`) | golden dựng chỉ số bằng `referenceHeroStats`, không đọc `items/sets`; **không** thêm kịch bản Dược Sĩ | golden xanh; ngoài golden: `vitest related` các tệp loot / shop (mẫu đồ có cờ kiểu `cls2Only`, `schemas.ts:605`) |
| G7 | `stateKey` (`scenarios.ts:187-205`) | **không** thêm trường độc / buff vào `stateKey` | `git diff --stat src/sim/golden` |
| G8 | Snapshot | khoá mới chỉ ghi khi còn hạn (mục 5) | `party6.test.ts`, `netSnapshot` cũ xanh |

## 5. Cờ, bản lưu, giao thức: chốt
| Hạng mục | Chốt | Lý do (mã) |
|---|---|---|
| Tên cờ | **`cls3`** (URL `?cls3`, `hello.f` `'cls3'`, hằng `CLS3_FLAG`) | Cùng kiểu `cls2` (`App.ts:255-256`, `protocol.ts:29`), dài 4 ≤ 8 ký tự (`protocol.ts:175`). Xác nhận PD-656 |
| `SAVE_VERSION` | **4 → 5**, bước 4→5 rỗng | Máy 0.9.6 nhập bản xuất có `classId: "alchemist"` sẽ trượt enum `ClassId` (`records.ts:54`); lên 5 thì máy cũ báo rõ "hãy cập nhật game" (`saveBundle.ts:117`) thay vì lỗi zod. Hệ quả như Sát Thủ (R3) |
| `PROTOCOL_VERSION` | **Không tăng** (giữ 6, P6 giữ 7) | Mẫu `eng` / `coop` / `cls2` (`protocol.ts:13, 25-29`): chỉ thêm cờ. Máy 0.9.6 làm host gặp `potion` sẽ ném "Hành vi kỹ năng chưa đăng ký"; `SeatBase.weapon` là enum đóng (`protocol.ts:62`) nên máy cũ từ chối tin. Cả hai chặn từ sảnh bằng `cls3` |
| Luật phòng | Phòng có ghế Dược Sĩ chỉ bắt đầu khi **mọi** máy có `cls3`; thiếu → 🔒🔄 trên ghế | Chép `cls2ForParty` / `cls2HostLock` (`summary.ts:106-117`), không gộp hai cờ |
| Snapshot | Hero: khoá `ab` = [hạn sát thương, hạn tốc độ, hạn giáp, lớp Phước] chỉ khi còn hạn; hết hạn gửi 0 một lần (mẫu `st` `netSnapshot.ts:222, 317`). Quái: khoá **`pz`** = [lớp, hạn] chỉ khi `poisonUntil > time` (mẫu `ls` `:241`) | Máy cũ bỏ qua khoá lạ. Ngân sách: 6 bé × ~30 ký tự + 60 quái × ~20 ký tự ≈ **1,4 KB** cho mỗi ảnh đầy đủ xấu nhất ≤ **2 KB**; trần tin `MAX_SNAP_CHARS = 15000` (`link.ts:43`). Kiểm bằng `stats.maxBytes` (`link.ts:343`) trong e2e coop |

## 6. Chia commit cho Dev (thứ tự; mỗi commit một lệnh kiểm, cộng lệnh cổng golden mục 4)
| # | Thẻ · PIC | Commit | Lệnh kiểm riêng |
|---|---|---|---|
| C1 | S97-12 · Justin | `ClassId alchemist`, 3 loại vũ khí, cờ `cls3`, `SAVE_VERSION 5`, 3 bảng zod, `scenarios.ts:15` | `npx tsc --noEmit` · `node tools/check-boundaries.mjs` · `npx vitest run src/storage src/content` |
| C2 | S97-12 · Justin | Rà 10 tệp `'assassin'` cứng + ẩn thẻ khi tắt cờ (`screens.tsx:624`) + `link.ts:673` | `npx vitest related src/ui/screens.tsx src/party/summary.ts src/party/link.ts --run` |
| C3 | S97-13 · Hank | Độc bám quái (trường, nhịp, `anyPoison`, chậm) | `npx vitest run src/sim/alchemistGuard.test.ts src/sim/alchemistPoison.test.ts` (bảng n = 1/2/3) |
| C4 | S97-13 · Hank | Buff 3 loại ở D1–D4, D9–D11 + chặn pet (L4) | `npx vitest run src/sim/alchemistBuff.test.ts` (đường thật `characterGear → applyGear → applyKit`, 1 ca mỗi dòng D1–D12, ca Hộ vệ + khiên + buff giáp) |
| C5 | S97-13 · Hank (Justin soát) | Behavior `potion` + tham số độc trên `power_shot` / `slow_zone` / `rain` | `npx vitest run src/sim/skills.test.ts src/sim/classKitRun.test.ts` |
| C6 | S97-14 · Justin | Gắn `element` cho chiêu; `elementGearMul` nếu S97-03 có thưởng hệ | `npx vitest run src/sim/elementsSim.test.ts src/sim/elementDamageK619.test.ts` |
| C7 | S97-15 · Justin | Đòn thường 3 vũ khí (`combat.json`) | `npx vitest run src/sim/classIdentity.test.ts` + test mới 3 vũ khí |
| C8 | S97-15 · Justin | 10 chiêu × 3 dạng | `npx vitest run src/sim/classKitAlchemist.test.ts` (30/30) |
| C9 | S97-15 · Justin | 2 bộ đồ × 13 mẫu | `npx vitest related content/data/sets.json content/data/items.json --run` (loot, shop, economy) |
| C10 | S97-17 · Will | Cây 13 nút + ánh xạ tham số `classKit.ts:281-289` | `npx vitest run src/domain/character/talents*.test.ts src/ui/talentModel*.test.ts` |
| C11 | S97-18 · Justin (Ben soát) | Snapshot `ab` / `pz`, `cls3ForParty`, sảnh 🔒 | `npx vitest run src/sim/netSnapshot*.test.ts src/sim/party6.test.ts` · `npx playwright test coop` |
| C12 | S97-16 · Charlie | HUD buff / độc, bot ném bình / uống buff, gắn hình | `npx vitest run src/sim/bot*.test.ts` · `npx playwright test mobile_shell` (667×375, 932×430) |
Mỗi commit thêm 1 dòng `CHANGELOG.md` mục "Chưa phát hành" (luật repo).

## 7. Ước lại (thay 3 số cũ)
Ba số cũ trong `GAMEPLAY-NEXT-TECH.md`: **12–15** (dòng 138, 283, bản v1.03), **17–22** (dòng 270, bảng 0.9.7 cũ), **20–25** (dòng 424, bản 0.9.5 có 3 Lối). Cả ba thay bằng một số:

| Thẻ | Agent-ngày | Lý do |
|---|---|---|
| S97-12 | 2,5 | như S96-07 (2,5): enum + 3 bảng zod + save 5 + cờ + 3 vũ khí + rà 10 tệp |
| S97-13 | 4,5 | độc (trường, nhịp, chậm, nhảy, lớp, nổ) + buff 3 loại ở 12 đường + `potion` + dự đoán máy khách + test bảng n = 1/2/3 |
| S97-14 | 1 | Độc dược đã có trong vòng, Y dược ngoài vòng = ×1 sẵn; chỉ gắn hệ + test |
| S97-15 | 4 | 30 ô chiêu + 3 vũ khí + **26 mẫu đồ** (gấp đôi Sát Thủ, PD-657) |
| S97-16 | 3 | UI + bot buff (bot phải biết chọn bạn để ném) |
| S97-17 | 1,5 | dữ liệu + layout + ánh xạ tham số độc |
| S97-18 | 2 | `ab`, `pz`, cổng `cls3`, e2e host + 1 khách |
| **Tổng Dược Sĩ** | **18,5 (17–21)** | Thấp hơn 20–25 vì không có Lối (PD-658) và khung buff K-393 / hệ / cây không Lối đã có; cao hơn 12–15 vì 3 vũ khí mới, 26 mẫu đồ, save 5 |
Đường găng: S97-12 → S97-13 → S97-18 = **9 agent-ngày lịch**; sau S97-12 chạy song song S97-15, S97-16, S97-17. Chia chủ tệp: `world.ts` / `enemy.ts` / `skills.ts` / `boss/base.ts` = người S97-13 (S97-14 sửa `world.ts:1819` sau C5); `classKit.json` = S97-15; `talents.json` = S97-17; `MazeScene.ts` = S97-16. Không gồm: Giáp + T4 (S97-08), S97-21 (K-645, 0,5), vẽ, US / TC, đo, soát S97-24 (0,5–1).

## 8. Giáp Cỗ Máy và T4: chỉ phần ảnh hưởng tới Dược Sĩ (đầy đủ ở S97-08)
| # | Ảnh hưởng | Vì sao (mã / PD) | Việc cho S97-08 |
|---|---|---|---|
| A1 | Dược Sĩ không có Lối nên **không** có đòn cỗ máy lên boss; Giáp không chạm sát thương Dược Sĩ trực tiếp | PD-658; đòn cỗ máy đi `engine: true` (`engines/index.ts:101`) | Trần Giáp đặt trên đường đòn cỗ máy, không trên `takeHit` chung |
| A2 | Nhịp độc lên quái dùng `engine: true` (D7). Nếu Giáp / trần nhận diện đòn cỗ máy bằng cờ `engine`, độc sẽ bị tính nhầm là đòn cỗ máy | `world.ts:125-126` | S97-08 phải nhận diện đòn cỗ máy bằng nguồn riêng, hoặc độc đổi sang cờ riêng; chốt trước C3 |
| A3 | Buff sát thương Dược Sĩ **không** áp lên đòn cỗ máy của bạn (D6), nên không đẩy bạn vượt trần Giáp | L4, `world.ts:1837` | Không cần xử lý thêm |
| A4 | T4 là tầng của Lối; Dược Sĩ (và Sát Thủ) không có Lối | PD-642, PD-658 | SPRINT-097 S97-20 ghi "3 nghề cũ + Dược Sĩ mua được T4": **mâu thuẫn PD-658**, cần Mia sửa (Q-Ben-4) |
| A5 | Bật `t4Live` đổi `talentEffectsOf` (`talents.ts:175`: `n.tier > talentMaxTier`), nhưng cây Dược Sĩ không có nút tầng 4 | TRAN-PHAI dòng 316–328 | Test: bật / tắt `t4Live`, hiệu lực cây Dược Sĩ bằng nhau |

## 9. Rủi ro
| Mức | Rủi ro | Giảm |
|---|---|---|
| Cao | R1: buff giáp nhân vào `mul` trước `:2123` (lặp lại H1) | L1 + test D11 Hộ vệ khiên + buff giáp; S97-24 soát riêng |
| Cao | R2: buff sát thương áp lên pet hoặc nhân hai lần (D4 nhân lại sau D7) | L4, D7, D8; test D5 và test nhịp độc không đổi khi bật / tắt buff |
| Trung | R3: save 5: máy 0.9.6 không nhập được **mọi** bản xuất 0.9.7 | chấp nhận như Sát Thủ (TECH-SAT-THU R "Save 4") |
| Trung | R4: máy khách đoán bước thiếu buff tốc độ → giật (đã có với K-393 ở `link.ts:691`) | D10 bắt buộc cho Dược Sĩ; lỗi K-393 có sẵn báo Jarvis, **không** sửa trong thẻ này |
| Trung | R5: `cls3` lấp chỗ thứ 8/8 của `hello.f`; 0.9.8 Gọi Thú không còn chỗ (máy cũ từ chối `f` > 8) | Ghi cho kế hoạch 0.9.8; không đổi ở 0.9.7 |
| Trung | R6: Phước Vô Tận "càng nhiều bạn càng mạnh" làm Dược Sĩ thành bắt buộc khi chơi nhóm | trần [số S97-03]; đo S97-23 theo ngưỡng S97-09 |
| Thấp | R7: `elementGearMul` cứng `'am'` (`world.ts:1819`) | chỉ sửa khi S97-03 có thưởng hệ (C6) |
| Thấp | R8: thiếu dòng `alchemist` trong `recipes.json` / `itemization.json` làm content nạp lỗi toàn app | C1 chạy `src/content` |

## 10. Câu hỏi (không chặn; mặc định dùng nếu chưa trả lời)
| # | Cho ai | Câu | Mặc định |
|---|---|---|---|
| Q-Ben-1 | Celine (S97-01) | Độc có bám boss không? | **Đã trả lời** ở US-097 G5 / AC-097-2-4: có sát thương độc (có trần), không chậm, không 💤 → D8 |
| Q-Ben-2 | Celine | Buff giáp có giảm sàn sát thương boss live không? | Không (sàn đứng ngoài `mitigate`, D12) |
| Q-Ben-3 | Celine | 💤 là dấu vẽ của "chậm" hay là choáng thật? | **Đã trả lời** ở US-097 G4: dấu vẽ khi quái đang chậm, không choáng (khớp mục 3) |
| Q-Ben-4 | Mia | S97-20 "Dược Sĩ mua được T4" mâu thuẫn PD-658 | Bỏ "Dược Sĩ" khỏi Xong khi S97-20 |
| Q-Ben-5 | Mia | Buff Dược Sĩ chồng với vật bổ trợ K-393 cùng loại: nhân hay lấy lớn nhất? | Nhân (hai nguồn khác nhau, L3 chỉ áp trong cùng nguồn) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Đối chiếu `US-097-DUOC-SI.md` (Celine, đến sau bản đầu): D8 đổi sang "độc có lên boss, có trần, không chậm" theo G5 / AC-097-2-4; Q-Ben-1 và Q-Ben-3 đã có trả lời | (Tech Lead) Ben |
| v1.00 | 2026-12-31 | Bản đầu: bảng 15 đường sát thương / buff / hồi máu kèm luật H1 / pet / cộng hai lần, độc bám quái, golden G1–G8 (ngoại lệ `scenarios.ts:15`), chốt `cls3` / `SAVE_VERSION 5` / không tăng `PROTOCOL_VERSION`, 12 commit, ước 18,5 (17–21) thay 12–15 / 17–22 / 20–25, ảnh hưởng Giáp / T4, 5 câu hỏi (K-251231-649) | (Tech Lead) Ben |
