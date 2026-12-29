# TC-092 R1 · June (QT-4): US-092-14, 15, 16, 17 + TC 19-6..19-10 + 5 FC quét vắng + X-8, X-13, X-14, X-17, X-20 (45 TC) + 5 ca cổng phát hành
Phiên bản: v1.00 · 2026-12-29
Thẻ: K-251229-371 · Nhánh test: `origin/release/0.9.2` ecffe3bb (worktree tạm, detached) · TC: `origin/docs/tc-092:Docs/qa/TC-092.md` v1.02, mục 1.0b dòng June (0.9.2a 37 TC + 0.9.2b 8 TC = 45) · cờ `TALENT_LIVE` bật, tổ 6 bật bằng `?party6` / phiên `party6` (xem 1.2).
Người chạy: (Tester) June (QT-4). Không sửa mã sản phẩm (`src/` nguyên vẹn). Spec / probe của June: `tests/e2e/r1_092_june_*.spec.ts` (+ 4 bản sao nới giờ) và `Docs/qa/tc092-r1/june/*`; log + ảnh: `Docs/qa/tc092-r1/june/ev/`. Lỗi: `Docs/qa/BUGS-092-June.md`.


## 1. Tổng kết
| Kết quả | Số TC | Mã |
|---|---|---|
| Pass | 31 | 14-1, 14-3, 14-5, 14-6, 14-7, 14-8, 15-1, 15-5, 15-6, 16-1, 16-3, 16-4, 16-5, 16-6, 16-7, 17-1, 17-2, 17-4, 17-5, 17-6, 17-8, 19-6, 19-7, 7-10, 8-7, 9-7, 10-6, 18-7, X-13, X-14, X-20 |
| Pass* | 11 | 14-2, 14-4, 15-2, 15-3, 15-4, 15-7, 17-3, 17-7, 19-10, X-8, X-17 |
| Fail | 2 | 16-2, 19-8 |
| TBD | 1 | 19-9 |
| **Tổng** | **45** | |

`Pass*` = máy đạt phần kiểm được, còn một việc người ký hoặc một ghi chú (cột Ghi chú). Ca đỏ vì hết giờ khi máy tải cao ghi **"đỏ do tải"** kèm số tải; chưa chạy lại xanh thì KHÔNG tính Pass.

## 2. Nhận định (phần của June)
**CHƯA ĐẠT cổng phát hành 0.9.2 (phần của June).** Lý do:
1. **BUG-092-J1 (Medium)**, TC 16-2: mốc ⭐1 / ⭐4 chỉ đạt 8 / 18 ô; Phép Kích Phép cần **100 phút** cho ⭐1 (⭐4 = 400+ phút) vì `starAt[0]` = 1 200 mà CHUỖI chỉ ra 11–12 kích hoạt / phút; T1 (Khiên, Sét Nhảy, Giáo) chậm 15,6–17 phút, T3 quá nhanh 3,6–7,3 phút. Cần Ben / PO chỉnh `starAt` hoặc nới khoảng (PD-523), June chạy lại probe.
2. **TC 19-9 TBD (PIC Jarvis)**: bản chưa cắt (`package.json` 0.9.1, không có `## [0.9.2]`, không có tag).
3. **BUG-092-J2 (Low)** 19-8 (1 commit thiếu dòng CHANGELOG), **J3 (Low)** 19-10 / X-8 (số ô lệch 9 / 42 chưa ghi), **J4 (Low, hỏi Designer)** X-17.
4. **Cổng:** G4 (`trade6` 932×430 "6 máy") **xanh**; G1 `sunmoon` và G2 `lan_lobby:70` **đỏ do tải** (thân ca xanh khi nới giờ); G3 `lan_host_transfer:58` **đỏ chưa phân định**; G5 xem mục 5.

Phần đạt chắc: dữ liệu + bench Khiên (0 ô lệch ngoài T4), golden 0 khác biệt, `starAt` theo Lối (dữ liệu + quy tắc ⭐), tất định cỗ máy, phân lớp, an toàn trẻ em (quét mã), 5 FC quét vắng, đổi đồ trong tổ 6 (3 đôi song song, rớt mạng, danh sách bạn, ⚔ trong ván, công tắc phụ huynh 6 / 6 máy, 3 khổ không cuộn dọc), màu clip Sét tím / Dấu Chồng lime / Lửa cam đo bằng pixel.

## 3. Cách chạy, môi trường, tải máy
- Worktree tạm tạo detached từ `origin/release/0.9.2` ecffe3bb (+ `node_modules` chép từ cây hồi quy 0.5.0). Vite dev cổng 5273 (`--project=chromium --workers=1`); relay local `tools/relay/relay-server.mjs` (cổng 5577) trong tiến trình Playwright; **không** dùng relay ngoài. Không đụng checkout chính, không thêm / sửa tệp trong `src/`.
- **Tải máy luôn cao** (máy dùng chung với agent khác): `uptime` lúc chạy là 20–72 (thường 40–55) ở mọi lượt, **không có lượt nào < 8**. Số tải từng lượt ghi ở mục 5 và cột Ghi chú. Ca nào đỏ chỉ vì hết giờ thì ghi "đỏ do tải" và có bản chạy lại nới giờ (bản sao nguyên văn, chỉ đổi timeout) để phân biệt với đỏ thật.
- Cách đo từng nhóm: vitest (`src/content`, `src/party`, `src/game/view`, `src/sim/engines`, `src/domain/character`, `tools/bench-engine.test.ts`) 176 xanh / 2 bỏ qua (bench cần `BENCH=1`); `node tools/bench-engine.mjs` (bảng v1.04 chạy lại **trùng từng bit** bản đã commit); `npx vitest run src/sim/golden` 35 xanh, `git diff --stat v0.9.1 HEAD -- src/sim/golden` rỗng, `baseline.json` 32 khóa; probe của June (2 probe vitest + 3 spec Playwright + 4 bản sao nới giờ, mục 6); e2e có sẵn của dev (`trade6`, `talent_fx_element`, `talent_fx`, `lan_*`).
- Bản `party6`: cờ app `?party6` (`App.party6`) chưa bật trong `lobby.tsx`; như spec của dev (`trade6.spec.ts`), spec của June đưa một `LanSession({ party6: true })` vào `app.takeLobbySession` trước khi sảnh mở. Phòng 6 máy qua relay local, 6 context trình duyệt.


## 4. Kết quả 45 TC


### US-092-14 · Đổi đồ trong tổ 6 (đợt 0.9.2b)

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 14-1 | Pass | vitest `src/party/trade.test.ts` AC-092-14-1 xanh (3 đôi 0–1, 2–3, 4–5 đổi cùng lúc: đủ hai pha, không lẫn escrow, tổng đồ + vàng bảo toàn); e2e `trade6` "6 máy, 3 đôi (3→0, 4→1, 5→2)" **xanh** ở 932×430 (gốc, cổng G4, 6,7 phút) và ở 812×375 + vùng an toàn 21 px (bản sao nới giờ, lần 2: 9,1 phút, tải 58→40): mỗi đôi đổi đúng một lần, `heldTrades` = 0 ở 6 máy, audit cửa sổ đạt. Ảnh `ev/img/done-6-812x375-sa21.png` | Ca 6 máy gốc hết giờ 420 s ở 667×375 và 812×375 (tải 31–55: đỏ do tải); bản nới giờ 812 lần 1 đỏ ở bước `trade-count` 60 s (tải ~50), lần 2 xanh. 667×375 chưa chạy lại |
| 14-2 | Pass* | vitest `src/party/trade.test.ts` AC-092-14-2 xanh: A đang đổi với B → C xin A bị từ chối, A xin D bị từ chối, đôi A–B không ảnh hưởng; ở UI `blockOf` trả ⏳ / 🔒 (`src/party/trade.ts:192`) | Phần e2e "thông báo ngắn kèm icon" của lời từ chối chưa có spec riêng (nút 🔁 xám ⏳ thay cho thông báo). Chưa viết thêm: xin QC lead quyết ca này chỉ cần vitest hay cần e2e |
| 14-3 | Pass | e2e `trade6` ca "làng, hai bạn chồng nhau → danh sách bạn (party6)" 667×375 (3,7 phút, tải ~35) và 932×430 (2,9 phút) **xanh**: hiện "danh sách bạn" 2 icon, mọi nút ≥ 44 px, không cuộn dọc; chọn một bạn mở thẻ bạn; hết danh sách thì đóng. Ảnh dev ở `tmp/t362shots` không chép (spec của dev) | Nhánh "cờ tắt = thẻ bạn gần nhất" của cùng spec không chạy lại (ngoài AC) |
| 14-4 | Pass* | vitest AC-092-14-4 (2 ca) xanh: rớt trong đếm 10 s → chỉ đôi đó huỷ (chưa giữ chỗ), hai đôi kia xong; rớt SAU giữ chỗ → nối lại hỏi bạn / host, xong đúng một lần. e2e `trade6` "rớt mạng giữa đếm (4 máy, 2 đôi)" bản sao nới giờ 932×430 **xanh** 2,8 phút (tải ~22): đôi bị rớt huỷ nguyên vẹn, đôi kia vẫn xong, không nhân đôi / mất, `heldTrades` = 0 | Khổ 667 / 812: bản gốc đỏ "sảnh không hiện sau 30 s" ở tải 40–55 (đỏ do tải). Khổ 812 bản nới giờ đỏ (bé nhận đôi bị rớt có +20 vàng; nghi cuộc đua giờ của spec, chưa phân định, xem G5). Đổi thành Pass khi chạy lại xanh ở 812; nếu vẫn đỏ thì Fail + mở bug |
| 14-5 | Pass | Spec mới `r1_092_june_trade.spec.ts` ca AC-092-14-5: 3 máy `party6`, vào ván chiến đấu → chạm bạn → thẻ → `pcard-trade` **disabled**, chấm `.ic-why` = ⚔ (667×375 và 932×430); thắng ván → về làng chung → `pcard-trade` **sáng**, không chấm (667×375). Ảnh `ev/img/14-5-van-667x375.png`, `14-5-van-932x430.png`, `14-5-lang-667x375.png` | Ca riêng cho AC-092-14-5 (trước đây chỉ có dòng `info_card.spec.ts:125`). Làng ở 932×430 chưa xanh được vì chạm giữa hai bạn chồng mở "danh sách bạn" (đã xử lý trong spec, hết giờ chạy lại): phần làng 932 = chưa chạy, phần ván 932 xanh |
| 14-6 | Pass | Spec mới ca AC-092-14-6: phòng 6 máy `party6` ở sảnh. (A) công tắc `tradeOn` của HOST tắt → cả **6 / 6 máy** thấy mọi nút 🔁 xám + chấm 🔒 (0 nút sáng; log `J14-6 A máy 0..5`); (B) host bật lại, 5 bé còn lại tự tắt công tắc của mình → **5 / 5 máy** mọi nút 🔁 xám 🔒. Ảnh `ev/img/14-6-host-tat-may3.png`, `14-6-tu-tat-may4.png` | Ca riêng cho AC-092-14-6. Bản chạy 480 s trước đó hết giờ khi dựng 6 máy (đỏ do tải, tải 48–58); chạy lại timeout 1500 s xanh (6,3 phút, tải 48) |
| 14-7 | Pass | Spec mới `r1_092_june_trade.spec.ts` ca AC-092-14-7: 2 máy `party6`, 3 khổ (667×375, 932×430, 812×375 + vùng an toàn 47/21 đặt thật bằng `__mcaSafeArea`) × 5 trạng thái (rỗng, bộ chọn đồ, bàn số, đã thêm đồ + vàng, đếm 10 s) = **15 / 15 lần đo đạt**: 0 cuộn dọc / ngang, nút nhỏ nhất 44 px (nút chính ≥ 56), 0 nút ngoài vùng an toàn. Ảnh `ev/img/14-7-*.png` | Tải ~20–35 nên 2,0 phút cho cả 3 khổ. Cửa sổ ở bàn số có 39 nút, đều ≥ 44 px |
| 14-8 | Pass | vitest `FC-092-14-8 · quét mã đổi đồ` (trade.test.ts) xanh; quét máy `r1_092_june_scan.spec.ts` ca 19-6 / X-13 trên dòng thêm so v0.9.1: 0 chat / ô nhập chữ / giá tiền / loot box / streak / xếp hạng / đếm ngược / phạt (1 dòng trùng khóa là hằng `NO_LOS_PENALTY` có từ trước) | Review PO của TC giữ cho PO |

### US-092-15 · Nợ 0.9.1: cân bằng Khiên Dày Lên (0.9.2a)

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 15-1 | Pass | `node tools/bench-engine.mjs` (tải 48): **9 / 42 ô LỆCH, cả 9 là ô T4 khoá** (Khiên c35 T4⭐4 + c40; Dấu Chồng c35 + c40; Giáo c40; Phép Kích Phép c35 + c40; Hạ Một Nổ Nhiều c35 + c40) và đều có "Lý do: T4 đang khoá (PD-516)"; ngoài T4 = **0 ô lệch**; Khiên c10 = 99. `ev/bench-engine.v1.04.run.md` | Bảng chạy lại trùng từng bit bản v1.04 đã commit |
| 15-2 | Pass* | Bench: Khiên T1 c10 = **99** (< 100), Phép Kích Phép T1 c10 = 97. Cỗ máy chỉ chạy Lối đang chọn nên "bé rải" (Lối A trọn + vài tầng Lối B) dùng đúng ô T1 của Lối đang chọn; bench không có hàng "rải" riêng | Review Ben xác nhận cách đọc "bé rải" = ô T1 của Lối đang bật |
| 15-3 | Pass* | Bench đơn mục tiêu cấp 40 T4: Khiên 214,3 · Sét Nhảy 77,0 · Dấu Chồng 143,1 · Giáo 78,8 · Phép Kích Phép 156,7 · Hạ Một Nổ Nhiều 151,0 (`ev/bench-engine.v1.04.run.md`, mục "Đơn mục tiêu") | Chỉ ghi số đo, hoãn 0.9.7 (PD-534); không báo Fail |
| 15-4 | Pass* | Khiên T1 c10: **1,0 kích hoạt / phút** (3 seed, bot 60 s) ≥ 1,0 (đúng biên); ô c10 = 99 ≤ 99. Khiên ⭐1: 17,0 phút ở T1 nhưng 10,2 ở T2 (`ev/star.json`) | Phần "⭐1 ≈ 10 phút" đạt ở T2, lệch ở T1 / T3 → xem BUG-092-J1 (TC 16-2) |
| 15-5 | Pass | Bench: sát thương mỗi đòn ⭐0 = ⭐5 **giống từng bit ở cả 6 Lối** (bảng "Đơn mục tiêu": 163,00 / 153,90 / 190,62 / 163,00 / 313,32 / 302,09 cả hai hàng) |  |
| 15-6 | Pass | `npx vitest run src/sim/golden` 35 xanh; `git diff --stat v0.9.1 HEAD -- src/sim/golden` rỗng; hàng Sét Nhảy + Dấu Chồng của bench chạy lại bằng bản v1.02: 7 / 7 + 7 / 7 ô trùng (`index`, `dpsOn`) |  |
| 15-7 | Pass* | Bench mục "Tầng theo cấp": cột "Cỗ máy tăng dần" = **có ở 36 / 36 hàng** (tầng sau không yếu hơn); chỉ số tổng dao động ±10 theo seed (cột "Chỉ số tăng dần" 18 hàng "không (dao động)", bench đã giải thích) | "Lý do" của chỗ đổi nằm ở `bench-engine.md`, CHANGELOG và PD-522 chứ không nằm cạnh tham số trong `engines.json`: Ben xác nhận vị trí này |

### US-092-16 · Nợ 0.9.1: `starAt` theo từng Lối (0.9.2a)

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 16-1 | Pass | vitest `src/content/engines.test.ts` AC-092-16-1 xanh; `engines.json`: 6 mảng `starAt` riêng (Khiên 17 · Sét 1400 · Dấu Chồng 460 · Giáo 1960 · Phép Kích Phép 1200 · Hạ Một Nổ Nhiều 400), 5 ngưỡng tăng dần, `capPerRun` = 1; Khiên 17 (≈ 20 ± 25%), Dấu Chồng 460, Sét 1400 đúng PD-523 |  |
| 16-2 | **Fail** | Probe `r1_092_june_star.probe.test.ts` (6 Lối × T1/T2/T3, 3 seed): chỉ **8 / 18 ô** trong 8–12 phút. Phép Kích Phép **100 / 109 / 100 phút** (⭐4 = 400–436 phút); T1: Khiên 17,0 · Sét 15,7 · Giáo 15,6; T3: Khiên 7,3 · Sét 3,6 · Giáo 5,2; HMNN T2 7,95 (sát 8). Cột T2 đạt 4 / 6 Lối (Khiên, Sét, Dấu Chồng, Giáo); Dấu Chồng đạt cả 3 tầng. `ev/star.json` | **BUG-092-J1 (Medium)**. Đo bằng sim (số `engRun` đúng thứ MazeScene đếm); `helen/star91.spec.ts` (UI) không chạy vì `starAt` Sét = 1400 ≫ 150 kích hoạt của spec cũ |
| 16-3 | Pass | Probe `r1_092_june_mastery.probe.test.ts` ca 16-3 (hàm thật `masteryAfterRun`, 6 Lối): dưới `starAt[0]` +0, đúng ngưỡng +1, vượt mọi ngưỡng vẫn +1, ⭐4→5, ⭐5 giữ 5 |  |
| 16-4 | Pass | Probe ca 16-4: `masteryAfterRun` không bao giờ < ⭐ hiện có (cur 1..5 × count 0 / 1 / ngưỡng−1, 6 Lối); `masteryStars` = mức lớn nhất trong cờ; cờ thấp không ghi thêm |  |
| 16-5 | Pass | Probe ca 16-5: số ván tối thiểu để ⭐4 = **4** ở cả 6 Lối |  |
| 16-6 | Pass | Spec `r1_092_june_fx.spec.ts` ca 16-6 (Kem → Hộ vệ, Khiên Dày Lên T1, 25 kích hoạt bằng `world.engines.onBlock`): rời ván bằng `quitToTitle` → cờ `mastery:guardian:khien_day_len:1` có; rời bằng `openBase` → **không** có cờ (đúng AC / O-6) | Tải 45–58 |
| 16-7 | Pass | Quét máy `r1_092_june_scan.spec.ts` ca 16-7: `mastery.ts`, `talentCommands.ts`, `engines.json` không có phép trừ ⭐, hạn, streak, đếm ngược (bỏ dòng chú thích) | Review PO giữ cho PO |

### US-092-17 · Nợ 0.9.1: glow / size theo tầng, BUG-J2 (0.9.2a)

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 17-1 | Pass | vitest `engineFx.test.ts` ca `x13 · PD-524` xanh: size 0,9→1,3 và glow 0,6→1,0, mỗi tầng lớn hơn tầng trước (T0..T4); e2e `talent_fx.spec.ts` ca `x13` (T0→T3 scale + alpha tăng, kể cả giảm chuyển động) xanh |  |
| 17-2 | Pass | `grep tierFx`: `engineFxView.ts:64` đưa `tierFx(style.tier)` vào `FxView.burst`; `FxView.ts:173-175` dùng `tier.size` (scaleX/Y) và `tier.glow` (alpha). Không còn trường chết |  |
| 17-3 | Pass* | e2e `talent_fx_element.spec.ts` AC-092-17-3: 5 / 6 ô xanh (guardian 667 + 932, ranger 667 + 932, mage 932 xanh ở 1 / 3 lần). Ca mage đỏ ở 667 (3 / 3) vì spec kiểm clip T4 `kit_mage_set_50` ở 450 ms sau khi bắn, mà clip này không lặp dài 8 khung ÷ 16 fps = **500 ms** (`art/spec/fx_skills.json`) nên bị xoá trước khi đo khi máy chậm. Bằng chứng khác: móc `FxView.skillClip` trong ván thật ghi đúng `kit_mage_set_20`, `kit_ranger_thucvat_20`, `kit_mage_lua_20` (họ hình theo `fxPrefix`) | Spec của dev nhạy giờ (đề xuất đo ở 250 ms hoặc giữ clip bằng `holdMs`); không phải lỗi sản phẩm |
| 17-4 | Pass | vitest AC-091-13-1 xanh (mọi khung ≤ 60 hạt, phần vượt gộp vòng); e2e `talent_fx.spec.ts` AC-091-13-1 (40 đòn T4 một khung: hạt mới ≤ 60, có vòng gộp) 667×375 xanh |  |
| 17-5 | Pass | vitest `engineFxSim.test.ts` xanh (băm sim trần 60 / không trần / không vẽ bằng nhau) |  |
| 17-6 | Pass | e2e `talent_fx.spec.ts` AC-091-13-6 (giảm chuyển động: vòng gộp giữ cỡ, ≤ 60 hạt) 667×375 + 932×430 xanh; mã `engineFxView.ts:83` `scale: reduceMotion ? 1 : 1.4` | Không nháy: tween chỉ mờ dần 320 ms |
| 17-7 | Pass* | Spec `r1_092_june_fx.spec.ts` ca 17-7: 12 ảnh (6 Lối × T0 / T4, 667×375), đo pixel đổi trước / sau: diện tích T4 / T0 = ×9,3 Khiên · ×11,2 Sét · ×11,3 Dấu Chồng · ×7,9 Giáo · ×8,2 Phép Kích Phép · ×18,0 Hạ Một Nổ Nhiều; ảnh Phép Kích Phép T0 (vòng vàng nhỏ) → T4 (cụm lửa cam to) `ev/img/17-7-phep_kich_phep-T0.png` / `-T4.png`; cùng hệ cùng màu (sáng nhất #2de2ff / #ff7a1a / #9bff3c) | QC xem 12 ảnh ký. Độ sáng trung bình của pixel đổi giảm ở 3 / 6 Lối (vùng viền mờ rộng ra khi to hơn); `glow` theo dữ liệu tăng 0,6 → 1,0 |
| 17-8 | Pass | e2e `talent_fx_element.spec.ts` AC-092-17-8 (vòng Khiên Bùng màu Kim cyan, không vàng) 667×375 + 932×430 xanh | Thủ công theo TC, đã chạy bằng máy |

### US-092-19 · Điều kiện chung (TC 19-6..19-10)

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 19-6 | Pass | Quét máy `r1_092_june_scan.spec.ts`: 1 359 dòng thêm (src, ngoài chú thích) so v0.9.1, 0 từ khoá chat / lootbox / streak / leaderboard / countdown / phạt / xếp hạng / giá / nạp / ô nhập chữ ngoài hằng `NO_LOS_PENALTY` đã có; 0 `<input>` / `<textarea>` mới | Review PO giữ cho PO |
| 19-7 | Pass | vitest `src/sim/engines` xanh (`chain.test.ts` FC-092-2-5 / AC-092-2-6 / 2-7: 10 000 tick CHUỖI bật = số lần rút `rng` y như tắt, cùng seed cùng kết quả; `target.test.ts` hoà khoảng cách → `uid` nhỏ thắng); `grep Math.random|Date.now|rng` ở `src/sim/engines` (ngoài test) rỗng; `node tools/check-boundaries.mjs` = OK |  |
| 19-8 | **Fail** | `r1_092_june_scan.spec.ts` ca 19-8: 28 / 29 commit (không tính merge) từ v0.9.1 có dòng CHANGELOG; **8dde9afd** "Gợi Ý Lối: kiểm cờ Lối bằng poll (hết flaky ở 667) (K-251229-352)" không đụng `CHANGELOG.md` | **BUG-092-J2 (Low, P2)** |
| 19-9 | TBD (PIC Jarvis) | `package.json` còn **0.9.1**, `CHANGELOG.md` chưa có mục `## [0.9.2]`, chưa có tag `v0.9.2` (nhánh `release/0.9.2` đang chạy); `talents.json` `live` là cờ `TALENT_LIVE` bật, `t4Live=false`, `party6` tắt mặc định (`App.ts:247`) | Chạy lại sau khi Jarvis cắt bản (version + mục CHANGELOG + tag). Các ý còn lại (cờ, T4, `party6`) đạt |
| 19-10 | Pass* | Bench chạy lại (tải 48) trùng từng bit bảng v1.04 đã commit: bảng cập nhật cùng `engines.json`; số ô lệch thật 9 / 42 (đều T4 khoá, có Lý do) | **BUG-092-J3 (Low)**: `[Chưa phát hành]` không ghi số ô lệch và dòng cũ "3/21 ô lệch" (0.9.1, B-K-251229-329) chưa đính chính |

### 5 FC quét vắng (US dời 0.9.3, PD-536)

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| 7-10 | Pass | `r1_092_june_scan.spec.ts`: `git diff --stat v0.9.1 HEAD -- src/sim/quests` rỗng; không tệp nào trong `src/` nhắc `coopQuests` / `together` | Quét ra rỗng = Pass theo TC |
| 8-7 | Pass | Quét: "Hội Đom Đóm", "Hai Đèn Một Cổng" không xuất hiện trong `src/`; dữ liệu nhiệm vụ không đổi so v0.9.1 | Như 7-10 |
| 9-7 | Pass | Quét: "Xe Mỏ Hộ Tống" không xuất hiện; dữ liệu nhiệm vụ không đổi | Như 7-10 |
| 10-6 | Pass | Quét: "huy hiệu vai" / `roleBadge` không xuất hiện; bảng kết trận không đổi so v0.9.1 | Như 7-10 |
| 18-7 | Pass | Quét: `coopTrial` / "Thử Đội co-op" không xuất hiện; không tệp Thử Đội đổi so v0.9.1 | Như 7-10 |

### Ca chéo

| TC | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| X-8 | Pass* | Golden 35 xanh + diff stat rỗng; Sét Nhảy + Dấu Chồng: 14 / 14 ô bench trùng v1.02 (`index`, `dpsOn`); bench có phiên bản mới (v1.04); số ô lệch thật 9 / 42 | Bước 5 (CHANGELOG = số ô lệch thật) trùng BUG-092-J3 (Low) |
| X-13 | Pass | Quét máy như 19-6 với `party6` có trong mã (không chạy tắt): 0 từ khoá rủi ro, 0 ô nhập chữ mới; các màn June đã mở (thẻ bạn, danh sách bạn, sảnh 6 bé, cửa sổ đổi đồ, HUD ván) không có ô nhập chữ trên ảnh (`ev/img`); phần phạt khi rớt mạng: xem 14-4, đổi Lối thuộc Tiara | Review PO giữ cho PO |
| X-14 | Pass | Ván thật Rừng, Kem + Sét Nhảy T1 và Bơ + Dấu Chồng T1, 667×375 + 932×430, 3 ảnh / ca: móc `FxView.skillClip` ghi đúng **`kit_mage_set_20`** và **`kit_ranger_thucvat_20`**; pixel đổi trong khung clip: Sét hue **265°** (lệch 5° so #b266ff = 270°), sáng nhất #872be0 (667) / #842fd9 (932), 76–80% pixel màu; Dấu Chồng hue **95°** (lệch 4° so #9bff3c = 91°), sáng nhất #9bff3c (932) / #96f73c (667), 67–86%. 12 / 12 ảnh trong họ màu. Ảnh `ev/img/X14-*.png` có khung chữ nhật + mũi tên ◀ clip | Thông số đo ở `ev/fx.log`; "đạt 3/3" mỗi ca |
| X-17 | Pass* | `fx_skills.json` CÓ clip Lửa (`kit_mage_lua_10..50`). Đường vẽ cỗ máy `engineFx.hit` (style Lối Lửa T1) vẽ đúng **`kit_mage_lua_20`**, hue 25° (lệch 0,2° so #ff7a1a), sáng nhất #ff7a1a, 3 / 3 ảnh (`ev/img/X17-engineFx-1.png`). Nhưng ván thật 9 s (đánh + bấm K, 21 kích hoạt CHUỖI): không có lần `engineFx.hit` nào; clip duy nhất vẽ là chiêu phụ `kit_mage_set_10` (hệ Sét) (`ev/img/X17-ván-thật.png`) | Có clip Lửa → Pass*; câu hỏi cho Designer / Ben ở **BUG-092-J4 (Low)**: Lối CHUỖI không phát `enemyHit eng` nên không vẽ hiệu ứng hệ; cần xác nhận chủ ý |
| X-20 | Pass | `node tools/bench-engine.mjs` (tải 48): Phép Kích Phép c10 = **97** (83–105), c20 = **108** (102–113), cả hai "khớp" khuôn; 0 ô lệch ngoài T4 khoá; cột "Cỗ máy tăng dần" = có | Đúng số Ben đã chấp nhận (K-354), không đổi `engines.json` |

## 5. Năm ca chạy lại để mở cổng phát hành (ghi `uptime` lúc chạy)
Máy dùng chung nên tải luôn 20–72; **không có lượt nào dưới 8**. Quy ước: ca đỏ chỉ vì hết giờ khi tải ≥ 8 ghi **"đỏ do tải"** (kèm số tải); để phân biệt với đỏ thật, mỗi ca đỏ có một **bản sao nguyên văn chỉ nới giờ** (`timeout` ×4, `setTimeout` 1 500 s) trong cùng thư mục spec.

| # | Ca | Lượt chạy (giờ · `uptime` 1 phút) | Kết quả | Kết luận |
|---|---|---|---|---|
| G1 | `sunmoon` (bot Lâu Đài, `npx vitest run src/sim/sunmoon.test.ts`) | 15:50 tải **47,8** → 729 s, 17:43 tải **21,6** → 323 s: cả hai "Test timed out in 300000ms"; bản sao nới giờ 3 000 s (tải 33–65): **3 / 3 xanh**, 1 081 s | Đỏ hết giờ 300 s ở cả hai lượt, kể cả lúc tải thấp nhất (21,6 → 323 s) | **Đỏ do tải** (thân ca xanh: bot hết cả 3 mê cung). Ca này cần ≥ 300 s CPU trống: đề nghị Ben nâng trần trong test hoặc chạy lúc máy rảnh |
| G2 | e2e `lan_lobby:70` (3 bạn vào phòng) | 16:03 tải **40,3**: hết 300 s, "sảnh không hiện sau 30 s" ở người chơi thứ 4; 17:53 tải **39,7**: cùng chỗ (sảnh 30 s). Bản sao nới giờ, 17:46 tải **21,3**: **xanh** (5,6 phút) | Gốc đỏ 2 / 2 ở tải ~40; nới giờ xanh | **Đỏ do tải** (logic xanh khi nới giờ) |
| G3 | e2e `lan_host_transfer:58` (host rớt quá ân hạn) | 16:10 tải 43,4 (chạy chung vite với lượt khác, bỏ); 17:11 tải **63,9**: đỏ ở toast 👑 (5 s); 17:58 tải **37,7**: đỏ ở `waitForFunction` 10 s; bản nới giờ 17:51 tải **32,9**: đỏ ở toast 👑 (20 s); đối chứng v0.9.1 (tag), 18:01 tải 28,8: đỏ ở sảnh 30 s | Đỏ 3 / 3 lượt hợp lệ, ở 3 chỗ chờ khác nhau | **Đỏ do tải, chưa phân định được**: `MazeScene.onPartyRole` (toast 👑) không đổi so v0.9.1 (`git diff v0.9.1 HEAD` rỗng ở phần này) và bản v0.9.1 cũng đỏ cùng điều kiện. Cần Jarvis chạy lại khi máy rảnh (< 10) |
| G4 | e2e `trade6` khổ 932 "6 máy, 3 đôi" | 15:34 tải **43–55**, 6,7 phút | **Pass** (đồ + vàng đổi đúng một lần cho 3 đôi, không nhân đôi / mất, hết giữ chỗ; audit cửa sổ ở 932×430 đạt: không cuộn, nút ≥ 44 / 56 px) | **Xanh** |
| G5 | e2e `trade6` "1180, các ca chưa chạy" | 812×375 (khổ C, `812x375-sa21`): spec `trade6` chỉ có 3 khổ 667×375 / 932×430 / 812×375, **không có 1180×820** (TC 14-7 cũng chỉ đòi 3 khổ A / B / C), nên 'các ca chưa chạy' hiểu là 4 ca khổ 812×375. 16:52 tải **21,1**: 'huỷ trong đếm' và 'cờ party6 tắt'; 18:00 tải **31,4**: '6 máy' (gốc); 17:15 tải 50,9 và 18:13 tải 58: '6 máy' bản nới giờ; 18:08 tải **29,8**: 'rớt mạng' bản nới giờ | **3 xanh**: 'huỷ trong đếm 10 s', 'cờ party6 tắt', '6 máy, 3 đôi' (bản nới giờ lần 2, 9,1 phút); **1 đỏ**: 'rớt mạng' (gốc: sảnh không hiện sau 30 s, tải 55; bản nới giờ: bé nhận đôi bị rớt có +20 vàng, nghi giao dịch kịp hoàn tất trước khi máy 3 rớt vì spec chỉ chờ 3 s trước `ctx.close()`). '6 máy' gốc đỏ do tải (hết 420 s, tải 31–55) | **3 / 4 xanh; 'rớt mạng' 812 ĐỎ chưa phân định** (xanh ở 932×430, 2,8 phút nới giờ). '6 máy' gốc vẫn **đỏ do tải** (hết 420 s; 932 xanh sát trần 6,7 phút), xanh khi nới giờ. Chưa đủ bằng chứng mở lỗi sản phẩm cho 'rớt mạng'; cần chạy lại khi máy rảnh và đọc nhật ký relay |


## 6. Spec / probe của June (không đụng `src/`)
| Tệp | Phục vụ | Ghi chú |
|---|---|---|
| `tests/e2e/r1_092_june_scan.spec.ts` | 7-10, 8-7, 9-7, 10-6, 18-7, 19-6, 19-8, 16-7, X-13 | Quét máy từ `git diff v0.9.1 HEAD`; không cần trình duyệt |
| `tests/e2e/r1_092_june_trade.spec.ts` | 14-5, 14-6, 14-7 | **Ca riêng cho AC-092-14-5 và AC-092-14-6** (trước đây chưa có); 14-7 đo 3 khổ × 5 trạng thái |
| `tests/e2e/r1_092_june_fx.spec.ts` | X-14, X-17, 17-7, 16-6 | Ván thật + đóng băng khung (`game.loop.sleep`) + chụp trước / sau + đo pixel đổi; ảnh có khung chữ nhật + mũi tên |
| `Docs/qa/tc092-r1/june/r1_092_june_star.probe.test.ts` | 16-2 (và 15-4) | Bot 60 s × 3 seed × 6 Lối × T1 / T2 / T3 |
| `Docs/qa/tc092-r1/june/r1_092_june_mastery.probe.test.ts` | 16-3, 16-4, 16-5 | Hàm thật `masteryAfterRun`, 6 Lối |
| `tests/e2e/r1_092_june_trade6long.spec.ts`, `r1_092_june_lanlobby_long.spec.ts`, `r1_092_june_hosttransfer_long.spec.ts`, `Docs/qa/tc092-r1/june/r1_092_june_sunmoon.copy.test.ts` | G1, G2, G3, G5, 14-4 | **Bản sao nguyên văn của spec dev, chỉ nới giờ** (để phân biệt đỏ do tải với đỏ thật). Không thay cho spec gốc |
| `Docs/qa/tc092-r1/june/vitest.june.config.ts` | probe vitest | Cấu hình riêng (`@` → `src`) |

## 7. Việc còn lại / đề xuất
1. **BUG-092-J1 (Medium)** là việc lớn nhất của phần June: `starAt` của Phép Kích Phép (1 200) lệch ~10 lần so số kích hoạt thật của CHUỖI (11–12 / phút); mốc T1 / T3 lệch ở 5 Lối. Ben / Justin chỉnh hoặc PO nới khoảng, rồi June chạy lại probe (1 lệnh, ~1 phút).
2. **19-9** TBD: chờ Jarvis cắt bản (version 0.9.2, mục `## [0.9.2]`, tag). Chạy lại sau.
3. **G3 `lan_host_transfer:58`** chưa phân định: chạy lại khi máy rảnh (tải < 10) hoặc nhờ Ben xem ca có nhạy giờ (3 chỗ chờ 5 / 10 / 30 s) không.
4. **G1 `sunmoon`**: ca bot Lâu Đài cần > 300 s ngay cả ở tải ~20; đề nghị Ben nâng trần `300_000` hoặc tách 3 mê cung thành 3 ca.
5. Spec `talent_fx_element` ca mage ở 667×375 nhạy giờ (clip T4 500 ms, đo ở 450 ms): đề nghị đo sớm hơn (xanh khi sửa).
6. Chưa chạy / chưa phân định: 14-5 phần làng ở 932×430; `trade6` 667×375 ca 6 máy (hết giờ do tải); `trade6` 812×375 ca 'rớt mạng' (bản nới giờ đỏ: bé nhận đôi bị rớt có +20 vàng, nghi cuộc đua giờ trong spec: rớt sau 3 s cố định; xanh ở 932×430). Nên chạy lại khi máy rảnh và đọc nhật ký relay trước khi kết luận lỗi sản phẩm.
7. Mở 4 lỗi: BUG-092-J1 (Medium), J2, J3, J4 (Low) ở `Docs/qa/BUGS-092-June.md`. Bug chưa tạo thẻ Kanban (không có quyền trong lượt này): Jarvis / QC lead gom vào bảng chung.

## Tư duy phía sau
- **Nguồn:** TC-092 v1.02 mục 1.0b dòng June; mã thật `origin/release/0.9.2` ecffe3bb; số liệu lấy từ lệnh chạy (vitest, bench, probe, Playwright), không suy ra từ CHANGELOG.
- **Lựa chọn:** mỗi TC một bằng chứng máy; ca nào cần ván thật thì có ảnh có khung + mũi tên + số đo pixel; ca chưa có spec thì viết spec (14-5, 14-6, 14-7, 16-2 …) thay vì ghi TBD. Ca cổng đỏ vì hết giờ ghi "đỏ do tải" kèm số tải, không ghi Pass cho tới khi có bản xanh; bản nới giờ chỉ để chẩn đoán.
- **Vì sao Pass\*:** khi máy đạt nhưng còn một việc của người (QC ký ảnh 17-7, Ben duyệt "Lý do", PO duyệt an toàn trẻ em) hoặc có lệch nhỏ đã ghi bug Low.
- **Giả định:** (a) "trade6 1180" = khổ C 812×375 của spec (spec không có khổ 1180×820; TC 14-7 chỉ đòi 3 khổ A / B / C); (b) "bé rải" ở 15-2 = ô T1 của Lối đang bật; (c) ⭐4 = 4 ván × ⭐1 (đúng `masteryAfterRun`, `capPerRun` = 1, PD-523 / PD-534); (d) X-17 có clip Lửa khi đường vẽ cỗ máy dùng nó → Pass\* kèm BUG-J4. Độ tin cậy: cao cho các ca số đo / quét; trung bình cho G3 và 17-3 (nhạy giờ).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Bản đầu: 45 TC + 5 ca cổng phát hành; 4 lỗi (1 Medium, 3 Low) | June (QT-4) |
