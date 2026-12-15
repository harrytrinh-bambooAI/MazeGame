# P6B · Pháp sư (`mage`) · test qua log (không nhìn màn hình)
Phiên bản: v1.00 · 2026-12-13 · Tiara (QT-3)

Chạy trace mô phỏng (sim thuần, `mca-trace/1`) cho Pháp sư trên 6 map × 3 hạt, phân tích JSONL bằng script ngoài repo (`/tmp/tiara-p6b/*.py`), kiểm hình học bằng `node tools/trace-check.mjs`, rồi chạy lại các TC nhóm JUICE, FIRE, MEM, PARENT, ALBUM, BAL, M4X và các ca ghi "3 nghề" ở TC khác bằng vitest + log. Code = nhánh `feat/test-api-log` (thư mục `.claude/worktrees/agent-a4ea59b93e3462ebe`), không sửa code/US/AC/TC, không git, không Chrome/dev server/cổng mạng. Tệp trace nằm ở `trace-out/tiara/` của thư mục chạy (không vào git).

## 0. Cách chạy và giới hạn
- Runner: một tệp vitest tạm ngoài repo (`/tmp/tiara-p6b/p6b.test.ts`) gọi `buildWorld` + `Bot` + `WorldTrace` như `src/sim/trace.test.ts`, nhưng chỉnh được cấp bé (cùng cấp với P6A: Rừng 6, Mỏ 16, Đầm 24, Thành Cổ 33, Lâu Đài 43, Làng 10), nghề `mage`, tick 12000 (200 s mô phỏng), ghi mỗi 2 tick (30 Hz); dừng sớm khi tới lối ra. Hạt giống `p6b1`, `p6b2`, `p6b3`. Làng không có quái và không phụ thuộc hạt (3 tệp giống hệt nhau).
- **Bé trong sim khác bé mới ở UI**: sim dùng `referenceHeroStats`/`referenceHeroGear` (đồ chuẩn: cấp 6 máu 292, mana 221; cấp 43 máu 1769, mana 1029) nên mana/máu cao hơn bản tay trắng của P6A (cấp 3: máu 109, mana 106). Khi cần so sánh với bé mới, dùng `weak` (`baseStats`, không đồ: cấp 33 máu 373).
- Kỹ năng K theo cấp do `skillsFor`: Rừng, Mỏ = **Tia Lửa** (420 px/s, 7 ô, nổ 72 px, 14 mana, hồi chiêu 3,5 s); Đầm trở lên = **Cầu Lửa** (440 px/s, 8 ô, nổ 84 px, 18 mana, 4,0 s) vì sim cấp sẵn gói kỹ năng 1. Chưa có ca L/Space trong trace (bot không dùng).
- Ba thao tác tương đương hook dev, ghi rõ chỗ dùng: `god` (máu đầy mỗi tick + `godMode`), `bossHp` (đặt `boss.hp`), mai gương Khó (đặt `level.quests=[{difficulty:"hard"}]`) và đổi `world.time` để ngày/đêm. Người chơi thật không làm được những việc này.
- Khoảng sai số: ghi mỗi 2 tick nên vị trí lệch tối đa 1 bước (Cầu Sáng 13,3 px, Tia Lửa 14 px).

## 1. 18 tệp trace và kết quả `trace-check`
Lệnh: `node tools/trace-check.mjs trace-out/tiara/<tệp>.jsonl`. **13 ĐẠT, 5 LỖI** (đều là cảnh báo giả do ô động, xem BUG-T-05).

| Map | Hạt | Tệp | Dòng | Tick | Tới lối ra | Quái hạ | Ngã | trace-check |
|---|---|---|---|---|---|---|---|---|
| Làng Đom Đóm | p6b1 | `village-mage-p6b1.jsonl` | 1802 | 3600 | (căn cứ, không có lối ra) | 0/0 | 0 | ĐẠT |
| Làng Đom Đóm | p6b2 | `village-mage-p6b2.jsonl` | 1802 | 3600 | (căn cứ, không có lối ra) | 0/0 | 0 | ĐẠT |
| Làng Đom Đóm | p6b3 | `village-mage-p6b3.jsonl` | 1802 | 3600 | (căn cứ, không có lối ra) | 0/0 | 0 | ĐẠT |
| Rừng Đom Đóm | p6b1 | `forest-mage-p6b1.jsonl` | 10373 | 4712 | có | 8/8 | 0 | ĐẠT |
| Rừng Đom Đóm | p6b2 | `forest-mage-p6b2.jsonl` | 19640 | 5416 | có | 13/13 | 0 | ĐẠT |
| Rừng Đom Đóm | p6b3 | `forest-mage-p6b3.jsonl` | 13631 | 4362 | có | 10/11 | 0 | ĐẠT |
| Mỏ Pha Lê | p6b1 | `crystal_mine-mage-p6b1.jsonl` | 99425 | 12000 | chưa (200 s) | 30/33 | 0 | LỖI (lấn tường 110, đạn trong tường 49) |
| Mỏ Pha Lê | p6b2 | `crystal_mine-mage-p6b2.jsonl` | 63408 | 10930 | có | 15/19 | 0 | LỖI (lấn tường 421, đạn trong tường 6) |
| Mỏ Pha Lê | p6b3 | `crystal_mine-mage-p6b3.jsonl` | 95213 | 10612 | có | 25/30 | 0 | LỖI (lấn tường 164, đạn trong tường 30) |
| Đầm Lầy Sương | p6b1 | `mist_swamp-mage-p6b1.jsonl` | 189152 | 12000 | chưa (200 s) | 11/39 | 0 | ĐẠT |
| Đầm Lầy Sương | p6b2 | `mist_swamp-mage-p6b2.jsonl` | 181352 | 12000 | chưa (200 s) | 6/34 | 0 | ĐẠT |
| Đầm Lầy Sương | p6b3 | `mist_swamp-mage-p6b3.jsonl` | 190136 | 12000 | chưa (200 s) | 29/44 | 1 | ĐẠT |
| Thành Cổ Bánh Răng | p6b1 | `gear_citadel-mage-p6b1.jsonl` | 205767 | 12000 | chưa (200 s) | 26/46 | 0 | ĐẠT |
| Thành Cổ Bánh Răng | p6b2 | `gear_citadel-mage-p6b2.jsonl` | 296810 | 12000 | chưa (200 s) | 32/62 | 0 | ĐẠT |
| Thành Cổ Bánh Răng | p6b3 | `gear_citadel-mage-p6b3.jsonl` | 247619 | 12000 | chưa (200 s) | 33/53 | 0 | ĐẠT |
| Lâu Đài Nhật Nguyệt | p6b1 | `sun_moon_castle-mage-p6b1.jsonl` | 364100 | 12000 | chưa (200 s) | 38/76 | 1 | LỖI (lấn tường 11, đạn trong tường 0) |
| Lâu Đài Nhật Nguyệt | p6b2 | `sun_moon_castle-mage-p6b2.jsonl` | 348563 | 12000 | chưa (200 s) | 29/70 | 0 | ĐẠT |
| Lâu Đài Nhật Nguyệt | p6b3 | `sun_moon_castle-mage-p6b3.jsonl` | 502836 | 12000 | chưa (200 s) | 22/91 | 0 | LỖI (lấn tường 12, đạn trong tường 0) |

Cả 5 tệp LỖI: đều do ô thay đổi trong ván (cửa pha lê `cdoor`, đá đổ `mrubble`, cầu thang ánh sáng `lstair`) mà dump bản đồ chỉ có trạng thái đầu. Tôi đối chiếu từng điểm lấn tường với danh sách ô động: khớp hết (Mỏ p6b1 (27,18), (30,3), (34,24); p6b2 (30,20), (33,30), (32,30), (20,24); p6b3 (18,19), (12,4), (12,5), (6,19), (6,20); Lâu Đài (27,12), (30,35)). Không có lỗi `đòn quá tầm` hay `báo trước quá ngắn` ở 18 tệp. Ngoài ra 69 tệp trace phụ (boss ×60, gương ×4, mana ×1, T-01 ×4): 67 ĐẠT, 2 LỖI cùng nguyên nhân (Lâu Đài hạt p6a, ô (60,31) giữa hai `lstair` (58,31) và (62,31)).

## 2. Số đo theo map (3 hạt gộp)

| Map (cấp) | K dùng | Đạn đo (số viên) | Tốc độ đo / cấu hình | Tầm đạn thường (số ô, max) | Tầm K (max) | Nổ lan: trúng / quái trong bán kính | Mana: tiêu K, tối thiểu thấy | Số lần cast K | Tới lối ra |
|---|---|---|---|---|---|---|---|---|---|
| Rừng Đom Đóm (6) | Tia Lửa 420 | 61 | 0,992–1,007 × cấu hình | 5,83 (cfg 6) | chưa có ca hết tầm (cfg 7 ô) | 15/15 | −14/lần; 185/221 | 19 | 3/3 |
| Mỏ Pha Lê (16) | Tia Lửa 420 | 177 | 0,993–1,007 × cấu hình | 6,04 (cfg 6) | 7,00 (cfg 7 ô) | 36/37 | −14/lần; 415/429 | 50 | 2/3 |
| Đầm Lầy Sương (24) | Cầu Lửa 440 | 118 | 0,992–1,008 × cấu hình | 6,04 (cfg 6) | chưa có ca hết tầm (cfg 8 ô) | 24/26 | −18/lần; 605/623 | 35 | 0/3 |
| Thành Cổ Bánh Răng (33) | Cầu Lửa 440 | 271 | 0,992–1,009 × cấu hình | 6,04 (cfg 6) | chưa có ca hết tầm (cfg 8 ô) | 57/58 | −18/lần; 799/817 | 61 | 0/3 |
| Lâu Đài Nhật Nguyệt (43) | Cầu Lửa 440 | 381 | 0,992–1,008 × cấu hình | 6,04 (cfg 6) | 8,02 (cfg 8 ô) | 72/80 | −18/lần; 1011/1029 | 87 | 0/3 |

Giải thích:
- **Tốc độ**: mọi viên (đạn phép 400, Tia Lửa 420, Cầu Lửa 440) đo từ vị trí liên tiếp bằng 99,2%–100,9% cấu hình ở 1008 viên (sai số do làm tròn 0,1 px), không viên nào lệch.
- **Tầm**: Cầu Sáng tan ở 5,83–6,04 ô khi hết tầm (cấu hình 6 ô trừ 7 px xuất phát, cộng tối đa 1 bước ghi); 73 viên tan không do trúng quái hay tường, trong đó phần tan sớm (0,4–5,6 ô) nhiều khả năng là viên bị khiên/mai đỡ hoặc mục tiêu chết (trace không ghi `blocked`, BUG-T-06). Tia Lửa hết tầm ở 7,00 ô (Mỏ; Rừng chưa có viên nào bay hết tầm), Cầu Lửa 8,02 ô (Lâu Đài).
- **Dừng ở tường**: 112 viên của bé tan ở tường; 823 viên trúng quái (sát thương `dmg` cùng tick); không viên nào nằm trong ô `#`/`D` ngoài các ô động ở BUG-T-05.
- **Mana**: bot không bao giờ cạn mana (thấp nhất 185/221 Rừng, 415/429 Mỏ, 605/623 Đầm, 799/817 Thành, 1011/1029 Lâu Đài) vì hồi 2/s vượt mức bot tiêu, giống P6A. Cạn mana chỉ xảy ra ở bài đo riêng (§4).

## 3. Nổ lan Tia Lửa / Cầu Lửa (72 px / 84 px)
Luật trong code (`world.ts` `explode`): quái bị nổ khi `khoảng cách ≤ aoeRadius + bán kính quái`, nhìn thấy từ viên, `targetable`, không bị khiên chặn mặt trước. Kiểm trên 217 vụ nổ ở 15 trace gen (bán kính theo bán kính đạn: 11 → 72, 12 → 84; tâm nổ ngoại suy từ vị trí viên cuối):
- **216 quái nằm hẳn trong bán kính nổ** (cách ≥ 16 px mép): **204 bị `dmg`** (94,4%).
- 12 quái không bị: 6 quái khiên (Rùa Long ×3, Golem Khiên, Nấm Chiến Giáp, Lính Khiên: khiên mặt trước chặn nổ, đúng `shieldBlocks`) và 6 quái không đánh được lúc đó (5 Giáp Rồng `long_giap` đang `attack:telegraph` kiểu bổ nhào, 1 Nấm Lao Sương `nam_lao` chui đất). Khớp luật nhưng không chứng minh từng ca vì trace không ghi `blocked`/`targetable` (BUG-T-06).
- 0 quái ngoài bán kính (cách ≥ 16 px mép) bị `dmg` do nổ. Một ca nghi (Lâu Đài p6b1 tick 5843, e64 cách 195 px) thực ra là mục tiêu trúng trực tiếp (hạ 293 sát thương, quái còn lại 193).
- Sát thương nổ ≈ 0,6× (Tia Lửa) / 0,7× (Cầu Lửa) sát thương trúng trực tiếp: tỉ lệ nhỏ/lớn nhất trong một vụ nổ (trung vị theo hạt): Rừng 0,55–0,64, Mỏ 0,61–0,65, Đầm 0,72–0,81, Thành Cổ 0,72–0,78, Lâu Đài 0,66–0,72, có nhiễu do giáp từng quái và ±10% ngẫu nhiên.

## 4. Mana (bài đo riêng: bé tay trắng cấp 3, đứng yên, bắn K liên tục vào một quái bất tử)
Tệp `trace-out/tiara/mana/forest-mage-L3-spamK.jsonl` (9000 tick, god để bé không chết, quái trơ).
- Mana đầu 102 (90 + 6 × 2); **mỗi cast trừ đúng 14** (28/28 lần); **hồi 2,01 mana/s** đo ở 14 khoảng giữa hai cast (P6A: 2/s). Hồi chiêu K đo 3,50–3,53 s giữa hai cast đầu.
- **Hết mana ở ~42 s** (mana 11 < 14), `skillFail` lý do `mana` 3020 lần, lý do `cooldown` 5168 lần; sau đó chỉ cast được mỗi **7,0 s** (= 14 ÷ 2). Tổng 29 cast trong 148,6 s, khớp công thức cast ≤ (102 + 2t) ÷ 14.
- P6A đo bằng UI hết mana ở 114,7 s sau 24 phát (bé bấm theo nhịp ~4,8 s, không phải mỗi 3,5 s). Cả hai khớp công thức, không mâu thuẫn. Mana đầu ở UI (106 ở cấp 3) lớn hơn sim 4 điểm: chênh nhỏ chưa rõ nguồn (có thể do EXP cấp bằng `dev.grant` nhảy cấp), ghi nhận.
- Đánh thường không tốn mana (mana không đổi trong mọi ca bắn Cầu Sáng ở trace gen).

## 5. Khiên Lăng Kính và Mai Rùa Long (dội đạn ban đêm)
**Khiên Lăng Kính (Golem Khiên, glance)**: trace Mỏ p6b2/p6b3 có viên bật lệch: Cầu Sáng 280 px/s (= 0,7 × 400), Tia Lửa 294 px/s (= 0,7 × 420), vô hại. P6A ghi 250/263 (đo trên UI, thô); số đúng theo code và trace là ×0,7 = 280/294, đã sửa trong `OBSERVE-PhapSu.md` v1.01.
**Mai Rùa Long (mirror)**: 4 ca dựng riêng Lâu Đài, ép chế độ Khó, đặt Rùa Long cách bé 4 ô mặt khiên hướng bé (`trace-out/tiara/mirror/castle-mage-mirror-{day,night}-{basic,K}.jsonl`):

| Ca | Đạn bé | Máu Rùa Long | Đạn dội | Sát thương lên bé |
|---|---|---|---|---|
| Ngày, đánh thường | 400 px/s | 677 → 572 (−105) | không | 0 |
| Ngày, K (Cầu Lửa) | 440 px/s | 677 → 434 (−243) | không | 0 |
| Đêm, đánh thường | 400 px/s | 677 → 677 | có, 200 px/s (0,5 ×) bay ngược, tick 43 | 38 (tick 92, tới bé sau 49 tick) |
| Đêm, K | 440 px/s | 677 → 677 | có, 220 px/s (0,5 ×), tick 45 | 38 (tick 89) |

Khớp P6A: ngày xuyên (cả hai loại phép), đêm dội, đạn dội chậm 0,5× (200 với 400; 210 → 220 vì K ở cấp 43 là Cầu Lửa 440). Chưa đo: giới hạn 1 viên dội / 0,6 s mỗi rùa và viên dội khi bé né. Dòng `dmg from:"?" kind:"other"` 127 ở tick ~196 là đòn húc của chính rùa (quái được thả tự do).

## 6. Boss đổi pha 3 (`bossHp`, trước đây Blocked)
Mỗi boss × 3 hạt, Pháp sư đồ chuẩn cấp 10/20/30/40/50, god, bot đánh; ép `boss.hp` = ngưỡng + 1% ở tick 600, rồi dưới ngưỡng pha 3 ở tick 2400, rồi 2% ở tick 4200. `bossPhase` ghi hp lúc đổi pha:

| Boss | Số pha / ngưỡng (cfg) | hp lúc đổi pha (đo, 3 hạt) | Hạ boss (tick) | Ngã | `exit` sau hạ |
|---|---|---|---|---|---|
| Gấu Rêu (Rừng, cấp 10) | 2 · 0,5 | pha 2 ở 49,3% | 2564 ×3 | 0 | có |
| Cua Xe Khoan (Mỏ, 20) | 2 · 0,5 | pha 2 ở 49,3% | 2444 / 2451 / 2451 | 0 | có |
| Nấm Lò Phản Ứng (Đầm, 30) | 3 · 0,65 / 0,3 | pha 2 ở 64,5%; pha 3 ở 29,7–30,0% | 4312–4329 | 0 | có |
| Hiệp Sĩ Máy (Thành Cổ, 40) | 3 · 0,65 / 0,3 | pha 2 ở 64,5%; pha 3 ở 29,5% | 4163–4429 | 0 | có |
| Rồng Nhật Thực (Lâu Đài, 50) | 3 · 0,7 / 0,35 | pha 2 ở 69,7%; pha 3 ở 34,6–34,7% | 4323–4412 | 0 | có |

Kết quả: **15/15 trận đổi pha đúng ngưỡng** (hp lúc đổi ≤ ngưỡng và trên ngưỡng trừ một nhát), **9/9 trận của 3 boss pha 3 vào pha 3 và hạ boss**; giữa 3 hạt nhịp đổi pha chỉ lệch vài chục tick (hp ép giống nhau). Pha 3 của Hiệp Sĩ có trạng thái `kneel:p3` (quỳ nạp lõi).

**Giữ mốc pha khi bé ngã (TC-M4X-11-1)**: Hiệp Sĩ Máy, bé tay trắng cấp 40, ép vào GĐ2: bé ngã ở tick 1682 khi boss còn 55,6%, boss ngủ lại ở tick 1766 với **65,0%** (= mốc đầu pha 2), không về 100%. `trace-out/tiara/boss2/gear_citadel-keepphase-weak.jsonl`.

**Boss Khó / Rất khó (TC-M4X-10)**: Pháp sư đồ chuẩn hạ cả 5 boss ở bản Khó và 5 ở bản Rất khó, 0 ngã. Máu boss bản **Khó = bản thường** (5580/5980/21915/19305/30218); bản Rất khó +10% (6138/6578/24107/21236/33240). Báo trước của boss nhỏ nhất 900 ms (bản thường 900) ở mọi bản; quái phụ có báo 600 ms ở Rừng Rất khó (Bọ Pháo Lá, không phải boss).

## 7. T-01, T-02, T-03

**T-03 (god làm boss reset): ĐÃ SỬA.** 5 boss × god, không ép máu, tối đa 12000 tick (bé hạ boss và ra cổng ở tick 6810–9912; cấp theo boss; `trace-out/tiara/boss/*-godonly-p6b1.jsonl`) + 15 trận có ép máu: 0 lần máu boss tăng, 0 lần bé nhảy vị trí (> 5 ô/tick ghi), 0 `down`, 0 lần boss về `dormant`. Bé mất sát thương (vd Thành Cổ 5 đòn × 207) mà vẫn ở lại trận. Đóng BUG-T-03.

**T-02 (đòn quét boss Thành Cổ vs máu bé): XÁC NHẬN.**

| Bé (Pháp sư, boss Hiệp Sĩ Máy) | Máu | Một đòn (Quét/Đập) | % máu | Kết quả |
|---|---|---|---|---|
| Tay trắng cấp 31 | 355 | 552 | 155% | hạ trong 1 đòn |
| Tay trắng cấp 33 | 373 | 539 | 144% | hạ trong 1 đòn (UI P6A: 379 máu, ngã sau đòn quét) |
| Tay trắng cấp 36 | 400 | 520 | 130% | hạ trong 1 đòn |
| Tay trắng cấp 40 | 436 | 502 | 115% | hạ trong 1 đòn |
| Đồ chuẩn cấp 31 / 33 / 36 / 40 | 1317 / 1391 / 1506 / 1655 | 248 / 237 / 224 / 207 | 19% / 17% / 15% / 13% | sống |

Cùng kiểu ở boss khác (bé tay trắng): Đầm cấp 30: 368 = 106% (máu 346); Lâu Đài cấp 50: 657 = 125% (máu 526); Rừng cấp 10: 72 = 43% (máu 166); Mỏ: không có đòn trúng trong 90 s. Kết luận: **bé không trang bị chết trong 1 đòn từ Đầm trở đi**, bé có đồ chuẩn chịu được 5–8 đòn. Nâng BUG-T-02 lên "nên sửa (cân bằng)", PO quyết định bé tay trắng có phải đối tượng cân bằng boss hay không.

**T-01 (bot kẹt Thành Cổ / Lâu Đài): MỘT PHẦN, kẹt thật ở Đầm.**
- Thành Cổ hạt p6a (bé tay trắng, god, 21000 tick): bot ở quanh (52,26) 0–42 s rồi 64–76 s, vẫn bắn (81 mẫu đạn, mana 216–282); tới 350 s mới hạ 46/78 quái, còn cách lối ra 40 ô. Lâu Đài p6a: đứng ở (35,34) 165–190 s, 350 s hạ 19/68, cách lối ra 9,1 ô. Với đồ chuẩn không god: Thành Cổ nán (45,23) 93–110 s, 350 s hạ 58/78; Lâu Đài hạ 49/68, không kẹt 30 s. **Không tái hiện** dạng "kẹt cứng, không bắn, mana không đổi" của UI; bot chỉ chậm.
- Trace gen p6b (đồ chuẩn): Thành Cổ 0/3 và Lâu Đài 0/3 tới lối ra trong 200 s nhưng không hạt nào kẹt 30 s liền.
- **Kẹt thật ở Đầm** (BUG-T-07): hạt p6b1 bot đẩy vào khoảng cầu hỏng `bgap` (24,1)–(24,3) từ 88 s tới hết trận (112 s, vị trí 1614 px không đổi); hạt p6b2 ở (7,28) cạnh `bgap` (6,26)–(6,28) từ ~54 s. Bot không có logic sửa cầu.

## 8. Kết quả TC (115 TC)
Cách xác định: ca vitest nêu ở cột "Test tự động" của từng TC chạy bằng `npx vitest run <tệp>` trên nhánh `feat/test-api-log` (27 tệp, 398 ca, tất cả đạt, 0 lỗi; chạy riêng từng tệp, không sửa gì; `story.test.ts` mất ~18 phút). Ca e2e (`tests/e2e/*.spec.ts`) cần Chrome và dev server nên TBD. Ca nghề (3 nghề) chạy riêng với Pháp sư bằng trace. "Thủ công" cần mắt/tai người: UT. Ca ghi "Thiếu" chỉ Pass phần đã có test, vẫn TBD.

**Tổng 115 TC: Pass 62 · TBD 45 · UT 8 · Fail 0 · Blocked 0.**

| Mã TC | Cách chạy | Kết quả | Bằng chứng |
|---|---|---|---|
| TC-JUICE-01-1 | vitest juice.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `juice.test.ts` 12/12 đạt (1 ca khớp tên). Phần trình duyệt (wave1a.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-JUICE-02-1 | vitest viewport.test.ts | Pass (đơn vị) | `viewport.test.ts` 4/4 đạt (1 ca khớp tên) |
| TC-JUICE-03-1 | vitest juice.test.ts | Pass (đơn vị) | `juice.test.ts` 12/12 đạt (1 ca khớp tên) |
| TC-JUICE-04-1 | vitest juice.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `juice.test.ts` 12/12 đạt (1 ca khớp tên). Phần trình duyệt (wave1a.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-JUICE-05-1 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |
| TC-JUICE-05-2 | vitest juice.test.ts | Pass (đơn vị) | `juice.test.ts` 12/12 đạt (1 ca khớp tên) |
| TC-JUICE-06-1 | vitest juice.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `juice.test.ts` 12/12 đạt (1 ca khớp tên). Phần trình duyệt (wave1a.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-FIRE-01-1 | vitest fireflies.test.ts, wave1b.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `fireflies.test.ts` 5/5 đạt (1 ca khớp tên); `wave1b.test.ts` 13/13 đạt (2 ca khớp tên). Phần trình duyệt (wave1b.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-FIRE-01-2 | không chạy | TBD | Chỉ có ca e2e (wave1b.spec.ts) cần Chrome + dev server (cấm trong P6B): TBD · QT-3 · chạy ở lượt có Chrome |
| TC-FIRE-02-1 | vitest fireflies.test.ts, fireflies.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `fireflies.test.ts` 5/5 đạt (1 ca khớp tên); `fireflies.test.ts` 5/5 đạt (1 ca khớp tên). Phần trình duyệt (wave1b.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-FIRE-03-1 | vitest wave1b.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `wave1b.test.ts` 13/13 đạt (2 ca khớp tên). Phần trình duyệt (wave1b.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-FIRE-04-1 | vitest wave1b.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `wave1b.test.ts` 13/13 đạt (2 ca khớp tên). Phần trình duyệt (smallfixes.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-MEM-01-1 | không chạy | TBD | Chỉ có ca e2e (wave1b.spec.ts) cần Chrome + dev server (cấm trong P6B): TBD · QT-3 · chạy ở lượt có Chrome |
| TC-MEM-01-2 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |
| TC-PARENT-01-1 | vitest parentTime.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `parentTime.test.ts` 8/8 đạt (1 ca khớp tên). Phần trình duyệt (wave1b.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-PARENT-02-1 | vitest parentTime.test.ts, parentTime.test.ts, parentTime.test.ts | Pass (đơn vị) | `parentTime.test.ts` 8/8 đạt (1 ca khớp tên); `parentTime.test.ts` 8/8 đạt (1 ca khớp tên); `parentTime.test.ts` 8/8 đạt (1 ca khớp tên) |
| TC-PARENT-02-2 | vitest parentTime.test.ts | Pass (đơn vị) | `parentTime.test.ts` 8/8 đạt (1 ca khớp tên) |
| TC-PARENT-03-1 | không chạy | TBD | Chỉ có ca e2e (wave1b.spec.ts) cần Chrome + dev server (cấm trong P6B): TBD · QT-3 · chạy ở lượt có Chrome |
| TC-PARENT-04-1 | không chạy | TBD | Chỉ có ca e2e (wave1b.spec.ts) cần Chrome + dev server (cấm trong P6B): TBD · QT-3 · chạy ở lượt có Chrome |
| TC-ALBUM-01-1 | vitest wave3a.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `wave3a.test.ts` 12/12 đạt (1 ca khớp tên). Phần trình duyệt (wave3a.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-ALBUM-01-2 | vitest wave3a.test.ts | Pass (đơn vị) | `wave3a.test.ts` 12/12 đạt (1 ca khớp tên) |
| TC-ALBUM-02-1 | vitest wave3a.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `wave3a.test.ts` 12/12 đạt (1 ca khớp tên). Phần trình duyệt (wave3a.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-ALBUM-03-1 | vitest wave3a.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `wave3a.test.ts` 12/12 đạt (1 ca khớp tên). Phần trình duyệt (wave3a.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-ALBUM-03-2 | vitest wave3a.test.ts, wave3a.test.ts | Pass (đơn vị) | `wave3a.test.ts` 12/12 đạt (1 ca khớp tên); `wave3a.test.ts` 12/12 đạt (1 ca khớp tên) |
| TC-BAL-01-1 | vitest partyScale.test.ts, partyScale.test.ts | Pass (đơn vị) | `partyScale.test.ts` 24/24 đạt (1 ca khớp tên); `partyScale.test.ts` 24/24 đạt (1 ca khớp tên) |
| TC-BAL-02-1 | vitest partyScale.test.ts, partyScale.test.ts | Pass (đơn vị) | `partyScale.test.ts` 24/24 đạt (1 ca khớp tên); `partyScale.test.ts` 24/24 đạt (1 ca khớp tên) |
| TC-BAL-03-1 | không chạy | TBD | `partyBalance.test.ts` chỉ chạy khi `PARTY_BALANCE=1` (vài phút) và xoay nghề chỗ 0 theo hạt, không ép Pháp sư; số đo cũ `Docs/balance/party-measurements.json`: TBD · QT-3 · cần sửa script hoặc lượt đo riêng |
| TC-M4X-01-1 | vitest sim.test.ts | Pass (đơn vị) | `sim.test.ts` 15/15 đạt (1 ca khớp tên) |
| TC-M4X-01-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-02-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-02-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-03-1 | vitest `boss.test.ts` + trace 5 boss Pháp sư | Pass (đơn vị + log) | `boss.test.ts` đạt. Trace: ở 15/15 trận boss sự kiện `exit` chỉ xuất hiện sau `kill` boss (vd `boss2/gear_citadel-normal-ref.jsonl` kill 9725 → exit 9913). Trace không ghi cờ `locked` nên là bằng chứng gián tiếp |
| TC-M4X-03-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-04-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-05-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-05-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-06-1 | vitest `sim.test.ts` + trace gen 5 vùng × 3 hạt × Pháp sư | Pass (đơn vị); log: một phần | Bot Pháp sư tới lối ra trong 200 s: Rừng 3/3, Mỏ 2/3, Đầm 0/3, Thành Cổ 0/3, Lâu Đài 0/3 (chưa tới ≠ kẹt cứng: xem T-01); `sim.test.ts` 15/15 đạt (MAZE-01 hoàn thành được) |
| TC-M4X-06-2 | vitest safeNight.test.ts; e2e không chạy | Pass (đơn vị) · e2e TBD | `safeNight.test.ts` 8/8 đạt (1 ca khớp tên). Phần trình duyệt (safe_night.spec.ts) cần Chrome + dev server (cấm): TBD · QT-3 |
| TC-M4X-06-3 | vitest sim.test.ts | Pass (đơn vị) | `sim.test.ts` 15/15 đạt (1 ca khớp tên) |
| TC-M4X-07-1 | vitest vision.test.ts | Pass (đơn vị) | `vision.test.ts` 8/8 đạt (1 ca khớp tên) |
| TC-M4X-07-2 | đọc cấu hình `src/sim/vision.ts` + `clockAt` | TBD · phần đạt | `DAY_NIGHT`: ngày 5 phút, đêm 5 phút, chuyển 45 s, tầm nhìn 9 → 4,5 ô, báo `nightSoon` khi còn ≤ 20 000 ms (khớp TC); icon trăng + chữ "Trời sắp tối" là UI: TBD · QT-3 (cần Chrome) |
| TC-M4X-08-1 | vitest loot.test.ts | Pass (đơn vị) | `loot.test.ts` 7/7 đạt (1 ca khớp tên) |
| TC-M4X-08-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-09-1 | vitest rewards.test.ts, loot.test.ts | Pass (đơn vị) | `rewards.test.ts` 20/20 đạt (1 ca khớp tên); `loot.test.ts` 7/7 đạt (1 ca khớp tên) |
| TC-M4X-09-2 | vitest rewards.test.ts | Pass (đơn vị) | `rewards.test.ts` 20/20 đạt (1 ca khớp tên) |
| TC-M4X-10-1 | vitest `regionBosses.test.ts` + trace `boss:<vùng>\|d=hard` và `\|d=very_hard` × Pháp sư | Pass (đơn vị + log) · có ghi chú | Hạ cả 5 boss bản Khó (0 ngã), 5 bản Rất khó (0 ngã); báo trước của boss nhỏ nhất 900 ms (≥ bản thường 900) `trace-out/tiara/boss2/*-hard-ref.jsonl`. Lưu ý: máu boss bản Khó = bản thường (5980/19305/21915/30218/5580), chỉ Rất khó tăng +10% (6578/21236/24107/33240/6138); TC ghi "HP/đòn tăng" nhưng test chỉ đòi `≥` và `atk` tăng ở Rất khó |
| TC-M4X-10-2 | vitest `regionBosses.test.ts` (3 nghề) + trace Khó/Rất khó × Pháp sư | Pass (đơn vị + log) | `regionBosses.test.ts` 32/32 đạt (có `bot 3 nghề thắng, báo trước ≥ 0,8 s`); Pháp sư hạ 10/10 trận Khó + Rất khó, báo trước boss nhỏ nhất 900 ms, ngã 0. Cấp hero 10/20/30/40/50 (trần 50) |
| TC-M4X-11-1 | vitest `boss.test.ts` + trace Pháp sư tay trắng cấp 40 đánh Hiệp Sĩ Máy, bossHp ép vào GĐ2 | Pass (đơn vị + log) | `trace-out/tiara/boss2/gear_citadel-keepphase-weak.jsonl`: ngã ở GĐ2 (tick 1682, boss 55,6%) → boss ngủ lại (tick 1766) ở **65,0%** = mốc đầu pha 2, không về 100%. Chỉ 1 ca ngã GĐ2 (Hiệp Sĩ); Cua GĐ2 50% do vitest |
| TC-M4X-12-1 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |
| TC-M4X-12-2 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |
| TC-M4X-13-1 | vitest quests.test.ts | TBD · phần đạt | `quests.test.ts` 18/18 đạt (15 ca khớp tên). TC ghi "Thiếu": test chỉ phủ một phần kỳ vọng, phần còn lại chưa có test/log: TBD · QC |
| TC-M4X-13-2 | vitest quests.test.ts | Pass (đơn vị) | `quests.test.ts` 18/18 đạt (1 ca khớp tên) |
| TC-M4X-14-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-14-2 | vitest quests.test.ts | Pass (đơn vị) | `quests.test.ts` 18/18 đạt (1 ca khớp tên) |
| TC-M4X-14-3 | vitest rewards.test.ts | Pass (đơn vị) | `rewards.test.ts` 20/20 đạt (1 ca khớp tên) |
| TC-M4X-15-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-16-1 | vitest craftRegions.test.ts | Pass (đơn vị) | `craftRegions.test.ts` 3/3 đạt (1 ca khớp tên) |
| TC-M4X-16-2 | vitest economy.test.ts | Pass (đơn vị) | `economy.test.ts` 44/44 đạt (2 ca khớp tên) |
| TC-M4X-17-1 | vitest craftRegions.test.ts | Pass (đơn vị) | `craftRegions.test.ts` 3/3 đạt (1 ca khớp tên) |
| TC-M4X-18-1 | vitest craftRegions.test.ts | Pass (đơn vị) | `craftRegions.test.ts` 3/3 đạt (1 ca khớp tên) |
| TC-M4X-19-1 | vitest craftRegions.test.ts | Pass (đơn vị) | `craftRegions.test.ts` 3/3 đạt (1 ca khớp tên) |
| TC-M4X-20-1 | vitest economy.test.ts | Pass (đơn vị) | `economy.test.ts` 44/44 đạt (2 ca khớp tên) |
| TC-M4X-20-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-21-1 | vitest economy.test.ts | Pass (đơn vị) | `economy.test.ts` 44/44 đạt (2 ca khớp tên) |
| TC-M4X-21-2 | vitest craftRegions.test.ts | Pass (đơn vị) | `craftRegions.test.ts` 3/3 đạt (1 ca khớp tên) |
| TC-M4X-22-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-22-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-23-1 | vitest `story.test.ts` (ca `vùng sau · <mã>`) | TBD · phần đạt | `story.test.ts` 75/75 đạt, gồm 48 ca "vùng sau · <mã nhiệm vụ>" (bot hoàn thành chuỗi nhiệm vụ cốt truyện từng vùng sau, sinh mê cung hợp lệ). TC ghi "Thiếu": phần cảnh/lời thoại/UI chưa có test: TBD · QC |
| TC-M4X-23-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-24-1 | vitest `story.test.ts` (ca `vùng sau · <mã>`) | TBD · phần đạt | `story.test.ts` 75/75 đạt, gồm 48 ca "vùng sau · <mã nhiệm vụ>". TC ghi "Thiếu": phần ngoài sim (cảnh, lời thoại, UI) chưa có test: TBD · QC |
| TC-M4X-25-1 | vitest items.test.ts | Pass (đơn vị) | `items.test.ts` 14/14 đạt (1 ca khớp tên) |
| TC-M4X-25-2 | vitest items.test.ts | Pass (đơn vị) | `items.test.ts` 14/14 đạt (1 ca khớp tên) |
| TC-M4X-26-1 | vitest heroGear.test.ts | Pass (đơn vị) | `heroGear.test.ts` 19/19 đạt (1 ca khớp tên) |
| TC-M4X-26-2 | vitest heroGear.test.ts | Pass (đơn vị) | `heroGear.test.ts` 19/19 đạt (1 ca khớp tên) |
| TC-M4X-26-3 | vitest heroGear.test.ts | Pass (đơn vị) | `heroGear.test.ts` 19/19 đạt (1 ca khớp tên) |
| TC-M4X-27-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-27-2 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |
| TC-M4X-31-1 | vitest skillTrial.test.ts | TBD · phần đạt | `skillTrial.test.ts` 5/5 đạt (1 ca khớp tên). TC ghi "Thiếu": test chỉ phủ một phần kỳ vọng, phần còn lại chưa có test/log: TBD · QC |
| TC-M4X-31-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-32-1 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |
| TC-M4X-33-1 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |
| TC-M4X-34-1 | vitest generate.test.ts | TBD · phần đạt | `generate.test.ts` 7/7 đạt (5 ca khớp tên). TC ghi "Thiếu": test chỉ phủ một phần kỳ vọng, phần còn lại chưa có test/log: TBD · QC |
| TC-M4X-35-1 | trace `boss:sun_moon_castle\|d=very_hard` Pháp sư cấp 50 | TBD · phần đạt | Pháp sư hạ Rồng Rất khó (tick 11002, 0 ngã, máu 33240 = +10%); `Rất khó cấp 50` (cấp boss) và "4 boss tăng cơ chế" TC ghi chờ code: TBD · QC/Dev |
| TC-M4X-36-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4X-36-2 | `node tools/check-boundaries.mjs` | TBD · phần đạt | Lệnh in `boundaries: OK` (mã thoát 0). Kỳ vọng còn lại "0 thay đổi `src/sim` lõi khi thêm vùng" cần so sánh diff giữa các vùng, không kiểm được bằng log: TBD · QC |
| TC-BOSS-05-1 | Trace sim `boss:forest`, Pháp sư cấp 10, đồ chuẩn, bot, không god, 18000 tick | Pass (log, Pháp sư) | `trace-out/tiara/boss2/forest-normal-ref.jsonl`: hạ boss ở tick 9275 (154,6 s), 0 lần ngã, đổi pha 2 ở tick 6025 (hp 49,3%); 3 hạt × bossHp: `trace-out/tiara/boss/forest-phase-p6b{1,2,3}.jsonl` đều hạ boss. Hộ vệ/Xạ thủ: vitest `boss.test.ts` đạt |
| TC-DATA-04-1 | vitest `character.test.ts` | Pass (đơn vị) | `character.test.ts` 13/13 đạt, gồm "chỉ số Hộ vệ trâu nhất, Pháp sư nhiều mana nhất ở mọi cấp" (Pháp sư: mana 90 + 6/cấp, đo trong trace ở §4) |
| TC-CLASS-02-2 | Phần sim: trace Rừng × Pháp sư, 3 hạt; phần trình duyệt không chạy (cấm Chrome) | TBD (phần UI) · phần sim Pass | Pháp sư (không phải Xạ thủ): K trừ 14 mana mỗi lần (mọi cast: 14), bot xong Rừng 3/3 hạt (72,7–90,3 s): `trace-out/tiara/forest-mage-p6b{1,2,3}.jsonl`. Bước UI (chọn nghề, bấm) cần Chrome: TBD · QT-3 · cấm Chrome |
| TC-CLASS-07-1 | như TC-BOSS-05-1 (Pháp sư) + vitest `boss.test.ts` | Pass (log + đơn vị) | Pháp sư hạ Gấu Rêu cấp 10, 0 lần ngã (≤ 1): `boss2/forest-normal-ref.jsonl` tick 9275; `boss.test.ts` 11/11 đạt |
| TC-CLASS-08-2 | vitest character.test.ts | Pass (đơn vị) | `character.test.ts` 13/13 đạt (1 ca khớp tên) |
| TC-M4MINE-15-1 | vitest `regionBosses.test.ts` + trace `boss:crystal_mine` Pháp sư | Pass (đơn vị + log) | Báo trước boss Cua đo 900–1000 ms (`lane` 900–1000, `circle` 900): trong 0,8 s ±0,1 tại biên 0,9; trace không ghi tên đòn Kẹp nên chưa tách riêng Kẹp Đập 3×2 (xem BUG-T-06); Pháp sư 0 ngã. `trace-out/tiara/boss2/crystal_mine-normal-ref.jsonl` |
| TC-M4MINE-15-2 | vitest `crab.test.ts` (có ca bot mage) + trace Pháp sư | Pass (đơn vị, gồm Pháp sư); log TBD | `crab.test.ts` 5/5 đạt, gồm "bot mage dùng xe mỏ lật cua ở GĐ1 rồi thắng". Trace Pháp sư hạ Cua (tick 6532) nhưng không ghi trạng thái ngửa/lõi tím nên không kiểm riêng bằng log |
| TC-M4SWAMP-15-1 | vitest `regionBosses.test.ts`, `mushroom.test.ts` + trace `boss:mist_swamp` Pháp sư | Pass (đơn vị + log) | Dậm Bùn: vòng `circle` r=176 px (2,75 ô) báo 1000 ms (trong 0,8–1,0 s); `mushroom.test.ts` 5/5 đạt (gồm "bot mage thắp 3 đèn, nối 2 cầu rồi thắng"); Pháp sư hạ Nấm tick 8101, 0 ngã, qua cả 3 pha. `trace-out/tiara/boss2/mist_swamp-normal-ref.jsonl`. Chân lún 2,0 s không ghi trong trace |
| TC-QUEST-05-2 | không chạy | TBD | Chỉ có ca e2e (quests.spec.ts) cần Chrome + dev server (cấm trong P6B): TBD · QT-3 · chạy ở lượt có Chrome |
| TC-M4GEAR-15-1 | vitest regionBosses.test.ts | Pass (đơn vị) | `regionBosses.test.ts` 32/32 đạt (4 ca khớp tên) |
| TC-M4GEAR-15-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4GEAR-16-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4GEAR-16-2 | vitest knight.test.ts | Pass (đơn vị) | `knight.test.ts` 6/6 đạt (1 ca khớp tên) |
| TC-M4GEAR-17-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4GEAR-17-2 | vitest knight.test.ts | Pass (đơn vị) | `knight.test.ts` 6/6 đạt (1 ca khớp tên) |
| TC-M4GEAR-18-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4GEAR-18-2 | vitest `knight.test.ts` + trace `boss:gear_citadel` Pháp sư | Pass (đơn vị + log) | `knight.test.ts` 6/6 đạt, gồm "bot mage thắng, có quỳ nạp lõi ở GĐ3"; trace Pháp sư có trạng thái `kneel:p3` (120 mẫu) rồi hạ boss: `boss2/gear_citadel-normal-ref.jsonl` pha 3 ở tick 8114, kill 9725 |
| TC-M4GEAR-19-1 | vitest boss.test.ts | TBD · phần đạt | `boss.test.ts` 11/11 đạt (1 ca khớp tên). TC ghi "Thiếu": test chỉ phủ một phần kỳ vọng, phần còn lại chưa có test/log: TBD · QC |
| TC-M4GEAR-19-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-15-1 | vitest regionBosses.test.ts | Pass (đơn vị) | `regionBosses.test.ts` 32/32 đạt (4 ca khớp tên) |
| TC-M4CASTLE-15-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-16-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-16-2 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-17-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-17-2 | vitest `dragon.test.ts` | Pass (đơn vị) | `dragon.test.ts` 5/5 đạt (đêm thu tầm nhìn còn 5 ô, 4 đèn góc). Trace không ghi tầm nhìn nên không có số đo log |
| TC-M4CASTLE-18-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-18-2 | vitest `dragon.test.ts` + trace `boss:sun_moon_castle` Pháp sư | Pass (đơn vị + log) | `dragon.test.ts` 5/5 đạt, gồm "bot mage thắng bằng gương ở GĐ3"; Pháp sư vào pha 3 (tick 5700) và hạ rồng (tick 9603), 0 ngã: `boss2/sun_moon_castle-normal-ref.jsonl` |
| TC-M4CASTLE-18-3 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-19-1 | không chạy | TBD | TC ghi "Thiếu": chưa có test tự động và trace chưa ghi dữ liệu này: TBD · QC/Dev bổ sung test hoặc UT thủ công |
| TC-M4CASTLE-19-2 | Thủ công: không chạy được qua log | UT · người xem/nghe | Cần mắt/tai người hoặc thiết bị thật (hoạt hình, âm, chậm hình, bố cục); QT-3 chuyển người thử |


## 9. TBD và UT còn lại (lý do + người nhận)
- **UT (8)**: JUICE-05-1, MEM-01-2, M4X-12-1, M4X-12-2, M4X-27-2, M4X-32-1, M4X-33-1, M4CASTLE-19-2: cảm giác/nhạc/hoạt hình/âm, cần người xem nghe (QT-3 chuyển người thử).
- **TBD vì chỉ có ca e2e, cần Chrome + dev server (cấm trong P6B)** (5): FIRE-01-2, MEM-01-1, PARENT-03-1, PARENT-04-1, QUEST-05-2. PIC: QT-3 khi có lượt Chrome.
- **Pass phần đơn vị, phần e2e TBD** (12): JUICE-01-1, JUICE-04-1, JUICE-06-1, FIRE-01-1, FIRE-02-1, FIRE-03-1, FIRE-04-1, PARENT-01-1, ALBUM-01-1, ALBUM-02-1, ALBUM-03-1, M4X-06-2. PIC: QT-3 (Chrome).
- **TBD vì TC ghi "Thiếu" (chưa có test, trace chưa ghi dữ liệu)** (29): M4X-01-2, M4X-02-1, M4X-02-2, M4X-03-2, M4X-04-1, M4X-05-1, M4X-05-2, M4X-08-2, M4X-14-1, M4X-15-1, M4X-20-2, M4X-22-1, M4X-22-2, M4X-23-2, M4X-27-1, M4X-31-2, M4X-36-1, M4GEAR-15-2, M4GEAR-16-1, M4GEAR-17-1, M4GEAR-18-1, M4GEAR-19-2, M4CASTLE-15-2, M4CASTLE-16-1, M4CASTLE-16-2, M4CASTLE-17-1, M4CASTLE-18-1, M4CASTLE-18-3, M4CASTLE-19-1. PIC: QC viết thêm test hoặc Dev bổ sung trường trace (BUG-T-06).
- **TBD một phần đạt** (9): M4X-07-2, M4X-13-1, M4X-23-1, M4X-24-1, M4X-31-1, M4X-34-1, M4X-35-1, M4X-36-2, M4GEAR-19-1 (đã nêu phần đạt trong bảng; phần còn lại QC).
- **TBD khác** (2): BAL-03-1, CLASS-02-2 (BAL-03-1 cần `PARTY_BALANCE=1`, bot xoay nghề; CLASS-02-2 bước UI cần Chrome; M4X-23-1/24-1 xem bảng).
- **Chưa chạy**: kỹ năng L (Vòng Băng) và Space (Bão Ánh Sáng) cho Pháp sư: bot không dùng, cần ca dựng riêng (Blocked ở P6A cho bé mới; với sim có thể làm ở P6C).

## 10. Đề xuất
1. PO: quyết bé không đồ có phải đối tượng cân bằng boss (BUG-T-02: chết 1 đòn từ Đầm trở đi, 106–155% máu); nếu có, giảm sát thương hoặc cấp áo giáp tối thiểu.
2. Dev: để trace ghi sự kiện đổi ô (`cdoor`, `mrubble`, `lstair`), `blocked`, cờ `targetable`, tên đòn boss, cờ khóa cửa ra (BUG-T-05, BUG-T-06); thêm logic sửa cầu vào bot hoặc để bot báo "không có đường" (BUG-T-07).
3. QT-3: chạy L/Space ở sim (P6C); chạy lại e2e có Chrome cho các ca TBD. (`OBSERVE-PhapSu.md` §1 đã sửa tốc độ đạn bật lệch 250/263 → 280/294, v1.01.)

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: 18 trace 6 map × 3 hạt + trace phụ (boss, gương, mana, T-01), số đo, kết luận T-01/T-02/T-03, kết quả 115 TC | Tiara (QT-3) |
