# OBSERVE · Hộ vệ (Sữa) trên 6 map · P6A
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

Phạm vi: chơi thật trên Chrome (Playwright, `channel: chrome`, headless, hồ sơ riêng), cổng 5231, viewport 667×375 (chính) và 932×430 (một số màn). Nghề Hộ vệ (`guardian`, kiếm + khiên, 120 máu gốc, tốc độ 200 px/s, đánh thường J "Chém"). Công cụ: `window.__mca` (teleport, god, setInput, speed, state, heroTile) + ghi sự kiện mô phỏng. Ảnh nằm ở `test-results-p6a-helen/`. Số đo thời gian là ms mô phỏng.

## 0. Điều kiện thử và giới hạn (đọc trước)
- **Code đổi giữa chừng**: lúc bắt đầu worktree ở nhánh `docs/us-ac-tc` (7e7e691); giữa buổi worktree bị chuyển sang `integrate/0.4.0` (24d8049, có gộp race-minecart/lan-host) và Vite reload làm đứt 3 lượt chạy (đã chạy lại). Dữ liệu quái/map thu **trước** khi đổi (Rừng, Đầm, Thành Cổ, Lâu Đài, boss Rừng/Thành Cổ/Lâu Đài); Mỏ cấp 11, boss Mỏ/Đầm và ảnh đêm/cửa/cầu thu **sau** khi đổi. Chưa so sánh hai bản với nhau; số đo coi là của bản nào chạy lúc đó.
- **Cấp nhân vật**: nhân vật mới là cấp 1 (126 máu) nên ở Mỏ+ quái đánh 1–2 phát là gục (vd. Nấm Phun Bào Tử 162, Lính Máy 284, Rồng 417). Để có số đo thực, tôi đặt cấp bằng cheat `cap N` (bảng F2) cho: Mỏ cấp 11 (quái), boss Mỏ cấp 20, Đầm cấp 30, Thành Cổ cấp 40, Lâu Đài cấp 50 (không đồ). Quan sát quái ở Đầm/Thành Cổ/Lâu Đài vẫn ở cấp 1, chỉ tin cột thời gian/hình dạng, không tin cột sát thương. Chưa chạy lại ba map này ở cấp khớp (hết ngân sách).
- **Cách điều khiển**: bằng bàn phím/`setInput` (không chạm). Điều khiển cảm ứng (nút J/K/L/Space, joystick) chỉ nhìn ở ảnh, chưa bấm thử.
- **Bot quan sát**: hero đứng yên (idle), quay mặt chắn (shield: đi chậm tới quái, không đánh), và đánh gần (fight: lao vào + J). Hồi máu về đầy giữa các lượt, `god` tắt. Không có né tránh, nên số lần gục của hero ở boss không phản ánh người chơi.
- **Khiêu khích**: trong mã chỉ có "taunt mềm" ×1,5 và chỉ khi đội ≥ 2 người (`world.ts:476`, `party.ts`); chơi một mình không có hiệu ứng. Chưa thử (cần LAN 2 người).
- Kỹ năng K (Khiên Sao) mở ở cấp 3, L ở cấp 40, Space ở cấp 50 (nhãn trên HUD). Chưa dùng K/L/Space trong các lượt đo (chỉ có K ở lượt cấp 11 của Mỏ, bot không bấm).
- Quái Hộ vệ ở cấp 1: tại 3 loại (Bọ Pháo Lá, Tinh Thể, Nấm Đèn) có lượt "không đặt được" do thiếu đường thẳng thoáng; đã chạy lại 1 phần (xem từng mục).

## 1. Điều khiển và hành vi chung của Hộ vệ (đo được)
- Phím: WASD/mũi tên đi, J đánh, E tương tác, K/L/Space kỹ năng (`src/game/input/actions.ts`); cảm ứng: nút `touch-j`, `touch-k`… ở góc phải dưới (ảnh `layout_forest.png`).
- Đánh thường "Chém": 3 nhát liên tiếp cách nhau ~367 ms (≈2,7 nhát/giây), sát thương cấp 1 = 12–14 vào quái giáp thấp; cấp 11 = 23–32.
- Khiên tự đỡ: khi cầm khiên, không đang đánh và quay mặt trong cung 120° về phía nguồn đòn thì sát thương ×0,5 (đo: Sói 18 → 9; Tê Tê 20 → 10; Pháo Bánh Răng 142 → 71; Lính Máy 284 → 142). Quay lưng/ngang thì nhận đủ.
- Hộ vệ đứng yên vẫn bị đòn; hướng mặt chỉ đổi khi có input di chuyển (đẩy rất nhẹ 0,02 không đổi hướng, 0,25 thì đổi).
- Hero gục → về điểm an toàn gần nhất; boss quay lại trạng thái ngủ (`dormant`) khi hero gục (quan sát ở boss Mỏ/Đầm/Thành Cổ/Lâu Đài).

## 2. Làng Đom Đóm (`village`)
- Bố cục: 27×19 ô; xuất phát (13,11) giữa làng; 1 trạm an toàn (18,13), 1 tháp, 6 NPC, 5 cổng vùng ở (13,1), (25,8), (20,17), (6,17), (1,8). Không có quái. Sơ đồ: `test-results-p6a-helen/layout_village.txt`.
- Ảnh: `test-results-p6a-helen/layout_village.png`. Chưa đi từng NPC/cổng bằng phím (chỉ nạp màn và chụp); các TC Làng thuộc nhóm VIL do Anna.

## 3. Rừng Đom Đóm (`forest_01`, màn 1 cố định; cấp quái 2)
- Bố cục: 25×25 ô, xuất phát (1,1) (cũng là trạm an toàn), 3 trạm an toàn (1,1), (20,11), (2,19). 3 chìa (14,5), (4,15), (20,17); 3 cửa khoá (19,6), (16,15), (20,20); 3 rương; 5 bẫy gai (hàng bẫy ở y=11, x=8..12); lối ra (22,20). Quái: Sói Thép Rêu ×4, Tê Tê Giáp Lá ×3, Bọ Pháo Lá ×3. Mục tiêu HUD: "Tìm chìa khóa hình lá mở cổng · còn 3 cửa · có 0 chìa", "Ngày · còn 5:00". Sơ đồ ASCII: `test-results-p6a-helen/layout_forest.txt`.
- Đường đi: vùng giữa ngăn bằng tường dài; 3 cửa chia 3 khu; quái nằm rải ở từng khu, phần lớn trong phòng cách nhau 6–10 ô.
- Quái (bảng, hero cấp 1):

| Quái | Vai/hành vi | Đi (px/s: dạo / đuổi) · thấy | Tầm kích hoạt báo trước | Báo trước (thiết kế → đo) | Ra đòn → hồi (thiết kế → đo) | Dạng vùng báo trước | Đòn/đạn | Sát thương lên Hộ vệ (không chắn / quay mặt chắn) |
|---|---|---|---|---|---|---|---|---|
| Sói Thép Rêu (`moss_wolf`) | melee/dasher | 60 / 110 · 6 ô | 3.5 ô | 600 → 600–617 ms (n=6) | 420 → 366–434 ms (n=6); hồi 1000 → 1000–1017 ms (n=4) | dải dài 3.5 ô × rộng 0.62 ô | lao 3.5 ô | 18–18 / 9–9 |
| Tê Tê Giáp Lá (`leaf_pangolin`) | shield/rammer | 45 / 70 · 5 ô | 2.2 ô | 700 → 700–717 ms (n=5) | 300 → 283–284 ms (n=6); hồi 1500 → 566–1500 ms (n=5) | quạt bán kính 1.9 ô, góc 70° | lao 1.6 ô | 10–10 / 10–10 |
| Bọ Pháo Lá (`leaf_beetle`) | ranged/shooter | 55 / 80 · 7 ô | 6 ô | 600 → không đo được | 100 → không đo được; hồi 500 → không đo được | — | đạn bắn 0 (tốc độ 200, tầm 8 ô) | — / — |


Ghi chú đọc bảng: log lấy cả quái lân cận nên cột "Đòn/đạn" và "Sát thương" có thể lẫn quái khác trong tầm; "đo" tính bằng ms mô phỏng (60 Hz, ±17 ms). Hộ vệ cấp 1 (126 máu) trừ mục Mỏ Pha Lê (cấp 11 qua cheat `cap 11` từ bảng F2).

- Quan sát: Sói đứng báo trước (dải cam dài 3,5 ô, 600 ms) rồi lao đúng tia đó 420 ms, đứng thở 1 s; né bằng đi ngang là tránh được. Tê Tê báo trước quạt trước mặt 700 ms rồi húc 300 ms, hồi 1,5 s. Bọ Pháo Lá giữ khoảng cách 4,5 ô, báo trước tia ngắm 600 ms, bắn 1 viên (tốc độ 200 px/s, tầm 8 ô), hồi 500 ms, nghỉ 1,4 s; đạn trúng gây 8.
- Ảnh: `test-results-p6a-helen/forest_leaf_beetle_fight_telegraph.png`, `test-results-p6a-helen/forest_leaf_beetle_idle_telegraph.png`, `test-results-p6a-helen/forest_leaf_pangolin_fight_attack.png`, `test-results-p6a-helen/forest_leaf_pangolin_fight_telegraph.png`, `test-results-p6a-helen/forest_leaf_pangolin_idle_attack.png`, `test-results-p6a-helen/forest_leaf_pangolin_idle_telegraph.png`, `test-results-p6a-helen/forest_leaf_pangolin_shield_attack.png`, `test-results-p6a-helen/forest_leaf_pangolin_shield_telegraph.png`, `test-results-p6a-helen/forest_moss_wolf_fight_telegraph.png`, `test-results-p6a-helen/forest_moss_wolf_idle_attack.png`, `test-results-p6a-helen/forest_moss_wolf_idle_telegraph.png`, `test-results-p6a-helen/forest_moss_wolf_shield_attack.png`, `test-results-p6a-helen/forest_moss_wolf_shield_telegraph.png`, `test-results-p6a-helen/forest_start.png`, `test-results-p6a-helen/layout_forest.png`, `test-results-p6a-helen/visdusk_dusk.png`, `test-results-p6a-helen/visdusk_night.png`, `test-results-p6a-helen/visdusk_soon.png`.
- Boss Rừng (Gấu Rêu, phòng 21×17, boss ở (10,6), 4 cột đá, 2 trạm an toàn (10,13),(10,15), lối ra (10,1)): trình tự quan sát (hero cấp 1): đi bộ lại gần → `telegraph_slam` (vòng bán kính 1,4 ô, 800 ms) → đập 350 ms → hồi ~0,9–1,2 s; khi tôi ép máu boss xuống 62% thì đổi pha 2 (`phase_change` ~2 s; không phải đánh thật) rồi có `telegraph_charge` (dải 9–14 ô × 1 ô, 1017 ms) và `telegraph_cannon` (1017 ms), bay/nhả bào tử (3 sự kiện). Hero cấp 1 mất 59/lượt đập. Ảnh: `test-results-p6a-helen/bforest_charge_p2.png`, `test-results-p6a-helen/bforest_phase_change_p2.png`, `test-results-p6a-helen/bforest_recover_p1.png`, `test-results-p6a-helen/bforest_recover_p2.png`, `test-results-p6a-helen/bforest_slam_p1.png`, `test-results-p6a-helen/bforest_start.png`, `test-results-p6a-helen/bforest_telegraph_charge_p2.png`, `test-results-p6a-helen/bforest_telegraph_slam_p1.png`, `test-results-p6a-helen/bforest_walk_p1.png`, `test-results-p6a-helen/bforest_walk_p2.png`, `test-results-p6a-helen/layout_bossforest.png`.

## 4. Mỏ Pha Lê (`gen:crystal_mine:vis1`, cấp quái 11)
- Bố cục: 37×37 ô, xuất phát (3,15) (trạm an toàn), 4 trạm an toàn (3,15), (9,27), (33,33), (33,21); 2 chìa (9,33), (27,21); 2 cửa (30,23), (9,30); 4 rương; lối ra (27,3). Cơ chế: 1 cửa pha lê + 1 công tắc, 3 đá lở, 2 xe mỏ + 2 công tắc ray + 2 nút reset, 2 bẫy gai. 36 quái (Golem Đấm 17, Tinh Thể 9, Golem Khiên 7, Trụ Cộng Hưởng 3): dày nhất 6 map (~0,026 quái/ô).
- Quái (hero cấp 11, 266 máu):

| Quái | Vai/hành vi | Đi (px/s: dạo / đuổi) · thấy | Tầm kích hoạt báo trước | Báo trước (thiết kế → đo) | Ra đòn → hồi (thiết kế → đo) | Dạng vùng báo trước | Đòn/đạn | Sát thương lên Hộ vệ (không chắn / quay mặt chắn) |
|---|---|---|---|---|---|---|---|---|
| Trụ Cộng Hưởng (`tru_cong_huong`) | support/support | 30 / 50 · 6 ô | 0.1 ô | 1000 → 1017–1017 ms (n=1) | 0 → không đo được; hồi 300 → 316–316 ms (n=1) | dải dài 4.0 ô × rộng 0.50 ô | hiệu ứng: ward_break, ward_charge, ward_on | — / 16–16 |
| Tinh Thể Phóng Mảnh (`tinh_the`) | ranged/fan | 55 / 80 · 7 ô | 6 ô | 1000 → 1000–1017 ms (n=5) | 100 → không đo được; hồi 600 → 600–916 ms (n=4) | dải dài 2.9 ô × rộng 0.50 ô | đạn bắn 15 (tốc độ 210, tầm 8 ô) | 16–16 / 16–16 |
| Golem Đấm Thạch (`golem_dam`) | melee/slam | 60 / 110 · 6 ô | 1.3 ô | 1000 → 1016–1017 ms (n=14) | 100 → không đo được; hồi 1000 → 633–1017 ms (n=15) | vòng bán kính 1.5 ô | hiệu ứng: shockwave | 32–32 / 32–32 |
| Golem Khiên Lăng Kính (`golem_khien`) | shield/rammer | 45 / 70 · 5 ô | 2.2 ô | 700 → 700–717 ms (n=6) | 300 → 283–300 ms (n=6); hồi 1500 → 533–1517 ms (n=3) | dải dài 2.6 ô × rộng 0.50 ô | hiệu ứng: shockwave | 16–36 / 32–32 |


Ghi chú đọc bảng: log lấy cả quái lân cận nên cột "Đòn/đạn" và "Sát thương" có thể lẫn quái khác trong tầm; "đo" tính bằng ms mô phỏng (60 Hz, ±17 ms). Hộ vệ cấp 1 (126 máu) trừ mục Mỏ Pha Lê (cấp 11 qua cheat `cap 11` từ bảng F2).

- Quan sát: Golem Đấm đứng báo trước vòng bán kính 1,5 ô 1000 ms rồi nện sóng xung kích (`shockwave`), hồi ~1 s; sát thương 32 (cấp 11) và 81 (cấp 1) — **không giảm khi quay mặt chắn** (xem BUG-H-01). Golem Khiên lao 1,6 ô sau 700 ms; Tinh Thể bắn 3 viên quạt 16° sau báo trước dải 1000 ms; Trụ Cộng Hưởng dựng khiên pha lê (`ward_on`) cho quái quanh và bắn dải 1000 ms (3 dải), cấp 1 dính 20.
- Ảnh: `test-results-p6a-helen/mineL_golem_dam_fight_telegraph.png`, `test-results-p6a-helen/mineL_golem_dam_idle_telegraph.png`, `test-results-p6a-helen/mineL_golem_dam_shield_telegraph.png`, `test-results-p6a-helen/mineL_golem_khien_fight_attack.png`, `test-results-p6a-helen/mineL_golem_khien_fight_telegraph.png`, `test-results-p6a-helen/mineL_golem_khien_idle_attack.png`, `test-results-p6a-helen/mineL_golem_khien_idle_telegraph.png`, `test-results-p6a-helen/mineL_golem_khien_shield_attack.png`, `test-results-p6a-helen/mineL_golem_khien_shield_telegraph.png`, `test-results-p6a-helen/mineL_start.png`, `test-results-p6a-helen/mineL_tinh_the_fight_telegraph.png`, `test-results-p6a-helen/mineL_tinh_the_idle_telegraph.png`, `test-results-p6a-helen/mineL_tinh_the_shield_telegraph.png`, `test-results-p6a-helen/mineL_tru_cong_huong_fight_telegraph.png`, `test-results-p6a-helen/mineL_tru_cong_huong_idle_telegraph.png`, `test-results-p6a-helen/mineL_tru_cong_huong_shield_telegraph.png`, `test-results-p6a-helen/mine_golem_dam_fight_telegraph.png`, `test-results-p6a-helen/mine_golem_dam_idle_telegraph.png`, `test-results-p6a-helen/mine_golem_dam_shield_telegraph.png`, `test-results-p6a-helen/mine_golem_khien_fight_attack.png`, `test-results-p6a-helen/mine_golem_khien_fight_telegraph.png`, `test-results-p6a-helen/mine_golem_khien_idle_attack.png`, `test-results-p6a-helen/mine_golem_khien_idle_telegraph.png`, `test-results-p6a-helen/mine_golem_khien_shield_attack.png`, `test-results-p6a-helen/mine_golem_khien_shield_telegraph.png`, `test-results-p6a-helen/mine_start.png`, `test-results-p6a-helen/mine_tru_cong_huong_idle_telegraph.png`, `test-results-p6a-helen/layout_mine.png`, `test-results-p6a-helen/night_mine_day.png`, `test-results-p6a-helen/night_mine_night.png`, `test-results-p6a-helen/doormine_atexit.png`, `test-results-p6a-helen/doormine_twojunc.png`.
- Boss Mỏ (Cua Xe Khoan, hero cấp 20): `burrow` 700 ms → `telegraph_sweep` dải 15,5 ô × 2 ô 1000–1017 ms → `sweep` quét 0,95–1,85 s → `parked` đứng yên ~3,5 s (sơ hở) → `recover`; `telegraph_clamp` dải 2,6×3 ô 900 ms; sát thương 147/lượt. Ảnh: `test-results-p6a-helen/bmine_burrow_p1.png`, `test-results-p6a-helen/bmine_idle_p1.png`, `test-results-p6a-helen/bmine_parked_p1.png`, `test-results-p6a-helen/bmine_recover_p1.png`, `test-results-p6a-helen/bmine_start.png`, `test-results-p6a-helen/bmine_sweep_p1.png`, `test-results-p6a-helen/bmine_telegraph_clamp_p1.png`, `test-results-p6a-helen/bmine_telegraph_sweep_p1.png`, `test-results-p6a-helen/bmine_walk_p1.png`, `test-results-p6a-helen/layout_bossmine.png`.

## 5. Đầm Lầy Sương (`gen:mist_swamp:vis1`, cấp quái 21)
- Bố cục: 43×43 ô, xuất phát (3,15), 4 trạm an toàn (3,15), (15,33), (27,9), (27,27); 3 chìa (9,33), (15,3), (21,27); 3 cửa (25,12), (30,27), (13,36); 5 rương; lối ra (39,27). Cơ chế: 14 vũng bùn (chậm), 4 đám sương, 4 đèn xua sương (E bật), 3 chỗ cầu hỏng + 2 mảnh cầu, 3 chỗ nguy hiểm. 40 quái: Nấm Lao 14, Nấm Chiến Giáp 12, Nấm Phun 11, Nấm Đèn 3.
- Quái (hero cấp 1 — chỉ tin thời gian/hình dạng):

| Quái | Vai/hành vi | Đi (px/s: dạo / đuổi) · thấy | Tầm kích hoạt báo trước | Báo trước (thiết kế → đo) | Ra đòn → hồi (thiết kế → đo) | Dạng vùng báo trước | Đòn/đạn | Sát thương lên Hộ vệ (không chắn / quay mặt chắn) |
|---|---|---|---|---|---|---|---|---|
| Nấm Phun Bào Tử (`nam_bao_tu`) | ranged/lob | 55 / 80 · 7 ô | 6 ô | 1000 → 1000–1017 ms (n=5) | 100 → không đo được; hồi 700 → 700–733 ms (n=5) | vòng bán kính 1.1 ô | đạn bắn 0 (tốc độ 200, tầm 8 ô) | 162–162 / 162–162 |
| Nấm Lao Sương (`nam_lao`) | melee/burrow | 60 / 110 · 6 ô | 4.5 ô | 1000 → 1216–1217 ms (n=3) | 100 → không đo được; hồi 2000 → 1200–1200 ms (n=1) | vòng bán kính 1.1 ô | hiệu ứng: burrow, emerge, spore_cloud, spore_lob | 162–162 / 162–162 |
| Nấm Chiến Giáp (`nam_dam`) | shield/rammer | 45 / 70 · 5 ô | 2.2 ô | 700 → 700–717 ms (n=4) | 300 → 283–283 ms (n=4); hồi 1500 → không đo được | vòng bán kính 1.2 ô | hiệu ứng: burrow, emerge | 179–179 / 179–179 |
| Nấm Đèn Hồi Năng (`nam_den`) | support/support | 40 / 60 · 6 ô | 0.1 ô | 1000 → không đo được | 0 → không đo được; hồi 300 → không đo được | — | — | — / — |


Ghi chú đọc bảng: log lấy cả quái lân cận nên cột "Đòn/đạn" và "Sát thương" có thể lẫn quái khác trong tầm; "đo" tính bằng ms mô phỏng (60 Hz, ±17 ms). Hộ vệ cấp 1 (126 máu) trừ mục Mỏ Pha Lê (cấp 11 qua cheat `cap 11` từ bảng F2).

- Quan sát: Nấm Phun Bào Tử ném bào tử đúng chỗ hero đứng (vòng 1,1 ô khoá điểm trong 1 s rồi đáp, để lại đám mây 2,5 s làm chậm ×0,6); Nấm Lao chui đất (vòng cam 1,2 ô báo trước 1200 ms rồi trồi); Nấm Chiến Giáp chui rồi húc quạt. Đèn: nhấn E gần đèn → gợi ý "Nhấn E · bật đèn xua sương" (ảnh đêm).
- Ảnh: `test-results-p6a-helen/swamp_nam_bao_tu_fight_telegraph.png`, `test-results-p6a-helen/swamp_nam_bao_tu_idle_telegraph.png`, `test-results-p6a-helen/swamp_nam_bao_tu_shield_telegraph.png`, `test-results-p6a-helen/swamp_nam_dam_fight_attack.png`, `test-results-p6a-helen/swamp_nam_dam_fight_telegraph.png`, `test-results-p6a-helen/swamp_nam_dam_idle_attack.png`, `test-results-p6a-helen/swamp_nam_dam_idle_telegraph.png`, `test-results-p6a-helen/swamp_nam_dam_shield_attack.png`, `test-results-p6a-helen/swamp_nam_dam_shield_telegraph.png`, `test-results-p6a-helen/swamp_nam_lao_fight_telegraph.png`, `test-results-p6a-helen/swamp_nam_lao_shield_telegraph.png`, `test-results-p6a-helen/swamp_start.png`, `test-results-p6a-helen/layout_swamp.png`, `test-results-p6a-helen/night_swamp_day.png`, `test-results-p6a-helen/night_swamp_night.png`, `test-results-p6a-helen/doorswamp_atexit.png`, `test-results-p6a-helen/doorswamp_twojunc.png`.
- Boss Đầm (Nấm Lò Phản Ứng, hero cấp 30): `telegraph_rain` 3 vòng bán kính 0,94 ô 1000 ms → `open` (sơ hở) 2 s; `telegraph_slam` vòng bán kính 2,75 ô 1000 ms; 21 bào tử rơi (`bossSpore`); đập 275/lượt (≈ 52% máu hero cấp 30 không đồ). Ảnh: `test-results-p6a-helen/bswamp_idle_p1.png`, `test-results-p6a-helen/bswamp_open_p1.png`, `test-results-p6a-helen/bswamp_phase_change_p2.png`, `test-results-p6a-helen/bswamp_phase_change_p3.png`, `test-results-p6a-helen/bswamp_recover_p1.png`, `test-results-p6a-helen/bswamp_recover_p2.png`, `test-results-p6a-helen/bswamp_start.png`, `test-results-p6a-helen/bswamp_telegraph_rain_p1.png`, `test-results-p6a-helen/bswamp_telegraph_slam_p1.png`, `test-results-p6a-helen/bswamp_walk_p1.png`, `test-results-p6a-helen/layout_bossswamp.png`.

## 6. Thành Cổ Bánh Răng (`gen:gear_citadel:vis1`, cấp quái 31)
- Bố cục: 55×55 ô, xuất phát (3,21), 5 trạm an toàn (3,21), (21,51), (39,33), (51,9), (21,15); 4 chìa (21,21), (51,21), (45,9), (21,9); 4 cửa (20,12), (50,12), (37,36), (18,53); 6 rương; lối ra (3,15) (cách xuất phát chỉ 6 ô nhưng bị khoá). Cơ chế: 44 tường đổi chỗ, 13 bẫy búa + 13 cần gạt, 15 băng chuyền, 2 phòng xoay + 4 cần + 2 cổng. 49 quái: Pháo Bánh Răng 16, Lính Khiên 16, Lính Máy 13, Thợ Vặn Ốc 4.
- Quái (hero cấp 1 — chỉ tin thời gian/hình dạng):

| Quái | Vai/hành vi | Đi (px/s: dạo / đuổi) · thấy | Tầm kích hoạt báo trước | Báo trước (thiết kế → đo) | Ra đòn → hồi (thiết kế → đo) | Dạng vùng báo trước | Đòn/đạn | Sát thương lên Hộ vệ (không chắn / quay mặt chắn) |
|---|---|---|---|---|---|---|---|---|
| Pháo Bánh Răng (`phao_banh_rang`) | ranged/rivet | 55 / 80 · 7 ô | 6 ô | 1000 → 1000–1016 ms (n=8) | 100 → 550–550 ms (n=8); hồi 700 → 700–717 ms (n=8) | dải dài 6.6 ô × rộng 0.47 ô | đạn bắn 24 (tốc độ 170, tầm 8 ô) | 142–142 / 71–71 |
| Thợ Vặn Ốc (`tho_van_oc`) | support/support | 40 / 60 · 6 ô | 0.1 ô | 1000 → 1017–1017 ms (n=1) | 0 → không đo được; hồi 300 → không đo được | dải dài 7.0 ô × rộng 0.47 ô | hiệu ứng: overheat, repair_charge, repair_on, saw | 71–71 / 71–142 |
| Lính Máy Dây Cót (`linh_cot`) | melee/saw | 60 / 110 · 6 ô | 1.5 ô | 1100 → 1100–1117 ms (n=3) | 600 → 600–617 ms (n=3); hồi 2000 → không đo được | vòng bán kính 0.7 ô | hiệu ứng: overheat, repair_charge, repair_on, saw | 284–284 / 142–142 |
| Lính Khiên Thành Lũy (`linh_khien`) | shield/rammer | 45 / 70 · 5 ô | 2.2 ô | 700 → 700–766 ms (n=8) | 300 → 283–300 ms (n=8); hồi 1500 → không đo được | vòng bán kính 0.7 ô | lao 1.6 ô | 156–156 / 156–156 |


Ghi chú đọc bảng: log lấy cả quái lân cận nên cột "Đòn/đạn" và "Sát thương" có thể lẫn quái khác trong tầm; "đo" tính bằng ms mô phỏng (60 Hz, ±17 ms). Hộ vệ cấp 1 (126 máu) trừ mục Mỏ Pha Lê (cấp 11 qua cheat `cap 11` từ bảng F2).

- Quan sát: Pháo Bánh Răng báo trước dải 6,6 ô × 0,47 ô 1000 ms rồi bắn loạt 3 viên cách 260 ms (tốc độ 170 px/s), hồi 700 ms; Lính Máy Dây Cót báo trước vòng 2 ô quanh nó 1100 ms rồi quay cưa 600 ms (đứng gần là dính); Lính Khiên húc như Tê Tê (700/300/1500). Thợ Vặn Ốc nối tia sửa chữa cho quái khác (`repair_on`).
- Ảnh: `test-results-p6a-helen/gear_linh_cot_fight_attack.png`, `test-results-p6a-helen/gear_linh_cot_fight_telegraph.png`, `test-results-p6a-helen/gear_linh_cot_idle_attack.png`, `test-results-p6a-helen/gear_linh_cot_idle_telegraph.png`, `test-results-p6a-helen/gear_linh_cot_shield_attack.png`, `test-results-p6a-helen/gear_linh_cot_shield_telegraph.png`, `test-results-p6a-helen/gear_linh_khien_fight_attack.png`, `test-results-p6a-helen/gear_linh_khien_fight_telegraph.png`, `test-results-p6a-helen/gear_linh_khien_shield_attack.png`, `test-results-p6a-helen/gear_linh_khien_shield_telegraph.png`, `test-results-p6a-helen/gear_phao_banh_rang_fight_attack.png`, `test-results-p6a-helen/gear_phao_banh_rang_fight_telegraph.png`, `test-results-p6a-helen/gear_phao_banh_rang_idle_attack.png`, `test-results-p6a-helen/gear_phao_banh_rang_idle_telegraph.png`, `test-results-p6a-helen/gear_phao_banh_rang_shield_attack.png`, `test-results-p6a-helen/gear_phao_banh_rang_shield_telegraph.png`, `test-results-p6a-helen/gear_start.png`, `test-results-p6a-helen/gear_tho_van_oc_fight_attack.png`, `test-results-p6a-helen/gear_tho_van_oc_fight_telegraph.png`, `test-results-p6a-helen/layout_gear.png`, `test-results-p6a-helen/night_gear932_day.png`, `test-results-p6a-helen/night_gear932_night.png`, `test-results-p6a-helen/night_gear_day.png`, `test-results-p6a-helen/night_gear_night.png`.
- Boss Thành Cổ (Hiệp Sĩ Máy, hero cấp 40): `telegraph_slam` vòng bán kính 3 ô 1000 ms → `open` 2 s; `telegraph_sweep` quạt 2,6 ô bán kính 120° 900 ms; khiên của boss chặn đòn hero (`shield_block` 61 lần); đập 363/lượt. Ảnh: `test-results-p6a-helen/bgear_idle_p1.png`, `test-results-p6a-helen/bgear_open_p1.png`, `test-results-p6a-helen/bgear_recover_p1.png`, `test-results-p6a-helen/bgear_start.png`, `test-results-p6a-helen/bgear_telegraph_slam_p1.png`, `test-results-p6a-helen/bgear_telegraph_sweep_p1.png`, `test-results-p6a-helen/bgear_walk_p1.png`, `test-results-p6a-helen/layout_bossgear.png`.

## 7. Lâu Đài Nhật Nguyệt (`gen:sun_moon_castle:vis1`, cấp quái 41)
- Bố cục: 67×67 ô, xuất phát (63,21), 6 trạm an toàn (63,21), (51,45), (39,63), (9,57), (3,27), (3,9); 5 chìa (63,3), (63,63), (9,33), (3,33), (27,3); 5 cửa (1,12), (4,30), (54,45), (12,59), (42,62); 7 rương; lối ra (15,3) (xa xuất phát ~48 ô). Cơ chế: 64 cửa nhật/nguyệt, 62 đĩa pha, 2 cổng ánh sáng, 2 thấu kính + 2 gương + 2 đầu thu, 6 bậc cầu (3 cầu tại (29,4–8), (39,16–20), (4–8,23)), 16 chỗ nguy hiểm. 72 quái: Long Giáp 26, Long Phun 23, Rùa Long 18, Xà Long 5 (đông nhất).
- Quái (hero cấp 1 — chỉ tin thời gian/hình dạng):

| Quái | Vai/hành vi | Đi (px/s: dạo / đuổi) · thấy | Tầm kích hoạt báo trước | Báo trước (thiết kế → đo) | Ra đòn → hồi (thiết kế → đo) | Dạng vùng báo trước | Đòn/đạn | Sát thương lên Hộ vệ (không chắn / quay mặt chắn) |
|---|---|---|---|---|---|---|---|---|
| Xà Long Nhật Quang (`xa_long`) | support/support | 40 / 60 · 6 ô | 0.1 ô | 1000 → không đo được | 0 → không đo được; hồi 300 → không đo được | dải dài 3.0 ô × rộng 0.80 ô | hiệu ứng: beam, land, takeoff | 190–190 / 417–417 |
| Long Giáp Nhật Thực (`long_giap`) | melee/dive | 60 / 110 · 6 ô | 5 ô | 1000 → 1200–1217 ms (n=4) | 100 → không đo được; hồi 2000 → 1200–1200 ms (n=1) | vòng bán kính 1.3 ô | hiệu ứng: beam, land, takeoff | 379–379 / 417–417 |
| Long Phun Tia Nguyệt (`long_phun`) | ranged/beam | 55 / 80 · 7 ô | 6 ô | 1000 → 1000–1017 ms (n=3) | 500 → 500–517 ms (n=3); hồi 800 → 800–817 ms (n=3) | dải dài 3.0 ô × rộng 0.80 ô | đạn bắn 0 (tốc độ 200, tầm 8 ô) | 190–190 / 190–190 |
| Rùa Long (`long_khien`) | shield/rammer | 45 / 70 · 5 ô | 2.2 ô | 700 → 700–700 ms (n=3) | 300 → 283–284 ms (n=3); hồi 1500 → không đo được | dải dài 4.9 ô × rộng 0.53 ô | hiệu ứng: beam | 379–379 / 190–190 |


Ghi chú đọc bảng: log lấy cả quái lân cận nên cột "Đòn/đạn" và "Sát thương" có thể lẫn quái khác trong tầm; "đo" tính bằng ms mô phỏng (60 Hz, ±17 ms). Hộ vệ cấp 1 (126 máu) trừ mục Mỏ Pha Lê (cấp 11 qua cheat `cap 11` từ bảng F2).

- Quan sát: Long Phun báo trước dải 3 ô (rộng 0,8 ô) 1000 ms rồi bắn tia 500 ms, hồi 800 ms; Long Giáp báo trước vòng (bay lên `takeoff`) 1200 ms rồi lao xuống (`land`) vòng 1,3 ô; Rùa Long húc như Tê Tê và có mai gương dội đạn; Xà Long hỗ trợ (tia sửa). Cầu: Hộ vệ đi cạnh bậc cầu thấy rõ nhân vật (ảnh `castle_bridge1.png`).
- Ảnh: `test-results-p6a-helen/castle_bridge0.png`, `test-results-p6a-helen/castle_bridge1.png`, `test-results-p6a-helen/castle_bridge2.png`, `test-results-p6a-helen/castle_long_giap_fight_telegraph.png`, `test-results-p6a-helen/castle_long_giap_idle_telegraph.png`, `test-results-p6a-helen/castle_long_giap_shield_telegraph.png`, `test-results-p6a-helen/castle_long_khien_fight_attack.png`, `test-results-p6a-helen/castle_long_khien_fight_telegraph.png`, `test-results-p6a-helen/castle_long_khien_idle_attack.png`, `test-results-p6a-helen/castle_long_khien_idle_telegraph.png`, `test-results-p6a-helen/castle_long_khien_shield_attack.png`, `test-results-p6a-helen/castle_long_khien_shield_telegraph.png`, `test-results-p6a-helen/castle_long_phun_fight_attack.png`, `test-results-p6a-helen/castle_long_phun_fight_telegraph.png`, `test-results-p6a-helen/castle_long_phun_idle_attack.png`, `test-results-p6a-helen/castle_long_phun_idle_telegraph.png`, `test-results-p6a-helen/castle_long_phun_shield_attack.png`, `test-results-p6a-helen/castle_long_phun_shield_telegraph.png`, `test-results-p6a-helen/castle_start.png`, `test-results-p6a-helen/layout_castle.png`, `test-results-p6a-helen/night_castle932_day.png`, `test-results-p6a-helen/night_castle932_night.png`, `test-results-p6a-helen/night_castle_day.png`, `test-results-p6a-helen/night_castle_night.png`.
- Boss Lâu Đài (Rồng Vành Nhật Thực, hero cấp 50): `telegraph_breath` quạt bán kính 5 ô, góc 50°, 1000 ms → `open` 2 s (tia `beam`); khi tôi ép máu xuống 62% thì đổi pha 2 (`phase_change` 2 s, `telegraph_dive` 1–2 s, `telegraph_orbs` 917 ms, vòng bán kính 0,9–1,4 ô); đập 463/lượt. Ảnh: `test-results-p6a-helen/bcastle_idle_p1.png`, `test-results-p6a-helen/bcastle_open_p1.png`, `test-results-p6a-helen/bcastle_open_p2.png`, `test-results-p6a-helen/bcastle_phase_change_p2.png`, `test-results-p6a-helen/bcastle_recover_p1.png`, `test-results-p6a-helen/bcastle_recover_p2.png`, `test-results-p6a-helen/bcastle_start.png`, `test-results-p6a-helen/bcastle_telegraph_breath_p1.png`, `test-results-p6a-helen/bcastle_telegraph_breath_p2.png`, `test-results-p6a-helen/bcastle_walk_p1.png`, `test-results-p6a-helen/bcastle_walk_p2.png`, `test-results-p6a-helen/layout_bosscastle.png`.

Lưu ý boss: ở mỗi boss tôi ép máu xuống 62% rồi 30% sau 30 s/15 s để thấy đổi pha (dùng `world.boss.hp` qua hook dev, không có trên UI người chơi); hero có hồi máu về đầy khi dưới 45 máu (cũng chỉ là hook), nên số lần gục chỉ để tham khảo.

## 8. Sơ đồ phòng boss (chung)
Cả 5 phòng boss đều 21×17 ô: hero vào ở (10,15) trên trạm an toàn (10,13)/(10,15), boss ở (10,6), lối ra (10,1), cột/vật cản đối xứng. Sơ đồ ASCII ở `test-results-p6a-helen/layout_boss*.txt`. Chú ý: ở Mỏ và Đầm có vật cản (10,10) chắn thẳng đường từ trạm an toàn tới boss (đi vòng bằng (7,9)).

## 9. Kết quả TC loại Thủ công (đối chiếu với `Docs/qa/TC-*.md`)
Tổng 39 TC loại Thủ công trong thư mục TC; 28 liên quan P6A (map/Hộ vệ) đã ghi kết quả ở dưới, 11 còn lại ngoài phạm vi P6A (xem cuối bảng). Trạng thái: Pass / Fail / Blocked (kèm lý do) / TBD (chưa đủ bằng chứng).

| TC | Kết quả | Quan sát / lý do | Ảnh |
|---|---|---|---|
| TC-VIS-02-2 (báo trước khi tối, 932×430) | Pass | HUD đổi "Ngày · còn 5:00" → "Sắp tối · 0:19" với mặt trời cam nhấp nháy ~19 s trước khi tối; rồi pha dusk tầm nhìn hẹp dần, rồi đêm "Đêm · trời sáng sau 4:00" | `visdusk_soon.png`, `visdusk_dusk.png`, `visdusk_night.png` |
| TC-FND-04-2 (HUD hiệu năng, 932×430) | Pass | F3 bật dòng "fps 60 · xử lý p95 0.5ms · khung p95 16.7ms · p99 16.7ms · >50ms 0 · quái 10 · đạn 0"; nằm góc dưới trái, không che nút chơi. Lưu ý: "số đối tượng" hiện thành hai số riêng (quái, đạn) | `perf932_perf.png` |
| TC-M4MINE-15-3 (dải cam rộng 2 ô báo trước 1 s) | Pass | Đo: `telegraph_sweep` dải 15,5 ô × 2,0 ô (128 px), thời gian 1000–1017 ms ×7 lần | `bmine_telegraph_sweep_p1.png` |
| TC-M4SWAMP-08-2 (đèn dẫn đường ban đêm) | Pass (một phần) | Ban đêm thấy đèn trụ ở rìa tầm nhìn (khoảng 4–5 ô) và gợi ý "Nhấn E · bật đèn xua sương"; chưa đo khoảng thấy xa nhất | `night_swamp_night.png` |
| TC-M4MINE-06-2 (đêm trong hầm có chỗ dựa) | Blocked | Màn vis1 không có "trạm đèn" (không có loại spawn đèn; chỉ trạm an toàn). Quan sát đêm tại trạm an toàn: không tối đen, thấy tường, rãnh, đèn cam trên tường | `night_mine_night.png` |
| TC-M4MINE-07-2 (máy khoan quay/dừng theo điện) | Blocked | Màn mỏ vis1 không có máy khoan (spawn: cdoor, cswitch, mrubble, mcart, mswitch, mreset); cần màn/phòng có `drill` | — |
| TC-M4MINE-14-2 (cửa nhìn thấy từ 2 ngã rẽ, có điểm an toàn ngoài cửa) | Blocked | Chưa rõ "cửa phòng boss" là lối ra X hay cổng khác; số đo: trạm an toàn gần lối ra nhất cách 26 ô theo đường đi (Mỏ) — nếu hiểu "ngay ngoài cửa" là vài ô thì Fail. Cần QC xác nhận định nghĩa | `doormine_twojunc.png`, `doormine_atexit.png` |
| TC-M4SWAMP-14-2 (như trên, Đầm) | Blocked | Như trên; trạm an toàn gần lối ra nhất cách 44 ô (Đầm) | `doorswamp_twojunc.png`, `doorswamp_atexit.png` |
| TC-M4GEAR-01-1 (sàn thép, tường khối máy đai đồng, vạch dẫn màu theo khu) 667×375 | TBD | Thấy sàn tấm thép đinh tán, tường có đai đồng/cam, vạch dẫn cam ở khu xuất phát; chưa đi qua khu đỏ/lime để xác nhận vạch theo khu (Anna: BUG-A-05 không thấy lime/đỏ ở 8 điểm) | `layout_gear.png`, `night_gear_day.png` |
| TC-M4GEAR-01-2 (như trên, 932×430) | TBD | Cùng thấy sàn thép + đai đồng | `night_gear932_day.png` |
| TC-M4GEAR-07-1 (đèn xưởng bật lần lượt ban đêm) | TBD | Đêm ở Thành Cổ: thấy các đèn cam/đỏ trên tường, tầm nhìn hẹp; chưa quan sát được thứ tự bật lần lượt (cần video/nhiều ảnh) | `night_gear_night.png`, `night_gear932_night.png` |
| TC-M4GEAR-07-2 (đèn đỏ cảnh báo tường/bẫy sắp chuyển động) | TBD | Chưa có tường/bẫy ở gần chụp được lúc sắp chuyển động | — |
| TC-M4CASTLE-01-1 (sàn đá chàm khảm kim cương vàng mỗi 3 ô, tường trắng viền vàng, cờ) 667×375 | TBD | Thấy sàn chàm có hoa văn kim cương vàng, tường đá trắng viền vàng; chưa thấy cờ; kim cương cách ~1 ô chứ chưa thấy nhịp 3 ô (Anna cũng ghi ở BUG-A-04) | `layout_castle.png`, `night_castle_day.png` |
| TC-M4CASTLE-01-2 (như trên, 932×430) | TBD | Như trên | `night_castle932_day.png` |
| TC-M4CASTLE-07-1 (camera không che nhân vật dưới cầu tầng trên) | TBD | Đứng cạnh bậc cầu tại (29,4), (30,5), (31,3): nhân vật hiện rõ, camera không che; chưa đi xuyên dưới nhịp cầu | `castle_bridge0.png`, `castle_bridge1.png`, `castle_bridge2.png` |
| TC-M4CASTLE-08-2 (đêm: quái ngoài vùng sáng chỉ còn chấm mắt, đèn trăng soi 2 ô) | TBD | Đêm ở Lâu Đài tầm nhìn hẹp, chưa có quái trong vùng thấy để kiểm chấm mắt | `night_castle_night.png` |
| TC-M4CASTLE-19-2 (rồng thanh tẩy) | Blocked | Chưa hạ được Rồng (30218 máu; lượt đo kết thúc khi boss còn 69%, hero không đồ gục 8 lần) | `bcastle_*.png` |
| TC-M4X-33-1 (cảnh kết sau thanh tẩy Rồng) | Blocked | Như trên | — |
| TC-JUICE-05-1 (thắng boss Gấu Rêu có chậm hình/vỡ mảnh) | TBD | Chưa hạ Gấu Rêu (5580 máu); cheat `giet boss` có sẵn nhưng chưa chạy | `bforest_*.png` |
| TC-M4SWAMP-24-2, TC-M4GEAR-24-1, TC-M4CASTLE-23-1, TC-M4X-12-1, TC-M4X-12-2 (âm thanh/nhạc) | Blocked | Trình duyệt headless không nghe được; cần Tester có loa hoặc đo qua bản ghi âm | — |
| TC-M4X-27-2 (dải đỏ khi số món bộ qua mốc), TC-M4X-32-1 (clip biến hình mini mở gói) | TBD | Cần cheat `doxin`/`sach` rồi thao tác; chưa chạy trong lượt này | — |
| TC-LOOT-06-2 (nút chạm bình máu 667×375) | TBD | Chưa bật cảm ứng và thêm bình bằng `vatpham`; chưa chạy | `layout_forest.png` (nút cảm ứng J/K/L/Space) |
| TC-QUEST-03-2 (gợi ý nhiệm vụ trên 932×430) | TBD | Chưa mở màn nhiệm vụ | — |

Ngoài phạm vi P6A (11 TC, không ghi kết quả): TC-ART-07-2, TC-BAG-03-1, TC-BAL-03-1, TC-CORE-11-2, TC-FND-01-1, TC-FND-01-2, TC-JRN-01-2, TC-MEM-01-2, TC-MOBILE-07-2, TC-RACE-05-2, TC-REL-01-2 (cần bé thật, máy thật, lệnh build hoặc ngoài map Hộ vệ).

Đếm: ghi kết quả 28 TC = Pass 4 · Fail 0 · Blocked 11 · TBD 13 (số TC trong bảng, các dòng gộp tính từng TC).

Lỗi ghi ở `Docs/qa/bugs/Helen.md`: BUG-H-01 (khiên không giảm đòn vòng, nên sửa), BUG-H-02 (trạm an toàn xa lối ra, nhỏ, chờ xác nhận), BUG-H-03 (chữ "chìa hình lá" mọi vùng, nhỏ).

## 10. Nhận xét tổng thể (điều bé trải nghiệm)
- Báo trước của quái nhất quán: 600–700 ms (quái đánh gần/nhanh), 1000–1200 ms (quái nặng, bắn xa) — đúng thiết kế. Màu cam rõ trên mọi nền thử (Rừng, Mỏ, Đầm, Thành Cổ, Lâu Đài).
- Khiên giảm một nửa là cảm nhận chính của Hộ vệ, nhưng chỉ có tác dụng khi quay mặt chắn; ngoại lệ vòng/AoE (BUG-H-01).
- Mật độ quái (quái/ô): Rừng 10/625 = 0,016; Mỏ 36/1369 = 0,026 (cao nhất); Đầm 40/1849 = 0,022; Thành Cổ 49/3025 = 0,016; Lâu Đài 72/4489 = 0,016.
- Mục tiêu HUD luôn nói "chìa khóa hình lá" ở 5 vùng đã xem (Rừng, Mỏ, Đầm, Thành Cổ, Lâu Đài, kể cả Lâu Đài chủ đề nhật/nguyệt); xem BUG-H-03.

## Lịch sử
- v1.00 · 2026-12-13 · Helen (QT-1): bản đầu từ lượt P6A trên Chrome; 6 map + 5 phòng boss.
