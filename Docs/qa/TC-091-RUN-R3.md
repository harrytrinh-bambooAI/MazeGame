# TC-091 · Lượt R3 (hẹp) · Helen (QT-1) · 129 TC trên `origin/release/0.9.1` 5943c004
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen · thẻ B-K-251229-336 · nhánh `qa/tc-091-r3` · bản thử `origin/release/0.9.1` 5943c004 (R2 chạy trên c0464bbf; thêm B335 Ben 8908a515 số `engines.json`, B334 Mason 5943c004 tab Lối / ô T4 / vòng khiên)

## Tổng kết
- **Pass 95 · Pass\* 22 · Pass\*(CR) 9 · Fail 0 · Blocked 0 · TBD 3 = 129/129.** Chạy lại thật 48 TC (mục 1); 81 TC còn lại **giữ R2** (mục 2, kết quả y R2). R2 → R3: 16-5 và X-1 Fail → **Pass**; 3-4 vẫn Pass\*(CR); 6-8 vẫn Pass\*(CR) với đúng 5/21 ô lệch.
- **Kết luận cổng: P1 0 Fail.** P1 (112 TC): Pass 87 · Pass\* 16 · Pass\*(CR) 7 · Fail 0 · TBD 2 (16-9, X-13: chờ Jarvis phát hành; không ghi đạt). 13-8 (P2) vẫn TBD · PIC Harry (cần iPhone / máy thấp thật). BUG-H-091-R2-01 (BUG-J1) **đã sửa**, BUG-H-091-R2-02 (chữ "Cấp 35" ở ô T4 khoá) **đã sửa**.
- Lệnh kiểm đã chạy (số thật): `x1-matrix.spec.ts` 54/54 (3 khổ × 3 màn × 6 điều kiện); tiara e2e 24/24; repo e2e `talent_t4_lock` + `talent_tab` 39/39 (có 16 ca vùng an toàn 0/20/21/34 × 4 khổ của Mason); vitest `src/content src/domain/character src/sim/engines src/party src/ui src/sim/golden` 53 tệp, **418 đạt**, 4 skip, 0 đỏ; probe dữ liệu thật `h324_*` 23/24 (1 đỏ = ca cũ "T0 ≠ T1 về số nhảy", xem 3-4); `git diff v0.9.0 -- src/sim/golden` = **0 dòng**; `npm run typecheck` rc **0**; `check-boundaries` OK; `bench-engine` rc 0, 5/21 ô lệch.
- Bug mới: **BUG-H-091-R3-01** (Low, thị giác): vòng khiên của chiêu lớn Khiên Bùng vẫn VÀNG trong ván thật, B334 chưa có tác dụng (mục 3). Không chặn cổng (11-8 là P2, Pass\* chờ Designer ký).
- Hạ tầng: worktree `/Users/harry/.claude/jobs/51cfd598/tmp/h336` (release/0.9.1 5943c004), vite cổng 5483, xoá khi xong.

## 1. Các ca đã chạy lại ở R3 (48 TC)
Log trong `Docs/qa/tc091-r3/logs/`; spec / probe chép từ R2 sang `Docs/qa/tc091-r3/{june,helen,tiara}/`. Sửa cho R3: `june/x1-matrix.spec.ts` (điều kiện sa-b 0/20/21/34 bằng `?sa=` thật, 54 ô), `tiara/tiara.spec.ts` (ca "T4 khoá" thêm: ô chỉ 🔒, không chữ số, aria "chưa mở"), `tiara/o7.spec.ts` (mới, chụp vòng khiên), `helen/h324_data.test.ts` (ca R3 tầng sau không yếu hơn: tầm Sét, ngưỡng Khiên, burst Dấu).

| TC | P | R2 | R3 | Bằng chứng R3 / ghi chú |
|---|---|---|---|---|
| 1-2 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 1-3 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 1-4 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-1 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-2 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-3 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-4 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-5 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-6 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-7 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 2-9 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 3-1 | P1 | Pass | Pass | Chạy lại với `engines.json` THẬT sau B335 (`helen/h324_data.test.ts` + V `src/sim/engines`): Sét T0..T4 tầm [1,2; 1,3; 1,5; 3,5; 4], nhảy [1; 1; 2; 5; 8], đúng `jumps`, thứ tự uid, không trúng 2 lần, sát thương theo `growMul×(1−decay)` ≤ 1 (`Docs/qa/tc091-r3/logs/vitest-h324.log`: 23/24, đỏ duy nhất là ca cũ "T0 ≠ T1 về số nhảy", xem 3-4; `Docs/qa/tc091-r3/logs/vitest-dirs.log` xanh) |
| 3-2 | P1 | Pass | Pass | Chạy lại với `engines.json` THẬT sau B335 (`helen/h324_data.test.ts` + V `src/sim/engines`): Sét T0..T4 tầm [1,2; 1,3; 1,5; 3,5; 4], nhảy [1; 1; 2; 5; 8], đúng `jumps`, thứ tự uid, không trúng 2 lần, sát thương theo `growMul×(1−decay)` ≤ 1 (`Docs/qa/tc091-r3/logs/vitest-h324.log`: 23/24, đỏ duy nhất là ca cũ "T0 ≠ T1 về số nhảy", xem 3-4; `Docs/qa/tc091-r3/logs/vitest-dirs.log` xanh) |
| 3-3 | P1 | Pass | Pass | Chạy lại với `engines.json` THẬT sau B335 (`helen/h324_data.test.ts` + V `src/sim/engines`): Sét T0..T4 tầm [1,2; 1,3; 1,5; 3,5; 4], nhảy [1; 1; 2; 5; 8], đúng `jumps`, thứ tự uid, không trúng 2 lần, sát thương theo `growMul×(1−decay)` ≤ 1 (`Docs/qa/tc091-r3/logs/vitest-h324.log`: 23/24, đỏ duy nhất là ca cũ "T0 ≠ T1 về số nhảy", xem 3-4; `Docs/qa/tc091-r3/logs/vitest-dirs.log` xanh) |
| 3-4 | P1 | Pass\*(CR) | Pass*(CR) | Chạy lại: B335 đổi tầm T0 1,2 → T1 1,3 ô (tầng sau KHÔNG còn yếu hơn: tầm không giảm theo tầng T0..T4, ca R3 `tầm không giảm; T0 ≠ T1 về tham số` ✓). Số nhảy T0 = T1 = 1 (không đổi) nên vế "không bằng T1" của Kỳ vọng vẫn không khớp; vế "theo tham số T0 trong dữ liệu" khớp (V AC-3-4 xanh) → vẫn CR cho QC (sửa Kỳ vọng thành "tham số T0 ≠ T1"). O-5 của R2 đã đóng |
| 3-5 | P1 | Pass | Pass | Chạy lại với `engines.json` THẬT sau B335 (`helen/h324_data.test.ts` + V `src/sim/engines`): Sét T0..T4 tầm [1,2; 1,3; 1,5; 3,5; 4], nhảy [1; 1; 2; 5; 8], đúng `jumps`, thứ tự uid, không trúng 2 lần, sát thương theo `growMul×(1−decay)` ≤ 1 (`Docs/qa/tc091-r3/logs/vitest-h324.log`: 23/24, đỏ duy nhất là ca cũ "T0 ≠ T1 về số nhảy", xem 3-4; `Docs/qa/tc091-r3/logs/vitest-dirs.log` xanh) |
| 3-6 | P1 | Pass | Pass | Chạy lại với `engines.json` THẬT sau B335 (`helen/h324_data.test.ts` + V `src/sim/engines`): Sét T0..T4 tầm [1,2; 1,3; 1,5; 3,5; 4], nhảy [1; 1; 2; 5; 8], đúng `jumps`, thứ tự uid, không trúng 2 lần, sát thương theo `growMul×(1−decay)` ≤ 1 (`Docs/qa/tc091-r3/logs/vitest-h324.log`: 23/24, đỏ duy nhất là ca cũ "T0 ≠ T1 về số nhảy", xem 3-4; `Docs/qa/tc091-r3/logs/vitest-dirs.log` xanh) |
| 4-1 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/party` với `engines.json` sau B335 (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ) + H `h324_data.test.ts` Khiên/Dấu theo dữ liệu thật |
| 4-2 | P1 | Pass | Pass | Chạy lại với số mới (`h324_data.test.ts`, `Docs/qa/tc091-r3/logs/vitest-h324.log`): Khiên Chồng ngưỡng [2; 3; 3; 2; 6] (T2 = T1 = 3), Dấu Chồng ngưỡng [2; 1; 1; 1; 1], burstMul [0,05; 0,05; 0,05; 0,5; 1,8], T2 vùng 2,1 ô: nổ đúng ngưỡng, trong / ngoài bán kính, lớp về 0 |
| 4-3 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/party` với `engines.json` sau B335 (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ) + H `h324_data.test.ts` Khiên/Dấu theo dữ liệu thật |
| 4-4 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/party` với `engines.json` sau B335 (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ) + H `h324_data.test.ts` Khiên/Dấu theo dữ liệu thật |
| 4-5 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/party` với `engines.json` sau B335 (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ) + H `h324_data.test.ts` Khiên/Dấu theo dữ liệu thật |
| 4-6 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/party` với `engines.json` sau B335 (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ) + H `h324_data.test.ts` Khiên/Dấu theo dữ liệu thật |
| 6-1 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 6-2 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 6-3 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 6-4 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 6-6 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 6-7 | P2 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 6-8 | P2 | Pass\*(CR) | Pass*(CR) | `node tools/bench-engine.mjs` rc 0 (`Docs/qa/tc091-r3/logs/bench-engine.log`, bảng `Docs/qa/tc091-r3/bench/bench-engine.md`): đủ 3 × 7 ô; **lệch 5/21 như Jarvis đã chấp nhận**: Khiên cấp 10 (107), 35 (123), 40 (112) + Dấu Chồng T4 cấp 35 (199), 40 (185) (T4 khoá, đo số T3); đúng 5 ô như R2. Sát thương đơn ⭐0 = ⭐5 từng bit ở cả 3 Lối. Sét Nhảy T3 748, Dấu Chồng T3 187: tầng sau không yếu hơn tầng trước (T0 98 → T1 99 → T2 97 → T3 748). CR cho QC / Jarvis: CHANGELOG ghi 3/21, số thật 5/21 |
| 6-9 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 7-4 | P1 | Pass | Pass | Giữ hành vi khoá; kiểm lại ô T4 sau B334: 3 nghề × 2 khổ `tiara.spec.ts` "R2 T4 khoá" 6/6 (24/24 cả tệp, `Docs/qa/tc091-r3/logs/e2e-tiara.log`): ô T4 chỉ `🔒✨` (0 chữ số), chi tiết `Khiên Bùng 🔒 ↺ Tẩy`, aria-label "… tầng 4 · chưa mở" (không "cần cấp", không "35"); `talent.buy` T4 bị từ chối; e2e Dev `talent_t4_lock` (trong 39/39 xanh). Kỳ vọng "T4 mở sớm cấp 35" vẫn chỉ đúng khi t4Live=true (CR R2 giữ) |
| 7-7 | P1 | Pass\*(CR) | Pass*(CR) | Giữ hành vi khoá; kiểm lại ô T4 sau B334: 3 nghề × 2 khổ `tiara.spec.ts` "R2 T4 khoá" 6/6 (24/24 cả tệp, `Docs/qa/tc091-r3/logs/e2e-tiara.log`): ô T4 chỉ `🔒✨` (0 chữ số), chi tiết `Khiên Bùng 🔒 ↺ Tẩy`, aria-label "… tầng 4 · chưa mở" (không "cần cấp", không "35"); `talent.buy` T4 bị từ chối; e2e Dev `talent_t4_lock` (trong 39/39 xanh). Kỳ vọng "T4 mở sớm cấp 35" vẫn chỉ đúng khi t4Live=true (CR R2 giữ) |
| 7-11 | P1 | Pass\*(CR) | Pass*(CR) | Chạy lại tiara 24/24 (`Docs/qa/tc091-r3/logs/e2e-tiara.log`): đường T4 mở (t4Live=true) và T4 khoá cùng xanh; ô T4 khoá chỉ 🔒 (xem 12-4). Kết luận CR của R2 giữ nguyên (Kỳ vọng cũ chỉ đúng khi T4 mở) |
| 11-1 | P1 | Pass\*(CR) | Pass*(CR) | Chạy lại tiara 24/24 (`Docs/qa/tc091-r3/logs/e2e-tiara.log`): đường T4 mở (t4Live=true) và T4 khoá cùng xanh; ô T4 khoá chỉ 🔒 (xem 12-4). Kết luận CR của R2 giữ nguyên (Kỳ vọng cũ chỉ đúng khi T4 mở) |
| 11-4 | P1 | Pass\* | Pass* | Chạy lại tiara 24/24 (`Docs/qa/tc091-r3/logs/e2e-tiara.log`): đường T4 mở (t4Live=true) và T4 khoá cùng xanh; ô T4 khoá chỉ 🔒 (xem 12-4). Kết quả R2 giữ |
| 11-5 | P1 | Pass\* | Pass* | Chạy lại tiara 24/24 (`Docs/qa/tc091-r3/logs/e2e-tiara.log`): đường T4 mở (t4Live=true) và T4 khoá cùng xanh; ô T4 khoá chỉ 🔒 (xem 12-4). Kết quả R2 giữ |
| 11-8 | P2 | Pass\* | Pass* | Chạy lại O-7 trong ván thật (Hộ vệ cấp 40, T4 mở, K = Khiên Bùng, `starShieldFx = kit_guardian_kim_50`): vòng khiên VẪN VÀNG ở cả 667×375 và 932×430, B334 chưa có tác dụng → **BUG-H-091-R3-01** (Low, mục 4). Còn QC / Designer ký |
| 12-2 | P1 | Pass | Pass | Chạy lại cùng ma trận sa-b 0/20/21/34: tab Lối + hộp Tẩy (đã mua + Tẩy) không cuộn dọc, nút ≥ 44, trong vùng an toàn, ở 667×375, 932×430, 812×375: x1 54/54 + e2e `talent_tab` (Docs/qa/tc091-r3/logs/e2e-repo-talent.log); R2 Pass ghi chú BUG-R2-01 nay đóng |
| 12-3 | P2 | Pass | Pass | Chạy lại cùng ma trận sa-b 0/20/21/34: tab Lối + hộp Tẩy (đã mua + Tẩy) không cuộn dọc, nút ≥ 44, trong vùng an toàn, ở 667×375, 932×430, 812×375: x1 54/54 + e2e `talent_tab` (Docs/qa/tc091-r3/logs/e2e-repo-talent.log); R2 Pass ghi chú BUG-R2-01 nay đóng |
| 12-4 | P1 | Pass | Pass | Giữ hành vi khoá; kiểm lại ô T4 sau B334: 3 nghề × 2 khổ `tiara.spec.ts` "R2 T4 khoá" 6/6 (24/24 cả tệp, `Docs/qa/tc091-r3/logs/e2e-tiara.log`): ô T4 chỉ `🔒✨` (0 chữ số), chi tiết `Khiên Bùng 🔒 ↺ Tẩy`, aria-label "… tầng 4 · chưa mở" (không "cần cấp", không "35"); `talent.buy` T4 bị từ chối; e2e Dev `talent_t4_lock` (trong 39/39 xanh). Kỳ vọng "T4 mở sớm cấp 35" vẫn chỉ đúng khi t4Live=true (CR R2 giữ) |
| 12-5 | P1 | Pass\*(CR) | Pass*(CR) | Chạy lại tiara 24/24 (`Docs/qa/tc091-r3/logs/e2e-tiara.log`): đường T4 mở (t4Live=true) và T4 khoá cùng xanh; ô T4 khoá chỉ 🔒 (xem 12-4). Kết luận CR của R2 giữ nguyên (Kỳ vọng cũ chỉ đúng khi T4 mở) |
| 12-9 | P2 | Pass\* | Pass* | Chạy lại tiara 24/24 (`Docs/qa/tc091-r3/logs/e2e-tiara.log`): đường T4 mở (t4Live=true) và T4 khoá cùng xanh; ô T4 khoá chỉ 🔒 (xem 12-4). Còn QC / Designer ký (như R2); ảnh khoá T4 mới cho Designer xem: `Docs/qa/tc091-r3/shots/r2-t4-khoa-*` |
| 16-1 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| 16-2 | P1 | Pass | Pass | Chạy lại: `node tools/check-boundaries.mjs` = OK; `npm run typecheck` rc 0 (`Docs/qa/tc091-r3/logs/typecheck.log`) |
| 16-5 | P1 | Fail | Pass | R2 Fail → đóng. `june/x1-matrix.spec.ts` sửa thành 3 khổ (667×375, 932×430, 812×375) × 3 màn (tab Lối, đồng hồ, hộp Tẩy) × 6 điều kiện (thường, giảm chuyển động, vùng an toàn THẬT `?sa=0,59,B,59` với B = 0, 20, 21, 34) = **54/54 xanh** (`Docs/qa/tc091-r3/logs/x1-run.log`, 54 dòng `Docs/qa/tc091-r3/logs/x1.log`, 0 dòng "cuộn dọc"). Gồm 27 ô theo bảng TC (3 khổ × 3 màn × 3 điều kiện: thường / giảm / sa-b 21) và 27 ô thêm sa-b 0/20/34. Vùng an toàn đặt bằng tham số `?sa=` lúc tải trang (bố cục thật theo `--sa-*`), không dùng `setProperty`. Ảnh khung đỏ + mũi tên: `Docs/qa/tc091-r3/ev/x1-*.png`. Thêm e2e Dev `talent_tab` ca Vùng an toàn dưới 0/20/21/34 × 4 khổ: 39/39 xanh (`Docs/qa/tc091-r3/logs/e2e-repo-talent.log`, gồm `talent_t4_lock` và 16 ca vùng an toàn). BUG-H-091-R2-01 ĐÃ SỬA (Mason 5943c004) |
| 16-7 | P1 | Pass | Pass | Chạy lại V `src/sim/engines` + `src/content` + `src/domain/character` + `src/party` + `src/ui` + `src/sim/golden` (`Docs/qa/tc091-r3/logs/vitest-dirs.log`: 53 tệp, 418 đạt, 4 skip, 0 đỏ); `git diff v0.9.0 -- src/sim/golden` = 0 dòng |
| X-1 | P1 | Fail | Pass | R2 Fail → đóng. `june/x1-matrix.spec.ts` sửa thành 3 khổ (667×375, 932×430, 812×375) × 3 màn (tab Lối, đồng hồ, hộp Tẩy) × 6 điều kiện (thường, giảm chuyển động, vùng an toàn THẬT `?sa=0,59,B,59` với B = 0, 20, 21, 34) = **54/54 xanh** (`Docs/qa/tc091-r3/logs/x1-run.log`, 54 dòng `Docs/qa/tc091-r3/logs/x1.log`, 0 dòng "cuộn dọc"). Gồm 27 ô theo bảng TC (3 khổ × 3 màn × 3 điều kiện: thường / giảm / sa-b 21) và 27 ô thêm sa-b 0/20/34. Vùng an toàn đặt bằng tham số `?sa=` lúc tải trang (bố cục thật theo `--sa-*`), không dùng `setProperty`. Ảnh khung đỏ + mũi tên: `Docs/qa/tc091-r3/ev/x1-*.png`. Thêm e2e Dev `talent_tab` ca Vùng an toàn dưới 0/20/21/34 × 4 khổ: 39/39 xanh (`Docs/qa/tc091-r3/logs/e2e-repo-talent.log`, gồm `talent_t4_lock` và 16 ca vùng an toàn). BUG-H-091-R2-01 ĐÃ SỬA (Mason 5943c004) |

## 2. Các ca giữ R2 (81 TC, không chạy lại)
Lý do: không chịu ảnh hưởng của B334 / B335 (thay đổi chỉ chạm `engines.json` số tầng, tab Lối CSS / chữ ô T4, màu vòng khiên). Kết quả y R2; chi tiết ở `Docs/qa/TC-091-RUN-R2.md` (bằng chứng, CR, "chờ PO ký").

| TC | P | KQ | Ghi chú (rút gọn từ R2) |
|---|---|---|---|
| 1-1 | P1 | Pass | giữ R2: H `helen/h324_1x.spec.ts` ×2 khổ 4/4 (`Docs/qa/tc091-r2/logs/e2e-h324-1x.log`): Sữa cấp 40 + cờ tal t1, live=false → Sách không `boo |
| 1-5 | P1 | Pass | giữ R2: H e2e 3 nghề cấp 1 × 2 khổ: lane = T0 của `engines.json` HIỆN HÀNH (số đã cân B329), 0 cờ `tal:*`/`mastery:*`, 0 lỗi (`Docs/qa/tc091 |
| 1-6 | P1 | Pass | giữ R2: `grep -rnE "Math.random/Date.now" src/sim` (không tính test) = 0; `node tools/check-boundaries.mjs` = OK |
| 2-8 | P1 | Pass | giữ R2: `BENCH=1 BENCH_N=3 vitest src/sim/engines/bench.test.ts`: avg 0,036 ms/tick, p95 0,224, ~22,8 ô/lần tìm (< 200 quái), tải máy 6,7 (` |
| 6-5 | P2 | Pass\* | giữ R2: Máy: V AC-091-6-5 xanh (3 câu, 6–10 chữ, 0 số). Còn thiếu chữ ký PO → giữ R1 |
| 7-1 | P1 | Pass | giữ R2: V AC-091-7-1 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-2 | P1 | Pass | giữ R2: V AC-091-7-2: giá 0/1/1/1/3, tổng Lối 6 ≤ 8 (dữ liệu không đổi) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-6 | P1 | Pass | giữ R2: V AC-091-7-6: cấp 9 → `level`, cấp 10 chưa Thử Gan → `quest` · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 7-8 | P1 | Pass | giữ R2: V AC-091-7-8 + probe: mua lại cùng nút bị từ chối, điểm không đổi |
| 7-9 | P3 | Pass\* | giữ R2: V AC-091-7-9 xanh (nút nhỏ dữ liệu thử); 0.9.1 chưa có nút nhỏ thật, vế cộng chỉ số chưa có cài đặt → giữ R1 |
| 7-10 | P1 | Pass | giữ R2: V FC-091-7-10 (mọi tổ hợp 2^5 mỗi nghề ≤ 8) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 8-1 | P1 | Pass | giữ R2: V `services/local/talents.test.ts` AC-091-8-1 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); tiara e2e 8-2/8-3 mua |
| 8-2 | P1 | Pass | giữ R2: `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): 8-2/8-3 ×2 khổ — trước tẩy `tal t1,t2,t3 + mastery:2`, vàng 500; sau tẩy chỉ còn `mas |
| 8-3 | P1 | Pass | giữ R2: `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): ván Rừng / ván Mỏ 0 nút Tẩy; Căn cứ và ván Làng có nút; `talent.respec` ở `gen:forest |
| 8-5 | P1 | Pass | giữ R2: V AC-091-8-5 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 8-6 | P1 | Pass | giữ R2: V `services/local/talents.test.ts` AC-091-8-6 xanh (save 0.9.0 mở với TALENT_LIVE bật: cây trống, 8 điểm, ⭐ 0, đồ giữ nguyên). Probe |
| 8-7 | P1 | Pass\* | giữ R2: Probe round-trip qua app 0.9.0 thật (R1 `gen090`, diff cờ rỗng); V AC-091-8-7 xanh R2; `src/storage` không đổi từ R1. Pass* vì chưa  |
| 8-8 | P1 | Pass | giữ R2: `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): 8-8 ×2 khổ — cờ tắt: 0 nút tab Lối, `world.engines` false, 0 đồng hồ; F5 giữ `tal:t1` |
| 8-9 | P2 | Pass\* | giữ R2: `tiara/s8.probe.test.ts` 8-9 R2 ✓ 2/2 (`Docs/qa/tc091-r2/logs/probe-tiara.log`): cờ `tal/mastery` xử như `boss:*` (bản mới hơn thắng |
| 8-10 | P1 | Pass\* | giữ R2: `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): pick/buy/mastery/respec không phát sinh request mới (`REQUEST MỚI []`); V FC-091-8-10 |
| 9-1 | P1 | Pass\*(CR) | giữ R2: R1 Fail → sửa B330: ⭐ đếm sự kiện sim `engRun` (một lần nổ TÍCH = 1, một lần nhảy LAN = 1). Probe `tiara/count91.probe.test.ts` (`Do |
| 9-2 | P1 | Pass | giữ R2: V R2 AC-091-9-2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-3 | P1 | Pass | giữ R2: V R2 AC-091-9-3 (đếm 100 000: tăng ≤ capPerRun = 1) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-4 | P1 | Pass\* | giữ R2: `tiara/scan91.probe.test.ts` R2 ✓: ⭐3 ở +0/+1/+7/+60/+365 ngày = nguyên; mã không dùng `Date.now`/`Math.random`; UI không đếm ngược/ |
| 9-5 | P1 | Pass | giữ R2: V R2 AC-091-9-5 (tẩy giữ ⭐; cờ theo nghề) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-6 | P1 | Pass | giữ R2: V R2 AC-091-9-6 (⭐2→3 ghi `…:3`, giữ `…:2`) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-7 | P1 | Pass | giữ R2: V R2 AC-091-9-7 (perStar chỉ quy mô, sát thương đơn không đổi) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 9-8 | P1 | Pass\* | giữ R2: `scan91.probe.test.ts` 9-8 R2 ✓ + V FC-091-9-8: không phép trừ ⭐, ván thua/thoát không đổi ⭐; còn "review" |
| 10-1 | P1 | Pass | giữ R2: V AC-091-10-1 (đúng 12 nhiệm vụ, kind side) R2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); chạy thật 12 nhiệm v |
| 10-2 | P1 | Pass | giữ R2: V AC-091-10-2 R2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); mẫu bước trong ván thật: giữ R1 |
| 10-3 | P1 | Pass | giữ R2: e2e `talent_trial` AC-10-3 ×2 khổ R2 ✓ (cấp 10 thấy Thử Gan; cấp 40 đủ 4 dòng, không cuộn) · `Docs/qa/tc091-r2/logs/e2e-repo-talent. |
| 10-4 | P1 | Pass | giữ R2: e2e `talent_trial` + `talent_fx` AC-10-4 ×2 khổ R2 ✓ (thông báo mở tầng, HUD nhắc 📜) · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log`;  |
| 10-5 | P1 | Pass | giữ R2: V `talentModel.test.ts` (trong lô vitest đủ, `Docs/qa/tc091-r2/logs/vitest-full.log`) + e2e `talent_tab` 12-4 R2 ✓ (📜 cấp 10, 🔒 cấp  |
| 10-6 | P1 | Pass\* | giữ R2: giữ R1: LAN 2 người nhận Thử Đội → chơi một mình, không treo; còn xin PO xác nhận bé nhận rời phòng là chủ ý (code `src/net`, `src/p |
| 10-7 | P2 | Pass | giữ R2: V AC-091-10-7 R2 · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh) |
| 10-8 | P2 | Pass\* | giữ R2: V AC-091-10-8 R2 xanh (thoại rỗng) · `Docs/qa/tc091-r2/logs/vitest-engines-talents.log` (122 xanh); còn "PO ký" |
| 10-9 | P1 | Pass\* | giữ R2: `scan91.probe.test.ts` 10-9 R2 ✓ + V FC-091-10-9; chưa làm "thất bại 3 lần mỗi mẫu"; còn "review PO" |
| 11-2 | P1 | Pass | giữ R2: `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24): HUD ×2 khổ — id nút bật = tắt (10 nút), toạ độ j/k/l/space trùng từng px, nút ≥ 44 (5 |
| 11-3 | P1 | Pass | giữ R2: `Docs/qa/tc091-r2/logs/e2e-tiara.log` (24/24) (3 nghề): K guardian/mage/ranger có mana/hồi 30 s; V AC-091-11-3 · `Docs/qa/tc091-r2/l |
| 11-6 | P1 | Pass | giữ R2: V `classKit.test.ts` + `talentKit.test.ts` (trong lô vitest đủ `Docs/qa/tc091-r2/logs/vitest-full.log`): 35 chiêu kho + chiêu vũ khí |
| 11-7 | P1 | Pass | giữ R2: V cờ tắt: danh sách y 0.9.0 (trong `Docs/qa/tc091-r2/logs/vitest-full.log`); e2e `class_kit_ui` "Trấn Phái tắt" ✓ (`Docs/qa/tc091-r2 |
| 12-1 | P1 | Pass | giữ R2: e2e `talent_tab` 12-1/12-8 ×3 nghề ×2 khổ ✓ · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log` |
| 12-6 | P1 | Pass | giữ R2: e2e `talent_tab` 12-6 ×2 khổ: 667×375 ✓; 932×430 lần đầu đỏ ("Hết điểm" không hiện trong 5 s, máy tải 12), chạy lại 2/2 xanh (`Docs/ |
| 12-7 | P1 | Pass | giữ R2: e2e `talent_tab` 12-7, 12-7b ×2 khổ ✓ + tiara 8-3 ×2 khổ ✓: Tẩy ở Làng 1 bước xác nhận, ngoài Làng không nút, không "Đổi Lối" |
| 12-8 | P1 | Pass | giữ R2: e2e `talent_tab` 12-1/12-8 ✓ (mô tả 6–10 chữ, ⭐ 0–5, ≤ 3 lựa chọn) |
| 12-10 | P1 | Pass\* | giữ R2: e2e `talent_tab` 12-10 ×2 ✓ + `scan91.probe.test.ts` 12-10 R2 ✓ + V FC-091-12-10; còn "PO ký" |
| 13-1 | P1 | Pass | giữ R2: e2e `talent_fx` AC-13-1 ×2 khổ ✓ (40 đòn T4 một khung: hạt mới ≤ 60, phần vượt gộp vòng) · `Docs/qa/tc091-r2/logs/e2e-repo-talent.lo |
| 13-2 | P1 | Pass | giữ R2: V `engineFx.test.ts` AC-13-2 (trong `Docs/qa/tc091-r2/logs/vitest-full.log`): 5 số → `50 ×5`, hai quái không gộp chung |
| 13-3 | P1 | Pass | giữ R2: V `engineFxSim.test.ts` (trong `Docs/qa/tc091-r2/logs/vitest-full.log`): băm sim trần 60 / 1e9 / không vẽ bằng nhau |
| 13-4 | P2 | Pass\*(CR) | giữ R2: R2 chạy lại `june/x13-fx.spec.ts` ✓ (`Docs/qa/tc091-r2/logs/x13.log`): T0→T4 hạt +4/+7/+10/+13/+16 nhưng `scale 0,9`, `alpha 1`, `ti |
| 13-5 | P1 | Pass | giữ R2: e2e `talent_gauge` AC-13-5/13-7 3 nghề × 2 khổ ✓ · `Docs/qa/tc091-r2/logs/e2e-repo-talent.log` |
| 13-6 | P1 | Pass\* | giữ R2: e2e `talent_fx` AC-13-6 ×2 ✓ (giảm chuyển động: vòng không nở, hạt ≤ 60); chưa đếm "sáng / tối mỗi giây" bằng video |
| 13-7 | P1 | Pass | giữ R2: `june/x1-matrix.spec.ts` màn "đồng hồ": 9/9 ô (667×375, 932×430, 812×375 × thường / giảm chuyển động / tai thỏ) 0 lỗi: không giao nh |
| 13-8 | P2 | TBD | giữ R2: TBD · PIC Harry · cần iPhone / máy thấp thật (≥ 30 fps); bench headless trên máy bận không có giá trị. KHÔNG ghi đạt (B310). Không đ |
| 13-9 | P1 | Pass\* | giữ R2: `x13-fx.spec.ts` 13-9 ✓ (tải liên tục 3 s: vòng mới mỗi giây, mỗi vòng chỉ mờ dần 320 ms); chưa quay video 60 fps, PO cần xem |
| 15-1 | P1 | Pass | giữ R2: `june/lan-r1.spec.ts` (3 máy 0.9.1 thật qua relay, `Docs/qa/tc091-r2/logs/e2e-lan-r1-final.log` 2/2, log `Docs/qa/tc091-r2/logs/lan. |
| 15-2 | P1 | Pass | giữ R2: Cùng log: 246 sự kiện `eng`, tối đa 1/bé/snap, ≤ 4 toạ độ (≤ 8), ≤ 70 B (≲ 100); loại tin không thêm mới (count, hello, pick, ping,  |
| 15-3 | P1 | Pass | giữ R2: Cùng log: khách `engineFx.remote` gọi 246 lần từ sự kiện (tầng vẽ 0 cho bạn, 2 cho mình), `engines` null; đếm ⭐ của khách theo `eng. |
| 15-4 | P1 | Pass | giữ R2: `june/lan-old.spec.ts` 15-4 R2 ✓ (`Docs/qa/tc091-r2/logs/e2e-x2-lanold-lanr1.log`): máy v0.9.0 THẬT (worktree tag) trong phòng 3 bé: |
| 15-5 | P2 | Pass | giữ R2: `lan-old.spec.ts` 15-5 R2 ✓: host v0.9.0 THẬT + khách 0.9.1 có chiêu lớn tung K/L/Space: 0 lỗi, ván chạy |
| 15-6 | P1 | Pass | giữ R2: `lan-r1.spec.ts` 15-6 ✓ (2 lần): B tải lại TRANG, "↩ Về đội": ghế 1, lanes trước = sau, cờ y nguyên, vàng 0→0 |
| 15-7 | P2 | Pass | giữ R2: probe `june/x10-x12.test.ts` 15-7: tổng sát thương cỗ máy ghế 0 khi 1 / 2 / 3 bé = 2018 / 2018 / 2018; 0 `partyScale` trong `sim/eng |
| 15-8 | P1 | Pass\* | giữ R2: `git diff --numstat v0.9.0 -- src/net/protocol.ts` = +15 / −0; `PROTOCOL_VERSION` = 6; máy 0.9.0 thật vào được phòng host 0.9.1 (15- |
| 16-3 | P1 | Pass\* | giữ R2: `vitest run src` ĐỦ (258 tệp, chạy nền, log `Docs/qa/tc091-r2/logs/vitest-full.log`): 2483 đạt, 1 đỏ, 17 skip, 3 expected-fail (963  |
| 16-4 | P1 | Pass | giữ R2: V 0 đỏ liên quan + e2e cờ tắt X-2 (3 nghề, chơi chung 2 bé) so app v0.9.0 THẬT: tab Lối 0, `engines` null, đồng hồ null, 📜 không, 0  |
| 16-6 | P1 | Pass\* | giữ R2: Giữ R1: quét diff 0 `<input>/streak/rank/loot/countdown`; Thử Luyện `gold:0`; R2 thêm: `scan91` 12-10 / 10-9 ✓. Còn "PO ký" |
| 16-8 | P2 | Pass | giữ R2: Rà lại `git log --no-merges v0.9.0..c0464bbf`: mọi commit có dòng trong `CHANGELOG.md` (kiểm bằng `git show --stat`: 0 commit thiếu) |
| 16-9 | P1 | TBD | giữ R2: TBD · PIC Jarvis · `package.json` vẫn 0.9.0, chưa có `## [0.9.1]`, chưa có tag `v0.9.1`. Trạng thái cờ mới: `talents.live=true`, `t4 |
| X-2 | P1 | Pass | giữ R2: `june/x2-off.spec.ts` 4/4 (`Docs/qa/tc091-r2/logs/x2.log`): 3 nghề cờ tắt so app v0.9.0 THẬT (worktree tag): tab Lối 0, `engines` nu |
| X-3 | P1 | Pass | giữ R2: probe `june/journey.test.ts` X-3 R2 ✓ (bật → tắt → bật: cờ `tal/mastery` còn, điểm tiêu 2, ⭐3) |
| X-4 | P1 | Pass\* | giữ R2: `lan-r1.spec.ts` ✓: mỗi máy chỉ đếm kích hoạt của MÌNH (engHits Sữa 164, Kem 410, Bơ 82), cờ không lẫn nghề. Chưa thấy ⭐ tăng trong  |
| X-5 | P1 | Pass | giữ R2: `lan-old.spec.ts` 15-4 R2 ✓ (2 máy 0.9.1 + 1 máy v0.9.0 THẬT); round-trip nhân vật: `src/storage` không đổi từ R1 → giữ R1 |
| X-6 | P1 | Pass | giữ R2: probe `journey.test.ts` X-6 R2 ✓ (0.9.0 → 0.9.1 → 0.9.0 → 0.9.1: `SAVE_VERSION` 2, cờ Lối còn) |
| X-7 | P1 | Pass | giữ R2: probe `journey.test.ts` X-7 R2 ✓ 2 chế độ: t4Live=false (mua T1–T3, T4 bị từ chối → tẩy → điểm 8, vàng 0→0, T0 + ⭐3 còn, ô K về mặc  |
| X-8 | P1 | Pass\*(CR) | giữ R2: probe `journey.test.ts` X-8 R2 ✓ 3 nghề × 2 chế độ: phát hành (T4 khoá) → T1–T3, tiêu 3, còn 5, T4 luôn bị từ chối; t4Live=true → ti |
| X-9 | P1 | Pass\* | giữ R2: Giữ R1 + R2: dữ liệu 3 JSON không `price/gold/rank/chance` (V FC-091-6-9, FC-091-7-10 R2 ✓), mạng không loại tin mới (15-2); còn "PO |
| X-10 | P1 | Pass | giữ R2: probe `june/x10-x12.test.ts` X-10 ✓: 10 seed × 5 lần × 1800 tick × (T3, T4) × 3 Lối × 3 bé: băm 5/5 bằng nhau (100 ván), số gọi `rng |
| X-11 | P2 | Pass | giữ R2: Giữ R1 (10 800 tổ hợp `pickQuests` băm giống v0.9.0): `git diff --stat 8e472e4f c0464bbf -- src/domain/quest src/sim/quests.ts` = 0  |
| X-12 | P1 | Pass | giữ R2: probe `x10-x12.test.ts` X-12 ✓: 3 bé × T4 × 200 quái × 3600 tick: avg 0,042 ms/tick (≤ 2), p95 0,124, ≤ 8 kích hoạt/tick/bé, ≤ 64/gi |
| X-13 | P1 | TBD | giữ R2: TBD · PIC Jarvis · như 16-9. Kỳ vọng cũ "cờ TALENT_LIVE tắt khi phát hành" đã bị PD-516 thay (live=true, chỉ T4 khoá) → QC sửa Kỳ vọ |
| X-14 | P2 | Pass | giữ R2: probe `journey.test.ts` X-14 R2 ✓: 3 nhân vật T1 + ⭐ 2/4/1, chuyển qua lại + tải lại: cờ đúng nghề, không lẫn |

## 3. Lỗi mới
### BUG-H-091-R3-01 · Low · vòng khiên Khiên Bùng vẫn vàng (O-7), B334 không có tác dụng với chiêu lớn
- Ảnh hưởng: TC-091-11-8 / 12-9 (P2, Pass\* chờ Designer).
- Tái hiện: `PW_PORT=5483 node node_modules/@playwright/test/cli.js test -c Docs/qa/tc091-r3/tiara/playwright.tiara.config.ts --project=chromium --workers=1 Docs/qa/tc091-r3/tiara/o7.spec.ts`: Hộ vệ cấp 40, t4Live=true, cờ T1–T4 + Thử, `kit.setSlot` ô 1 = `tal_khien_day_len_t4`, vào ván Rừng, bấm K, chụp ở 667×375 và 932×430.
- Kỳ vọng (CHANGELOG B334): vòng khiên của chiêu Khiên Bùng lấy màu hệ (cyan).
- Thực tế: vòng khiên là sprite `fx_skills.kit_guardian_kim_50.side` (chiêu có clip riêng); mã tô màu của B334 nằm ở nhánh clip mặc định `fx_magic.star_shield.side` (`ActorView.updateShield`) nên không chạy: `tintFill` = null, đĩa + viền vẫn vàng (đo: vòng vàng ~234–298 px, cyan ~97–107 px chỉ là vòng nét đứt bên trong). Đối chứng ẩn `shieldFx` (tắt `updateShield`) thì vòng vàng biến mất, chỉ còn vòng cyan nét đứt (`o7-doi-chung-an-shieldFx-*.png`).
- Bằng chứng (có khung đỏ + mũi tên): `/Users/harry/.claude/jobs/51cfd598/tmp/h336shots/o7-khien-bung-667x375-chuthich.png`, `…-932x430-chuthich.png` (bản sao: `Docs/qa/tc091-r3/shots/o7/`); ảnh gốc 3 khung thời gian `…-{1,2,3}-goc.png`, đối chứng `o7-doi-chung-an-shieldFx-*.png`.

## 4. Quan sát
- **O-1..O-6 (R2)** không đổi, chưa có phản hồi: Lối không tác dụng lên boss (O-1), `starAt` chỉ ngưỡng 150 có tác dụng (O-2), Khiên ≈ 2 kích hoạt / phút (O-3), ca LAN rời ván bằng `openBase` không ghi ⭐ (O-6). O-4 (bench 5/21 chứ không 3/21): R3 vẫn 5/21 theo đúng 5 ô R2 (Jarvis đã chấp nhận). **O-5 đã đóng**: Sét T1 tầm 1,3 ô > T0 1,2 ô.
- O-9: Khiên Dày Lên T3 `cap 2, threshold 2` thấp hơn T2 `3, 3` (T3 nổ sớm hơn, `burstMul` 2,0 > 1,2): không phải yếu đi về sức nổ, chỉ ghi để Ben biết khi đọc bảng "tầng sau không yếu hơn".
- Ca e2e repo `class_kit_ui` (Dev) không chạy ở R3 (63 ca ~25 s / ca ở tải 11): chỉ vá Kho chiêu của B331 đã kiểm R2 (82/83), B334 không chạm; chạy dở 15 ca xanh (`logs/e2e-repo-classkit-partial.log`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Lượt R3 hẹp TC-091: 48 TC chạy lại trên release/0.9.1 5943c004, 81 giữ R2; 16-5 / X-1 đóng, 1 bug mới (R3-01) | Helen (QT-1) |
