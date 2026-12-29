# TC-091 · Lượt R2 · Helen (QT-1) · 129 TC trên `origin/release/0.9.1` c0464bbf
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen · thẻ B-K-251229-333 · nhánh `qa/tc-091-r2` · bản thử `origin/release/0.9.1` c0464bbf (R1 chạy trên 8e472e4f; 9 commit mới: B327, B328, B329, B330, B331, B332)

## Tổng kết
- **Pass 93 · Pass\* 31 (trong đó Pass\*(CR) 9) · Fail 2 · Blocked 0 · TBD 3 = 129/129.** Chạy lại thật 122 TC; giữ R1 7 TC (ghi rõ ở bảng).
- **Kết luận cổng: CHƯA ĐẠT.** P1 (112 TC): Pass 85 · Pass\* 23 · Fail 2 (16-5, X-1) · TBD 2. Hai ca P1 Fail đều do **một lỗi: BUG-H-091-R2-01 (= BUG-J1 của R1, chưa được sửa)**: tab Lối / hộp Tẩy cuộn dọc 7 px ở 667×375 và 812×375 khi vùng an toàn dưới 21 px. Sửa nhỏ (bớt ≥ 7 px chiều cao tab Lối), chạy lại `x1-matrix.spec.ts` ~3 phút là đóng cổng.
- R1 Fail / Blocked → R2: 11-1, 12-5 (BUG-T091-1) đã sửa → Pass\*(CR) (kiểm ở đường T4 mở, vì phát hành T4 khoá); 9-1 (BUG-T091-2) đã sửa → Pass\*(CR); 13-4 (BUG-J2) → Pass\*(CR) theo quyết định Jarvis; 6-8 (Blocked) chạy được bằng `bench-engine` → Pass\*(CR); **16-5, X-1 (BUG-J1) vẫn Fail**.
- Kỳ vọng mới "T4 phải KHOÁ" đã kiểm ở cả 3 nghề × 2 khổ (xem mục 3): không mua, không mở sớm ở cấp 35 + ⭐4, chiêu lớn T4 không vào Kho chiêu, host kẹp cỗ máy ≤ T3 (cả khi save có cờ T4). Ca cũ đòi "mua / mở sớm T4" kiểm theo hành vi khoá và đánh dấu Pass\*(CR) để QC sửa Kỳ vọng.
- Lệnh kiểm đã chạy (số thật): vitest đủ `src/` 2483 đạt / 1 đỏ flaky (16-3); vitest cỗ máy + Trấn Phái 122/122; golden 35 đạt (diff v0.9.0 = 0); e2e repo (talent ×6 tệp + `class_kit_ui`) 82/83 (1 flaky, chạy lại 2/2); e2e tiara 24/24; e2e June: ma trận X-1 23/27 (4 ô đỏ = BUG-H-091-R2-01), X-13 2/2, X-2 4/4 (so app v0.9.0 THẬT), LAN `lan-old` 2/2 + `lan-r1` 2/2; `npm run typecheck` rc 0; `check-boundaries` OK; bench 0,036 ms/tick.
- Bug mới: **BUG-H-091-R2-01** (Medium, chặn P1: BUG-J1 chưa sửa), **BUG-H-091-R2-02** (Low, UX khoá T4 ghi nhầm "Cấp 35"). Quan sát cần Jarvis / PO: mục 5.

## 1. Kết quả 129 TC
KQ: `giữ R1` = không chạy lại, lấy kết quả R1 (cột R1). `V` = vitest; `H` = probe / spec của Helen; Log trong `Docs/qa/tc091-r2/logs/`; spec / probe R1 chép sang `Docs/qa/tc091-r2/{helen,tiara,june}/` (đã sửa đường dẫn, thêm ca khoá T4, khổ 812×375).

| TC | P | R1 | R2 | Bằng chứng R2 / ghi chú |
|---|---|---|---|---|
| 1-1 | P1 | Pass\* | Pass | H `helen/h324_1x.spec.ts` ×2 khổ 4/4 (`Docs/qa/tc091-r2/logs/e2e-h324-1x.log`): Sữa cấp 40 + cờ tal t1, live=false → Sách không `book-sub-talent`, Nhật ký 0 `trial-*`, `engines` null, đồng hồ null, 0 lỗi; X-2 so Sách + ván với app v0.9.0 THẬT khớp (7/7); R1 Pass* vì chưa so với 0.9.0 → nay đã so |
| 1-2 | P1 | Pass | Pass | V `flag.test.ts` (3600 tick, 3 bé) xanh · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 1-3 | P1 | Pass | Pass | `vitest src/sim/golden` 35 đạt, 3 skip (`Docs/qa/tc091-r2/logs/vitest-golden.log`); `git diff --stat v0.9.0 -- src/sim/golden` = 0 dòng |
| 1-4 | P1 | Pass | Pass | H `h324_parity.test.ts` đúng bảng TC: 10 seed × 3 nghề × mốc 600/1800/3600 = 30/30 cặp băm bằng nhau (`Docs/qa/tc091-r2/logs/vitest-h324.log`); V `bitparity.test.ts` xanh |
| 1-5 | P1 | Pass | Pass | H e2e 3 nghề cấp 1 × 2 khổ: lane = T0 của `engines.json` HIỆN HÀNH (số đã cân B329), 0 cờ `tal:*`/`mastery:*`, 0 lỗi (`Docs/qa/tc091-r2/logs/e2e-h324-1x.log`); e2e `talent_gauge` / `talent_fx` AC-1-5 xanh |
| 1-6 | P1 | Pass | Pass | `grep -rnE "Math.random/Date.now" src/sim` (không tính test) = 0; `node tools/check-boundaries.mjs` = OK |
| 2-1 | P1 | Pass | Pass | V chạy lại R2: AC-2-1 8/8/4, tổng 20 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 2-2 | P1 | Pass | Pass | V chạy lại R2: AC-2-2 (2 và 3 bé) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 2-3 | P1 | Pass | Pass | V chạy lại R2: AC-2-3 ≤ 64/giây, dư nằm hàng đợi · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 2-4 | P1 | Pass | Pass | V chạy lại R2: `depth.test.ts` dừng sau depth 4 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 2-5 | P1 | Pass | Pass | V chạy lại R2: `target.test.ts` uid 3 thắng hoà · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 2-6 | P1 | Pass | Pass | V chạy lại R2: AC-2-6 5/5 seed băm bằng nhau · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 2-7 | P1 | Pass | Pass | V chạy lại R2: `rng.test.ts` 10 seed · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 2-8 | P1 | Pass | Pass | `BENCH=1 BENCH_N=3 vitest src/sim/engines/bench.test.ts`: avg 0,036 ms/tick, p95 0,224, ~22,8 ô/lần tìm (< 200 quái), tải máy 6,7 (`Docs/qa/tc091-r2/logs/bench-2-8.log`); X-12 đo lại 0,042 ms/tick |
| 2-9 | P1 | Pass | Pass | V chạy lại R2: diff golden 0 + boundaries OK · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 3-1 | P1 | Pass | Pass | V R2 + H `h324_data.test.ts` với số đã cân: AC-3-1 + H dữ liệu thật: số nhảy T0..T4 = 1/1/2/5/8 đúng `jumps`, thứ tự uid, không trúng 2 lần (`Docs/qa/tc091-r2/logs/vitest-h324.log`) |
| 3-2 | P1 | Pass | Pass | V R2 + H `h324_data.test.ts` với số đã cân: AC-3-2 + H: sát thương nhảy khớp `growMul×(1−decay)` ≤ 1, cả 5 tầng (`Docs/qa/tc091-r2/logs/vitest-h324.log`) |
| 3-3 | P1 | Pass | Pass | V R2 + H `h324_data.test.ts` với số đã cân: AC-3-3 (`Docs/qa/tc091-r2/logs/vitest-h324.log`) |
| 3-4 | P1 | Pass | Pass\*(CR) | Dữ liệu SAU B329: Sét Nhảy T0 `jumps 1, range 2, growMul 0,02`; T1 `jumps 1, range 1, growMul 0,02` → số nhảy T0 = T1 = 1, KHÔNG khớp vế "không bằng T1" của Kỳ vọng; vế "theo tham số T0 trong dữ liệu" khớp (AC-091-3-4 đạt: V AC-3-4 xanh) → theo EVAL-02 ghi CR, không Fail. CR cho QC: sửa Kỳ vọng thành "tham số T0 ≠ T1". Ghi chú: T1 tầm 1 ô < T0 tầm 2 ô (T1 yếu hơn T0 về tầm), đã nêu ở mục 5 · H `h324_data.test.ts` ca "T0 ≠ T1" đỏ đúng chỗ này |
| 3-5 | P1 | Pass | Pass | V R2 + H `h324_data.test.ts` với số đã cân: AC-3-5: mỗi nhảy 1 mục hàng đợi, ≤ 8/tick (`Docs/qa/tc091-r2/logs/vitest-h324.log`) |
| 3-6 | P1 | Pass | Pass | V R2 + H `h324_data.test.ts` với số đã cân: FC-3-6: T0..T4 × ⭐ 0..5 hữu hạn, 0 gọi rng (`Docs/qa/tc091-r2/logs/vitest-h324.log`) |
| 4-1 | P1 | Pass | Pass | V R2 AC-4-1 Dấu Chồng và Khiên · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); `Docs/qa/tc091-r2/logs/vitest-h324.log` |
| 4-2 | P1 | Pass | Pass | V R2 AC-4-2 + H dữ liệu thật `dau_chong` T0..T4 (ngưỡng 2/1/1/1/1): nổ đúng ngưỡng, trong/ngoài bán kính, lớp về 0 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); `Docs/qa/tc091-r2/logs/vitest-h324.log` |
| 4-3 | P1 | Pass | Pass | V R2 AC-4-3 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); `Docs/qa/tc091-r2/logs/vitest-h324.log` |
| 4-4 | P1 | Pass | Pass | V R2 AC-4-4: 30 quái hạ hết = 0 trạng thái · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); `Docs/qa/tc091-r2/logs/vitest-h324.log` |
| 4-5 | P1 | Pass | Pass | V R2 AC-4-5: perStar chỉ tăng cap/bán kính · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); `Docs/qa/tc091-r2/logs/vitest-h324.log` |
| 4-6 | P1 | Pass | Pass | V R2 FC-4-6: 0 rng, ≤ 8/tick, ≤ 64/giây · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); `Docs/qa/tc091-r2/logs/vitest-h324.log` |
| 6-1 | P1 | Pass | Pass | V R2 AC-091-6-1 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 6-2 | P1 | Pass | Pass | V R2 AC-091-6-2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 6-3 | P1 | Pass | Pass | V R2 AC-091-6-3 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 6-4 | P1 | Pass | Pass | V AC-091-6-4 xanh sau đổi màu (B330): `elementStyles` Kim `#2de2ff`, Sét `#b266ff`, Thực vật `#9bff3c`, icon/fx giữ họ hình · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 6-5 | P2 | Pass\* | Pass\* (giữ R1) | Máy: V AC-091-6-5 xanh (3 câu, 6–10 chữ, 0 số). Còn thiếu chữ ký PO → giữ R1 |
| 6-6 | P1 | Pass | Pass | V AC-091-6-6: `earlyT4Stars` 4; perStar chỉ quy mô; 0 khoá sát thương. Kỳ vọng mới: "mở sớm T4 ở ⭐4" nay bị khoá (t4Live=false) → kiểm ở 7-7 / mục 3 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 6-7 | P2 | Pass | Pass | V R2 AC-091-6-7 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 6-8 | P2 | Blocked | Pass\*(CR) | `node tools/bench-engine.mjs` (rc 0, `Docs/qa/tc091-r2/logs/bench-engine.log`; bảng `Docs/qa/tc091-r2/bench/bench-engine.md`): đủ 3 × 7 ô; lệch 5/21 chứ không phải 3/21: Khiên cấp 10 (107), 35 (123), 40 (112) = 3 ô Jarvis đã chấp nhận; Dấu Chồng T4 cấp 35 (199) và 40 (185) lệch ≥ 400 vì từ B332 T4 bị kẹp T3 (hàng T4 nay đo số T3; T4 chưa phát hành) → CR, đo lại ở 0.9.7. Sát thương đơn ⭐0 = ⭐5 từng bit ở cả 3 Lối. Ghi chú: CHANGELOG ghi "3/21", số thật khi chạy lại là 5/21 (mục 5) |
| 6-9 | P1 | Pass | Pass | V R2 FC-091-6-9 (không khoá giá/xác suất; `manaCost` là mana) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-1 | P1 | Pass | Pass | V AC-091-7-1 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-2 | P1 | Pass | Pass | V AC-091-7-2: giá 0/1/1/1/3, tổng Lối 6 ≤ 8 (dữ liệu không đổi) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-4 | P1 | Pass | Pass | V AC-091-7-4 + probe cấu hình phát hành `helen/r2lock.probe.test.ts` 3 nghề: T2/T3 từ chối `prev` khi thiếu tầng trước; T1 mua được; T4 từ chối `level` (🔒) kể cả đủ T1–T3 |
| 7-6 | P1 | Pass | Pass | V AC-091-7-6: cấp 9 → `level`, cấp 10 chưa Thử Gan → `quest` · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-7 | P1 | Pass | Pass\*(CR) | Kiểm theo hành vi KHOÁ (kỳ vọng mới): probe `r2lock` 3 nghề ở cấu hình phát hành: T4 đủ cấp 40 + Thử Lòng + T1–T3 + điểm, và cấp 35 + ⭐4 → đều `ok:false, reason:level`; V B332 "không mua / không mở sớm T4" xanh; V AC-091-7-7 (bảng mở sớm, chạy với t4Live=true) xanh. CR cho QC: Kỳ vọng "T4 mở sớm cấp 35" chỉ đúng khi t4Live=true (0.9.7) |
| 7-8 | P1 | Pass | Pass | V AC-091-7-8 + probe: mua lại cùng nút bị từ chối, điểm không đổi |
| 7-9 | P3 | Pass\* | Pass\* (giữ R1) | V AC-091-7-9 xanh (nút nhỏ dữ liệu thử); 0.9.1 chưa có nút nhỏ thật, vế cộng chỉ số chưa có cài đặt → giữ R1 |
| 7-10 | P1 | Pass | Pass | V FC-091-7-10 (mọi tổ hợp 2^5 mỗi nghề ≤ 8) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-11 | P1 | Pass | Pass\*(CR) | Cấu hình phát hành: đã mua T1–T3 → tiêu 3, còn 5, 0 nút mua được, T4 trạng thái `level` (probe `r2lock` 3 nghề + X-8 t4Live=false). Kỳ vọng cũ "mua T1–T4 → còn 2" chỉ đúng khi t4Live=true (V AC-091-7-11 xanh, X-8 t4Live=true: tiêu 6 còn 2). CR cho QC: tách 2 trạng thái |
| 8-1 | P1 | Pass | Pass | V `services/local/talents.test.ts` AC-091-8-1 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); tiara e2e 8-2/8-3 mua T1–T3 + pick → cờ `tal:…t1..t3` + `mastery` |
| 8-2 | P1 | Pass | Pass | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): 8-2/8-3 ×2 khổ — trước tẩy `tal t1,t2,t3 + mastery:2`, vàng 500; sau tẩy chỉ còn `mastery:2`, vàng 500; ảnh `Docs/qa/tc091-r2/tiara/shots/8-2-lang-co-nut-*.png` |
| 8-3 | P1 | Pass | Pass | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): ván Rừng / ván Mỏ 0 nút Tẩy; Căn cứ và ván Làng có nút; `talent.respec` ở `gen:forest`, `gen:crystal_mine`, `boss:forest_a` bị từ chối (cờ không đổi) |
| 8-5 | P1 | Pass | Pass | V AC-091-8-5 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 8-6 | P1 | Pass | Pass | V `services/local/talents.test.ts` AC-091-8-6 xanh (save 0.9.0 mở với TALENT_LIVE bật: cây trống, 8 điểm, ⭐ 0, đồ giữ nguyên). Probe `gen090` bằng save sinh từ mã v0.9.0 thật: giữ R1 (code lưu `src/storage` không đổi từ R1) |
| 8-7 | P1 | Pass\* | Pass\* (giữ R1) | Probe round-trip qua app 0.9.0 thật (R1 `gen090`, diff cờ rỗng); V AC-091-8-7 xanh R2; `src/storage` không đổi từ R1. Pass* vì chưa chơi 1 ván bằng giao diện 0.9.0 → giữ R1 |
| 8-8 | P1 | Pass | Pass | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): 8-8 ×2 khổ — cờ tắt: 0 nút tab Lối, `world.engines` false, 0 đồng hồ; F5 giữ `tal:t1` + `mastery:2`; bật lại "đã dùng 1 trên 8", 2 ⭐ |
| 8-9 | P2 | Pass\* | Pass\* | `tiara/s8.probe.test.ts` 8-9 R2 ✓ 2/2 (`Docs/qa/tc091-r2/logs/probe-tiara.log`): cờ `tal/mastery` xử như `boss:*` (bản mới hơn thắng nguyên save); hệ quả "T2 / ⭐3 máy kia mất" vẫn cần PO biết (R1) |
| 8-10 | P1 | Pass\* | Pass\* | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): pick/buy/mastery/respec không phát sinh request mới (`REQUEST MỚI []`); V FC-091-8-10 xanh; còn "PO ký" |
| 9-1 | P1 | Fail | Pass\*(CR) | R1 Fail → sửa B330: ⭐ đếm sự kiện sim `engRun` (một lần nổ TÍCH = 1, một lần nhảy LAN = 1). Probe `tiara/count91.probe.test.ts` (`Docs/qa/tc091-r2/logs/probe-tiara.log`): 2 bé LAN: `engRun` [100,40] = kích hoạt đã xử [100,40], dư hàng đợi 0; TÍCH: 14 `engRun` = 14 nổ (trước: 112 hit); LAN dừng giữa chừng: 24 = 24. Ván thua: MazeScene SHUTDOWN gửi `talent.mastery` mọi cách rời ván. Thật e2e `helen/star91.spec.ts`: 171 kích hoạt → rời ván (quitToTitle) ⭐1 → ⭐2 (`Docs/qa/tc091-r2/logs/e2e-star91.log`). CR cho QC/Dev: bộ đếm là sự kiện `engRun` chứ không phải trường trong kết quả ván; TC ghi `count.test.ts` không có → sửa Kỳ vọng / thêm ca |
| 9-2 | P1 | Pass | Pass | V R2 AC-091-9-2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-3 | P1 | Pass | Pass | V R2 AC-091-9-3 (đếm 100 000: tăng ≤ capPerRun = 1) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-4 | P1 | Pass\* | Pass\* | `tiara/scan91.probe.test.ts` R2 ✓: ⭐3 ở +0/+1/+7/+60/+365 ngày = nguyên; mã không dùng `Date.now`/`Math.random`; UI không đếm ngược/streak; còn "PO ký" |
| 9-5 | P1 | Pass | Pass | V R2 AC-091-9-5 (tẩy giữ ⭐; cờ theo nghề) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-6 | P1 | Pass | Pass | V R2 AC-091-9-6 (⭐2→3 ghi `…:3`, giữ `…:2`) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-7 | P1 | Pass | Pass | V R2 AC-091-9-7 (perStar chỉ quy mô, sát thương đơn không đổi) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-8 | P1 | Pass\* | Pass\* | `scan91.probe.test.ts` 9-8 R2 ✓ + V FC-091-9-8: không phép trừ ⭐, ván thua/thoát không đổi ⭐; còn "review" |
| 10-1 | P1 | Pass | Pass | V AC-091-10-1 (đúng 12 nhiệm vụ, kind side) R2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); chạy thật 12 nhiệm vụ: giữ R1 |
| 10-2 | P1 | Pass | Pass | V AC-091-10-2 R2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); mẫu bước trong ván thật: giữ R1 |
| 10-3 | P1 | Pass | Pass | e2e `talent_trial` AC-10-3 ×2 khổ R2 ✓ (cấp 10 thấy Thử Gan; cấp 40 đủ 4 dòng, không cuộn) · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log` |
| 10-4 | P1 | Pass | Pass | e2e `talent_trial` + `talent_fx` AC-10-4 ×2 khổ R2 ✓ (thông báo mở tầng, HUD nhắc 📜) · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log`; hạ tinh anh thật: giữ R1 |
| 10-5 | P1 | Pass | Pass | V `talentModel.test.ts` (trong lô vitest đủ, `Docs/qa/tc091-r2/logs/vitest-full.log`) + e2e `talent_tab` 12-4 R2 ✓ (📜 cấp 10, 🔒 cấp 9) |
| 10-6 | P1 | Pass\* | Pass\* (giữ R1) | giữ R1: LAN 2 người nhận Thử Đội → chơi một mình, không treo; còn xin PO xác nhận bé nhận rời phòng là chủ ý (code `src/net`, `src/party` thay đổi từ R1 chỉ ở phần đếm ⭐ — không chạm luồng Thử Đội) |
| 10-7 | P2 | Pass | Pass | V AC-091-10-7 R2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 10-8 | P2 | Pass\* | Pass\* | V AC-091-10-8 R2 xanh (thoại rỗng) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); còn "PO ký" |
| 10-9 | P1 | Pass\* | Pass\* | `scan91.probe.test.ts` 10-9 R2 ✓ + V FC-091-10-9; chưa làm "thất bại 3 lần mỗi mẫu"; còn "review PO" |
| 11-1 | P1 | Fail | Pass\*(CR) | R1 Fail → sửa B330 (`kitVault` có dòng chiêu lớn). R2 với T4 MỞ (t4Live=true, như 0.9.7): Kho chiêu liệt kê 11 chiêu, có `tal_khien_day_len_t4` (R1: 10, không có); `kit.setSlot` ô 1/2/3 đúng; e2e Dev `talent_kit_slot` 2/2 (gắn vào ô 2 qua Balo) · `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24), `Docs/qa/tc091-r2/logs/e2e-repo-talent.log`. Cấu hình phát hành (T4 khoá): chiêu lớn KHÔNG vào Kho, 6/6 (3 nghề × 2 khổ), `talent_t4_lock` ✓. CR cho QC: Kỳ vọng "chiêu lớn có trong danh sách" chỉ đúng khi T4 mở |
| 11-2 | P1 | Pass | Pass | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): HUD ×2 khổ — id nút bật = tắt (10 nút), toạ độ j/k/l/space trùng từng px, nút ≥ 44 (56/65 px), không giao nhau |
| 11-3 | P1 | Pass | Pass | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24) (3 nghề): K guardian/mage/ranger có mana/hồi 30 s; V AC-091-11-3 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 11-4 | P1 | Pass | Pass\* | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): 3 nghề, bấm K tung được một mình, mana trừ, Hộ vệ có khiên; chạy ở đường T4 mở (t4Live=true) vì phát hành T4 khoá; ảnh `tiara/shots/11-4-tung-chieu-lon-*.png`, `12-9-*-4-*.png` |
| 11-5 | P1 | Pass | Pass\* | `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): chiêu lớn ở ô 1 → Tẩy ở Làng bằng giao diện → ô về chiêu kho (K=`tho_40`, L=`kim_30`), ô trống tự điền, K/L/Space bấm không lỗi; V AC-091-11-5 R2 ✓; đường T4 mở |
| 11-6 | P1 | Pass | Pass | V `classKit.test.ts` + `talentKit.test.ts` (trong lô vitest đủ `Docs/qa/tc091-r2/logs/vitest-full.log`): 35 chiêu kho + chiêu vũ khí không đổi sau mua/tẩy |
| 11-7 | P1 | Pass | Pass | V cờ tắt: danh sách y 0.9.0 (trong `Docs/qa/tc091-r2/logs/vitest-full.log`); e2e `class_kit_ui` "Trấn Phái tắt" ✓ (`Docs/qa/tc091-r2/logs/e2e-repo-talent.log`) |
| 11-8 | P2 | Pass\* | Pass\* | Ảnh 3 nghề chụp lại R2 (`tiara/shots/12-9-*-sheet.png`): màu mới Kim cyan / Sét tím / Thực vật lime đúng bảng `elementStyles`; còn QC / Designer ký. Quan sát: vòng Khiên Bùng khi tung vẫn VÀNG trong khi Kim là cyan (mục 5) |
| 12-1 | P1 | Pass | Pass | e2e `talent_tab` 12-1/12-8 ×3 nghề ×2 khổ ✓ · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log` |
| 12-2 | P1 | Pass | Pass | e2e `talent_tab` 12-2 ×2 khổ ✓ (đã mua + Tẩy: không cuộn, nút ≥ 44, trong khung). Với vùng an toàn dưới 21 px xem BUG-H-091-R2-01 (ghi ở 16-5 / X-1) |
| 12-3 | P2 | Pass | Pass | e2e `talent_tab` 12-3 ×2 khổ ✓ (spec Dev dùng vùng an toàn dưới 20 px; iPhone ngang thật = 21 px → lỗi ở BUG-H-091-R2-01, tính vào 16-5 / X-1) |
| 12-4 | P1 | Pass | Pass | e2e `talent_tab` 12-4 ×2 khổ ✓ (🔒 cấp 9, 📜 cấp 10, chạm hiện lý do, không nút mua) |
| 12-5 | P1 | Fail | Pass\*(CR) | Bước 1–2: e2e `talent_tab` 12-5 ×2 ✓ (điểm 8→7, nút "đã mua"). Bước 3 (chiêu lớn hiện ngay trong chọn ô, R1 Fail): ĐÚNG với T4 mở (tiara 11-1: có `tal_khien_day_len_t4`; `talent_kit_slot` ✓); phát hành T4 khoá nên bước này chưa đi được → CR cho QC. Khoá T4 R2: 6/6 xanh |
| 12-6 | P1 | Pass | Pass | e2e `talent_tab` 12-6 ×2 khổ: 667×375 ✓; 932×430 lần đầu đỏ ("Hết điểm" không hiện trong 5 s, máy tải 12), chạy lại 2/2 xanh (`Docs/qa/tc091-r2/logs/e2e-talent-12-6-retry.log`) → flaky do tải, không phải lỗi sản phẩm |
| 12-7 | P1 | Pass | Pass | e2e `talent_tab` 12-7, 12-7b ×2 khổ ✓ + tiara 8-3 ×2 khổ ✓: Tẩy ở Làng 1 bước xác nhận, ngoài Làng không nút, không "Đổi Lối" |
| 12-8 | P1 | Pass | Pass | e2e `talent_tab` 12-1/12-8 ✓ (mô tả 6–10 chữ, ⭐ 0–5, ≤ 3 lựa chọn) |
| 12-9 | P2 | Pass\* | Pass\* | Ảnh R2 12 + 3 ảnh ghép (`tiara/shots/12-9-*`) và ảnh T4 khoá (`tiara/shots/r2-t4-khoa-*`); còn QC / Designer ký. Quan sát khoá T4: BUG-H-091-R2-02 |
| 12-10 | P1 | Pass\* | Pass\* | e2e `talent_tab` 12-10 ×2 ✓ + `scan91.probe.test.ts` 12-10 R2 ✓ + V FC-091-12-10; còn "PO ký" |
| 13-1 | P1 | Pass | Pass | e2e `talent_fx` AC-13-1 ×2 khổ ✓ (40 đòn T4 một khung: hạt mới ≤ 60, phần vượt gộp vòng) · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log`; V `engineFx.test.ts` trong `Docs/qa/tc091-r2/logs/vitest-full.log` |
| 13-2 | P1 | Pass | Pass | V `engineFx.test.ts` AC-13-2 (trong `Docs/qa/tc091-r2/logs/vitest-full.log`): 5 số → `50 ×5`, hai quái không gộp chung |
| 13-3 | P1 | Pass | Pass | V `engineFxSim.test.ts` (trong `Docs/qa/tc091-r2/logs/vitest-full.log`): băm sim trần 60 / 1e9 / không vẽ bằng nhau |
| 13-4 | P2 | Fail | Pass\*(CR) | R2 chạy lại `june/x13-fx.spec.ts` ✓ (`Docs/qa/tc091-r2/logs/x13.log`): T0→T4 hạt +4/+7/+10/+13/+16 nhưng `scale 0,9`, `alpha 1`, `tint` giống nhau mọi tầng (như R1). Jarvis (B326): 0.9.1 phân tầng bằng số hạt + màu là đủ → CR (BUG-J2), glow/size làm 0.9.2 |
| 13-5 | P1 | Pass | Pass | e2e `talent_gauge` AC-13-5/13-7 3 nghề × 2 khổ ✓ · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log` |
| 13-6 | P1 | Pass\* | Pass\* | e2e `talent_fx` AC-13-6 ×2 ✓ (giảm chuyển động: vòng không nở, hạt ≤ 60); chưa đếm "sáng / tối mỗi giây" bằng video |
| 13-7 | P1 | Pass | Pass | `june/x1-matrix.spec.ts` màn "đồng hồ": 9/9 ô (667×375, 932×430, 812×375 × thường / giảm chuyển động / tai thỏ) 0 lỗi: không giao nhau, không cuộn, trong vùng an toàn (`Docs/qa/tc091-r2/logs/x1.log`) |
| 13-8 | P2 | TBD | TBD | TBD · PIC Harry · cần iPhone / máy thấp thật (≥ 30 fps); bench headless trên máy bận không có giá trị. KHÔNG ghi đạt (B310). Không đổi so R1 |
| 13-9 | P1 | Pass\* | Pass\* | `x13-fx.spec.ts` 13-9 ✓ (tải liên tục 3 s: vòng mới mỗi giây, mỗi vòng chỉ mờ dần 320 ms); chưa quay video 60 fps, PO cần xem |
| 15-1 | P1 | Pass | Pass | `june/lan-r1.spec.ts` (3 máy 0.9.1 thật qua relay, `Docs/qa/tc091-r2/logs/e2e-lan-r1-final.log` 2/2, log `Docs/qa/tc091-r2/logs/lan.log`): loadout host khớp `engines.json` từng ghế: ghế 0 Hộ vệ có CỜ T4 (t1–t4, ⭐2) → host kẹp T3 + ⭐2 (`threshold 2, cap 4, radius 2,6`), ghế 1 Pháp sư T2 ⭐3, ghế 2 Xạ thủ T2; khách `engines === null` |
| 15-2 | P1 | Pass | Pass | Cùng log: 246 sự kiện `eng`, tối đa 1/bé/snap, ≤ 4 toạ độ (≤ 8), ≤ 70 B (≲ 100); loại tin không thêm mới (count, hello, pick, ping, snap, sp, start, tBusy) |
| 15-3 | P1 | Pass | Pass | Cùng log: khách `engineFx.remote` gọi 246 lần từ sự kiện (tầng vẽ 0 cho bạn, 2 cho mình), `engines` null; đếm ⭐ của khách theo `eng.a` (số kích hoạt) thay vì số đòn |
| 15-4 | P1 | Pass | Pass | `june/lan-old.spec.ts` 15-4 R2 ✓ (`Docs/qa/tc091-r2/logs/e2e-x2-lanold-lanr1.log`): máy v0.9.0 THẬT (worktree tag) trong phòng 3 bé: cỗ máy tắt cả ván, không treo, cờ 2 máy mới nguyên |
| 15-5 | P2 | Pass | Pass | `lan-old.spec.ts` 15-5 R2 ✓: host v0.9.0 THẬT + khách 0.9.1 có chiêu lớn tung K/L/Space: 0 lỗi, ván chạy |
| 15-6 | P1 | Pass | Pass | `lan-r1.spec.ts` 15-6 ✓ (2 lần): B tải lại TRANG, "↩ Về đội": ghế 1, lanes trước = sau, cờ y nguyên, vàng 0→0 |
| 15-7 | P2 | Pass | Pass | probe `june/x10-x12.test.ts` 15-7: tổng sát thương cỗ máy ghế 0 khi 1 / 2 / 3 bé = 2018 / 2018 / 2018; 0 `partyScale` trong `sim/engines`, `party/eng*`, `net/protocol` |
| 15-8 | P1 | Pass\* | Pass\* | `git diff --numstat v0.9.0 -- src/net/protocol.ts` = +15 / −0; `PROTOCOL_VERSION` = 6; máy 0.9.0 thật vào được phòng host 0.9.1 (15-4) và ngược lại (15-5). Còn "Ben ký" |
| 16-1 | P1 | Pass | Pass | Như 1-3: golden 35 đạt / 3 skip; diff v0.9.0 = 0 dòng |
| 16-2 | P1 | Pass | Pass | Như 1-6: boundaries OK, grep random/Date.now = 0 (`src/sim`) |
| 16-3 | P1 | Pass\* | Pass\* | `vitest run src` ĐỦ (258 tệp, chạy nền, log `Docs/qa/tc091-r2/logs/vitest-full.log`): 2483 đạt, 1 đỏ, 17 skip, 3 expected-fail (963 s). Đỏ duy nhất `services/local/economy.test.ts` SELL-01 "tự bán" (`autoSold` 0): chạy riêng 44/44 xanh; `src/services/local` chạy lại 2 lần = 270/270 xanh → flaky khi tải cao, không liên quan 0.9.1. `npm run typecheck` rc 0 (`Docs/qa/tc091-r2/logs/typecheck.log`) |
| 16-4 | P1 | Pass | Pass | V 0 đỏ liên quan + e2e cờ tắt X-2 (3 nghề, chơi chung 2 bé) so app v0.9.0 THẬT: tab Lối 0, `engines` null, đồng hồ null, 📜 không, 0 lỗi (`Docs/qa/tc091-r2/logs/x2.log`) |
| 16-5 | P1 | Fail | **Fail** | `june/x1-matrix.spec.ts` (`Docs/qa/tc091-r2/logs/x1.log`): tab Lối và hộp Tẩy ở 667×375 + vùng an toàn dưới 21 px: `.bag-right` cuộn dọc 301 > 294; thêm khổ 812×375 tai thỏ cùng lỗi. BUG-J1 (R1) CHƯA SỬA → BUG-H-091-R2-01 (P1) |
| 16-6 | P1 | Pass\* | Pass\* (giữ R1) | Giữ R1: quét diff 0 `<input>/streak/rank/loot/countdown`; Thử Luyện `gold:0`; R2 thêm: `scan91` 12-10 / 10-9 ✓. Còn "PO ký" |
| 16-7 | P1 | Pass | Pass | V `src/sim/engines` (queue, depth, target, rng, spread, stack, bitparity, lanes) R2 xanh · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); probe X-10 ✓ |
| 16-8 | P2 | Pass | Pass | Rà lại `git log --no-merges v0.9.0..c0464bbf`: mọi commit có dòng trong `CHANGELOG.md` (kiểm bằng `git show --stat`: 0 commit thiếu); 9 commit mới từ R1 đều có dòng tiếng Việt. Ghi chú: dòng B-329 ghi "còn 3/21 ô lệch", số chạy lại là 5/21 (xem 6-8) |
| 16-9 | P1 | TBD | TBD | TBD · PIC Jarvis · `package.json` vẫn 0.9.0, chưa có `## [0.9.1]`, chưa có tag `v0.9.1`. Trạng thái cờ mới: `talents.live=true`, `t4Live=false` (PD-516 sửa PD-500). Jarvis kiểm khi phát hành |
| X-1 | P1 | Fail | **Fail** | Ma trận 3 khổ × 3 màn × 3 điều kiện = 27 ô (thêm 812×375 tai thỏ; `Docs/qa/tc091-r2/logs/x1.log`, ảnh `Docs/qa/tc091-r2/june/ev/x1-*.png` khung đỏ + mũi tên): 23/27 đạt; 4 ô đỏ = tab Lối và hộp Tẩy ở tai thỏ 667×375 và 812×375 (`.bag-right` 301 > 294). Đồng hồ 9/9 đạt; 932×430 đạt cả 9. BUG-J1 chưa sửa → BUG-H-091-R2-01 |
| X-2 | P1 | Pass | Pass | `june/x2-off.spec.ts` 4/4 (`Docs/qa/tc091-r2/logs/x2.log`): 3 nghề cờ tắt so app v0.9.0 THẬT (worktree tag): tab Lối 0, `engines` null, đồng hồ null, 📜 không, 0 lỗi; chơi chung 2 bé cờ tắt: host không cỗ máy, 0 sự kiện `eng` |
| X-3 | P1 | Pass | Pass | probe `june/journey.test.ts` X-3 R2 ✓ (bật → tắt → bật: cờ `tal/mastery` còn, điểm tiêu 2, ⭐3) |
| X-4 | P1 | Pass\* | Pass\* | `lan-r1.spec.ts` ✓: mỗi máy chỉ đếm kích hoạt của MÌNH (engHits Sữa 164, Kem 410, Bơ 82), cờ không lẫn nghề. Chưa thấy ⭐ tăng trong chính ca này vì ca rời ván bằng `openBase` không tắt cảnh Maze (xem mục 5); ⭐ tăng thật đã kiểm ở 9-1 (`star91.spec.ts`, solo). Vitest B-320 phủ đường khách |
| X-5 | P1 | Pass | Pass | `lan-old.spec.ts` 15-4 R2 ✓ (2 máy 0.9.1 + 1 máy v0.9.0 THẬT); round-trip nhân vật: `src/storage` không đổi từ R1 → giữ R1 |
| X-6 | P1 | Pass | Pass | probe `journey.test.ts` X-6 R2 ✓ (0.9.0 → 0.9.1 → 0.9.0 → 0.9.1: `SAVE_VERSION` 2, cờ Lối còn) |
| X-7 | P1 | Pass | Pass | probe `journey.test.ts` X-7 R2 ✓ 2 chế độ: t4Live=false (mua T1–T3, T4 bị từ chối → tẩy → điểm 8, vàng 0→0, T0 + ⭐3 còn, ô K về mặc định, mua lại được) và t4Live=true (T1–T4) |
| X-8 | P1 | Pass | Pass\*(CR) | probe `journey.test.ts` X-8 R2 ✓ 3 nghề × 2 chế độ: phát hành (T4 khoá) → T1–T3, tiêu 3, còn 5, T4 luôn bị từ chối; t4Live=true → tiêu 6, còn 2; không tầng nào mở thiếu nhiệm vụ. CR: Kỳ vọng "T1–T4, còn 2" chỉ khi T4 mở |
| X-9 | P1 | Pass\* | Pass\* (giữ R1) | Giữ R1 + R2: dữ liệu 3 JSON không `price/gold/rank/chance` (V FC-091-6-9, FC-091-7-10 R2 ✓), mạng không loại tin mới (15-2); còn "PO / QC lead ký" |
| X-10 | P1 | Pass | Pass | probe `june/x10-x12.test.ts` X-10 ✓: 10 seed × 5 lần × 1800 tick × (T3, T4) × 3 Lối × 3 bé: băm 5/5 bằng nhau (100 ván), số gọi `rng` bằng bản tắt |
| X-11 | P2 | Pass | Pass (giữ R1) | Giữ R1 (10 800 tổ hợp `pickQuests` băm giống v0.9.0): `git diff --stat 8e472e4f c0464bbf -- src/domain/quest src/sim/quests.ts` = 0 dòng → mã chọn nhiệm vụ không đổi từ R1 |
| X-12 | P1 | Pass | Pass | probe `x10-x12.test.ts` X-12 ✓: 3 bé × T4 × 200 quái × 3600 tick: avg 0,042 ms/tick (≤ 2), p95 0,124, ≤ 8 kích hoạt/tick/bé, ≤ 64/giây/bé, 0 `dropped`; hạt ≤ 60 (e2e 13-1); tải máy ~7–12 |
| X-13 | P1 | TBD | TBD | TBD · PIC Jarvis · như 16-9. Kỳ vọng cũ "cờ TALENT_LIVE tắt khi phát hành" đã bị PD-516 thay (live=true, chỉ T4 khoá) → QC sửa Kỳ vọng; phần đã kiểm: cờ tắt như 0.9.0 (X-2), T4 khoá (7-7) |
| X-14 | P2 | Pass | Pass | probe `journey.test.ts` X-14 R2 ✓: 3 nhân vật T1 + ⭐ 2/4/1, chuyển qua lại + tải lại: cờ đúng nghề, không lẫn |

## 2. Đo thêm
### (a) Thời gian hạ boss: mỗi Lối ở T3 so với bé không Lối (6-8, B-307)
Cách đo (`helen/boss91.probe.test.ts`, `logs/boss.json`): sim `World` tất định, boss từ `bossArena(vùng, cấp boss)`, `creepLive` bật, bé nghề của Lối với `referenceHeroStats/Gear` đúng cấp (ĐỒ tham chiếu, bài học B-307), `Bot` của sim điều khiển, godMode (đo thuần sát thương), 3 seed, trần 600 s. Lối T3 ⭐0 so cùng bé / cấp / đồ / seed KHÔNG Lối.

| Boss (cấp) | Cấp bé | Hộ vệ không Lối → Khiên T3 | Pháp sư không Lối → Sét T3 | Xạ thủ không Lối → Dấu T3 |
|---|---|---|---|---|
| Rừng (10) | 10 | 223 s → 223 s | 155 s → 155 s | 153 s → 153 s |
| Rừng (10) | 30 | 64 s → 64 s | 82 s → 82 s | 61 s → 61 s |
| Mỏ (20) | 20 | > 600 s → > 600 s (còn 92% máu; bot Hộ vệ không hạ nổi) | 371 s → 371 s | 236 s → 236 s |
| Mỏ (20) | 30 | 506 s → 506 s (một phần seed chạm trần 600 s, còn 18% máu) | 200 s → 200 s | 110 s → 110 s |
| Đầm (30, tham khảo) | 30 | 330 s → 330 s | 278 s → 278 s | 225 s → 225 s |

**Kết quả: bật / tắt Lối cho thời gian hạ boss GIỐNG HỆT đến 0,1 s ở mọi ô, sát thương lên boss giống nhau từng đơn vị** (`bossDmgOff` = `bossDmgOn`), `engRun` = 0 trong trận boss, cỗ máy chiếm 0% sát thương. Nguyên nhân (đọc mã): cỗ máy chỉ móc vào `World.hitEnemy` (`this.engines.onHit/onKill`, `world.ts:1634`); đường đánh boss phát `bossHit` ở `world.ts:1108 / 1309 / 1535` không gọi cỗ máy. Hệ quả: lo ngại ở B329 "Dấu Chồng đơn mục tiêu 267 DPS > mốc boss ~130" không xảy ra ở 0.9.1 vì Lối không tác dụng lên boss; thời gian hạ boss do nghề quyết định (Hộ vệ chậm nhất). Xin PO / Jarvis xác nhận "Lối không đánh boss" là chủ ý (mục 5, O-1). Sát thương lên đám quân nhỏ quanh boss vẫn bị Lối tác động (không đo riêng).

### (b) Thời gian / số ván để lên ⭐1 và ⭐4
Cách đo: (1) `helen/boss91.probe.test.ts` ca (b): bé + 5 quái thường cùng cấp liên tục (như bench), 60 s, đếm đúng sự kiện `engRun` (thứ MazeScene đếm cho ⭐); (2) `helen/star91.spec.ts` e2e thật: Pháp sư T2 ⭐1, 171 kích hoạt trong ~4 s rồi rời ván bằng `quitToTitle` → ⭐1 → ⭐2 (`logs/e2e-star91.log`).

| Lối | Tầng · cấp bé | Kích hoạt / phút (bot, 5 quái liên tục) | Phút để đạt ngưỡng ⭐1 (150) |
|---|---|---|---|
| Khiên Dày Lên | T1 · 10 | 2,3 | 64 |
| Khiên Dày Lên | T2 · 20 | 1,7 | 90 |
| Khiên Dày Lên | T3 · 30 | 2,3 | 64 |
| Sét Nhảy | T1 · 10 | 93 | 1,6 |
| Sét Nhảy | T2 · 20 | 141 | 1,1 |
| Sét Nhảy | T3 · 30 | 391 | 0,4 |
| Dấu Chồng | T1 · 10 | 45 | 3,4 |
| Dấu Chồng | T2 · 20 | 46 | 3,3 |
| Dấu Chồng | T3 · 30 | 48 | 3,1 |

- **⭐1** = 1 ván có ≥ 150 kích hoạt. **⭐4** = 4 ván, mỗi ván ≥ 150 kích hoạt: `masteryAfterRun` cộng `min(số ngưỡng đã qua, capPerRun = 1)` nên mỗi ván tối đa +1⭐ và các ngưỡng 400 / 900 / 1800 / 3200 của `starAt` KHÔNG có tác dụng ở 0.9.1 (xem O-2). Số ván tối thiểu để ⭐4 = 4. Thời gian tối thiểu ⭐4 = 4 × cột "phút ⭐1" khi chiến đấu liên tục: Sét 1,5–6,5 phút, Dấu Chồng ~13 phút, Khiên 4–6 giờ.
- **Khiên Dày Lên gần như không lên ⭐** với bot (chỉ ~2 kích hoạt / phút vì chỉ nổ khi bé chặn; bot chặn 6–8 lần/phút). Muốn ngang Dấu Chồng (~48/phút) bé phải chặn gấp ~20 lần bot. Xin Jarvis xét (O-3).
- Số đo trên map đặc (5 quái liên tục quanh bé), ván thật ít quái hơn nên chậm hơn; ngưỡng ⭐ còn [tạm] nên chỉ dùng để so Lối với nhau.

## 3. T4 KHOÁ (kỳ vọng mới, PD-516): các ca đã kiểm theo hành vi khoá
- Cờ thật: `talents.live=true`, `talents.t4Live=false`, `talentMaxTier=3` (probe `r2lock`).
- Domain, 3 nghề: T4 đủ cấp 40 + Thử Lòng + T1–T3 + điểm → `ok:false, reason:level`; cấp 35 + ⭐4 → cũng `level`; đã mua T1–T3: tiêu 3, còn 5, 0 nút mua được, T4 `level` (probe `helen/r2lock.probe.test.ts`, chạy bằng `vitest.tiara.config.ts`).
- UI, 3 nghề × 2 khổ (tiara R2, 6/6, `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24)): ô T4 có lớp `lock`, 0 nút `talent-buy`, chữ tab không có "mở sớm" / gợi ý cấp 35, `talent.buy` T4 bị từ chối (cờ không đổi), chiêu lớn `tal_*_t4` KHÔNG có trong Kho chiêu, ván có cỗ máy chạy T3 + ⭐ (Hộ vệ ⭐4: cap 2+4 = 6; Pháp sư ⭐4: 5+4 = 9 nhảy; perStar vẫn cộng quy mô).
- Chơi chung: ghế có save mang cờ T4 → host kẹp T3 (15-1); khách không tự tính.
- Đường T4 MỞ (t4Live=true, tương lai 0.9.7) vẫn chạy đúng: Kho chiêu có chiêu lớn, gắn ô, tung được, mua T1–T4, tiêu 6 còn 2 (X-7, X-8, 11-1, 11-4, 11-5).

## 4. Lỗi mới
### BUG-H-091-R2-01 · Medium · chặn cổng P1 · tab Lối cuộn dọc 7 px khi vùng an toàn dưới 21 px (BUG-J1 chưa sửa)
- Ảnh hưởng: TC-091-16-5 (P1), TC-091-X-1 (P1). Cũng áp cho 12-2 / 12-3 ở máy thật (spec Dev chỉ thử vùng dưới 20 px).
- Bước tái hiện: `PW_PORT=5479 node node_modules/@playwright/test/cli.js test -c Docs/qa/tc091-r2/june/pw.june.config.ts --project=chromium --workers=1 Docs/qa/tc091-r2/june/x1-matrix.spec.ts` hoặc thủ công: mở `/?res=1&sa=0,59,21,59` ở 667×375 (hoặc 812×375 `&sa=0,59,21,59`); tạo bé Hộ vệ, cấp 22, `app.content.talents.live = true`, cờ `story:TL-guardian-10`, `tal:guardian:khien_day_len.t1`; Balo → Sách kỹ năng → tab ⭐ Trấn Phái; đo `.bag-right` (`scrollHeight` / `clientHeight`).
- Kỳ vọng (AC-091-12-2, AC-091-16-5, X-1): không cuộn dọc ở mọi ô ma trận.
- Thực tế: `.bag-right` 301 > 294 (dư 7 px) ở tab Lối và ở hộp xác nhận Tẩy, cả 667×375 và 812×375 khi `sa` dưới = 21 px; 932×430 đạt; không có vùng an toàn dưới thì đạt. Đúng số R1 (301 / 294), tức B331 sửa Kho chiêu (hàng tab con cùng 3 ô chiêu) nhưng chưa động tới chiều cao tab Lối. Spec Dev `class_kit_ui` thử vùng dưới 20 px (và chỉ Kho chiêu), iPhone ngang thật là 21 px → 1 px khác biệt làm rớt.
- Bằng chứng: `Docs/qa/tc091-r2/logs/x1.log` (4 dòng `.bag-right cuộn dọc 301>294`), ảnh có khung đỏ + mũi tên `Docs/qa/tc091-r2/june/ev/x1-loi-667x375-taitho.png`, `x1-loi-812x375-taitho.png`, `x1-tay-*-taitho.png`.

### BUG-H-091-R2-02 · Low (UX) · tầng 4 khoá ghi "Cấp 35" cho bé đã cấp 40
- Ảnh hưởng: TC-091-12-4 / 12-9 (trải nghiệm), kỳ vọng khoá T4 (B332).
- Bước tái hiện: Hộ vệ cấp 40, xong Thử Gan/Trí/Đội/Lòng, đã mua T1–T3, ⭐4; Balo → Sách → tab Trấn Phái; chạm ô T4.
- Kỳ vọng: ô khoá cho bé hiểu là "chưa mở / sắp có" (icon khoá, không nêu điều kiện đã đạt).
- Thực tế: ô T4 có ký hiệu "🔒 35" và chi tiết "🔒 Cấp 35" (aria-label "cần cấp …") dù bé cấp 40 đã đủ cấp: bé tưởng còn thiếu điều kiện, nhưng không bao giờ mở được ở 0.9.1. Ảnh `Docs/qa/tc091-r2/tiara/shots/r2-t4-khoa-guardian-667x375.png` (khung "Cấp 35" cạnh nút Tẩy). Do tái dùng trạng thái `level` có sẵn nên đúng với quyết định B332; chỉ cần đổi chữ.

## 5. Quan sát (không tính lỗi, cần người xem)
- **O-1 (PO / Jarvis):** Lối KHÔNG tác dụng lên boss (mục 2a): `hitEnemy` có cỗ máy, đường `bossHit` không. Nếu chủ ý thì ghi vào US; nếu không, đây là lỗi lớn (Lối vô dụng khi đánh boss).
- **O-2 (QC / Dev):** `starAt` [150, 400, 900, 1800, 3200] chỉ ngưỡng đầu có tác dụng vì `capPerRun` = 1: ⭐4 = 4 ván ≥ 150 kích hoạt. Nếu ý đồ là cộng dồn theo ngưỡng thì `masteryAfterRun` cần xét ngưỡng theo ⭐ hiện tại.
- **O-3 (Jarvis):** Khiên Dày Lên ≈ 2 kích hoạt/phút (bot) → ⭐1 ~64–90 phút chiến đấu liên tục (mục 2b).
- **O-4:** bench `tools/bench-engine.mjs` chạy lại ra 5/21 ô lệch (CHANGELOG / B329 ghi 3/21): 2 ô Dấu Chồng T4 do khoá T4 kẹp tầng (số T4 chưa đo được). Nên đo lại khi mở T4 (0.9.7) và sửa số CHANGELOG nếu muốn khớp.
- **O-5:** Sét Nhảy T1 (`jumps 1, range 1`) yếu hơn T0 (`jumps 1, range 2`): người chơi lên T1 mất tầm; liên quan 3-4. Jarvis đã ghi "sửa chữ mô tả ở 0.9.2".
- **O-6:** ca LAN rời ván bằng `app.openBase` KHÔNG tắt cảnh Maze nên không ghi ⭐; chỉ `quitToTitle` / `startLevel` mới tắt (BootScene). Không phải lỗi sản phẩm, nhưng QC nên ghi vào TC khi viết ca "rời ván".
- **O-7 (Designer):** vòng Khiên Bùng khi tung vẫn màu vàng trong khi Kim đã là cyan (R1 11-8 / 12-9; ảnh `tiara/shots/12-9-guardian-4-chieu-lon-trong-van.png`).
- **O-8:** hai ca e2e đỏ giả do tải máy (12-6 @932×430, `lan-r1` 3 máy timeout `create-ok` một lần) đều chạy lại xanh; vitest `economy.test.ts` SELL-01 đỏ một lần trong lô đủ (flaky).

## 6. Đã chạy / giữ lại
- Chạy lại thật 122 TC; giữ R1 7 TC: 6-5, 7-9, 8-7, 10-6, 16-6, X-9, X-11.
- Hạ tầng dựng cho R2: worktree `/Users/harry/.claude/jobs/51cfd598/tmp/h333` (release/0.9.1 c0464bbf) + worktree v0.9.0 (tag) cho X-2 / LAN máy cũ, cổng 5479 (mới) và 5469 (cũ); đã tắt vite và xoá worktree khi xong.
- Ca sửa cho R2 so với R1: `june/journey.test.ts` X-7 / X-8 chạy cả t4Live=false và true; `june/x1-matrix.spec.ts` thêm 812×375; `june/lan-r1.spec.ts` ghế 0 mang cờ T4 (kiểm kẹp T3), cấp 22 (cấp 40 làm quái chết nhanh → ca tải của June hết quái, bỏ qua); `tiara/tiara.spec.ts` thêm 6 ca "T4 khoá"; `tiara/count91.probe.test.ts` đếm `engRun`; `helen/boss91.probe.test.ts`, `helen/star91.spec.ts`, `helen/r2lock.probe.test.ts` mới; `helen/h324_1x.spec.ts` đọc T0 từ `engines.json`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Lượt R2 TC-091: 129 TC trên release/0.9.1 c0464bbf, 2 bug mới, 8 quan sát | Helen (QT-1) |
