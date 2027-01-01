# REVIEW-C1C2-DUOC-SI · Soát độc lập C1 + C2 nghề Dược Sĩ (S97-12)
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben, TL-1 · thẻ K-251231-673

Nguồn: diff `origin/release/0.9.7..eda601ba` trên `origin/feat/duoc-si-097` (C1 `55d8043e`, C2 `eda601ba`, Justin, 40 tệp, +345 / −58), đọc 31/12 14:25. Tiêu chí: `TECH-DUOC-SI-097.md` v1.02 §1, §4, §5, §6 (cùng nhánh `docs/us-093`); `PO-DECISIONS.md` v1.78 (PD-656, PD-667, PD-670, PD-671). Mọi `tệp:dòng` theo `eda601ba`. Chỉ báo lỗi, không sửa mã; không đụng `feat/duoc-si-097`.

## Kết luận: **Đạt có điều kiện**
C1 + C2 đúng hướng §5 (cờ `cls3`, `SAVE_VERSION` 5, không tăng `PROTOCOL_VERSION`), golden chỉ đổi đúng 1 dòng cho phép. Điều kiện (không chặn Hank làm C3..C5, phải xong trước khi bật `?cls3` cho tester / chơi chung): R1 (3D sập với Dược Sĩ); R2 (luật phòng `cls3` còn trống, phải nằm trong C11); cổng golden của C3 chạy lại khi máy rảnh và ghi tên ca nếu đỏ (lần 1 của bản soát có 2 ca đỏ nghi do tải, lần 2 xanh 38 / 38).

## Lệnh kiểm (chạy trên cây `git archive eda601ba`, node_modules mượn, không tạo worktree mã)
| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | 0 lỗi (exit 0) |
| `node tools/check-boundaries.mjs` | `boundaries: OK` |
| `git diff --stat origin/release/0.9.7 eda601ba -- src/sim/golden` | 1 tệp, `scenarios.ts` +1 / −1 (đúng ngoại lệ §4) |
| `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=2` | Lần 2: **38 đạt / 0 đỏ / 3 bỏ qua** (41), 2 / 3 tệp đạt, 141 s. Lần 1 (cùng lệnh, máy đang tải): 36 đạt / 2 đỏ / 3 bỏ qua, 280 s; đầu ra bị cắt nên không giữ được tên 2 ca đỏ. Không đổi mã giữa 2 lần → nghi đỏ do quá giờ vì tải (thời gian gấp đôi), chưa chứng minh |

## Phát hiện
| # | Mức | Tệp:dòng | Phát hiện | Đề xuất |
|---|---|---|---|---|
| R1 | **Trung** | `src/render3d/models.ts:105, 107-112, 115`; `src/render3d/run.ts:138` | Kiểu `HeroClass` và bảng màu `CLASS_COL` chỉ có 4 nghề. `run.ts:138` ép `char.classId as HeroClass` nên tsc không bắt; Dược Sĩ vào chế độ 3D → `CLASS_COL['alchemist']` là `undefined` → `c.dark` ném lỗi, sập màn 3D. Lỗi lặp mẫu 0.9.6 (chỗ viết cứng 4 nghề không qua `Record<ClassId>`) | Thêm `alchemist` vào `HeroClass` + `CLASS_COL` (màu `#3DBB8A` như `classes.json`); đổi `run.ts:138` về `Record<ClassId, …>` để tsc bắt lần sau. Làm ở C2b hoặc C12 (Justin / Charlie), trước khi Tester bật `?cls3` |
| R2 | **Trung** | `src/party/summary.ts:106-121`; `src/ui/lobby.tsx:300, 537-538, 637, 798-801` | Chưa có `cls3ForParty` / `cls3HostLock`. Host 0.9.7 bật `?cls3` cầm Dược Sĩ + khách 0.9.6: khách nhận tin bắt đầu có `SeatBase.weapon: 'flask'` → enum đóng của máy 0.9.6 (`protocol.ts:62` bản cũ) từ chối tin, khách kẹt ở sảnh. Ngược lại khách 0.9.7 Dược Sĩ vào host 0.9.6: host gặp chiêu Dược Sĩ (từ C5) sẽ ném lỗi. Đây là việc của C11 (§6), cờ mặc định tắt nên bé chơi thường không gặp | Giữ ở C11 nhưng ghi rõ điều kiện: không giao TC chơi chung có `?cls3` trước khi C11 xong. C11 chép đúng mẫu `cls2` (không gộp hai cờ), thêm ca khách 0.9.6 (không có cờ `cls3`) vào `party6` / e2e coop |
| R3 | Thấp | `src/sim/netSnapshot.ts:65, 202, 617` | `WEAPONS` thêm 3 vũ khí ở cuối: máy 0.9.6 nhận `wp` 11..13 → `WEAPONS[i]` là `undefined` → giữ vũ khí cũ (`?? hero.weapon`), không sập. Đúng mẫu "chỉ thêm cuối" | Không cần sửa; ghi vào ca C11 |
| R4 | Thấp | `src/game/scenes/HudScene.ts:1084-1088`; `src/game/view/partyMarks.ts:16` | Chân dung HUD tìm khung `alchemist_male/female` trong atlas `icons_portraits` (chưa có), nhánh dự phòng chỉ cho `assassin` → Dược Sĩ không có chân dung (trả `null`, không sập) | C12 (Charlie): thêm dự phòng như `screens.tsx:635, 652` (tạm dùng `mage`) hoặc chờ atlas Dom |
| R5 | Thấp | `src/content/data/recipes.json:34-41, 52` | 8 công thức "bộ nghề Thành Cổ" cho Dược Sĩ trỏ sang bộ Tinh Tú của Pháp sư (`classAffinity: "mage"`, `sets.json:19`). Chấp nhận là [TẠM] của C1, nhưng không có ghi chú trong dữ liệu | C9 (Justin) thay bằng 2 bộ Dược Sĩ (PD-657); thêm test "mọi `byClass.alchemist` trỏ mẫu `cls3Only` hoặc bộ của Dược Sĩ" để không quên |
| R6 | Thấp | `src/ui/registerLobby.css:51`; `src/ui/screens.tsx:625` | Bật cả `?cls2` và `?cls3` → 5 thẻ nghề một hàng (`grid-auto-flow: column`). Chưa đo ở 667×375 | C12 (Charlie) chụp `mobile_shell` 667×375 và 932×430 với `?cls2&cls3`; chỉ là cờ thử, không chặn |
| R7 | Thấp | `src/sim/golden/scenarios.ts:15`, `src/sim/balance*.test.ts`, `tools/bench-engine.test.ts:20` | `alchemist: 'wand'` trong các bảng `WEAPON` là khoá kiểu cho tsc, không chạy kịch bản nào cho Dược Sĩ. Đúng §4 (không thêm kịch bản golden) | Không sửa. Khi C7 có 3 vũ khí thật, test đo dùng `flask` (không phải `wand`) |

## Soát theo yêu cầu thẻ
| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Golden / n = 1: chỉ thêm khoá `alchemist` ở `scenarios.ts:15` | ✅ | `git diff --stat … src/sim/golden` = 1 dòng đổi; `baseline*.json` không đổi; không kịch bản mới. `world.ts:953, 1444` (2 chỗ `swing` / `swordHit`) chỉ thêm `|| h.weapon === 'cauldron'`: nghề cũ không bao giờ có `cauldron` nên nhánh y nguyên, không rút `rng` |
| `SAVE_VERSION` 5, migrate 4→5 | ✅ | `records.ts:7` = 5; `saveBundle.ts:77-81` bước `from: 4` rỗng; `migrateData` (`saveBundle.ts:84-93`) đi tuần tự 1→2→3→4→5 nên bản v1..v4 đều lên v5 không đổi khoá (không hỏng). Bản v5 vào máy 0.9.6: báo "hãy cập nhật game" (`saveBundle.ts:122`, `characterBundle.ts:60`, `LocalGameService.ts:53`), đúng R3 của TECH |
| Giữ chuỗi migrate 1–3 dù PD-671 ghi "bỏ chuỗi 3, 2" | ✅ **Giữ là đúng** | PD-671 O2 chỉ bỏ **AC mới** cho 3/2 → 5 ("chuỗi cũ là hồi quy có sẵn, không viết AC riêng"), không ra lệnh xoá mã. Xoá bước `from: 1/2/3` thì `migrateData` ném "Thiếu bước nâng cấp save từ phiên bản 3" và bé còn bản lưu cũ (hoặc tệp xuất cũ) mất dữ liệu. Test có sẵn `talentRefund.test.ts` vẫn phủ 2→3 |
| Tắt cờ: không lộ nghề | ✅ | Chỉ một chỗ liệt kê nghề cho bé chọn: `screens.tsx:625` lọc `alchemist` theo `app.cls3`. Không chỗ UI nào khác duyệt `content.classes` (`validateEconomy.ts:46` là kiểm dữ liệu) |
| Tắt cờ: không lộ đồ `cls3Only` | ✅ | 16 / 16 mẫu mới có `cls3Only: true`; `pickTemplate` (`items.ts:186`) loại khi `classId !== 'alchemist'`, kể cả `classId: null`. Công thức `byClass.alchemist` chỉ dùng khi chính nhân vật là Dược Sĩ; `STARTER_KIT.alchemist` (`characterCommands.ts:102`) cũng vậy |
| Co-op với khách 0.9.6 | ⚠ R2 | `hello.f` chỉ thêm `cls3` khi bật (`session.ts:479`), máy cũ bỏ qua cờ lạ; `PROTOCOL_VERSION` không đổi. Luật phòng còn trống tới C11 |
| `link.ts:673` | ✅ | Thêm `cauldron` vào danh sách cận chiến, cùng công thức `world.ts:953` (dự đoán bước khớp host) |
| Lệch §6: `link.ts`, `world.ts` (2 chỗ) và 3 dòng clip `ActorView.ts` dời lên C1 | ✅ chấp nhận | Bắt buộc để C1 tự xanh: thêm `cauldron` vào `HeroWeapon` mà không thêm nhánh cận chiến thì `c.ranged['cauldron']` là `undefined` (tsc báo ở `world.ts:953`, `link.ts:673`); `HERO_CLIPS: Record<HeroWeapon>` (`ActorView.ts:112-115`) tsc đòi đủ khoá. Không đổi hành vi nghề cũ |
| Lệch §6: 16 mẫu đồ tạm có `cls3Only` | ✅ chấp nhận | Cần cho `STARTER_KIT` (`forest_flask`) và 5 công thức vũ khí `byClass` (`recipes.json:3, 4, 6, 16, 26, 44`); không có thì Dược Sĩ vào game tay không / rèn lỗi. Số chỉ số là [TẠM], C9 thay. Điều kiện: R5 |
| Chỗ `'assassin'` viết cứng còn sót (rà cả repo) | ⚠ R1, R4 | `git grep -nE "'assassin'\|assassin:" eda601ba -- src tools ':!*.test.ts' ':!src/content/data'` rồi lọc dòng không có `alchemist`: 20 dòng. Còn lỗi thật: `render3d/models.ts:105, 111` (R1), `HudScene.ts:1087` (R4). Có fallback, không lỗi: `render3d/run.ts:32-33` (`?? char.classId`, `?? '#2F6BFF'`), `CombatFeel.ts:118` (hiệu ứng hệ `am`, thuộc C6). Đúng kế hoạch thẻ sau: `classKit.ts:285` `lineFx` (C10), `talentModel.ts:200`, `talentRingLayout.ts:77` (C10; `talentTab.tsx:197` có `RING_LAYOUT[...]` kiểm nên không sập), `summary.ts:110`, `lobby.tsx:300, 537-538, 637, 798-801` (C11). Còn lại là nhánh riêng Sát Thủ (`screens.tsx:571, 645, 652, 654`, `items.ts:185`) |

## Việc giao lại (đề xuất, PIC chốt ở board)
- Justin: R1 (1 commit nhỏ trên nhánh, sau khi Hank xong C5 để khỏi đụng nhau) · R5 trong C9.
- Charlie: R4, R6 trong C12.
- Justin (Ben soát): R2, R3 trong C11.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát C1 + C2 (40 tệp) theo TECH §1, §4, §5, §6; 7 phát hiện (Cao 0 · Trung 2 · Thấp 5); kết luận Đạt có điều kiện (K-251231-673) | (Tech Lead) Ben |
