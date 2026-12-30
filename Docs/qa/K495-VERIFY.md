# K495 · Xác nhận fix K469-01 và số hạ của bé (kiểu "kid") ở vùng 2–5
Phiên bản: v1.00 · 2026-12-30 · Helen (Tester, QT-1) · thẻ K-251230-495
Nguồn: ROOT-K469 v1.00 (Ben, 30/12); `Docs/qa/K469-RESPAWN.md` v1.00 (Helen, 30/12); code `origin/release/0.9.3` tip `8386dc8b` (Hank, `creepLiveScale.fromLevel=3`); `Docs/balance/BALANCE.md` §1 (đồ tham chiếu); probe Ben `origin/docs/us-093:Docs/qa/k485/`.

## Kết luận
- **K469-01: CLOSED** cho kiểu bé thật ("kid"): 9/9 lượt (3 nghề × s1/s2/r7, bé cấp 1 mới tạo, Chromium thật) **0 lần hạ**, tới trạm an toàn (20,11) sau 17–34 giây game, dọn được camp đầu (hạ 2–4 quái đầu tiên, mốc 4–6 s đầu tiên). Trước fix: 13/13 lượt bị hạ 6–8 lần, 0 lần dọn camp.
- Ghi chú (không đổi kết luận Closed): kiểu "runner" (bé chỉ chạy, không bao giờ đánh) vẫn kẹt: s1 Hộ vệ 5 hạ (hết 180 s), Xạ thủ 8 hạ (161 s), Pháp sư 7 hạ (180 s), 0 quái bị hạ. Runner không đánh nên không bao giờ dọn được camp; ghi để Mia/Jarvis biết, không phải kiểu bé chơi tiêu chí thẻ.
- Vùng 2–5 (kid, đồ tham chiếu đúng cấp): **vượt ngưỡng 5 lần hạ ở 21/24 lượt vùng 2–5** (nhiều lượt đạt trần 8 hạ của bài đo nên số thật cao hơn, dừng ở 8). Rừng cấp 5: 2/6 lượt trên 5 (cả hai là Pháp sư, 8 hạ). **Bug mới K495-01 (High)**, xem cuối.

## Phần 1 · K469-01 (kịch bản K-469, Chromium, tốc độ ×3, giờ game)
Cách đo: `forest_01`, bé cấp 1 mới tạo (Hộ vệ 156 máu/16 công, Xạ thủ 100/17, Pháp sư 101/16; chiêu khóa Cấp 3), `app.nextRunSeed` = s1/s2/r7, điều khiển bằng `m.input2.override` mỗi bước sim (đường đi nền là Bot, lớp bé đè lên như K469-RESPAWN: kid = đánh quái ≤ 3 ô, máu < 50 % thì uống bình (cờ chờ 1,2 s), máu < 40 % thì lùi 1,5 s, chiêu K khi mana > 30 %; runner = quái đang đuổi trong 7 ô thì chạy ra xa, không đánh). Dừng khi 8 hạ, 180 s, tới (20,11) hoặc hết quái.

| Seed | Nghề | Kiểu | Lần hạ | Dừng | Giờ game (s) | Mốc hạ quái (s) | Bình dùng |
|---|---|---|---|---|---|---|---|
| s1 | Hộ vệ | kid | 0 | tới (20,11) | 28 | 5,3 · 10,6 · 27,4 | 0 |
| s1 | Xạ thủ | kid | 0 | tới (20,11) | 22 | 5,1 · 9,2 · 21,2 | 0 |
| s1 | Pháp sư | kid | 0 | tới (20,11) | 30 | 5,5 · 9,5 · 27,9 · 29,6 | 0 |
| s2 | Hộ vệ | kid | 0 | tới (20,11) | 32 | 5,7 · 13,8 · 20,5 · 31,1 | 0 |
| s2 | Xạ thủ | kid | 0 | tới (20,11) | 25 | 5,1 · 8,8 · 23,7 | 0 |
| s2 | Pháp sư | kid | 0 | tới (20,11) | 25 | 5,1 · 9,1 · 23,6 | 0 |
| r7 | Hộ vệ | kid | 0 | tới (20,11) | 30 | 5,3 · 13,9 · 20,3 · 29,0 | 0 |
| r7 | Xạ thủ | kid | 0 | tới (20,11) | 17 | 4,1 · 7,6 | 0 |
| r7 | Pháp sư | kid | 0 | tới (20,11) | 19 | 5,1 · 9,3 | 0 |
| s1 | Hộ vệ | runner | 5 | hết 180 s | 180 | không hạ được quái | 0 |
| s1 | Xạ thủ | runner | 8 | 8 hạ | 161 | không hạ được quái | 0 |
| s1 | Pháp sư | runner | 7 | hết 180 s | 180 | không hạ được quái | 0 |

- Camp đầu có 2 Sói Rêu + 1 Bọ Lá (10 quái trong màn); "dọn camp" = 3 quái đầu hạ trước giây ~30. Hạ quái tính đến lúc tới (20,11) rồi dừng nên cột mốc chỉ tới đó.
- r7 Xạ thủ/Pháp sư chỉ hạ 2 quái trước khi tới (20,11) (đường đi qua camp ít chạm hơn); không lượt nào bị hạ.
- Runner chỉ chạy s1 (như K469-RESPAWN); các lượt hạ nằm ở ô (1,1)–(1,7), tức quái đuổi về tới gần chỗ hồi sinh, bé không đánh nên không bao giờ giải được.
- Ảnh (khung đỏ quanh Lv1/máu và nút bình ×3): `Docs/qa/k495/k495-forest01-{guardian,ranger,mage}-kid-s1.png`; runner: `k495-forest01-guardian-runner-s1.png`. Dữ liệu thô: `part1-playwright.json`.

## Phần 2 · Số hạ của bé "kid" ở màn đầu vùng 2–5 và Rừng cấp 5
Cách đo: sim thuần (vitest, cùng `World` + cờ như `MazeScene.makeWorld`: classKit, creepLive, castRefund, buffDrops, heroKit), mê cung `gen:<vùng>:<seed>` seed s1/s2; đồ tham chiếu `referenceHeroStats(..., live=true)` + `referenceHeroGear` đúng cấp (cấp 5 Tốt, 11 Hiếm, 21/31/41 Huyền thoại, BALANCE.md §1); cùng lớp "kid" như phần 1 (3 bình, hồi chiêu 25 s hồi 35 %). Dừng khi 8 hạ, tới cổng ra, hết quái hoặc 900 s game.
Đối chiếu phương pháp: (a) probe sim cho kid ở `forest_01` cấp 1 ra **0 hạ 9/9**, khớp Chromium phần 1; (b) kiểu Bot thuần (không lớp bé), Hộ vệ, ra Mỏ 5/4, Đầm 8/2, Thành 8/8, Nhật Nguyệt 8/8, Rừng cấp 5 2/2 (bảng cuối) cùng bậc với số Hank (4/8/7/8).

| Vùng | Cấp bé | Seed | Nghề | Hạ | Dừng | Giờ game (s) | Hạ quái/tổng |
|---|---|---|---|---|---|---|---|
| Mỏ Pha Lê (vùng 2) | 11 | s1 | Hộ vệ | 2 | hạ hết quái | 375 | 26/26 |
| Mỏ Pha Lê (vùng 2) | 11 | s1 | Xạ thủ | 7 | hạ hết quái | 280 | 26/26 |
| Mỏ Pha Lê (vùng 2) | 11 | s1 | Pháp sư | 8+ | dừng ở 8 hạ | 235 | 13/26 |
| Mỏ Pha Lê (vùng 2) | 11 | s2 | Hộ vệ | 6 | tới cổng ra | 432 | 31/35 |
| Mỏ Pha Lê (vùng 2) | 11 | s2 | Xạ thủ | 8+ | dừng ở 8 hạ | 171 | 16/35 |
| Mỏ Pha Lê (vùng 2) | 11 | s2 | Pháp sư | 8+ | dừng ở 8 hạ | 95 | 5/35 |
| Đầm Lầy Sương (vùng 3) | 21 | s1 | Hộ vệ | 8+ | dừng ở 8 hạ | 311 | 15/34 |
| Đầm Lầy Sương (vùng 3) | 21 | s1 | Xạ thủ | 8+ | dừng ở 8 hạ | 230 | 10/34 |
| Đầm Lầy Sương (vùng 3) | 21 | s1 | Pháp sư | 8+ | dừng ở 8 hạ | 252 | 5/34 |
| Đầm Lầy Sương (vùng 3) | 21 | s2 | Hộ vệ | 4 | tới cổng ra | 404 | 15/17 |
| Đầm Lầy Sương (vùng 3) | 21 | s2 | Xạ thủ | 8+ | dừng ở 8 hạ | 293 | 10/17 |
| Đầm Lầy Sương (vùng 3) | 21 | s2 | Pháp sư | 8+ | dừng ở 8 hạ | 257 | 3/17 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s1 | Hộ vệ | 8+ | dừng ở 8 hạ | 293 | 11/39 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s1 | Xạ thủ | 1 | hết giờ | 900 | 21/39 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s1 | Pháp sư | 8+ | dừng ở 8 hạ | 253 | 11/39 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s2 | Hộ vệ | 8+ | dừng ở 8 hạ | 328 | 10/64 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s2 | Xạ thủ | 8+ | dừng ở 8 hạ | 216 | 15/64 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s2 | Pháp sư | 8+ | dừng ở 8 hạ | 189 | 8/64 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s1 | Hộ vệ | 8+ | dừng ở 8 hạ | 316 | 1/61 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s1 | Xạ thủ | 8+ | dừng ở 8 hạ | 294 | 7/61 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s1 | Pháp sư | 8+ | dừng ở 8 hạ | 226 | 1/61 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s2 | Hộ vệ | 8+ | dừng ở 8 hạ | 190 | 5/74 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s2 | Xạ thủ | 8+ | dừng ở 8 hạ | 162 | 6/74 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s2 | Pháp sư | 8+ | dừng ở 8 hạ | 120 | 0/74 |
| Rừng Đom Đóm (vùng 1) | 5 | s1 | Hộ vệ | 1 | tới cổng ra | 170 | 11/12 |
| Rừng Đom Đóm (vùng 1) | 5 | s1 | Xạ thủ | 0 | hạ hết quái | 71 | 12/12 |
| Rừng Đom Đóm (vùng 1) | 5 | s1 | Pháp sư | 8+ | dừng ở 8 hạ | 92 | 4/12 |
| Rừng Đom Đóm (vùng 1) | 5 | s2 | Hộ vệ | 4 | hạ hết quái | 502 | 15/15 |
| Rừng Đom Đóm (vùng 1) | 5 | s2 | Xạ thủ | 4 | tới cổng ra | 191 | 14/15 |
| Rừng Đom Đóm (vùng 1) | 5 | s2 | Pháp sư | 8+ | dừng ở 8 hạ | 170 | 11/15 |

"+" = chạm trần 8 hạ của bài đo (số thật ≥ 8). Hạ quái/tổng tính đến lúc dừng.

| Vùng | Lượt có hạ > 5 | Hạ trung vị |
|---|---|---|
| Mỏ Pha Lê (cấp 11) | 5/6 | 7,5 |
| Đầm Lầy Sương (cấp 21) | 5/6 | 8 |
| Thành Cổ Bánh Răng (cấp 31) | 5/6 | 8 |
| Lâu Đài Nhật Nguyệt (cấp 41) | 6/6 | 8 |
| Rừng cấp 5 | 2/6 | 4 |

Thời gian dọn camp: ở vùng 2–5 mê cung không có "một camp đầu" như `forest_01`; lượt hoàn thành (hạ hết quái hoặc tới cổng ra) chỉ có 4/24 lượt: Mỏ s1 Hộ vệ 375 s (2 hạ) và Xạ thủ 280 s (7 hạ), Mỏ s2 Hộ vệ 432 s (6 hạ), Đầm s2 Hộ vệ 404 s (4 hạ); Thành s1 Xạ thủ hết 900 s chưa xong (1 hạ, 21/39 quái). Rừng cấp 5: 4/6 lượt xong trong 71–502 s.

Đối chứng Bot (Hộ vệ, cùng đồ, không lớp bé), để kiểm cách dựng:

| Vùng | Cấp | Seed | Hạ | Dừng | Giờ game (s) |
|---|---|---|---|---|---|
| Mỏ Pha Lê (vùng 2) | 11 | s1 | 5 | hạ hết quái | 339 |
| Mỏ Pha Lê (vùng 2) | 11 | s2 | 4 | tới cổng ra | 319 |
| Đầm Lầy Sương (vùng 3) | 21 | s1 | 8+ | dừng ở 8 hạ | 247 |
| Đầm Lầy Sương (vùng 3) | 21 | s2 | 2 | tới cổng ra | 281 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s1 | 8+ | dừng ở 8 hạ | 318 |
| Thành Cổ Bánh Răng (vùng 4) | 31 | s2 | 8+ | dừng ở 8 hạ | 232 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s1 | 8+ | dừng ở 8 hạ | 278 |
| Lâu Đài Nhật Nguyệt (vùng 5) | 41 | s2 | 8+ | dừng ở 8 hạ | 107 |
| Rừng Đom Đóm (vùng 1) | 5 | s1 | 2 | hạ hết quái | 120 |
| Rừng Đom Đóm (vùng 1) | 5 | s2 | 2 | tới cổng ra | 163 |

## Bug mới
**K495-01 · High · Bé kiểu "kid" mặc đồ tham chiếu đúng cấp bị hạ > 5 lần ở màn đầu vùng 2–5 (21/24 lượt; 19 lượt chạm trần 8).**
- Tái hiện: `Docs/qa/k495/k495.probe.test.ts.txt` (chạy bằng `vitest --root <worktree release/0.9.3>`, cấu hình `include` riêng; `H495_CASES` = danh sách ca; xem `part2-sim-kid.json` cho từng lượt).
- Thực tế: hạ 8+ lần ở Đầm/Thành/Nhật Nguyệt trước khi hạ quá nửa số quái (Nhật Nguyệt 0–7/61–74 quái). Kỳ vọng thẻ: ≤ 5. Mức độ theo quy ước: High (chặn tiến trình vùng với "bé" kiểu kid).
- Giới hạn: "bé" là chính sách máy (kéo/dụ, thú cưng, đồ nhặt chưa dùng), một seed hai lần, kết quả bị cắt ở 8 hạ. Rừng cấp 5 chỉ Pháp sư vượt ngưỡng (8/8), Hộ vệ/Xạ thủ 0–4 hạ. Không đề xuất số cân bằng (việc Mia).

## Độ tin cậy và cách làm
- Phần 1: Chromium thật qua app, độ tin cậy cao. Phần 2: sim thuần (không mở trình duyệt), đã đối chiếu (a) và (b) ở trên; độ tin cậy trung bình (không có thú cưng, không đồ nhặt, không dụ từng con).
- Máy tải 29–46 suốt buổi; đo bằng giờ game nên không ảnh hưởng số hạ. src/bot/golden không đụng.
- Probe: `Docs/qa/k495/zz_h495.spec.ts.txt` (Playwright, phần 1), `k495.probe.test.ts.txt` (sim, phần 2).

## Lịch sử
- v1.00 · 2026-12-30 · Helen · báo cáo đầu: K469-01 Closed (kid 9/9 0 hạ), runner ghi chú, vùng 2–5 bug K495-01 High.
