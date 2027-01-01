Phiên bản: v1.01 · 2027-01-01

# Số cân bằng · 1.0.1 (đội 4–6 bé) và 1.0.2 (Giữ Cổng)

Thẻ K-260101-38 · (BA) Kane (BA-2). Nguồn: `US-101-DOI-4-6.md` v1.01, `US-102-GIU-CONG.md` v1.02, `PO-DECISIONS.md` v1.113 (PD-873..891), mã `origin/rc/0.9.9` @ `e5265a96` (`combat.json` `partyScale`, `liveRules`, `bossDifficulty`; `world.ts`, `enemy.ts`, `boss/base.ts`, `party.ts`).

**Mọi số mới trong tài liệu này là ĐỀ XUẤT CHƯA ĐO.** Chưa chạy mô phỏng, chưa chơi thử. Hàng 1, 2, 3 bé và số của các nghề giữ nguyên. Bảng ở `BALANCE.md` mục 11 là số cũ ngày 16/11; số đang chạy là bảng trong `combat.json` @ `e5265a96`, chép ở dưới.

## Phần 1 · Đội 4, 5, 6 bé

### 1.1 Quái và trùm (`partyScale` khoá "4", "5", "6"; `liveRules.partyCreepMul`)

| Trường | 1 (có) | 2 (có) | 3 (có) | **4** | **5** | **6** | Công thức / lý do |
|---|---:|---:|---:|---:|---:|---:|---|
| `enemyCountMul` | 1 | 1,5 | 2 | **2,25** | **2,5** | **2,75** | +0,25 mỗi bé (nửa nhịp cũ): giữ máy chủ phòng và gói mạng |
| `guardCountMul` | 1 | 1,5 | 2 | **2,25** | **2,5** | **2,75** | như số quái |
| `groupSizeAdd` | 0 | 0 | 1 | **1** | **1** | **1** | nhóm to hơn nữa thì bé bị vây |
| `enemyHpMul` | 1 | 2 | 3 | **3,6** | **4,2** | **4,8** | +0,6 mỗi bé; tinh anh nhận thẳng số này (mỗi bé đánh 1,0 → 0,9 / 0,84 / 0,8 phần tinh anh) |
| `partyCreepMul` | — | 0,5 | 0,33 | **0,33** | **0,31** | **0,30** | xem công thức dưới |
| Máu một quái thường (tích hai dòng trên) | 1 | 1 | 0,99 | **1,19** | **1,30** | **1,44** | |
| Việc mỗi bé = số quái × máu quái ÷ số bé | 1 | 0,75 | 0,66 | **0,67** | **0,65** | **0,66** | giữ đúng mức đội 3 |
| `enemyDamageMul` | 1 | 1,3 | 1,5 | **1,55** | **1,6** | **1,65** | +0,05: đông bạn thì mỗi bé ít bị nhắm, không tăng mạnh vì đội 3 đã khó với bot ở Đầm |
| `enemyCooldownMul` | 1 | 1,1 | 1,2 | **1,25** | **1,3** | **1,35** | nối đều +0,05 (đánh thưa hơn) |
| `enemyCapLevel` | tắt | 140 | 180 | **180** | **180** | **180** | không nâng: trần của máy chủ phòng và tin ≤ 16 KB (AC-101-7-1, 7-2) |
| `spawnerAliveMax` | 2 | 4 | 6 | **7** | **8** | **8** | chậm lại so với +2 mỗi bé |
| `spawnerTotalMax` | 5 | 10 | 15 | **17** | **19** | **21** | +2 mỗi bé |
| `spawnerIntervalMul` | 1 | 0,5 | 0,34 | **0,30** | **0,28** | **0,26** | |
| `foeRespawnRateMul` / `TotalMax` | 1 / 60 | 2 / 120 | 3 / 180 | **3 / 180** | **3 / 180** | **3 / 180** | không tăng chỗ cày |
| `hazardRateMul`, `trapChanceMul` | 1 | 1,1 | 1,2 | **1,2** | **1,2** | **1,2** | bẫy không cần theo số bé |
| `mazeSizeMul` | 1 | 1,12 | 1,2 | **1,23** | **1,26** | **1,3** | số đo 16/11: 1,35 làm đi bộ quá lâu |
| `mergeChanceMul` | 1 | 1,2 | 1,4 | **1,5** | **1,6** | **1,7** | thêm chỗ rộng cho đội đông |
| `cellSizeAdd` / `corridorWidthMin` | 0 / 1 | 0 / 2 | 1 / 2 | **1 / 2** | **1 / 2** | **1 / 2** | bề rộng cho 6 bé: Ben xác nhận (AC-101-2-3) |
| `bossHpMul` | 1 | 3 | 4,5 | **5,7** | **6,8** | **7,8** | 1,5 × số bé × hệ số chen chúc 0,95 / 0,9 / 0,87 (hệ số là đoán, kém chắc) |
| `bossDamageMul` | 1 | 1,3 | 1,5 | **1,5** | **1,5** | **1,5** | giữ: sàn công trùm đã tăng theo `enemyDamageMul` (`bossVsCreep`) |
| `bossRestMul` | 1 | 1 | 0,95 | **0,92** | **0,9** | **0,9** | trùm đánh dày hơn chút vì nhiều mục tiêu |
| `bossAdds` | 0 | 1 | 2 | **2** | **3** | **3** | |
| `bossExtraPatterns` | 0 | 1 | 1 | **1** | **1** | **1** | không thêm mẫu đòn (AC-101-5-3) |
| `maxHitPct` | 1 | 0,4 | 0,4 | **0,4** | **0,4** | **0,4** | trần của chơi đội (AC-101-5-3) |

**Công thức máu quái thường:** `partyCreepMul(n) = 0,66 × n ÷ enemyCountMul(n) ÷ enemyHpMul(n)`, làm tròn 2 số. `bossHitPctParty` 0,45, `ults` của Vừa / Khó (mã đã kẹp về mục của 3 bé) và hệ số mức Dễ / Vừa / Khó giữ nguyên.

**Một việc phải đổi mã, không chỉ thêm số (hỏi Ben):** trùm hồi `healPct` (Dễ 20 %, Vừa 25 %, Khó 30 %) khi bé ngã, **mỗi bé một lần**. 3 bé: tối đa 60 % (Dễ). 6 bé: tối đa 120 %, trùm có thể không bao giờ chết. Đề xuất với đội trên 3: mỗi lần hồi = `healPct × 3 ÷ n` (Dễ 4 / 5 / 6 bé: 15 / 12 / 10 %), tổng trần bằng đội 3.

### 1.2 Nằm chờ cứu (AC-101-4-1)

| `downedMs` | `reviveChannelMs` | `reviveHpPct` | `riseHpPct` | `reviveIframesMs` | `helpRangeTiles` / `helpCooldownMs` | `tauntMul` / `stickyMs` |
|---:|---:|---:|---:|---:|---|---|
| 12000 | 1500 | 0,4 | 0,5 | 2000 | 5 / 8000 | 1,5 / 2000 |

Áp cho 4, 5, 6 bé, y như đội 1–3: đông bạn thì người đỡ ở gần hơn sẵn rồi, và bé không phải học nhịp khác. Đây là số có sẵn, chỉ phần «4–6 bé dùng lại» là chưa đo.

### 1.3 EXP, vàng (AC-101-4-3)

- **Không thêm hệ số, không chia đầu người.** Mỗi bé trong `CREDIT_RADIUS` (14 ô) hoặc là người hạ nhận đủ phần như hiện nay; rương, nhiệm vụ, trùm giữ nguyên.
- Vì số quái tăng, mỗi bé nhận nhiều hơn ván 3 khoảng ×1,12 / ×1,25 / ×1,37 (4 / 5 / 6 bé) **nếu thời gian ván bằng nhau**; vùng chạm trần 180 thì thấp hơn.
- Ngưỡng đo: vàng và EXP mỗi bé mỗi phút ở ván 4–6 nằm trong **1,0 – 1,4 ×** ván 3 cùng vùng, cùng cấp.

### 1.4 Ngưỡng thắng (AC-101-5-2)

So cỡ n (4, 5, 6) với cỡ 3 đo **cùng công cụ, cùng seed, cùng cấp**. Mức Dễ. Mỗi ô 9 seed; 5 vùng × (mê cung + trùm).

| Chỉ số | Đạt khi |
|---|---|
| Số ván thắng | mỗi vùng ≥ số thắng của đội 3 trừ 1; cả 10 ô cộng lại không kém quá 5 ván trên 90 |
| Thời gian qua mê cung (giữa 9 ván) | 0,8 – 1,25 × đội 3 |
| Thời gian hạ trùm (giữa 9 ván) | 0,85 – 1,3 × đội 3 |
| Lần ngã mỗi bé | ≤ 1,25 × đội 3 + 0,5 |
| Vàng / EXP mỗi bé mỗi phút | 1,0 – 1,4 × đội 3 |
| Một đòn | ≤ trần máu đội hiện có |
| Lỗi | 0 NaN, 0 ván kẹt do bản đồ, số quái không vượt trần |

Cỡ chưa đo ghi TBD; trần phòng theo PD-887. Bot không biết phối hợp và ít né, nên đội 3 là mốc so, không đặt tỉ lệ thắng tuyệt đối. Việc cần trước khi đo: khung `partyBalance` chạy được 4–6 ghế (nới `MAX_PARTY`, schema `partyScale`).

### 1.5 Bé rời hẳn (PD-888, AC-101-6-3)

Gọi n là số bé lúc trước, m là số ghế còn giữ (rời hẳn hoặc vắng quá 150 giây). **Số hàng m chỉ áp từ lượt sau:**

| Thứ | Lúc bé rời | Lượt sau |
|---|---|---|
| Quái đang sống | giữ nguyên máu, công | quái sinh sau, hoặc đặt lại khi cả đội ngã: hàng m (gồm `partyCreepMul(m)`) |
| Trùm chưa bắt đầu | — | dựng theo hàng m |
| **Trùm đang đánh, còn nửa máu** | giữ nguyên, không đổi giữa trận | nếu cả đội ngã: máu tối đa mới = máu tối đa cũ × `bossHpMul(m)` ÷ `bossHpMul(n)`, máu còn = cùng tỉ lệ. Ví dụ 6 → 4: còn 50 % vẫn 50 %, tổng 7,8 → 5,7 (ít hơn 27 %). «Tỉ lệ» hiểu theo `TECH-101` mục 3.3: tỉ lệ ở đầu pha đang đánh, vì `boss.reset` đặt máu về đầu pha |
| Bản đồ, số quái đã sinh, vị trí bé | giữ nguyên | không sinh lại |
| Luật đội (tự dậy, đỡ) | giữ | còn 1 bé vẫn là luật đội; tốc quái giữ ×1 của đội (không bật ×1,4 của chơi một mình) |

Đo riêng 6 → 2, 6 → 1 (9 seed mỗi ca, rời ở giữa mê cung và ở giữa trận trùm). Đạt khi: bé còn lại qua được ≥ 6 / 9. Không đạt thì xem lại số quái còn sống trong bản đồ cỡ 6 (bản đồ không sinh lại nên đây là chỗ dễ trượt nhất).

### 1.6 AC ↔ số (US-101)

| AC | Số / mục |
|---|---|
| 101-4-1 | 1.2 |
| 101-4-2 | 1.2 (`respawnMs` 1400 giữ nguyên) |
| 101-4-3 | 1.3 |
| 101-5-1 | 1.1 |
| 101-5-2 | 1.4 |
| 101-5-3 | `maxHitPct` 0,4, `bossHitPctParty` 0,45, không mẫu đòn mới (1.1) |
| 101-6-1 | bé vào giữa: 1.1, chỉ quái sinh sau |
| 101-6-3 | 1.5 |
| 101-7-1, 7-2 | trần 180 (1.1); Ben đo 180 quái, 6 bé, hàng 3: tin lớn nhất 15.023 byte, app tự chia (`TECH-101` mục 4.1); nếu gói vượt 16 KB hoặc khung hình dưới 30 thì hạ `enemyCapLevel` trước khi đổi số khác |
| Mục 3 «Hàng cỡ đội», «Ngã» | 1.1, 1.2 |

## Phần 2 · «Giữ Cổng» (1.0.2, 1–3 bé)

Mọi số đều ĐỀ XUẤT CHƯA ĐO. Ý chính: **cổng tính bằng điểm, quái tính bằng «giây đánh», công lên bé tính bằng % máu**, nên bé cấp 1 và cấp 50 gặp cùng độ khó mà không cần bảng theo cấp.

### 2.1 Cổng

| Số | Giá trị | Lý do |
|---|---|---|
| Máu cổng | 100 điểm, như nhau mọi cấp, mọi số bé | bé thấy thanh, không thấy số |
| Quái thường hoặc quái bắn xa đánh cổng | 1 điểm mỗi 2 s | |
| Quái giáp (to) | 2 điểm mỗi 2 s | |
| Boss nhỏ | 6 điểm mỗi 3 s | |
| Chỗ đứng đánh cổng | tối đa **6 quái** cùng lúc, con sau chờ phía ngoài | chặn trường hợp cả bầy làm cổng tối trong vài giây (hỏi Ben cách làm) |
| Ngưỡng hình | sáng > 60 · mờ 31–60 · tối 1–30 | V5 đọc một lần khi vào mờ, một lần khi vào tối |
| Giờ nằm của chế độ | **8 s** (`downedMs` riêng); đỡ 1,5 s, dậy 50 % máu, bất tử 2 s | ngắn hơn 12 s của mê cung để bé không ngồi nhìn (PD-875) |

**Kiểm ràng buộc PD-875 (tính tay):** tệ nhất là đợt 3 của ba bé, 6 chỗ gồm 4 quái giáp + 2 quái thường = 10 điểm mỗi 2 s = 5 điểm / s, cổng đầy chịu được 20 s không ai giữ. Bé nằm 8 s + đi lại 4 s mất tối đa 60 điểm, cổng còn 40 (một bé: 4 điểm / s, còn 52). Cả đội ngã một lần cũng vậy. Boss nhỏ một mình: 2 điểm / s, mất 24.

### 2.2 Đợt quái

3 đợt rồi boss nhỏ (chọn 3, không 4, để một ván ngắn). Thứ tự cố định, không bốc ngẫu nhiên.

| | 1 bé | 2 bé | 3 bé | Thành phần |
|---|---:|---:|---:|---|
| Đợt 1 | 4 | 6 | 8 | toàn quái thường cận chiến |
| Đợt 2 | 6 | 9 | 12 | thêm bắn xa, khoảng ¼ số quái (1 / 2 / 3 con) |
| Đợt 3 | 8 | 12 | 16 | thêm quái giáp, ¼ số quái (2 / 3 / 4 con) |
| Nhịp ra quái | nhóm 2 mỗi 8 s | nhóm 3 mỗi 8 s | nhóm 4 mỗi 8 s | đợt 1 / 2 / 3 ra xong sau 8 / 16 / 24 s |

Quái đi hết đường từ cửa tới cổng trong **20 s**. Bé ở trong **2 ô** hoặc đánh thì quái quay sang bé; bé cách quá **3 ô** hoặc ngã thì quái về đường (AC-102-4-5).
Đứng trong ô vai **1000 ms** không đi thì được tính (AC-102-4-2; ngắn hơn giữ nút đỡ 1,5 s, dài hơn đi ngang qua một ô).

### 2.3 Sức quái theo cấp bé (AC-102-2-9, PD-882)

| Thứ | Công thức | Quái thường / bắn xa | Quái giáp | Boss nhỏ 1 / 2 / 3 bé |
|---|---|---:|---:|---:|
| Máu | S giây × trung bình «sát thương đánh thường mỗi giây» (sau giáp quái) của các bé có mặt lúc quái ra | S = 2,5 | S = 4 | S = 30 / 50 / 70 |
| Sát thương lên bé | % máu tối đa của **chính bé bị đánh** | 6 % | 8 % | 12 %, báo trước ≥ 1 s, không đòn chí tử |

- Không dùng cấp trong máu và công, nên đội lệch cấp không cần luật riêng: bé cấp cao hạ nhanh hơn và đỡ cho bạn; bé cấp thấp không bị một đòn quá 12 %.
- Cấp chỉ chọn **hình và kiểu đánh** của quái, lấy theo bé cấp **thấp nhất** trong đội: 1–10 Rừng, 11–20 Mỏ, 21–30 Đầm, 31–40 Thành Cổ, 41–50 Lâu Đài.
- Chiêu, pet, cây, đồ tốt là phần làm ván dễ hơn cho bé đã chơi lâu. Có quá dễ hay không phải đo (2.6).
- Bé vào giữa chừng hoặc rời: số quái, boss và trung bình sát thương tính lại **từ đợt sau**; quái đang sống giữ nguyên (AC-102-7-7, PD-888).

### 2.4 Một ván dài bao lâu

Đích **3–5 phút**, hợp bé 5–10 tuổi. Ước tính một bé: theo bảng 2.2 là 16 con thường và bắn xa × 2,5 s + 2 con giáp × 4 s = 48 s, boss 30 s, cộng lại 78 s đánh liên tục; nhân 2 cho di chuyển, thêm quái đi đường và 4 lần chuẩn bị, khoảng 4 phút. Ba bé: mỗi bé khoảng 32 s quái + 23 s boss, ván cũng khoảng đó.

### 2.5 Thưởng

| Lần thắng | Mỗi bé có mặt nhận (L = cấp của bé đó) | Cấp 1 / 10 / 20 / 30 / 40 / 50 |
|---|---|---|
| Đầu tiên | **150 + 45 × L** vàng, danh hiệu «Người Giữ Cổng» | 195 / 600 / 1050 / 1500 / 1950 / 2400 |
| Thắng lại | **50 + 15 × L** vàng | 65 / 200 / 350 / 500 / 650 / 800 |

Không EXP, không đồ, không trang sách, không rương ở cả hai lần.

**Vì sao thắng lại thấp hơn mê cung thường:** thu một lượt mê cung lấy từ `BALANCE.md` mục 5 (≈ 30 quái + 4 rương + 1 hợp đồng: 670 / 1300 / 2100 / 3000 / 4100 vàng ở cấp 10 / 20 / 30 / 40 / 50). Đó là **ước tính cũ, không phải số đo trên 0.9.9**. Giả sử lượt thường chậm tới 8 phút:

| Cấp | 10 | 20 | 30 | 40 | 50 |
|---|---:|---:|---:|---:|---:|
| Mê cung thường, vàng / phút | 84 | 163 | 263 | 375 | 513 |
| Giữ Cổng thắng lại, ván 5 phút | 40 | 70 | 100 | 130 | 160 |
| Giữ Cổng thắng lại, ván 3 phút | 67 | 117 | 167 | 217 | 267 |

Thấp hơn ở mọi ô trong bảng. Đo lại: vàng / phút Giữ Cổng ≤ 0,8 × mê cung thường cùng cấp, dùng thời gian ván Giữ Cổng **ngắn nhất** đo được.

### 2.6 Cách đo (AC-102-2-5)

Bot 1, 2, 3 bé × cấp 5, 20, 40 × 9 seed; thêm một ca đội lệch cấp (5 + 40) và ca một mình mỗi nghề ở cấp 5.

| Bot | Đạt khi |
|---|---|
| Bot thường (đánh, đỡ, dùng chiêu) | thắng ≥ 7/9; giữa 9 ván dài 3–5 phút; cổng còn 30–80 điểm; ≤ 3 lần ngã mỗi bé |
| Bot «bé nhỏ» (chỉ đánh thường, chậm 1 s, cấp 5, một mình) | thắng ≥ 5/9 |
| Bot đứng yên | thua 9/9 (cổng phải có ý nghĩa) |

Nếu bot thường giữ cổng trên 80 điểm ở cấp cao thì tăng S, không đổi máu cổng. Nếu bot «bé nhỏ» trượt thì giảm số quái đợt 3 trước.

### 2.7 AC ↔ số (US-102)

| AC | Số / mục |
|---|---|
| 102-2-4 | 2.2 (số quái), 2.3 (máu, công) |
| 102-2-5 | 2.4, 2.6 |
| 102-2-9 | 2.3 |
| 102-3-2, 3-4 | 2.1 (cổng không tự đầy) |
| 102-3-3 | 2.1 ngưỡng hình |
| 102-4-2 | 2.2 (1000 ms) |
| 102-4-5 | 2.2 (2 ô / 3 ô) |
| 102-4-7 | 2.1, 2.3 (boss nhỏ) |
| 102-4-8 | 2.2 (3 đợt) |
| 102-5-7, 5-9 | 2.1 (8 s, 6 chỗ, phép kiểm) |
| 102-6-1 | 2.5 lần đầu |
| 102-6-4 | 2.5 thắng lại |
| 102-7-7 | 2.3 (từ đợt sau) |
| Mục 2.3 «số quái và máu boss theo cỡ đội» | 2.2, 2.3 |

## Phần 3 · Việc phải đo, câu còn mở

**Kém chắc nhất:** (1) hệ số chen chúc của máu trùm 4–6 bé; (2) ca 6 → 1 trong bản đồ cỡ 6; (3) số S và thời gian ván Giữ Cổng; (4) vàng mê cung thường (ước tính cũ).

**Đo trước khi chốt:** mục 1.4, 1.5, 2.6 và vàng / phút ở 2.5. Chưa đo thì ca tương ứng ghi TBD, không ghi Đạt.

**Hỏi Ben:** trần hồi máu trùm cho đội trên 3 (1.1); 6 chỗ đứng quanh cổng; quái lấy máu theo sát thương mỗi giây của đội (`TECH-101` mục 9 đã ước 0,5 Dev cho sức mạnh theo cấp).

**Cho Mia (không trả lời thì làm theo mặc định):**

| Mã | Câu hỏi bằng lời thường | Mặc định |
|---|---|---|
| Q-K1 | Trùm được hồi máu mỗi khi một bé ngã lần đầu. Đội 4–6 bé có hạ mỗi lần hồi để tổng không hơn đội 3 bé không? | Hạ: mỗi lần `healPct × 3 ÷ n` |
| Q-K2 | Giữ Cổng thắng lần đầu cho bao nhiêu? | 150 + 45 × cấp vàng và danh hiệu, không EXP |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-01 | K-260101-38: phần 2 Giữ Cổng, phần 3 việc phải đo và câu cho Mia; mục 1.5, 1.6 khớp TECH-101 | (BA) Kane |
| v1.00 | 2027-01-01 | K-260101-38: phần 1 đội 4–6 bé (đề xuất chưa đo) | (BA) Kane |
