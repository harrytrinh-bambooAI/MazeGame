Phiên bản: v1.00 · 2026-12-31

# 0.9.7 · Giáp Cỗ Máy + mở T4 · User Story + AC Dev-Ready

Thẻ K-251231-654 (S97-07) · (PO) Mia (PO-1, mang mindset BA theo roster) · Sprint 0.9.7 (`SPRINT-097.md` v1.00 §4). Trạng thái: chờ Ben (soát kỹ thuật) và Celine hoặc Kane (soát độc lập, vì Mia tự viết nên không tự nghiệm thu); chưa có TC (S97-11, June).
Nguồn (đọc 31/12/2026, nhánh `origin/docs/us-093` @ b32a5c11; mã `origin/release/0.9.7`):
- `Docs/product/SPRINT-097.md` v1.00: thẻ S97-07 (mục 4), dòng "Giáp Cỗ Máy + mở T4" (mục 5), Q-H1.
- `Docs/product/PO-DECISIONS.md` v1.75: PD-499, 500, 516, 525, 532, 591, 656, 658, 660, 661 (và PD-662..665 mới của thẻ này).
- `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.06: Mục 0.2, 0.3 (đường cong, mốc ~130), 0.9 (dòng 142 đến 144: Giáp Cỗ Máy, chơi chung, thẻ map).
- `Docs/product/US-091.md` v1.01 và `US-092.md` v1.04: khung tầng T0 đến T4, giá 0 / 1 / 1 / 1 / 3, cổng cấp, `t4Live`, AC-092-15-3 (hoãn 0.9.7), AC-092-17-3 / 17-8.
- `Docs/product/BOSS-DIFFICULTY.md` v1.01 (mức boss `medium` / `hard` / `very_hard`); `Docs/product/NGUONG-DO-NGHE-AN.md` v1.00 dòng 39 (Giáp và T4 đo theo PD-660, không theo tài liệu đó).
- `.claude/DECISIONS.md`: K346-DONE (T4 chỉ có vitest), K349-DONE, K373-DONE, FIX-BATCH-DONE (clip T4, J4), 29/12 12:43 "HARRY-GIU-TIEN-DO", K623 / K624 (kitDmgMul mọi đường boss).
- Mã thật `release/0.9.7` (grep 31/12): `talents.json:4 "t4Live": false`; `talents.ts:13,15` (`talentT4Live`, `talentMaxTier`); `talents.ts:53` (mở sớm cấp 35 theo ⭐); `lanes.ts:51` (host kẹp tầng ≤ 3 khi `t4Live` tắt); `engines/index.ts:13` (`ENGINE_CAP` 8 mỗi tick, 64 mỗi giây), `:100` (`damage()` gọi `w.hitEnemy(..., { engine: true })`); `world.ts:1838` (`engine` bỏ `kitDmgMul`); `boss/base.ts` (`takeHit`); `engines.json` (6 Lối, mỗi Lối 1 chiêu lớn T4 `unlock: talent_t4`); `talentTab.tsx` (cổng nhả khoá T4, Kho chiêu).

**Chỉ tài liệu, chưa chạy test, chưa sửa mã.** Số nguồn gọi là [TẠM] giữ [TẠM] và nằm trong dữ liệu; AC so với dữ liệu hoặc công thức, chỉ so cứng số đã có trong PLAN / PD. Mã US / AC dùng tiền tố `US-097G-` / `AC-097G-` (G = Giáp, T4) để không trùng `US-097-n` của tệp Dược Sĩ (Celine).

## 0. Phạm vi và luật cứng

**Làm (đúng SPRINT-097 S97-07):**

| # | Cụm | US |
|---|---|---|
| A | Trần sát thương cỗ máy mỗi giây lên boss / tinh anh, áp cả chơi một mình | US-097G-1 |
| B | Phần dư thành vỡ giáp (choáng ngắn + nổ lớn) | US-097G-2 |
| C | Cỗ máy đánh được boss qua `takeHit` (xử lý PD-525 "Lối không đánh boss") | US-097G-3 |
| D | Thẻ map khó thêm giáp dày hơn | US-097G-4 |
| E | Mở T4: giá 3, cấp 40 hoặc cấp 35 + ⭐4, nhả khoá, save cũ | US-097G-5 |
| F | Chiêu lớn T4 vào Kho chiêu, hiển thị T4 (gồm 2 AC hở của 0.9.2) | US-097G-6 |
| G | 3 nghề cũ n=1 trước / sau, Sát Thủ, Dược Sĩ | US-097G-7 |
| H | Cổng đo trần boss và điều kiện bật T4 (PD-660) | US-097G-8 |
| I | Chơi chung (host tính, trần theo mục tiêu, máy cũ) | US-097G-9 |
| J | Điều kiện chung (cổng mọi thẻ code) | US-097G-10 |

**Không làm (ngoài phạm vi, không đẻ thêm):** nghề Dược Sĩ (`US-097-DUOC-SI.md`, Celine); động cơ Lối riêng cho Sát Thủ / Dược Sĩ (PD-648, PD-658); Phản Ứng Hệ (Q-H2); số động cơ / Lối / tầng mới ngoài 6 Lối đã có; PHƯỚC, NHÂN BẢN, DỒN, HỒI TIẾP (lộ trình sau); đổi giá hoặc cổng cấp T4 (đã chốt ở US-091, giữ nguyên); đổi `armorMs` / `armorCdMs` (giáp tự bọc của boss theo `bossDifficulty`, xem từ điển); sửa kỹ thuật ngoài danh sách thẻ S97-19 / 20; TC (S97-11, June); số cân bằng cuối (Helen đo, S97-23); đổi lộ trình (chỉ Harry).

**Luật cứng cho mọi US (kiểm bằng máy, xem US-097G-10):**
1. **Một cờ duy nhất `talents.t4Live`** (không thêm cờ mới, PD-662). `t4Live = false` thì **cả** T4 **lẫn** Giáp Cỗ Máy tắt, game y như `v0.9.6` từng bit: cỗ máy không đánh boss (PD-525 giữ), tinh anh không trần, T4 khoá (PD-516).
2. **Golden 0 khác biệt:** `npx vitest run src/sim/golden` đạt 35/35 và bitparity 3/3 ở **cả hai** trạng thái `t4Live`; `git diff --stat v0.9.6 -- src/sim/golden` = 0 dòng; không tạo lại `src/sim/golden/*`. Golden n=1 không bật cỗ máy (không `engines`), nên Giáp không được chạm.
3. Giáp chỉ áp cho **sát thương gắn `engine: true`** (cỗ máy) lên **boss** và **tinh anh**; đòn thường, chiêu kho, chiêu lớn bấm tay, đạn, pet **không** bị trần và không đổi số.
4. `src/sim`: 0 lần `Math.random` / `Date.now`; Giáp không rút `rng`; `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch.
5. Giao diện: không cuộn dọc ở **667×375** và **932×430** (kể cả vùng an toàn dưới 21 px); nút ≥ **44 px**; icon trước chữ, chữ ngắn; `--sa-*`; giảm chuyển động.
6. **Luật trẻ em:** không PvP, không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không streak; 0 chữ "giết"; quái / boss "ngất" rồi tan thành đom đóm; vỡ giáp **không gây sát thương lên bé**; phong cách anh hùng ngầu.
7. Tên nhân vật Bơ / Sữa / Kem; nghề Hộ vệ `guardian`, Pháp sư `mage`, Xạ thủ `ranger`, Sát Thủ `assassin`, Dược Sĩ `alchemist` (tên mã do Ben xác nhận ở S97-02).

## 1. Từ điển (dùng đúng chữ này trong code, AC, TC)

| Từ | Nghĩa |
|---|---|
| Cỗ máy | động cơ của Lối (LAN `spread`, TÍCH `stack`, CHUỖI `chain`); sát thương của nó đi qua `damage()` với `engine: true` |
| Lối | một hướng Trấn Phái gồm 5 tầng T0 đến T4; hiện có **6 Lối** (3 nghề cũ × 2) |
| T4 | tầng cuối, giá 3, có 1 chiêu lớn `unlock: talent_t4` (6 chiêu: Khiên Bùng, Sét Phủ, Phát Bắn Hạ Gục, Giáo Rền, Phép Vòng, Hạ Rền) |
| `t4Live` | cờ dữ liệu `talents.t4Live` (`talents.json`); `false` ở 0.9.6, đổi `true` chỉ khi cổng đo (US-097G-8) Đạt |
| Giáp Cỗ Máy | luật trần sát thương cỗ máy lên boss / tinh anh mỗi giây theo % máu tối đa, phần dư tích thành vỡ giáp (PLAN 0.9) |
| Boss | `kind: boss`, nhận sát thương qua `takeHit` (đường `bossHit`) |
| Tinh anh | quái `role: elite` trong `enemies.json`, nhận sát thương qua `hitEnemy` |
| Trần | `cap = floor(maxHp × pct)` mỗi cửa sổ giây của **một mục tiêu**, cộng mọi ghế (mọi bé) |
| Dư | phần sát thương cỗ máy vượt trần, không trừ máu |
| Thanh dư (`armorGauge`) | tổng dư tích theo từng mục tiêu, chỉ sống ở host |
| Vỡ giáp | khi thanh dư ≥ `breakMul × cap`: mục tiêu choáng `stunMs` + hiệu ứng nổ, thanh về 0 |
| Giáp tự bọc của boss | `armorMs` / `armorCdMs` trong `combat.json` `bossDifficulty` (đã có, **khác** Giáp Cỗ Máy; giữ nguyên, không đổi) |
| Mức boss | `medium` (Dễ) / `hard` (Vừa) / `very_hard` (Khó), bộ chọn có sẵn (BOSS-DIFFICULTY; nhãn ⭐ / ⭐⭐ / ⭐⭐⭐) |
| ⭐ | Độ Thuần Thục của Lối (`mastery`); ⭐ ≥ `earlyT4Stars` (= 4) cho mở T4 sớm ở cấp 35 |
| Thử Lòng | thử luyện mốc 40 (`TL-<nghề>-40`), cần xong để mở T4 |
| Kho chiêu | tab 📖 ở Balo → Sách, chiêu theo dòng, 3 ô K / L / Space |

## 2. Giả định TẠM của BA (không hỏi Harry; Ben soát; độ tin cậy ghi cạnh)

| # | Giả định | Vì sao | Tin cậy |
|---|---|---|---|
| G1 | Mục tiêu bị trần là **một mục tiêu** (id), cộng sát thương cỗ máy của **mọi ghế**; không trần riêng từng bé | PLAN 0.9 "lên một mục tiêu"; chơi chung theo `partyScale` | 70 % |
| G2 | `maxHp` dùng để tính trần là `maxHp` thực của mục tiêu **sau** khi nhân `bossHp`, `partyScale`, mức boss (số đang hiển thị trên thanh máu) | trần theo % phải khớp máu bé nhìn thấy | 75 % |
| G3 | Cửa sổ giây tính theo tick `floor(tick / 60)` giống `ENGINE_CAP.perSecond` (không trượt) | tái dùng mốc có sẵn, không thêm bộ đếm giờ mới | 65 % |
| G4 | Hết trần thì **không** gọi `hitEnemy` / `takeHit`, không số nổi "0", không hiệu ứng trúng | tránh hiệu ứng rác 64 lần mỗi giây | 70 % |
| G5 | Thanh dư **không tự giảm**; sau mỗi vỡ giáp về 0; trong thời gian hồi vỡ giáp, dư **không tích** | ít luật nhất, không thêm bộ đếm; chống choáng liên tục | 55 % |
| G6 | "Nổ lớn" của vỡ giáp chỉ là **hình + choáng**, không thêm sát thương lên mục tiêu (sát thương đã bị trần, nổ không được lách trần) | PLAN 0.9 "boss không bị hạ một đòn" | 70 % |
| G7 | Chiêu lớn T4 do bé bấm tay đi đường chiêu kho (SkillDef) như 3 chiêu kho khác; phần nó **kích nổ do cỗ máy** (đi qua `damage()`) bị trần như mọi sát thương `engine: true` | PD-500 lo "T4 quét ≥ 400 phá boss": trần phải chặn đúng chỗ đó | 50 % (Ben xác nhận, Q-Ben-G2) |
| G8 | "Thẻ map khó" = **mức boss** `hard` / `very_hard` của bộ chọn có sẵn; tinh anh cùng map theo cùng mức; không thêm bộ chọn mới | PLAN 0.9 "độ khó do bé chọn"; không đẻ thêm màn | 65 % |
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
| `capPctBoss` | 0,04 | trần mỗi giây lên boss = 4 % `maxHp` (PLAN 0.9) |
| `capPctElite` | 0,10 | trần mỗi giây lên tinh anh = 10 % `maxHp` (PLAN 0.9) |
| `diff.medium` / `diff.hard` / `diff.very_hard` | 1 / 0,75 / 0,5 | nhân vào trần theo mức boss (US-097G-4) |
| `breakMul` | 3 | ngưỡng vỡ giáp = `breakMul × cap` (US-097G-2) |
| `stunMs` | 1000 | choáng khi vỡ giáp (US-097G-2) |
| `breakCdMs` boss / tinh anh | 8000 / 5000 | hồi giữa hai lần vỡ giáp (US-097G-2) |

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-1-1 | PLAN 0.9 · S97-07 | `combat.json` | Parse bằng zod | Có khoá `engineArmor` đủ trường bảng trên; `capPctBoss`, `capPctElite` ∈ (0, 1]; `diff.*` ∈ (0, 1]; `stunMs`, `breakCdMs` số nguyên ≥ 0; 0 giá trị `NaN` / âm; thiếu khoá thì nạp lỗi rõ ràng, không rơi về mặc định ngầm | vitest content |
| AC-097G-1-2 | PLAN 0.9 | `t4Live = true`, mức `medium`, boss `maxHp = M`, cỗ máy cố gây `10 × floor(M × 0,04)` trong **một** giây | Chạy 1 cửa sổ giây | Tổng sát thương cỗ máy trừ vào máu boss trong giây đó = `floor(M × 0,04)` đúng bằng (sai số 0); M kiểm với 5 boss thật (mỗi vùng 1) | vitest bảng `src/sim/engines/armor.test.ts` |
| AC-097G-1-3 | PLAN 0.9 | Như 1-2, mục tiêu là tinh anh `maxHp = M` | Chạy 1 giây | Tổng = `floor(M × 0,10)` | vitest bảng |
| AC-097G-1-4 | G3 | Hai cửa sổ giây liên tiếp (tick 0 đến 59 và 60 đến 119) | Cỗ máy ngập sát thương cả 2 giây | Mỗi giây trừ đúng `cap`; giây sau **không** mang số dư của giây trước; 10 giây liên tục tổng = `10 × cap` | vitest bảng |
| AC-097G-1-5 | luật cứng 3 | Quái thường (không boss, không `role: elite`) | Cỗ máy đánh bất kỳ lượng nào | **Không** trần; mọi số `hitEnemy` giống `v0.9.6` từng đơn vị (so với bản `t4Live = false` cùng seed) | vitest so cặp |
| AC-097G-1-6 | luật cứng 3 | Boss / tinh anh | Bé đánh bằng đòn thường, chiêu kho, chiêu lớn T4 bấm tay, đạn, pet | **Không** bị trần; số sát thương từng đơn vị bằng `t4Live = false` cùng seed (chỉ phần `engine: true` đổi) | vitest so cặp |
| AC-097G-1-7 | G4 | Trần đã đầy trong giây | Cỗ máy gây thêm sát thương | 0 lần gọi `hitEnemy` / `takeHit` cho phần đó; 0 số nổi "0"; 0 sự kiện `bossHit` mới; phần bị chặn vào thanh dư (US-097G-2) | vitest đếm sự kiện |
| AC-097G-1-8 | PLAN 0.9 "áp cả khi chơi một mình" | Ván 1 bé (n = 1), `t4Live = true` | Đánh boss bằng cỗ máy | Trần áp **y như** ván 2 đến 3 bé (cùng công thức `%` × `maxHp`); không có nhánh "một mình thì miễn trần" | vitest so n = 1 với n = 2 |
| AC-097G-1-9 | G2 | Boss mức `very_hard`, n = 3 (máu đã nhân `bossHp`, `partyScale`, mức) | Tính trần | `cap = floor(maxHp thực × pct × diff)`; bảng test có ≥ 6 dòng (3 mức × n = 1, 3) khớp công thức | vitest bảng |
| AC-097G-1-10 | luật cứng 4 | Cùng seed, cùng chuỗi đòn, chạy 2 lần | So băm trạng thái cuối | Bằng nhau (tất định); `src/sim` 0 `Math.random` / `Date.now`; Giáp không gọi `rng` | vitest + grep |

### US-097G-2 · Phần dư thành vỡ giáp (B)

**Là** bé, **tôi muốn** thấy boss "vỡ giáp" choáng một chút và nổ lớn khi cỗ máy của mình rất mạnh, **để** thấy sức mạnh của mình mà boss không gục một đòn.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-2-1 | PLAN 0.9 | Cỗ máy gây `d`, còn `r` trần trong giây (`r < d`) | Xử lý một đòn | Trừ máu đúng `r`; thanh dư của mục tiêu += `d − r`; bảng test ≥ 8 dòng (`d` nhỏ hơn, bằng, lớn hơn `r`; `r = 0`) | vitest bảng |
| AC-097G-2-2 | PLAN 0.9 · G5 | Thanh dư của boss `maxHp = M`, mức `medium` | Chạm `breakMul × cap = 3 × floor(M × 0,04)` | Đúng **1** sự kiện `armorBreak`; thanh về 0; không vỡ khi thanh còn thiếu 1 đơn vị | vitest bảng |
| AC-097G-2-3 | PLAN 0.9 | Tinh anh | Chạm `3 × floor(M × 0,10)` | Như 2-2 cho tinh anh | vitest bảng |
| AC-097G-2-4 | PLAN 0.9 | Mục tiêu vừa vỡ giáp | Quan sát `stunMs` (1000 ms) | Mục tiêu **không di chuyển, không ra đòn** đúng `stunMs`, rồi chạy lại bình thường; dùng cơ chế choáng có sẵn của sim (Q-Ben-G1), không thêm cơ chế choáng mới | vitest đếm tick |
| AC-097G-2-5 | G5 | Cỗ máy ngập sát thương 60 giây lên 1 boss (mức `medium`) | Đếm | Số lần vỡ giáp ≤ `ceil(60000 / breakCdMs)` = **8**; tổng thời gian choáng ≤ **8000 ms** (≤ 1/7 thời gian); trong `breakCdMs` sau mỗi vỡ giáp thanh dư **không tăng** | vitest bảng |
| AC-097G-2-6 | G6 | Sự kiện `armorBreak` | Xử lý | Hình nổ lớn + chớp (xem Q-Heather-G1) và choáng; **0** sát thương thêm lên mục tiêu; **0** sát thương lên bé; không kích `onHit` của cỗ máy | vitest + e2e |
| AC-097G-2-7 | luật cứng 6 | Chuỗi hiển thị mới (nhãn "Vỡ giáp", mô tả) | Quét | Icon (🛡💥) đứng **trước** chữ trong DOM; chữ ≤ 3 từ; **0** lần chữ "giết" (không phân biệt hoa thường) | vitest quét chuỗi |
| AC-097G-2-8 | G5 | Mục tiêu chết hoặc rời ván | Xoá | Thanh dư của mục tiêu bị xoá; ván kế tiếp bắt đầu 0; 0 rò bộ nhớ (map thanh dư không giữ id chết) | vitest |
| AC-097G-2-9 | luật cứng 4 | Cùng seed hai lần | So số lần vỡ giáp và tick của chúng | Bằng nhau từng giá trị | vitest |
| AC-097G-2-10 | hiệu năng | Ván 3 bé, boss, 60 giây, cỗ máy tối đa | Đo | Hình nổ vỡ giáp tuân trần 60 hạt của AC-091-13-1; ≥ 30 fps ở bench máy thấp (TBD + PIC nếu chưa có máy thật, không báo đạt) | vitest đếm hạt + bench (Tester, TBD có PIC) |

### US-097G-3 · Cỗ máy đánh được boss (xử lý PD-525) (C)

**Là** bé có Lối, **tôi muốn** cỗ máy của mình có tác dụng cả trong trận boss, **để** build Lối của mình không vô dụng ở trận quan trọng nhất.

Ghi nhận đúng mã: boss nhận sát thương qua `takeHit` (`boss/base.ts`), **không** qua `hitEnemy`, nên đến 0.9.6 cỗ máy không đụng boss (PD-525 chủ ý). Từ 0.9.7, khi `t4Live = true`, đường boss phải gọi cỗ máy **có trần**; PD-525 hết hiệu lực ở trạng thái đó.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-3-1 | PD-525 · PD-662 | `t4Live = false`, 6 Lối, trận boss | Chạy probe `helen/boss91.probe.test.ts` (kiểu PD-525) | `bossDmgOn = bossDmgOff` từng đơn vị; thời gian hạ boss bật / tắt Lối giống nhau tới 0,1 s; `engRun = 0` trong trận boss ở mọi Lối (**giữ nguyên PD-525**) | vitest probe |
| AC-097G-3-2 | S97-19 | `t4Live = true`, bé có Lối (≥ T1), trận boss | Đánh boss | Cỗ máy chạy trong trận boss (`engRun > 0`); sát thương cỗ máy lên boss mỗi giây ≤ `cap` (AC-097G-1-2) | vitest |
| AC-097G-3-3 | K-624 · S97-19 | `t4Live = true`, mọi đường `takeHit` lên boss (đòn thường, chiêu kho, đạn, slam / dash / slow_zone, chiêu lớn bấm tay) | Kiểm hệ số | `kitDmgMul` nhân **đúng 1 lần** mỗi đường (không 0, không 2); đường `engine: true` **không** nhân `kitDmgMul` (khớp `world.ts:1838`); pet không thừa hưởng (`noKit`) | vitest đường thật (`characterGear → applyGear → applyKit`) |
| AC-097G-3-4 | luật cứng 1 | `t4Live = false` | Quét mọi đường boss | 0 chỗ gọi Giáp; `git diff v0.9.6` của `src/sim/boss/*` ngoài nhánh sau `if (t4Live)` = 0 dòng đổi hành vi (review Ben + test so cặp) | vitest so cặp + review |
| AC-097G-3-5 | luật cứng 3 | Boss đang trong giáp tự bọc (`armorMs`) | Cỗ máy đánh | Hành vi giáp tự bọc **không đổi**; trần áp thêm bên trên (số trừ máu = kết quả sau giáp tự bọc rồi trần, thứ tự Ben chốt Q-Ben-G4) | vitest bảng |
| AC-097G-3-6 | PD-525 | Tinh anh | `t4Live = true` | Cỗ máy đánh tinh anh như hiện nay (đã đánh được), chỉ **thêm** trần AC-097G-1-3; `t4Live = false`: số y như 0.9.6 | vitest so cặp |

### US-097G-4 · Thẻ map khó thêm giáp dày hơn (D)

**Là** bé chơi mức khó, **tôi muốn** boss và tinh anh "giáp dày hơn", **để** bé có build rất mạnh vẫn gặp thử thách.

Không thêm bộ chọn mới: dùng mức boss có sẵn (G8). Giáp dày hơn = trần mỗi giây **thấp hơn** (hệ số `diff.*`), ngưỡng vỡ giáp tính theo trần nên cũng cao hơn theo cùng tỉ lệ.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-4-1 | PLAN 0.9 (G6) · PD-664 | Mức boss `medium` / `hard` / `very_hard` | Đọc `engineArmor.diff` | Đúng 1 / 0,75 / 0,5 [TẠM]; `diff.medium` = 1 (Dễ không đổi so với US-097G-1); thứ tự không tăng | vitest content |
| AC-097G-4-2 | PLAN 0.9 | Boss `maxHp = M`, mức `hard` | Cỗ máy ngập sát thương 1 giây | Trừ `floor(M × 0,04 × 0,75)`; mức `very_hard`: `floor(M × 0,04 × 0,5)` | vitest bảng |
| AC-097G-4-3 | PLAN 0.9 | Tinh anh cùng map mức `very_hard` | Như 4-2 | Trừ `floor(M × 0,10 × 0,5)` | vitest bảng |
| AC-097G-4-4 | luật cứng 1 | Mức boss đang chọn (`questDifficulty` / bộ chọn) | Đổi mức giữa hai ván | Trần theo mức của **ván đang chạy**; không lẫn giữa ván; bản lưu cũ không có khoá mức thì `medium` | vitest + save cũ |
| AC-097G-4-5 | luật cứng 3 | `very_hard` bị khoá ở vùng cuối (`bossDiffFor` trả `hard`) | Vào trận Rồng Nhật Thực | Trần dùng mức **thực chạy** (`hard` = 0,75), không phải mức bé chọn | vitest |
| AC-097G-4-6 | luật cứng 5 | Màn chọn mức (đã có) | Mở ở 667×375 và 932×430 | Không đổi bố cục so 0.9.6; không thêm nút; không cuộn dọc; nút ≥ 44 px | e2e ảnh so mẫu ≤ 3 % điểm ảnh lệch [tạm, QC chỉnh] |

### US-097G-5 · Mở T4 (E)

**Là** bé đã đi đủ đường, **tôi muốn** mua chiêu cuối T4 khi đủ điều kiện, **để** có khoảnh khắc "biến thái" của Lối.

Cơ chế mua T4 đã có trong mã (US-091-7, `talents.ts`); thẻ này **nhả khoá** bằng `t4Live` và kiểm lại toàn bộ đường mở. Không đổi giá, cổng cấp, Thử Luyện.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-5-1 | US-091 AC-7-2 · PD-516 | `t4Live = true`; mỗi Lối | Đọc giá | T0 = 0, T1 = T2 = T3 = 1, **T4 = 3**; tổng Lối = 6; ngân sách 8 | vitest `talentSpend` (bảng) |
| AC-097G-5-2 | US-091 · PLAN 0.1 | Bé cấp **40**, đã có T1 đến T3 cùng Lối, đã xong Thử Lòng, đủ ≥ 3 điểm | Mua T4 | Mua được; điểm còn lại −3; Lối lên T4 (`talentMaxTier = 4`) | vitest |
| AC-097G-5-3 | US-091 AC-7-7 · G9 | Bé cấp **35**, ⭐ của Lối = **4**, đã xong Thử Lòng | Mua T4 | Mua được; **cấp 34** hoặc **⭐ = 3** thì từ chối; ⭐ = 4 nhưng chưa xong Thử Lòng thì từ chối | vitest bảng |
| AC-097G-5-4 | US-091 AC-7-4 | Chưa mua T1 / T2 / T3 cùng Lối | Mua T4 | Từ chối: cần tầng trước cùng Lối | vitest |
| AC-097G-5-5 | US-092 AC-4-1 / 4-2 | `t4Live = true`; bé mua T1 đến T4 của Lối A (6 điểm) | Mua T1, T2 của Lối B rồi T3 của Lối B | T1, T2 mua được (6 + 2 = 8); T3 **từ chối** (9 > 8); bé rải T1 đến T3 hai Lối (6 điểm) rồi mua T4 thì từ chối (6 + 3 = 9 > 8) | vitest `talentSpend` |
| AC-097G-5-6 | PD-532 | `t4Live = true`; bé từng chốt 2 Lối × T1 đến T3 ở 0.9.6 (6 điểm, còn 2 chưa tiêu) | Mở bản 0.9.7 | **2 điểm chưa tiêu còn nguyên**; mua T4 Lối A cần 3 điểm: từ chối vì chỉ còn 2; Tẩy ở Làng hoàn điểm theo luật có sẵn rồi mua được; không mất điểm | vitest save cũ |
| AC-097G-5-7 | PD-516 | Bản lưu có cờ T4 (từ playtest cũ) khi `t4Live` **tắt**, rồi bật | Mở save, đổi cờ | `t4Live = false`: Lối kẹp ≤ T3 (như `lanes.ts:51`); bật `true`: **giữ** T4 đã mua, không mất; tắt lại: kẹp ≤ T3 nhưng **không xoá** cờ T4 trong save | vitest save |
| AC-097G-5-8 | PD-516 | UI tab Trấn Phái, `t4Live = false` | Mở | Nút T4 xám 🔒, không số, không nút Mua, nhãn "chưa mở" (như hiện có, SPEC-093-D2 dòng 139) | e2e `talent_t4_lock` |
| AC-097G-5-9 | SPEC-093-D2 | UI tab Trấn Phái, `t4Live = true` | Mở ở các trạng thái: đủ điều kiện, chưa đủ cấp (🔒 40), thiếu Thử Lòng (📜), ⭐4 mở sớm (cấp 35) | Mỗi trạng thái hiện đúng nhãn / icon theo `talentTab.tsx`; nút Mua ≥ 44 px; không cuộn dọc ở 667×375 và 932×430; có `data-testid="talent-node-t4"` | e2e `talent_t4_*` mới |
| AC-097G-5-10 | luật cứng 5 | `t4Live = true`, 6 Lối × T4 | Chụp ở 667×375 và 932×430 | 12 ảnh: T4 nhìn lớn và sáng hơn T0 (AC-092-17-7 giữ); không cắt, không chữ tràn | e2e ảnh (QC chụp, TC) |

### US-097G-6 · Chiêu lớn T4 vào Kho chiêu và hiển thị (F)

**Là** bé, **tôi muốn** gắn chiêu lớn T4 vào ô K / L / Space như chiêu kho khác, **để** tung chiêu cuối của Lối.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-6-1 | PD-499 · PD-516 | `t4Live = true`, bé đã mua T4 | Mở Balo → Sách → 📖 Kho chiêu | Chiêu lớn T4 của Lối **có trong Kho chiêu** (6 chiêu cho 6 Lối: Khiên Bùng, Sét Phủ, Phát Bắn Hạ Gục, Giáo Rền, Phép Vòng, Hạ Rền); chọn vào 1 trong **3 ô** K / L / Space; **không** nút thứ 4 | vitest `talentKit` + e2e |
| AC-097G-6-2 | PD-516 | `t4Live = false` | Mở Kho chiêu | **Không** có chiêu T4 (như `talentKit.test.ts:105`); chiêu T1 đến T3 còn nguyên | vitest |
| AC-097G-6-3 | PD-499 | Chiêu lớn T4 đã gắn ô | Tung | Chồng lên cỗ máy, **không thay** cỗ máy; chiêu thường đã gắn không đổi; mana đúng `manaCost` dữ liệu | vitest đường thật |
| AC-097G-6-4 | G7 | Chiêu lớn T4 tung lên boss | Đo sát thương mỗi giây của phần `engine: true` | ≤ `cap`; phần chiêu kho (không `engine`) nằm trong biên chiêu kho cùng cấp (số do Ben / Kane chốt) | vitest |
| AC-097G-6-5 | AC-092-17-3 (hở, K373 / K378) | `t4Live = true`, 6 Lối × tầng T4 ở 667×375 | Tung chiêu T4 | Clip T4 **không rỗng** cho cả 6 Lối (đặc biệt Pháp sư, Xạ thủ đã đỏ ở K373); clip theo `fxPrefix` + icon hệ trước ×N (K349); vẽ cả đường 2D và 3D, số nổi 3D không chồng | e2e `x13` mở rộng |
| AC-097G-6-6 | AC-092-17-8 (hở, K349) | Vòng Khiên Bùng khi tung | Xem màu | Màu Kim **cyan**, không vàng (cùng `elementStyles.kim`) | e2e + ảnh (QC chụp) |
| AC-097G-6-7 | AC-091-13-1 · luật cứng 5 | Cỗ máy T4 tạo > 60 hạt | Vẽ | Vẫn ≤ 60 hạt; T4 phủ rộng nhất nhờ cỡ / sáng | vitest đếm sprite |
| AC-097G-6-8 | luật cứng 6 | Tên chiêu T4, mô tả, nhãn | Quét | 0 chữ "giết"; mô tả 6 đến 10 chữ; icon trước chữ; 0 chữ `[tạm]` hay `T.B.D` trong dữ liệu / màn hình bé (AC-092-3-8) | vitest quét |

### US-097G-7 · Không đổi người chơi cũ, Sát Thủ và Dược Sĩ (G)

**Là** chủ dự án, **tôi muốn** bé đang chơi nghề cũ không thấy gì đổi trừ khi tự mua T4, **để** bản 0.9.7 an toàn.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-7-1 | luật cứng 2 · S97-07 | **Trước** khi mở T4 (`t4Live = false`) | `npx vitest run src/sim/golden` | **35/35**, bitparity **3/3**; `git diff --stat v0.9.6 -- src/sim/golden` = 0 dòng (ngoại lệ 1 dòng `scenarios.ts:15` của S96 đã có trong v0.9.6, không thêm dòng mới) | lệnh máy |
| AC-097G-7-2 | luật cứng 2 · S97-07 | **Sau** khi mở T4 (`t4Live = true`) | Như 7-1 | **35/35**, bitparity **3/3**, `git diff --stat` = 0 dòng (golden n = 1 không bật cỗ máy nên Giáp không chạm) | lệnh máy |
| AC-097G-7-3 | S97-07 · n=1 | Bé Hộ vệ / Pháp sư / Xạ thủ, n = 1, **không chọn Lối** (chưa mua nút Lối) | So `t4Live = false` với `true`, cùng seed, cùng chuỗi đòn, vùng 1 đến 5 | Băm trạng thái cuối **bằng nhau** (từng bit) cho quái thường, tinh anh và boss | vitest so cặp (3 nghề × 5 vùng) |
| AC-097G-7-4 | luật cứng 3 | Bé 3 nghề cũ có Lối, n = 1, chỉ đánh **quái thường** | So `t4Live` tắt / bật | Từng đơn vị sát thương bằng nhau (Giáp không áp quái thường) | vitest so cặp |
| AC-097G-7-5 | PD-658 · PD-648 | Sát Thủ (`assassin`), cây 16 nút, `t4Live` tắt rồi bật | Mở tab Trấn Phái và đánh boss | **Không** có nút T4 (Sát Thủ không Lối trong `engines.json`); số sát thương lên boss từng đơn vị **bằng nhau** giữa tắt / bật (vì không `engine: true`); `?cls2` tắt thì không đổi gì | vitest so cặp + e2e |
| AC-097G-7-6 | PD-658 | Dược Sĩ (`alchemist`), cây 13 nút, `t4Live` tắt rồi bật | Như 7-5 | **Không** có nút T4; nút DÒNG chỉ đổi tham số chiêu (không `engine: true`); sát thương lên boss từng đơn vị bằng nhau; độc lên boss theo trần độc của Dược Sĩ **không** bị Giáp trần lần hai (độc không phải `engine: true`) | vitest so cặp + e2e |
| AC-097G-7-7 | PD-663 | Đồng bộ với tệp Dược Sĩ | Đối chiếu `US-097-DUOC-SI.md` | 0 AC của tệp đó nói "Dược Sĩ mua T4"; cột S97-20 "Dược Sĩ mua được T4" của SPRINT-097 được thay bằng AC-097G-7-6 (PD-663, Jarvis sửa chữ ở SPRINT lần sau) | grep + review PO |
| AC-097G-7-8 | PD-663 | Hộ vệ / Pháp sư / Xạ thủ, `t4Live = true`, có Lối | Chơi một mình | Mua được T4 khi đủ điều kiện (AC-097G-5-2, 5-3); **cả hai** Lối của nghề đều có T4; chiêu lớn dùng được (AC-097G-6-1) | vitest + e2e |

### US-097G-8 · Cổng đo trần boss và điều kiện bật T4 (H)

**Là** chủ dự án, **tôi muốn** T4 chỉ bật cho mọi bé khi đã đo trần boss Đạt, **để** chiêu cuối không phá cân bằng boss.

Điều kiện từ PD-660 và PD-665: bật mặc định chỉ khi Helen đo **Đạt**; không Đạt thì `t4Live = false`, Dược Sĩ vẫn phát hành, T4 chờ. Thẻ đo: S97-23 (Helen); lượt giữa Pha B và lượt cuối. Thước của Giáp **khác** `NGUONG-DO-NGHE-AN.md` (PD-661) nhưng dùng cùng luật nhiễu.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-8-1 | PD-660 · PD-665 | **Ô đo** = 6 Lối × boss vùng 4 và vùng 5 (cấp 31 đến 50, nơi T4 mở) × mức `medium`, ≥ **3 seed** mỗi ô, bằng bot + Chromium (không chỉ headless, K-609) | Helen đo | Có báo cáo đủ 12 ô × 3 seed = 36 lượt, mỗi lượt ghi: `engineDmgMax1s / maxHp`, số lần vỡ giáp, thời gian hạ boss | báo cáo Helen (S97-23) |
| AC-097G-8-2 | PD-665 (a) | Mọi lượt ở 8-1 | Kiểm trần | `engineDmgMax1s ≤ capPct × maxHp` ở **mọi giây của mọi lượt** (0 vi phạm) | probe vitest + log |
| AC-097G-8-3 | PD-665 (b) [TẠM] | Mỗi Lối T4 so cùng nghề cùng cấp **không chọn Lối** | Đo trung vị thời gian hạ boss | Rút ngắn **≤ 20 %** (khớp N4 của PD-661); vượt thì Không đạt (đường PD-525 cũ cho thấy Lối chưa từng làm boss nhanh hơn) | báo cáo Helen |
| AC-097G-8-4 | PD-665 (c) | Mọi lượt | Kiểm choáng | Tổng thời gian boss bị choáng ≤ **1/7** thời gian trận (AC-097G-2-5); không lượt nào boss bị khoá choáng liên tục | báo cáo + log |
| AC-097G-8-5 | PD-661 (luật nhiễu) | Một ô có 1 lượt vượt AC-097G-8-3 hoặc 8-4 | Đo thêm | Đo thêm 3 seed; vượt ≥ 2 / 6 = **Không đạt**, 1 / 6 = **Đạt\***, 0 / 6 = Đạt | báo cáo |
| AC-097G-8-6 | PD-660 · Q-H1 | Báo cáo S97-23 lượt cuối ghi **Đạt** (36 / 36 lượt hoặc Đạt\* theo 8-5) | Cắt tag 0.9.7 | `talents.json` `"t4Live": true`; cập nhật `talents.test.ts` (dòng "dữ liệu thật: TALENT_LIVE bật, t4Live tắt" thành `[true, true]`); 1 dòng PD ghi "Đạt" + số đo | vitest dữ liệu thật + review PO |
| AC-097G-8-7 | PD-660 · Q-H1 | Báo cáo S97-23 **không** Đạt, hoặc chưa đo kịp | Cắt tag 0.9.7 | `"t4Live": false`; `talents.test.ts` giữ `[true, false]`; Dược Sĩ vẫn phát hành; CHANGELOG ghi "T4 chờ"; **không** đổi lộ trình; Mia đề xuất thẻ chỉnh số cho 0.9.8 | vitest dữ liệu thật + review PO |
| AC-097G-8-8 | luật cứng 1 | Cả hai nhánh 8-6 và 8-7 | Chạy bộ test | `talent_t4_lock` e2e xanh ở nhánh `false`; bộ `talent_t4_*` xanh ở nhánh `true`; **không** nhánh nào để lệch dữ liệu / test | e2e + vitest |
| AC-097G-8-9 | K-642 · PD-659 (b) | Số trong báo cáo đo | Gắn nhãn | Mọi số trần / ngưỡng vỡ ghi [TẠM] cho tới khi Harry duyệt (H-51); báo cáo nêu số thật đo được, không chỉ "Đạt" | review PO |

### US-097G-9 · Chơi chung (I)

**Là** nhóm 2 đến 3 bé, **tôi muốn** trần và vỡ giáp tính chung cho cả đội, **để** không ai thấy mình vô dụng và boss vẫn công bằng.

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-9-1 | G1 · PLAN 0.9 | Phòng 2 và 3 bé, `t4Live = true`, 2 đến 3 ghế cùng có cỗ máy | Cùng đánh 1 boss | Trần **một** mục tiêu cho cả đội: tổng cỗ máy mọi ghế ≤ `cap` mỗi giây (không `cap × số bé`) | vitest `party` |
| AC-097G-9-2 | PLAN 0.9 | Như 9-1 | Xem phần công | Công hạ chia theo luật hiện có (không ai bị 0 đóng góp nhìn thấy khi có đánh trúng): mỗi bé có đánh trúng thì số công ≥ 1 hit | vitest |
| AC-097G-9-3 | G2 · `partyScale` | Boss n = 3 (máu ×4,5) | Tính trần | `cap` theo `maxHp` đã nhân `partyScale` (AC-097G-1-9) | vitest bảng |
| AC-097G-9-4 | `engNet` · `engTrust` | Khách gửi `t = 4` khi host `t4Live = false` | Host xử | Host **kẹp ≤ T3** như hiện có (`lanes.ts:51`); host `t4Live = true` thì giữ T4; trần và thanh dư tính **ở host**, khách không tự tính | vitest `engTrust` |
| AC-097G-9-5 | `engNet` | Sự kiện `armorBreak` | Gửi qua mạng | **1 gói gộp** (id mục tiêu, tick), không 1 tin mỗi hit; khách thấy hình nổ + choáng đúng tick ± 1 tick; thanh dư **không** vào snapshot | vitest `engNet` |
| AC-097G-9-6 | luật cứng 2 | Máy cũ (`t4Live` tắt) vào phòng host `t4Live` bật | Vào phòng | Cờ giao thức `eng` / T4 không khớp thì máy cũ bị chặn rõ ràng hoặc cỗ máy tắt cho cả ván (đúng luật `eng` có sẵn); không treo, không lệch trạng thái | vitest + e2e `lan_party` |
| AC-097G-9-7 | luật cứng 6 | Mọi hiệu ứng vỡ giáp trong phòng | Quét | 0 sát thương lên bé khác; 0 PvP | vitest |

### US-097G-10 · Điều kiện chung (cổng cho mọi thẻ Giáp Cỗ Máy + T4)

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-097G-10-1 | luật cứng 2 · CLAUDE.md | Mọi thẻ code (S97-19, S97-20) | Sau mỗi bước | `npx vitest run src/sim/golden` **35/35**, bitparity **3/3**, ở **cả** `t4Live` tắt và bật; `git diff --stat v0.9.6 -- src/sim/golden` = 0 (ngoại lệ chỉ tệp:dòng đã ghi ở `scenarios.ts:15`) | lệnh máy |
| AC-097G-10-2 | luật cứng 4 | Mọi thẻ code | Trước handoff | `node tools/check-boundaries.mjs` sạch; `npx tsc --noEmit` sạch; `src/sim` 0 `Math.random` / `Date.now` | lệnh máy |
| AC-097G-10-3 | luật cứng 1 | Dữ liệu nạp | Cờ `t4Live = false` | `armor` không chạy (0 lần gọi): `git diff` hành vi so v0.9.6 = 0; test "tắt = giống v0.9.6 từng bit" xanh | vitest so cặp |
| AC-097G-10-4 | SPRINT-097 cổng phát hành | Hồi quy | Trước phát hành | Chỉ chạy phần bị ảnh hưởng: `vitest related`, `mobile_shell`, core, `coop`, `talent_t4_*`, `lan_party`, `boss*` / `live*`; story 26/26 + contracts 26/26; `npm run build` sạch | lệnh máy |
| AC-097G-10-5 | luật cứng 5 | Mọi màn mới hoặc đổi (tab T4, Kho chiêu, hình vỡ giáp) | 667×375 và 932×430 | Không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động | e2e `x1-matrix` mở rộng |
| AC-097G-10-6 | luật cứng 6 | Mọi chuỗi và hiệu ứng mới | Quét | 0 chữ "giết"; 0 chat chữ; 0 PvP; 0 hộp may rủi mới; 0 streak | vitest quét + review PO |
| AC-097G-10-7 | SPRINT §4 (cổng hình) | Phát hành | Trước tag | Hình vỡ giáp và hình chiêu T4 là hình thật (không [tạm]); thuộc bảng 10 điểm gắn hình của S97-04 / 05 / 06 / 22 | review PO |
| AC-097G-10-8 | luật 14 (rà ngang) | Mỗi thẻ code | Trước handoff | Ghi danh sách "chỗ giả định cỗ máy không đụng boss" đã rà: `world.ts` mọi `takeHit`, `engines/index.ts` `damage()`, `lanes.ts` kẹp T3, `talentTab.tsx`, `talentKit`, bot, `party/eng*` | review Ben |

---

## 5. Câu hỏi mở và quyết định

**Mia (PO) tự chốt phần quyền PO: 4 quyết định TẠM (PD-662..665, 31/12). Các AC viết theo mặc định này là AC chính thức. Không có câu nào cần Harry (chỉ ghi nhận Q-H1 mặc định của SPRINT-097).**

| # | Chốt | PD | AC |
|---|---|---|---|
| Q-PO-G1 | Giáp Cỗ Máy gắn vào **cờ `t4Live` duy nhất**, không thêm cờ. `t4Live = false`: không Giáp, cỗ máy không đánh boss (PD-525 giữ), tinh anh không trần, y như 0.9.6 từng bit. `t4Live = true`: Giáp bật, cỗ máy đánh boss có trần, PD-525 hết hiệu lực. | PD-662 | AC-097G-3-1..3-4, 10-3 |
| Q-PO-G2 | Sát Thủ và Dược Sĩ **không có T4** ở 0.9.7 (không Lối riêng: PD-648, PD-658); cột "Dược Sĩ mua được T4" của S97-20 bị thay bằng "3 nghề cũ mua T4; Sát Thủ và Dược Sĩ không đổi gì khi `t4Live` đổi". | PD-663 | AC-097G-7-5..7-8 |
| Q-PO-G3 | Số Giáp [TẠM], nằm trong dữ liệu: trần 4 % boss / 10 % tinh anh (PLAN); `breakMul` 3; choáng 1000 ms; hồi vỡ giáp 8 s boss / 5 s tinh anh; thanh dư không tự giảm; "nổ lớn" chỉ hình + choáng; mức khó nhân trần 1 / 0,75 / 0,5. | PD-664 | AC-097G-1-1, 2-2..2-6, 4-1..4-3 |
| Q-PO-G4 | Định nghĩa **Đạt** bật T4 (PD-660): 12 ô (6 Lối × boss vùng 4, 5) × 3 seed bằng bot + Chromium; trần 0 vi phạm; rút ngắn thời gian hạ boss ≤ 20 % so không Lối [TẠM]; choáng ≤ 1/7 thời gian trận; luật nhiễu PD-661. Không Đạt thì `t4Live = false`, vẫn phát hành. | PD-665 | AC-097G-8-1..8-9 |
| Q-H1 (SPRINT-097) | T4 bật khi đo Đạt, không thì tắt (mặc định chạy tiếp, không chặn) | PD-660 | AC-097G-8-6, 8-7 |

Khớp tài liệu: các PD cũ **không đổi** (PD-499, 500, 516, 525, 532): PD-525 giữ nguyên ở trạng thái `t4Live = false` và hết hiệu lực ở `t4Live = true` (đúng chữ "xét lại ở 0.9.7" của PD-525).

**Cho Ben (Tech Lead), S97-08:**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Ben-G1 | Choáng boss / tinh anh khi vỡ giáp: có sẵn cơ chế choáng cho `Boss` (`stunMs`)? Hay dùng `freezeUntil` như quái thường, hay phải thêm? | Dùng cơ chế sẵn có (tinh anh `freezeUntil`, boss như đường choáng của sao / chiêu); **không thêm cơ chế choáng mới**; nếu không có đường cho boss thì Ben báo, Mia đề xuất lại (không tự cắt) |
| Q-Ben-G2 | Chiêu lớn T4 và nổ do cỗ máy kích: phần nào đi qua `damage()` (`engine: true`, bị trần), phần nào là sát thương chiêu kho (không trần)? | G7: phần kích nổ do cỗ máy bị trần; chiêu bấm tay như chiêu kho (trong biên cùng cấp) |
| Q-Ben-G3 | Tên khoá dữ liệu `engineArmor` (và vị trí trong `combat.json`), tên sự kiện `armorBreak`, tên tệp test `src/sim/engines/armor.test.ts` | Giữ tên TẠM; Ben đổi được nếu đụng tên có sẵn (cẩn thận trùng `armorMs` / `armorCdMs`) |
| Q-Ben-G4 | Thứ tự khi boss đang giáp tự bọc (`armorMs`): trừ giáp tự bọc trước rồi trần, hay ngược lại? | Giáp tự bọc trước rồi trần (AC-097G-3-5); thanh dư tính theo phần sát thương **đến**, không theo phần còn lại sau giáp tự bọc |
| Q-Ben-G5 | Nếu ước S97-19 / 20 quá lớn so SPRINT-097 §6 | Báo Mia; Mia đề xuất lại, không tự cắt, đổi lộ trình chỉ Harry |

**Cho Heather / Helen**

| # | Câu | Mặc định đề xuất |
|---|---|---|
| Q-Heather-G1 | Hình "nổ lớn" khi vỡ giáp: dùng clip có sẵn `shockwave` (atlas `fx_enemies`) + chớp màu hệ, **không vẽ mới** | Dùng clip có sẵn; vẫn phải qua cổng "0 hình tạm" (AC-097G-10-7); nếu Heather thấy không đủ "nổ lớn" thì đề xuất thẻ riêng |
| Q-Helen-G1 | Ô đo 12 × 3 seed (AC-097G-8-1) có khả thi trên máy ngày 0.9.7 (36 lượt Chromium)? | Giữ 36 lượt; nếu quá tải máy thì chia 2 đợt, **không** bỏ ô (ghi TBD + PIC nếu thiếu) |

## Tư duy phía sau

Nguồn: SPRINT-097 S97-07 (đề bài, "Xong khi"), PD-499 / 500 / 516 / 525 / 532 / 591 / 656 / 658 / 660 / 661, PLAN 0.9 (số 4 % / 10 %, "áp cả chơi một mình", thẻ map), US-091 / 092 (khung T4, AC hở 17-3 / 17-8), DECISIONS 29/12 và K623 / K624, và mã `release/0.9.7` (grep: `t4Live` có đủ cờ và test, Giáp **chưa có dòng mã nào**; boss đi qua `takeHit`, cỗ máy đi qua `hitEnemy`, nên PD-525 có nguyên nhân kỹ thuật rõ). Lựa chọn: (1) **một cờ `t4Live` cho cả T4 lẫn Giáp** để "tắt = giống 0.9.6 từng bit" kiểm được bằng cặp test, không thêm cờ; (2) Giáp chỉ áp `engine: true` để đòn thường / chiêu kho không đổi một đơn vị; (3) phần dư thành thanh dư rồi mới vỡ giáp, kèm hồi 8 s để choáng không thành khoá boss; (4) Sát Thủ / Dược Sĩ không T4 vì PD-648 / 658 đã chốt không Lối, nên sửa chữ của SPRINT thay vì đẻ Lối. Vì sao: bài học 0.9.6 là AC mơ hồ và số đo muộn, nên mọi AC có số hoặc công thức, cổng đo Đạt có ô và ngưỡng trước khi code. Giả định: G1 đến G9 ở mục 2, số trong PD-664 / 665 đều [TẠM]; điểm yếu nhất là G7 (chiêu lớn T4 qua `damage()` hay không, 50 %) và G5 (thanh dư không giảm, 55 %). Độ tin cậy: cao cho khung và luật tắt = 0.9.6; trung bình cho số (Helen đo S97-23 sẽ chỉnh). Không tự nghiệm thu: chờ Ben (kỹ thuật) và Celine / Kane (soát độc lập).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: 10 US, 82 AC (cột Cho / Khi / Thì / Kiểm bằng), 9 giả định G1..G9, 4 quyết định Q-PO-G1..G4 (PD-662..665), 5 câu Ben, 2 câu Heather / Helen; đối chiếu mã `release/0.9.7` (Giáp chưa có mã, `t4Live` đã có); gồm AC-092-17-3 / 17-8 còn hở; thẻ K-251231-654 (S97-07) | (PO) Mia |
