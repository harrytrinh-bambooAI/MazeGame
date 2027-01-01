# ROOT-K531 · Mật độ quái theo seed và phương án giới hạn (kẹt 3/36 ở seed dày)
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-531 · sprint 0.9.5
Nguồn: code `origin/release/0.9.4` `87c13aa5` (chứa `ab03a4c3` Hank K-514); dữ kiện Helen `Docs/qa/K515-VERIFY.md` v1.00 (`d2e7e039`); probe sim `Docs/balance/k505/zz_b505.probe.test.ts.txt` (chế độ `kidlos`). Chỉ phân tích, không sửa code/data, không tạo lại golden.

## Kết luận
- Gốc: số quái mê cung sinh **dao động rất rộng theo seed** vì mỗi ô lớn tung xác suất độc lập (`enemyCellChance`) rồi tung số con mỗi nhóm (`groupSize`), và **một mình không có trần tổng** (`generate.ts:470` chỉ áp `party.enemyCapLevel` khi chơi nhóm; hàng n = 1 là `null`).
- "Bình thường 17–34" ở K515 là do 3 seed s1–s3 rơi thấp; với 200 seed thì trung vị Đầm là **39,5**, Thành **49**. Đầm s3 (63) ở mức ~P98, Thành s2 (64) ở ~P91: seed dày không hiếm (Đầm > 55 quái: 13/200; Thành > 60: 27/200).
- **Đề xuất A: trần tổng quái khi chơi một mình theo vùng, Đầm 45, Thành 55** (dùng lại đúng đường trần đã có, `rng.fork('cap')`). Probe sim: kẹt 4/6 → **0/6** trên 2 seed dày của K515. Golden: Rừng/Làng/lõi **0 đổi**; M4 chỉ **1 kịch bản** đổi (`citadel-gen-guardian-bot`, c2 có 70 quái) → theo PD-418.
- Rủi ro: sau trần, số hạ trên seed dày còn 5–7 (sát 8): trần chỉ chặn đuôi, không thay cân bằng. Cần Helen đo lại bằng Chromium trên nhiều seed dày hơn trước khi chốt.

## 1. Phân bố số quái theo seed (200 seed/vùng, `gen:<vùng>:s1..s200`, không nhiệm vụ)
Cách đo: `resolveLevel` thật, đếm `spawns.kind === 'enemy'`; cấp quái như K515 (5/11/21/31/41, không ảnh hưởng số con). Số thô `Docs/balance/k531/dist.json`.

| Vùng | Ô lớn | Min | P10 | P50 | Trung bình | P90 | P95 | Max | s1 / s2 / s3 (K515) |
|---|---|---|---|---|---|---|---|---|---|
| Rừng | 25 | 2 | 6 | 10 | 10,0 | 14,1 | 16 | 21 | 12 / 15 / 16 |
| Mỏ | 36 | 12 | 19 | 26 | 26,6 | 35 | 38 | 51 | 26 / 35 / 23 |
| Đầm | 49 | 15 | 28,9 | **39,5** | 39,9 | 52,1 | 57 | 68 | 34 / 17 / **63** |
| Thành | 81 | 20 | 35 | **49** | 48,5 | 63 | 66 | 77 | 39 / **64** / 45 |
| Nhật Nguyệt | 121 | 48 | 64 | 81 | 82,5 | 101 | 106,1 | 126 | 61 / 74 / 114 |

Số seed vượt mốc (trên 200): Đầm > 45: 53 · > 50: 31 · > 55: 13 · > 60: 3. Thành > 55: 44 · > 60: 27 · > 70: 3. Mỏ > 45: 2.

Mật độ theo ô lớn: Đầm s3 1,29 quái/ô (cao nhất), Thành s2 0,79, NN s3 0,94 (0 kẹt ở cấp 41) ⇒ kẹt phụ thuộc vùng/cấp, không chỉ mật độ chung.

Số quái của golden mê cung sinh (để xét trần): Rừng g1..g5 = 11/10/4/11/12, q1/q2 = 7/5 · Mỏ m1/m2 = 40/36, q3 = 20 · Đầm s1/s2 = 34/17, q4 = 40 · Thành c1/c2 = 45/**70**, q5 = 32 · NN k1/k2 = 74/75, q6 = 81.

## 2. Phương án
| | A. Trần tổng một mình theo vùng | B. Trần theo mật độ ô (một hệ số k chung) | C. Hạ `enemyCellChance` |
|---|---|---|---|
| Cách | Thêm trường tuỳ chọn trần một mình vào `REGION_MAZE_PARAMS` (Đầm 45, Thành 55, vùng khác không có); `generate.ts` dùng trần này khi `party` vắng. Bỏ bớt quái thường bằng `rng.fork('cap')` như trần nhóm (quái canh nhiệm vụ không bị bỏ). | Trần = ⌈k × số ô lớn⌉ mọi vùng. | Đầm 0,30 → 0,25; Thành 0,26 → 0,22. |
| Ảnh hưởng seed | Chỉ seed vượt trần: Đầm 53/200, Thành 44/200; seed dưới trần giống từng bit (đã kiểm: dựng lại qua đường party đồng nhất, 1000/1000 màn trùng JSON). | k = 0,92 để Đầm 45 thì Thành = 75 (không chạm s2 64); k đủ nhỏ cho Thành thì Mỏ (m1 40, m2 36) và Rừng cũng bị cắt. | Mọi seed của 2 vùng đổi bố cục quái (đổi kết quả `rng.chance` ⇒ lệch mọi lượt rng sau). Đầm P50 39,5 → 33, Thành 49 → 39,5. |
| Kẹt trước → sau (sim) | 4/6 → **0/6** | không probe (không một k nào xử lý được cả hai vùng, suy từ bảng 1) | Đầm s3 Pháp sư vẫn **8 hạ kẹt** (33 quái); 1/4 |
| Golden Rừng/Làng/lõi | 0 đổi | Rừng 0 đổi nếu k ≥ 0,48 (golden max 12/25 ô); lõi 0 | 0 đổi |
| Golden M4 (PD-418) | 1 kịch bản: `citadel-gen-guardian-bot` (c2 = 70 > 55) | ≥ 4 kịch bản (m1, m2, q4, c2…) | 6 kịch bản: Đầm s1, s2, q4; Thành c1, c2, q5 |
| Chi phí ước | Dev 0,5 ng-ngày (1 trường params + 1 dòng ở `generate.ts:470` + test phân bố) · golden c2 theo PD-418 0,25 · Helen đo lại Chromium 0,5 | Dev 0,5 · golden ≥ 4 · làm nghèo Mỏ/Rừng | Dev 0,25 · golden 6 · đo lại toàn bộ Đầm/Thành 1,0 |
| Đánh giá | **Đề xuất** | Loại | Loại |

Mức trần khác đã đo: Đầm 50 / Thành 60 **không đủ** (Đầm s3 Pháp sư vẫn 8 hạ; Thành s2 Hộ vệ vẫn 8 hạ). Đầm 45 / Thành 55 là mức cao nhất trong các mức đã đo mà về 0 kẹt. Thành 70 giữ golden c2 nhưng không cắt s2 (64) ⇒ vô tác dụng.

## 3. Probe kẹt trước / sau (sim, chế độ `kidlos` như K515)
Cách đo: probe K505 thêm dựng màn qua `generateMaze` + party đồng nhất có `enemyCapLevel` (hoặc ghi đè params trong bộ nhớ), không sửa code. Bé cấp 21 (Đầm) / 31 (Thành), đồ tham chiếu Huyền thoại, dừng ở 8 hạ / 900 s / hạ hết / tới cổng. Probe: `Docs/balance/k531/zz_k531sim.probe.test.ts.txt`; ca `casesA.json`, `casesB.json`; số thô `simA.json`, `simB.json`. Máy chung tải 31–42, không tạo tải giả; 30 ca ~16 phút.

Sim khớp K515 trên seed dày (Chromium: Đầm s3 8/7/8, Thành s2 8/1/2; sim: 8/8/8, 8/1/6).

| Ca (hạ / cách dừng / giây game) | Không trần | Trần Đầm 50 / Thành 60 | **Trần Đầm 45 / Thành 55 (A)** |
|---|---|---|---|
| Đầm s3 Hộ vệ | 63 quái · **8 kẹt** 395 | 50 · **8 kẹt** 553 | 45 · 6 exit 673 |
| Đầm s3 Xạ thủ | 63 · **8 kẹt** 450 | 50 · 7 exit 567 | 45 · 5 exit 533 |
| Đầm s3 Pháp sư | 63 · **8 kẹt** 414 | 50 · **8 kẹt** 512 | 45 · 7 exit 616 |
| Thành s2 Hộ vệ | 64 · **8 kẹt** 634 | 60 · **8 kẹt** 576 | 55 · 6 exit 823 |
| Thành s2 Xạ thủ | 64 · 1 exit 485 | 60 · 2 exit 509 | 55 · 0 exit 431 |
| Thành s2 Pháp sư | 64 · 6 exit 771 | 60 · 4 exit 654 | 55 · 5 exit 662 |
| **Kẹt** | **4/6** | 3/6 | **0/6** |

Seed dày khác (Hộ vệ, ngoài K515; trần 50 / 60): Đầm s90 68 quái 8 kẹt → 5 hạ hết quái; Đầm s40 64 quái 8 kẹt → 6 exit; Thành s137 77 quái 7 → 5; Thành s5 75 quái 7 → 4 (hết giờ 900 s). Phương án C: Đầm s3 33 quái Hộ vệ 4 / Pháp sư **8 kẹt**; Thành s2 53 quái Hộ vệ 6 / Pháp sư 4.

## 4. Việc kế (đề xuất, chờ PO/Harry chốt)
1. Mia (PO) chốt A + mức trần (Đầm 45, Thành 55) và ghi PD; có PD rồi mới giao Dev (Hank/Justin) — thẻ riêng, không làm trong thẻ này.
2. Golden c2 theo PD-418: story đã duyệt + báo cáo khác biệt + Ben soát + dòng PD; 18 kịch bản còn lại và Rừng/Làng/lõi phải giữ nguyên bit.
3. Helen đo lại Chromium `kidlos`: 3 seed K515 + ≥ 3 seed dày mỗi vùng (vd Đầm s40, s90; Thành s5, s137), vì biên sau trần còn mỏng (5–7 hạ).

## Độ tin cậy và giới hạn
- Phân bố: cao (200 seed/vùng, tất định). Probe kẹt: vừa (1 lượt/ca, sim không phải Chromium, đồ tham chiếu `refStats` của probe K505 chứ không phải `cheatStats` của Helen; khớp K515 ở 5/6 ca).
- Không đo mê cung có nhiệm vụ (quái canh cộng thêm; trần A không bỏ quái canh nên màn nhiều nhiệm vụ vẫn có thể vượt trần).
- Mỏ (max 51) và NN không có ngưỡng kẹt đỏ ⇒ không đặt trần, giữ nguyên.

## Lịch sử
- v1.00 · 2026-12-30 · (Tech Lead) Ben · bản đầu: phân bố 200 seed × 5 vùng, 3 phương án, đề xuất A (Đầm 45 / Thành 55), probe kẹt 4/6 → 0/6.
