# Đề xuất bộ trang bị theo màu + mốc 2/4/6/8/10/12 (IN-45)
Phiên bản: v1.00 · 2026-12-27 · (PO) Mia · thẻ K-251227-136 · trạng thái: đề xuất chờ Harry duyệt

Lời Harry 27/12: "Hiện chưa có bộ kết hợp giữa số lượng item như ở bộ tím và bộ cam nó sẽ khác gì nhau. Cần phân loại ra các bộ: bộ tím, bộ cam, bộ xanh và các hiệu ứng khác nhau, và nâng số lượng món đồ lên 8, 10, 12 item, không chỉ ở 2/4/6."

Nguồn (code feat/0.4.3 HEAD, đọc 27/12): `src/content/data/sets.json`, `rarities.json`, `itemization.json`, `slots.json`, `items.json`, `loot.json`, `src/domain/items/equipment.ts` (dòng 110–130), `src/domain/character/power.ts`, `src/game/view/setAura.ts`, `src/ui/paperDoll.tsx`, `Docs/balance/BALANCE.md` §7. Không sửa code/dữ liệu; mọi số "Chiến lực" là mô hình (xem §2.4), không phải số đo.

## 0. Tóm tắt một dòng
Màu bộ = độ hiếm cố định của bộ (Tốt = xanh, Hiếm = tím, Huyền thoại = cam, đúng màu trong `rarities.json`). Mỗi màu một bảng mốc 2/4/6/8/10/12 riêng (xanh nhẹ, tím mạnh hơn, cam mạnh nhất). Mốc 8 chỉ cần bật ô Nhẫn vào bộ (0 ô mới); 10/12 cần 4 ô mới. Làm 2 pha: pha 1 (màu + mốc đến 8) rẻ, pha 2 (ô mới, mốc 10/12).

## 1. Phân loại bộ theo màu
Hiện trạng: độ hiếm của món bộ là ngẫu nhiên theo từng món (hệ số bộ = trung bình độ hiếm, ×1,0–1,4), nên "bộ tím" và "bộ cam" chưa tồn tại; cùng 6 món nhưng khác màu chỉ khác hệ số. Đo bằng mô hình (§2.4), tổng bonus 6 món hiện nay lệch rất xa nhau: Lữ Khách/Tinh Tú ≈ +0,1–0,4% Chiến lực (gần như chỉ có hiệu ứng đặc biệt), Giáp Bánh Răng +15,6%, Nhật Nguyệt +22,6%.

Đề xuất: **màu thuộc về bộ** (thêm trường màu vào dữ liệu bộ), món của bộ luôn rơi/chế ở đúng độ hiếm đó; hệ số `setRarityScale` [1,0–1,4] hiện có tự cho 1,1 (Tốt) / 1,2 (Hiếm) / 1,3 (Huyền thoại) vì độ hiếm trung bình cố định, không cần cơ chế mới.

| Màu | Độ hiếm món | Bộ (8 bộ hiện có, không thêm bộ) | Cấp rơi | Nguồn rơi |
|---|---|---|---|---|
| Xanh (Tốt, #2DE2FF) | uncommon | Hộ Giáp Rêu Sáng `forest_moss`, Giáp Khoan Pha Lê `mine_crystal` | 1–20 | quái, rương, boss vùng, xưởng |
| Tím (Hiếm, #B266FF) | rare | 3 bộ nghề: Vệ Binh Bình Minh `dawn_guard`, Lữ Khách Gió `wind_traveler`, Tinh Tú `starlight`; + Giáp Lọc Sương `swamp_mist` | bộ nghề 5–50 (giữ), Đầm 21–30 | quái tinh nhuệ, rương, boss, xưởng |
| Cam (Huyền thoại, #FF9F1A) | legendary | Giáp Bánh Răng `citadel_gear`, Giáp Nhật Nguyệt `castle_sunmoon` | 31–50 | chỉ boss vùng, rương kho báu, xưởng (không rơi từ quái thường) |

Lý do: bộ vùng thấp = xanh vì người chơi mới; 3 bộ nghề giữ tím vì có hiệu ứng đặc biệt riêng và là bộ "gắn nghề"; hai vùng cuối = cam vì ở đó có boss/kho báu. Màu Thần thoại (trắng) không phải màu bộ: món bộ Thần thoại cũ (nếu có trong bản lưu) vẫn mặc được, tính theo màu của bộ.
Món cũ trong bản lưu giữ độ hiếm của chính nó (chỉ số món không đổi); chỉ bonus bộ đọc màu từ bộ, nên không cần chuyển đổi dữ liệu người chơi.

## 2. Mốc 2/4/6/8/10/12 và bảng số
### 2.1 Quy tắc
- Mốc đếm theo ô như hiện nay (mỗi ô một lần, `equipment.ts`). Mốc cộng dồn (4 món = bonus mốc 2 + mốc 4...).
- Bonus bộ = giá trị bảng × hệ số màu (1,1 / 1,2 / 1,3, công thức hiện có dòng 110–113).
- Mọi bộ cùng màu dùng cùng bảng chỉ số (bản sắc riêng nằm ở hiệu ứng đặc biệt có sẵn của 3 bộ nghề ở mốc 6, và ở tên/hình; không thêm hiệu ứng mới ngoài danh sách có sẵn: 3 hiệu ứng `periodic_shield`/`pierce`/`bonus_spell` và các chỉ số phụ `cdr`, `skillCost`, `manaRegen` đã có trần trong `combat.json` → `gear`).
- Ghi chú: bảng thay thế 2/4/6 hiện có của các bộ, để ba màu thật sự khác nhau và hết lệch.

### 2.2 Bảng bonus mỗi mốc (giá trị gốc, trước hệ số màu; % cộng vào chỉ số cuối như `finalStats`)
| Mốc | Xanh (×1,1) | Tím (×1,2) | Cam (×1,3) |
|---|---|---|---|
| 2 | HP +8% | HP +8%, Phòng thủ +3% | Tấn công +3%, Phòng thủ +3%, HP +3% |
| 4 | Phòng thủ +4% | Tấn công +3%, Phòng thủ +3%, HP +2% | Tấn công +4%, Phòng thủ +3%, HP +3%; Giảm hồi chiêu −4% |
| 6 | Tấn công +4%, Mana +5% | Tấn công +4%, Phòng thủ +2%, HP +2%; bộ nghề: hiệu ứng riêng có sẵn (khiên / xuyên / phép hỗ trợ); Giảm hồi chiêu −3% | Tấn công +5%, Phòng thủ +3%, HP +4% |
| 8 | HP +6%, Phòng thủ +2% | Tấn công +3%, Phòng thủ +3%, HP +2%, Mana +5% | Tấn công +4%, Phòng thủ +4%, HP +6%; Giảm hồi chiêu −6% |
| 10 | Tấn công +3%, HP +4% | Tấn công +3%, Phòng thủ +2%, HP +4%, Tốc độ +2%; Giảm hồi chiêu −4% | Tấn công +5%, Phòng thủ +3%, HP +5% |
| 12 | Tấn công +2%, Phòng thủ +2%, HP +2% | Tấn công +4%, Phòng thủ +3%, HP +5%, Tốc độ +2%; Giảm chi phí chiêu −6% | Tấn công +6%, Phòng thủ +5%, HP +6%, Mana +5%; Giảm chi phí chiêu −10%, Hồi mana +1,0/giây |

Khác biệt nhìn thấy theo màu: xanh = chỉ số thuần, không hiệu ứng; tím = thêm Giảm hồi chiêu / Giảm chi phí chiêu ở mốc 6, 10, 12 (+ hiệu ứng nghề ở mốc 6); cam = thêm Giảm hồi chiêu ở mốc 4, 8 và gói cuối mốc 12. Tổng hiệu ứng phụ cam ở 12 món: hồi chiêu −10%, chi phí chiêu −10%, hồi mana +1/giây, đều dưới trần (hồi chiêu ≤40%, chi phí ≤50%, hồi mana ≤+6/giây).

### 2.3 Điểm Chiến lực cộng thêm (tổng cộng dồn, % so với Chiến lực nền cùng cấp, sau hệ số màu)
| Mốc | 2 | 4 | 6 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|
| Xanh | +1,5% | +3,2% | +5,1% | +7,1% | +9,2% | +11,3% |
| Tím | +3,0% | +6,2% | +9,5% | +12,9% | +16,1% | +20,5% |
| Cam | +3,7% | +8,0% | +13,0% | +18,4% | +23,6% | +30,8% |

Chưa tính hiệu ứng phụ (hồi chiêu, chi phí chiêu, hồi mana, 3 hiệu ứng nghề) vì không vào công thức Chiến lực; phần này là "thêm" cho tím/cam, cần playtest (bot đánh boss không dùng chiêu, như BALANCE.md §9).

### 2.4 Cách tính và điểm tựa cấp 10 / 30 / 50
- Công thức `power.ts` (classKit tắt): `HP/10 + Mana/10 + 2·Tấn công + 2·Phòng thủ + Tốc độ/10`. Bonus % nhân vào (gốc + cộng phẳng) như `finalStats` (`stats.ts` dòng 28–45).
- Chỉ số nền mẫu: Hộ vệ, mặc đủ 7 món bộ + vũ khí cùng màu, độ hiếm theo `statMultiplier` (1,15 / 1,35 / 1,6), chỉ số ô từ `itemization.json` (`base + perLevel×(cấp−1)`), bỏ phụ tố và biến thiên; tốc độ 200.

| Mốc cấp (màu tương ứng) | Chiến lực nền Hộ vệ | Xạ thủ | Pháp sư |
|---|---|---|---|
| Cấp 10 (xanh) | 287 | 281 | 276 |
| Cấp 30 (tím) | 729 | 717 | 704 |
| Cấp 50 (cam) | 1267 | 1249 | 1228 |

- Quy đổi (Hộ vệ cấp 50; gần như không đổi theo cấp và nghề, ±0,1): +1% HP = +0,17% Chiến lực; +1% Tấn công = +0,41%; +1% Phòng thủ = +0,37%; +1% Mana = +0,03%; +1% Tốc độ = +0,016%. Dùng để kiểm bảng §2.2 → §2.3 (ví dụ tím mốc 2: (8×0,174 + 3×0,37) × 1,2 = 3,0%).
- Ví dụ số tuyệt đối ở mốc 12: cam cấp 50 Hộ vệ ≈ 1267 × 1,308 ≈ 1657; tím cấp 30 ≈ 729 × 1,205 ≈ 878; xanh cấp 10 ≈ 287 × 1,113 ≈ 319. Ở cấp 50 chênh tím/cam cùng 12 món ≈ 1267×(1,308−1,205) ≈ 130 điểm.
- Đối chiếu hiện trạng, 6 món (mô hình cùng công thức): Rêu +8,2%, Pha Lê +10,7%, Lọc Sương +6,1%, Bánh Răng +15,6%, Nhật Nguyệt +22,6%, 3 bộ nghề +0,1% đến +7% (chưa tính hiệu ứng riêng). Bảng mới ở mốc 6: xanh +5,1%, tím +9,5%, cam +13,0%: tăng thứ tự, không còn bộ tím yếu hơn bộ xanh.
- **Giả định/độ tin cậy trung bình**: mô hình bỏ phụ tố, bỏ biến thiên, một món vũ khí mẫu; cam +30,8% là trần ước tính, cần `balance.test.ts` (boss vẫn 1,3–4,0 phút, 0 lần bị hạ) và playtest trước khi chốt; nếu boss quá dễ ở cam thì hạ cam mốc 10/12 trước (đã tách bảng nên chỉnh 1 chỗ).

## 3. Ô đồ mới để có mốc 10 và 12
Hiện: 7 ô trong bộ (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền); có sẵn ô Nhẫn (`ring`) nhưng `inSet=false`; khiên chỉ Vệ Binh; vũ khí không vào bộ. Búp bê giấy 10 ô (5 trái, 5 phải).

| Mốc | Cần | Cách tối thiểu | Ô mới? |
|---|---|---|---|
| 8 | 8 ô | Bật `ring.inSet = true`, thêm mẫu món `set_<bộ>_ring` (8 mẫu). Vệ Binh vốn 8 ô có khiên: giữ, không đổi mốc | không (0 SlotId mới) |
| 10 | +2 ô | Nhẫn 2 (`ring2`, dùng chung mẫu nhẫn), Bông tai (`earring`) | 2 SlotId |
| 12 | +2 ô | Áo choàng (`cloak`), Giáp vai (`shoulder`) | 2 SlotId |

Tổng 4 ô mới + bật Nhẫn; 32 mẫu món bộ mới (8 bộ × nhẫn/bông tai/áo choàng/giáp vai; nhẫn 2 dùng lại mẫu nhẫn, nhưng cần 2 món nhẫn thật để đủ mốc). Khiên và vũ khí không vào mốc (giữ như BALANCE.md §7); Vệ Binh có thêm khiên thì tối đa 13 ô: tính mốc 12 là mốc trần, khiên chỉ giúp thay thế một ô khi thiếu.

Ảnh hưởng (chỉ nêu, Dev/Designer xác nhận):
- **Dữ liệu**: `SlotId` (schemas.ts) +4 giá trị; `slots.json`, `itemization.json` (`slotStats`, `slotAffixPool`, `slotFactor` giá) +4 ô; `items.json` +32 mẫu; `equipment` là partialRecord nên bản lưu cũ đọc được, ô mới trống.
- **Balo búp bê giấy** (`paperDoll.tsx`, DES-BAG-01): từ 10 lên 14 ô (7 trái + 7 phải); công thức khoảng cách `gap=(H−16−5S)/4` đổi sang 7 ô/bên, ô ≥44 px ở 667×375 và 932×430 phải không cuộn dọc: cần Dom (Designer) dựng lại khung + kiểm. Phương án dự phòng nếu chật: hàng "ô phụ" nằm ngang dưới hình nhân vật.
- **Rơi đồ và tự mặc** (`loot`, `autoequip.ts`): thêm ô vào bảng ô rơi/phụ tố; tự mặc xét ô mới; nhẫn 2 nhận món `ring` còn trống ô.
- **Hiển thị bộ**: `SetBenefits`, cảnh báo bộ (`setWarning`), hào quang `setAura.ts` (chỉ 2/4/6 → thêm mốc 8/10/12; tối thiểu giữ hào quang 6 cho ≥6; màu hào quang theo màu bộ là tuỳ chọn Designer, không bắt buộc).
- **Giá**: `slotFactor` +4 ô; `setMultiplier` giữ 1,15.

### Golden (n=1 không được đổi)
- Phần đổi nằm ở dữ liệu bộ + nhánh mốc trong `equipmentBonuses`. Giữ n=1 giống từng bit bằng cách giống CLASS-SKILL: bảng mới nằm ở tệp riêng `setTiers.json`, chỉ đọc khi hằng `SET_TIER_LIVE = true` đặt ở đúng một nơi như `CLASS_KIT_LIVE` (app thật bật; bot, golden, balance.test không bật). Tắt cờ = đúng công thức và `sets.json` cũ.
- Không thêm RNG; không đổi thứ tự sinh số ngẫu nhiên; golden Rừng/Làng/lõi và 18 kịch bản M4 không tạo lại. Dev chạy `src/sim/golden` nguyên trạng (0 diff) và `heroGear.test` + `balance.test` bản cờ tắt làm cổng.
- Ô mới chỉ ở lớp domain/UI/loot; sim chỉ nhận chỉ số cuối nên không chạm. Món bộ forced màu: thay vào bảng rơi của app, không đụng `src/sim`.
- Dự phòng: nếu Dev thấy `src/domain/testing/heroes.ts` (người chơi tham chiếu) đọc `sets.json` trực tiếp thì cũng đứng sau cờ.

## 4. Phương án
### 4.1 Mặc định (2 pha, đủ 2/4/6/8/10/12 cho cả 3 màu)
- Pha 1: gắn màu vào 8 bộ; bảng mốc 2/4/6/8 mỗi màu; bật Nhẫn vào bộ; 8 mẫu `set_<bộ>_ring`; món bộ rơi đúng màu; UI SetBenefits + cảnh báo.
- Pha 2: 4 ô mới (ring2, earring, cloak, shoulder); 32 mẫu món mới (nhẫn đã ở pha 1; pha 2 thêm bông tai/áo choàng/giáp vai = 24 mẫu); búp bê 14 ô; mốc 10/12; hào quang theo mốc.
- Tạm ghi giả định: bộ nghề giữ tím, cam chỉ rơi từ boss/kho báu/xưởng, bonus tắt qua cờ `SET_TIER_LIVE`.

### 4.2 Rẻ hơn: chỉ pha 1 (mốc đến 8, 0 ô mới)
Ba màu đủ khác nhau (xanh/tím/cam) với mốc 2/4/6/8; mốc 10/12 để đợt sau khi có ô mới. Chạm tối thiểu: không đổi `SlotId`, không đổi búp bê giấy; chỉ dữ liệu + 1 nhánh trong `equipmentBonuses` + SetBenefits. Mất: chưa đáp ứng "10, 12 item".
Phương án phụ nếu Harry muốn đủ 12 nhưng chỉ cho cam: làm pha 2 chỉ cho 2 bộ cam (16 mẫu); ô mới vẫn đủ 4 nên tiết kiệm chỉ phần mẫu món (~25% pha 2), không khuyến nghị.

### 4.3 Ước tính khối lượng (người-ngày, giả định)
| Vai | Pha 1 (= phương án rẻ) | Pha 2 | Mặc định (1+2) |
|---|---|---|---|
| Dev BE | 2,5 (nhánh mốc + `setTiers.json` + cờ + màu cố định rơi/xưởng + test) | 3 (4 SlotId, loot, autoequip, giá, di trú trống) | 5,5 |
| Dev FE | 1 (SetBenefits + cảnh báo + hào quang theo màu) | 3 (búp bê 14 ô, lọc Balo, aura 8–12) | 4 |
| Designer (Dom) | 0,5 (màu chip bộ) | 2 (khung 14 ô ở 2 cỡ điện thoại, icon 4 ô, 32 icon món theo ô) | 2,5 |
| QC | 2 (TC mốc × 3 màu, cân bằng) | 3 (TC ô mới, rơi, tự mặc, bản lưu cũ) | 5 |
| PO/BA | 1 (US + AC) | 1 | 2 |
Tổng mặc định ≈ 19 người-ngày (pha 1 = 7, pha 2 = 12); rẻ = 7.

### 4.4 Rủi ro
1. Cam +30,8% có thể làm boss quá dễ: kiểm `balance.test`, chỉnh tách bảng; hạ mốc 10/12 trước.
2. Bộ nghề đổi từ ngẫu nhiên sang tím cố định: người đang mặc bộ nghề Thường/Tốt tăng bonus; Thường trước đây ×1,0 nay ×1,2.
3. Búp bê 14 ô chật ở 667×375 (ô ≥44 px, không cuộn): rủi ro UI cao nhất; có phương án hàng ô phụ.
4. Cam chỉ từ boss/kho báu nên khó gom đủ 12 món: kỳ vọng thấp ở pha 1; cần số lần rơi mục tiêu (xem câu hỏi 2).
5. Golden: cờ `SET_TIER_LIVE` phải thật sự tắt ở bot/golden (soát Ben).
6. Nhẫn đang là ô tự do: bật vào bộ làm nhẫn cũ (không bộ) mất bonus; không mất chỉ số món.

## 5. Câu hỏi cho Harry
Không có câu hỏi chặn: mọi điểm mở đã thành giả định TẠM ở §4.1. Hai điểm Harry nên xem khi duyệt sản phẩm:
1. Phân loại bộ §1 (3 bộ nghề + Lọc Sương = tím; Bánh Răng + Nhật Nguyệt = cam; Rêu + Pha Lê = xanh). Cần anh trả lời: đồng ý hay đổi bộ nào sang màu khác; mặc định nếu không trả lời = giữ như bảng.
2. Mức mạnh cam (§2.3, +30,8% ở 12 món). Cần anh trả lời: thấy mạnh quá/vừa; mặc định = giữ rồi đo `balance.test`/playtest và hạ nếu boss dễ.

## Lịch sử
- v1.00 · 2026-12-27 · bản đầu: phân màu 8 bộ, bảng mốc 2/4/6/8/10/12 ba màu, ô mới, 2 phương án, khối lượng · (PO) Mia · thẻ K-251227-136
