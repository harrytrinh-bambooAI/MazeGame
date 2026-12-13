# P6D · gỡ TBD "trace thiếu dữ liệu" bằng công cụ trace mới (F2)
Phiên bản: v1.01 · 2026-12-13 · Tiara (QT-3)

Code: nhánh `feat/test-api-log-f2` (`.claude/worktrees/agent-a99f376fdd235337a`), `Docs/qa/TRACE.md` v1.01. Trace sinh bằng runner `TRACE_RUN=1 npx vitest run --root <worktree> src/sim/trace -t RUNNER` (Pháp sư, cấp như P6B: Mỏ 16, Đầm 24, Thành Cổ 33, Lâu Đài 43; ghi mỗi 2 tick; boss có `TRACE_GOD=1`), tệp ở `trace-out/tiara-p6d/w/trace-out/`. Chạy tuần tự, không Chrome, không git, không sửa code/TC. Script phân tích ngoài repo: `/tmp/tiara-p6d/{an,boss}.py`.

## 1. Kết quả kiểm lại kết luận cũ
- **Nổ lan 12 ca không trúng (T-06)**: chạy lại 10 tệp Pháp sư (Mỏ ×3, Đầm ×2, Thành Cổ ×2, Lâu Đài ×3): **160 vụ nổ, 164 quái nằm hẳn trong bán kính, 154 bị `dmg`, 10 không bị, 10/10 giải thích được bằng dữ liệu mới, 0 ca không rõ**: 5 có sự kiện `blocked` (3 `mirror` Rồng Khiên `long_khien`, 1 `glance` Golem Khiên Mỏ p6b3 tick 2981 e12, 1 `shield` Lính Khiên Thành Cổ p6b2 tick 5263 e18) và 5 quái `targetable:false` đang `attack:telegraph` (Giáp Rồng `long_giap` bổ nhào, Lâu Đài p6b1 ×3, p6b2 ×1, p6b3 ×1). Khớp luật `explode`; kết luận cũ (khiên + bổ nhào/chui đất) đúng, nay có bằng chứng từng ca. (Chui đất `nam_lao` không gặp lại trong 10 tệp này.)
- **T-05/A-07/H-04 (báo giả lấn tường)**: tất cả tệp có ô động nay ĐẠT: Mỏ p6b1/p6b2/p6b3 L16 (cũ 3/3 LỖI); thêm các ca cũ của Helen chạy lại: Mỏ h1/h2 L11, Đầm h3 L21 (cũ 533 lỗi `bgap`), Lâu Đài h2 L41 (cũ LỖI `lstair`), Thành Cổ/Đầm/Lâu Đài Pháp sư: 0 lấn tường, 0 đạn trong tường. Trace có `tileChange` (Mỏ 4–8, Đầm 1–8, Thành Cổ 1605–2009 do tường bánh răng, Lâu Đài 91–157) và `layers` (Lâu Đài 3).
- **A-06/H-03 (chữ chìa theo vùng)**: `objective` có trong `map` và sự kiện (4–9 lần mỗi màn). Văn bản "Tìm chìa khóa hình lá mở cổng · còn N cửa · có N chìa" giống nhau ở Mỏ, Đầm, Thành Cổ, Lâu Đài (`World.mainObjective`, `world.ts:2310`): **xác nhận bằng log**, chủ ý thiết kế do PO/Designer quyết. `keyKind` chỉ có ở hook trình duyệt → Blocked cần Chrome (TRACE.md ghi mọi vùng dùng chung hình `key`).
- **A-04/T-04 (mật độ kim cương Lâu Đài)**: `decor` chỉ có ở hook trình duyệt (`testHooks.ts:257`), không có trong trace sim. **Blocked · cần Chrome** (PIC Helen/Tiara khi có lượt Chrome); không mở Chrome ở P6D. Giữ kết luận P6A.
- **H-05 (1 đòn quá tầm 5,7 px)**: **tái hiện y hệt** (Lâu Đài `gen:sun_moon_castle:h3` Hộ vệ L41): tick 6548 `h0→e45` `dist 95,7 > reach 90`; hero đang lùi 75,6 px/s (windup từ tick 6544), tâm hero–quái lúc đó 94,4 px. Nay có `kind:melee` nhưng không có `attackId` hero; có thể do kiểm tầm trước khi cập nhật vị trí (1 trên 120 đòn). Chưa sửa: vẫn là BUG-H-05 (nhỏ, cần Dev xác nhận).
- **Đòn boss (attackId)**: boss nay có tên đòn trong `telegraph`: Cua `sweep/clamp/rain/beam`, Hiệp Sĩ Máy `sweep/slam/steam/spin`, Rồng `breath/dive/orbs/ebeam` (Quật Đuôi không xuất hiện khi bé bất tử đứng yên). Ngưỡng pha khớp AC: Hiệp Sĩ 64,6% / 29,6% (AC 65/30), Rồng 69,8% / 34,9% (AC 70/35).


## 2. Trace-check từng tệp mới
Lệnh: `node tools/trace-check.mjs trace-out/tiara-p6d/<tệp>` (tệp nằm ở `.claude/worktrees/agent-a99f376fdd235337a/trace-out/tiara-p6d/`).

| Tệp | trace-check | Chi tiết |
|---|---|---|
| `boss_crystal_mine-mage-d1-L20-god.jsonl` | ĐẠT | 0 lỗi |
| `boss_gear_citadel-mage-d1-L33-god.jsonl` | ĐẠT | 0 lỗi |
| `boss_sun_moon_castle-mage-d1-L50-god.jsonl` | ĐẠT | 0 lỗi |
| `boss_sun_moon_castle_d_very_hard-mage-dvh-L50-god.jsonl` | ĐẠT | 0 lỗi |
| `gen_crystal_mine_h1-guardian-h1-L11.jsonl` | ĐẠT | 0 lỗi |
| `gen_crystal_mine_h2-guardian-h2-L11.jsonl` | ĐẠT | 0 lỗi |
| `gen_crystal_mine_p6b1-mage-p6b1-L16.jsonl` | ĐẠT | 0 lỗi |
| `gen_crystal_mine_p6b2-mage-p6b2-L16.jsonl` | ĐẠT | 0 lỗi |
| `gen_crystal_mine_p6b3-mage-p6b3-L16.jsonl` | ĐẠT | 0 lỗi |
| `gen_gear_citadel_p6b1-mage-p6b1-L33.jsonl` | ĐẠT | 0 lỗi |
| `gen_gear_citadel_p6b2-mage-p6b2-L33.jsonl` | ĐẠT | 0 lỗi |
| `gen_mist_swamp_h3-guardian-h3-L21.jsonl` | ĐẠT | 0 lỗi |
| `gen_mist_swamp_p6b1-mage-p6b1-L24.jsonl` | ĐẠT | 0 lỗi |
| `gen_mist_swamp_p6b2-mage-p6b2-L24.jsonl` | ĐẠT | 0 lỗi |
| `gen_sun_moon_castle_h2-guardian-h2-L41.jsonl` | ĐẠT | 0 lỗi |
| `gen_sun_moon_castle_h3-guardian-h3-L41.jsonl` | LỖI | đòn quá tầm 1 (t6548, H-05) |
| `gen_sun_moon_castle_p6b1-mage-p6b1-L43.jsonl` | ĐẠT | 0 lỗi |
| `gen_sun_moon_castle_p6b2-mage-p6b2-L43.jsonl` | ĐẠT | 0 lỗi |
| `gen_sun_moon_castle_p6b3-mage-p6b3-L43.jsonl` | ĐẠT | 0 lỗi |

**Tổng 19 tệp: 18 ĐẠT, 1 LỖI** (lỗi thật duy nhất = BUG-H-05, không phải báo giả; cũ: 15–16 LỖI giả do ô động). Không tệp nào bị cắt (`truncated`: mã thoát 2 = 0 lần).


## 3. Bảng TC/bug (cột: Mã TC/bug | Tệp kết quả cũ | Cách đo | Kết quả mới | Bằng chứng)
### 3.1 Bug/kết luận cũ
| Mã | Tệp kết quả cũ | Cách đo | Kết quả mới | Bằng chứng (tệp trace:dòng/tick, số đo) |
|---|---|---|---|---|
| BUG-T-06 (12/216 ca nổ không trúng) | P6B-PhapSu.md §3 | blast check + `blocked` + `targetable` | **Giải thích hết**: 10/10 ca (5 `blocked`: mirror 3, glance 1, shield 1; 5 `targetable:false`) | `gen_crystal_mine_p6b3-mage-p6b3-L16.jsonl` tick 2981 e12 glance; `gen_gear_citadel_p6b2-mage-p6b2-L33.jsonl` tick 5263 e18 shield; `gen_sun_moon_castle_p6b1-mage-p6b1-L43.jsonl` tick 2896 e52 mirror, e54/6644 e41/8989 e40 `targetable:false`; `…p6b2-L43` tick 10072 e12; `…p6b3-L43` tick 4185 e81 |
| BUG-T-06 (tên đòn boss, TC-M4MINE-15-1) | P6B-PhapSu.md BUG-T-06 | `telegraph.attackId` | Có tên đòn: Kẹp Đập tách được (`clamp` 900 ms ×5) | `boss_crystal_mine-mage-d1-L20-god.jsonl` |
| BUG-T-05 (báo giả lấn tường, Pháp sư) | P6B-PhapSu.md §1 | trace-check lại cùng hạt | **Đóng phần công cụ**: 5/5 tệp cũ LỖI nay ĐẠT (Mỏ ×3 chạy lại; Lâu Đài p6b1/p6b3 ĐẠT) | `tiara-p6d/gen_crystal_mine_p6b{1,2,3}-…-L16.jsonl`, `gen_sun_moon_castle_p6b{1,3}-…-L43.jsonl` |
| BUG-A-07 (Mỏ a1/a2) | P6B-XaThu.md:238 | tương đương (cùng map Mỏ) | Đã sửa qua `tileChange` (Mỏ: 0 lấn tường ở 5 tệp Mỏ) | `gen_crystal_mine_h1/h2-guardian-…-L11.jsonl`, `p6b1..3-L16` (chưa chạy lại đúng hạt a1/a2 Xạ thủ) |
| BUG-H-04 (Mỏ, Đầm, Lâu Đài) | P6B-HoVe.md:156 | trace-check lại hạt Helen | **Đã sửa**: Mỏ h1/h2 L11, Đầm h3 L21, Lâu Đài h2 L41 ĐẠT (cũ LỖI) | `gen_mist_swamp_h3-guardian-h3-L21.jsonl` (cũ 533 lỗi → 0, 8 `tileChange`), `gen_sun_moon_castle_h2-guardian-h2-L41.jsonl` (157 `tileChange`, 3 `layers`) |
| BUG-H-05 (đòn quá tầm 5,7 px) | P6B-HoVe.md:61 | trace-check + dựng lại | **Vẫn tái hiện**, giống hệt (tick 6548, dist 95,7, reach 90) | `gen_sun_moon_castle_h3-guardian-h3-L41.jsonl` t6548 (hero lùi 75,6 px/s) |
| BUG-A-06 / H-03 (chữ chìa) | P6B-XaThu.md:79 | `objective` | **Xác nhận**: một câu mọi vùng (đo ở 4 vùng, 19 tệp) | `gen_*` map `objective` + sự kiện; `world.ts:2310` |
| BUG-A-04 / T-04 / TC-M4CASTLE-01-1 | P6B-XaThu.md:77,194 | `decor` (hook trình duyệt) | **Blocked · cần Chrome** | TRACE.md v1.01 "Hook" |
| `keyKind` (A-06/H-03 phần hình chìa) | P6B-XaThu.md:79 | hook trình duyệt | **Blocked · cần Chrome** | TRACE.md v1.01 |

### 3.2 TC TBD do "trace thiếu dữ liệu" (danh sách lập bằng script)
| Mã TC | Tệp kết quả cũ | Cách đo | Kết quả mới | Bằng chứng |
|---|---|---|---|---|
| TC-QUEST-03-2 | P6B-XaThu.md:97 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-VIL-04-2 | P6B-XaThu.md:145 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-03-2 | P6B-XaThu.md:152 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4GEAR-06-2 | P6B-XaThu.md:159 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-06-3 | P6B-XaThu.md:160 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-08-1 | P6B-XaThu.md:163 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-08-2 | P6B-XaThu.md:164 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-09-2 | P6B-XaThu.md:166 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-11-1 | P6B-XaThu.md:169 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-11-2 | P6B-XaThu.md:170 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-12-2 | P6B-XaThu.md:172 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-13-1 | P6B-XaThu.md:173 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4GEAR-13-2 | P6B-XaThu.md:174 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-14-1 | P6B-XaThu.md:175 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-14-2 | P6B-XaThu.md:176 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-15-2 | P6B-XaThu.md:178 | trace mới (boss/gen) | TBD · Phòng boss là bản đồ làm tay, không có "2 ngã rẽ"/tầm nhìn từ ngoài cửa trong trace; cần quan sát UI · PIC Anna khi có Chrome | — |
| TC-M4GEAR-16-1 | P6B-XaThu.md:179 | trace mới (boss/gen) | Pass (thời gian) · UT (hình học) · telegraph: Quét = fan 900 ms ×30 (TC 0,8 s: lệch +0,1 s, cạnh dung sai ±0,1; xem BUG-H-07), Nện Khiên = circle 1000 ms ×17 (đúng 1,0 s). Bán kính 3 ô / góc 120° không có trong trace: UT · Tiara · cần đo vùng `zone` | tiara-p6d/boss_gear_citadel-mage-d1-L33-god.jsonl (attackId sweep/slam); phase 2 tại hp 12465/19305=64,6% (TC 65%) |
| TC-M4GEAR-17-1 | P6B-XaThu.md:181 | trace mới (boss/gen) | Pass (thời gian) · TBD (2 luồng, cột chặn) · Pháo Hơi Nước `steam` lane 1000 ms ×12 (đúng 1,0 s); tường đổi chỗ theo chu kỳ: `tileChange` ô cột (6..14, 5..7) `.`↔`G` mỗi 481 tick (8,0 s) ở GĐ2 (t 7332, 7812, 8293, 8774, 9255); số luồng/chặn luồng chưa đo · PIC Tiara | tiara-p6d/boss_gear_citadel-mage-d1-L33-god.jsonl t7332–9441; bossPhase 3 tại hp 5705/19305=29,6% |
| TC-M4GEAR-18-1 | P6B-XaThu.md:183 | trace mới (boss/gen) | Pass (thời gian) · TBD (2 khe) · Lốc Bánh Răng `spin` ring 1000 ms ×4 (đúng 1,0 s); "luôn 2 khe sáng" không có tham số khe trong trace · PIC Tiara/Will (thêm gaps vào zone) | tiara-p6d/boss_gear_citadel-mage-d1-L33-god.jsonl attackId spin |
| TC-M4GEAR-19-1 | P6B-XaThu.md:185 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4GEAR-19-2 | P6B-XaThu.md:186 | trace mới (boss/gen) | Pass (một phần) · UT (hiệp sĩ NPC) · Hạ boss t11341: `kill` + `objective` "Tìm lối thoát (cổng xanh lá)" + 6 ô cột `G`→`.` t9441 + `exit` t11509; kneel 4,03 s. Hiệp sĩ ở lại làm NPC là UI: UT · Helen | tiara-p6d/boss_gear_citadel-mage-d1-L33-god.jsonl dòng kill t11341, exit t11509 |
| TC-M4GEAR-20-1 | P6B-XaThu.md:187 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4GEAR-20-2 | P6B-XaThu.md:188 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4GEAR-21-1 | P6B-XaThu.md:189 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4GEAR-24-1 | P6B-XaThu.md:193 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-03-1 | P6B-XaThu.md:198 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-08-1 | P6B-XaThu.md:206 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4CASTLE-09-2 | P6B-XaThu.md:209 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-10-2 | P6B-XaThu.md:211 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-12-2 | P6B-XaThu.md:215 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-13-2 | P6B-XaThu.md:217 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-14-1 | P6B-XaThu.md:218 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-15-2 | P6B-XaThu.md:221 | trace mới (boss/gen) | TBD · Như GEAR-15-2: tầm nhìn cửa phòng ngai là UI; trace không đo · PIC Anna khi có Chrome | — |
| TC-M4CASTLE-16-1 | P6B-XaThu.md:222 | trace mới (boss/gen) | Pass (thời gian) · Hơi Thở Nhật Quang `breath` fan 1000 ms ×17 (đúng 1,0 s); GĐ2 tại hp 21098/30218=69,8% (TC 70%); "giữ 0,8 s" và cột chặn: chưa đo | tiara-p6d/boss_sun_moon_castle-mage-d1-L50-god.jsonl |
| TC-M4CASTLE-16-2 | P6B-XaThu.md:223 | trace mới (boss/gen) | TBD · Trong 15 178 tick (bé bất tử) không có đòn tên Quật Đuôi (attackId có: breath, dive, orbs, ebeam): đòn chỉ ra khi bé đứng sau rồng; bot không đứng sau. Cúi đầu xả nhiệt 2,0 s chưa gán tên · PIC Tiara: dựng ca đứng sau rồng | tiara-p6d/boss_sun_moon_castle-mage-d1-L50-god.jsonl (đếm telegraph theo attackId) |
| TC-M4CASTLE-17-1 | P6B-XaThu.md:224 | trace mới (boss/gen) | Pass (một phần) · Bổ Nhào `dive` circle 1000 ms theo bộ 3 cách 60 tick (t 3069/3130/3191, 3450.., 5210..): đúng "3 điểm"; sau bộ 3 trạng thái `open` 3,03 s (vuốt cắm sàn 3,0 s ✓). `orbs` (Cầu Trăng) 2 quả cùng tick ✓; chu kỳ ngày–đêm 20 s chưa đo (không có trường ngày/đêm của boss) | tiara-p6d/boss_sun_moon_castle-mage-d1-L50-god.jsonl t3069–3572; điểm giao `orbs` t3857, 4289 |
| TC-M4CASTLE-18-1 | P6B-XaThu.md:226 | trace mới (boss/gen) | Pass (thời gian) · TBD (tia quay 10 s, gương) · Tia Nhật Thực `ebeam` lane 1000 ms ×42 (đúng 1,0 s); "1 tia quay 1 vòng/10 s" và gương nhấp nháy cần trường góc/gương: PIC Tiara/Will | tiara-p6d/boss_sun_moon_castle-mage-d1-L50-god.jsonl t5868+ (4 telegraph ebeam cách 61 tick) |
| TC-M4CASTLE-18-3 | P6B-XaThu.md:228 | trace mới (boss/gen) | TBD · Gợi ý/nhấp nháy mạnh của gương là UI; trace không ghi · PIC Anna khi có Chrome | — |
| TC-M4CASTLE-19-1 | P6B-XaThu.md:229 | trace mới (boss/gen) | Pass (một phần) · UT (mắt cyan, Đèn Trụ) · Hạ rồng t10437: `kill`, `objective` đổi "Tìm lối thoát", `exit` t10519; cờ `boss:eclipse_dragon` đặt (suy ra từ objective, trace không ghi cờ); mắt cyan/Đèn Trụ là UI · Helen | tiara-p6d/boss_sun_moon_castle-mage-d1-L50-god.jsonl t10437, t10519 |
| TC-M4CASTLE-19-2 | P6B-XaThu.md:230 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4CASTLE-20-1 | P6B-XaThu.md:231 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4CASTLE-21-1 | P6B-XaThu.md:232 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4CASTLE-23-1 | P6B-XaThu.md:235 | không đo được bằng trace | TBD · Chưa có ca test; nội dung là UI/âm thanh/lời thoại/trang bị, trace không có trường liên quan · PIC QC viết ca; Anna/Helen khi có Chrome | — |
| TC-M4X-13-1 | P6B-PhapSu.md:177 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4X-23-1 | P6B-PhapSu.md:194 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4X-24-1 | P6B-PhapSu.md:196 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4X-31-1 | P6B-PhapSu.md:204 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4X-34-1 | P6B-PhapSu.md:208 | không đo được bằng trace | TBD · Đã Pass phần có test vitest; phần còn lại là cảnh/lời thoại/UI hoặc ca chưa viết, trace không bổ sung · PIC QC viết ca; Helen chạy | — |
| TC-M4MINE-15-1 | P6B-PhapSu.md | trace mới (boss/gen) | Pass (thời gian) · Kẹp Đập `clamp` lane 900 ms ×5 (0,8 s ±0,1: đúng ở mép); bé ngoài vùng không mất máu: 0 `dmg` vào bé trong 10 756 dòng (god bật nên chưa chứng minh được "ngoài vùng", chỉ "không trúng"); hình 3×2 không có tham số · UT hình học | tiara-p6d/boss_crystal_mine-mage-d1-L20-god.jsonl |
| TC-M4MINE-15-2 | P6B-PhapSu.md:218 | trace mới (boss/gen) | Pass · Cua `flipped` 180 tick = 3,00 s (đúng 3,0 s); sát thương lên cua lúc lõi lộ (`kind: exposed`) trung bình 99 (24 lần) so với thường (`hit`) 66 (55 lần) = 1,5× > thường; xe mỏ đâm lật (công tắc) không có sự kiện riêng nhưng trạng thái `flipped` có | tiara-p6d/boss_crystal_mine-mage-d1-L20-god.jsonl act flipped t692..6448; dmg kind exposed/hit |
| TC-M4X-03-1 | P6B-PhapSu.md | trace mới (boss/gen) | TBD · Trace đã có `exit {locked:true}` (`trace.ts:443`) nhưng bot god đi ra cổng sau khi hạ boss (0 sự kiện locked ở 4 tệp boss). Cần ca: bé tới cổng khi boss còn sống · PIC Tiara (lượt sau) | tiara-p6d/boss_*.jsonl: grep locked = 0 |
| TC-M4CASTLE-01-1 | P6B-XaThu.md:194 | trace mới (boss/gen) | Blocked · `decor` chỉ có ở hook trình duyệt (`mapDump().decor`), cần Chrome; P6A đã đo bằng UI: kim cương ~43 px = 1 ô, chưa thấy nhịp 3 ô. PIC Helen/Tiara khi có lượt Chrome | TRACE.md v1.01 mục Hook |

## 4. Tổng
- **Danh sách**: 52 mục TC (48 từ script "trace thiếu dữ liệu" + 4 TC nêu trong yêu cầu) + 9 dòng bug/kết luận cũ (3.1).
- **Bug/kết luận cũ (9 dòng)**: giải được 6 (T-06 nổ lan, T-06 tên đòn, T-05, A-07, H-04, A-06/H-03 xác nhận), H-05 còn nguyên, Blocked cần Chrome 2 (A-04/T-04 `decor`, `keyKind`).
- **TC (52)**: Pass 1 (M4MINE-15-2) · Pass một phần (kèm UT/TBD phần còn lại) 9 · TBD 5 trong nhóm boss (GEAR-15-2, CASTLE-15-2, CASTLE-16-2, CASTLE-18-3, M4X-03-1) + 36 TBD **không liên quan trace** (UI/kinh tế/lưu/ca chưa viết: lý do và PIC từng dòng) · Blocked 1 (M4CASTLE-01-1, cần Chrome) · Fail 0.
- **Gỡ được nhờ trace mới**: 10 TC (1 Pass + 9 Pass một phần); trước đó cả 10 đều TBD. 36 TBD còn lại không phải do trace thiếu: ghi nhầm lý do "trace chưa ghi dữ liệu này" ở P6B (QC cần viết ca hoặc test đơn vị).
- **Bug mới**: BUG-T-08 (`Docs/qa/bugs/Tiara.md` v1.02): trace chưa có tham số hình học/trạng thái boss (khe Lốc, góc tia, ngày/đêm, cờ thanh tẩy), đang chặn 4 phần TC.
- **Chưa làm**: M4X-03-1 (cần ca bé tới cổng khi boss còn sống), Quật Đuôi (cần ca đứng sau rồng), hình học vùng đòn (3×2, quạt 120°, bán kính 3 ô). Các ca này cần kịch bản mới ngoài runner (PIC Tiara, lượt sau).
- Trace: 19 tệp, `trace-check` 18 ĐẠT / 1 LỖI (thật); lệnh nền đã dừng (xem tiến độ).


## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | Bổ sung toàn bộ lượt trace: 19 tệp trace-check (18 ĐẠT, 1 LỖI thật = H-05), nổ lan 10 tệp (10/10 ca không trúng giải thích được), đòn boss (16 TC), H-05 tái hiện, BUG-T-08; tổng | Tiara (QT-3) |
| v1.00 | 2026-12-13 | Bản đầu: 4 kết quả sớm (Mỏ), bảng TC; bổ sung dần theo lượt trace | Tiara (QT-3) |
