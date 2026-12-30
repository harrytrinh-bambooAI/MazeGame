# Soát kỹ thuật cây Trấn Phái kiểu Ascendancy PoE (TRAN-PHAI-ASCENDANCY v1.04) + K-441 + ước lại E2
Phiên bản: v1.01 · 2026-12-30

Người soát: (Tech Lead) Ben (TL-1) · thẻ K-251230-455. Nguồn (30/12): `origin/docs/us-093` @ b7157960 (`TRAN-PHAI-ASCENDANCY.md` v1.04, PD-590..595 đề xuất, `EST-093.md` v1.01 §8, `REVIEW-E2-2a.md` v1.01) · code `origin/release/0.9.3` @ **aaf630e5** (tip lúc soát, gồm 6008b968 + f90d1643 của Justin K-441; aaf630e5 là BUG-093-L3, không chạm cây). Chỉ đọc + chạy lệnh kiểm, không sửa `src/`, không đổi thiết kế (vấn đề ghi ở mục 5 để Mia / Jarvis quyết).

## 1. Kết luận (đọc 30 giây)
- **Làm được, không chạm sim, golden giữ 0 khác biệt**, nếu theo đúng cách ở mục 2: mọi nút mới tính ở domain rồi đưa số vào các cửa sim ĐÃ có (`LaneParams`, `Stats`, `KitCombat`, `SkillDef`). Ngoại lệ duy nhất cần quyết: 3 nút "đòn thường +x %" của vũ khí bắn xa (mục 2a, V2).
- ⚑ (a) Có sẵn chỗ đọc vũ khí: `kitWeaponOf` (domain). Cần thêm tham số `flags` + `weapon` cho `kitCombat`, và gọi lại `applyKit` khi đổi vũ khí. Không chạm golden.
- ⚑ (b) "HỖ TRỢ qua `characterStats`" **chỉ đúng một nửa**: `characterStats` chỉ ra `hp / mana / atk / def / speed`; `manaRegen`, `cdr`, `hpRegenPct`, `crit`, `basicMul` nằm ở `KitCombat`. Hai nơi đều ở domain (đúng tầng), đi tổ đội qua `SeatSummary` có sẵn, không đổi giao thức.
- ⚑ (c) 6 chiêu phụ mới dùng hành vi có sẵn, **chạy được cả 6** (`anchor_shield`, `root_zone`, `slow_zone` ×2, `bounce_shot` ×2). Hai mô tả cũ không đúng "một chiêu = một hành vi" (Lao Cứu, Núi Trấn).
- ⚑ (d) Quy đổi save 0.9.2 **không cần migrate ghi**: đọc cờ cũ thành nút mới lúc đọc, `spent` tự giảm ⇒ hoàn điểm tự ra. Bắt buộc: tẩy điểm phải xoá cả cờ cũ.
- K-441: **nhận 6008b968 (A)**; **giữ f90d1643 (B), không revert**: `applyAuxMinor` dùng lại cho nút VŨ KHÍ; dữ liệu 12 nút nhỏ phụ và luật nạp nhánh phụ sẽ bị thay ở thẻ dữ liệu mới.
- Ước lại: **+8,25 ng-ngày** (Mia +7,5), thêm +0,5 nếu chọn sửa sim cho đòn bắn xa. Bảng ở mục 4.

## 2. Trả lời các ⚑
### 2a. Nút VŨ KHÍ: điều kiện "đang cầm đúng loại vũ khí"
| # | Phát hiện | Bằng chứng |
|---|---|---|
| V1 | Đã có hàm đọc loại vũ khí đang cầm ở domain: `kitWeaponOf(content, char, items)` → id trong `weaponTypes.json` (`sword, hammer, bow, crossbow, gun, beam_cannon, wand, scepter`), **undefined khi tay không**. Đang dùng cho bộ chiêu theo vũ khí ở 6 chỗ (summary, MazeScene, kitVault, charPanel, HudScene, kitCommands). | `src/domain/character/classKit.ts:70` |
| V2 | **`basicMul` chỉ nhân đòn chém gần** (`swordHit`); đạn đánh thường dùng `h.atk × h.rangedMul`, không có `basicMul`. ⇒ Gậy Nhanh (wand), Trượng Nặng (scepter), Đạn Nhanh (gun / beam_cannon) **không có tác dụng** nếu chỉ cộng `basicMul`. Kiếm Sắc, Búa Nặng (gần) chạy đúng. | `src/sim/world.ts:1336` (swordHit) · `:1050` (fireHeroShot) |
| V3 | `crit.rate` / `crit.mul` đi qua `critMulFor` ở mọi đòn (gần, đạn, chiêu) ⇒ Cung Căng, Đạn Sáng chạy đúng. `cdr`, `manaRegen` qua `KitCombat` ⇒ Kiếm Nhanh, Gậy Tinh chạy đúng (lưu ý `cdr` bị kẹp chung với đồ ở `combat.gear.cdrCap`). | `world.ts:1654` · `hero.ts:153-183` |
| V4 | "Chiêu theo vũ khí `radius` / `range`" áp được bằng `applyAuxMinor` (f90d1643) lên chiêu của bộ đang dùng (`kitSkillsFor(…, weapon)`). Đơn vị đã khớp: `radius` của `slam` / `slow_zone` là px (192 = 3 ô × 64). Bảng `AUX_PARAM_OF` cần thêm `slam`, `shield_slam`, `bounce_shot`, `anchor_shield`; `range +10 %` là phần trăm, khác `applyAuxMinor` (cộng số) ⇒ thêm 1 nhánh nhân. | `talentSchemas.ts` `AUX_PARAM_OF` · `classKit.json` weaponSkills |
| V5 | **Cung không có bộ chiêu theo vũ khí** (chỉ hammer, scepter, gun, crossbow có). Tên Dài "khi cầm Cung / Nỏ: chiêu theo vũ khí `range`" ⇒ cầm Cung không có chiêu theo vũ khí nào. Cách đọc đề xuất: "chiêu đang dùng khi cầm loại đó" (bộ gốc nếu không có bộ riêng). | `classKit.json` weaponSkills |
| V6 | Đổi vũ khí giữa màn: `MazeScene.applyWeapon` dựng lại chiêu + đồ nhưng **không gọi lại `applyKit`** ⇒ phải thêm, không thì Kiếm Sắc vẫn bật sau khi đổi sang Búa. Tổ đội: `kit` / `skills` của khách gửi lúc vào phòng (`buildSummary`) ⇒ đổi vũ khí giữa ván chỉ có hiệu lực ván sau (như bộ chiêu theo vũ khí hiện nay). | `MazeScene.ts:1662-1678` · `party/summary.ts:35-49` |
| V7 | Không dùng `hero.weapon` của sim làm điều kiện: tay không thì sim tự gán `sword / bow / wand` (fallback) ⇒ sẽ bật nhầm nút Kiếm. Dùng `kitWeaponOf`. | `MazeScene.ts:1670` |

**Cách làm (không chạm sim):** `talentKitMods(content, classId, flags, weapon)` trả phần cộng cho `KitCombat`; `kitCombat(content, classId, level, flags?, weapon?)` cộng vào (tham số mới tuỳ chọn ⇒ chỗ gọi cũ không đổi). Golden: kịch bản golden không bật nghề mới (`kit` null) và không có cờ `tal:` ⇒ 0 khác biệt. Với V2 có 2 đường (mục 5, P1): (i) đổi 3 nút sang `rangedDamage` (chỉ số đồ có sẵn, áp mọi đạn kể cả chiêu bắn) ⇒ 0 sửa sim; (ii) nhân `basicMul` cho đạn đánh thường trong `fireHeroShot` (có chặn `basicMul === 1`), +0,5 ng-ngày, bắt buộc golden 35/35 + băm Rừng n=1.

### 2b. Nút HỖ TRỢ (bỏ AC-TP-9 cũ)
| Chỉ số L8(d) | Nằm ở đâu | Cửa vào |
|---|---|---|
| `hp`, `def`, `baseSpeed` | `Stats` | `characterStats` → `extraMods` `pct`, `source: tal:<nút>` (finalStats đã chống cộng đôi theo source; `speed` kẹp `speedMaxMultiplier`) |
| `manaRegen`, `cdr`, `hpRegenPct` | `KitCombat` (không có trong `Stats`) | `kitCombat(…, flags)` như 2a |

- **Tầng:** đúng. Luật cây ở domain, sim chỉ nhận số (như Lối). Đặt phần cộng **bên trong** `characterStats` (không ở từng chỗ gọi) vì có 10 chỗ gọi (UI, tổ đội, autoequip, popup chiêu); có cờ `flags` sẵn trong tham số.
- **Chỉ khi `classKit` bật và `talentLive`**: giữ đường cờ tắt y như cũ.
- **Đồng bộ host tổ đội:** `stats` và `kit` đã đi trong `SeatSummary` (máy khách tự tính, `KitWire` chặn biên) ⇒ không đổi giao thức, không đổi `PROTOCOL_VERSION`.
- **Zero-trust:** host không có cờ của khách nên không tính lại được (khác Lối: host tự tính từ `id, t, s, m`). Đây là mức tin **đã có** cho chỉ số / kit; phần cộng nút ≤ 10 % nằm trong biên `KitWire` / `Stats`. Không thêm lỗ mới; ghi nhận rủi ro sẵn có (Thấp, game trẻ em không xếp hạng).

### 2c. 12 chiêu phụ (6 đã có của Justin + 6 mới)
| Nút v1.04 | Hành vi | Có sẵn | Nguồn số đề xuất |
|---|---|---|---|
| `he_kim.a` Lao Cứu | `dash` | ✅ chiêu Justin `cuu_ho.a` (đổi id) | giữ |
| `he_kim.b` Neo Bạn | `anchor_shield` | ✅ mới | `kit_guardian_kim_30_hammer` |
| `he_tho.a` Núi Trấn | `slow_zone` | ✅ chiêu Justin `nui_tran.a` | giữ |
| `he_tho.b` Đất Trói | `root_zone` | ✅ mới | chiêu `bay_day.a` (rootMs 2000 theo mô tả) |
| `he_bang.a` Băng Chắn | `ice_wall` | ✅ `tuong_bang.a` | giữ |
| `he_bang.b` Vùng Lạnh | `slow_zone` | ✅ mới | `kit_mage_bang_20_scepter` |
| `he_lua.a` Mưa Phép | `rain` | ✅ `mua_phep.a` | giữ |
| `he_lua.b` Cầu Nảy | `bounce_shot` | ✅ mới | `kit_mage_lua_20_scepter` |
| `he_thucvat.a` Bẫy Dây | `root_zone` | ✅ `bay_day.a` | giữ |
| `he_thucvat.b` Gai Rào | `slow_zone` | ✅ mới | `kit_ranger_thucvat_20_gun` |
| `he_gio.a` Phát Xuyên | `power_shot` | ✅ `phat_xuyen.a` | giữ |
| `he_gio.b` Tên Nảy | `bounce_shot` | ✅ mới | `kit_mage_set_20_scepter` (đổi fx) |

Hành vi `skills.json` hiện có: `shield power_shot dash slow_zone rain anchor_shield slam root_zone bounce_shot ice_wall` ⇒ 0 hành vi mới, 0 sửa sim. Hai mô tả lệch luật "một chiêu = một hành vi" (K-409): **Lao Cứu "+ đỡ bạn dậy"** (đỡ dậy là luật hero `reviveMs`, không phải hành vi chiêu) và **Núi Trấn "`slow_zone` + `shield`"** (hai hành vi) ⇒ mục 5, P3. Đổi id 6 chiêu cũ `tal_cuu_ho_a` → `tal_he_kim_a`…: 0.9.3 chưa phát hành nên không có save thật mang cờ `kitslot:*:tal_*` cũ; tẩy điểm đã xoá `kitslot:[123]:tal_` (`talentCommands.ts:70`).

### 2d. Tầng Lối theo cấp + hoàn điểm save 0.9.2 (đổi PD-560)
| # | Phát hiện / cách làm |
|---|---|
| D1 | **Cổng cấp của tầng nằm ở `talents.json` (nút `t1..t4`: `level` + `story TL-*`), không ở `engines.json`** (engines chỉ có `params` / `skill` mỗi tầng). Đề xuất: giữ nút `t1..t4` trong dữ liệu làm "tầng tự mở" (`cost 0`, không mua được), tầng thật = max `t` có cổng đạt (cấp + Thử Luyện) và `t ≤ trần` (`.s` ⇒ 2, `.b` ⇒ 3). Không thêm luật cổng mới. |
| D2 | `engineLoadoutOf` hiện tính tầng = tầng cao nhất của nút lớn đã có; **không có tham số cấp** ⇒ thêm `level` (chỗ gọi: `summary.ts`, `engineGauge.ts`, `engineOptionsFor`). Hai nút Lối `.s` và `.b` đều mang `LaneParams` ⇒ loadout phải mang **2 id** (hiện `m` một id): thêm khoá tuỳ chọn (`mb`), `EngLoadout` không strict nên bản 0.9.2 bỏ êm (đã kiểm ở K-433). Host `laneOfLoadout` kiểm cả hai như `m`. |
| D3 | **Quy đổi save = đọc, không ghi**: `talentOwned` coi cờ cũ `tal:<nghề>:<lối>.t1` là có `.s`, `t2` (hoặc `t3`) là có `.b`. `spent` tính lại trên 16 nút ⇒ Lối trọn T1–T3: 3 → 2 điểm, **hoàn tự ra**, không cần cờ "đã hoàn". Save vẫn mở được bằng 0.9.2 (cờ cũ còn nguyên). Cổng của `.s` = cổng `t1`, `.b` = cổng `t2` ⇒ quy đổi không bao giờ cho nút chưa đủ cổng; tầng không giảm (AC-TP-16 đạt). |
| D4 | **Bắt buộc:** `talentRespecFlags` hiện chỉ xoá nút `cost ≥ 1`; khi `t1..t3` về `cost 0` thì **cờ cũ sẽ còn lại sau tẩy và quy đổi lại thành `.s/.b`** ⇒ tẩy xong vẫn có nút. Tẩy phải xoá cả cờ `t1..t4` cũ. Thêm test: save 0.9.2 → tẩy → 0 nút, `left = earned`. |
| D5 | Biên: save có `spent` cũ > `earned` (mua trước khi có `earnLive`): sau quy đổi `max(earned, spent)` giảm theo ⇒ không có "+2 điểm chọn lại" như ví dụ mục 8 của v1.04 (không mất sức mạnh, chỉ không được hoàn). Ghi cho Mia (P5). |
| D6 | Cờ T4 cũ (giá 3): T4 khoá bởi PD-516 nên save thật không có; nếu có (cheat) thì T4 về `cost 0` ⇒ hoàn 3, đúng ý "T4 không tốn điểm". |

## 3. Soát K-441 trên `release/0.9.3`
| Commit | Nội dung | Kết luận | Theo v1.04 |
|---|---|---|---|
| 6008b968 (A) | `skill` ở nút lớn (schema: chỉ nút lớn, `behavior = skillId`, id `tal_<nút>`); 6 chiêu phụ; bỏ khoá tạm nhánh phụ; `talentSkillsOf` đẩy chiêu phụ | **Nhận**. Đúng tầng (domain), không sửa sim, test đỏ trước / xanh sau, có ca trùng bit Rừng n=1 cờ tắt | Dùng lại nguyên: schema `skill`, nhánh phụ trong `talentSkillsOf`, 6 chiêu (đổi id). |
| f90d1643 (B) | `applyAuxMinor` + `AUX_PARAM_OF`; luật nạp: nút nhỏ nhánh phụ chỉ dùng khoá chiêu phụ, nút nhỏ Lối chỉ dùng `LaneParams`; 3 nút đổi số (`dur`, `slow`) | **Giữ, không revert.** Code đúng (kẹp `cap`, sàn `slow` 0,1, khoá vắng trả nguyên chiêu, thuần). | v1.04 bỏ nút nhỏ ở HỆ CHIÊU ⇒ dữ liệu 12 nút nhỏ phụ bị xoá và luật nạp "nhánh phụ" phải viết lại theo loại hướng (`dir`), vì nút nhỏ VŨ KHÍ / HỖ TRỢ (`basicMul`, `hp`…) sẽ bị luật hiện tại từ chối. `applyAuxMinor` dùng lại cho "chiêu theo vũ khí" (2a V4). Revert tốn hơn và mất code đã có test. |

Lưu ý: A bỏ khoá nhánh phụ khi `talents.live` mặc định true ⇒ bản `release/0.9.3` hiện cho mua 30 nút v1.03. Nếu bản này ra tay người chơi trước khi làm lại cây: cờ nút v1.03 không còn trong cây mới bị `talentOwned` bỏ qua ⇒ `spent` giảm, điểm tự về (an toàn), chỉ còn cờ thừa vô hại.

## 4. Ước lại E2 theo v1.04
| Thứ tự | Thẻ | Việc | Tệp chính | Vai | ng-ngày | Golden | Dùng lại |
|---|---|---|---|---|---|---|---|
| 1 | E2-1R dữ liệu + luật nạp | 48 nút (mục 7), `dir`, `t1..t4` thành tầng tự mở `cost 0`, 2 cặp `excludes`; luật nạp theo `dir` thay luật nhánh phụ của B; bỏ luật R2 "hai nút nhỏ cùng Lối loại trừ nhau" (2f4cd42d) vì mỗi Lối chỉ còn 1 nút nhỏ; test AC-TP-1..4 | `talents.json`, `talentSchemas.ts`, `content/talentsAscendancy.test.ts` | Dev BE | 1,0 | không | schema `skill` (A), kiểm `excludes`, `EFFECT_PARAMS` |
| 2 | E2-6R quy đổi save + tẩy | `talentOwned` đọc cờ cũ (D3), `talentRespecFlags` xoá cờ cũ (D4), AC-TP-15/16 | `talents.ts`, `talentCommands.ts`, test domain | Dev BE | 1,0 | không | `earned = max(earned, spent)` (E2-1) |
| 3 | E2-2R tầng Lối theo cấp + nút | tầng = min(trần nút, cổng `t*`); `engineLoadoutOf(…, level)`; áp `.s` + `.b`; `mb` trong loadout, host kiểm; `engineGauge`, `summary`; làm lại ảnh chụp `lanesMinor` (Ben soát, như K-438) | `sim/engines/lanes.ts` (domain-side, không đụng world), `talents.ts`, `party/summary.ts`, `game/view/engineGauge.ts`, `net/protocol.ts` | Dev BE | 1,5 | **0** (golden không có cờ `tal:`); ảnh chụp `lanesMinor` đổi có chủ đích | `applyMinor`, `laneOfLoadout`, E2-2a |
| 4 | E2-2bR 12 chiêu phụ | đổi id 6 chiêu, thêm 6 chiêu chép số (2c) | `talents.json`, `talentsAux.test.ts` | Dev BE | 0,75 | không | A nguyên |
| 5 | E2-4R HỖ TRỢ + VŨ KHÍ | `characterStats` + `kitCombat(flags, weapon)`; chiêu theo vũ khí qua `applyAuxMinor` mở rộng (thêm hành vi, nhánh %); `applyWeapon` gọi lại `applyKit`; 6 chỗ gọi `kitCombat` hiện có; test bật / tắt khi đổi vũ khí (AC-TP-9) | `equipment.ts`, `classKit.ts`, `talents.ts`, `MazeScene.ts`, `ui/base.tsx`, `ui/kitVault.tsx`, `party/summary.ts` | Dev BE | 2,0 (+0,5 nếu P1-ii sửa sim) | **0**; nếu P1-ii: chạy golden 35/35 + băm Rừng n=1 bắt buộc | B (`applyAuxMinor`, `AUX_PARAM_OF`) |
| 6 | E2-3R giao diện vòng 8 nan | sau spec Dom; làm trên `temp1..n` từ sau thẻ 1 | `talentTab.tsx` + `.css`, `talentModel.ts` | Dev FE | 2,0 | không | tab v1.03: lý do từ chối, icon |
| — | E2-4 cân bằng (cũ) | 3 build × 3 nghề ≤ 12 % (AC-TP-12), QC đo | test mô hình | Dev BE + QC | 0 thêm | không | giữ thẻ cũ |

- **Tổng làm lại: 8,25 ng-ngày** (8,75 nếu sửa sim). Mia ước 7,5: chênh +0,75 chủ yếu vì tầng Lối cần thêm `level` + 2 nút hiệu ứng trên dây (thẻ 3) và quy đổi + tẩy (thẻ 2). Thẻ chiêu phụ rẻ hơn Mia ước (0,75 thay 1,5) vì 6 hành vi đã có số mẫu. Bỏ điều kiện vũ khí: −0,75 (không phải −1).
- **Thứ tự / song song:** thẻ 1 → 2 → 3 → 4 → 5 **cùng một agent BE** (cùng `talents.ts`, `talents.json`); thẻ 6 FE chạy song song từ sau thẻ 1. Đường găng BE = 6,25 ng-ngày.
- **Dùng lại được:** E2-1 (`earned`, `excludes`, `lock`, tẩy ở Làng), E2-2a (`applyMinor`, loadout trên dây, host tự tính), K-441 A (toàn bộ) và B (`applyAuxMinor`). **Bỏ:** 20 nút v1.03, 12 nút nhỏ phụ, luật R2, luật nạp nhánh phụ của B.

## 5. Điểm cần Mia / Jarvis quyết (không tự đổi)
| # | Điểm | Đề xuất Ben |
|---|---|---|
| P1 | Gậy Nhanh / Trượng Nặng / Đạn Nhanh "đòn thường `basicMul`" không tác dụng với vũ khí bắn xa (2a V2) | (i) đổi sang `rangedDamage` (+x % mọi đạn), không sửa sim. Chọn (ii) thì +0,5 ng-ngày và chạm sim |
| P2 | Tên Dài: cầm Cung không có chiêu theo vũ khí (V5); "radius +0,5" của Búa Dội / Trượng Rộng chỉ có ở chiêu có vùng | đọc là "chiêu đang dùng khi cầm loại đó"; ghi rõ chiêu nào được cộng |
| P3 | Lao Cứu "+ đỡ bạn dậy", Núi Trấn "`slow_zone` + `shield`" là 2 hành vi | Lao Cứu = `dash` thuần; Núi Trấn = `slow_zone` thuần (bỏ `shield`) |
| P4 | v1.04 L5 ghi "tầng theo cấp như `engines.json`" | sửa thành "cổng cấp + Thử Luyện của nút `t1..t4` trong `talents.json`" (D1) |
| P5 | Save `spent > earned` không được hoàn (D5) | chấp nhận, ghi vào AC-TP-16 |
| P6 | Chỉ Lối đang chọn chạy cỗ máy; mua nút Lối kia chỉ có tác dụng khi đổi Lối ở Làng (L7) | ghi rõ trong mô tả nút / giao diện |

## 6. Lệnh kiểm đã chạy (tip aaf630e5, từng tệp)
| Lệnh | Kết quả |
|---|---|
| `npx vitest run src/sim/golden/golden.test.ts` | 35/35 ✅ |
| `npx vitest run src/sim/engines/lanesMinor.test.ts` | 18/18 ✅ |
| `npx vitest run src/content/talentsAscendancy.test.ts` | 17/17 ✅ |
| `npx vitest run src/domain/character/talentsAscendancy.test.ts` | 48/48 ✅ |

## 7. Trả lời B1–B4 của DEVREADY-093-D2 mục 11 (thẻ K-251230-447, code `origin/release/0.9.3` @ 82b18f33)
| # | Trả lời (chốt kỹ thuật) | Bằng chứng trong code |
|---|---|---|
| **B1** bossName | **Thêm `bossName: z.string().min(1).optional()` vào `StoryStageSchema`** (theo mặc định của D2). `label` giữ là câu mục tiêu HUD ("Hạ Hổ Vuốt Thép"), `steps[]` của quest là chữ ở `quest-steps`. `buildStoryPlans` **không** chép `bossName` sang `QuestPlan` ⇒ `git diff -- src/sim` rỗng (AC-E2-5-15 giữ). AC-E2-5-3 đọc `stages[last].bossName`; kiểm "không trùng `enemies.json` / `regions.json`" là test nội dung, không thêm luật nạp. | `schemas.ts:770-801` (`z.object` không strict, khoá lạ bị bỏ êm ⇒ thêm khoá tuỳ chọn không vỡ dữ liệu cũ); `sim/quests.ts:431-447` chỉ chép `label` → `goal`; `content/index.ts:334` nạp `talentQuests` bằng chính `StoryQuestSchema`; `questBoardApi.ts:45` `steps: string[]` |
| **B2** cờ coop | **Đồng ý mặc định G2, tên chốt:** hằng `COOP_FLAG = 'coop'` trong `net/protocol.ts` cạnh `ENG_FLAG`; `session.helloMsg` thêm `'coop'` vào `f` **chỉ khi** máy bật tính năng (như `eng` / `p6`); host bật `WorldOptions.coopQuests = true` **chỉ khi mọi ghế của ván có cờ** (cùng khuôn `enginesForParty`); `coopQuests?: boolean`, vắng = tắt ⇒ golden không đổi. `PROTOCOL_VERSION` giữ **6** (không thêm loại tin mới). | `protocol.ts:15` (`PROTOCOL_VERSION = 6`), `:24` (`ENG_FLAG`), `:162` (`f` ≤ 8 chuỗi, mỗi chuỗi ≤ 8 ký tự: hiện tối đa 5 cờ `mid vlg soc eng p6` ⇒ `coop` là cờ thứ 6, còn chỗ); `session.ts:466`; `party/summary.ts:90-95` (`enginesForParty`); relay `tools/relay/core.mjs` không đọc `f` ⇒ không phải sửa relay |
| **B3** tên state | **Đổi tên state UI theo domain:** `TierState` = `owned / can / level / quest / prev / points / excl`; map 1-1 từ `TalentState` của domain (`open` → `can`, `lock` → `excl`, còn lại giữ chữ). Bỏ chữ `lock` khỏi UI. `data-state` của nút sinh thẳng từ map này (AC-E2-3-9). | `talents.ts:39` `TalentState = owned/open/level/quest/prev/points/lock`, `:47` `lock` = có nút `excludes` đã mua; `talentModel.ts:7, 79` (`level` → `'lock'`); chỗ phải đổi: `talentModel.ts` (2), `talentTab.tsx:46, 53, 59, 181`, `talentModel.test.ts:53, 62`. e2e không dùng chữ này. |
| **B4** | Đã trả lời ở mục 3 + 4 tệp này (v1.00): K-441 (6008b968, f90d1643) **đã vào `release/0.9.3`**, chỉ chạm `src/sim/engines/lanesMinor.test.ts` (test), không chạm mã sim hay golden ⇒ không chặn E2-9. Lưu ý mới: thẻ làm lại E2-2R (mục 8, thẻ 3) sửa `src/sim/engines/lanes.ts` + ảnh chụp `lanesMinor` ⇒ **không chạy cùng lúc E2-9** nếu E2-9 chạy `vitest src/sim` làm cổng; nối đuôi E2-9 → E2-2R. | `git show --stat 6008b968 f90d1643 -- src/sim` |

**Ảnh hưởng hướng của Justin (E2-9, đang làm):** không đổi hướng nếu Justin dùng đúng tên `coop` / `coopQuests` và không tăng `PROTOCOL_VERSION`. Hai chỗ cần khớp: (1) gửi `coop` có điều kiện (máy tắt tính năng thì `f` giống 0.9.2, test như `party6Session.test.ts:51/60`); (2) host quyết theo **mọi ghế** (một máy thiếu cờ ⇒ tắt cho cả ván), không theo riêng host.

## 8. Ước lại E2 theo TRAN-PHAI-ASCENDANCY v1.07 (0c891cc4), phần 0.9.3 = 3 nghề có sẵn
Thay đổi v1.04 → v1.07 có tác động code: cây theo nghề (46 nút: 16 / 16 / 14), chuỗi 1–3 nút, rẽ 2–3 nút từ Tâm **hoặc cuối chuỗi**, giá 1 / 2 / 3, cổng cấp theo vị trí, mỗi nhánh VŨ KHÍ đúng 1 loại (Xạ thủ 4 nhánh: `bow crossbow beam_cannon gun`), tầng Lối tổng quát (L5), điểm 2 / 3 / 3 / 4 = 12. Schema hiện có đủ để biểu diễn chuỗi và rẽ (`requires`, `excludes` đối xứng, rẽ 3 = 3 nút khoá chéo); thiếu: loại nhánh `dir` và `weapon` của nhánh.
| Thứ tự | Thẻ | Việc (so với mục 4) | Tệp chính | Vai | ng-ngày (v1.00 → v1.07) | Golden |
|---|---|---|---|---|---|---|
| 1 | E2-1R dữ liệu + luật nạp | 46 nút 3 cây; `dir` (L/F/V/H) + `weapon` ở nhánh (kiểm có trong `weaponTypes.json` và thuộc nghề); bỏ luật `minor cost = 1` và R2; cổng cấp theo vị trí là dữ liệu; điểm kiếm `talents.ts:61` từ `2 × mốc` thành lịch 2 / 3 / 3 / 4, trần 12 | `talents.json`, `talentSchemas.ts`, `talents.ts`, test nội dung | Dev BE | 1,0 → **1,75** | không |
| 2 | E2-6R quy đổi save + tẩy | đọc cờ `t1..t3` theo `n` và độ dài chuỗi từng Lối (Lối Sét 3 nút), "chỉ giữ, không lấy bớt"; tẩy xoá cả cờ cũ (D4 giữ) | `talents.ts`, `talentCommands.ts` | Dev BE | 1,0 → **1,25** | không |
| 3 | E2-2R tầng Lối | trần T2 / T3 theo L5 (số nút hoặc giá ≥ 2) thay theo `.s/.b`; loadout mang tới **3** id nút Lối (Lối Sét) ⇒ một khoá tuỳ chọn dạng mảng thay `mb`; `engineGauge`, `summary`; ảnh chụp `lanesMinor` đổi có chủ đích (Ben soát) | `sim/engines/lanes.ts`, `talents.ts`, `party/summary.ts`, `engineGauge.ts`, `net/protocol.ts` | Dev BE | 1,5 → **1,75** | **0** |
| 4 | E2-2bR chiêu HỆ CHIÊU | 11 nút rẽ (4 / 3 / 4) dùng hành vi có sẵn; bỏ Vùng Lạnh | `talents.json`, test chiêu phụ | Dev BE | 0,75 → **0,75** | không |
| 5 | E2-4R VŨ KHÍ + HỖ TRỢ | nhánh sáng khi `kitWeaponOf` = `weapon` của nhánh (so 1 loại, gọn hơn nhóm); 4 nhánh Xạ thủ riêng; nút bắn xa = `rangedDamage` + `rangedDamageCap` (đã có ở `combat.json`, `setTiers.json`; PD-596); số theo giá ghi sẵn trong dữ liệu (không thêm hàm nhân hệ số) | như mục 4 thẻ 5 | Dev BE | 2,0 → **2,25** | **0** |
| 6 | E2-3R giao diện | vẽ cây **từ dữ liệu** (nhánh, chuỗi, rẽ Y) thay vòng 8 nan cứng; 3 bố cục; chờ TRAN-PHAI-RING v1.01 của Dom | `talentTab.tsx` + `.css`, `talentModel.ts` | Dev FE | 2,0 → **3,0** | không |
| 7 | E2-7R kiểm cấu trúc (mới) | chuyển script mục 12 v1.07 thành vitest: tổng 22–24, 0 cặp cây cùng hình, mỗi vũ khí ≥ 1 nhánh, ≥ 1 HỖ TRỢ, không kẹt điểm 2 / 5 / 8 / 12, 9 build 8 điểm + 9 build 12 điểm hợp lệ (AC-TP-2, 12, 17, 18) | test nội dung | Dev BE | — → **0,5** | không |

- **Tổng 0.9.3: 11,25 ng-ngày, +3,0 so với 8,25 của v1.00.** Mia ước +3,5 so với v1.06; chênh vì thẻ chiêu (4) không tăng và VŨ KHÍ so 1 loại rẻ hơn so nhóm. Đường găng BE (thẻ 1 → 2 → 3 → 4 → 5 → 7, cùng một agent vì chung `talents.ts` / `talents.json`) = **8,25**; FE thẻ 6 song song từ sau thẻ 1, **bị chặn bởi spec Dom v1.01** (chưa có).
- **Golden: 0 khác biệt cả 7 thẻ** (cờ `tal:` không có trong golden; mọi nút qua domain hoặc `LaneParams` / `KitCombat` / `SkillDef`). Cổng mỗi thẻ: `vitest run src/sim/golden` 35/35 + `check-boundaries` sạch; thẻ 3 thêm ảnh chụp `lanesMinor` có báo khác biệt.
- **3 nghề mới (Sát Thủ, Người Gọi Thú, Dược Sĩ) — KHÔNG làm ở 0.9.3, làm cùng thẻ nghề (0.9.4–0.9.6):** chưa nạp được vì `ClassId` chỉ có 3 nghề (`schemas.ts:11`), 9 vũ khí [tạm] không có trong `weaponTypes.json`, Lối mới không có trong `engines.json` (luật nạp `index.ts` báo lỗi `laneId`), cờ `cls2` chưa có trong `src`. Ước mỗi nghề **≈ 1,0 ng-ngày** khi nghề đã có (dữ liệu cây 0,5 + đối chiếu số [tạm] với tham số thật 0,25 + bố cục giao diện 0,25 nhờ thẻ 6 vẽ từ dữ liệu) = **3,0** cộng vào đợt từng nghề.
- **Lệch tài liệu cần khớp (Mia / Celine / Kane, không tự sửa):** (a) AC-E2-5-5 và hộp cảnh báo AC-E2-5-11 vẫn ghi "+2" và `earned = 8`; v1.07 L3 là +2 / +3 / +3 / +4 = 12 ⇒ cần đổi AC + `🎁 +n` theo mốc. (b) AC-TP-19 (`cls2`) ở 0.9.3 chỉ còn nghĩa "3 cây mới không có trong dữ liệu", vì nghề chưa tồn tại.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-30 | Thêm mục 7: trả lời B1 (`bossName` vào `StoryStageSchema`, không vào sim), B2 (`coop` / `coopQuests`, giữ `PROTOCOL_VERSION` 6), B3 (state UI theo domain: `level` / `excl`), B4 trỏ mục 3; mục 8: ước lại theo TRAN-PHAI v1.07 cho 3 nghề có sẵn = 11,25 ng-ngày (+3,0), 3 nghề mới ≈ 1,0 / nghề làm cùng thẻ nghề; thẻ K-251230-447 | (Tech Lead) Ben (TL-1) |
| v1.00 | 2026-12-30 | Bản đầu: trả lời ⚑ a–d của v1.04, kết luận K-441 (nhận A, giữ B), ước lại E2 +8,25 ng-ngày, 6 điểm cần quyết; thẻ K-251230-455 | (Tech Lead) Ben (TL-1) |
