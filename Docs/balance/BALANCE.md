# Cân bằng cấp 1–50 (B11) · bộ trang bị vùng (B10) · công thức xưởng (B9)

Ngày: 2026-10-24. Mọi số nằm trong `src/content/data/*.json` → ghi đè được lúc chạy (`Docs/engineering/CONFIG.md`, `public/config/overrides.json`).
Kiểm tự động: `src/sim/balance.test.ts` (bot + người chơi tham chiếu), `src/services/local/craftRegions.test.ts`, `validateEconomy`.

## 1. Người chơi tham chiếu

"Đúng cấp, có đồ vùng" = mặc đủ 10 ô (mũ, áo, đai, quần, găng, giày, nhẫn, dây chuyền, vũ khí, + khiên cho Hộ vệ) đồ vùng
cùng cấp, độ hiếm theo quà mốc/công thức của mốc đó: cấp ≤ 10 **Tốt**, ≤ 20 **Hiếm**, từ 21 **Huyền thoại** (MQ06/08/10 tặng Huyền thoại).
Hàm `referenceHeroStats` (`src/domain/testing/heroes.ts`). Chỉ số (HP / Tấn công / Phòng thủ):

| Cấp | Hộ vệ | Xạ thủ | Pháp sư | (chưa đồ, Hộ vệ) |
|---:|---|---|---|---|
| 10 | 537 / 53 / 80 | 422 / 82 / 39 | 403 / 62 / 37 | 246 / 28 / 22 |
| 20 | 1183 / 106 / 150 | 895 / 158 / 76 | 810 / 117 / 73 | 386 / 48 / 38 |
| 30 | 1818 / 206 / 236 | 1518 / 241 / 125 | 1279 / 195 / 128 | 526 / 68 / 54 |
| 40 | 2352 / 271 / 306 | 1964 / 317 / 162 | 1655 / 256 / 166 | 666 / 88 / 70 |
| 50 | 2886 / 331 / 377 | 2410 / 388 / 200 | 2031 / 314 / 205 | 806 / 108 / 86 |

## 2. Chỉ số trang bị (`itemization.json`)

Trước đây đồ Huyền thoại cấp 40 cho ×4,5 HP và ×6 Phòng thủ so với nhân vật trần → công thức giảm sát thương
`dmg × 50 / (50 + def)` làm mọi quái/boss gần như vô hại (≤ 1% máu/đòn). Đã giảm tăng trưởng theo cấp (chỉ ảnh hưởng đồ mới; đồ đã có giữ nguyên):

| Mục | Cũ (perLevel) | Mới |
|---|---|---|
| HP ô giáp (mũ/áo/đai/quần/găng/giày/khiên/dây chuyền) | 4 / 6 / 3 / 3 / 1,5 / 2 / 2 / 2,5 | 3 / 4,5 / 2,2 / 2,2 / 1,2 / 1,5 / 1,5 / 1,8 |
| Phòng thủ ô giáp (mũ/áo/quần/giày/khiên) | 0,5 / 0,9 / 0,7 / 0,4 / 1,2 | 0,35 / 0,6 / 0,5 / 0,3 / 0,8 |
| Tấn công vũ khí (kiếm/búa/cung/nỏ/pháo/súng/gậy/trượng) | 1,6 / 2,1 / 2 / 2,05 / 2,1 / 1,6 / 1,4 / 1,9 | 1,2 / 1,6 / 1,5 / 1,55 / 1,6 / 1,2 / 1,05 / 1,45 |
| Tấn công găng / nhẫn | 0,5 / 0,3 | 0,35 / 0,2 |
| Thuộc tính phụ HP / Mana / Tấn công / Phòng thủ | 2 / 1,2 / 0,4 / 0,35 | 1,2 / 0,8 / 0,25 / 0,2 |

Kết quả: đồ tham chiếu ≈ ×2,2 (cấp 10) → ×3,5 (cấp 50) HP so với trần — vẫn thấy rõ sức mạnh khi lên đồ.

## 3. Quái thường theo vùng (`enemies.json`)

Nhân hệ số lên số gốc (base và perLevel) của mọi quái biết đánh; quái hỗ trợ (đánh = 1) giữ nguyên. Từ 2026-10-25 có thêm đợt "đòn quái mạnh hơn" (cột 3); hệ số tổng = cột 2 × cột 3:

| Vùng | Đợt B11 (×) | Đợt tăng 10-25 (×) | Tấn công tổng × số gốc ban đầu | HP × | Lý do |
|---|---|---|---|---|---|
| Rừng (1–10) | 1,6 | **1,25** (dự định 1,35, giảm vì vùng đầu phải hiền) | **2,0** | 1 | bé mới chơi; đòn quái ~5–11% máu |
| Mỏ (11–20) | 2,0 | 1,45 | 2,9 | 1 | |
| Đầm (21–30) | 2,2 | 1,5 | 3,3 | 1 | |
| Thành Cổ (31–40) | 2,2 | 1,5 | 3,3 | 0,9 | quái khiên không quá "lì" |
| Lâu Đài (41–50) | 2,6 | ≈1,45 | ≈3,77 | 0,85 | |

Tinh anh (`elite`, `sim/enemy.ts`): đòn ×1,3 → **×1,45**. Rùa Long: dội đạn `reflectMul` 0,4 → **0,3**. Boss: xem §4. Checkpoint (dấu an toàn) chỉ hồi 1 lần mỗi dấu (`World.usedSafes`), làng hồi mãi.

Mục tiêu (test `balance.test.ts`): ở cấp cuối vùng với đồ tham chiếu, hạ quái trong 2–9 đòn (thường 2–5, quái khiên 5–8),
mỗi đòn quái lấy 1–12% máu (đầu vùng với đồ Tốt ~7–10%, cuối vùng ~4–6%). EXP quái không đổi (≈ 30–35 con / cấp ở cấp 40).

## 4. Boss (`combat.json` → `bossScale`)

Số gốc vẫn ở `src/sim/boss/*.ts`; `combat.bossScale[id]` nhân HP/Tấn công/Phòng thủ khi tạo boss (`createBoss`, ghi đè được).

| Boss | Cấp | HP gốc → mới | Tấn công gốc → mới | Phòng thủ | Bot tham chiếu (số đo cũ, trước đợt 10-25) |
|---|---:|---|---|---:|---|
| Gấu Rêu | 10 | 1240 → 5580 (×4,5) | 41 → 89 (×2,16) | 15 | 2,0 / 1,8 / 2,1 phút |
| Cua Xe Khoan | 20 | 2990 → 5980 (×2,0) | 77 → 268 (×3,48) | 38 | ~3,7 / 1,3 / 1,8 phút |
| Nấm Lò Phản Ứng | 30 | 4870 → 21915 (×4,5) | 109 → 589 (×5,4) | 56 | 2,8 / 1,8 / 2,1 phút |
| Hiệp Sĩ Máy | 40 | 7150 → 19305 (×2,7) | 149 → 894 (×6,0) | 84 | 2,2 / 2,6 / 3,0 phút |
| Rồng Vành Nhật Thực | 50 | 10420 → 30218 (×2,9) | 193 → 1288 (×6,67) | 114 | 2,3 / 2,3 / 2,6 phút |

Hồ sơ "đồ yếu" (Tốt/Hiếm, thấp hơn 3 cấp) vẫn thắng trong 2,2–4,8 phút. Bot né gần hết đòn báo trước (0 lần bị hạ);
một đòn boss lấy 5–16% máu người chơi tham chiếu → trẻ bị trúng 6–15 đòn mới bị hạ một lần (mục tiêu ≤ 2 lần/trận).
Hệ số khác nhau giữa boss vì cơ chế phòng khác nhau (Cua có nhiều lúc khiên/ray → HP thấp hơn; Nấm có nhiều khe đánh → HP cao hơn).
Test boss (`regionBosses`, `mushroom`, `knight`, `dragon`) từ 2026-10-25 chạy người chơi **tham chiếu** `referenceHeroStats` (đồ đúng cấp, độ hiếm §1; `regionBosses` dùng Tốt/Hiếm cho biến thể Khó) thay cho nhân vật trần — nguyên tắc: "quái/boss cân cho người có đồ". Ngưỡng test không đổi.
Đợt 10-25 (đòn boss ×1,35–1,55 so với B11, cột "mới" đã cập nhật): HP không đổi.
Bot: xạ thủ/pháp sư bị dồn vào tường thì quay về boss mà bắn (trước đây bắn vào tường → Rồng kẹt bất phân thắng bại).

## 5. EXP, vàng, giá

- **Đường cong EXP giữ nguyên** `100 + 40L + 10L²` — tổng tới cấp 50 = 458.150 đúng bằng tổng EXP tuyến chính của bible (story.test kiểm).
- **Giá giữ nguyên** (`itemization.price`): áo Thường/Tốt/Hiếm/Huyền thoại/Thần thoại ở cấp 20 = 352 / 880 / 2.111 / 5.278 / 12.316; cấp 50 = 835 / 2.087 / 5.009 / 12.524 / 29.222.
- Thu nhập ước tính một lượt mê cung (≈ 30 quái + 4 rương + 1 hợp đồng, chưa tính boss): cấp 10 ≈ 670, 20 ≈ 1.300, 30 ≈ 2.100, 40 ≈ 3.000, 50 ≈ 4.100 vàng;
  boss thêm 80 + 30·(L−1). ⇒ món Hiếm ở quầy ≈ 1,5 lượt, Huyền thoại ≈ 4 lượt; phí rèn món bộ Huyền thoại (25%) ≈ 1 lượt, Thần thoại ≈ 2 lượt.
- `validateEconomy`: phí rèn ≥ giá bán lại (không có vòng lặp tạo vàng) — vẫn đúng cho mọi công thức mới.

## 6. Nguyên liệu boss (`loot.json` → `boss`)

| Trường | Cũ | Mới | Ghi chú |
|---|---|---|---|
| `shards` | 2–3 | 2–3 | |
| `shardsPerRegion` | — | 1 | vùng thứ i: +(i−1) mảnh → Mỏ 3–4, Đầm 4–5, Thành Cổ 5–6, Lâu Đài 6–7 |
| `coreChance` | 0,2 | 0,25 | |
| `badges` / `badgesPerCore` | 1 / 4 | 1 / 4 | đổi 4 huy hiệu → 1 lõi ở Xưởng (đã có, `craft.exchangeBadges`) |
| `regionSetChance` | — | 0,35 | món bảo đảm của boss có 35% là món bộ vùng của boss đó |

## 7. Bộ trang bị (A4 / SLOT-01 · B10)

- Khiên và vũ khí là **hai ô riêng** (giữ nguyên). Bộ chính gồm **7 ô: mũ, áo, đai, quần, găng, giày, dây chuyền** (`slots.json` → `necklace.inSet = true`);
  Vệ Binh Bình Minh thêm khiên (8). **Mốc giữ 2/4/6**: 7 món không có mốc riêng — món thứ 7 cho phép thay 1 ô bằng món khác (nhẫn/khiên/đồ hiếm) mà vẫn giữ mốc 6, hoặc phối 4 + 2 hai bộ.
- Thêm mẫu `set_<bộ>_necklace` cho 3 bộ nghề. Quà mốc/rương "món bộ" vẫn tìm `set_<bộ nghề>_<ô>` → dùng được cả ô dây chuyền; quà `other: necklace` vẫn là dây chuyền thường.
- 5 bộ vùng (`sets.json` có `regionId`, không gắn nghề; mẫu `set_<bộ>_<ô>`, rơi được trong dải cấp vùng; chỉ dùng hiệu ứng chỉ số thật trong sim):

| Bộ | Vùng / cấp | 2 món | 4 món | 6 món |
|---|---|---|---|---|
| Hộ Giáp Rêu Sáng `forest_moss` | Rừng 1–10 | +6% HP | +8% phòng thủ | +8% HP, +5% tấn công |
| Giáp Khoan Pha Lê `mine_crystal` | Mỏ 11–20 | +8% phòng thủ | +6% tấn công | +10% tấn công, +8% mana |
| Giáp Lọc Sương `swamp_mist` | Đầm 21–30 | +10% mana | +4% tốc độ | +10% HP, +8% phòng thủ |
| Giáp Bánh Răng `citadel_gear` | Thành Cổ 31–40 | +8% tấn công | +10% phòng thủ | +12% tấn công, +4% tốc độ |
| Giáp Nhật Nguyệt `castle_sunmoon` | Lâu Đài 41–50 | +8% HP, +8% mana | +8% tấn công, +8% phòng thủ | +10% HP/tấn công/phòng thủ |

Hệ số theo độ hiếm trung bình ×1,0–1,4 như bộ nghề.

## 8. Công thức xưởng (B9)

Một cờ nhiệm vụ SQ-REN mở cả nhóm (`recipes.json` → `unlockFlag`); id cũ trong story giữ nguyên. Xưởng chỉ hiện công thức chưa mở trong 10 cấp tới.

| Vùng · cờ | Độ hiếm · cấp | Vũ khí (theo nghề: kiếm/cung/gậy) | Áo | Giày | 5 món còn lại |
|---|---|---|---|---|---|
| Mỏ · `recipe:crystal_armor` (+`crystal_boots`) | Hiếm · 20 | 6 mảnh + 1 lõi | 6 + 1 lõi | 6 + 1 lõi | 2 mảnh + 1 huy hiệu |
| Đầm · `recipe:mist_shield` | Huyền thoại · 30 | 12 + 2 lõi | 8 + 1 lõi | 3 + 1 huy hiệu | 3 + 1 huy hiệu (Khiên Sương Mù giữ 12 + 2) |
| Thành Cổ · `recipe:citadel_set_armor` | Huyền thoại · 40 | 16 + 2 lõi | 16 + 2 lõi | 4 + 1 huy hiệu | 4 + 1 huy hiệu; + 7 món bộ nghề (Áo bộ 16 + 3, còn lại 4 + 1 huy hiệu) |
| Lâu Đài · `recipe:sunmoon_armor` | Huyền thoại · 50 (vũ khí + áo **Thần thoại**) | 20 + 2 lõi | 20 + 4 lõi | 5 + 1 huy hiệu | 5 + 1 huy hiệu |

Ước tính rèn đủ 7 món + vũ khí chỉ bằng nguyên liệu boss: Mỏ ≈ 8 trận, Đầm ≈ 9, Thành Cổ ≈ 11, Lâu Đài ≈ 14 (Thần thoại là mục tiêu sau game).
Thực tế ít hơn: 35% món boss là món bộ vùng, quái/rương trong vùng cũng rơi món bộ, SQ-CANH tặng 2 mảnh + 1 huy hiệu.

## 9. Chỉ số phụ & hiệu ứng 6 món bộ nghề trong sim (`combat.json` → `gear`, 2026-10-24)

Đồ → `domain/items/equipment.ts` `characterGear()` (extras + specials) → `World({ heroGear })` / `MazeScene.applyWeapon` → `Hero.applyGear` (kẹp trần, gọi lại khi đổi đồ).

| Chỉ số / hiệu ứng | Trong sim | Trần / số |
|---|---|---|
| `cdr` | hồi chiêu kỹ năng × (1 − cdr) | ≤ `cdrCap` 40% (đồ tham chiếu cấp 50 ≈ 23–27%) |
| `skillCost` | mana kỹ năng × (1 + skillCost), làm tròn | giảm ≤ `skillCostCap` 50% (bộ Tinh Tú 4 món −10…−14%) |
| `manaRegen` | cộng vào hồi mana nền 2/giây | ≤ +`manaRegenCap` 6/giây — đồ Huyền thoại cấp 50 cộng ~13/giây (mana vô hạn) nên kẹp lại |
| `rangedDamage` | mọi đạn anh hùng (đánh thường + kỹ năng bắn, nổ, nảy) × (1 + rangedDamage) | ≤ +100% (bộ Lữ Khách 4 món +10…14%) |
| `periodic_shield` (Vệ Binh 6) | chịu đòn thật → khiên = value × máu tối đa (10–14%), giữ `shieldMs` 5 s, hút đòn trước khi trừ máu; hồi 8 s | value ≤ 0,5 |
| `pierce` (Lữ Khách 6) | đạn **đánh thường** xuyên thêm 1 quái; sát thương sau xuyên × value (0,5–0,7) | value ∈ [`pierceMinMul` 0,3; 1] |
| `bonus_spell` (Tinh Tú 6) | kỹ năng có hiệu lực → 1 ngôi sao rơi (0,25 s, vùng 0,9 ô) xuống quái/boss gần nhất trong 7 ô, sát thương atk × value × `bonusSpellAtkMul` 4 (≈ 1,2–1,7 × atk); hồi 6 s; không có mục tiêu thì không tốn hồi | ≈ +15–20% sát thương khi dùng kỹ năng đều |

Kiểm lại `sim/balance.test.ts` (người chơi tham chiếu giờ có cả chỉ số phụ của đồ + ca mới "đủ bộ nghề 6 món" — chỉ số phụ + hiệu ứng ở hệ số độ hiếm cao nhất ×1,4): boss vẫn 1,3–4,0 phút, 0 lần bị hạ; xạ thủ nhanh hơn ~5–12% nhờ `rangedDamage` (Mỏ Hiếm 1,46 → 1,31 phút, vẫn > 1 phút). Bot đánh boss không dùng kỹ năng nên `cdr`/`skillCost`/`bonus_spell` chưa đo được bằng bot → playtest. Không đổi số boss/quái.

**Khiên đặc biệt quái (M4 2.1 / 5.1, `enemies.json` → `shield.deflect`):** Golem Khiên Lăng Kính `glance` — đạn trúng mặt trước bật lệch sang bên, vô hại, tan sau 1,5 ô. Rùa Long (`long_khien`) `mirror` — dội đạn ngược hướng bay, tốc độ × `reflectSpeedMul` 0,5 (≤ 300 px/s), vạch báo cam suốt đường bay, sát thương `reflectMul` 0,4 × tấn công quái (≈ 1–2,5% máu người chơi tham chiếu cấp 41–50 — nhắc nhẹ, không phạt nặng), tối đa 1 viên / 0,6 s mỗi rùa (viên thừa chỉ bị chặn). Đánh cạnh/lưng hoặc lúc rùa thò đầu cắn (báo trước/ra đòn) thì trúng bình thường. Bot vùng 2/5 vẫn hoàn thành mê cung (`enemyAttacks.test`).

## 10. Còn mở

- Bot không đo được "trẻ bị trúng bao nhiêu đòn" (né gần hết) → cần playtest thật (Docs/engineering/PLAYTEST.md) để chỉnh `bossScale.atk`.
- Tên bộ/món vùng là tên tạm; chưa có icon riêng (dùng icon theo ô).

## 10. Đợt tăng sát thương quái 2026-10-25 và cách chỉnh test

- Số liệu: §3 (quái), §4 (boss), tinh anh ×1,45, Rùa Long dội ×0,3, checkpoint hồi 1 lần.
- Test dùng người chơi tham chiếu thay nhân vật trần, không nới ngưỡng:
  - `dragon/knight/mushroom.test.ts`: `referenceHeroStats(content, cls, cấp)` (cấp 30: Huyền thoại, 40, 50: Huyền thoại).
  - `classes.test.ts` (3 nghề qua Rừng, ngưỡng ≤ 4 lần hạ / 8 màn): người chơi cấp 2 mặc đồ vùng độ hiếm **Thường** (`referenceHeroStats(content, cls, 2, 'common')`) — gần bộ đồ khởi đầu + quà SQ đầu. Nhân vật trần Hộ vệ cấp 2 bị hạ 3/8 màn kể cả trước đợt tăng (bot không uống bình), nên bản "trần" không phản ánh người chơi thật; với đồ Thường: 0/8 ở cả 3 nghề (cũng 0/8 nếu Rừng giữ ×1,35).
  - `enemyAttacks.test.ts` Lâu Đài: đồ **Huyền thoại** (tham chiếu cấp 41+, §1) + `referenceHeroGear`; mê cung khóa `ea5` riêng (xem PROGRESS: bot kẹt ở cửa đĩa áp lực ở một số hạt giống, không liên quan sát thương).


## 11. Tổ đội (partyScale · 2026-11-16)
Bảng `combat.json` → `partyScale` (khóa 1/2/3; n=1 là hàng đơn vị nên solo giống bit cũ, golden không đổi).

**Bảng chốt (đã chỉnh bằng bot, 2026-11-16)**: khác đề xuất ban đầu ở các trường sau (còn lại giữ như A.2 / `combat.json`).

| Trường | n=1 | n=2 | n=3 | ghi chú |
|---|---:|---:|---:|---|
| `enemyCountMul` | 1 | 1,3 | 1,55 | (đề xuất 1,35 / 1,65) |
| `enemyHpMul` | 1 | 1,4 | 1,8 | (1,6 / 2,2: quá dày, đội xong màn chậm hơn solo 30–55%) |
| `enemyDamageMul` / `enemyCooldownMul` | 1 / 1 | 1,05 / 1,1 | 1,1 / 1,2 | giữ |
| `mazeSizeMul` | 1 | 1,12 | 1,2 | (1,2 / 1,35: đi bộ lâu hơn nhiều; lưới làm tròn theo ô lớn nên vùng nhỏ n=2 có thể giữ nguyên chiều rộng) |
| `mergeChanceMul` | 1 | 1,2 | 1,4 | `corridorWidthMin` = 2 giữ nguyên, `cellSizeAdd` 0/0/+1 |
| `bossHpMul` | 1 | 2,4 | 3,8 | (1,8 / 2,6: boss chết nhanh hơn solo 10–38%) |
| `bossDamageMul` | 1 | 1,1 | 1,2 | một đòn vẫn ≤ `maxHitPct` 40% |
| `bossAdds` | 0 | 1 | 2 | **chốt 1/2** (không phải 2/3): boss đo đã chạm mốc +25% ở n=3, nên không thêm quái phụ; có thể nâng khi chơi thử thấy dễ |
| `bossExtraPatterns` | 0 | 1 | 1 | mỗi boss đúng một chiêu phụ (split/star/ring), báo cam ~1,2 s |
| `enemyCapLevel` | tắt | 90 | 100 | trần này chạm ở vùng 4–5 (solo đã 55–83 quái) nên các vùng sâu chủ yếu được "khó hơn" nhờ máu/khoảng đi chứ không nhiều quái hơn |

Cách đo: `PARTY_BALANCE=1 PARTY_SEEDS=4 PARTY_ONLY=forest PARTY_JSON=out.json PARTY_OUT=out.md npx vitest run src/sim/partyBalance` (mặc định tắt; `PARTY_TICK_CAP` giới hạn tick, `PARTY_PASSIVE=1` thêm bot thụ động; JSON/MD ghi sau mỗi ca × n). Bot nghề xoay theo hạt giống; bot hiếm khi ngã. Số liệu thô: `Docs/balance/party-measurements.json`.

**Kết quả đo (4 hạt giống mỗi ô, bot giỏi):** n=2 trong −12% … +12%, n=3 trong −9% … +26% so solo (rừng +7%, mỏ +20%, đầm +26%, thành −1%, lâu đài −4%; boss 0 … +25%). 0 lần thua cả đội, 0 NaN, trần quái được tôn trọng. Hai ô (đầm n=2, lâu đài n=3) có 1/4 ván bot không xong trong 10 phút (bot kẹt/lạc, không phải wipe).
| Ca | n | xong | thời gian (so solo) | ngã/bé | thua cả đội | quái | rộng (ô) | sát thương/bé |
|---|---|---|---|---:|---:|---:|---:|---:|
| forest | 1 | 4/4 | 84 s | 0.00 | 0 | 12 | 26 | 78 |
| forest | 2 | 4/4 | 77 s (-8%) | 0.00 | 0 | 15 | 26 | 90 |
| forest | 3 | 4/4 | 90 s (7%) | 0.00 | 0 | 19 | 31 | 99 |
| mine | 1 | 4/4 | 171 s | 0.00 | 0 | 22 | 37 | 324 |
| mine | 2 | 4/4 | 164 s (-4%) | 0.00 | 0 | 35 | 37 | 260 |
| mine | 3 | 4/4 | 204 s (20%) | 0.17 | 0 | 56 | 43 | 512 |
| swamp | 1 | 4/4 | 260 s | 0.00 | 0 | 33 | 43 | 422 |
| swamp | 2 | 3/4 | 278 s (7%) | 0.13 | 0 | 70 | 49 | 902 |
| swamp | 3 | 4/4 | 328 s (26%) | 0.00 | 0 | 93 | 57 | 779 |
| citadel | 1 | 4/4 | 403 s | 0.00 | 0 | 54 | 55 | 1200 |
| citadel | 2 | 4/4 | 355 s (-12%) | 0.00 | 0 | 89 | 61 | 749 |
| citadel | 3 | 4/4 | 399 s (-1%) | 0.00 | 0 | 99 | 64 | 1160 |
| castle | 1 | 4/4 | 449 s | 0.25 | 0 | 81 | 67 | 2434 |
| castle | 2 | 4/4 | 472 s (5%) | 0.00 | 0 | 90 | 73 | 1514 |
| castle | 3 | 3/4 | 431 s (-4%) | 0.00 | 0 | 100 | 78 | 1114 |
| boss:forest | 1 | 4/4 | 127 s | 0.00 | 0 | 0 | 21 | 42 |
| boss:forest | 2 | 4/4 | 133 s (5%) | 0.00 | 0 | 0 | 21 | 90 |
| boss:forest | 3 | 4/4 | 115 s (-9%) | 0.00 | 0 | 0 | 21 | 55 |
| boss:mine | 1 | 4/4 | 161 s | 0.00 | 0 | 0 | 21 | 34 |
| boss:mine | 2 | 4/4 | 143 s (-11%) | 0.00 | 0 | 0 | 21 | 74 |
| boss:mine | 3 | 4/4 | 158 s (-2%) | 0.00 | 0 | 0 | 21 | 128 |
| boss:swamp | 1 | 4/4 | 138 s | 0.00 | 0 | 0 | 21 | 119 |
| boss:swamp | 2 | 4/4 | 147 s (7%) | 0.00 | 0 | 0 | 21 | 135 |
| boss:swamp | 3 | 4/4 | 148 s (7%) | 0.00 | 0 | 0 | 21 | 260 |
| boss:citadel | 1 | 4/4 | 139 s | 0.00 | 0 | 0 | 21 | 104 |
| boss:citadel | 2 | 4/4 | 156 s (12%) | 0.00 | 0 | 0 | 21 | 67 |
| boss:citadel | 3 | 4/4 | 167 s (21%) | 0.00 | 0 | 0 | 21 | 123 |
| boss:castle | 1 | 4/4 | 137 s | 0.00 | 0 | 0 | 21 | 64 |
| boss:castle | 2 | 4/4 | 152 s (12%) | 0.00 | 0 | 0 | 21 | 131 |
| boss:castle | 3 | 4/4 | 170 s (25%) | 0.00 | 0 | 0 | 21 | 231 |
