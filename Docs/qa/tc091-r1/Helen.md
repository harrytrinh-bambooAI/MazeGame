# TC-091 · Lượt R1 · Helen (QT-1) · US-091-1, 2, 3, 4, 6, 7 (45 TC)
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen · thẻ B-K-251229-324 · nhánh `qa/tc-091-r1-helen` · bản thử `origin/release/0.9.1` 8e472e4f (Trấn Phái đã bật)

## Tổng kết
- **Pass 41 · Pass\* 3 (1-1, 6-5, 7-9) · Fail 0 · Blocked 1 (6-8) = 45/45.** P1 (chặn phát hành) của 6 US này: 0 Fail.
- Cổng lệnh: vitest `src/sim/engines` + `src/content/engines|talents` + `src/domain/character/talents` = 86/86 xanh; golden 35 xanh (3 ca skip là ca tạo lại, 32 khoá baseline); `git diff --stat v0.9.0 -- src/sim/golden` = 0 dòng; grep `Math.random|Date.now` trong `src/sim` = 0; `check-boundaries` OK; bench `BENCH=1 BENCH_N=3` = 0,071 ms/tick (p95 0,295, ~22,8 ô/lần tìm, tải máy 6).
- **0 bug sản phẩm.** 1 lỗi phía test (BUG-H-091-01, Low) + 3 ghi chú CR cho QC/Dev (mục 3).
- Pass\* = Pass phần máy, còn một vế TC cần người / chưa có cài đặt (lý do ở bảng). Blocked 6-8 = thiếu công cụ + định nghĩa chuẩn đo, đã thử xấp xỉ (mục 2).
- Chưa kiểm ở R1: so ảnh pixel với 0.9.0 cho 1-1; ngưỡng ≥ 30 fps iPhone (thuộc US-13, không thuộc lô này).

## 1. Kết quả 45 TC
Dấu `V` = vitest sẵn của Dev (đã chạy lại, đọc thân ca đối chiếu cột Kỳ vọng). `H` = tôi viết thêm vì ca Dev chưa phủ đúng TC, nằm ở `Docs/qa/tc091-r1/helen/`. Log: `helen/vitest-engines-content.txt`.

| TC | KQ | Bằng chứng |
|---|---|---|
| 1-1 | Pass\* | H `h324_1x.spec.ts` (2 cỡ): Sữa cấp 40 + cờ `tal:…t1`, `live=false`: Sách không có `book-sub-talent`, Nhật ký 0 `trial-*` và không chữ Thử Gan/Trí/Đội/Lòng, `world.engines === null`, `gaugeInfo() === null`, 0 lỗi. Ảnh `helen/evidence/1-1_*.png`. Chưa so pixel với 0.9.0 (khác biệt UI giữa hai bản khiến so pixel không phải oracle tốt; đề nghị QC chốt) |
| 1-2 | Pass | V `flag.test.ts`: `engines === null` suốt 3600 tick, 3 bé |
| 1-3 | Pass | golden 35 xanh, 32 khoá baseline, diff v0.9.0 = 0 |
| 1-4 | Pass | V `bitparity.test.ts` (3 seed) + H `h324_parity.test.ts` đúng bảng TC: 10 seed × 3 nghề × mốc 600/1800/3600 = 30/30 cặp băm bằng nhau |
| 1-5 | Pass | V + H `h324_1x.spec.ts` (3 nghề cấp 1 × 2 cỡ, 8 s trong ván): lane = đúng T0 của `engines.json`, 0 cờ `tal:*`/`mastery:*`, 0 lỗi. Ảnh `1-5_mage_667.png` |
| 1-6 | Pass | grep 0 dòng; check-boundaries OK |
| 2-1 | Pass | V `queue.test.ts` AC-2-1: 8/8/4, tổng 20 |
| 2-2 | Pass | V AC-2-2 (2 bé và 3 bé) |
| 2-3 | Pass | V AC-2-3 (≤ 64/giây, dư nằm hàng đợi, giây 2) |
| 2-4 | Pass | V `depth.test.ts`: dừng sau depth 4, 10 000 tick 0 ngoại lệ |
| 2-5 | Pass | V `target.test.ts`: uid 3 thắng hoà, đảo mảng không đổi |
| 2-6 | Pass | V AC-2-6: 5/5 seed băm nhật ký bằng nhau |
| 2-7 | Pass | V `rng.test.ts` 10 seed (a..j) |
| 2-8 | Pass | `BENCH=1 BENCH_N=3`: avg 0,071 ms/tick ≤ 2, p95 0,295, ~22,8 ô/lần tìm < 200 quái, load 6,4. Ghi chú: bench dùng LAN `jumps 6` + TÍCH `threshold 3`, không đúng số T4 trong `engines.json` (T4 LAN jumps 8) |
| 2-9 | Pass | diff golden 0; boundaries OK |
| 3-1 | Pass | V AC-3-1 + H `h324_data.test.ts` với tham số thật: T0..T4 số nhảy = jumps (1/2/3/5/8), thứ tự uid tăng, không trúng 2 lần |
| 3-2 | Pass | V + H: sát thương nhảy khớp `growMul×(1−decay)` của dữ liệu, sai số ≤ 1, cả 5 tầng |
| 3-3 | Pass | V AC-3-3 |
| 3-4 | Pass | H: T0 dữ liệu thật `jumps = 1` (không phải 0) ≠ T1 `jumps = 2`. Khớp vế "theo tham số T0 trong dữ liệu"; ca V AC-3-4 dùng `{}` giả (xem CR-1) |
| 3-5 | Pass | V AC-3-5: mỗi nhảy 1 mục hàng đợi, ≤ 8/tick, không đệ quy |
| 3-6 | Pass | V FC-3-6: T0..T4 × ⭐ 0..5, hữu hạn, 0 gọi rng |
| 4-1 | Pass | V AC-4-1 (Dấu Chồng và Khiên) |
| 4-2 | Pass | V AC-4-2 + H dữ liệu thật `dau_chong` T0..T4: nổ ở `threshold` (2..6), quái trong bán kính bị / ngoài không, lớp về 0 |
| 4-3 | Pass | V AC-4-3 (hai cơ chế) |
| 4-4 | Pass | V AC-4-4: 30 quái hạ hết = 0 trạng thái, +600 tick không tăng |
| 4-5 | Pass | V AC-4-5: perStar tăng cap/bán kính, đòn đơn không đổi ⭐ 0/3/5 |
| 4-6 | Pass | V FC-4-6: 0 rng, ≤ 8/tick/bé, ≤ 64/giây/bé |
| 6-1 | Pass | V AC-091-6-1 |
| 6-2 | Pass | V AC-091-6-2 |
| 6-3 | Pass | V AC-091-6-3: 1 spread, 2 stack, 0 chain |
| 6-4 | Pass | V AC-091-6-4; đọc dữ liệu: Kim 🛡➕, Sét ⚡↗, Thực vật 🌿🎯 |
| 6-5 | Pass\* | Máy: 3 câu đúng bảng, 7/7/9 chữ, 0 số/công thức. Còn thiếu chữ ký PO (TC yêu cầu) → QC/PO ký |
| 6-6 | Pass | V AC-091-6-6: `earlyT4Stars` 4 cả 3 Lối; `perStar` chỉ cap/radius (Khiên, Dấu) và jumps/range (Sét); 0 khoá sát thương |
| 6-7 | Pass | V AC-091-6-7: 4 bản hỏng, lỗi nêu `engine`, `tiers`, trùng `id`, `icon`; `buildContent` ném lỗi |
| 6-8 | Blocked | Mục 2 |
| 6-9 | Pass | V FC-091-6-9; quét khoá: không `price/chance/prob/roll/box/drop`. Có `manaCost` (tiền mana của chiêu T4, không phải giá tiền; xem CR-3) |
| 7-1 | Pass | V AC-091-7-1: 3 cây `class`, budget 8, 1 hướng = 1 Lối; `talents.json` 0 `minor` |
| 7-2 | Pass | V AC-091-7-2: 0/1/1/1/3, tổng 6 |
| 7-4 | Pass | V AC-091-7-4: T2/T3/T4 từ chối `prev`, T1 mua được, T3 vẫn `prev` khi thiếu T2 |
| 7-6 | Pass | V AC-091-7-6: cấp 9 → `level` (🔒), cấp 10 chưa Thử Gan → `quest` (📜), cấp 9 chưa xong → `level` |
| 7-7 | Pass | V AC-091-7-7: đúng 5 ca (mua, từ chối ×3, mua) |
| 7-8 | Pass | V AC-091-7-8: `owned`, điểm còn 7 |
| 7-9 | Pass\* | Dữ liệu thật 0 nút nhỏ (đúng PD-501). Dữ liệu thử: V từ chối `prev` rồi mua giá 1. Vế "cộng chỉ số có trần, `characterPower` đúng": 0.9.1 chưa có cài đặt (schema ghi "0.9.1 chưa có"), AC ghi 0.9.1 = 0 ca |
| 7-10 | Pass | V FC-091-7-10: mọi tổ hợp 2^5 mỗi nghề ≤ 8 (tối đa 6); 0 khoá tiền/xác suất |
| 7-11 | Pass | V AC-091-7-11: còn 2 điểm, danh sách nút mua = rỗng, mọi nút (cả T0) bị từ chối |

## 2. TC-091-6-8 · Blocked
- **Lý do:** không có `tools/bench-engine.mjs` (TC ghi "đề xuất tên", chưa ai viết) và US/TC không định nghĩa "chỉ số 100 = bé đi rải [tạm]" (baseline) nên không dựng được bảng 3 × 6 so với 90 / < 100 / 100 / > 100 / ≥ 400.
- **Đã thử:** bot đánh 20 quái trâu 3600 tick, mỗi nghề × cấp 1/10/20/30/35/40 × tầng theo cấp, so có/không cỗ máy (`helen/h324_curve.test.ts`). Kết quả nhiễu, không dùng được làm số đo: Hộ vệ tỉ lệ 1,000 mọi cấp (Khiên chỉ chồng khi chặn đòn, bot không chặn); Xạ thủ cấp 10 = 0,47, cấp 35 chia cho 0; Pháp sư 2,5 → 51 → 3,2 không đơn điệu (bot chết / đứng).
- **Cần:** Ben (hoặc Will) định nghĩa baseline + viết `tools/bench-engine.mjs`, bot phải biết chặn đòn cho Khiên. Phần "sát thương đơn ⭐ 0 = ⭐ 5" của TC đã được 4-5 và 9-7 phủ (Pass).

## 3. Lỗi và ghi chú
- **BUG-H-091-01 · Low · phía test:** `tests/e2e/talent_tab.spec.ts:217` (ca "Dữ liệu Lối hỏng / cờ tắt", 2 cỡ) đỏ ở HEAD 8e472e4f.
  - Tái hiện: `PW_PORT=5463 node node_modules/@playwright/test/cli.js test tests/e2e/talent_tab.spec.ts -g "Dữ liệu Lối hỏng" --project=chromium --workers=1`.
  - Kỳ vọng: ca tự đặt cờ tắt rồi kiểm tab ẩn. Thực tế: ca đọc `app.content.talents.live` và đòi `false`, nhưng commit ad7510fe đã bật `live: true` mặc định → `Expected false, Received true` (2/2 đỏ). Sản phẩm đúng; ca cần đặt `app.content.talents.live = false` như các spec khác. Không thuộc 45 TC của tôi.
- **CR-1 (Dev/QC):** `spread.test.ts` dùng bảng TIER cứng (T0 = `{}`), không đọc `engines.json`; dữ liệu thật T0 có `jumps = 1`. TC 3-1/3-2 viết "test đọc dữ liệu". Tôi đã chạy lại bằng dữ liệu thật (Pass) nhưng nên đổi ca của Dev đọc dữ liệu để chặn lệch về sau.
- **CR-2 (QC):** TC-091-1-1 ghi "Cờ TALENT_LIVE tắt (mặc định)"; ở 0.9.1 mặc định đã BẬT (ad7510fe). Cờ tắt chỉ còn là nhánh dự phòng → nên sửa chữ TC; ca vẫn chạy được bằng đặt cờ qua `app.content.talents.live`.
- **CR-3 (QC):** bước quét khoá của TC 6-9 gồm "cost"; `engines.json` có `manaCost` (mana, không phải giá). Nên ghi rõ loại trừ.

## Lịch sử
- v1.00 · 2026-12-29 · báo cáo R1 đầu tiên cho US 1, 2, 3, 4, 6, 7 · Helen
