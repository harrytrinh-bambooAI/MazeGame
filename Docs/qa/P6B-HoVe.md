# P6B · Test Hộ vệ qua log (không nhìn màn hình)
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

Phạm vi: nghề Hộ vệ (`guardian`) × 6 map (Làng, Rừng, Mỏ Pha Lê, Đầm Lầy, Thành Cổ, Lâu Đài) × 3 seed cố định `h1`, `h2`, `h3`; chạy bằng trace JSONL (`Docs/qa/TRACE.md`), kiểm `tools/trace-check.mjs`, phân tích bằng script python ngoài repo (`/tmp/helen_an/`, không commit); 12 nhóm TC chạy lại bằng vitest. Không Chrome, không dev server, không cổng mạng, không sửa mã nguồn/TC/US/AC.

## Tóm tắt
- **TC (190, 12 nhóm)**: Pass 98 · Fail 3 · Blocked 20 · UT 0 · TBD 69 (bảng theo nhóm ở 5.1). Vitest 31 tệp: 406/406 ca đạt.
- **Trace**: 52 tệp (18 tệp yêu cầu = 6 map × 3 seed + 34 tệp cấp đúng vùng/boss); trace-check 36 ĐẠT, 16 LỖI (15 lấn tường giả do ô cơ chế động, 1 đòn quá tầm 5,7 px).
- **Bug mới**: BUG-H-04 (trace-check báo giả), H-05 (đòn quá tầm 1/2 464), H-06 (trace cắt âm thầm), H-07 (AC lệch số đo báo trước/nghỉ). Chi tiết `Docs/qa/bugs/Helen.md` v1.01.
- **BUG-H-01**: xác nhận một phần (3 loại đòn rơi xuống chân hero không bao giờ được khiên đỡ; phần còn lại đỡ đúng ×0,5). **BUG-H-02**: số liệu xác nhận (trung vị 26 ô từ lối ra tới trạm), định nghĩa "cửa" chờ QC.

## 0. Điều kiện chạy (đọc trước)
- Thư mục chạy: `.claude/worktrees/agent-a4ea59b93e3462ebe`, nhánh `feat/test-api-log` (commit `c0ef31f`), `package.json` v0.3.0. Trace ra `trace-out/helen/` (gitignore): 52 tệp trace + `check/` (52 báo cáo trace-check) + `vitest-results.json`.
- **Runner `src/sim/trace.test.ts` cố định cấp hero/mê cung = 6 cho mọi map** (`heroLevel: 6, mazeLevel: 6`, không có biến môi trường đổi). Hộ vệ cấp 6 ở Đầm/Thành Cổ/Lâu Đài bị hạ liên tục (bot gục 21/25/13 lần trong 3 seed). Vì vậy tôi sinh thêm trace **cấp đúng vùng** bằng probe nằm ngoài mã nguồn (`trace-out/helen/probe4..6.test.ts`, cấu hình `vitest.helen.config.ts`, chỉ gọi `buildWorld` + `Bot` + `WorldTrace` như runner): tệp `lv/` (nhịp 2 tick; Rừng 6, Mỏ 11, Đầm 21, Thành Cổ 31, Lâu Đài 41), `lvc/` (nhịp 6 tick, Đầm/Thành Cổ/Lâu Đài, vì nhịp 2 chạm trần 400 000 dòng), `boss/` (5 boss ở cấp cuối vùng 10/20/30/40/50).
- Làng không có quái, không có seed ý nghĩa (id màn là `village`, không phải `gen:village:…`; `gen:village:h1` báo "Màn không tồn tại"): 3 trace chỉ khác hạt giống thế giới, dùng để kiểm hình học.
- Hộ vệ do bot `Bot` điều khiển (đánh liên tục, không chủ động quay mặt đỡ). Số đo "khoảng cách tâm" dùng tâm hình tròn, bán kính từ trace (hero 14 px).
- Nhịp ghi: 2 tick (33 ms) cho `gen_*` và `lv/`; 4 tick cho `boss/`; 6 tick cho `lvc/`. Số đo thời gian có độ phân giải ±1 nhịp.
- Giờ chạy: 15:42–16:15, máy dùng chung (load > 13) nên vitest 31 tệp chạy lâu.

## 1. Tệp trace và kết quả `trace-check` (18 tệp yêu cầu: 6 map × 3 seed)
Lệnh: `node tools/trace-check.mjs trace-out/helen/<tệp>.jsonl --max 5`. Báo cáo từng tệp: `trace-out/helen/check/<tên>.txt`.

| Map | Seed | Tệp | Dòng | Kết quả | Chi tiết |
|---|---|---|---|---|---|
| Làng | h1 | `village-guardian-h1.jsonl` | 3602 | ĐẠT | 4/4 luật 0 lỗi |
| Làng | h2 | `village-guardian-h2.jsonl` | 3602 | ĐẠT | 4/4 luật 0 lỗi |
| Làng | h3 | `village-guardian-h3.jsonl` | 3602 | ĐẠT | 4/4 luật 0 lỗi |
| Rừng | h1 | `gen_forest_h1-guardian-h1.jsonl` | 18487 | ĐẠT | 4/4 luật 0 lỗi |
| Rừng | h2 | `gen_forest_h2-guardian-h2.jsonl` | 14116 | ĐẠT | 4/4 luật 0 lỗi |
| Rừng | h3 | `gen_forest_h3-guardian-h3.jsonl` | 11671 | ĐẠT | 4/4 luật 0 lỗi |
| Mỏ Pha Lê | h1 | `gen_crystal_mine_h1-guardian-h1.jsonl` | 75465 | ĐẠT | 4/4 luật 0 lỗi |
| Mỏ Pha Lê | h2 | `gen_crystal_mine_h2-guardian-h2.jsonl` | 50787 | LỖI | lấn tường: 14 (ô cơ chế động `cdoor`, xem BUG-H-04) |
| Mỏ Pha Lê | h3 | `gen_crystal_mine_h3-guardian-h3.jsonl` | 98213 | LỖI | lấn tường: 82; đạn trong tường: 3 (ô cơ chế động `cdoor`, xem BUG-H-04) |
| Đầm Lầy | h1 | `gen_mist_swamp_h1-guardian-h1.jsonl` | 146534 | ĐẠT | 4/4 luật 0 lỗi |
| Đầm Lầy | h2 | `gen_mist_swamp_h2-guardian-h2.jsonl` | 145543 | ĐẠT | 4/4 luật 0 lỗi |
| Đầm Lầy | h3 | `gen_mist_swamp_h3-guardian-h3.jsonl` | 119713 | ĐẠT | 4/4 luật 0 lỗi |
| Thành Cổ | h1 | `gen_gear_citadel_h1-guardian-h1.jsonl` | 260876 | ĐẠT | 4/4 luật 0 lỗi |
| Thành Cổ | h2 | `gen_gear_citadel_h2-guardian-h2.jsonl` | 268294 | ĐẠT | 4/4 luật 0 lỗi |
| Thành Cổ | h3 | `gen_gear_citadel_h3-guardian-h3.jsonl` | 142264 | ĐẠT | 4/4 luật 0 lỗi |
| Lâu Đài | h1 | `gen_sun_moon_castle_h1-guardian-h1.jsonl` | 250435 | ĐẠT | 4/4 luật 0 lỗi |
| Lâu Đài | h2 | `gen_sun_moon_castle_h2-guardian-h2.jsonl` | 253512 | ĐẠT | 4/4 luật 0 lỗi |
| Lâu Đài | h3 | `gen_sun_moon_castle_h3-guardian-h3.jsonl` | 232015 | ĐẠT | 4/4 luật 0 lỗi |

Tổng 18 tệp: 16 ĐẠT, 2 LỖI (cả hai ở Mỏ: `h2` 14 lỗi, `h3` 82 lỗi lấn tường + 3 đạn trong tường), mã thoát 1; cả 2 là báo giả vì tâm hero/quái/đạn nằm trên ô cửa pha lê `cdoor` (đang mở nhưng bản đồ dump coi là tường), xem BUG-H-04. 0 lỗi "đòn quá tầm", 0 lỗi "báo trước quá ngắn" ở 18/18.

Tệp bổ sung (cùng lệnh trace-check): `lv/` 15 tệp: 7 ĐẠT (Rừng ×3, Thành Cổ ×3, Lâu Đài `h1`), 8 LỖI (Mỏ ×3, Đầm ×3, Lâu Đài `h2` = lấn tường giả; Lâu Đài `h3` = 1 "đòn quá tầm", BUG-H-05); `lvc/` 9 tệp: Thành Cổ ×3 ĐẠT, Đầm ×3 và Lâu Đài ×3 lấn tường giả (Lâu Đài `h3` thêm đòn quá tầm trùng BUG-H-05); `boss/` 5 tệp và `boss_*-hb1` 5 tệp: 10/10 ĐẠT. Tổng 52 tệp: 36 ĐẠT, 16 LỖI (15 lấn tường giả do ô cơ chế động, 1 tệp thêm đòn quá tầm).

## 2. Số đo theo map (3 seed `h1`, `h2`, `h3`, 7 200 tick, hero cấp 6)

### 2.1 Tổng quan, tầm đòn, hồi sinh, điểm an toàn

| Map | Tệp (dòng) | Đòn cận chiến đo | max(khoảng cách − tầm) px | Hero gục / hồi sinh tại trạm | BFS lối ra → trạm gần nhất (ô; h1/h2/h3) |
|---|---|---|---|---|---|
| Làng | 3 (10 806) | 0 | — | 0 gục · 0/0 hồi sinh đúng tại trạm | — |
| Rừng | 3 (44 274) | 94 | -0.7 | 0 gục · 0/0 hồi sinh đúng tại trạm | 20/5/26 |
| Mỏ Pha Lê | 3 (224 465) | 229 | -0.1 | 2 gục · 2/2 hồi sinh đúng tại trạm | 16/22/14 |
| Đầm Lầy | 3 (411 790) | 321 | -0.2 | 21 gục · 21/21 hồi sinh đúng tại trạm | 26/24/14 |
| Thành Cổ | 3 (671 434) | 473 | -0.2 | 25 gục · 25/25 hồi sinh đúng tại trạm | 46/24/42 |
| Lâu Đài | 3 (735 962) | 129 | -0.3 | 13 gục · 13/13 hồi sinh đúng tại trạm | 32/28/42 |

- **Tầm đòn** = khoảng cách tâm ≤ tầm + r: 1 246 đòn cận chiến của hero trong 18 tệp gen: 0 đòn vượt (`max(dist − reach)` ≤ −0,1 px); dựng lại khoảng cách từ vị trí mẫu khớp trường `dist` trong sự kiện (lệch tối đa 2,0 px). Thêm 1 218 đòn ở `lv/` (cấp đúng vùng): 1 đòn vượt 5,7 px (BUG-H-05).
- **Không lấn tường**: không có lỗi ngoài các ô cơ chế động (xem 1 và BUG-H-04).
- **Hồi sinh**: 61/61 lần hero gục hồi sinh đúng tại một trạm an toàn, và đó luôn là trạm đã bước vào gần nhất về thời gian (checkpoint), không phải trạm gần nhất theo đường đi (Đầm: 6/21 lần hai khái niệm khác nhau). Mã: `world.ts › checkSafe`.

### 2.2 Quái đuổi (khoảng cách tâm giảm)
Chỉ tính các mẫu quái ở trạng thái `move`, cách hero từ (r quái + r hero + 4 px) tới 5 ô, hero chưa gục; "giảm" = khoảng cách mẫu sau < mẫu trước.


| Map | Loại quái (vai) | Mẫu đo (lần) | % lần khoảng cách tâm giảm | Tốc độ lại gần TB (px/s) |
|---|---|---|---|---|
| Rừng | `leaf_beetle` (ranged) | 456 | 86% | 57 |
| Rừng | `leaf_pangolin` (shield) | 192 | 99% | 175 |
| Rừng | `moss_wolf` (melee) | 215 | 100% | 201 |
| Mỏ Pha Lê | `golem_dam` (melee) | 948 | 97% | 143 |
| Mỏ Pha Lê | `golem_khien` (shield) | 528 | 98% | 125 |
| Mỏ Pha Lê | `tinh_the` (ranged) | 1560 | 64% | 12 |
| Mỏ Pha Lê | `tru_cong_huong` (support) | 1176 | 74% | 33 |
| Đầm Lầy | `nam_bao_tu` (ranged) | 2463 | 45% | 1 |
| Đầm Lầy | `nam_dam` (shield) | 945 | 85% | 80 |
| Đầm Lầy | `nam_den` (support) | 121 | 78% | 26 |
| Đầm Lầy | `nam_lao` (melee) | 1447 | 92% | 115 |
| Thành Cổ | `linh_cot` (melee) | 1755 | 96% | 126 |
| Thành Cổ | `linh_khien` (shield) | 1552 | 94% | 132 |
| Thành Cổ | `phao_banh_rang` (ranged) | 1016 | 41% | 3 |
| Lâu Đài | `long_giap` (melee) | 722 | 89% | 87 |
| Lâu Đài | `long_khien` (shield) | 970 | 73% | 48 |
| Lâu Đài | `long_phun` (ranged) | 446 | 71% | 51 |

Kết luận: quái cận chiến/khiên đuổi ổn (đa số 85–100% mẫu giảm khoảng cách, 73% Rùa Long ở Lâu Đài do hay dừng báo trước). Quái đánh xa và quái hỗ trợ giữ khoảng cách nên tỉ lệ thấp là đúng thiết kế (Nấm Phun Bào Tử 45%, Pháo Bánh Răng 41%).

### 2.3 Báo trước → ra đòn (ms)
Đo từ lần đầu `attack:telegraph` tới `attack:active` liên tục. Chỉ các quái có chuyển trạng thái này trong trace; vùng cam của quái ném/đào/bay được kiểm bằng sự kiện `telegraph` (bảng 2.5).


| Map | Quái | Số lần báo trước → ra đòn | Đo (ms) min–max | Thiết kế (ms) | Kết quả |
|---|---|---|---|---|---|
| Rừng | `leaf_pangolin` | 6 | 700–767 | 700 | đạt (≥ thiết kế − 1 nhịp) |
| Rừng | `moss_wolf` | 32 | 600–633 | 600 | đạt (≥ thiết kế − 1 nhịp) |
| Mỏ Pha Lê | `golem_khien` | 34 | 700–800 | 700 | đạt (≥ thiết kế − 1 nhịp) |
| Đầm Lầy | `nam_dam` | 70 | 700–767 | 700 | đạt (≥ thiết kế − 1 nhịp) |
| Thành Cổ | `linh_cot` | 70 | 1100–1167 | 1100 | đạt (≥ thiết kế − 1 nhịp) |
| Thành Cổ | `linh_khien` | 148 | 700–800 | 700 | đạt (≥ thiết kế − 1 nhịp) |
| Thành Cổ | `phao_banh_rang` | 37 | 1000–1033 | 1000 | đạt (≥ thiết kế − 1 nhịp) |
| Lâu Đài | `long_khien` | 27 | 700–767 | 700 | đạt (≥ thiết kế − 1 nhịp) |
| Lâu Đài | `long_phun` | 17 | 1000–1000 | 1000 | đạt (≥ thiết kế − 1 nhịp) |

0 trường hợp ngắn hơn thiết kế (cộng nhịp 1 tick, 17 ms).

### 2.4 Sát thương nhận khi đỡ khiên (kiểm lại BUG-H-01)
Luật mã: `world.ts:1543` ×0,5 khi `hasShield && !attacking && facesToward(from, 120°)`.
- **Thử có kiểm soát** (hero đứng yên, không đánh, mỗi quái một sân thử, mặt quay vào / quay lưng, 1 500 tick, 216 đòn; `trace-out/helen/probe2.test.ts` → `probe2-out.json`): 12 trên 15 loại quái chiến đấu giảm đúng ×0,5 khi quay mặt và đủ 100% khi quay lưng; **3 loại không bao giờ giảm**: Nấm Phun Bào Tử, Nấm Lao Sương, Long Giáp Nhật Thực (đòn rơi xuống chân hero, `from` = vị trí hero → hướng không xác định).
- **Trên trace bot** (`probe.test.ts`, 1 046 đòn): mọi đòn đủ điều kiện (cầm khiên, không đánh, mặt trong cung 120°) đều giảm đúng; các đòn "không giảm" ở trace đều xảy ra lúc hero đang đánh/cast hoặc quay lưng. Các ca có `act` = `block` luôn nhận đúng nửa (boss cua 128 → 64, Long Phun 220 → 110, Lính Khiên 180 → 90).
- Kết luận: xem mục 4.

### 2.5 Sự kiện `telegraph` (vùng cam) theo loại quái, `ms` đặt trong sim
Mọi loại đều ≥ 600 ms: Sói 600 · Bọ Pháo Lá 600 · Tê Tê/Khiên/Rùa/Nấm Chiến Giáp 700 · Golem Đấm Thạch, Tinh Thể, Nấm Phun Bào Tử, Pháo Bánh Răng, Long Phun 1000 · Lính Máy 1100 · Nấm Lao Sương, Long Giáp 1200. Đối chiếu AC có 3 chỗ lệch (BUG-H-07).

### 2.6 Chìa khóa → cửa → ra cổng
Bot Hộ vệ ở cấp đúng vùng (`lv/`, `lvc/`; "tick" = tick trace; trần 18 000 tick = 5 phút).


| Map | Tệp | Cấp | Ticks | Chìa nhặt / có | Cửa mở / có | Ra cổng | Hero gục |
|---|---|---|---|---|---|---|---|
| crystal_mine | lv/crystal_mine-guardian-L11-h1 | 11 | 12656 | 2/2 | 2/2 | tick 12657 | 0 |
| crystal_mine | lv/crystal_mine-guardian-L11-h2 | 11 | 10488 | 2/2 | 2/2 | tick 10489 | 0 |
| crystal_mine | lv/crystal_mine-guardian-L11-h3 | 11 | 12202 | 2/2 | 2/2 | tick 12203 | 0 |
| forest | lv/forest-guardian-L6-h1 | 6 | 8010 | 2/2 | 2/2 | tick 8011 | 0 |
| forest | lv/forest-guardian-L6-h2 | 6 | 5612 | 2/2 | 2/2 | tick 5613 | 0 |
| forest | lv/forest-guardian-L6-h3 | 6 | 5364 | 2/2 | 2/2 | tick 5365 | 0 |
| gear_citadel | lvc/gear_citadel-guardian-L31-h1 | 31 | 18000 | 4/4 | 4/4 | chưa tới trong 18 000 tick | 0 |
| gear_citadel | lvc/gear_citadel-guardian-L31-h2 | 31 | 18000 | 4/4 | 4/4 | chưa tới trong 18 000 tick | 0 |
| gear_citadel | lvc/gear_citadel-guardian-L31-h3 | 31 | 18000 | 4/4 | 4/4 | chưa tới trong 18 000 tick | 0 |
| mist_swamp | lvc/mist_swamp-guardian-L21-h1 | 21 | 18000 | 3/3 | 3/3 | chưa tới trong 18 000 tick | 0 |
| mist_swamp | lvc/mist_swamp-guardian-L21-h2 | 21 | 15978 | 3/3 | 3/3 | tick 15983 | 0 |
| mist_swamp | lvc/mist_swamp-guardian-L21-h3 | 21 | 18000 | 3/3 | 3/3 | chưa tới trong 18 000 tick | 0 |
| sun_moon_castle | lvc/sun_moon_castle-guardian-L41-h1 | 41 | 18000 | 5/5 | 5/5 | chưa tới trong 18 000 tick | 0 |
| sun_moon_castle | lvc/sun_moon_castle-guardian-L41-h2 | 41 | 18000 | 3/5 | 3/5 | chưa tới trong 18 000 tick | 0 |
| sun_moon_castle | lvc/sun_moon_castle-guardian-L41-h3 | 41 | 18000 | 5/5 | 5/5 | chưa tới trong 18 000 tick | 0 |

- Chìa nhặt N/N và cửa mở N/N ở 14/15 lượt; 1 lượt (Lâu Đài `h2`) chỉ 3/5 trong 18 000 tick (bot chậm). Ra cổng ở 7/15 lượt (Rừng 3, Mỏ 3, Đầm `h2` ×1; Thành Cổ 0/3, Lâu Đài 0/3, Đầm 2/3 chưa tới trong 5 phút dù đủ chìa và cửa); không có bằng chứng lỗi game, nghi do cổng cơ chế/gương ánh sáng chưa được bot giải. Ghi TBD cho kết luận "ra cổng" ở 2 vùng sau.

### 2.7 Boss đổi pha (`bossHp`, sự kiện `bossPhase`), hero Hộ vệ ở cấp cuối vùng
Trace `boss/boss_<vùng>-guardian-L<cấp>-hb2.jsonl` (24 000 tick tối đa; bot thắng cả 5 boss, hero 0 lần gục).

| Boss | Ngưỡng cấu hình (`phases`) | Đổi pha đo được (tick: pha, máu boss/tối đa) | Thắng (tick kill) | Hero gục |
|---|---|---|---|---|
| Rừng (Gấu Rêu) | 0,5 | 2264: GĐ2, 2772/5580 = 49,7% | 6472 | 0 |
| Mỏ (Cua `crystal_crab`) | 0,5 | 12350: GĐ2, 2961/5980 = 49,5% | 14030 | 0 |
| Đầm (Nấm Khổng Lồ) | 0,65 · 0,3 | 2277: GĐ2, 14204/21915 = 64,8%; 5136: GĐ3, 6550/21915 = 29,9% | 8675 | 0 |
| Thành Cổ (Hiệp sĩ Cơ Khí `mech_knight`) | 0,65 · 0,3 | 4879: GĐ2, 12451/19305 = 64,5%; 6372: GĐ3, 5780/19305 = 29,9% | 8049 | 0 |
| Lâu Đài (Rồng `eclipse_dragon`) | 0,7 · 0,35 | 1874: GĐ2, 21124/30218 = 69,9%; 4585: GĐ3, 10520/30218 = 34,8% | 8665 | 0 |

Pha đổi đúng ngưỡng (dưới ngưỡng ≤ 1 đòn). Đổi pha ở máu đúng, trước/sau chuỗi `act` `…:p1` → `…:p2`/`p3` đồng bộ (`phase_change:pN`). Hook `bossHp(ratio)` của `__mca` chỉ có ở trình duyệt nên không dùng (cấm Chrome); không cần vì bot hạ boss tự nhiên. Boss cấp 6 (`boss_*-hb1`, runner mặc định) không đổi pha trong 12 000 tick (Mỏ/Đầm/Thành Cổ/Lâu Đài) vì hero quá yếu.

## 3. Công cụ trace: giới hạn tìm thấy
- Ô cơ chế động `cdoor`, `mrubble`, `bgap`, `lstair` được dump là tường/hố và không có sự kiện mở → `trace-check` báo giả lấn tường (BUG-H-04).
- Trace dừng ghi âm thầm ở 400 000 dòng (BUG-H-06).
- Runner cố định cấp 6; Làng cần `TRACE_LEVEL=village` (không phải `gen:village:…`). Đề xuất thêm `TRACE_LEVEL_HERO` để khỏi viết probe.

## 4. Kết luận BUG-H-01 và BUG-H-02
- **BUG-H-01 (khiên chỉ đỡ đòn trực diện, đòn vòng/AoE có giảm ×0,5 không): xác nhận MỘT PHẦN.** Đòn nện/húc/đạn từ quái đứng phía trước giảm đúng ×0,5 (12/15 loại; Golem Đấm Thạch, Nấm Chiến Giáp, Lính Khiên cũng đúng, nên 3 mục này của P6A coi là ghi nhận sai điều kiện, rút lại). Còn 3 loại có đòn rơi xuống chân hero (Nấm Phun Bào Tử, Nấm Lao Sương, Long Giáp) không bao giờ được đỡ: `enemyAttacks.ts:220, 258` truyền `from = e.target` (tâm vòng = chỗ hero) vào `damageHero` → `facesToward` tính hướng 0. Cần PO/BA chốt "đòn rơi xuống chân có được khiên đỡ không"; chi tiết ở `Docs/qa/bugs/Helen.md` (mục Cập nhật P6B). Độ tin cậy: cao (216 đòn kiểm soát, nguyên nhân thấy trong mã).
- **BUG-H-02 (điểm an toàn ngoài cửa): xác nhận số liệu, định nghĩa còn mở.** BFS từ ô lối ra tới trạm an toàn gần nhất (ô): Rừng 20/5/26, Mỏ 16/22/14, Đầm 26/24/14, Thành Cổ 46/24/42, Lâu Đài 32/28/42 (seed h1/h2/h3); chỉ 1/15 ≤ 5 ô, trung vị 26. Nếu "cửa" = lối ra thì không map nào có trạm ngay ngoài cửa (đòi QC chốt định nghĩa "cửa phòng boss").

## 5. Kết quả 12 nhóm TC
Quy ước: `Pass`/`Fail` chỉ khi đã chạy; `Blocked` = cần Chrome + dev server (cấm ở P6B) hoặc phần e2e còn lại; `TBD` ghi PIC và lý do (Thủ công cần người; Thiếu = chưa có test). Lệnh: `cat /tmp/helen_files.txt | xargs npx vitest run --reporter=json --outputFile=trace-out/helen/vitest-results.json` (31 tệp vitest được 12 nhóm trỏ tới) rồi đối chiếu tên ca; `trace` = đo bằng trace ở mục 2.

| Mã TC | Cách chạy (test/trace) | Kết quả | Bằng chứng (lệnh, tệp trace:dòng, số đo) |
|---|---|---|---|
| TC-CORE-01-1 | unit (vitest) + trace | Pass | vitest 1/1 ca đạt (sim.test.ts). Trace: 0 lấn tường của hero/quái ngoài ô cơ chế động ở 18 tệp gen_* + Rừng/Thành Cổ/Làng cấp đúng vùng (trace-check lấn tường = 0); các báo lỗi còn lại đều là ô cdoor/mrubble/bgap/lstair (BUG-H-04) |
| TC-CORE-02-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (sim.test.ts) |
| TC-CORE-03-1 | unit (vitest) + trace | Pass | vitest 2/2 ca đạt (sim.test.ts). Trace: Sói `moss_wolf` báo trước 600–633 ms (32 lần, Rừng h1..h3), thiết kế 600 |
| TC-CORE-03-2 | unit (vitest) + trace | Pass | vitest 2/2 ca đạt (enemyAttacks.test.ts, sim.test.ts). Trace: mọi báo trước quái vùng 2–5 ≥ thiết kế − 1 nhịp (xem bảng báo trước); sự kiện `telegraph` ms ≥ 700 cho 16 loại |
| TC-CORE-05-1 | unit (vitest) + trace | Pass | vitest 1/1 ca đạt (sim.test.ts). Trace: 61/61 lần hồi sinh nằm đúng tại trạm an toàn đã bước vào gần nhất (về thời gian) |
| TC-CORE-06-1 | unit đạt + e2e chưa chạy + trace | Blocked | vitest 1/1 ca đạt (sim.test.ts); phần e2e (core.spec.ts) cần Chrome + dev server, cấm ở P6B. Cần: Helen chạy lượt Playwright. Trace: chìa nhặt N/N, cửa mở N/N ở 14/15 lượt cấp đúng vùng (xem bảng chìa → cửa → cổng); ra cổng 7/15 lượt cấp đúng vùng |
| TC-CORE-08-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): base.spec.ts, core.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-CORE-09-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): core.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-CORE-09-2 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): mobile_shell.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-CORE-10-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (bot.test.ts) |
| TC-CORE-10-2 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): core.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-CORE-11-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): core.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-CORE-11-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-CORE-12-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): core.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-CORE-13-1 | unit đạt + e2e chưa chạy | Blocked | vitest 1/1 ca đạt (coach.test.ts); phần e2e (core.spec.ts) cần Chrome + dev server, cấm ở P6B. Cần: Helen chạy lượt Playwright |
| TC-CORE-13-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (coach.test.ts) |
| TC-MAZE-01-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (generate.test.ts) |
| TC-MAZE-01-2 | unit (vitest) | Pass | vitest 5/5 ca đạt (generate.test.ts) |
| TC-MAZE-02-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (sim.test.ts) |
| TC-MAZE-02-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (sim.test.ts) |
| TC-MAZE-03-1 | unit (vitest) | Pass | vitest 5/5 ca đạt (generate.test.ts) |
| TC-MAZE-04-1 | unit (vitest) | Pass | vitest 5/5 ca đạt (generate.test.ts) |
| TC-MAZE-08-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): core.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-MAZE-08-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (generate.test.ts) |
| TC-VIS-01-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (vision.test.ts) |
| TC-VIS-01-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (vision.test.ts) |
| TC-VIS-02-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (safeNight.test.ts, vision.test.ts) |
| TC-VIS-02-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-VIS-03-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (sim.test.ts, vision.test.ts) |
| TC-VIS-03-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (vision.test.ts) |
| TC-VIS-04-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): vision_visual.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-VIS-04-2 | unit đạt + e2e chưa chạy | Blocked | vitest 1/1 ca đạt (safeNight.test.ts); phần e2e (vision_visual.spec.ts) cần Chrome + dev server, cấm ở P6B. Cần: Helen chạy lượt Playwright |
| TC-LOOT-01-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (loot.test.ts) |
| TC-LOOT-01-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (loot.test.ts) |
| TC-LOOT-02-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (economy.test.ts, rewards.test.ts) |
| TC-LOOT-03-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (economy.test.ts, rewards.test.ts) |
| TC-LOOT-04-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.property.test.ts) |
| TC-LOOT-06-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-LOOT-06-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-BAG-01-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (bagAndMigration.test.ts) |
| TC-BAG-01-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-BAG-03-1 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-BAG-03-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (icons.test.ts) |
| TC-BAG-04-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (items.test.ts) |
| TC-BAG-04-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (items.test.ts) |
| TC-BAG-04-3 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): base.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-BAG-05-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (items.test.ts) |
| TC-BAG-05-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (items.test.ts) |
| TC-BAG-06-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): mobile_shell.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-SELL-01-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (autosell.test.ts, economy.test.ts) |
| TC-SELL-02-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (autosell.test.ts) |
| TC-SELL-03-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (autosell.test.ts, economy.test.ts) |
| TC-SELL-04-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (autosell.test.ts) |
| TC-SELL-04-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-SELL-05-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (economy.test.ts) |
| TC-SELL-06-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (autosell.test.ts) |
| TC-SHOP-01-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (shop.test.ts, economy.test.ts) |
| TC-SHOP-02-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (LocalGameService.test.ts, economy.test.ts) |
| TC-SHOP-03-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-SHOP-03-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-SHOP-03-3 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): base.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-SHOP-04-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-SHOP-05-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (shop.test.ts) |
| TC-SHOP-06-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (items.test.ts, economy.test.ts) |
| TC-SHOP-07-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (shop.test.ts) |
| TC-SHOP-08-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (shop.test.ts) |
| TC-SHOP-09-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): base.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-SHOP-09-2 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): touch.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-CRAFT-01-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-CRAFT-02-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-CRAFT-03-1 | unit (vitest) | Pass | vitest 3/3 ca đạt (economy.test.ts, rewards.test.ts) |
| TC-CRAFT-04-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (economy.test.ts) |
| TC-CRAFT-05-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (craftRegions.test.ts) |
| TC-CRAFT-05-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (craftRegions.test.ts) |
| TC-CRAFT-06-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (LocalGameService.test.ts, economy.test.ts) |
| TC-CRAFT-07-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): base.spec.ts, mobile_shell.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-BOSS-01-1 | unit (vitest) + trace | Pass | vitest 5/5 ca đạt (boss.test.ts). Trace boss Rừng cấp 10: đổi pha p1 → p2 ở tick 2264, `bossHp` 2772/5580 = 49,7% |
| TC-BOSS-01-2 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): core.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-BOSS-02-1 | unit (vitest) + trace | Pass | vitest 1/1 ca đạt (boss.test.ts). Trace boss 5 vùng cấp cuối vùng: 315 sự kiện `telegraph`, nhỏ nhất 800 ms (Gấu Rêu slam 800–867), 0 sự kiện < 800 ms |
| TC-BOSS-03-1 | unit (vitest) + trace | Pass | vitest 1/1 ca đạt (boss.test.ts). Trace: không đo (cần hero gục giữa trận; bot không gục) |
| TC-BOSS-04-1 | unit (vitest) + trace | Pass | vitest 1/1 ca đạt (boss.test.ts). Trace boss Rừng: `kill` boss tick 6472 rồi `exit` tick 6569 (lối thoát mở sau hạ boss) |
| TC-BOSS-05-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (boss.test.ts) |
| TC-BOSS-06-1 | unit đạt + e2e chưa chạy | Blocked | vitest 1/1 ca đạt (rewards.test.ts); phần e2e (core.spec.ts) cần Chrome + dev server, cấm ở P6B. Cần: Helen chạy lượt Playwright |
| TC-JRN-01-1 | e2e (Playwright) | Blocked | Cần Chrome + dev server (cấm ở P6B): core.spec.ts, m3.spec.ts. Cần: Helen chạy lượt Playwright |
| TC-JRN-01-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-JRN-03-1 | unit (vitest) + trace | Pass | vitest 2/2 ca đạt (safeNight.test.ts). Trace: hồi sinh tại trạm 61/61 |
| TC-JRN-03-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (safeNight.test.ts) |
| TC-M4MINE-01-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss). PIC Helen sau khi có test |
| TC-M4MINE-01-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/vision_visual.spec.ts › ${region}: phòng / hành lang / góc tường × 4 pha). PIC Helen sau khi có test |
| TC-M4MINE-02-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (crystal.test.ts) |
| TC-M4MINE-02-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/crystal.test.ts › bot giẫm công tắc → cửa mở → hết mê cung; lưu/khôi phục giữ trạng thái cửa). PIC Helen sau khi có test |
| TC-M4MINE-02-3 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/crystal.test.ts › bot giẫm công tắc → cửa mở → hết mê cung; lưu/khôi phục giữ trạng thái cửa). PIC Helen sau khi có test |
| TC-M4MINE-03-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (minecart.test.ts) |
| TC-M4MINE-03-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (minecart.test.ts) |
| TC-M4MINE-03-3 | unit (vitest) | Pass | vitest 1/1 ca đạt (minecart.test.ts) |
| TC-M4MINE-03-4 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/minecart.test.ts › nhánh cụt → xe dừng, nút đặt lại đưa xe về; nhánh thẳng → phá đá; ngồi lên xe thì đi cùng). PIC Helen sau khi có test |
| TC-M4MINE-04-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (minecart.test.ts) |
| TC-M4MINE-04-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/minecart.test.ts › quái đứng trên ray bị xe chạy qua → choáng 2 s). PIC Helen sau khi có test |
| TC-M4MINE-05-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (hazard.test.ts) |
| TC-M4MINE-05-2 | unit (vitest) | Pass | vitest 4/4 ca đạt (hazard.test.ts) |
| TC-M4MINE-05-3 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu). PIC Helen sau khi có test |
| TC-M4MINE-06-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏng) — đêm, đèn tr). PIC Helen sau khi có test |
| TC-M4MINE-06-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-M4MINE-06-3 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏng) — đêm, đèn tr). PIC Helen sau khi có test |
| TC-M4MINE-07-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss). PIC Helen sau khi có test |
| TC-M4MINE-07-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-M4MINE-08-1 | unit (vitest) | Pass | vitest 9/9 ca đạt (enemyAttacks.test.ts) |
| TC-M4MINE-08-2 | trace | Pass | Golem Đấm Thạch `golem_dam` nghỉ sau cú đập 1000 ms (13 chu kỳ đầy đủ, `trace-out/helen/gen_crystal_mine_h1..h3-guardian-*.jsonl`, act `recover`); sát thương hero chém lên nó lúc nghỉ 28–31, các trạng thái khác 27–33 (tính bình thường, n=10) |
| TC-M4MINE-09-1 | trace | Fail | Tinh Thể `tinh_the`: mỗi lần chiếu 3 đường ngắm (3 sự kiện `telegraph` shape=lane cùng tick, 21 lần ở `gen_crystal_mine_h3-guardian-h3.jsonl`, ví dụ t=224 e31; tổng 107 lần chiếu = 321 sự kiện trong 6 tệp Mỏ) nhưng `ms`=1000, AC đòi 0,6 s ±0,05; code có sàn `MIN_TELEGRAPH_MS` 0,9 s (TC-CORE-03-2). Xung đột AC ↔ quy tắc chung → BUG-H-07 |
| TC-M4MINE-09-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên thì trúng). PIC Helen sau khi có test |
| TC-M4MINE-10-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (heroGear.test.ts) |
| TC-M4MINE-10-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (heroGear.test.ts) |
| TC-M4MINE-10-3 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/heroGear.test.ts › Golem Khiên: đạn trúng mặt trước bật lệch sang bên, vô hại; đánh từ sau vẫn trúng). PIC Helen sau khi có test |
| TC-M4MINE-11-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (enemyAttacks.test.ts) |
| TC-M4MINE-11-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (enemyAttacks.test.ts) |
| TC-M4MINE-12-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › tinh anh biến hình ở 50% máu (bất tử lúc biến hình), sau đó ra đòn dày hơn). PIC Helen sau khi có test |
| TC-M4MINE-12-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › tinh anh biến hình ở 50% máu (bất tử lúc biến hình), sau đó ra đòn dày hơn). PIC Helen sau khi có test |
| TC-M4MINE-13-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4MINE-13-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/regionBosses.test.ts › phòng hợp lệ, có boss của vùng). PIC Helen sau khi có test |
| TC-M4MINE-14-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (regionBosses.test.ts) |
| TC-M4MINE-14-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-M4MINE-15-1 | unit (vitest) | Pass | vitest 12/12 ca đạt (regionBosses.test.ts) |
| TC-M4MINE-15-2 | unit (vitest) | Pass | vitest 3/3 ca đạt (crab.test.ts) |
| TC-M4MINE-15-3 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-M4MINE-16-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (crab.test.ts) |
| TC-M4MINE-16-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (crab.test.ts) |
| TC-M4MINE-16-3 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/crab.test.ts › tia làm cột nứt, vỡ sau 3 lần; đứng công tắc 2 s dựng lại). PIC Helen sau khi có test |
| TC-M4MINE-17-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (crab.test.ts) |
| TC-M4MINE-17-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (crab.test.ts) |
| TC-M4MINE-18-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/boss.test.ts › lối thoát khóa tới khi thanh tẩy boss). PIC Helen sau khi có test |
| TC-M4MINE-18-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4MINE-19-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4MINE-19-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4MINE-19-3 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4MINE-20-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (mechStages.test.ts) |
| TC-M4MINE-20-2 | unit (vitest) | Pass | vitest 2/2 ca đạt (mechStages.test.ts) |
| TC-M4MINE-21-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/minecart.test.ts › bot gạt bộ ghi, đẩy xe, phá đá). PIC Helen sau khi có test |
| TC-M4MINE-21-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/minecart.test.ts › bot gạt bộ ghi, đẩy xe, phá đá). PIC Helen sau khi có test |
| TC-M4MINE-22-1 | unit (vitest) | Pass | vitest 48/48 ca đạt (story.test.ts) |
| TC-M4MINE-22-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/story.test.ts › vùng sau · %s · %s). PIC Helen sau khi có test |
| TC-M4MINE-23-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4MINE-23-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4SWAMP-01-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/regions.spec.ts › REGION · ${region}: mê cung + cơ chế + boss). PIC Helen sau khi có test |
| TC-M4SWAMP-01-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/vision_visual.spec.ts › ${region}: phòng / hành lang / góc tường × 4 pha). PIC Helen sau khi có test |
| TC-M4SWAMP-02-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (mist.test.ts) |
| TC-M4SWAMP-02-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (mist.test.ts) |
| TC-M4SWAMP-03-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (mist.test.ts, mushroom.test.ts) |
| TC-M4SWAMP-03-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (vision.test.ts) |
| TC-M4SWAMP-04-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/mist.test.ts › bùn làm chậm, sương thu tầm nhìn khi đứng trong). PIC Helen sau khi có test |
| TC-M4SWAMP-04-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/mist.test.ts › mê cung hợp lệ và có bùn/sương). PIC Helen sau khi có test |
| TC-M4SWAMP-05-1 | unit (vitest) | Pass | vitest 2/2 ca đạt (bridge.test.ts) |
| TC-M4SWAMP-05-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/bridge.test.ts › bot nhặt bộ phận, sửa cầu, mở rương sau cầu). PIC Helen sau khi có test |
| TC-M4SWAMP-06-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (hazard.test.ts) |
| TC-M4SWAMP-06-2 | unit (vitest) | Pass | vitest 4/4 ca đạt (hazard.test.ts) |
| TC-M4SWAMP-07-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4SWAMP-07-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4SWAMP-08-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: tests/e2e/vision_visual.spec.ts › quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏng) — đêm, đèn tr). PIC Helen sau khi có test |
| TC-M4SWAMP-08-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-M4SWAMP-08-3 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4SWAMP-09-1 | trace | Fail | Quái "Nấm Búa Thép" = `nam_lao` (theo ghi chú TC): sự kiện `telegraph` shape=circle ms=1200 (293 sự kiện trong 9 tệp Đầm, ví dụ `gen_mist_swamp_h1-guardian-h1.jsonl` t=140), AC đòi 0,8 s; vùng là hình tròn bán kính 1,2 ô (không phải ô 2×2). Chưa chắc ánh xạ tên đúng → BUG-H-07 |
| TC-M4SWAMP-09-2 | trace | Fail | `nam_lao` nghỉ (act `recover`) 2000 ms (22 chu kỳ ở 3 tệp `gen_mist_swamp_h1..h3-guardian-*.jsonl`), AC đòi búa cắm đất 1,0 s; chém lúc nghỉ gây 23–28 như bình thường. Cùng ghi chú ánh xạ tên → BUG-H-07 |
| TC-M4SWAMP-10-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên thì trúng). PIC Helen sau khi có test |
| TC-M4SWAMP-10-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên thì trúng). PIC Helen sau khi có test |
| TC-M4SWAMP-11-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/heroGear.test.ts › Golem Khiên: đạn trúng mặt trước bật lệch sang bên, vô hại; đánh từ sau vẫn trúng). PIC Helen sau khi có test |
| TC-M4SWAMP-11-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/heroGear.test.ts › Golem Khiên: đạn trúng mặt trước bật lệch sang bên, vô hại; đánh từ sau vẫn trúng). PIC Helen sau khi có test |
| TC-M4SWAMP-12-1 | unit (vitest) | Pass | vitest 1/1 ca đạt (enemyAttacks.test.ts) |
| TC-M4SWAMP-12-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › Nấm Đèn hồi máu đồng đội trong vòng; quái hỗ trợ không gây sát thương). PIC Helen sau khi có test |
| TC-M4SWAMP-13-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › chui đất / bay lên: không trúng đòn lúc ẩn, trồi lên đúng vòng cam). PIC Helen sau khi có test |
| TC-M4SWAMP-13-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/enemyAttacks.test.ts › chui đất / bay lên: không trúng đòn lúc ẩn, trồi lên đúng vòng cam). PIC Helen sau khi có test |
| TC-M4SWAMP-14-1 | unit (vitest) | Pass | vitest 4/4 ca đạt (regionBosses.test.ts) |
| TC-M4SWAMP-14-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |
| TC-M4SWAMP-15-1 | unit (vitest) | Pass | vitest 15/15 ca đạt (mushroom.test.ts, regionBosses.test.ts) |
| TC-M4SWAMP-15-2 | unit (vitest) | Pass | vitest 1/1 ca đạt (mushroom.test.ts) |
| TC-M4SWAMP-16-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/mushroom.test.ts › thắp 3 đèn, nối 2 cầu rồi thắng). PIC Helen sau khi có test |
| TC-M4SWAMP-16-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/mushroom.test.ts › thắp 3 đèn, nối 2 cầu rồi thắng). PIC Helen sau khi có test |
| TC-M4SWAMP-17-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/mushroom.test.ts › thắp 3 đèn, nối 2 cầu rồi thắng). PIC Helen sau khi có test |
| TC-M4SWAMP-17-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/mushroom.test.ts › thắp 3 đèn, nối 2 cầu rồi thắng). PIC Helen sau khi có test |
| TC-M4SWAMP-18-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/boss.test.ts › lối thoát khóa tới khi thanh tẩy boss). PIC Helen sau khi có test |
| TC-M4SWAMP-18-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4SWAMP-19-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4SWAMP-19-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4SWAMP-20-1 | unit (vitest) | Pass | vitest 16/16 ca đạt (bridge.test.ts, quests.test.ts) |
| TC-M4SWAMP-21-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4SWAMP-21-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4SWAMP-22-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4SWAMP-22-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/quests.test.ts › bot hoàn thành %s (%s) rồi thoát). PIC Helen sau khi có test |
| TC-M4SWAMP-23-1 | unit (vitest) | Pass | vitest 48/48 ca đạt (story.test.ts) |
| TC-M4SWAMP-23-2 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: src/sim/story.test.ts › vùng sau · %s · %s). PIC Helen sau khi có test |
| TC-M4SWAMP-24-1 | chưa có test | TBD | Chưa có test tự động để chạy; QC/Dev viết test (mở rộng gần nhất: —). PIC Helen sau khi có test |
| TC-M4SWAMP-24-2 | thủ công (người chơi/máy thật) | TBD | Cần: Harry hoặc người chơi thật (bé 5–10 tuổi / thiết bị); không chạy qua log. PIC Helen khi có thiết bị |

### 5.1 Số TC theo kết quả

| Nhóm | Pass | Fail | Blocked | UT | TBD | Tổng |
|---|---|---|---|---|---|---|
| CORE | 7 | 0 | 8 | 0 | 1 | 16 |
| MAZE | 7 | 0 | 1 | 0 | 0 | 8 |
| VIS | 5 | 0 | 2 | 0 | 1 | 8 |
| LOOT | 6 | 0 | 0 | 0 | 1 | 7 |
| BAG | 7 | 0 | 2 | 0 | 1 | 10 |
| SELL | 7 | 0 | 0 | 0 | 0 | 7 |
| SHOP | 9 | 0 | 3 | 0 | 0 | 12 |
| CRAFT | 7 | 0 | 1 | 0 | 0 | 8 |
| BOSS | 5 | 0 | 2 | 0 | 0 | 7 |
| JRN | 2 | 0 | 1 | 0 | 1 | 4 |
| M4MINE | 23 | 1 | 0 | 0 | 31 | 55 |
| M4SWAMP | 13 | 2 | 0 | 0 | 33 | 48 |
| **Tổng** | **98** | **3** | **20** | **0** | **69** | **190** |

## 6. Giả định (độ tin cậy)
- `Pass` ở Loại Tự động nghĩa là mọi ca vitest TC trỏ tới đều đạt (406/406 ca trong 31 tệp, 120 suite, 0 fail, 0 skip); tôi chưa đọc assertion từng ca có phủ đúng "Kết quả mong đợi" hay không (như ghi ở P3b). Độ tin cậy: trung bình; Tester/QC soát mẫu.
- Khớp tên ca: tên trong cột "Test tự động" có chỗ bị cắt ngắn → khớp theo chuỗi con (≥ 12 ký tự) hoặc mẫu `${...}`/`%s`. Không ca nào bị coi là Pass khi thiếu ca khớp (thiếu → TBD).
- Ca có phần e2e (Playwright) ghi `Blocked` dù phần unit đạt, vì cần Chrome + dev server (cấm ở P6B); bằng chứng unit vẫn ghi ở cột 4. Khi chạy lượt Playwright thì đổi sang Pass/Fail.
- 4 TC Loại Thiếu được đo bằng trace (TC-M4MINE-08-2, 09-1, TC-M4SWAMP-09-1, 09-2): kết quả theo con số đo, nhưng ánh xạ tên quái AC ↔ code (Nấm Búa Thép = Nấm Lao Sương, Tinh Thể = `tinh_the`) lấy từ ghi chú TC, chưa được QC xác nhận. Độ tin cậy: trung bình.
- Bot Hộ vệ không đại diện người chơi (đánh liên tục, không né/chắn chủ ý): số "sát thương nhận" và "đuổi" chỉ phản ánh luật mô phỏng, không phản ánh độ khó với người.
- Trần 400 000 dòng của trace làm mất nửa sau một số trace nhịp 2 (đã sinh lại `lvc/` nhịp 6 để lấy chuỗi chìa/cửa/cổng).
- TBD còn lại: 61 TC Loại Thiếu (chưa có test; PIC Helen sau khi QC/Dev bổ sung) trừ 4 TC đo bằng trace ở trên, và 12 TC Thủ công (cần người chơi thật/thiết bị/âm thanh; PIC Helen khi có thiết bị hoặc Harry/ khách thử).

## 7. Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu P6B: 52 trace + trace-check, số đo theo map, kết luận BUG-H-01/H-02, 190 TC của 12 nhóm | Helen (QT-1) |

