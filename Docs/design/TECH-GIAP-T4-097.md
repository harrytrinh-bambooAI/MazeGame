# TECH-GIAP-T4-097 · Kế hoạch kỹ thuật Giáp Cỗ Máy + mở T4 (0.9.7)
Phiên bản: v1.01 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-660 (S97-08), K-251231-684 (mục 10 Trả lời QC)

Nguồn: mã `origin/release/0.9.7` @ 6d043e85 (đọc 31/12 14:00–14:40, mọi `tệp:dòng` dưới đây theo commit này); `Docs/product/US-097-GIAP-T4.md` v1.00 (Mia, 82 AC); `Docs/product/REVIEW-US-097-GIAP-T4.md` (Celine, @7004629e); `Docs/product/SPRINT-097.md` v1.00 §4 S97-08 / 19 / 20 / 23, §6; `PO-DECISIONS.md` v1.77 (PD-525, 591, 662..666) và PD-674..677 (Mia K-251231-669, tới lúc push, đã đối chiếu ở mục 9); `Docs/design/TECH-DUOC-SI-097.md` v1.02 (mẫu, bảng đường §2, ước §7, §8).
Chỉ là kế hoạch, chưa sửa mã. Không thêm tính năng ngoài US-097G / SPRINT-097. Không đặt số cân bằng: mọi số Giáp là số [TẠM] của PD-664, nằm trong dữ liệu. Chỗ cần PO quyết ghi "chuyển Mia" (mục 9).
Bằng chứng chạy máy: 1 probe vitest trên bản xuất `git archive origin/release/0.9.7` trong thư mục tạm (không commit, không sửa `src/`), kết quả ở mục 2 (A1) và mục 3 (M1).

## 0. Khác gì so với US / PLAN (đọc trước)
| # | US / PLAN nói | Mã 0.9.7 thật | Hệ quả |
|---|---|---|---|
| K1 | "Cỗ máy không đánh boss vì đường `bossHit` không gọi" | Boss **không nằm trong danh sách mục tiêu** của cỗ máy: `Engines.query` chỉ quét `w.enemies` (`engines/index.ts:69`), `damage()` nhận `Enemy` (`:100`); móc kích hoạt `onHit` chỉ gọi từ `hitEnemy` (`world.ts:1850`), 6 chỗ đánh boss không gọi | S97-19 phải thêm boss làm mục tiêu **và** làm nguồn kích hoạt (mục 4, C4). Đây là phần lớn nhất |
| K2 | "Mở T4: giá 3, cấp 40 hoặc 35 + ⭐4" | Nút `<lối>.t4` có `auto: true`, `cost: 0` (`talents.json:70-85`); tầng thật do `talentLaneTier` tính, vòng cổng chỉ xét nút `x.tier <= 3` (`talents.ts:154`) và trần theo nút tối đa 3 (`:152`) | **T4 không đạt được** dù `t4Live = true` (probe mục 3). S97-20 phải viết nhánh T4 trong `talentLaneTier` theo luật PO chốt (chuyển Mia S1 / M1) |
| K3 | "Choáng bằng cơ chế có sẵn" | Quái có `freezeUntil` (`enemy.ts:55`, đọc `:291`) và `stunEnemy` (`world.ts:1895`); **boss không có choáng chung** (mục 6, Q-Ben-G1) | Choáng boss = cơ chế mới nhỏ, cần PD |
| K4 | "Bé chưa chọn Lối thì t4Live bật / tắt giống từng bit" | Bé 3 nghề cũ **luôn có cỗ máy T0** (probe mục 2) | AC-097G-7-3 không đạt được cho boss / tinh anh; chuyển Mia (A1) |

## 1. Tệp phải đụng theo thẻ
| Thẻ | Tệp | Việc |
|---|---|---|
| S97-19 | `src/content/data/combat.json`, `src/content/schemas.ts` (khối `combat`) | khoá `engineArmor` (mục 5, Q-Ben-G3) |
| S97-19 | `src/sim/engines/armor.ts` (mới), `engines/index.ts`, `engines/types.ts` | trạng thái trần / thanh dư theo mục tiêu; `damage()` qua trần; mục tiêu boss |
| S97-19 | `src/sim/engines/lanes.ts:61-68` | `engineOptionsFor` gắn `armor` **chỉ khi** `talentT4Live` (`talents.ts:13`); một chỗ duy nhất đọc cờ |
| S97-19 | `src/sim/engines/spread.ts:10-19`, `stack.ts:6-35`, `chain.ts:23-37` | nhận mục tiêu boss (uid −1, quy ước có sẵn `world.ts:1261`); `stacks` xoá khoá −1 khi boss hạ |
| S97-19 | `src/sim/boss/base.ts:394-425` | tách đuôi trừ máu thành hàm riêng (giữ thứ tự), thêm đường nhận đòn cỗ máy; choáng boss nếu PD duyệt (mục 6) |
| S97-19 | `src/sim/world.ts:1266, 1468, 1727`, `src/sim/skills.ts:160, 273, 313` | sau `takeHit` trả > 0: gọi `engines.onHit` cho boss, **chỉ khi** `engines?.armor` |
| S97-19 | `src/game/scenes/MazeScene.ts:1385` (cạnh `bossArmor`) | sự kiện `armorBreak` → clip có sẵn `shockwave` (Q-Heather-G1) |
| S97-20 | `src/domain/character/talents.ts:147-161` | nhánh T4 trong `talentLaneTier` theo PD (chuyển Mia S1 / M1) |
| S97-20 | `src/ui/talentTab.tsx:60-61`, Kho chiêu, `tests/e2e/talent_t4_*` | trạng thái nút T4, chiêu lớn T4 vào Kho chiêu, clip T4 (AC-092-17-3 / 17-8) |
| S97-20 (cổng) | `src/content/data/talents.json:4`, `talents.test.ts` | lật `t4Live` chỉ khi S97-23 Đạt (AC-097G-8-6 / 8-7) |

## 2. Probe A1: bé chưa mua nút nào có cỗ máy không
Lệnh (thư mục tạm, bản xuất `release/0.9.7`): `npx vitest run src/probe660.test.ts --silent=false` gọi `engineLoadoutOf(content, cls, {})` với `t4Live` false / true. Kết quả (cả hai trạng thái như nhau):
```
guardian blank -> khien_day_len t=0 kind=stack
mage     blank -> set_nhay      t=0 kind=spread
ranger   blank -> dau_chong     t=0 kind=stack
assassin blank -> null
```
Kết luận: **đúng như Celine A1.** `talentLaneOf` trả `chosen ?? tree.branches[0]` (`talents.ts:25`) và `talentOwned` thêm T0 của Lối mặc định (`:35`), nên `engineLoadoutOf` (`lanes.ts:36-49`) trả Lối T0. Khi `t4Live = true` và Giáp bật, cỗ máy T0 này đánh boss (có trần) và tinh anh (có trần) ⇒ băm trận boss / tinh anh của bé "chưa chọn Lối" **khác** 0.9.6. Golden **không** bị ảnh hưởng: `src/sim/golden` không tạo `engines` (grep `engines` trong `src/sim/golden/*.ts` = 0 dòng) ⇒ `World.engines = null` (`world.ts:377`). Chuyển Mia (mục 9).

## 3. Probe M1: T4 có đạt được không
Cùng probe, bật mọi cờ `tal:guardian:<lối đầu>.*` và mọi cờ `story:TL-*`: `talentLaneTier` = **3** ở cả `t4Live` false và **true**. Lý do: vòng cổng chỉ duyệt nút `auto && tier <= 3` (`talents.ts:154`), trần theo nút tối đa 3 (`:152`). Thêm: `earlyLevel` (35) chỉ đọc trong `nodeState` (`talents.ts:53`) nhưng nút `auto` thoát sớm ở `:45`; `TL-guardian-40` có `minLevel: 40` (`talentQuests.json:120`) nên cấp 35 không nhận được Thử Lòng. ⇒ "mở sớm 35 + ⭐4" (`talentTab.tsx:60-61`) là chữ không có đường hiệu lực. **Đúng Celine M1, và nặng hơn: T4 hoàn toàn không đạt được.** Đường kỹ thuật khi PO chốt: thêm điều kiện T4 vào `talentLaneTier` (cổng `TL-<nghề>-40`, trần theo nút cho T4), không đổi giá (PD-591: không tốn điểm). Chuyển Mia S1 / M1.

## 4. Bảng mọi đường Giáp và trần boss đi qua (đặt cạnh TECH-DUOC-SI §2)
Luật chung:
- **J1 (một cửa vào):** Giáp chỉ nằm trong `Engines.damage()` (`engines/index.ts:100`), là hàm **duy nhất** cỗ máy gây sát thương. **Không** nhận diện bằng cờ `mods.engine` trong `hitEnemy`, vì nhịp độc Dược Sĩ cũng dùng `engine: true` (TECH-DUOC-SI D7, §8 A2). Như vậy độc không bao giờ bị Giáp trần (khớp AC-097G-7-6) và câu A2 của TECH-DUOC-SI §8 đóng.
- **J2 (cờ, một chỗ):** `engineOptionsFor` (`lanes.ts:61`) gắn `armor = content.combat.engineArmor` chỉ khi `talentT4Live`. Mọi nhánh mới viết `if (this.engines?.armor)` / `if (this.armor)`. `t4Live = false` ⇒ `armor` vắng ⇒ không nhánh mới nào chạy, không cấp bộ nhớ (như quy ước `index.ts:2`).
- **J3 (H1, cờ đỡ đòn):** Giáp chỉ áp lên sát thương **bé gây cho quái / boss**. Không đụng `damageHero` (`world.ts:2087`): cờ đỡ đòn `mul < 1` (`:2123`), `kitDmgTaken` (`:2121`), `mitigate` (`:2132`), sàn / trần đòn boss (`:2126-2131`, `:2152-2154`) giữ nguyên thứ tự. Vỡ giáp **không** gọi `damageHero`, **không** gây sát thương (AC-097G-2-6, 9-7). Buff Dược Sĩ (TECH-DUOC-SI L1) và Giáp không có dòng mã chung.
- **J4 (trần theo số trừ máu thật, M5):** trần so với **số máu thực bị trừ** sau mọi hệ số của mục tiêu (lộ lõi, `trial`), không so với số "đến".
- **J5 (M4, bất tử không tích):** mục tiêu bất tử / khiên chặn / biến hình / khiên pha lê ⇒ đòn cỗ máy trả 0, **không** tính trần, **không** tích thanh dư.

| # | Đường | Chỗ trong mã | Giáp làm gì | Thứ tự | Đặt cạnh Dược Sĩ | Test |
|---|---|---|---|---|---|---|
| GA1 | Cỗ máy → quái thường | `index.ts:100` → `hitEnemy(..., {engine:true})` `world.ts:1821` | **không** trần (AC-097G-1-5) | như 0.9.6 | D6: không buff sát thương | so cặp t4Live false/true, từng số |
| GA2 | Cỗ máy → tinh anh | như GA1; tinh anh = `e.elite` (`enemy.ts:101`) [định nghĩa chuyển Mia M2] | `room = cap − used[sec]`; `room ≤ 0` ⇒ không gọi `hitEnemy`, dư += dmg; còn lại gọi `hitEnemy(min(dmg, room))`, dư += dmg − room | `hitEnemy` tự chặn ở `:1823-1836` (bất tử, khiên, ward): đo `hp` trước / sau, không trừ máu ⇒ không tính `used`, không tích dư (J5) | D6, D7 (độc engine không qua `Engines.damage`, J1) | `armor.test.ts` bảng 1-3, 2-1, 2-3 |
| GA3 | Cỗ máy → **boss** (mới) | `index.ts:100` → hàm mới ở `boss/base.ts` cạnh `takeHit :394` | bỏ buff K-393 / Dược Sĩ (`:401`), bỏ đòn hiểm (`:402-404`), bỏ `mitigate` (như đường engine của `hitEnemy :1843`); **giữ** lộ lõi `exposedDamageMul` và `trial.damageMul` (`:405`); rồi kẹp `room` (J4) | `invulnerable` (`:264`: dormant, phase_change, defeated, **armorOn**, guarded) ⇒ 0 trước mọi tính toán (J5); `shieldBlocks` (`:397`) ⇒ 0 | D4: buff chỉ nhân ở đường không phải cỗ máy, **một lần** | bảng 1-2, 1-7, 3-5, M5 mỗi hệ số 1 dòng |
| GA4 | Đòn bé → boss làm **nguồn kích** cỗ máy | `world.ts:1266` (đạn), `:1468` (cận chiến), `:1727` (strike), `skills.ts:160` (slam), `:273` (dash), `:313` (slow_zone) | sau `takeHit` trả > 0: `if (this.engines?.armor) engines.onHit(w, boss, seat, dmg, !b.alive)` (như `world.ts:1850`) | **sau** `bossHit` emit, không đổi số đòn gốc | D4: 6 người gọi đã nhân `kitDmgMul` 1 lần (K-624), Giáp không chạm | đếm `engRun` + sát thương cỗ máy lên boss > 0 mỗi kiểu (M6) |
| GA5 | LAN (`spread`) tìm mục tiêu kế | `spread.ts:17` `query` | `query` (`index.ts:66`) thêm boss vào danh sách **chỉ khi** `armor`; uid −1 | sắp (khoảng cách, uid) giữ ⇒ boss (−1) đứng trước quái cùng khoảng cách: tất định | — | `spread` lên boss > 0 và ≤ cap |
| GA6 | TÍCH (`stack`) đặt dấu lên boss | `stack.ts:9-17` (`stacks` theo uid), nổ `:35` | khoá −1; xoá khi `bossDefeated` (AC-097G-2-8) | nổ đi qua `damage()` ⇒ qua trần | — | `stack` lên boss; map `stacks` không còn −1 sau hạ |
| GA7 | CHUỖI (`chain`) nhảy sang boss | `chain.ts:11` (onCast), `:37` (`query[0]`) | như GA5 | `chain.ts:24` chỉ kích khi `killed`: boss hạ là hết trận, không cần nhánh mới | chiêu Dược Sĩ không kích CHUỖI (không Lối) | `chain` lên boss |
| GA8 | Giáp tự bọc boss (`armorMs`) | `base.ts:283-291` | đòn cỗ máy lúc `armorOn` = 0, **không** tích dư (J5, sửa mặc định Q-Ben-G4 của US) | giáp tự bọc **trước**, trần **sau** | — | 3-5 + dòng M4 |
| GA9 | Đổi pha / đòn chí tử | `base.ts:416-422` (`phase_change` = bất tử) | trần có thể làm boss xuống mốc pha như đòn khác; trong pha bất tử không tích dư | vỡ giáp chỉ xét ở lượt đòn cỗ máy **trúng** ⇒ không vỡ khi boss bất tử (M3 tự đóng) | — | dòng `phase_change` |
| GA10 | Trần đòn boss lên bé PD-402, `bossHitCap`, `hitPct` | `world.ts:2150-2154` | **không đụng** | — | D12 | test cũ `live*` xanh |
| GA11 | Pet | `pet.ts:85` (`noKit`), không đánh boss (TECH-DUOC-SI L4) | **không** | — | D5 | — |
| GA12 | Nhịp độc Dược Sĩ lên quái / boss | D7 / D8 | **không** (J1) | — | D7, D8 (trần độc riêng AC-097-2-7) | so cặp: độc bằng nhau khi t4Live false/true |
| GA13 | Vỡ giáp | mới, trong `armor.ts` | tinh anh: `w.stunEnemy(e, stunMs)` (`world.ts:1895`); boss: mục 6; sự kiện `armorBreak` (uid, tick) | thanh về 0, hồi `breakCdMs` tính từ lúc vỡ (A9); trong hồi dư không tích | không sát thương, không `onHit` | 2-2..2-6, 2-9 |
| GA14 | `maxHp` dùng tính trần | boss: `b.maxHp` sau `createBoss` (`base.ts:618`, party) và `makeHard` (`:162`); quái: `e.maxHp` (`enemy.ts:109, 138`) | đọc **lúc đòn** (G2 đúng) | — | — | 1-9 bảng 6 dòng |
| GA15 | Mức khó cho trần | boss: `b.difficulty` (`base.ts:139`, đặt ở `:158`, là mức **thực chạy** sau `bossDiffFor` `App.ts:1318`); tinh anh: `w.boss?.difficulty ?? 'medium'` | nhân `diff[mức]` | — | — | 4-2, 4-3, 4-5 |

## 5. Trả lời Q-Ben-G1..G5
| # | Trả lời | Tệp:dòng |
|---|---|---|
| Q-Ben-G1 (choáng) | **Tinh anh: có sẵn** `stunEnemy` → `freezeUntil` (dùng cho Phân Thân Bóng). **Boss: không có choáng chung.** `stunned` / `flipped` / `kneel` / `fallen` / `stuck` là trạng thái riêng từng boss; trạng thái chung `recover` chỉ `mossBear` và `pattern` xử lý trong `act`, và `set('recover')` ở chế độ live còn đổi `comboStep` (không dùng lại được, đổi nhịp đòn). Đường nhỏ nhất: 1 trường `stunUntil` trên `BossBase`, `update` trả sớm trước `trial` / `extra` / `act` khi `now < stunUntil`. Đó là **cơ chế mới** ⇒ chuyển Mia (PD), Dev không tự thêm. Không PD ⇒ boss vỡ giáp chỉ có hình + thanh về 0, không choáng | `world.ts:1895-1897`, `enemy.ts:55, 291`; `mossBear.ts:107, 133`; `pattern.ts:124, 158`; `crab.ts:57`; `knight.ts:59`; `dragon.ts:85`; `mushroom.ts:97`; `base.ts:346-351` (recover đổi combo), `:486-488` (chỗ chèn) |
| Q-Ben-G2 (T4 qua `damage()`?) | **Hai phần.** (1) Tham số tầng 4 của Lối (ví dụ `khien_day_len.t4` cap 6, threshold 6, burstMul 2,4) là cỗ máy ⇒ đi `Engines.damage()` ⇒ **bị trần**. CHUỖI kích khi tung chiêu (`onCast`) cũng là cỗ máy ⇒ bị trần. (2) Chiêu lớn bấm tay `tal_*_t4` (`unlock: talent_t4`, `behavior` có sẵn như `shield`) đi đường chiêu kho `skills.ts` → `takeHit` có `kitDmgMul` ⇒ **không** bị trần. G7 của US đúng. Biên "chiêu kho cùng cấp" của AC-6-4 chưa có số ⇒ chuyển Mia / Kane (A5) | `engines.json:137-160` (và 5 Lối còn lại: `:266, 388, 507, 625, 739`); `chain.ts:11-20`; `skills.ts:160, 273, 313` |
| Q-Ben-G3 (tên) | Giữ: `combat.json` khoá `engineArmor` (grep `engineArmor` / `armorBreak` trong `src` = 0, không trùng `armorMs` / `armorCdMs` / sự kiện `bossArmor`). Khoá: `capPctBoss`, `capPctElite`, `diff: {medium, hard, very_hard}`, `breakMul`, `stunMs`, **`breakCdMsBoss`, `breakCdMsElite`** (A9). Sự kiện `armorBreak`. Mã `src/sim/engines/armor.ts`, test `src/sim/engines/armor.test.ts` | `combat.json:211` (`bossDifficulty`, tên cần tránh) |
| Q-Ben-G4 (thứ tự với giáp tự bọc) | Giáp tự bọc **trước** (bất tử ⇒ 0), trần **sau**. **Khác mặc định US:** thanh dư **không** tính phần đến lúc bất tử (Celine M4 đúng: nếu tính, một đoạn `armorMs` nạp đầy thanh rồi choáng boss ngay khi hết giáp). Dư = (số sau hệ số của boss) − (số đã trừ), chỉ khi đòn không bị chặn. Cần Mia sửa AC-3-5 / thêm AC M4 | `base.ts:264, 283-291, 396-400` |
| Q-Ben-G5 (ước lớn) | Ước mục 8: S97-19 **5**, S97-20 **4** agent-ngày. Không tự cắt. Đường găng sprint dài thêm vì Hank làm S97-13 rồi S97-19 nối tiếp ⇒ chuyển Mia để xếp người, không đổi lộ trình | SPRINT-097 §4, §6 |

## 6. Điểm kỹ thuật của review Celine
| # | Trả lời kỹ thuật | Còn cho PO |
|---|---|---|
| M1 | Đúng và nặng hơn: T4 không đạt được ở mọi cấp (mục 3). `earlyLevel` / ⭐ chỉ ở `nodeState` (`talents.ts:53`) mà nút `auto` thoát ở `:45`; `TL-*-40` `minLevel: 40` (`talentQuests.json:120`) | chuyển Mia: luật mở T4 (cấp 40 + Thử Lòng, có giữ "35 + ⭐4" không) |
| M3 | Đúng: không có choáng chung cho boss (Q-Ben-G1). Vỡ giáp lúc `phase_change` / đòn chí tử: theo GA9, đòn cỗ máy lúc bất tử không tính nên **không** thể vỡ khi bất tử; vỡ ngay sau khi boss hoạt động lại chỉ xảy ra nếu thanh đã gần đầy trước đó | chuyển Mia: PD cho `stunUntil` |
| M4 | Đúng: `invulnerable` gồm `armorOn` (`base.ts:264`), `takeHit` trả 0 (`:396`). Chốt J5: không trần, không tích | Mia sửa Q-Ben-G4 / AC-3-5 |
| A1 | Xác nhận bằng probe (mục 2): bé chưa mua nút có Lối T0 ⇒ `t4Live = true` khác 0.9.6 ở boss và tinh anh | chuyển Mia: chọn (a) chấp nhận, 7-3 chỉ so quái thường (đề xuất, không thêm luật) hoặc (b) Giáp / cỗ máy-đánh-boss chỉ khi tầng ≥ 1 (luật mới) |
| A2 | Đúng: cửa sổ cố định `floor(tick/60)` (như `ENGINE_CAP`, `index.ts:125`) cho phép `cap` ở tick 59 + `cap` ở tick 60. Cửa sổ trượt cần vòng 60 ô mỗi mục tiêu (≈ 60 số / boss, rẻ) nhưng khác cách `ENGINE_CAP` đang làm. Đề xuất kỹ thuật: **giữ cố định**, tick gốc = `w.tick` toàn cục (như `ENGINE_CAP`), và định nghĩa `engineDmgMax1s` của Helen bằng **cùng** cửa sổ (log `sec = floor(tick/60)` trong sự kiện); trần trượt bất kỳ ≤ 2 × cap | chuyển Mia: PD [TẠM] chọn cố định hay trượt |
| M5 | Chốt J4 + GA3: trần áp lên số trừ máu thật. Đường cỗ máy lên boss: **bỏ** `mitigate(def)`, buff `damage`, đòn hiểm, chí mạng, biến thiên (như `hitEnemy :1837-1843` cho `engine`); **giữ** `exposedDamageMul` và `trial.damageMul` (cơ chế boss, rồi mới kẹp) | Mia thêm AC mỗi hệ số |
| M6 | Đúng (K1). C4 thêm boss làm mục tiêu và nguồn kích cho cả 3 kiểu (GA4..GA7). Tiêu chí 3-2 nên là "sát thương `eng` lên boss > 0 và ≤ cap", không `engRun > 0` | Mia sửa 3-2, thêm 1 AC / kiểu |
| S1 | Mã khớp PD-591 (`cost: 0`, `auto: true`, `talents.ts:61` `TALENT_GAIN` 2 / 3 / 3 / 4), không khớp "giá 3" | chuyển Mia |

## 7. Cờ `t4Live = false` giống 0.9.6 từng bit, và tắt → bật → tắt không rò
| # | Kiểm | Lệnh | Ghi chú |
|---|---|---|---|
| B1 | Golden 35/35 + bitparity 3/3 ở cờ thật (false) | `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts` | không tạo lại `src/sim/golden/*` |
| B2 | Golden ở `t4Live = true` mà **không** sửa `src/sim/golden` | test mới `src/sim/engines/armorGolden.test.ts`: nhập `scenarios.ts`, dựng content `t4Live: true` (mẫu `lanesMinor.test.ts:20`), so với `baseline.json` | golden không có `engines` nên phải bằng nhau |
| B3 | `git diff --stat v0.9.6 -- src/sim/golden` | chỉ dòng `alchemist` trong `WEAPON` của S97-12 (TECH-DUOC-SI §4) | 0 dòng mới của Giáp |
| B4 | Trận có cỗ máy + boss + tinh anh, `t4Live = false` = 0.9.6 | `src/sim/engines/armorParity.test.ts` + ảnh băm `armorParity.v096.json` **chụp trên tag `v0.9.6`** trước khi có mã Giáp (C0, như `lanesMinor.fa718cd2.json`, không sinh lại): 3 nghề × Lối T0 / T3 × boss vùng 1..5 + 1 tinh anh, 3600 tick, băm như `bitparity.test.ts` + máu boss | đây là test chứng minh "PD-525 giữ" bằng máy |
| B5 | Không rò trạng thái | cùng tệp B4: chạy content false → băm A; true → băm B (≠ A khi có boss); false lần nữa **trong cùng tiến trình** → băm A' = A | trạng thái Giáp chỉ ở trong đối tượng `Engines` (theo World); `registry` (`index.ts:16`) chỉ giữ móc, không giữ số; cấm biến cấp module trong `armor.ts` (review) |
| B6 | Save | bật / tắt không ghi / xoá cờ (`laneOfLoadout` kẹp ở `lanes.ts:55`, `talentMaxTier` `talents.ts:15`); T4 là nút `auto` không có cờ mua | AC-097G-5-7 |
| B7 | Bench (PLAN dòng 137) | `npx vitest run src/sim/engines/bench.test.ts` mở rộng: 6 ghế, Lối T4, 1 boss + tinh anh, 3600 tick, ≤ 2 ms / tick (ngưỡng PD-518) | 30 fps trên máy thật: Tester, TBD + PIC nếu chưa có máy |

## 8. Chia commit cho Dev và ước
Lệnh cổng **mọi** commit: B1 + B3 + `npx tsc --noEmit` + `node tools/check-boundaries.mjs` + `grep -rnE 'Math\.random|Date\.now' src/sim` (chỉ dòng cũ). Hồi quy chỉ phần bị ảnh hưởng (`npx vitest related <tệp đổi>`).

| C | Thẻ · người | Việc | Lệnh kiểm riêng | Agent-ngày |
|---|---|---|---|---|
| C0 | S97-19 · Hank | Chụp `armorParity.v096.json` trên `v0.9.6`, thêm test B4 (phần false) | `npx vitest run src/sim/engines/armorParity.test.ts` xanh trên mã chưa đổi | 0,5 |
| C1 | S97-19 | `engineArmor` vào `combat.json` + zod (AC-1-1, 4-1) | `npx vitest run src/content` | 0,25 |
| C2 | S97-19 | `armor.ts` + cờ ở `engineOptionsFor` + trần tinh anh trong `Engines.damage` (GA2) + vỡ giáp tinh anh (`stunEnemy`) | `npx vitest run src/sim/engines` (`armor.test.ts` bảng 1-3, 1-4, 1-5, 2-1, 2-3, 2-5, 2-8, 2-9) | 1 |
| C3 | S97-19 | Tách đuôi `takeHit` thành hàm chung (thuần, không đổi thứ tự) | B1 + `npx vitest run src/sim/boss` (boss*, live*) | 0,25 |
| C4 | S97-19 | Boss làm mục tiêu + nguồn kích: đường cỗ máy lên boss (GA3), 6 chỗ gọi `onHit` (GA4), `query` / `stacks` / chain (GA5..GA7) | `armor.test.ts` 1-2, 1-7, 1-8, 1-9, 3-2..3-6 + 1 ca mỗi kiểu (M6) + B4 + B5 | 1,75 |
| C5 | S97-19 | Vỡ giáp boss: chỉ hình + thanh về 0 (PD-675, **không** thêm `stunUntil`); `armorBreak` → `MazeScene` clip `shockwave` | 2-2, 2-4, 2-6 + `npx vitest related src/game/scenes/MazeScene.ts` | 0,5 |
| C6 | S97-19 | Co-op n = 2, 3, 6 (PD-677): thanh dư chỉ ở host, không vào snapshot; `armorBreak` 1 sự kiện (AC 9-6 bỏ theo PD-677); bench B7 | `npx vitest run src/party src/sim/engines/bench.test.ts` + `npx playwright test tests/e2e/lan_party*` | 0,75 |
| C7 | S97-20 · Will | Nhánh T4 trong `talentLaneTier` theo PD (S1 / M1); kẹp T3 khi tắt giữ | `npx vitest run src/domain/character src/sim/engines/lanes*.test.ts` + B2 | 0,75 |
| C8 | S97-20 | UI nút T4 (`talentTab.tsx:60-61`), chiêu lớn T4 vào Kho chiêu (AC-6-1, 6-2) | `npx playwright test tests/e2e/talent_t4_lock*` + `talent_t4_*` mới ở 667×375 và 932×430 | 1,5 |
| C9 | S97-20 | Clip T4 6 Lối 2D + 3D, màu Kim cyan (AC-092-17-3 / 17-8, AC-6-5..6-7) | e2e `x13` mở rộng (đưa vào `tests/e2e`, M7) | 1,25 |
| C10 | S97-20 · cổng | Lật `t4Live` theo báo cáo S97-23 (8-6 / 8-7) | B1 + B2 + `talents.test.ts` | 0,25 (trong ước) |
| | | **S97-19** | | **5 (4–6,5)** |
| | | **S97-20** | | **4 (3–5)** |

Ghi lại, đã chốt (không mở lại): buff Dược Sĩ gặp vật bổ trợ K-393 cùng loại thì **lấy lớn nhất, không nhân** (Jarvis quyết 31/12); cờ cho 0.9.8 làm theo phương án **P1 `hello.x`** (TECH-DUOC-SI §12).

**Đường găng cả sprint (cập nhật):** Dược Sĩ S97-12 (2,5) → S97-13 (5) → S97-18 (2) = 9,5. Giáp: C0..C2 chỉ đụng `src/sim/engines/*` + `combat.json` nên chạy **song song** S97-13; C3..C5 đụng `boss/base.ts` / `world.ts` / `skills.ts` = tệp của người S97-13 (TECH-DUOC-SI §7) ⇒ **sau** S97-13. Nếu Hank làm cả hai: S97-12 (2,5) → S97-13 (5) → C3..C6 (3,25) → S97-23 lượt cuối (≈ 1) = **≈ 11,75 agent-ngày lịch**, dài hơn Dược Sĩ 2,25. Giảm được bằng cách giao S97-19 cho 1 BE khác bắt đầu C0..C2 ngay (vẫn phải chờ S97-13 cho C3..C5): ≈ 11. T4 (S97-20) đi song song sau C7; C7 cần PD S1 / M1 trước. Tổng dev 0.9.7: Dược Sĩ 19 + Giáp / T4 9 = **28 agent-ngày** (không gồm S97-21, soát, đo).

## 9. Đối chiếu PD-674..677 và câu còn chuyển Mia
PD-674..677 (Mia, K-251231-669) tới trong lúc viết; đọc trước push. Kế hoạch trên đã theo các PD này:
| # | Câu | PD | Kế hoạch dùng |
|---|---|---|---|
| P1 (S1 + M1) | T4 mở thế nào | PD-674: theo PD-591, tự mở khi xong `TL-<nghề>-40`, không tốn điểm, **bỏ** mở sớm 35 + ⭐4 | C7 viết nhánh T4 trong `talentLaneTier`; C8 bỏ chữ `talentTab.tsx:60-61` |
| P2 (A1) | Bé T0 mặc định có chịu Giáp | PD-676: có; "từng bit" chỉ khi `t4Live = false`; AC 7-3 chỉ so quái thường | B4 / B5 như mục 7 |
| P3 (A2) | Cửa sổ trần | PD-676: cố định `floor(tick/60)`, tick toàn cục, Helen đo cùng thước | C2 |
| P4 (Q-Ben-G1 / M3) | Choáng boss | PD-675 [TẠM, chờ K-660]: **không** thêm choáng; vỡ giáp boss = thanh về 0 + hình. Ben đồng ý (kỹ thuật không có đường sẵn, mục 5) | C5; tinh anh vẫn `stunEnemy` |
| P5 (M2) | Tinh anh | PD-675: cờ spawn `elite` + Golem `role: elite` | GA2: `e.elite \|\| e.def.role === 'elite'` |
| P7 (M4 / M5 / Q-Ben-G4) | Bất tử, thứ tự trần | PD-675: bất tử không vào trần, không nạp thanh; trần lên số trừ máu thực; giữ `exposedDamageMul` | J4, J5, GA3 (khớp; Ben thêm: giữ cả `trial.damageMul`) |
| — | Đo, thẻ map, máy cũ | PD-677: đo `medium` n = 1 (36 lượt), thẻ map = mức boss, co-op kiểm n = 2, 3, 6, **bỏ** AC 9-6 | C6, B7 |

Còn chuyển Mia (không chặn code C0..C6):
| # | Câu | Mặc định kỹ thuật đề xuất |
|---|---|---|
| P1b | T4 có còn bị "trần theo nút" không (PD-591: chưa mua nút = T0, nút nhỏ ≤ T2, nút lớn ≤ T3; T4 chưa có luật nút) | T4 = đã đạt T3 theo nút **và** xong `TL-<nghề>-40`; không đòi nút mới (không thêm nút) |
| P6 (A5) | Biên phần chiêu kho của chiêu lớn T4 (AC-097G-6-4) | biên chiêu kho T3 cùng nghề, số lấy từ dữ liệu (Kane) |

## 10. Trả lời QC (K-251231-684)
Nguồn: `Docs/qa/REVIEW-TC-097G-V102.md` v1.00 (Anna, `origin/docs/tc-093` @7a9c05b5: M-3, T-4); `US-097-GIAP-T4.md` v1.02 (AC-097G-5-2, 6-4, 7-8, 9-2); `PO-DECISIONS.md` PD-674, PD-680; mã `origin/release/0.9.7` @f3573ce1 (các dòng `talents.ts` dưới đây trùng @6d043e85 của mục 3), đọc bằng `git show` / `git grep`, không sửa mã. Chỉ đề xuất; không thêm nút, khoá dữ liệu hay tính năng.

### 10.1 Biên chiêu lớn T4 của Hộ vệ (M-3, PD-680 P6): đề xuất cho Mia ghi PD
Dữ liệu (đọc 31/12): chiêu kho T3 (ô SPACE, `unlock: pack_3`, id `_3`) mỗi nghề đúng 1 chiêu: `star_rain_3` (Xạ thủ, `rain` 2,2 × 3 đợt, hồi 16 s), `light_storm_3` (Pháp sư, `rain` 2,4 × 3 đợt, hồi 16 s), `light_dome_3` (Hộ vệ, `shield` 3,5 s, 360°, hồi 18 s, **0 sát thương**). Chiêu lớn T4 Hộ vệ (`engines.json`): `tal_khien_day_len_t4` Khiên Bùng (`shield` 5 s, 360°, `healTeamPct` 0,1, hồi 30 s, 0 sát thương) và `tal_giao_xuyen_nay_t4` Giáo Rền (`slam` `damageMul` 4,8, hồi 30 s).
| Phương án | Luật | Hộ vệ ra số | Chi phí / rủi ro |
|---|---|---|---|
| **G-a (Ben khuyên)** | Biên = **hiệu ứng chính** của chiêu kho T3 cùng nghề, **chia theo hồi chiêu** (cùng đơn vị "mỗi giây" như AC 6-4). Xạ thủ / Pháp sư: hiệu ứng chính là sát thương → hệ số/s = `damageMul` × `waves` ÷ hồi (s): 0,41 / 0,45. Hộ vệ: hiệu ứng chính là khiên → **tỉ lệ phủ khiên** = `durationMs` ÷ `cooldownMs` = 3 500 ÷ 18 000 = **0,194** | Khiên Bùng 5 000 ÷ 30 000 = 0,167 ≤ 0,194 → trong biên. Giáo Rền (Hộ vệ không có chiêu kho T3 sát thương): lấy biên sát thương thấp nhất của chiêu kho T3 hai nghề kia, 0,41/s; Giáo Rền 4,8 ÷ 30 = 0,16/s → trong biên. Phần hồi của Khiên Bùng (0,1) không có số T3 cùng nghề: so biên hồi một lần `healTeamPct` 0,04–0,15 (TECH-DUOC-SI §11.4 B12a) | Không thêm trường: mọi số đọc từ `skills.json` / `engines.json`, TC đo bằng script đọc dữ liệu. Vì sao chia theo hồi: T4 hồi 30 s, T3 hồi 16–18 s; so thẳng `durationMs` (5 s > 3,5 s) sẽ đỏ oan dù khiên phủ ít hơn |
| G-b | Hộ vệ chỉ đo phần `engine` ≤ `cap`; phần chiêu kho ghi "không áp" kèm lý do (chiêu T3 cùng nghề không có sát thương) | Không có số | Rẻ nhất, nhưng phần kho của Hộ vệ không bao giờ đỏ (đúng lỗ hổng Anna nêu ở M-3 b) |
Cách xác định "chiêu kho T3 cùng nghề" cho TC (M-3 c): chiêu trong `skills.json` có `classId` = nghề, `unlock` = `pack_3` (id hậu tố `_3`, phím SPACE); biến thể `_v` không tính. Hiện mỗi nghề đúng 1 chiêu.

### 10.2 AC-097G-5-2: đường mã để T4 mở theo PD-680 (đạt T3 theo nút **và** xong `TL-<nghề>-40`)
Sửa ở C7 (S97-20). Khi `t4Live = false`, `talentMaxTier` = 3 nên cả hai sửa đều là nhánh chết, giữ 0.9.6 từng bit.
| # | Tệp:dòng | Hiện tại | Sửa |
|---|---|---|---|
| 1 | `src/domain/character/talents.ts:154` | vòng cổng chỉ duyệt `x.auto && x.tier <= 3` | `x.tier <= talentMaxTier(content)`: nút `<lối>.t4` (`gate.story` = `TL-<nghề>-40`, `talents.json:70-83` …) vào vòng; vòng dừng ở Thử Lòng đầu tiên chưa xong (`:156-157`) nên `gate` = 4 chỉ khi xong cả TL-10..40 |
| 2 | `talents.ts:160` (trần theo nút ở `:152`, tối đa 3) | `Math.min(cap, gate, talentMaxTier(content))` | `Math.min(cap === 3 ? 4 : cap, gate, talentMaxTier(content))`: T4 không có luật nút riêng, chỉ cần đã **đạt T3 theo nút** (≥ 2 nút hoặc 1 nút giá ≥ 2, `:152`); không thêm nút (PD-680) |
| 3 | `src/domain/character/classKit.ts:182-184` | chiêu lớn vào kho khi `owned.has(n.id)`; nút `.t4` là `auto`, không bao giờ có cờ (`nodeState` trả `prev` ở `talents.ts:45`) → T4 đạt rồi chiêu lớn vẫn **không** vào kho | Nút `auto` của nhánh Lối: điều kiện là `talentLaneTier(content, classId, b.laneId, flags) >= n.tier` thay cho `owned`; Lối nào vào kho theo AC-097G-6-1 / 7-8 |
| 4 | Tự nhận tầng 4, không sửa | `lanes.ts:43` (cỗ máy, `lane.tiers[4]` có ở `engines.json:138` …), `engineFxView.ts:29`, `laneOfLoadout` (`lanes.ts:52-57`, đã nhận `t` 0..4, kẹp theo `talentMaxTier`) | Thêm vitest: đủ / thiếu từng điều kiện |
| 5 | `src/ui/talentTab.tsx:59-61` | còn chữ "⭐4 → mở sớm ở cấp 35" | Bỏ theo PD-674 (C8, đã ghi mục 9); trạng thái T4 trên tab: chưa cấp 40 → 🔒, chưa xong `TL-<nghề>-40` → 📜 |
Đề xuất chữ AC-097G-5-2 (Mia / BA sửa; T-4 của Anna): Tiền điều kiện "Lối **đạt T3 theo nút** (≥ 2 nút hoặc 1 nút giá ≥ 2) và đã xong `TL-<nghề>-40`"; ca âm: (a) chưa đạt T3 theo nút, đã xong TL-40 → `talentLaneTier` < 4; (b) đạt T3 theo nút, chưa xong TL-40 → 3; (c) cấp 39 xong TL-40 chỉ dựng được bằng **ép dữ liệu** (`minLevel: 40`, `talentQuests.json:120`); `talentLaneTier` không đọc cấp nên ca (c) ra 4, 🔒 là việc của tab. Gỡ `[TẠM Ben, Q-Ben-G6]`.

### 10.3 AC-097G-9-2: tên trường công theo ghế
`bossDefeated` hiện có `seat` (ghế đánh đòn cuối) và `credit` (các ghế có mặt, `world.ts:715` `creditSeats`) ở `boss/base.ts:413`, kiểu ở `sim/types.ts:124`; `credit` đã dùng nên **không** dùng lại tên này.
- Tên đặt: **`dmgShare`** (`dmgShare?: number[]`). Chỉ số mảng = ghế (0..n − 1); giá trị = phần trăm **nguyên** máu boss bị trừ thực (sau Giáp / trần / `mitigate`, gồm đòn cỗ máy và độc) do ghế đó gây; tổng **đúng 100** (chia phần dư lớn nhất, hoà thì ghế nhỏ trước); ghế có số trừ thực > 0 thì ≥ 1. Đòn không có ghế (`seat` −1) không tính.
- Chỉ phát khi `t4Live = true` (vắng khi tắt), để golden n = 1 và bản tắt giữ từng bit. Bộ đếm theo ghế đặt trong boss, cộng ở `takeHit` bằng số `got`; không thêm tin mạng mới (khách đọc từ sự kiện như `credit`).
- AC đo: `sum(dmgShare)` = 100; mỗi ghế có ≥ 1 đòn trúng (`got` > 0) thì `dmgShare[ghế]` ≥ 1. June / Mia thay "TBD" bằng `dmgShare`.

## Tư duy phía sau
Nguồn: mã `release/0.9.7` @ 6d043e85 đọc bằng `git show` / `git grep`, 1 probe vitest trên bản xuất; US v1.00, review Celine, PD-525 / 591 / 662..666. Lựa chọn: đặt Giáp ở **một cửa** `Engines.damage()` thay vì cờ `engine` trong `hitEnemy`, vì độc Dược Sĩ cũng dùng `engine: true`; đọc cờ ở **một chỗ** `engineOptionsFor` để "tắt = 0.9.6" là nhánh chết như cách cỗ máy 0.9.1 đã giữ golden. Ảnh băm tắt chụp trên `v0.9.6` trước khi viết mã (theo tiền lệ `lanesMinor`), vì so hai trạng thái cùng mã mới không chứng minh được "giống 0.9.6". Giả định: Hank làm S97-13 rồi S97-19 (theo SPRINT); ước dựa trên S96-07 / TECH-DUOC-SI §7. Độ tin cậy: cao cho K1..K4 (có tệp:dòng và probe); trung bình cho ước C4 (3 kiểu động cơ đổi kiểu mục tiêu). Mindset: DV3 (không tin nơi gọi), DV8 (lỗi để lộ: T4 không đạt được), DV7 (save không xoá cờ).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Thêm mục 10 "Trả lời QC": biên chiêu lớn T4 Hộ vệ (G-a: theo hiệu ứng chính chia hồi chiêu, khiên 0,194; G-b: không áp) chờ Mia ghi PD; đường mã T4 theo PD-680 (`talents.ts:154`, `:160`, `classKit.ts:182`, `talentTab.tsx:59-61`) và chữ đề xuất AC-097G-5-2; tên trường công `dmgShare` cho AC-097G-9-2 (K-251231-684) | (Tech Lead) Ben |
| v1.00 | 2026-12-31 | Bản đầu: 15 đường Giáp đặt cạnh TECH-DUOC-SI §2, trả lời Q-Ben-G1..G5 và M1 / M3 / M4 / M5 / M6 / A1 / A2 / S1 của review Celine (probe A1, M1), cách giữ `t4Live=false` = 0.9.6 (B1..B7), 11 commit, ước S97-19 5 / S97-20 4, đường găng ≈ 11,75; đối chiếu PD-674..677, còn 2 câu chuyển Mia (P1b, P6); thẻ K-251231-660 (S97-08) | (Tech Lead) Ben |
