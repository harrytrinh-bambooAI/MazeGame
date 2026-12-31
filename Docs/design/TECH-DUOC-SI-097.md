# TECH-DUOC-SI-097 · Kế hoạch kỹ thuật nghề Dược Sĩ (0.9.7)
Phiên bản: v1.05 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-649 (S97-02), K-251231-656 (mục 11, 12), K-251231-673 (mục 11.4), K-251231-684 (mục 11.5), K-251231-701 (mục 11.6)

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
| Snapshot | Hero: khoá `ab` = [hạn sát thương, hạn tốc độ, hạn giáp, **% tốc độ**] (v1.05: ô thứ tư thay "lớp Phước", xem §11.6) chỉ khi còn hạn; hết hạn gửi 0 một lần (mẫu `st` `netSnapshot.ts:222, 317`). Quái: khoá **`pz`** = [lớp, hạn] chỉ khi `poisonUntil > time` (mẫu `ls` `:241`) | Máy cũ bỏ qua khoá lạ. Ngân sách: 6 bé × ~30 ký tự + 60 quái × ~20 ký tự ≈ **1,4 KB** cho mỗi ảnh đầy đủ xấu nhất ≤ **2 KB**; trần tin `MAX_SNAP_CHARS = 15000` (`link.ts:43`). Kiểm bằng `stats.maxBytes` (`link.ts:343`) trong e2e coop |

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
| S97-13 | 5 | độc (trường, nhịp, chậm, nhảy, lớp, nổ) + buff 3 loại ở 12 đường, cộng dồn theo nguồn có trần (PD-666, v1.02 +0,5) + `potion` + dự đoán máy khách + test bảng n = 1/2/3 |
| S97-14 | 1 | Độc dược đã có trong vòng, Y dược ngoài vòng = ×1 sẵn; chỉ gắn hệ + test |
| S97-15 | 4 | 30 ô chiêu + 3 vũ khí + **26 mẫu đồ** (gấp đôi Sát Thủ, PD-657) |
| S97-16 | 3 | UI + bot buff (bot phải biết chọn bạn để ném) |
| S97-17 | 1,5 | dữ liệu + layout + ánh xạ tham số độc |
| S97-18 | 2 | `ab`, `pz`, cổng `cls3`, e2e host + 1 khách |
| **Tổng Dược Sĩ** | **19 (17,5–21,5)** | Thấp hơn 20–25 vì không có Lối (PD-658) và khung buff K-393 / hệ / cây không Lối đã có; cao hơn 12–15 vì 3 vũ khí mới, 26 mẫu đồ, save 5 |
Đường găng: S97-12 → S97-13 → S97-18 = **9,5 agent-ngày lịch**; sau S97-12 chạy song song S97-15, S97-16, S97-17. Chia chủ tệp: `world.ts` / `enemy.ts` / `skills.ts` / `boss/base.ts` = người S97-13 (S97-14 sửa `world.ts:1819` sau C5); `classKit.json` = S97-15; `talents.json` = S97-17; `MazeScene.ts` = S97-16. Không gồm: Giáp + T4 (S97-08), S97-21 (K-645, 0,5), vẽ, US / TC, đo, soát S97-24 (0,5–1).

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
| Trung | R5: `cls3` lấp chỗ thứ 8/8 của `hello.f`; 0.9.8 Gọi Thú không còn chỗ (máy cũ từ chối `f` > 8) | Ghi cho kế hoạch 0.9.8; không đổi ở 0.9.7. Phương án: mục 12 |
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

## 11. Trả lời Q (K-251231-656)
Nguồn: `US-097-DUOC-SI.md` v1.00 (Celine, mục Q-Ben-1..7), `DUOC-SI-SKILL-NUMBERS.md` v1.01 (Kane, mục 8 B1–B10), `PO-DECISIONS.md` v1.77 (PD-666..673), trên `docs/us-093` @b667b1e2 (đọc lại ngay trước push; PD-666 cộng dồn, PD-667 trần 6 lớp, PD-668 bình a ném 1 bạn gần nhất, PD-672 câu Giáp / B3 / B4 giao Ben chốt); mã `origin/release/0.9.7` @49a957c2. "Chuyển Mia" = quyết định thuộc PO, ở đây chỉ đề xuất. Soát 30 ô số: `REVIEW-DUOC-SI-NUMBERS.md` v1.00.

### 11.1 Q-Ben của US-097 (Celine)
| # | Quyết định kỹ thuật | Tệp:dòng | Ảnh hưởng AC |
|---|---|---|---|
| Q-Ben-1 | `ClassId` **`alchemist`**; 3 loại vũ khí sim mới **`flask`** (Bình Ném, xa), **`cauldron`** (Vạc Thuốc, cận chiến vùng 360°), **`bubbler`** (Ống Phun, xa); cờ **`cls3`**; `SAVE_VERSION` **4 → 5** (mục 5) | `schemas.ts:12, 15`; `sim/hero.ts:11-12`; `net/protocol.ts:62`; `records.ts:7`; `combat.json` (khoá `ranged` enum `schemas.ts:342`, khoá cận chiến như `hammer`) | Không đổi hành vi. BA thay tên mã vào AC-097-1-1, 1-8..1-10, 6-1, 6-6; G3, G13 xác nhận |
| Q-Ben-2 | **Mỗi loại buff một hạn**, và theo PD-666 mỗi loại giữ **danh sách nguồn**: `alchBuff[loại]` = tối đa 18 mục {nguồn = ghế × chiêu, `amt`, `until`} (6 ghế × 3 chiêu Y dược có loại đó); cùng nguồn thì ghi đè (làm mới), đọc tại chỗ dùng = min(0,30, tổng `amt` còn hạn). Khung K-393 (`buffUntil: Partial<Record<BuffId, number>>`) đã là mỗi loại một mốc; buff Dược Sĩ là trường riêng, không dùng chung `BUFFS` (số K-393 cố định). Snapshot gửi tổng mỗi loại (đã kẹp) + hạn gần nhất, không gửi danh sách | `sim/hero.ts:131, 266`; `sim/buffs.ts` | Khớp AC-097-3-6 (3 hạn riêng, tối đa 3 icon) và AC trần PD-666 (2 × 20 % = 30 %). Ước S97-13: 4,5 → **5** (+0,5 cho danh sách nguồn) |
| Q-Ben-3 | Bảng đủ là mục 2 (D1–D15). Thêm 3 dòng do bảng số Kane: **D16** nhịp độc của vùng Vạc 40 (đi như D7 / D8), **D17** nổ khi đủ lớp (Độc Tích Lớp, Dịch Bùng Phát) qua `w.strikes` → `hitEnemy` / `takeHit` (như D3 / D4, có nhân buff một lần), **D18** vùng hồi Phước Hồng (`skillHeal` có `ignoreLock`, như D14) | `world.ts:1712-1727` (strike), `:1902`; `skills.ts:51-53` | BA thêm AC ngoài 9 ca AC-097-4-4 cho: D2 (nổ vùng bình), D5, D7, D8, D10, D11, D12, D13, D16, D17, D18 (≥ 1 test mỗi dòng, AC-097-4-5) |
| Q-Ben-4 | **Có hiệu lực không cần động cơ Lối.** `talentEffectsOf` đã tính nhánh `dir: 'L'` không `laneId` (PD-648). Nhưng `lineFx` thoát sớm nếu `classId !== 'assassin'` → S97-17 thêm nhánh `alchemist`: `jumps` → `bounces` của `bounce_shot` (Độc Truyền Nhiễm a, c), `stack` → `poisonStacks` (Độc Chồng `loi2.1`). `range` đi `weaponFx` có sẵn, nhưng ở đó `range` là **× (1 + δ)** của `rangeTiles`: "`range` +0,5" = +50 % tầm, không phải +0,5 ô | `domain/character/talents.ts:173-176`; `classKit.ts:269-279` (`weaponFx`), `:284-293` (`lineFx`) | AC-097-9-4 giữ. Celine / Kane ghi rõ `loi1.1` là "+δ × tầm" và chọn δ (0,5 = +50 % là lớn) |
| Q-Ben-5 | **Chốt (PD-672 giao Ben): `def` × (1 + tổng giáp, kẹp 0,30) đưa vào `mitigate`** ở `world.ts:2132`: `mitigate(atk, h.def × (1 + g))`, **sau** cờ đỡ đòn (`:2123`) và trước `mul` (khiên, Kit). Không dùng `teamShieldPct`, không hệ số < 1 lên sát thương nhận (PD-659 d). Sàn boss live đứng ngoài `mitigate` nên không giảm (D12). Lưu ý cân bằng cho Helen S97-23: `mitigate = d × 50 / (50 + def)` nên +25 % `def` chỉ giảm 4 % (def 10) đến 12 % (def 60) sát thương nhận; muốn bé thấy rõ thì đổi **số** (Kane / Helen), không đổi đường | `world.ts:2118-2132`; `domain/character/stats.ts:55` | Khớp G9, AC-097-3-4, 4-2, 4-3 (thứ tự: đỡ đòn → `def` → Kit). Không cần sửa AC |
| Q-Ben-6 | Không theo Sát Thủ: `loi1.f0` Sát Thủ (Bóng Nổ) chỉ đổi tham số (`classKit.ts:291`). Cơ chế "chiêu phụ" có sẵn là **nút mang `skill`** ở nhánh không `laneId` (E2-2a): `talentSkillsOf` thêm chiêu vào kho, bé gắn vào ô K / L / Space như chiêu mở thêm. Vạc Độc = `slow_zone` + tham số độc; Phước Hồng = vùng hồi theo nhịp 500 ms (cùng vòng nhịp độc, chỉ chạy khi có) | `classKit.ts:173-192`; `talentSchemas.ts:198-203` | Celine ghi ở AC-097-9-9 / 9-10: chiêu phụ vào kho rồi gắn ô, không tự kích |
| Q-Ben-7 | **Dùng lại được**: `kitPool` theo `classId`; `combat.elements` đã có `doc`; mẫu snapshot `st` / `ls`; khoá ghế / Balo co-op chép `cls2ForParty` / `cls2HostLock` (không gộp cờ). Golden không đụng, trừ `scenarios.ts:15` (mục 4) | `party/summary.ts:106-121`; `sim/netSnapshot.ts:222, 241, 317` | Không đổi AC |

### 11.2 B1–B10 của bảng số (Kane)
| # | Quyết định kỹ thuật | Tệp:dòng | Ảnh hưởng AC / số |
|---|---|---|---|
| B1 | 💤 **không choáng** (US G4). Cần trường chậm **trên quái** `slowUntil` / `slowMul` (hiện chỉ có vùng chậm `w.slowAt`), vì chậm 2 s khác độc 5 s | `enemy.ts:272`; `world.ts:1895` (`stunEnemy` không dùng) | Giữ AC-097-2-x; số cấp 10 giữ |
| B2 | **Một mốc chung** `poisonUntil` + `poisonStacks`; thêm lớp làm mới mốc | mục 3 | Đúng giả định Kane. Hệ quả: vùng Vạc 40 cho tổng lớn hơn công thức Kane (REVIEW K4) |
| B3 | Dùng `bounce_shot` có sẵn: "3 quái gồm quái đầu" = `bounces` 2, `bounceRangeTiles` 3. Bỏ qua quái **viên này đã trúng** (luật có sẵn), không thêm luật "đã dính độc" | `skills.ts:94-113` | Kane sửa câu (REVIEW K2) |
| B4 | Nổ 1 lần mỗi lần đủ lớp, lớp về 0; Dịch Bùng Phát chuyền tối đa 3 lần qua `w.strikes` (có đếm, không đệ quy) | `world.ts:1712` | Một lần dùng chỉ cho 2 lớp, không tự nổ: cột sát thương 30 / 50 là combo (REVIEW K3) |
| B5 | Theo PD-668. Một behavior `potion`, tham số `pick`: **a** `nearest` = bé gần nhất khác mình, còn sống, không `removed`, trong `rangeTiles` và thấy được (`lineOfSight`); hoà khoảng cách thì ghế nhỏ hơn; không có → chính mình (không rút `rng`). **b** `self_zone` = mọi bé trong bán kính quanh mình, gồm mình. **c** `cone` = mọi bé (trừ mình) trong `rangeTiles` và trong nón ± nửa góc chùm quanh `h.facing`; không ai → không buff ("bạn nào bị chùm trúng"). Áp **lúc thả chiêu**, bình / chùm bay chỉ là hình; không thêm va chạm đạn với bạn. Phước Vô Tận a: vòng 192 quanh bé được chọn | `skills.ts:34` (`ahead`, mẫu chặn tường), `world.ts` `aimRanged` (không dùng: nhắm quái) | Khớp PD-668, AC-097-3-1 / 3-2 sau khi Celine sửa theo PD-668. Dạng c một mình không có bạn → không có tác dụng: Celine ghi rõ (PD-668 chỉ nói dạng a rơi lên mình) |
| B6 | Tốc độ = **di chuyển**, nhân cạnh buff K-393 (`world.ts:1071`) và ở dự đoán máy khách (D10). Phòng thủ: `def` × (1 + g) trong `mitigate` (Q-Ben-5, đã chốt) | `world.ts:1071`; `party/link.ts:691` | AC-097-3-3 (`speedMul`) nên ghi rõ là tốc độ chạy |
| B7 | `slow_zone` hiện **không** có nhịp (chỉ đánh 1 lần lúc đặt, rồi chỉ làm chậm). Thêm tham số tuỳ chọn `poisonEveryMs` / `poisonMax` trên vùng, chạy trong vòng nhịp độc (chỉ khi `anyPoison`). Giữ giả định Kane | `skills.ts:291-321` | Không cần đổi thành "1 lớp khi vào vùng" |
| B8 | `ranged` đòn thường có `count`, `spreadDeg`, `bounces`; **không** có `aoeRadius` (`world.ts:1043` cứng 0). Thêm khoá tuỳ chọn `aoeRadius` / `aoeMul`, vắng = 0 (vũ khí cũ y nguyên). Chùm không xuyên (`pierce` 0 trừ bộ Lữ Khách) | `schemas.ts:341-357`; `world.ts:1036-1044` | Kane thêm `spreadDeg` cho Ống Phun (REVIEW K1) |
| B9 | Nhịp độc đi `engine: true` nên bỏ `kitDmgMul`, biến thiên, đòn hiểm, khắc hệ, `mitigate`. Chốt **lúc bám**: `poisonDmg` = làm tròn(lớp × 0,1 × ATK × `kitDmgMul` (bản sắc) × buff Sức Mạnh × `elementMul('doc', quái)` × `elementGearMul`) qua `mitigate` với `defense` quái; **không** đòn hiểm, không rút `rng`. Nhiều bé bám cùng quái: giữ `poisonDmg` lớn nhất | `world.ts:1837-1842` | Đúng Kane trừ "nhân ATK như chiêu thường": có khắc hệ khi cờ `elements` bật, không crit. Khớp G8, AC-097-2-7 |
| B10 | Đếm mọi `Hero` còn sống, không `removed`, trong vòng, **gồm mình**; pet không phải `Hero` nên không bao giờ được đếm; tối đa 5; chốt lúc ném | `world.ts` `w.heroes`; `pet.ts:76` | Khớp AC-097-7-9 |

### 11.3 Chuyển Mia (đề xuất, không tự chốt)
PD-666..668 và PD-672 (đọc trước push) đã chốt các điểm Giáp, cộng dồn, trần lớp, ai nhận bình; Ben đã theo ở trên. Còn **1** câu thuộc PO:
| # | Câu | Đề xuất Ben |
|---|---|---|
| Mia-1 | Buff Dược Sĩ gặp vật bổ trợ K-393 cùng loại (sát thương 0,3, tốc độ 0,25; khi cờ `buffDrops` bật): nhân hay lấy lớn nhất? PD-666 chỉ nói "mọi nguồn Dược Sĩ". Nhân thì Hộ vệ 1,3 × 1,3 × 1,3 ≈ 2,2 > Pháp sư 2,0, phá luật bản sắc thứ nhất (bảng số mục 2) | **Lấy lớn nhất** giữa K-393 và tổng Dược Sĩ (đã kẹp 0,30) cho từng loại; thay mặc định "nhân" ở mục 10 Q-Ben-5 |

### 11.4 B11–B12 của bảng số v1.02 (Kane, K-251231-673)
Nguồn: `DUOC-SI-SKILL-NUMBERS.md` v1.02 @1b99dceb (mục 3.1 dòng `loi1.f0` / `loi1.f1`, mục 7 "Trần lớp độc", mục 8 B11 / B12); mã `eda601ba` (sim giống `release/0.9.7` @49a957c2 ở các dòng dưới).
| # | Quyết định kỹ thuật | Tệp:dòng | Ảnh hưởng AC / số |
|---|---|---|---|
| B11 | **Vạc Độc không làm chậm.** `slow_zone` không bắt buộc chậm, nhưng `slowMul` vắng thì mặc định **0,5** (`num(s, 'slowMul', 0.5)`), nên dữ liệu chiêu phải ghi **`slowMul: 1`** (không dùng 0,6). `slowAt` lấy `min` các vùng → vùng 1 không đổi tốc độ quái, kể cả khi chồng vùng chậm khác. Không cần sửa mã, không thêm nhánh. Độc trong vùng đi tham số `poisonEveryMs` / `poisonMax` (B7, C3 / C5); `fx` của vùng ghi rõ (mặc định là `ice`) | `skills.ts:291-321` (dòng 318 mặc định 0,5); `world.ts:1496-1506` (`slowAt`); `enemy.ts:272` | Giữ "không chậm" của Kane; bỏ phương án 0,6. Celine: AC Vạc Độc ghi "quái trong vùng chạy tốc độ bình thường" (đo `slowAt` = 1). Không đổi số 2,2 |
| B12a | **`healTeamPct` là tỉ lệ `maxHp` cho MỘT lần hồi** (0,1 = 10 % `maxHp`), qua `skillHeal`: `min(maxHp − hp, max(1, round(maxHp × pct)))`, bỏ qua bé ngã (`down`) và bé đầy máu. Phước Hồng: mỗi nhịp 500 ms gọi một lần với **0,01** → 10 nhịp = 10 %; phải dùng `ignoreLock = true` (như Hộ Thần, D18), nếu không khoá 1 s của Ấn Hồi sẽ nuốt nửa số nhịp. Biên 0,04–0,15 của `healTeamPct` cũ là hồi **một lần**; so tổng 10 % với biên đó là đúng, giá trị ghi vào dữ liệu là 0,01 mỗi nhịp | `skills.ts:51-52`; `world.ts:1902-1908` (`skillHeal`) | Đúng giả định Kane. Celine: AC đo tổng hồi sau 5 s = 10 % `maxHp` (sai số làm tròn ≤ 5 HP: 10 nhịp × 0,5), không hồi bé đang ngã |
| B12b | **Vùng hồi chồng nhau: lấy lớn nhất, không cộng.** Nhịp vùng hồi chạy theo mốc chung `floor(time / 500)` trong vòng nhịp độc (chỉ khi có vùng), không theo pha riêng từng vùng; mỗi nhịp, mỗi bé nhận **một** lần `skillHeal` với `pct` lớn nhất trong các vùng Phước Hồng đang phủ bé. Một Dược Sĩ không tự chồng được (hồi chiêu 9 s > vùng 5 s). Hồi khác nguồn (Hộ Thần, Ấn Hồi, hút máu) giữ đường riêng, không gộp | vòng nhịp mục 3 (`world.ts:899`) | Khớp đề xuất Kane (như luật buff mục 7). Thêm 1 ca vitest: 2 Dược Sĩ đặt 2 vùng chồng → bé ở giữa nhận 10 %, không 20 % |
| B12c | **Mốc độc khi đã ở trần.** (1) Trần chung **6 lớp** (PD-667): một lần áp độc khi quái đã 6 lớp **làm mới `poisonUntil`**, không thêm lớp (đúng mục 7 của Kane). (2) Trần **riêng của vùng** (`poisonMax` của Vạc Độc 2, Vạc Bong Bóng Lớn): vùng chỉ thêm lớp khi lớp hiện tại < `poisonMax` của vùng; đã ≥ thì nhịp vùng **không** làm mới mốc. Lý do: giữ cách tính ∫ của Kane ("mốc làm mới ở lần thêm lớp cuối"); nếu nhịp vùng làm mới ở trần thì độc Vạc Độc kéo tới ~9 s, tổng 2,2 → ~3,8, không còn "nhẹ" | mục 3; `world.ts:1837-1842` (`poisonDmg` chốt lúc bám, B9) | Không đổi số 2,2 / 9,0 / 7,4. Celine thêm AC: quái 6 lớp bị trúng bình → còn 6 lớp, hạn độc kéo dài; quái 2 lớp đứng trong Vạc Độc → lớp và hạn không đổi tới khi hết |

### 11.5 B2 của review Helen: pha nhịp vùng độc (K-251231-684)
Nguồn: `Docs/qa/REVIEW-TC-097-V102.md` v1.00 dòng B2 (Helen, `origin/docs/tc-093` @7a9c05b5, chứa cd76ae70); mã `origin/feat/duoc-si-097` @62b0d367 (C5, Hank / Justin), đọc bằng `git show`, không sửa mã.
| # | Câu | Trả lời | Tệp:dòng |
|---|---|---|---|
| B2a | Mốc 1000 ms của vùng độc bám mốc nhịp chung hay đếm từ lúc đặt? | **Đếm từ lúc đặt, mỗi vùng một pha riêng.** Lúc đặt: `nextAt = w.time + poisonEveryMs`; mỗi lần thêm lớp: `nextAt += every`, tới hết vùng (`nextAt <= until`, tính cả mốc cuối). Nhịp sát thương 500 ms của **từng quái** cũng pha riêng, đếm từ lần dính độc đầu (`poisonNextAt = now + 500`), không theo `floor(time / 500)`. Giả định 65 % của Helen (bám mốc chung) **không đúng**. Mốc chung `floor(time / 500)` ở B12b chỉ áp cho **vùng hồi** Phước Hồng (chưa có mã); vùng độc không đổi theo B12b | `skills.ts:341-343`; `world.ts:1992-1996` (vòng vùng), `:1935` (nhịp đầu của quái), `:1968` (vòng nhịp) |
| B2b | Lớp đầu ở đâu? | Vạc Độc không có `damageMul` → **không** có lớp lúc đặt; lớp 1 ở +1000 ms, lớp 2 ở +2000 ms (khớp vitest `skills.test.ts:268`: sau ~2,2 s quái có 2 lớp) | `skills.ts:323` (chỉ áp độc khi `dmg > 0`) |
| B2c | Số 2,2 "sai số 0" của Kane có đúng không? | **Không đúng ở mức "sai số 0".** 2,2 là tích phân liên tục (0,2 + 2,0). Mô hình rời rạc đúng thứ tự `world.ts` (bước 1000 / 60 ms cộng dồn số thực, B12c không làm mới ở trần vùng, quái đứng yên trong vùng, `defense` 0), quét 600 pha đặt vùng: tổng = **2,3** (320 / 600 pha) hoặc **2,1** (280 / 600 pha), **không pha nào ra 2,2**. 2,3 = 0,1 (nhịp +1500 ms, 1 lớp) + 11 nhịp × 0,2 (từ +2000 tới +7000 ms, mốc cuối tính vì `<=`); 2,1 là khi sai số cộng dồn số thực làm rơi 1 nhịp ở mép hạn. Đặt vùng "đúng bội 500 ms" (đề xuất Helen) không chữa được vì pha lệch đến từ số thực, không từ mốc chung | mô hình: tệp tạm của thẻ (không commit); thứ tự: `world.ts:907` (`updatePoison` sau `updateHero`), `:1938` |
| B2d | Mã hiện tại có theo B12c không? | **Chưa.** `applyPoison` luôn `poisonUntil = max(…, now + ms)` kể cả khi quái đã ở `poisonMax` của vùng, nên nhịp vùng ở +3000 / +4000 / +5000 ms vẫn làm mới mốc → mô hình ra **2,9 / 3,1**. Đây là lỗi lệch TECH §11.4 B12c của C5, chuyển Hank / Justin (thẻ C5), Ben không sửa | `world.ts:1931` (`cap` theo `p.max`), `:1938` (làm mới vô điều kiện) |

| B2e | (N3 của Tiara, TC v1.03 @02d9641f) AC 7-8 dạng b / c thêm lớp mỗi **1200 ms**, không phải bội 500: chạy thế nào? | **Đếm riêng từ lúc đặt, không làm tròn lên bội 500.** Lớp thêm ở +1200, +2400, +3600, +4800 ms (cùng luật B2a). Nhịp sát thương 500 ms của quái đếm từ lần dính đầu (+1200 → +1700, +2200 …); lớp thêm giữa hai nhịp không dời nhịp, nhịp kế tiếp trừ theo số lớp mới | như B2a |
| B2f | Số 6 / 5 / 5 lớp của Kane có đổi không? | **Có, với mã hiện tại thành 5 / 4 / 4.** Hai nguyên nhân: (1) không có lớp lúc đặt (Kane tính lớp 1 ở t = 0); (2) mốc thêm lớp trùng đúng lúc vùng hết (+6000 ms) bị bỏ vì vòng vùng bỏ qua vùng có `until <= now`. Mô hình (600 pha): dạng a (1000 ms, trần 6, vùng 6 s) → **5 lớp**, tổng 6,9 / 7,4 (Kane 9,0); dạng b / c (1200 ms, trần 5) → **4 lớp**, tổng 5,5 mọi pha (Kane 7,4). Vạc Độc không đổi số lớp (2 lớp ở +2000 ms) | `world.ts:1993` (`!z.poison \|\| z.until <= now`), `:1995` (`nextAt <= until`) |

Phương án cho B2f (Kane đề xuất số, Mia chốt PD; Ben không sửa mã):
- **D1 (Ben khuyên, chỉ đổi dữ liệu):** giữ mã, đổi `poisonEveryMs` để lớp cuối rơi trước khi vùng tắt: dạng a **950 ms** → 6 lớp, tổng **8,9** mọi pha; dạng b / c **1150 ms** → 5 lớp, tổng **7,4** mọi pha. Giữ trần 6 / 5 (Dịch Bùng Phát cần ≥ 5 lớp) và gần đúng số 9,0 / 7,4. Không thêm nhánh mã.
- D2: giữ 1000 / 1200 ms, Kane tính lại theo mã: 5 / 4 / 4 lớp, 6,9–7,4 / 5,5 / 5,5; AC 7-8 sửa số lớp.
- Không khuyên thêm "lớp lúc đặt vùng" bằng mã: là hành vi mới, đổi cả Vạc Độc (2,2 → khác), cần PD riêng.

Đề xuất cho AC / TC (Celine sửa AC-097-9-22, Tiara sửa TC 9-22; không đổi số thiết kế 2,2 của Kane):
- Kết quả ghi **2,2 ± 0,1** hệ số ATK (khoảng [2,1; 2,3], tức ±1 nhịp 2 lớp mép hạn), đo với `defense` 0, quái đứng yên trong vùng hết 5 s. Bản sai làm mới ở trần (2,9 / 3,1) vẫn đỏ. Bản sai "có lớp lúc đặt" cho tổng gần như cũ, dung sai không bắt được: bắt bằng gạch đầu dòng sau (đếm lớp theo mốc).
- Ca đo pha không cần đặt vùng đúng bội 500 ms. Đo lớp (bắt buộc, vì tổng không phân biệt được lớp đầu ở +0 hay +1000 ms): đọc `poisonStacks` = 0 ở [0, +1000) ms, `poisonStacks` = 1 ở [+1000, +2000) ms và = 2 từ +2000 ms (tính từ lúc đặt vùng, không theo mốc chung).
- 9-9 (Phước Hồng) giữ mốc chung `floor(time / 500)` theo B12b; hai luật khác nhau là có chủ ý (vùng hồi chồng lấy lớn nhất cần nhịp chung, vùng độc mỗi Dược Sĩ một vùng).

### 11.6 Ba câu của Justin ở C5 / C11 (K-251231-701)
Nguồn: mã `origin/feat/duoc-si-097` @106e7bcb; số đo ở `REVIEW-DUOC-SI-C3C11.md` v1.00 (mục "Câu 1"). Chỉ quyết định, chưa sửa mã.
| # | Câu | Quyết định | Tệp:dòng |
|---|---|---|---|
| A1 | `ab` chỉ mang hạn, máy khách dựng `amt` = 0: buff tốc độ có làm giật không? | **Có, phải sửa.** Máy khách đoán bằng tốc độ cũ nên bị host kéo đi: thả cần rồi còn trượt 45 px (RTT 80 ms) / 81 px (RTT 220 ms), không buff là 3,6 px. Khi máy khách biết mức thì còn 4,6 px. **Gửi thêm đúng một số:** tổng tốc độ Dược Sĩ còn hạn, đã kẹp trần, ghi bằng % nguyên 0..30 (`Math.round(alchAmt('speed') × 100)`). Máy khách đặt `amt` của nguồn `net:speed` = số đó ÷ 100, kẹp 0..0,30, thiếu / rác = 0. Mức sát thương và giáp **không** gửi: chỉ host tính. Khi một nguồn hết hạn, % đổi nên ảnh kế tiếp tự gửi lại | `netSnapshot.ts:232, 664`; `link.ts:691` |
| A2 | Ô thứ tư của `ab` ("lớp Phước") hiểu là số nguồn buff còn hạn: đúng ý chưa? | **Chưa đúng, nhưng lỗi ở TECH.** "Lớp Phước" viết trước PD-666 / PD-669; nay Phước chỉ là một nguồn buff có mức, không còn lớp để hiện. Cả hai nghĩa đều không có AC và không có chỗ đọc. **Bỏ, dùng chính ô này cho % tốc độ của A1:** `ab` = [hạn sát thương, hạn tốc độ, hạn giáp, % tốc độ]. Câu này thay cho câu snapshot ở §11.1 Q-Ben-2 ("gửi tổng mỗi loại + hạn gần nhất"): hạn gửi là hạn **xa nhất** mỗi loại, như mã đang làm | `netSnapshot.ts:232-243` |
| A3 | `chainMax` = tổng số lần nổ, gồm lần đầu: đúng ý chưa? | **Đúng.** `chainMax: 3` = tối đa 3 lần nổ cho **cả lần dùng chiêu**, tính cả lần đầu (B4, AC-097-7-10). Mã hiện đếm riêng từng quái trúng chiêu nên dạng b nổ quá 3 (review P1): một chuỗi dùng chung cho cả lần dùng khi `chainMax > 1`. Với `chainMax: 1` (Độc Tích Lớp) vẫn tính theo từng quái (AC-097-7-6) | `world.ts:1944` |

**Kích thước và giao thức của A1 + A2:** số ô giữ nguyên 4, nên thêm **0–1 byte** mỗi bé đang có buff (số nguồn 1–2 chữ số → % 1–2 chữ số), tối đa ~6 byte mỗi ảnh ở tổ 6. **Không đổi `PROTOCOL_VERSION`** (giữ 6, P6 giữ 7): 0.9.7 chưa phát hành nên chưa máy nào đọc ô thứ tư theo nghĩa cũ, còn máy 0.9.6 bỏ qua cả khoá `ab`.

**Test đi kèm:** đổi D10 (`link.test.ts:842`) sang gắn buff ở host rồi đo máy khách qua ảnh thật, trượt sau khi thả cần không hơn bé không buff quá 2 px; sửa số thứ tư ở `netSnapshotAlch.test.ts`. Buff tốc độ K-393 ở máy khách vẫn thiếu như 0.9.6 (R4): ngoài phạm vi, Jarvis quyết.

## 12. Phương án khi `hello.f` hết chỗ (cho 0.9.8 Gọi Thú; chỉ đề xuất, không sửa mã)
Hiện trạng: `hello.f` = `z.array(z.string().min(1).max(8)).max(8)` (`protocol.ts:175`). Máy gửi luôn `mid`, `vlg`, `soc` + tuỳ cờ `coop`, `cls2`, `eng`, `p6` (`session.ts:475`) = 7; `cls3` lấp **8/8**. Tin sai dạng bị bỏ **cả tin** (`parseAppMsg`, `protocol.ts:353-356`), nên máy gửi cờ thứ 9 sẽ "biến mất" khỏi sảnh của máy cũ. Đối tượng `hello` **không** `.strict()` (zod mặc định bỏ khoá lạ). Cờ được lưu vào thành viên một chỗ: `room.ts:179`; nơi đọc: `summary.ts:92, 102, 111, 121`, `link.ts:220`, `nextRound.ts:55`, `trade.ts:754`, `infoCard.tsx:60`, `partyInvite.tsx:44`.

| # | Phương án | Chi phí | Rủi ro | `PROTOCOL_VERSION` |
|---|---|---|---|---|
| **P1** | **Danh sách cờ thứ hai** `hello.x` (tuỳ chọn, ≤ 16 cờ, mỗi cờ ≤ 8 ký tự). `f` giữ 8 cờ hiện có; cờ mới từ 0.9.8 (ví dụ cờ Gọi Thú) gửi trong `x`. Máy nhận gộp một lần ở `room.ts:179`: `f = [...f, ...x]`, mọi chỗ `.f?.includes(..)` giữ nguyên | ~0,5 agent-ngày ở 0.9.8: `protocol.ts:175` + `session.ts:475` + `room.ts:179` + 3 test (máy cũ parse được và bỏ `x`; máy mới gộp; 9+ cờ) | Thấp. Máy 0.9.6 / 0.9.7 bỏ khoá `x` nên coi như thiếu cờ mới → khoá đúng tính năng mới (như `cls2` / `cls3`) | **Giữ 6** (P6 giữ 7) |
| P2 | **Cờ bit**: thay chữ `cls3` ở ô 8 bằng một cờ kiểu `x` + hex (bit 0 = Dược Sĩ, bit 1 = Gọi Thú …, tối đa 28 bit) | ~0,25 agent-ngày, nhưng phải làm **ngay ở 0.9.7** (C1), làm sau thì ô 8 đã bị `cls3` giữ | Trung: đổi tên cờ trên dây đã chốt ở PD-656 (cần Mia); khó đọc khi gỡ lỗi; máy 0.9.7 phải hiểu bit từ đầu | Giữ 6 |
| P3 | Nâng `.max(8)` lên `.max(16)` và gửi 9+ cờ | ~0,25 agent-ngày mã, nhưng máy 0.9.6 / 0.9.7 bỏ **cả** `hello` của máy mới → bé vô hình ở sảnh, host thiếu tóm tắt ghế. Muốn an toàn phải tăng bản giao thức (6 → 8, P6 7 → 9) + sửa relay (`tools/lan-server.mjs`) để tách máy cũ: ≥ 2 agent-ngày + triển khai relay | Cao: chơi lẫn bản 0.9.7 ↔ 0.9.8 hỏng hoặc bị tách phòng | **Tăng** (6 → 8, P6 7 → 9) |

Ben khuyên **P1, làm ở 0.9.8**: 0.9.7 không đổi gì (`cls3` vẫn ở ô 8 như mục 5), không đổi `PROTOCOL_VERSION`, không đụng relay, chơi lẫn bản vẫn đúng. Bỏ cờ luôn bật `mid` / `vlg` để lấy chỗ **không** nên: máy cũ đọc hai cờ này (`partyInvite.tsx:44`, `nextRound.ts:55`) nên mời tổ / ván tiếp sẽ tắt khi chơi lẫn bản. Lưu ý thêm cho 0.9.8: `SeatBase.weapon` là enum đóng (`protocol.ts:62`), vũ khí mới của Gọi Thú vẫn cần cờ chặn từ sảnh như `cls3`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-31 | Thêm mục 11.6, trả 3 câu của Justin: buff tốc độ làm máy khách giật → ô thứ tư của `ab` đổi từ "lớp Phước" thành % tốc độ (0–1 byte mỗi bé, giữ `PROTOCOL_VERSION` 6); `chainMax` = tổng số lần nổ cả lần dùng, gồm lần đầu. Sửa dòng Snapshot ở mục 5. Soát C3..C11 ở `REVIEW-DUOC-SI-C3C11.md` v1.00 (K-251231-701) | (Tech Lead) Ben |
| v1.04 | 2026-12-31 | Thêm mục 11.5: trả B2 của Helen (`REVIEW-TC-097-V102.md`): vùng độc đếm nhịp từ lúc đặt, mỗi vùng một pha, nhịp sát thương pha riêng từng quái (không theo mốc chung; mốc chung chỉ cho vùng hồi B12b); 2,2 "sai số 0" không đúng, mô hình rời rạc ra 2,1 / 2,3 → đề xuất 2,2 ± 0,1 + đếm lớp theo mốc; ghi lệch B12c ở C5 (`applyPoison` làm mới mốc ở trần vùng) chuyển Hank / Justin; N3 của Tiara: nhịp 1200 ms đếm riêng từ lúc đặt, số lớp Vạc Bong Bóng Lớn với mã hiện tại 5 / 4 / 4 (không phải 6 / 5 / 5), đề xuất D1 đổi dữ liệu 950 / 1150 ms (K-251231-684) | (Tech Lead) Ben |
| v1.03 | 2026-12-31 | Thêm mục 11.4: trả B11 (Vạc Độc không chậm, dữ liệu ghi `slowMul: 1` vì mặc định 0,5) và B12 (`healTeamPct` = tỉ lệ `maxHp` một lần hồi, Phước Hồng 0,01 mỗi nhịp `ignoreLock`; vùng hồi chồng lấy lớn nhất theo nhịp chung; trần 6 lớp làm mới mốc, trần riêng của vùng không làm mới). Soát C1 + C2 ở `REVIEW-C1C2-DUOC-SI.md` v1.00 (K-251231-673) | (Tech Lead) Ben |
| v1.02 | 2026-12-31 | Thêm mục 11 "Trả lời Q": 7 câu Q-Ben của US-097 + 10 câu B1–B10 của DUOC-SI-SKILL-NUMBERS v1.01 (quyết định, tệp:dòng, ảnh hưởng AC) theo PD-666..673; chốt Giáp `def` × (1 + g) trong `mitigate` (PD-672), `potion` chọn người nhận theo PD-668, buff theo danh sách nguồn (PD-666, S97-13 4,5 → 5, tổng 18,5 → 19); 1 câu chuyển Mia (K-393 nhân hay lấy lớn nhất); mục 12 phương án khi `hello.f` hết chỗ (khuyên P1, giữ `PROTOCOL_VERSION`); R5 trỏ mục 12. Soát 30 ô ở `REVIEW-DUOC-SI-NUMBERS.md` v1.00 (K-251231-656) | (Tech Lead) Ben |
| v1.01 | 2026-12-31 | Đối chiếu `US-097-DUOC-SI.md` (Celine, đến sau bản đầu): D8 đổi sang "độc có lên boss, có trần, không chậm" theo G5 / AC-097-2-4; Q-Ben-1 và Q-Ben-3 đã có trả lời | (Tech Lead) Ben |
| v1.00 | 2026-12-31 | Bản đầu: bảng 15 đường sát thương / buff / hồi máu kèm luật H1 / pet / cộng hai lần, độc bám quái, golden G1–G8 (ngoại lệ `scenarios.ts:15`), chốt `cls3` / `SAVE_VERSION 5` / không tăng `PROTOCOL_VERSION`, 12 commit, ước 18,5 (17–21) thay 12–15 / 17–22 / 20–25, ảnh hưởng Giáp / T4, 5 câu hỏi (K-251231-649) | (Tech Lead) Ben |
