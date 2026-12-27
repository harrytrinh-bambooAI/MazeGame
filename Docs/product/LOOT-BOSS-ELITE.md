# Đồ rơi từ quái tinh anh và boss vùng: hiện trạng, bảng mới, luật bảo đảm Huyền thoại (LOOT-BOSS-ELITE)
Phiên bản: v1.00 · 2026-12-28 · (PO) Mia · thẻ K-251228-248 (High, sprint REL-0.8.1) · trạng thái: đặc tả chốt TẠM (Jarvis + PO tự quyết theo lời Harry 28/12), giao Dev BE (Justin) nối JSON sau cờ `lootLive`

Lời Harry 28/12: đồ rơi khi đánh quái tinh anh và boss vùng quá hẹp, quá ít; quy định rõ tỷ lệ Thường / Tốt / Tím (Hiếm) / Huyền thoại; game trẻ em nên cao hơn một chút; thêm luật BẢO ĐẢM: sau 3–5 lần hạ boss vùng chắc chắn rơi 1 món Huyền thoại hợp nghề + vũ khí, đếm theo từng nhân vật, rơi tự nhiên thì đặt lại.

Nguồn (đọc 28/12, nhánh feat/0.4.3 @ 89fa985b): `src/content/data/loot.json`, `rarities.json`, `src/domain/loot/loot.ts` (`rollLoot`), `src/domain/commands/rewardCommands.ts` (nhánh `boss`, `elite`), `src/domain/items/items.ts` (`sellPrice`), `Docs/product/BOSS-DIFFICULTY.md` v1.00 (Dễ/Vừa/Khó = `medium`/`hard`/`very_hard`). Số mô phỏng: gọi thẳng `rollLoot` / `rollEquipment` / `rollRarity` thật, Rng có hạt giống, 3000 lần mỗi ô (script tạm, đã xóa, không vào repo). Ghi chú gọi tên: id `rare` hiển thị "Hiếm", màu tím = "Tím" của Harry; "Huyền thoại" = `legendary` (cam); `mythic` "Thần thoại" (trắng, rất hiếm) gộp chung nhóm Huyền thoại trong luật này (tính là Huyền thoại cho bộ đếm).

## 1. Hiện trạng (có số đo)
Có 5 boss vùng (Gấu Rêu, Cua Xe Khoan, Nấm Khổng Lồ, Hiệp Sĩ Cơ Khí, Rồng; làng không có boss, thẻ ghi 6 là nhầm) và quái tinh anh: Golem Thạch Anh Tím (Mỏ) + quái tinh anh do nhiệm vụ "Săn thủ lĩnh" đặt.
| Nguồn | Số món trang bị/lần | Thường / Tốt / Tím / Huyền thoại (+Thần thoại) | Có ≥ 1 món Tím+/lần | Có ≥ 1 Huyền thoại+/lần | Vàng bán đồ/lần (L5 → L45) |
|---|---|---|---|---|---|
| Tinh anh | 0,60 (40% tay trắng) | 45 / 35 / 17 / 2,6 (+0,3) | 12% | 1,7% (≈ 1 món / 60 con) | 37 → 246 |
| Boss (mọi mức, mọi lần) | 1,25 (1 chắc + 25% thêm) | 0 / 46 / 39 / 14 (+1) | 60% | 18% | 160 → 1098 |
| Quái thường (để so, KHÔNG đổi) | 0,19 | 73 / 20 / 7 / 0,3 | 1,4% | 0,1% | 18 (L15) |
Phát hiện: (a) boss lần đầu và đánh lại giống hệt nhau; (b) mức Dễ/Vừa/Khó chỉ đổi EXP/vàng (`rewardMul`/`goldMul`), KHÔNG đổi đồ rơi; (c) 40% lần boss không có món Tím nào dù là lần đầu; (d) tinh anh hạ 5 con mới có ~1 món Tím+, Huyền thoại gần như không thấy. Không có luật bảo đảm. Ngoài trang bị boss còn rơi bảo đảm 2–3 mảnh + 1 huy hiệu, lõi 25%, 35% món số 1 thay bằng món bộ vùng (giữ độ hiếm): GIỮ NGUYÊN.

## 2. Đề xuất bảng mới (đặt sau cờ `lootLive`; tắt = chạy y như cũ, golden n=1 không đổi)
Mức ⭐: Dễ = `medium`, Vừa = `hard`, Khó = `very_hard` (Khó thưởng nhiều hơn). "Lần đầu" = nhân vật chưa có cờ `boss:<id>` lúc nhận thưởng; "đánh lại" = đã có. Món số 1 của boss luôn hợp nghề (như cũ). Mọi tỷ lệ cộng 100.
### 2.1 Số món
| Nguồn | Dễ | Vừa | Khó |
|---|---|---|---|
| Tinh anh | 1 chắc + 30% thêm (tối đa 2; TB 1,30) | 1 + 40% (TB 1,40) | 1 + 50% (TB 1,50) |
| Boss lần đầu | 2 chắc + 50% món 3 (TB 2,50) | 2 + 60% (TB 2,60) | 2 + 75% (TB 2,75) |
| Boss đánh lại | 1 chắc + 50% thêm (TB 1,50) | 1 + 60% (TB 1,60) | 1 + 70% (TB 1,70) |
### 2.2 Tỷ lệ độ hiếm mỗi món (Thường / Tốt / Tím / Huyền thoại / Thần thoại)
| Nguồn | Dễ | Vừa | Khó |
|---|---|---|---|
| Tinh anh (mọi món) | 35 / 40 / 22 / 2,8 / 0,2 | 25 / 40 / 30 / 4,8 / 0,2 | 15 / 40 / 38 / 6,8 / 0,2 |
| Boss lần đầu, món 1 (chắc ≥ Tím) | 0 / 0 / 86 / 12 / 2 | 0 / 0 / 78 / 20 / 2 | 0 / 0 / 70 / 28 / 2 |
| Boss lần đầu món 2–3, và đánh lại (mọi món) | 0 / 45 / 45 / 9,5 / 0,5 | 0 / 38 / 48 / 13 / 1 | 0 / 30 / 52 / 16,5 / 1,5 |
Boss không bao giờ rơi Thường (như cũ). Boss lần đầu: ≥ 1 món Tím trở lên 100% (đo 0 vi phạm / 9000 lần).
### 2.3 Kết quả mô phỏng trước / sau (L25; L5 và L45 cùng tỷ lệ, chỉ khác vàng)
| Nguồn | Trước: món · ≥Tím · ≥HT /lần · bán | Sau Dễ | Sau Vừa | Sau Khó |
|---|---|---|---|---|
| Tinh anh | 0,59 · 12% · 1,7% · 143 | 1,29 · 32% · 4,1% · 320 | 1,40 · 44% · 6,3% · 404 | 1,48 · 57% · 10,3% · 518 |
| Boss lần đầu | 1,25 · 60% · 18% · 628 | 2,50 · 100% · 26% · 1222 | 2,60 · 100% · 38% · 1409 | 2,74 · 100% · 51% · 1644 |
| Boss đánh lại | 1,25 · 60% · 18% · 628 | 1,50 · 68% · 14% · 624 | 1,61 · 78% · 22% · 776 | 1,70 · 85% · 28% · 890 |
(HT = Huyền thoại + Thần thoại; "bán" = tổng vàng nếu bán hết theo `sellPrice` 20%.) Boss đánh lại Dễ cố ý ≈ trước về vàng và Huyền thoại thấp hơn một chút (14% so với 18%), bù bằng luật bảo đảm §3 (mục tiêu: người đánh lại nhiều không bị nghèo đồ tốt, nhưng cày thì có điểm dừng).

## 3. Luật BẢO ĐẢM Huyền thoại (pity)
| Điều | Quy định (TẠM) |
|---|---|
| Ngưỡng N | Dễ 5, Vừa 4, Khó 3 (Harry gợi ý 3–5): lần hạ boss thứ N liên tiếp không rơi Huyền thoại+ thì món số 1 chắc chắn là Huyền thoại |
| Đếm gì | Mỗi lần thanh tẩy boss vùng (lần đầu VÀ đánh lại) cộng 1 cho nhân vật. Ngưỡng lấy theo mức của lần hạ đó; đổi mức giữa chừng không mất bộ đếm (đã ≥ ngưỡng mới thì bảo đảm ngay) |
| Đặt lại về 0 | Khi nhân vật nhận ≥ 1 món Huyền thoại hoặc Thần thoại từ boss (tự nhiên hoặc bảo đảm). Tinh anh, rương, quái thường không đếm và không đặt lại |
| Món bảo đảm | Hợp nghề (như món số 1 boss) VÀ đúng ô vũ khí của loại vũ khí nhân vật đang cầm; bỏ bước "thay bằng món bộ vùng" cho món này. Chưa cầm vũ khí thì lấy vũ khí mặc định của nghề [TẠM: nếu mẫu đồ không đủ thì hợp nghề bất kỳ] |
| Chơi đội | Mỗi bé có bộ đếm riêng, mỗi bé tự quay đồ riêng (thưởng đã tính theo từng nhân vật); khách LAN/Internet đếm trên nhân vật của chính họ. Bé chưa thanh tẩy (thua, thoát) không đếm. Nhận thưởng lặp (cùng khóa) không đếm đôi |
| Hiện cho bé | CÓ, nhẹ: dải N chấm (●●○○) màu cam Huyền thoại, chấm sáng dần, đủ thì chấm cuối nhấp nháy "sắp có đồ cam". Chỉ hiện ở màn thắng boss và chip vào phòng boss; không chữ số, không cảnh báo mất. Không dùng ⭐ (trùng sao Dễ/Vừa/Khó). Bộ đếm không hết hạn theo ngày, không có phạt: không phải "streak" |
Mô phỏng 1000 nhân vật × 30 lần hạ (5 lần đầu + 25 đánh lại), gồm cả Huyền thoại tự nhiên:
| Mức | Không pity: lần hạ / 1 HT · khoảng cách dài nhất | Có pity: lần hạ / 1 HT · khoảng cách dài nhất | Phần HT do pity |
|---|---|---|---|
| Dễ (N=5) | 5,95 · 30 | 3,71 · 5 | 47% |
| Vừa (N=4) | 4,11 · 27 | 2,81 · 4 | 41% |
| Khó (N=3) | 3,10 · 20 | 2,15 · 3 | 44% |
Pity chỉ cắt đuôi xui: bé xui nhất cũng chờ tối đa N lần (trước đó có bé 30 lần không thấy). Mặc định đề nghị Harry: nếu muốn gọn một số thì N = 4 cho mọi mức (giữ bảng trên là chốt tạm).

## 4. Kiểm kinh tế và cân bằng
- Vàng/giờ (giả định TẠM: 12 tinh anh + 6 lần boss đánh lại/giờ ở Dễ; Khó 10 + 4 vì boss Khó lâu hơn 150–240 s; đồ bán hết): trước ≈ 5,5k, Dễ ≈ 7,5k (+36%), Vừa ≈ 8k, Khó ≈ 8,7k (+58%) ở L25. Mức tăng nằm trong khoảng vàng boss lấy trực tiếp (L25 ≈ 800 vàng/lần) và bán chỉ 20% giá, nên không phá giá shop; đề nghị Justin chạy lại `validateEconomy` sau khi nối.
- Sức mạnh (hệ số `statMultiplier`: Tốt 1,15 / Tím 1,35 / HT 1,6 / TT 1,9): boss lần đầu từ 1,25 món (hệ số tổng ≈ 1,9) lên 2,5 món (≈ 3,3 ở Dễ). Đồ có khoảng cấp (`minLevel/maxLevel`), mỗi vùng 10 cấp, nên món Huyền thoại vùng trước hết dùng ở vùng sau; Chiến lực không cộng dồn xuyên vùng. Mảnh, huy hiệu, lõi không đổi.
- Không hộp may rủi trả tiền: chỉ rơi trong trận, không mua, không đổi tiền thật; `COS-05` gacha điểm kiếm được không liên quan.
- Golden n=1 không đổi vì mọi nhánh mới sau cờ `lootLive` (tắt = mã cũ, cùng thứ tự fork Rng).

## 5. Giao Dev BE nối thẳng (Justin) — JSON đặt vào `loot.json`, sau cờ `lootLive` (mặc định `false`)
```json
"lootLive": false,
"live": {
  "elite": { "medium": {"min":1,"bonusChance":0.30,"w":{"common":35,"uncommon":40,"rare":22,"legendary":2.8,"mythic":0.2}},
             "hard":   {"min":1,"bonusChance":0.40,"w":{"common":25,"uncommon":40,"rare":30,"legendary":4.8,"mythic":0.2}},
             "very_hard":{"min":1,"bonusChance":0.50,"w":{"common":15,"uncommon":40,"rare":38,"legendary":6.8,"mythic":0.2}} },
  "bossFirst": { "medium": {"min":2,"bonusChance":0.50,"first":{"rare":86,"legendary":12,"mythic":2},"w":{"uncommon":45,"rare":45,"legendary":9.5,"mythic":0.5}},
                 "hard":   {"min":2,"bonusChance":0.60,"first":{"rare":78,"legendary":20,"mythic":2},"w":{"uncommon":38,"rare":48,"legendary":13,"mythic":1}},
                 "very_hard":{"min":2,"bonusChance":0.75,"first":{"rare":70,"legendary":28,"mythic":2},"w":{"uncommon":30,"rare":52,"legendary":16.5,"mythic":1.5}} },
  "bossRepeat": { "medium": {"min":1,"bonusChance":0.50,"w":{"uncommon":45,"rare":45,"legendary":9.5,"mythic":0.5}},
                  "hard":   {"min":1,"bonusChance":0.60,"w":{"uncommon":38,"rare":48,"legendary":13,"mythic":1}},
                  "very_hard":{"min":1,"bonusChance":0.70,"w":{"uncommon":30,"rare":52,"legendary":16.5,"mythic":1.5}} },
  "pity": { "medium": 5, "hard": 4, "very_hard": 3 }
}
```
Việc cho Justin: (1) `rollLoot` đọc `live` khi cờ bật; mức tinh anh lấy từ độ khó nhiệm vụ "Săn thủ lĩnh"/Hành trình, không có thì `medium`; (2) bộ đếm pity lưu trong save nhân vật (số nguyên, di trú save cũ = 0), cập nhật cùng giao dịch `reward.claim` (khóa nhận lặp không đếm đôi); (3) món bảo đảm: `forceClass` + ô vũ khí đúng loại đang cầm, bỏ `regionSetChance` cho món này; (4) hiển thị dải N chấm (Dev FE, spec ngắn cho Designer); (5) test: boss lần đầu ≥ Tím 100%/≥ 1000 lần mỗi mức; χ² tỷ lệ theo bảng như `loot.test.ts`; pity đúng N, đặt lại khi HT tự nhiên, bộ đếm riêng từng nhân vật khi đội; cờ tắt = golden n=1 từng bit; `node tools/check-boundaries.mjs` sạch.

## 6. Rủi ro
| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Trang bị Tím/HT nhiều làm bé thắng boss quá dễ, mất thử thách | Trung bình | Đồ theo khoảng cấp; Khó vẫn khóa theo BOSS-DIFFICULTY; chỉnh bảng §2.2 bằng JSON, không đụng mã |
| Cờ live đổi thứ tự Rng ở save/ván cũ | Thấp | Cờ tắt mặc định; nhánh mới fork nhãn riêng; test golden |
| Mức tinh anh ngoài nhiệm vụ chưa có nguồn | Thấp | Mặc định Dễ (TẠM) |
| Bé đánh lại boss Dễ để cày | Thấp | Đánh lại Dễ ≈ vàng cũ; pity chỉ N lần, không tăng vô hạn |
| Số mô phỏng giả định 12 tinh anh + 6 boss/giờ | Trung bình | Đo lại bằng bot / chơi thử |
Câu hỏi mở (không chặn): N chung bằng 4 hay giữ 5/4/3 (đang giữ 5/4/3); chip dải chấm ở phòng boss có cần không (đang CÓ, bỏ được).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | tạo mới: hiện trạng có số, bảng mới theo ⭐, luật bảo đảm Huyền thoại, JSON cho Dev BE | (PO) Mia · K-251228-248 |

## Tư duy phía sau
Nguồn: `loot.json` + `rollLoot` thật, mô phỏng 3000 lần/ô. Chọn tách "lần đầu" và "đánh lại" vì hiện giống hệt; chọn pity theo mức vì Khó vốn rơi nhiều hơn. Điều chỉnh: bản thử đầu cho Huyền thoại ~18–25%/món là quá nhiều nên hạ về 9,5–16,5% rồi chạy lại. Giả định: giờ chơi, mức tinh anh mặc định Dễ, món bảo đảm là vũ khí. Độ tin cậy: cao cho số tỷ lệ (đo trên mã thật), trung bình cho kinh tế/giờ.
