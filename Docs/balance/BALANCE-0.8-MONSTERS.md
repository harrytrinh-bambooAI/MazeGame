# BALANCE-0.8 · Cân bằng quái (một mình + đội) · K-251227-190
Phiên bản: v1.03 · 2026-12-27 · Justin (BE-1)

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

## 5b. Đợt 1 (v1.01) · bot Hộ vệ solo, mọi vùng có quái (K-251227-204)
Đồ tham chiếu đúng cấp cuối vùng, Hộ vệ, 3 hạt giống (Mỏ/Rừng) hoặc 2; lệnh: `BAL_MONSTERS=1 BAL_SPEC=<vùng>:<cấp>:1 BAL_CLS=guardian BAL_SEEDS=2 [BAL_MIN=15] [BAL_BEFORE=1] BAL_OUT=/tmp/x.json npx vitest run src/sim/balanceMonsters` (chạy 1 vùng/lần). Trần ván 15 phút (đợt trước 6 phút nên Đầm/Thành Cổ/Lâu Đài "thua 0" chỉ vì chưa kịp tới lối thoát).
| Vùng (cấp) | Trước (thắng/ván, lần bị hạ, giây) 6 phút | Sau 6 phút | Sau, trần 15 phút |
|---|---|---|---|
| Rừng 10 | 3/3, 0, 110 | 3/3, 0, 110 | (không cần) |
| Mỏ 20 | 3/3, 1, 250 | 3/3, 2, 257 | (không cần) |
| Đầm 30 | 0/3 hết giờ, 2 | 0/3 hết giờ, 2 | 2/2, 1, 414 |
| Thành Cổ 40 | 0/3 hết giờ, 1 | 0/3 hết giờ, 1 | 2/2, 0, 460 |
| Lâu Đài 50 | 0/3 hết giờ, 8 | 0/3 hết giờ, 9 | 1/2, 12, 892 |
Nhận xét: quái cùng cấp vùng không đổi nhiều trước/sau (sàn chỉ tác động quái thấp cấp). Hộ vệ bot qua Rừng/Mỏ/Đầm/Thành Cổ gần như không bị hạ (0–2 lần/3 ván): quái cùng cấp vẫn dễ với bot Hộ vệ; Lâu Đài thật sự khó (12 lần bị hạ/2 ván, 1/2 thắng). Chưa đổi số `combat.json`; đề xuất chờ đợt 2 (3 nghề) rồi mới xét tăng `atk` cho vùng 1–4 nếu Xạ thủ/Pháp sư cũng gần như không bị hạ.

## 5c. Đợt 2 (v1.02) · bot 3 nghề solo theo mốc cấp (K-251227-204)
3 hạt giống = Hộ vệ / Xạ thủ / Pháp sư, trần 15 phút, số SAU (cờ live hiện hành).
| Màn (cấp) | Thắng | Lần bị hạ (cả 3 ván) | Giây TB |
|---|---|---|---|
| Rừng 5 | 3/3 | 1 | 102 |
| Rừng 10 | 3/3 | 1 | 111 |
| Mỏ 20 | 3/3 | 6 | 284 |
| Đầm 30 | 2/3 | 29 | 581 |
Nhận xét: Rừng gần như không bị hạ (bot sống), Đầm 30 bị hạ nhiều (chủ yếu nghề đánh xa/phép). Không đổi số. Đợt 3 (đội, điều tra Đầm đội 3) DỪNG theo lệnh Harry/Jarvis (K-204 đóng với phạm vi đo thực tế: đợt 1 + 2); Harry thực ra muốn tăng sức boss, chuyển sang K-213/K-214.

## 5d. Hồi máu người chơi (trước) · chuẩn bị K-214 (đọc code 2026-12-27, chưa đổi số)
| Nguồn hồi / giảm sát thương | Số hiện tại | Nơi |
|---|---|---|
| Hồi máu nền (cờ classKit) | Hộ vệ **1% máu tối đa/giây**, mọi lúc (trong và ngoài trận, không cần hết đánh nhau); Pháp sư/Xạ thủ 0 | `classKit.json › classes[].hpRegenPct`; `world.ts` ~dòng 809 |
| Bình hồi phục | +35% máu tối đa mỗi bình | `consumables.json › hp_potion` |
| Khiên bong bóng (bình) | hấp thụ 30% máu tối đa, 15 s | `consumables.json › bubble_shield` |
| Chiêu hồi máu (`healPct` trên chiêu/đạn/vùng, vd Ấn Hồi) | hồi % máu tối đa mỗi lần trúng, khóa 1 giây giữa hai lần | `world.ts skillHeal` |
| Chiêu hỗ trợ đội (`healTeamPct`) | 4–15% máu tối đa tuỳ chiêu | `classKit.json` |
| Khiên định kỳ bộ Vệ Binh 6 món | hút ≤ shieldPct (kẹp ≤ 50%) máu tối đa, 5 s, hồi lại theo cdr | `combat.json › gear.shieldMs`, `hero.gearShieldPct` |
| Khiên cầm tay Hộ vệ | khi không đang đánh + đòn trực diện: sát thương ×0,5 | `combat.json › shieldBlock` |
| Bất tử sau trúng đòn | 1000 ms (iframes) | `combat.json › hero.iframesMs` |
| Giáp | `mitigate = atk × 50 / (50 + def)` (giáp đồ tham chiếu Lv23 ≈ 200 → mỗi đòn còn ~20%) | `stats.ts` |
| Đội: hồi người ngã | 40% khi cứu, 50% khi tự dậy | `partyScale.reviveHpPct / riseHpPct` |
Hệ quả đo được: Hộ vệ hồi ~1% máu/s nên 100 s đầy máu, không cần bình; cộng khiên ×0,5 và giáp nên đòn thường của quái gần như vô hại (bảng §4: chịu 12–17 đòn). Không có "đòn chí tử" nào bỏ qua giáp/khiên.

Báo trước đòn boss (vòng cam): `base.ts warn(world, shape, ms)` phát hình báo (lane/ring/…); thời gian báo của chiêu nặng tối thiểu **1000 ms** (`Math.max(T, 1000)` ở Cua, Rồng; quái thường 600–1000 ms, `enemies.json`). Trần một đòn boss: `BOSS_MAX_HIT_PCT = 0,5` máu tối đa (vùng có `bossHitCap`: Đầm, Thành Cổ, Lâu Đài); đội ≥2: `partyScale.maxHitPct = 0,4`. Nghĩa là hiện **chưa có đòn nào chí tử**: mọi đòn boss đã bị chặn ≤ 50% máu và giáp/khiên giảm tiếp; để có "né hoặc chết" cần thêm cờ đòn chí tử bỏ qua `bossHitCap`, giáp, khiên (K-214, chờ MONSTER-MECHANICS.md của Mia).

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
| v1.03 | 2026-12-27 | Mục 5d: hồi máu người chơi và báo trước đòn boss (số hiện tại) | Justin (BE-1) |
| v1.02 | 2026-12-27 | Đợt 2: bot 3 nghề × Rừng 5/10, Mỏ 20, Đầm 30 | Justin (BE-1) |
| v1.01 | 2026-12-27 | Đợt 1: bot Hộ vệ solo mọi vùng, trần 15 phút | Justin (BE-1) |
| v1.00 | 2026-12-27 | Bản đầu: đo trước/sau, hệ số, giới hạn | Justin (BE-1) |
