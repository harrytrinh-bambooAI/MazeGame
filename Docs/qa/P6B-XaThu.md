# P6B · Xạ thủ · test qua log (không nhìn màn hình)
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

Chạy ở nhánh `feat/test-api-log` (thư mục `.claude/worktrees/agent-a4ea59b93e3462ebe`), trace ra `trace-out/anna/`. Không sửa mã/US/AC/TC, không git, không Chrome/dev server, không cổng mạng. Số đo lấy bằng script ngoài repo (`/tmp`), không đọc bằng mắt.

## 0. Cách chạy và giới hạn
- Sinh trace: `TRACE_LEVEL=<màn> TRACE_CLS=ranger TRACE_SEED=<a1|a2|a3> TRACE_TICKS=5400 TRACE_EVERY=2 vitest run src/sim/trace -t RUNNER` (bot chơi). Ghi mỗi 2 tick (33,3 ms).
- **6 map** = Rừng, Mỏ, Đầm, Thành Cổ, Lâu Đài (`gen:<vùng>:<seed>`) + phòng boss Đầm (`boss:mist_swamp`). Làng không có quái nên thay bằng phòng boss (để kiểm A-02). 3 hạt giống cố định `a1`, `a2`, `a3` mỗi map = **18 tệp**.
- Runner mặc định **cấp 6, không `god`, không thú cưng**: ở Đầm/Thành/Lâu Đài bé cấp 6 bị hạ nhiều lần; số "bé ngã" bên dưới không phản ánh cân bằng thật. Rừng: bot ra tới lối thoát sớm (3 trace dừng ở tick 4032–4808).
- Trace-check chạy từng tệp; mã thoát 0 = đạt. Hai tệp Mỏ báo LỖI do giới hạn công cụ (BUG-A-07, không phải lỗi game).
- Ca vitest chạy **từng tệp** (4 song song); gộp 30 tệp một lệnh bị treo, `src/sim/story.test.ts` chạy lâu hơn 420 s nên chạy lại bằng `-t` từng ca.

## 1. 18 tệp trace + trace-check
| Tệp (trong `trace-out/anna/`) | Dòng | Tick cuối | trace-check |
|---|---|---|---|
| boss_mist_swamp-ranger-a1.jsonl | 8492 | 5400 | ĐẠT (mã thoát 0) |
| boss_mist_swamp-ranger-a2.jsonl | 8450 | 5400 | ĐẠT (mã thoát 0) |
| boss_mist_swamp-ranger-a3.jsonl | 8563 | 5400 | ĐẠT (mã thoát 0) |
| gen_crystal_mine_a1-ranger-a1.jsonl | 51251 | 5400 | LỖI (lấn tường: cửa pha lê, BUG-A-07) (mã thoát 1) |
| gen_crystal_mine_a2-ranger-a2.jsonl | 22001 | 5400 | LỖI (lấn tường: cửa pha lê, BUG-A-07) (mã thoát 1) |
| gen_crystal_mine_a3-ranger-a3.jsonl | 57647 | 5400 | ĐẠT (mã thoát 0) |
| gen_forest_a1-ranger-a1.jsonl | 13195 | 4323 | ĐẠT (mã thoát 0) |
| gen_forest_a2-ranger-a2.jsonl | 9974 | 4809 | ĐẠT (mã thoát 0) |
| gen_forest_a3-ranger-a3.jsonl | 11274 | 4033 | ĐẠT (mã thoát 0) |
| gen_gear_citadel_a1-ranger-a1.jsonl | 189752 | 5400 | ĐẠT (mã thoát 0) |
| gen_gear_citadel_a2-ranger-a2.jsonl | 169415 | 5400 | ĐẠT (mã thoát 0) |
| gen_gear_citadel_a3-ranger-a3.jsonl | 135745 | 5400 | ĐẠT (mã thoát 0) |
| gen_mist_swamp_a1-ranger-a1.jsonl | 96409 | 5400 | ĐẠT (mã thoát 0) |
| gen_mist_swamp_a2-ranger-a2.jsonl | 56403 | 5400 | ĐẠT (mã thoát 0) |
| gen_mist_swamp_a3-ranger-a3.jsonl | 113326 | 5400 | ĐẠT (mã thoát 0) |
| gen_sun_moon_castle_a1-ranger-a1.jsonl | 196290 | 5400 | ĐẠT (mã thoát 0) |
| gen_sun_moon_castle_a2-ranger-a2.jsonl | 205661 | 5400 | ĐẠT (mã thoát 0) |
| gen_sun_moon_castle_a3-ranger-a3.jsonl | 163501 | 5400 | ĐẠT (mã thoát 0) |

Kết quả: **16 ĐẠT, 2 LỖI** (cả hai là báo sai của công cụ, xem BUG-A-07). Cả 4 mục (lấn tường, đạn trong tường, đòn quá tầm, báo trước quá ngắn) = 0 ở 16 tệp; ở 2 tệp lỗi chỉ mục "lấn tường" khác 0 (28 và 67 điểm, tất cả nằm trên ô `cdoor1`).

## 2. Số đo theo map (gộp 3 hạt giống)
| Map | Số quái (a1/a2/a3) | Đạn bé (viên) | Dừng ở tường | Hết tầm | Tầm xa nhất đạn thường (px) | Báo trước → ra đòn quái (ms: min / giữa / max, n) | Bé ngã (cấp 6) | Đòn đầu trúng bé (s, a1/a2/a3) |
|---|---|---|---|---|---|---|---|---|
| Rừng | 11/9/11 | 36 | 3 | 0 | 411 | 600 / 633 / 733, n=15 | 0 | 8.5 / 26.8 |
| Mỏ | 23/11/26 | 81 | 6 | 2 | 429 | 700 / 700 / 733, n=4 | 0 | 6.4 / 5.7 / 11.7 |
| Đầm | 34/22/42 | 158 | 21 | 3 | 429 | 700 / 700 / 767, n=19 | 10 | 4.7 / 10.5 / 9.6 |
| Thành Cổ | 70/61/49 | 210 | 3 | 3 | 429 | 700 / 1000 / 1167, n=78 | 7 | 11.4 / 11.7 / 15.2 |
| Lâu Đài | 72/74/59 | 189 | 15 | 2 | 429 | 700 / 1000 / 1067, n=37 | 11 | 33.8 / 8.4 / 8.2 |
| Boss Đầm | 0/0/0 | 518 | 36 | 5 | 429 | — | 3 | 63.3 / 66.1 / 52.5 |

Ghi chú: "Số quái" là số dòng `enemies` trong `mapDump` của từng hạt giống. Báo trước đo từ chuỗi trạng thái `attack:telegraph` → `attack:active` của quái; không có ca nào ngắn hơn cấu hình (trace-check mục `telegraph` = 0). Cấu hình ↔ đo: Sói Rêu 600 ↔ 600–633; Tê Tê/Golem Khiên/Nấm Đầm/Long Khiên/Lính Khiên 700 ↔ 700–767; Pháo Bánh Răng/Thợ Vặn Ốc/Long Phun 1000 ↔ 1000–1067; Lính Cốt 1100 ↔ 1100–1167. Sai lệch ≤ 1–2 mẫu (33 ms) do nhịp ghi.

## 3. Đường đạn, tự nhắm, đòn của Xạ thủ (từ 18 trace)
| Hạng mục | Kết quả đo | So với số đo UI (OBSERVE-XaThu) | Kết luận |
|---|---|---|---|
| Tốc độ đạn thường (`arrow`) | 560 px/s, 1094 viên, không viên nào khác | 560 | Khớp |
| Đạn kỹ năng K (`arrow_pierce`) | 680 px/s, 141 viên (+1 viên 476 = 0,7 × 680, xem dưới) | UI chưa đo | Khớp cấu hình `projectileSpeed` 680 |
| Đường đạn thẳng | Sai lệch ngang tối đa 0,11 px, vận tốc không đổi giữa các mẫu (0 viên đổi vận tốc, trừ 1 viên phản xạ) | thẳng | Khớp |
| Tầm đạn thường | Xa nhất 429 px (mẫu 2 tick cách 18,7 px nên tầm thật ≈ 448); 15 viên hết tầm, không viên nào vượt 448 | 448 px = 7 ô | Khớp |
| Tầm đạn K | Xa nhất 499 px (cấu hình `rangeTiles` 8 = 512 px) | UI chưa đo | Khớp |
| Dừng ở tường | 83 viên dừng sát tường; 0 điểm đạn nằm trong ô tường (trace-check 18/18) | dừng ngay biên tường | Khớp |
| Điểm xuất phát | Mẫu đầu cách tâm bé 28–32 px (đã bay 1–2 tick) | ~20 px | Khớp (gồm 1 tick bay) |
| Tự nhắm | 1172 phát có mục tiêu hợp lệ (≤7 ô, trong ±50° hướng mặt, không tường chắn); **1138 (97,1 %)** bay đúng mục tiêu gần nhất (≤6°). 34 phát lệch >6° chưa phân loại (có thể mục tiêu ẩn/chui đất hoặc chọn mục tiêu khác); 0 phát lệch >0,4° so với hướng mặt ngoài 1 phát phản xạ | tự nhắm ±50°, 7 ô | Khớp; cần Dev xem 34 phát lệch nếu muốn chắc |
| Phản xạ khiên (mới) | gen_crystal_mine_a3 t=2560→2562: viên K chạm Golem Khiên rồi thành viên mới, tốc độ 476 px/s (0,7 × 680), đổi hướng 87° so với mặt bé | "chưa quan sát dội gương" | **Quan sát được**: đạn bật khiên chậm 0,7× |
| Chu kỳ đánh thường | khởi 133–167 ms + ra đòn 67 ms + hồi 200–233 ms ≈ 433 ms (≈2,3 phát/s) | khởi 214 + hồi 214 | Tổng khớp; cách chia pha khác (UI đo gộp) |
| Kỹ năng K | 159 lần; trừ mana 12; giữ trạng thái `cast:power_shot` 500–533 ms; cách nhau ≥3867 ms | cấu hình mana 12, cast 333 ms, hồi 4000 ms | Mana khớp; cast dài hơn 333 ms (có thể gồm hồi); hồi chiêu ngắn hơn 4000 ms 3,3 % (chưa rõ) |
| Quái đuổi / không lấn tường | trace-check `wall` = 0 ở 16/18 tệp; tốc độ đuổi tối đa: Sói Rêu 110, Tê Tê 70, Bọ Pháo 80, Golem Đấm 117, Lính Cốt 175 (gồm lao) | 110/70/80… | Khớp; Nấm Đầm 694 px/s và Nấm Lao 268 px/s là lúc lao/trượt (đòn), không phải đi đuổi |

## 4. Kết luận A-02 / A-03 / A-04 / A-06
**A-02 (boss Đầm bị reset): ĐÃ SỬA với `god`, hành vi không-god là thiết kế.**
- Chạy `boss:mist_swamp` bằng khung ngoài repo (`/tmp/annaH/god.test.ts`, bật `World.godMode`, bot, 3 hạt giống × 9000 tick): cấp 6 + god: bé không ngã (máu thấp nhất 1), máu boss giảm đều (còn 14128–14180 / 21915), **0 lần máu boss tăng, 0 lần bé bị đưa về điểm đầu**. Cấp 30 + god cũng vậy và bot hạ boss ở tick 6430–6810 (107–113 s).
- Không god, cấp 6 (3 trace trong `trace-out/anna/boss_*`): bé ngã ở tick 3799 / 3965 / 3150, boss đứng `idle` 85 tick (≈1,4 s) rồi `dormant`, **máu boss 17963 / 18054 / 18769 → 21915 (đầy)**, bé xuất hiện lại ở (672, 992) = điểm đầu. Đúng hiện tượng P6A mô tả, nhưng nguyên nhân là **bé ngã hết thì boss reset** (không phải reset lúc bé còn sống). Đề xuất PO xác nhận đây là quy tắc mong muốn; nếu đúng thì đóng BUG-A-02.

**A-03 (quái tấn công ngay khi vào màn): tái hiện một phần, mức nhẹ hơn mô tả P6A.**
- Lúc tick 2, quái gần nhất cách bé: Rừng 2,9 / 5,0 / 6,2 ô; Mỏ 4,2 / 12,9 / 11,1; Đầm 8,0 / 10,1 / 4,2; Thành Cổ 4,1 / 10,0 / 5,4; Lâu Đài 10,0 / 10,0 / 4,0 (a1/a2/a3).
- Quái nằm trong bán kính kích hoạt ngay lúc vào màn: 4/15 trace (Rừng a2 Bọ Pháo Lá 5,0 ô/6; Thành a1 Pháo Bánh Răng 5,1/6; Đầm a3 Nấm Bào Tử 4,2/6; Lâu Đài a3 Long Giáp 4,0/5).
- **Báo trước đầu tiên của quái**: Rừng a2 ở tick 2 (33 ms, Bọ Pháo Lá, cách 5,0 ô, báo 600 ms) = tái hiện A-03; Rừng a1 ở tick 18 (300 ms, Sói Rêu cách 3,5 ô); các trace còn lại ≥ 3,0 s (Mỏ 4,9 / 3,3 / 9,8 s; Thành 7,8 / 7,4 / 3,0 s; Đầm 7,0 / 6,0 / 7,5 s; Lâu Đài 6,6 / 7,3 / 3,6 s).
- **Đòn đầu trúng bé** (bot đi liên tục): sớm nhất 4,7 s (Đầm a1), Rừng a2 không bị trúng; không trace nào trúng trong 4 s đầu. Bé 5–10 tuổi đứng yên sẽ bị trúng sớm hơn bot, số này là cận trên.
- Kết luận: 1/3 hạt giống Rừng và ~1/4 trace có quái báo trước trong 0,3 s đầu hoặc đã ở trong tầm kích hoạt; **chưa thấy sát thương trong 4 s đầu**. Giữ mức "nên sửa" cho BUG-A-03 nhưng đề xuất: không cho quái trong bán kính kích hoạt tấn công trong 3 s đầu màn.

**A-04 (mật độ kim cương Lâu Đài): KHÔNG ĐO ĐƯỢC bằng log.** `mapDump` của Lâu Đài chỉ có các loại: quái, `pdoor`, `pdisk`, `spike`, `hazard`, `chest`, `safe`, `lstair`, `door`, `key`, `lgate`, `lens`, `lmirror`, `exit`, `receptor`; không có trang trí sàn/kim cương. Giữ nguyên kết luận P6A (UI: kim cương ở mọi ô). Cần: Designer xác nhận kỳ vọng "mỗi 3 ô", hoặc Dev/Will thêm `decor` vào `mapDump`. TC-M4CASTLE-01-1: UT.

**A-06 (HUD mục tiêu theo vùng): KHÔNG ĐO ĐƯỢC bằng log.** Header/`map` của trace không chứa văn bản mục tiêu (`grep objective|goal` = 0 dòng). Giữ kết luận P6A; TBD · Dev/Will · thêm văn bản mục tiêu vào header hoặc `mapDump` thì đo được.

## 5. Quan sát cần Dev xem (chưa lập bug)
- Hồi chiêu K đo ≥3867 ms so với cấu hình 4000 ms (-3,3 %), 159 lần ở 18 trace. Có thể do giảm hồi chiêu theo cấp/đồ; cần Dev xác nhận công thức. Nếu không có giảm hồi chiêu thì là lỗi nhẹ.
- 34/1172 phát bắn lệch >6° so với mục tiêu gần nhất hợp lệ (xem mục 3).
- Bot cấp 6 qua cả map cấp 30–50 chỉ dùng để kiểm hình học; không dùng số "bé ngã" làm kết luận cân bằng.

## 6. Kết quả TC 8 nhóm (QUEST, STORY, CLASS, SKILL, PET, VIL, M4GEAR, M4CASTLE)
Tổng **143 TC**: Pass 79 · UT 6 · Blocked 0 · Fail 0 · TBD 58 (mỗi TBD có lý do + PIC). Không sửa tệp TC; cột "Kết quả" là kết quả P6B, chưa ghi vào tệp TC.

Cách đọc: `vitest` = chạy tệp test tự động trỏ trong TC (bằng chứng: tệp, số ca đạt/tổng ca khớp tên); JSON gốc ở `trace-out/anna/unit-json/`. `Playwright` không chạy (cấm Chrome/dev server). `P6A` = quan sát UI đã ghi ở OBSERVE-XaThu.md §9.

| Mã TC | Cách chạy | Kết quả | Bằng chứng |
|---|---|---|---|
| TC-QUEST-01-1 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/quests.spec.ts |
| TC-QUEST-02-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/quests.test.ts › bot hoàn thành (15/15 đạt) |
| TC-QUEST-02-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/quests.test.ts › mã hóa id màn ↔ danh sách nhiệm vụ (1/1 đạt) |
| TC-QUEST-03-1 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/quests.spec.ts |
| TC-QUEST-03-2 | không chạy được bằng log | TBD · Anna · cần quan sát UI/âm thanh, trace không có dữ liệu |  |
| TC-QUEST-04-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/quests.test.ts › không lặp loại vừa hoàn thành (1/1 đạt) |
| TC-QUEST-05-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/quests.test.ts › MAZE-01 với nhiệm vụ (1/1 đạt) |
| TC-QUEST-05-2 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/quests.spec.ts |
| TC-QUEST-06-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/rewards.test.ts › độ khó cao thưởng nhiều hơn (1/1 đạt) |
| TC-QUEST-07-1 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/smallfixes.spec.ts |
| TC-STORY-01-1 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/story.spec.ts |
| TC-STORY-01-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/story/story.test.ts › MQ đầu mở ngay (1/1 đạt) |
| TC-STORY-02-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/story.test.ts › nhiều seed: mọi nhiệm vụ cốt truyện Rừng (1/1 đạt); services/local/rewards.test.ts › chuỗi MQ chặng 1 → cấp 5 (1/1 đạt) |
| TC-STORY-03-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/story/story.test.ts › MQ trận boss của Rừng là MQ02-04 (1/1 đạt) |
| TC-STORY-03-2 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/core.spec.ts |
| TC-STORY-04-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/story/story.test.ts › nhiệm vụ phụ chỉ mở sau tiền đề (1/1 đạt) |
| TC-STORY-05-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/story/story.test.ts › lời thoại tham chiếu nhiệm vụ có thật (1/1 đạt) |
| TC-STORY-05-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/story/story.test.ts › thưởng giữ nguyên bản (1/1 đạt) |
| TC-STORY-06-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/story.test.ts › bước khóa không nhận tiến độ trước bước trước (1/1 đạt) |
| TC-STORY-06-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/story.test.ts › nhiều seed: mọi nhiệm vụ cốt truyện Rừng (1/1 đạt) |
| TC-STORY-07-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/story/story.test.ts › nhân vật cũ đã thanh tẩy Gấu Rêu (1/1 đạt) |
| TC-CLASS-01-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/classes.test.ts › cầm khiên tự đỡ đòn trực diện (1/1 đạt) |
| TC-CLASS-02-1 | vitest (tệp sim/unit, chạy từng tệp) + đo trace | Pass | sim/classes.test.ts › cung bắn trúng quái ở xa (1/1 đạt) ‖ Trace Xạ thủ: 1172 phát bắn có mục tiêu hợp lệ (≤7 ô, ±50°, không tường), 1138 (97,1 %) bay đúng mục tiêu gần nhất (lệch ≤6°); 34 phát lệch >6° chưa phân loại (ví dụ gen_forest_a1 t=430 lệch 30°) |
| TC-CLASS-02-2 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/m3.spec.ts |
| TC-CLASS-03-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/classes.test.ts › gậy phép, súng, quyền trượng đều bắn được (1/1 đạt) |
| TC-CLASS-04-1 | vitest (tệp sim/unit, chạy từng tệp) + đo trace | Pass | sim/projectiles.test.ts › đạn nhanh không xuyên tường (1/1 đạt) ‖ Trace Xạ thủ: 1192 viên đạn bé, 0 điểm đạn nằm trong tường (trace-check 18/18 mục `proj` = 0); 83 viên dừng sát tường |
| TC-CLASS-05-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/items/items.test.ts › cầm búa 2 tay → khiên tự cất về balo (1/1 đạt) |
| TC-CLASS-06-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/classes.test.ts › cầm khiên tự đỡ đòn trực diện (1/1 đạt) |
| TC-CLASS-07-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/boss.test.ts › thắng được Gấu Rêu ở cấp 10 (3/3 đạt) |
| TC-CLASS-08-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/rewards.test.ts › mỗi nghề nhận vũ khí đúng loại (1/1 đạt) |
| TC-CLASS-08-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/character/character.test.ts › Hộ vệ trâu nhất (1/1 đạt) |
| TC-SKILL-01-1 | vitest (tệp sim/unit, chạy từng tệp) + đo trace | Pass | sim/classes.test.ts › cấp 2 chưa có K → báo khóa (1/1 đạt) ‖ Trace: 159 lần K (Tên Xuyên Lá), trừ mana 12 ở 140 lần (19 lần đo 11 do hồi mana giữa mẫu), cách nhau ≥3867 ms (cấu hình hồi chiêu 4000 ms: chênh -3,3 %, chưa rõ lý do, xem mục 5) |
| TC-SKILL-02-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | domain/character/skills.test.ts › không bao giờ quá 3 phím chủ động (1/1 đạt); sim/skillPacks.test.ts › mở đúng mốc (1/1 đạt) |
| TC-SKILL-02-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/skillPacks.test.ts › Mưa Sao/Bão Sáng trúng boss (1/1 đạt) |
| TC-SKILL-03-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/skillBooks.test.ts › trang nâng bậc 1→2→3 (1/1 đạt) |
| TC-SKILL-04-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/skillBooks.test.ts › sách biến thể đúng gói mở dạng thứ hai (1/1 đạt); sim/skillVariants.test.ts › dữ liệu: 6 biến thể (1/1 đạt) |
| TC-SKILL-04-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/skillVariants.test.ts › Lửa Nảy: nảy qua ít nhất 3 quái (1/1 đạt) |
| TC-SKILL-05-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/skillBooks.test.ts › Ấn: chế ở Xưởng (1/1 đạt); sim/skillVariants.test.ts › Cầu Lửa + stunMs/healPct (1/1 đạt) |
| TC-SKILL-05-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/skillVariants.test.ts › không có Ấn thì không choáng thêm (1/1 đạt) |
| TC-SKILL-06-1 | vitest + Playwright (chưa chạy) | TBD · Anna · phần Playwright cần Chrome + dev server (cấm ở P6B); phần unit Pass | tests/e2e/wave1a.spec.ts; game/skillTrial.test.ts › đồng hồ dùng thử hết giờ đúng một lần (1/1 đạt) |
| TC-SKILL-06-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | game/skillTrial.test.ts › chỉ một mình, ngoài làng, đủ cấp tối thiểu (1/1 đạt) |
| TC-PET-01-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/classes.test.ts › bám theo qua mê cung, cộng vùng sáng, báo bí mật (4/4 đạt) |
| TC-PET-02-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/classes.test.ts › bám theo qua mê cung, cộng vùng sáng, báo bí mật (4/4 đạt) |
| TC-PET-03-1 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/smallfixes.spec.ts |
| TC-PET-03-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/collection.test.ts › chọn Tí Tách từ cấp 10 (1/1 đạt) |
| TC-PET-04-1 | vitest + Playwright (chưa chạy) | TBD · Anna · phần Playwright cần Chrome + dev server (cấm ở P6B); phần unit Pass | tests/e2e/wave3a.spec.ts; services/local/wave3a.test.ts › điểm chỉ tăng khi đang đi cùng pet (1/1 đạt) |
| TC-PET-05-1 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/art_rua.spec.ts |
| TC-VIL-01-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/sim.test.ts › hợp lệ: mọi NPC, cổng, trạm sạc tới được; không qu (1/1 đạt) |
| TC-VIL-01-2 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/m3.spec.ts |
| TC-VIL-02-1 | Playwright (không chạy) | TBD · Anna · ca Playwright cần Chrome + dev server (cấm ở P6B); chạy ở pha có phép | tests/e2e/village.spec.ts |
| TC-VIL-03-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/sim.test.ts › NPC trạm vùng chỉ có mặt khi vùng đã mở (1/1 đạt); services/local/collection.test.ts › trạm vùng: mỗi vùng có NPC trạm (1/1 đạt) |
| TC-VIL-04-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/safeNight.test.ts › làng: dấu luôn hồi, không bị tiêu (1/1 đạt) |
| TC-VIL-04-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-VIL-08-1 | vitest + Playwright (chưa chạy) | TBD · Anna · phần Playwright cần Chrome + dev server (cấm ở P6B); phần unit Pass | services/local/collection.test.ts › bộ sưu tập đọc theo cờ; tem cần Sổ Tem + boss vùng (1/1 đạt); tests/e2e/village.spec.ts |
| TC-M4GEAR-01-1 | P6A quan sát UI (OBSERVE-XaThu.md §9) | Pass | OBSERVE-XaThu.md §9 (ảnh ở test-results-p6a-anna/) |
| TC-M4GEAR-01-2 | P6A quan sát UI (OBSERVE-XaThu.md §9) | UT · Không cuộn dọc (scrollY=0, canvas 932×430). Vạch dẫn 3 màu khu (đỏ/cam/lime) chưa thấy rõ ở 8 điểm lấy mẫu (chủ yếu cam/ | OBSERVE-XaThu.md §9 (ảnh ở test-results-p6a-anna/) |
| TC-M4GEAR-02-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/gear.test.ts › nhịp: mở → báo trước (1/1 đạt) |
| TC-M4GEAR-02-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/gear.test.ts › tường đóng đúng pha, không đóng đè lên người chơi, (1/1 đạt); sim/gear.test.ts › 200 mê cung hợp lệ, có tường đổi chỗ (1/1 đạt) |
| TC-M4GEAR-03-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/mechStages.test.ts › điểm neo ở Thành Cổ giữ tường đổi chỗ quanh đó luô (1/1 đạt) |
| TC-M4GEAR-03-2 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/gear.test.ts › 200 mê cung hợp lệ, có tường đổi chỗ (1/1 đạt) |
| TC-M4GEAR-04-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/rotroom.test.ts › gạt cần: đĩa xoay 90° sau 1 s (1/1 đạt); sim/rotroom.test.ts › rotOpen: xoay theo chiều kim đồng hồ, 4 nấc về như (1/1 đạt) |
| TC-M4GEAR-04-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/rotroom.test.ts › người đứng trên đĩa xoay cùng, không bao giờ nằm t (1/1 đạt) |
| TC-M4GEAR-04-3 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/rotroom.test.ts › nút lime đặt lại về trạng thái đầu (1/1 đạt) |
| TC-M4GEAR-05-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất m (4/4 đạt) |
| TC-M4GEAR-05-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/hazard.test.ts › gạt cần (1/1 đạt) |
| TC-M4GEAR-06-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/hazard.test.ts › đẩy người chơi theo mũi tên khi đứng yên (1/1 đạt) |
| TC-M4GEAR-06-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-06-3 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-07-1 | P6A quan sát UI (OBSERVE-XaThu.md §9) | UT · Đêm: thấy vùng sáng quanh trạm; thứ tự bật đèn xưởng lần lượt chưa quan sát (cần quay nhiều giây) | OBSERVE-XaThu.md §9 (ảnh ở test-results-p6a-anna/) |
| TC-M4GEAR-07-2 | P6A quan sát UI (OBSERVE-XaThu.md §9) | UT · Đèn đỏ cảnh báo thấy sáng trong vùng tối ở ảnh đêm; chưa đối chiếu mã màu #FF4D2E | OBSERVE-XaThu.md §9 (ảnh ở test-results-p6a-anna/) |
| TC-M4GEAR-08-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-08-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-09-1 | vitest (tệp sim/unit, chạy từng tệp) + đo trace | Pass | sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên th (8/8 đạt) ‖ Trace Thành Cổ: báo trước quái 1000–1167 ms (Pháo Bánh Răng 1000, Lính Cốt 1100), không có báo trước <900 ms ở quái tầm xa; số khung/ô 2×2 xem mắt |
| TC-M4GEAR-09-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-10-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên th (8/8 đạt) |
| TC-M4GEAR-10-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/sim.test.ts › đạn không xuyên tường (1/1 đạt) |
| TC-M4GEAR-11-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-11-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-12-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/enemyAttacks.test.ts › Thợ Vặn Ốc nối tia sửa chữa hồi máu 1 đồng đội (1/1 đạt) |
| TC-M4GEAR-12-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-13-1 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/enemyAttacks.test.ts › tinh anh biến hình ở 50% máu (1/1 đạt) |
| TC-M4GEAR-13-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-14-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-14-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-15-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/regionBosses.test.ts › phòng hợp lệ, có boss của vùng (4/4 đạt) |
| TC-M4GEAR-15-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-16-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-16-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/knight.test.ts › GĐ1: khiên chặn đòn từ phía trước, đánh sau lưng t (1/1 đạt) |
| TC-M4GEAR-17-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-17-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/knight.test.ts › GĐ2: tường đổi chỗ theo chu kỳ, không đóng lên ngư (1/1 đạt) |
| TC-M4GEAR-18-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-18-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/knight.test.ts › GĐ3: sàn xoay kéo người chơi ở vành ngoài theo chi (1/1 đạt); sim/knight.test.ts › có quỳ nạp lõi ở GĐ3 (3/3 đạt) |
| TC-M4GEAR-19-1 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/boss.test.ts › lối thoát khóa tới khi thanh tẩy boss (1/1 đạt) |
| TC-M4GEAR-19-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-20-1 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/quests.test.ts › bot hoàn thành (15/15 đạt) |
| TC-M4GEAR-20-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4GEAR-21-1 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/quests.test.ts › bot hoàn thành (15/15 đạt) |
| TC-M4GEAR-22-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/mechStages.test.ts › bot hoàn thành (20/20 đạt) |
| TC-M4GEAR-23-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/story.test.ts › vùng sau · %s · %s (7/7 đạt) |
| TC-M4GEAR-23-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/rewards.test.ts › EXP/vàng cố định đúng bản gốc, cờ hoàn thành, chỉ  (1/1 đạt) |
| TC-M4GEAR-24-1 | không chạy được bằng log | TBD · Anna · cần quan sát UI/âm thanh, trace không có dữ liệu |  |
| TC-M4CASTLE-01-1 | P6A quan sát UI (OBSERVE-XaThu.md §9) | UT · Sàn đá chàm khảm kim cương vàng, tường đá trắng viền vàng; kim cương xuất hiện ở mọi ô (~43 px = 1 ô) chứ chưa thấy nhịp | OBSERVE-XaThu.md §9 (ảnh ở test-results-p6a-anna/) |
| TC-M4CASTLE-01-2 | P6A quan sát UI (OBSERVE-XaThu.md §9) | UT · Không cuộn dọc (scrollY=0); chưa có ảnh mẫu region-sun_moon_castle để so | OBSERVE-XaThu.md §9 (ảnh ở test-results-p6a-anna/) |
| TC-M4CASTLE-02-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/lightchain.test.ts › xoay gương tới hướng bộ thu → cửa nắng mở; bot làm (1/1 đạt) |
| TC-M4CASTLE-02-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/lightchain.test.ts › xoay gương tới hướng bộ thu → cửa nắng mở; bot làm (1/1 đạt) |
| TC-M4CASTLE-03-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-04-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/sunmoon.test.ts › đổi pha đóng cửa đúng loại, không đóng đè người ch (1/1 đạt) |
| TC-M4CASTLE-04-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/sunmoon.test.ts › 150 mê cung hợp lệ, mỗi cửa có đĩa (1/1 đạt); sim/sunmoon.test.ts › đổi pha đóng cửa đúng loại, không đóng đè người ch (1/1 đạt) |
| TC-M4CASTLE-05-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất m (4/4 đạt) |
| TC-M4CASTLE-05-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/hazard.test.ts › báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất m (4/4 đạt) |
| TC-M4CASTLE-06-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/layers.test.ts › lên cầu bằng cầu thang → tầng 1, đi qua tường, xuố (1/1 đạt) |
| TC-M4CASTLE-06-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/layers.test.ts › nhiều mê cung Lâu Đài có cầu tầng trên; màn hợp lệ (1/1 đạt) |
| TC-M4CASTLE-07-1 | P6A quan sát UI (OBSERVE-XaThu.md §9) | TBD · Anna · TBD · Anna · chưa đi dưới cầu tầng trên (6 cầu thang tầng trong map) |  |
| TC-M4CASTLE-08-1 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/safeNight.test.ts › quái ngoài vùng sáng đêm bị ẩn khỏi tầm nhìn (1/1 đạt) |
| TC-M4CASTLE-08-2 | P6A quan sát UI (OBSERVE-XaThu.md §9) | UT · Đêm: vùng sáng quanh bé thấy rõ, hơi trắng chứ không rõ cyan; bán kính 2 ô/4,5 ô chưa đo | OBSERVE-XaThu.md §9 (ảnh ở test-results-p6a-anna/) |
| TC-M4CASTLE-09-1 | vitest (tệp sim/unit, chạy từng tệp) + đo trace | Pass | sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên th (8/8 đạt) ‖ Trace Lâu Đài: báo trước 700–1067 ms (≥900 ms với Long Phun 1000, Long Giáp 1200), có dải cam dài 3,0 ô rộng 0,8 ô (8 lần, 3 hạt giống); chưa gắn chủ dải với Long Vuốt Thép |
| TC-M4CASTLE-09-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-10-1 | vitest (tệp sim/unit, chạy từng tệp) + đo trace | Pass | sim/enemyAttacks.test.ts › vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên th (8/8 đạt) ‖ Trace Lâu Đài: Long Phun Nguyệt báo trước đo 1000–1067 ms (cấu hình 1000), TC nói miệng sáng 0,8 s: trace không tách riêng pha ngẩng cổ |
| TC-M4CASTLE-10-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-11-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/heroGear.test.ts › Rùa Long: mai gương dội đạn về phía bắn, có vạch b (1/1 đạt) |
| TC-M4CASTLE-11-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/heroGear.test.ts › Rùa Long: đánh từ cạnh/lưng hoặc lúc thò đầu cắn t (1/1 đạt) |
| TC-M4CASTLE-12-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/enemyAttacks.test.ts › mọi quái vùng 2–5 dùng hành vi đã đăng ký, đòn mới (1/1 đạt) |
| TC-M4CASTLE-12-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-13-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/enemyAttacks.test.ts › chui đất / bay lên: không trúng đòn lúc ẩn, trồi l (1/1 đạt) |
| TC-M4CASTLE-13-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-14-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-14-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/heroGear.test.ts › Khó ban đêm: đạn phép cũng bị dội (1/1 đạt) |
| TC-M4CASTLE-15-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/regionBosses.test.ts › phòng hợp lệ, có boss của vùng (4/4 đạt) |
| TC-M4CASTLE-15-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-16-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-16-2 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-17-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-17-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/dragon.test.ts › GĐ2: đêm thu tầm nhìn còn 5 ô và bật 4 đèn góc; ng (1/1 đạt) |
| TC-M4CASTLE-18-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-18-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/dragon.test.ts › GĐ3: đánh gương sáng → tia phản ngược làm rồng rơi (1/1 đạt); sim/dragon.test.ts › thắng bằng gương ở GĐ3 (3/3 đạt) |
| TC-M4CASTLE-18-3 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-19-1 | không có ca | TBD · QC/Dev · chưa có ca test; trace Xạ thủ 6 map không có dữ liệu cho hành vi này |  |
| TC-M4CASTLE-19-2 | không chạy được bằng log | TBD · Anna · cần quan sát UI/âm thanh, trace không có dữ liệu |  |
| TC-M4CASTLE-20-1 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/quests.test.ts › bot hoàn thành (15/15 đạt) |
| TC-M4CASTLE-21-1 | vitest (một phần) | TBD · QC · test hiện có đạt một phần, phần còn lại chưa có ca (Thiếu) | sim/quests.test.ts › bot hoàn thành (15/15 đạt) |
| TC-M4CASTLE-22-1 | vitest (tệp sim/unit, chạy từng tệp) | Pass | sim/story.test.ts › vùng sau · %s · %s (7/7 đạt) |
| TC-M4CASTLE-22-2 | vitest (tệp sim/unit, chạy từng tệp) | Pass | services/local/rewards.test.ts › EXP/vàng cố định đúng bản gốc, cờ hoàn thành, chỉ  (1/1 đạt) |
| TC-M4CASTLE-23-1 | không chạy được bằng log | TBD · Anna · cần quan sát UI/âm thanh, trace không có dữ liệu |  |

## 7. Bug mới
- **BUG-A-07** (công cụ trace-check, nhỏ): coi cửa pha lê đã mở là tường (Mỏ a1 t=3872 ô (30,15), Mỏ a2 t=3032 ô (8,12)). Chi tiết ở `Docs/qa/bugs/Anna.md` v1.01.
- Không có bug game mới. A-02 đề xuất đóng nếu PO xác nhận quy tắc reset khi bé ngã hết; A-03 còn tái hiện một phần.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: 18 trace, trace-check, số đo, kết luận A-02/A-03/A-04, kết quả TC 8 nhóm | Anna (QT-2) |
