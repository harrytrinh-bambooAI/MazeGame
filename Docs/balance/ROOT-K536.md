# ROOT-K536 · Vì sao Đầm s3 Pháp sư vẫn kẹt sau trần 45, và phương án
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-536 · sprint 0.9.5
Nguồn: code `origin/feat/cap-solo-095` `75d9ff01` (PD-634 trần Đầm 45 / Thành 55, có 1A+2A của K-514); dữ kiện Helen `origin/docs/tc-093:Docs/qa/K533-VERIFY.md` v1.00 (`83afc4b7`, AC-4 KHÔNG ĐẠT 1/18); probe sim `Docs/balance/k536/zz_b536.probe.test.ts.txt` (từ probe K-531, chế độ `kidlos`). Chỉ phân tích, không sửa code/data, không tạo lại golden.

## Kết luận
- **Hạ trần không chữa được.** Đầm s3 Pháp sư ở trần 45 / 42 / 40 trong sim đều còn **8 hạ** (45: 7/8/8/8/8 qua 5 hạt trận; 42: 6/8/8; 40: 8/7/8). Hộ vệ ở trần 40 cũng chạm 8 một lần.
- **Gốc 1: tổng sát thương của màn, không phải riêng Pháp sư.** Sau 1A mọi đòn quái thường = 9,8 % máu bé cho cả 3 nghề. Ở Đầm s3 trần 45 bé nhận **76–109 đòn ≈ 7,4–9,9 thanh máu** (10/11 lượt ≥ 94 đòn) dù là nghề nào; 3 bình (1,05 thanh) + hồi máu không đủ ⇒ 5–8 hạ cho mọi nghề (sim: Hộ vệ 5–7, Xạ thủ 5–8, Pháp sư 7–8).
- **Gốc 2: Nấm Lao Sương (`nam_lao`).** 13/45 quái (29 %) nhưng gây **34–50 % sát thương** và phần lớn lần hạ. Lý do: là quái 💨 (`heavyEnemies` ⇒ đòn ×1,3 = 11,7 % máu/đòn); mở đòn từ **4,5 ô** (`burrow`, đòn vùng 1,2 ô) trong khi bé chỉ đánh trong 3 ô; và đứng thành cụm 3–4 con ở góc trên phải (ô x 33–41, y 7–12). Chromium của Helen hạ đúng ở cụm này (ô 40,8 · 33,8 · 41,12).
- **Vì sao trần không chạm gốc 2:** trần bỏ quái thường ngẫu nhiên bằng `rng.fork('cap')`; ở s3 cả 3 mức 45/42/40 đều **giữ đủ 13 `nam_lao`**, chỉ bỏ Nấm Chiến Giáp và Nấm Bào Tử (45 → 40: 14/14 → 11/12).
- **Tầm của Pháp sư không phải lợi thế ở đây:** chính sách `kidlos` (cả sim lẫn Chromium) chỉ đánh quái ≤ 3 ô nhìn thấy, nên gậy phép tầm xa không được dùng; `nam_lao` đánh trước từ 4,5 ô.
- **Lệch sim / Chromium là nhiễu, không phải sai lệch hệ thống.** Cùng màn, 5 hạt trận sim cho Pháp sư 7/8/8/8/8 (Hank gặp đúng hạt 7); Chromium 8 nằm trong khoảng. Xạ thủ sim 5/7/8, Chromium 6. Biên nhiễu một ca ≈ ±1–2 hạ ⇒ mục tiêu sim **tối đa ≤ 6** là hợp lý, nên nhắm **≤ 5** để còn 1 hạ dự phòng.
- **Đề xuất PA-D:** bậc riêng cho cấp màn 21–30 (chỉ Đầm) trong `creepLiveScale.tiers` có sẵn (2A): `minHitPct` 0,07, `minHits` 7; và bỏ `nam_lao` khỏi `heavyEnemies`. Giữ trần 45/55 của PD-634. Sim Đầm s3 Pháp sư **5/5/5/5/5** (tối đa 5), Xạ thủ 1–2, Hộ vệ 2–3. Golden **0 bit**, chỉ đổi data.

## 1. Số đo (sim, Đầm s3, bé cấp 21, đồ tham chiếu Huyền thoại, dừng ở 8 hạ / 900 s / hết quái / tới cổng)
99 lượt, mỗi ô 2–5 hạt trận (`p1..p5`), máy chung tải 15–28, không tạo tải giả. Số thô `Docs/balance/k536/sim.json`, ca `cases.json`.

| Cấu hình | Pháp sư (hạ mỗi hạt) | Xạ thủ | Hộ vệ | Tối đa |
|---|---|---|---|---|
| Hiện tại: trần 45 (PD-634) | 7 / 8 / 8 / 8 / 8 | 5 / 7 / 8 | 6 / 5 / 7 | **8** |
| PA-A trần 42 | 6 / 8 / 8 | 4 / 5 / 6 | 5 / 6 / 5 | **8** |
| PA-A trần 40 | 8 / 7 / 8 | 6 / 5 / 7 | 8 / 4 / 6 | **8** |
| PA-B `nam_lao` bỏ 💨, trần 45 | 6 / 8 / 6 | 4 / 5 / 5 | 4 / 6 / 7 | **8** |
| PA-B `nam_lao` bỏ 💨, trần 42 | 6 / 8 / 6 | 4 / 4 / 5 | 4 / 4 / 7 | **8** |
| PA-C Pháp sư nhận ×8/9 sát thương | 5 / 8 / 8 | — | — | **8** |
| D1 bậc Đầm 0,08 / 7 | 6 / 8 / 6 / 7 / 6 | 4 / 6 / 5 | 4 / 6 / 4 | **8** |
| D2 = D1 + `nam_lao` bỏ 💨 | 5 / 6 / 6 / 6 / 7 | 3 / 3 / 5 | 1 / 4 / 5 | 7 |
| D4 bậc 0,08 / 6 + bỏ 💨 | 6 / 6 / 5 / 6 / 5 | 2 / 3 | 2 / 2 | 6 (không còn dự phòng) |
| **PA-D bậc 0,07 / 7 + bỏ 💨** | **5 / 5 / 5 / 5 / 5** | **1 / 2** | **2 / 3** | **5** |

Mọi lượt PA-D đều tới cổng, 516–600 s (≤ 600 trung vị). Seed khác (Pháp sư, hạt p1): s40 hiện tại 6 → PA-D 3; s90 6 → 3 (hạ hết quái); s1 (34 quái, dưới trần) 5 → 2.

Nguồn sát thương ở trần 45 hiện tại (11 lượt): `nam_lao` 18–50 % (trung vị 43 %), Nấm Chiến Giáp 19–41 %, đạn Nấm Bào Tử 21–38 %, bẫy 0–5 %. Nấm Đèn không gây sát thương.

## 2. Phương án
| | PA-A hạ trần Đầm 40 / 42 | PA-B chỉnh riêng `nam_lao` | PA-C chỉnh riêng Pháp sư | **PA-D bậc Đầm + PA-B (đề xuất)** |
|---|---|---|---|---|
| Cách | `soloEnemyCap.mist_swamp` 45 → 42 hoặc 40 | Bỏ `nam_lao` khỏi `liveRules.heavyEnemies` (đòn 11,7 % → 9 % máu; khiên Hộ vệ đỡ như quái thường) | Sát thương quái lên Pháp sư ×8/9 (cần trường mới theo nghề, có code) | Thêm 2 bậc vào `creepLiveScale.tiers`: `{from 21, hp 3, atk 1,6, minHitPct 0,07, minHits 7}` và `{from 31, hp 3, atk 1,6, minHitPct 0,09, minHits 8}` (bậc 31 = số gốc ⇒ Thành giữ nguyên); kèm PA-B |
| Probe kẹt (tối đa hạ, Pháp sư) | **8** ở cả 42 và 40 | **8** | **8** | **5** (≤ 6, dự phòng 1) |
| Golden Rừng/Làng/lõi | 0 bit | 0 bit | 0 bit | 0 bit |
| Golden M4 (PD-418) | 0 bit với 40/42 (Đầm s1 34, s2 17, q4 40 ≤ trần; đã kiểm JSON màn); 38 sẽ đổi `swamp-story-anchor-bot` (q4) | 0 bit (`heavyEnemies` chỉ dùng khi bật `creepLive`, golden không bật) | 0 bit (sau cờ) | 0 bit (bậc chỉ đọc khi `creepLive`, `world.ts:360–361`) |
| Tác động 200 seed Đầm | Bố cục quái đổi ở 78/200 (trần 42) hoặc 92/200 (trần 40) seed so với bản hiện tại; trần 40 cắt gần nửa số màn (P50 = 39) | Bố cục 0 seed đổi; mọi màn Đầm nhẹ hơn ở phần `nam_lao` | Bố cục 0 đổi; chỉ Pháp sư nhẹ hơn ở mọi vùng | Bố cục 0 seed đổi (trần 45 giữ); mọi màn Đầm 200/200 nhẹ hơn ≈ 25–30 % sát thương nhận (Pháp sư s3: 9,3 → 7,1 thanh máu). Màn thưa dễ hơn rõ (s1 Pháp sư 5 → 2) |
| Ảnh hưởng ngoài Đầm | Không | Không (`nam_lao` chỉ ở Đầm); chơi nhóm ở Đầm cũng nhẹ hơn | Pháp sư mọi vùng, cả NN (đã đạt ngưỡng ở K-514) | Không cho một mình ở Rừng/Mỏ/Thành/NN; chơi nhóm ở Đầm cũng nhẹ hơn (bậc áp cho mọi số người) |
| Chi phí ước | Dev 0,1 · Helen đo lại 0,5 | Dev 0,1 · Helen 0,5 | Dev 0,5 (schema + world + test) · Helen 0,5 | Dev 0,25 (2 dòng `combat.json` + sửa kỳ vọng `creepScale.test.ts:19` + 1 test bậc 21) · Helen đo lại 18 lượt Chromium 0,5 |
| Đánh giá | Loại (đã đo không đủ) | Loại khi đứng riêng (không đủ); giữ làm một nửa của PA-D | Loại (không đủ, thêm code theo nghề) | **Đề xuất** |

## 3. Việc kế (chờ PO chốt, không làm trong thẻ này)
1. Mia (PO) chốt PA-D và ghi dòng PD (bổ sung PD-634: giữ trần 45/55, thêm bậc Đầm + bỏ 💨 `nam_lao`). Không nâng ngưỡng AC-4.
2. Dev (Hank/Justin) trên `feat/cap-solo-095`: 2 thay đổi data + test; cổng: golden 35 + bitparity 3 + soloCap + creepScale xanh, `tsc` 0, `check-boundaries` sạch.
3. Helen đo lại AC-4 bằng Chromium đúng 18 lượt K533 (ngưỡng 0/18 kẹt); thêm 2 lượt lặp Đầm s3 Pháp sư vì biên nhiễu ±1–2.
4. Ghi nhận (thẻ riêng sau 0.9.5, không thuộc AC-4): ở PA-D Pháp sư vẫn nhận ≈ 100 đòn/màn trong khi Xạ thủ 51–57, Hộ vệ 72–84 ⇒ có gốc riêng của Pháp sư (nhịp đánh / đứng yên khi tung chiêu) cần soi.

## Độ tin cậy và giới hạn
- Kết luận "trần không đủ" và "`nam_lao` là nguồn chính": cao (99 lượt, 3 mức trần, khớp toạ độ hạ của Chromium).
- PA-D đạt ≤ 6 ở Chromium: vừa. Sim không phải Chromium; đồ tham chiếu `refStats` của probe chứ không phải `cheatStats` của Helen; mới 5 hạt trận cho Pháp sư s3 và 1 hạt cho s40/s90/s1.
- Chưa đo mê cung có nhiệm vụ và chưa đo chơi nhóm ở Đầm sau PA-D (dự kiến dễ hơn, không có ngưỡng đỏ).

## Lịch sử
- v1.00 · 2026-12-30 · (Tech Lead) Ben · bản đầu: 99 lượt sim, gốc (tổng sát thương sau 1A + cụm `nam_lao` 💨 không bị trần cắt), 4 phương án, đề xuất PA-D (bậc Đầm 0,07/7 + bỏ 💨 `nam_lao`), Pháp sư s3 tối đa 5.
