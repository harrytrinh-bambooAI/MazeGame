# Số liệu 10 chiêu × 3 vũ khí nghề Dược Sĩ (S97-03)
Phiên bản: v1.08 · 2026-12-31
Tác giả: (BA) Kane (BA-2) · thẻ K-251231-650 (v1.00), K-251231-663 (v1.01), K-251231-668 (v1.02: theo `REVIEW-DUOC-SI-NUMBERS.md` v1.00 của Ben K1–K4 + Q-Kane-2 của `US-097-DUOC-SI.md` v1.01), K-251231-689 (v1.03: theo `TECH-DUOC-SI-097.md` v1.04 mục 11.5 B2 của Ben @44d7bfed + quyết định Jarvis 31/12 D1: nhịp Vạc 950 / 1150 ms) · Nguồn: `GAMEPLAY-NEXT-PLAN.md` Mục 0B.1 (3 vũ khí: Bình Ném, Vạc Thuốc, Ống Phun Bong Bóng) và 0B.2 (bảng 10 chiêu, 💧 · ⏱ gốc [tạm]); `SPRINT-097.md` v1.00 mục S97-03; PD-657, PD-658, PD-659, PD-666..673 (Mia, K-251231-661, `PO-DECISIONS.md` v1.77 @8ceba1be); mẫu số, biên và format: `SAT-THU-SKILL-NUMBERS.md` v1.05; mã: `src/content/data/classKit.json` + `combat.json` trên `origin/release/0.9.7` @49a957c2 (45 chiêu gốc + 97 chiêu theo vũ khí của Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ), bản sắc `combat.json` `classIdentity`
Trạng thái: đề xuất BA, chờ Ben soát (S97-03). **Mọi số là [TẠM]**: chưa có chiêu Dược Sĩ nào trong code để đo; trong code chưa có hành vi độc bám quái, buff cho bạn (`classKit.json` còn ghi "sim chưa có buff Phòng thủ"), nên số độc và buff đặt theo luật mục 7. Helen đo ở S97-23.

## 1. Phạm vi và cách đọc
- Chỉ dùng 10 chiêu và 3 vũ khí đã có trong PLAN 0B (PD-657). Không thêm chiêu, vũ khí hay hành vi mới. Mọi chỗ cần hành vi mà code chưa có nằm ở mục 8 "Chuyển Ben" (S97-02), không tự quyết ở đây. Nút DÒNG của cây Trấn Phái chỉ đổi tham số chiêu, chưa có động cơ Lối (PD-658): bảng này là số **gốc**, chưa gồm tham số nút.
- **Mốc cấp 10 / 20 / 30 / 40 / 50**: mỗi mốc có 2 chiêu (Độc + Y dược) × 3 vũ khí = 6 ô, tổng 30 ô, cộng 2 chiêu phụ của cây ở mục 3.1 (kiểm 32 dòng). Chiêu mở ở đúng mốc, như các nghề cũ.
- **Sát thương** = tổng hệ số lên **một mục tiêu**, một lần dùng chiêu, độc chạy hết: hệ số đòn trực tiếp + (số lớp × 0,1 × thời gian độc ÷ 500 ms) + hệ số nổ (nếu có), nhân ATK nghề. **Ô có nổ (Độc Tích Lớp, Dịch Bùng Phát): cột Sát thương là combo đủ nổ**; một lần dùng chỉ 2 lớp < ngưỡng nổ (3 / 5) nên không tự nổ, số **một lần dùng** (không nổ) ghi ở cột "Độc / buff" và mục 4. **Ô tăng lớp dần (Vạc Bong Bóng Lớn mốc 40, Vạc Độc ở 3.1), sửa v1.03 theo TECH §11.5 B2**: vùng độc **đếm nhịp riêng từ lúc đặt vạc** (không bám mốc chung `floor(time / 500)`; mốc chung chỉ cho vùng hồi Vùng Hồi). Lớp k ở **+k × N ms** tính từ lúc đặt (N = 950 / 1150 / 1000 ms): lớp 1 ở +N, lớp 2 ở +2N …; **không có lớp lúc đặt**; mốc lớp trùng đúng lúc vùng tắt thì **bị bỏ**. Nhịp sát thương 500 ms của từng quái đếm từ lần dính độc đầu (+N → +N + 500 …), mỗi nhịp trừ 0,1 × số lớp lúc đó; mốc độc làm mới ở lần thêm lớp cuối, thêm lớp ở trần riêng của vùng không làm mới (B12c). Tổng = tổng các nhịp, tính bằng mô hình rời rạc của script kiểm (quét 600 pha đặt vùng, bước 1000 / 60 ms cộng dồn số thực). **Giả định của mọi số tăng lớp dần: quái đứng yên trong vùng hết thời gian vùng, `defense` 0**; quái ra khỏi vùng sớm thì thấp hơn. "—" = chiêu buff, không gây sát thương. Độc chưa nhân hệ khắc (`combat.elements` `strongMul` 1,25 chỉ khi cờ `elements` bật).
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
- Sát thương: mọi nghề khác Pháp sư × (1 + trần buff 0,30) vẫn ≤ 2,0 (Hộ vệ 1,3 × 1,3 = 1,69): Pháp sư vẫn mạnh nhất sát thương phép (Harry 31/12). Buff Dược Sĩ gặp vật bổ trợ K-393 cùng loại: **lấy lớn nhất, không nhân** (quyết định Jarvis 31/12, mục 7): Hộ vệ 1,3 × (1 + max(0,30; 0,30)) = 1,69 ≤ 2,0, luật vẫn đúng.
- Giáp: buff phòng thủ tối đa +30 % (hướng `def`, mục 7) cho người thường chỉ tương đương nhận 1 ÷ 1,3 = 0,77 ≥ 0,5 (số quy đổi này **chỉ để so bản sắc**, không phải cơ chế): Hộ vệ vẫn là nghề đỡ đòn nhất.
- Tốc độ: trần +30 % không vượt mức tăng tốc cao nhất của bản sắc (Xạ thủ `atkSpeed` 1,3).

## 3. Bảng 30 ô (10 chiêu × 3 vũ khí)
Chiêu chung (PLAN 0B.2): Bong Bóng Ngủ Gật · bong bóng vùng 1 ô, chậm + 💤 + độc nhẹ; Bình Sức Mạnh · buff +20 % sát thương 6 s; Độc Truyền Nhiễm · độc nhảy tối đa 3 quái; Bình Chạy Nhanh · buff +25 % tốc độ 5 s; Độc Tích Lớp · chồng lớp, đủ 3 lớp nổ nhỏ; Bình Giáp · buff +25 % phòng thủ 6 s; Vạc Bong Bóng Lớn · vùng 4 ô 6 s, chậm + độc; Phước Vô Tận · phước chồng cả đội, có trần; Dịch Bùng Phát · quái ≥ 5 lớp nổ dây chuyền; Mưa Thuốc Thần · mưa bình buff đội 5 s.
| Mốc | Dòng | Chiêu | Vũ khí | 💧 | ⏱ hồi chiêu | Tầm (ô) | Sát thương (tổng; ô có nổ là combo đủ nổ) | Độc / buff | Hiệu ứng riêng của dạng |
|---|---|---|---|---|---|---|---|---|---|
| 10 | Độc | Bong Bóng Ngủ Gật 🧪🫧 | a · Bình Ném | 14 | 4 s (4000) | 7 | 2 | độc 1 lớp × 5 s | bình nổ bong bóng bán kính 64 (1 ô): chậm 2000 ms (`slowMul` 0,45) + 💤 hình + 1 lớp độc [TẠM] |
| 10 | Độc | Bong Bóng Ngủ Gật 🧪🫧 | b · Vạc Thuốc | 16 | 4,4 s (4400) | 2,25 | 1,9 | độc 1 lớp × 5 s | vạc nở bong bóng quanh mình bán kính 144 (2,25 ô): chậm 2000 ms + 1 lớp độc mọi quái trong vùng [TẠM] |
| 10 | Độc | Bong Bóng Ngủ Gật 🧪🫧 | c · Ống Phun Bong Bóng | 16 | 4,5 s (4500) | 4 | 2 | độc 1 lớp × 5 s | phun chùm 5 bong bóng × 0,2 tầm 4 ô, `spreadDeg` 0,75 (giữa hai viên; chùm tỏa 3°; 5 bong bóng cùng trúng 1 quái ở 2–4 ô): chậm 2000 ms; chỉ bong bóng giữa mang độc (tối đa 1 lớp mỗi lần phun) [TẠM] |
| 10 | Y dược | Bình Sức Mạnh 🧪💪 | a · Bình Ném | 14 | 6 s (6000) | 7 | — | +20 % sát thương 6 s · 1 bạn | bình bay tới 1 bạn (một mình: rơi dưới chân mình), bán kính 64 [TẠM] |
| 10 | Y dược | Bình Sức Mạnh 🧪💪 | b · Vạc Thuốc | 16 | 6,6 s (6600) | 2,25 | — | +16 % sát thương 6 s · vùng | vạc quanh mình bán kính 144: mọi bạn trong vùng, gồm mình; giá trị 80 % [TẠM] |
| 10 | Y dược | Bình Sức Mạnh 🧪💪 | c · Ống Phun Bong Bóng | 16 | 6,8 s (6800) | 4 | — | +20 % sát thương 4,2 s · chùm | phun chùm tầm 4 ô, `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM]: bạn trúng chùm; thời gian 70 % [TẠM] |
| 20 | Độc | Độc Truyền Nhiễm 🧪🫧↗ | a · Bình Ném | 20 | 6 s (6000) | 7 | 2,2 | độc 1 lớp × 6 s | bong bóng trúng 1 quái; độc nhảy (`bounces` 2) sang quái gần nhất trong 192 (3 ô); tối đa 3 quái nhận độc (gồm quái trúng đầu); bỏ qua quái viên này đã trúng (luật có sẵn của `bounce_shot`) [TẠM] |
| 20 | Độc | Độc Truyền Nhiễm 🧪🫧↗ | b · Vạc Thuốc | 22 | 6,6 s (6600) | 2,5 | 2,1 | độc 1 lớp × 6 s | vạc nở bán kính 160 (2,5 ô): mọi quái trong vùng 1 lớp; không nhảy [TẠM] |
| 20 | Độc | Độc Truyền Nhiễm 🧪🫧↗ | c · Ống Phun Bong Bóng | 22 | 6,8 s (6800) | 4 | 2,2 | độc 1 lớp × 6 s | phun chùm 5 bong bóng × 0,2 tầm 4 ô, `spreadDeg` 0,75 (giữa hai viên; chùm tỏa 3°); chỉ bong bóng giữa mang độc, nảy 1 lần (tối đa 2 quái) [TẠM] |
| 20 | Y dược | Bình Chạy Nhanh 🧪👟 | a · Bình Ném | 18 | 6 s (6000) | 7 | — | +25 % tốc độ 5 s · 1 bạn | bình bay tới 1 bạn (một mình: lên mình) [TẠM] |
| 20 | Y dược | Bình Chạy Nhanh 🧪👟 | b · Vạc Thuốc | 20 | 6,6 s (6600) | 2,5 | — | +20 % tốc độ 5 s · vùng | vạc quanh mình bán kính 160: mọi bạn trong vùng; giá trị 80 % [TẠM] |
| 20 | Y dược | Bình Chạy Nhanh 🧪👟 | c · Ống Phun Bong Bóng | 20 | 6,8 s (6800) | 4 | — | +25 % tốc độ 3,5 s · chùm | phun chùm tầm 4 ô, `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM]: bạn trúng chùm; thời gian 70 % [TẠM] |
| 30 | Độc | Độc Tích Lớp 🧪🫧➕ | a · Bình Ném | 24 | 8 s (8000) | 6 | 3,6 | độc 2 lớp × 5 s; nổ × 1; 1 lần dùng 2,6 (chưa đủ lớp, không nổ) | bong bóng cho 2 lớp độc; đủ 3 lớp thì nổ bán kính 96 × 1,0 (1 lần mỗi quái mỗi lần đủ lớp) [TẠM] |
| 30 | Độc | Độc Tích Lớp 🧪🫧➕ | b · Vạc Thuốc | 26 | 8,8 s (8800) | 2,5 | 3,5 | độc 2 lớp × 5 s; nổ × 1; 1 lần dùng 2,5 (chưa đủ lớp, không nổ) | vạc nở bán kính 160: 2 lớp độc mọi quái trong vùng; nổ như dạng a [TẠM] |
| 30 | Độc | Độc Tích Lớp 🧪🫧➕ | c · Ống Phun Bong Bóng | 26 | 9 s (9000) | 4 | 3,6 | độc 2 lớp × 5 s; nổ × 1; 1 lần dùng 2,6 (chưa đủ lớp, không nổ) | phun chùm 5 bong bóng × 0,12 tầm 4 ô, `spreadDeg` 0,75 (giữa hai viên; chùm tỏa 3°); chỉ bong bóng giữa mang độc (tối đa 2 lớp mỗi lần phun); nổ như dạng a [TẠM] |
| 30 | Y dược | Bình Giáp 🧪🛡 | a · Bình Ném | 24 | 9 s (9000) | 6 | — | +25 % phòng thủ 6 s · 1 bạn | bình bay tới 1 bạn (một mình: lên mình) [TẠM] |
| 30 | Y dược | Bình Giáp 🧪🛡 | b · Vạc Thuốc | 26 | 9,9 s (9900) | 2,5 | — | +20 % phòng thủ 6 s · vùng | vạc quanh mình bán kính 160: mọi bạn trong vùng; giá trị 80 % [TẠM] |
| 30 | Y dược | Bình Giáp 🧪🛡 | c · Ống Phun Bong Bóng | 26 | 10,1 s (10100) | 4 | — | +25 % phòng thủ 4,2 s · chùm | phun chùm tầm 4 ô, `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM]: bạn trúng chùm; thời gian 70 % [TẠM] |
| 40 | Độc | Vạc Bong Bóng Lớn 🧪🫧⭕ | a · Bình Ném | 34 | 14 s (14000) | 6 | 8,9 | độc tối đa 6 lớp (tăng dần) × 5 s | đặt vạc cách người 2 ô, bán kính 256 (4 ô) trong 6 s; chậm (`slowMul` 0,45); thêm 1 lớp độc mỗi 950 ms cho quái trong vùng, tối đa 6 lớp; nhịp đếm riêng từ lúc đặt vạc, không có lớp lúc đặt: lớp 1 ở +950 ms, lớp 6 ở +5700 ms. Cách tính (quái đứng yên trong vùng hết 6 s, `defense` 0): độc chạy hết +10700 ms, nhịp sát thương 500 ms từ +1450 ms, 19 nhịp có 1 / 2 / 2 / 2 / 2 / 10 nhịp ở 1 / 2 / 3 / 4 / 5 / 6 lớp: (1 + 4 + 6 + 8 + 10 + 60) × 0,1 = 8,9 [TẠM] |
| 40 | Độc | Vạc Bong Bóng Lớn 🧪🫧⭕ | b · Vạc Thuốc | 36 | 15,4 s (15400) | 3,5 | 7,4 | độc tối đa 5 lớp (tăng dần) × 5 s | vạc quanh người bán kính 224 (3,5 ô) trong 6 s; chậm; thêm 1 lớp mỗi 1150 ms (đếm riêng từ lúc đặt, không có lớp lúc đặt: lớp 1 ở +1150 ms, lớp 5 ở +5750 ms), tối đa 5 lớp. Cách tính (quái đứng yên trong vùng hết 6 s, `defense` 0): độc chạy hết +10750 ms, nhịp 500 ms từ +1650 ms, 19 nhịp có 2 / 2 / 2 / 3 / 10 nhịp ở 1 / 2 / 3 / 4 / 5 lớp: (2 + 4 + 6 + 12 + 50) × 0,1 = 7,4 [TẠM] |
| 40 | Độc | Vạc Bong Bóng Lớn 🧪🫧⭕ | c · Ống Phun Bong Bóng | 36 | 15,8 s (15800) | 4 | 7,4 | độc tối đa 5 lớp (tăng dần) × 5 s | phun vùng cách người 1 ô, bán kính 192 (3 ô) trong 6 s; chậm; thêm 1 lớp mỗi 1150 ms (đếm riêng từ lúc đặt, không có lớp lúc đặt), tối đa 5 lớp. Cách tính như dạng b = 7,4 [TẠM] |
| 40 | Y dược | Phước Vô Tận 🧪❤♾ | a · Bình Ném | 36 | 14 s (14000) | 6 | — | +6 % sát thương + giáp 6 s · mỗi bạn, trần 5 | bình tới 1 bạn; phước bán kính 192 (3 ô) quanh bạn đó; mỗi bạn trong vòng (gồm mình) +6 % sát thương và +6 % giáp, tối đa 5 bạn [TẠM] |
| 40 | Y dược | Phước Vô Tận 🧪❤♾ | b · Vạc Thuốc | 38 | 15,4 s (15400) | 3,5 | — | +5 % sát thương + giáp 6 s · mỗi bạn, trần 5 | phước quanh mình bán kính 224; mỗi bạn +5 % sát thương và +5 % giáp, tối đa 5 bạn [TẠM] |
| 40 | Y dược | Phước Vô Tận 🧪❤♾ | c · Ống Phun Bong Bóng | 38 | 15,8 s (15800) | 4 | — | +6 % sát thương + giáp 4,2 s · mỗi bạn, trần 5 | phun chùm tầm 4 ô, `spreadDeg` 60 (góc toàn phần, nửa góc 30°) [TẠM], phước bán kính 192 quanh bạn trúng; mỗi bạn +6 %, tối đa 5 bạn; thời gian 70 % [TẠM] |
| 50 | Độc | Dịch Bùng Phát 🧪🫧💥 | a · Bình Ném | 46 | 20 s (20000) | 6 | 6,5 | độc 2 lớp × 5 s; nổ × 3,5; 1 lần dùng 3 (chưa đủ lớp, không nổ) | bong bóng cho 2 lớp độc; quái đủ ≥ 5 lớp nổ bán kính 192 (3 ô) × 3,5; quái kề nhận 2 lớp, đủ 5 thì nổ tiếp, cả lần dùng chiêu (mọi dạng a / b / c) tối đa 3 lần nổ, gồm lần đầu [TẠM] |
| 50 | Độc | Dịch Bùng Phát 🧪🫧💥 | b · Vạc Thuốc | 48 | 22 s (22000) | 4 | 6,3 | độc 2 lớp × 5 s; nổ × 3,5; 1 lần dùng 2,8 (chưa đủ lớp, không nổ) | vạc nở bán kính 256 (4 ô): 2 lớp độc mọi quái trong vùng; nổ như dạng a [TẠM] |
| 50 | Độc | Dịch Bùng Phát 🧪🫧💥 | c · Ống Phun Bong Bóng | 48 | 22,6 s (22600) | 4 | 6,3 | độc 2 lớp × 5 s; nổ × 3,5; 1 lần dùng 2,8 (chưa đủ lớp, không nổ) | phun chùm 5 bong bóng × 0,16 tầm 4 ô, `spreadDeg` 0,75 (giữa hai viên; chùm tỏa 3°); chỉ bong bóng giữa mang độc (tối đa 2 lớp mỗi lần phun); nổ như dạng a [TẠM] |
| 50 | Y dược | Mưa Thuốc Thần 🧪🌧 | a · Bình Ném | 46 | 20 s (20000) | 5 | — | +15 % sát thương + tốc độ + giáp (mỗi loại) 5 s · vùng | mưa bình rơi vùng bán kính 192 đặt trước người 2 ô, 5 s: bạn trong vùng nhận 3 buff [TẠM] |
| 50 | Y dược | Mưa Thuốc Thần 🧪🌧 | b · Vạc Thuốc | 48 | 22 s (22000) | 4 | — | +12 % sát thương + tốc độ + giáp (mỗi loại) 5 s · vùng | mưa quanh mình bán kính 256 (4 ô), 5 s; giá trị 80 % [TẠM] |
| 50 | Y dược | Mưa Thuốc Thần 🧪🌧 | c · Ống Phun Bong Bóng | 48 | 22,6 s (22600) | 4 | — | +15 % sát thương + tốc độ + giáp (mỗi loại) 3,5 s · vùng | mưa chùm đặt trước người 1 ô, bán kính 192; thời gian 70 % [TẠM] |

### 3.1 Hai chiêu phụ của cây Trấn Phái (Q-Kane-2, AC-097-9-9, 9-22)
Nguồn: `TRAN-PHAI-ASCENDANCY.md` mục 7 (`loi1.f0` Vạc Độc "vùng độc nhẹ 5 s", `loi1.f1` Vùng Hồi "vùng hồi nhẹ cho bạn 5 s", cấp 30 + TL-alchemist-30, chọn 1 trong 2, giá 2); cơ chế chiêu phụ: `TECH-DUOC-SI-097.md` §11 Q-Ben-6. Chiêu phụ không chia dạng a / b / c (PD-658: nút chỉ đổi tham số / thêm chiêu, không có động cơ Lối). Biên so với cấp 30 (mục 2); "nhẹ" = dưới chiêu Độc / Y dược cấp 30 của dòng chính.
| Mốc | Dòng | Chiêu | Vũ khí | 💧 | ⏱ hồi chiêu | Tầm (ô) | Sát thương (tổng) | Độc / buff | Hiệu ứng riêng của dạng |
|---|---|---|---|---|---|---|---|---|---|
| 30 | Nút `loi1.f0` (rẽ · Lối Độc Lan) | Vạc Độc 🧪🫧 | mọi vũ khí (chiêu phụ, không chia dạng a / b / c) | 20 | 8 s (8000) | 3 | 2,3 | độc tối đa 2 lớp (tăng dần) × 5 s | chiêu phụ vào kho, gắn ô K / L / Space (AC-097-9-22); vạc đặt cách người 1 ô, bán kính 128 (2 ô) trong 5 s (`slow_zone` + tham số độc); thêm 1 lớp mỗi 1000 ms (đếm riêng từ lúc đặt, không có lớp lúc đặt: lớp 1 ở +1000 ms, lớp 2 ở +2000 ms), tối đa 2 lớp (dưới ngưỡng nổ 3 của Độc Tích Lớp); không chậm (B11). Số **2,3** ở mọi pha tung, quái đứng yên trong vùng hết 5 s, `defense` 0. Cách tính: độc chạy hết +7000 ms, nhịp 500 ms từ +1500 ms, đúng 12 nhịp: 1 nhịp 1 lớp + 11 nhịp 2 lớp = 0,1 + 2,2 = 2,3 (`569660a1`: mốc thêm lớp của vùng dùng `TIME_EPS` nên không rơi nhịp) [TẠM] |
| 30 | Nút `loi1.f1` (rẽ · Lối Độc Lan) | Vùng Hồi 🧪❤ | mọi vũ khí (chiêu phụ, không chia dạng a / b / c) | 22 | 9 s (9000) | 2,5 | — | hồi 1 % `maxHp` mỗi nhịp 500 ms × 10 nhịp = 10 % | chiêu phụ vào kho, gắn ô K / L / Space (AC-097-9-9); vùng quanh mình bán kính 160 (2,5 ô) trong 5 s: mọi bạn trong vùng (gồm mình, không tính pet) hồi 1 % `maxHp` mỗi nhịp 500 ms, 10 nhịp = 10 %; không tức thì, không hồi đầy máu một lần; nhiều vùng cùng lúc: B12 [TẠM] |

### 3.2 Nút Độc Chồng (`loi2.1`) và Vạc Lâu (`vk2.2`): quyết định theo `REVIEW-DUOC-SI-C10.md` T1, T5 (K-251231-718)
**T1, CHỐT [TẠM]:** Độc Chồng cộng 1 lớp cho chiêu Độc đặt lớp **mỗi lần dùng**; chiêu có nổ thì **ngưỡng nổ cũng +1** (Độc Tích Lớp 3 → 4, Dịch Bùng Phát 5 → 6 = trần chung); vùng **tăng lớp dần** (Vạc Bong Bóng Lớn, có `poisonEveryMs`) **không đổi**. Không có nút: giống hệt hôm nay.

**Dev sửa (Will), 1 chỗ:** `src/domain/character/classKit.ts:317` (`poisonLineFx`, mã `c151fde3`), 1 dòng thành 4 dòng; sửa theo chú thích dòng 307 và 1 ca `src/domain/character/talentsAlchemist.test.ts:115`. Không sửa `talents.json`, `classKit.json`, `sim/`; chữ nút "➕ chồng thêm 1 lớp độc" giữ nguyên.
```ts
if (tal.stack && typeof p.poisonStacks === 'number' && !p.poisonEveryMs) {
  p.poisonStacks += tal.stack;
  if (typeof p.burstAt === 'number') p.burstAt += tal.stack;
}
```
Vì sao không yếu đi: trạng thái nào không có nút mà nổ thì có nút cũng nổ (Tích Lớp: quái sẵn L lớp, L + 2 ≥ 3 ⇔ min(6, L + 3) ≥ 4; Dịch: L + 2 ≥ 5 ⇔ min(6, L + 3) ≥ 6).

Bảng 15 ô: hệ số ATK lên 1 quái đứng yên, **1 lần dùng**, độc chạy hết, `defense` 0, không đòn hiểm, đòn trực tiếp lấy giữa dải ±10 %. Đo bằng sim của `c151fde3`. "Trước" = nút đang chạy trong mã.
| Ô | Chiêu | Không nút | Trước (có nút) | **Sau (có nút)** | Biên cấp |
|---|---|---|---|---|---|
| 10a | Bong Bóng Ngủ Gật | 2,0 | 3,0 | **3,0** | 1,8–4,4 |
| 10b | Bong Bóng Ngủ Gật (Vạc) | 1,9 | 2,9 | **2,9** | 1,8–4,4 |
| 10c | Bong Bóng Ngủ Gật (Ống Phun) | 2,0 | 3,0 | **3,0** | 1,8–4,4 |
| 20a | Độc Truyền Nhiễm | 2,2 | 3,4 | **3,4** | 0,8–5,7 |
| 20b | Độc Truyền Nhiễm (Vạc) | 2,1 | 3,3 | **3,3** | 0,8–5,7 |
| 20c | Độc Truyền Nhiễm (Ống Phun) | 2,2 | 3,4 | **3,4** | 0,8–5,7 |
| 30a | Độc Tích Lớp | 2,6 | **1,6 (yếu)** | **3,6** | 0,9–5,0 |
| 30b | Độc Tích Lớp (Vạc) | 2,5 | **1,5 (yếu)** | **3,5** | 0,9–5,0 |
| 30c | Độc Tích Lớp (Ống Phun) | 2,6 | **1,6 (yếu)** | **3,6** | 0,9–5,0 |
| 40a | Vạc Bong Bóng Lớn | 8,9 | **10,6 (vượt biên)** | **8,9** | 3,6–10,5 |
| 40b | Vạc Bong Bóng Lớn (Vạc) | 7,4 | **6,2 (yếu)** | **7,4** | 3,6–10,5 |
| 40c | Vạc Bong Bóng Lớn (Ống Phun) | 7,4 | **6,2 (yếu)** | **7,4** | 3,6–10,5 |
| 50a | Dịch Bùng Phát | 3,0 | 4,0 | **4,0** | 3,0–14,0 |
| 50b | Dịch Bùng Phát (Vạc) | 2,8 | 3,8 | **3,8** | 3,0–14,0 |
| 50c | Dịch Bùng Phát (Ống Phun) | 2,8 | 3,8 | **3,8** | 3,0–14,0 |

Kết quả: ô yếu đi **5 → 0**, ô vượt biên **1 → 0**, 12 ô mạnh hơn (+0,9..+1,2), 3 ô mốc 40 bằng không nút. Xoay 3 chiêu Độc 60 s (10 bộ × 3 vũ khí, không tính mana): **+1 %..+28 %**, không bộ nào ≤ 0 (trước: +1 %..+34 %). Vạc + Vạc Lâu + Độc Chồng: 7,4. Độc Tích Lớp Vạc trúng 6 quái, số trên 1 quái: trước 6,5, sau 3,5 (không nút 2,5).
Đối chiếu Ben: mốc 40 khớp đúng (8,9 → 10,6; 7,4 → 6,2). Mốc 30 cùng chiều, lệch ≤ 0,11 (Ben 2,56 → 1,65; 2,46 → 1,56; 2,59 → 1,61) vì đòn trực tiếp dao động ±10 % (`world.ts`, `variance`). Xoay bộ 10+20+30 ra +25 / +28 / +27 %, Ben ghi +29 / +35 / +30 % (không rõ bộ chiêu và nhịp bấm).

| Phương án loại | Lý do (đã đo đủ 15 ô) |
|---|---|
| A: nút bỏ qua cả chiêu có nổ lẫn vùng tăng dần (1 điều kiện) | Không ô nào yếu nhưng chỉ còn 6 / 15 ô được lợi; mua 2 điểm không thấy gì ở mốc 30, 50 |
| B: nút +1 `burstAt` và +1 `poisonMax` (gợi ý Ben) | 40a vẫn 10,6 > 10,5; thêm Vạc Lâu thì 40b = 11,4 |
| C: chỉ đổi dữ liệu (`burstAt` 3 → 4, `poisonMax` 5 → 6 cho 40b, c) | 40a vẫn 10,6 (thử nhịp 960 / 970 ms, `poisonMs` 4900 / 4800: vẫn 10,6; nhịp 1000 ms kéo số không nút xuống 6,9); 40b có Vạc Lâu 9,4 không nút và 11,4 có nút; đổi cả số của bé không mua nút và câu "đủ 3 lớp" của PLAN 0B.2 |
Không có phương án chỉ đổi dữ liệu nào đạt cả 3 yêu cầu vì ngưỡng nổ phải đổi **theo việc mua nút**.

**T5, CHỐT [TẠM]: giữ Vạc Lâu như mã.** +1 s có tác dụng thật ở mốc 10 và 40 (chậm lâu thêm 1 s); ở mốc 20, 30, 50 chỉ hình ở lại lâu hơn, không làm ô nào yếu đi. Giới hạn theo mốc phải thêm mã mà không đổi gì trong trận.

**AC bị kéo theo (Celine, `US-097-DUOC-SI.md`):** AC-097-9-4 (Độc Chồng theo luật T1 trên), 7-6 (thêm ca có nút: 3 lớp mỗi lần, nổ ở ≥ 4), 7-10 (ca có nút: 3 lớp, nổ ở ≥ 6), 7-8 (Độc Chồng không đổi vùng), dòng `loi2.1` của bảng nút. Cần soát thêm: câu mô tả dài của chiêu ghi "đủ 3 lớp" / "đủ 5 lớp" lệch 1 khi có nút.
**TC bị kéo theo (Tiara, `TC-097-DUOC-SI.md`):** TC-097-9-4 (thay câu `stack` +1 → `poisonStacks` +1 cho mọi chiêu), thêm ca có nút cho TC của AC-097-7-6, 7-8, 7-10 (số ở bảng trên). Helen đo S97-23 theo cột "Sau".

## 4. Đối chiếu biên theo mốc
Script kiểm 32 / 32 dòng (30 ô + 2 chiêu phụ mục 3.1): mana, hồi chiêu, sát thương (khi có), tầm nằm trong biên mục 2 (cả 3 nghề cũ lẫn 4 nghề; ô có nổ kiểm trên **combo**); khuôn a / b / c; trần lớp độc và trần buff; tổng hồi của Vùng Hồi so biên `healTeamPct` 0,04–0,15; δ tầm của Độc Xa / Ống Dài (mục 7); 3 luật bản sắc; bảng đòn thường (mục 6). Vi phạm: **0**; kiểm thử ngược (mana 99, δ tầm 0,5) script báo vi phạm đúng (δ 0,5 vượt biên cấp 10: 7 × 1,5 = 10,5 > 10). Script ghi chú (không phải vi phạm): Dịch Bùng Phát b / c một lần dùng 2,8, dưới sàn biên cấp 50 là 3,0; combo 6,3 trong biên.
| Mốc | 💧 Dược Sĩ (6 ô) | ⏱ Dược Sĩ | Sát thương Dược Sĩ (ô có sát thương) | Tầm | Kết quả |
|---|---|---|---|---|---|
| 10 | 14–16 | 4–6,8 s | 1,9–2,0 | 2,25–7 | trong biên |
| 20 | 18–22 | 6–6,8 s | 2,1–2,2 | 2,5–7 | trong biên (biên 0,8–5,7) |
| 30 | 24–26 (chiêu phụ 20 / 22) | 8–10,1 s (chiêu phụ 8 / 9 s) | combo 3,5–3,6 (1 lần dùng 2,5–2,6); chiêu phụ Vạc Độc 2,3, Vùng Hồi hồi 10 % | 2,5–6 (chiêu phụ 3 / 2,5) | trong biên |
| 40 | 34–38 | 14–15,8 s | 7,4–8,9 (v1.01 ghi 5,0–6,0: thiếu phần độc chạy tiếp sau vùng, K4; v1.03: 9,0 → 8,9 do nhịp 950 ms, mục 1) | 3,5–6 | trong biên (biên 3,6–10,5) |
| 50 | 46–48 | 20–22,6 s | combo 6,3–6,5 (1 lần dùng 2,8–3,0) | 4–6 | trong biên |
Vị trí trong biên (sửa v1.02; câu v1.01 "nửa dưới mỗi cấp" không đúng cho cấp 30 và 40): cấp 10 / 20 / 50 nằm nửa dưới (cấp 10 sát sàn: 1,9 so với 1,8); cấp 30 combo 3,5–3,6 nằm nửa trên của 0,9–5,0 nhưng một lần dùng 2,5–2,6 nằm nửa dưới; cấp 40 (7,4–8,9 so với 3,6–10,5) nằm nửa trên vì độc chạy tiếp khoảng 4,7 s sau khi vùng tắt, và chỉ đúng khi quái đứng trong vùng hết 6 s. Cấp 40 nặng hơn combo cấp 50 (6,3–6,5): chuyển Helen S97-23 xem có cần hạ `poisonMax` hoặc nâng `poisonEveryMs` (cách ghi ở review Ben K4); BA không hạ trước khi có số đo, vì AC-097-7-8 đã trích tham số nhịp và tối đa 6 / 5 lớp (v1.03: nhịp 950 / 1150 ms, giữ 6 / 5 lớp).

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
Ống Phun: chùm 5 bong bóng tỏa tối đa 3° (`spreadDeg` 0,75 là góc giữa hai viên kề nhau; K1, mục 7) để 5 bong bóng cùng trúng 1 quái ở 2–4 ô; góc rộng hơn thì hệ số 0,14 × 5 là trần, không phải số thật. Hai chỗ **theo PLAN 0B.1, ngoài biên đòn thường cũ** (không phải lỗi số): Ống Phun tầm 4 ô (vũ khí xa cũ 5–7) và Vạc vùng bán kính 128 (vũ khí gần cũ 60–86). Giữ nguyên PLAN, ghi để Helen và Ben thấy.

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
| `spreadDeg` chùm 5 bong bóng (K1) | **Chiêu Độc và đòn thường Ống Phun (10c, 20c, 30c, 50c): 0,75** (góc giữa hai viên kề nhau, chùm 5 viên tỏa 3°, đủ để 5 bong bóng cùng trúng 1 quái ở 2–4 ô); chỉ **bong bóng giữa mang độc**, không thêm trạng thái theo lần phun. **Chùm buff (10c, 20c, 30c Y dược, 40c Phước): `spreadDeg` 60 = góc toàn phần, nửa góc 30° [TẠM]** để tìm bạn trong chùm (3° quá hẹp để trúng bạn). BA áp cùng luật cho 30c, 50c (review Ben chỉ nêu 10c, 20c) | Ben K1: khoá tuỳ chọn mới, vắng = đường cũ; khoá `spreadDeg` đã có ở `combat.json` (8–30°) |
| Độc Truyền Nhiễm a (K2) | `bounces` 2 (3 quái, gồm quái trúng đầu); **bỏ qua quái viên này đã trúng** (luật có sẵn của `bounce_shot`); quái đã dính độc từ trước **vẫn có thể nhận** | Ben K2; thay câu "bỏ qua quái đã dính độc" (luật mới) ở v1.01 |
| Nút `loi1.1` Độc Xa (Q-Kane-2) | `range` là **× (1 + δ)** của `rangeTiles` (Ben Q-Ben-4), chỉ chiêu có `rangeTiles` (dạng a, c của chiêu Độc; dạng b là vùng `aheadTiles`, không đổi). **Đề xuất δ = 0,05 (+5 %)** thay 0,5 (+50 %): +50 % làm 7 → 10,5 ô (cấp 10, biên 10; cấp 20, biên 9), 6 → 9 (cấp 30 biên 6,34; cấp 50 biên 8,5) = vượt biên; δ lớn nhất còn trong biên mọi ô là 0,0567 (cấp 30: 6 × 1,0567 = 6,34). δ 0,05 cho 7 → 7,35; 6 → 6,3; 4 → 4,2 (+0,2..0,35 ô, gần "+0,5 ô" của nút cùng loại ở nghề khác: Sét Tầm, Roi Dài) | script (mục 9) kiểm tầm sau nút ≤ biên cùng cấp, 3 và 4 nghề. [TẠM], Helen đo S97-23 xem bé có thấy được |
| Nút `vk3.1` Ống Dài (Q-Kane-2) | Cầm Ống Phun: chùm thêm 1 bong bóng (5 → 6) và `range` **× 1,05** (δ 0,05, như Độc Xa): tầm 4 → 4,2. Chùm 6 thì hệ số trực tiếp chiêu dạng c tăng 6 ÷ 5 (+20 %), vẫn trong biên sát thương; nút làm dạng c vượt dạng a về hệ số trực tiếp (ví dụ 10c 1,2 so 1,0), chấp nhận vì là thưởng nút (giá 3), Helen đo | script kiểm sát thương sau nút ≤ biên |
| Buff Dược Sĩ gặp vật bổ trợ K-393 (M1) | Cùng loại: **lấy lớn nhất, không nhân** (quyết định Jarvis 31/12; Ben TECH §11.3 đề xuất cùng hướng). K-393 sát thương `BUFFS.damage.amount` 0,3 = trần Dược Sĩ 0,30 nên mức tối đa vẫn +30 %; giữ luật bản sắc mục 2 | PD-666 chỉ nói nguồn Dược Sĩ; tránh Hộ vệ 1,3 × 1,3 × 1,3 ≈ 2,2 |
| Pet, boss | pet không thừa hưởng buff (SPRINT H1); boss: số độc giữ nguyên, chậm boss do Ben | S97-01, S97-02 |

## 8. Chuyển Ben (S97-02): câu hỏi về hành vi, không phải số
Số trong bảng dựa trên giả định ghi ở cột "Giả định"; Ben xác nhận hoặc đổi, BA sửa số theo.
| # | Câu hỏi hành vi | Giả định đã dùng cho số |
|---|---|---|
| B1 | 💤 ngủ gật có choáng quái không? | Chỉ là hình, không choáng (nếu choáng, sát thương cấp 10 phải xét lại) |
| B2 | `poisonUntil` là một mốc cho mọi lớp hay mỗi lớp một mốc? | Mọi lớp chạy hết thời gian (công thức tổng ở mục 1); thêm lớp làm mới mốc chung. **v1.03:** nhịp thêm lớp của vùng đếm riêng từ lúc đặt, không có lớp lúc đặt (TECH §11.5 B2a, B2b) |
| B3 | Độc Truyền Nhiễm: "3 quái" gồm quái trúng đầu không? Khoảng nhảy, quái đã dính độc có bị nhảy lại? | Gồm quái đầu; nhảy trong 192 (3 ô); bỏ qua quái viên này đã trúng (luật có sẵn của `bounce_shot`, review Ben K2); quái đã dính độc từ trước vẫn nhận |
| B4 | Nổ: đủ 3 lớp (Độc Tích Lớp) thì lớp về 0 hay giữ? Dịch Bùng Phát: quái kề nhận 2 lớp rồi nổ tiếp, trần nổ chuyền? | Nổ 1 lần mỗi lần đủ lớp, lớp về 0; Dịch Bùng Phát tối đa 3 lần nổ cho cả lần dùng, gồm lần đầu (chống vòng lặp) |
| B5 | Buff dạng a ném cho "1 bạn": chọn bạn nào (gần nhất, đang nhắm)? Không có bạn trong tầm thì áp lên mình? Dạng b (vùng quanh mình) và c (chùm) tìm bạn bằng hành vi nào đã có (`slow_zone`, `rain`), hay hành vi mới? | Chọn bạn gần nhất trong tầm (không pet, không bạn ngã, PD-668); hết bạn thì áp lên mình; b, c dùng vùng bán kính như ở cột Tầm |
| B6 | "+25 % tốc độ" là tốc độ di chuyển hay tốc độ đánh? "+25 % phòng thủ" tính thế nào? | Tốc độ di chuyển (`baseSpeed` × 1,25); phòng thủ = `def` × 1,25 [TẠM], không `dmgTakenMul` (PD-672), chờ Ben K-656 |
| B7 | Vạc Bong Bóng Lớn thêm 1 lớp mỗi 1000 / 1200 ms (v1.03: 950 / 1150 ms, D1) cho quái trong vùng: dùng `slow_zone` + trạng thái độc, hay cần tham số mới? | Một tham số "thêm lớp mỗi N ms" trên vùng; nếu không có, nói Kane để đổi thành "1 lớp ngay khi vào vùng" và tính lại |
| B8 | Đòn thường: khoá `ranged` có `aoeRadius` (Bình Ném nổ 1 ô)? Có `count` 5 cho Ống Phun, `rangeTiles` 4? Chùm 5 bong bóng có xuyên không? | Chỉ dùng khoá `ranged` sẵn có (`count`, `spreadDeg`, `rangeTiles`); nổ 1 ô là tham số mới nếu cần |
| B9 | Sát thương độc có nhân `classIdentity.dmgMul` và cộng crit không? Có thuộc hệ Độc dược để ăn khắc `strongMul` 1,25 khi cờ `elements` bật? | Nhân ATK như chiêu thường, không crit; ăn khắc hệ như chiêu hệ khác |
| B10 | Phước Vô Tận đếm "bạn" có tính mình, có tính pet không? | Tính mình, không tính pet |
| B11 | Vạc Độc (`loi1.f0`) dựng bằng `slow_zone`: vùng có bắt buộc chậm không? | Không chậm (ASCENDANCY chỉ ghi "vùng độc nhẹ"); nếu `slow_zone` bắt buộc có `slowMul` thì dùng 0,6 (nhẹ nhất trong biên 0,25–0,6) và nói Kane |
| B12 | Vùng Hồi (`loi1.f1`): `healTeamPct` có phải tỉ lệ `maxHp` (0,1 = 10 %) không? Hai vùng hồi của 2 Dược Sĩ chồng nhau thì cộng hay lấy lớn nhất? | Tỉ lệ `maxHp`; 1 % mỗi nhịp × 10 nhịp = 10 % (trong biên 0,04–0,15 của `healTeamPct` hiện có); chồng vùng: lấy lớn nhất (như buff, mục 7), chờ Ben |

## 9. Lệnh kiểm và tệp
- Script kiểm (tệp tạm của thẻ K-251231-650, mở rộng ở K-251231-668, **không đưa vào repo**, như SAT-THU): `/Users/harry/.claude/jobs/51cfd598/tmp/kn650work/duocsi_check.py` (dùng `bounds.py` cùng thư mục để tính biên).
- Lệnh: `python3 /Users/harry/.claude/jobs/51cfd598/tmp/kn650work/duocsi_check.py --code <worktree origin/release/0.9.7> --doc Docs/product/DUOC-SI-SKILL-NUMBERS.md`. Kết quả mong đợi: `Ô kiểm: 32 / 32 · vi phạm: 0`, thoát mã 0 (kèm 2 dòng GHI CHÚ về 1 lần dùng 2,8 của Dịch Bùng Phát b / c). Script cũng đối chiếu từng dòng bảng mục 3 và 3.1 với dữ liệu trong script và đòi nhãn [TẠM] ở mọi ô. `--emit` in lại 30 + 2 dòng bảng.
- Ngoài phạm vi bảng này: chỉ số gốc `baseStats` / `growth` của Dược Sĩ (S97-12), bộ đồ (S97-04), cây Trấn Phái.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.08 | 2026-12-31 | K-251231-748, theo `569660a1` (Will): Vạc Độc tổng 2,2 ± 0,1 → **2,3**, đúng 12 nhịp ở mọi pha (mục 3.1, 4); số khác không đổi | (BA) Celine |
| v1.07 | 2026-12-31 | `REVIEW-DUOC-SI-C10.md` T1, T5 (K-251231-718): +mục 3.2. T1: Độc Chồng +1 lớp và +1 ngưỡng nổ, không áp vùng tăng lớp dần (ô yếu 5 → 0, vượt biên 1 → 0; 1 chỗ mã `classKit.ts:317`). T5: giữ Vạc Lâu. Bảng mục 3, 3.1 không đổi số. Kéo theo AC-097-9-4, 7-6, 7-8, 7-10 (Celine) và TC cùng mã (Tiara) | (BA) Kane |
| v1.06 | 2026-12-31 | PD-687 (K-251231-715): đổi tên nút `loi1.1` «Độc Gần» → «Độc Xa», `loi1.f1` «Phước Hồng» → «Vùng Hồi»; id, số, tác dụng không đổi | Mia (PO-1) |
| v1.05 | 2026-12-31 | Đính chính `spreadDeg` (quyết định Jarvis 31/12, D-5 của Helen 391d50f9): đạn (đòn thường và chiêu Độc Ống Phun) là góc giữa hai viên **0,75** (chùm 5 viên tỏa 3°), không phải 3 toàn phần; chùm buff 60 toàn phần không đổi. Ghi rõ trần 3 lần nổ Dịch Bùng Phát tính cho cả lần dùng, gồm lần đầu (P1 của Ben). Không đổi số cân bằng khác. TC bị kéo theo: xem `US-097-DUOC-SI.md` mục 6.10 (K-251231-708) | (BA) Celine |
| v1.04 | 2026-12-31 | Chỉ đổi cách ghi `spreadDeg` thành **góc toàn phần** (quyết định Jarvis 31/12, `REVIEW-TC-097-V102.md` của Helen; dữ liệu 106e7bcb): chùm buff `spreadDeg` 60 (nửa góc 30°), chùm độc / đòn thường ≤ 3. Không đổi số nào khác. **TC của Tiara bị kéo theo:** TC 3-1, 3-14, 6-5, 6-7, 7-4, 7-7, 7-9, 7-12-06 / 12 / 18 / 24, mục "Mỗi dòng" của 7-12 và nhãn [TẠM-K1] ở đầu TC (đọc `spreadDeg` 60, nửa góc 30°); TC 7-3, 7-5, 7-6, 7-10, 7-12-03 / 09 / 15 / 27 (≤ 3 là toàn phần, bỏ chữ "nửa góc") (K-251231-700) | (BA) Celine |
| v1.03 | 2026-12-31 | Theo `TECH-DUOC-SI-097.md` v1.04 mục 11.5 (Ben, @44d7bfed) + quyết định Jarvis 31/12 (K-251231-689). **B2:** vùng độc đếm nhịp riêng từ lúc đặt (lớp k ở +k × N ms; không có lớp lúc đặt; mốc trùng lúc vùng tắt bị bỏ); nhịp 500 ms của quái đếm từ lần dính đầu; số Vạc Độc ghi **2,2 ± 0,1** kèm cách tính (12 nhịp: 0,1 + 11 × 0,2 = 2,3; rơi 1 nhịp mép hạn = 2,1; mô hình 600 pha: 2,3 ở 320 pha, 2,1 ở 280 pha). **D1 (Jarvis chốt):** nhịp Vạc Bong Bóng Lớn dạng a 1000 → **950 ms**, dạng b / c 1200 → **1150 ms**; giữ 6 / 5 / 5 lớp; tổng **8,9 / 7,4 / 7,4** (v1.02: 9,0 / 7,4 / 7,4), giả định quái đứng yên trong vùng, `defense` 0, cách tính từng nhịp ghi ở 3 ô mốc 40; 3 ô + 1 ô chiêu phụ sửa, 28 ô còn lại giữ nguyên. Mục 1 (công thức tăng lớp dần), 4 (biên cấp 40), B2, B7 sửa theo. Script kiểm mở rộng mô hình rời rạc nhịp riêng (đỉnh lớp, số lớp theo mốc, tổng cố định giữa 600 pha hoặc trong ± 0,1): 32 ô, vi phạm 0. **AC / TC bị kéo theo (không sửa ở đây): Celine sửa AC-097-7-8 (tham số 950 / 1150 ms, tổng 8,9 / 7,4 / 7,4, lớp 1 ở +950 / +1150 ms, bỏ "lớp 1 lúc đặt"), AC-097-9-22 (kết quả 2,2 ± 0,1; lớp 1 ở +1000, lớp 2 ở +2000 ms), AC-097-9-9 (giữ mốc chung cho vùng hồi, soát câu "đúng bội 500 ms" của vùng độc), dòng C9 và Q-Ben-8 của `US-097-DUOC-SI.md`, bảng điền số 7-8 / 9-22 ở US; Tiara sửa TC 7-8 (đo lớp theo mốc 950 / 1150, 8,9 / 7,4), TC 9-22 (đọc `poisonStacks` 0 / 1 / 2 theo [0,+1000) / [+1000,+2000) / từ +2000 ms; tổng 2,2 ± 0,1), TC 9-9 (không đổi số, soát ca mốc chung vs vùng độc)** | (BA) Kane |
| v1.02 | 2026-12-31 | Theo `REVIEW-DUOC-SI-NUMBERS.md` v1.00 + Q-Kane-2 (K-251231-668): **K1** +`spreadDeg` ≤ 3° chùm 5 bong bóng (10c, 20c, 30c, 50c, đòn thường Ống Phun), chùm buff 30° [TẠM], chỉ bong bóng giữa mang độc; **K2** sửa câu nảy 20a (bỏ qua quái viên này đã trúng); **K3** cột Sát thương ô có nổ là combo, thêm số 1 lần dùng (2,6 / 2,5 / 2,6; 3,0 / 2,8 / 2,8); **K4** Vạc Bong Bóng Lớn 6 → 9,0 và 5 → 7,4 / 7,4 theo ∫ số lớp, ghi cách tính, sửa câu "nửa dưới biên" ở mục 4; **Q-Kane-2** +mục 3.1 2 dòng `loi1.f0` Vạc Độc (2,2) và `loi1.f1` Phước Hồng (hồi 10 %), Độc Gần / Ống Dài δ 0,5 → **0,05** (+50 % vượt biên cấp 10, 20, 30, 50), mục 7; luật K-393 lấy lớn nhất (mục 2, 7); +B11, B12; script 32 / 32. **AC cần Celine sửa (ngoài phạm vi thẻ):** 9-4 và 9-21 (δ 0,5 → 0,05), 9-9 và 9-22 (điền số mục 3.1), 3-1, 3-14, 6-5, 6-7, 7-3..7-5, 7-7, 7-9 (chùm: `spreadDeg`, chỉ bong bóng giữa mang độc), 7-4 / 7-6 (số 1 lần dùng); 7-8 giữ tham số. Số các ô khác không đổi | (BA) Kane |
| v1.01 | 2026-12-31 | Theo PD-666..673 (K-251231-663): Giáp bỏ `dmgTakenMul` × 0,8, ghi hướng `def` × 1,25 [TẠM] chờ Ben K-656 (mục 2, 7, 8 B6); +ghi cộng dồn tới trần +30 % và ca 1 / 2 / 3 nguồn (PD-666), trần lớp độc 6 và quá trần (PD-667), cách nhận bình a / b / c (PD-668, B5), Mưa Thuốc Thần và Phước Vô Tận ca n = 5 / 6 (PD-669); 30 ô bảng mục 3 không đổi số | (BA) Kane |
| v1.00 | 2026-12-31 | Bản đầu: biên 4 nghề (3 cũ + Sát Thủ) theo cấp 10–50 trên `release/0.9.7`, 30 ô (mana, hồi chiêu, tầm, sát thương, độc / buff), đòn thường 3 vũ khí, luật độc + buff + trần, 10 câu chuyển Ben, script kiểm 30 / 30, nhãn [TẠM] (K-251231-650, S97-03) | (BA) Kane |
