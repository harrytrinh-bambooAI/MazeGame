# Kết quả chạy TC-090 · Vòng 1 (R1) · 0.9.0 trên `origin/release/0.9.0`
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen (QT-1) · thẻ B-K-251229-304 · nhánh `qa/tc-090-r1`

**Tổng kết: 103 TC · Pass 90 · Fail 4 · Blocked 9** (TBD 0). Theo ưu tiên: P1: Pass 76/Fail 2/Blocked 6 · P2: Pass 13/Fail 1/Blocked 2 · P3: Pass 1/Fail 1/Blocked 1.
Trong số Pass có **37 ca Pass có điều kiện** (cột Ghi chú nêu phần chưa kiểm: chỉ Neon có hình, chữ ký người còn chờ, chưa chạy 1 bước phụ).

Nguồn (đọc 29/12/2026, bản mới nhất): TC `origin/docs/tc-090` · `Docs/qa/TC-090.md` v1.00 (103 TC) · US `origin/docs/us-090` · `Docs/product/US-090.md` v1.01 · quyết định B296, B297, B298, B299, B300, B301, B302 trong `.claude/DECISIONS.md` (tối đa 3 thẻ/vùng, tên "Nhà Cây"). Bản chạy: `origin/release/0.9.0` b58bc301 (package.json vẫn 0.8.4). Bản đối chiếu 0.8.4: `origin/feat/0.4.3` 2a3ade15 (chạy thật trên cổng riêng cho ca máy cũ).

## Kết luận ngắn cho QC lead / Jarvis
- **Cổng bật mặc định (X-15): chưa đạt.** 2 Fail P1 (2-3, 6-2 cùng gốc BUG-090-R1-01) + Blocked P1: 3 bộ Robot / Pha Lê / Nhà Cây chưa có hình (3-4, 3-7, 4-4, 6-1, X-4) và chính X-15. Neon + chuỗi Lời Nhắn (logic, chơi chung, máy cũ) đều đạt.
- Mọi lệnh kiểm máy xanh: golden 35/35 và diff golden 0, diff `protocol.ts` 0, `check-boundaries` OK, vitest 137 tệp/1114 test, build OK, tsc không lỗi ở mã sản phẩm.
- Chưa chạy được: X-13 (offline + Service Worker), X-14 (đồng bộ 2 máy, cần Ben), 12-8 (phát hành).

## Bug (3)
**BUG-090-R1-01 · Medium · gắn TC-090-2-3, 6-2 (P1)**: map Neon vẽ chìa khóa kiểu CŨ (trước 0.8.4).
- Bước tái hiện: (1) tạo nhân vật, chọn bộ Neon ở Rừng (🎨 → Rừng → Neon) hoặc `mapskin.choose forest neon`; (2) vào ván Rừng có nhiệm vụ tìm chìa; (3) so chìa trên sàn với chìa ở HUD / bản Gốc; hoặc mở `public/assets/atlases/tiles_neon_forest.json`: có khung `key`, `door_locked`, `chest_closed`, `exit_open`, `safe_pad`… và so ảnh với `tiles_forest`.
- Kỳ vọng (AC-090-2-3, AC-090-6-2): khung tín hiệu (cửa, chìa, rương, cổng ra, bẫy, công tắc, ô an toàn, vật nhặt) lấy từ nguồn Gốc; atlas bộ không chứa khung tín hiệu riêng.
- Thực tế: `LevelView` ưu tiên atlas bộ nên cả 16 khung tín hiệu (Làng 3) đến từ `tiles_neon_<vùng>`; 15/16 chép y hệt Gốc nhưng `key` là hình chìa cũ ở cả 5 vùng có map (Gốc đã vẽ lại ở 0.8.4: thân thép + đầu lá / pha lê). Bằng chứng: `Docs/qa/tc090-r1/img/key-goc-vs-neon-annotated.png` (hàng trên Gốc, hàng dưới Neon, khung đỏ), `Docs/qa/tc090-r1/src-frames.json` (texture nguồn từng khung trong ván). Ghi chú: B297 chép khung tín hiệu có chủ đích (R2) nên cần chốt: bỏ khung khỏi atlas Neon (để rơi về Gốc, `fs()` đã có dự phòng) hay sửa AC.
**BUG-090-R1-02 · Low · TC-090-3-8 (P2)**: thẻ bộ đã mở nhưng chưa chọn có aria-label "Bộ map Neon, vùng Rừng Đom Đóm, chọn".
- Bước: 🎨 → bất kỳ vùng → đọc `aria-label` thẻ Neon khi đang chọn Gốc.
- Kỳ vọng: không có hậu tố cho thẻ mở-chưa-chọn (chỉ "đang chọn" / "chưa mở"). Thực tế: hậu tố "chọn". Bằng chứng `Docs/qa/tc090-r1/3-4.json`. Có thể đóng bằng CR nếu PO thấy "chọn" hợp lý cho đọc màn hình.
**BUG-090-R1-03 · Low · TC-090-12-7 (P3)**: 2 commit không có dòng CHANGELOG.
- Bước: `git show <sha> -- CHANGELOG.md` cho 8 commit không merge của `origin/feat/0.4.3..origin/release/0.9.0`.
- Kỳ vọng: mỗi commit 1 dòng ở `## [Chưa phát hành]`. Thực tế: `38effdca`, `b58bc301` (commit chỉ sửa test) 0 dòng.

## Đề xuất sửa TC / tài liệu (CR, không đánh Fail)
- CR-1 (2-8, 6-3, X-1): TC chưa nêu cách đo "tương phản sàn/tường ≥3:1". Đo trung bình độ chói trong atlas: nắp tường (wall_top_*) so với sàn 4,2–4,8:1 đạt; mặt tường (wall_face_*) 1,3–2,6:1. Heather (B297) báo 3,09–3,49:1 bằng phép đo khác. Cần QC lead chốt phép đo.
- CR-2 (6-1): TC ghi 28 tên khung; danh sách nêu (floor 0..3 + floor_path + wall_top 0..15 + wall_face 0..2 + deco 0..5) = 30.
- CR-3 (8-1): TC nhắc trường `after` của chuỗi; schema `QuestChainsSchema` không có; vùng lạ chỉ bị test nội dung bắt, zod không bắt.
- CR-4 (8-5, FC-090-1-6): TC/US viết `pickQuests` nằm trong `src/sim`; thực tế ở `src/domain/quest/specs.ts` (src/sim chỉ đổi file test).
- CR-5 (3-3, 3-4): TC ghi tối đa 4 thẻ và tên "Căn Cứ Cây"; B298/B300 chốt tối đa 3 thẻ và "Nhà Cây".

## Chú giải bằng chứng (đường dẫn trong repo, mọi thứ dưới `Docs/qa/tc090-r1/`)
- [V1] vitest 8 tệp mới (mapSkins, questChains, mapSkin, chain, tileGroupFor, services/mapSkin, services/questChain, sim/quests): 65/65 pass · `logs/vitest-8-files.json`.
- [V2] vitest `src/domain src/services src/content src/game src/storage src/ui src/net src/app src/core`: 137 tệp, 1114 test pass.
- [G] `vitest run src/sim/golden`: 35 pass, 3 skip.
- [MS] e2e `tests/e2e/map_skin.spec.ts` 9/9 · [QC] e2e `tests/e2e/quest_chain.spec.ts` 7/7 (kể cả LAN 3 máy) · `logs/pw-map_skin-run1.json`, `logs/pw-quest_chain-run1.json`. Lần chạy đầu 3 ca đỏ do vite dev server nạp lại trang khi tôi thêm tệp probe vào `src/` (lỗi hạ tầng của tôi); chạy lại riêng 3 ca: pass 3/3 · [RE] `logs/pw-rerun-3-ca.json`.
- [R1] `specs/qa090r1.spec.ts` 5/5 (ma trận Neon 24 ảnh, atlas thiếu khung, thẻ từng vùng, cờ tắt/bật, giảm chuyển động) · `logs/pw-qa090r1.json` · ảnh `img/matrix-contact.jpg`, `img/matrix/*.jpg`.
- [D] `specs/qa090r1d.spec.ts` 7/7 (`?sa=24`, so ảnh cờ tắt với 0.8.4, 3 nghề, tween) · `logs/pw-qa090r1d.json`.
- [LAN] `specs/qa090r1_lan.spec.ts` 4/4: 2 máy (Neon, Gốc), 3 máy (Gốc, Neon, Neon), host 0.9.0 + máy 0.8.4 thật (vite dev của worktree `origin/feat/0.4.3` cổng 5440, relay local), Làng sau ván · `logs/pw-lan.json` · `lan-*.json` · ảnh `img/lan/`.
- [P] `probes/qa090r1.probe.test.ts` 10/10, [P2] `probes/qa090r1b.probe.test.ts` 1/1: probe vitest chạy trên `LocalGameService` + `readBundle` (không thêm vào `src/`, chỉ lưu làm bằng chứng).
- [SRC] `src-frames.json` · [ATL] đo atlas bằng Python (PIL) trên `public/assets/atlases/tiles_neon_*` so với `tiles_*`.
- Môi trường: macOS, Chromium headless (Playwright), vite dev `PW_PORT=5439`, `--project=chromium --workers=1`; chỉ save cục bộ, không server thật, không token. Load máy lúc chạy 5–18.

## Chi tiết 103 TC
| TC | Ưu | Loại | Kết quả | Bằng chứng / cách kiểm | Ghi chú |
|---|---|---|---|---|---|
| TC-090-1-1 | P1 | Tự động | **Pass** | [V1] mapSkins.test AC-090-1-1 |  |
| TC-090-1-2 | P1 | Tự động | **Pass** | [V1] mapSkins.test AC-090-1-2 |  |
| TC-090-1-3 | P1 | Tự động | **Pass** | [V1] mapSkins.test AC-090-1-3+FC-090-4-6 |  |
| TC-090-1-4 | P1 | Tự động | **Pass** | [MS] TC-090-1-4 (cờ tắt, save có cờ Neon → Gốc, không tab 🎨); [R1] X-2 (Trạm không ✉️); [D] 12-4 ảnh Căn cứ cờ tắt = 0.8.4 0 px khác |  |
| TC-090-1-5 | P2 | Tự động | **Pass** | [V1] mapSkins.test AC-090-1-5 (lỗi zod nêu đúng trường) |  |
| TC-090-1-6 | P1 | Tự động | **Pass** | CMD `git diff --stat origin/feat/0.4.3 -- src/sim` = chỉ quests.test.ts (0 dòng mã sim); `node tools/check-boundaries.mjs` → OK |  |
| TC-090-7-1 | P1 | Tự động | **Pass** | [P] TC-090-7-1: bundle không có mapskin/qchain qua readBundle → 6 vùng Gốc, SAVE_VERSION=2; CMD git diff records.ts + storage/ = 0 dòng (không migrate mới) |  |
| TC-090-7-2 | P1 | Tự động | **Pass** | [V1] service mapSkin AC-090-7-2/3 (Memory+Idb); [MS] 3-6 cờ `mapskin:forest:neon` duy nhất |  |
| TC-090-7-3 | P1 | Tự động | **Pass** | [V1] service mapSkin AC-090-7-2/3 (chọn Gốc xoá đúng vùng) |  |
| TC-090-7-4 | P1 | Tự động | **Pass** | [P] TC-090-7-4 round trip makeBundle/readBundle: cờ `mapskin:*` giữ nguyên qua 2 vòng; CMD diff records.ts/saveBundle.ts = 0 (app cũ cùng schema `flags: record<string,true>`) | Chưa chạy app 0.8.4 thật để lưu lại; kiểm bằng schema chung (không đổi so với 0.8.4) |
| TC-090-7-5 | P1 | Tự động | **Pass** | [V1] service mapSkin AC-090-7-5 (Memory+Idb) |  |
| TC-090-7-6 | P1 | Tự động | **Pass** | [P] TC-090-7-6: robot (khoá) + skinId lạ → activeSkin = null (Gốc), cờ còn; [V1] tileGroupFor "bộ khoá/bộ lạ/bộ chưa có hình" | Bước "hạ boss thì Robot tự hiện" chưa kiểm hiển thị: Robot đang `soon` (chưa có hình) nên không hiệu lực; chạy lại khi B-305 xong |
| TC-090-7-7 | P2 | Tự động | **Pass** | [V1] tileGroupFor "nhiều cờ cùng vùng: lấy bộ đầu theo thứ tự khai báo" | Hiện chỉ Neon có hình nên nhánh nhiều bộ mới kiểm ở mức hàm |
| TC-090-2-1 | P1 | Tự động | **Pass** | [V1] tileGroupFor.test "Gốc khi cờ tắt / không cờ / bộ khoá / bộ lạ / bộ chưa có hình" |  |
| TC-090-2-2 | P1 | Tự động | **Pass** | [V1] tileGroupFor.test "Neon ở cả 6 vùng" | 6/6 dòng Neon; 3 dòng Robot/Pha Lê/Nhà Cây chờ hình (`soon`) |
| TC-090-2-3 | P1 | Tự động | **Fail** | [SRC] src-frames.json: trong map Neon rừng, key/door_locked/chest_closed/exit_open/safe_pad đều lấy từ texture `tiles_neon_forest` (không phải Gốc); img/key-goc-vs-neon-annotated.png | BUG-090-R1-01: khung tín hiệu nằm trong atlas Neon và `key` là hình CŨ (trước 0.8.4); Expected: khung tín hiệu từ nguồn Gốc |
| TC-090-2-4 | P1 | Tự động | **Pass** | [MS] TC-090-2-4 (rerun [RE] pass; lần 1 đỏ do trang dev server bị nạp lại khi tôi thêm tệp probe vào src, không phải lỗi sản phẩm) |  |
| TC-090-2-5 | P2 | Tự động | **Pass** | [R1] TC-090-2-5: route cắt wall_top_7 + deco_3 khỏi atlas Neon → vào map, tileset Neon, `textures.has` Neon=false/Gốc=true, 0 lỗi console; img/2-5-missing-frames.png | Chưa chơi tới cổng ra (chỉ vào map + soi texture); khung Gốc cùng tên có sẵn |
| TC-090-2-6 | P2 | Tự động | **Pass** | [MS] TC-090-2-6 (chặn tiles_neon_forest → Gốc, thẻ Neon ⚠ hiện) [RE] |  |
| TC-090-2-7 | P2 | Tự động | **Pass** | [MS] TC-090-2-3/7-2: chỉ request `tiles_neon_forest`, 0 atlas bộ khác; CMD đo KB: tiles_neon_forest 1x 66 KB (png+json), @2x 137 KB | Phần treebase/village chưa kiểm (Nhà Cây chưa có hình) |
| TC-090-2-8 | P1 | Tự động | **Pass** | [R1] ma trận 24 ảnh Neon (6 vùng × 2 khổ × ngày/đêm) img/matrix-contact.jpg + matrix/*.jpg: vẽ đủ, 0 lỗi console, không cuộn dọc; [MS] 2-8 Rừng+Mỏ; đo atlas: sàn / nắp tường (wall_top) 4.2–4.8:1 | CR-1: mặt tường (wall_face) 1.3–2.6:1 (<3:1) theo phép đo trung bình độ chói; TC chưa nêu phép đo (Heather báo 3,09–3,49). Làng không có đêm (phase=day cả hai khổ). Giảm chuyển động: xem 6-6 |
| TC-090-2-9 | P1 | Tự động | **Pass** | [G] vitest src/sim/golden 35 pass/3 skip; CMD diff src/sim/golden = 0 dòng; [V2] sim va chạm trong 137 tệp xanh |  |
| TC-090-4-1 | P1 | Tự động | **Pass** | [V1] mapSkin.test US-090-4 (nhân vật mới: Neon mở, 3 bộ kia khoá) |  |
| TC-090-4-2 | P1 | Tự động | **Pass** | [V1] mapSkin.test (boss:moss_bear mở Robot + Nhà Cây, Pha Lê khoá) | Tên bộ thực: Nhà Cây (không phải "Căn Cứ Cây") theo B300 |
| TC-090-4-3 | P1 | Tự động | **Pass** | [V1] mapSkin.test (boss:crystal_crab chỉ mở Pha Lê) |  |
| TC-090-4-4 | P1 | Tự động | **Blocked** | — | Thẻ Robot / Nhà Cây không hiện trong 🎨 (đánh dấu `soon`, chưa có hình: AC-090-3-4/3-7/4-4). Chạy lại sau B-305 |
| TC-090-4-5 | P1 | Tự động | **Pass** | [V1] service mapSkin AC-090-4-5 (LOCKED, không ghi cờ) Memory+Idb |  |
| TC-090-4-6 | P1 | Tự động | **Pass** | [V1] mapSkins.test FC-090-4-6 (unlock whitelist `boss:<id>`); [P] TC-090-4-6 quét mapSkin.ts + chain.ts: 0 random/Date/timer |  |
| TC-090-3-1 | P1 | Tự động | **Pass** | [MS] 3-1..: tab 🎨 liền sau tab Đồng hành (base-tab-pet.nextElementSibling = base-tab-mapskin); [R1] X-2: HUD không có 🎨/mapskin; [MS] TC-090-1-4: cờ tắt không có tab | Chọn hành trình: kiểm bằng DOM, 0 phần tử mapskin |
| TC-090-3-2 | P1 | Tự động | **Pass** | [MS] map_skin 667×375 + 932×430: 6 role=tab "Vùng …" ≥ 52×52 |  |
| TC-090-3-3 | P1 | Tự động | **Pass** | [MS] radiogroup "Bộ map vùng …", thẻ đầu `mapskin-card-orig`, thẻ ≥140×120 | Tối đa 3 thẻ/vùng theo B298 (TC ghi ≤4) |
| TC-090-3-4 | P1 | Tự động | **Blocked** | [R1] 3-4.json: thực tế 6/6 vùng = Gốc + Neon (+ô trống mờ); không thẻ Robot / Pha Lê / Nhà Cây | Chờ hình 3 bộ (B-305). Phần Gốc/Neon đúng bảng |
| TC-090-3-5 | P3 | Tự động | **Pass** | [R1] img/3-5-swamp-cards.png: Đầm = Gốc + Neon + ô trống mờ ✨ (icon, 0 chữ) |  |
| TC-090-3-6 | P1 | Tự động | **Pass** | [MS] map_skin 3-6: bấm Neon → đổi ngay, 0 hộp thoại, aria-checked, cờ `mapskin:forest:neon`, vào Rừng vẽ Neon |  |
| TC-090-3-7 | P1 | Tự động | **Blocked** | — | Không có thẻ khoá để bấm (3 bộ `soon` bị ẩn). Chờ hình |
| TC-090-3-8 | P2 | Tự động | **Fail** | [R1] 3-4.json: thẻ Neon (mở, chưa chọn) aria-label = "Bộ map Neon, vùng Rừng Đom Đóm, chọn"; [MS] "…, đang chọn" đúng | BUG-090-R1-02 (Low): TC kỳ vọng thẻ mở-chưa-chọn không có hậu tố; thực tế có "chọn". Dạng "chưa mở" chưa kiểm (chờ 3-7). Có thể là CR nếu PO chấp nhận hậu tố |
| TC-090-3-9 | P2 | Tự động | **Pass** | [MS] TC-090-2-6 (⚠ trên thẻ Neon + map Gốc) |  |
| TC-090-3-10 | P1 | Tự động | **Pass** | [MS] 3-10 hai khổ: scrollHeight ≤ innerHeight, nút ≥44 trong màn; [D] `?sa=24,24,24,24` ×2 khổ: 8 nút 🎨 + 5 nút Trạm đều trong vùng an toàn, 0 cuộn; img/sa-*.png |  |
| TC-090-3-11 | P2 | Tự động | **Pass** | [MS] tr:0 (0 transition/animation trong .mapskin); [D]/[R1] reducedMotion: document.getAnimations() = 0 sau đổi bộ |  |
| TC-090-3-12 | P1 | Tự động | **Pass** | [MS] 3-12: 0 input/textarea/a[href]/giá; chữ thẻ ≤2 từ |  |
| TC-090-6-1 | P1 | Tự động | **Blocked** | CMD Python: 6/6 atlas Neon đủ 30 khung nền (4+1+16+3+6) + @2x json/png | CR-2: TC ghi 28 tên, danh sách thực 30. 3 bộ còn lại chưa có atlas → TC đỏ theo Expected; chờ hình |
| TC-090-6-2 | P1 | Tự động | **Fail** | [ATL] mỗi atlas Neon (5 vùng có map) chứa 16 khung tín hiệu, Làng 3 (exit_closed, exit_open, safe_pad); 15/16 giống hệt Gốc, `key` khác (hình cũ); img/key-goc-vs-neon-annotated.png | BUG-090-R1-01. Heather (B297) chép khung tín hiệu theo R2 có chủ đích, nhưng AC-090-6-2 cấm; cần PO/Jarvis chốt: sửa AC hay bỏ khung khỏi atlas |
| TC-090-6-3 | P1 | Tự động | **Pass** | [R1] ma trận 24 ảnh Neon: cửa/vật nhặt/quái/bẫy/công tắc nổi trên sàn tối (xem matrix-contact.jpg); đo nắp tường ≥4.2:1 | Chỉ Neon (3 bộ chờ hình); CR-1 về phép đo |
| TC-090-6-4 | P2 | Thủ công | **Pass** | [ATL] atlas Neon: 6152/68800 px khung tường = #14122B ±3 (cả 6 vùng); ảnh matrix: không hồng phấn/mặt cười | Chỉ Neon; chữ ký Designer (Dom/Heather) còn chờ: kiểm tay bằng ảnh img/matrix-contact.jpg |
| TC-090-6-5 | P2 | Tự động | **Pass** | [D] img/6-5-contact.png: Hộ vệ/Xạ thủ/Pháp sư trên sàn Neon đều nhận ra nghề; sàn tối, cyan chỉ ở viền tường | Chưa chụp lúc ra chiêu; Designer duyệt còn chờ |
| TC-090-6-6 | P2 | Tự động | **Pass** | [D] 6-6b cùng seed: tween Gốc = Neon = 2 (Image); [R1] X-12: document.getAnimations() = 0 | 2 tween Image có cả ở Gốc (không do bộ map), không rõ là hiệu ứng nào; chưa so khung ảnh 200 ms |
| TC-090-5-1 | P1 | Tự động | **Pass** | [LAN] 2be: A Neon `tiles_neon_forest`, B `tiles_forest`; cùng level id + nhiệm vụ; 0 lỗi; img/lan/2be-*.png |  |
| TC-090-5-2 | P1 | Tự động | **Pass** | CMD git diff protocol.ts = 0; [V1] mapSkin.test "src/net không nhắc mapskin"; [LAN] 2be/3be/old: 0 khung WebSocket chứa mapskin/skin/qchain (3 trang × 3 ca) |  |
| TC-090-5-3 | P1 | Tự động | **Pass** | [LAN] old: host 0.9.0 (Neon, L1 mở) + máy 0.8.4 thật (worktree origin/feat/0.4.3, 2a3ade15, cổng 5440): 90 s chơi, net ok, 0 lỗi console cả hai, máy cũ `tiles_forest` | 90 s thay vì 2 phút |
| TC-090-5-4 | P1 | Tự động | **Pass** | CMD golden diff = 0, src/sim 0 dòng mã; vitest partyScale/partyScaleTable/creepScale/addSeat 42 pass; src/party 15 tệp pass | Chỉ số quái/boss không phụ thuộc bộ (bộ không vào sim); không chạy so số liệu ván 3 bé có/không cờ |
| TC-090-8-1 | P1 | Tự động | **Pass** | [P2] TC-090-8-1: tệp thật OK; 3 bản hỏng → lỗi nêu `chains.0.steps`, `chains.1.steps.1.template`, `chains.2.region`; [V1] questChains.test AC-090-8-1 (vùng/biến thể có thật) | CR-3: TC nhắc trường `after`, schema không có; vùng lạ không bị zod bắt mà bị test nội dung bắt |
| TC-090-8-2 | P1 | Tự động | **Pass** | [V1] chain.test AC-090-8-2; service questChain AC-090-10-6 (nhảy cóc bị từ chối) |  |
| TC-090-8-3 | P1 | Tự động | **Pass** | [P] TC-090-8-3 (thắng → đúng 1 cờ qchain:L1:1); [QC] 10-6/7/12 |  |
| TC-090-8-4 | P1 | Tự động | **Pass** | [QC] AC-090-8-4 (làm xong nhiệm vụ nhưng không thắng → 0 cờ, bước vẫn mở lại) | Kiểm 1 cách thua; thoát/ván thua khác chưa chạy riêng |
| TC-090-8-5 | P1 | Tự động | **Pass** | [V1] pickQuests tests; CMD check-boundaries OK; grep Math.random|Date.now trong src/sim (mã, trừ test) = 0; [P] src/sim/quests.ts không nhắc chainId/qchain | CR-4: pickQuests ở src/domain/quest/specs.ts, không phải src/sim |
| TC-090-8-6 | P1 | Tự động | **Pass** | [P] TC-090-8-6/8-6b: save cũ có MQ01-01 + Rừng → nextStep L1=1, L2..L5 đóng; mở đủ vùng → [1,1,1,1,1]; SAVE_VERSION=2 |  |
| TC-090-8-7 | P1 | Tự động | **Pass** | [V1] chain.test FC-090-8-7; [V1] pickQuests "cờ tắt: chain hợp lệ bị bỏ qua"; [R1] X-2: cờ tắt Trạm 0 ✉️, cờ flags không xoá |  |
| TC-090-9-1 | P1 | Tự động | **Pass** | [V1] quests.test AC-090-9-1: 200 seed × 6 vùng × 3 độ khó × 1/2/3 nhiệm vụ giống 0.8.4 (danh sách + RNG sau gọi) |  |
| TC-090-9-2 | P1 | Tự động | **Pass** | [V1] quests.test AC-090-9-2 |  |
| TC-090-9-3 | P1 | Tự động | **Pass** | [G] golden 35 pass; diff golden = 0 |  |
| TC-090-9-4 | P1 | Tự động | **Pass** | [V1] quests.test FC-090-9-4 (chain lạ/đã xong → đường cũ, không ném lỗi) |  |
| TC-090-10-1 | P1 | Tự động | **Pass** | [V1] questChains.test AC-090-10-1 |  |
| TC-090-10-2 | P1 | Tự động | **Pass** | [V1] questChains.test AC-090-10-2 |  |
| TC-090-10-3 | P1 | Tự động | **Pass** | [V1] chain.test AC-090-10-3 |  |
| TC-090-10-4 | P1 | Tự động | **Pass** | [V1] chain.test AC-090-10-4 |  |
| TC-090-10-5 | P1 | Tự động | **Pass** | [V1] chain.test AC-090-10-5 |  |
| TC-090-10-6 | P1 | Tự động | **Pass** | [QC] TC-090-10-6/7/12 (rerun [RE] pass): L1..L5 cờ tuần tự, thưởng một lần | Lần 1 đỏ do trang nạp lại khi tôi thêm tệp vào src (HMR), không phải lỗi sản phẩm |
| TC-090-10-7 | P1 | Tự động | **Pass** | [QC] TC-090-10-6/7/12 (L1..L5) + X-16 | Tiến độ MQ không đổi vì chuỗi: kiểm gián tiếp (cờ story không bị đụng) |
| TC-090-10-8 | P1 | Tự động | **Pass** | [QC] LAN 3 bé (A,B có L1, C chưa) + [P] TC-090-10-8: một mình xong L2 có escort (3 bước) | Ca 3 bé L4 chưa chạy riêng |
| TC-090-10-9 | P2 | Thủ công | **Pass** | [V1] questChains.test AC-090-10-9 (0 thoại trong dữ liệu chuỗi) | Kiểm tay: chạy chuỗi với thoại rỗng = chạy được (QC e2e); chữ ký PO còn chờ |
| TC-090-10-10 | P1 | Tự động | **Pass** | [QC] Trạm 667×375 + 932×430: ô chuỗi icon trước chữ, ≥44, 0 cuộn dọc; [D] ?sa=24 trong vùng an toàn | Chưa có hộp thoại nhận/trả nhắn (thoại T.B.D): kiểm ô vào chuỗi ở Trạm |
| TC-090-10-11 | P1 | Tự động | **Pass** | [V1] service questChain AC-090-10-11 (so hàm thưởng hợp đồng Trung bình theo vùng) |  |
| TC-090-10-12 | P1 | Tự động | **Pass** | [V1] service questChain AC-090-10-12 (title:nguoi_chuyen_thu 1 lần); [QC] 10-12 |  |
| TC-090-10-13 | P1 | Tự động | **Pass** | [P] TC-090-10-13: 3 nghề, characterStats/Power có/không cờ title bằng nhau; [V1] FC-090-10-13 |  |
| TC-090-10-14 | P1 | Tự động | **Pass** | [V1] questChains.test FC-090-10-14 (0 trường prob/chance/timer/streak); [P] quét chain.ts: 0 random | Chữ ký PO còn chờ |
| TC-090-11-1 | P1 | Tự động | **Pass** | [QC] LAN 11-1: A, B đều ghi `qchain:L1:1` |  |
| TC-090-11-2 | P1 | Tự động | **Pass** | [QC] LAN 11-2: C chưa mở → 0 cờ chuỗi, vẫn nhận thưởng hợp đồng thường |  |
| TC-090-11-3 | P1 | Tự động | **Pass** | [LAN] old: máy 0.8.4, QuestSpec bước L1 chơi như thường, thắng ván → victory ở cả 2, host ghi `qchain:L1:1`, 0 lỗi |  |
| TC-090-11-4 | P1 | Tự động | **Pass** | CMD diff protocol.ts = 0; golden diff = 0; [LAN] 0 khung chứa `qchain` |  |
| TC-090-12-1 | P1 | Tự động | **Pass** | [G] + CMD diff golden = 0 |  |
| TC-090-12-2 | P1 | Tự động | **Pass** | CMD `node tools/check-boundaries.mjs` → boundaries: OK; grep Math.random|Date.now trong mã src/sim (trừ test) = 0 |  |
| TC-090-12-3 | P1 | Tự động | **Pass** | [V2] vitest 137 tệp/1114 test (domain, services, content, game, storage, ui, net, app, core) xanh; sim: golden + quests + party*; CMD `npm run build` OK; tsc 0 lỗi ở mã sản phẩm | `vitest related` báo "No affected test files" nên chạy theo thư mục |
| TC-090-12-4 | P1 | Tự động | **Pass** | [D] 12-4: cờ tắt vs bản 0.8.4 thật (cổng 5440): thẻ Căn cứ pet/bag 0 px khác (>16), cùng tab (không 🎨); [R1] Trạm 0 ✉️ | Ảnh HUD chưa so |
| TC-090-12-5 | P1 | Tự động | **Pass** | [MS] + [QC] + [D]: màn 🎨 và ô Trạm ở 667×375 / 932×430: 0 cuộn dọc, nút ≥44, icon trước chữ, ?sa=24, tween/transition 0 | Chưa có màn hộp thoại chuỗi riêng |
| TC-090-12-6 | P1 | Tự động | **Pass** | [MS] 3-12 quét DOM; grep mapSkinTab/mapSkin/chain/2 JSON: 0 input/textarea/streak/ranking/countdown/loot box; [V1] FC-090-10-14 | Chữ ký PO còn chờ |
| TC-090-12-7 | P3 | Thủ công | **Fail** | CMD `git show <sha> -- CHANGELOG.md` cho 8 commit không merge: 6 có 1 dòng, 2 commit chỉ test (38effdca, b58bc301) 0 dòng | BUG-090-R1-03 (Low, P3) |
| TC-090-12-8 | P2 | Thủ công | **Blocked** | CMD package.json = 0.8.4, chưa có mục [0.9.0] / tag v0.9.0 | Bước phát hành của Jarvis; chạy lại sau khi release |
| TC-090-X-1 | P1 | Tự động | **Pass** | [R1] ma trận 24 ảnh Neon (6 vùng × 2 khổ × ngày/đêm) matrix-contact.jpg: tileset đúng, 0 cuộn dọc, 0 lỗi console | Chỉ Neon (12 tổ hợp bộ/vùng còn lại của 36 chờ hình); Làng không có đêm; CR-1 |
| TC-090-X-2 | P1 | Tự động | **Pass** | [R1] X-2: mặc định (không chèn) 🎨 + ô ✉️ có; cờ chuỗi tắt → 0 ✉️; bật lại → 1; [MS] 1-4 cờ tắt: 0 tab 🎨, Gốc |  |
| TC-090-X-3 | P1 | Tự động | **Pass** | [P] TC-090-X-3: save cũ → chọn Neon rừng + L1 bước 1: cờ mới chỉ `mapskin:forest:neon` + `qchain:L1:1`; trang bị/vùng/tên giữ nguyên; SAVE_VERSION=2 | Vàng/EXP đổi do thưởng L1 (đúng thiết kế) |
| TC-090-X-4 | P1 | Tự động | **Blocked** | — | Cần thẻ Robot/Nhà Cây/Pha Lê hiện sau hạ boss. Phần domain đúng ở 4-2/4-3 |
| TC-090-X-5 | P1 | Tự động | **Pass** | [LAN] 2be (Neon, Gốc), 3be (Gốc, Neon, Neon): mỗi máy bộ riêng, lưới giống, 0 gói mapskin | Ca 1 bé: LAN host một mình không bắt đầu được ("cần thêm bạn"); chơi một mình xem [MS]. Robot/Căn Cứ Cây thay bằng Neon/Gốc |
| TC-090-X-6 | P2 | Tự động | **Pass** | [LAN] X-6 : A(Neon) về Làng `tiles_neon_village`, B `tiles_village`, 0 lỗi | Thay Căn Cứ Cây bằng Neon (chưa có hình); không có "Làng chung" hợp nhất: mỗi máy vào làng của mình (qua app.enterVillage, không bấm nút); không so vị trí NPC |
| TC-090-X-7 | P1 | Tự động | **Pass** | [QC] LAN: A,B có L1, C chưa → A,B `qchain:L1:1`, C 0 cờ, thưởng thường | Ca 1 bé và 2 bé chạy ở [QC]/[LAN]; chưa lặp riêng |
| TC-090-X-8 | P1 | Tự động | **Pass** | [R1] 3-4.json (thẻ 6 vùng) + [MS]/[R1] ma trận: chọn Neon → tileset `tiles_neon_<vùng>` 6/6; [MS] chọn Gốc → `tiles_<vùng>` | Chỉ Neon |
| TC-090-X-9 | P1 | Tự động | **Pass** | [V1] quests.test: không chain (cờ tắt / không chuỗi mở) giống bit 0.8.4; (c) AC-090-9-2 |  |
| TC-090-X-10 | P1 | Tự động | **Pass** | [MS] 3-12 + [V1] questChains FC-090-10-14 + mapSkins 4-6 + quét grep | Chữ ký PO còn chờ |
| TC-090-X-11 | P1 | Tự động | **Pass** | [G] golden 35 pass; CMD diff golden + src/net/protocol.ts = 0 |  |
| TC-090-X-12 | P2 | Tự động | **Pass** | [R1] X-12 (reducedMotion): getAnimations()=0 sau đổi bộ, vào map Neon; [D] 6-6b tween = Gốc | Hộp thoại chuỗi: dùng ô Trạm (không có hộp thoại riêng) |
| TC-090-X-13 | P2 | Thủ công | **Blocked** | CMD dist/sw.js: cache `mca-<VERSION>-r4` (VERSION = băm bản dựng) + liệt kê tiles_neon_* → nâng bản dùng cache mới (tĩnh); thử e2e offline 2 lần không ra (spec specs/qa090r1c-offline-NOT-DONE.spec.ts treo ở bước đăng ký SW trên bản build chế độ test) | Chưa kiểm bước 2–4 (offline, xoá atlas). Cần kiểm tay trên máy thật; chạy lại |
| TC-090-X-14 | P3 | Thủ công | **Blocked** | [P] round trip 7-4 (cờ giữ qua schema chung) | TC ghi cần xác nhận cơ chế đồng bộ nhân vật với Ben; không có máy 0.8.3 đồng bộ để chạy |
| TC-090-X-15 | P1 | Thủ công | **Blocked** | CMD src: MAP_SKIN_LIVE = true, questChains.live = true (mặc định BẬT); 84 TC P1 hiện: 2-3 Fail, 6-2 Fail, 3-4/3-7/4-4/6-1/X-4 Blocked | Cổng: Expected "BẬT mặc định chỉ khi P1 = 100% Pass". Chưa đạt ở R1 → QC lead / Jarvis quyết; chạy lại R2 sau khi sửa BUG-090-R1-01 và có hình 3 bộ |
| TC-090-X-16 | P1 | Tự động | **Pass** | [QC] TC-090-X-16: MQ01-01 → boss Rừng/Mỏ/Đầm/Thành Cổ mở L1→L5 đúng thứ tự |  |

## Lịch sử
- v1.00 · 2026-12-29 · Lần chạy đầu 103 TC trên release/0.9.0 b58bc301; 3 bug, 5 CR · (Tester) Helen (QT-1) · B-K-251229-304.
