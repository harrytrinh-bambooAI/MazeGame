# OBSERVE · Pháp sư (Kem) · 6 map
Phiên bản: v1.01 · 2026-12-13 · Tiara (QT-3)

Ghi chú quan sát chơi thật bằng UI trên Chrome (Playwright, channel chrome, headless) với nghề **Pháp sư**, nhân vật Kem, vũ khí khởi đầu gậy phép (`wand`). Code = nhánh `docs/us-ac-tc` (khớp main). Chưa sửa code/US/AC/TC. Khuôn theo `OBSERVE-XaThu.md` (Anna); chỗ trùng với Xạ thủ chỉ ghi khác biệt.

## 0. Cách đo và giới hạn
- Dev server riêng cổng 5233; viewport chính 667×375, kiểm lại một số màn ở 932×430 (không cuộn dọc ở cả hai, scrollY=0, scrollHeight = innerHeight). Hồ sơ trình duyệt riêng mỗi lượt, cấu hình/script tạm nằm ngoài repo (`/tmp/tiara-p6a`).
- Mỗi map sinh `gen:<vùng>:p6a` (cùng hạt giống với ca Xạ thủ của Anna → cùng bố cục, vị trí quái, cửa, chìa). Bé được cấp EXP bằng `dev.grant` để đủ cấp vùng (Rừng cấp 5–6, Mỏ 16, Đầm 24, Thành 33, Lâu Đài 43). Bật `god` (bất tử) để quan sát hết đòn; bot (`autoplay`, tua x4–x6) chơi từ đầu tới lối ra.
- Số đo thời gian lấy từ mô phỏng (`world.time`), bộ ghi trong trang mỗi bước mô phỏng (như Anna). Báo trước/ra đòn/hồi lấy trung vị trên mọi lần quan sát (lượt bot + ca 1-1); lượt bot tua nhanh làm tròn thô nên ra đòn của quái đánh nhanh có thể trống.
- Không chơi tay từng giây (headless, không mắt người, fps phần mềm 24–29): TC cần cảm giác, âm thanh, chuyển động liên tục ghi UT.
- Ba thao tác dùng hook dev, người chơi thật không làm được, ghi rõ ở chỗ dùng: (1) đặt `world.time` để nhảy ngày/đêm; (2) ép `level.quests=[{difficulty:'hard'}]` để bật Rùa Long ở chế độ Khó; (3) đặt máu boss để xem đổi pha.
- Ảnh nằm ở `test-results-p6a-tiara/` (đường dẫn trong tệp này tính từ `Docs/qa/`).

## 1. Pháp sư: điều khiển, đạn phép, mana (chung mọi map)
- **Chỉ số** (`classes.json`): máu 85 (+9/cấp), **mana 90 (+6/cấp)**, công 11 (+2,4/cấp), thủ 4, tốc độ 200 px/s (≈3,1 ô/s, bằng Hộ vệ, chậm hơn Xạ thủ 215). Đo ở cấp 3: máu 109, mana 106; cấp 16: máu 226; cấp 43: máu 469, mana 346, tốc độ 216. Vũ khí khởi đầu gậy phép; đánh thường tên 'Cầu Sáng' (`light_orb`).
- **HUD**: ba thanh góc trái: máu (xanh lá, có số `226 / 226`), **mana (xanh lơ, không có số)**, EXP (lime). Góc phải 4 nút lục giác: J = Cầu Sáng, K = 'Tia Lửa · 14' (số 14 = mana tiêu), L = 'Cấp 40' (khóa; ở cấp ≥ 40 đổi nhãn 'Nghi thức' tới khi làm xong nhiệm vụ nghi thức), nút dưới = 'Cấp 50'. Nút cao ~59 px × rộng ~47 px trên màn 667×375 (≥ 44 px). Ảnh: [hud-667-forest](../../test-results-p6a-tiara/hud-667-forest.png), [hud-932-forest](../../test-results-p6a-tiara/hud-932-forest.png).
- **Điều khiển**: WASD/mũi tên (cảm ứng: cần ảo trái), đánh thường J, kỹ năng K/L/Space, tương tác E. Có **tự nhắm** như Xạ thủ: bắn thì đạn quay về quái gần trong tầm nếu thấy được; không thì bay thẳng theo hướng mặt (đo: hướng đạn (0,62; 0,79) khi quái chếch, (1; −0,05) khi quái ngay trước).
- **Chu trình đánh thường (gậy)**: bấm J → khởi (windup) 214 ms (chậm lại, hệ số đi 0,45) → nhả đạn → hồi (recover) 214 ms (cấu hình `combat.json`). Chu kỳ ≈ 0,43 s.
- **Đường đạn phép thường (Cầu Sáng)**: **thẳng**, 400 px/s (đo đúng 400), bán kính 9 px, **tầm 6 ô** (cấu hình 6; đo: đạn xuất phát cách tâm ~7 px, `rangeLeft` đầu 377 px, đạn tan sau ≈ 380 px; Xạ thủ 7 ô, nhanh 560). Số đo: Rừng bắn dọc 306 px/766 ms rồi tiếp tục tới hết tầm; Mỏ bay 380 px rồi tan ở (96, 503). **Dừng ngay biên tường** (Rừng: bắn xuống từ (96,123) tan ở y=322,7 = mép tường ô y=5 (320); Đầm: tan ở y=389 sát tường ô y=6 (384)). Trúng quái thì tan (xuyên 0). Ảnh: [geom-forest-wall-a](../../test-results-p6a-tiara/geom-forest-wall-a.png), [geom-mist_swamp-longRun-a](../../test-results-p6a-tiara/geom-mist_swamp-longRun-a.png), [geom-crystal_mine-longRun-a](../../test-results-p6a-tiara/geom-crystal_mine-longRun-a.png).
- **Kỹ năng K (Tia Lửa, bản nhập môn)**: cast 285 ms cấu hình (đo: `skillCast` → đạn ra 300 ms), đạn lửa 420 px/s, tầm 7 ô (`rangeLeft` 441), bán kính 11, **nổ lan 72 px × 0,6 sát thương** quanh điểm trúng; mana **14**, hồi chiêu **3,5 s** (đo khoảng cách tối thiểu giữa hai lần cast 3,53 s). Chưa mở Cầu Lửa/Lửa Nảy (cần gói kỹ năng), Vòng Băng (L, cấp 40 + nghi thức), Bão Ánh Sáng (Space, cấp 50): không thể thử bằng bé mới, ghi Blocked.
- **Mana** (đo ở cấp 3, mana tối đa 106, Rừng, bé đứng yên, bắn K liên tục mỗi khi hết hồi chiêu): (a) **đánh thường không tốn mana** (6 phát: 106 → 106); (b) K tiêu 14/lần; (c) **hồi 2 mana/giây** (0,2 mỗi 100 ms mô phỏng); (d) 24 phát K liên tục thì mana xuống ~14 và **phát thứ 25 bị từ chối** (`skillFail` lý do `mana`) ở t≈114,7 s mô phỏng; sau đó chỉ cast được khi mana đủ 14 lại, nên cách nhau ~7 s (đo các lần cast sau đó: 110,5 → 117,4 → 121,8 → 130,3 s). Khi bị từ chối do hồi chiêu thì lý do `cooldown` (50 lần trong ca). Trong lượt bot đầy đủ mana không bao giờ cạn (mana nhỏ nhất đo: Rừng 103, Mỏ 156, Đầm 175, Thành 272, Lâu Đài 242 — hồi 2/s vượt mức tiêu của bot). Chỉ ca bé chỉ bắn kỹ năng liên tục mới hết mana. Ảnh: [mana-00-full](../../test-results-p6a-tiara/mana-00-full.png), [mana-01-het-mana](../../test-results-p6a-tiara/mana-01-het-mana.png), [mana-02-end](../../test-results-p6a-tiara/mana-02-end.png).
- **Quái chung**: 4 kiểu tấn công theo báo trước → ra đòn → hồi: telegraph (cam, ≥ 600 ms theo `minTelegraphMs`) → active → recover → cooldown, đo khớp cấu hình ±1 bước 16 ms (xem bảng từng map).
- **Khiên Lăng Kính (Golem Khiên, Tê Tê, Nấm Chiến Giáp, Lính Khiên): đạn phép bật lệch** (đo ở Mỏ, Golem Khiên Lăng Kính, bé bắn thẳng từ 2 ô): đạn tới mặt trước ở y≈333, tạo viên mới `harmless` bay sang bên (280 px/s với Cầu Sáng; 294 px/s với Tia Lửa (= 0,7 × tốc độ đạn; P6B đo bằng trace, bản v1.00 ghi 250/263 do đo thô trên UI)), máu quái không đổi (221 → 221), phát tín hiệu `blocked` + hiệu ứng `glance`. Ảnh: [glance-basic](../../test-results-p6a-tiara/glance-basic.png), [glance-K](../../test-results-p6a-tiara/glance-K.png).
- **Mai gương Rùa Long (chỉ màn Khó; ép bằng hook)**: **ban ngày** đạn phép (Cầu Sáng và Tia Lửa đều là `magic`) **không bị dội**, quái trúng đạn (máu 677 → 638 sau một Tia Lửa); **ban đêm** (hoàng hôn tính là đêm) cả hai loại bị dội: mai lóe (`enemyFx mirror`), đạn mới của **quái** bay ngược về bé **chậm bằng nửa** (đo 210 px/s với Tia Lửa 420, 200 px/s với Cầu Sáng 400), có vạch cam đứt nét báo đường bay (thấy trên ảnh), trúng bé gây số sát thương đỏ (-92) và viền đỏ màn hình; quái không mất máu (677 → 677). Chỉ 1 viên dội / 0,6 s mỗi rùa. Ảnh: [mirror-day-K](../../test-results-p6a-tiara/mirror-day-K.png), [mirror-night-basic](../../test-results-p6a-tiara/mirror-night-basic.png), [mirror-night-K](../../test-results-p6a-tiara/mirror-night-K.png). Lưu ý: đo bằng quái đứng 4 ô trước bé; chưa đo viên dội khi bé né.

## 2. Làng Đom Đóm (`village`, 27×19 ô)
Căn cứ an toàn, không quái. Pháp sư mới (cấp 3: máu 109, mana 106, công 20) vào ở ô (13,11) như Xạ thủ; Đèn Trụ (13,8); HUD đủ 4 nút kỹ năng như §1, 0 pageerror. Không đo lại NPC/cổng (Anna đã đo; cùng map). Ảnh: [village-00-start](../../test-results-p6a-tiara/village-00-start.png). Không có TC Thủ công trong phạm vi.

## 3. Rừng Đom Đóm (`gen:forest:p6a`, bé cấp 5–6)
**Bố cục.** Lưới 26×26 ô (1 ô = 64 px). Điểm đầu (23,13), lối ra (23,8). 2 cửa (10,4) (10,19); 2 chìa (3,18) (8,8); 3 rương (23,23) (23,18) (3,23); 1 bẫy gai (20,13); 3 điểm an toàn (23,13) (8,18) (13,3). Sơ đồ tường: `test-results-p6a-tiara/map-forest.txt`.
**Chơi từ đầu tới lối ra** (bot, bất tử, x4): hoàn thành (`victory`), mô phỏng 89,9 s (57,8 s thực), diệt hết 6 quái, EXP +618, vàng +167, 0 pageerror.

**Quái** (đo ở 1x trong ca 1-1 và lượt bot; trung vị):

| Quái | Số | Vai·kiểu | Đi/đuổi | Thấy/kích hoạt (ô) | Báo trước cfg → đo (trung vị, n) | Ra đòn → hồi (đo, ms) | Vị trí mẫu |
|---|---|---|---|---|---|---|---|
| Sói Thép Rêu (`moss_wolf`) | 2 | melee·dasher | 60/110 | 6 / 3.5 | 600 → 617 (n=5) | cfg 420→1000; đo 433 → 1008 | [(19, 3), (13, 16)] |
| Bọ Pháo Lá (`leaf_beetle`) | 2 | ranged·shooter | 55/80 | 7 / 6 | 600 → 600 (n=7) | cfg 100→500; đo None → 517 | [(3, 13), (23, 19)] |
| Tê Tê Giáp Lá (`leaf_pangolin`) | 2 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 717 (n=4) | cfg 300→1500; đo 317 → 1517 | [(16, 19), (7, 22)] |

**Đạn của quái**: Bọ Pháo Lá 200 px/s, bán kính 8, bay thẳng theo hướng khóa lúc báo trước, quãng dài nhất 507 px (tầm 8 ô = 512).

**Đạn của bé**: Cầu Sáng 400 px/s tầm ~6 ô; Tia Lửa 420 px/s tầm 7 ô (§1). Quan sát: bé bắn kiểu 'kéo – bắn – lùi'; bé (200 px/s) nhanh hơn mọi quái đuổi (≤ 110 px/s). Bot dùng K 6 lần trong lượt (mana nhỏ nhất 103/124).

**Quan sát chơi thật.** Bé vào ở điểm an toàn (23,13); Bọ Pháo Lá ở cách 6,0 ô đã báo trước ở 17 ms (tái hiện BUG-A-03). Sói Thép Rêu rình 60 px/s, thấy bé (≤ 6 ô) thì đuổi 110 px/s; vào 3,5 ô báo trước 0,6 s, lao 3,5 ô (~0,43 s) rồi đứng thở 1,0 s (lúc đó bé bắn thoải mái). Tê Tê Giáp Lá chậm (45/70) có khiên mặt trước, báo 0,7 s rồi húc 1,6 ô, hồi 1,5 s. Bọ Pháo Lá đứng xa bắn đạn chậm: báo 0,6 s, bắn, hồi 0,5 s, nghỉ 1,4 s.

**Ảnh**: [forest-00-start](../../test-results-p6a-tiara/forest-00-start.png), [forest-A01-tele0-es1-hs0](../../test-results-p6a-tiara/forest-A01-tele0-es1-hs0.png), [forest-A03-tele0-es0-hs1](../../test-results-p6a-tiara/forest-A03-tele0-es0-hs1.png), [forest-B-moss_wolf-3-shot-a](../../test-results-p6a-tiara/forest-B-moss_wolf-3-shot-a.png), [forest-B-leaf_pangolin-3-shot-a](../../test-results-p6a-tiara/forest-B-leaf_pangolin-3-shot-a.png), [forest-B-leaf_beetle-4-skillK](../../test-results-p6a-tiara/forest-B-leaf_beetle-4-skillK.png), [forest-A-end](../../test-results-p6a-tiara/forest-A-end.png).

## 4. Mỏ Pha Lê (`gen:crystal_mine:p6a`, bé cấp 16)
**Bố cục.** 37×37 ô. Điểm đầu (3,21), lối ra (27,15). 2 cửa (34,24) (12,25); 2 chìa (33,3) (33,27); 4 rương (27,21) (3,27) (27,27) (21,15); 1 cửa pha lê + 1 công tắc pha lê, 2 đá đổ, 2 xe mỏ, 2 cần xe mỏ, 2 nút đặt lại xe, 5 vùng nguy hiểm, 4 bẫy gai; 4 điểm an toàn (3,21) (15,27) (27,33) (33,21). Sơ đồ: `map-crystal_mine.txt`.
**Chơi từ đầu tới lối ra** (bot, bất tử): lượt 120 s thực (x4) còn 1 quái chưa tới lối ra; lượt dài (x6, 270 s thực tối đa): **hoàn thành**, mô phỏng 215,8 s (81,7 s thực), diệt hết 22 quái, EXP +4960, vàng +766, 0 pageerror. Ảnh [full-crystal_mine-00-start](../../test-results-p6a-tiara/full-crystal_mine-00-start.png), [full-crystal_mine-A02-tele0-es2-hs1](../../test-results-p6a-tiara/full-crystal_mine-A02-tele0-es2-hs1.png), [full-crystal_mine-A-end](../../test-results-p6a-tiara/full-crystal_mine-A-end.png).

**Quái**:

| Quái | Số | Vai·kiểu | Đi/đuổi | Thấy/kích hoạt (ô) | Báo trước cfg → đo (trung vị, n) | Ra đòn → hồi (đo, ms) | Vị trí mẫu |
|---|---|---|---|---|---|---|---|
| Golem Khiên Lăng Kính (`golem_khien`) | 7 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 717 (n=28) | cfg 300→1500; đo 283 → 1517 | [(9, 7), (10, 10), (27, 7), (34, 7)] |
| Golem Đấm Thạch (`golem_dam`) | 5 | melee·slam | 60/110 | 6 / 1.3 | 1000 → 1000 (n=3) | cfg 100→1000; đo None → 1000 | [(10, 9), (9, 19), (14, 21), (34, 26)] |
| Tinh Thể Phóng Mảnh (`tinh_the`) | 6 | ranged·fan | 55/80 | 7 / 6 | 1000 → 1017 (n=19) | cfg 100→600; đo None → 617 | [(28, 8), (34, 8), (20, 15), (22, 15)] |
| Trụ Cộng Hưởng (`tru_cong_huong`) | 4 | support·support | 30/50 | 6 / 0.1 | 1000 → 1017 (n=3) | cfg 0→300; đo None → 317 | [(25, 9), (22, 14), (15, 19), (7, 31)] |

**Đạn của quái**: Tinh Thể bắn **quạt 3 viên** (lệch 16°), 210 px/s, bán kính 8, quãng dài nhất 508 px. Báo trước 1,0 s dài hơn ở Rừng. Golem Khiên Lăng Kính bật lệch đạn phép (xem §1).

**Quan sát chơi thật.** Tinh Thể (7 ô) bắn quạt từ xa: bé nên đứng lệch trục; Golem Đấm Thạch báo trước 1,0 s đập vùng 1,5 ô quanh nó, chỉ kích hoạt khi bé tới 1,3 ô; Trụ Cộng Hưởng (hỗ trợ) đi chậm 30/50, báo 1,0 s (hồi sinh/hỗ trợ), nên ưu tiên diệt. Bot lấy chìa ở (33,3)/(33,27) rồi qua cửa; mana nhỏ nhất 156/226. 22 quái nhiều gấp 3,5 lần Rừng nên thời gian qua màn 216 s.

**Ảnh**: [crystal_mine-00-start](../../test-results-p6a-tiara/crystal_mine-00-start.png), [crystal_mine-A02-tele0-es2-hs1](../../test-results-p6a-tiara/crystal_mine-A02-tele0-es2-hs1.png), [crystal_mine-B-golem_khien-3-shot-a](../../test-results-p6a-tiara/crystal_mine-B-golem_khien-3-shot-a.png), [crystal_mine-B-tinh_the-3-shot-a](../../test-results-p6a-tiara/crystal_mine-B-tinh_the-3-shot-a.png), [crystal_mine-B-golem_dam-1-wait](../../test-results-p6a-tiara/crystal_mine-B-golem_dam-1-wait.png), [geom-crystal_mine-longRun-a](../../test-results-p6a-tiara/geom-crystal_mine-longRun-a.png), [tc-crystal_mine-667x375-night-safe](../../test-results-p6a-tiara/tc-crystal_mine-667x375-night-safe.png).

## 5. Đầm Lầy Sương (`gen:mist_swamp:p6a`, bé cấp 24)
**Bố cục.** 43×43 ô. Điểm đầu (39,21), lối ra (33,3). 3 cửa (24,7) (6,13) (23,36); 3 chìa (27,33) (3,3) (21,3); 5 rương (39,15) (9,27) (9,33) (27,21) (27,27); 11 vùng sương, 11 đèn đầm, 3 vũng bùn, 3 cầu hở + 2 cầu mảnh, 2 vùng nguy hiểm, 4 bẫy gai; 4 điểm an toàn (39,21) (21,33) (9,15) (27,9). Sơ đồ: `map-mist_swamp.txt`.
**Chơi từ đầu tới lối ra** (bot, bất tử, x6): **hoàn thành**, mô phỏng 313 s (117 s thực), còn 4 quái sống ở lối ra (không cần diệt hết), EXP +8838, vàng +1252, 0 pageerror. Lượt 120 s thực x4 chưa tới (còn 12 quái). Ảnh [full-mist_swamp-00-start](../../test-results-p6a-tiara/full-mist_swamp-00-start.png), [full-mist_swamp-A04-tele1-es0-hs0](../../test-results-p6a-tiara/full-mist_swamp-A04-tele1-es0-hs0.png), [full-mist_swamp-A-end](../../test-results-p6a-tiara/full-mist_swamp-A-end.png).

**Quái**:

| Quái | Số | Vai·kiểu | Đi/đuổi | Thấy/kích hoạt (ô) | Báo trước cfg → đo (trung vị, n) | Ra đòn → hồi (đo, ms) | Vị trí mẫu |
|---|---|---|---|---|---|---|---|
| Nấm Phun Bào Tử (`nam_bao_tu`) | 10 | ranged·lob | 55/80 | 7 / 6 | 1000 → 1000 (n=27) | cfg 100→700; đo None → 700 | [(14, 1), (37, 2), (33, 16), (4, 20)] |
| Nấm Lao Sương (`nam_lao`) | 11 | melee·burrow | 60/110 | 6 / 4.5 | 1000 → 1217 (n=30) | cfg 100→2000; đo None → 2017 | [(16, 1), (41, 4), (40, 2), (33, 15)] |
| Nấm Chiến Giáp (`nam_dam`) | 6 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 717 (n=12) | cfg 300→1500; đo 283 → 1508 | [(38, 3), (13, 29), (32, 31), (9, 37)] |
| Nấm Đèn Hồi Năng (`nam_den`) | 1 | support·support | 40/60 | 6 / 0.1 | 1000 → 1017 (n=1) | cfg 0→300; đo None → 317 | [(31, 31)] |

**Quan sát chơi thật.** Quái báo trước dài nhất 1,0–1,2 s (Nấm Lao Sương chui đất báo 1,2 s đo, cấu hình 1,0 — chênh 0,2 s giống Anna 1,19 s; ra đòn nhanh rồi **hồi 2,0 s**). Nấm Phun Bào Tử ném (lob) vùng bào tử 1,1 ô, nán 2,5 s, làm chậm 0,6×. Nấm Chiến Giáp có khiên, báo 0,7 s, húc 1,6 ô, hồi 1,5 s. Quái báo trước đầu tiên ở 3,08 s (có đệm, không như BUG-A-03). Sương/đèn: bé thấy xung quanh hẹp ở đêm (thông báo 'Màn đêm buông xuống – tầm nhìn thu hẹp. Đi gần trạm an toàn để thấy rõ hơn.'). Ảnh: [mist_swamp-00-start](../../test-results-p6a-tiara/mist_swamp-00-start.png), [mist_swamp-B-nam_dam-3-shot-a](../../test-results-p6a-tiara/mist_swamp-B-nam_dam-3-shot-a.png), [tc-mist_swamp-667x375-night-start](../../test-results-p6a-tiara/tc-mist_swamp-667x375-night-start.png), [tc-mist_swamp-667x375-mlamp-a](../../test-results-p6a-tiara/tc-mist_swamp-667x375-mlamp-a.png), [geom-mist_swamp-longRun-a](../../test-results-p6a-tiara/geom-mist_swamp-longRun-a.png).

## 6. Thành Cổ Bánh Răng (`gen:gear_citadel:p6a`, bé cấp 33)
**Bố cục.** 55×55 ô. Điểm đầu (51,27), lối ra (39,3). 4 cửa (14,12) (4,24) (23,36) (42,50); 4 chìa (51,45) (51,3) (3,39) (3,3); 6 rương (15,51) (45,3) (27,9) (23,13) (23,25) (21,51); 39 tường bánh răng, 12 vùng nguy hiểm + 12 cần, 35 băng chuyền, 2 phòng xoay + 4 cần + 2 nút đặt lại + 2 cổng, 19 bẫy gai; 5 điểm an toàn (51,27) (39,51) (21,33) (3,21) (15,9). Sơ đồ: `map-gear_citadel.txt`.
**Chơi từ đầu tới lối ra**: **Blocked (BUG-T-01)**. Bot 346 s mô phỏng (130 s thực x4) vẫn quanh (50,25), 77/78 quái còn, 0 chìa, mana không đổi. Thử lại bằng bản dò (`probe`): cùng kết quả (đứng ở (50,25)/(50,26) suốt 290 s, 3–4 Pháo Bánh Răng ở 4–5 ô, đường ngắm có, ba con ở trạng thái `attack`/`telegraph`). Bé thật bắn được ở ca 1-1 (4/4 loại có đạn). Phần còn lại của map chưa đi (cần Dev xem bot Pháp sư hoặc người chơi tay).

**Quái** (đo từ lượt bot và ca 1-1):

| Quái | Số | Vai·kiểu | Đi/đuổi | Thấy/kích hoạt (ô) | Báo trước cfg → đo (trung vị, n) | Ra đòn → hồi (đo, ms) | Vị trí mẫu |
|---|---|---|---|---|---|---|---|
| Pháo Bánh Răng (`phao_banh_rang`) | 33 | ranged·rivet | 55/80 | 7 / 6 | 1000 → 1000 (n=170) | cfg 100→700; đo 550 → 717 | [(11, 5), (10, 4), (13, 1), (47, 5)] |
| Lính Máy Dây Cót (`linh_cot`) | 27 | melee·saw | 60/110 | 6 / 1.5 | 1100 → 1100 (n=7) | cfg 600→2000; đo 600 → 2000 | [(8, 2), (14, 3), (46, 4), (8, 7)] |
| Thợ Vặn Ốc (`tho_van_oc`) | 6 | support·support | 40/60 | 6 / 0.1 | 1000 → None (n=0) | cfg 0→300; đo None → None | [(14, 2), (26, 7), (25, 11), (46, 16)] |
| Lính Khiên Thành Lũy (`linh_khien`) | 12 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 700 (n=2) | cfg 300→1500; đo 283 → 1500 | [(32, 10), (37, 16), (43, 15), (17, 20)] |

**Đạn của quái**: Pháo Bánh Răng bắn **loạt 3 viên** cách 260 ms, 170 px/s, bán kính 7, quãng dài nhất 507 px; báo 1,0 s → ra đòn ~0,55 s (loạt) → hồi 0,7 s; Lính Máy Dây Cót vung cưa 2 ô, báo 1,1 s → ra đòn 0,6 s → hồi 2,0 s. 33 Pháo trên 78 quái: dày hơn Rừng 11 lần.

**Quan sát chơi thật.** Sàn tấm thép có ô bu-lông tròn cam và lưới thoát hơi; tường khối đồng viền cam, đèn đỏ báo ở tường sáng cả khi đêm (ảnh đêm). Ở cấp 33 máu 379 / mana 286 (bé không dùng mana ở lượt kẹt). Ảnh: [gear_citadel-00-start](../../test-results-p6a-tiara/gear_citadel-00-start.png), [gear_citadel-A-end](../../test-results-p6a-tiara/gear_citadel-A-end.png), [gear_citadel-B-linh_khien-3-shot-a](../../test-results-p6a-tiara/gear_citadel-B-linh_khien-3-shot-a.png), [tc-gear_citadel-932x430-day](../../test-results-p6a-tiara/tc-gear_citadel-932x430-day.png), [tc-gear_citadel-932x430-night-safe](../../test-results-p6a-tiara/tc-gear_citadel-932x430-night-safe.png), [geom-gear_citadel-longRun-a](../../test-results-p6a-tiara/geom-gear_citadel-longRun-a.png).

## 7. Lâu Đài Nhật Nguyệt (`gen:sun_moon_castle:p6a`, bé cấp 43)
**Bố cục.** 67×67 ô. Điểm đầu (3,39), lối ra (27,21). 5 cửa (54,1) (36,20) (60,28) (19,42) (39,42); 5 chìa (33,9) (57,33) (33,27) (51,9) (45,21); 7 rương (21,9) (33,3) (63,3) (63,33) (63,57) (57,57) (27,39); 69 cửa áp lực + 72 đĩa áp lực, 4 cổng ánh sáng, 2 thấu kính, 2 gương, 2 bộ thu, 6 cầu thang tầng, 12 vùng nguy hiểm, 18 bẫy gai; 6 điểm an toàn (3,39) (21,45) (39,39) (63,27) (51,3) (33,21). Sơ đồ: `map-sun_moon_castle.txt`.
**Chơi từ đầu tới lối ra**: **Blocked (BUG-A-01 tái hiện)**. Bot 306,8 s mô phỏng (130 s thực x4) tới (35,35) từ ~211 s rồi đứng; còn 52/68 quái, 0 chìa. Bot đã vào sâu hơn Thành Cổ (đi tới (46,46), (42,50), (23,4)) nên các cơ chế phòng áp lực chưa kiểm hết.

**Quái**:

| Quái | Số | Vai·kiểu | Đi/đuổi | Thấy/kích hoạt (ô) | Báo trước cfg → đo (trung vị, n) | Ra đòn → hồi (đo, ms) | Vị trí mẫu |
|---|---|---|---|---|---|---|---|
| Long Phun Tia Nguyệt (`long_phun`) | 19 | ranged·beam | 55/80 | 7 / 6 | 1000 → 1017 (n=133) | cfg 500→800; đo 517 → 817 | [(16, 1), (17, 5), (58, 3), (59, 3)] |
| Rùa Long (`long_khien`) | 14 | shield·rammer | 45/70 | 5 / 2.2 | 700 → 717 (n=11) | cfg 300→1500; đo 300 → 1517 | [(17, 2), (58, 7), (50, 17), (17, 20)] |
| Long Giáp Nhật Thực (`long_giap`) | 31 | melee·dive | 60/110 | 6 / 5 | 1000 → 1217 (n=79) | cfg 100→2000; đo None → 2017 | [(64, 2), (17, 11), (14, 10), (28, 9)] |
| Xà Long Nhật Quang (`xa_long`) | 4 | support·support | 40/60 | 6 / 0.1 | 1000 → None (n=0) | cfg 0→300; đo None → None | [(62, 2), (40, 7), (51, 29), (41, 58)] |

**Đạn và đòn của quái**: Long Phun Tia Nguyệt bắn **tia** (beam, rộng 34 px): báo 1,0 s → ra đòn 0,5 s → hồi 0,8 s; Long Giáp Nhật Thực lao (dive) cú đáp 1,3 ô, báo 1,0 s (đo 1,2 s) → hồi 2,0 s; Rùa Long khiên gương (xem §1: ban ngày đạn phép xuyên, ban đêm dội ở màn Khó); Xà Long Nhật Quang hỗ trợ.

**Quan sát chơi thật.** Vào màn, vòng cam báo trước quanh bé ở khung đầu (Long Giáp ở 5,0 ô báo ở 17 ms: BUG-A-03). Sàn đá chàm khảm kim cương vàng **mỗi 1 ô** (BUG-T-04), tường đá trắng viền vàng. Đêm: vùng sáng quanh bé màu kem/trắng. Ảnh: [sun_moon_castle-00-start](../../test-results-p6a-tiara/sun_moon_castle-00-start.png), [sun_moon_castle-A-end](../../test-results-p6a-tiara/sun_moon_castle-A-end.png), [sun_moon_castle-B-long_giap-3-shot-a](../../test-results-p6a-tiara/sun_moon_castle-B-long_giap-3-shot-a.png), [tc-sun_moon_castle-667x375-day](../../test-results-p6a-tiara/tc-sun_moon_castle-667x375-day.png), [tc-sun_moon_castle-932x430-day](../../test-results-p6a-tiara/tc-sun_moon_castle-932x430-day.png), [tc-sun_moon_castle-667x375-night-safe](../../test-results-p6a-tiara/tc-sun_moon_castle-667x375-night-safe.png), [mirror-night-K](../../test-results-p6a-tiara/mirror-night-K.png).

## 8. Boss từng vùng (phòng `boss:<vùng>`, Pháp sư, bot bất tử x2)
Ảnh mở: [boss-forest-00-start](../../test-results-p6a-tiara/boss-forest-00-start.png), [boss-crystal_mine-00-start](../../test-results-p6a-tiara/boss-crystal_mine-00-start.png), [boss-mist_swamp-00-start](../../test-results-p6a-tiara/boss-mist_swamp-00-start.png), [boss-gear_citadel-00-start](../../test-results-p6a-tiara/boss-gear_citadel-00-start.png), [boss-sun_moon_castle-00-start](../../test-results-p6a-tiara/boss-sun_moon_castle-00-start.png).

| Boss | Máu · ngưỡng pha | Chu trình pha 1 (đo, ms) | Pha 2 (đo) | Ghi chú |
|---|---|---|---|---|
| Gấu Rêu (Rừng) | 5580 · 50% | recover 900–1217 → walk 700 → `telegraph_charge` 1000 → `charge` 780–2500 → recover | `phase_change` 2000; thêm `telegraph_cannon` 1000 → `vent` 2000 (mở sơ hở); `stunned` 3000 (sau `charge`); vẫn có `telegraph_charge` 1000 | Bot hạ máu 5580 → 4174 trong 156 s (chậm: Pháp sư tầm 6 ô, bot ít lách). Ép máu 52% → qua pha 2 ở 6 s, **hạ được boss** (`defeated`) sau ~112 s. Ảnh [boss-forest-S04-telegraph_charge-p1](../../test-results-p6a-tiara/boss-forest-S04-telegraph_charge-p1.png), [bossPh-forest-S06-recover-p2](../../test-results-p6a-tiara/bossPh-forest-S06-recover-p2.png), [bossPh-forest-S09-telegraph_cannon-p2](../../test-results-p6a-tiara/bossPh-forest-S09-telegraph_cannon-p2.png), [bossPh-forest-S10-vent-p2](../../test-results-p6a-tiara/bossPh-forest-S10-vent-p2.png), [bossPh-forest-end](../../test-results-p6a-tiara/bossPh-forest-end.png) |
| Cua Xe Khoan (Mỏ) | 5980 · 50% | recover 900 → walk 700 → `telegraph_clamp` 900–917 (kẹp) hoặc `burrow` 700 → `telegraph_sweep` 1000 → `sweep` 1850 → `parked` 3500–5000 → `flipped` 3000 (lật ngửa = sơ hở) | chưa tới pha 2 trong ca (máu còn 3876) | Dải quét báo trước 1,0 s khớp TC-M4MINE-15-3 (bề rộng 2 ô chưa đo). Ảnh [boss-crystal_mine-S05-burrow-p1](../../test-results-p6a-tiara/boss-crystal_mine-S05-burrow-p1.png), [boss-crystal_mine-S06-sweep-p1](../../test-results-p6a-tiara/boss-crystal_mine-S06-sweep-p1.png), [boss-crystal_mine-S07-parked-p1](../../test-results-p6a-tiara/boss-crystal_mine-S07-parked-p1.png), [boss-crystal_mine-S08-flipped-p1](../../test-results-p6a-tiara/boss-crystal_mine-S08-flipped-p1.png) |
| Nấm Lò Phản Ứng (Đầm) | 21915 · 65%, 30% | recover 1200 → walk 700 → `telegraph_rain` 1000 → `open` 2000 (sơ hở); `telegraph_slam` 1000 → open | chưa tới (bot tạo ít sát thương: 21915 → 20935) | **Phòng đặt lại** sau `telegraph_slam` khi bật god (xem BUG-A-02 ở §9) |
| Hiệp Sĩ Máy (Thành) | 19305 · 65%, 30% | recover 900 → walk 700 → `telegraph_sweep` 900 hoặc `telegraph_slam` 1000 → `open` 2000 | chưa tới | Đứng yên cách 2 ô: **bé cấp 33 (379 máu) ngã trong một đòn** `telegraph_sweep` (BUG-T-02). Đặt lại phòng như Đầm |
| Rồng Vành Nhật Thực (Lâu Đài) | 30218 · 70%, 35% | recover 1217 → walk 700 → `telegraph_breath` 1000 → `open` 2000 | ép máu 72% → `phase_change` 2017 ms; thêm `telegraph_dive` **3000** (lao xuống), `telegraph_orbs` 900 → recover; vẫn có `telegraph_breath` 1000 | Pha 3 chưa quan sát (Blocked: cần ép máu tiếp 35%). Ảnh [bossPh-sun_moon_castle-S06-phase_change-p2](../../test-results-p6a-tiara/bossPh-sun_moon_castle-S06-phase_change-p2.png), [bossPh-sun_moon_castle-S09-telegraph_dive-p2](../../test-results-p6a-tiara/bossPh-sun_moon_castle-S09-telegraph_dive-p2.png), [bossPh-sun_moon_castle-S12-open-p2](../../test-results-p6a-tiara/bossPh-sun_moon_castle-S12-open-p2.png) |

- Chu trình điển hình: đi (~0,7 s) → báo trước 0,9–1,0 s (dive 3,0 s) → ra đòn/mở sơ hở (open 2,0 s) → hồi ~0,9–1,2 s. Pháp sư nên bắn vào lúc `open`/`recover`/`flipped`/`vent`/`stunned` và lùi khi `telegraph_*`.
- Bot Pháp sư không hạ nổi boss Đầm/Thành/Lâu Đài trong 100 s thực (2–3% máu): không phải lỗi game, dùng ép máu để xem pha; đổi pha pha 3 ghi Blocked.

## 9. Tái hiện bug của Anna với Pháp sư
| Bug Anna | Tái hiện với Pháp sư? | Chi tiết (số đo) | Ảnh |
|---|---|---|---|
| BUG-A-01 bot kẹt Thành Cổ / Lâu Đài | **Có (cả hai)** | Thành Cổ: kẹt **sớm hơn Anna**, ngay phòng đầu: bot đứng quanh ô (50,25) từ ~13 s tới 346 s mô phỏng (3 ô từ điểm đầu (51,27)), còn 77/78 quái, 0 chìa, **mana 286/286 không đổi (bot không bắn)** dù 3–4 Pháo/Lính ở 4–5 ô có đường ngắm (xem BUG-T-01). Lâu Đài: kẹt ở (35,35) từ ~211 s tới 306 s, còn 52/68 quái, 0 chìa (Anna: (35,25) từ 166 s). Bé thật bắn được ở cả hai map (4 ca 1-1 mỗi map có đạn), nên là lỗi bot hoặc cơ chế map, chưa là lỗi chơi | gear_citadel-A-end, sun_moon_castle-A-end |
| BUG-A-02 boss Đầm reset | **Có (khi bật god), kèm hai boss nữa** | Đầm: `telegraph_slam` → `open` → `idle` 1,4 s → `dormant`, bé về điểm đầu (10,15), máu boss 17780 → 21915 (đầy) ở t=52 s và 116 s; Thành Cổ: cùng chuỗi ở 38 s và 113 s (máu 18438 → 19305); Lâu Đài ở 54 s. **Không bật god**, bot Đầm 95 s: không reset (bé không bị trúng, máu 298 giữ nguyên, boss 21915 → 14290). **Không god + đứng yên** cạnh Hiệp Sĩ Máy: bé ngã (`down`) sau `telegraph_sweep` ở 3,4 s rồi phòng đặt lại, bé về (10,15). Kết luận: quy tắc đặt lại khi bé ngã là có; khi god, máu hiển thị vẫn đầy nhưng vẫn bị coi là ngã (BUG-T-03). Chưa có bằng chứng người chơi thật gặp lỗi | boss-mist_swamp-S14-telegraph_rain-p1, boss-gear_citadel-end, bossIdle-gear_citadel-S03-idle-p1, bossIdle-gear_citadel-S04-dormant-p1 |
| BUG-A-03 quái đánh ngay lúc vào màn | **Có (4/5 map; Đầm không)** | Quái báo trước đầu tiên (thời gian mô phỏng, khoảng cách tới bé): Rừng 17 ms Bọ Pháo Lá 6,0 ô; Mỏ 417 ms Tinh Thể 6,0 ô; Thành 250 ms Pháo Bánh Răng 5,9 ô; Lâu Đài 17 ms Long Giáp 5,0 ô (vòng cam quanh bé ở khung đầu); **Đầm 3,08 s** Nấm Phun 6,0 ô (có thời gian đệm). Pháp sư chậm hơn Xạ thủ (200 so 215 px/s) nên khó tránh hơn | forest-00-start, sun_moon_castle-00-start, crystal_mine-00-start, gear_citadel-00-start |
| BUG-A-04 kim cương Lâu Đài mỗi 1 ô | **Có** | Kim cương cách ~43 px = 1 ô ở 667×375 trên mọi ô (xem BUG-T-04) | sun_moon_castle-00-start, tc-sun_moon_castle-667x375-day |
| BUG-A-05 vạch dẫn Thành Cổ thiếu màu | **Có** | Ở ca khởi đầu và điểm an toàn Thành Cổ chỉ thấy vạch vàng/cam; không thấy lime/đỏ (2 ảnh, 2 điểm; chưa lấy mẫu 8 điểm như Anna) | gear_citadel-00-start, tc-gear_citadel-932x430-night-safe |
| BUG-A-06 'Mục tiêu' giống nhau mọi vùng | **Có** | "Tìm chìa khóa hình lá mở cổng" y hệt ở Mỏ, Đầm, Thành Cổ, Lâu Đài | tc-crystal_mine-667x375-night-safe, tc-mist_swamp-667x375-night-start, gear_citadel-00-start, sun_moon_castle-00-start |

## 10. Kết quả TC Thủ công liên quan (đã đối chiếu `Docs/qa/TC-*.md`)
| Mã TC | Map/điều kiện (Pháp sư) | Kết quả | Quan sát / lý do | Ảnh |
|---|---|---|---|---|
| TC-VIS-02-2 | Rừng (932×430) | Pass | Còn 18–20 s trước đêm hiện 'Sắp tối · 0:18' (chấm cam) ở góc phải, trước khi tầm nhìn co | [extra-vis-soon-932](../../test-results-p6a-tiara/extra-vis-soon-932.png), [extra-vis-dusk-mid-932](../../test-results-p6a-tiara/extra-vis-dusk-mid-932.png), [extra-vis-night-932](../../test-results-p6a-tiara/extra-vis-night-932.png) |
| TC-JUICE-05-1 | Rừng boss Gấu Rêu | UT | Hạ boss (ép máu còn 40 rồi bot bắn): thấy thông báo mở Xưởng/Cổng Mỏ, '+350 vàng', 'Lên cấp 7!'; chậm hình/boss vỡ mảnh/bé tạo dáng cần video, ảnh tĩnh không đủ | [extra-boss-win-1](../../test-results-p6a-tiara/extra-boss-win-1.png), [extra-boss-win-2](../../test-results-p6a-tiara/extra-boss-win-2.png), [extra-boss-win-3](../../test-results-p6a-tiara/extra-boss-win-3.png), [extra-boss-win-4](../../test-results-p6a-tiara/extra-boss-win-4.png) |
| TC-LOOT-06-2 | Rừng (667×375) | Blocked | HUD chỉ có J/K/L/Space, không có nút bình máu vì Pháp sư mới chưa có bình; cần QC/Dev cấp vật phẩm bình (dev.grant) rồi chạy lại | [hud-667-forest](../../test-results-p6a-tiara/hud-667-forest.png) |
| TC-M4MINE-06-2 | Mỏ (667×375, Pháp sư) | Pass | Đêm, đứng ở trạm an toàn: quanh trạm vẫn sáng, thấy phòng, không tối đen; thông báo 'Điểm an toàn: đã lưu tiến độ' | [tc-crystal_mine-667x375-night-safe](../../test-results-p6a-tiara/tc-crystal_mine-667x375-night-safe.png) |
| TC-M4MINE-15-3 | Mỏ boss Cua | UT | `telegraph_sweep` đo 1000–1017 ms khớp 1,0 s; bề rộng 2 ô chưa đo bằng ảnh | [boss-crystal_mine-S06-sweep-p1](../../test-results-p6a-tiara/boss-crystal_mine-S06-sweep-p1.png) |
| TC-M4MINE-14-2 | Mỏ | TBD | TBD · Tiara · chưa đo 'thấy cửa phòng boss từ 2 ngã rẽ' (cần đi tay tới cửa; ngoài ngân sách) |  |
| TC-M4MINE-07-2 | Mỏ | TBD | TBD · Tiara · không thấy máy khoan trong mê cung sinh `gen:crystal_mine:*`; cần biết máy khoan ở màn nào |  |
| TC-M4GEAR-01-1 | Thành Cổ (667×375) | Pass | Sàn tấm thép có ô bu-lông cam, lưới thoát hơi, vạch dẫn; tường khối đồng viền cam; 0 pageerror | [gear_citadel-00-start](../../test-results-p6a-tiara/gear_citadel-00-start.png) |
| TC-M4GEAR-01-2 | Thành Cổ (932×430) | UT | Không cuộn dọc (scrollY 0). Vạch dẫn 3 màu khu (đỏ/cam/lime): chỉ thấy vàng/cam ở 2 điểm (tái hiện BUG-A-05); không có ảnh mẫu `region-gear_citadel` để so | [tc-gear_citadel-932x430-day](../../test-results-p6a-tiara/tc-gear_citadel-932x430-day.png), [tc-gear_citadel-932x430-conveyor-a](../../test-results-p6a-tiara/tc-gear_citadel-932x430-conveyor-a.png) |
| TC-M4GEAR-07-1 | Thành Cổ đêm | UT | Thấy vùng sáng quanh trạm; thứ tự bật đèn xưởng lần lượt cần quay nhiều giây | [tc-gear_citadel-932x430-night-safe](../../test-results-p6a-tiara/tc-gear_citadel-932x430-night-safe.png) |
| TC-M4GEAR-07-2 | Thành Cổ đêm | UT | Đèn đỏ ở tường sáng rõ trong vùng tối (ảnh đêm); mã màu #FF4D2E chưa đối chiếu | [tc-gear_citadel-932x430-night-safe](../../test-results-p6a-tiara/tc-gear_citadel-932x430-night-safe.png) |
| TC-M4CASTLE-01-1 | Lâu Đài (667×375) | Fail | Mong đợi sàn có kim cương vàng 'mỗi 3 ô'; thực tế mỗi ô (~43 px = 1 ô) đều có kim cương; 0 pageerror. Nếu Designer xác nhận 'mỗi ô' là đúng ý thì sửa TC (BUG-T-04) | [tc-sun_moon_castle-667x375-day](../../test-results-p6a-tiara/tc-sun_moon_castle-667x375-day.png), [sun_moon_castle-00-start](../../test-results-p6a-tiara/sun_moon_castle-00-start.png) |
| TC-M4CASTLE-01-2 | Lâu Đài (932×430) | UT | Không cuộn dọc; chưa có ảnh mẫu `region-sun_moon_castle` để so | [tc-sun_moon_castle-932x430-day](../../test-results-p6a-tiara/tc-sun_moon_castle-932x430-day.png) |
| TC-M4CASTLE-08-2 | Lâu Đài đêm | UT | Đêm: vùng sáng quanh bé thấy rõ, màu kem/trắng chứ chưa rõ cyan; bán kính 2 ô/4,5 ô chưa đo | [tc-sun_moon_castle-667x375-night-safe](../../test-results-p6a-tiara/tc-sun_moon_castle-667x375-night-safe.png) |
| TC-M4CASTLE-07-1 | Lâu Đài | TBD | TBD · Tiara · bot kẹt (BUG-A-01) nên chưa đi dưới cầu tầng trên (6 cầu thang trong map) |  |
| TC-M4SWAMP-08-2 | Đầm đêm (667×375) | UT | Đêm: tầm nhìn co, có thông báo dẫn tới trạm an toàn; chưa kết luận 'thấy đèn từ xa và đi theo được' (cần đi tay quãng dài) | [tc-mist_swamp-667x375-night-start](../../test-results-p6a-tiara/tc-mist_swamp-667x375-night-start.png), [tc-mist_swamp-667x375-mlamp-a](../../test-results-p6a-tiara/tc-mist_swamp-667x375-mlamp-a.png) |
| TC-M4SWAMP-14-2 | Đầm | TBD | TBD · Tiara · chưa đo cửa phòng boss thấy từ 2 ngã rẽ |  |
| TC-M4SWAMP-24-2 | Đầm boss | UT | Âm bùn sủi tăng dần: headless không nghe được |  |
| TC-QUEST-03-2 | Rừng (667×375) | UT | Khung 'MỤC TIÊU · G: gợi ý' nằm trọn trong màn (x 425–653), không cuộn dọc; chưa đo nút mở gợi ý ≥ 44 px | [hud-667-forest](../../test-results-p6a-tiara/hud-667-forest.png) |
| TC-M4X-32-1 | Mọi map | UT | Ô kỹ năng kiểu lục giác (Lõi Lục Giác) hiển thị cao ~59 × rộng ~47 px ≥ 44 px ở 667×375; clip biến hình mini 0,8 s cần mở gói kỹ năng mới (Blocked với bé mới) | [hud-667-forest](../../test-results-p6a-tiara/hud-667-forest.png), [hud-932-forest](../../test-results-p6a-tiara/hud-932-forest.png) |
| TC-CORE-11-2 | Rừng | UT | Cần bé 5–10 tuổi thật tự chơi; headless không thay được |  |
| TC-RACE-05-2 | — | UT | Cần ngón tay trẻ thật qua bẫy nhịp; không đo được bằng bot |  |
| TC-MOBILE-07-2 | — | UT | Cài app trên máy thật: không làm được trong headless |  |
| TC-REL-01-2 | — | UT | Chơi offline trên máy thật: không làm được trong ca này |  |
| TC-M4GEAR-24-1 | Thành Cổ | UT | Nhạc ngày/đêm/boss: headless không nghe được |  |
| TC-M4CASTLE-23-1 | Lâu Đài | UT | Nhạc ngày/đêm/boss cuối: headless không nghe được |  |
| TC-M4X-12-1 | Mọi vùng 2–5 | UT | Crossfade nhạc ngày/đêm 8,0 s: không nghe được |  |
| TC-M4X-12-2 | Mọi vùng 2–5 | UT | Đổi nhạc khi vào/ra phòng boss: không nghe được |  |
| TC-FND-04-2 | — | TBD | TBD · Tiara · bấm `#debug-toggle` hết thời gian chờ ở lượt thử (máy bận); chưa đọc được bảng fps/p95 | |
| TC-FND-01-1 | — | TBD | TBD · Tiara · lệnh kiểm kiểu/phân lớp, không thuộc phạm vi UI Pháp sư (Helen QT-1) | |
| TC-FND-01-2 | — | TBD | TBD · Tiara · như trên | |
| TC-JRN-01-2 | — | TBD | TBD · Tiara · bé không bị lạc khi chọn Hành trình: cần bé thật, ngoài ca này | |
| TC-MEM-01-2 | — | TBD | TBD · Tiara · thẻ kỷ niệm không có dữ liệu cá nhân: chưa mở màn thẻ | |
| TC-ART-07-2 | — | TBD | TBD · Tiara · icon đổi biến thể: cần bộ biến thể kỹ năng, ngoài ca này | |
| TC-BAG-03-1 | — | TBD | TBD · Tiara · khung độ hiếm: chưa mở túi đồ | |
| TC-BAL-03-1 | — | TBD | TBD · Tiara · bot đo PARTY_BALANCE, ngoài CI thường (Anna/QC) | |
| TC-M4CASTLE-19-2 | — | TBD | TBD · Tiara · cảnh rồng được thanh tẩy: bot chưa hạ được Rồng | |
| TC-M4X-27-2 | — | TBD | TBD · Tiara · VFX theo số món bộ: chưa có trang bị bộ | |
| TC-M4X-33-1 | — | TBD | TBD · Tiara · cảnh kết thúc tuyến chính: chưa tới | |

Tổng: **39** TC thủ công đã đối chiếu (đúng bằng số TC `Thủ công` trong `TC-*.md`). Kết quả chạy: Pass 3, Fail 1, UT 19, Blocked 1 (cộng 24); TBD 15 (kèm PIC + lý do). Fail: 1 (TC-M4CASTLE-01-1). Không có TC Thủ công thuộc riêng Pháp sư hay '3 nghề' trong bộ TC hiện tại: các TC trên chạy bằng Pháp sư ở map tương ứng, kết quả không khác Xạ thủ (Anna) trừ khi ghi.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-13 | Sửa tốc độ đạn bật lệch §1 (250/263 → 280/294, theo trace P6B) | Tiara (QT-3) |
| v1.00 | 2026-12-13 | Bản đầu: 6 map Pháp sư (Chrome, 667×375 + 932×430), quái, đạn phép, mana, gương/khiên, boss, tái hiện bug Anna, kết quả TC Thủ công; lỗi ở `bugs/Tiara.md` | Tiara (QT-3) |
