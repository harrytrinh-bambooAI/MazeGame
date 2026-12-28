# US-BACKLOG · Toàn game trừ nội dung Vùng 2–5 (M4)
Phiên bản: v1.10 · 2026-12-26 · Will (FE-1) K-251226-48: AC-PARTY-22-4/22-5 đánh dấu THAY bằng AC-PARTY-25 (chế độ đội trưởng) · Tiara (QT-3) K-251226-46: +US-PARTY-24/25/26 + AC-PARTY-24-1..7, 25-1..9, 26-1..7 (tổ đội theo bản đồ, Đợt 1, PARTY-MAP-01) · Mia (PO-1) PD-477: +US-PARTY-23 + AC-PARTY-23-1..10, chốt M-1..M-8 (sửa 8 AC) · Mia (PO-1) PD-474..476: US-PARTY-17 mở lại (Hoãn → Chưa) + US-PARTY-20/21/22 + AC-PARTY-17/20/21/22 · Mia (PO-1) PD-473: +US-FIRE-05 (gợi ý chọn thưởng boss) + AC-FIRE-05-1..4

Phạm vi: mọi thứ của Mê Cung Ánh Sáng trừ Vùng 2–5 / mốc M4 / Epic E15 (xem `US-M4.md`). Không có AC, không có TC (viết ở pha sau). Quy ước: `README.md` cùng thư mục.

| Nhóm | Số US | Xong | Dở | Chưa | Hoãn/Bỏ |
|---|---|---|---|---|---|
| FND | 10 | 9 | 1 | 0 | 0 |
| DATA | 8 | 8 | 0 | 0 | 0 |
| SAVE | 8 | 8 | 0 | 0 | 0 |
| CORE | 13 | 11 | 2 | 0 | 0 |
| ART | 8 | 7 | 1 | 0 | 0 |
| MAZE | 9 | 8 | 0 | 0 | 1 |
| VIS | 7 | 4 | 3 | 0 | 0 |
| LOOT | 6 | 5 | 1 | 0 | 0 |
| BAG | 6 | 5 | 1 | 0 | 0 |
| SELL | 6 | 6 | 0 | 0 | 0 |
| SHOP | 9 | 9 | 0 | 0 | 0 |
| CRAFT | 7 | 7 | 0 | 0 | 0 |
| BOSS | 7 | 6 | 1 | 0 | 0 |
| JRN | 3 | 2 | 1 | 0 | 0 |
| QUEST | 7 | 7 | 0 | 0 | 0 |
| STORY | 8 | 7 | 1 | 0 | 0 |
| CLASS | 8 | 8 | 0 | 0 | 0 |
| SKILL | 7 | 6 | 1 | 0 | 0 |
| PET | 6 | 5 | 0 | 1 | 0 |
| VIL | 8 | 5 | 1 | 1 | 1 |
| AUD | 7 | 5 | 0 | 0 | 2 |
| UI | 12 | 7 | 5 | 0 | 0 |
| KID | 10 | 8 | 0 | 2 | 0 |
| MOBILE | 11 | 9 | 1 | 1 | 0 |
| PARTY | 26 | 16 | 2 | 8 | 0 |
| BAL | 4 | 3 | 0 | 1 | 0 |
| JUICE | 7 | 6 | 1 | 0 | 0 |
| FIRE | 5 | 4 | 0 | 1 | 0 |
| MEM | 3 | 1 | 1 | 1 | 0 |
| PARENT | 4 | 4 | 0 | 0 | 0 |
| RACE | 8 | 7 | 0 | 1 | 0 |
| ALBUM | 4 | 3 | 0 | 1 | 0 |
| PAINT | 1 | 0 | 0 | 1 | 0 |
| EVT | 9 | 0 | 0 | 9 | 0 |
| COS | 5 | 0 | 0 | 5 | 0 |
| TEL | 3 | 1 | 1 | 1 | 0 |
| ACCT | 3 | 0 | 0 | 3 | 0 |
| SRV | 3 | 0 | 0 | 3 | 0 |
| REL | 7 | 3 | 3 | 0 | 1 |
| DOC | 3 | 0 | 2 | 1 | 0 |
| R3D | 6 | 0 | 4 | 2 | 0 |
| **Tổng** | **292** | **210** | **34** | **43** | **5** |

## FND · Nền móng kỹ thuật (E0)
Nguồn: PLAN §3 E0; AGENT-HANDOFF §2–3; Docs/PROGRESS.md "Trạng thái Epic"

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-FND-01 | Là Chủ dự án, tôi muốn mỗi lần gộp code có kiểm kiểu dữ liệu và luật phân lớp tự động để lỗi cấu trúc bị chặn sớm. | Xong | `tools/check-boundaries.mjs`; `package.json` (script check); chính công cụ là bộ kiểm tự động | PLAN §3 E0 |
| US-FND-02 | Là Chủ dự án, tôi muốn có bộ kiểm chạy tự động trên GitHub (kiểu, phân lớp, test, build) để bản gộp luôn xanh. | Dở | `.github/workflows/pages.yml`; `.github/workflows/release.yml`; CI chưa chạy e2e Playwright, perf, maze-validate | PLAN §3 E0 |
| US-FND-03 | Là Chủ dự án, tôi muốn chạy được test e2e trên trình duyệt thật cho bàn phím và chạm để bắt lỗi nhìn thấy được. | Xong | `playwright.config.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E0 |
| US-FND-04 | Là Chủ dự án, tôi muốn có HUD hiệu năng (fps, p95, số đối tượng) và bài test tải để biết máy yếu có chịu nổi không. | Xong | `src/game/dev/PerfMonitor.ts`; `src/game/dev/testHooks.ts`; test `tests/perf/stress.spec.ts` | PLAN §3 E0, §4.4 |
| US-FND-05 | Là Chủ dự án, tôi muốn có chế độ tất định (cùng seed + cùng đầu vào = cùng kết quả) và dấu vân tay n=1 để thay đổi lớn không làm lệch một bit. | Xong | `src/core/rng.ts`; `src/sim/golden/scenarios.ts`; test `src/core/rng.test.ts`; test `src/sim/golden/golden.test.ts` | PLAN §3 E0; CLAUDE.md |
| US-FND-06 | Là Chủ dự án, tôi muốn có bảng cheat (bật bằng mã, F2) để thử nhanh vàng, chỉ số, ra đồ mà không phá bản chơi thật. | Xong | `src/app/cheats.ts`; `src/ui/cheats.tsx`; test `src/app/cheats.test.ts`; test `tests/e2e/cheat.spec.ts` | PLAN §3 E0 (lệnh console); Docs/engineering/CHEATS.md |
| US-FND-07 | Là Chủ dự án, tôi muốn có chip debug thu gọn và hook test (dịch chuyển, đặt cấp, tua ngày đêm) để QC và agent dựng tình huống nhanh. | Xong | `src/ui/debug.tsx`; `src/app/debugActions.ts`; test `src/app/debugActions.test.ts`; test `tests/e2e/debug.spec.ts` | PLAN §3 E0 |
| US-FND-08 | Là Chủ dự án, tôi muốn lỗi chưa bắt được ghi vào nhật ký xem được và xóa được trong Cài đặt để tìm nguyên nhân mà không cần máy dev. | Xong | `src/app/errorLog.ts`; `src/ui/errorPanel.tsx`; test `src/app/errorLog.test.ts`; test `tests/e2e/errorlog.spec.ts` | Docs/engineering/LOGGING.md |
| US-FND-09 | Là Chủ dự án, tôi muốn có nhật ký phiên chơi dạng NDJSON và báo cáo tổng hợp để cân bằng game từ dữ liệu thật. | Xong | `src/core/sessionLog.ts`; `tools/log-report.mjs`; test `src/core/sessionLog.test.ts`; test `tools/log-report.test.ts`; test `tests/e2e/sessionlog.spec.ts` | Docs/engineering/LOGGING.md |
| US-FND-10 | Là Chủ dự án, tôi muốn sửa dữ liệu cân bằng (EXP, giá, tỉ lệ) bằng bảng cấu hình mà không sửa code để chỉnh game nhanh. | Xong | `src/content/overrides.ts`; `src/ui/configPanel.tsx`; test `src/content/overrides.test.ts`; test `tests/e2e/config.spec.ts` | Input §20.2; Docs/engineering/CONFIG.md |

## DATA · Domain lõi và dữ liệu nội dung (E1)
Nguồn: PLAN §3 E1; Input §20.2, §21.1

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-DATA-01 | Là Chủ dự án, tôi muốn bộ sinh số ngẫu nhiên theo seed để mọi màn, rơi đồ, cửa hàng tái hiện được khi gặp lỗi. | Xong | `src/core/rng.ts`; test `src/core/rng.test.ts` | PLAN §3 E1 |
| US-DATA-02 | Là Chủ dự án, tôi muốn mọi dữ liệu nội dung có lược đồ và kiểm tham chiếu chéo (công thức trỏ đúng nguyên liệu, bảng rơi cộng 100%) để dữ liệu sai không vào game. | Xong | `src/content/schemas.ts`; `src/content/index.ts`; test `src/content/content.test.ts` | PLAN §3 E1 |
| US-DATA-03 | Là Chủ dự án, tôi muốn kiểm kinh tế (giá, tỉ lệ, vàng ròng) tự động để chỉnh số không phá cân bằng. | Xong | `src/content/validateEconomy.ts`; test `src/content/content.test.ts` | PLAN §3 E1, §4 |
| US-DATA-04 | Là Chủ dự án, tôi muốn chỉ số nhân vật tăng tuyến tính theo nghề và đúng thứ tự cộng để chỉ số không bị áp hai lần. | Xong | `src/domain/character/stats.ts`; test `src/domain/character/character.test.ts` | PLAN §3 E1 |
| US-DATA-05 | Là Bé, tôi muốn lên cấp theo công thức EXP rõ ràng (cấp 1–49 tổng 458.150) để tiến triển đều và dễ đoán. | Xong | `src/domain/character/progression.ts`; test `src/domain/character/character.test.ts` | PLAN §3 E1; Input §21.1 LEVEL-02 |
| US-DATA-06 | Là Bé, tôi muốn dừng ở cấp 50 và không nhận cấp ẩn để mốc cuối rõ ràng, tốc độ +2% chỉ tại 10/20/30/40/50 có trần. | Xong | `src/domain/character/progression.ts`; test `src/domain/character/character.test.ts` | PLAN §3 E1; Input §21.1 LEVEL-01 |
| US-DATA-07 | Là Bé, tôi muốn quái sinh ra đúng cấp theo vùng để không gặp quái quá khó hay quá dễ. | Xong | `src/domain/combat/enemyStats.ts`; `src/content/data/enemies.json`; test `src/services/local/rewards.test.ts` | Input §21.1 MAP-01 |
| US-DATA-08 | Là Chủ dự án, tôi muốn tên, biểu tượng và tên nhân vật trong dữ liệu được kiểm tự động để không còn chỗ thiếu icon hay tên sai. | Xong | `src/content/data/meta.json`; test `src/content/names.test.ts`; test `src/content/icons.test.ts` | PLAN §3 E1; Input §21.1 SKILL-01 (tên kỹ năng) |

## SAVE · Lưu trữ và GameService local (E2)
Nguồn: PLAN §3 E2; Input §21.1 SAVE-01

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-SAVE-01 | Là Bé, tôi muốn thoát game rồi vào lại vẫn còn nhân vật, vàng, đồ, nhiệm vụ để chơi tiếp không mất gì. | Xong | `src/services/local/LocalGameService.ts`; test `src/services/local/LocalGameService.test.ts`; test `tests/e2e/core.spec.ts` | Input §21.1 SAVE-01; PLAN §3 E2 |
| US-SAVE-02 | Là Bé, tôi muốn đang chơi dở một mê cung mà thoát thì vào lại đúng chỗ, rương đã mở không nhận lại để không mất công và không nhận thưởng trùng. | Xong | `src/storage/saveBundle.ts`; `src/sim/world.ts`; test `tests/e2e/core.spec.ts`; test `src/sim/sim.test.ts` | Input §20; PLAN §3 E5 |
| US-SAVE-03 | Là Bé, tôi muốn một thao tác bấm lặp hoặc rớt giữa chừng chỉ cho một kết quả để không mất đồ hay nhận đôi. | Xong | `src/domain/commands/changeset.ts`; `src/domain/commands/registry.ts`; test `src/services/local/LocalGameService.test.ts`; test `src/services/local/economy.test.ts` | PLAN §3 E2; Input §21.1 CRAFT-05 |
| US-SAVE-04 | Là Phụ huynh, tôi muốn có hai khe lưu và tự khôi phục khe trước khi bản lưu hỏng để con không mất tiến trình. | Xong | `src/storage/saveBundle.ts`; `src/storage/idbStorage.ts`; test `src/services/local/bagAndMigration.test.ts` | PLAN §3 E2 |
| US-SAVE-05 | Là Phụ huynh, tôi muốn xuất và nhập hồ sơ nhân vật thành tệp để chuyển sang máy khác hoặc sao lưu. | Xong | `src/storage/characterBundle.ts`; test `src/services/local/characterJson.test.ts` | PLAN §3 E2 |
| US-SAVE-06 | Là Chủ dự án, tôi muốn bản lưu cũ được nâng cấp tự động khi đổi cấu trúc để người chơi cũ không mất hồ sơ. | Xong | `src/services/local/LocalGameService.ts`; test `src/services/local/bagAndMigration.test.ts` | PLAN §3 E2 |
| US-SAVE-07 | Là Nhóm bé, tôi muốn mỗi bé đăng ký bằng tên riêng trên cùng một máy, đổi người chơi mà tiến độ và hướng dẫn riêng từng bé để anh chị em không lẫn nhau. | Xong | `src/domain/character/account.ts`; `src/ui/screens.tsx`; test `src/services/local/accounts.test.ts`; test `tests/e2e/accounts.spec.ts` | Docs/PROGRESS.md (ACC) |
| US-SAVE-08 | Là Bé, tôi muốn có nhiều nhân vật (nghề, giới) trong danh sách để chơi thử nghề khác mà không mất nhân vật cũ. | Xong | `src/domain/character/character.ts`; `src/domain/commands/characterCommands.ts`; test `src/domain/character/character.test.ts`; test `tests/e2e/accounts.spec.ts` | PLAN §3 E3, E14 |

## CORE · Gameplay lõi: Hộ vệ, mê cung nhỏ, quái Rừng (E3)
Nguồn: PLAN §3 E3; Input §21.1 CORE-01

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-CORE-01 | Là Bé, tôi muốn đi 8 hướng và không đi xuyên tường để điều khiển chắc tay. | Xong | `src/sim/hero.ts`; `src/sim/grid.ts`; test `src/sim/sim.test.ts` | PLAN §3 E3 |
| US-CORE-02 | Là Bé, tôi muốn đánh thường bằng một nút và hạ được quái, thưởng chỉ tính một lần để biết mình đánh có hiệu quả. | Xong | `src/sim/hero.ts`; test `src/sim/sim.test.ts` | PLAN §3 E3 |
| US-CORE-03 | Là Bé, tôi muốn quái cận chiến, đánh xa và phòng thủ có đòn báo trước (≥ 0,6 s) để né được bằng mắt. | Xong | `src/sim/enemy.ts`; `src/sim/enemyAttacks.ts`; test `src/sim/sim.test.ts`; test `src/sim/enemyAttacks.test.ts` | PLAN §3 E3 |
| US-CORE-04 | Là Bé, tôi muốn khi bị đánh có thời gian bất tử ngắn và bị đẩy lùi để không bị đánh liên tiếp đến hết máu. | Dở | `src/sim/hero.ts`; chưa có test riêng cho i-frame và đẩy lùi (chỉ test gián tiếp trong `src/sim/sim.test.ts`) | PLAN §3 E3 |
| US-CORE-05 | Là Bé, tôi muốn khi hết máu được "giải cứu" về điểm an toàn, đầy máu, giữ chìa để không bị phạt mất đồ. | Xong | `src/sim/world.ts`; test `src/sim/sim.test.ts` | PLAN §3 E3 |
| US-CORE-06 | Là Bé, tôi muốn cửa cần chìa, chìa tự nhặt, rương mở một lần và có lối thoát để hoàn thành mê cung. | Xong | `src/sim/world.ts`; `src/sim/level.ts`; test `src/sim/sim.test.ts` | PLAN §3 E3; Input §21.1 CORE-01 |
| US-CORE-07 | Là Bé, tôi muốn có chống bực (đệm phím, hitbox người nhỏ hơn hình, đòn đánh rộng, camera mượt) để ít cảm giác "bị gian". | Dở | `src/sim/hero.ts`; `src/game/scenes/MazeScene.ts`; chưa có test riêng cho đệm phím/hurtbox | PLAN §3 E3 (chống bực) |
| US-CORE-08 | Là Bé, tôi muốn chơi trọn vòng chỉ bằng bàn phím (tạo nhân vật, đi, đánh, mở cửa, mua đồ, chế tạo) để máy không có chuột vẫn chơi được. | Xong | `src/game/input/InputMap.ts`; test `tests/e2e/core.spec.ts`; test `tests/e2e/base.spec.ts` | Input §21.1 CORE-01 |
| US-CORE-09 | Là Bé, tôi muốn tạm dừng thật (thế giới đứng yên, đồng hồ ngày đêm dừng) để đi vệ sinh hay ăn mà không thua. | Xong | `src/game/scenes/MazeScene.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E14 |
| US-CORE-10 | Là Chủ dự án, tôi muốn có bot chơi hết mê cung (cả trong sim lẫn trình duyệt) để chứng minh mê cung giải được và đo cân bằng. | Xong | `src/sim/bot.ts`; test `src/sim/bot.test.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E3 |
| US-CORE-11 | Là Bé, tôi muốn màn đầu "Rừng Đom Đóm · Lối Vào" làm tay chơi được trọn để có ngay trải nghiệm đầu tiên dễ hiểu. | Xong | `src/content/data/levels/forest_01.json`; test `tests/e2e/core.spec.ts` | PLAN §3 E3; Docs/PROGRESS.md |
| US-CORE-12 | Là Bé, tôi muốn cuối màn có bảng Hoàn thành với thưởng đã nhận để thấy mình vừa được gì. | Xong | `src/ui/victory.tsx`; test `tests/e2e/core.spec.ts` | PLAN §3 E3 |
| US-CORE-13 | Là Bé, tôi muốn hướng dẫn theo tình huống hiện đúng lúc, tạm dừng game, Enter để đóng, không hiện lạ để hiểu luật mà không bị làm phiền. | Xong | `src/app/tutorials.ts`; `src/app/coach.ts`; test `src/app/coach.test.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E14; Input §18.3 |

## ART · Pipeline hình ảnh và hoạt ảnh (E4)
Nguồn: PLAN §3 E4; Docs/design-art/ASSET-STYLE-LOCK.md

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-ART-01 | Là Chủ dự án, tôi muốn hình vẽ SVG tự thành atlas và manifest để thêm nhân vật không cần xếp ảnh tay. | Xong | `tools/asset-pipeline/build.mjs`; `public/assets/manifest.json`; test `tools/asset-pipeline/pipeline.test.ts` | PLAN §3 E4 |
| US-ART-02 | Là Chủ dự án, tôi muốn pipeline tự kiểm số khung, kích thước, atlas ≤ 2048² và thiếu clip để hoạt ảnh không lệch chuẩn. | Xong | `tools/asset-pipeline/lib`; test `tools/asset-pipeline/pipeline.test.ts` | PLAN §3 E4 |
| US-ART-03 | Là Chủ dự án, tôi muốn có ảnh ghép mọi khung (contact sheet) để duyệt bằng mắt trước khi đưa vào game. | Xong | `tools/asset-pipeline/lib/contact.mjs` (writeContactSheet) gọi từ `build.mjs` → `art/_preview/<atlas>.png`; chưa có test riêng cho contact sheet (đối chiếu 14/12) | PLAN §3 E4 |
| US-ART-04 | Là Bé, tôi muốn Hộ vệ nam và nữ có đủ clip (đi, đánh, đau, ngã, lên cấp, biến hình, đỡ) để nhân vật sống động. | Xong | `public/assets/atlases`; `src/game/view/ActorView.ts`; test `tests/e2e/visual.spec.ts` | PLAN §3 E4; PROGRESS (E4a, E4c) |
| US-ART-05 | Là Bé, tôi muốn tileset Rừng Đom Đóm và 3 quái Rừng có hình riêng để môi trường nhận ra ngay. | Xong | `public/assets/atlases`; `src/game/view/LevelView.ts`; test `tests/e2e/visual.spec.ts` | PLAN §3 E4; PROGRESS (E4b) |
| US-ART-06 | Là Bé, tôi muốn có icon vật phẩm, kỹ năng và UI cơ bản đồng bộ để nhận ra đồ không cần đọc chữ. | Xong | `src/ui/icons.tsx`; `tools/make-icons.mjs`; test `src/content/icons.test.ts` | PLAN §3 E4; Input §21.1 UI-01 |
| US-ART-07 | Là Bé, tôi muốn có chân dung tài khoản, icon bộ đồ và hiệu ứng biến thể kỹ năng để thấy khác biệt khi đổi. | Xong | `src/ui/atlasSprite.tsx`; `tools/make-skill-icons.mjs`; test `tests/e2e/art.spec.ts` | Docs/PROGRESS.md (art); Docs/design-art/ASSET-STYLE-LOCK.md |
| US-ART-08 | Là Chủ dự án, tôi muốn quái hỗ trợ, tinh anh nhiều dạng và đạo cụ môi trường có hình đầy đủ để mê cung Rừng không lặp. | Dở | `public/assets/atlases`; PROGRESS ghi "còn quái hỗ trợ/tinh anh, đạo cụ môi trường" | PROGRESS "Trạng thái Epic" E4b |

## MAZE · Hệ thống mê cung (E5)
Nguồn: PLAN §3 E5; Input §21.1 MAZE-01

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-MAZE-01 | Là Bé, tôi muốn mỗi lần chơi có mê cung mới theo seed (tuyến chính, nhánh phụ, ngõ cụt, điểm an toàn, phòng boss) để chơi lại không chán. | Xong | `src/sim/maze/generate.ts`; `src/sim/maze/params.ts`; test `src/sim/maze/generate.test.ts` | PLAN §3 E5 |
| US-MAZE-02 | Là Bé, tôi muốn mê cung luôn giải được (chìa không nằm sau cửa của nó, mục tiêu tới được) để không bao giờ bị kẹt vô vọng. | Xong | `src/sim/validate.ts`; test `src/sim/sim.test.ts`; test `src/sim/maze/generate.test.ts` | Input §21.1 MAZE-01; PLAN §3 E5 |
| US-MAZE-03 | Là Chủ dự án, tôi muốn kiểm ≥ 1.000 seed mỗi vùng đều hợp lệ trong bộ test để không phát hành mê cung hỏng. | Xong | `src/sim/maze/generate.test.ts`; `src/sim/maze/regions.ts` | PLAN §3 E5 (test) |
| US-MAZE-04 | Là Bé, tôi muốn độ khó mê cung (số ngã rẽ, vòng nối, độ dài đường chính) nằm trong khoảng theo vùng và kích thước tăng theo vùng để thấy tiến bộ. | Xong | `src/sim/maze/params.ts`; test `src/sim/maze/generate.test.ts` | PLAN §3 E5 |
| US-MAZE-05 | Là Bé, tôi muốn có bản đồ nhỏ trên màn hình và bản đồ lớn đã khám phá để biết mình đã đi đâu. | Xong | `src/game/scenes/HudScene.ts`; `src/game/view/minimapPixels.ts`; test `src/game/view/minimapPixels.test.ts`; test `tests/e2e/maze_finish.spec.ts` (667×375, 932×430) | PLAN §3 E5 |
| US-MAZE-06 | Là Chủ dự án, tôi muốn có trang Maze Lab xem trước mê cung theo seed, tô đường giải, xuất số liệu để chỉnh bộ sinh. | Xong | `src/dev/mazeLab.ts`; `src/dev/mazeLabCore.ts`; `maze-lab.html`; test `src/dev/mazeLabCore.test.ts`; test `tests/e2e/maze_finish.spec.ts` | PLAN §3 E5 |
| US-MAZE-07 | Là Bé, tôi muốn mê cung sinh trong nền không làm đứng hình để chơi mượt (< 200 ms, Web Worker). | Xong | `src/game/mazeGen/` (worker + dựng đồng bộ khi không có Worker); test `src/game/mazeGen/levelWire.test.ts`, `asyncLevel.test.ts`; test `tests/e2e/maze_finish.spec.ts` | PLAN §3 E5 |
| US-MAZE-08 | Là Bé, tôi muốn nút "Mê cung mới" ở Hành trình dựng ngay một mê cung ngẫu nhiên theo vùng và độ khó đã chọn để vào chơi liền. | Xong | `src/sim/resolveLevel.ts`; test `tests/e2e/core.spec.ts` | Docs/PROGRESS.md (E5); PLAN §3 E5 |
| US-MAZE-09 | Là Chủ dự án, tôi muốn phòng mẫu làm bằng Tiled ghép theo seed để họa sĩ/designer thêm phòng mà không sửa code. | Bỏ | PD-465 (14/12): bỏ khỏi 0.4.x, để backlog; bộ sinh không dùng Tiled, đổi sẽ lệch golden (PD-418) | PLAN §3 E5 (phòng mẫu Tiled); PROGRESS ghi bộ sinh hiện không dùng Tiled |

## VIS · Tầm nhìn và ngày đêm (E6)
Nguồn: PLAN §3 E6; Input §21.1 DAY-01

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-VIS-01 | Là Bé, tôi muốn ngày 5 phút, đêm 5 phút chỉ chạy trong mê cung và dừng khi tạm dừng để nhịp chơi đúng và công bằng. | Xong | `src/sim/vision.ts`; test `src/sim/vision.test.ts` | Input §21.1 DAY-01; PLAN §3 E6 |
| US-VIS-02 | Là Bé, tôi muốn đầu đêm tầm nhìn co dần có báo trước (không giật, không dưới mức tối thiểu) để kịp chuẩn bị. | Xong | `src/sim/vision.ts`; test `src/sim/safeNight.test.ts`; test `src/sim/vision.test.ts` | Input §21.1 DAY-01; PLAN §3 E6 |
| US-VIS-03 | Là Bé, tôi muốn tường che tầm nhìn nên không thấy xuyên tường để mê cung có cảm giác khám phá. | Xong | `src/sim/vision.ts`; test `src/sim/vision.test.ts`; test `src/sim/sim.test.ts` | PLAN §3 E6 |
| US-VIS-04 | Là Bé, tôi muốn vùng tối đêm có mặt nạ sáng mềm và quái ngoài tầm nhìn không hiện để ban đêm hồi hộp mà vẫn công bằng. | Xong | `src/game/view/FogView.ts`; test `tests/e2e/vision_visual.spec.ts` | PLAN §3 E6 |
| US-VIS-05 | Là Bé, tôi muốn người, pet và đèn trụ là nguồn sáng, đèn lồng tăng tầm nhìn để có cách đối phó với đêm. | Dở | `src/sim/vision.ts`; `src/sim/pet.ts`; test `src/sim/classes.test.ts` (pet cộng vùng sáng); đèn lồng chưa có test riêng | PLAN §3 E6 |
| US-VIS-06 | Là Bé, tôi muốn thấy đồng hồ ngày/đêm trên HUD và nhạc đổi theo để biết sắp tối. | Dở | `src/game/scenes/HudScene.ts`; `src/game/audio/AudioDirector.ts`; chưa có test riêng | PLAN §3 E6, E13 |
| US-VIS-07 | Là Chủ dự án, tôi muốn đo hiệu năng ban đêm với 20 nguồn sáng để chắc máy yếu không tụt khung. | Dở | `tests/perf/stress.spec.ts`; chưa có kịch bản 20 nguồn sáng | PLAN §3 E6 (perf) |

## LOOT · Rơi đồ, tự nhận, kiểm tra không mất/không nhân đôi (E7)
Nguồn: PLAN §3 E7; Input §13.2, §21.1 LOOT-01/02

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-LOOT-01 | Là Bé, tôi muốn quái chết thì rơi đồ và tiền theo bảng hai bước (có đồ? độ hiếm gì?) để mỗi trận có bất ngờ vừa phải. | Xong | `src/domain/loot/loot.ts`; test `src/domain/loot/loot.test.ts` | PLAN §3 E7; Input §13.2 |
| US-LOOT-02 | Là Bé, tôi muốn đồ và tiền tự vào balo ngay không cần nhặt để không phải chạy theo từng món giữa trận. | Xong | `src/domain/commands/rewardCommands.ts`; test `src/services/local/rewards.test.ts`; test `src/services/local/economy.test.ts` | Input §21.1 LOOT-01 |
| US-LOOT-03 | Là Bé, tôi muốn bị hạ, rời phòng hoặc rớt mạng sau khi thưởng đã ghi thì không mất và không nhận trùng thưởng để công bằng. | Xong | `src/domain/records.ts`; test `src/services/local/economy.property.test.ts`; test `src/services/local/rewards.test.ts` | Input §21.1 LOOT-02 |
| US-LOOT-04 | Là Chủ dự án, tôi muốn chuỗi lệnh ngẫu nhiên 10.000 bước luôn khớp sổ cái (tổng vàng, món) để không có lỗi nhân đôi hay biến mất đồ. | Xong | `src/services/local/economy.property.test.ts` | PLAN §3 E7 (property test) |
| US-LOOT-05 | Là Bé, tôi muốn thấy hình đồ bay về balo (chỉ là hình, đã ghi từ trước) và thông báo rơi đồ được gộp để màn hình không ngập chữ. | Dở | `src/game/view/FxView.ts`; `src/ui/notice.ts`; chưa có test riêng | PLAN §3 E7, E14 |
| US-LOOT-06 | Là Bé, tôi muốn có bình máu dùng bằng phím H (hoặc nút chạm) để hồi máu khi nguy. | Xong | `src/domain/commands/itemCommands.ts`; `src/content/data/consumables.json`; test `src/services/local/LocalGameService.test.ts` | PROGRESS "Trạng thái Epic" E7 |

## BAG · Balo (E7)
Nguồn: PLAN §3 E7; Input §21.1 BAG-01, UI-01

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-BAG-01 | Là Bé, tôi muốn balo không bao giờ báo đầy (kể cả 100.000 món) và giao diện tải từng phần để vẫn nhặt được và vẫn mượt. | Xong | `src/domain/inventory/query.ts`; `src/ui/base.tsx`; test `src/services/local/bagAndMigration.test.ts` | Input §21.1 BAG-01; PLAN §3 E7 |
| US-BAG-02 | Là Bé, tôi muốn lọc theo 8 nhóm và tìm bằng tiếng Việt để tìm đồ nhanh. | Dở | `src/domain/inventory/query.ts`; `src/ui/base.tsx`; test gián tiếp trong `src/services/local/bagAndMigration.test.ts` | PLAN §3 E7 |
| US-BAG-03 | Là Bé, tôi muốn khung độ hiếm kèm biểu tượng hình dạng và tên để phân biệt được dù khó thấy màu. | Xong | `src/content/data/rarities.json`; `src/ui/icons.tsx`; test `src/content/icons.test.ts` | Input §21.1 UI-01; PLAN §3 E7 |
| US-BAG-04 | Là Bé, tôi muốn mặc và tháo trang bị ở 11 ô, chỉ mặc được đồ đúng cấp và nghề để chọn đúng đồ cho nhân vật. | Xong | `src/domain/items/equipment.ts`; `src/content/data/slots.json`; test `src/domain/items/items.test.ts`; test `tests/e2e/base.spec.ts` | PROGRESS "Trạng thái Epic" E7 |
| US-BAG-05 | Là Bé, tôi muốn bộ đồ (set) cho thêm thưởng khi đủ món và mọi món giữ thuộc tính đã ghi để đồ có giá trị lâu dài. | Xong | `src/content/data/sets.json`; `src/domain/items/items.ts`; test `src/domain/items/items.test.ts` | Input §13; PLAN §3 E1 |
| US-BAG-06 | Là Bé, tôi muốn Căn cứ có bảng balo dạng cột chi tiết cố định, vừa màn điện thoại ngang để dùng bằng ngón tay. | Xong | `src/ui/base.tsx`; test `tests/e2e/mobile_shell.spec.ts` | AGENT-HANDOFF §4; PROGRESS (Balo/Cửa hàng/Xưởng trên điện thoại) |

## SELL · Tự bán (E7)
Nguồn: PLAN §3 E7; Input §14.4–14.5, §21.1 SELL-01..05

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-SELL-01 | Là Bé, tôi muốn bật tự bán mà đồ tím/vàng/bạch kim, đồ bộ và nguyên liệu luôn được giữ để không lỡ bán món quý. | Xong | `src/domain/autosell/autosell.ts`; test `src/domain/autosell/autosell.test.ts`; test `src/services/local/economy.test.ts` | Input §21.1 SELL-01 |
| US-SELL-02 | Là Bé, tôi muốn đồ điểm thấp hơn nhưng có mana hữu ích hoặc kích hoạt bộ không bị tự bán để không mất đồ có ích. | Xong | `src/domain/autosell/autosell.ts`; test `src/domain/autosell/autosell.test.ts` | Input §21.1 SELL-02 |
| US-SELL-03 | Là Bé, tôi muốn đồ chưa đủ cấp, của nghề khác, mới mua hay vừa chế tạo không bị tự bán để tránh bán nhầm. | Xong | `src/domain/autosell/autosell.ts`; test `src/domain/autosell/autosell.test.ts`; test `src/services/local/economy.test.ts` | Input §21.1 SELL-03 |
| US-SELL-04 | Là Phụ huynh, tôi muốn đổi quy tắc tự bán thì phải xem trước và xác nhận, không bán hàng loạt đồ cũ ngay để con không mất đồ bất ngờ. | Xong | `src/domain/autosell/autosell.ts`; `src/domain/commands/itemCommands.ts`; test `src/services/local/economy.test.ts` | Input §21.1 SELL-04; PLAN §3 E7 |
| US-SELL-05 | Là Bé, tôi muốn xem lịch sử tự bán và mua lại đúng giá đã nhận, không lấy được lần hai để sửa sai lầm công bằng. | Xong | `src/domain/inventory/selling.ts`; test `src/services/local/economy.test.ts` | Input §21.1 SELL-05 |
| US-SELL-06 | Là Bé, tôi muốn tự bán mặc định tắt để lần đầu chơi tôi luôn thấy mọi đồ nhận được. | Xong | `src/domain/autosell/autosell.ts`; test `src/domain/autosell/autosell.test.ts` | PLAN §3 E7 |

## SHOP · Cửa hàng và ghim (E8)
Nguồn: PLAN §3 E8; Input §21.1 SHOP-01..06

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-SHOP-01 | Là Bé, tôi muốn mỗi lần mở cửa hàng được 8 đề nghị mới theo bảng độ hiếm (55/30/12/2,8/0,2) để lần ghé nào cũng có điều mới. | Xong | `src/domain/shop/shop.ts`; `src/content/data/shop.json`; test `src/domain/shop/shop.test.ts`; test `src/services/local/economy.test.ts` | Input §21.1 SHOP-01 |
| US-SHOP-02 | Là Bé, tôi muốn chỉ xem chi tiết hay gửi lại cùng yêu cầu không tạo lượt ghé mới để không vô tình mất đề nghị. | Xong | `src/domain/commands/shopCommands.ts`; test `src/services/local/LocalGameService.test.ts` | Input §21.1 SHOP-02 |
| US-SHOP-03 | Là Bé, tôi muốn ghim tối đa 10 món, giữ nguyên giá và thuộc tính qua lần mở lại, thoát game, lên cấp để dành tiền mua món mình thích. | Xong | `src/domain/shop/shop.ts`; test `src/services/local/economy.test.ts`; test `tests/e2e/base.spec.ts` | Input §21.1 SHOP-03 |
| US-SHOP-04 | Là Bé, tôi muốn mua món đã bán, đề nghị hết hạn hoặc thiếu vàng bị từ chối an toàn, không trừ tiền sai để không bị mất vàng oan. | Xong | `src/domain/shop/shop.ts`; test `src/services/local/economy.test.ts` | Input §21.1 SHOP-04 |
| US-SHOP-05 | Là Chủ dự án, tôi muốn tỉ lệ độ hiếm trên mẫu lớn hội tụ về cấu hình (kiểm định thống kê) để chắc bảng xác suất đúng. | Xong | `src/domain/shop/shop.ts`; test `src/domain/shop/shop.test.ts` | Input §21.1 SHOP-05; PLAN §3 E8 |
| US-SHOP-06 | Là Chủ dự án, tôi muốn mua rồi bán ngay không có lãi (bán lại 20%) để mở/đóng shop không thành cách kiếm tiền. | Xong | `src/domain/shop/shop.ts`; test `src/services/local/economy.test.ts` | Input §21.1 SHOP-06; PLAN §3 E8 |
| US-SHOP-07 | Là Bé, tôi muốn ≥ 4 món trong lượt dùng được ngay với nhân vật của tôi, cấp tối đa theo trần vùng +3 để luôn có thứ đáng mua. | Xong | `src/domain/shop/shop.ts`; test `src/domain/shop/shop.test.ts` | PLAN §3 E8 |
| US-SHOP-08 | Là Bé, tôi muốn có quầy thiết yếu cố định (bình máu, vật tư) không đổi mỗi lượt để luôn mua được đồ cơ bản. | Xong | `src/domain/shop/shop.ts`; test `src/domain/shop/shop.test.ts` | PLAN §3 E8 |
| US-SHOP-09 | Là Bé, tôi muốn mua, ghim, mặc đồ trong Căn cứ chỉ bằng bàn phím hoặc chạm để dùng được trên mọi thiết bị. | Xong | `src/ui/base.tsx`; test `tests/e2e/base.spec.ts`; test `tests/e2e/touch.spec.ts` | Input §21.1 CORE-01; PLAN §3 E8 |

## CRAFT · Chế tạo (E9)
Nguồn: PLAN §3 E9; Input §21.1 CRAFT-01..05

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-CRAFT-01 | Là Bé, tôi muốn chưa làm nhiệm vụ mở xưởng thì thấy điều kiện và không chế tạo được để hiểu mình cần làm gì. | Xong | `src/domain/craft/craft.ts`; test `src/services/local/economy.test.ts` | Input §21.1 CRAFT-01 |
| US-CRAFT-02 | Là Bé, tôi muốn xong nhiệm vụ mở xưởng thì mở vĩnh viễn và có lượt hướng dẫn miễn phí đủ đầu vào để chế tạo thử ngay. | Xong | `src/domain/craft/craft.ts`; `src/domain/commands/craftCommands.ts`; test `src/services/local/economy.test.ts` | Input §21.1 CRAFT-02; PLAN §3 E9 |
| US-CRAFT-03 | Là Bé, tôi muốn đánh boss nhiều lần không rơi lõi vẫn tích mảnh/huy hiệu và đổi 4 huy hiệu lấy 1 lõi để công sức không uổng. | Xong | `src/domain/craft/craft.ts`; test `src/services/local/economy.test.ts` | Input §21.1 CRAFT-03; PLAN §3 E9 |
| US-CRAFT-04 | Là Bé, tôi muốn chế tạo hợp lệ ra đúng món, trừ đúng nguyên liệu và phí 25%, đồ ra được tự bảo vệ khỏi tự bán để không mất công vô ích. | Xong | `src/domain/craft/craft.ts`; `src/content/data/recipes.json`; test `src/services/local/economy.test.ts` | Input §21.1 CRAFT-04; PLAN §3 E9 |
| US-CRAFT-05 | Là Bé, tôi muốn chọn biến thể Tấn công, Chống chịu hoặc Năng lượng khi chế để làm đồ hợp lối chơi. | Xong | `src/domain/craft/craft.ts`; `src/content/data/recipes.json`; test `src/services/local/craftRegions.test.ts` | PLAN §3 E9 |
| US-CRAFT-06 | Là Bé, tôi muốn bấm lặp hay rớt giữa giao dịch chế tạo chỉ tạo một kết quả để không mất đầu vào hay nhân đôi đồ. | Xong | `src/domain/commands/craftCommands.ts`; test `src/services/local/LocalGameService.test.ts`; test `src/services/local/economy.test.ts` | Input §21.1 CRAFT-05 |
| US-CRAFT-07 | Là Bé, tôi muốn có xưởng trong Căn cứ dùng được bằng bàn phím và chạm để chế tạo trên điện thoại. | Xong | `src/ui/base.tsx`; `src/ui/station.tsx`; test `tests/e2e/base.spec.ts`; test `tests/e2e/mobile_shell.spec.ts` | PLAN §3 E9, E12 |

## BOSS · Boss 1 Gấu Rêu (E9)
Nguồn: PLAN §3 E9; Input §21.1 MAP-02

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-BOSS-01 | Là Bé, tôi muốn gặp boss Gấu Rêu hai giai đoạn (xích rồi chân) trong phòng boss để có đỉnh điểm của Vùng 1. | Xong | `src/sim/boss/mossBear.ts`; `src/sim/bossArenas.ts`; test `src/sim/boss.test.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E9 |
| US-BOSS-02 | Là Bé, tôi muốn mọi đòn boss báo trước ≥ 0,8 giây rõ ràng để né được bằng mắt. | Xong | `src/sim/boss/pattern.ts`; test `src/sim/boss.test.ts` | PLAN §3 E9 (telegraph) |
| US-BOSS-03 | Là Bé, tôi muốn bị hạ ở giai đoạn 2 thì boss giữ mốc 50% máu để không phải đánh lại từ đầu. | Xong | `src/sim/boss/base.ts`; test `src/sim/boss.test.ts` | PLAN §3 E9; PROGRESS (Boss) |
| US-BOSS-04 | Là Bé, tôi muốn lối thoát khóa tới khi đánh bại boss để chưa thể sang vùng tiếp khi chưa thắng. | Xong | `src/sim/world.ts`; test `src/sim/boss.test.ts` | Input §21.1 MAP-02 |
| US-BOSS-05 | Là Bé, tôi muốn cả ba nghề đều thắng được Gấu Rêu ở cấp thích hợp để mọi lựa chọn nghề đều chơi được. | Xong | `src/sim/bot.ts`; test `src/sim/boss.test.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E11 |
| US-BOSS-06 | Là Bé, tôi muốn thắng boss nhận nguyên liệu, mảnh, huy hiệu và mở xưởng để thấy phần thưởng xứng đáng. | Xong | `src/domain/loot/bossPick.ts`; `src/domain/commands/rewardCommands.ts`; test `tests/e2e/core.spec.ts`; test `src/services/local/rewards.test.ts` | PLAN §3 E9 |
| US-BOSS-07 | Là Bé, tôi muốn boss không kẹt góc phòng hay nhốt tôi để trận không bị lỗi. | Dở | `src/sim/bossArenas.ts`; `src/sim/validate.ts`; chưa có test riêng cho kẹt góc | PLAN §3 E9 |

## JRN · Hành trình, vùng và mở vùng kế tiếp
Nguồn: PLAN §3 E5, E9; Input §21.1 MAP-02/03

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-JRN-01 | Là Bé, tôi muốn chọn bản đồ vùng, độ khó và vào lượt chơi từ màn Hành trình để đi tiếp mà không bị lạc. | Xong | `src/ui/screens.tsx`; `src/sim/resolveLevel.ts`; test `tests/e2e/m3.spec.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E12 |
| US-JRN-02 | Là Bé, tôi muốn đủ điều kiện cổng và đi qua lối thoát tuyến chính thì mở vùng kế tiếp (mê cung phụ không thay thế mốc này) để tiến trình rõ ràng. | Dở | `src/domain/story/milestone.ts`; `src/domain/commands/mazeCommands.ts`; test `src/domain/story/story.test.ts`; chưa có test e2e nguyên luồng qua cổng | Input §21.1 MAP-03; PLAN §3 E12 |
| US-JRN-03 | Là Bé, tôi muốn điểm an toàn lưu tiến trình và hồi máu một lần (làng: luôn hồi) để có chỗ nghỉ giữa mê cung. | Xong | `src/sim/world.ts`; test `src/sim/safeNight.test.ts` | PLAN §3 E3, E12 |

## QUEST · Hệ nhiệm vụ phụ Vùng 1 (E10)
Nguồn: PLAN §3 E10; Docs/product/STORY-QUESTS.md

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-QUEST-01 | Là Bé, tôi muốn thấy khung mục tiêu trên HUD (gọn một dòng trên điện thoại, chạm để mở) để biết mình đang làm gì. | Xong | `src/sim/quests.ts`; `src/game/scenes/HudScene.ts`; test `tests/e2e/quests.spec.ts` | PLAN §3 E10; MOBILE D3 |
| US-QUEST-02 | Là Bé, tôi muốn có 5 loại nhiệm vụ Vùng 1 (thắp sáng, giải cứu, kho báu, vật tư, săn thủ lĩnh) ở 3 độ khó để mỗi lượt có việc khác nhau. | Xong | `src/domain/quest/specs.ts`; `src/sim/quests.ts`; test `src/sim/quests.test.ts` | PLAN §3 E10 |
| US-QUEST-03 | Là Bé, tôi muốn gợi ý 3 mức (nhắc mục tiêu, chỉ vùng, chỉ bước) bằng nút G để khi kẹt vẫn tự đi tiếp được. | Xong | `src/sim/quests.ts`; `src/game/scenes/HudScene.ts`; test `tests/e2e/quests.spec.ts` | PLAN §3 E10 |
| US-QUEST-04 | Là Bé, tôi muốn nhiệm vụ mới không lặp ngay loại vừa xong để không thấy nhàm. | Xong | `src/sim/quests.ts`; test `src/sim/quests.test.ts` | PLAN §3 E10 |
| US-QUEST-05 | Là Chủ dự án, tôi muốn mỗi mẫu nhiệm vụ × 3 độ khó × nhiều seed đều giải được (300 mê cung kiểm) và không đòi riêng một nghề để ai chơi cũng xong. | Xong | `src/sim/quests.ts`; test `src/sim/quests.test.ts`; test `tests/e2e/quests.spec.ts` | PLAN §3 E10; Input §21.1 MAZE-01 |
| US-QUEST-06 | Là Bé, tôi muốn thưởng nhiệm vụ tăng theo độ khó (×1 / ×1,25 / ×1,5) để thử thách cao đáng công. | Xong | `src/domain/quest/specs.ts`; test `src/services/local/rewards.test.ts` | PROGRESS "Trạng thái Epic" E10 |
| US-QUEST-07 | Là Bé, tôi muốn chọn rương nhiệm vụ bằng biểu tượng (không phải chữ) để chưa biết đọc vẫn chọn được. | Xong | `src/ui/bossPick.tsx`; test `tests/e2e/smallfixes.spec.ts` | CHANGELOG 0.3.0 |

## STORY · Cốt truyện và nhiệm vụ chính/phụ Vùng 1
Nguồn: Docs/product/STORY-QUESTS.md §2–3, §7; Docs/PROGRESS.md "Bộ Story 22/10"

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-STORY-01 | Là Bé, tôi muốn nhận nhiệm vụ chính từ bảng nhiệm vụ của NPC, nghe thoại rồi làm để thấy câu chuyện dẫn tôi đi. | Xong | `src/domain/story/story.ts`; `src/content/data/story.json`; test `src/domain/story/story.test.ts`; test `tests/e2e/story.spec.ts` | STORY-QUESTS §1; PLAN §3 E10 |
| US-STORY-02 | Là Bé, tôi muốn làm hết chuỗi nhiệm vụ chính chặng 1 Rừng (MQ01-01…04) để hiểu mở đầu cốt truyện. | Xong | `src/sim/quests.ts`; `src/content/data/story.json`; test `src/sim/story.test.ts` | STORY-QUESTS §3 MQ chặng 1 |
| US-STORY-03 | Là Bé, tôi muốn làm chuỗi chặng 2 Rừng (MQ02-01…04, kết bằng "Ánh Lửa Trong Xưởng" mở xưởng) để mở chế tạo qua câu chuyện. | Xong | `src/content/data/story.json`; `src/domain/story/milestone.ts`; test `src/sim/story.test.ts`; test `src/domain/story/story.test.ts` | STORY-QUESTS §3 MQ chặng 2; PLAN §3 E9 |
| US-STORY-04 | Là Bé, tôi muốn có nhiệm vụ phụ Rừng (SQ) mở sau tiền đề và đúng cấp để có thêm việc ngoài tuyến chính. | Xong | `src/content/data/story.json`; test `src/domain/story/story.test.ts` | STORY-QUESTS §3 SQ |
| US-STORY-05 | Là Bé, tôi muốn thoại NPC giữ nguyên văn từ kịch bản duyệt (không tự viết) để giọng truyện nhất quán. | Xong | `src/content/data/story.json`; test `src/domain/story/story.test.ts` | STORY-QUESTS §7 (bible v1.2) |
| US-STORY-06 | Là Bé, tôi muốn bước nhiệm vụ là điểm tương tác, hộ tống, cứu lồng, bật đèn trụ có cơ chế chơi riêng để không chỉ "đánh quái đủ số". | Xong | `src/sim/quests.ts`; `src/game/view/QuestProps.ts`; test `src/sim/story.test.ts` | STORY-QUESTS §2, §7.1 |
| US-STORY-07 | Là Bé, tôi muốn nhân vật cũ đã thanh tẩy Gấu Rêu vẫn được coi xong các nhiệm vụ chính chặng 1–2 để không phải làm lại. | Xong | `src/domain/story/story.ts`; test `src/domain/story/story.test.ts` | STORY-QUESTS §7 |
| US-STORY-08 | Là Chủ dự án, tôi muốn các điểm còn mở của cốt truyện (pet thứ 4, tên kỹ năng/NPC, ô trang bị mới, RQ12/EP01) được chốt hoặc ghi giả định để nội dung không bị bỏ ngỏ. | Dở | `Docs/product/STORY-QUESTS.md`; ghi nhận trong bộ nhớ dự án: PET-01/SKILL/NPC/SLOT-01 đã chốt, RQ12/EP01 còn T.B.D | STORY-QUESTS §5 |

## CLASS · Ba nghề và vũ khí (E11)
Nguồn: PLAN §3 E11; Input §21.1 SKILL-01

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-CLASS-01 | Là Bé, tôi muốn chơi Hộ vệ (kiếm, búa, khiên) để chọn lối đánh gần, chắc. | Xong | `src/content/data/classes.json`; `src/sim/hero.ts`; test `src/sim/classes.test.ts` | PLAN §3 E3, E11 |
| US-CLASS-02 | Là Bé, tôi muốn chơi Xạ thủ (cung, nỏ, pháo, súng) với ngắm hỗ trợ để đánh xa dễ trúng. | Xong | `src/sim/projectiles.test.ts`; `src/sim/hero.ts`; test `src/sim/classes.test.ts` | PLAN §3 E11 |
| US-CLASS-03 | Là Bé, tôi muốn chơi Pháp sư (gậy, quyền trượng) dùng mana để có lối đánh phép. | Xong | `src/sim/hero.ts`; `src/content/data/weaponTypes.json`; test `src/sim/classes.test.ts` | PLAN §3 E11 |
| US-CLASS-04 | Là Bé, tôi muốn đạn đánh xa không xuyên tường để không bị bắn từ chỗ không thấy. | Xong | `src/sim/hero.ts`; test `src/sim/classes.test.ts`; test `src/sim/projectiles.test.ts` | PLAN §3 E11 |
| US-CLASS-05 | Là Bé, tôi muốn quy tắc 1 tay/2 tay và khiên tự cất khi cầm vũ khí 2 tay để không bị lỗi đồ. | Xong | `src/domain/items/equipment.ts`; test `src/domain/items/items.test.ts`; test `src/sim/heroGear.test.ts` | PLAN §3 E11 |
| US-CLASS-06 | Là Bé, tôi muốn cầm khiên thì tự đỡ đòn trực diện (đòn sau lưng thì không) để có cảm giác phòng thủ. | Xong | `src/sim/hero.ts`; test `src/sim/classes.test.ts` | PLAN §3 E11; ngoại lệ có chủ ý: đòn rơi xuống chân (Nấm Phun Bào Tử, Nấm Lao Sương, Long Giáp) không được khiên đỡ, bắt buộc có vòng cam báo trước dưới chân (PD-401) |
| US-CLASS-07 | Là Bé, tôi muốn cả ba nghề qua được tuyến chính Vùng 1 bằng bot để mọi nghề đều công bằng. | Xong | `src/sim/bot.ts`; test `tests/e2e/m3.spec.ts`; test `src/sim/classes.test.ts` | PLAN §3 E11 |
| US-CLASS-08 | Là Bé, tôi muốn đồ khởi đầu theo nghề để vào game là chơi được ngay. | Xong | `src/domain/testing/heroes.ts`; `src/domain/character/character.ts`; test `src/domain/character/character.test.ts` | PROGRESS "Trạng thái Epic" E11 |

## SKILL · Kỹ năng, gói 20/40/50 và sách kỹ năng (E11)
Nguồn: PLAN §3 E11; Input §21.1 SKILL-01; Docs/product/PROPOSAL-SACH.md

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-SKILL-01 | Là Bé, tôi muốn cấp 3 có kỹ năng nhập môn (nút K) trừ mana, có hồi chiêu để học dần. | Xong | `src/sim/skills.ts`; `src/domain/character/skills.ts`; test `src/sim/classes.test.ts`; test `src/domain/character/skills.test.ts` | PLAN §3 E11; Input §21.1 SKILL-01 |
| US-SKILL-02 | Là Bé, tôi muốn qua mốc 20, 40, 50 thì mở đúng gói kỹ năng (K, L, Space) và không bao giờ có hơn ba kỹ năng chủ động gắn phím để dễ nhớ. | Xong | `src/sim/skills.ts`; `src/content/data/skills.json`; test `src/sim/skillPacks.test.ts`; test `src/domain/character/skills.test.ts` | Input §21.1 SKILL-01; PLAN §3 E11 |
| US-SKILL-03 | Là Bé, tôi muốn trang sách nâng kỹ năng bậc 1→2→3 (giảm hồi chiêu, tăng hiệu lực) để mạnh dần theo công sức. | Xong | `src/domain/character/skillBooks.ts`; `src/domain/commands/skillBookCommands.ts`; test `src/services/local/skillBooks.test.ts` | PROPOSAL-SACH; Docs/PROGRESS.md |
| US-SKILL-04 | Là Bé, tôi muốn sách biến thể mở dạng thứ hai của kỹ năng (6 biến thể) và đổi dạng miễn phí ở làng để thử cách chơi khác. | Xong | `src/content/data/skills.json`; `src/domain/character/skillBooks.ts`; test `src/sim/skillVariants.test.ts`; test `src/services/local/skillBooks.test.ts` | PROPOSAL-SACH |
| US-SKILL-05 | Là Bé, tôi muốn chế Ấn từ mảnh boss và huy hiệu để gắn vào kỹ năng bậc 3 làm nó thêm hiệu ứng (choáng, hồi máu). | Xong | `src/domain/character/skillBooks.ts`; test `src/sim/skillVariants.test.ts` | PROPOSAL-SACH; ghi chú: tên biến thể còn tạm |
| US-SKILL-06 | Là Bé, tôi muốn "Pin kỹ năng" cho thử kỹ năng mở sớm (L/Space) trong 45 giây rồi khóa lại để biết mình sắp có gì mà không phá mốc 20/40/50. | Xong | `src/game/skillTrial.ts`; test `src/game/skillTrial.test.ts`; test `tests/e2e/wave1a.spec.ts` | FEATURES-VIRAL §3e; CHANGELOG 0.3.0 |
| US-SKILL-07 | Là Bé, tôi muốn kỹ năng có hiệu ứng và biểu tượng riêng từng nghề để nhận ra kỹ năng bằng mắt. | Dở | `tools/make-skill-icons.mjs`; `src/game/view/FxView.ts`; chưa có test riêng cho hiệu ứng từng kỹ năng | PLAN §3 E11; RENDER3D §3 |

## PET · Pet đồng hành (E11, đợt 3A)
Nguồn: PLAN §3 E11; Docs/product/PROPOSAL-SACH.md; PROGRESS "Đợt 3A"

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-PET-01 | Là Bé, tôi muốn có pet Drone, Cáo, Rùa bám theo qua mê cung (tìm đường, dịch chuyển bắt kịp) để có bạn đồng hành. | Xong | `src/sim/pet.ts`; `src/content/data/pets.json`; test `src/sim/classes.test.ts` | PLAN §3 E11 |
| US-PET-02 | Là Bé, tôi muốn pet cộng vùng sáng, báo bí mật và bắn tia hỗ trợ để pet có ích thật. | Xong | `src/sim/pet.ts`; test `src/sim/classes.test.ts` | PROGRESS "Trạng thái Epic" E11 |
| US-PET-03 | Là Bé, tôi muốn chọn pet ở Bệ Đồng Hành (và khi tạo nhân vật) để có pet mình thích. | Xong | `src/ui/base.tsx`; `src/ui/collection.tsx`; test `tests/e2e/village.spec.ts`; test `tests/e2e/m3.spec.ts` | PLAN §3 E12, E14 |
| US-PET-04 | Là Bé, tôi muốn có pet thứ tư Tí Tách lớn lên 3 nấc theo boss đã hạ, hình trong game đổi theo để thấy pet cùng trưởng thành. | Xong | `src/domain/album.ts`; `src/ui/base.tsx`; test `src/services/local/wave3a.test.ts`; test `tests/e2e/wave3a.spec.ts` | PROGRESS "Đợt 3A" |
| US-PET-05 | Là Bé, tôi muốn Rùa có hình ngày/đêm và hình nhân 4 hướng riêng để pet nhận ra khi di chuyển. | Xong | `src/ui/atlasSprite.tsx`; `src/content/data/pets.json`; test `tests/e2e/art_rua.spec.ts` | PROGRESS (art Rùa) |
| US-PET-06 | Là Bé, tôi muốn pet không làm giật máy yếu (đuôi pet, sương 3 anh hùng) để chơi mượt trên điện thoại cũ. | Chưa | — | AGENT-HANDOFF §7 (cần máy thật) |

## VIL · Làng hub và điểm an toàn (E12)
Nguồn: PLAN §3 E12; Input §21.1 SAFE-01, MAP-02/03

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-VIL-01 | Là Bé, tôi muốn vào làng Căn cứ (quảng trường Đèn Trụ, không quái) mọi NPC và cổng tới được để có chỗ an toàn nghỉ và mua sắm. | Xong | `src/sim/village.ts`; test `src/sim/sim.test.ts`; test `tests/e2e/m3.spec.ts` | PLAN §3 E12 |
| US-VIL-02 | Là Bé, tôi muốn gặp 6 NPC (Bảo, Thiết, Hải, Lan, Đá, Bin) mỗi người mở một dịch vụ để biết đi đâu làm gì. | Xong | `src/content/data/npcs.json`; `src/ui/station.tsx`; test `tests/e2e/m3.spec.ts`; test `tests/e2e/village.spec.ts` | PLAN §3 E12 |
| US-VIL-03 | Là Bé, tôi muốn NPC trạm của vùng chỉ có mặt khi vùng đã mở và giao hợp đồng cho tôi để làng "sống" theo tiến trình. | Xong | `src/sim/village.ts`; test `src/sim/sim.test.ts`; test `tests/e2e/village.spec.ts` | PROGRESS (Làng) |
| US-VIL-04 | Là Bé, tôi muốn trạm sạc/Đèn Trụ ở làng hồi máu không giới hạn và cổng vùng mở hành trình để chuẩn bị rồi đi. | Xong | `src/sim/village.ts`; test `src/sim/safeNight.test.ts`; test `tests/e2e/m3.spec.ts` | PLAN §3 E12 |
| US-VIL-05 | Là Bé, tôi muốn dùng "Cuộn Về Làng" (phím T) để dịch chuyển về làng và giữa các điểm đã mở khi muốn nghỉ. | Dở | `src/ui/restNudge.tsx`; `src/ui/victory.tsx`; hiện chỉ có nút 🏡 ở điểm an toàn, chưa có vật phẩm Cuộn hay dịch chuyển giữa điểm đã mở | PLAN §3 E12 |
| US-VIL-06 | Là Bé, tôi muốn quái và nhân vật hai bên vùng bảo vệ không đánh xuyên ranh giới để làng/điểm an toàn thật sự an toàn. | Hoãn | `src/sim/village.ts`; `src/sim/world.ts`; test `src/sim/sim.test.ts` (làng không quái). Hoãn bản sau (PD-470): sửa đổi 2 golden Rừng đóng băng; cần Harry mở khoá. Hành vi 0.4.0 xem AC-VIL-04-2 bên dưới | Input §21.1 SAFE-01 |
| US-VIL-07 | Là Bé, tôi muốn có sân tập trong làng để thử chiêu với hình nhân mà không sợ thua. | Chưa | — | AGENT-HANDOFF §6.4 (F1); FEATURES-VIRAL §4 |
| US-VIL-08 | Là Bé, tôi muốn có bộ sưu tập (Sưu tập) trong làng để xem những gì mình đã gom. | Xong | `src/ui/collection.tsx`; `src/domain/character/collection.ts`; test `src/services/local/collection.test.ts`; test `tests/e2e/village.spec.ts` | PROGRESS (bộ sưu tập) |

**AC-VIL-04-2 (v1.01, PD-470) · Vùng an toàn: hành vi thật ở 0.4.0** (thay AC cũ "không bên nào đánh xuyên ranh giới", Hoãn bản sau):
- Vùng an toàn là MỘT ô dấu (`safes`); không có ranh giới chặn đòn. `world.ts` chỉ dùng dấu cho hồi phục, lưu điểm hồi sinh và vùng sáng.
- Khi bé bước vào ô dấu: lưu điểm hồi sinh (luôn); hồi đầy máu/mana nếu đang thiếu, MỘT lần mỗi dấu mỗi bé (làng: không giới hạn, dấu không bị tiêu); vào lại dấu đã dùng thì không hồi nữa nhưng vẫn lưu điểm.
- Ban đêm quanh dấu có vùng sáng bán kính 2,5 ô.
- GIỚI HẠN ĐÃ CHẤP NHẬN: quái ngoài vẫn có thể bước vào ô dấu và đánh trúng bé đứng trên dấu; bé đứng trên dấu vẫn đánh trúng quái ngoài. Chỉ làng không có quái. Không dùng "quái không vào được vùng an toàn" làm tiêu chí (sói rêu vào ô dấu 100/480 khung).
- Bản sau (PD-470): thêm ranh giới sau khi Harry mở khoá golden Rừng (`forest-gen-guardian-script-turtle`, `forest-gen-ranger-script-weak-death`).

## AUD · Âm thanh (E13)
Nguồn: PLAN §3 E13; PROGRESS "Trạng thái Epic" E13

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-AUD-01 | Là Bé, tôi muốn có nhạc tổng hợp cho tiêu đề, Rừng ngày, Rừng đêm, boss và làng để cảm nhận từng nơi. | Xong | `src/game/audio/tracks.ts`; `src/game/audio/musicSelect.ts` (`screenTrack`, `pickMazeMusic`); test `src/game/audio/audioStories.test.ts` (5 bài + BPM 100/108/84/120/90, chọn bài theo cảnh) | PLAN §3 E13 |
| US-AUD-02 | Là Bé, tôi muốn nhạc đổi ngày/đêm mượt (crossfade 8 giây) để không bị giật. | Xong | `src/game/audio/Music.ts`; `src/game/audio/AudioDirector.ts`; test `src/game/audio/audioStories.test.ts` (dốc gain 8 s ngày ↔ đêm, gỡ bài cũ); test `src/game/audio/forcedMusic.test.ts` | PLAN §3 E13 |
| US-AUD-03 | Là Bé, tôi muốn có tiếng hiệu ứng (đánh, trúng, nhặt, cảnh báo) kiểu năng lượng/kim loại để nghe ra hành động. | Xong | `src/game/audio/Sfx.ts`; `src/game/audio/sfxCues.ts` (`eventSfx`); test `src/game/audio/audioStories.test.ts` (4 nhóm đánh/trúng/nhặt/cảnh báo, 3 lớp mọi vũ khí, âm sắc square/sawtooth/triangle) | PLAN §3 E13 |
| US-AUD-04 | Là Phụ huynh, tôi muốn chỉnh riêng âm lượng nhạc, hiệu ứng, giọng để con nghe vừa tai. | Xong | `src/game/audio/audioBus.ts`; `src/app/settings.ts` (`voiceVolume`); `src/ui/settings.tsx`; test `src/game/audio/audioStories.test.ts`; test `tests/e2e/audio_settings.spec.ts` (667×375 + 932×430) | PLAN §3 E13, E14 |
| US-AUD-05 | Là Bé, tôi muốn giới hạn số âm phát cùng lúc để không ồn khi đông quái. | Xong | `src/game/audio/sfxCues.ts` (`SfxVoicePool`, tối đa 8, cảnh báo ưu tiên); test `src/game/audio/audioStories.test.ts` | PLAN §3 E13 |
| US-AUD-06 | Là Bé, tôi muốn nghe file âm thanh và nhạc thật (không chỉ tổng hợp) để game có chất lượng hoàn chỉnh. | Hoãn | PD-462 (14/12): hoãn sau 0.4.0; giữ nhạc/tiếng tổng hợp; khi làm chỉ nguồn CC0/tự làm + tệp giấy phép | PROGRESS "Trạng thái Epic" E13 (chờ file âm thanh) |
| US-AUD-07 | Là Bé, tôi muốn giọng đọc lời thoại và hướng dẫn thật cho người chưa biết đọc để hiểu truyện. | Hoãn | PD-463 (14/12): hoãn; giữ đọc to giọng `vi` của máy (`settings.readAloud`, `src/app/speech.ts`, test `src/app/speech.test.ts`) | PLAN §3 E13 (giọng đọc: hỏi chủ dự án); PROGRESS E13 |

## UI · Giao diện, cài đặt, trợ năng (E14)
Nguồn: PLAN §3 E14; Input §18.3, §21.1 UI-01

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-UI-01 | Là Bé, tôi muốn có màn mở đầu (splash) bắt đầu bằng chạm, Enter hay Space, và Thoát về màn mở lại để vào game dễ. | Xong | `src/ui/splash.tsx`; `src/ui/splashArt.ts`; test `tests/e2e/splash.spec.ts` | PROGRESS (splash) |
| US-UI-02 | Là Bé, tôi muốn tạo nhân vật bằng cách chọn nghề (bệ đèn), giới Nam/Nữ và đặt tên để vào chơi nhanh. | Xong | `src/ui/screens.tsx`; `src/ui/shell.tsx`; test `tests/e2e/core.spec.ts`; test `tests/e2e/accounts.spec.ts` | PLAN §3 E14 |
| US-UI-03 | Là Bé, tôi muốn HUD đầy đủ (máu, mana, chìa, mục tiêu, bản đồ nhỏ, bình) đọc được ở màn nhỏ để biết tình hình mà không cuộn. | Xong | `src/game/scenes/HudScene.ts`; test `tests/e2e/touch.spec.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E14; MOBILE D3 |
| US-UI-04 | Là Bé, tôi muốn thấy tên, biểu tượng hình dạng và hướng dẫn không tự biến mất khi không phân biệt được màu hay đọc chậm để không bị bỏ lỡ. | Xong | `src/ui/icons.tsx`; `src/app/tutorials.ts`; test `src/content/icons.test.ts`; test `src/app/coach.test.ts` | Input §21.1 UI-01 |
| US-UI-05 | Là Phụ huynh, tôi muốn Cài đặt có âm lượng, cỡ chữ, giảm chuyển động, giữ J để đánh lặp và đổi phím để chỉnh cho hợp con. | Dở | `src/ui/settings.tsx`; `src/app/settings.ts`; `src/game/input/InputMap.ts`; có test gián tiếp trong `tests/e2e/kid_tutorial.spec.ts` (giảm chuyển động); chưa có test cho cỡ chữ, đổi phím, giữ J | PLAN §3 E14 |
| US-UI-06 | Là Bé, tôi muốn tạm dừng có bảng (tiếp tục, cài đặt, hướng dẫn ❓, về làng) để dừng lại và quay về dễ. | Xong | `src/ui/shell.tsx`; test `tests/e2e/core.spec.ts`; test `tests/e2e/kid_tutorial.spec.ts` | PLAN §3 E14 |
| US-UI-07 | Là Bé, tôi muốn Cẩm nang (Kỹ sư Lan) giải thích luật bằng tranh để tra lại khi quên. | Dở | `src/ui/tutorialArt.tsx`; `src/app/tutorials.ts`; chưa có test riêng cho Cẩm nang | PROGRESS "Trạng thái Epic" E14 |
| US-UI-08 | Là Bé, tôi muốn mọi màn hình DOM dùng được chỉ bằng bàn phím (Tab, Enter, Esc) để không cần chuột. | Dở | `src/ui/hooks.ts`; `src/ui/shell.tsx`; test `tests/e2e/base.spec.ts` (balo/shop/xưởng); chưa kiểm hết mọi màn | PLAN §3 E14 (e2e bàn phím toàn bộ màn hình) |
| US-UI-09 | Là Chủ dự án, tôi muốn có kiểm hình ảnh tự động (so ảnh chụp với mẫu có ngưỡng) cho các màn chính để giao diện không vỡ âm thầm. | Dở | `tests/e2e/visual.spec.ts`; `tests/e2e/vision_visual.spec.ts`; ảnh chụp có nhưng chưa so với mẫu có ngưỡng | PLAN §3 E14, §4.3 |
| US-UI-10 | Là Chủ dự án, tôi muốn xem nhật ký chơi thử cục bộ (hạ bao nhiêu lần, cần gợi ý, mở shop lặp) và xuất ra để cân bằng. | Xong | `src/app/telemetry.ts`; `src/ui/logPanel.tsx`; test `tests/e2e/sessionlog.spec.ts` | Input §21.2; PLAN §3 E14 |
| US-UI-11 | Là Bé, tôi muốn thấy thông báo "có bản mới" không tự tải lại giữa màn để không mất ván đang chơi. | Xong | `src/ui/updateNotice.ts`; test `src/ui/updateNotice.test.ts` | MOBILE D8 |
| US-UI-12 | Là Chủ dự án, tôi muốn số phiên bản hiện ở tiêu đề, Cài đặt, Tạm dừng để biết bản đang chạy. | Dở | `src/app/version.ts`; `package.json`; chưa có test riêng | CHANGELOG 0.3.0 |

## KID · Bé học chơi, đọc to, hướng dẫn bằng tranh
Nguồn: AGENT-HANDOFF §4; Docs/platform/MOBILE.md; PROGRESS "Hướng dẫn bằng hình cho bé"

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-KID-01 | Là Bé, tôi muốn "Bé học chơi" chỉ bằng mũi tên vào đúng nút thật (đi, đánh, mở balo, tương tác) để học chơi không cần đọc. | Xong | `src/ui/coach.tsx`; `src/app/coach.ts`; test `tests/e2e/kid_tutorial.spec.ts`; test `src/app/coach.test.ts` | AGENT-HANDOFF §4 |
| US-KID-02 | Là Bé, tôi muốn 27 thẻ hướng dẫn là tranh, vừa màn hình, không cuộn, nút ✅ ≥ 44px để hiểu luật bằng hình. | Xong | `src/ui/tutorialArt.tsx`; `src/ui/coachLayout.ts`; test `tests/e2e/kid_tutorial.spec.ts`; test `src/ui/coachLayout.test.ts` | AGENT-HANDOFF §4 |
| US-KID-03 | Là Bé, tôi muốn bỏ qua (⏭) hướng dẫn được và được nhớ, còn ❓ ở Tạm dừng chạy lại để không bị ép xem lại. | Xong | `src/app/coach.ts`; test `tests/e2e/kid_tutorial.spec.ts` | AGENT-HANDOFF §4 |
| US-KID-04 | Là Bé, tôi muốn bật đọc to tiếng Việt cho thẻ hướng dẫn và hội thoại để nghe thay vì đọc. | Xong | `src/app/speech.ts`; `src/ui/readAloud.tsx`; test `src/app/speech.test.ts`; test `tests/e2e/kid_tutorial.spec.ts` | AGENT-HANDOFF §4; PLAN §3 E13 |
| US-KID-05 | Là Phụ huynh, tôi muốn khi máy không có giọng Việt, game không đọc sai và hiện 🔇 kèm cách cài giọng để biết cách khắc phục. | Xong | `src/app/speech.ts`; test `src/app/speech.test.ts`; test `tests/e2e/kid_tutorial.spec.ts` | AGENT-HANDOFF §4 |
| US-KID-06 | Là Bé, tôi muốn hướng dẫn hiện đúng phím khi chơi bàn phím và đúng nút khi chơi chạm để không bị chỉ sai. | Xong | `src/app/coach.ts`; test `tests/e2e/kid_tutorial.spec.ts` | AGENT-HANDOFF §4 |
| US-KID-07 | Là Bé, tôi muốn hướng dẫn có bước mặc đồ trong balo (chỉ vào món rồi nút Mặc vào) khi có đồ chưa mặc để biết cách dùng đồ nhặt được. | Xong | `src/ui/coachLayout.ts`; `src/app/tutorials.ts`; test `tests/e2e/smallfixes.spec.ts` | CHANGELOG 0.3.0 |
| US-KID-08 | Là Bé, tôi muốn hướng dẫn và tranh đứng yên khi bật giảm chuyển động để không bị chóng mặt. | Xong | `src/ui/tutorialArt.tsx`; test `tests/e2e/kid_tutorial.spec.ts` | AGENT-HANDOFF §4 |
| US-KID-09 | Là Nhóm bé, tôi muốn có thẻ hướng dẫn bằng tranh cho nút giúp (F) và cứu bạn (giữ E) khi chơi đội để biết cách đỡ nhau. | Chưa | — | AGENT-HANDOFF §6.4, §9 |
| US-KID-10 | Là Bé, tôi muốn kiểm hiểu được nhiệm vụ tiếp theo khi chơi thử với trẻ thật để chắc trẻ không bị lạc. | Chưa | — | Input §21.2; PLAN §4.6 (cổng M3, cần người thật) |

## MOBILE · PWA điện thoại ngang và điều khiển chạm
Nguồn: Docs/platform/MOBILE.md D1–D10; AGENT-HANDOFF §4

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-MOBILE-01 | Là Bé, tôi muốn có cần ảo và cụm nút J/K/L/Space/E đa điểm trên màn chạm để chơi bằng hai ngón cái. | Xong | `src/game/input/TouchControls.ts`; test `tests/e2e/touch.spec.ts` | MOBILE D4 |
| US-MOBILE-02 | Là Bé, tôi muốn mọi thao tác bàn phím đều có đường chạm tương ứng (trừ công cụ dev) để không thao tác nào bị mất trên điện thoại. | Xong | `src/game/input/actions.ts`; test `src/game/input/actions.test.ts` | MOBILE D5 |
| US-MOBILE-03 | Là Phụ huynh, tôi muốn chỉnh cỡ nút, độ mờ, đổi bên (tay trái) và tắt/bật nút cảm ứng để hợp tay con. | Xong | `src/app/touch.ts`; `src/ui/settings.tsx`; test `tests/e2e/touch.spec.ts` | MOBILE D4 |
| US-MOBILE-04 | Là Bé, tôi muốn game lấp đầy màn hình (16:9 tới 21:9) và né tai thỏ, Dynamic Island, thanh home để không bị che. | Xong | `src/app/safeArea.ts`; `src/game/viewport.ts`; test `src/app/safeArea.test.ts`; test `tests/e2e/mobile_shell.spec.ts` | MOBILE D1–D2; Input §21 (đặc biệt `--sa-*`) |
| US-MOBILE-05 | Là Bé, tôi muốn mọi bảng DOM (balo, shop, xưởng, pet, cài đặt, NPC) vừa màn 667×375 và 932×430, nút ≥ 44px, không cuộn dọc để dùng bằng ngón tay. | Xong | `src/ui/shell.tsx`; `src/ui/styles.css`; test `tests/e2e/mobile_shell.spec.ts` | MOBILE D6; CLAUDE.md |
| US-MOBILE-06 | Là Bé, tôi muốn màn dọc nhắc xoay ngang và cửa sổ hẹp (iPad Split View) được báo mở rộng để luôn chơi đúng tư thế. | Xong | `src/app/touch.ts`; test `tests/e2e/touch.spec.ts`; test `tests/e2e/mobile_shell.spec.ts` | MOBILE D1 |
| US-MOBILE-07 | Là Phụ huynh, tôi muốn cài game như ứng dụng (Android nút Cài; iOS hướng dẫn Thêm vào MH chính) và chạy toàn màn hình để mở nhanh như app thật. | Xong | `src/ui/appShell.ts`; `public/manifest.webmanifest`; test `tests/e2e/mobile_shell.spec.ts` | MOBILE D7 |
| US-MOBILE-08 | Là Bé, tôi muốn màn hình không tắt khi chơi, tự tạm dừng khi ẩn app hay mất focus để không thua oan. | Xong | `src/ui/appShell.ts`; `src/app/App.ts`; test `tests/e2e/mobile_shell.spec.ts` | MOBILE D7 |
| US-MOBILE-09 | Là Bé, tôi muốn game giữ khung hình ổn trên máy dpr 3 (giới hạn điểm ảnh) để không lag. | Xong | `src/game/viewport.ts`; test `src/game/viewport.test.ts`; test `tests/e2e/touch.spec.ts` | MOBILE D9 |
| US-MOBILE-10 | Là Bé, tôi muốn rung nhẹ khi bấm (nếu máy hỗ trợ và bật rung) để có cảm giác nút bấm. | Dở | `src/app/haptics.ts`; chưa có test riêng | MOBILE D4 |
| US-MOBILE-11 | Là Chủ dự án, tôi muốn kiểm thử trên iPhone, Pixel, iPad thật (giọng Việt, tab chủ phòng, PWA qua http://IP, hiệu năng máy yếu) để chắc giả định đúng ngoài lab. | Chưa | — | AGENT-HANDOFF §7 |

## PARTY · Chơi chung LAN 3 người
Nguồn: Docs/platform/MULTIPLAYER.md; Docs/platform/LAN-DECISIONS.md; Docs/product/COOP-PARTY-DIRECTION.md; AGENT-HANDOFF §4, §6.6

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-PARTY-01 | Là Nhóm bé, tôi muốn tạo phòng có mã 4 số và thấy danh sách phòng đang mở trong sảnh để rủ bạn vào nhanh. | Xong | `src/ui/lobby.tsx`; `src/net/room.ts`; test `tests/e2e/lan_lobby.spec.ts`; test `src/net/net.test.ts` | MULTIPLAYER; LAN-DECISIONS |
| US-PARTY-02 | Là Nhóm bé, tôi muốn 3 bạn vào cùng phòng, bấm sẵn sàng và bắt đầu, người thứ 4 bị chặn để đúng 3 chỗ. | Xong | `src/net/room.ts`; `src/party/link.ts`; test `tests/e2e/lan_lobby.spec.ts`; test `src/party/link.test.ts` | LAN-DECISIONS |
| US-PARTY-03 | Là Nhóm bé, tôi muốn không vào giữa màn nhưng rớt mạng thì giữ chỗ 150 giây và nối lại bằng mã giữ chỗ để không mất bạn. | Xong | `src/net/session.ts`; `src/net/connection.ts`; test `src/net/net.test.ts`; test `tests/e2e/lan_lobby.spec.ts` | AGENT-HANDOFF §4 |
| US-PARTY-04 | Là Nhóm bé, tôi muốn mỗi bé dùng nhân vật của mình, cùng đi, đánh, ra cổng trong một mê cung chung để chơi cùng thật sự. | Xong | `src/sim/party.ts`; `src/sim/netSnapshot.ts`; test `src/sim/party.test.ts`; test `tests/e2e/lan_party.spec.ts` | MULTIPLAYER §1–2 |
| US-PARTY-05 | Là Nhóm bé, tôi muốn bé bị hạ thì ngã, bạn giữ E 1,5 giây để cứu (hoặc tự dậy sau 12 giây) và không đặt lại quái để cả đội tiếp tục. | Xong | `src/sim/party.ts`; test `src/sim/party.test.ts`; test `tests/e2e/lan_party.spec.ts` | MULTIPLAYER; AGENT-HANDOFF §9 |
| US-PARTY-06 | Là Nhóm bé, tôi muốn nút Giúp (F) dùng bình HP cho bạn thiếu máu trong 5 ô, hồi chiêu 8 giây để đỡ nhau. | Xong | `src/sim/party.ts`; test `src/sim/party.test.ts`; test `tests/e2e/lan_party.spec.ts` | MULTIPLAYER §B |
| US-PARTY-07 | Là Nhóm bé, tôi muốn EXP và đồ tính theo từng bé (ghi công trong 14 ô), quái hướng về bé gần nhất/Hộ vệ cầm khiên (taunt) để ai góp công đều được thưởng. | Xong | `src/sim/party.ts`; `src/party/summary.ts`; test `src/sim/party.test.ts` | MULTIPLAYER §A |
| US-PARTY-08 | Là Nhóm bé, tôi muốn chìa khóa dùng chung, trạm an toàn hồi riêng từng bé và đạn không bắn trúng đồng đội để không cản nhau. | Xong | `src/sim/party.ts`; test `src/sim/party.test.ts` | MULTIPLAYER §A |
| US-PARTY-09 | Là Nhóm bé, tôi muốn có thẻ hướng dẫn chơi cùng 5 bước (icon trước) tự hiện lần đầu, mở lại bằng ❓ để biết cách tạo và vào phòng. | Xong | `src/ui/partyGuide.tsx`; test `tests/e2e/party_guide.spec.ts` | LAN-DECISIONS #17–19 |
| US-PARTY-10 | Là Bé, tôi muốn lối vào sảnh là chip 👥 ở màn chọn bản đồ đã chọn sẵn vùng để rủ bạn không làm rối màn chọn. | Xong | `src/ui/screens.tsx`; `src/ui/lobby.tsx`; test `tests/e2e/party_guide.spec.ts` | LAN-DECISIONS #18 |
| US-PARTY-11 | Là Chủ dự án, tôi muốn có máy chủ LAN chuyển tiếp (`npm run lan`) kiểm bằng test để chạy chơi chung trong nhà. | Xong | `tools/lan-server.mjs`; test `tools/lan-server.test.ts` | AGENT-HANDOFF §4 |
| US-PARTY-12 | Là Nhóm bé, tôi muốn mê cung và quái chơi đội đồng bộ giữa các máy (tick, ảnh chụp trạng thái, thứ tự gói) để mọi người thấy cùng một thế giới. | Xong | `src/sim/netSnapshot.ts`; `src/net/clock.ts`; test `src/sim/netSnapshot.test.ts`; test `src/net/net.test.ts` | MULTIPLAYER §3 |
| US-PARTY-13 | Là Nhóm bé, tôi muốn chơi n=1 giống từng bit khi không ghép đội để chơi một mình không bị ảnh hưởng. | Xong | `src/sim/party.ts`; `src/sim/golden/scenarios.ts`; test `src/sim/golden/golden.test.ts`; test `src/sim/party.test.ts` | CLAUDE.md; AGENT-HANDOFF §4 |
| US-PARTY-14 | Là Nhóm bé, tôi muốn chủ phòng rớt thì đội dừng chờ rồi chuyển quyền chủ phòng cho bạn khác để không phải bỏ ván. | Xong | `Docs/platform/MULTIPLAYER.md` §12; `Docs/platform/LAN-DECISIONS.md` qđ 20–26; thử thật `Docs/qa/OBSERVE-ControlLanRace.md` (Sữa thành host sau 15,03 s). Giới hạn: đạn đang bay mất khi đổi host | AGENT-HANDOFF §6.6, §5e; LAN-DECISIONS |
| US-PARTY-15 | Là Chủ dự án, tôi muốn nhật ký thế giới (worldLogger) ghi theo từng chỗ ngồi để tìm lỗi chơi đội. | Xong | `src/sim/worldLogger.ts` (ghi `party.n`, ngã/cứu/Giúp/rớt theo từng chỗ); test `src/sim/worldLogger.test.ts`; `Docs/PROGRESS.md` mục P2a. Giới hạn: host mới chưa ghi nhật ký | AGENT-HANDOFF §5e |
| US-PARTY-16 | Là Nhóm bé, tôi muốn thẻ Ba Đom Đóm đếm theo từng bé khi chơi đội để thưởng đúng người. | Xong | `src/app/fireflies.ts`; test `src/app/fireflies.test.ts`; `Docs/PROGRESS.md` (Đom đóm khi chơi đội): mỗi máy chạy App riêng, `noteRescue` đếm theo chỗ của mình; mục rương/hợp đồng là mục tiêu chung (cố ý) | AGENT-HANDOFF §9 (việc nhỏ treo) |
| US-PARTY-17 | Là Nhóm bé, tôi muốn chơi chung qua Internet bằng mã phòng 6 số (không người lạ, không chat chữ, không dữ liệu cá nhân) để chơi với bạn ở xa. | Chưa | PD-474 (26/12, mở lại PD-464; làm ở 0.4.1); relay do Ben thiết kế; AC-PARTY-17-1..7 | REL-03; PD-474; June P7 (`Docs/qa/P7-LAN-DEPLOY.md`); MULTIPLAYER; LAN-DECISIONS |
| US-PARTY-18 | Là Nhóm bé, tôi muốn chơi chung ổn định trên iPhone, Wi-Fi giật và PWA thật (iOS đóng băng tab chủ phòng) để không bị rớt giữa ván. | Xong-giả-lập (tính vào cột Dở: còn thử máy thật) | Giao thức v3 `pause` (`src/net/protocol.ts`, `tools/lan-server.mjs`): chủ phòng ẩn/đóng băng → cả đội ⏸👑 chờ, không chuyển quyền, quá 150 s → đội nghỉ; `src/party/lifecycle.ts`; kết nối tự phát hiện chết im + hết giờ mở (`src/net/connection.ts`); test `src/party/link.test.ts` (US-PARTY-18), `src/party/lifecycle.test.ts`, `tools/lan-server.test.ts`, e2e `tests/e2e/lan_resilience.spec.ts`. **Còn thử máy thật**: checklist `Docs/platform/MULTIPLAYER.md` §13 | AGENT-HANDOFF §7 |
| US-PARTY-19 | Là Nhóm bé, tôi muốn có Thẻ Đội, sự kiện vai theo nghề, emote 8 biểu tượng và nhãn dán để giao tiếp an toàn mà không cần chat chữ. | Dở | Có emote 8 biểu tượng ở tầng mạng: `src/net/protocol.ts` (EMOTES), `room.ts`, test `src/net/net.test.ts`; chưa thấy UI emote, Thẻ Đội, sự kiện vai, nhãn dán (đối chiếu 14/12) | FEATURES-VIRAL §3k |
| US-PARTY-20 | Là Nhóm bé, tôi muốn khi không nối được máy chủ chơi chung thì thấy icon rõ và game dừng quay, còn chơi LAN tại nhà vẫn được, để không tưởng game hỏng. | Chưa | PD-474; AC-PARTY-20-1..3 (June P7 ca 1, 4: hiện chỉ 📡✖ quay mãi) | PD-474; `Docs/qa/P7-LAN-DEPLOY.md` |
| US-PARTY-21 | Là Nhóm bé, tôi muốn chìa khoá và đồ nhiệm vụ là của cả đội, ai nhặt cũng tính cho đội và cả đội đều thấy, để không kẹt cửa và không phải đưa nhau. | Chưa | PD-475; AC-PARTY-21-1..6 (chìa đã chung ở sim: US-PARTY-08; còn HUD đội + đồ nhiệm vụ khác) | PD-475; MULTIPLAYER §5 "Chìa", §A.6 |
| US-PARTY-22 | Là Nhóm bé, tôi muốn bấm Chơi cùng ngay trong bảng Tạm dừng, vào sảnh, chọn cùng bản đồ với bạn là tự vào chơi chung, và mê cung đang dở vẫn được giữ, để chơi cùng nhanh mà không phải thoát ra. | Chưa | PD-476; AC-PARTY-22-1..7 | PD-476; `Docs/design-art/DES-BAG-01.md` §3; LAN-DECISIONS #3, #6; US-PARTY-10 |
| US-PARTY-23 | Là Nhóm bé, tôi muốn đổi một món trang bị với bạn trong cùng phòng chơi chung bằng vàng trong game, cả hai cùng bấm đồng ý, để giúp nhau có đồ hợp mà không bị thiệt. | Chưa | PD-477 (26/12, Harry: "trade đồ bằng tiền vàng"; Jarvis giả định phạm vi, Mia chốt TẠM); AC-PARTY-23-1..10 | PD-477; PD-474, PD-475; `Docs/platform/MULTIPLAYER.md`; US-SHOP-06 (giá bán lại 20%) |
| US-PARTY-24 | Là Nhóm bé, tôi muốn khi chơi chung mà mê cung hết quái thì quái tự hồi lại (xa chỗ tụi mình), để ván chung không trống trơn và còn gì để đánh. | Chưa | PARTY-MAP-01 (Harry OK 26/12 12:45); AC-PARTY-24-1..7 | `Docs/platform/PARTY-MAP-PLAN.md` §2.A; DECISIONS PARTY-MAP-01; PD-418 (golden n=1 giữ nguyên) |
| US-PARTY-25 | Là Nhóm bé, tôi muốn chủ phòng là đội trưởng chọn bản đồ, các bạn tự đi theo, không phải bấm Sẵn sàng, đội trưởng bấm 🚀 là cả đội vào cùng, để rủ nhau vào ván nhanh và cùng làm nhiệm vụ. | Chưa | PARTY-MAP-01 (đổi LOB-01 a); AC-PARTY-25-1..9 | `Docs/platform/PARTY-MAP-PLAN.md` §2.C; DECISIONS LOB-01, PARTY-MAP-01; US-PARTY-22 (AC-22-4/22-5 bị thay một phần) |
| US-PARTY-26 | Là Nhóm bé, tôi muốn trong sảnh và trên thẻ phòng thấy bạn nào đang ở bản đồ nào và phòng nào đang chơi, để biết rủ ai và chờ ai. | Chưa | PARTY-MAP-01; commit 767402c (`lock.r`, `RoomCard.r/p`); AC-PARTY-26-1..7 | `Docs/platform/PARTY-MAP-PLAN.md` §2.B1; `Docs/platform/INTERNET-PLAY.md` §1.3; AC-PARTY-17-3 |

**AC-PARTY-17 (v1.00, PD-474) · Chơi qua Internet bằng mã phòng** (đường nối do Ben thiết kế; không đụng sim/golden). Bản: 0.4.1:
- **AC-PARTY-17-1** · Given phụ huynh đã tắt công tắc "Chơi qua Internet" trong góc phụ huynh (công tắc mặc định BẬT theo REL-04; phụ huynh tắt được), When bé mở sảnh, Then nút chơi qua Internet mờ và chạm không tác dụng; chơi LAN vẫn dùng bình thường.
- **AC-PARTY-17-2** · Given công tắc đang bật (mặc định) và máy nối được máy chủ, When bé tạo phòng Internet, Then hiện mã 6 số to (phòng LAN giữ mã 4 số như cũ, PM-2); When bạn ở nhà khác gõ đúng 6 số bằng bàn phím số, Then vào đúng phòng đó.
- **AC-PARTY-17-3** · Given phòng Internet, When bé xem sảnh, Then không có danh sách phòng công khai (chỉ phòng LAN cùng mạng mới hiện danh sách) và không có cách tìm/ghép người lạ.
- **AC-PARTY-17-4** · Given phòng đã đủ 3 bé, When bé thứ 4 gõ đúng mã, Then bị chặn bằng icon (🚫👥), không vào được.
- **AC-PARTY-17-5** · Given bé gõ sai mã 5 lần liên tiếp, Then ngay sau lần sai thứ 5 máy bị khoá 60 giây (tính theo địa chỉ mạng ở máy chủ chuyển tiếp, nên tải lại trang hay xoá dữ liệu không lách được); When gõ lần thứ 6 hoặc gõ MÃ ĐÚNG trong lúc khoá, Then bị từ chối với icon ⏳ và thông báo trung tính giống nhau (không cho biết phòng có tồn tại), lần gõ trong lúc khoá không gia hạn; hết 60 giây thì thử lại được (PM-3).
- **AC-PARTY-17-6** · Given phòng không còn ai 10 phút, Then phòng đóng và gõ mã đó nhận cùng thông báo trung tính như mã sai; Given phòng đã mở 3 giờ, Then không nhận thêm bé mới và đóng khi ván hiện tại kết thúc, còn nếu đang ở sảnh (chưa có ván) thì đóng ngay, bé trong sảnh thấy icon "phòng đã đóng" và tạo/vào phòng mới được (PM-4); mã đã đóng không cấp lại trong 24 giờ.
- **AC-PARTY-17-7** · Given bé ở trong phòng Internet ở bất kỳ màn nào (sảnh, chơi, kết thúc), When xem màn hình, Then không có ô gõ chữ, không hiện tên/ảnh/địa chỉ mạng của ai; bạn chỉ thể hiện bằng nhân vật Bơ/Sữa/Kem và 8 emote.

**AC-PARTY-20 (v1.00, PD-474) · Báo lỗi khi không nối được** (UI sảnh; theo June P7 ca 1, 4). Bản: 0.4.1:
- **AC-PARTY-20-1** · Given máy không nối được máy chủ chơi chung, When 3 lần thử liên tiếp hỏng, Then sảnh dừng quay, hiện 📶✖ + 🏠 và nút 🔄 to, không tự thử nữa; When bé chạm 🔄, Then thử lại tối đa 3 lần rồi dừng lại như trên.
- **AC-PARTY-20-2** · Given cùng trạng thái AC-PARTY-20-1 và bật đọc to (`useAutoRead`), When sảnh chuyển từ đang nối sang dừng quay, Then đọc to MỘT lần "Chưa nối được, thử lại nhé" (mỗi lần vào trạng thái này một lần, không lặp khi trạng thái giữ nguyên; thử lại rồi lỗi lại thì đọc lại, PM-8); Given đọc to tắt, Then không có tiếng nói (chỉ icon).
- **AC-PARTY-20-3** · Given Internet không nối được nhưng máy chủ LAN tại nhà đang chạy (`npm run lan` hoặc `?lan=`), When bé mở sảnh, Then vẫn tạo/vào được phòng LAN như hiện nay.

**AC-PARTY-21 (v1.00, PD-475) · Vật phẩm nhiệm vụ chung đội** (chỉ chơi đội n ≥ 2; n=1 giữ từng bit, không đụng golden). Bản: 0.4.1:
- **AC-PARTY-21-1** · Given đội 3 bé và một chìa khoá nằm trên đường, When bé bất kỳ nhặt, Then đội có thêm đúng 1 chìa (không nhân theo số bé) và icon 🔑 + số của đội trên HUD cả 3 máy cập nhật.
- **AC-PARTY-21-2** · Given nhiệm vụ gom mảnh/đồ (ví dụ 3 mảnh), When các bé khác nhau lần lượt nhặt 2 mảnh, Then HUD cả đội cùng hiện 2/3 (icon mảnh, không chữ mới), bé nào nhặt cũng tính, không cần gom về một bé.
- **AC-PARTY-21-3** · Given bé A vừa nhặt vật phẩm nhiệm vụ, When nhặt xong, Then cả 3 máy hiện hiệu ứng ngắn có icon nhân vật A + icon vật phẩm và tiếng nhẹ, không chữ mới; Given giảm chuyển động (`rm`), Then hiệu ứng đứng yên nhưng vẫn hiện.
- **AC-PARTY-21-4** · Given đội có chìa do bé A nhặt, When bé B (không phải A) đứng ở cửa và dùng, Then cửa mở, đội mất 1 chìa; bé B không cần A đưa chìa.
- **AC-PARTY-21-5** · Given đội có vật phẩm nhiệm vụ, When bé nhặt vật phẩm đó rớt mạng (thành bóng, giữ chỗ 150 s), Then vật phẩm đội giữ nguyên, không rơi xuống đất, vẫn hiện trên HUD các bé còn lại.
- **AC-PARTY-21-6** · Given vàng, EXP, đồ trang bị, đồ rơi, rương, bình HP, When bé nhặt/nhận, Then chỉ bé đó nhận như hiện tại (ghi công theo `credit`) và HUD đội không cộng chúng; Given chơi một mình (n=1), Then hành vi nhặt chìa/đồ nhiệm vụ giữ như cũ và golden n=1 không đổi.

**AC-PARTY-22 (v1.00, PD-476; khớp `DES-BAG-01.md` §3) · Chơi cùng từ bảng Tạm dừng, sảnh theo bản đồ** (không vào giữa ván đang chạy của đội khác). Bản: 0.4.1:
- **AC-PARTY-22-1** · Given bé đang chơi một mình và mở bảng Tạm dừng (không đang đánh boss, không đua, không ở ván chung), When bé chạm nút Chơi cùng (icon 3 bé + sóng Wi-Fi, dưới "Chơi tiếp"), Then mở thẳng sảnh với bản đồ = mê cung đang chơi, không hỏi xác nhận; Given đang đánh boss, Then nút mờ và chạm không tác dụng.
- **AC-PARTY-22-2** · Given bé mở sảnh từ bảng Tạm dừng, When bé chạm ✕ thoát sảnh (hoặc chơi chung xong), Then về màn Hành trình, có thẻ "Tiếp tục mê cung đang dở" được chọn sẵn CHỈ KHI có mê cung đang dở (nếu không có thì không hiện thẻ, màn Hành trình như bình thường, PM-7); When chạm thẻ, Then vào lại mê cung gần điểm an toàn, đồ/vàng/EXP đã nhận giữ nguyên.
- **AC-PARTY-22-3** · Given bé mở sảnh từ bảng Tạm dừng nhưng không nối được mạng, When sảnh hiện 📡✖, Then có nút Quay lại mê cung đưa bé về đúng ván đang dở không qua Hành trình.
- **AC-PARTY-22-4** · ⚠ **THAY bằng AC-PARTY-25-1/25-2/25-6 (K-251226-48, PARTY-MAP-02: không còn tự chọn bản đồ + ✅ Sẵn sàng; đội trưởng bấm 🚀 mới đếm).** Bản cũ: Given phòng có 2–3 bé trong sảnh, When các bé chọn cùng một bản đồ và đều sẵn sàng, Then sảnh tự đếm 3-2-1 rồi cùng vào ván chung trên bản đồ đó từ đầu bản đồ, không cần bấm Bắt đầu; ván chung không trộn vào mê cung đang dở.
- **AC-PARTY-22-5** · ⚠ **THAY bằng AC-PARTY-25-1/25-4/25-7 (K-251226-48): khách tự theo đội trưởng, bạn 📡 không chặn; chỉ khách máy cũ không theo mới còn 🔀 ở lại sảnh; vào muộn vẫn ⏳ chờ ván kế (PM-6).** Bản cũ: Given bé C chọn bản đồ khác bạn, When bạn đếm 3-2-1, Then C không bị kéo vào (icon 🔀 cạnh C, C ở lại sảnh); When C đổi sang bản đồ của bạn trước khi vào ván, Then C cùng vào chung; When C đổi sang bản đồ của bạn sau khi ván đã bắt đầu, Then C không vào muộn, ở lại sảnh với ⏳ "đội đang chơi" và vào ván kế (PM-6).
- **AC-PARTY-22-6** · Given phòng có ván đang chạy, When bé khác vào sảnh phòng đó, Then bé chỉ thấy ⏳ + icon "đội đang chơi", không vào giữa ván; khi ván kết thúc bé cùng chọn bản đồ với bạn thì vào ván kế; rớt mạng được nối lại trong 150 s như cũ.
- **AC-PARTY-22-7** · Given nút 👥 ở màn chọn bản đồ, When chưa nối phòng thì xám, When có bạn đang chờ trong phòng cùng mã thì có chấm xanh, Then ý nghĩa đọc được bằng icon, không chữ.

**AC-PARTY-23 (v1.00, PD-477) · Đổi đồ giữa các bé bằng vàng** (chỉ trong phòng chơi chung, chỉ vàng trong game, không tiền thật, không chợ, không người lạ, không chat chữ, không may rủi; giao dịch nằm ngoài sim, không đụng golden). Bản: 0.4.1 hoặc sau (Ben chốt khả thi):
- **AC-PARTY-23-1** · Given bé ở sảnh phòng (chưa đếm 3-2-1) hoặc ở màn kết quả sau ván chung, và trong phòng có ít nhất một bạn, When bé nhìn ô bạn, Then thấy nút Đổi (icon 2 mũi tên + đồng xu); Given đang trong ván, đánh boss, đua, đang đếm 3-2-1 hoặc chơi một mình (n=1), Then nút ẩn hoặc mờ, chạm không tác dụng.
- **AC-PARTY-23-2** · Given bé chạm Đổi ở ô một bạn, When mở bảng chọn món, Then chỉ liệt kê đồ trang bị trong balo chưa mặc, mỗi lần chọn đúng MỘT món; vật phẩm nhiệm vụ chung đội (PD-475), bình/vật tư, vàng, EXP không có trong danh sách.
- **AC-PARTY-23-3** · Given bé đã chọn món, When chọn giá, Then chỉ có 3 bậc icon đồng xu (🪙 = giá bán lại shop 20%, 🪙🪙 = 60%, 🪙🪙🪙 = giá mua shop), không gõ số tự do, không có bậc thấp hơn sàn hay cao hơn trần, không có bậc 0 (không "tặng"); số vàng hiện bằng số to cạnh icon.
- **AC-PARTY-23-4** · Given bé bán gửi lời mời, When bạn nhận, Then bạn thấy icon nhân vật người mời + hình món (kèm chỉ số/độ hiếm như trong balo) + giá + vàng của mình đủ hay không (🪙✖ nếu thiếu, khi đó nút đồng ý mờ); When bạn chạm ✖, Then lời mời đóng, bên kia chỉ thấy icon "chưa đổi", không có chữ lý do.
- **AC-PARTY-23-5** · Given bạn đã chạm ✔ đồng ý, When bé bán bấm xác nhận cuối ✔ (cả hai đều đã ✔), Then đếm ngược 5 giây hiện vòng tròn cho cả hai; When ai chạm ✖ trong 5 giây, Then huỷ, không ai mất gì; When hết 5 giây, Then chốt và không hoàn tác.
- **AC-PARTY-23-6** · Given món độ hiếm từ Hiếm trở lên và giá bậc 🪙 hoặc 🪙🪙 (dưới 100% giá shop), When bé bán xác nhận ✔, Then hiện cảnh báo ⚠ + icon "món mạnh, ít xu" và nút ✔ phải GIỮ 1,5 giây mới nhận (chạm nhanh không tác dụng); Given món/giá không thuộc ca này, Then ✔ chạm bình thường.
- **AC-PARTY-23-7** · Given đã chốt sau 5 giây, When giao dịch hoàn tất, Then món rời balo người bán và vào balo người mua (không tự mặc), vàng giảm đúng giá ở người mua và tăng đúng giá ở người bán (tổng vàng hai bé không đổi), cả hai thấy hiệu ứng ngắn + tiếng nhẹ + icon "xong ✔".
- **AC-PARTY-23-8** · Given giao dịch đang chờ hoặc đang đếm ngược, When một bên rớt mạng hoặc chủ phòng rớt, Then giao dịch bị huỷ (món và vàng của cả hai y nguyên, không nhân đôi, không mất); Given rớt mạng đúng lúc chốt, When nối lại (150 s), Then cả hai máy cùng thấy MỘT kết quả duy nhất theo bản ghi của chủ phòng: đã đổi xong cả hai hoặc chưa đổi gì.
- **AC-PARTY-23-9** · Given người mua không đủ vàng, hoặc balo người mua đầy, hoặc món đã không còn trong balo người bán (đã mặc/bán/đổi) khi chốt, When chốt, Then giao dịch bị từ chối an toàn với icon 🪙✖ hoặc 🎒✖, không trừ vàng, không chuyển món.
- **AC-PARTY-23-10** · Given phụ huynh tắt công tắc "Đổi đồ giữa bạn" trong góc phụ huynh (mặc định BẬT, tắt qua cổng phép tính), When bé vào sảnh, Then nút Đổi ẩn; Given một bé đã có một giao dịch đang mở, When có lời mời thứ hai tới bé đó, Then bị từ chối bằng icon ⏳ (mỗi bé tối đa MỘT giao dịch mở).

**AC-PARTY-24 (v1.00, PARTY-MAP-01) · Quái tự hồi trong ván chung** (chỉ ván chung từ 2 bé; cờ sim `foeRespawn` mặc định tắt nên chơi một mình và golden n=1 không đổi). Bản: 0.4.2:
- **AC-PARTY-24-1** · Given ván chung 2–3 bé và số quái thường còn sống ≤ 20 % số ban đầu, When đã qua 30 giây kể từ lần hồi trước (hoặc từ lúc vào ván), Then các chỗ quái thường đã chết được hồi lại, mỗi lượt tối đa 6 con, mỗi chỗ gốc chỉ có tối đa một quái hồi sống một lúc (tổng quái thường không vượt số ban đầu).
- **AC-PARTY-24-2** · Given quái sắp hồi, When chọn chỗ, Then chỉ hồi ở ô cách MỌI bé đang đứng (kể cả bé đã ngã) từ 8 ô trở lên; Given không có chỗ nào đủ xa, Then chưa hồi và thử lại ở lần kiểm kế, không hồi sát mặt bé, không hồi trong tường; quái mới không bao giờ hiện ra trong khung nhìn ở 667×375 và 932×430.
- **AC-PARTY-24-3** · Given còn quái thường > 20 %, hoặc chưa đủ 30 giây dù đã hết quái, When chờ, Then KHÔNG hồi (cả hai điều kiện phải cùng đúng).
- **AC-PARTY-24-4** · Given bé hạ một quái hồi, When nhận thưởng, Then kinh nghiệm và vàng bằng 50 % quái cùng loại ở chỗ gốc, quái hồi KHÔNG tính vào nhiệm vụ "hạ N quái", KHÔNG rơi rương/đồ thưởng rương; Given boss, quái nhiệm vụ, quái canh, quái theo đợt hoặc quái cổng sinh, Then không bao giờ bị hồi theo luật này.
- **AC-PARTY-24-5** · Given bé chơi một mình (kể cả vừa thoát ván chung về mê cung riêng, Mê cung nhỏ), When hạ hết quái và chờ lâu bao nhiêu cũng được, Then KHÔNG có quái hồi; Given kịch bản golden n=1 và kịch bản đội hiện có, Then 0 khác biệt (không tạo lại baseline, PD-418).
- **AC-PARTY-24-6** · Given 2–3 máy trong ván chung, When quái hồi, Then cả các máy thấy cùng quái, cùng chỗ, cùng số lượng (không có quái "ma" chỉ thấy ở một máy); Given chủ phòng rớt và quyền chuyển cho bạn, Then bộ đếm hồi được dựng lại, quái không hồi dồn một lần và không mất luật hồi.
- **AC-PARTY-24-7** · Given thưởng quái hồi bị cày, When bé đứng ở chỗ an toàn hạ quái hồi liên tục, Then mỗi 30 giây vẫn chỉ tối đa 6 con (trần cố ý), không có hộp thoại/hiệu ứng nào khác lạ, bé thấy như quái bình thường (chỉ icon, không chữ).

**AC-PARTY-25 (v1.00, PARTY-MAP-01; thay LOB-01 a) · Đội trưởng đặt cả đội vào bản đồ** (chủ phòng = đội trưởng; không đổi giao thức, khách vẫn gửi `pick`). Bản: 0.4.2:
- **AC-PARTY-25-1** · Given bé khách ở sảnh phòng có đội trưởng, When đội trưởng chọn hoặc đổi bản đồ, Then bản đồ của khách tự đổi theo trong vòng 1 giây, thẻ bản đồ của khách hiện 👑 + icon bản đồ của đội trưởng và khách không tự chọn bản đồ khác được (chạm không tác dụng).
- **AC-PARTY-25-2** · Given sảnh theo đội trưởng, When bé nhìn sảnh, Then KHÔNG có nút ✅ Sẵn sàng ở bất kỳ máy nào; Given đội trưởng có ít nhất một bạn đang nối, When chạm 🚀, Then đếm 3-2-1 rồi cả đội cùng vào ván chung trên đúng bản đồ của đội trưởng từ đầu bản đồ, không cần bạn bấm gì.
- **AC-PARTY-25-3** · Given đội trưởng ở sảnh một mình (chưa có bạn), When nhìn nút 🚀, Then nút mờ, chạm không tác dụng, không đếm (ván chung cần từ 2 bé); khi có bạn vào thì nút sáng ngay.
- **AC-PARTY-25-4** · Given một bạn đang 📡 mất sóng lúc đội trưởng chạm 🚀, When đếm xong, Then đội vào ván không chờ bạn đó, bạn đó không chặn; When bạn nối lại trong 150 giây, Then vào lại đúng chỗ như AC-PARTY-03; sau 150 giây thì chỗ được trả.
- **AC-PARTY-25-5** · Given đang đếm 3-2-1, When đội trưởng rớt mạng, Then đếm huỷ, không bé nào bị kéo vào ván dở dang, các bé về sảnh và quyền đội trưởng chuyển theo luật chuyển chủ phòng (PARTY-14) với bản đồ/nút 🚀 của đội trưởng mới; When một khách rớt lúc đếm, Then đội vẫn vào, khách đó theo AC-PARTY-25-4.
- **AC-PARTY-25-6** · Given đã bắt đầu đếm 3-2-1, When đội trưởng đổi bản đồ hoặc khách đổi pick (máy bị sửa/khách cũ), Then bản đồ của lần đếm không đổi giữa chừng: cả đội vào đúng bản đồ lúc bắt đầu đếm, chip bản đồ bị khoá (TẠM, Tiara; PO duyệt).
- **AC-PARTY-25-7** · Given khách dùng máy cũ không tự gửi `pick` theo đội trưởng (bản v4 trước đợt này), When đội trưởng chạm 🚀, Then ván không treo: khách đó vẫn vào cùng bản đồ của đội trưởng hoặc ở lại sảnh với 🔀, không lỗi, không đếm kẹt; đội còn lại vào bình thường (TẠM, Tiara; Will xác nhận hành vi máy cũ).
- **AC-PARTY-25-8** · Given cả đội vừa vào ván, When bé mở nhiệm vụ, Then tiến độ nhiệm vụ và chìa/đồ nhiệm vụ là của CẢ ĐỘI (đã có ở AC-PARTY-21), cả các bé thấy cùng tiến độ từ giây đầu.
- **AC-PARTY-25-9** · Given màn sảnh 667×375 và 932×430, When có 3 bé (đội trưởng + 2 khách), Then không cuộn dọc, nút 🚀 và chip bản đồ ≥ 44 px, 👑 đọc được bằng icon không chữ, tôn trọng `--sa-*` và giảm chuyển động; Given Internet (mã 6 số), Then hành vi giống LAN.

**AC-PARTY-26 (v1.00, PARTY-MAP-01; hợp đồng relay commit 767402c) · Hiện diện: ai đang ở bản đồ nào, phòng nào đang chơi** (trường tùy chọn `lock.r`, `RoomCard.r/p`; không đổi `PROTOCOL_VERSION`). Bản: 0.4.2:
- **AC-PARTY-26-1** · Given bé ở trong sảnh phòng, When nhìn thẻ từng bạn, Then mỗi thẻ có icon bản đồ đang chọn (hoặc đang chơi) + trạng thái 🟢 trong ván / 👑 đội trưởng / 📡 mất sóng, chỉ icon không chữ, không tên/ảnh người thật (AC-PARTY-17-7).
- **AC-PARTY-26-2** · Given chủ phòng (máy v4+) đã bắt đầu ván và khoá phòng kèm bản đồ, When bé ở máy khác mở danh sách phòng LAN, Then phòng vẫn nằm trong danh sách với icon bản đồ của ván + dấu "đang chơi", số người đúng; Given phòng ở sảnh (chưa khoá), Then thẻ như cũ (không icon bản đồ, không dấu đang chơi).
- **AC-PARTY-26-3** · Given thẻ phòng "đang chơi", When bé chạm thẻ, Then bé không vào giữa ván (⏳ "đội đang chơi", AC-PARTY-22-6, vào giữa ván thuộc Đợt 2); When ván kết thúc/chủ phòng mở khoá, Then thẻ mất dấu "đang chơi" và bé vào được như phòng sảnh.
- **AC-PARTY-26-4** · Given chủ phòng máy v4 cũ không gửi bản đồ khi khoá, When xem danh sách LAN, Then phòng khoá biến mất khỏi danh sách như trước (không icon, không lỗi); Given máy v4 cũ xem danh sách có thẻ `r/p`, Then bỏ qua trường lạ, danh sách và nối vào phòng vẫn đúng.
- **AC-PARTY-26-5** · Given phòng Internet, When bé xem sảnh hoặc thử xem danh sách, Then danh sách phòng luôn rỗng dù phòng có bản đồ/đang chơi (AC-PARTY-17-3); bé chỉ thấy bản đồ của bạn TRONG CÙNG phòng (AC-PARTY-26-1), không cách nào thấy người lạ.
- **AC-PARTY-26-6** · Given chủ phòng gửi bản đồ sai dạng (rỗng, > 24 ký tự, ký tự lạ), When relay nhận, Then bỏ qua giá trị đó (thẻ như phòng không có bản đồ), không lỗi, không ngắt kết nối.
- **AC-PARTY-26-7** · Given màn danh sách/sảnh 667×375 và 932×430 với 3 thẻ phòng/3 thẻ bạn, When hiện icon bản đồ + dấu đang chơi, Then không cuộn dọc, không đè lên mã phòng/số người, mỗi thẻ ≥ 44 px chạm, đọc được bằng icon, có `aria-label` cho bản đồ.

## BAL · Cân bằng tổ đội (partyScale)
Nguồn: Docs/balance/HANDOFF-BALANCE-PARTY.md; Docs/platform/MULTIPLAYER.md §A.2b; Docs/balance/BALANCE.md §11

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-BAL-01 | Là Nhóm bé, tôi muốn quái, máu quái và mê cung tăng theo số bé (n=2: ×1,3/×1,4/×1,12; n=3: ×1,55/×1,8/×1,2) để chơi đội vẫn thử thách vừa. | Xong | `src/sim/party.ts`; `src/content/data/combat.json`; test `src/sim/partyScale.test.ts` | BALANCE §11 |
| US-BAL-02 | Là Nhóm bé, tôi muốn máu và sát thương boss, quái phụ và một chiêu phụ tăng theo n để trận boss đội không quá dễ. | Xong | `src/sim/boss/partyPatterns.ts`; test `src/sim/partyScale.test.ts`; test `src/sim/boss.test.ts` | MULTIPLAYER §A.2b |
| US-BAL-03 | Là Chủ dự án, tôi muốn thời gian qua màn của đội so với một mình nằm trong khoảng cho phép (−12% đến +26%) đo bằng bot để biết cân bằng tốt. | Xong | `src/sim/partyBalance.test.ts`; `Docs/balance/party-measurements.json` | HANDOFF-BALANCE-PARTY |
| US-BAL-04 | Là Chủ dự án, tôi muốn chơi thử cân bằng tổ đội với trẻ thật (bot giỏi né hơn trẻ) để sửa số cho hợp tay trẻ. | Chưa | — | AGENT-HANDOFF §5e, §7 |

## JUICE · Đợt 1A: cảm giác chiến đấu
Nguồn: FEATURES-VIRAL §3e; CHANGELOG 0.3.0; PROGRESS "Đợt 1A"

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-JUICE-01 | Là Bé, tôi muốn đòn trúng có khựng ngắn, quái lóe trắng, mảnh vỡ, rung nhẹ và số sát thương nảy (≤ 12 cùng lúc) để đòn đánh "có lực". | Xong | `src/game/view/juice.ts`; `src/game/view/CombatFeel.ts`; `src/content/data/juice.json`; test `src/game/view/juice.test.ts`; test `tests/e2e/wave1a.spec.ts` | FEATURES-VIRAL §3e |
| US-JUICE-02 | Là Bé, tôi muốn trên điện thoại hình phóng gần (1,3×, boss 1,45×) để nhìn rõ nhân vật và quái trên màn nhỏ. | Xong | `src/game/viewport.ts`; test `src/game/viewport.test.ts`; test `tests/e2e/wave1a.spec.ts` | FEATURES-VIRAL §3e |
| US-JUICE-03 | Là Bé, tôi muốn đánh liên tiếp tạo vòng chuỗi ×N và âm cao dần để thấy mình đang "ăn nhịp". | Xong | `src/game/view/juice.ts`; test `src/game/view/juice.test.ts`; test `tests/e2e/wave1a.spec.ts` | FEATURES-VIRAL §3e |
| US-JUICE-04 | Là Bé, tôi muốn né hoàn hảo (ở trong vùng cam rồi ra trước khi đòn rơi) có lấp lánh để thưởng cho đôi mắt tinh. | Xong | `src/game/view/juice.ts`; test `src/game/view/juice.test.ts`; test `tests/e2e/wave1a.spec.ts` | FEATURES-VIRAL §3e |
| US-JUICE-05 | Là Bé, tôi muốn thắng boss có chậm hình và boss vỡ thành mảnh, kèm tư thế thắng để khoảnh khắc đáng nhớ. | Xong | `src/game/view/BossProps.ts`; `src/game/view/FxView.ts`; test `tests/e2e/wave1a.spec.ts` | FEATURES-VIRAL §3e |
| US-JUICE-06 | Là Phụ huynh, tôi muốn bật giảm chuyển động thì tắt rung, khựng và chậm hình (giữ lóe) để con nhạy cảm không khó chịu. | Xong | `src/game/view/juice.ts`; test `tests/e2e/wave1a.spec.ts` | FEATURES-VIRAL §3e; CLAUDE.md |
| US-JUICE-07 | Là Chủ dự án, tôi muốn hiệu ứng không làm tụt khung (trần hạt 120/khung, fps không giảm > 5) để chắc máy yếu vẫn mượt. | Dở | `src/game/view/juice.ts`; `tests/perf/stress.spec.ts`; chưa đo fps trước/sau trên máy yếu | FEATURES-VIRAL §3e (đo lường) |

## FIRE · Đợt 1B: thẻ Ba Đom Đóm và thưởng boss
Nguồn: PROGRESS "Đợt 1B"; CHANGELOG 0.2.0, 0.3.0

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-FIRE-01 | Là Bé, tôi muốn cuối chuyến có thẻ Ba Đom Đóm sáng lần lượt rồi bay vào bộ đếm, lưu theo nhân vật, để thấy mình hoàn thành tốt cỡ nào. | Xong | `src/ui/fireflyCard.tsx`; `src/app/fireflies.ts`; test `src/app/fireflies.test.ts`; test `tests/e2e/wave1b.spec.ts` | PROGRESS Đợt 1B |
| US-FIRE-02 | Là Bé, tôi muốn bị hạ thì mất đom đóm 2, hợp đồng hay rương chưa xong thì mất đom đóm 3 (chỉ là nhận xét, không phạt vàng) để biết chỗ làm chưa tốt. | Xong | `src/app/fireflies.ts`; test `src/app/fireflies.test.ts`; test `tests/e2e/wave1b.spec.ts` | PROGRESS Đợt 1B |
| US-FIRE-03 | Là Bé, tôi muốn chọn 1 trong 3 thưởng sau khi hạ boss (món khác xám) để thưởng hợp ý mình. | Xong | `src/ui/bossPick.tsx`; `src/domain/loot/bossPick.ts`; test `src/services/local/wave1b.test.ts`; test `tests/e2e/wave1b.spec.ts` | PROGRESS Đợt 1B |
| US-FIRE-04 | Là Bé, tôi muốn đóng app trước khi chọn thưởng boss thì lần sau vào làng được mời chọn lại để không mất lượt. | Xong | `src/domain/commands/wave1bCommands.ts`; test `tests/e2e/smallfixes.spec.ts` | CHANGELOG 0.3.0 |
| US-FIRE-05 | Là Bé, tôi muốn sau khi hạ boss được chỉ rõ "chọn 1 món quà" (mũi tên/nhấp nháy ở thẻ quà và giọng đọc) để biết phải chọn quà trước khi ra cổng, không tưởng game bị đứng. | Chưa | — | PD-473; inbox UX-VID-01 (REPORT video v1.00 25/12; crystal_mine, sun_moon_castle) |

**AC-FIRE-05 (v1.00, PD-473) · Gợi ý chọn thưởng boss** (chỉ gợi ý hình/tiếng; không đổi luật thưởng, không đổi `bossPick.ts`, không đụng sim/golden). Bản: 0.4.1:
- **AC-FIRE-05-1** · Given bảng chọn thưởng boss (`boss-pick`) vừa hiện và bé chưa chạm thẻ nào, When bảng mở, Then có mũi tên 👇 chỉ vào hàng 3 thẻ quà và 3 thẻ nhấp nháy nhẹ (viền sáng), không thêm chữ mới.
- **AC-FIRE-05-2** · Given cùng trạng thái AC-FIRE-05-1 và bật đọc to (`useAutoRead`), When bảng mở, Then đọc to MỘT lần "Chọn 1 món quà nhé!" (mỗi lần bảng mở một lần; đóng rồi mở lại thì đọc lại, PM-8); Given đọc to tắt, Then không có tiếng nói nào (chỉ gợi ý hình).
- **AC-FIRE-05-3** · Given mũi tên/nhấp nháy đang hiện, When bé chạm thẻ đầu tiên (chọn), Then mũi tên và nhấp nháy tắt ngay; Given giảm chuyển động (`rm`), Then mũi tên đứng yên (không nhấp nháy, không nảy) nhưng vẫn hiện.
- **AC-FIRE-05-4** · Given chơi chung LAN 3 máy và bảng hiện cùng lúc, When mỗi bé tự chọn, Then gợi ý hiện và tắt độc lập trên từng máy, không cần đồng bộ mạng thêm, và luật chọn 1/3 từng bé giữ nguyên.
- Ràng buộc trẻ: không đếm ngược, không giới hạn thời gian chọn, nút ≥ 44 px như hiện có, không cuộn dọc ở 667×375 và 932×430.

## MEM · Thẻ kỷ niệm và chia sẻ
Nguồn: FEATURES-VIRAL §3f; PROGRESS "Đợt 1B"

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-MEM-01 | Là Bé, tôi muốn sau boss có thẻ kỷ niệm 📸 (ảnh nhân vật, pet, vùng, ngày, đom đóm) tải về được để khoe với bạn. | Xong | `src/ui/memoryCard.ts`; test `tests/e2e/wave1b.spec.ts` | FEATURES-VIRAL §3f |
| US-MEM-02 | Là Phụ huynh, tôi muốn chia sẻ ảnh kỷ niệm qua Web Share và có thư viện Kỷ niệm lưu lại để con xem lại và gửi người thân. | Dở | `src/ui/memoryCard.ts`; có tải về nhưng chưa có thư viện Kỷ niệm lưu lâu dài và chưa kiểm Web Share trên máy thật | FEATURES-VIRAL §3f; AGENT-HANDOFF §7 |
| US-MEM-03 | Là Bé, tôi muốn viền thẻ đổi theo độ hiếm (thường/mùa/kim) và thẻ sau sự kiện lớn, nhiệm vụ ẩn để thẻ ngày càng đáng khoe. | Chưa | — | FEATURES-VIRAL §3f (phụ thuộc 3b, 3c, 3g) |

## PARENT · Góc phụ huynh và nhắc nghỉ
Nguồn: PROGRESS "Đợt 1B"; FEATURES-VIRAL §3j

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-PARENT-01 | Là Phụ huynh, tôi muốn vào góc phụ huynh qua cổng phép tính để trẻ không tự vào chỉnh. | Xong | `src/ui/parentCorner.tsx`; test `tests/e2e/wave1b.spec.ts` | PROGRESS Đợt 1B |
| US-PARENT-02 | Là Phụ huynh, tôi muốn xem thời gian chơi 7 ngày và thiết lập nhắc nghỉ để quản lý giờ chơi của con. | Xong | `src/app/parentTime.ts`; test `src/app/parentTime.test.ts`; test `tests/e2e/wave1b.spec.ts` | PLAN §3 E14; PROGRESS Đợt 1B |
| US-PARENT-03 | Là Bé, tôi muốn nhắc nghỉ là hoạt hình nhẹ không chặn chơi, và nút 🏡 về làng chỉ hiện ở điểm an toàn để không mất ván. | Xong | `src/ui/restNudge.tsx`; test `tests/e2e/wave1b.spec.ts` | PROGRESS Đợt 1B |
| US-PARENT-04 | Là Phụ huynh, tôi muốn bật/tắt đọc to và xuất nhật ký chơi từ góc phụ huynh để chỉnh game cho con. | Xong | `src/ui/parentCorner.tsx`; `src/ui/readAloud.tsx`; test `tests/e2e/wave1b.spec.ts` | PROGRESS Đợt 1B |

## RACE · Đợt 2: hợp đồng Nhanh và Đường Đua Ánh Sáng
Nguồn: FEATURES-VIRAL §3 (B1, B2, B3, D2, E1); PROGRESS "Đợt 2"; CHANGELOG 0.3.0

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-RACE-01 | Là Bé, tôi muốn hợp đồng ⏱ Nhanh (mê cung nhỏ 4×4, đồng hồ 3 phút có vạch) và giữ được mê cung đang dở để chơi ngắn giữa giờ. | Xong | `src/sim/maze/race.ts`; `src/ui/race.tsx`; test `src/sim/contracts.test.ts`; test `tests/e2e/wave2race.spec.ts` | FEATURES-VIRAL D2 |
| US-RACE-02 | Là Bé, tôi muốn 🏁 Đường Đua Ánh Sáng: chọn đường, chạy, xem kết quả và kỷ lục để thi với chính mình. | Xong | `src/domain/race.ts`; `src/game/view/RaceView.ts`; test `src/sim/race.test.ts`; test `tests/e2e/wave2race.spec.ts` | FEATURES-VIRAL B1 |
| US-RACE-03 | Là Bé, tôi muốn lần chạy sau có bóng ma của chính mình để thi với chính mình lần trước. | Xong | `src/sim/ghost.ts`; `src/app/raceStore.ts`; test `src/app/raceStore.test.ts`; test `tests/e2e/wave2race.spec.ts` | FEATURES-VIRAL B3 |
| US-RACE-04 | Là Nhóm bé, tôi muốn thấy bóng ma của anh chị em cùng máy và kết quả so tên + icon để thi với nhau không cần mạng. | Xong | `src/sim/ghost.ts`; `src/app/raceStore.ts`; test `tests/e2e/wave2race.spec.ts` | FEATURES-VIRAL E1 |
| US-RACE-05 | Là Bé, tôi muốn hành lang bẫy nhịp (hàng gai lệch nhịp) để thử nhịp ngón tay. | Xong | `src/sim/maze/race.ts`; test `src/sim/race.test.ts`; test `tests/e2e/wave2race.spec.ts` | PROGRESS Đợt 2 |
| US-RACE-06 | Là Bé, tôi muốn huy chương ★ chỉ để trang trí (không thưởng sức mạnh) để thắng không tạo áp lực. | Xong | `src/domain/records.ts`; `src/ui/race.tsx`; test `tests/e2e/wave2race.spec.ts` | CHANGELOG 0.3.0; AGENT-HANDOFF §9 |
| US-RACE-07 | Là Bé, tôi muốn xe mỏ tốc hành (đường đua xe mỏ) để có cách đua mới. | Xong | `src/sim/mechanisms/cartrun.ts`; `src/sim/maze/race.ts`; test `src/sim/raceCart.test.ts`; test `tests/e2e/raceCart.spec.ts`; 20 TC `TC-RACE.md`; quan sát `Docs/qa/OBSERVE-ControlLanRace.md` | FEATURES-VIRAL B2; PROGRESS Đợt 2 (chưa làm) |
| US-RACE-08 | Là Chủ dự án, tôi muốn thử hợp đồng Nhanh/Đường Đua với ngón tay 5 tuổi và máy yếu (3 bóng ma) để chỉnh độ khó phase/khoảng cách. | Chưa | — | PROGRESS Đợt 2 (cần máy thật) |

## ALBUM · Đợt 3A: Sổ Quái, rèn theo nhịp
Nguồn: PROGRESS "Đợt 3A"; CHANGELOG 0.2.0

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-ALBUM-01 | Là Bé, tôi muốn Sổ Quái dán tem khi gặp/hạ quái (tem khóa có vòng 7/10, tem mở, viền vàng, tem boss) để có việc sưu tập. | Xong | `src/ui/album.tsx`; `src/domain/album.ts`; `src/content/data/album.json`; test `src/services/local/wave3a.test.ts`; test `tests/e2e/wave3a.spec.ts` | PROGRESS Đợt 3A |
| US-ALBUM-02 | Là Bé, tôi muốn chạm tem thì thấy tranh né 2 giây để học cách né quái. | Xong | `src/ui/album.tsx`; test `tests/e2e/wave3a.spec.ts` | PROGRESS Đợt 3A |
| US-ALBUM-03 | Là Bé, tôi muốn rèn theo nhịp (nhịp chuẩn 3/3 lấp lánh, trượt không sao, ⏭ bỏ qua) chỉ đổi ngoại hình, không đổi chỉ số để chơi nhịp mà không bị phạt. | Xong | `src/domain/forge.ts`; `src/ui/forgeGame.tsx`; test `src/services/local/wave3a.test.ts`; test `tests/e2e/wave3a.spec.ts` | PROGRESS Đợt 3A |
| US-ALBUM-04 | Là Chủ dự án, tôi muốn kiểm cửa sổ ±320 ms của rèn theo nhịp với trẻ trên điện thoại thật để chỉnh độ dễ. | Chưa | — | AGENT-HANDOFF §7 |

## PAINT · Đợt C2: sơn giáp
Nguồn: AGENT-HANDOFF §6.4 (C2); FEATURES-VIRAL §3g

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-PAINT-01 | Là Bé, tôi muốn sơn giáp 2 màu (chọn palette) để robot của tôi khác của anh/chị, không đổi chỉ số. | Chưa | — | AGENT-HANDOFF §6.4; FEATURES-VIRAL §3g (bậc 2) |

## EVT · Thẻ sự kiện, Đạo diễn, nhiệm vụ ẩn, tường thuật (FEATURES-VIRAL 3a–3d)
Nguồn: FEATURES-VIRAL §3a–3d

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-EVT-01 | Là Bé, tôi muốn mỗi lượt có 1–3 "chuyện nhỏ" bất ngờ luôn có lợi (Đạo diễn quyết, theo ngân sách, cách nhau ≥ 180 s, cấm trong 60 s đầu/phòng boss/đổi ngày đêm) để lượt nào cũng khác lần trước. | Chưa | — | FEATURES-VIRAL §3a |
| US-EVT-02 | Là Bé, tôi muốn sự kiện báo bằng ✦ nhấp nháy, pet quay nhìn và đọc to một câu, kết thúc bằng chuông và đom đóm để hiểu không cần chữ. | Chưa | — | FEATURES-VIRAL §3a |
| US-EVT-03 | Là Bé, tôi muốn Đạo diễn thích ứng (bị hạ nhiều hoặc dùng gợi ý nhiều thì chuyển sự kiện nhẹ hơn) để không làm trẻ bực. | Chưa | — | FEATURES-VIRAL §3a |
| US-EVT-04 | Là Nhóm bé, tôi muốn sự kiện đồng bộ cho cả 3 máy (cùng eventSeed, cùng tick) để cả đội cùng thấy một chuyện. | Chưa | — | FEATURES-VIRAL §3a (co-op) |
| US-EVT-05 | Là Bé, tôi muốn có 6 thẻ sự kiện đầu tiên (đom đóm dẫn đường…) để có nội dung đầu cho Đạo diễn. | Chưa | — | FEATURES-VIRAL §3c |
| US-EVT-06 | Là Phụ huynh, tôi muốn xem nhật ký sự kiện đã diễn ra trong góc phụ huynh để biết con gặp gì. | Chưa | — | FEATURES-VIRAL §3a (an toàn) |
| US-EVT-07 | Là Bé, tôi muốn có nhiệm vụ ẩn mỗi ngày (pet chỉ hướng, thẻ manh mối 3 ô hình, rương ẩn ở nhánh phụ) để khám phá bằng mắt. | Chưa | — | FEATURES-VIRAL §3b |
| US-EVT-08 | Là Bé, tôi muốn Sổ Bí Mật giữ nhiệm vụ ẩn đã tìm (12/mùa, thưởng chỉ tem/đom đóm) để sưu tập trọn bộ. | Chưa | — | FEATURES-VIRAL §3b |
| US-EVT-09 | Là Phụ huynh, tôi muốn có tuỳ chọn Quản trò AI tường thuật (mặc định tắt, không gửi tên bé, câu qua bộ lọc) để câu mở/kết có hồn mà vẫn an toàn. | Chưa | — | FEATURES-VIRAL §3d |

## COS · Mỹ phẩm, Mùa Gia Đình, Máy Viên Nang (3g–3i)
Nguồn: FEATURES-VIRAL §3g–3i

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-COS-01 | Là Bé, tôi muốn tab Ngoại hình trong balo (giáp, hiệu ứng chiêu, vệt, khung hồ sơ, pet) có phòng thử đồ xoay và thử chiêu để mặc rồi mới quyết. | Chưa | — | FEATURES-VIRAL §3g |
| US-COS-02 | Là Bé, tôi muốn skin theo 4 bậc, hiệu ứng chiêu 4 chất liệu và vệt 6 loại, chỉ đổi ngoại hình, để robot của con khác của anh. | Chưa | — | FEATURES-VIRAL §3g |
| US-COS-03 | Là Bé, tôi muốn Mùa Gia Đình 42 ngày, 36 bậc bằng đom đóm có hàng miễn phí và hàng ⭐ ("Hỏi bố mẹ", không giá) để có mục tiêu dài mà không bị thúc. | Chưa | — | FEATURES-VIRAL §3h |
| US-COS-04 | Là Phụ huynh, tôi muốn xem nội dung, giá và mua mùa cho mọi hồ sơ trong máy, kèm biên lai, để quyết định có hiểu biết. | Chưa | — | FEATURES-VIRAL §3h, §3j |
| US-COS-05 | Là Bé, tôi muốn Máy Viên Nang Đom Đóm đổi bằng điểm kiếm được (tỉ lệ hiển thị, đổi màu trước khi mở, hạn mức ngày/tuần, không trùng, chạm đáy chuyển thành mảnh) để mở quà vui mà không tốn tiền. | Chưa | — | FEATURES-VIRAL §3i (xem Giả định: mâu thuẫn "không hộp quà may rủi") |

## TEL · Telemetry và bảng sức khỏe (3l)
Nguồn: FEATURES-VIRAL §3l; Input §21.2

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-TEL-01 | Là Chủ dự án, tôi muốn sự kiện chơi ghi cục bộ (hạ, kẹt, gợi ý, mở shop lặp) để cân bằng game ngay cả khi chưa có server. | Xong | `src/app/telemetry.ts`; `src/app/sessionLogger.ts`; test `tests/e2e/sessionlog.spec.ts`; test `src/app/logSinks.test.ts` | FEATURES-VIRAL §3l; Input §21.2 |
| US-TEL-02 | Là Chủ dự án, tôi muốn gửi ẩn danh theo hồ sơ (id ngẫu nhiên) và xem bảng sức khỏe (hoàn thành sự kiện, dừng sau một mục tiêu) để phát hiện cờ đỏ. | Chưa | — | FEATURES-VIRAL §3l |
| US-TEL-03 | Là Phụ huynh, tôi muốn xem thống kê chơi của riêng nhà mình trong góc phụ huynh để biết con chơi thế nào. | Dở | `src/ui/parentCorner.tsx`; `src/app/parentTime.ts`; chỉ có thời gian chơi 7 ngày, chưa có thống kê sâu | FEATURES-VIRAL §3l |

## ACCT · Tài khoản phụ huynh và thanh toán (3j)
Nguồn: FEATURES-VIRAL §3j; PLAN §3 E16

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-ACCT-01 | Là Phụ huynh, tôi muốn tạo tài khoản phụ huynh (email, đồng ý điều khoản dữ liệu trẻ em) và liên kết tối đa 5 hồ sơ bé để quản lý con. | Chưa | — | FEATURES-VIRAL §3j; PLAN §3 E16 |
| US-ACCT-02 | Là Phụ huynh, tôi muốn mua qua kho ứng dụng hoặc MoMo/VNPay có PIN 4 số riêng và hạn mức tháng để không có khoản thu nào ngoài tầm tay. | Chưa | — | FEATURES-VIRAL §3j |
| US-ACCT-03 | Là Phụ huynh, tôi muốn xem biên lai và đăng xuất bé không mất tiến độ để kiểm soát mua và giữ tiến độ. | Chưa | — | FEATURES-VIRAL §3j |

## SRV · Server và đồng bộ (E16)
Nguồn: PLAN §3 E16; PLAN §2

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-SRV-01 | Là Phụ huynh, tôi muốn tiến trình lưu trên máy được đồng bộ lên máy chủ để đổi máy không mất. | Chưa | — | PLAN §3 E16 |
| US-SRV-02 | Là Chủ dự án, tôi muốn máy chủ Fastify + PostgreSQL quyết định rơi đồ, shop, chế tạo để chống gian lận khi có Internet. | Chưa | — | PLAN §3 E16 |
| US-SRV-03 | Là Chủ dự án, tôi muốn chạy lại toàn bộ test domain qua RemoteGameService (cùng bộ test, khác adapter) để chắc hai bản hành xử như nhau. | Chưa | — | PLAN §3 E16; `GameService` đã có giao diện chung |

## REL · Phát hành (E17)
Nguồn: PLAN §3 E17; Docs/platform/RELEASE.md; CLAUDE.md (phát hành)

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-REL-01 | Là Bé, tôi muốn chơi offline sau lần tải đầu (PWA, cache tài nguyên) để chơi trên đường đi không cần mạng. | Xong | `src/offline.ts`; `tools/sw.template.js`; test `tests/offline/offline.spec.ts` | PLAN §3 E17; MOBILE D7 |
| US-REL-02 | Là Chủ dự án, tôi muốn deploy bản tĩnh tự động lên GitHub Pages khi gộp để có bản thử luôn mới. | Dở | `.github/workflows/pages.yml`; chưa có kiểm sau deploy | PLAN §3 E17; Docs/platform/RELEASE.md |
| US-REL-03 | Là Chủ dự án, tôi muốn có checklist kiểm phát hành chạy bằng lệnh (`release:check`) để không quên bước nào. | Xong | `tools/release-check.mjs`; `package.json` | PLAN §3 E17; RELEASE.md |
| US-REL-04 | Là Chủ dự án, tôi muốn mỗi tag vX.Y.Z tự tạo GitHub Release với ghi chú từ CHANGELOG để người chơi và nhóm biết bản này có gì. | Xong | `.github/workflows/release.yml`; `tools/release-notes.mjs`; `tools/bump-version.mjs`; `CHANGELOG.md` | CLAUDE.md; CHANGELOG 0.3.0 |
| US-REL-05 | Là Chủ dự án, tôi muốn triển khai lên Vercel (dist, gói Hobby phi thương mại) để có link thử ổn định cho phụ huynh. | Dở | `public/vercel.json`; `public/_headers`; chờ Harry đăng nhập Vercel để deploy | AGENT-HANDOFF §6.5, §9 |
| US-REL-06 | Là Chủ dự án, tôi muốn theo dõi lỗi từ máy người chơi mà không thu dữ liệu cá nhân để biết lỗi thật. | Hoãn | Hoãn theo pha cloud (PD-464); hiện `src/app/errorLog.ts` + test `src/app/errorLog.test.ts` ghi cục bộ, chưa gửi về | PLAN §3 E17 |
| US-REL-07 | Là Chủ dự án, tôi muốn kiểm kích thước bundle sau khi gộp (lobby tải lười ≈ 20 KB) để bản tải không phình. | Dở | `vite.config.ts`; `tools/release-check.mjs`; chưa đo sau lần gộp mới nhất | AGENT-HANDOFF §9 |

## DOC · Tài liệu hướng dẫn: PDF và walkthrough
Nguồn: AGENT-HANDOFF §4; Docs/guides

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-DOC-01 | Là Phụ huynh, tôi muốn có PDF giới thiệu game (22 trang) và bản xem thử có ảnh (25 trang) để hiểu game trước khi cho con chơi. | Dở | `tools/make-guide.mjs`; `Docs/guides/Gioi-thieu-Me-Cung-Anh-Sang.pdf`; `Docs/guides/Gioi-thieu-Me-Cung-Anh-Sang-xem-thu.pdf`; chưa có test tự động | AGENT-HANDOFF §4 |
| US-DOC-02 | Là Chủ dự án, tôi muốn có walkthrough đầy đủ (33 trang) tạo bằng `npm run walkthrough` với ảnh chụp thật để hướng dẫn người khác. | Dở | `tools/make-walkthrough.mjs`; `tools/guide-shots.mjs`; `Docs/guides/Huong-dan-Walkthrough-Me-Cung-Anh-Sang.pdf`; chưa có test tự động | AGENT-HANDOFF §4 |
| US-DOC-03 | Là Chủ dự án, tôi muốn walkthrough tái tạo khi nội dung đổi và có phần sự kiện khi game có sự kiện để tài liệu không lỗi thời. | Chưa | — | AGENT-HANDOFF §9 (walkthrough chưa có phần event) |

## R3D · Renderer 3D thử (three.js)
Nguồn: Docs/design-art/RENDER3D.md §1–9; CHANGELOG 0.2.0

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-R3D-01 | Là Chủ dự án, tôi muốn bản thử 3D mở bằng ?r3d=cel, voxel hoặc painted, dựng thế giới sim thật (cùng luật chơi) để so 3 phong cách trước khi quyết định. | Dở | `src/render3d/index.ts`; `src/render3d/run.ts`; `src/render3d/styles/index.ts`; test `tests/e2e/render3d.spec.ts` | RENDER3D §1–3 |
| US-R3D-02 | Là Chủ dự án, tôi muốn anh hùng, 3 quái Rừng, Gấu Rêu, pet và đồ vật có mô hình thủ tục + tư thế để xem thử chất lượng 3D. | Dở | `src/render3d/models.ts`; `src/render3d/actors.ts`; `src/render3d/props.ts`; test `tests/e2e/render3d.spec.ts` | RENDER3D §3 |
| US-R3D-03 | Là Chủ dự án, tôi muốn 3D dùng lại lớp nút chạm, camera 3/4 hoặc nhìn thẳng, HUD cơ bản để thử trên iPad và điện thoại. | Dở | `src/render3d/input.ts`; `src/render3d/camera.ts`; `src/render3d/hud.ts`; test `tests/e2e/render3d.spec.ts` | RENDER3D §2 |
| US-R3D-04 | Là Chủ dự án, tôi muốn có số đo hiệu năng GPU từng phong cách (fps, p95, draw call) để chọn phong cách nhẹ nhất cho máy yếu. | Dở | `src/render3d/run.ts`; test `tests/e2e/render3d.spec.ts`; số đo trên máy Mac, chưa đo máy thật | RENDER3D §4 |
| US-R3D-05 | Là Chủ dự án, tôi muốn 3D có đủ HUD (bản đồ, mục tiêu, gợi ý), âm thanh, làng, chơi chung LAN, Bé học chơi để thay hẳn renderer Phaser. | Chưa | — | RENDER3D §3, §7 |
| US-R3D-06 | Là Chủ dự án, tôi muốn quyết định engine (giữ Phaser hay chuyển 3D, phong cách nào) có căn cứ để dồn công cho đúng hướng. | Chưa | — | RENDER3D §8; FEATURES-VIRAL §7 |

## Giả định
- Trạng thái theo đúng README: `Xong` = có code và test tự động đã tìm thấy bằng `ls`/`grep` trong worktree; thiếu test (âm thanh, bản đồ nhỏ, Maze Lab, PDF…) = `Dở`, kể cả khi PROGRESS ghi `[x]`.
- Công cụ kiểm tự động (`check-boundaries.mjs`, pipeline ảnh) tự là bộ kiểm nên tính `Xong` khi có thêm test hoặc script chạy được.
- `HANDOFF §9` ghi Đợt 1A và Đợt 2 là "chưa làm", nhưng `CHANGELOG` 0.3.0 và mã nguồn đã có; lấy CHANGELOG/mã nguồn làm chuẩn (1A, 2 = Xong, trừ B2 xe mỏ tốc hành = Chưa).
- `PROGRESS` ghi gói kỹ năng 20/40/50 thuộc E15 nhưng mã và test đã có (`skillPacks.test.ts`); giữ ở `SKILL-02`. Nếu `US-M4.md` cũng lập US cho gói này thì Jarvis gộp bằng cách giữ một bên.
- Cơ chế tường đổi chỗ, công tắc và phòng xoay (phần mê cung của Vùng 2–4) nằm ở `US-M4.md`; ở đây chỉ có bộ sinh + validator (`MAZE-02`) cho mã kiểm MAZE-01 tổng quát.
- "Cuộn Về Làng" (phím T) trong PLAN E12 chưa có vật phẩm hay dịch chuyển giữa điểm đã mở; chỉ có nút 🏡 ở điểm an toàn, nên `VIL-05` = Dở. Ranh giới vùng bảo vệ (SAFE-01) chưa có test riêng nên `VIL-06` = Dở.
- Tính năng 3a–3d, 3g–3k chưa có mã: đều `Chưa`; 3e = JUICE, 3f = MEM, 3l phần cục bộ = TEL-01. `COS-05` (Máy Viên Nang) mâu thuẫn quy tắc cứng "không hộp quà may rủi" trong `CLAUDE.md`: ghi nhận là yêu cầu của FEATURES-VIRAL nhưng cần Chủ dự án chốt trước khi làm.
- Một US có thể phủ việc ở nhiều tệp; không tách US theo từng kích thước màn hình. Nhóm bé = 2–3 bé chơi chung; thẻ cần thiết bị thật ghi `Chưa` kèm nguồn "cần máy thật".
- PLAN E5 nói phòng mẫu Tiled; mã hiện tại không dùng Tiled nên `MAZE-09` = Chưa.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.10 | 2026-12-26 | K-251226-48: AC-PARTY-22-4/22-5 (tự chọn bản đồ + ✅ Sẵn sàng) đánh dấu THAY bằng AC-PARTY-25-1/25-2/25-4/25-6/25-7 theo PARTY-MAP-02; code room.ts/session.ts/lobby.tsx đã đổi theo | Will (FE-1) |
| v1.09 | 2026-12-26 | K-251226-46: +US-PARTY-24 (quái hồi), 25 (đội trưởng), 26 (hiện diện) + AC-PARTY-24-1..7, 25-1..9, 26-1..7 theo PARTY-MAP-01 và relay 767402c; PARTY 26/16/2/8/0, Tổng 292/210/34/43/5 = 292. Đề xuất PO: AC-PARTY-22-4/22-5 bị AC-PARTY-25 thay một phần (chọn bản đồ theo đội trưởng) | Tiara (QT-3) |
| v1.08 | 2026-12-26 | PD-477: +US-PARTY-23 + AC-PARTY-23-1..10 (đổi đồ bằng vàng giữa các bé); chốt M-1..M-8 của TC-041 (sửa AC-PARTY-17-1/2/5/6, 20-2, 22-2/22-5, FIRE-05-2); PARTY 23/16/2/5/0, Tổng 289/210/34/40/5 = 289 | Mia (PO-1) |
| v1.07 | 2026-12-26 | PD-474..476 (REL-03): US-PARTY-17 Hoãn → Chưa (viết lại), +US-PARTY-20/21/22, +AC-PARTY-17-1..7, 20-1..3, 21-1..6, 22-1..7; PARTY 22/16/2/4/0, Tổng 288/210/34/39/5 = 288 | Mia (PO-1) |
| v1.06 | 2026-12-25 | +US-FIRE-05 + AC-FIRE-05-1..4 (PD-473, UX-VID-01); FIRE 5/4/0/1/0, Tổng 285/210/34/35/6 = 285 | Mia (PO-1) |
| v1.05 | 2026-12-14 | US-VIL-06 Dở → Hoãn (PD-470); +AC-VIL-04-2 v1.01 theo hành vi thật; VIL 5/1/1/1, Tổng 210/34/34/6 = 284 | Mia (PO-1) |
| v1.04 | 2026-12-14 | Gộp B14 (bốn bản v1.03 bên dưới): AUD-01..05 Xong (Hank), MAZE-05/06/07 Xong (Mason), PARTY-18 Xong-giả-lập tính Dở (Will), phần còn lại theo đối chiếu của Mia; đếm lại bằng script: 284 = 210 Xong / 35 Dở / 34 Chưa / 5 Hoãn-Bỏ | Ben (TL-1) |
| v1.03 | 2026-12-14 | US-AUD-01..05 Dở → Xong: bus giọng + 3 thanh âm lượng, giới hạn 8 tiếng (cảnh báo ưu tiên), test `audioStories.test.ts` + e2e `audio_settings.spec.ts` | Hank (FE-2) |
| v1.03 | 2026-12-14 | US-MAZE-05/06 Dở → Xong, US-MAZE-07 Chưa → Xong (nhánh feat/maze-finish); cập nhật số đếm MAZE + Tổng | Mason (FE-3) |
| v1.03 | 2026-12-14 | US-PARTY-18 Chưa → Xong-giả-lập (đếm vào Dở; còn thử iPhone/Safari PWA theo MULTIPLAYER §13); PARTY 16/1/2 | Will (FE-1) |
| v1.03 | 2026-12-14 | Đối chiếu code/test tại integrate/0.4.0 e392a87: AUD-06/AUD-07/PARTY-17 → Hoãn, MAZE-09 → Bỏ (PD-462..465); REL-06 Hoãn (PD-464); REL-05 ghi chờ Harry đăng nhập Vercel; ART-03 Dở → Xong; PARTY-19 Chưa → Dở; thêm cột Hoãn/Bỏ, đếm lại bằng script; không đụng AUD-01..05, MAZE-05/06/07, PARTY-18 | Mia (PO-1) |
| v1.02 | 2026-12-13 | US-RACE-07, US-PARTY-14/15/16 Chưa/Dở → Xong theo code đã gộp ở integrate/0.4.0; tính lại số đếm theo script | Mia (PO-1) |
| v1.01 | 2026-12-13 | US-CLASS-06: ghi ngoại lệ đòn rơi xuống chân không được khiên đỡ, theo PD-401 | Celine (BA-1) |
| v1.00 | 2026-12-13 | Tạo backlog US toàn game trừ M4, không AC/TC | Mia (PO-1) |
