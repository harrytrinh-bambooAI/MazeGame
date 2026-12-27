Phiên bản: v1.01 · 2026-12-27

# Hiệu ứng đánh thường theo vũ khí (IN-58)

Nguồn: lời Harry 27/12 (IN-58: "animation, đường đạn, effect khác nhau với vũ khí khác nhau giống như Súng và Cung; Hộ vệ đổi kiếm ↔ búa, phù thuỷ đổi gậy 2 tay ↔ gậy 1 tay"); code nhánh `feat/0.4.3` HEAD 759d67d; bảng màu `Docs/design/SKILL-VFX.md` v1.00. Thẻ K-251227-146, (Designer) Dom.

- **Nơi để:** atlas MỚI `fx_weapons` (bundle `core`, tự nạp ở BootScene như mọi atlas core). Nguồn vẽ `art/src/fx_weapons.mjs`, SVG ở `art/sprites/fx_weapons/<clip>_side/NN.svg`. Chạy lại: `node art/src/fx_weapons.mjs && npm run assets`.
- **Tên clip:** `<loại vũ khí>_<vai trò>` theo id trong `src/content/data/weaponTypes.json` (`sword`, `hammer`, `wand`, `scepter`).
- **Clip cũ:** không đụng. `fx_ranged` và `fx_magic` giữ nguyên byte (atlas riêng nên không chia trang lại).
- **Sheet soát:** `Docs/qa/weapon-vfx/sheet.png` (6 hàng đầu là clip cũ để so, 9 hàng sau là clip mới; khung 128 px, nền cỏ tối, vòng mờ r = 54 px).
- **Ngoài phạm vi:** không thêm loại vũ khí, không đổi chỉ số (`combat.json`), không sửa `src/`. Dev nối ở thẻ sau.

## 1. Mẫu Súng / Cung đang chạy (chỉ đọc code)
Một vũ khí khác nhau ở **3 lớp**, mỗi lớp tra theo `HeroWeapon` (`src/sim/hero.ts`):

| Lớp | Cung (`bow`) | Súng (`gun`) | Nơi chọn trong code |
|---|---|---|---|
| 1. Thân anh hùng (đứng / chạy / đánh) | `idle`, `run`, `attack_bow` (6 khung · 14 fps, nhả ở khung 3) | `idle_gun`, `run_gun`, `attack_gun` (4 · 18, nhả khung 1) | `HERO_CLIPS` trong `src/game/view/ActorView.ts` |
| 2. Đạn | `fx_ranged.arrow` (2 · 12 lặp): tên vàng, đuôi cam | `fx_ranged.gun_bolt` (2 · 18 lặp): viên trắng viền cyan | `combat.json` → `ranged.<vũ khí>.fx`; sim phát `heroShot{fx}`; `FxView.syncHeroShots` tra clip `<atlas>.<fx>.side` trong danh sách atlas `['fx_ranged','fx_magic',…]`, xoay theo hướng bay (`shotPose`) |
| 3. Trúng | `fx_ranged.hit_ranger` (4 · 24) | dùng chung `hit_ranger` | `MazeScene` sự kiện `heroShotGone` → `fx.oneShot(...)`: `aoe > 0` → `fire_burst`; fx bắt đầu `light`/`fire` → `hit_magic`; còn lại → `hit_ranger` |

Kiểu vũ khí đi vào sim qua `MazeScene.applyWeapon()` (`weaponType` của món đang cầm → `HeroWeapon`; nỏ dùng cung, pháo tia sáng dùng quyền trượng). Mẫu Súng/Cung **không có clip "lúc bắn"** riêng (chớp nòng); cú vung nằm trong lớp 1 (thân).

Hiện trạng trước thẻ này:
- **Hộ vệ:** lớp 1 đã khác (`attack_sword` 6 · 14 vs `attack_hammer` 8 · 12, `HERO_CLIPS`); lớp 2–3 **không có gì** (đánh gần không phát hiệu ứng, chỉ có số nảy/lóe trắng của CombatFeel).
- **Phù thuỷ:** lớp 1 đã khác (`attack_wand` vs `attack_scepter`); lớp 2 chỉ khác cỡ (`light_orb` vs `light_orb_big`, cùng hình cầu vàng); lớp 3 dùng chung `hit_magic`.

## 2. Clip mới: 9 clip, 43 khung
Khung 128 × 128, neo atlas (64,112), chỉ hướng `side`, nhìn sang PHẢI (trái = lật gương; lên/xuống = xoay như `shotPose`).

| # | Vũ khí | Vai trò | Clip | Khung · fps | Thời lượng | Lặp | Vẽ quanh | Hình (nhìn ra không cần màu) |
|---|---|---|---|---|---|---|---|---|
| 1 | Kiếm | vệt chém | `fx_weapons.sword_slash` | 4 · 24 | 167 ms | không | tâm bé x≈40, y 66; vệt bán kính 50 ra phía trước | lưỡi liềm mảnh cyan lõi trắng, quét trên → dưới, nhanh gọn |
| 2 | Kiếm | trúng | `fx_weapons.sword_hit` | 4 · 24 | 167 ms | không | (64,64) | dấu chém chữ X trắng viền xanh + sao 4 cánh + mảnh thoi xanh |
| 3 | Búa | vệt vung | `fx_weapons.hammer_swing` | 5 · 16 | 313 ms | không | tâm bé x≈52, y 84; bán kính 40 | vệt dày vàng viền cam vòng qua đỉnh bổ xuống, đầu búa thép ở mút vệt |
| 4 | Búa | nện đất (sóng chấn) | `fx_weapons.hammer_slam` | 7 · 18 | 389 ms | không | tâm cú nện trên đất (64,100), sóng elip tới r 54 | chớp + cột sáng, vết nứt, sóng chấn elip, đá văng, bụi góc cạnh |
| 5 | Búa | trúng | `fx_weapons.hammer_hit` | 4 · 24 | 167 ms | không | (64,64) | sao 8 cánh vàng to + vòng "bùm" cam + mảnh đá |
| 6 | Gậy 1 tay | tia / đạn | `fx_weapons.wand_bolt` | 2 · 18 | 111 ms | có | bay ở y 64, bóng (64,112) | mũi kim hình thoi dài lõi trắng viền vàng, 2 mảnh thoi tím rơi sau (nhỏ, nhanh) |
| 7 | Gậy 1 tay | trúng | `fx_weapons.wand_hit` | 4 · 24 | 167 ms | không | (64,64) | sao 4 cánh vàng nhỏ + lục giác mảnh + 4 mảnh thoi tím |
| 8 | Gậy 2 tay | cầu phép | `fx_weapons.scepter_orb` | 6 · 12 | 500 ms | có | bay ở y 64, cầu r≈21 (~0,6 ô) | cầu to vành tím, lõi trắng–vàng, 3 ký tự thoi quay quanh, đuôi tia (to, chậm) |
| 9 | Gậy 2 tay | nổ vùng nhỏ | `fx_weapons.scepter_blast` | 7 · 20 | 350 ms | không | (64,64), lục giác lan tới r 54 + vòng đất | chớp trắng, đĩa vàng, lục giác lan, 6 mảnh thoi tím, tia vàng |

Màu (theo `SKILL-VFX.md` §2):
- Kiếm: xanh Hộ vệ `#2F6BFF` + cyan `#2DE2FF` + lõi trắng/`#DDFBFF` (nhẹ, nhanh).
- Búa: vàng `#FFD23F` / `#FFF6C8` + cam `#FF7A1A`; đá, bụi, nứt dùng hệ Thổ `#F2D2A0 · #D9A86C · #A8703F · #5E4230` (nặng, chạm đất).
- Gậy 1 tay và 2 tay: ánh sáng vàng như Cầu Sáng cũ + tím nghề `#6A3DE8` / `#B79BFF` cho mảnh hình thoi (DECISIONS: mảnh Pháp sư = hình thoi). Không dùng tím-trắng thuần để khỏi lẫn hệ Sét.

Nhịp khớp thân: vệt kiếm 167 ms ≈ khung "hit" (2) của `attack_sword` 14 fps (143 ms); vệt búa 313 ms kết thúc chạm đất ≈ khung "hit" (4) của `attack_hammer` 12 fps (333 ms) → phát `hammer_slam` ngay khi trúng/khung hit.

## 3. Bảng nối cho Dev (Dev làm sau, Designer không sửa `src/`)

| Loại vũ khí (`weaponType`) | `HeroWeapon` | Lớp | Clip | Nơi nối trong code | Ghi chú |
|---|---|---|---|---|---|
| `sword` | `sword` | vệt | `fx_weapons.sword_slash` | `MazeScene` sự kiện `heroAttack` (đang chỉ báo coach) → gọi hàm FxView mới phát clip tại vị trí bé, xoay theo `ev.facing` (lật khi trái) | cần biết vũ khí của actor (`actor.weapon`) |
| `sword` | `sword` | trúng | `fx_weapons.sword_hit` | `MazeScene` sự kiện `enemyHit` (đang trống, CombatFeel lo phần còn lại) → `fx.oneShot('sword_hit', ev.x, ev.y)` khi bé ở `seat` cầm kiếm | `enemyHit` không mang vũ khí/nguồn: tra theo `seat`; bỏ qua khi trúng do đạn/chiêu (DQ-WV-02) |
| `hammer` | `hammer` | vệt | `fx_weapons.hammer_swing` | như kiếm, ở `heroAttack` | |
| `hammer` | `hammer` | nện đất | `fx_weapons.hammer_slam` | lúc khung hit của `attack_hammer` (~333 ms sau `heroAttack`) hoặc ở `enemyHit` đầu tiên của cú đánh; vị trí = trước mặt bé ~`range`·0,5 | phát cả khi đánh trượt (đập đất) — đề xuất DQ-WV-01 |
| `hammer` | `hammer` | trúng | `fx_weapons.hammer_hit` | `enemyHit` như kiếm | |
| `wand` | `wand` | đạn | `fx_weapons.wand_bolt` | `src/content/data/combat.json` → `ranged.wand.fx` = `"wand_bolt"`; `FxView.syncHeroShots` thêm `'fx_weapons'` vào danh sách atlas tra | đổi tên fx không đổi chỉ số; xem DQ-WV-03 về tốc độ đạn |
| `wand` | `wand` | trúng | `fx_weapons.wand_hit` | `MazeScene` `heroShotGone`: chọn `<vũ khí>_hit` nếu có clip (`wand_bolt` → `wand_hit`), không thì giữ luật cũ; `FxView.oneShot` thêm `'fx_weapons'` vào danh sách atlas | luật cũ `startsWith('light')` không bắt được `wand_bolt` → phải thêm nhánh |
| `scepter` (+ `beam_cannon` ánh xạ vào) | `scepter` | đạn | `fx_weapons.scepter_orb` | `combat.json` → `ranged.scepter.fx` = `"scepter_orb"`; `syncHeroShots` như trên | |
| `scepter` | `scepter` | nổ | `fx_weapons.scepter_blast` | `heroShotGone`: `scepter_orb` → `scepter_blast` (scale ~0,8–1; vòng 54 px ≈ 0,85 ô) | chỉ là hình, không thêm sát thương vùng (`aoe` giữ nguyên) |
| `bow` / `gun` / `crossbow` | | | không đổi | | mẫu gốc, giữ nguyên |

Hai chỗ tra atlas cần thêm `'fx_weapons'`: `FxView.syncHeroShots` và `FxView.oneShot`. Atlas đã ở bundle `core` nên không cần sửa loader.

## 4. DQ mở

| Mã | Câu hỏi | Đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|
| DQ-WV-01 | Búa đánh trượt có phát `hammer_slam` (đập đất) không? | Có: cú búa luôn chạm đất, đúng lời Harry "đập đất, sóng chấn/bụi" | PO (Mia) | TẠM · tin cậy cao |
| DQ-WV-02 | `enemyHit` không cho biết trúng do đánh thường hay chiêu → clip trúng kiếm/búa có thể hiện cả khi trúng chiêu | Dev thêm trường nguồn vào sự kiện, hoặc chỉ phát trong ~400 ms sau `heroAttack` của cùng `seat` | Tech Lead (Ben) | MỞ |
| DQ-WV-03 | Gậy 1 tay "tia nhanh" chỉ khác bằng hình (clip 111 ms lặp); tốc độ bay giữ `projectileSpeed` 400 (gậy 2 tay 320), không đổi chỉ số | Giữ chỉ số; muốn nhanh rõ hơn thì PO giao thẻ cân bằng riêng | PO (Mia) | TẠM · tin cậy cao |
| DQ-WV-04 | Pháo tia sáng (`beam_cannon`) của Xạ thủ đang ánh xạ vào `scepter` → sẽ bắn `scepter_orb` tím-vàng của phù thuỷ | Dev giữ ánh xạ cũ cho tới khi có art pháo riêng, hoặc ánh xạ fx riêng cho Xạ thủ (giữ `light_orb_big`) | Tech Lead (Ben) | MỞ |

## 5. Xạ thủ: Nỏ và Pháo tia sáng (v1.01, K-251227-166)
Nguồn: lời Harry 27/12 "đường đạn, hiệu ứng khác nhau theo vũ khí, như Súng và Cung" + "Bơ có thêm Pháo và Nỏ"; bảng chia việc `.claude/progress/Heather.md` v1.01 mục #8; code `feat/0.4.3` HEAD a3b014a (combat.json: `crossbow.fx = "arrow"`, `beam_cannon.fx = "light_orb_big"`; FxView giữ cầu cũ cho Xạ thủ, DQ-WV-04). (Designer) Heather.

Hiện trạng: Nỏ bắn chung mũi tên vàng của Cung (`fx_ranged.arrow`), trúng chung `hit_ranger`; Pháo bắn cầu vàng cũ (`fx_magic.light_orb_big`), trúng `hit_magic`. Thân Bơ cầm Nỏ/Pháo do Dom làm (mục #9, FULLHD-ART.md).

### 5.1 Clip mới: 4 clip, 16 khung (cùng atlas `fx_weapons`, cùng chuẩn khung 128, neo 64,112, chỉ `side`, nhìn sang phải)

| # | Vũ khí | Vai trò | Clip | Khung · fps | Thời lượng | Lặp | Vẽ quanh | Hình (khác mẫu cũ ở đâu) |
|---|---|---|---|---|---|---|---|---|
| 10 | Nỏ | đạn | `fx_weapons.crossbow_bolt` | 2 · 16 | 125 ms | có | bay ở y 64, mũi x 98 | tên NGẮN, DÀY: đầu thép rộng hình mũi giáo, thân gỗ + đai thép, lông vuông cam; đuôi = 3 vạch tốc độ trắng thẳng (Cung: tên vàng mảnh, đuôi lửa cam dài) |
| 11 | Nỏ | trúng (xuyên) | `fx_weapons.crossbow_hit` | 4 · 24 | 167 ms | không | (64,64) | chớp trắng, vệt xuyên thép phóng ra phía trước quái, cung va cam nửa trước, 6 mảnh thép hình thoi (Cung: chớp cam toả tròn) |
| 12 | Pháo tia sáng | đạn | `fx_weapons.cannon_shot` | 4 · 16 | 250 ms | có | bay ở y 64, đạn r≈16 tại x 74 | đạn năng lượng to: lõi trắng, vỏ cyan, vành mực, 2 vòng elip quay quanh, đuôi ion cyan dày + vụn vuông (Súng: viên trắng nhỏ; cầu phép: vàng–tím) |
| 13 | Pháo tia sáng | nổ lan | `fx_weapons.cannon_hit` | 6 · 20 | 300 ms | không | (64,64), vòng kép lan tới r 54 + vòng đất | chớp trắng, đĩa cyan, vòng sóng kép lan, 8 tia năng lượng gãy khúc, vụn vuông cyan. Chỉ cyan–trắng–xanh, không vàng/tím để khỏi lẫn `scepter_blast` |

Màu: Nỏ = cam Xạ thủ `#FF7A1A` + thép `#5B6478 · #8C97AD · #DDE6F5` + gỗ `#6B4A3A`; Pháo = cyan `#2DE2FF` + `#DDFBFF` + xanh `#2F6BFF` + lõi trắng. Không filter, không máu, không khói đen.

Giảm chuyển động (không cần clip riêng): đạn dừng ở khung `00` (không lặp); trúng chỉ hiện khung `01` đứng yên ~150 ms rồi tắt. Khung `01` của `crossbow_hit` và `cannon_hit` được vẽ để đứng một mình đọc được.

### 5.2 Bảng nối cho Dev (theo mẫu Charlie 1f98d4b; Designer không sửa `src/`)

| Loại vũ khí | `HeroWeapon` | Lớp | Clip | Nơi nối trong code | Ghi chú |
|---|---|---|---|---|---|
| `crossbow` | `crossbow` | đạn | `fx_weapons.crossbow_bolt` | `FxView.syncHeroShots`: ánh xạ ở lớp hình như IN-58 (`p.fx === 'arrow'` và chủ đạn đang cầm nỏ → `'crossbow_bolt'`), vì tên fx trong `combat.json` băm vào golden nên KHÔNG đổi `ranged.crossbow.fx`. Atlas `fx_weapons` đã có trong danh sách tra | cần biết vũ khí của `ownerSeat` (như `keepOldOrb` đang tra lớp) — Dev chọn cách truyền |
| `crossbow` | `crossbow` | trúng | `fx_weapons.crossbow_hit` | `MazeScene` `heroShotGone`: nhánh IN-58 đang tra `fx.shots.get(ev.id)…key.startsWith('fx_weapons.')` → thêm `crossbow_bolt` → `crossbow_hit` (gọi `fx.skillClip('crossbow_hit', ev.x, ev.y - 20)`) | hiện nhánh này mặc định mọi clip khác `wand_bolt` thành `scepter_blast` → phải tra theo tên clip, không mặc định |
| `beam_cannon` | `beam_cannon` | đạn | `fx_weapons.cannon_shot` | `FxView.syncHeroShots`: chỗ `keepOldOrb(p.ownerSeat)` đang trả `light_orb_big` cho Xạ thủ → đổi thành `'cannon_shot'` (đóng DQ-WV-04) | không đổi `projectileSpeed`/`radius` |
| `beam_cannon` | `beam_cannon` | nổ lan | `fx_weapons.cannon_hit` | `heroShotGone` như trên: `cannon_shot` → `fx.skillClip('cannon_hit', ev.x, ev.y - 20, { radius: 48 })` | chỉ là hình, không thêm sát thương vùng |

Kiểm sau khi nối (gợi ý cho Dev/Tester): mở rộng `tests/e2e/weapon_vfx_wire.spec.ts` theo cùng mẫu (Xạ thủ cầm nỏ → clip đạn `fx_weapons.crossbow_bolt.side`; cầm pháo → `fx_weapons.cannon_shot.side`).

## Lịch sử
- v1.01 · 2026-12-27 · +Mục 5: 4 clip Xạ thủ (Nỏ `crossbow_bolt`/`crossbow_hit`, Pháo `cannon_shot`/`cannon_hit`, 16 khung) cùng atlas `fx_weapons`, bảng nối cho Dev, ghi chú giảm chuyển động; sheet `Docs/qa/heather-weapon-fx/sheet.png` · (Designer) Heather, K-251227-166
- v1.00 · 2026-12-27 · Tạo: mẫu Súng/Cung 3 lớp, 9 clip mới (43 khung) atlas `fx_weapons` cho kiếm/búa/gậy 1 tay/gậy 2 tay, bảng nối cho Dev, 4 DQ · (Designer) Dom, K-251227-146
