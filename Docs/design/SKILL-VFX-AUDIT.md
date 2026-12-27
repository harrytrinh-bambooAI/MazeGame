# SKILL-VFX-AUDIT: kiểm kê hiệu ứng chiêu, đánh thường, animation nhân vật

Phiên bản: v1.00 · 2026-12-27
Tác giả: (Dev BE) Justin, thẻ K-251227-131 · Nguồn: lời Harry 27/12 (IN-41), `src/content/data/classKit.json`, `Docs/design/CLASS-SKILL-PROPOSAL.md` v1.02, code `feat/0.4.3` HEAD. Chỉ kiểm kê, chưa đổi code, chưa vẽ art.

## 0. Kết luận
- 35 chiêu mốc: **0 chiêu có hiệu ứng riêng**. 31 chiêu mượn clip của chiêu cũ / chiêu khác hệ / đạn đánh thường; 4 chiêu (Mưa Lửa, Núi Lửa, Lốc Xoáy, Bão Gió) không có art, chỉ vòng màu vẽ tay chung.
- **Cả 35 chiêu thiếu clip "lúc tung"**: `FxView.skillCast` (src/game/view/FxView.ts) chỉ có bảng CAST cho 5 id chiêu CŨ (`star_shield_1`, `leaf_arrow_1`, `leaf_arrow_1_v`, `fireball_1`, `light_dome_3`); id `kit_*` không khớp nên không có gì.
- Animation nhân vật: ra chiêu dùng chung clip theo VŨ KHÍ (không theo chiêu): Hộ vệ kiếm = clip `block`, Hộ vệ búa = `attack_hammer`, Kem cầm trượng = `skill_cast`, Kem cầm quyền trượng = `attack_scepter`, Bơ cung = `skill_bow`, Bơ súng = `attack_gun`.
- Đường 3D (`src/render3d/run.ts`) chung chung cho MỌI chiêu: lúc tung = vòng cyan + 14 tia; vùng = vòng cyan/lime/băng; đòn rơi = sóng vàng. Không vẽ tường chắn (`barrierOn`) hay bẫy trói (`rootOn`).
- Luật đọc cột "Mượn?": **KH** = dùng chung với chiêu khác hệ/khác nghề; **CH** = dùng chung cùng hệ hoặc là clip của chiêu cũ (classKit tắt); **VT** = không art, chỉ vòng/tia vẽ tay chung.

## 1. Bảng 35 chiêu mốc (đường 2D Phaser, đường chính)
Cột "Hiệu ứng hiện tại" = đạn/clip lúc bay · lúc trúng/vùng · lúc tung. Mọi chiêu: lúc tung = chỉ clip nhân vật theo vũ khí (mục 3), không clip riêng.

| Chiêu id | Tên | Nghề | Dòng | Hiệu ứng hiện tại | Mượn? (dùng chung với…) | Đề xuất hiệu ứng riêng (cho Dom) | Nơi nối code |
|---|---|---|---|---|---|---|---|
| kit_guardian_kim_10 | Khiên Sao | Hộ vệ | Kim | Lục giác `fx_magic.star_shield` bám bé; tia trả đòn `arrow_pierce` (mũi tên Bơ) | KH: lục giác chung tho_10/kim_50/tho_50; tia = đạn Bơ | Khiên hình sao 5 cánh bạc-vàng xoay chậm trước mặt 170°, chớp trắng khi đỡ; tia trả đòn là tia sao vàng thẳng 0.3 s (không dùng mũi tên). Cast: bé giơ khiên, vòng sáng 0.25 s | `ActorView.updateShield`; `h.starCounterFx` ← params.counterFx; `FxView.skillCast` + CAST |
| kit_guardian_tho_10 | Giáp Đá | Hộ vệ | Thổ | Lục giác `star_shield` (hình khiên sao, 360° nhưng vẽ 1 hướng) | KH: chung kim_10 | Giáp đá nâu-xám bao quanh thân 360°: 6 mảnh đá nổi xoay quanh, nứt nhẹ khi trúng đòn, rơi bụi khi hết. 3.0 s | `ActorView.updateShield` (cần tách theo chiêu, hiện chỉ 1 key) |
| kit_guardian_kim_20 | Lao Kim | Hộ vệ | Kim | clip `fx_skills.thunder_step_2` bán kính 56 + 12 tia vàng | CH: clip Bước Chân Sấm (chiêu cũ) | Vệt kiếm kim loại bạc kéo dài theo hướng lao (3.2 ô), mũi nhọn ở đầu, tia lửa kim loại hai bên; 0.3 s | `FxView.skillZone` CLIP.dash; zoneOn fx 'dash' (sim/skills.ts dash) |
| kit_guardian_tho_20 | Nện Đất | Hộ vệ | Thổ | `thunder_step_2_v` (búa sấm vàng) + vòng sóng vàng | KH: chung kim_40, tho_40, tho_50, mage_set_30 | Nắm đấm đá giáng xuống: mặt đất nứt toả 6 vết, bụi nâu, sóng tròn nâu lan tới r=160; 0.5 s | `FxView.skillZone` nhánh `slam` (zoneOn fx 'slam', sim/skills.ts slam) |
| kit_guardian_kim_30 | Khiên Neo | Hộ vệ | Kim | Trụ `star_shield_1_v` rải dọc tường (vàng) | CH: clip biến thể cũ; chung tho_30 | Tường khiên kim loại: các tấm khiên bạc nối nhau, viền xanh năng lượng, bật lên từ giữa ra hai đầu; 4 s | `FxView.skillBarrier` (barrierOn fx 'anchor') |
| kit_guardian_tho_30 | Tường Đá | Hộ vệ | Thổ | Giống Khiên Neo (fx 'anchor') | KH: chung kim_30 (tường đá hiện thành trụ khiên vàng) | Tường đá nâu: các khối đá trồi từ đất, rêu xám, vỡ vụn khi hết giờ; 4 s | `FxView.skillBarrier`; ice_wall fx 'anchor' (sim/skills.ts); thêm fx 'rock' ở `Barrier['fx']` (sim/world.ts:121) |
| kit_guardian_kim_40 | Chém Kim | Hộ vệ | Kim | Giống Nện Đất: `thunder_step_2_v` + vòng sóng vàng | KH: chung tho_20 | Nhát chém kiếm-kim vòng tròn 360°: vệt bán nguyệt bạc quét một vòng, tia kim loại bắn ra tới r=192; 0.35 s | `FxView.skillZone` slam; thêm fx key riêng cho slam trong `sim/skills.ts` params |
| kit_guardian_tho_40 | Động Đất | Hộ vệ | Thổ | Giống Nện Đất (r=256) | KH: chung tho_20 | Mặt đất rung, nhiều vết nứt lan rộng r=256, đá nhỏ nảy lên, camera rung nhẹ; 0.8 s | `FxView.skillZone` slam |
| kit_guardian_kim_50 | Hộ Thần Ánh Sáng | Hộ vệ | Kim | Lục giác `star_shield` 360° + số hồi xanh + 12 tia xanh lục từng bạn | KH: lục giác chung 3 chiêu khiên | Mái vòm ánh sáng vàng trắng bao cả nhóm, hạt sáng bay lên, từng bạn được hồi có dấu cộng xanh; 4 s | `ActorView.updateShield`; `FxView.skillCast` (id chiêu cũ `light_dome_3` đã có clip cast, kit_50 chưa nối) |
| kit_guardian_tho_50 | Núi Chắn | Hộ vệ | Thổ | Lục giác `star_shield` + sóng `thunder_step_2_v` r=256 | KH: chung kim_50 (khiên) + tho_20 (sóng) | Ngọn núi đá nhỏ mọc quanh bé (khiên), rồi nổ sóng đá tròn r=256 đẩy bụi; 3 s | `shield_slam` (sim/skills.ts) phát cả shieldOn lẫn zoneOn |
| kit_mage_lua_10 | Cầu Lửa | Pháp sư | Lửa | Đạn `fx_magic.fire_bolt`; trúng nổ vùng `fire_burst` | CH: chung lua_20, Tia Lửa nhập môn, chiêu cũ fireball_1; `fire_burst` còn dùng cho thucvat_40 (KH) | Cầu lửa lớn đuôi lửa cam-đỏ, lõi vàng, xoay; nổ vùng bùng lửa r=128 0.4 s | `syncHeroShots` tra `fx_magic.<fx>.side`; MazeScene `heroShotGone` chọn fire_burst |
| kit_mage_bang_10 | Tia Băng | Pháp sư | Băng-Nước | Đạn `fx_ranged.gun_bolt` (đạn súng xanh lam của Bơ) + `hit_ranger` | KH: đạn đánh thường súng Bơ | Mũi băng nhọn xanh nhạt đuôi tinh thể; trúng vỡ thành mảnh băng, choáng 0.3 s hiện sao | `syncHeroShots`; `heroShotGone` (hiện `hit_ranger`) |
| kit_mage_set_10 | Tia Sét | Pháp sư | Sét | Đạn `light_orb_big` (cầu sáng vàng) + `hit_magic` | CH: chính là đạn đánh thường quyền trượng Kem + chung set_20 | Tia sét tím-trắng zic-zắc ngắn, 0.2 s, chớp điện khi trúng; choáng 0.5 s hiện tia điện quanh quái | `syncHeroShots`; `heroShotGone` |
| kit_mage_lua_20 | Lửa Nảy | Pháp sư | Lửa | Đạn `fire_bolt`; vệt nảy `fireball_1_v` | CH: clip biến thể cũ; vệt nảy dùng chung set_20 | Cầu lửa nảy kèm đuôi lửa cong; mỗi lần nảy bùng đốm lửa nhỏ; 3 lần nảy | `FxView.bounceTrail` (MazeScene `skillBounce`) |
| kit_mage_bang_20 | Vòng Băng | Pháp sư | Băng-Nước | `ice_ring_2` bán kính vùng + nền xanh nhạt | CH: clip chiêu cũ; chung bang_40 | Vòng băng mọc gai tinh thể quanh tâm, mặt đất đóng sương, quái bị chậm hiện bông tuyết; 5 s | `FxView.skillZone` CLIP.ice (slow_zone fx 'ice') |
| kit_mage_set_20 | Sét Chuỗi | Pháp sư | Sét | Đạn `light_orb_big`; vệt nảy `fireball_1_v` (cung LỬA cam) | KH: vệt lửa của Lửa Nảy | Tia sét tím-trắng nối thẳng giữa các quái (zic-zắc), chớp ở mỗi điểm nảy; 4 nảy | `FxView.bounceTrail` (cần nhánh theo fx đạn); `skillBounce` event cần mang fx |
| kit_mage_lua_30 | Mưa Lửa | Pháp sư | Lửa | Không clip: nổ tia cam 22 hạt + đĩa cam; vùng báo `telegraph` vàng nhạt | VT | Mưa thiên thạch lửa nhỏ rơi 3 đợt (vệt rơi chéo, nổ đốm lửa), vùng báo hiệu đỏ cam | `FxView.skillStrike` (fx 'piston'); `zoneOn` telegraph trong `rain` |
| kit_mage_bang_30 | Tường Băng | Pháp sư | Băng-Nước | Trụ `ice_ring_2_v` dọc tường | CH: clip biến thể cũ | Tường băng trong suốt, các cột băng mọc lệch nhịp, lấp lánh; vỡ tan khi hết | `FxView.skillBarrier` (fx 'ice') |
| kit_mage_set_30 | Lưới Điện | Pháp sư | Sét | `thunder_step_2_v` (búa sấm vàng) + vòng sóng vàng | KH: sóng búa Hộ vệ | Lưới điện ô vuông tím-trắng trải trên đất r=192, tia điện chạy dọc đường lưới, quái choáng 1 s; 3 s | `FxView.skillZone` (slow_zone fx 'slam') |
| kit_mage_lua_40 | Bão Lửa | Pháp sư | Lửa | `light_storm_3` (bão ÁNH SÁNG vàng) + 10 tia vàng | KH: chung set_40, set_50 (hiện cả sét lẫn lửa cùng 1 clip) | Lốc xoáy lửa cao, 3 đợt xoáy cam-đỏ có tàn lửa | `FxView.skillStrike` CLIP['light'] |
| kit_mage_bang_40 | Sóng Nước | Pháp sư | Băng-Nước | `ice_ring_2` r=256 | CH: chung bang_20 | Con sóng nước xanh dâng từ tâm ra r=256, bọt trắng, đọng nước rồi tan; 2 s | `FxView.skillZone` (slow_zone fx 'ice') |
| kit_mage_set_40 | Mưa Sét | Pháp sư | Sét | `light_storm_3` (vàng) | CH: chung lua_40, set_50 | Chuỗi tia sét giáng thẳng từ trên xuống 3 đợt, mỗi đợt chớp trắng-tím, vết cháy trên đất | `FxView.skillStrike` fx 'light' |
| kit_mage_lua_50 | Núi Lửa | Pháp sư | Lửa | Không clip: đĩa cam + 22 hạt (1 đợt r=256) | VT | Núi lửa trồi từ đất, phun dung nham và tro, đĩa vùng nóng đỏ r=256; 0.9 s | `FxView.skillStrike` (fx 'piston') |
| kit_mage_bang_50 | Bão Tuyết | Pháp sư | Băng-Nước | `star_rain_3` (mưa SAO vàng) | KH: clip mưa sao của Bơ | Bão tuyết trắng-xanh, bông tuyết to xoáy, 4 đợt gió lạnh; mặt đất phủ sương | `FxView.skillStrike` fx 'star' |
| kit_mage_set_50 | Thiên Lôi | Pháp sư | Sét | `light_storm_3` r=256 (1 đợt) | CH: chung lua_40, set_40 | Một cột sét khổng lồ từ trời giáng xuống r=256, mây tím, chớp toàn màn nhẹ | `FxView.skillStrike` fx 'light' |
| kit_ranger_thucvat_10 | Tên Xuyên Lá | Xạ thủ | Thực vật | Đạn `arrow_pierce` + `hit_ranger` | CH: chiêu cũ leaf_arrow_1; tia trả đòn Khiên Sao dùng chung (KH) | Mũi tên xanh lá có lá bay theo đuôi, trúng nảy lá; xuyên | `syncHeroShots`; `heroShotGone` |
| kit_ranger_gio_10 | Tên Gió | Xạ thủ | Gió | Đạn `fx_ranged.arrow` (đạn đánh thường cung) | CH: giống đánh thường cung | Mũi tên trắng-xanh nhạt có vệt gió xoáy quanh thân, xuyên; trúng tản làn gió | `syncHeroShots` |
| kit_ranger_thucvat_20 | Bẫy Dây Leo | Xạ thủ | Thực vật | `vine_trap_2` + nền xanh lá | CH: clip chiêu cũ; chung thucvat_50 | Dây leo gai mọc khỏi đất thành vòng, nở hoa nhỏ, quái chậm bị quấn chân; 4.5 s | `FxView.skillZone` CLIP.vine |
| kit_ranger_gio_20 | Tên Chẻ Ba | Xạ thủ | Gió | 3 đạn `arrow_pierce` quạt 15° | KH/CH: chung thucvat_10 | 3 mũi tên gió xoáy, mỗi mũi 1 dải khí cong theo hướng bay; tản xòe | `syncHeroShots`; `fireHeroShot` count/spread |
| kit_ranger_thucvat_30 | Dây Trói | Xạ thủ | Thực vật | `vine_trap_2_v` (giữ tới sập) + `vine_trap_2_v_bind` khi bắt | CH: clip biến thể cũ | Bẫy dây leo nhỏ (r=44) hé nụ, khi có quái dây phóng ra quấn 3 s | `FxView.rootOn/rootOff` |
| kit_ranger_gio_30 | Lốc Xoáy | Xạ thủ | Gió | Không art: đĩa vàng nhạt `telegraph` r=192 | VT | Lốc xoáy trắng-xanh cuộn tại chỗ, lá và bụi bay, kéo quái chậm; 3 s | `FxView.skillZone` (thêm CLIP cho fx mới, đổi params.fx trong classKit.json) |
| kit_ranger_thucvat_40 | Hạt Nổ | Xạ thủ | Thực vật | Đạn `arrow_pierce` (không xuyên) + nổ `fire_burst` (LỬA cam) | KH: `fire_burst` của Cầu Lửa | Hạt giống tròn xanh lá bay vòng cung, trúng nổ bung hoa + bào tử xanh r=160 | `heroShotGone` (nhánh aoe>0 luôn chọn fire_burst; cần đổi theo fx đạn) |
| kit_ranger_gio_40 | Mưa Tên Gió | Xạ thủ | Gió | `star_rain_3` (mưa sao vàng) | CH: clip chiêu cũ; chung bang_50 | Mưa mũi tên gió rơi chéo 3 đợt, mỗi mũi cắm đất kèm xoáy khí nhỏ | `FxView.skillStrike` fx 'star' |
| kit_ranger_thucvat_50 | Rừng Gai | Xạ thủ | Thực vật | `vine_trap_2` r=192 | CH: chung thucvat_20 | Cả khu mọc rừng gai/bụi dây leo cao r=192, quái bị chậm, gai trồi lên khi đi qua; 5 s | `FxView.skillZone` CLIP.vine |
| kit_ranger_gio_50 | Bão Gió | Xạ thủ | Gió | Không art: chớp tròn vàng nhạt r=192 mỗi đợt + vùng báo | VT | Cơn bão trắng-xanh, nhiều lốc nhỏ quét qua 4 đợt, cuốn lá; nền sáng gió | `FxView.skillStrike` fx 'telegraph' (hoặc fx mới) |

## 2. Chiêu nhập môn (cấp 3–9, đường classKit LIVE) và chiêu cũ (nguồn clip)
| Chiêu id | Tên | Nghề | Hiệu ứng hiện tại | Mượn? | Ghi chú |
|---|---|---|---|---|---|
| star_shield_intro | Khiên Sao · Nhập môn | Hộ vệ | Lục giác `star_shield` | KH (chung 4 chiêu khiên mốc) | Cần hiệu ứng riêng nhập môn, đơn giản hơn kim_10 |
| leaf_arrow_intro | Tên Xuyên Lá · Nhập môn | Xạ thủ | Đạn `arrow_pierce` | CH (chung thucvat_10) | như trên |
| fire_spark | Tia Lửa | Pháp sư | Đạn `fire_bolt` | CH (chung lua_10, lua_20) | như trên |
Chiêu cũ (classKit tắt, kho 16 clip `art/spec/fx_skills.json`): star_shield_1, leaf_arrow_1, fireball_1, thunder_step_2, vine_trap_2, ice_ring_2, light_dome_3, star_rain_3, light_storm_3 + 7 biến thể (`_v`, `vine_trap_2_v_bind`). Mọi clip này hiện đang bị 31 chiêu mốc mượn (mục 1). Khi Dom vẽ riêng cho 35 chiêu, các clip cũ chỉ cần giữ cho đường classKit tắt.

## 3. Đánh thường (theo vũ khí)
| Đánh thường | Nghề | Hiệu ứng hiện tại | Mượn? | Đề xuất | Nơi nối code |
|---|---|---|---|---|---|
| Kiếm `slash` | Hộ vệ | Vệt chém nướng sẵn trong clip `attack_sword`; trúng đòn không có clip riêng (chỉ số/rung); 3D: `swing` | VT | Giữ; thêm tia va chạm trúng quái riêng (kim loại) | `art/src/guardian_rig.mjs`; `render3d/fx.swing` |
| Búa | Hộ vệ | Sóng chấn nướng sẵn trong `attack_hammer` | VT | Giữ | `guardian_rig.mjs` |
| Cung `arrow` | Xạ thủ | Đạn `fx_ranged.arrow` + `hit_ranger` | KH: chung Tên Gió (gio_10) | Đạn thường giữ; Tên Gió đổi sang đạn riêng (mục 1) | `combat.json` ranged.bow.fx |
| Súng `gun_bolt` | Xạ thủ | Đạn `gun_bolt` + `hit_ranger` | KH: chiêu Tia Băng của Kem mượn | Giữ cho súng; Tia Băng đổi đạn riêng | `combat.json` ranged.gun.fx |
| Trượng `light_orb` | Pháp sư | Đạn `light_orb` + `hit_magic` | CH | Giữ | `combat.json` ranged.wand.fx |
| Quyền trượng `light_orb_big` | Pháp sư | Đạn `light_orb_big` + `hit_magic` | KH: Tia Sét, Sét Chuỗi mượn | Giữ; chiêu sét đổi riêng | `combat.json` ranged.scepter.fx |
Ghi chú: `hit_*` trúng đòn chọn trong MazeScene `heroShotGone` chỉ có 3 lựa chọn (`fire_burst` nếu nổ vùng, `hit_magic` nếu fx bắt đầu `light`/`fire`, còn lại `hit_ranger`): băng, gió, thực vật đều rơi vào `hit_ranger`/`fire_burst` chung.

## 4. Animation nhân vật (ra chiêu, trúng đòn)
| Nghề | Anim | Clip hiện tại (art/src/*_rig.mjs) | Mượn? | Thiếu / đề xuất | Nơi nối code |
|---|---|---|---|---|---|
| Hộ vệ | Tấn công | `attack_sword` 6 khung, `attack_hammer` 8 khung | VT | đủ | `ActorView.ts HERO_CLIPS` |
| Hộ vệ | Ra chiêu | Chiêu shield → `block`; chiêu khác → clip khe 4 của vũ khí (kiếm = `block`, búa = `attack_hammer`) | KH: mọi chiêu cùng 1 clip | Thêm `skill_guard_*`: tay giơ khiên/nắm đấm xuống đất, 8 khung, theo dòng Kim/Thổ | `HeroView.update` case 'cast' |
| Hộ vệ | Trúng đòn | `hurt` 2 khung | CH | đủ; đề xuất giữ | — |
| Hộ vệ | Chặn | `block` 4 khung | CH | đủ | — |
| Pháp sư | Tấn công | `attack_wand` 6, `attack_scepter` 8 | VT | đủ | `HERO_CLIPS` |
| Pháp sư | Ra chiêu | Trượng `skill_cast` 8 khung; quyền trượng `attack_scepter` (dùng lại clip đánh thường) | KH: chung mọi chiêu 3 hệ Lửa/Băng/Sét | Thêm `skill_cast_lua/bang/set`: giơ trượng + hào quang màu hệ; riêng quyền trượng cần `skill_scepter` | `HeroView.update` |
| Pháp sư | Trúng đòn | `hurt` 2 khung | CH | đủ | — |
| Xạ thủ | Tấn công | `attack_bow` 6, `attack_gun` 4 | VT | đủ | `HERO_CLIPS` |
| Xạ thủ | Ra chiêu | Cung `skill_bow` 8; súng `attack_gun` (dùng lại đánh thường) | KH: chung Thực vật/Gió | Thêm `skill_bow_thucvat/gio` (lá/gió quanh cung); súng cần `skill_gun` | `HeroView.update` |
| Xạ thủ | Trúng đòn | `hurt` 2 khung | CH | đủ | — |
| Cả 3 | Lúc tung (clip quanh bé) | Không có cho id `kit_*` | thiếu | Thêm mục cho 35 id trong CAST | `FxView.skillCast` |
| Cả 3 | Quái bị trúng chiêu (hiệu ứng trên quái) | Không có riêng; chỉ `hit_*` chung (đạn) hoặc chớp tròn (rơi) | thiếu | Mỗi hệ: biểu tượng trạng thái (chậm, choáng, bị trói) trên đầu quái | `FxView` (chưa có hàm) |

## 5. Đếm kiểm
- Dòng bảng mục 1 = 35 (Hộ vệ 10, Pháp sư 15, Xạ thủ 10) = số chiêu mốc `classKit.json`.
- Mục 2: 3 chiêu nhập môn. Mục 3: 6 vũ khí đánh thường. Mục 4: 12 dòng animation.
- Số chiêu mốc mượn clip: 31 (KH 15 + CH 16); chỉ vẽ tay không art: 4; có hiệu ứng riêng: 0.
- Thứ tự ưu tiên đề xuất cho Dom: (1) 4 chiêu VT (không art), (2) 15 chiêu mượn khác hệ/khác nghề, (3) còn lại + clip lúc tung + 3 clip `skill_*` theo nghề.

## Lịch sử
- v1.00 · 2026-12-27 · Tạo bản kiểm kê đầu (35 chiêu, 3 nhập môn, 6 đánh thường, 12 animation) · (Dev BE) Justin, K-251227-131
