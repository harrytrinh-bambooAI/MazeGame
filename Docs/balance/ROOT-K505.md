# ROOT-K505 · Gốc rễ: Pháp sư bị hạ nhiều, Nhật Nguyệt vẫn khó, Thành chậm
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben (TL-1) · thẻ K-251230-505 bước 1 (chỉ phân tích, không sửa code/data)
Nguồn: Helen `origin/docs/tc-093:Docs/qa/K507-VERIFY.md` v1.00 (30/12, 30 lượt Chromium); `Docs/qa/ROOT-K495.md` v1.00 (Ben, 30/12); `Docs/product/SPRINT-094.md` v1.00 + PD-622..624 (Mia, 30/12, ngưỡng); code `origin/release/0.9.3` tip `cd999975` (đã có fix P1 af31bd9f: creepLiveScale hp 3, atk 1,6, liveRules.heavyMul 1,3).

## Kết luận (3 câu)
1. **Pháp sư bị hạ nhiều vì sàn đòn quái tính theo máu bé chỉ "bắt" được nghề trâu.** Sàn `creepLiveScale.minHitPct` (9 % máu sau giáp) đặt đòn quái ≥ 9 % máu bé. Với Hộ vệ (máu/giáp cao) sàn này quyết định 100 % quái (26/26…74/74) ⇒ mỗi đòn ≈ 10 % máu. Với Pháp sư sàn gần như không bao giờ chạm (2–5 quái/màn), đòn gốc × 1,6 thắng ⇒ mỗi đòn **12,7–17,3 % máu** (Xạ thủ 10,6–14,9 %). Cho Pháp sư mượn máu/giáp Hộ vệ: tổng hạ 8 lượt **47 → 33** (Hộ vệ 25) ⇒ máu/giáp giải thích ≈ 64 % chênh lệch. Tầm và chiêu không phải gốc chính (mục 1).
2. **Nhật Nguyệt khó vì tổng sát thương phải gánh: 61–74 quái × 44 % máu mất mỗi quái hạ** (Mỏ 14 %, Đầm 23 %, Thành 17 %). Không phải tinh anh (mê cung sinh có **0 tinh anh** ở 24/24 màn; tắt luật tinh anh = kết quả y hệt), không phải boss (mê cung không có boss; 0/455 lần hạ ở NN do boss hoặc tinh anh), không phải cấp (bé cấp 46 vào NN cấp 41 vẫn trung vị 8, vì sàn quái co theo chỉ số bé). Tắt cờ creepLive ⇒ 0 hạ 6/6. Riêng hp, riêng atk, riêng heavyMul đều không đổi trung vị 8 (mục 2).
3. **Thành chậm vì bé "kid" đứng ì đánh quái sau tường, không phải quái trâu hay bot lạc.** Hộ vệ hết 900 s đứng yên cạnh quái **không nhìn thấy** (sau tường) **349 s và 468 s**; quái giữ chân nhiều nhất `linh_cot` (344 / 536 s). Bot không lạc (ô đi qua kid 735 ≈ bot 738). Quái máu ×1 (hp 1) vẫn 3/6 lượt hết giờ; bé chỉ đánh khi thấy quái ⇒ **0/6 hết giờ** (mục 3).

## Cách đo
- Probe sim (vitest) mở rộng từ probe K-495/K-496: cùng bé "kid" của Helen (đánh quái ≤ 3 ô, < 50 % máu uống bình, < 40 % lùi 1,5 s, chiêu K khi mana > 30 %), đồ tham chiếu đúng cấp (Mỏ 11 / Đầm 21 / Thành 31 / NN 41), `gen:<vùng>:s1|s2`, dừng ở 8 hạ / 900 s game / hết quái / tới cổng ra. Thêm: ghi **nguồn từng đòn** lên bé (quái thường / quái 💨 heavy / đạn / bẫy / tinh anh / boss), số quái bị sàn `minHits` (máu) và `minHitPct` (đòn), số đòn cần để hạ 1 quái, % máu bé mỗi đòn, quãng đi, số ô khác nhau, thời gian đánh và thời gian **đứng yên cạnh quái không nhìn thấy**.
- Ghi đè số trong bộ nhớ bằng env (`B505_SCALE`, `B505_LR`, `B505_CL`, `B505_CAP`), không sửa JSON. 16 bộ, 158 lượt. Số thô: `Docs/balance/k505/runs.json`; probe: `k505/zz_b505.probe.test.ts.txt` (không commit vào src); bảng in: `k505/an.py.txt`.
- Đối chiếu Chromium (Helen K507): cùng chiều ở cả 4 vùng; sim nặng hơn Chromium ở Mỏ/Đầm (Chromium bé nhặt thêm bình). Lệnh chạy lại: `B505_CASES=<ca>.json B505_OUT=<ra>.json npx vitest run src/zz_b505.probe.test.ts` (đặt tệp probe vào `src/`).

Số hạ hiện tại (sim, s1 / s2), để so phương án:

| Vùng (cấp) | Hộ vệ | Xạ thủ | Pháp sư | Hết 900 s | Chromium K507 H / X / P |
|---|---|---|---|---|---|
| Mỏ Pha Lê (11) | 0 / 1 | 0 / 4 | 3 / 6 | 0/6 | 0/0 · 1/5 · 0/8 |
| Đầm Lầy Sương (21) | 1 / 1 | 4 / 2 | 3 / 8 | 2/6 | 2/0 · 0/1 · 6/3 |
| Thành Cổ Bánh Răng (31) | 2 / 6 | 0 / 4 | 4 / 7 | 2/6 | 2/5 · 0/2 · 3/7 |
| Lâu Đài Nhật Nguyệt (41) | 6 / 8 | 6 / 8 | 8 / 8 | 1/6 | 8/8 · 8/6 · 8/8 |

## 1. Vì sao Pháp sư bị hạ nhiều hơn

| Chỉ số (bộ A, cùng màn) | Hộ vệ | Xạ thủ | Pháp sư |
|---|---|---|---|
| Máu / giáp Mỏ 11 | 831 / 101 | 578 / 46 | 519 / 41 |
| Máu / giáp NN 41 | 2677 / 346 | 2055 / 166 | 1705 / 161 |
| Quái bị sàn đòn `minHitPct` (Mỏ s1 · Thành s1 · NN s2) | 26/26 · 39/39 · 74/74 | 4/26 · 7/39 · 25/74 | 4/26 · 5/39 · 4/74 |
| % máu mất mỗi đòn trúng (Mỏ · Đầm · Thành · NN) | 9,9 · 9,8 · 11 · 10,4 | 14,8 · 11,6 · 12,1 · 10,7 | **17,1 · 14,1 · 14,7 · 12,9** |
| Đòn cần để hạ 1 quái (sàn `minHits` 8) | 8,0–10 | 8,0–10,7 | 8,1–11,8 |
| Tốc chạy gốc / hồi máu | 200 / 1 % | 220 / 0 | 200 / 0 |

Đo loại trừ (Pháp sư, 4 vùng × 2 seed, tổng hạ 8 lượt; Hộ vệ hiện tại = 25):

| Cấu hình Pháp sư | Mỏ s1/s2 | Đầm | Thành | NN | Tổng |
|---|---|---|---|---|---|
| Hiện tại | 3 / 6 | 3 / 8 | 4 / 7 | 8 / 8 | **47** |
| Mượn máu + giáp Hộ vệ (`statsFrom`) | 0 / 2 | 5 / 3 | 2 / 5 | 8 / 8 | **33** |
| Không dùng chiêu K | 2 / 1 | 6 / 4 | 1 / 7 | 7 / 8 | 36 (3 lượt hết 900 s, kém xong màn) |
| Trần đòn quái 11 % máu (mọi nghề) | 1 / 5 | 4 / 3 | 2 / 8 | 8 / 8 | 39 |

- Gốc: công thức `enemy.ts:139` lấy `max(đòn gốc × atk, sàn theo máu bé)`. Sàn chỉ có tác dụng khi bé trâu; với bé giòn, đòn gốc × 1,6 lớn hơn sàn ⇒ Pháp sư/Xạ thủ chịu % máu cao hơn Hộ vệ 1,3–1,7 lần ở mọi vùng. Pháp sư lại có máu/giáp thấp nhất và không hồi máu.
- Tầm: chính sách "kid" (và Chromium của Helen) luôn áp sát ≤ 3 ô nên tầm 6 ô của gậy không được dùng. Thử chính sách "đứng xa 2,5–5 ô" (bộ B2) làm hỏng ngắm tự động (cần hướng nhìn ±50°): 0–9 quái hạ/lượt ⇒ **không kết luận được** về tầm; ghi là giới hạn của phép đo.
- Chiêu K: bỏ chiêu giảm tổng 47 → 36 nhưng thêm 3 lượt hết giờ ⇒ chiêu không phải gốc chính (độ tin cậy thấp, 2 seed).

Phương án (đề xuất, chưa làm):

| PA | Thay đổi | Đo sim | Chi phí | Golden |
|---|---|---|---|---|
| **1A (khuyến nghị)** | Đổi sàn đòn thành mức đòn chung theo % máu bé cho mọi nghề khi creepLive: đòn quái thường = `minHitPct × máu × (50+giáp)/50` × hệ số loài (bỏ `max` với đòn gốc), Pháp sư/Xạ thủ chịu cùng % như Hộ vệ | Gần cấu hình "mượn máu+giáp Hộ vệ" (đòn 9,8–10,4 %): 47 → ≈ 33 | `enemy.ts` 2 dòng + `world.ts:450` (đòn boss so với quái) + test creepScale; 0,5 ng-ngày | 0 bit (chỉ sau cờ creepLive; golden không truyền creepLive, grep 0 dòng) |
| 1B | Tăng `classKit.json` mage growth hp 9 → 13, def 0,7 → 1,6 (giữa Xạ thủ và Hộ vệ) | Cận trên = "mượn Hộ vệ" 47 → 33; số thật ở giữa 33–47, cần đo lại | Chỉ data + snapshot test classKit; 0,25 ng-ngày | 0 bit (golden không dùng classKit, grep 0) |
| 1C | Trần đòn quái thường 11 % máu bé (như trần đòn boss PD-402) | 47 → 39; NN không đổi | `damageHero` 1 nhánh; 0,5 ng-ngày | 0 bit (sau cờ) |

## 2. Vì sao Nhật Nguyệt vẫn khó

| Chỉ số trung vị theo vùng (bộ A, 6 lượt/vùng) | Mỏ | Đầm | Thành | NN |
|---|---|---|---|---|
| Số quái / màn | 26–35 | 17–34 | 39–64 | **61–74** |
| Đòn cần để hạ 1 quái | 8,1 | 8,5 | 8,9 | **10,8** |
| Quái 💨 heavy | 30 % | 29 % | 54 % | 51 % (`long_giap` lao từ 5 ô) |
| Đòn bé ăn / quái hạ | 1,5 | 2,0 | 1,6 | **4,1** |
| % máu mất / quái hạ | 14 | 23 | 17 | **44** |
| Tinh anh / boss trong màn | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

Đo loại trừ NN (3 nghề × 2 seed; ô = hạ s1 H/X/P · s2 H/X/P; trung vị):

| Cấu hình | s1 | s2 | Trung vị | Ghi chú |
|---|---|---|---|---|
| Hiện tại | 6/6/8 | 8/8/8 | 8 | |
| Tắt luật tinh anh | 6/6/8 | 8/8/8 | 8 | y hệt: 0 tinh anh trong mê cung sinh |
| Bé cấp 46 (quái 41) | 8/6/8 | 8/8/8 | 8 | sàn quái co theo bé |
| `heavyEnemies` rỗng | 6/3/8 | 8/8/8 | 8 | |
| hp 2 | 8/6/8 | 8/5/8 | 8 | |
| hp 2, atk 1,0 | 8/4/8 | 8/4/8 | 8 | % đòn không đổi (10,4 %): sàn `minHitPct` 0,09 chặn |
| `minHitPct` 0,06 | 2/6/8 | 7/8/8 | 7,5 | Pháp sư không bị sàn nên không đổi |
| Trần đòn 11 % | 8/8/8 | 8/8/8 | 8 | |
| **hp 2, atk 1,2, minHitPct 0,06** | 1/4/8 | 6/4/6 | **5** | tốt nhất đã đo |
| Tắt creepLive | 0/0/0 | 0/0/0 | 0 | |

- Gốc: ở NN hai lớp chặn nhau: hạ `atk` thì sàn `minHitPct` giữ đòn ≈ 10 %; hạ sàn thì đòn gốc Pháp sư/Xạ thủ vẫn cao (giống câu 1). Thêm số quái gấp 2 và 10,8 đòn/quái ⇒ 44 % máu mất mỗi quái, 3 bình không đủ cho 61–74 quái.
- Cơ chế tinh anh (`eliteLethal*`, `eliteShield*`) không chạy ở mê cung sinh vì không có quái tinh anh: không cần sửa trong K-505.

Phương án:

| PA | Thay đổi | Đo sim | Chi phí | Golden |
|---|---|---|---|---|
| **2A (khuyến nghị, đi kèm 1A)** | Bậc theo cấp màn (P3 K-496): cấp ≥ 41 hp 2, atk 1,2, minHitPct 0,06 | NN trung vị 8 → 5 (H 1/6, X 4/4, P 8/6); kèm 1A dự kiến kéo Pháp sư về mức Hộ vệ, cần đo | `combat.json` + bậc ở `world.ts:358`/`enemy.ts` + schema + test; 0,5–0,75 ng-ngày | 0 bit (sau cờ) |
| 2B | Giảm số quái NN khi creepLive (61–74 → ≈ 40), lọc lúc dựng World theo cờ | Chưa đo; ước % máu cần gánh −35 % | `world.ts` dựng quái + test; 0,75 ng-ngày. Nếu sửa ở tham số sinh mê cung thay vì World ⇒ đổi bố cục | 0 bit nếu lọc trong World sau cờ; **đổi golden M4** (`castle-gen-*`, `castle-story-escort-bot`) nếu sửa tham số sinh mê cung ⇒ phải theo PD-418 |
| 2C | Chỉ data: `liveRules.regenIdleMs` 5000 → 3000, `regenOtherPct` 0,0025 → 0,005 (hồi ngoài trận nhanh hơn) | Chưa đo | 2 số JSON; 0,1 ng-ngày | 0 bit |

## 3. Vì sao Thành chậm

Thành 3 nghề × 2 seed (hạ · lý do dừng · giờ game s):

| Cấu hình | Hộ vệ s1 | Xạ thủ s1 | Pháp sư s1 | Hộ vệ s2 | Xạ thủ s2 | Pháp sư s2 | Hết 900 s |
|---|---|---|---|---|---|---|---|
| Hiện tại (kid) | 2 · hết giờ | 0 · cổng 549 | 4 · cổng 599 | 6 · hết giờ | 4 · cổng 674 | 7 · cổng 711 | 2/6 |
| Quái máu ×1 (hp 1) | 2 · hết giờ | 0 · hết giờ | 1 · cổng 482 | 6 · hết giờ | 2 · cổng 837 | 6 · cổng 679 | 3/6 |
| Bot thuần (không lớp kid) | 4 · cổng 620 | 0 · cổng 421 | 0 · cổng 534 | 8 · 8 hạ | 1 · cổng 506 | 3 · cổng 695 | 0/6 |
| Kid chỉ đánh khi nhìn thấy quái | 3 · cổng 640 | 0 · cổng 385 | 4 · cổng 591 | 8 · 8 hạ | 2 · cổng 503 | 8 · 8 hạ | **0/6** |

| Thời gian (s) trong lượt Hộ vệ hết giờ | s1 | s2 |
|---|---|---|
| Đứng cạnh quái ≤ 3 ô | 554 | 735 |
| Trong đó quái sau tường (không nhìn thấy) | 357 | 494 |
| Trong đó đứng yên | 349 | 468 |
| Quái giữ chân lâu nhất | `linh_cot` 344 | `linh_cot` 536 |
| Ô khác nhau đã đi (kid / bot thuần) | 735 / 738 | 334 / 602 |

- Gốc: lớp "kid" lao về quái gần nhất ≤ 3 ô theo đường chim bay, kể cả khi quái ở sau tường; bé đẩy vào tường, đánh không trúng, quái (`linh_cot` "saw", `tho_van_oc` giữ khoảng 4 ô) không tới được bé ⇒ treo đến hết giờ. Bot không lạc. Quái trâu không phải gốc (hp ×1 vẫn hết giờ). Chromium của Helen dùng cùng luật "≤ 3 ô" nên 4/6 lượt hết giờ là cùng hiện tượng.
- Bé thật có thể cũng gặp (quái đứng sau tường không đuổi tới), nhưng ít khi đứng yên 6 phút: một phần là giới hạn của chính sách đo.

Phương án:

| PA | Thay đổi | Đo sim | Chi phí | Golden |
|---|---|---|---|---|
| **3A (khuyến nghị)** | Sửa chính sách đo "kid" (Helen probe + TC K507): chỉ đánh quái nhìn thấy (`lineOfSight`) | Hết giờ 2/6 → 0/6; số hạ Hộ vệ/Pháp sư s2 lên 8 (do được đi tiếp vào nhiều quái hơn, thuộc câu 1–2) | Chỉ probe/TC, 0 code game; 0,25 ng-ngày (Helen + Mia ghi PD về chính sách đo) | 0 bit |
| 3B | Quái mất bám (aggro) và về chỗ khi không có đường tới bé quá N giây, chỉ khi creepLive | Chưa đo; là đổi hành vi quái ⇒ cần Mia duyệt | `enemy`/AI chung + test; 0,75–1 ng-ngày | 0 bit nếu gate sau cờ creepLive; **đổi golden** nếu không gate |
| 3C | Giữ nguyên game, chấp nhận "chậm" theo PD-623 (chậm ≠ kẹt) và chỉ đếm khi bé không đứng yên > 60 s | Không cần đo thêm | 0 code; Mia sửa PD-623 | 0 bit |

## Đề xuất gộp cho bước 2 (≤ 2 phương án như SPRINT-094 §4)
- **Gói 1 (khuyến nghị): 1A + 2A + 3A.** Code 1–1,25 ng-ngày (Hank/Justin), golden 0 bit, rồi Helen đo lại 45 lượt với chính sách kid có `lineOfSight`.
- Gói 2 (chỉ data, nhanh): 1B + 2A (phần số, không bậc ⇒ áp mọi cấp, phải đo lại Rừng/Mỏ) + 3A. 0,5 ng-ngày, rủi ro hồi quy 4 vùng cũ cao hơn.

## Giới hạn
- 2 seed / ô, cắt ở 8 hạ; "kid" là chính sách máy (không thú cưng, không nhặt đồ); probe gán nguồn đòn bằng tham chiếu vị trí/đạn, đòn không gán được ghi `other` (4,5 % tổng sát thương, 20/704 lần hạ).
- Phương án 1A, 2B, 2C, 3B chưa đo trực tiếp (1A dùng cấu hình "mượn máu+giáp Hộ vệ" làm đại diện).

## Tư duy phía sau
Nguồn: K507 Helen, ROOT-K495, SPRINT-094/PD-622..624, code release/0.9.3 cd999975. Lựa chọn: mở rộng probe K-496 (đã khớp Chromium) thay vì viết mới; đo loại trừ từng yếu tố (một biến mỗi lần) để trả lời "gốc là gì" thay vì chỉ dò số. Giả định: chính sách kid đại diện bé thật trừ đoạn "đứng ì sau tường". Độ tin cậy: cao cho câu 2 (tinh anh/boss/cấp/heavy bị loại bằng số) và câu 3 (đứng yên 349/468 s, LOS 0/6 hết giờ); trung bình cho câu 1 (64 % do máu/giáp, phần còn lại chưa tách). Mindset: DV8 (fail-loud: ghi rõ phép đo tầm hỏng), DV7 (golden/đường lùi sau cờ).

## Lịch sử
- v1.00 · 2026-12-30 · (Tech Lead) Ben · bản đầu: 158 lượt sim, gốc 3 câu, 9 phương án (1A–3C), golden.
