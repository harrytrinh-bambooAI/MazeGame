# Số liệu 10 chiêu × 3 vũ khí nghề Dược Sĩ (S97-03)
Phiên bản: v1.01 · 2026-12-31
Tác giả: (BA) Kane (BA-2) · thẻ K-251231-650 · Nguồn: `GAMEPLAY-NEXT-PLAN.md` Mục 0B.1 (3 vũ khí: Bình Ném, Vạc Thuốc, Ống Phun Bong Bóng) và 0B.2 (bảng 10 chiêu, 💧 · ⏱ gốc [tạm]); `SPRINT-097.md` v1.00 mục S97-03; PD-657, PD-658, PD-659, PD-666..673 (Mia, K-251231-661, `PO-DECISIONS.md` v1.77 @8ceba1be); mẫu số, biên và format: `SAT-THU-SKILL-NUMBERS.md` v1.05; mã: `src/content/data/classKit.json` + `combat.json` trên `origin/release/0.9.7` @49a957c2 (45 chiêu gốc + 97 chiêu theo vũ khí của Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ), bản sắc `combat.json` `classIdentity`
Trạng thái: đề xuất BA, chờ Ben soát (S97-03). **Mọi số là [TẠM]**: chưa có chiêu Dược Sĩ nào trong code để đo; trong code chưa có hành vi độc bám quái, buff cho bạn (`classKit.json` còn ghi "sim chưa có buff Phòng thủ"), nên số độc và buff đặt theo luật mục 7. Helen đo ở S97-23.

## 1. Phạm vi và cách đọc
- Chỉ dùng 10 chiêu và 3 vũ khí đã có trong PLAN 0B (PD-657). Không thêm chiêu, vũ khí hay hành vi mới. Mọi chỗ cần hành vi mà code chưa có nằm ở mục 8 "Chuyển Ben" (S97-02), không tự quyết ở đây. Nút DÒNG của cây Trấn Phái chỉ đổi tham số chiêu, chưa có động cơ Lối (PD-658): bảng này là số **gốc**, chưa gồm tham số nút.
- **Mốc cấp 10 / 20 / 30 / 40 / 50**: mỗi mốc có 2 chiêu (Độc + Y dược) × 3 vũ khí = 6 ô, tổng 30 ô. Chiêu mở ở đúng mốc, như các nghề cũ.
- **Sát thương** = tổng hệ số lên **một mục tiêu**, một lần dùng chiêu, độc chạy hết: hệ số đòn trực tiếp + (số lớp × 0,1 × thời gian độc ÷ 500 ms) + hệ số nổ (nếu có), nhân ATK nghề. "—" = chiêu buff, không gây sát thương. Độc chưa nhân hệ khắc (`combat.elements` `strongMul` 1,25 chỉ khi cờ `elements` bật).
- **Tầm** (ô, 1 ô = 64) = tầm ném, hoặc bán kính vùng quanh mình, hoặc `aheadTiles` + bán kính ÷ 64 (cùng cách tính của SAT-THU). Hồi chiêu ghi giây và mili giây (`cooldownMs`).
- Dạng a / b / c theo thứ tự vũ khí ở PLAN 0B.1: **a Bình Ném** (xa, nổ vùng 1 ô), **b Vạc Thuốc** (vùng quanh mình), **c Ống Phun Bong Bóng** (chùm 5 bong bóng, tầm 4 ô). Khuôn như `WEAPON-SKILL-VARIANTS` §1.3: mana lệch ≤ +2 so với dạng a, hồi chiêu lệch ≤ +15 %, sát thương mỗi mục tiêu của b / c không vượt dạng a; buff dạng b giá trị 80 % (đánh đổi lấy phủ cả vùng), dạng c thời gian 70 % (đánh đổi lấy tầm xa).
- Chơi một mình: buff áp lên chính bé (PLAN 3.3); mọi ô buff dưới đây tính cho người nhận, một mình thì người nhận là mình.

## 2. Biên các nghề hiện có (cùng cấp)
Nguồn: `classKit.json` + `combat.json` `origin/release/0.9.7`, tính bằng script (mục 9), không tính tay. Biên chính = 3 nghề cũ (Hộ vệ, Pháp sư, Xạ thủ: 35 chiêu gốc + 77 chiêu theo vũ khí), **trùng số** với bảng ở SAT-THU mục 2 (script tái hiện 1,8–4,4 · 0,8–5,7 · 0,9–5,0 · 3,6–10,5 · 3,0–14,0). Script kiểm cả biên 4 nghề (thêm 10 + 20 chiêu Sát Thủ); chỉ rộng hơn ở cấp 30 (có tầm xa 6), cấp 40 (sát thương tới 10,8, tầm gần/vùng 2,0–8,0).
| Cấp | Số chiêu (3 nghề cũ) | 💧 mana | ⏱ hồi chiêu | Sát thương (hệ số tổng) | Tầm (ô) |
|---|---|---|---|---|---|
| 10 | 29 | 12–20 | 3,4–9,2 s | 1,8–4,4 | xa 7–10 |
| 20 | 29 | 15–24 | 3,8–9,2 s | 0,8–5,7 | xa 7–9 · gần/vùng 2,125–6,0 |
| 30 | 18 | 17–31 | 6–11,5 s | 0,9–5,0 | gần/vùng 1,0–6,34 |
| 40 | 18 | 26–40 | 11,9–16,1 s | 3,6–10,5 | xa 7–9 · gần/vùng 3,0–7,5 |
| 50 | 18 | 30–51 | 17–25,3 s | 3,0–14,0 | gần/vùng 4,0–8,5 |
Ghi chú: (1) cấp 10 không có mẫu "gần/vùng" có tầm; dùng biên gần/vùng cấp 20 làm mốc (như SAT-THU). (2) Vùng chậm (`slow_zone`) của 4 nghề, cấp 20–50: `slowMul` 0,25–0,6; thời gian vùng 2000–6500 ms; bán kính 120–320. Cấp 10 chưa có vùng chậm nên lấy biên gộp 20–50. Dược Sĩ dùng `slowMul` **0,45**, chậm 2000 ms (cấp 10), vùng 6000 ms (cấp 40), bán kính 144–256: trong biên.

**Bản sắc (`classIdentity`):** Hộ vệ `dmgMul` 1,3 · `dmgTakenMul` 0,5; Xạ thủ `atkSpeed` 1,3 · `dmgMul` 0,85; Pháp sư `dmgMul` 2,0; Sát Thủ chưa có dòng (mặc định 1) ở 0.9.7. Dược Sĩ **không thêm dòng** `classIdentity` (mặc định 1, giống Sát Thủ). Ba luật để buff Dược Sĩ không đảo bản sắc (script kiểm, mục 4):
- Sát thương: mọi nghề khác Pháp sư × (1 + trần buff 0,30) vẫn ≤ 2,0 (Hộ vệ 1,3 × 1,3 = 1,69): Pháp sư vẫn mạnh nhất sát thương phép (Harry 31/12).
- Giáp: buff phòng thủ tối đa +30 % (hướng `def`, mục 7) cho người thường chỉ tương đương nhận 1 ÷ 1,3 = 0,77 ≥ 0,5 (số quy đổi này **chỉ để so bản sắc**, không phải cơ chế): Hộ vệ vẫn là nghề đỡ đòn nhất.
- Tốc độ: trần +30 % không vượt mức tăng tốc cao nhất của bản sắc (Xạ thủ `atkSpeed` 1,3).

## 3. Bảng 30 ô (10 chiêu × 3 vũ khí)
Chiêu chung (PLAN 0B.2): Bong Bóng Ngủ Gật · bong bóng vùng 1 ô, chậm + 💤 + độc nhẹ; Bình Sức Mạnh · buff +20 % sát thương 6 s; Độc Truyền Nhiễm · độc nhảy tối đa 3 quái; Bình Chạy Nhanh · buff +25 % tốc độ 5 s; Độc Tích Lớp · chồng lớp, đủ 3 lớp nổ nhỏ; Bình Giáp · buff +25 % phòng thủ 6 s; Vạc Bong Bóng Lớn · vùng 4 ô 6 s, chậm + độc; Phước Vô Tận · phước chồng cả đội, có trần; Dịch Bùng Phát · quái ≥ 5 lớp nổ dây chuyền; Mưa Thuốc Thần · mưa bình buff đội 5 s.
| Mốc | Dòng | Chiêu | Vũ khí | 💧 | ⏱ hồi chiêu | Tầm (ô) | Sát thương | Độc / buff | Hiệu ứng riêng của dạng |
|---|---|---|---|---|---|---|---|---|---|
| 10 | Độc | Bong Bóng Ngủ Gật 🧪🫧 | a · Bình Ném | 14 | 4 s (4000) | 7 | 2 | độc 1 lớp × 5 s | bình nổ bong bóng bán kính 64 (1 ô): chậm 2000 ms (`slowMul` 0,45) + 💤 hình + 1 lớp độc [TẠM] |
| 10 | Độc | Bong Bóng Ngủ Gật 🧪🫧 | b · Vạc Thuốc | 16 | 4,4 s (4400) | 2,25 | 1,9 | độc 1 lớp × 5 s | vạc nở bong bóng quanh mình bán kính 144 (2,25 ô): chậm 2000 ms + 1 lớp độc mọi quái trong vùng [TẠM] |
| 10 | Độc | Bong Bóng Ngủ Gật 🧪🫧 | c · Ống Phun Bong Bóng | 16 | 4,5 s (4500) | 4 | 2 | độc 1 lớp × 5 s | phun chùm 5 bong bóng × 0,2 tầm 4 ô: chậm 2000 ms; tối đa 1 lớp độc mỗi lần phun [TẠM] |
| 10 | Y dược | Bình Sức Mạnh 🧪💪 | a · Bình Ném | 14 | 6 s (6000) | 7 | — | +20 % sát thương 6 s · 1 bạn | bình bay tới 1 bạn (một mình: rơi dưới chân mình), bán kính 64 [TẠM] |
| 10 | Y dược | Bình Sức Mạnh 🧪💪 | b · Vạc Thuốc | 16 | 6,6 s (6600) | 2,25 | — | +16 % sát thương 6 s · vùng | vạc quanh mình bán kính 144: mọi bạn trong vùng, gồm mình; giá trị 80 % [TẠM] |
| 10 | Y dược | Bình Sức Mạnh 🧪💪 | c · Ống Phun Bong Bóng | 16 | 6,8 s (6800) | 4 | — | +20 % sát thương 4,2 s · chùm | phun chùm tầm 4 ô: bạn trúng chùm; thời gian 70 % [TẠM] |
| 20 | Độc | Độc Truyền Nhiễm 🧪🫧↗ | a · Bình Ném | 20 | 6 s (6000) | 7 | 2,2 | độc 1 lớp × 6 s | bong bóng trúng 1 quái; độc nhảy sang quái gần nhất trong 192 (3 ô); tối đa 3 quái nhận độc (gồm quái trúng đầu) [TẠM] |
| 20 | Độc | Độc Truyền Nhiễm 🧪🫧↗ | b · Vạc Thuốc | 22 | 6,6 s (6600) | 2,5 | 2,1 | độc 1 lớp × 6 s | vạc nở bán kính 160 (2,5 ô): mọi quái trong vùng 1 lớp; không nhảy [TẠM] |
| 20 | Độc | Độc Truyền Nhiễm 🧪🫧↗ | c · Ống Phun Bong Bóng | 22 | 6,8 s (6800) | 4 | 2,2 | độc 1 lớp × 6 s | phun chùm 5 bong bóng × 0,2 tầm 4 ô; độc nhảy 1 lần (tối đa 2 quái) [TẠM] |
| 20 | Y dược | Bình Chạy Nhanh 🧪👟 | a · Bình Ném | 18 | 6 s (6000) | 7 | — | +25 % tốc độ 5 s · 1 bạn | bình bay tới 1 bạn (một mình: lên mình) [TẠM] |
| 20 | Y dược | Bình Chạy Nhanh 🧪👟 | b · Vạc Thuốc | 20 | 6,6 s (6600) | 2,5 | — | +20 % tốc độ 5 s · vùng | vạc quanh mình bán kính 160: mọi bạn trong vùng; giá trị 80 % [TẠM] |
| 20 | Y dược | Bình Chạy Nhanh 🧪👟 | c · Ống Phun Bong Bóng | 20 | 6,8 s (6800) | 4 | — | +25 % tốc độ 3,5 s · chùm | phun chùm tầm 4 ô: bạn trúng chùm; thời gian 70 % [TẠM] |
| 30 | Độc | Độc Tích Lớp 🧪🫧➕ | a · Bình Ném | 24 | 8 s (8000) | 6 | 3,6 | độc 2 lớp × 5 s; nổ × 1 | bong bóng cho 2 lớp độc; đủ 3 lớp thì nổ bán kính 96 × 1,0 (1 lần mỗi quái mỗi lần đủ lớp) [TẠM] |
| 30 | Độc | Độc Tích Lớp 🧪🫧➕ | b · Vạc Thuốc | 26 | 8,8 s (8800) | 2,5 | 3,5 | độc 2 lớp × 5 s; nổ × 1 | vạc nở bán kính 160: 2 lớp độc mọi quái trong vùng; nổ như dạng a [TẠM] |
| 30 | Độc | Độc Tích Lớp 🧪🫧➕ | c · Ống Phun Bong Bóng | 26 | 9 s (9000) | 4 | 3,6 | độc 2 lớp × 5 s; nổ × 1 | phun chùm 5 bong bóng × 0,12 tầm 4 ô; tối đa 2 lớp mỗi lần phun; nổ như dạng a [TẠM] |
| 30 | Y dược | Bình Giáp 🧪🛡 | a · Bình Ném | 24 | 9 s (9000) | 6 | — | +25 % phòng thủ 6 s · 1 bạn | bình bay tới 1 bạn (một mình: lên mình) [TẠM] |
| 30 | Y dược | Bình Giáp 🧪🛡 | b · Vạc Thuốc | 26 | 9,9 s (9900) | 2,5 | — | +20 % phòng thủ 6 s · vùng | vạc quanh mình bán kính 160: mọi bạn trong vùng; giá trị 80 % [TẠM] |
| 30 | Y dược | Bình Giáp 🧪🛡 | c · Ống Phun Bong Bóng | 26 | 10,1 s (10100) | 4 | — | +25 % phòng thủ 4,2 s · chùm | phun chùm tầm 4 ô: bạn trúng chùm; thời gian 70 % [TẠM] |
| 40 | Độc | Vạc Bong Bóng Lớn 🧪🫧⭕ | a · Bình Ném | 34 | 14 s (14000) | 6 | 6 | độc 6 lớp × 5 s | đặt vạc cách người 2 ô, bán kính 256 (4 ô) trong 6 s; chậm (`slowMul` 0,45); thêm 1 lớp độc mỗi 1000 ms cho quái trong vùng, tối đa 6 lớp [TẠM] |
| 40 | Độc | Vạc Bong Bóng Lớn 🧪🫧⭕ | b · Vạc Thuốc | 36 | 15,4 s (15400) | 3,5 | 5 | độc 5 lớp × 5 s | vạc quanh người bán kính 224 (3,5 ô) trong 6 s; chậm; thêm 1 lớp mỗi 1200 ms, tối đa 5 lớp [TẠM] |
| 40 | Độc | Vạc Bong Bóng Lớn 🧪🫧⭕ | c · Ống Phun Bong Bóng | 36 | 15,8 s (15800) | 4 | 5 | độc 5 lớp × 5 s | phun vùng cách người 1 ô, bán kính 192 (3 ô) trong 6 s; chậm; thêm 1 lớp mỗi 1200 ms, tối đa 5 lớp [TẠM] |
| 40 | Y dược | Phước Vô Tận 🧪❤♾ | a · Bình Ném | 36 | 14 s (14000) | 6 | — | +6 % sát thương + giáp 6 s · mỗi bạn, trần 5 | bình tới 1 bạn; phước bán kính 192 (3 ô) quanh bạn đó; mỗi bạn trong vòng (gồm mình) +6 % sát thương và +6 % giáp, tối đa 5 bạn [TẠM] |
| 40 | Y dược | Phước Vô Tận 🧪❤♾ | b · Vạc Thuốc | 38 | 15,4 s (15400) | 3,5 | — | +5 % sát thương + giáp 6 s · mỗi bạn, trần 5 | phước quanh mình bán kính 224; mỗi bạn +5 % sát thương và +5 % giáp, tối đa 5 bạn [TẠM] |
| 40 | Y dược | Phước Vô Tận 🧪❤♾ | c · Ống Phun Bong Bóng | 38 | 15,8 s (15800) | 4 | — | +6 % sát thương + giáp 4,2 s · mỗi bạn, trần 5 | phun chùm tầm 4 ô, phước bán kính 192 quanh bạn trúng; mỗi bạn +6 %, tối đa 5 bạn; thời gian 70 % [TẠM] |
| 50 | Độc | Dịch Bùng Phát 🧪🫧💥 | a · Bình Ném | 46 | 20 s (20000) | 6 | 6,5 | độc 2 lớp × 5 s; nổ × 3,5 | bong bóng cho 2 lớp độc; quái đủ ≥ 5 lớp nổ bán kính 192 (3 ô) × 3,5; quái kề nhận 2 lớp, đủ 5 thì nổ tiếp, tối đa 3 lần nổ chuyền [TẠM] |
| 50 | Độc | Dịch Bùng Phát 🧪🫧💥 | b · Vạc Thuốc | 48 | 22 s (22000) | 4 | 6,3 | độc 2 lớp × 5 s; nổ × 3,5 | vạc nở bán kính 256 (4 ô): 2 lớp độc mọi quái trong vùng; nổ như dạng a [TẠM] |
| 50 | Độc | Dịch Bùng Phát 🧪🫧💥 | c · Ống Phun Bong Bóng | 48 | 22,6 s (22600) | 4 | 6,3 | độc 2 lớp × 5 s; nổ × 3,5 | phun chùm 5 bong bóng × 0,16 tầm 4 ô; tối đa 2 lớp mỗi lần phun; nổ như dạng a [TẠM] |
| 50 | Y dược | Mưa Thuốc Thần 🧪🌧 | a · Bình Ném | 46 | 20 s (20000) | 5 | — | +15 % sát thương + tốc độ + giáp (mỗi loại) 5 s · vùng | mưa bình rơi vùng bán kính 192 đặt trước người 2 ô, 5 s: bạn trong vùng nhận 3 buff [TẠM] |
| 50 | Y dược | Mưa Thuốc Thần 🧪🌧 | b · Vạc Thuốc | 48 | 22 s (22000) | 4 | — | +12 % sát thương + tốc độ + giáp (mỗi loại) 5 s · vùng | mưa quanh mình bán kính 256 (4 ô), 5 s; giá trị 80 % [TẠM] |
| 50 | Y dược | Mưa Thuốc Thần 🧪🌧 | c · Ống Phun Bong Bóng | 48 | 22,6 s (22600) | 4 | — | +15 % sát thương + tốc độ + giáp (mỗi loại) 3,5 s · vùng | mưa chùm đặt trước người 1 ô, bán kính 192; thời gian 70 % [TẠM] |

## 4. Đối chiếu biên theo mốc
Script kiểm 30 / 30 ô: mana, hồi chiêu, sát thương (khi có), tầm nằm trong biên mục 2 (cả 3 nghề cũ lẫn 4 nghề); khuôn a / b / c; trần lớp độc và trần buff; 3 luật bản sắc; bảng đòn thường (mục 6). Vi phạm: **0**; kiểm thử ngược (cố ý đặt mana 99) script báo vi phạm đúng.
| Mốc | 💧 Dược Sĩ (6 ô) | ⏱ Dược Sĩ | Sát thương Dược Sĩ (ô có sát thương) | Tầm | Kết quả |
|---|---|---|---|---|---|
| 10 | 14–16 | 4–6,8 s | 1,9–2,0 | 2,25–7 | trong biên |
| 20 | 18–22 | 6–6,8 s | 2,1–2,2 | 2,5–7 | trong biên (biên 0,8–5,7) |
| 30 | 24–26 | 8–10,1 s | 3,5–3,6 | 2,5–6 | trong biên |
| 40 | 34–38 | 14–15,8 s | 5,0–6,0 | 3,5–6 | trong biên |
| 50 | 46–48 | 20–22,6 s | 6,3–6,5 | 4–6 | trong biên |
Sát thương Dược Sĩ nằm ở nửa dưới biên mỗi cấp (nghề hỗ trợ, buff là sở trường); cấp 10 sát nhẹ vào sàn (1,9 so với sàn 1,8).

## 5. [TẠM] và việc cho Helen (S97-23)
- Số lấy từ PLAN (chưa đo): mana + hồi chiêu dạng a của cả 10 chiêu (14·4 s … 46·20 s), `+20 % / +25 % / +25 %` của 3 buff đơn (cũng nằm ở SPRINT-097 H1), chậm 2 s, vùng 4 ô 6 s, "≥ 5 lớp", "đủ 3 lớp". Số BA đặt theo khuôn (chưa đo): dạng b / c, mọi hệ số đòn trực tiếp, `TICK` 0,1, trần 6 lớp, thời gian độc 5–6 s, hệ số nổ, giá trị Phước và Mưa Thuốc Thần, bán kính. Cả 30 ô giữ [TẠM] tới khi Helen đo.
- Helen đo: (1) một Dược Sĩ một mình so với Pháp sư cùng cấp: thời gian hạ cùng nhóm quái (Dược Sĩ phải chậm hơn rõ, theo bản sắc); (2) tổ có Dược Sĩ so với tổ không có: buff có làm tổ mạnh quá 1,3 lần không; (3) Dịch Bùng Phát với nhóm quái đông và với boss (độc / chậm lên boss theo S97-01 / S97-02); (4) vạc dạng b có hạ đông quái hơn dạng c không; (5) đòn thường 3 vũ khí so với 7 vũ khí cũ (mục 6). Đề xuất cho vòng đo: bot ném bình / uống buff (K-609), Chromium, 2 vòng (PD-659).

## 6. Đòn thường 3 vũ khí (theo khuôn SAT-THU mục 8, [TẠM])
Mẫu khoá: `combat.json` `ranged.<vũ khí>` (xa) và `hammer` (vùng). Biên dps hệ số/s (= `damageMul` × số đòn ÷ (`windupMs` + `recoverMs`)): vũ khí xa cũ 2,25–3,89; vũ khí gần/vùng cũ 1,92–3,50.
| Vũ khí | Kiểu (PLAN 0B.1) | Khoá mẫu | `damageMul` × đòn | `windupMs` + `recoverMs` | `rangeTiles` / tầm | dps hệ số/s | Kết quả |
|---|---|---|---|---|---|---|---|
| Bình Ném | xa, ném vòng cung, nổ vùng 1 ô | `ranged` (mới) | 0,95 × 1 | 200 + 200 | 6 | 2,38 | trong biên xa |
| Vạc Thuốc | vùng quanh mình, bong bóng nở vùng 2 ô | `hammer` | 1,35 × 1 | 333 + 340 | vùng bán kính 128 (2 ô) | 2,01 | trong biên vùng |
| Ống Phun Bong Bóng | xa, chùm 5 bong bóng liên tục | `ranged` (mới) | 0,14 × 5 = 0,7 | 100 + 200 | 4 | 2,33 | trong biên xa |
Hai chỗ **theo PLAN 0B.1, ngoài biên đòn thường cũ** (không phải lỗi số): Ống Phun tầm 4 ô (vũ khí xa cũ 5–7) và Vạc vùng bán kính 128 (vũ khí gần cũ 60–86). Giữ nguyên PLAN, ghi để Helen và Ben thấy.

## 7. Luật số cho độc, buff và trần ([TẠM])
| Mục | Số | Lý do / mẫu |
|---|---|---|
| Nhịp độc | **500 ms** | SPRINT-097 S97-13 |
| Sát thương mỗi lớp mỗi nhịp | **0,1** hệ số (1 lớp, độc 5 s = 1,0; 6 s = 1,2) | đặt để 1 chiêu Độc cấp 10 chạm sàn biên (1,8–2,0) |
| **Trần lớp độc** trên một quái | **6** (PD-667); quá trần: làm mới `poisonUntil`, không thêm lớp | PLAN cần ≥ 5 lớp để Dịch Bùng Phát nổ; trần 6 chừa 1 lớp dư. 6 lớp × 0,1 ÷ 0,5 s = 1,2 hệ số/s lên 1 quái (trần sát thương độc mỗi quái mỗi giây) |
| Lớp mỗi lần dùng | dạng a, b: theo bảng; dạng c (chùm 5 bong bóng): tối đa số lớp của dạng a | tránh 5 bong bóng = 5 lớp |
| Chậm của chiêu Độc | `slowMul` 0,45 (nhẹ nhất trong biên 0,25–0,6) | chậm "nhẹ", 💤 chỉ là hình |
| Phòng thủ +25 % | hướng **`def` × 1,25** [TẠM] (dạng b 20 %, dạng c 25 % thời gian 70 %). **Không dùng `dmgTakenMul` hay hệ số < 1 lên sát thương nhận** trước kiểm đỡ đòn (PD-672, PD-659 d). **Chờ Ben (K-656, câu B6)** chốt `def` tính vào đâu | PD-672; mục 8 câu B6 |
| **Trần buff** (PD-666) | mỗi loại (sát thương / tốc độ / giáp) tối đa **+30 %**, cộng dồn từ mọi nguồn Dược Sĩ trong tổ (bình đơn + Mưa Thuốc Thần + Phước Vô Tận), **không nhân**; cùng nguồn cùng loại không chồng (làm mới thời gian). Ca đo: 1 bình +20 % = +20 %; 2 bình +20 % + 20 % = +30 % (không phải +40 %); 3 nguồn trở lên vẫn +30 % | SPRINT-097 H1; 3 luật bản sắc mục 2 |
| Ai nhận buff (PD-668) | dạng a: ném tới **1 bạn gần nhất** trong tầm (không tính pet, không tính bạn đã ngã), hết bạn thì rơi lên chính mình (một mình luôn buff mình); dạng b: vùng quanh mình, ai trong vùng nhận; dạng c: bạn nào bị chùm trúng thì nhận. Không có "vùng nổ tại điểm rơi" | PLAN 0B.2 "ném cho bạn"; cách chọn bạn kỹ thuật: Ben (B5) |
| Phước Vô Tận (PD-669) | +6 % sát thương và +6 % giáp **mỗi bạn** trong vòng (gồm mình, không tính pet), tối đa 5 bạn = +30 % = trần; dạng b 5 % (25 %). Ca đo: n = 5 → +30 %; n = 6 vẫn +30 % | PLAN 0B.2 "bạn càng nhiều càng mạnh (có trần)"; tổ tối đa 6 bé |
| Mưa Thuốc Thần (PD-669) | +15 % sát thương, +15 % tốc độ, +15 % giáp (mỗi loại) 5 s (dạng b 12 %, dạng c 3,5 s); cộng bình đơn kẹp trần +30 % | PLAN 0B.3 Thuốc Cả Đội (buff đội 5 s); mỗi loại dưới trần |
| Pet, boss | pet không thừa hưởng buff (SPRINT H1); boss: số độc giữ nguyên, chậm boss do Ben | S97-01, S97-02 |

## 8. Chuyển Ben (S97-02): câu hỏi về hành vi, không phải số
Số trong bảng dựa trên giả định ghi ở cột "Giả định"; Ben xác nhận hoặc đổi, BA sửa số theo.
| # | Câu hỏi hành vi | Giả định đã dùng cho số |
|---|---|---|
| B1 | 💤 ngủ gật có choáng quái không? | Chỉ là hình, không choáng (nếu choáng, sát thương cấp 10 phải xét lại) |
| B2 | `poisonUntil` là một mốc cho mọi lớp hay mỗi lớp một mốc? | Mọi lớp chạy hết thời gian (công thức tổng ở mục 1); thêm lớp làm mới mốc chung |
| B3 | Độc Truyền Nhiễm: "3 quái" gồm quái trúng đầu không? Khoảng nhảy, quái đã dính độc có bị nhảy lại? | Gồm quái đầu; nhảy trong 192 (3 ô); bỏ qua quái đã dính độc |
| B4 | Nổ: đủ 3 lớp (Độc Tích Lớp) thì lớp về 0 hay giữ? Dịch Bùng Phát: quái kề nhận 2 lớp rồi nổ tiếp, trần nổ chuyền? | Nổ 1 lần mỗi lần đủ lớp, lớp về 0; Dịch Bùng Phát chuyền tối đa 3 lần nổ (chống vòng lặp) |
| B5 | Buff dạng a ném cho "1 bạn": chọn bạn nào (gần nhất, đang nhắm)? Không có bạn trong tầm thì áp lên mình? Dạng b (vùng quanh mình) và c (chùm) tìm bạn bằng hành vi nào đã có (`slow_zone`, `rain`), hay hành vi mới? | Chọn bạn gần nhất trong tầm (không pet, không bạn ngã, PD-668); hết bạn thì áp lên mình; b, c dùng vùng bán kính như ở cột Tầm |
| B6 | "+25 % tốc độ" là tốc độ di chuyển hay tốc độ đánh? "+25 % phòng thủ" tính thế nào? | Tốc độ di chuyển (`baseSpeed` × 1,25); phòng thủ = `def` × 1,25 [TẠM], không `dmgTakenMul` (PD-672), chờ Ben K-656 |
| B7 | Vạc Bong Bóng Lớn thêm 1 lớp mỗi 1000 / 1200 ms cho quái trong vùng: dùng `slow_zone` + trạng thái độc, hay cần tham số mới? | Một tham số "thêm lớp mỗi N ms" trên vùng; nếu không có, nói Kane để đổi thành "1 lớp ngay khi vào vùng" và tính lại |
| B8 | Đòn thường: khoá `ranged` có `aoeRadius` (Bình Ném nổ 1 ô)? Có `count` 5 cho Ống Phun, `rangeTiles` 4? Chùm 5 bong bóng có xuyên không? | Chỉ dùng khoá `ranged` sẵn có (`count`, `spreadDeg`, `rangeTiles`); nổ 1 ô là tham số mới nếu cần |
| B9 | Sát thương độc có nhân `classIdentity.dmgMul` và cộng crit không? Có thuộc hệ Độc dược để ăn khắc `strongMul` 1,25 khi cờ `elements` bật? | Nhân ATK như chiêu thường, không crit; ăn khắc hệ như chiêu hệ khác |
| B10 | Phước Vô Tận đếm "bạn" có tính mình, có tính pet không? | Tính mình, không tính pet |

## 9. Lệnh kiểm và tệp
- Script kiểm (tệp tạm của thẻ K-251231-650, **không đưa vào repo**, như SAT-THU): `/Users/harry/.claude/jobs/51cfd598/tmp/kn650work/duocsi_check.py` (dùng `bounds.py` cùng thư mục để tính biên).
- Lệnh: `python3 /Users/harry/.claude/jobs/51cfd598/tmp/kn650work/duocsi_check.py --code <worktree origin/release/0.9.7> --doc Docs/product/DUOC-SI-SKILL-NUMBERS.md`. Kết quả mong đợi: `Ô kiểm: 30 / 30 · vi phạm: 0`, thoát mã 0. Script cũng đối chiếu từng dòng bảng mục 3 với dữ liệu trong script và đòi nhãn [TẠM] ở mọi ô. `--emit` in lại 30 dòng bảng.
- Ngoài phạm vi bảng này: chỉ số gốc `baseStats` / `growth` của Dược Sĩ (S97-12), bộ đồ (S97-04), cây Trấn Phái.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Theo PD-666..673 (K-251231-663): Giáp bỏ `dmgTakenMul` × 0,8, ghi hướng `def` × 1,25 [TẠM] chờ Ben K-656 (mục 2, 7, 8 B6); +ghi cộng dồn tới trần +30 % và ca 1 / 2 / 3 nguồn (PD-666), trần lớp độc 6 và quá trần (PD-667), cách nhận bình a / b / c (PD-668, B5), Mưa Thuốc Thần và Phước Vô Tận ca n = 5 / 6 (PD-669); 30 ô bảng mục 3 không đổi số | (BA) Kane |
| v1.00 | 2026-12-31 | Bản đầu: biên 4 nghề (3 cũ + Sát Thủ) theo cấp 10–50 trên `release/0.9.7`, 30 ô (mana, hồi chiêu, tầm, sát thương, độc / buff), đòn thường 3 vũ khí, luật độc + buff + trần, 10 câu chuyển Ben, script kiểm 30 / 30, nhãn [TẠM] (K-251231-650, S97-03) | (BA) Kane |
