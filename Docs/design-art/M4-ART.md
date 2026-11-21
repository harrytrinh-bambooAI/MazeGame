# M4 — Hợp đồng ảnh (art ↔ code) cho Vùng 2–5

Code (src/) tra ảnh **đúng theo tên dưới đây**. Thiếu ảnh → game vẽ hình tạm, không lỗi; nhưng đủ ảnh mới đạt chất lượng.
Thiết kế chi tiết (màu hex, hình dáng, hành vi): `Docs/product/M4-REGIONS.md`. Phong cách: `Design/_kit/STYLE.md`, `Design/_kit/DECISIONS.md`
(siêu anh hùng/robot/transformer — **không dễ thương**; quái = mắt đỏ `#FF4D2E` + vết nứt Bóng Tối tím `#8A2BE2`).
Pipeline: SVG trong `art/tiles/<atlas>/*.svg` hoặc `art/sprites/<atlas>/...` + `art/spec/<atlas>.json`, sinh bằng script `art/src/<tên>.mjs`
(dùng `art/src/lib.mjs` như `forest.mjs`, `creeps_forest.mjs`, `boss_moss_bear.mjs`). Chạy `npm run assets`.

## 1. Tileset vùng — atlas `tiles_<vùng>` (bundle = mã vùng), ô 64×64

Bắt buộc **cùng tên khung như `tiles_forest`** (game ghép tường theo bitmask N=1 E=2 S=4 W=8 — xem `art/src/forest.mjs`):
`floor_0..3`, `floor_path`, `wall_top_0..15`, `wall_face_0..2`, `deco_0..5`, `door_locked`, `door_open`, `key`,
`chest_closed`, `chest_open`, `exit_closed`, `exit_open`, `safe_pad`, `spike_0..3` (bẫy vùng 4 pha: ẩn/báo/bật/thu — thay gai bằng bẫy của vùng),
`switch_off`, `switch_on`, `light_pillar_off`, `light_pillar_on` (đèn nhiệm vụ "Thắp sáng" theo chất liệu vùng).

Thêm khung cơ chế riêng (ô 64×64, nhìn từ trên xuống, đọc rõ khi nhỏ):

| Vùng | Khung thêm |
|---|---|
| `crystal_mine` | `crystal_door_closed`, `crystal_door_open` (tinh thể rút xuống sàn), `lever_off`, `lever_on` (núm trung tính trắng — game tô màu nhóm), `rail_h`, `rail_v`, `rail_end`, `cart_0..3` (xe mỏ lăn, nhìn ngang, đi theo trục x; game xoay khi chạy dọc), `rock_shadow`, `rock_0..2` (đá rơi: chạm đất → vỡ), `portal_on`, `portal_off` (cổng sinh quái: lõi đỏ / đã thanh tẩy cyan), `cart_part` (bánh xe mỏ — vật nhiệm vụ sửa xe), `drill_0..1` (máy khoan địa danh, 64×64 đặt 1 ô) |
| `mist_swamp` | `mud_0..1` (bùn sẫm viền nét đứt), `water_0..1` (nước sâu — trang trí cạnh tường), `fog_lamp_off`, `fog_lamp_on` (đèn tín hiệu trên cọc), `bridge_broken` (mép gãy vạch vàng–đen + tấm "bóng ma" viền cyan), `bridge_fixed`, `bridge_part` (bộ phận cầu phát sáng cyan), `geyser_0..3` (mạch bùn phun: yên/sủi/phun/tắt), `footprint` (dấu chân quái trộm trên bùn), `footprint_fake` |
| `gear_citadel` | `shift_block` (khối tường trượt, viền vạch vàng–đen), `shift_rail` (ray nền khi khối đã trượt đi), `shift_target` (khung vàng nét đứt ô đích), `turntable` (đĩa vành răng đồng, có mũi tên chỉ hướng — game xoay), `rot_lever_off`, `rot_lever_on`, `piston_0..3` (búa piston: nâng/đèn báo/đập/nâng), `conveyor_0..3` (băng chuyền cuộn theo trục x), `stabilizer_off`, `stabilizer_on` (máy ổn định mê cung sống), `trap_switch` |
| `sun_moon_castle` | `mirror` (gương xoay — vẽ mặt gương chéo "/" ; game xoay 90°), `sun_lens` (thấu kính mặt trời phát tia), `receptor_off`, `receptor_on` (bộ thu lục giác), `sun_gate_closed`, `sun_gate_open`, `suntrap_0..3` (khe sàn tia nắng), `sun_disc`, `moon_disc`, `energy_orb` (ngọc năng lượng mang theo), `orb_pylon_off`, `orb_pylon_on`, `rune_0..2` (3 biểu tượng mật mã cổ: mặt trời/trăng/sao), `rune_tablet` |

## 2. Vật nhiệm vụ dùng chung — atlas `props_quest` (đổi bundle sang `core`)
Giữ khung cũ; thêm: `defend_gate` (cổng làng cần bảo vệ — 64×64), `defend_gate_broken`, `escort_beacon` (điểm dừng hộ tống), `thief_cache` (túi đồ bị trộm).

## 3. Quái — atlas `creep_<tên>` (bundle = mã vùng), khung 128, anchor (64,112) như quái Rừng

Clip **đúng như quái Rừng** (`art/spec/creep_soi_thep.json`): `idle` 4 · `move` 6 · `telegraph` 3 · `attack` 4 · `hurt` 2 · `defeat` 6, hướng `down`/`side`/`up` (trái = lật).
Quái hỗ trợ: `telegraph` = ngân/nạp, `attack` = phát phép. Tinh anh: to hơn ~1,25×, hào quang tím; `telegraph` là nạp dài, `attack` là đòn lớn.
Thanh tẩy (`defeat`): mắt đỏ → cyan, vết tím → mảnh sáng (không bạo lực, không máu).

| Vùng | id quái (code) | atlas | Tên |
|---|---|---|---|
| 2 | golem_fist | `creep_golem_dam` | Golem Đấm Thạch |
| 2 | crystal_shooter | `creep_tinh_the` | Tinh Thể Phóng Mảnh |
| 2 | prism_golem | `creep_golem_khien` | Golem Khiên Lăng Kính |
| 2 | resonance_pylon | `creep_tru_cong_huong` | Trụ Cộng Hưởng |
| 2 | amethyst_golem | `creep_thach_anh` | Golem Thạch Anh Tím (tinh anh) |
| 3 | hammer_shroom | `creep_nam_bua` | Nấm Búa Thép |
| 3 | spore_gunner | `creep_nam_phao` | Nấm Pháo Bào Tử |
| 3 | cap_shield | `creep_nam_khien` | Nấm Khiên Mũ |
| 3 | lamp_shroom | `creep_nam_den` | Nấm Đèn Hồi Năng |
| 3 | mist_phantom | `creep_nam_ao_suong` | Nấm Ảo Sương (tinh anh) |
| 4 | hammer_soldier | `creep_linh_bua` | Lính Chốt Búa |
| 4 | rivet_gunner | `creep_phao_thu` | Pháo Thủ Đinh Tán |
| 4 | gear_shield | `creep_khien_banh_rang` | Khiên Bánh Răng |
| 4 | wrench_tinker | `creep_tho_vat_oc` | Thợ Vặn Ốc |
| 4 | clock_captain | `creep_doi_truong` | Đội Trưởng Dây Cót (tinh anh) |
| 5 | claw_drake | `creep_long_vuot` | Long Vuốt Thép |
| 5 | moon_spitter | `creep_long_phun` | Long Phun Nguyệt |
| 5 | mirror_turtle | `creep_rua_long` | Rùa Long Vảy Gương |
| 5 | sun_serpent | `creep_xa_long` | Xà Long Nhật Quang |
| 5 | eclipse_wyvern | `creep_phi_long` | Phi Long Nhật Thực (tinh anh) |

Đạn quái đánh xa: code vẽ bằng hình (màu theo vùng) — không cần ảnh.

## 4. Boss — atlas `boss_<id>` (bundle = mã vùng), khung 128, game phóng 1,5× (Rồng 1,8×)

Hướng: `idle`, `move` có `down`/`side`/`up`; các clip đòn có `down` + `side` (hướng lên dùng `side`); clip giữa phòng (biến hình, thanh tẩy) chỉ `down`.
Số khung gợi ý trong ngoặc (giảm được nếu cần, tối thiểu 2). Clip khung sát thương: vẽ rõ ở khung cuối của `attack_*`.

| Boss (id · atlas) | Clip |
|---|---|
| Cua Pha Lê · `boss_crystal_crab` | `idle`(4) `move`(6, đi ngang) `telegraph_pinch`(3) `attack_pinch`(4) `telegraph_dash`(3) `attack_dash`(4 lặp) `flipped`(4 lặp — lật ngửa lộ lõi tím) `phase_change`(8) `idle_p2`(4 — dạng pháo, 2 bệ pháo trên lưng) `telegraph_beam`(4) `attack_beam`(4 lặp) `overheat`(4 lặp) `telegraph_rain`(3) `hurt`(2) `defeat`(8) |
| Nấm Khổng Lồ · `boss_giant_mushroom` | `idle`(4) `move`(6) `telegraph_stomp`(3) `attack_stomp`(4) `stuck`(4 lặp — chân lún) `telegraph_spore`(3) `attack_spore`(4) `phase_change`(8) `idle_p2`(4 — mũ xòe cánh) `attack_spin`(4 lặp) `jammed`(4 lặp — cánh kẹt) `idle_p3`(4 — lõi nở hoa) `telegraph_wave`(3) `attack_wave`(4) `staggered`(4 lặp) `hurt`(2) `defeat`(8) |
| Hiệp Sĩ Máy · `boss_mech_knight` | `idle`(4) `move`(6) `telegraph_slash`(3) `attack_slash`(4) `telegraph_bash`(3) `attack_bash`(4) `shield_stuck`(4 lặp) `phase_change`(8) `idle_p2`(4 — cầu vai thành 2 nòng pháo) `telegraph_steam`(3) `attack_steam`(4) `venting`(4 lặp) `idle_p3`(4 — ngực mở lộ lõi, kiếm năng lượng đỏ) `telegraph_whirl`(3) `attack_whirl`(4 lặp) `kneel`(4 lặp) `hurt`(2) `defeat`(8 — quỳ một gối, không gục) |
| Rồng Nhật Thực · `boss_eclipse_dragon` | `idle`(4) `move`(6) `telegraph_breath`(3) `attack_breath`(4 lặp) `telegraph_tail`(3) `attack_tail`(4) `cooling`(4 lặp — cúi đầu xả nhiệt) `phase_change`(8) `fly`(4 lặp — bay, cánh dang) `telegraph_dive`(3) `attack_dive`(4) `claw_stuck`(4 lặp) `telegraph_orb`(3) `attack_orb`(4) `idle_p3`(4 — vành nhật thực phóng to, lõi lộ) `attack_beam`(4 lặp) `fallen`(4 lặp) `hurt`(2) `defeat`(8 — đĩa tối trượt khỏi vành, mặt trời bừng) |
