# Kế hoạch tự động hoá cho TC Loại "Thiếu"
Phiên bản: v1.00 · 2026-12-13 · Anna (QT-2)

Nguồn: cột Loại = `Thiếu` trong `Docs/qa/TC-*.md` (đếm bằng script), lý do TBD ở `Docs/qa/P6B-*.md`, cách trace/hook ở `Docs/qa/TRACE.md` (nhánh `agent-a4ea59b93e3462ebe`, 2026-12-13: `trace-check`, hook `load/trace/mapDump/bossHp/god`).

Con số: **129 TC Thiếu** (M4MINE 29 · M4SWAMP 32 · M4X 25 · M4GEAR 22 · M4CASTLE 16 · RACE 2 · REL 2 · VIL 1) = **129 dòng bảng** = **9 lô**, ước tính **114 giờ Dev** (gồm 1 giờ chuẩn bị mỗi lô). Chưa chạy gì, chưa sửa code/TC.

Lưu ý: P6B-XaThu/PhapSu/HoVe không thêm TC Thiếu mới; chúng chỉ ghi các TC Thiếu này là TBD (ví dụ TC-M4X-01-2, 02-1). TC-BOSS có chữ "Thiếu" nhưng không có TC loại Thiếu.

## Cách đọc
- **Cách tự động**: `unit sim` = vitest trong `src/sim` hoặc `src/game` (không cần trình duyệt); `trace + trace-check` = chạy bot trace không giao diện (`npx vitest run src/sim/trace`, `TRACE_LEVEL=…`), kiểm bằng `tools/trace-check.mjs` hoặc đọc JSONL trong test; `e2e Playwright` = cần Chrome + dev server + hook `window.__mca`; `Thủ công` = cần mắt/tai người, không tự động được.
- **Độ khó**: S ≈ 0,5 giờ (thêm 1 ca vào test.each/test có sẵn) · M ≈ 1 giờ (ca mới + dựng tình huống) · L ≈ 2 giờ (cần trace/bossHp, nhiều pha, hoặc hook mới).
- Tệp "có sẵn" lấy từ cột Test tự động của TC (`mở rộng: …`); "(mới)" là đề xuất tên, Dev được đổi.
- Quy ước ca: tên ca vitest bắt đầu bằng mã TC (ví dụ `it("TC-M4MINE-02-2 …")`) để QC gắn lại cột Test tự động bằng script.

## 1. Lô cho Dev (thứ tự ưu tiên)

Ưu tiên: (1) luật chung ảnh hưởng mọi vùng và dữ liệu lưu, (2) vùng đã chơi được và đã có TC chạy (Mỏ, Đầm), (3) Thành Cổ, Lâu Đài, (4) e2e/ảnh/nhạc (đắt, dễ vỡ, giá trị thấp hơn).

| Lô | Nội dung | Số TC | Tệp chính | Giờ ước tính (+1 giờ chuẩn bị) | Vì sao ở vị trí này |
|---|---|---|---|---|---|
| Lô 1 | Tiến trình vùng, kinh tế, luật chung (lưu được, ảnh hưởng mọi vùng) | 19 | src/game/regionProgress.test.ts, craft.test.ts, quests.test.ts | 12.5 | rủi ro cao nhất: mở vùng, cấp, rơi đồ, rèn; lỗi ở đây mất dữ liệu người chơi; toàn unit, rẻ |
| Lô 2 | Mỏ Pha Lê: cơ chế + nhiệm vụ + boss cua (vùng đã chơi được) | 17 | src/sim/crystal|minecart|hazard|crab|quests.test.ts | 12.5 | Mỏ chơi được từ 0.4.0, nhiều AC cơ chế; phần lớn mở rộng test có sẵn |
| Lô 3 | Đòn quái báo trước Mỏ + Đầm (cùng bộ enemyAttacks/trace telegraph) | 15 | src/sim/enemyAttacks.test.ts, heroGear.test.ts | 11.5 | đòn quái báo trước dùng chung cho Mỏ + Đầm; một mẫu viết lặp lại, hiệu quả cao |
| Lô 4 | Đầm Nấm: sương/cầu/van + nhiệm vụ + boss nấm | 18 | src/sim/mist|bridge|mushroom|quests.test.ts | 15.0 | Đầm chơi được; nhiệm vụ/boss qua test.each có sẵn |
| Lô 5 | Thành Cổ (Bánh Răng): cơ chế + quái | 13 | src/sim/gear.test.ts, enemyAttacks.test.ts | 13.0 | Thành Cổ có code, ít TC phủ |
| Lô 6 | Thành Cổ: boss Hiệp Sĩ Máy + nhiệm vụ | 9 | src/sim/knight.test.ts, quests.test.ts | 12.0 | boss 3 pha cần trace + bossHp, tốn công (L) |
| Lô 7 | Lâu Đài (Nhật–Nguyệt): quái, boss Rồng, nhiệm vụ | 16 | src/sim/dragon|sunmoon.test.ts | 18.0 | Lâu Đài: boss Rồng 3 pha + chu kỳ ngày đêm, cần đồng hồ điều khiển được |
| Lô 8 | Giao diện tiến trình + NPC + công cụ phát hành (e2e / script) | 11 | tests/e2e/village|story|regions.spec.ts, tools/*.test.ts | 10.0 | e2e giao diện + công cụ phát hành; cần vài hook nhỏ |
| Lô 9 | Hiển thị / ảnh mẫu / đèn đêm / nhạc Mỏ + Đầm (e2e ảnh + nghe thủ công) | 11 | tests/e2e/regions|vision_visual.spec.ts | 10.0 | ảnh mẫu và nhạc: đắt, dễ vỡ, ba TC nhạc chỉ Thủ công |
| **Cộng** | | **129** | | **114.5** | |

Nên chạy song song được: Lô 2+3, Lô 5+6+7 (khác tệp test). Lô 1 làm trước vì Lô 8 dùng chung hook cờ vùng.

## 2. Hook / dữ liệu mới cần Dev (ngoài TRACE.md)
- Đồng hồ ngày–đêm điều khiển được (`setWorldTime` hoặc tương đương): Lô 7 (16-1…18-1), Lô 8 (M4X-07-2), Lô 9 (06-1, 06-3, 08-1).
- Hook đọc trạng thái chớp minimap (`minimapFlash`): TC-M4GEAR-08-1/08-2.
- Hook đặt số món bộ rơi: TC-M4X-27-1. Đặt cờ vùng hoàn thành qua hook/cheat: TC-M4X-04-1.
- Hook đọc track nhạc đang phát (tuỳ chọn, chỉ phần dữ liệu BPM): TC-M4MINE-23-x, TC-M4SWAMP-24-1.
- Ảnh mẫu `region-crystal_mine`, `region-<đầm>`: baseline mới, duyệt tay lần đầu (TC-M4MINE-01-2, M4SWAMP-01-2).
- Cơ chế van đỏ→lime (TC-M4SWAMP-07-x) cần Dev xác nhận có trong sim; chưa thấy test nào chạm tới.
- Lô 2 (TC-M4MINE-02-2, 02-3, cửa pha lê): nếu kiểm bằng trace thì bị BUG-A-07 (cdoor không có sự kiện) nên dùng unit sim; Will thêm sự kiện `cdoor` thì mới kiểm trace được.

## 3. Bảng TC Thiếu (129 dòng)

| Mã TC | Kiểm gì | Cách tự động | Tệp test đề xuất | Cần hook/dữ liệu mới? | Độ khó | Lô |
|---|---|---|---|---|---|---|
| TC-M4X-01-2 | Cổng vùng N+1 mở (`unlockedRegions` thêm vùng kế); thứ tự Rừng → Mỏ → Đầm → Thành Cổ → Lâu Đài | unit sim | src/game/regionProgress.test.ts (mới) | Không | S | 1 |
| TC-M4X-02-1 | Vùng kế vẫn khóa | unit sim | src/game/regionProgress.test.ts (mới) | Không | S | 1 |
| TC-M4X-02-2 | Vùng kế mở vĩnh viễn (lưu trong nhân vật) | unit sim | src/game/regionProgress.test.ts (mới) | Không | S | 1 |
| TC-M4X-03-2 | Không mở vùng kế (chỉ lối thoát tuyến chính mới mở) | unit sim | src/sim/boss.test.ts (mở rộng ca lối thoát) | Không | S | 1 |
| TC-M4X-05-2 | Vào được, không bị khóa cấp cứng | unit sim | src/game/regionProgress.test.ts (mới) | Không | S | 1 |
| TC-M4X-08-2 | Không bao giờ rơi Mảnh/Lõi vùng; chỉ boss rơi | unit sim | src/sim/loot.test.ts (mới: bảng rơi) | Không | S | 1 |
| TC-M4X-13-1 | Loại kho báu, giải cứu, săn thủ lĩnh, thu hồi vật tư, thắp sáng đều xuất hiện được; có đủ 3 độ khó | unit sim | src/sim/quests.test.ts (mở rộng test.each) | Không | S | 1 |
| TC-M4X-14-1 | Có đúng 1 mục tiêu chính + 1–3 phụ | unit sim | src/sim/quests.test.ts (mở rộng) | Không | S | 1 |
| TC-M4X-15-1 | Bị chặn, hiển thị lý do; vật phẩm vẫn còn | unit sim | src/game/inventory.test.ts (mới) | Không | S | 1 |
| TC-M4X-20-2 | Lỗi `NOT_ENOUGH`, không đổi số dư | unit sim | src/game/craft.test.ts (mới) | Không | S | 1 |
| TC-M4X-22-1 | Có 3 biến thể Tấn công / Chống chịu / Năng lượng | unit sim | src/game/craft.test.ts (mới) | Không | S | 1 |
| TC-M4X-22-2 | Mặc định Hộ vệ Chống chịu, Xạ thủ Tấn công, Pháp sư Năng lượng | unit sim | src/game/craft.test.ts (mới) | Không | S | 1 |
| TC-M4X-31-1 | Gói mở theo nhiệm vụ nghề; kỹ năng cốt lõi không cần sách | unit sim | src/game/skillTrial.test.ts (có sẵn, mở rộng) | Không | S | 1 |
| TC-M4X-31-2 | Gói chưa mở, hiển thị hướng dẫn nhiệm vụ | unit sim | src/game/skillTrial.test.ts (có sẵn, mở rộng) | Không | S | 1 |
| TC-M4X-34-1 | Chơi lại được mọi vùng; cấp không vượt 50 | unit sim | src/sim/maze/generate.test.ts (có sẵn, mở rộng) | Không | S | 1 |
| TC-M4X-35-1 | Boss có độ khó Rất khó cấp 50; 4 boss còn lại tăng cơ chế, cấp giữ trong khoảng vùng | trace + trace-check | src/sim/regionBosses.test.ts (có sẵn) + trace | bossHp có sẵn; cần chọn độ khó Rất khó lv50 qua load() | L | 1 |
| TC-RACE-07-11 | Tốc độ tăng dần 170→300 px/s | unit sim | src/sim/raceCart.test.ts (có sẵn, mở rộng) | Không | S | 1 |
| TC-RACE-07-16 | Tạm dừng / mở bản đồ xóa hàng lệnh ▲▼ cũ | unit sim | src/game/raceStore.test.ts (mới) | Không | S | 1 |
| TC-VIL-04-2 | Không đánh xuyên ranh giới vùng bảo vệ (§21.1 SAFE-01) | unit sim | src/sim/safeNight.test.ts (có sẵn, mở rộng) | Không | M | 1 |
| TC-M4MINE-02-2 | Chuỗi N công tắc | unit sim | src/sim/crystal.test.ts (có sẵn, mở rộng) | Không | S | 2 |
| TC-M4MINE-02-3 | Gạt lại không khóa đường | unit sim | src/sim/crystal.test.ts (có sẵn, mở rộng) | Không | S | 2 |
| TC-M4MINE-03-4 | Còi/đèn báo trước khi xe đặt lại chạy | unit sim | src/sim/minecart.test.ts (có sẵn, mở rộng) | Không | S | 2 |
| TC-M4MINE-04-2 | Quái ngoài ray không bị ảnh hưởng | unit sim | src/sim/minecart.test.ts (có sẵn, mở rộng) | Không | S | 2 |
| TC-M4MINE-05-3 | Chu kỳ 4 s và có đường vòng | unit sim | src/sim/hazard.test.ts (có sẵn, mở rộng) | Không | S | 2 |
| TC-M4MINE-07-1 | Mỗi nhánh lớn có 1 máy khoan, đèn mắt khác màu | trace + trace-check | src/sim/trace.test.ts runner + mapDump (mở rộng) | mapDump có sẵn (đọc spawns, đèn mắt) | M | 2 |
| TC-M4MINE-13-1 | Độ khó Trung bình: nhóm 2–3 quái | trace + trace-check | src/sim/regionBosses.test.ts (mở rộng) | mapDump enemies | M | 2 |
| TC-M4MINE-13-2 | Khó / Rất khó xếp quái khó hơn | trace + trace-check | src/sim/regionBosses.test.ts (có sẵn, mở rộng) | mapDump enemies | M | 2 |
| TC-M4MINE-16-3 | Quá nhiệt 3 s; Mưa Pha Lê 3 vòng | unit sim | src/sim/crab.test.ts (có sẵn, mở rộng) | Không | M | 2 |
| TC-M4MINE-18-1 | Thanh tẩy cua: đổi cyan, cờ, mở lối thoát | unit sim | src/sim/boss.test.ts (có sẵn, mở rộng) | Không | S | 2 |
| TC-M4MINE-18-2 | Cua ở lại làm máy đào ở làng | unit sim | src/sim/story.test.ts (mở rộng) | Không | M | 2 |
| TC-M4MINE-19-1 | Tìm chìa độ Trung bình: 1 chìa, thưởng ×1,0 | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | S | 2 |
| TC-M4MINE-19-2 | Khó: 2 chìa ở 2 nhánh | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | S | 2 |
| TC-M4MINE-19-3 | Rất khó: chuỗi cửa theo thứ tự, thưởng ×1,5 | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | S | 2 |
| TC-M4MINE-21-1 | Sửa xe độ Trung bình: 2 bộ phận | unit sim | src/sim/minecart.test.ts (có sẵn, mở rộng) | Không | S | 2 |
| TC-M4MINE-21-2 | Khó đặt đúng chỗ; Rất khó đổi ray + bảo vệ | unit sim | src/sim/minecart.test.ts (có sẵn, mở rộng) | Không | M | 2 |
| TC-M4MINE-22-2 | Thưởng cố định chỉ nhận 1 lần | unit sim | src/sim/story.test.ts (mở rộng) | Không | S | 2 |
| TC-M4MINE-08-2 | Nắm đấm cắm đất 1 s, đánh được | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4MINE-09-1 | Tinh Thể chiếu 3 đường ngắm 0,6 s rồi phóng 3 mảnh | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4MINE-09-2 | Mảnh không xuyên tường; đứng giữa 2 đường thì né được | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4MINE-10-3 | Khiên nhấc lên 1,5 s sau cú đập | unit sim | src/sim/heroGear.test.ts (có sẵn, mở rộng) | Không | M | 3 |
| TC-M4MINE-12-1 | Thạch Anh Tím biến hình lộ lõi | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4MINE-12-2 | Nạp 1 s rồi mọc hàng gai chặn đạn | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4SWAMP-09-1 | Nấm Búa Thép báo 0,8 s ô cam 2×2 | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4SWAMP-09-2 | Búa cắm đất 1 s, đánh được | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4SWAMP-10-1 | Pháo Bào Tử nạp 0,7 s, vệt hồng | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4SWAMP-10-2 | Bào tử chạm tường vỡ 6 hạt | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | M | 3 |
| TC-M4SWAMP-11-1 | Khiên Mũ lóe trắng 0,6 s trước khi húc | unit sim | src/sim/heroGear.test.ts (có sẵn, mở rộng) | Không | M | 3 |
| TC-M4SWAMP-11-2 | Đánh điểm sáng vàng sau lưng | unit sim | src/sim/heroGear.test.ts (có sẵn, mở rộng) | Không | M | 3 |
| TC-M4SWAMP-12-2 | Hạ Nấm Đèn thì vòng hồi biến mất | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | S | 3 |
| TC-M4SWAMP-13-1 | Ảo Sương chui sương không trúng đòn, trồi báo 1 s | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | M | 3 |
| TC-M4SWAMP-13-2 | Trồi lên thở 2 s; đèn xua sương chặn ẩn | unit sim | src/sim/enemyAttacks.test.ts (có sẵn, mở rộng) | Không | M | 3 |
| TC-M4SWAMP-04-1 | Bật đèn: sương tan 3 ô trong 1,5 s | unit sim | src/sim/mist.test.ts (có sẵn, mở rộng) | Không | S | 4 |
| TC-M4SWAMP-04-2 | Nối đủ mạng đèn mở đường | unit sim | src/sim/mist.test.ts (có sẵn, mở rộng) | Không | S | 4 |
| TC-M4SWAMP-05-2 | Cầu đã nối không bị phá lại | unit sim | src/sim/bridge.test.ts (có sẵn, mở rộng) | Không | S | 4 |
| TC-M4SWAMP-07-1 | Gạt cần van đỏ → lime | unit sim | src/sim/valve.test.ts (mới) | Không có; cần xác nhận cơ chế van có trong sim | M | 4 |
| TC-M4SWAMP-07-2 | Gạt lại về trạng thái đầu, không phạt | unit sim | src/sim/valve.test.ts (mới) | Không có; cần xác nhận cơ chế van có trong sim | M | 4 |
| TC-M4SWAMP-16-1 | Lốc Bào Tử: 2 dải quay 8 s, vùng sáng 5 ô | unit sim | src/sim/mushroom.test.ts (có sẵn, mở rộng) | Không | M | 4 |
| TC-M4SWAMP-16-2 | Thắp đèn 1 s; đủ 3 đèn sương tan, cánh kẹt 3 s | unit sim | src/sim/mushroom.test.ts (có sẵn, mở rộng) | Không | M | 4 |
| TC-M4SWAMP-17-1 | Sóng Bùn luôn chừa 1 khe, báo 1 s | unit sim | src/sim/mushroom.test.ts (có sẵn, mở rộng) | Không | M | 4 |
| TC-M4SWAMP-17-2 | Sửa 2 đoạn cầu, cánh khựng 4 s | unit sim | src/sim/mushroom.test.ts (có sẵn, mở rộng) | Không | M | 4 |
| TC-M4SWAMP-18-1 | Thanh tẩy nấm: cờ, lỗ thông hơi lime, lối thoát | unit sim | src/sim/boss.test.ts (có sẵn, mở rộng) | Không | S | 4 |
| TC-M4SWAMP-18-2 | Cầu tiếp theo tự nối, nấm làm trạm lọc | unit sim | src/sim/story.test.ts (mở rộng) | Không | M | 4 |
| TC-M4SWAMP-19-1 | Hộ tống Trung bình: NPC đi tuyến ngắn | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | S | 4 |
| TC-M4SWAMP-19-2 | Hộ tống Khó / Rất khó | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 4 |
| TC-M4SWAMP-21-1 | Truy tìm quái trộm: theo dấu chân | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | S | 4 |
| TC-M4SWAMP-21-2 | Dấu giả: Khó và Rất khó | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 4 |
| TC-M4SWAMP-22-1 | Thắp sáng Rất khó: nối đủ mạng đèn | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 4 |
| TC-M4SWAMP-22-2 | Mạng chưa đủ: chưa xong, hiện n/N | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | S | 4 |
| TC-M4SWAMP-23-2 | Thưởng cố định chỉ nhận 1 lần | unit sim | src/sim/story.test.ts (mở rộng) | Không | S | 4 |
| TC-M4GEAR-03-2 | Lối vào trạm sạc không bao giờ bị chặn | unit sim | src/sim/gear.test.ts (có sẵn, thêm ca riêng) | Không | S | 5 |
| TC-M4GEAR-06-2 | Đi được nhưng chậm hơn tốc độ nền | unit sim | src/sim/gear.test.ts (mở rộng) | Không | M | 5 |
| TC-M4GEAR-06-3 | Công tắc bị đè, cửa liên kết mở | unit sim | src/sim/gear.test.ts (mở rộng) | Không | M | 5 |
| TC-M4GEAR-08-1 | Đoạn đó chớp vàng 2,0 s | e2e Playwright | tests/e2e/regions.spec.ts (mở rộng) | Cần hook đọc trạng thái chớp minimap (đề xuất __mca.minimapFlash()) | M | 5 |
| TC-M4GEAR-08-2 | Về màu thường | e2e Playwright | tests/e2e/regions.spec.ts (mở rộng) | Cùng hook minimapFlash | M | 5 |
| TC-M4GEAR-09-2 | Quái bất động đánh được | unit sim | src/sim/enemyAttacks.test.ts (mở rộng) | Không | S | 5 |
| TC-M4GEAR-11-1 | Khiên quay theo Bé chậm; đòn phía trước bị chặn | unit sim | src/sim/enemyAttacks.test.ts (thêm ca Khiên Bánh Răng) | Không | M | 5 |
| TC-M4GEAR-11-2 | Cửa sổ phản đòn: đánh từ sau gây sát thương > 0 | unit sim | src/sim/enemyAttacks.test.ts | Không | M | 5 |
| TC-M4GEAR-12-2 | Tia đứt, ngừng hồi | unit sim | src/sim/enemyAttacks.test.ts (thêm ca tia đứt khi tường chắn) | Không | M | 5 |
| TC-M4GEAR-13-1 | Mở giáp ngực, xoay cưa vòng cam bán kính 2 ô | unit sim | src/sim/enemyAttacks.test.ts (mở rộng ca tinh anh) | Không | M | 5 |
| TC-M4GEAR-13-2 | Đứng phụt hơi; bị khống chế khi nạp thì ngắt đòn | unit sim | src/sim/enemyAttacks.test.ts | Không | M | 5 |
| TC-M4GEAR-14-1 | 2–3 quái, mỗi nhóm 1 loại báo trước; quái ngoài phòng xoay; bẫy và đòn quái không trùng nhịp | trace + trace-check | src/sim/regionBosses.test.ts hoặc trace.test.ts | mapDump enemies (đọc phối quái theo độ khó) | M | 5 |
| TC-M4GEAR-14-2 | Khó: Thợ kèm Khiên; Rất khó: Đội Trưởng + khiên đi trước; báo trước giữ nguyên | trace + trace-check | src/sim/regionBosses.test.ts hoặc trace.test.ts | mapDump enemies | M | 5 |
| TC-M4GEAR-15-2 | Cửa nhìn thấy từ ~2 ngã rẽ; điểm an toàn ngay ngoài cửa | trace + trace-check | src/sim/knight.test.ts (mở rộng) | mapDump có sẵn (đếm cột, cửa) | S | 6 |
| TC-M4GEAR-16-1 | Quạt 120° báo 0,8 s; sóng tròn bán kính 3 ô báo 1,0 s | trace + trace-check | src/sim/knight.test.ts (có sẵn, mở rộng) | bossHp để vào thẳng pha; trace-check telegraph | L | 6 |
| TC-M4GEAR-17-1 | 2 luồng hơi nhắm Bé, báo 1,0 s; cột chặn luồng | trace + trace-check | src/sim/knight.test.ts (có sẵn, mở rộng) | bossHp để vào thẳng pha; trace-check telegraph | L | 6 |
| TC-M4GEAR-18-1 | Vòng cam + 2 khe sáng trắng, báo 1,0 s; luôn có 2 khe | trace + trace-check | src/sim/knight.test.ts (có sẵn, mở rộng) | bossHp để vào thẳng pha; trace-check telegraph | L | 6 |
| TC-M4GEAR-19-1 | Cờ thanh tẩy `boss:mech_knight` đặt; mắt/lõi đổi cyan; lối thoát mở | unit sim | src/sim/knight.test.ts (mở rộng, kèm boss.test.ts) | Không | S | 6 |
| TC-M4GEAR-19-2 | Cổng mở; hiệp sĩ ở lại làm NPC hộ vệ | unit sim | src/sim/knight.test.ts (mở rộng) | Không | M | 6 |
| TC-M4GEAR-20-1 | 2 đợt quái từ 1 hướng; hoàn thành khi hạ hết, cổng nguyên vẹn | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 6 |
| TC-M4GEAR-20-2 | Khó: 2 lối vào; Rất khó: luân phiên nhiều lối + sửa cổng | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 6 |
| TC-M4GEAR-21-1 | Trung bình: tắt 1; Khó: tắt 2 loại; Rất khó: chọn đường + vô hiệu một phần; hoàn thành khi tới cuối hành lang | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 6 |
| TC-M4CASTLE-03-1 | Mọi gương về hướng đầu; cửa liên kết đóng lại; đường không bị khóa | unit sim | src/sim/sunmoon.test.ts (có sẵn, mở rộng) | Không | S | 7 |
| TC-M4CASTLE-08-1 | Quái ẩn, chỉ hiện chấm mắt mờ khi ở gần | unit sim | src/sim/safeNight.test.ts (có sẵn, mở rộng) | Không | S | 7 |
| TC-M4CASTLE-09-2 | Trượt thêm 0,5 ô rồi dừng, quay đầu; đánh được lúc đó | unit sim | src/sim/dragon.test.ts (mở rộng) | Không | M | 7 |
| TC-M4CASTLE-10-2 | Cầu sáng hơn ban ngày; vỡ khi chạm tường | unit sim | src/sim/dragon.test.ts (mở rộng) | Không | M | 7 |
| TC-M4CASTLE-12-2 | Vòng hồi biến mất | unit sim | src/sim/dragon.test.ts (mở rộng) | Không | M | 7 |
| TC-M4CASTLE-13-2 | Sóng nhẫn gây sát thương trong vùng; sau đó đứng thở 2,0 s | unit sim | src/sim/dragon.test.ts (mở rộng) | Không | M | 7 |
| TC-M4CASTLE-14-1 | Vảy vàng, quái nhanh hơn, vồ xa hơn; biểu tượng mặt trời trên đầu | unit sim | src/sim/sunmoon.test.ts (mở rộng; màu hiển thị xem Lô 9/Thủ công) | Không | S | 7 |
| TC-M4CASTLE-15-2 | Cửa nhìn thấy từ ~2 ngã rẽ; điểm an toàn ngay ngoài cửa | trace + trace-check | src/sim/dragon.test.ts (mở rộng) | mapDump có sẵn | S | 7 |
| TC-M4CASTLE-16-1 | Nón cam trước mặt giữ 0,8 s, báo 1,0 s; cột chặn hơi thở | trace + trace-check | src/sim/dragon.test.ts (có sẵn, mở rộng) | bossHp + trace-check; cần mốc ngày/đêm điều khiển được (đồng hồ) | L | 7 |
| TC-M4CASTLE-16-2 | Vòng cung sau lưng, báo 0,8 s; sau hơi thở rồng cúi đầu xả nhiệt 2,0 s | trace + trace-check | src/sim/dragon.test.ts (có sẵn, mở rộng) | bossHp + trace-check; cần mốc ngày/đêm điều khiển được (đồng hồ) | L | 7 |
| TC-M4CASTLE-17-1 | Bổ Nhào 3 điểm, bóng tròn to dần; sau lần thứ 3 vuốt cắm sàn 3,0 s | trace + trace-check | src/sim/dragon.test.ts (có sẵn, mở rộng) | bossHp + trace-check; cần mốc ngày/đêm điều khiển được (đồng hồ) | L | 7 |
| TC-M4CASTLE-18-1 | 1 tia quay 1 vòng/10 s; gương đang sáng nhấp nháy cyan | trace + trace-check | src/sim/dragon.test.ts (có sẵn, mở rộng) | bossHp + trace-check; cần mốc ngày/đêm điều khiển được (đồng hồ) | L | 7 |
| TC-M4CASTLE-18-3 | Gương gần Bé nhấp nháy mạnh + gợi ý | Thủ công | — | Không (gợi ý nhấp nháy: nhìn bằng mắt) | S | 7 |
| TC-M4CASTLE-19-1 | Cờ thanh tẩy `boss:eclipse_dragon` đặt; mắt cyan; Đèn Trụ cuối thắp | unit sim | src/sim/boss.test.ts (mở rộng) | Không | S | 7 |
| TC-M4CASTLE-20-1 | Trung bình: ghép 3 biểu tượng; Khó: manh mối nhiều phòng; Rất khó: suy thứ tự từ bản đồ; đúng thứ tự mở phò... | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 7 |
| TC-M4CASTLE-21-1 | Trung bình: tới 1 trụ; Khó: mở đường trước; Rất khó: qua các trạm duy trì cầu + cửa; ngọc không bán/bỏ được | unit sim | src/sim/quests.test.ts (test.each, mở rộng) | Không | M | 7 |
| TC-M4X-04-1 | Đúng 1 đoạn thắp thêm, màu bằng màu cổng vùng N; tổng đoạn thắp = số vùng hoàn thành | e2e Playwright | tests/e2e/village.spec.ts (có sẵn, mở rộng) | Cần đặt cờ vùng hoàn thành qua hook (có thể dùng cheat.spec.ts) | M | 8 |
| TC-M4X-05-1 | Hiển thị cấp gợi ý (11–20, 21–30, 31–40, 41–50) | e2e Playwright | tests/e2e/regions.spec.ts (mở rộng) | Không | S | 8 |
| TC-M4X-07-2 | Icon trăng + chữ "Trời sắp tối" hiển thị 20,0 s trước (giữ giá trị code, TẠM) | e2e Playwright | tests/e2e/safe_night.spec.ts (có sẵn, mở rộng) | Cần hook đặt đồng hồ ngày–đêm (setWorldTime) | M | 8 |
| TC-M4X-23-1 | Lõi ngực bật; cờ `npc:*_rescued` đặt | unit sim | src/sim/story.test.ts (có sẵn, mở rộng) | Không | S | 8 |
| TC-M4X-23-2 | Bác ở làng giao nhiệm vụ mới | e2e Playwright | tests/e2e/story.spec.ts (có sẵn, mở rộng) | Không | M | 8 |
| TC-M4X-24-1 | Lõi bật; cờ cứu đặt; về làng giao nhiệm vụ mới (TẠM: dùng NPC Ốc Vít) | unit sim | src/sim/story.test.ts (có sẵn, mở rộng) | Không | S | 8 |
| TC-M4X-27-1 | Dải cảnh báo đỏ hiển thị khi 6→5; tương tự 4→3, 2→1 | e2e Playwright | tests/e2e/wave1a.spec.ts hoặc smallfixes.spec.ts (mở rộng) | Cần hook đặt số món bộ | M | 8 |
| TC-M4X-36-1 | Chỉ tải tài nguyên vùng N (lazy load) | e2e Playwright | tests/e2e/regions.spec.ts (mở rộng, bắt request mạng) | Không | M | 8 |
| TC-M4X-36-2 | Chỉ thêm module mechanism + dữ liệu, 0 thay đổi `src/sim` lõi; `node tools/check-boundaries.mjs` sạch | unit sim | tools/check-boundaries.mjs + test mới tools/boundaries.test.ts | Không | S | 8 |
| TC-REL-03-1 | Checklist phát hành chạy bằng lệnh | unit sim | tools/release-check.test.ts (mới, kiểu lan-server.test.ts) | Không (tách hàm để test) | M | 8 |
| TC-REL-04-1 | Tag vX.Y.Z tự tạo GitHub Release từ CHANGELOG | unit sim | tools/release-notes.test.ts + bump-version (mới); phần Release thật: Thủ công khi đẩy tag | Không | M | 8 |
| TC-M4MINE-01-1 | Mỏ dùng tileset riêng, tuyến chính có ray | e2e Playwright | tests/e2e/regions.spec.ts (có sẵn, mở rộng) | Không (có load/mapDump) | M | 9 |
| TC-M4MINE-01-2 | Ảnh Mỏ khớp mẫu | e2e Playwright | tests/e2e/vision_visual.spec.ts (mở rộng) | Cần ảnh mẫu region-<vùng> (baseline mới, duyệt tay lần đầu) | M | 9 |
| TC-M4MINE-06-1 | Đèn hầm tắt dần ban đêm | e2e Playwright | tests/e2e/vision_visual.spec.ts (mở rộng) | Cần hook đặt ban đêm (đồng hồ) + đọc vùng sáng | M | 9 |
| TC-M4MINE-06-3 | Trạm đèn mỏ sáng bán kính 2,5 ô | e2e Playwright | tests/e2e/vision_visual.spec.ts (mở rộng) | Cần hook đặt ban đêm (đồng hồ) + đọc vùng sáng | M | 9 |
| TC-M4MINE-23-1 | Nhạc ngày/đêm Mỏ: track, BPM, crossfade | Thủ công | — (phần dữ liệu track/BPM: unit đọc config nhạc, S) | Cần hook đọc track đang phát nếu muốn tự động phần dữ liệu | S | 9 |
| TC-M4MINE-23-2 | Nhạc boss ~126 BPM, GĐ2 thêm lớp | Thủ công | — (phần dữ liệu track/BPM: unit đọc config nhạc, S) | Cần hook đọc track đang phát nếu muốn tự động phần dữ liệu | S | 9 |
| TC-M4SWAMP-01-1 | Đầm dùng tileset riêng, ván hẹp 1 ô | e2e Playwright | tests/e2e/regions.spec.ts (có sẵn, mở rộng) | Không (có load/mapDump) | M | 9 |
| TC-M4SWAMP-01-2 | Ảnh Đầm khớp mẫu | e2e Playwright | tests/e2e/vision_visual.spec.ts (mở rộng) | Cần ảnh mẫu region-<vùng> (baseline mới, duyệt tay lần đầu) | M | 9 |
| TC-M4SWAMP-08-1 | Đèn cam sáng 2,5 ô xuyên sương ban đêm | e2e Playwright | tests/e2e/vision_visual.spec.ts (mở rộng) | Cần hook đặt ban đêm (đồng hồ) + đọc vùng sáng | M | 9 |
| TC-M4SWAMP-08-3 | Đèn là địa danh; nhấp nháy 2 fps | Thủ công | — | Không (nhìn 2 fps bằng mắt) | S | 9 |
| TC-M4SWAMP-24-1 | Nhạc Đầm: BPM ngày/đêm/boss, crossfade | Thủ công | — (phần dữ liệu track/BPM: unit đọc config nhạc, S) | Cần hook đọc track đang phát nếu muốn tự động phần dữ liệu | S | 9 |

## Thống kê

Cách tự động: unit sim 94 · trace + trace-check 15 · Thủ công 5 · e2e Playwright 15. Độ khó: S 63 · M 58 · L 8.

Giả định (QC, TẠM, tin cậy trung bình): (a) tên tệp "(mới)" và đường dẫn `src/game/...` chưa kiểm vì nhánh này không có code, chỉ có danh sách test từ cột TC; (b) giờ ước tính theo S/M/L cố định, chưa đo; (c) Mỏ/Đầm/Thành Cổ/Lâu Đài đã có code vì có test sim tương ứng.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: 129 TC Thiếu, 9 lô, ước tính giờ Dev | Anna (QT-2) |
