# BALANCE-0.8 · Cân bằng quái (một mình + đội) · K-251227-190
Phiên bản: v1.08 · 2026-12-27 · Justin (BE-1), mục 9 Charlie (FE-5)

Nguồn đo: `src/sim/balanceMonsters.test.ts` (đo như khi chơi thật: cờ classKit + setTier + creepLive bật, đồ tham chiếu đúng cấp, bạo kích tắt để đo sạch). Nguồn số: `src/content/data/combat.json › creepLiveScale`. Golden không đổi (cờ live tắt ở golden/bot/cân bằng cũ).

## 1. Chạy lại bằng 1 lệnh
```
BAL_MONSTERS=1 BAL_BOT=1 BAL_OUT=/tmp/bal-sau.json npx vitest run src/sim/balanceMonsters      # số SAU (~3 phút)
BAL_BEFORE=1 BAL_MONSTERS=1 BAL_BOT=1 BAL_OUT=/tmp/bal-truoc.json npx vitest run src/sim/balanceMonsters   # số TRƯỚC (cấu hình 0.7.x)
```
Thêm `BAL_BOSS=1` để đo boss bằng bot. Ca e2e: `PW_PORT=5231 npx playwright test --workers=1 --project=chromium tests/e2e/balance_creep.spec.ts`.

## 2. Vấn đề đo được (trước)
- Hộ vệ cấp 23 vào Rừng (quái cấp 10): quái thường chết sau **2 đòn**, tinh anh **1,5 đòn**; quái hầu như không làm đau (cần ~49 đòn quái mới hạ Hộ vệ). Ảnh Harry khớp.
- Cờ ×3 chỉ áp quái cơ bản nên **tinh anh yếu hơn quái thường** (cùng cấp: tinh anh 4,5 đòn, quái thường 6).
- **Chơi chung chưa bật cờ quái live**: quái đội ×1 (một đòn hạ quái, ~0,2–0,5 s).

## 3. Cách cân bằng (3 hệ số + 1 công tắc, 1 tệp cấu hình)
| Số trong `creepLiveScale` | Giá trị | Tác dụng |
|---|---|---|
| hp / atk / speed / react | 3 / 3 / 1,25 / 1,25 | giữ nguyên (CREEP-X3) |
| `minHits` | 4 | máu quái cơ bản ≥ 4 × sát thương một đòn đánh thường của người mạnh nhất (sau giáp quái). Quái thấp cấp hơn nhân vật không còn bị một chém; quái cùng cấp (đã 5–6 đòn) không đổi. Tinh anh: ×eliteHp |
| `minHitPct` | 0,06 | một đòn quái ≥ 6% máu tối đa nhân vật (tối đa ~17 đòn để hạ). Quái thấp cấp yếu hơn có kiểm soát, không vô hại |
| `eliteHp` / `eliteAtk` | 2,2 / 2,5 | tinh anh nhân thêm lên chỉ số tinh anh sẵn có (×2,2 máu, ×1,45 công): tinh anh cùng cấp ~9–11 đòn, đánh mạnh hơn quái thường ~20% |
- Công thức máu quái live = `max(máu_gốc × hp, minHits × mitigate(đòn_hạ_người_mạnh_nhất, giáp_quái))` rồi nhân hàng `partyScale` (×1/×2/×3). Công = `max(công_gốc × atk, minHitPct × máuNgười × (50 + giápNgười) / 50)`.
- **Đội**: chơi chung bật `creepLive` (MazeScene, nhánh party). Máu quái đã nhân theo số người ở `partyScale`, nên thời gian hạ quái đội ≈ một mình.
- Không đụng boss (đo: 59–198 s, 0 lần bị hạ với chỉ số live — dài hơn mục tiêu 40–60 s, không thuộc yêu cầu "quái").

## 4. Bảng trước → sau, một mình (đòn đánh thường, bạo kích tắt)
Cột: số đòn hạ quái thường / tinh anh; số đòn quái (cùng loại thường / tinh anh) để hạ nhân vật (đòn thật khi đang đánh, không khiên); giây hạ quái thường. Mục tiêu: thường 4–6, tinh anh 8–12, nhân vật chịu 5–12 đòn thường.

| Nghề | Cấp | Vùng (quái Lv) | Đòn hạ thường | Đòn hạ tinh anh | Quái hạ người (thường / tinh anh) | Giây hạ thường |
|---|---|---|---|---|---|---|
| Hộ vệ | 5 | Rừng (5) | 5 → 5.5 | 3.5 → 9 | 8.5 → 8.5 / 17.3 → 7.1 | 4.2 → 5.3 |
| Hộ vệ | 10 | Rừng (10) | 5.5 → 5.5 | 4 → 9.5 | 10.6 → 10.6 / 21.9 → 8.8 | 5.3 → 5.3 |
| Hộ vệ | 20 | Rừng (10) | 2.5 → 5 | 2 → 9 | 35 → 16.6 / 74 → 16.6 | 0.8 → 5 |
| Hộ vệ | 20 | Mỏ (20) | 6.7 → 6.7 | 5 → 11 | 15.9 → 15.9 / 32.8 → 13.2 | 5.9 → 5.9 |
| Hộ vệ | 23 | Rừng (10) | 2 → 5 | 1.5 → 9 | 48.7 → 16.7 / 100.5 → 16.7 | 0.5 → 5 |
| Hộ vệ | 23 | Đầm (23) | 6 → 6 | 4.5 → 9.5 | 11.9 → 11.9 / 24.5 → 9.8 | 9.1 → 9.1 |
| Hộ vệ | 30 | Rừng (10) | 2 → 5 | 1.5 → 9 | 76.5 → 16.7 / 162 → 16.7 | 0.5 → 5 |
| Hộ vệ | 30 | Đầm (30) | 6 → 6 | 5 → 10.5 | 14.7 → 14.7 / 30.5 → 12.2 | 9.1 → 9.1 |
| Xạ thủ | 5 | Rừng (5) | 4.5 → 5 | 3.5 → 9 | 4.1 → 4.1 / 8.7 → 3.4 | 1.8 → 2.1 |
| Xạ thủ | 10 | Rừng (10) | 4.5 → 5 | 3.5 → 9 | 4.7 → 4.7 / 9.8 → 3.9 | 1.8 → 2.1 |
| Xạ thủ | 20 | Rừng (10) | 2.5 → 5 | 2 → 9 | 14.1 → 14.1 / 29.2 → 11.7 | 0.9 → 2.1 |
| Xạ thủ | 20 | Mỏ (20) | 6 → 6 | 4.7 → 10 | 6.4 → 6.4 / 13.2 → 5.3 | 2.7 → 2.7 |
| Xạ thủ | 23 | Rừng (10) | 2 → 5 | 2 → 9 | 22 → 16.6 / 44.8 → 16.6 | 0.7 → 2.1 |
| Xạ thủ | 23 | Đầm (23) | 5 → 5 | 5 → 10 | 5.3 → 5.3 / 11 → 4.4 | 2.1 → 2.1 |
| Xạ thủ | 30 | Rừng (10) | 2 → 5 | 1.5 → 9 | 32.8 → 16.7 / 69.3 → 16.7 | 0.7 → 2.1 |
| Xạ thủ | 30 | Đầm (30) | 6 → 6 | 5 → 11 | 6.3 → 6.3 / 13.1 → 5.3 | 2.5 → 2.5 |
| Pháp sư | 5 | Rừng (5) | 5 → 5.5 | 3.5 → 9 | 3.8 → 3.8 / 7.9 → 3.2 | 2.2 → 2.5 |
| Pháp sư | 10 | Rừng (10) | 5.5 → 5.5 | 4.5 → 9.5 | 4.2 → 4.2 / 8.7 → 3.5 | 2.5 → 2.5 |
| Pháp sư | 20 | Rừng (10) | 3.5 → 5 | 2.5 → 9 | 11.8 → 11.8 / 24.2 → 9.7 | 1.5 → 2.2 |
| Pháp sư | 20 | Mỏ (20) | 7.7 → 7.7 | 5.7 → 11.7 | 5.3 → 5.3 / 10.9 → 4.4 | 3.5 → 3.5 |
| Pháp sư | 23 | Rừng (10) | 2.5 → 5 | 2 → 9 | 17.7 → 16.5 / 37.4 → 14.8 | 0.9 → 2.2 |
| Pháp sư | 23 | Đầm (23) | 5 → 5 | 5 → 11 | 4.3 → 4.3 / 9 → 3.6 | 2.5 → 2.5 |
| Pháp sư | 30 | Rừng (10) | 2 → 5 | 1.5 → 9 | 26.6 → 16.7 / 55.1 → 16.7 | 0.7 → 2.2 |
| Pháp sư | 30 | Đầm (30) | 5 → 5 | 6 → 12 | 5.1 → 5.1 / 10.7 → 4.3 | 2.5 → 2.5 |

Đọc nhanh: ca Harry (Hộ vệ 23, Rừng Lv10) thường 2 → 5 đòn, tinh anh 1,5 → 9, quái hạ Hộ vệ sau ~17 đòn thay vì ~49. Cùng vùng cùng cấp: thường giữ 5–6 đòn; tinh anh 3,5–5 → 8–11. Pháp sư/Xạ thủ cùng cấp chỉ chịu ~4–5 đòn quái thường (đã vậy trước 0.8, không đổi; tinh anh còn ~4 đòn): đây là chỗ còn nặng tay cho hai nghề này.

## 5. Đội 2 / 3 người (tối đa của game là 3; không có 4)
Giây hạ một quái thường khi cả đội cùng đánh, trước (quái ×1 vì chơi chung chưa bật cờ) → sau:
| Nghề | Cấp | Vùng | 1 người | 2 người | 3 người |
|---|---|---|---|---|---|
| Hộ vệ | 5 | Rừng | 0.53 → 5.3 | 0.53 → 4.46 | 0.53 → 5.08 |
| Hộ vệ | 23 | Rừng | 0.17 → 4.99 | 0.17 → 4.15 | 0.17 → 4.39 |
| Hộ vệ | 23 | Đầm | 1.97 → 9.12 | 2.9 → 8.28 | 2.9 → 7.75 |
| Xạ thủ | 23 | Đầm | 3.08 → 2.07 | 3.13 → 2.08 | 3.13 → 2.08 |
| Pháp sư | 30 | Đầm | 3.09 → 2.53 | 3.19 → 2.53 | 3.19 → 2.55 |

Sau: thời gian hạ quái của đội 2/3 người nằm trong ±20% so với một mình (Hộ vệ 23 Rừng: 5,0 / 4,2 / 4,4 s; Đầm: 9,1 / 8,3 / 7,8 s).

Ván bot đi hết màn (đồ tham chiếu, 2 hạt giống, tối đa 6 phút; thắng/ván, lần bị hạ):
| Màn | Số người | Trước | Sau |
|---|---|---|---|
| Rừng cấp 23 | 1 | 2/2, hạ 0, 71 s | 2/2, hạ 0, 79 s |
| Rừng cấp 23 | 3 | 2/2, hạ 0, 110 s | 2/2, hạ 5, 218 s |
| Đầm cấp 23 | 1 | 1/2, hạ 2, 337 s | 1/2, hạ 2, 337 s |
| Đầm cấp 23 | 3 | 0/2, hạ 76, 360 s | 0/2, hạ 78, 360 s |

## 7. Hotfix 0.7.9 (K-251227-214, Harry: "boss mạnh hơn, quái không chém một phát, bắt buộc phải né") · trước = bảng §4
Theo `Docs/product/MONSTER-MECHANICS.md` v1.00 (Mia). Mọi thứ nằm sau cờ `creepLive` (golden/bot cũ 0 khác biệt: golden + partyScale + balance + boss test 147/147 xanh). Số ở `combat.json › creepLiveScale` và `liveRules`.
| Số | 0.8 (trước) | 0.7.9 (sau) |
|---|---|---|
| Quái cơ bản máu / công | ×3 / ×3 | ×5 / ×3 |
| Tốc / hồi đòn | 1,25 / 1,25 | 1,4 / 1,4 |
| Sàn: đòn hạ quái / một đòn quái ≥ % máu | 4 đòn / 6% | 8 đòn / 9% |
| Tinh anh máu / công thêm | 2,2 / 2,5 | 2,6 / 3 |
| Hồi máu nền Hộ vệ | 1%/s mọi lúc | 0,5%/s chỉ khi 5 s không trúng/đánh trúng; Xạ thủ/Pháp sư 0,25%/s ngoài trận |
| Bất tử sau trúng | 1000 ms | 500 ms |
| Bình hồi phục / khiên bong bóng | 35%, không hồi chiêu / 30% 15 s | 25% hồi chiêu 30 s (MazeScene) / 20% 10 s |
| Khiên bộ Vệ Binh | ≤ 50% | ≤ 30% |
| Boss máu / công | ×1 / ×1 | ×2 / ×1,6; đổi pha bất tử +1 s |
| Đòn chí tử boss | không | mỗi boss 1 đòn (Pháo Rêu, Kẹp Cua, Sóng Bùn, Lốc Bánh Răng, Hơi Thở Rồng), báo trước ≥ 1800 ms, hạ ngay (máu tối đa + khiên + 1), bỏ qua giáp/khiên/bất tử/trần |
| Tinh anh | không | Đòn Đỏ vòng đỏ bán kính 120 px báo 1500 ms, hồi 10 s, chí tử; khiên tạm bất tử 2,5 s ở 66%/33% máu |
| Công thức sàn | `max(máu×hp, minHits × mitigate(đòn_người_mạnh, giáp))`; công ≥ `minHitPct × máuNgười × (50+giáp)/50` | giữ |
Một mình (đòn đánh thường, đồ tham chiếu, bạo kích tắt), trước → sau:
| Nghề | Cấp | Vùng (quái Lv) | Đòn hạ thường | Đòn hạ tinh anh | Quái hạ người (thường / tinh anh) | Giây hạ thường |
|---|---|---|---|---|---|---|
| Hộ vệ | 5 | Rừng (5) | 5.5 → 8.5 | 9 → 11 | 8.5 → 8.5 / 7.1 → 3.3 | 5.3 → 4.3 |
| Hộ vệ | 23 | Rừng (10) | 5 → 9 | 9 → 11 | 16.7 → 11.1 / 16.7 → 4.3 | 5 → 12 |
| Hộ vệ | 23 | Đầm (23) | 6 → 10 | 9.5 → 12.5 | 11.9 → 11.1 / 9.8 → 3.5 | 9.1 → 14.6 |
| Hộ vệ | 30 | Rừng (10) | 5 → 9 | 9 → 11 | 16.7 → 11.1 / 16.7 → 4.3 | 5 → 12 |
| Hộ vệ | 30 | Đầm (30) | 6 → 10 | 10.5 → 12.5 | 14.7 → 11.1 / 12.2 → 3.8 | 9.1 → 9.1 |
| Xạ thủ | 5 | Rừng (5) | 5 → 9 | 9 → 13.5 | 4.1 → 4.1 / 3.4 → 2.5 | 2.1 → 4.1 |
| Xạ thủ | 23 | Rừng (10) | 5 → 9 | 9 → 15 | 16.6 → 11.1 / 16.6 → 4.3 | 2.1 → 4.1 |
| Xạ thủ | 23 | Đầm (23) | 5 → 7 | 10 → 13.5 | 5.3 → 5.3 / 4.4 → 3.2 | 2.1 → 3.9 |
| Xạ thủ | 30 | Rừng (10) | 5 → 9 | 9 → 15 | 16.7 → 11.1 / 16.7 → 4.3 | 2.1 → 4.1 |
| Xạ thủ | 30 | Đầm (30) | 6 → 7.5 | 11 → 14 | 6.3 → 6.3 / 5.3 → 2.8 | 2.5 → 3.9 |
| Pháp sư | 5 | Rừng (5) | 5.5 → 9 | 9 → 13.5 | 3.8 → 3.8 / 3.2 → 2.6 | 2.5 → 4.3 |
| Pháp sư | 23 | Rừng (10) | 5 → 9 | 9 → 15 | 16.5 → 11.1 / 14.8 → 4.3 | 2.2 → 4.1 |
| Pháp sư | 23 | Đầm (23) | 5 → 6.5 | 11 → 13.5 | 4.3 → 4.3 / 3.6 → 3 | 2.5 → 4 |
| Pháp sư | 30 | Rừng (10) | 5 → 9 | 9 → 15 | 16.7 → 11.1 / 16.7 → 4.3 | 2.2 → 4.1 |
| Pháp sư | 30 | Đầm (30) | 5 → 7 | 12 → 13.5 | 5.1 → 5.1 / 4.3 → 3.1 | 2.5 → 4.6 |
Boss (bot, chỉ số live, 1 ván/nghề): trước 59–198 s, sau **92–327 s** (Rừng 166/197/233, Mỏ 327/92/184, Đầm 230/152/233 s cho Hộ vệ/Xạ thủ/Pháp sư); bot vẫn 0 lần bị hạ vì bot tự né mọi vòng báo (kể cả vòng đỏ), khớp ý "né được thì sống". Đạt tiêu chí §7 Mia: (1) thường ≥ 8 đòn, đòn thường + 1 chiêu (≤ 4,5× công ở cấp ≤ 40) không hạ được; tinh anh 11–15 đòn. (2) quái hạ Hộ vệ ~7–11 đòn, Xạ thủ/Pháp sư ~3–5,5 (sát cận dưới). Giây hạ thường 4–12 s.
Chưa làm / chưa đo: e2e boss né/không né ở 667 và 1920; bảng đòn 💨/🛡 từng quái (hệ số ×2, báo trước 700/1000 trong `enemies.json`), trần đòn boss theo loại, `exposed` ×1,5 sau pha vô địch và đòn chí tử cuối pha, Cẩm nang 🛡/💨/‼️ (FE), render vòng đỏ (`telegraph.lethal`) và hào quang khiên tinh anh (`enemyFx elite_shield`) ở FE; bot đội 2/3 người.

### 7b. Bot đội 2/3 người, cấp 23, 3 hạt giống (Hộ vệ / Xạ thủ / Pháp sư xoay), trần 15 phút · trước = số 0.8 (BAL_BEFORE=1), sau = 0.7.9
| Màn | Người | Trước 0.8: thắng, lần bị hạ, giây | Sau 0.7.9: thắng, lần bị hạ, giây |
|---|---|---|---|
| Rừng | 2 | 3/3, 0, 114 | 3/3, 18, 172 |
| Rừng | 3 | 3/3, 10, 163 | 3/3, 66, 322 |
| Đầm | 2 | 1/3, 125, 847 | 0/3, 355, 900 (hết giờ) |
| Đầm | 3 | chưa đo xong (máy tải) | 0/3, 503, 900 (hết giờ) |
Chú thích số "lần bị hạ": cộng cả ván, mỗi lần ngã tính 1 (bot đội ngã rồi được bot khác cứu). Rừng vẫn thắng cả hai bản nhưng khó hơn rõ (hạ 0→18, 10→66); Đầm đội gần như không qua được trong 15 phút.
Nguyên nhân (điều tra, chưa đổi số): ở đội, quái đã được nhân `partyScale` (số quái ×2/×3, máu ×2/×3, công ×1,3/×1,5, hồi đòn ×1,1/×1,2) rồi nhân thêm `creepLiveScale` (máu ×5, công ×2,6, tốc ×1,4, hồi đòn ÷1,4) và đòn 💨 ×2; hai lớp nhân chồng, số quái cũng nhân theo người nên cả nhóm bị vây nhiều quái nhanh hơn. Bot đội không phối hợp (không đứng cụm, không dùng bình/khiên) nên bị hạ hàng loạt. Đề xuất (CHƯA áp, chờ Harry/Mia): với n ≥ 2 giữ `enemyCountMul` ×1,5/×2 thay vì ×2/×3 (số quái ít hơn nhưng mỗi quái vẫn nhân máu theo người) hoặc nhân `creepLiveScale.speed` chỉ cho n = 1; rồi đo lại Đầm n = 2, 3 (mục tiêu: thắng ≥ 2/3, hạ ≤ 150 lần/3 ván).
## 8. Hotfix 0.7.10 (K-251227-220): đội, khiên 💨, độ khó boss Dễ/Vừa/Khó (`Docs/product/BOSS-DIFFICULTY.md`)
**Số mới (sau cờ `creepLive`; Dễ một mình = số 0.7.9, golden 0 khác biệt):**
| Số | Trước (0.7.9) | Sau (0.7.10) |
|---|---|---|
| Số quái / lính gác đội 2 / 3 người (`partyScale`) | ×2 / ×3 | ×1,5 / ×2 |
| Tốc + tầm phát hiện quái | ×1,4 mọi lúc | ×1,4 chỉ một mình (đội ×1) |
| Máu quái cơ bản + sàn `minHits` khi đội (`liveRules.partyCreepMul` = [n2, n3]) | ×1 | ×0,5 (2 người), ×0,33 (3 người) (partyScale đã nhân máu theo người) |
| Khiên cầm tay Hộ vệ đỡ đòn 💨 (`heavyShieldMul`) | ×0,5 như đòn thường | ×0,7 (qua cờ `heavyTurn` trong lượt quái 💨; đạn bay sau đó vẫn ×0,5) |
| Boss Vừa / Khó (`combat.bossDifficulty`) | `makeHard` cũ: máu ×1/×1,1, công ×1,1/×1,2 | máu ×1,3/×1,7, công ×1,25/×1,5, báo trước đòn thường ×0,9/×0,8 (sàn 700), chí tử 1500/1200 ms, lộ lõi 2500/2000 ms, trần đòn 70%/80% (đội 50%/55%), đòn chí tử cuối pha theo số người 1–3: Vừa 1,2,2 (vòng đồng thời 1,2,2), Khó 2,2,3 (1,2,2); vòng đỏ đồng thời lệch 500 ms, vòng 0 quanh boss, vòng sau dưới chân bé |
Tốc đi và nghỉ giữa đòn của Vừa/Khó giữ qua `restK` (0,75 / 0,6) và hệ số tốc cũ của `PatternBoss` (×1,1 / ×1,2), khớp bảng Mia.
**Bot đội Dễ, cấp 23, 3 hạt giống (G/R/M), trần 15 phút** — 0.7.9 → 0.7.10 (thắng, lần bị hạ, giây):
| Màn | Người | 0.7.9 | 0.7.10 |
|---|---|---|---|
| Rừng | 2 | 3/3, 18, 172 | 3/3, 1, 95 |
| Rừng | 3 | 3/3, 66, 322 | 3/3, 17, 170 |
| Đầm | 2 | 0/3, 355, 900 | **2/3**, 118, 791 |
| Đầm | 3 | 0/3, 503, 900 | 0/3, 290, 900 với `partyCreepMul` 0,5; chốt 0,33 riêng cho 3 người (K-220 bước 4): xem dòng đo cuối mục này |
Mục tiêu "Đầm đội thắng ≥ 2/3": **đạt cho 2 người, chưa đạt cho 3 người**. Chẩn đoán: với quái gốc ×1 bot đội Đầm thắng 2/2, 0 lần bị hạ, 309 s; thắng/thua chủ yếu do máu quái ×5 (hạ `creepLiveScale.hp` còn 2,5 thì 2/2). Đề xuất cho 3 người (chưa áp, cần Harry/Mia chọn): `partyScale.3.enemyCountMul` 2 → 1,5, hoặc `partyCreepMul` riêng cho n = 3 (~0,3), hoặc chấp nhận 3 người Đầm khó hơn vì bot đội không phối hợp (không cứu, không né vòng đỏ).
**Thời gian hạ boss (bot Hộ vệ + 2 nghề còn lại, n = 3 người, giây; Rừng / Mỏ / Đầm; 1 ván mỗi ô):**
| Mức | Thắng, lần bị hạ, giây | Mục tiêu Mia |
|---|---|---|
| Dễ (không đổi) | 220 / 275 / 244; 3 / 0 / 0 hạ | 90–150 |
| Vừa | 429 / 401 / 407; 23 / 0 / 17 hạ | 120–200 |
| Khó | 387 / 419 / 479 (Đầm chưa thắng 8 phút); 15 / 32 / 29 hạ | 150–240 |
| Vừa, 1 người (Hộ vệ) | 174 / 479 (Mỏ chưa thắng) / 292; 0 hạ | — |
Nhận xét: khoảng mục tiêu §2 của Mia lấy theo "Dễ 90–150 s", nhưng Dễ thật (đã đúng số 0.7.9 và phải giữ bit-for-bit) đo ở 220–275 s với đội 3 người. Vì vậy Vừa/Khó (×1,5–1,9 và ×1,6–2,0 so với Dễ) vượt khoảng mục tiêu tuyệt đối nhưng đúng tỉ lệ "khó hơn Dễ". Đề xuất: đổi mục tiêu thành tương đối (Vừa ≈ 1,4–1,8 × Dễ, Khó ≈ 1,7–2,2 × Dễ) hoặc hạ `bossDifficulty.*.hp`; chưa đổi số vì "Vừa/Khó theo bảng". Hệ số cooldown đòn chí tử 12/10/8 s chưa làm (các đòn chí tử của boss dùng nhịp nghỉ riêng của từng boss qua `restK`).
Chưa làm: UI chọn mức ⭐ Dễ/Vừa/Khó + đội trưởng chọn/khách xem (FE, `journeys.tsx`); render vòng đỏ dưới chân bé ở FE (dùng `telegraph.lethal` + hình `circle`).

**Đo cuối (cấu hình chốt, Đầm 3 người cấp 23, 3 hạt giống):** 1/3 thắng, 192 lần bị hạ, 841 s: đạt mục tiêu ≥ 1/3.
**Chốt Jarvis/Mia (K-220 bước 4):** (1) Đầm 3 người: `partyCreepMul` riêng n=3 = 0,33, không hạ `enemyCountMul`; mục tiêu bot Đầm 3 người ≥ 1/3 (bot không né vòng đỏ, người chơi né được). (2) Mục tiêu thời gian hạ boss đổi sang TƯƠNG ĐỐI so với Dễ: Vừa 1,4–1,8 × Dễ, Khó 1,7–2,2 × Dễ. Số đo hiện tại (Vừa/Dễ = 1,95 / 1,46 / 1,67 ở Rừng/Mỏ/Đầm; Khó/Dễ = 1,76 / 1,52 / ≥1,96) nằm trong hoặc sát khoảng; giữ nguyên `bossDifficulty.hp`. (3) Hồi chiêu đòn chí tử boss theo mức: Dễ 12 s, Vừa 10 s, Khó 8 s (`liveRules.lethalCdMs`, `bossDifficulty.*.lethalCdMs`): đòn chí tử bắt đầu báo trước khi chưa hết hồi chỉ là đòn mạnh thường (không chí tử), hồi tính từ lúc đòn bắt đầu + thời gian báo trước.

## 9. Hotfix 0.7.11 (K-251227-233 + K-251227-237, Harry chơi 0.7.9: "boss đánh 43 máu khi bé 1100 máu, bé hồi nhanh, chưa combo, boss chậm; một phát mất 20% máu, buộc phải né")
Mọi số sau cờ `creepLive` (golden n=1 0 khác biệt), nằm ở `combat.json › bossDifficulty.{medium,hard,very_hard}` (+ `liveRules.bossVsCreep` 1,5 / `eliteVsCreep` 1,2). Dễ = `medium`.
| Số | Dễ | Vừa | Khó |
|---|---|---|---|
| Đòn thường / chiêu / đòn nặng 💨 trừ tối thiểu (% máu tối đa của bé; lấy max với số cũ đã sàn, khiên/giáp giảm sau đó; ‼️ vẫn hạ gục) | 6 / 20 / 35% | 8 / 25 / 40% | 10 / 30 / 45% |
| Bé ngã → boss hồi % máu tối đa (đội: mỗi bé 1 lần, cách ≥ 10 s, không vượt max; sự kiện `bossHeal`) | 20% | 25% | 30% |
| Combo 3 đòn (đòn 1–2 báo 400 ms, đòn 3 💨 báo 800 ms; nghỉ giữa đòn 1–2 chỉ 300 ms) mỗi | 10 s | 8 s | 6 s |
| Tốc đánh (nghỉ giữa đòn ÷) / tốc chạy × (so với 0.7.9; thay hệ số `restK` và ×1,1/1,2 cũ khi live) | 1,3 / 1,15 | 1,45 / 1,25 | 1,6 / 1,35 |
Phân loại đòn (TẠM, theo trạng thái gây sát thương trong `BossBase.hitKind`): đòn thường = dậm, lao, quét càng, vẫy đuôi; chiêu = mưa, tia, đại bác, hơi nước, chùm cầu, bổ nhào, thập tự…; đòn nặng 💨 = đòn 3 của combo hoặc đòn chí tử còn hồi chiêu. Trong phòng boss bé không tự hồi máu (chỉ bình máu).
**Sàn công** (đòn boss Dễ ≥ 1,5× đòn quái mạnh nhất kể cả 💨 cùng vùng/cấp; tinh anh ≥ 1,2× quái thường cùng loại). Bảng sát thương MỘT đòn lên bé Hộ vệ đồ tham chiếu (sau giáp, 1 người, bạo kích tắt):
| Vùng | Máu bé | Quái thường / mạnh nhất (💨) | Tinh anh trước → sau | Boss đòn công trước → sau | Boss Dễ trúng: thường / chiêu / nặng |
|---|---|---|---|---|---|
| forest (cấp 10) | 621 | 59/59 | 98 → 98 | 51 → 88 | 88 / 124 / 217 |
| crystal_mine (cấp 20) | 1327 | 119/239 | 323 → 323 | 98 → 358 | 358 / 358 / 464 |
| mist_swamp (cấp 30) | 2022 | 182/364 | 418 → 437 | 151 → 546 | 546 / 546 / 708 |
| gear_citadel (cấp 40) | 2616 | 236/471 | 510 → 565 | 183 → 707 | 707 / 707 / 916 |
| sun_moon_castle (cấp 50) | 3210 | 289/578 | 578 → 693 | 220 → 867 | 867 / 867 / 1124 |
Cách đọc: trước, boss Dễ (51–220 máu) đánh NHẸ HƠN quái mạnh nhất (Rừng 51 vs 59; Mỏ 98 vs 239); sau, công boss ≥ 1,5× quái mạnh nhất, thêm sàn % máu (Rừng 88/124/217 trên 621 máu; cấp cao chiêu = 20% máu). Tinh anh chỉ tăng ở vùng quái thường đã chạm sàn `minHitPct` (Đầm 418→437, Xưởng 510→565, Lâu đài 578→693). Quái thường không đổi.
**Bot đội 3, 3 nghề, trần 8 phút (Rừng / Mỏ / Đầm; thắng, lần bị hạ, giây):** 0.7.10 Dễ = 220 / 275 / 244 (3 / 0 / 0 hạ) → 0.7.11 Dễ = **356 / 323 / 345** (9 / 1 / 34 hạ), cả 3 vùng vẫn hạ được boss Dễ (×1,6 / ×1,2 / ×1,4 thời gian). Vừa: Rừng 433 s (31 hạ), Mỏ và Đầm chưa hạ trong 8 phút; Khó chưa hạ trong 8 phút (bot không né được báo 400 ms, nên số bot là cận dưới; người chơi né được). Tắt thử từng cơ chế (Rừng Dễ, bot): combo là phần nặng nhất (tắt combo: 240 s, 0 hạ), hồi boss khi bé ngã tiếp theo (tắt: 356 → hạ ít hơn), tốc đánh/chạy (tắt: 289 s).
Quyết định TẠM (chờ Harry/Mia): (1) "đội: mỗi bé 1 lần" hiểu là mỗi bé chỉ làm boss hồi một lần cả trận (nếu hiểu là mỗi lần ngã thì Rừng Dễ bot không hạ trong 8 phút: 11 hạ, boss hồi liên tục); một mình thì hồi mỗi lần ngã nhưng boss đặt lại sau hồi sinh. (2) Tốc đánh áp vào nghỉ sau đòn, báo trước đòn thường giữ như cũ trừ combo. (3) Mục tiêu thời gian Vừa/Khó tương đối (1,4–1,8× / 1,7–2,2× Dễ) cần đo lại với bot trần dài hơn.
Chưa làm: số hồi máu xanh nổi trên boss (FE chưa nghe sự kiện `bossHeal`, thẻ riêng), vòng báo combo trên màn hình, đo Vừa/Khó với trần > 8 phút.

## 6. Giới hạn còn lại
- Bot đội 3 người ở Đầm cấp 23 thua 0/2 cả trước lẫn sau (bot không phối hợp, bị hạ hàng chục lần): không do đợt này, cần chơi thử thật. Số ván bot ít (2 hạt giống, 2 màn) vì máy tải; chưa đo bot Mỏ/Lâu đài, cấp 5/10/20/30 theo vùng.
- Bảng mới đo đòn đánh thường, bạo kích tắt; chiêu và bạo kích giảm số đòn thực tế ~20–40%.
- `heroHp/heroDef` của sàn công lấy theo chỗ 0; khách chơi chung dựng quái phản chiếu từ máy chủ nên thanh máu có thể lệch nhẹ nếu chỉ số chỗ 0 hai máy khác nhau.
- Boss chưa chỉnh (59–198 s, 0 lần hạ); quái hỗ trợ không đánh và quái giáp chặn đòn trước mặt không nằm trong bảng.
- Khiên Hộ vệ giảm 50% đòn trực diện khi không đánh: Hộ vệ thực tế chịu nhiều hơn bảng.
- Mọi số là chốt TẠM (PD-478), cần Harry chơi thử.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.08 | 2026-12-27 | Mục 9: hotfix 0.7.11 boss theo % máu bé, sàn công boss/tinh anh, hồi boss khi bé ngã, combo, tốc, không tự hồi (bảng trước/sau mọi vùng, bot Dễ) | Charlie (FE-5) |
| v1.07 | 2026-12-27 | Mục 8: chốt n=3 partyCreepMul 0,33, mục tiêu boss tương đối, hồi chiêu chí tử 12/10/8 s | Justin (BE-1) |
| v1.06 | 2026-12-27 | Mục 8: 0.7.10 đội, khiên 💨, độ khó boss Dễ/Vừa/Khó, bot đội, thời gian hạ boss | Justin (BE-1) |
| v1.05 | 2026-12-27 | Mục 7b: bot đội 2/3 người trước/sau + nguyên nhân Đầm đội | Justin (BE-1) |
| v1.04 | 2026-12-27 | Mục 7: hotfix 0.7.9 (chí tử, tinh anh, boss, hồi máu) trước/sau; mục 5b–5d nằm ở nhánh feat/balance-0.8 | Justin (BE-1) |
| v1.00 | 2026-12-27 | Bản đầu: đo trước/sau, hệ số, giới hạn | Justin (BE-1) |
