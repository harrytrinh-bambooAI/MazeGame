# ROOT-K495 · Gốc rễ bug K495-01 (bé "kid" đồ tham chiếu bị hạ > 5 lần ở màn đầu vùng 2–5)
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-496
Nguồn: Helen `origin/docs/tc-093:Docs/qa/K495-VERIFY.md` v1.00 (cbe4fa6f, 30/12) + probe `Docs/qa/k495/`; `Docs/qa/ROOT-K469.md` v1.00 (30/12); `Docs/balance/BALANCE-0.8-MONSTERS.md` v1.08; code `origin/release/0.9.3` tip `502982f3` (đã gồm Hank 8386dc8b `creepLiveScale.fromLevel=3`) và tag `v0.7.8` (ddcae0d1).

## Kết luận
- **Gốc là cờ `creepLive` (hệ số quái `combat.json › creepLiveScale` + `liveRules`), không phải cân bằng gốc của vùng.** Cùng bé, cùng đồ, cùng mê cung, cùng lớp "kid": tắt cờ ở 0.9.3 tip → **0 lần hạ ở 30/30 lượt**; v0.7.8 (chưa có cờ) → **0 lần hạ ở 30/30 lượt**. Bật cờ (hiện tại) → vùng 2–5 hạ trung vị 8, 21/24 lượt > 5 (khớp số Helen 30/30 lượt, từng lượt).
- Fix K469-01 (`fromLevel=3`) chỉ chặn màn cấp 1–2; mọi màn từ cấp 3 vẫn nhận hp ×5, đòn ×2,6, đòn 💨 ×2 (`liveRules.heavyMul`).
- Tắt cờ thì hết thử thách (0 hạ mọi vùng, có lượt hết 900 s vì quái quá yếu không phải vì kẹt) ⇒ không đề xuất tắt cờ; đề xuất hạ số trong cờ.
- Golden: **0 bit đổi** cho mọi phương án dưới (Rừng / lõi và cả 18 kịch bản M4 vùng 2–5). Lý do: `src/sim/golden` không truyền `creepLive` (grep 0 dòng), `World` mặc định tắt cờ (world.ts:201) ⇒ không cần tạo lại golden theo PD-418.
- Tồn đọng chung mọi phương án: **Lâu Đài Nhật Nguyệt (41) và Pháp sư** vẫn nặng (NN trung vị 6–8; Pháp sư chạm 8 ở 10/10 lượt hiện tại). Cần thẻ riêng (cơ chế tinh anh Đòn Đỏ / khiên của MONSTER-MECHANICS chỉ bật khi có cờ, và máu / giáp Pháp sư), không nằm trong 3 phương án nhỏ.

## Bằng chứng: bật / tắt cờ và v0.7.8
Cách đo: probe sim của Helen (`k495.probe.test.ts`) thêm env `B496_CL` (bật / tắt cờ), `B496_SCALE` / `B496_LR` (ghi đè `creepLiveScale` / `liveRules` trong bộ nhớ, không sửa `combat.json`), `B496_V078` (đồ tham chiếu chép từ `heroes.ts` vì v0.7.8 không export; chỉ số bé v0.7.8 = 0.9.3: NN Hộ vệ 2677 máu / 303 công / 346 giáp). Cùng 30 ca: kid, đồ tham chiếu đúng cấp, 3 nghề × s1 / s2, vùng 2–5 (Mỏ 11, Đầm 21, Thành 31, NN 41) + Rừng cấp 5; dừng ở 8 hạ / cổng ra / hết quái / 900 s. Chạy `npx vitest run src/zz_b496.probe.test.ts` trong worktree detached, không commit vào src.

Ô = **hạ trung vị · lượt > 5 hạ · lượt xong (hết quái hoặc tới cổng)**.

| Cấu hình | Mỏ Pha Lê (11) | Đầm Lầy Sương (21) | Thành Cổ Bánh Răng (31) | Lâu Đài Nhật Nguyệt (41) | Rừng cấp 5 | Vùng 2–5 gộp |
|---|---|---|---|---|---|---|
| 0.9.3 tip, cờ bật (hiện tại) | 7.5 · 5/6 · 3/6 | 8 · 5/6 · 1/6 | 8 · 5/6 · 0/6 | 8 · 6/6 · 0/6 | 4 · 2/6 · 4/6 | 8 · 21/24 · 4/24 |
| 0.9.3 tip, cờ TẮT | 0 · 0/6 · 6/6 | 0 · 0/6 · 5/6 | 0 · 0/6 · 3/6 | 0 · 0/6 · 5/6 | 0 · 0/6 · 6/6 | 0 · 0/24 · 19/24 |
| v0.7.8 | 0 · 0/6 · 6/6 | 0 · 0/6 · 5/6 | 0 · 0/6 · 4/6 | 0 · 0/6 · 5/6 | 0 · 0/6 · 6/6 | 0 · 0/24 · 20/24 |

## Phương án nhỏ nhất (đã đo thử, cùng 30 ca)
Mục tiêu: kid đồ tham chiếu ≤ 2–3 hạ trung vị, vẫn còn thử thách (không về 0 như tắt cờ).

| Cấu hình | Mỏ Pha Lê (11) | Đầm Lầy Sương (21) | Thành Cổ Bánh Răng (31) | Lâu Đài Nhật Nguyệt (41) | Rừng cấp 5 | Vùng 2–5 gộp |
|---|---|---|---|---|---|---|
| A1 sàn: minHits 5, minHitPct 0,06 | 7.5 · 4/6 · 3/6 | 8 · 4/6 · 1/6 | 8 · 5/6 · 0/6 | 8 · 6/6 · 0/6 | 2.5 · 2/6 · 4/6 | 8 · 19/24 · 4/24 |
| S1 tốc / hồi đòn 1,4 → 1,15 | 7 · 4/6 · 3/6 | 8 · 4/6 · 2/6 | 8 · 5/6 · 0/6 | 8 · 6/6 · 0/6 | 3 · 2/6 · 4/6 | 8 · 19/24 · 5/24 |
| B2 hp 4, atk 2 | 5.5 · 3/6 · 3/6 | 8 · 5/6 · 1/6 | 7 · 4/6 · 1/6 | 8 · 6/6 · 0/6 | 2.5 · 2/6 · 6/6 | 8 · 18/24 · 5/24 |
| B1 hp 3, atk 1,6 | 1.5 · 1/6 · 4/6 | 4 · 2/6 · 4/6 | 7 · 4/6 · 2/6 | 8 · 5/6 · 1/6 | 1.5 · 0/6 · 6/6 | 5.5 · 12/24 · 11/24 |
| **P2** hp 2,5, atk 1,3 | 2 · 1/6 · 5/6 | 3.5 · 2/6 · 4/6 | 3.5 · 2/6 · 4/6 | 8 · 5/6 · 2/6 | 0.5 · 0/6 · 6/6 | 4.5 · 10/24 · 15/24 |
| **P1** hp 3, atk 1,6 + liveRules.heavyMul 2 → 1,3 | 2 · 1/6 · 6/6 | 3 · 0/6 · 5/6 | 3.5 · 1/6 · 1/6 | 7.5 · 4/6 · 2/6 | 1.5 · 0/6 · 6/6 | 3.5 · 6/24 · 14/24 |
| E1 = P1 + minHitPct 0,06 (chỉ Thành / NN) | - | - | 3 · 1/6 · 2/6 | 7 · 5/6 · 1/6 | - | 5.5 · 6/12 · 3/12 |
| E2 hp 2, atk 1,2 + heavyMul 1,3 (chỉ Thành / NN; phần cấp ≥ 31 của **P3**) | - | - | 2 · 0/6 · 2/6 | 6 · 3/6 · 3/6 | - | 5 · 3/12 · 5/12 |

Đọc nhanh:
- Hạ sàn (A1) hoặc tốc (S1) gần như không đổi gì ⇒ sức ép đến từ **hp / atk** và **đòn 💨 ×2** (`heavyEnemies` dày ở Thành / NN: golem, linh_cot, long_*).
- **P1 (khuyến nghị)**: `creepLiveScale.hp` 5 → 3, `atk` 2,6 → 1,6, `liveRules.heavyMul` 2 → 1,3. Mỏ / Đầm / Thành trung vị 2 / 3 / 3,5, 6/24 lượt > 5 (gộp), Rừng 5 trung vị 1,5 (Pháp sư 3–5, không còn 8). Vẫn có hạ ở hầu hết lượt (thử thách còn). Chỉ đổi 3 số JSON.
- **P2**: `hp` 2,5, `atk` 1,3, giữ `heavyMul` 2. Mỏ / Đầm / Thành 2 / 3,5 / 3,5, nhưng NN vẫn 8; Rừng 5 gần như không còn hạ (0,5). Chỉ đổi 2 số JSON.
- **P3 (theo khoảng cấp)**: cấp màn 3–30 dùng P1; cấp ≥ 31 dùng hp 2, atk 1,2, heavyMul 1,3 (E2: Thành 2, NN 6). Cần code nhỏ: `creepLiveScale` thêm bậc theo cấp màn (gate cùng chỗ `fromLevel`, world.ts:358) và `heavyMul` theo bậc; ước 0,5 ng-ngày gồm test.
- Không phương án nào đưa NN về ≤ 3 (tốt nhất trung vị 6): xem Tồn đọng.

| Phương án | Tệp đổi | Golden Rừng / lõi | Golden M4 (PD-418) | Test phải sửa số |
|---|---|---|---|---|
| P1 | `combat.json` (3 số) | 0 bit | 0 bit, không tạo lại | `creepScale.test.ts:18` (toEqual hệ số); `balanceMonsters` / BALANCE-0.8 ghi số cũ |
| P2 | `combat.json` (2 số) | 0 bit | 0 bit, không tạo lại | như P1 |
| P3 | `combat.json` + `world.ts` / `enemy.ts` (bậc theo cấp) + schema | 0 bit (sau cờ) | 0 bit, không tạo lại | như P1 + test bậc mới |

Giới hạn: "kid" là chính sách máy (không thú cưng, không đồ nhặt, không dụ từng con), 2 seed / vùng; số > 5 bị cắt ở 8. Mỗi phương án nên được Helen đo lại bằng Chromium (phần 1 K495) sau khi Mia chọn.

## Tồn đọng (ngoài 3 phương án)
- NN 41: 61–74 quái / mê cung, thời gian 200–900 s; dù P1 bé hạ 15–55 quái nhưng vẫn 4–8 lần hạ. Cần soát riêng cơ chế tinh anh (`eliteLethal*`, `eliteShield*`, `eliteVsCreep`) và số quái của NN.
- Pháp sư: bản hiện tại chạm 8 hạ ở 10/10 lượt (vùng 2–5 + Rừng 5); ở P1 còn Mỏ s2 7, NN s1 / s2 8 / 8, các vùng khác 1–5. Đây là cân bằng nghề (máu / giáp Pháp sư), như BALANCE-0.8 §4 đã ghi.

## Tư duy phía sau
Nguồn: Helen K495-VERIFY v1.00 + probe; code release/0.9.3 502982f3, v0.7.8. Lựa chọn: dùng lại probe của Helen (baseline khớp 30/30 lượt) thay vì viết mới, chỉ thêm env ghi đè trong bộ nhớ ⇒ không đụng src. Giả định: chính sách kid đại diện được bé thật (Helen đã đối chiếu Chromium ở Rừng). Độ tin cậy: cao cho kết luận gốc (bật / tắt cờ 0 ↔ 8), trung bình cho số phương án (2 seed, sim). Mindset: DV8 fail-loud (nêu rõ NN chưa đạt), DV7 (không đổi golden).

## Lịch sử
- v1.00 · 2026-12-30 · (Tech Lead) Ben · bản đầu: gốc creepLive (tắt cờ / v0.7.8 0 hạ 30/30), 3 phương án P1–P3 đo thử, golden 0 bit. Số thô `Docs/qa/k496/`.
