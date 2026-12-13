# User Story · Mốc M4 (Vùng 2–5 + xuyên vùng)
Phiên bản: v1.04 · 2026-12-13 · Mia (PO-1); S2-a Mason (FE-3); MINE-18 Sven (FE-4); S2-d Will (FE-1); gộp Ben (TL-1)

Phạm vi: nội dung Vùng 2–5 và hệ thống xuyên vùng của M4 (Epic E15). Chỉ user story, chưa có AC/TC. Quy ước ở `Docs/product/stories/README.md`. Code M4 là "nền": Xong = có code và test tự động; Dở = có code một phần hoặc thiếu test; Chưa = chưa có code.

| Nhóm | Số US | Xong | Dở | Chưa |
|---|---|---|---|---|
| M4MINE | 23 | 20 | 3 | 0 |
| M4SWAMP | 24 | 9 | 13 | 2 |
| M4GEAR | 24 | 11 | 10 | 3 |
| M4CASTLE | 23 | 11 | 9 | 3 |
| M4X | 36 | 20 | 12 | 4 |
| **Tổng** | **130** | **71** | **47** | **12** |

## M4MINE · Vùng 2 · Mỏ Pha Lê (cấp 11–20, 35×35, Hầm khoan đường ray)
Nguồn: M4-REGIONS §1–§2, Input §7.1; PLAN §3 E15

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-M4MINE-01 | Là Bé, tôi muốn thấy hầm khoan có ray chạy dọc tuyến chính, tường đá mạch pha lê và ô gạch riêng của Mỏ để biết mình đã sang vùng mới | Xong | `src/game/view/MineView.ts` + `mineLights.ts` (ray dọc tuyến chính, `tiles_crystal_mine`); test `src/game/view/mineLights.test.ts` (AC-01-1: mọi đoạn giữa hai cửa có ≥ 1 ô ray, 30 màn); TC e2e 01-1/01-2 (ảnh `region-crystal_mine`) chờ QC chạy · S2-d Will | M4-REGIONS §2 ô gạch; PROGRESS "Tileset vùng 2–5" |
| US-M4MINE-02 | Là Bé, tôi muốn gạt công tắc để cửa pha lê cùng màu mở ra (có thể cần cả chuỗi công tắc) để đi tiếp qua hầm | Xong | `src/sim/mechanisms/crystal.ts`; test `src/sim/crystal.test.ts` | M4-REGIONS §2 cơ chế "Cửa pha lê" |
| US-M4MINE-03 | Là Bé, tôi muốn đẩy hoặc ngồi lên xe mỏ chạy trên ray, đổi bộ ghi để xe đi nhánh khác và bấm nút đặt lại để đưa xe về điểm đầu để vượt đoạn đường xa mà không bị kẹt | Xong | `src/sim/mechanisms/minecart.ts`; test `src/sim/minecart.test.ts` | M4-REGIONS §2 "Xe mỏ", "Ray + bộ ghi" |
| US-M4MINE-04 | Là Bé, tôi muốn dụ quái đứng lên ray rồi cho xe mỏ chạy qua làm nó choáng 2 giây để có cách hạ quái mạnh bằng trí khôn | Xong | `src/sim/mechanisms/minecart.ts`; test `src/sim/minecart.test.ts` | M4-REGIONS §2 "Quái + ray" |
| US-M4MINE-05 | Là Bé, tôi muốn thấy vòng cam và bóng to dần 1 giây trước khi đá rơi để kịp tránh bẫy | Xong | `src/sim/mechanisms/hazard.ts`; test `src/sim/hazard.test.ts` | M4-REGIONS §2 "Bẫy đá rơi" |
| US-M4MINE-06 | Là Bé, tôi muốn thấy đèn hầm tắt dần từng dãy ban đêm và đèn mỏ ở trạm sáng bán kính 2,5 ô để đêm trong hầm vẫn có chỗ dựa | Xong | `src/game/view/mineLights.ts` (6 dãy trái → phải, chập chờn 3 lần ≤ 2 lần/s rồi mờ, hết trong 45 s; giảm chuyển động mờ thẳng PD-419), `MineView.ts` (vòng sáng trạm 2,5 ô); tầm nhìn 9 → 4,5 ô và trạm sáng 2,5 ô có sẵn ở sim (`vision.ts`, `world.ts`); test `mineLights.test.ts` · S2-d Will | M4-REGIONS §2 "Ngày/đêm" |
| US-M4MINE-07 | Là Bé, tôi muốn thấy máy khoan khổng lồ làm địa danh, quay khi có điện và đứng yên khi mất điện để nhớ đường từng nhánh | Xong | `src/sim/maze/regions.ts` (máy khoan `deco` 3×2, 1 máy/nhánh lớn ≥ 3 ô, ≤ 4, mắt màu + biểu tượng PD-420; không dùng rng → golden không đổi); `MineView.ts` (clip `drill_idle` = drill_0/drill_1 khi có điện = dãy đèn còn sáng (*)); test `src/sim/crystal.test.ts` TC-M4MINE-07-1 (it.fails → it), `mineLights.test.ts` · S2-d Will | M4-REGIONS §2 "Máy khoan" |
| US-M4MINE-08 | Là Bé, tôi muốn gặp Golem Đấm Thạch giơ nắm đấm báo trước rồi nện sóng xung kích bán kính 1,5 ô, nắm đấm cắm đất 1 giây để biết lúc nào lùi và lúc nào đánh | Xong | `src/sim/enemyAttacks.ts`; `src/content/data/enemies.json`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §2.1 |
| US-M4MINE-09 | Là Bé, tôi muốn thấy Tinh Thể Phóng Mảnh chiếu 3 đường ngắm tím rồi mới phóng 3 mảnh theo quạt hẹp để nấp sau cột đá hoặc đứng giữa hai đường | Xong | `src/sim/enemies/mine.ts` (fan); `src/content/data/enemies.json`; test `src/sim/enemyAttacks.test.ts` › TC-M4MINE-09-1, 09-2 (S2-a: 3 ca đạt) | M4-REGIONS §2.1 |
| US-M4MINE-10 | Là Bé, tôi muốn thấy đạn bật lệch sang bên khi trúng mặt trước khiên Golem Khiên Lăng Kính (và đi vòng ra sau mới đánh trúng) để học cách đổi góc đánh | Xong | `src/sim/enemy.ts`; test `src/sim/heroGear.test.ts` | M4-REGIONS §2.1; PROGRESS 2026-10-24 |
| US-M4MINE-11 | Là Bé, tôi muốn thấy Trụ Cộng Hưởng ngân 1 giây rồi phủ khiên chặn 1 đòn lên quái, và hạ trụ thì mọi khiên vỡ để biết phải phá trụ trước | Xong | `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §2.1 |
| US-M4MINE-12 | Là Bé, tôi muốn gặp tinh anh Golem Thạch Anh Tím tách vỏ lộ lõi, nạp 1 giây rồi mọc hàng gai làm tường tạm chặn cả đạn để có trận khó nhớ nhất vùng | Xong | `src/sim/enemies/mine.ts` (quartz); `golem_thach_anh` trong `enemies.json`; test `src/sim/enemyAttacks.test.ts` › TC-M4MINE-12-1, 12-2 (S2-a: 5 ca đạt) | M4-REGIONS §2.1 |
| US-M4MINE-13 | Là Bé, tôi muốn quái Mỏ được xếp theo độ khó (nhóm 2–3 / Trụ sau cửa pha lê / Thạch Anh kèm Tinh Thể) để mỗi lần chơi lại có thử thách phù hợp | Xong | `src/sim/maze/params.ts` (bảng `difficulty`), `src/sim/maze/generate.ts`; test `src/sim/crystal.test.ts` › TC-M4MINE-13-1, 13-2 (S2-a: 5 ca đạt); golden không đổi (PD-421) | M4-REGIONS §2.1 "Biến thể độ khó" |
| US-M4MINE-14 | Là Bé, tôi muốn vào phòng Cua Xe Khoan có 2 đường ray, 2 công tắc tường trái và 3 cột pha lê để nấp, cửa phòng nhìn thấy từ xa và có điểm an toàn ngay ngoài cửa | Xong | `src/sim/bossArenas.ts`; test `src/sim/regionBosses.test.ts` | M4-REGIONS §2.2 "Phòng"; §1.3 |
| US-M4MINE-15 | Là Bé, tôi muốn đánh Cua Xe Khoan giai đoạn 1: né Kẹp Đập và Lướt Ngang, bấm công tắc cùng hàng cho xe mỏ đâm làm cua lật ngửa 3 giây lộ lõi để có cơ hội đánh tự do | Xong | `src/sim/boss/crab.ts`; test `src/sim/crab.test.ts` | M4-REGIONS §2.2 GĐ1 |
| US-M4MINE-16 | Là Bé, tôi muốn đánh Cua Xe Khoan giai đoạn 2: nấp cột pha lê trước Tia Lăng Kính và Mưa Pha Lê, cột nứt rồi vỡ sau 3 lần trúng, đứng công tắc 2 giây dựng lại cột, đánh lõi lúc cua quá nhiệt | Xong | `src/sim/boss/crab.ts`; test `src/sim/crab.test.ts` | M4-REGIONS §2.2 GĐ2 |
| US-M4MINE-17 | Là Bé, tôi muốn cua tự lật sau 2 lần lướt dù tôi chưa bấm công tắc để không bao giờ bị kẹt không đánh được boss | Xong | `src/sim/boss/crab.ts`; test `src/sim/crab.test.ts` | M4-REGIONS §2.2 chống kẹt (DEC) |
| US-M4MINE-18 | Là Bé, tôi muốn thấy cua được thanh tẩy (vỏ tím thành cyan, mắt đỏ thành cyan) và ở lại làm máy đào giúp thợ mỏ để chiến thắng có cảm giác cứu chứ không giết | Xong | `src/sim/boss/regionBosses.ts` (purifyTint); `src/game/view/bossPurify.ts`, `ActorView.ts` (BossView tô cyan khi hạ); `src/content/data/npcs.json` (npc crab cần boss:crystal_crab); `MazeScene.ts` (lời báo theo boss); test `src/sim/crab.test.ts` › TC-M4MINE-18-1/18-2, `src/game/view/bossPurify.test.ts` | M4-REGIONS §2.2 "Thanh tẩy" |
| US-M4MINE-19 | Là Bé, tôi muốn nhận nhiệm vụ Tìm chìa khóa mở cổng (1 chìa / 2 chìa hai nhánh / chuỗi cửa theo thứ tự) ở Mỏ để có việc phụ đi tìm trong hầm | Dở | `src/content/data/quests.json`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 2 |
| US-M4MINE-20 | Là Bé, tôi muốn phá lõi đỏ của cổng sinh quái pha lê (1 nguồn / tắt 2 trụ rồi đóng / nhiều cổng theo thứ tự) để quái thôi tràn ra và pha lê chuyển cyan | Xong | `src/sim/quests.ts`; `src/content/data/quests.json`; test `src/sim/mechStages.test.ts` | M4-REGIONS §6.1 loại 6 |
| US-M4MINE-21 | Là Bé, tôi muốn sửa xe mỏ (tìm bộ phận, lắp đúng chỗ, đổi ray, bảo vệ công trình) để mở đường vận chuyển trong hầm | Dở | `src/content/data/quests.json`; `src/sim/mechanisms/minecart.ts`; test `src/sim/minecart.test.ts` | M4-REGIONS §6.1 loại 10 |
| US-M4MINE-22 | Là Bé, tôi muốn làm nhiệm vụ cốt truyện chương Mỏ Pha Lê (MQ03–MQ04, Thợ mỏ Đá) từ nhận, thoại tới thanh tẩy boss để câu chuyện đi tiếp | Xong | `src/content/data/story.json`; test `src/sim/story.test.ts` | PROGRESS "Main quest build"; STORY-QUESTS |
| US-M4MINE-23 | Là Bé, tôi muốn nghe nhạc ngày (synth bass, kèn đồng) và đêm (pad lạnh, chuông pha lê) và nhạc boss riêng ở Mỏ để vùng có không khí riêng | Dở | `src/game/audio/tracks.ts` | M4-REGIONS §2 "Âm" |

## M4SWAMP · Vùng 3 · Đầm Lầy Sương (cấp 21–30, 45×45, Cầu thép & ống dẫn)
Nguồn: M4-REGIONS §1, §3; PLAN §3 E15

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-M4SWAMP-01 | Là Bé, tôi muốn đi trên ván cầu thép hẹp một ô giữa tường nước sâu và cọc ống để thấy rõ chỗ nào đi được, chỗ nào là nước | Dở | `src/sim/maze/regions.ts`; `art/src/regions.mjs`; test `tests/e2e/regions.spec.ts` | M4-REGIONS §3 ô gạch |
| US-M4SWAMP-02 | Là Bé, tôi muốn bước vào bùn thì đi chậm lại nhưng luôn có đường vòng không lội để không bị phạt khi không muốn chậm | Xong | `src/sim/mechanisms/mist.ts`; test `src/sim/mist.test.ts` | M4-REGIONS §3 "Nền bùn chậm" |
| US-M4SWAMP-03 | Là Bé, tôi muốn sương che bớt tầm nhìn nhưng không chặn đường, ban đêm vùng sáng không co dưới 4 ô để không bị mù hẳn | Xong | `src/sim/mechanisms/mist.ts`; `src/sim/vision.ts`; test `src/sim/vision.test.ts` | M4-REGIONS §3 "Sương"; PROGRESS FOG_MIN_SIGHT |
| US-M4SWAMP-04 | Là Bé, tôi muốn bật đèn tín hiệu để sương tan bán kính 3 ô và nối đủ mạng đèn để mở đường | Dở | `src/sim/mechanisms/mist.ts`; test `src/sim/mist.test.ts` | M4-REGIONS §3 "Đèn xua sương" |
| US-M4SWAMP-05 | Là Bé, tôi muốn thấy chỗ cầu gãy có tấm bóng ma viền cyan, tìm bộ phận ở nhánh khác rồi đặt vào để cầu nối lại và mở đường | Xong | `src/sim/mechanisms/bridge.ts`; test `src/sim/bridge.test.ts` | M4-REGIONS §3 "Cầu gãy" |
| US-M4SWAMP-06 | Là Bé, tôi muốn thấy bong bóng và vòng cam 1 giây trước khi mạch bùn phun, chu kỳ cố định 4 giây, để chọn lúc băng qua | Xong | `src/sim/mechanisms/hazard.ts`; test `src/sim/hazard.test.ts` | M4-REGIONS §3 "Mạch bùn phun" |
| US-M4SWAMP-07 | Là Bé, tôi muốn gạt cần van (đèn đỏ thành lime) và luôn gạt lại được để đặt lại, không phá lượt thử | Chưa | — | M4-REGIONS §3 "Cần gạt van" |
| US-M4SWAMP-08 | Là Bé, tôi muốn thấy đèn tín hiệu cam (sáng 2,5 ô) trên cọc xuyên sương làm địa danh và điểm dẫn đường ban đêm | Chưa | — | M4-REGIONS §3 "Ngày/đêm" |
| US-M4SWAMP-09 | Là Bé, tôi muốn gặp Nấm Búa Thép giơ búa 0,8 giây báo ô cam 2×2 rồi đập, búa cắm đất 1 giây để biết lúc né và lúc đánh | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §3.1 (code đang dùng tên Nấm Lao Sương) |
| US-M4SWAMP-10 | Là Bé, tôi muốn thấy Nấm Pháo Bào Tử nạp 0,7 giây rồi bắn quả bào tử bay chậm có vệt hồng thấy được trong sương để né ngang hoặc nấp sau cọc ống | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §3.1 |
| US-M4SWAMP-11 | Là Bé, tôi muốn thấy Nấm Khiên Mũ chắn phía trước, lóe trắng khi húc và có điểm sáng vàng sau lưng là chỗ yếu để vòng ra sau đánh | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §3.1 |
| US-M4SWAMP-12 | Là Bé, tôi muốn thấy Nấm Đèn Hồi Năng sáng dần 1 giây rồi trải vòng hồi bán kính 1,5 ô để hạ nó trước hoặc kéo quái ra khỏi vòng | Xong | `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §3.1 |
| US-M4SWAMP-13 | Là Bé, tôi muốn gặp tinh anh Nấm Ảo Sương chui vào sương rồi trồi lên đúng vòng hồng–cam báo 1 giây và đứng thở 2 giây để dồn sát thương | Dở | `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §3.1 |
| US-M4SWAMP-14 | Là Bé, tôi muốn vào bãi đầm boss có 3 đèn tín hiệu cổ và các đảo nối bằng cầu, cửa phòng nhìn thấy từ xa và điểm an toàn ngay ngoài cửa | Xong | `src/sim/bossArenas.ts`; test `src/sim/regionBosses.test.ts` | M4-REGIONS §3.2 "Phòng" |
| US-M4SWAMP-15 | Là Bé, tôi muốn đánh Nấm Lò Phản Ứng giai đoạn 1: né Dậm Bùn và Bắn Bào Tử, đi chậm một nửa trên bùn tím tan sau 6 giây, đánh khi chân boss lún 2 giây | Xong | `src/sim/boss/mushroom.ts`; test `src/sim/mushroom.test.ts` | M4-REGIONS §3.2 GĐ1 |
| US-M4SWAMP-16 | Là Bé, tôi muốn đánh giai đoạn 2: tránh dải Lốc Bào Tử trong sương tối, đứng cạnh đèn 1 giây để thắp, đủ 3 đèn thì sương tan và cánh kẹt 3 giây | Dở | `src/sim/boss/mushroom.ts`; test `src/sim/mushroom.test.ts` | M4-REGIONS §3.2 GĐ2 |
| US-M4SWAMP-17 | Là Bé, tôi muốn đánh giai đoạn 3: né Sóng Bùn luôn chừa 1 khe, sửa 2 đoạn cầu bằng cách đứng ô lime 2 giây để cánh khựng 4 giây cho tôi đánh lõi | Dở | `src/sim/boss/mushroom.ts`; test `src/sim/mushroom.test.ts` | M4-REGIONS §3.2 GĐ3 |
| US-M4SWAMP-18 | Là Bé, tôi muốn thấy nấm được thanh tẩy (sương tím tan thành đốm sáng, cầu tiếp theo tự nối) và ở lại làm trạm lọc sương | Dở | `src/sim/boss/base.ts`; `src/game/scenes/MazeScene.ts`; test `src/sim/boss.test.ts` | M4-REGIONS §3.2 "Thanh tẩy" |
| US-M4SWAMP-19 | Là Bé, tôi muốn hộ tống NPC qua đầm (đoạn ngắn / nhiều điểm dừng + phục kích / chọn tuyến, mở vật cản) để làm nhiệm vụ Hộ tống | Dở | `src/content/data/quests.json`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 4 |
| US-M4SWAMP-20 | Là Bé, tôi muốn tìm bộ phận và sửa cầu gãy trong nhiệm vụ Sửa cầu để mở đường qua đầm | Xong | `src/sim/mechanisms/bridge.ts`; `src/content/data/quests.json`; test `src/sim/bridge.test.ts` | M4-REGIONS §6.1 loại 10 |
| US-M4SWAMP-21 | Là Bé, tôi muốn theo dấu chân trên bùn (có dấu giả) để bắt quái trộm đồ và lấy lại vật tư | Dở | `src/content/data/quests.json`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 13 |
| US-M4SWAMP-22 | Là Bé, tôi muốn thắp sáng mê cung bản Rất khó bằng cách nối mạng đèn xua sương để mở đường | Dở | `src/content/data/quests.json`; `src/sim/mechanisms/mist.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 9; §3 Rất khó |
| US-M4SWAMP-23 | Là Bé, tôi muốn làm nhiệm vụ cốt truyện chương Đầm Lầy Sương (MQ05–MQ06, Bà Sậy và Miên) để câu chuyện đi tiếp | Xong | `src/content/data/story.json`; test `src/sim/story.test.ts` | PROGRESS "Main quest build"; STORY-QUESTS |
| US-M4SWAMP-24 | Là Bé, tôi muốn nghe nhạc ngày (marimba) và đêm (cello) và nhạc boss riêng ở Đầm, bùn sủi tăng dần trước khi phun | Dở | `src/game/audio/tracks.ts` | M4-REGIONS §3 "Âm" |

## M4GEAR · Vùng 4 · Thành Cổ Bánh Răng (cấp 31–40, 55×55, Xưởng dây chuyền)
Nguồn: M4-REGIONS §1, §4; PLAN §3 E15

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-M4GEAR-01 | Là Bé, tôi muốn thấy sàn tấm thép, tường khối máy đai đồng và vạch dẫn màu theo khu (đỏ, cam, lime) để không lạc trong thành xám | Dở | `src/sim/maze/regions.ts`; `art/src/regions.mjs`; test `tests/e2e/regions.spec.ts` | M4-REGIONS §4 ô gạch |
| US-M4GEAR-02 | Là Bé, tôi muốn thấy tường đổi chỗ báo trước bằng vạch nhấp nháy rồi mới trượt, không bao giờ trượt đè lên tôi để mê cung "sống" mà luôn còn đường | Xong | `src/sim/mechanisms/gear.ts`; test `src/sim/gear.test.ts` | M4-REGIONS §4 "Tường đổi chỗ" |
| US-M4GEAR-03 | Là Bé, tôi muốn bật máy ổn định (điểm neo) để giữ tường quanh đó luôn mở và không bao giờ chặn lối vào trạm sạc | Xong | `src/sim/mechanisms/gear.ts`; test `src/sim/mechStages.test.ts` | M4-REGIONS §4; §6.1 loại 15 |
| US-M4GEAR-04 | Là Bé, tôi muốn gạt cần để phòng xoay 3×3 quay 90° mỗi lần (người đứng trên đĩa xoay cùng, nút lime đặt lại) để mở đường tới rương | Xong | `src/sim/mechanisms/rotroom.ts`; test `src/sim/rotroom.test.ts` | M4-REGIONS §4 "Phòng xoay" |
| US-M4GEAR-05 | Là Bé, tôi muốn thấy 3 đèn báo rồi búa piston đập theo chu kỳ 3 giây và gạt cần để tắt búa để qua hành lang bẫy an toàn | Xong | `src/sim/mechanisms/hazard.ts`; test `src/sim/hazard.test.ts` | M4-REGIONS §4 "Búa piston" |
| US-M4GEAR-06 | Là Bé, tôi muốn băng chuyền đẩy tôi theo mũi tên (đi ngược được nhưng chậm) để dùng nó di chuyển nhanh hoặc đưa hộp đè công tắc | Dở | `src/sim/mechanisms/conveyor.ts`; test `src/sim/hazard.test.ts` | M4-REGIONS §4 "Băng chuyền" (chưa có hộp đè công tắc) |
| US-M4GEAR-07 | Là Bé, tôi muốn thấy đèn xưởng bật lần lượt ban đêm và đèn đỏ cảnh báo của tường và bẫy luôn sáng trong tối để đêm vẫn đọc được cơ cấu | Chưa | — | M4-REGIONS §4 "Ngày/đêm" |
| US-M4GEAR-08 | Là Bé, tôi muốn thấy đoạn tường vừa đổi chỗ chớp vàng 2 giây trên bản đồ nhỏ để cập nhật đường đi | Chưa | — | M4-REGIONS §4 "Tường đổi chỗ" |
| US-M4GEAR-09 | Là Bé, tôi muốn gặp Lính Chốt Búa giơ búa 4 khung báo ô cam 2×2, van vai phụt hơi, rồi đánh khi búa cắm đất | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §4.1 |
| US-M4GEAR-10 | Là Bé, tôi muốn thấy Pháo Thủ Đinh Tán chiếu tia ngắm đỏ 0,8 giây rồi bắn 3 đinh tán bay chậm để bước ngang hoặc nấp sau cột | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §4.1 |
| US-M4GEAR-11 | Là Bé, tôi muốn thấy Khiên Bánh Răng chặn phía trước, quay chậm theo tôi, van hơi sau lưng sáng cam sau cú đập để phản đòn | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §4.1 (code: Lính Khiên Thành Lũy) |
| US-M4GEAR-12 | Là Bé, tôi muốn thấy Thợ Vặn Ốc nối tia sửa hồi giáp cho 1 đồng đội và tia đứt khi bị tường chắn để biết hạ thợ trước | Xong | `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §4.1 |
| US-M4GEAR-13 | Là Bé, tôi muốn gặp tinh anh Đội Trưởng Dây Cót mở giáp ngực xoay cưa bán kính 2 ô rồi quá nhiệt phụt hơi để ngắt đòn bằng khống chế | Dở | `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §4.1 (hiện mới có biến hình tinh anh chung) |
| US-M4GEAR-14 | Là Bé, tôi muốn quái phối theo độ khó (Thợ đi kèm Khiên, quái đánh theo nhịp bẫy, Đội Trưởng chỉ huy) để mỗi lần chơi lại khó hơn | Chưa | — | M4-REGIONS §4.1 "Độ khó" |
| US-M4GEAR-15 | Là Bé, tôi muốn vào phòng ngai vàng Hiệp Sĩ Máy có 4 cột bánh răng để nấp (không dùng tường đổi chỗ ngoài cơ chế trận), cửa phòng nhìn thấy từ xa | Xong | `src/sim/bossArenas.ts`; test `src/sim/regionBosses.test.ts` | M4-REGIONS §4.2 "Phòng" |
| US-M4GEAR-16 | Là Bé, tôi muốn đánh Hiệp Sĩ Máy giai đoạn 1: khiên chặn phía trước nên đi vòng ra sau, đánh hông và lưng khi khiên cắm 2 giây sau Nện Khiên | Xong | `src/sim/boss/knight.ts`; test `src/sim/knight.test.ts` | M4-REGIONS §4.2 GĐ1 |
| US-M4GEAR-17 | Là Bé, tôi muốn đánh giai đoạn 2: né Pháo Hơi Nước khi tường đổi chỗ theo chu kỳ, đánh lúc vai xả hơi 3 giây | Xong | `src/sim/boss/knight.ts`; test `src/sim/knight.test.ts` | M4-REGIONS §4.2 GĐ2 |
| US-M4GEAR-18 | Là Bé, tôi muốn đánh giai đoạn 3: né Lốc Bánh Răng chừa 2 khe khi sàn ngoài xoay kéo tôi theo chiều kim đồng hồ, đánh lõi khi boss quỳ nạp 4 giây | Xong | `src/sim/boss/knight.ts`; test `src/sim/knight.test.ts` | M4-REGIONS §4.2 GĐ3 |
| US-M4GEAR-19 | Là Bé, tôi muốn thấy hiệp sĩ được thanh tẩy (quỳ cắm kiếm, mắt đỏ thành cyan), mở cổng thành và ở lại làm NPC hộ vệ | Dở | `src/sim/boss/base.ts`; `src/game/scenes/MazeScene.ts`; test `src/sim/boss.test.ts` | M4-REGIONS §4.2 "Thanh tẩy" |
| US-M4GEAR-20 | Là Bé, tôi muốn giữ cổng làng khỏi quái (2 đợt một hướng / 2 lối vào / luân phiên nhiều lối + sửa cổng) trong nhiệm vụ Bảo vệ cổng làng | Dở | `src/content/data/quests.json`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 5 |
| US-M4GEAR-21 | Là Bé, tôi muốn vượt hành lang bẫy bằng cách tắt cơ cấu bẫy (1 / 2 / chọn đường và vô hiệu một phần) trong nhiệm vụ Vượt hành lang bẫy | Dở | `src/content/data/quests.json`; `src/sim/mechanisms/hazard.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 12 |
| US-M4GEAR-22 | Là Bé, tôi muốn bật máy ổn định (1 máy / 2 máy khi hành lang đổi chỗ / mạng máy theo trình tự + bảo vệ) trong nhiệm vụ Ổn định mê cung sống | Xong | `src/sim/quests.ts`; `src/sim/mechanisms/gear.ts`; test `src/sim/mechStages.test.ts` | M4-REGIONS §6.1 loại 15 |
| US-M4GEAR-23 | Là Bé, tôi muốn làm nhiệm vụ cốt truyện chương Thành Cổ Bánh Răng (MQ07–MQ08, Ốc Vít) để câu chuyện đi tiếp | Xong | `src/content/data/story.json`; test `src/sim/story.test.ts` | PROGRESS "Main quest build"; STORY-QUESTS |
| US-M4GEAR-24 | Là Bé, tôi muốn nghe nhạc ngày (trống công nghiệp) và đêm (synth arp, tích tắc) và nhạc boss riêng ở Thành Cổ | Dở | `src/game/audio/tracks.ts` | M4-REGIONS §4 "Âm" |

## M4CASTLE · Vùng 5 · Lâu Đài Nhật Nguyệt (cấp 41–50, 65×65, Pháo đài gương)
Nguồn: M4-REGIONS §1, §5; PLAN §3 E15

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-M4CASTLE-01 | Là Bé, tôi muốn thấy sàn đá chàm khảm kim cương vàng cứ mỗi 3 ô (để đếm ô), tường đá trắng viền vàng và cờ vàng kim để biết đã tới nơi tương phản nhất game | Dở | `src/sim/maze/regions.ts`; `art/src/regions.mjs`; test `tests/e2e/regions.spec.ts` | M4-REGIONS §5 ô gạch |
| US-M4CASTLE-02 | Là Bé, tôi muốn xoay gương 90° để dẫn tia sáng từ thấu kính tới bộ thu và mở cửa nắng hoặc cầu liên kết | Xong | `src/sim/mechanisms/lightchain.ts`; test `src/sim/lightchain.test.ts` | M4-REGIONS §5 "Chuỗi ánh sáng", "Gương xoay" |
| US-M4CASTLE-03 | Là Bé, tôi muốn có nút đặt lại gương về hướng đầu để thử lại thoải mái, không bị khóa đường | Chưa | — | M4-REGIONS §5 "Gương xoay" |
| US-M4CASTLE-04 | Là Bé, tôi muốn xoay đĩa nhật/nguyệt để đổi nguồn sáng ngày hoặc đêm cho câu đố mà không phải chờ pha, cửa nguyệt đóng/mở đúng loại | Xong | `src/sim/mechanisms/sunmoon.ts`; test `src/sim/sunmoon.test.ts` | M4-REGIONS §5 "Đĩa nhật/nguyệt" (DEC) |
| US-M4CASTLE-05 | Là Bé, tôi muốn thấy khe sàn sáng cam 1 giây trước khi bẫy tia nắng phóng tia dài 3 ô, chu kỳ 4 giây | Xong | `src/sim/mechanisms/hazard.ts`; test `src/sim/hazard.test.ts` | M4-REGIONS §5 "Bẫy tia nắng" |
| US-M4CASTLE-06 | Là Bé, tôi muốn đi trên cầu tầng trên vắt qua tường và xuống tầng dưới bằng cầu thang (điểm nối duy nhất) để khám phá mê cung nhiều lớp | Xong | `src/sim/mechanisms/layers.ts`; test `src/sim/layers.test.ts` | M4-REGIONS §5 "Đường nhiều lớp" |
| US-M4CASTLE-07 | Là Bé, tôi muốn camera không che nhân vật khi tôi đi dưới cầu tầng trên để luôn thấy mình | Chưa | — | M4-REGIONS §5 (*) camera |
| US-M4CASTLE-08 | Là Bé, tôi muốn ban đêm quái ngoài vùng sáng chỉ còn chấm mắt mờ khi ở gần, đèn trăng cyan soi 2 ô | Chưa | — | M4-REGIONS §5 "Ngày/đêm" |
| US-M4CASTLE-09 | Là Bé, tôi muốn gặp Long Vuốt Thép nhún 4 khung, dải cam 3 ô thẳng rồi lao vồ và trượt thêm nửa ô để đánh lúc nó quay đầu | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §5.1 |
| US-M4CASTLE-10 | Là Bé, tôi muốn thấy Long Phun Nguyệt ngẩng cổ 0,8 giây rồi phun cầu bay chậm có vệt (đêm sáng hơn) để né ngang hoặc nấp sau tường | Dở | `src/content/data/enemies.json`; `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §5.1 (code: Long Phun Tia Nguyệt dạng tia) |
| US-M4CASTLE-11 | Là Bé, tôi muốn thấy mai gương Rùa Long dội đạn ở mặt trước (có vạch báo) và lóe vàng khi thò đầu cắn để đánh từ cạnh hoặc lưng | Xong | `src/sim/enemy.ts`; test `src/sim/heroGear.test.ts` | M4-REGIONS §5.1; PROGRESS 2026-10-24 |
| US-M4CASTLE-12 | Là Bé, tôi muốn thấy Xà Long Nhật Quang xoay vòng mặt trời 1 giây rồi trải vòng hồi xanh dưới quái gần để phá vòng hồi trước | Xong | `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §5.1 |
| US-M4CASTLE-13 | Là Bé, tôi muốn gặp tinh anh Phi Long Nhật Thực bay lên rồi đáp đúng vòng cam báo trước, tạo sóng nhẫn, đứng thở 2 giây để dồn sát thương | Xong | `src/sim/enemyAttacks.ts`; test `src/sim/enemyAttacks.test.ts` | M4-REGIONS §5.1 |
| US-M4CASTLE-14 | Là Bé, tôi muốn thấy vảy rồng đổi màu theo ngày (vàng, nhanh hơn) và đêm (tím, mai gương dội cả đạn phép) ở độ khó Khó để đọc ngày đêm từ chính quái | Dở | `src/sim/world.ts` (`shellKinds`: ngày dội vật lý, đêm dội cả phép); `src/game/view/ActorView.ts` (huy hiệu ☀/🌙, clip `swap`); `art/src/fx_enemies.mjs`; test `src/sim/heroGear.test.ts`. Chưa thấy: quái nhanh hơn, vồ xa hơn ban ngày (AC-M4CASTLE-14-1) | M4-REGIONS §5.1 "Độ khó"; PROGRESS "Chưa làm: biến thể Khó của Rùa Long"; PROGRESS 2026-10-24 (Rùa Long Khó) |
| US-M4CASTLE-15 | Là Bé, tôi muốn vào ngai Đèn Trụ có 4 cột nấp, 4 đèn nhật–nguyệt ở góc và 3 Gương Hội Tụ quanh mép, cửa phòng Rồng nhìn thấy từ xa | Xong | `src/sim/bossArenas.ts`; test `src/sim/regionBosses.test.ts` | M4-REGIONS §5.2 "Phòng" |
| US-M4CASTLE-16 | Là Bé, tôi muốn đánh Rồng Vành Nhật Thực giai đoạn 1: né Hơi Thở Nhật Quang (nấp cột) và Quật Đuôi, đánh khi rồng cúi đầu xả nhiệt 2 giây | Dở | `src/sim/boss/dragon.ts`; test `src/sim/dragon.test.ts` | M4-REGIONS §5.2 GĐ1 (test hiện chỉ phủ GĐ2–GĐ3) |
| US-M4CASTLE-17 | Là Bé, tôi muốn đánh giai đoạn 2 bay: ngày né Bổ Nhào 3 điểm, đêm né 2 Cầu Trăng, ngày–đêm đổi mỗi 20 giây có báo trước 3 giây và đèn góc tạo vùng sáng | Xong | `src/sim/boss/dragon.ts`; test `src/sim/dragon.test.ts` | M4-REGIONS §5.2 GĐ2 (DEC) |
| US-M4CASTLE-18 | Là Bé, tôi muốn đánh giai đoạn 3: đánh gương sáng bằng nút đánh thường để xoay tia phản xạ trúng lõi rồng làm rồng rơi xuống 4 giây, đứng sau gương để chặn tia quay | Xong | `src/sim/boss/dragon.ts`; test `src/sim/dragon.test.ts` | M4-REGIONS §5.2 GĐ3 (DEC) |
| US-M4CASTLE-19 | Là Bé, tôi muốn thấy rồng được thanh tẩy (mặt trời bừng, mắt thành cyan), cúi chào và thắp lại Đèn Trụ cuối để cảm giác kết thúc đẹp | Dở | `src/sim/boss/base.ts`; `src/game/scenes/MazeScene.ts`; test `src/sim/boss.test.ts` | M4-REGIONS §5.2 "Thanh tẩy" |
| US-M4CASTLE-20 | Là Bé, tôi muốn giải mật mã cổ (ghép 3 biểu tượng / manh mối nhiều phòng / suy thứ tự từ bản đồ) để mở phòng phụ trong Lâu Đài | Dở | `src/content/data/quests.json`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 11 |
| US-M4CASTLE-21 | Là Bé, tôi muốn mang ngọc năng lượng tới trụ (mở đường trước, chuyển qua các trạm duy trì cầu + cửa) trong nhiệm vụ Vận chuyển ngọc năng lượng | Dở | `src/content/data/quests.json`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 14 |
| US-M4CASTLE-22 | Là Bé, tôi muốn làm nhiệm vụ cốt truyện chương Lâu Đài Nhật Nguyệt (MQ09–MQ10, Người Giữ Lối) để câu chuyện đi tới đoạn cuối | Xong | `src/content/data/story.json`; test `src/sim/story.test.ts` | PROGRESS "Main quest build"; STORY-QUESTS |
| US-M4CASTLE-23 | Là Bé, tôi muốn nghe nhạc ngày (dàn dây, kèn đồng) và đêm (choir pad, timpani), nhạc boss cuối 140 BPM ở Lâu Đài | Dở | `src/game/audio/tracks.ts` | M4-REGIONS §5 "Âm", §5.2 |

## M4X · Xuyên vùng M4 · mở vùng, nhiệm vụ, thợ rèn, cư dân, bộ trang bị, kỹ năng, cấp 50
Nguồn: M4-REGIONS §1.2–§1.3, §6; PLAN §3 E15; Input §7, §11, §12, §16

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-M4X-01 | Là Bé, tôi muốn cổng vùng 2–5 ở làng mở theo cờ vùng đã hoàn thành để đi tuyến tính Rừng → Mỏ → Đầm → Thành Cổ → Lâu Đài | Xong | `src/sim/village.ts`; `src/domain/commands/rewardCommands.ts`; test `src/sim/sim.test.ts` | M4-REGIONS §1.2; PROGRESS M3 "cổng vùng 2–5 khóa" |
| US-M4X-02 | Là Bé, tôi muốn vùng kế tiếp chỉ mở vĩnh viễn khi đã đánh boss, đi tới lối thoát và xác nhận rời mê cung (đánh boss mà chưa ra lối thoát thì chưa mở) để biết rõ khi nào được đi tiếp | Dở | `src/domain/commands/rewardCommands.ts`; `src/sim/world.ts`; test `src/services/local/rewards.test.ts` | M4-REGIONS §1.2 (code mở theo thưởng boss, chưa kiểm điều kiện lối thoát) |
| US-M4X-03 | Là Bé, tôi muốn lối thoát khóa cho tới khi boss được thanh tẩy và thoát mê cung phụ không thay lối thoát tuyến chính để không mở nhầm vùng | Xong | `src/sim/world.ts`; test `src/sim/boss.test.ts` | M4-REGIONS §1.2 |
| US-M4X-04 | Là Bé, tôi muốn thấy Tháp Đèn Trụ ở làng thắp thêm một đoạn (màu cổng vùng) sau mỗi vùng hoàn thành, tổng 5 đoạn, để thấy tiến trình | Dở | `src/domain/story/milestone.ts`; `src/content/data/npcs.json` | M4-REGIONS §1.2 (có La Bàn Năm Nhịp, chưa kiểm tháp 5 đoạn) |
| US-M4X-05 | Là Bé, tôi muốn cấp vùng chỉ là khuyến nghị (không khóa cấp cứng) và thấy cấp gợi ý của từng vùng trước khi vào | Dở | `src/content/data/regions.json` | M4-REGIONS §1.2; Input §7.2 |
| US-M4X-06 | Là Bé, tôi muốn trong mọi mê cung vùng 2–5 có điểm an toàn chặn quái, hồi HP/mana và lưu, chìa không nằm sau cửa nó mở, công tắc luôn gạt lại được, rương mở xong giữ nắp mở | Xong | `src/sim/world.ts`; `src/sim/validate.ts`; test `src/sim/safeNight.test.ts`; test `tests/e2e/safe_night.spec.ts` | M4-REGIONS §1.3 |
| US-M4X-07 | Là Bé, tôi muốn ngày–đêm chu kỳ 10 phút, trời sắp tối có báo trước, tầm nhìn co từ 9 xuống 4,5 ô trong 45 giây để mỗi vùng có nhịp ngày/đêm | Xong | `src/sim/vision.ts`; test `src/sim/vision.test.ts` | M4-REGIONS §1.3; Input §9.1 |
| US-M4X-08 | Là Bé, tôi muốn quái thường rơi 20% trang bị và tinh anh 60%, còn Mảnh/Lõi vùng chỉ rơi từ boss để việc đánh boss luôn có ý nghĩa | Xong | `src/domain/loot/loot.ts`; `src/content/data/loot.json`; test `src/domain/loot/loot.test.ts` | M4-REGIONS §1.3 |
| US-M4X-09 | Là Bé, tôi muốn khi thắng boss vùng 2–5 nhận trang bị bảo đảm đúng nghề cấp vùng (ưu tiên Găng/Giáp, Mũ/Áo, Khiên/Giáp, Vũ khí), 2 Mảnh, 1 Huy hiệu và Lõi 20% | Xong | `src/domain/loot/bossPick.ts`; `src/domain/loot/loot.ts`; test `src/domain/loot/loot.test.ts` | M4-REGIONS §2.2, §3.2, §4.2, §5.2 "Thưởng" |
| US-M4X-10 | Là Bé, tôi muốn chơi boss ở độ khó cao (thêm đòn, nghỉ ngắn hơn nhưng báo trước không rút ngắn, vẫn trong khoảng cấp vùng) để thử sức lại | Xong | `src/sim/boss/regionBosses.ts`; test `src/sim/regionBosses.test.ts` | M4-REGIONS §2.2–§5.2 "Độ khó cao" |
| US-M4X-11 | Là Bé, tôi muốn nếu bị hạ ở giai đoạn sau của boss thì boss giữ mốc HP của giai đoạn đó để không phải đánh lại từ đầu | Xong | `src/sim/boss/base.ts`; test `src/sim/boss.test.ts` | M4-REGIONS §3.2, §4.2, §5.2 chống kẹt |
| US-M4X-12 | Là Bé, tôi muốn mỗi vùng 2–5 có nhạc ngày/đêm crossfade 8 giây và đổi nhạc đúng khi vào boss | Dở | `src/game/audio/tracks.ts` | M4-REGIONS §1.3 "Nhạc" |
| US-M4X-13 | Là Bé, tôi muốn thấy 5 loại nhiệm vụ đã có ở Rừng (kho báu, giải cứu, săn thủ lĩnh, thu hồi vật tư, thắp sáng) cũng xuất hiện ở vùng 2–5 với độ khó Trung bình/Khó/Rất khó | Dở | `src/content/data/quests.json`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 loại 1, 3, 7, 8, 9 |
| US-M4X-14 | Là Bé, tôi muốn mỗi mê cung có 1 nhiệm vụ chính và 1–3 phụ, không lặp ngay loại vừa xong, thưởng ×1,0/1,25/1,5 theo độ khó | Xong | `src/sim/quests.ts`; `src/content/data/quests.json`; test `src/sim/quests.test.ts` | M4-REGIONS §6.1 (Input §11.1–11.3) |
| US-M4X-15 | Là Bé, tôi muốn vật phẩm nhiệm vụ không thể bán, vứt hay tiêu nhầm để không làm hỏng nhiệm vụ | Chưa | — | M4-REGIONS §6.1 (Input §11.3) |
| US-M4X-16 | Là Bé, tôi muốn nhận nhiệm vụ thợ rèn vùng 2 từ Bác Thiết, hạ Cua Xe Khoan rồi mở công thức Giáp/Giày/vũ khí Pha Lê (Tím, cấp 20) | Xong | `src/content/data/recipes.json`; `src/content/data/story.json`; test `src/services/local/craftRegions.test.ts` | M4-REGIONS §6.2; SQ-REN |
| US-M4X-17 | Là Bé, tôi muốn mở công thức Khiên Sương Mù (Vàng, cấp 30) và bộ Đầm Lầy sau nhiệm vụ thợ rèn vùng 3 | Xong | `src/content/data/recipes.json`; `src/content/data/story.json`; test `src/services/local/craftRegions.test.ts` | M4-REGIONS §6.2; SQ-REN |
| US-M4X-18 | Là Bé, tôi muốn mở công thức đồ bộ Thành Cổ (Giáp Bánh Răng, Pháo Bánh Răng, đồ bộ 3 nghề) sau nhiệm vụ bộ trang bị vùng 4 | Xong | `src/content/data/recipes.json`; `src/content/data/story.json`; test `src/services/local/craftRegions.test.ts` | M4-REGIONS §6.2; mâu thuẫn §7.6 |
| US-M4X-19 | Là Bé, tôi muốn mở công thức Giáp Nhật Nguyệt (Bạch kim, cấp 50) sau nhiệm vụ chinh phục vùng 5 | Xong | `src/content/data/recipes.json`; `src/content/data/story.json`; test `src/services/local/craftRegions.test.ts` | M4-REGIONS §6.2; SQ-REN |
| US-M4X-20 | Là Bé, tôi muốn đổi 4 Huy hiệu cùng vùng lấy 1 Lõi ngay tại xưởng để có đủ nguyên liệu rèn đồ cao cấp | Xong | `src/domain/commands/craftCommands.ts`; test `src/services/local/economy.test.ts` | M4-REGIONS §6.2; Input §16 |
| US-M4X-21 | Là Bé, tôi muốn rèn thành công 100% với phí 25% giá tham chiếu, vũ khí có bản riêng từng nghề, giáp/khiên chung màu nghề, công thức là cờ mở vĩnh viễn | Xong | `src/domain/craft/craft.ts`; `src/content/data/recipes.json`; test `src/services/local/craftRegions.test.ts` | M4-REGIONS §6.2; Input §16.3–16.6 |
| US-M4X-22 | Là Bé, tôi muốn chọn biến thể Tấn công / Chống chịu / Năng lượng khi rèn đồ vùng 2–5 (mặc định theo nghề) để chỉnh đồ hợp lối chơi | Dở | `src/domain/craft/craft.ts`; `src/content/data/itemization.json` | M4-REGIONS §6.2 "biến thể" |
| US-M4X-23 | Là Bé, tôi muốn cứu Thợ mỏ Đá ở Mỏ (lõi ngực tắt khi mắc kẹt, bật khi được cứu) rồi thấy bác về làng và giao nhiệm vụ mới | Dở | `src/content/data/npcs.json`; `src/content/data/story.json`; test `src/sim/story.test.ts` | M4-REGIONS §6.3 |
| US-M4X-24 | Là Bé, tôi muốn cứu người máy Thành Cổ (Robot Bin / Ốc Vít) rồi thấy nó về làng giao nhiệm vụ mới | Dở | `src/content/data/npcs.json`; `src/content/data/story.json`; test `src/sim/story.test.ts` | M4-REGIONS §6.3; mâu thuẫn tên Robot Bin (code: Ốc Vít) |
| US-M4X-25 | Là Bé, tôi muốn đủ 2 / 4 / 6 món cùng một bộ thì từng mốc hiệu lực kích hoạt cộng dồn (2 món + 4 món + 6 món), phối 2 bộ được, hệ số theo độ hiếm trung bình | Xong | `src/domain/items/equipment.ts`; `src/content/data/sets.json`; test `src/domain/items/items.test.ts` | M4-REGIONS §6.4; Input §12.4 |
| US-M4X-26 | Là Bé, tôi muốn 6 món bộ có hiệu ứng thật khi chiến đấu (Vệ Binh khiên định kỳ, Lữ Khách Gió đạn xuyên, Tinh Tú sao rơi) và chỉ số phụ (hồi chiêu, giảm mana kỹ năng, hồi mana) | Xong | `src/sim/hero.ts`; `src/domain/items/equipment.ts`; test `src/sim/heroGear.test.ts` | M4-REGIONS §6.4; PROGRESS 2026-10-24 |
| US-M4X-27 | Là Bé, tôi muốn thấy dải cảnh báo đỏ khi số món bộ rơi qua mốc (6→5, 4→3, 2→1), kể cả khi đổi vũ khí 2 tay tự cất Khiên, và VFX chồng lớp viền/vòng chân/hào quang | Chưa | — | M4-REGIONS §6.4 |
| US-M4X-28 | Là Bé, tôi muốn nhận Gói kỹ năng cấp 20 (Khiên Sao / Tên Xuyên Lá / Cầu Lửa) thay kỹ năng nhập môn trên phím K, kèm nội tại | Xong | `src/sim/skills.ts`; `src/content/data/skills.json`; test `src/sim/skillPacks.test.ts` | M4-REGIONS §6.6 |
| US-M4X-29 | Là Bé, tôi muốn nhận Gói kỹ năng cấp 40 (Bước Chân Sấm / Bẫy Dây Leo / Vòng Băng) trên phím L, dừng trước tường và không vượt nhịp bẫy | Xong | `src/sim/skills.ts`; `src/content/data/skills.json`; test `src/sim/skillPacks.test.ts` | M4-REGIONS §6.6 |
| US-M4X-30 | Là Bé, tôi muốn nhận Gói kỹ năng cấp 50 (Hộ Thần Ánh Sáng / Mưa Sao 3 đợt / Bão Ánh Sáng) trên phím Space | Xong | `src/sim/skills.ts`; `src/content/data/skills.json`; test `src/sim/skillPacks.test.ts` | M4-REGIONS §6.6 |
| US-M4X-31 | Là Bé, tôi muốn mở gói kỹ năng cấp 20/40/50 qua nhiệm vụ nghề (kỹ năng cốt lõi không phụ thuộc sách) để đạt mốc là một dịp ăn mừng | Dở | `src/sim/quests.ts`; `src/game/skillTrial.ts`; test `src/game/skillTrial.test.ts` | M4-REGIONS §6.6; PROGRESS (hiện mở theo cấp) |
| US-M4X-32 | Là Bé, tôi muốn thấy clip biến hình mini 0,8 giây và icon kỹ năng kiểu Lõi Lục Giác khi mở gói mới | Chưa | — | M4-REGIONS §6.6 |
| US-M4X-33 | Là Bé, tôi muốn sau khi thanh tẩy Rồng Vành Nhật Thực xem cảnh kết thúc tuyến chính rồi mở nội dung sau game | Chưa | — | M4-REGIONS §5.2 "Sau boss 5", §6.5 |
| US-M4X-34 | Là Bé, tôi muốn chơi lại mê cung phụ của mọi vùng ở cấp 50 sau game (không vượt cấp 50) để còn việc làm | Dở | `src/sim/maze/generate.ts`; `src/sim/maze/regions.ts`; test `src/sim/maze/generate.test.ts` | M4-REGIONS §6.5 (đề xuất tối thiểu) |
| US-M4X-35 | Là Bé, tôi muốn thử boss Rồng Nhật Thực bản Rất khó cấp 50 và các boss khác tăng cơ chế không tăng cấp để có đích cuối sau game | Dở | `src/sim/boss/regionBosses.ts`; test `src/sim/regionBosses.test.ts` | M4-REGIONS §6.5 |
| US-M4X-36 | Là Chủ dự án, tôi muốn mỗi vùng tải tài nguyên riêng theo vùng (lazy load) và gói vùng mới chỉ thêm module + dữ liệu, không sửa lõi | Dở | `src/sim/mechanisms/registry.ts`; `src/game/assets` | PLAN §3 E15 |

## Giả định
- Mọi điểm mở ở M4-REGIONS §7 không hỏi lại, chọn theo đề xuất của chính §7 (PO tạm, độ tin cậy cao vì đã có ghi chú trong nguồn): (1) Boss 4 theo bảng Hiệp Sĩ Thành Lũy, ngưỡng pha 65%/30%, chu kỳ tường 8 s; (2) quái Vùng 2/4 theo "Đề xuất" bảng, quái Vùng 5 phương án B Long Giáp Nhật Thực; (3) tầm nhìn sương Boss 3 = 5 ô; (4) "Áo choàng" Boss 3 = slot Áo; (5) phím kỹ năng K/L/Space (không phải K/L/U/I); (6) Pháo Bánh Răng thuộc cùng chuỗi thợ rèn vùng 4; (7) tên hiển thị boss = tên chung, tên phương án chỉ là mẫu thiết kế.
- Các mục §7.8–§7.11 (báo trước đêm 10 s hay 20 s, màu cổng Đầm, gán 15 loại nhiệm vụ, kích thước sprite) cũng theo đề xuất: giữ 20 s như code hiện tại, giữ `#FF6FB5` của regions.json cho cổng, gán loại nhiệm vụ như §6.1 (*), sprite theo khung chuẩn Map 1.
- US số lượng nhiều hơn nhóm 4–5 "gói nội dung" vì mỗi quái, mỗi giai đoạn boss và mỗi cơ chế là một hành vi kiểm được riêng (cỡ 1–3 ngày).
- Chương cốt truyện theo vùng (Mỏ = MQ03–04, Đầm = MQ05–06, Thành Cổ = MQ07–08, Lâu Đài = MQ09–10) suy từ PROGRESS "boss ở MQ02/04/06/08/10"; cần BA xác nhận khi viết AC.
- Loại nhiệm vụ gán cho vùng theo §6.1 (*); riêng `defend_gate` trong quests.json còn xuất hiện ở Đầm trái với đề xuất §6.1 (chỉ Thành Cổ), US đặt ở Thành Cổ.
- Trạng thái "Xong" nghĩa là có test tự động phủ hành vi chính, không bảo đảm đủ mọi chi tiết số trong bảng thiết kế (mọi số tốc độ, sát thương, hồi chiêu vẫn [chờ cân bằng]); chi tiết lệch (ví dụ bùn ×0,55 so với 60%, tên quái trong enemies.json khác bảng) để AC xử lý.
- Không xử lý renderer 3D; art/clip riêng của quái và boss nằm ngoài các US này (xem `Docs/design-art/M4-ART.md`), chỉ các US nội dung/hành vi.
- Nhóm art "ô gạch vùng" và "nhạc vùng" xếp Dở vì có code nhưng không có test tự động riêng ngoài ảnh chụp e2e.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2026-12-13 | Gộp S2-d vào integrate/0.4.0 (sau S2-a, S2-b): đếm M4MINE tính lại bằng script 20/3/0, tổng 71/47/12 | Ben (TL-1) |
| v1.03 | 2026-12-13 | Gộp S2-a + S2-b vào integrate/0.4.0: giữ trạng thái cả hai; đếm M4MINE tính lại bằng script 17/4/2, tổng 68/48/14 | Ben (TL-1) |
| v1.02 | 2026-12-13 | S2-a: US-M4MINE-09, 12 Dở → Xong; US-M4MINE-13 Chưa → Xong (bằng chứng: tệp test › mã TC); số đếm M4MINE 16/5/2 | Mason (FE-3) |
| v1.02 | 2026-12-13 | US-M4MINE-18 Dở → Xong (S2-b: cua tô cyan khi thanh tẩy, lời báo đúng boss, cua "Máy đào" ở làng sau cờ boss:crystal_crab); đếm M4MINE 14/6/3 | Sven (FE-4) |
| v1.02 | 2026-12-13 | S2-d: US-M4MINE-01 Dở → Xong, 06 và 07 Chưa → Xong (lớp hình Mỏ: ray tuyến chính, đèn hầm, máy khoan); số đếm M4MINE 16/6/1 | Will (FE-1) |
| v1.01 | 2026-12-13 | US-M4CASTLE-14 Chưa → Dở (đã có mai gương ngày/đêm, huy hiệu, clip swap; còn thiếu quái nhanh hơn/vồ xa hơn ban ngày); số đếm tính lại bằng script | Mia (PO-1) |
| v1.00 | 2026-12-13 | Tạo US-M4 từ M4-REGIONS (không AC), trạng thái theo code hiện có | PO agent (po-m4) |
