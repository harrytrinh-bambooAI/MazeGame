Phiên bản: v1.00 · 2026-12-29

# TC-091 · Lượt R1 · Tiara (Tester, QT-3) · US-091-8, 9, 10, 11, 12

Nhánh chạy: `origin/release/0.9.1` (8e472e4f), Trấn Phái bật (`talents.json live:true`). TC: `origin/docs/tc-091:Docs/qa/TC-091.md`. US: `Docs/product/US-091.md` v1.01.
Chốt Jarvis áp dụng: B311 (8 ô điểm, 2 ô xám không số; nút Tẩy ẩn ngoài Làng), B314 / B315 ("ở Làng" = Căn cứ hoặc ván Làng; chỉ mua / tẩy ở Làng), B317 (tên tham số theo LaneParams của sim).
Khổ chụp: 667×375 và 932×430. Đường dẫn bằng chứng tính từ gốc worktree; `T/` = `Docs/qa/tc091-r1/tiara/`.

## Tổng kết (44 TC)

| Kết quả | Số TC |
|---|---|
| Pass | 30 |
| Pass* (Pass phần máy kiểm; còn bước người ký hoặc mới kiểm ở mức dịch vụ, nêu ở cột Ghi chú) | 11 |
| Fail | 3 (TC-091-9-1, TC-091-11-1, TC-091-12-5; 2 bug) |
| Blocked / UT / TBD | 0 |

Theo US: US-8 6 Pass + 3 Pass* · US-9 5 Pass + 2 Pass* + 1 Fail · US-10 6 Pass + 3 Pass* · US-11 6 Pass + 1 Pass* + 1 Fail · US-12 7 Pass + 2 Pass* + 1 Fail.

Lệnh kiểm đã chạy (số thật):
- vitest vùng US 8–12: 8 tệp, 88/88 xanh (`T/vitest-us8-12.log`); vitest vùng engine / content / domain (13 tệp): 92 xanh + 1 bỏ qua (bench).
- e2e có sẵn `talent_tab / talent_trial / talent_gauge / talent_fx` (chromium, 667×375 + 932×430, 1 worker): 54/56 xanh (`T/e2e-talent.log`). 2 đỏ là ca cũ `Dữ liệu Lối hỏng / cờ tắt` (talent_tab.spec.ts:211, mỗi khổ một ca) còn đòi `app.content.talents.live === false` trong khi `talents.json` đã `live:true`: kỳ vọng của test lỗi thời, không phải lỗi sản phẩm; thuộc US-1 (Helen).
- Ca tự viết (spec đặt trong `T/`): `s8.probe.test.ts` 5/5 · `count91.probe.test.ts` 3/3 (1 ca chỉ ghi số đo) · `scan91.probe.test.ts` 5/5 · `tiara.spec.ts` 17/18 (đỏ duy nhất = 11-1, đúng là bug, `T/e2e-tiara-final.log`) · `trial.spec.ts` 12 nhiệm vụ chạy thật · `lan10.spec.ts` 1/1. Cấu hình: `vitest.tiara.config.ts`, `playwright.tiara.config.ts`.

## Bảng 44 TC

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| TC-091-8-1 | Pass | vitest `src/services/local/talents.test.ts` AC-091-8-1 ✓ (`T/vitest-us8-12.log`); `T/s8.log` dòng `CỜ 0.9.1`: sau mua T1–T3 + `talent.pick` có `tal:guardian:khien_day_len.t0..t3` + `mastery` | Nghề khác không đổi (test dịch vụ đọc cờ Kem / Bơ). |
| TC-091-8-2 | Pass | e2e `tiara.spec.ts` 8-2/8-3 ở 2 khổ (`T/e2e-tiara-final.log`): trước `tal t1,t2,t3 + mastery:2`, vàng 500; sau Tẩy chỉ còn `mastery:2`, vàng 500, điểm "đã dùng 0 trên 8, còn 6"; ảnh `T/shots/8-2-lang-co-nut-667x375.png`, `…-932x430.png`; vitest AC-8-2/8-3 ✓ | `tal:*.t0` là cờ ngầm (T0 mặc định, không ghi cờ) nên "giữ T0" = nút T0 vẫn "đã mở". |
| TC-091-8-3 | Pass | e2e: (a) ván Rừng `T/shots/8-3-van-rung-khong-nut-667x375.png`, (b) ván Mỏ `8-3-van-mo-khong-nut-*.png` → 0 nút `talent-reset`; (c) Căn cứ và ván Làng (`enterVillage`) có nút `8-3-van-lang-*.png`; lệnh `talent.respec` trực tiếp với levelId `gen:forest:*`, `gen:crystal_mine:*|0`, `boss:forest_a` → cờ không đổi | Áp chốt B311/B315. |
| TC-091-8-5 | Pass | vitest `talents.test.ts` AC-8-5 ✓; `T/s8.log`: T0 chỉ có cờ sau `talent.pick`; tên Lối ở ảnh tab: Khiên Dày Lên / Sét Nhảy / Dấu Chồng (`T/shots/12-9-*-1-tab-loi.png`) |  |
| TC-091-8-6 | Pass | `T/s8.probe.test.ts` + `T/gen090.probe.test.ts`: save sinh bằng mã THẬT tag v0.9.0 (worktree riêng) mở bằng 0.9.1 `live:true`: T0 "đã mở", T1 📜 (quest), T2–T4 prev; điểm 0/8; ⭐ 0; 0 cờ tal/mastery; so characters/items/stacks/grants/sales/shops/mazes/ledger trước = sau (`T/s8.log` dòng STATES) | Fixture thực tế: Sữa cấp 50 (dev.grant 50 triệu EXP), vàng 12345, 71 cờ truyện, 1 đồ; không có bộ đồ/chiêu kho nhiều như D-OLD090 nên các phần đó chỉ kiểm qua so băm nguyên bản ghi. |
| TC-091-8-7 | Pass* | `T/gen090.probe.test.ts` bước 2: app 0.9.0 thật (mã tag v0.9.0) mở save 0.9.1 có `tal:t0..t3` + `mastery:1`, chạy 1 lệnh (vàng/EXP), lưu lại; đọc bằng 0.9.1: 5 cờ trước = 5 cờ sau, diff rỗng (`T/s8.log` dòng `CỜ SAU 0.9.0`) | Pass* vì chạy ở mức dịch vụ lưu của 0.9.0, chưa bật giao diện 0.9.0 trên cổng riêng để chơi 1 ván. |
| TC-091-8-8 | Pass | e2e `tiara.spec.ts` 8-8 ×2 khổ: cờ tắt → 0 nút tab Lối, `world.engines` = false, không đồng hồ; sau F5 `tal:t1` + `mastery:2` còn; bật lại → "đã dùng 1 trên 8", 2 ⭐; ảnh `T/shots/8-8-co-tat-khong-tab-*.png`; vitest AC-8-8 ✓ |  |
| TC-091-8-9 | Pass* | `T/s8.probe.test.ts` 8-9: `SyncedAccountStore` với cờ `tal/mastery` cho kết quả y hệt cờ `boss:*` (máy B mới hơn → pulled / pulled; máy A mới hơn → pushed / pushed); ⭐ đọc trên bản thắng = mức lớn nhất | Luật có sẵn là thay cả save theo tiến độ / thời gian (không ghép cờ). Hệ quả cần PO biết: máy A (T1, ⭐2) mới hơn máy B (T1+T2, ⭐3) thì T2 và ⭐3 của B bị ghi đè. Giống mọi cờ khác nên không tính lỗi. |
| TC-091-8-10 | Pass* | vitest FC-8-10 ✓; e2e `tiara.spec.ts` 8-10: sau pick/buy/mastery/respec mọi cờ `tal|mastery` = `true`; request mới: 0 (chỉ POST nội bộ `/__mca_log` của khung ghi nhật ký dev, đã loại) | "PO ký" chưa có. |
| TC-091-9-1 | Fail | `T/count91.probe.test.ts`: 2 bé (LAN + TÍCH): TÍCH 14 kích hoạt đã xử → 112 `enemyHit eng` (8 quái/vụ nổ); LAN 24 kích hoạt → 21 hit; `MazeScene.engHits` đếm `enemyHit eng` rồi gọi `talent.mastery` khi rời ván; không có bộ đếm (bé, Lối) trong kết quả ván; không có `src/sim/engines/count.test.ts` | BUG-T091-2. |
| TC-091-9-2 | Pass | vitest `talents.test.ts` AC-9-2 ✓; `talents.test.ts` dịch vụ `talent.mastery chỉ tăng ⭐ Lối của nghề mình` ✓ |  |
| TC-091-9-3 | Pass | vitest AC-9-3 ✓ (đếm 100 000: tăng ≤ `capPerRun` = 1; từ ⭐4 tối đa 5); `T/s8.log`: `talent.mastery` đếm 1e6 → ⭐1 sau một ván |  |
| TC-091-9-4 | Pass* | `T/scan91.probe.test.ts`: ⭐3 ở +0/+1/+7/+60/+365 ngày = [3,3,3,3,3] (đổi giờ hệ thống, xuất / nhập / mở lại); mã mastery/talents/talentCommands không có `Date.now`/`new Date`/`Math.random`; 6 tệp UI Trấn Phái không có chữ đếm ngược / streak / hạn | "PO ký" chưa có. |
| TC-091-9-5 | Pass | vitest AC-9-5/9-6 ✓; e2e tẩy: `mastery:2` còn nguyên (`SAU TẨY` trong `T/e2e-tiara-final.log`); cờ theo nghề nên đổi nghề không đụng |  |
| TC-091-9-6 | Pass | vitest AC-9-6 ✓ (⭐2→3 ghi `…:3`, `…:2` giữ, đọc = 3) |  |
| TC-091-9-7 | Pass | vitest AC-9-7 ✓ (perStar: Khiên cap +1 / radius +0,1; Sét jumps +1 / range +0,2; hệ số sát thương đơn không đổi ở ⭐0..5) |  |
| TC-091-9-8 | Pass* | `T/scan91.probe.test.ts` 9-8: mã mastery không có phép trừ; `masteryAfterRun` (đếm 0 hoặc lớn) ≥ ⭐ hiện tại với ⭐ 0,1,3,5; vitest FC-9-8 ✓; `talent.mastery` chỉ gọi khi rời ván có `engHits > 0` | Chưa chơi thật ván thua / thoát giữa chừng để đọc ⭐; "review" chưa có. |
| TC-091-10-1 | Pass | vitest AC-10-1 ✓; chạy thật 12 nhiệm vụ bằng `app.startStory`: vào đúng vùng (Rừng / Mỏ / Đầm / Thành) (`T/e2e-tiara-10.log`, `T/e2e-tiara-10b.log`) |  |
| TC-091-10-2 | Pass | vitest AC-10-2 ✓; trong ván thật: Gan = `st_elite`; Trí = `st_rotate` rồi `st_defeat` (sau bước 1); Đội = `st_defeat` "Giữ cổng một mình"; Lòng = `st_defeat` rồi `st_elite` "Hạ chủ phòng nhỏ"; ảnh `T/shots/10-trial-*.png` |  |
| TC-091-10-3 | Pass | e2e `talent_trial.spec.ts` AC-10-3 ×2 khổ ✓ (cấp 10 thấy Thử Gan; cấp 40 đủ 4 dòng, không cuộn); vitest AC-10-3 ✓; cờ tắt 0 dòng (talent_trial AC-1-1 ✓) |  |
| TC-091-10-4 | Pass | Chạy thật: vào Thử Gan, hạ tinh anh → cờ `story:TL-<nghề>-10` bật (guardian, mage, ranger; ranger lần 1 probe giết hụt, lần 2 xong; `T/e2e-tiara-10b.log`, `-10c.log`); `talent_trial` AC-10-4 ✓ (thông báo mở tầng), `talent_fx` AC-10-4 ✓ (HUD nhắc 📜, hết khi xong); vitest AC-10-4/5 ✓ | Thử Đội cũng xong thật (6/6, cờ bật; `T/e2e-tiara-10d.log`). |
| TC-091-10-5 | Pass | vitest AC-10-5 + `talentModel.test.ts` AC-12-4/10-5 ✓; e2e `talent_tab` 12-4 ×2 khổ ✓ (📜 ở cấp 10, 🔒 ở cấp 9) |  |
| TC-091-10-6 | Pass* | `T/lan10.spec.ts` (phòng 2 người, relay thật): bé A nhận Thử Đội → vào ván một mình (`gen:mist_swamp:…|s=TL-guardian-30`, `st_defeat` "Giữ cổng một mình" 6), không có bước chờ đồng đội, không treo (`T/e2e-tiara-lan10.log`); hoàn thành một mình: `T/e2e-tiara-10d.log` | Quan sát: khi nhận, A rời phòng (view A = null), B ở lại ván phòng. AC không nói phải giữ phòng; xin PO xác nhận là chủ ý. Chưa thử phòng 3 người. |
| TC-091-10-7 | Pass | vitest AC-10-7 ✓ (tầng đã mở giữ; không mở lại); 12 nhiệm vụ `exp:0, gold:0` (scan91) |  |
| TC-091-10-8 | Pass* | vitest AC-10-8 ✓ (thoại rỗng cho 12 nhiệm vụ); ván thật chỉ hiện tên + bước (`T/shots/10-startStory-20-667x375.png`) | "PO ký" chưa có. |
| TC-091-10-9 | Pass* | `T/scan91.probe.test.ts` 10-9 (12 nhiệm vụ không `timer/timeLimit/penalty/rank/streak`, `exp`/`gold` 0, UI không `<input>`); vitest FC-10-9 ✓ | Chưa làm bước "chơi thất bại 3 lần ở mỗi mẫu" để quan sát mất gì; "review PO" chưa có. |
| TC-091-11-1 | Fail | e2e `tiara.spec.ts` 11-1: Balo → Sách → Kho chiêu (Hộ vệ cấp 40, đã mua T1–T4) liệt kê 10 chiêu kho, 0 chiêu `tal_*`; ảnh `T/shots/11-1-kho-chieu-khong-co-chieu-lon-667x375.png`. Đặt bằng lệnh `kit.setSlot` thì vào ô 1/2/3 đúng | BUG-T091-1. |
| TC-091-11-2 | Pass | e2e `tiara.spec.ts` 11-2 ×2 khổ: id nút khi bật = khi tắt (tj-hint, touch-j, k, l, space, e, potion, pause, bag, hint), toạ độ j/k/l/space trùng từng px; nút tròn không chạm nhau; nút chiêu 56 / 65 px; ảnh `T/shots/11-2-hud-chieu-lon-*.png` | Hộp bao `touch-j` và `touch-l` chạm góc 11×11 px, cả ở cờ tắt (không do 0.9.1); hai hình tròn cách tâm 83 > 70. |
| TC-091-11-3 | Pass | vitest AC-11-3 ✓; e2e `SKILLS`: K guardian mana 34 / 30 000 ms, mage 48, ranger 46 (chiêu kho cùng nghề 18–36); behavior shield / rain / power_shot có sẵn (vitest) |  |
| TC-091-11-4 | Pass | e2e 3 nghề một bé không đồng đội, bấm K: mana trừ (89→57; 416→371; 197→154); Hộ vệ có khiên 360° 5 s (`hasShield`, `starShieldUntil`); ảnh `T/shots/11-4-tung-chieu-lon-*-667x375.png`, `12-9-*-4-chieu-lon-trong-van.png` | Hiệu ứng sát thương mage / ranger thấy ở ảnh `12-9-*-4`. |
| TC-091-11-5 | Pass | e2e `11-1/11-5`: chiêu lớn ở ô 1, Tẩy bằng giao diện ở Làng → ô về chiêu kho (K=`tho_40`, L=`kim_30`), ô trống tự điền gợi ý (Space=`kim_40`), K/L/Space bấm không lỗi; vitest AC-11-5 ✓ |  |
| TC-091-11-6 | Pass | vitest AC-11-6 ✓ (35 chiêu kho + chiêu vũ khí không đổi sau mua / tẩy 3 tầng; chiêu lớn không biến thể / sách bậc) |  |
| TC-091-11-7 | Pass | vitest AC-11-7 ✓ (cờ tắt: danh sách y 0.9.0 dù save có `tal:*`) |  |
| TC-091-11-8 | Pass* | vitest FC-11-8 ✓; ảnh ghép 3 nghề `T/shots/12-9-guardian-sheet.png`, `…-mage-sheet.png`, `…-ranger-sheet.png` (icon tầng 4, tên + mô tả, hiệu ứng khi tung): cùng hệ trong mỗi nghề | QC / Designer ký chưa. Gợi ý Designer: vòng Khiên Bùng khi tung màu vàng, bảng `elementStyles` ghi Kim #b8c4d6 (bạc); `elementStyles.set` ghi vàng #ffd84a nhưng icon và hiệu ứng Sét Nhảy tím. |
| TC-091-12-1 | Pass | e2e `talent_tab` 12-1/12-8 ×3 nghề ×2 khổ ✓ (6/6): 1 Lối, 5 tầng T0–T4, ô điểm; ảnh `T/shots/12-9-*-1-tab-loi.png` | Ô điểm theo chốt B311: 8 ô kim cương, 2 ô xám không số (khác chữ "n / 8" của TC). |
| TC-091-12-2 | Pass | e2e `talent_tab` 12-2 ×2 khổ ✓ (đã mua T1–T4 + Tẩy: không cuộn, nút ≥ 44 px, trong khung) |  |
| TC-091-12-3 | Pass | e2e `talent_tab` 12-3 ×2 khổ ✓ (`--sa-*`, giảm chuyển động) |  |
| TC-091-12-4 | Pass | e2e `talent_tab` 12-4 ×2 khổ ✓ (🔒 cấp 9, 📜 cấp 10; chạm hiện 1 câu lý do; không có nút mua) |  |
| TC-091-12-5 | Fail | Bước 1–2 Pass (e2e `talent_tab` 12-5 ×2: điểm 8→7, nút "đã mua"). Bước 3 Fail: sau khi mua T4 (chiêu lớn), mở Chọn chiêu → không có chiêu lớn (xem 11-1) | BUG-T091-1. |
| TC-091-12-6 | Pass | e2e `talent_tab` 12-6 ×2 khổ ✓ (thiếu tầng trước, hết điểm → từ chối, trạng thái không đổi); vitest |  |
| TC-091-12-7 | Pass | e2e `talent_tab` 12-7, 12-7b ×2 khổ ✓ + `tiara.spec.ts` 8-3 ×2 khổ: Làng có nút Tẩy ≥ 44 px, xác nhận đúng 1 bước (✓ Tẩy / ✖ Thôi), không có chữ "Đổi Lối"; ngoài Làng không nút |  |
| TC-091-12-8 | Pass | e2e `talent_tab` 12-1/12-8 ✓ (mô tả 6–10 chữ, ⭐ 0–5, ≤ 3 lựa chọn); vitest `talentModel` |  |
| TC-091-12-9 | Pass* | 12 ảnh `T/shots/12-9-{guardian,mage,ranger}-{1..4}-*.png` + 3 ảnh ghép `…-sheet.png` (667×375) | QC / Designer ký chưa. |
| TC-091-12-10 | Pass* | vitest FC-12-10 ✓ + `T/scan91.probe.test.ts` 12-10 ✓ (mã tab sạch: không `<input>`, giá tiền, hộp quà, streak, xếp hạng); ảnh mọi trạng thái tab ở `T/shots/` | "PO ký" chưa có. |

## Bug

### BUG-T091-1 · Chiêu lớn T4 không có trong danh sách chọn ô chiêu (giao diện) · High
- Ảnh hưởng: TC-091-11-1, TC-091-12-5 (bước 3). Bé không gắn được chiêu lớn vào K / L / Space bằng giao diện, tab Trấn Phái ghi "Chiêu lớn · gắn ô K L _" nhưng không có chỗ gắn.
- Bước tái hiện: 1) Hộ vệ cấp 40, bật cờ `story:TL-guardian-10/20/30/40` + `tal:guardian:khien_day_len.t1..t4`. 2) Căn cứ → Balo → Sách (tab 📖 Kho chiêu). 3) Đếm nút `kit-skill-*`. (Đã kiểm trên Hộ vệ; Pháp sư, Xạ thủ dùng chung mã `KitVault` và ảnh 12-9 cho thấy cùng dòng "gắn ô" nên coi như cùng lỗi, chưa đếm nút riêng.)
- Kỳ vọng (AC-091-11-1, AC-091-12-5 bước 3): danh sách chọn ô gồm chiêu lớn (`tal_khien_day_len_t4` …) cùng chiêu kho; chọn chiêu lớn rồi chạm ô → ô đổi, hiện ngay.
- Thực tế: 10 chiêu kho, 0 chiêu `tal_*` (Kim: 5, Thổ: 5). Chỉ lệnh `kit.setSlot` mới đặt được (ô 1/2/3 đúng, tung được).
- Bằng chứng: `T/shots/11-1-kho-chieu-khong-co-chieu-lon-667x375.png`, `T/e2e-tiara-11b.log`, `T/e2e-tiara-final.log` ca 11-1.
- Gợi ý nguồn (không sửa): `kitVault()` trong `src/domain/character/classKit.ts` dựng các dòng từ chiêu kho nên không có `talentSkillsOf()`; `KitVault` (`src/ui/kitVault.tsx`) vẽ theo `kitVault()`. Test dev AC-11-1 chỉ kiểm `kitPool` / `kitSlotsAfter`.

### BUG-T091-2 · ⭐ Thuần Thục đếm theo từng `enemyHit` của cỗ máy, không phải số kích hoạt đã xử; sim không trả bộ đếm (bé, Lối) · Medium
- Ảnh hưởng: TC-091-9-1.
- Bước tái hiện (`T/count91.probe.test.ts`): 1) World có Lối TÍCH (`stack`, threshold 2, cap 4, radius 6, burstMul 0,6) cho 1 bé, 8 quái đứng gần nhau. 2) Đánh 30 đòn / 60 tick. 3) So số kích hoạt đã xử (`engines.tickProcessed` cộng dồn) với số sự kiện `enemyHit` có `eng:true` (cái mà `MazeScene.engHits` đếm rồi gửi `talent.mastery`). 4) Lặp với LAN (`jumps` 40, dừng sớm).
- Kỳ vọng (AC-091-9-1): bộ đếm theo (bé, Lối) nằm trong kết quả ván; = số kích hoạt đã xử (một lần nổ TÍCH = 1, một lần nhảy LAN = 1), có cả ván thua.
- Thực tế: TÍCH 14 kích hoạt (`stats.bursts` = 14) → 112 hit đếm (mỗi nổ trúng 8 quái = 8); LAN 24 kích hoạt → 21 hit (nhảy không có mục tiêu không sinh hit); World không có trường đếm theo (bé, Lối); không có `src/sim/engines/count.test.ts`.
- Hệ quả: Hộ vệ (Khiên Dày Lên) và Xạ thủ (Dấu Chồng) lên ⭐ nhanh gấp số quái trong bán kính nổ; LAN hơi chậm. Ngưỡng `starAt` [150, 400, 900, 1800, 3200] đang [tạm] nên cần hiệu chỉnh lại sau khi sửa cách đếm.
- Bằng chứng: `T/count91.probe.test.ts` (dòng `COUNT-STACK`, `COUNT-LEFT`); `src/game/scenes/MazeScene.ts` dòng 955 và 969 (`engHits`).

## Quan sát (không tính lỗi, cần người xem)
1. Test cũ `talent_tab.spec.ts` ca "Dữ liệu Lối hỏng / cờ tắt" đỏ vì kỳ vọng `live === false` (mục Lệnh kiểm). Đề nghị người giữ US-1 sửa ca cho khớp `live:true`.
2. Nhận Thử Đội trong phòng 2 người: bé nhận rời phòng và chơi một mình (TC-091-10-6). Cần PO xác nhận là chủ ý.
3. Đồng bộ 2 máy: bản mới hơn thắng nguyên save, T2 / ⭐3 của máy kia mất (TC-091-8-9). Luật có sẵn, cần PO biết.
4. Màu: `elementStyles.set` khai vàng #ffd84a, icon và hiệu ứng Sét Nhảy tím; vòng Khiên Bùng vàng so với Kim bạc #b8c4d6 (TC-091-11-8, 12-9). Designer ký.
5. Hộp bao `touch-j` và `touch-l` chạm góc 11×11 px ở cả cờ tắt (0.9.0), hai hình tròn không chạm nhau (TC-091-11-2).
6. Fixture D-OLD090: dùng Sữa cấp 50 thay vì 40 (`dev.grant` 50 triệu EXP lên cấp 50), không dựng đủ bộ đồ / chiêu kho / chuỗi Lời Nhắn.

## Bằng chứng tự viết (trong `T/`)
- `gen090.probe.test.ts` (chạy trong worktree v0.9.0), `s8.probe.test.ts`, `count91.probe.test.ts`, `scan91.probe.test.ts`, `vitest.tiara.config.ts`
- `tiara.spec.ts`, `trial.spec.ts`, `trial2.spec.ts`, `lan10.spec.ts`, `playwright.tiara.config.ts`
- Log: `e2e-talent.log`, `e2e-tiara-*.log`, `vitest-us8-12.log`, `s8.log`; ảnh: `shots/` (667×375 và 932×430)
- Chạy lại: `ROOT=<worktree> npx vitest run --root <worktree> --config T/vitest.tiara.config.ts <tên probe>`; `PW_PORT=5465 npx playwright test -c T/playwright.tiara.config.ts --project=chromium --workers=1 <spec>`. Probe 8-6 / 8-7 cần `TIARA_OUT` có `save090.json` sinh từ `gen090` trên mã tag v0.9.0.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Lượt R1 US-091-8..12: 44 TC (30 Pass, 11 Pass*, 3 Fail), 2 bug | Tiara (QT-3) |
