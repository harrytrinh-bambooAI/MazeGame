Phiên bản: v1.07 · 2026-12-31

# 0.9.7 · Giáp Cỗ Máy + mở T4 · User Story + AC Dev-Ready

Thẻ K-251231-654 (S97-07) · (PO) Mia (PO-1, mang mindset BA theo roster) · Sprint 0.9.7 (`SPRINT-097.md` v1.00 §4). Trạng thái: v1.01 sửa theo `REVIEW-US-097-GIAP-T4.md` (Celine, 26 phát hiện, bảng xử lý ở mục 6); chờ Ben trả lời K-660 (`TECH-GIAP-T4-097.md`, chưa có trên nhánh khi viết v1.01: các AC phụ thuộc Ben ghi [TẠM] kèm mặc định an toàn) và Celine soát lại; chưa có TC (S97-11, June).
Nguồn (đọc 31/12/2026, nhánh `origin/docs/us-093` @ b32a5c11; mã `origin/release/0.9.7`):
- `Docs/product/SPRINT-097.md` v1.00: thẻ S97-07 (mục 4), dòng "Giáp Cỗ Máy + mở T4" (mục 5), Q-H1.
- `Docs/product/PO-DECISIONS.md` v1.75: PD-499, 500, 516, 525, 532, 591, 656, 658, 660, 661, 662..665 và PD-674..677 (v1.01).
- `Docs/product/REVIEW-US-097-GIAP-T4.md` v1.00 (Celine, 7004629e).
- `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.06: Mục 0.2, 0.3 (đường cong, mốc ~130), 0.9 (dòng 142 đến 144: Giáp Cỗ Máy, chơi chung, thẻ map).
- `Docs/product/US-091.md` v1.01 và `US-092.md` v1.04: khung tầng T0 đến T4 (giá và cổng cấp T4 **bị PD-591 thay**: T4 `auto`, cost 0), `t4Live`, AC-092-15-3 (hoãn 0.9.7), AC-092-17-3 / 17-8.
- `Docs/product/BOSS-DIFFICULTY.md` v1.01 (mức boss `medium` / `hard` / `very_hard`); `Docs/product/NGUONG-DO-NGHE-AN.md` v1.00 dòng 39 (Giáp và T4 đo theo PD-660, không theo tài liệu đó).
- `.claude/DECISIONS.md`: K346-DONE (T4 chỉ có vitest), K349-DONE, K373-DONE, FIX-BATCH-DONE (clip T4, J4), 29/12 12:43 "HARRY-GIU-TIEN-DO", K623 / K624 (kitDmgMul mọi đường boss).
- Mã thật `release/0.9.7` (grep 31/12): `talents.json:4 "t4Live": false`; `talents.ts:13,15` (`talentT4Live`, `talentMaxTier`); `talents.ts` `nodeState` / `talentLaneTier` (nút `auto` T1..T4 cost 0, điểm theo Thử Luyện `TALENT_GAIN`); `lanes.ts` `laneOfLoadout` / `talentMaxTier` (host kẹp tầng ≤ 3 khi `t4Live` tắt); `engines/index.ts:13` (`ENGINE_CAP` 8 mỗi tick, 64 mỗi giây), `:100` (`damage()` gọi `w.hitEnemy(..., { engine: true })`); `world.ts:1838` (`engine` bỏ `kitDmgMul`); `boss/base.ts` (`takeHit`); `engines.json` (6 Lối, mỗi Lối 1 chiêu lớn T4 `unlock: talent_t4`); `talentTab.tsx` (cổng nhả khoá T4, Kho chiêu).

**Chỉ tài liệu, chưa chạy test, chưa sửa mã.** Số nguồn gọi là [TẠM] giữ [TẠM] và nằm trong dữ liệu; AC so với dữ liệu hoặc công thức, chỉ so cứng số đã có trong PLAN / PD. Mã US / AC dùng tiền tố `US-097G-` / `AC-097G-` (G = Giáp, T4) để không trùng `US-097-n` của tệp Dược Sĩ (Celine).

## 0. Phạm vi và luật cứng

**Làm (đúng SPRINT-097 S97-07):**

| # | Cụm | US |
|---|---|---|
| A | Trần sát thương cỗ máy mỗi giây lên boss / tinh anh, áp cả chơi một mình | US-097G-1 |
| B | Phần dư thành vỡ giáp (choáng ngắn + nổ lớn) | US-097G-2 |
| C | Cỗ máy đánh được boss qua `takeHit` (xử lý PD-525 "Lối không đánh boss") | US-097G-3 |
| D | Thẻ map khó thêm giáp dày hơn | US-097G-4 |
| E | Mở T4: tự mở theo PD-591 (không tốn điểm, cấp 40 + Thử Lòng), nhả khoá, save cũ | US-097G-5 |
| F | Chiêu lớn T4 vào Kho chiêu, hiển thị T4 (gồm 2 AC hở của 0.9.2) | US-097G-6 |
| G | 3 nghề cũ n=1 trước / sau, Sát Thủ, Dược Sĩ | US-097G-7 |
| H | Cổng đo trần boss và điều kiện bật T4 (PD-660) | US-097G-8 |
| I | Chơi chung (host tính, trần theo mục tiêu, máy cũ) | US-097G-9 |
| J | Điều kiện chung (cổng mọi thẻ code) | US-097G-10 |

**Không làm (ngoài phạm vi, không đẻ thêm):** nghề Dược Sĩ (`US-097-DUOC-SI.md`, Celine); động cơ Lối riêng cho Sát Thủ / Dược Sĩ (PD-648, PD-658); Phản Ứng Hệ (Q-H2); số động cơ / Lối / tầng mới ngoài 6 Lối đã có; PHƯỚC, NHÂN BẢN, DỒN, HỒI TIẾP (lộ trình sau); đổi cổng cấp T4 (PD-591, giữ nguyên); nối lại đường mở sớm cấp 35 + ⭐4 (PD-674: bỏ); cờ giao thức mới để chặn máy lệch bản (PD-677: máy lệch bản không hỗ trợ ở 0.9.7); đổi `armorMs` / `armorCdMs` (giáp tự bọc của boss theo `bossDifficulty`, xem từ điển); sửa kỹ thuật ngoài danh sách thẻ S97-19 / 20; TC (S97-11, June); số cân bằng cuối (Helen đo, S97-23); đổi lộ trình (chỉ Harry).

**Luật cứng cho mọi US (kiểm bằng máy, xem US-097G-10):**
1. **Một cờ duy nhất `talents.t4Live`** (không thêm cờ mới, PD-662). `t4Live = false` thì **cả** T4 **lẫn** Giáp Cỗ Máy tắt, game y như `v0.9.6` từng bit: cỗ máy không đánh boss (PD-525 giữ), tinh anh không trần, T4 khoá (PD-516). **Phạm vi "từng bit" CHỈ áp khi `t4Live = false` (PD-676).** Khi `t4Live = true`, mọi bé có cỗ máy (kể cả Lối T0 mặc định) chịu Giáp ở boss và tinh anh; chỉ quái thường giữ y như 0.9.6.
2. **Golden 0 khác biệt:** `npx vitest run src/sim/golden` đạt 35/35 và bitparity 3/3 ở **cả hai** trạng thái `t4Live`; `git diff --stat v0.9.6 -- src/sim/golden` = 0 dòng; không tạo lại `src/sim/golden/*`. Golden n=1 không bật cỗ máy (không `engines`), nên Giáp không được chạm.
3. Giáp chỉ áp cho **sát thương gắn `engine: true`** (cỗ máy) lên **boss** và **tinh anh** (cờ `elite` ở spawn, xem từ điển); đòn thường, chiêu kho, chiêu lớn bấm tay, đạn, pet **không** bị trần và không đổi số.
4. `src/sim`: 0 lần `Math.random` / `Date.now`; Giáp không rút `rng`; `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch.
5. Giao diện: không cuộn dọc ở **667×375** và **932×430** (kể cả vùng an toàn dưới 21 px); nút ≥ **44 px**; icon trước chữ, chữ ngắn; `--sa-*`; giảm chuyển động.
6. **Luật trẻ em:** không PvP, không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không streak; 0 chữ "giết"; quái / boss "ngất" rồi tan thành đom đóm; vỡ giáp **không gây sát thương lên bé**; phong cách anh hùng ngầu.
7. Tên nhân vật Bơ / Sữa / Kem; nghề Hộ vệ `guardian`, Pháp sư `mage`, Xạ thủ `ranger`, Sát Thủ `assassin`, Dược Sĩ `alchemist` (tên mã do Ben xác nhận ở S97-02).

## 1. Từ điển (dùng đúng chữ này trong code, AC, TC)

| Từ | Nghĩa |
|---|---|
| Cỗ máy | động cơ của Lối (LAN `spread`, TÍCH `stack`, CHUỖI `chain`); sát thương **LAN / TÍCH** đi qua `damage()` với `engine: true`; **CHUỖI** không tự gây sát thương mà thả chiêu của bé (tốn mana, chờ hồi), nên là sát thương chiêu, không `engine` (PD-689) |
| Lối | một hướng Trấn Phái gồm 5 tầng T0 đến T4; hiện có **6 Lối** (3 nghề cũ × 2) |
| T4 | tầng cuối, **tự mở, không tốn điểm** (PD-591: nút `auto`, cost 0; mở khi xong Thử Lòng cấp 40), có 1 chiêu lớn `unlock: talent_t4` (6 chiêu: Khiên Bùng, Sét Phủ, Phát Bắn Hạ Gục, Giáo Rền, Phép Vòng, Hạ Rền) |
| `t4Live` | cờ dữ liệu `talents.t4Live` (`talents.json`); `false` ở 0.9.6, đổi `true` chỉ khi cổng đo (US-097G-8) Đạt |
| Giáp Cỗ Máy | luật trần sát thương cỗ máy lên boss / tinh anh mỗi giây theo % máu tối đa, phần dư tích thành vỡ giáp (PLAN 0.9) |
| Boss | `kind: boss`, nhận sát thương qua `takeHit` (đường `bossHit`) |
| Tinh anh | Enemy có **cờ `elite` ở spawn** (`maze/generate.ts`; nhân máu ×2,2 ở `enemy.ts`; áp cho quái bất kỳ kiểu), **và** Golem Thạch Anh (`role: elite` trong `enemies.json`, vùng `crystal_mine`, PD-675); nhận sát thương qua `hitEnemy`. **Không** dùng "`role: elite`" làm định nghĩa chung |
| Trần | `cap = floor(maxHp × pct)` mỗi cửa sổ giây của **một mục tiêu**, cộng mọi ghế (mọi bé); **tinh anh có sàn 1:** `cap = max(1, floor(maxHp × capPctElite × diff))` (PD-685) |
| Dư | phần sát thương cỗ máy vượt trần, không trừ máu |
| Thanh dư (`armorGauge`) | tổng dư tích theo từng mục tiêu, chỉ sống ở host |
| Vỡ giáp | khi thanh dư ≥ `breakMul × cap`: mục tiêu choáng `stunMs` + hiệu ứng nổ, thanh về 0 |
| Giáp tự bọc của boss | `armorMs` / `armorCdMs` trong `combat.json` `bossDifficulty` (đã có, **khác** Giáp Cỗ Máy; giữ nguyên, không đổi) |
| Mức boss | `medium` (Dễ) / `hard` (Vừa) / `very_hard` (Khó), bộ chọn có sẵn (BOSS-DIFFICULTY; nhãn ⭐ / ⭐⭐ / ⭐⭐⭐) |
| ⭐ | Độ Thuần Thục của Lối (`mastery`); **không còn dùng để mở T4** (PD-674 bỏ đường mở sớm) |
| Thử Lòng | thử luyện mốc 40 (`TL-<nghề>-40`, `minLevel: 40`), cần xong để T4 tự mở |
| Kho chiêu | tab 📖 ở Balo → Sách, chiêu theo dòng, 3 ô K / L / Space |

## 2. Giả định TẠM của BA (không hỏi Harry; Ben soát; độ tin cậy ghi cạnh)

| # | Giả định | Vì sao | Tin cậy |
|---|---|---|---|
| G1 | Mục tiêu bị trần là **một mục tiêu** (id), cộng sát thương cỗ máy của **mọi ghế**; không trần riêng từng bé | PLAN 0.9 "lên một mục tiêu"; chơi chung theo `partyScale` | 70 % |
| G2 | `maxHp` dùng để tính trần là `maxHp` thực của mục tiêu **sau** khi nhân `bossHp`, `partyScale`, mức boss (số đang hiển thị trên thanh máu) | trần theo % phải khớp máu bé nhìn thấy | 75 % |
| G3 | Cửa sổ giây **cố định** `floor(tick / 60)`, tick toàn cục như `ENGINE_CAP.perSecond` (không trượt); đo ở 8-2 cùng thước (PD-676) | tái dùng mốc có sẵn, không thêm bộ đếm giờ mới | 65 % |
| G4 | Hết trần thì **không** gọi `hitEnemy` / `takeHit`, không số nổi "0", không hiệu ứng trúng | tránh hiệu ứng rác 64 lần mỗi giây | 70 % |
| G5 | Thanh dư **không tự giảm**; sau mỗi vỡ giáp về 0; trong thời gian hồi vỡ giáp, dư **không tích** | ít luật nhất, không thêm bộ đếm; chống choáng liên tục | 55 % |
| G6 | "Nổ lớn" của vỡ giáp chỉ là **hình + choáng**, không thêm sát thương lên mục tiêu (sát thương đã bị trần, nổ không được lách trần) | PLAN 0.9 "boss không bị hạ một đòn" | 70 % |
| G7 | Chiêu lớn T4 do bé bấm tay đi đường chiêu kho (SkillDef) như 3 chiêu kho khác; phần nó **kích nổ do cỗ máy** (đi qua `damage()`) bị trần như mọi sát thương `engine: true` | PD-500 lo "T4 quét ≥ 400 phá boss": trần phải chặn đúng chỗ đó | 50 % (Ben xác nhận, Q-Ben-G2) |
| G8 | "Thẻ map khó" = **mức boss** `hard` / `very_hard` của bộ chọn có sẵn; tinh anh cùng map theo cùng mức; không thêm bộ chọn mới | PLAN 0.9 "độ khó do bé chọn"; không đẻ thêm màn | 65 % (PD-677: PO chốt "thẻ map" = mức boss, PLAN 0.9 dòng "thẻ map (G6): độ khó do bé chọn") |
| G9 | `t4Live = false` ở tag nếu cổng đo không Đạt; Dược Sĩ vẫn phát hành (PD-660) | PD-660, Q-H1 mặc định | 80 % |

## 3. Thứ tự làm (gợi ý cho Jarvis; Ben chốt)

1. US-097G-10 (cổng) và US-097G-1 + 2 + 3 (S97-19, Justin / Hank): trần, vỡ giáp, đường boss.
2. US-097G-4 (thẻ map) sau US-097G-1 (cần dữ liệu trần).
3. US-097G-5 + 6 (S97-20, Will): mở T4, Kho chiêu, UI. Có thể chạy song song bằng `t4Live: true` trong test.
4. US-097G-7 + 9: kiểm n=1, nghề ẩn, chơi chung.
5. US-097G-8 (S97-23, Helen): đo trần boss lượt giữa Pha B và lượt cuối; **quyết định đổi `t4Live` chỉ sau lượt cuối**.

## 4. Các User Story

### US-097G-1 · Trần sát thương cỗ máy lên boss và tinh anh (A)

**Là** bé, **tôi muốn** cỗ máy rất mạnh khi quét quái thường nhưng không hạ boss trong vài giây, **để** trận boss vẫn là thử thách.

Dữ liệu mới (tên khoá TẠM, Ben xác nhận Q-Ben-G3): `combat.json` khoá `engineArmor`.

| Khoá | Mặc định [TẠM] | Nghĩa |
|---|---|---|
| `capPctBoss` | 0,0015 | trần mỗi giây lên boss = 0,15 % `maxHp` (PD-699, thay 4 % của PLAN 0.9; mã còn 0,04 tới khi nối ở 0.9.8); trần boss tính xong không dưới 1 |
| `capPctElite` | 0,10 | trần mỗi giây lên tinh anh = 10 % `maxHp` (PLAN 0.9); trần tinh anh tính xong không dưới 1 (PD-685) |
| `diff.medium` / `diff.hard` / `diff.very_hard` | 1 / 0,75 / 0,5 | nhân vào trần theo mức boss (US-097G-4) |
| `breakMul` | 3 | ngưỡng vỡ giáp = `breakMul × cap` (US-097G-2) |
| `stunMs` | 1000 | choáng khi vỡ giáp (US-097G-2) |
| `breakCdMsBoss` / `breakCdMsElite` | 8000 / 5000 | hồi giữa hai lần vỡ giáp (US-097G-2) |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-1-1 | PLAN 0.9 · S97-07 | `combat.json` | Parse bằng zod | Có khoá `engineArmor` đủ trường: `capPctBoss`, `capPctElite`, `diff.medium` / `diff.hard` / `diff.very_hard`, `breakMul`, `stunMs`, `breakCdMsBoss`, `breakCdMsElite` (tên khoá phẳng theo TECH-GIAP-T4-097 Q-Ben-G3, PD-678); `capPctBoss`, `capPctElite` ∈ (0, 1]; `diff.*` ∈ (0, 1]; `stunMs`, `breakCdMsBoss` / `breakCdMsElite` số nguyên ≥ 0; 0 giá trị `NaN` / âm; thiếu khoá thì nạp lỗi rõ ràng, không rơi về mặc định ngầm | vitest content |
| AC-097G-1-2 | PLAN 0.9 · PD-675 · PD-699 | `t4Live = true`, mức `medium`, boss `maxHp = M`, cỗ máy cố gây `10 × max(1, floor(M × capPctBoss))` trong **một** cửa sổ giây (cố định, AC-097G-1-4) | Chạy 1 cửa sổ | Tổng **số trừ máu thực** (sau mọi nhân tố của `takeHit`, xem AC-097G-1-12) của sát thương cỗ máy lên boss trong cửa sổ = `max(1, floor(M × capPctBoss))` đúng bằng (sai số 0); M kiểm với 5 boss thật (mỗi vùng 1) | vitest bảng `src/sim/engines/armor.test.ts` |
| AC-097G-1-3 | PLAN 0.9 · PD-675 · PD-685 | Như 1-2, mục tiêu là tinh anh (Enemy có cờ `elite` ở spawn, hoặc `role: elite`: định nghĩa ở mục 1) `maxHp = M` | Chạy 1 cửa sổ | Tổng = `max(1, floor(M × 0,10))`; ca biên M = 9: `floor(0,9)` = 0 nên tổng = **1** | vitest bảng |
| AC-097G-1-4 | G3 · PD-676 | Hai cửa sổ cố định liên tiếp `floor(tick / 60)` = k và k + 1 (tick **toàn cục** của sim, cùng gốc với `ENGINE_CAP.perSecond`) | Cỗ máy ngập sát thương cả 2 cửa sổ | Mỗi cửa sổ trừ đúng `cap`; cửa sổ sau **không** mang số dư của cửa sổ trước; 10 cửa sổ liên tục tổng = `10 × cap`. Ghi nhận biên: đổ `cap` ở tick 59 và `cap` ở tick 60 là hợp lệ (2 × cap trong 2 tick liền, mỗi cửa sổ vẫn ≤ cap) | vitest bảng |
| AC-097G-1-5 | luật cứng 3 · A7 | Quái thường (không boss, không tinh anh) | Cỗ máy đánh bất kỳ lượng nào | **Không** trần; mọi số `hitEnemy` bằng bản `t4Live = false` với **cùng đầu vào** từng đơn vị (so ở tầng hàm tính sát thương, không so cả ván: boss mất máu khác sẽ lệch dãy `rng` / loot) | vitest đơn vị so cặp |
| AC-097G-1-6 | luật cứng 3 · A7 | Boss / tinh anh | Bé đánh bằng đòn thường, chiêu kho, chiêu lớn T4 bấm tay, đạn, pet | **Không** bị trần; số sát thương từng đơn vị bằng `t4Live = false` với cùng đầu vào (chỉ phần `engine: true` đổi); so ở tầng hàm tính sát thương của từng đường | vitest đơn vị so cặp |
| AC-097G-1-7 | G4 | Trần đã đầy trong cửa sổ | Cỗ máy gây thêm sát thương | 0 lần gọi `hitEnemy` / `takeHit` cho phần đó; 0 số nổi "0"; 0 sự kiện `bossHit` mới; phần bị chặn vào thanh dư (US-097G-2), **trừ** phần mà `takeHit` trả 0 (AC-097G-1-11) | vitest đếm sự kiện |
| AC-097G-1-8 | PLAN 0.9 "áp cả khi chơi một mình" | Ván 1 bé (n = 1), `t4Live = true` | Đánh boss bằng cỗ máy | Trần áp **y như** ván 2 đến 3 bé (cùng công thức `%` × `maxHp`); không có nhánh "một mình thì miễn trần" | vitest so n = 1 với n = 2 |
| AC-097G-1-9 | G2 | Boss mức `very_hard`, n = 3 (máu đã nhân `bossHp`, `partyScale`, mức) | Tính trần | `cap = floor(maxHp thực × pct × diff)` (tinh anh: `max(1, …)`, PD-685); bảng test có ≥ 6 dòng (3 mức × n = 1, 3) khớp công thức | vitest bảng |
| AC-097G-1-10 | luật cứng 4 | Cùng seed, cùng chuỗi đòn, chạy 2 lần | So băm trạng thái cuối | Bằng nhau (tất định); `src/sim` 0 `Math.random` / `Date.now`; Giáp không gọi `rng` | vitest + grep |
| AC-097G-1-11 | M4 · PD-675 [TẠM] | Cỗ máy đánh mục tiêu mà `takeHit` trả 0 (boss `dormant` / `phase_change` / `defeated`, giáp tự bọc `armorOn`, `guarded()`, hoặc `shieldBlocks`) | Cỗ máy gây sát thương | **Không** tính vào trần, **không** cộng thanh dư, 0 số nổi; hết bất tử thì cửa sổ và thanh chạy như bình thường (không "nạp sẵn" thanh để vỡ giáp ngay khi hết bất tử) | vitest bảng (mỗi trạng thái 1 dòng) |
| AC-097G-1-12 | M5 · PD-675 [TẠM] | Cỗ máy đánh boss qua `takeHit` | Tính sát thương | Trần áp lên **số trừ máu thực** (sau các nhân tố boss được giữ: `exposedDamageMul`, `trial.damageMul`; `mitigate(def)` và buff `damage` đã bỏ ở đường cỗ máy). Đường `engine: true` lên boss **giống** đường `hitEnemy engine: true`: bỏ variance, chí mạng, giảm `def`, buff `damage`, đòn hiểm; **giữ** `exposedDamageMul` và `trial.damageMul` (cơ chế boss, rồi mới kẹp trần; Ben GA3 / M5) | vitest bảng (boss lộ lõi / không lộ lõi) |
| AC-097G-1-13 | M2 · PD-675 · PD-685 | Tinh anh sinh từ spawn `elite: true` (quái bất kỳ kiểu) và Golem Thạch Anh (`role: elite`) | Cỗ máy ngập sát thương 1 cửa sổ | Cả hai chịu trần `max(1, floor(M × 0,10))` như AC-097G-1-3; quái cùng kiểu **không** có cờ `elite` coi là quái thường (AC-097G-1-5) | vitest bảng |

### US-097G-2 · Phần dư thành vỡ giáp (B)

**Là** bé, **tôi muốn** thấy boss "vỡ giáp" choáng một chút và nổ lớn khi cỗ máy của mình rất mạnh, **để** thấy sức mạnh của mình mà boss không gục một đòn.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-2-1 | PLAN 0.9 | Cỗ máy gây `d`, còn `r` trần trong giây (`r < d`) | Xử lý một đòn | Trừ máu đúng `r`; thanh dư của mục tiêu += `d − r`; bảng test ≥ 8 dòng (`d` nhỏ hơn, bằng, lớn hơn `r`; `r = 0`) | vitest bảng |
| AC-097G-2-2 | PLAN 0.9 · G5 | Thanh dư của boss `maxHp = M`, mức `medium` | Chạm `breakMul × cap = 3 × max(1, floor(M × capPctBoss))` | Đúng **1** sự kiện `armorBreak`; thanh về 0; không vỡ khi thanh còn thiếu 1 đơn vị | vitest bảng |
| AC-097G-2-3 | PLAN 0.9 · PD-675 · PD-685 | Tinh anh (định nghĩa mục 1) | Chạm `3 × cap`, `cap = max(1, floor(M × 0,10))` (ca biên M = 9: ngưỡng 3) | Như 2-2 cho tinh anh | vitest bảng |
| AC-097G-2-4 | PLAN 0.9 · PD-675 [TẠM] | Mục tiêu vừa vỡ giáp | Quan sát `stunMs` (1000 ms) | Quan sát được: mục tiêu **không di chuyển, không ra đòn** đúng `stunMs`, rồi chạy lại bình thường. Tinh anh dùng `freezeUntil`. Boss: dùng trạng thái choáng **sẵn có** nếu Ben xác nhận có đường chung (K-660). **Nếu `Boss` base chưa có choáng chung: vỡ giáp chỉ về thanh 0 + hình nổ (AC-097G-2-6), KHÔNG thêm cơ chế choáng mới** (thêm = tính năng mới, cần PO duyệt) | vitest đếm tick |
| AC-097G-2-5 | G5 · A9 | Cỗ máy ngập sát thương 60 giây lên 1 boss (mức `medium`) | Đếm | Số lần vỡ giáp ≤ `ceil(60000 / breakCdMsBoss)` = **8**; tinh anh (ca phụ): ≤ `ceil(60000 / breakCdMsElite)` = **12** (hồi tính **từ lúc vỡ**, không từ lúc hết choáng); tổng thời gian choáng ≤ **8000 ms** (≤ 1/7 thời gian); trong `breakCdMsBoss` (tinh anh: `breakCdMsElite`) sau mỗi vỡ giáp thanh dư **không tăng** | vitest bảng |
| AC-097G-2-6 | G6 · A6 | Sự kiện `armorBreak` | Xử lý | Phát clip `shockwave` (atlas `fx_enemies`) **đúng 1 lần** tại tick vỡ giáp; **không** chớp thêm, không tô màu theo hệ, hình giống nhau khi `elements` bật hay tắt (PD-690); **0** sát thương thêm lên mục tiêu; **0** sát thương lên bé; không kích `onHit` của cỗ máy. "Nổ đủ lớn / đẹp" là việc review PO / Heather, không tính AC đo máy | vitest + e2e |
| AC-097G-2-7 | luật cứng 6 · O2 | **Bỏ (v1.01, PD-677):** không thêm chuỗi hiển thị mới "Vỡ giáp" (trẻ chưa biết đọc; PLAN chỉ nói hiệu ứng nổ) | - | Chỉ icon 🛡💥 + hình; 0 chuỗi chữ mới. AC-097G-10-6 vẫn quét 0 chữ "giết" | (bỏ) |
| AC-097G-2-8 | G5 | Mục tiêu chết hoặc rời ván | Xoá | Thanh dư của mục tiêu bị xoá; ván kế tiếp bắt đầu 0; 0 rò bộ nhớ (map thanh dư không giữ id chết) | vitest |
| AC-097G-2-9 | luật cứng 4 | Cùng seed hai lần | So số lần vỡ giáp và tick của chúng | Bằng nhau từng giá trị | vitest |
| AC-097G-2-10 | hiệu năng | Ván 3 bé, boss, 60 giây, cỗ máy tối đa | Đo | Hình nổ vỡ giáp tuân trần 60 hạt của AC-091-13-1; ≥ 30 fps ở bench máy thấp (TBD + PIC nếu chưa có máy thật, không báo đạt) | vitest đếm hạt + bench (Tester, TBD có PIC) |
| AC-097G-2-11 | M3 · PD-675 · PD-679 | Boss bất tử (`phase_change` / `dormant` / giáp tự bọc), hoặc khiên chặn đòn (khiên / biến hình / khiên pha lê); **tinh anh đang bất tử / ward / khiên cũng vậy (PD-684)** | Cỗ máy đánh trúng | Đòn bị chặn trả 0: **không** tích thanh dư, **không** vỡ giáp, không tính trần (theo `TECH-GIAP-T4-097` GA2 / GA9, J5). Không có chuyện "chờ vỡ": thanh chỉ vỡ ở lượt đòn **trúng** khi boss hoạt động. Thanh đã tích trước đó giữ nguyên. Ngưỡng tính **theo loại mục tiêu**: boss theo AC-097G-2-2, tinh anh theo AC-097G-2-3 (không dùng chung một số) | vitest bảng |
| AC-097G-2-12 | PD-702 · PD-407 | `t4Live = true`, boss có thanh dư > 0 và dấu TÍCH; bé được giải cứu, boss về chỗ (`reset()`) | Đánh lại | Thanh dư và dấu TÍCH của boss **giữ nguyên** (hồi vỡ giáp vẫn áp); chỉ xoá khi boss chết hoặc rời ván (AC-097G-2-8) | vitest |

### US-097G-3 · Cỗ máy đánh được boss (xử lý PD-525) (C)

**Là** bé có Lối, **tôi muốn** cỗ máy của mình có tác dụng cả trong trận boss, **để** build Lối của mình không vô dụng ở trận quan trọng nhất.

Ghi nhận đúng mã: boss nhận sát thương qua `takeHit` (`boss/base.ts`), **không** qua `hitEnemy`, nên đến 0.9.6 cỗ máy không đụng boss (PD-525 chủ ý). Từ 0.9.7, khi `t4Live = true`, đường boss phải gọi cỗ máy **có trần**; PD-525 hết hiệu lực ở trạng thái đó.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-3-1 | PD-525 · PD-662 · M7 · PD-701 | `t4Live = false`, 6 Lối, trận boss | Chạy probe `Docs/qa/tc091-r3/helen/boss91.probe.test.ts` (ngoài `src`, vitest mặc định không quét: dùng lệnh chạy Helen ghi cạnh probe) và so với `v0.9.6` | Cả 6 Lối: **0** đòn `engine: true` lên boss. Lối **LAN / TÍCH**: `bossDmgOn = bossDmgOff` từng đơn vị, thời gian hạ boss bật / tắt Lối giống nhau tới 0,1 s, `engRun = 0` (PD-525). Lối **CHUỖI** (Phép Kích Phép, Hạ Một Nổ Nhiều): thả chiêu của bé như 0.9.6, nên `engRun` và sát thương lên boss **được phép khác** không Lối; chuẩn là giống `v0.9.6` từng bit (AC-097G-10-3) | vitest probe + so cặp |
| AC-097G-3-2 | S97-19 · M6 · PD-689 | `t4Live = true`, bé có Lối **LAN hoặc TÍCH** (≥ T0 mặc định), trận boss | Đánh boss 1 giây thử | Tổng sát thương cỗ máy (`engine: true`) lên boss > 0 và ≤ `cap` (AC-097G-1-2); không dùng `engRun > 0` làm tiêu chí (chỉ đếm hàng đợi). Lối CHUỖI kiểm ở AC-097G-3-9 | vitest |
| AC-097G-3-3 | K-624 · S97-19 | `t4Live = true`, mọi đường `takeHit` lên boss (đòn thường, chiêu kho, đạn, slam / dash / slow_zone, chiêu lớn bấm tay) | Kiểm hệ số | `kitDmgMul` nhân **đúng 1 lần** mỗi đường (không 0, không 2); đường `engine: true` **không** nhân `kitDmgMul` (khớp `world.ts:1838`); pet không thừa hưởng (`noKit`) | vitest đường thật (`characterGear → applyGear → applyKit`) |
| AC-097G-3-4 | luật cứng 1 · A10 | `t4Live = false` | Quét mọi đường boss | 0 chỗ gọi Giáp; `git diff v0.9.6` của `src/sim/boss/*` ngoài nhánh sau `if (t4Live)` = 0 dòng đổi hành vi. Kiểm bằng: **review Ben, không tính vào số AC đo máy**; phần máy là test so cặp ở AC-097G-10-3 | review Ben + tham chiếu 10-3 |
| AC-097G-3-5 | luật cứng 3 · M4 · PD-675 [TẠM] | Boss đang trong giáp tự bọc (`armorMs`) hoặc khiên chặn | Cỗ máy đánh | Hành vi giáp tự bọc **không đổi**; phần sát thương mà `takeHit` trả 0 **không** vào trần và **không** vào thanh dư (AC-097G-1-11); phần còn lại trừ máu theo trần | vitest bảng |
| AC-097G-3-6 | PD-525 · PD-675 | Tinh anh (mục 1) | `t4Live = true` | Cỗ máy đánh tinh anh như hiện nay (đã đánh được), chỉ **thêm** trần AC-097G-1-3; `t4Live = false`: số y như 0.9.6 | vitest so cặp (tầng hàm) |
| AC-097G-3-7 | M6 · S97-19 | `t4Live = true`, Lối LAN `spread`, boss trong vùng lan | Chạy 1 giây thử | Có sát thương `engine: true` lên boss > 0 và ≤ `cap`; vùng lan chạm boss tính **một** mục tiêu | vitest bảng |
| AC-097G-3-8 | M6 · S97-19 | `t4Live = true`, Lối TÍCH `stack` | Chạy 1 giây thử | Dấu Chồng đặt lên boss được và nổ có sát thương `engine: true` > 0 và ≤ `cap` | vitest bảng |
| AC-097G-3-9 | M6 · S97-19 · PD-689 [TẠM] · PD-693 | `t4Live = true`, trận boss, 2 Lối CHUỖI: (a) **Hạ Một Nổ Nhiều**: hạ 1 quái phụ, boss là mục tiêu gần nhất trong tầm; (b) **Phép Kích Phép**: tự tung đủ `threshold` lần trước boss | Cỗ máy kích và thả chiêu kế | Chiêu được thả trúng boss (máu boss giảm > 0); (a) nhắm vào boss. Đó là **sát thương chiêu** như bé bấm tay (nhân hệ số của tầng: khi Giáp bật và boss đã thức thì `bossBurstMul` nếu Lối có khoá (Phép Kích Phép T3, T4 = 1,4), không thì `burstMul`; PD-699, PD-700): **không** `engine: true`, **không** vào trần, **không** nạp thanh dư, không tự làm vỡ giáp. **Giới hạn bằng chính chiêu:** trừ đúng mana và vào hồi chiêu như bấm tay; thiếu mana hoặc đang hồi thì **không** thả; chuỗi **tung chiêu** (b) dừng ở `maxDepth` 4; chuỗi **hạ quái** (a) **không** bị độ sâu chặn (mỗi lần hạ mở kích hoạt mới ở độ sâu 0), chỉ bị chặn bởi mana, hồi chiêu từng ô, còn quái trong tầm, trần động cơ 8 / nhịp và 64 / giây mỗi bé. Ngưỡng đổi luật: PD-689 | vitest bảng (2 Lối + ca thiếu mana + ca đang hồi) |

### US-097G-4 · Thẻ map khó thêm giáp dày hơn (D)

**Là** bé chơi mức khó, **tôi muốn** boss và tinh anh "giáp dày hơn", **để** bé có build rất mạnh vẫn gặp thử thách.

Không thêm bộ chọn mới: dùng mức boss có sẵn (G8). Giáp dày hơn = trần mỗi giây **thấp hơn** (hệ số `diff.*`), ngưỡng vỡ giáp tính theo trần nên cũng cao hơn theo cùng tỉ lệ.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-4-1 | PLAN 0.9 (G6) · PD-664 | Mức boss `medium` / `hard` / `very_hard` | Đọc `engineArmor.diff` | Đúng 1 / 0,75 / 0,5 [TẠM]; `diff.medium` = 1 (Dễ không đổi so với US-097G-1); thứ tự không tăng | vitest content |
| AC-097G-4-2 | PLAN 0.9 | Boss `maxHp = M`, mức `hard` | Cỗ máy ngập sát thương 1 giây | Trừ `max(1, floor(M × capPctBoss × 0,75))`; mức `very_hard`: `max(1, floor(M × capPctBoss × 0,5))` | vitest bảng |
| AC-097G-4-3 | PLAN 0.9 · PD-675 · PD-685 | Tinh anh (mục 1) cùng map mức `very_hard` | Như 4-2 | Trừ `max(1, floor(M × 0,10 × 0,5))`; ca biên M = 19: `floor(0,95)` = 0 nên trừ **1** | vitest bảng |
| AC-097G-4-4 | luật cứng 1 | Mức boss đang chọn (`questDifficulty` / bộ chọn) | Đổi mức giữa hai ván | Trần theo mức của **ván đang chạy**; không lẫn giữa ván; bản lưu cũ không có khoá mức thì `medium` | vitest + save cũ |
| AC-097G-4-5 | luật cứng 3 | `very_hard` bị khoá ở vùng cuối (`bossDiffFor` trả `hard`) | Vào trận Rồng Nhật Thực | Trần dùng mức **thực chạy** (`hard` = 0,75), không phải mức bé chọn | vitest |
| AC-097G-4-6 | luật cứng 5 | Màn chọn mức (đã có) | Mở ở 667×375 và 932×430 | Không đổi bố cục so 0.9.6; không thêm nút; không cuộn dọc; nút ≥ 44 px | e2e ảnh so mẫu ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh] |

### US-097G-5 · Mở T4 (E)

**Là** bé đã đi đủ đường, **tôi muốn** chiêu cuối T4 tự mở khi đủ điều kiện, **để** có khoảnh khắc "biến thái" của Lối.

T4 mở theo **PD-591 và mã**: nút `<lối>.t1..t4` `auto: true`, `cost: 0`, không mua, không trừ điểm; điểm kiếm theo mốc Thử Luyện (`TALENT_GAIN` 2 / 3 / 3 / 4). Thẻ này **nhả khoá** bằng `t4Live` và kiểm đường mở. Không đổi cổng cấp, Thử Luyện. Đường mở sớm cấp 35 + ⭐4 **bỏ** (PD-674).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-5-1 | PD-591 · PD-674 (thay US-091 AC-7-2) | `t4Live = true`; mỗi Lối | Đọc dữ liệu `talents.json` và `talents.ts` | Mọi nút `<lối>.t1..t4` có `auto: true`, `cost: 0`; **không** có giá 3, không ngân sách 8; điểm kiếm theo Thử Luyện `TALENT_GAIN` 2 / 3 / 3 / 4 = 12; T4 không tốn điểm | vitest dữ liệu thật + `talentSpend` |
| AC-097G-5-2 | PD-591 · PD-674 · PD-680 · PD-682 | Lối **đạt T3 theo nút** (≥ 2 nút hoặc 1 nút giá ≥ 2) và bé đã xong `TL-<nghề>-40` (`minLevel: 40`); `t4Live = true` | Mở tab Trấn Phái / tính tầng Lối (`talentLaneTier`) | T4 **tự mở**: `talentLaneTier` = 4, `talentMaxTier = 4`, không nút Mua, điểm không đổi, không thêm nút. Chiêu lớn T4 vào kho (AC-097G-6-1 / 7-8). Đường mã theo `TECH-GIAP-T4-097` mục 10.2: `talents.ts:154` (vòng cổng duyệt tới `talentMaxTier`), `talents.ts:160` (trần theo nút 3 thành 4 khi đã đạt T3), `classKit.ts:182` (nút `auto` `.t4` tính là đã sở hữu khi `talentLaneTier >= n.tier`). Ca âm: (a) chưa đạt T3 theo nút, đã xong `TL-<nghề>-40`: `talentLaneTier` < 4; (b) đạt T3 theo nút, chưa xong `TL-<nghề>-40`: 3 (tab hiện 📜); (c) cấp 39 mà xong `TL-<nghề>-40` chỉ dựng được bằng **ép dữ liệu**; `talentLaneTier` không đọc cấp nên ra 4, 🔒 do tab (cấp < 40). `t4Live = false`: `talentMaxTier` = 3, ba chỗ trên là nhánh chết, giữ 0.9.6 từng bit | vitest |
| AC-097G-5-3 | PD-674 (bỏ) | **Bỏ (v1.01):** đường mở sớm cấp 35 + ⭐4 | - | Không có hiệu lực trong mã sau PD-591 (nút `auto` thoát sớm ở `nodeState`; `talentLaneTier` không đọc `earlyLevel` / ⭐; `TL-<nghề>-40` cần cấp 40). Giữ NO-EXTRA: không nối lại | (bỏ) |
| AC-097G-5-4 | US-091 AC-7-4 · PD-591 | Lối chưa đủ tầng trước (thiếu nút hoặc chưa xong Thử Luyện 10 / 20 / 30) | Tính tầng Lối | T4 chưa mở: tầng Lối = min(trần theo nút, cổng Thử Luyện, `talentMaxTier`) theo mã; mua T1..T3 qua đường mua nút có sẵn, không đổi | vitest |
| AC-097G-5-5 | PD-591 · PD-674 (bỏ) | **Bỏ (v1.01):** chuỗi mua T1..T4 và ngân sách 8 | - | PD-591 đã bỏ chuỗi mua và ngân sách 8; không còn kiểm "9 > 8" | (bỏ) |
| AC-097G-5-6 | PD-532 · PD-591 | `t4Live = true`; bé có cờ `tal:*` đã có từ 0.9.6 | Mở bản 0.9.7 | Cờ `tal:*` và điểm (kiếm / hoàn) **giữ nguyên**, không mất điểm; Tẩy ở Làng hoàn điểm theo luật có sẵn; T4 tự mở khi đủ điều kiện, không trừ điểm | vitest save cũ |
| AC-097G-5-7 | PD-516 | Bản lưu có cờ T4 (từ playtest cũ) khi `t4Live` **tắt**, rồi bật | Mở save, đổi cờ | `t4Live = false`: Lối kẹp ≤ T3 (như `laneOfLoadout` / `talentMaxTier` trong `lanes.ts`); bật `true`: **giữ** cờ T4 đã có, không mất; tắt lại: kẹp ≤ T3 nhưng **không xoá** cờ T4 trong save | vitest save |
| AC-097G-5-8 | PD-516 | UI tab Trấn Phái, `t4Live = false` | Mở | Nút T4 xám 🔒, không số, không nút Mua, nhãn "chưa mở" (như hiện có, SPEC-093-D2 dòng 139) | e2e `talent_t4_lock` |
| AC-097G-5-9 | SPEC-093-D2 · PD-674 | UI tab Trấn Phái, `t4Live = true` | Mở ở các trạng thái: T4 tự mở (đủ điều kiện), chưa đủ cấp (icon khoá + số 40), thiếu Thử Lòng (icon Thử Lòng) | Mỗi trạng thái hiện đúng icon theo `talentTab.tsx` (so id khung atlas / svg, không đòi ký tự emoji); **không** có nút Mua cho T4 (`auto`); ô T4 ≥ 44 px; không cuộn dọc ở 667×375 và 932×430; có `data-testid="talent-node-t4"` | e2e `talent_t4_*` mới |
| AC-097G-5-10 | luật cứng 5 | `t4Live = true`, 6 Lối × T4 | Chụp ở 667×375 và 932×430 | 12 ảnh: không cắt, không chữ tràn; T4 lớn và sáng hơn T0 là việc review PO / Heather (AC-092-17-7 giữ) | e2e ảnh (QC chụp, TC) |

### US-097G-6 · Chiêu lớn T4 vào Kho chiêu và hiển thị (F)

**Là** bé, **tôi muốn** gắn chiêu lớn T4 vào ô K / L / Space như chiêu kho khác, **để** tung chiêu cuối của Lối.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-6-1 | PD-499 · PD-516 · PD-674 | `t4Live = true`, bé đã **mở** T4 | Mở Balo → Sách → 📖 Kho chiêu | Chiêu lớn T4 của Lối **có trong Kho chiêu** (6 chiêu cho 6 Lối: Khiên Bùng, Sét Phủ, Phát Bắn Hạ Gục, Giáo Rền, Phép Vòng, Hạ Rền); chọn vào 1 trong **3 ô** K / L / Space; **không** nút thứ 4 | vitest `talentKit` + e2e |
| AC-097G-6-2 | PD-516 | `t4Live = false` | Mở Kho chiêu | **Không** có chiêu T4 (như `talentKit.test.ts:105`); chiêu T1 đến T3 còn nguyên | vitest |
| AC-097G-6-3 | PD-499 | Chiêu lớn T4 đã gắn ô | Tung | Chồng lên cỗ máy, **không thay** cỗ máy; chiêu thường đã gắn không đổi; mana đúng `manaCost` dữ liệu | vitest đường thật |
| AC-097G-6-4 | G7 · A5 · PD-680 · PD-681 [TẠM] | Chiêu lớn T4 của 3 nghề có T4 (6 Lối) tung lên boss | Đo phần `engine: true` và phần chiêu kho (không `engine`) | Phần `engine: true` ≤ `cap` (mỗi giây). Phần chiêu kho nằm trong biên chiêu kho **T3 cùng nghề** (chiêu `skills.json` có `classId` = nghề, `unlock` = `pack_3`, id hậu tố `_3`; biến thể `_v` không tính), số đọc từ dữ liệu, US không chép số thứ hai (trừ tỉ lệ khiên bên dưới). **Xạ thủ / Pháp sư (PD-680): biên sát thương mỗi giây của chiêu T3 cùng nghề. Hộ vệ (PD-681, G-a): biên theo hiệu ứng chính chia hồi chiêu** (chiêu T3 `light_dome_3` là khiên, 0 sát thương): tỉ lệ phủ khiên = thời gian khiên ÷ hồi chiêu = 3 500 ÷ 18 000 = **0,194**; chiêu lớn T4 Hộ vệ kiểu khiên có tỉ lệ ≤ 0,194; kiểu sát thương lấy biên sát thương thấp nhất của chiêu T3 hai nghề kia. Không để trống; không thêm trường dữ liệu | vitest đọc `skills.json` / `engines.json` |
| AC-097G-6-5 | AC-092-17-3 (hở, K373 / K378) | `t4Live = true`, 6 Lối × tầng T4 ở 667×375 | Tung chiêu T4 | Clip T4 **không rỗng** cho cả 6 Lối (đặc biệt Pháp sư, Xạ thủ đã đỏ ở K373); clip theo `fxPrefix` + icon hệ trước ×N (K349); vẽ cả đường 2D và 3D, số nổi 3D không chồng | e2e `x13` (`Docs/qa/tc091-r3/june/`, ngoài `tests/e2e`) mở rộng |
| AC-097G-6-6 | AC-092-17-8 (hở, K349) · A6 | Vòng Khiên Bùng khi tung | Xem màu | Màu Kim **cyan**, không vàng (giá trị = `elementStyles.kim`, so bằng máy); "đẹp" là review Heather | e2e + ảnh (QC chụp) |
| AC-097G-6-7 | AC-091-13-1 · luật cứng 5 | Cỗ máy T4 tạo > 60 hạt | Vẽ | Vẫn ≤ 60 hạt; T4 phủ rộng nhất nhờ cỡ / sáng | vitest đếm sprite |
| AC-097G-6-8 | luật cứng 6 | Tên chiêu T4, mô tả, nhãn | Quét | 0 chữ "giết"; mô tả 6 đến 10 chữ; icon trước chữ; 0 chữ `[tạm]` hay `T.B.D` trong dữ liệu / màn hình bé (AC-092-3-8) | vitest quét |

### US-097G-7 · Không đổi khi `t4Live = false`; Sát Thủ và Dược Sĩ (G)

**Là** chủ dự án, **tôi muốn** bé đang chơi nghề cũ không thấy gì đổi khi `t4Live = false`, và khi bật thì chỉ boss / tinh anh có Giáp, **để** bản 0.9.7 an toàn. (PD-676: "từng bit" chỉ áp khi `t4Live = false`.)

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-7-1 | luật cứng 2 · A7 · M7 | **Trước** khi mở T4 (`t4Live = false`) | `npx vitest run src/sim/golden` | Như **AC-097G-10-1** (AC gốc golden): **35/35**, bitparity **3/3**; `git diff --stat v0.9.6 -- src/sim/golden` = 0 dòng (ngoại lệ: dòng chứa `assassin` của S96 trong `WEAPON` của `scenarios.ts`, đã có trong v0.9.6) | lệnh máy |
| AC-097G-7-2 | luật cứng 2 · A7 | **Sau** khi mở T4 (`t4Live = true`) | Như 7-1 | Như AC-097G-10-1; golden n = 1 không bật cỗ máy nên Giáp không chạm | lệnh máy |
| AC-097G-7-3 | S97-07 · A1 · PD-676 | Bé Hộ vệ / Pháp sư / Xạ thủ, n = 1, vùng 1 đến 5; **có hoặc không** mua nút Lối (T0 mặc định đã là cỗ máy); chỉ đánh **quái thường** (không boss, không tinh anh) | So `t4Live = false` với `true`, cùng seed, cùng chuỗi đòn | Băm trạng thái cuối **bằng nhau** (từng bit). Khi `t4Live = true`, boss và tinh anh **có** Giáp cho mọi bé có cỗ máy (kể cả T0 mặc định): **không** đòi băm bằng nhau ở boss / tinh anh (PD-676) | vitest so cặp (3 nghề × 5 vùng) |
| AC-097G-7-4 | luật cứng 3 · A7 | Bé 3 nghề cũ có Lối, n = 1, chỉ đánh **quái thường** | So `t4Live` tắt / bật | Như AC-097G-1-5 (tham chiếu): từng đơn vị sát thương bằng nhau | vitest so cặp |
| AC-097G-7-5 | PD-658 · PD-648 | Sát Thủ (`assassin`), cây 16 nút, `t4Live` tắt rồi bật | Mở tab Trấn Phái và đánh boss | **Không** có nút T4 (Sát Thủ không Lối trong `engines.json`); số sát thương lên boss từng đơn vị **bằng nhau** giữa tắt / bật (vì không `engine: true`); `?cls2` tắt thì không đổi gì | vitest so cặp + e2e |
| AC-097G-7-6 | PD-658 | Dược Sĩ (`alchemist`), cây 13 nút, `t4Live` tắt rồi bật | Như 7-5 | **Không** có nút T4; nút DÒNG chỉ đổi tham số chiêu (không `engine: true`); sát thương lên boss từng đơn vị bằng nhau; độc lên boss theo trần độc của Dược Sĩ (PD-667: lớp ≤ 6, ≤ 1,2 hệ số / s mỗi quái) **không** bị Giáp trần lần hai (độc không phải `engine: true`) | vitest so cặp + e2e |
| AC-097G-7-7 | PD-663 | Đồng bộ với tệp Dược Sĩ | Đối chiếu `US-097-DUOC-SI.md` | 0 AC của tệp đó nói "Dược Sĩ mua T4"; cột S97-20 "Dược Sĩ mua được T4" của SPRINT-097 được thay bằng AC-097G-7-6 (PD-663, Jarvis sửa chữ ở SPRINT lần sau) | grep + review PO |
| AC-097G-7-8 | PD-663 · A7 | Hộ vệ / Pháp sư / Xạ thủ, `t4Live = true`, có Lối | Chơi một mình | T4 tự mở khi đủ điều kiện (AC gốc AC-097G-5-2); **cả hai** Lối của nghề đều có T4; chiêu lớn dùng được (AC gốc AC-097G-6-1) | vitest + e2e |

### US-097G-8 · Cổng đo trần boss và điều kiện bật T4 (H)

**Là** chủ dự án, **tôi muốn** T4 chỉ bật cho mọi bé khi đã đo trần boss Đạt, **để** chiêu cuối không phá cân bằng boss.

Điều kiện từ PD-660 và PD-665: bật mặc định chỉ khi Helen đo **Đạt**; không Đạt thì `t4Live = false`, Dược Sĩ vẫn phát hành, T4 chờ. Thẻ đo: S97-23 (Helen); lượt giữa Pha B và lượt cuối. **PD-698:** phần đo Giáp / T4 và việc bật dời sang 0.9.8; 0.9.7 phát hành `t4Live = false`. Thước của Giáp **khác** `NGUONG-DO-NGHE-AN.md` (PD-661) nhưng dùng cùng luật nhiễu.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-8-1 | PD-660 · PD-665 · PD-677 [TẠM] | **Ô đo** = 6 Lối × boss vùng 4 và vùng 5 (bé cấp ≥ 40, nơi T4 mở) × mức `medium` × **n = 1**, ≥ **3 seed** mỗi ô, bằng bot + Chromium (không chỉ headless, K-609) | Helen đo | Có báo cáo đủ 12 ô × 3 seed = 36 lượt, mỗi lượt ghi: `engineDmgMax1s / maxHp`, số lần vỡ giáp, thời gian hạ boss. **Cắt có lý do (PD-677):** n = 3, mức `hard` / `very_hard` và ô tinh anh **chưa đo bằng bot** ở 0.9.7 (36 lượt Chromium đã nặng); phủ bằng vitest công thức (AC-097G-1-9, 9-1, 9-3); chuyển 0.9.8 | báo cáo Helen (S97-23) |
| AC-097G-8-2 | PD-665 (a) · PD-676 | Mọi lượt ở 8-1 | Kiểm trần | `engineDmgMax1s ≤ capPct × maxHp` ở **mọi cửa sổ cố định `floor(tick / 60)`** (tick toàn cục, cùng thước G3 / AC-097G-1-4) của mọi lượt (0 vi phạm); `engineDmgMax1s` khai báo = tổng trừ máu thực lớn nhất trong một cửa sổ | probe vitest + log |
| AC-097G-8-3 | PD-665 (b) · PD-677 [TẠM] | Mỗi Lối T4 so cùng nghề cùng cấp **không chọn Lối** | Đo trung vị thời gian hạ boss | Thời gian hạ boss giảm ≤ **16,7 %** (= dps ≤ +20 %, quy đổi từ N4 của PD-661: 1 − 1/1,2); vượt thì Không đạt (đường PD-525 cũ cho thấy Lối chưa từng làm boss nhanh hơn) | báo cáo Helen |
| AC-097G-8-4 | PD-665 (c) | Mọi lượt | Kiểm choáng | Tổng thời gian boss bị choáng ≤ **1/7** thời gian trận (AC-097G-2-5); không lượt nào boss bị khoá choáng liên tục | báo cáo + log |
| AC-097G-8-5 | PD-661 (luật nhiễu) | Một ô có 1 lượt vượt AC-097G-8-3 hoặc 8-4 | Đo thêm | Đo thêm 3 seed; vượt ≥ 2 / 6 = **Không đạt**, 1 / 6 = **Đạt\***, 0 / 6 = Đạt | báo cáo |
| AC-097G-8-6 | PD-660 · Q-H1 | Báo cáo S97-23 lượt cuối ghi **Đạt** (36 / 36 lượt hoặc Đạt\* theo 8-5) | Cắt tag **0.9.8** (PD-698) | `talents.json` `"t4Live": true`; cập nhật `talents.test.ts` (dòng "dữ liệu thật: TALENT_LIVE bật, t4Live tắt" thành `[true, true]`); 1 dòng PD ghi "Đạt" + số đo | vitest dữ liệu thật + review PO |
| AC-097G-8-7 | PD-660 · Q-H1 · PD-698 | **0.9.7 đi nhánh này (PD-698)**; về sau: báo cáo đo không Đạt hoặc chưa đo kịp | Cắt tag 0.9.7 | `"t4Live": false`; `talents.test.ts` giữ `[true, false]`; Dược Sĩ vẫn phát hành; CHANGELOG ghi "T4 chờ"; **không** đổi lộ trình; Mia đề xuất thẻ chỉnh số cho bản kế tiếp | vitest dữ liệu thật + review PO |
| AC-097G-8-8 | luật cứng 1 | Cả hai nhánh 8-6 và 8-7 | Chạy bộ test | `talent_t4_lock` e2e xanh ở nhánh `false`; bộ `talent_t4_*` xanh ở nhánh `true`; **không** nhánh nào để lệch dữ liệu / test | e2e + vitest |
| AC-097G-8-9 | K-642 · PD-659 (b) | Số trong báo cáo đo | Gắn nhãn | Mọi số trần / ngưỡng vỡ ghi [TẠM] cho tới khi Harry duyệt (H-51); báo cáo nêu số thật đo được, không chỉ "Đạt" | review PO |

### US-097G-9 · Chơi chung (I)

**Là** nhóm 2 đến 3 bé, **tôi muốn** trần và vỡ giáp tính chung cho cả đội, **để** không ai thấy mình vô dụng và boss vẫn công bằng.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-9-1 | G1 · PLAN 0.9 · S3 · PD-691 | Ván thật n = 2 và 3 bé (`MAX_PARTY = 3`), `t4Live = true`, mọi ghế có cỗ máy | Cùng đánh 1 boss | Trần **một** mục tiêu cho cả đội: tổng cỗ máy mọi ghế ≤ `cap` mỗi cửa sổ (không `cap × số bé`); luật này kiểm thêm ở tầng Giáp với 6 số ghế 0..5 (gọi thẳng hàm, **không** phải ván 6 bé) | vitest `party` (ván: n = 2, 3) + vitest tầng Giáp (6 số ghế) |
| AC-097G-9-2 | PLAN 0.9 · PD-683 · PD-686 | Như 9-1 | Xem phần công | `bossDefeated` có trường **`dmgShare?: number[]`**: chỉ số mảng = ghế (0..n − 1), giá trị = phần trăm **nguyên** máu boss bị trừ thực (sau Giáp / trần / `mitigate`, gồm đòn cỗ máy và độc) do ghế đó gây; tổng **đúng 100**; đòn không có ghế không tính. **Cách chia (PD-686)**, với `d[g]` = máu boss bị trừ thực do ghế `g`, `T` = tổng `d`: (1) ghế `d = 0` nhận 0; (2) suất `100 × d ÷ T`: ghế `d > 0` có suất < 1 nhận **đúng 1** và không tham gia bước sau; ghế còn lại nhận phần nguyên của suất; (3) tổng < 100: mỗi ghế còn lại nhận thêm tối đa 1, theo phần dư lớn nhất trước (bằng nhau, lệch < 1e-9: ghế số nhỏ trước) tới khi đủ 100; (4) tổng > 100 (do các suất 1): trừ từng 1 vào ghế đang có số lớn nhất (bằng nhau: phần dư nhỏ hơn bị trừ trước, vẫn bằng thì ghế số lớn hơn) tới khi còn 100. Ví dụ: `d` [600, 399, 1] → [60, 39, 1]; [100, 100, 100] → [34, 33, 33]; [995, 1, 1, 1, 1, 1] → [95, 1, 1, 1, 1, 1]; [496, 496, 2, 2, 2, 2] → [48, 48, 1, 1, 1, 1]. Chỉ phát khi `t4Live = true`. **Không dùng tên `credit`** (đã là danh sách ghế có mặt) | vitest |
| AC-097G-9-3 | G2 · `partyScale` · S3 · PD-691 | Boss n = 2 và n = 3 (máu theo hàng `partyScale` tương ứng) | Tính trần | `cap` theo `maxHp` đã nhân `partyScale` (AC-097G-1-9) | vitest bảng |
| AC-097G-9-4 | `engNet` · `engTrust` · PD-692 | Khách gửi `t = 4` khi host `t4Live = false` | Host xử | Host **kẹp ≤ T3** như hiện có (`laneOfLoadout` / `talentMaxTier` trong `lanes.ts`); host `t4Live = true` thì giữ T4; trần và thanh dư tính **ở host**, khách không tự tính; host **không** kiểm lại `TL-<nghề>-40` của khách (`SeatSummary` không mang, cùng mức tin như chỉ số và chiêu khách gửi), máy khách tự kẹp tầng theo bản lưu của mình | vitest `engTrust` |
| AC-097G-9-5 | `engNet` | Sự kiện `armorBreak` | Gửi qua mạng | **1 gói gộp** (id mục tiêu, tick), không 1 tin mỗi hit; khách thấy hình nổ + choáng đúng tick ± 1 tick; thanh dư **không** vào snapshot | vitest `engNet` |
| AC-097G-9-6 | luật cứng 2 · O1 · PD-677 | **Bỏ (v1.01):** máy cũ vào phòng host `t4Live` bật | - | `t4Live` là cờ dữ liệu, không đi qua mạng; chặn theo cờ là cờ giao thức mới (trái PD-662, không có trong nguồn). 0.9.7: cùng tag nên cùng dữ liệu; máy lệch bản không hỗ trợ (ghi ở "Không làm") | (bỏ) |
| AC-097G-9-7 | luật cứng 6 | Mọi hiệu ứng vỡ giáp trong phòng | Quét | 0 sát thương lên bé khác; 0 PvP | vitest |
| AC-097G-9-8 | PD-703 | Phòng 2 hoặc 3 bé đang đánh boss, khách lên làm chủ giữa ván | Chuyển chủ | Cỗ máy của mọi ghế giữ đúng Lối và tầng (đúng ở cả `t4Live` tắt / bật). Khi `t4Live = true`: Giáp vẫn bật, `dmgShare` cộng tiếp (tổng 100 ở `bossDefeated`), **thanh dư về 0**; cửa sổ giây đúng lúc chuyển nhận tối đa **2 × trần** (chấp nhận), từ cửa sổ kế tiếp ≤ trần | vitest + e2e `lan_host_transfer` |

### US-097G-10 · Điều kiện chung (cổng cho mọi thẻ Giáp Cỗ Máy + T4)

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-10-1 | luật cứng 2 · CLAUDE.md · A7 (AC gốc golden) | Mọi thẻ code (S97-19, S97-20) | Sau mỗi bước | `npx vitest run src/sim/golden` **35/35**, bitparity **3/3**, ở **cả** `t4Live` tắt và bật; `git diff --stat v0.9.6 -- src/sim/golden` = 0 (ngoại lệ: dòng chứa `assassin` của S96 trong `WEAPON` của `scenarios.ts`) | lệnh máy |
| AC-097G-10-2 | luật cứng 4 | Mọi thẻ code | Trước handoff | `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch; `src/sim` 0 `Math.random` / `Date.now` | lệnh máy |
| AC-097G-10-3 | luật cứng 1 · A7 (AC gốc "tắt = 0.9.6") | Dữ liệu nạp | Cờ `t4Live = false` | `armor` không chạy (0 lần gọi); hành vi so v0.9.6 = 0 khác biệt; test "tắt = giống v0.9.6 từng bit" xanh (3-4 tham chiếu AC này) | vitest so cặp |
| AC-097G-10-4 | SPRINT-097 cổng phát hành | Hồi quy | Trước phát hành | Chỉ chạy phần bị ảnh hưởng: `vitest related`, `mobile_shell`, core, `coop`, `talent_t4_*`, `lan_party`, `boss*` / `live*`; story 26/26 + contracts 26/26; `npm run build` sạch | lệnh máy |
| AC-097G-10-5 | luật cứng 5 | Mọi màn mới hoặc đổi (tab T4, Kho chiêu, hình vỡ giáp) | 667×375 và 932×430 | Không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động | e2e `x1-matrix` (`Docs/qa/tc091-r3/june/`) mở rộng |
| AC-097G-10-6 | luật cứng 6 | Mọi chuỗi và hiệu ứng mới | Quét | 0 chữ "giết"; 0 chat chữ; 0 PvP; 0 hộp may rủi mới; 0 streak | vitest quét + review PO |
| AC-097G-10-7 | SPRINT §4 (cổng hình) | Phát hành | Trước tag | Hình vỡ giáp và hình chiêu T4 là hình thật (không [tạm]); thuộc bảng 10 điểm gắn hình của S97-04 / 05 / 06 / 22 | review PO |
| AC-097G-10-8 | luật 14 (rà ngang) · A10 | Mỗi thẻ code | Trước handoff | Ghi danh sách "chỗ giả định cỗ máy không đụng boss" đã rà: `world.ts` mọi `takeHit`, `engines/index.ts` `damage()`, `lanes.ts` kẹp T3, `talentTab.tsx`, `talentKit`, bot, `party/eng*` | review Ben (không tính vào số AC đo máy) |

---

## 5. Câu hỏi mở và quyết định

**Mia (PO) tự chốt phần quyền PO: 4 quyết định TẠM (PD-662..665, 31/12). Các AC viết theo mặc định này là AC chính thức. Không có câu nào cần Harry (chỉ ghi nhận Q-H1 mặc định của SPRINT-097).**

| # | Chốt | PD | AC |
|---|---|---|---|
| Q-PO-G1 | Giáp Cỗ Máy gắn vào **cờ `t4Live` duy nhất**, không thêm cờ. `t4Live = false`: không Giáp, cỗ máy không đánh boss (PD-525 giữ), tinh anh không trần, y như 0.9.6 từng bit. `t4Live = true`: Giáp bật, cỗ máy đánh boss có trần, PD-525 hết hiệu lực. | PD-662 | AC-097G-3-1..3-4, 10-3 |
| Q-PO-G2 | Sát Thủ và Dược Sĩ **không có T4** ở 0.9.7 (không Lối riêng: PD-648, PD-658); cột "Dược Sĩ mua được T4" của S97-20 bị thay bằng "3 nghề cũ có T4 (tự mở, không mua: PD-591); Sát Thủ và Dược Sĩ không đổi gì khi `t4Live` đổi". | PD-663 | AC-097G-7-5..7-8 |
| Q-PO-G3 | Số Giáp [TẠM], nằm trong dữ liệu: trần 0,15 % boss (PD-699, trước là 4 %) / 10 % tinh anh; `breakMul` 3; choáng 1000 ms; hồi vỡ giáp 8 s boss / 5 s tinh anh; thanh dư không tự giảm; "nổ lớn" chỉ hình + choáng; mức khó nhân trần 1 / 0,75 / 0,5. | PD-664 | AC-097G-1-1, 2-2..2-6, 4-1..4-3 |
| Q-PO-G4 | Định nghĩa **Đạt** bật T4 (PD-660): 12 ô (6 Lối × boss vùng 4, 5) × 3 seed bằng bot + Chromium; trần 0 vi phạm; rút ngắn thời gian hạ boss ≤ 20 % so không Lối [TẠM]; choáng ≤ 1/7 thời gian trận; luật nhiễu PD-661. Không Đạt thì `t4Live = false`, vẫn phát hành. | PD-665 | AC-097G-8-1..8-9 |
| Q-PO-G5 | T4 theo PD-591 (auto, cost 0, mở khi xong Thử Lòng cấp 40); **bỏ** mở sớm cấp 35 + ⭐4 (chết trong mã) | PD-674 | AC-097G-5-1..5-10 |
| Q-PO-G6 | Tinh anh = cờ `elite` ở spawn (+ Golem Thạch Anh); [TẠM] bất tử không nạp thanh; trần lên số trừ máu thực; boss thiếu choáng chung thì không thêm cơ chế | PD-675 | AC-097G-1-3, 1-11..1-13, 2-4, 2-11, 3-5..3-9 |
| Q-PO-G7 | `t4Live = true`: mọi bé có cỗ máy (kể cả T0) chịu Giáp; "từng bit" chỉ khi `t4Live = false`; cửa sổ trần cố định tick toàn cục | PD-676 | AC-097G-1-4, 7-3, 8-2 |
| Q-PO-G8 | Cắt ô đo (chỉ `medium` n = 1), thẻ map = mức boss, 8-3 quy đổi 16,7 %, bỏ 9-6 và nhãn "Vỡ giáp", chơi chung n = 2 / 3 / 6 | PD-677 | AC-097G-2-7, 8-1, 8-3, 9-1, 9-3, 9-6 |
| Q-H1 (SPRINT-097) | T4 bật khi đo Đạt, không thì tắt (mặc định chạy tiếp, không chặn) | PD-660 | AC-097G-8-6, 8-7 |

Khớp tài liệu: PD-591 (T4 `auto`, cost 0, điểm theo Thử Luyện) là nguồn cho US-097G-5 và thay "giá 3, ngân sách 8" của PD-532 / PD-516 phần giá (v1.01). Các PD cũ khác **không đổi** (PD-499, 500, 516 phần khoá, 525): PD-525 giữ nguyên ở trạng thái `t4Live = false` và hết hiệu lực ở `t4Live = true` (đúng chữ "xét lại ở 0.9.7" của PD-525).

**Cho Ben (Tech Lead), S97-08:**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Ben-G1 | Choáng boss / tinh anh khi vỡ giáp: có sẵn cơ chế choáng cho `Boss` (`stunMs`)? Hay dùng `freezeUntil` như quái thường, hay phải thêm? | Review: `Boss` base **không** có choáng chung (mỗi boss tự có `stun` / `flipped` / `kneel`). Mặc định [TẠM]: tinh anh `freezeUntil`; boss chưa có choáng chung thì vỡ giáp chỉ reset thanh + hình nổ (AC-097G-2-4); **không thêm cơ chế choáng mới**; Ben báo nếu cần thêm, Mia ghi PD "cần PO duyệt" |
| Q-Ben-G2 | Chiêu lớn T4 và nổ do cỗ máy kích: phần nào đi qua `damage()` (`engine: true`, bị trần), phần nào là sát thương chiêu kho (không trần)? | G7: phần kích nổ do cỗ máy bị trần; chiêu bấm tay như chiêu kho (trong biên cùng cấp) |
| Q-Ben-G3 | Tên khoá dữ liệu `engineArmor` (và vị trí trong `combat.json`), tên sự kiện `armorBreak`, tên tệp test `src/sim/engines/armor.test.ts` | Giữ tên TẠM; Ben đổi được nếu đụng tên có sẵn (cẩn thận trùng `armorMs` / `armorCdMs`) |
| Q-Ben-G4 | Thứ tự khi boss đang giáp tự bọc (`armorMs`): trừ giáp tự bọc trước rồi trần, hay ngược lại? | Giáp tự bọc / khiên chặn (`takeHit` trả 0) **không** vào trần, **không** vào thanh dư (AC-097G-1-11, 3-5); phần còn lại trừ máu theo trần |
| Q-Ben-G5 | Nếu ước S97-19 / 20 quá lớn so SPRINT-097 §6 | Báo Mia; Mia đề xuất lại, không tự cắt, đổi lộ trình chỉ Harry |
| Q-Ben-G6 | (v1.01, từ review M1, M5, M6) (a) `talentLaneTier` kẹp `cap ≤ 3`: T4 đạt được qua đường nào khi `t4Live = true`? (b) thứ tự trần so `mitigate(def)` / `exposedDamageMul` / buff (AC-097G-1-12); (c) cỗ máy lên boss cho LAN / TÍCH / CHUỖI (AC-097G-3-7..3-9) | Mặc định: trần áp lên số trừ máu thực; đường `engine` lên boss giống `hitEnemy engine: true` (giữ `exposedDamageMul`); (a) Ben chỉ đường, Mia sửa AC-097G-5-2. **Đã trả (v1.03):** TECH v1.01 mục 10.2, AC-097G-5-2 gỡ [TẠM Ben]. Trả lời trong `TECH-GIAP-T4-097.md` (K-660) |

**Cho Heather / Helen**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Heather-G1 | Hình "nổ lớn" khi vỡ giáp: dùng clip có sẵn `shockwave` (atlas `fx_enemies`), **không** chớp màu hệ (PD-690), **không vẽ mới** | Dùng clip có sẵn; vẫn phải qua cổng "0 hình tạm" (AC-097G-10-7); nếu Heather thấy không đủ "nổ lớn" thì đề xuất thẻ riêng |
| Q-Helen-G1 | Ô đo 12 × 3 seed (AC-097G-8-1, chỉ `medium` n = 1, PD-677) có khả thi trên máy ngày 0.9.7 (36 lượt Chromium)? Có thêm được n = 3 / `hard` không? | Giữ 36 lượt; nếu quá tải máy thì chia 2 đợt, **không** bỏ ô (ghi TBD + PIC nếu thiếu) |

## 6. Xử lý phát hiện của review (v1.01, `REVIEW-US-097-GIAP-T4.md` v1.00, Celine)

Trạng thái: **Đã sửa** · **Không sửa** (kèm lý do) · **Chuyển** (người nhận). 26 phát hiện: 7 Cao (S1, M1, M2, M3, M4, A1, A2) đều **Đã sửa**. Mã AC cũ giữ nguyên; AC bỏ ghi "Bỏ" (2-7, 5-3, 5-5, 9-6); AC thêm: 1-11, 1-12, 1-13, 2-11, 3-7, 3-8, 3-9.

| # | Mức | Trạng thái | Chỗ sửa / lý do |
|---|---|---|---|
| S1 | Cao | Đã sửa (PD-674) | 5-1..5-7, 5-9, 6-1, 7-8, mục 0 / 1 / 5, Q-PO-G2; "giá 3" bỏ, T4 `auto` cost 0; SPRINT-097 sửa chữ cùng lượt |
| S2 | Trung | Đã sửa (PD-677) | 8-1: cắt ô đo (`medium`, n = 1); n = 3, `hard` / `very_hard`, tinh anh sang 0.9.8, phủ bằng vitest; Q-Helen-G1 |
| S3 | Trung | Đã sửa (PD-677) | 9-1, 9-3: n = 2, 3, 6 |
| S4 | Trung | Đã sửa (PD-677) | G8: PO chốt "thẻ map" = mức boss (PLAN 0.9 "độ khó do bé chọn"); AC-097G-4-x giữ |
| S5 | Trung | Đã sửa (PD-677) | 8-3: quy đổi 16,7 % = dps +20 %, bỏ chữ "khớp N4" |
| M1 | Cao | Đã sửa (PD-674) | Bỏ đường 35 + ⭐4: 5-3 bỏ, 5-9, 5-10, từ điển ⭐; Chuyển Jarvis: sửa chữ "mở cấp 35 + ⭐4" ở US-091 G9 nếu còn |
| M2 | Cao | Đã sửa (PD-675) | Từ điển Tinh anh; 1-3, 2-3, 3-6, 4-3; thêm 1-13 |
| M3 | Cao | Đã sửa [TẠM] (PD-675) | 2-4 viết theo hành vi quan sát, bỏ khoá "có sẵn"; 2-11 mới; Q-Ben-G1. Chuyển Ben (K-660) |
| M4 | Cao | Đã sửa [TẠM] (PD-675) | 1-7, 1-11 mới, 3-5, Q-Ben-G4: `takeHit` trả 0 thì không trần, không thanh |
| M5 | Trung | Đã sửa [TẠM] (PD-675) | 1-2, 1-12 mới; Chuyển Ben (Q-Ben-G6b) |
| M6 | Trung | Đã sửa (PD-675) | 3-2 đổi tiêu chí; 3-7, 3-8, 3-9 mới; Chuyển Ben (Q-Ben-G6c) |
| M7 | Thấp | Đã sửa | 3-1, 6-5, 7-1, 10-1, 10-5 đường dẫn đầy đủ, bỏ số dòng sai |
| A1 | Cao | Đã sửa (PD-676) | Luật cứng 1, tiêu đề US-097G-7, 7-3 (chỉ quái thường), 10-3 |
| A2 | Cao | Đã sửa (PD-676) | G3, 1-4, 8-2 cùng thước cửa sổ cố định tick toàn cục |
| A3 | Trung | Đã sửa | 1-5, 1-6, 3-6: so ở tầng hàm tính sát thương, không so cả ván |
| A4 | Trung | Đã sửa [TẠM] | 9-2: trường công của `bossDefeated`, Ben xác nhận tên |
| A5 | Trung | Đã sửa [TẠM] | 6-4: biên = chiêu kho T3 cùng nghề, số từ dữ liệu |
| A6 | Thấp | Đã sửa một phần | 2-6 (clip `shockwave` 1 lần), 5-10, 6-6: phần "đẹp / lớn" chuyển review PO / Heather; không đặt N × bán kính (Heather chốt, Q-Heather-G1) |
| A7 | Thấp | Đã sửa | 10-1, 10-3 là AC gốc; 7-1, 7-2, 7-4, 7-8, 3-4 tham chiếu |
| A8 | Thấp | Đã sửa | 8-1: "bé cấp ≥ 40" |
| A9 | Thấp | Đã sửa | 1-1 tên khoá (v1.02: `breakCdMsBoss` / `breakCdMsElite`, mục 7); 2-5 hồi tính từ lúc vỡ |
| A10 | Thấp | Đã sửa | 3-4, 10-8 ghi "review Ben, không tính AC đo máy" |
| O1 | Trung | Đã sửa (PD-677) | 9-6 bỏ; "Không làm" ghi máy lệch bản không hỗ trợ |
| O2 | Thấp | Đã sửa (PD-677) | 2-7 bỏ: chỉ icon 🛡💥 |
| O3 | Thấp | Không sửa | Giữ 6-5, 6-6 vì có nguồn AC-092-17-3 / 17-8. Chuyển Jarvis: xếp vào thẻ S97-20 hoặc S97-06 |
| O4 | Thấp | Không sửa | Số PD-664 giữ [TẠM] (đã gắn ở Q-PO-G3, 8-9); Chuyển Helen: số trong PD-664 vào danh sách chỉnh ở S97-23 |

## 7. Xử lý đợt v1.02 (K-251231-676)

Nguồn: `TECH-GIAP-T4-097.md` v1.00 (Ben, mục Câu chuyển Mia), 7 đề xuất BA ở `TC-097G-GIAP-T4.md` v1.01 §4.3 (June), quyết định Jarvis 31/12. PD-678..680.

| # | Việc | Trạng thái | Chỗ sửa / lý do |
|---|---|---|---|
| V1 | 2-11 theo Ben GA9 | Đã sửa (PD-679) | Bất tử hoặc khiên chặn: không tích thanh dư, không vỡ giáp; bỏ chữ "hoãn vỡ" |
| V2 | Tên khoá `breakCdMsBoss` / `breakCdMsElite` | Đã sửa (PD-678) | 1-1, bảng khoá mục US-097G-1, 2-5; khoá phẳng theo TECH Q-Ben-G3 |
| V3a | 2-5 giới hạn tinh anh | Đã sửa | Thêm ca phụ ≤ 12 lần (`ceil(60000 / 5000)`), suy từ cùng công thức, không thêm cơ chế |
| V3b | 5-9 chữ 🔒 / 📜 | Đã sửa | Đổi "icon khoá" / "icon Thử Lòng", so id khung icon; khớp X-7 (0 hình tạm) |
| V3c | 6-4 số biên chiêu kho | Đã sửa (PD-680) | Quy tắc: biên = chiêu kho T3 cùng nghề, số đọc từ `skills.json`; không chép số vào US (tránh hai nguồn lệch) |
| V3d | 7-6 trần độc Dược Sĩ | Đã sửa | Ghi số theo PD-667 (lớp ≤ 6, ≤ 1,2 hệ số / s); không đụng US Dược Sĩ (K-675) |
| V3e | 1-12 `trial.damageMul` | Đã sửa | Vào nhóm "giữ" theo Ben GA3 / M5 |
| V3f | 1-1 tên khoá | Đã sửa | Trùng V2 |
| V3g | 9-2 tên trường công | Không sửa | TECH chưa đặt tên; US không tự đặt (NO-EXTRA); bỏ ví dụ `creditSeat`, Ben đặt khi làm mã |
| V4 | X-1 / X-6 lệch bản | Đã ghi | PD-677: máy lệch bản không hỗ trợ. X-1 / X-6 (bundle v0.9.6 thật) **chỉ ghi nhận hành vi, không phải tiêu chí Pass / Fail**, không có AC; kết quả không chặn phát hành |
| V5 | P1b, P6 (Ben chuyển) | Đã ghi PD-680 | P1b: T4 mở khi đạt T3 theo nút **và** xong `TL-<nghề>-40`, không thêm nút (AC-097G-5-2 giữ [TẠM] Ben chỉ đường mã); P6: xem V3c |
| V6 | TC bị kéo theo (June sửa) | Chuyển June | TC-097G-1-1, 1-12, 2-5, 2-11, 5-2, 5-9, 6-4, 7-6, 9-2, X-1, X-6 (+ bảng truy vết, §4.3, mục "hoãn vỡ giáp" ở §1 và §5 dòng "2-11 hoãn vỡ giáp"); TC 2-5 và 5-9 / 6-4 / 7-6 / 1-12 đã khớp ý, chỉ đổi tên khoá / chữ |

## 8. Xử lý đợt v1.03 (K-251231-690)

Nguồn: `TECH-GIAP-T4-097.md` v1.01 mục 10 (Ben, 44d7bfed), `REVIEW-TC-097G-V102.md` v1.00 (Anna, 7a9c05b5, `origin/docs/tc-093`), quyết định Jarvis 31/12. PD-681..684. Không sửa TC / TECH / bảng số / US Dược Sĩ.

| # | Việc | Trạng thái | Chỗ sửa / lý do |
|---|---|---|---|
| W1 | Biên chiêu lớn T4 Hộ vệ (Anna M-3 a, b, c; TECH 10.1) | Đã sửa (PD-681) | 6-4: G-a (hiệu ứng chính ÷ hồi chiêu, khiên 0,194); Xạ thủ / Pháp sư theo PD-680; "6 Lối / 3 nghề"; cách chọn chiêu T3 (`pack_3`, hậu tố `_3`) |
| W2 | Đường mã T4 (TECH 10.2; Anna T-4) | Đã sửa (PD-682) | 5-2: `talents.ts:154`, `:160`, `classKit.ts:182`; P1b = đạt T3 theo nút + xong `TL-<nghề>-40`; ca âm a / b / c; gỡ [TẠM Ben, Q-Ben-G6] |
| W3 | Tên trường công (TECH 10.3) | Đã sửa (PD-683) | 9-2: `dmgShare?: number[]`, phần trăm nguyên theo ghế, tổng 100; không dùng `credit` (bỏ V3g của v1.02) |
| W4 | Elite bất tử không có AC (Anna T-9) | Đã sửa [TẠM] (PD-684) | 2-11 thêm tinh anh bất tử / ward / khiên; không AC mới, không cơ chế mới (PD-675 đã nói `takeHit` trả 0 thì không vào trần) |
| W5 | Phát hiện Anna thuộc TC | Chuyển June, không sửa ở đây | M-1 (1-1 thiếu ca khoá lồng), M-2 (1-5, 3-6, 7-4, 3-1 nguồn so v0.9.6), M-4 (2-11 tách trạng thái), T-1 (4-6 nhãn `[tạm]`), T-2 (8-4 `breakCdMs` trần), T-3 (2-11 "hoãn vỡ"), T-5 (X-4 ngưỡng 0,8 thành 0,833 hoặc trỏ 8-3), T-6 (2-10, 8-1 Loại), T-7 (P-1 icon khoá), T-8 (7-7 mẫu grep), T-9 (đếm 94 + 2 ghi nhận) |
| W6 | TC bị kéo theo bởi v1.03 (June sửa v1.03) | Chuyển June | TC-097G-5-2 (đường mã, ca âm a / b / c, ép dữ liệu cho ca 39), 6-4 (luật G-a, Hộ vệ 0,194, Giáo Rền, "6 Lối / 3 nghề", bỏ TBD vô thời hạn của Hộ vệ), 9-2 (`dmgShare`, thay TBD), 2-11 (thêm ca tinh anh), 7-8 (nếu trỏ 5-2), bảng truy vết, §4.3 |

## 9. Xử lý đợt v1.04 (K-251231-703)

Nguồn: `REVIEW-GIAP-C0C2.md` v1.00 G2 (Ben, 5d6e8216), `REVIEW-TC-097G-V102.md` v1.01 mục "Soát lại v1.03" (Helen, 82bb902d, `origin/docs/tc-093`), Jarvis chốt 31/12. PD-685, PD-686. Không sửa TC / TECH / bảng số / US Dược Sĩ / mã.

| # | Việc | Trạng thái | Chỗ sửa / lý do |
|---|---|---|---|
| X1 | Tinh anh máu thấp có trần 0 (Ben G2) | Đã sửa (PD-685) | Từ điển "Trần", `capPctElite`, AC 1-3, 1-9, 1-13, 2-3, 4-3; boss không đổi |
| X2 | `dmgShare` ghế dưới 1 % (Helen G-2) | Đã sửa (PD-686) | AC 9-2: thay câu chia cũ bằng 4 bước |
| X3 | Số ngưỡng tinh anh dùng nhầm của boss (Helen G-1) | TC sửa; US thêm một câu | AC 2-11: ngưỡng theo loại mục tiêu |
| X4 | `params.waves` ở bước tính biên (Helen G-3) | Thuộc TC, không sửa US | TC 6-4 bước 3 |
| X5 | TC bị kéo theo (June sửa) | Chuyển June | TC-097G-1-3 (thêm ca M = 9 → 1), 1-13 (kỳ vọng ghi `max(1, …)`), 2-3 (ca M = 9, ngưỡng 3), 2-11 (D1..D3 số tinh anh riêng, G-1), 4-3 (ca M = 19 → 1), 6-4 (× `params.waves`, G-3), 9-2 (ca 2 = [60, 39, 1]; thêm ca nhiều ghế dưới 1 %) |
| X6 | Kéo theo ngoài US | Chuyển Ben / Dev | `src/sim/engines/armor.ts` thêm sàn 1 cho tinh anh + 1 dòng `armor.test.ts` trước C10; `TECH-GIAP-T4-097` mục 10.3 trỏ PD-686 |

## 10. Xử lý đợt v1.05 (K-251231-723)

Nguồn: mã `origin/feat/giap-t4-097` @ 228f612e (`chain.ts`, `armor.ts`, `engines.json`, `MazeScene.ts`), Hank làm C4–C5. PD-689, PD-690. Không sửa TC / TECH / bảng số / US Dược Sĩ / mã. Không bỏ AC, tổng giữ nguyên.

| # | Việc | Trạng thái | Chỗ sửa / lý do |
|---|---|---|---|
| Y1 | AC 3-9 đòi CHUỖI có `engine: true` và ≤ `cap`, mã thả chiêu thường | Đã sửa (PD-689 [TẠM]) | 3-9 viết lại; từ điển "Cỗ máy"; 3-2 thu về LAN / TÍCH |
| Y2 | "Chớp màu hệ" khi vỡ giáp không nói hệ của ai | Đã bỏ chữ (PD-690) | 2-6, Q-Heather-G1: chỉ clip `shockwave` |
| Y3 | TC bị kéo theo (June sửa) | Chuyển June | TC-097G-2-6 (bỏ "chớp màu hệ" ở bước và kỳ vọng), 3-2 (4 Lối LAN / TÍCH, không còn "6/6"), 3-9 (kỳ vọng mới, thêm ca thiếu mana, ca đang hồi; bỏ "sát thương cỗ máy > 0") |
| Y4 | Đo CHUỖI theo ngưỡng PD-689 (Ben K-724, Helen S97-23) | Chuyển Ben / Helen | Lượt đo CHUỖI T4 phải có chiêu lớn T4 trong ô K (chuỗi thả được cả chiêu này, nhân `burstMul`); đo cả T3 |

## Tư duy phía sau

Nguồn: SPRINT-097 S97-07 (đề bài, "Xong khi"), PD-499 / 500 / 516 / 525 / 532 / 591 / 656 / 658 / 660 / 661, PLAN 0.9 (số 4 % / 10 %, "áp cả chơi một mình", thẻ map), US-091 / 092 (khung T4, AC hở 17-3 / 17-8), DECISIONS 29/12 và K623 / K624, và mã `release/0.9.7` (grep: `t4Live` có đủ cờ và test, Giáp **chưa có dòng mã nào**; boss đi qua `takeHit`, cỗ máy đi qua `hitEnemy`, nên PD-525 có nguyên nhân kỹ thuật rõ). Lựa chọn: (1) **một cờ `t4Live` cho cả T4 lẫn Giáp** để "tắt = giống 0.9.6 từng bit" kiểm được bằng cặp test, không thêm cờ; (2) Giáp chỉ áp `engine: true` để đòn thường / chiêu kho không đổi một đơn vị; (3) phần dư thành thanh dư rồi mới vỡ giáp, kèm hồi 8 s để choáng không thành khoá boss; (4) Sát Thủ / Dược Sĩ không T4 vì PD-648 / 658 đã chốt không Lối, nên sửa chữ của SPRINT thay vì đẻ Lối. Vì sao: bài học 0.9.6 là AC mơ hồ và số đo muộn, nên mọi AC có số hoặc công thức, cổng đo Đạt có ô và ngưỡng trước khi code. Giả định: G1 đến G9 ở mục 2, số trong PD-664 / 665 đều [TẠM]; điểm yếu nhất là G7 (chiêu lớn T4 qua `damage()` hay không, 50 %) và G5 (thanh dư không giảm, 55 %). Độ tin cậy: cao cho khung và luật tắt = 0.9.6; trung bình cho số (Helen đo S97-23 sẽ chỉnh). Không tự nghiệm thu: chờ Ben (kỹ thuật) và Celine / Kane (soát độc lập).

**v1.01 (sửa theo review):** nguồn REVIEW-US-097-GIAP-T4 v1.00 và mã `release/0.9.7` (`talents.ts`, `talents.json`, `talentQuests.json`, `boss/base.ts`, kiểm lại bằng `git show`). Lựa chọn: khi US và mã lệch mà PD-591 ủng hộ mã thì sửa US; mọi điểm Dev dễ làm sai mà Ben chưa trả lời (K-660) viết AC [TẠM] với mặc định an toàn (không nạp thanh khi bất tử, không thêm cơ chế choáng, trần lên số trừ máu thực) thay vì khoá đáp án; bỏ thứ ngoài nguồn (9-6, nhãn "Vỡ giáp", mở sớm 35 + ⭐4) theo NO-EXTRA. Phát hiện mới tôi thấy khi kiểm: `talentLaneTier` kẹp `cap ≤ 3` nên đường T4 thật cần Ben xác nhận (Q-Ben-G6a). Độ tin cậy: cao cho S1, M1, M2, A1, A2; trung bình cho các AC [TẠM] chờ Ben. Chưa kiểm: chạy test (chỉ tài liệu).

**v1.04:** nguồn Ben G2, Helen G-1..G-3 và Jarvis chốt. Lựa chọn cho `dmgShare`: giữ chỗ 1 % cho ghế dưới 1 % rồi mới chia (ra đúng ví dụ [60, 39, 1]); chia 100 rồi mới bù ra [60, 40, 0], chia phần còn lại theo tỉ lệ ra [59, 40, 1] nên loại. Bước (4) là [TẠM] của PO vì đề bài không nói trường hợp tổng vượt 100. Đã chạy thử luật bằng script trên 4 ví dụ và 100 000 bộ số ngẫu nhiên (tổng 100, ghế có sát thương ≥ 1); chưa chạy test game. Độ tin cậy: cao.

## 11. Xử lý đợt v1.06 (K-251231-735)

Nguồn: mã `origin/feat/giap-t4-097` @ 5d746f70 (`chain.ts`, `engines/index.ts`, `lanes.ts`, `party/summary.ts`, `party.ts`). PD-691..693. Không sửa TC / TECH / mã. Không bỏ AC, tổng giữ nguyên.

| # | Việc | AC | TC bị kéo theo (June) | Việc Dev |
|---|---|---|---|---|
| Z1 | Trận boss tối đa 3 bé (PD-691) | 9-1, 9-3 | TC-097G-9-1, 9-3 | không |
| Z2 | Tin T4 do khách khai (PD-692) | 9-4 | TC-097G-9-4 | không |
| Z3 | Giới hạn thật của chuỗi (PD-693) | 3-9 | TC-097G-3-9 | không |

## 12. Xử lý đợt v1.07 (K-251231-742)

Nguồn: `GIAP-T4-BOSS-NUMBERS.md` v1.00 (Kane, f62f35f7), `REVIEW-GIAP-C3C5.md` (Ben, e390f635). PD-698..703. Không sửa TC / TECH / mã.

| # | Việc | AC | TC bị kéo theo (June) | Việc Dev |
|---|---|---|---|---|
| A1 | T4 tắt ở 0.9.7, bật xét ở 0.9.8 (PD-698) | 8-6, 8-7 | TC-097G-8-6, 8-7; mọi TC cần `t4Live = true` chạy ở 0.9.8 | gộp mã ở trạng thái tắt |
| A2 | Trần boss 0,15 %, sàn 1 (PD-699) | 1-2, 2-2, 4-2, bảng số | TC-097G-1-1, 1-2, 1-12, 2-2, 3-2, 4-2 | 0.9.8: nối số, sàn 1, 3 test đỏ |
| A3 | `bossBurstMul` 1,4, không chuyển (a) (PD-700) | 3-9 | TC-097G-3-9 | 0.9.8 |
| A4 | Chữ AC 3-1 theo loại Lối (PD-701) | 3-1 | TC-097G-3-1 | không |
| A5 | Boss về chỗ giữ thanh dư, dấu (PD-702) | **2-12 mới** | TC-097G-2-12 mới | không |
| A6 | Đổi chủ phòng (PD-703) | **9-8 mới** | TC-097G-9-8 mới | đã có `af4d3d67` |

Thêm 2 AC (2-12, 9-8), không bỏ AC nào.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.07 | 2026-12-31 | PD-698..703 (mục 12): T4 tắt ở 0.9.7, bật xét ở 0.9.8 (8-6, 8-7); trần boss 0,0015 có sàn 1 (bảng số, 1-2, 2-2, 4-2); `bossBurstMul` (3-9); 3-1 sửa chữ; +2-12, +9-8; thẻ K-251231-742 | (PO) Mia |
| v1.06 | 2026-12-31 | PD-691..693 (mục 11): ván n = 2/3 (9-1, 9-3), tin T4 của khách (9-4), giới hạn chuỗi (3-9); không thêm, không bỏ AC; K-251231-735 | (PO) Mia |
| v1.05 | 2026-12-31 | CHUỖI lên boss là sát thương chiêu, ngoài trần, có ngưỡng đổi luật (PD-689): 3-9, 3-2, từ điển; vỡ giáp chỉ clip `shockwave`, bỏ chớp màu hệ (PD-690): 2-6, Q-Heather-G1; mục 10; TC kéo theo: 2-6, 3-2, 3-9; thẻ K-251231-723 | (PO) Mia (PO-1) |
| v1.04 | 2026-12-31 | Trần tinh anh `max(1, floor(…))` (PD-685): 1-3, 1-9, 1-13, 2-3, 4-3, từ điển; luật chia `dmgShare` 4 bước (PD-686): 9-2; 2-11 ngưỡng theo loại mục tiêu (Helen G-1); mục 9; TC kéo theo: 1-3, 1-13, 2-3, 2-11, 4-3, 6-4, 9-2; thẻ K-251231-703 | (PO) Mia (PO-1) |
| v1.03 | 2026-12-31 | Theo TECH v1.01 mục 10 (Ben) và review TC của Anna: 6-4 biên Hộ vệ G-a (khiên 0,194, PD-681); 5-2 đường mã `talents.ts:154/160`, `classKit.ts:182`, P1b chốt, gỡ [TẠM Ben] (PD-682); 9-2 `dmgShare` (PD-683); 2-11 thêm tinh anh bất tử (PD-684); mục 8 xử lý đợt v1.03; M-1..M-4, T-1..T-9 thuộc TC chuyển June; TC kéo theo: 5-2, 6-4, 9-2, 2-11, 7-8; thẻ K-251231-690 | (PO) Mia (PO-1) |
| v1.02 | 2026-12-31 | Theo TECH Ben và §4.3 của June: 2-11 bất tử / khiên không tích, không vỡ (bỏ "hoãn vỡ"); khoá `breakCdMsBoss` / `breakCdMsElite`; sửa 2-5, 5-9, 6-4, 7-6, 1-12; 9-2 không sửa; X-1 / X-6 chỉ ghi nhận; PD-678..680; TC kéo theo: 1-1, 1-12, 2-5, 2-11, 5-2, 5-9, 6-4, 7-6, 9-2, X-1, X-6; mục 7; K-251231-676 | (PO) Mia |
| v1.01 | 2026-12-31 | Sửa theo review Celine (26 phát hiện, 7 Cao): T4 theo PD-591 (bỏ giá 3, ngân sách 8, mở sớm 35 + ⭐4), tinh anh = cờ `elite`, AC [TẠM] cho choáng boss / bất tử / thứ tự trần, phạm vi "từng bit" chỉ khi `t4Live = false`, cửa sổ trần cố định, bỏ 9-6 và 2-7; +7 AC, 4 AC bỏ; PD-674..677; bảng xử lý mục 6; K-251231-669 | (PO) Mia |
| v1.00 | 2026-12-31 | Bản đầu: 10 US, 82 AC (cột Cho / Khi / Thì / Kiểm bằng), 9 giả định G1..G9, 4 quyết định Q-PO-G1..G4 (PD-662..665), 5 câu Ben, 2 câu Heather / Helen; đối chiếu mã `release/0.9.7` (Giáp chưa có mã, `t4Live` đã có); gồm AC-092-17-3 / 17-8 còn hở; thẻ K-251231-654 (S97-07) | (PO) Mia |
