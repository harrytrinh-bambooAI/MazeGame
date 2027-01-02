Phiên bản: v1.08 · 2027-01-02

# Số cân bằng · 1.0.1 (đội 4–6 bé) và 1.0.2 (Giữ Cổng, Giữ Đèn)

Thẻ K-260101-38, K-260101-67 · (BA) Kane (BA-2). Bản v1.02 theo PD-904..940 (`PO-DECISIONS.md` v1.117), `US-102-GIU-DEN.md` v1.03, `US-102-GIU-CONG.md` v1.06, `TECH-102-GIU-CONG.md` v1.00; số đọc ở `bdc390ae`. Nguồn: `US-101-DOI-4-6.md` v1.01, `US-102-GIU-CONG.md` v1.02, `PO-DECISIONS.md` v1.113 (PD-873..891), mã `origin/rc/0.9.9` @ `e5265a96` (`combat.json` `partyScale`, `liveRules`, `bossDifficulty`; `world.ts`, `enemy.ts`, `boss/base.ts`, `party.ts`).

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
| Nhịp ra quái | 3 / 4 / 5 nhóm, mỗi 15 s | 3 / 4 / 5 nhóm, mỗi 15 s | 3 / 4 / 5 nhóm, mỗi 15 s | đợt 1 / 2 / 3 ra xong sau 30 / 45 / 60 s (v1.04, 2.8) |

Số con từng loại (cận chiến / bắn xa / giáp) chép ở mục 3.3; đợt 3 cũng có ¼ bắn xa. Nghỉ giữa đợt **không có đồng hồ** (PD-876): đợt bắt đầu khi bé chọn chỗ (1000 ms) hoặc đội trưởng chạm ▶.

Quái đi hết đường từ cửa tới cổng trong **20 s**. Bé ở trong **2 ô** hoặc đánh thì quái quay sang bé; bé cách quá **3 ô** **và** đã 3 s không trúng đòn (v1.03), hoặc bé ngã, thì quái về đường (AC-102-4-11, 4-12).
Đứng trong ô vai **1000 ms** không đi thì được tính (AC-102-4-2; ngắn hơn giữ nút đỡ 1,5 s, dài hơn đi ngang qua một ô).

**Quái bắn xa (PD-932, CHƯA ĐO)** — thay cho khoảng 3 ô ở trên, chỉ với quái bắn xa:

| Số | Giá trị | Căn cứ (1 ô = 64 px) |
|---|---|---|
| Quay sang bé | bé trong 2 ô, hoặc quái trúng đòn của bé (từ bất kỳ khoảng nào) | như quái cận chiến |
| Bỏ bé | bé cách **quá 7 ô** **và** đã **3 s** không trúng đòn của bé đó (mỗi lần trúng tính lại 3 s); bé ngã hoặc ẩn thân thì bỏ ngay | 7 ô = `sightTiles` của quái bắn xa; = tầm cung / nỏ / quyền trượng của bé (`ranged.rangeTiles` 7); = `triggerTiles` 6 + 1 ô đệm, như cận chiến 2 → 3 ô |

Mặc định 6 ô của US và TECH bằng đúng `triggerTiles` 6, chưa «lớn hơn tầm bắn» như PD-932 đòi, và ngắn hơn cung của bé; vì vậy đổi thành 7 ô. 3 s giữ nguyên (đủ cho quái 80 px/s đi gần 4 ô).

### 2.3 Sức quái theo cấp bé (AC-102-2-9, PD-882)

| Thứ | Công thức | Quái thường / bắn xa | Quái giáp | Boss nhỏ 1 / 2 / 3 bé |
|---|---|---:|---:|---:|
| Máu | S giây × trung bình «sát thương đánh thường mỗi giây» (sau giáp quái) của các bé có mặt lúc quái ra | S = 2,5 | S = 4 | S = 20 / 50 / 70 |
| Sát thương lên bé | % máu tối đa của **chính bé bị đánh** | 3,5 % | 5 % | 6 %, báo trước ≥ 1 s, không đòn chí tử |

- Không dùng cấp trong máu và công, nên đội lệch cấp không cần luật riêng: bé cấp cao hạ nhanh hơn và đỡ cho bạn; bé cấp thấp không bị một đòn quá 12 %.
- Cấp chỉ chọn **hình và kiểu đánh** của quái, lấy theo bé cấp **thấp nhất** trong đội: 1–10 Rừng, 11–20 Mỏ, 21–30 Đầm, 31–40 Thành Cổ, 41–50 Lâu Đài.
- Chiêu, pet, cây, đồ tốt là phần làm ván dễ hơn cho bé đã chơi lâu. Có quá dễ hay không phải đo (2.6).
- Bé vào giữa chừng hoặc rời: số quái, boss và trung bình sát thương tính lại **từ đợt sau**; quái đang sống giữ nguyên (AC-102-7-7, PD-888).
- **Chốt loại quái (PD-937):** vùng hình và kiểu đánh chọn **một lần lúc bấm 🚀**, theo bé cấp thấp nhất đang có mặt, giữ tới hết ván (kể cả boss nhỏ). Bé cấp thấp hơn vào giữa **không** đổi loại. 🔁 Thử lại **giữ loại quái đã chốt** (PD-1059); máu, đòn vẫn tính theo bé đang có mặt; ván mới (từ sảnh hoặc 🔁 ở bảng thắng, PD-1063) mới chọn lại.
- **Giảm đòn (PD-936):** đòn quái và boss nhỏ = % máu tối đa. **Giảm được:** chiêu khiên bé bấm, và phần tự đỡ của Hộ vệ (`shieldBlock`: đòn trước mặt trong 120°, không đang đánh, nhận 50 %). **Không giảm:** chỉ số Phòng thủ (giáp từ đồ, cấp). v1.03: công thức, bản sắc nghề Hộ vệ × 0,5, khiên đeo và khiên hút, bảng ví dụ ở AC-102-2-10, 2-11 (khiên đeo ở nghề khác và khiên bộ đồ: [TẠM], Q-200-1). **Ngoại lệ PD-401:** đòn dưới chân khiên không đỡ.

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

### 2.6 Cách đo (AC-102-2-5, AC-102D-2-9) — CHƯA ĐO

Dùng chung cho Giữ Cổng và Giữ Đèn, mỗi chế độ đo riêng, mỗi ô **9 seed**. «Vật» = cổng hoặc Đèn.

| Bộ ván | Số ván mỗi chế độ |
|---|---:|
| 1, 2, 3 bé × cấp 5, 20, 40, bot thường | 81 |
| Đội lệch cấp 5 + 40 | 9 |
| Một mình cấp 5, mỗi nghề đang mở | 9 × số nghề |
| Bot «bé nhỏ» và bot đứng yên, một mình cấp 5 | 9 + 9 |
| Bot «dính nhau» (cả đội đi một chỗ), 2 và 3 bé, cấp 20, **chỉ Giữ Đèn** | 18 |
| Có / không Hộ vệ (dưới) | 72 |
| 4 và 6 bé × cấp 5, 20, 40, **chỉ Giữ Đèn, pha 2**; chưa làm thì TBD | 54 |

**Đại lượng mỗi ván:** thắng / thua, thời gian (🚀 tới màn kết quả), điểm vật còn, số lần ngã mỗi bé, % máu mỗi bé mất mỗi phút, đợt thua, vàng / phút.

| Bot | Đạt khi (mỗi ô 9 ván) |
|---|---|
| Thường (đánh, đỡ, dùng chiêu; Giữ Đèn: chia hai phía khi có ≥ 2 bé) | thắng ≥ 7; thời gian giữa 3–5 phút; vật còn giữa 30–80; ngã giữa ≤ 3 lần mỗi bé |
| «Bé nhỏ» (chỉ đánh thường, phản ứng chậm 1 s) | thắng ≥ 5 |
| «Dính nhau» (Giữ Đèn) | thắng ≥ 5 (bé nhỏ hay đi theo nhau) |
| Đứng yên ở chỗ vào, xa đường quái | thua 9 / 9 |

**Có / không Hộ vệ (PD-936):** chạy cặp cùng seed, chỉ đổi một ghế giữa Hộ vệ và nghề không khiên; 1 bé và 3 bé; cấp 5 (Rừng) và 40 (Thành Cổ); 2 × 2 × 2 × 9 = 72 ván. Đạt khi: (a) phía **không** Hộ vệ vẫn đạt ngưỡng bot thường; (b) bé Hộ vệ mất ít hơn ≥ 15 % máu mỗi phút so với ghế thay (phần đỡ còn ích, AC-102-2-6); (c) vật còn chênh ≤ 20 điểm và thời gian 0,85–1,25 × (không thành bắt buộc có Hộ vệ). Đầm (cấp 21–30) phần lớn đòn dưới chân (`nam_bao_tu`, `nam_lao`), không đòi (b) ở đó.

**Chỉnh theo thứ tự nào:** vật còn > 80 ở cấp cao → tăng S, không đổi máu vật. «Bé nhỏ» / «dính nhau» trượt → bớt quái đợt 3 trước. Ngã quá ngưỡng → hạ 6 % / 8 % máu.

### 2.7 AC ↔ số (US-102)

| AC | Số / mục |
|---|---|
| 102-2-4 | 2.2 (số quái), 2.3 (máu, công), 3.3 |
| 102-2-6 | 2.3 giảm đòn (PD-936), 2.6 |
| 102-2-5 | 2.4, 2.6 |
| 102-2-9 | 2.3 |
| 102-3-2, 3-4 | 2.1 (cổng không tự đầy) |
| 102-3-3 | 2.1 ngưỡng hình |
| 102-4-2 | 2.2 (1000 ms) |
| 102-4-5 | 2.2 (cận chiến 2 / 3 ô; bắn xa 7 ô + 3 s) |
| 102-4-7 | 2.1, 2.3 (boss nhỏ) |
| 102-4-8 | 2.2 (3 đợt) |
| 102-5-7, 5-9 | 2.1 (8 s, 6 chỗ, phép kiểm) |
| 102-6-1 | 2.5 lần đầu |
| 102-6-4 | 2.5 thắng lại |
| 102-7-7 | 2.3 (từ đợt sau; chốt loại quái) |
| Mục 2.3 «số quái và máu boss theo cỡ đội» | 2.2, 2.3 |

### 2.8 Chỉnh sau đo (v1.04, K-260101-215) — đo bằng bot, CHƯA chơi thử

Nguồn: `DO-GIU-CONG.md` v1.00 (K-208, 81 ván). Cùng hạt giống `giu-0..8`, cùng bot, mã `wk/102-int` @ `ece8ef31`.

**Vì sao trước đây quá dễ và quá ngắn (81 ván mốc):** quái sống giữa khoảng 5–7 giây trong khi đi hết đường mất 20 giây, nên chỉ 17 / 2.268 con tới được cổng (một bé 17 / 513; hai, ba bé 0). Ván chia ra: chuẩn bị 13–23 giây, ba đợt 66–73 giây (các nhóm ra xong trong 8 / 16 / 24 giây), boss 26–34 giây.

| Số (`hold.json`) | Trước | Sau | Để làm gì |
|---|---|---|---|
| `groupIntervalMs` | 8000 | **15000** | ván đủ 3 phút |
| `groupsPerWave` | 2 / 3 / 4 | **3 / 4 / 5** | cùng số quái, chia nhỏ hơn để bé đỡ phải chờ |
| `hitPermille` thường / giáp / boss | 60 / 80 / 120 | **35 / 50 / 60** | Sát Thủ một mình ngã ≤ 3 |
| `hpSeconds.boss` một bé | 30 | **20** | như trên (phần lớn lần ngã ở boss) |

Số quái, máu quái thường và giáp, máu cổng, sát thương lên cổng, đuổi bé: giữ nguyên. Số giây một nhóm: một bé đợt 1 là 2 / 1 / 1 con (chia đúng công thức 3.3 với 3 nhóm).

| Bé · cấp | Thắng trước → sau | Phút giữa (thấp–cao) trước → sau | Cổng giữa (thấp nhất) trước → sau | Ngã giữa (cao nhất) trước → sau | % máu mất / bé / phút trước → sau |
|---|---|---|---|---|---|
| 1 · 5 | 9/9 → 9/9 | 1,9 (1,9–3,5) → 3,2 (3,2–3,7) | 100 (78) → 100 (100) | 0 (4) → 0 (1) | 31 → 7 |
| 1 · 20 | 9/9 → 9/9 | 2,1 (1,9–4,7) → 3,3 (3,2–4,2) | 100 (64) → 100 (94) | 0 (9) → 0 (3) | 11 → 3 |
| 1 · 40 | 9/9 → 9/9 | 1,9 (1,7–3,9) → 3,2 (3,0–4,2) | 100 (50) → 100 (100) | 0 (2) → 0 (1) | 8 → 3 |
| 2 · 5 | 9/9 → 9/9 | 1,9 (1,9–2,8) → 3,3 (3,3–3,8) | 100 (100) → 100 (100) | 0 (2) → 0 (0) | 19 → 3 |
| 2 · 20 | 9/9 → 9/9 | 2,0 (1,9–2,7) → 3,4 (3,4–4,0) | 100 (100) → 100 (100) | 0 (3) → 0 (1) | 4 → 2 |
| 2 · 40 | 9/9 → 9/9 | 1,9 (1,9–2,5) → 3,4 (3,2–4,0) | 100 (100) → 100 (100) | 0 (1) → 0 (0) | 5 → 2 |
| 3 · 5 | 9/9 → 9/9 | 2,0 (1,9–2,1) → 3,5 (3,4–3,5) | 100 (100) → 100 (100) | 0 (2) → 0 (0) | 6 → 1 |
| 3 · 20 | 9/9 → 9/9 | 2,0 (1,9–2,1) → 3,5 (3,5–3,5) | 100 (100) → 100 (100) | 0 (1) → 0 (0) | 3 → 2 |
| 3 · 40 | 9/9 → 9/9 | 1,9 (1,8–1,9) → 3,3 (3,2–3,4) | 100 (100) → 100 (100) | 0 (0) → 0 (0) | 4 → 0 |

**Sát Thủ một mình, đo riêng 9 hạt giống mỗi cấp** (bảng trên chỉ có một ván Sát Thủ mỗi cấp):

| Cấp | Trước | Sau |
|---|---|---|
| 5 | 9/9, ngã giữa 7, cao nhất 8 | 9/9, ngã giữa 2, cao nhất 3 |
| 20 | 9/9, ngã giữa 8, cao nhất 9 | 9/9, ngã giữa 3, cao nhất 4 |
| 40 | 9/9, ngã giữa 3, cao nhất 3 | 9/9, ngã giữa 1, cao nhất 1 |

**Đạt:** thắng 9 / 9 ở mọi ô; thời gian giữa 3,2–3,5 phút ở mọi ô; ngã giữa ≤ 3 ở mọi ô và mọi nghề (bảng nghề: Sát Thủ một bé 1).

**KHÔNG đạt: cổng còn giữa 30–80.** Cả 9 ô vẫn là 100. Lý do: quái có một đường, quay sang bé trong 2 ô, bot đứng ngay trên đường nên chặn hết. Đã thử (không giữ): tăng gấp đôi máu quái, gấp đôi số quái, đường 10 giây, quái bỏ qua bé (`enterTiles` 0): hai, ba bé vẫn 92–100 hoặc bắt đầu thua; cổng chỉ tụt khi bé ngã, tức là khó hơn cho bé. Đề xuất cho Mia: bỏ ngưỡng 30–80 với bot giỏi, thay bằng «cổng tụt khi bé bỏ đường»; muốn cổng tụt thật phải đổi luật (ví dụ hai cửa quái), ngoài thẻ này.

**Hệ quả cần biết:** hai, ba bé nay mất khoảng 0–3 % máu mỗi phút, gần như không nguy hiểm. Số đòn giảm chỉ vì Sát Thủ một mình; muốn giữ đòn cũ thì phải chấp nhận Sát Thủ ngã nhiều hơn 3. Bé đợi giữa hai nhóm lâu hơn (nhịp 15 giây).

**Chưa đo:** bot kém hơn («bé nhỏ», đứng yên, dính nhau) vì bài đo không có núm; đội lệch cấp 5 + 40; cặp có / không Hộ vệ (AC-102-2-6); vàng / phút (2.5: ván dài hơn nên vàng / phút giảm; không đổi thưởng, đề xuất đo lại trước khi Mia đụng tới); chơi thử trên máy.

**Giữ Đèn (phần 3):** chưa có mã; các số v1.04 này chỉ áp Giữ Cổng. Đề xuất Giữ Đèn dùng cùng bộ số khi làm, rồi đo lại.

**Ca quái kẹt (Dev lặp lại được; chưa sửa mã).** Vẫn 8 lần / 81 ván, tất cả là `linh_khien`, đợt 3, Thành Cổ cấp 40, sau khi chỉnh số:

| Đội · hạt | Lúc (ms) | Vị trí trước khi cứu (px) | Ô | Ghi chú |
|---|---|---|---|---|
| 1 bé · `giu-3` | 185450 | 1152, 333 | 18, 5 | đang giữ chỗ đánh cổng 0 |
| 2 bé · `giu-0` | 156317 | 297, 302 | 4, 4 | đang đi đường, còn 16 ô |
| 2 bé · `giu-0` | 171500 | 198, 302 | 3, 4 | đang đi đường, còn 17 ô |
| 2 bé · `giu-3` | 157817 | 297, 302 | 4, 4 | đang đi đường, còn 16 ô |
| 2 bé · `giu-3` | 172833 | 193, 302 | 3, 4 | đang đi đường, còn 17 ô |
| 2 bé · `giu-6` | 156567 | 297, 302 | 4, 4 | đang đi đường, còn 16 ô |
| 2 bé · `giu-6` | 171633 | 192, 302 | 3, 4 | đang đi đường, còn 17 ô |
| 3 bé · `giu-7` | 167283 | 242, 302 | 3, 4 | đang đi đường, còn 17 ô |

Trước khi chỉnh số cũng 8 lần, cùng loại quái, đợt 3 (một bé `giu-3`, hai bé `giu-0`, `giu-3`, `giu-4`, `giu-6`, ba bé `giu-7`). Lặp lại: `HOLD_PROBE=1 HOLD_ONLY=2:40 npx vitest run src/sim/holdProbe.test.ts -t "bảng đo"`, ghi lại con nào làm `holdOf(w).rescued` tăng.

### 2.9 Quái phá cổng và nhịp nhóm (v1.06, PD-1029..1031, 1037, 1039, 1040): số [TẠM], đã đo bằng bot, CHƯA chơi thử

Thay ngưỡng cổng còn và sàn 3 phút của 2.6, và mốc nhóm cố định của 2.2. Số đo: `.claude/boards/K-208/DO-GIU-CONG-2.md` v1.00 (324 ván). Riêng Giữ Cổng, đợt quái và `rushers` dưới đây thay bảng 3.3; Giữ Đèn giữ 3.3 tới khi đo.

| Khoá `hold.json` | Đang dùng (`0ae01842`) | Nghĩa |
|---|---|---|
| `waves` (cận chiến / bắn xa / giáp, đợt 1 · 2 · 3) | 1 bé 5/0/0 · 6/1/0 · 5/2/2; 2 bé 8/0/0 · 9/2/0 · 8/3/3; 3 bé 11/0/0 · 12/3/0 · 11/4/4 | số quái mỗi đợt |
| `rushers` | 1 bé `[2, 3, 2]` · 2 bé `[4, 4, 4]` · 3 bé `[5, 5, 5]` | số quái phá cổng mỗi đợt, lấy từ số cận chiến (không cộng thêm) |
| `rusherDamageMul` | 2 | quái phá cổng đánh cổng gấp đôi quái thường |
| `groupClearDelayMs` | 3000 | sân hết quái sống thì nhóm kế ra sau chừng này; `groupIntervalMs` 15000 là mốc muộn nhất |

**Ngưỡng máy** (9 hạt giống mỗi ô, 1 / 2 / 3 bé × cấp 5 / 20 / 40, 81 ván mỗi loại bot; chỉ để bắt lùi):

| Bot | Đạt khi | Đo vòng 6 |
|---|---|---|
| Thường | thắng ≥ 7 / 9 mỗi ô; thời gian giữa 2,3–5 phút; ngã giữa ≤ 3 mỗi bé | đạt |
| «Bé nhỏ» | thắng ≥ 5 / 9 mỗi ô | đạt (thấp nhất 8) |
| «Quên cổng» (chỉ đánh quái phá cổng khi không còn con nào khác) | **≥ 5 / 81 ván cổng < 100** | 12 / 81 (chỉ ở 1–2 bé) |
| Đứng yên | cổng về 0 ở 81 / 81 | 81 / 81 |

Đã dừng chỉnh số. **Chơi thử quan sát:**
1. Quái có hình cổng đi tới: bé có nhận ra và quay lại chặn không.
2. Cổng có tụt lần nào không (chơi 3 ván; đội 2–3 bé riêng), và bé có thấy mình đang giữ cổng không.
3. Một bé cấp thấp: có ngã nhiều hay thua đến chán không.
4. Một ván khoảng 2–4 phút: có quãng đứng chờ chán, hoặc dài quá không.
5. Quái đi xuyên qua bé, đứng kẹt, nhảy chỗ: có trông lạ không.

## Phần 3 · «Giữ Đèn» (1.0.2) — mọi số CHƯA ĐO

**Chốt của Mia (PD-1050, 1051, 1057, TẠM; Kane soát khi có bảng đo Đ10). Chỗ nào dưới đây nói khác thì theo đoạn này:** Đèn có **quái phá Đèn** và khởi điểm bằng **bảng đã đo của Giữ Cổng ở mục 2.9** (`waves`, `rushers`, `rusherDamageMul` 2, thay bảng 3.3); nhịp nhóm theo 2.9 (3 giây sau khi sân sạch, muộn nhất 15 giây, thay «8 s» ở 3.2, 3.4); vòng sáng 2 ô tính từ **mép** Đèn, bé vào và dậy ngay ngoài vòng. Đoạn «một lần ngã không làm thua»: tính tay với quái phá Đèn, tệ nhất 6 điểm / s, Đèn còn khoảng 40.

Dùng lại toàn bộ khung Giữ Cổng (PD-904): mục 2.1–2.5. Bảng dưới chỉ nêu số và chỗ khác. Ván 1.0.2 tối đa **3 bé**; **hàng 4, 5, 6 bé để dành pha 2 (PD-755), chưa bật**.

### 3.1 Số của Đèn

| Số | Giá trị | Căn cứ / khác Giữ Cổng |
|---|---|---|
| Máu Đèn; hình sáng / mờ / tối | 100; > 60 / 31–60 / 1–30 | như cổng |
| Đèn mất máu | thường và bắn xa 1 / 2 s; giáp 2 / 2 s; boss nhỏ 6 / 3 s | như cổng |
| Chỗ đánh Đèn | **6 tổng cho cả hai phía**, ai tới trước giữ trước | PD-925; chia 6 + 6 sẽ gấp đôi tốc độ mất máu |
| Đường mỗi phía | hai đường **dài bằng nhau**, đi hết trong 20 s | 20 s như cổng (TECH 3.2) |
| Vòng sáng bắt đầu đợt | bán kính **2 ô** quanh Đèn, đứng 1000 ms | 2 ô là khoảng «bé ở gần»; 1000 ms như ô vai |
| Nghỉ giữa đợt | không đồng hồ: ▶ hoặc vào vòng sáng | PD-876, PD-906 |
| Đợt | 3 đợt rồi boss nhỏ, cùng số quái và S như cổng | PD-907: cùng 3–5 phút |
| Sức quái, đòn, giảm đòn, chốt loại quái, đuổi bé | mục 2.2, 2.3 | như cổng |
| Nằm / đỡ / dậy | 8 s / 1,5 s / 50 % máu, bất tử 2 s, dậy cạnh Đèn | PD-924 |
| Thưởng | lần đầu 150 + 45 × L; lần lại 50 + 15 × L; không EXP, đồ | PD-908; «lần đầu» tính riêng với cổng (AC-102D-6-5) |

**Một lần ngã không làm thua (AC-102D-5-6, 5-8):** trần 6 chỗ nên tệ nhất vẫn 5 điểm / s (3 bé, đợt 3) hoặc 4 điểm / s (1 bé). Dậy cạnh Đèn: 8 s + 2 s đánh lại mất tối đa 50 (một bé: 40), Đèn còn ≥ 50. Cả đội ngã cùng lúc cũng vậy. Hàng 5–6 bé (5 giáp + 1 thường = 5,5 điểm / s): còn 45.

### 3.2 Phía quái tới (PD-905)

A = đường bên trái, B = đường bên phải; cố định, không bốc.

| Cỡ đội lúc đợt bắt đầu | Đợt 1 | Đợt 2 | Đợt 3 | Boss nhỏ |
|---|---|---|---|---|
| 1 bé | A | B | A | B |
| 2 bé trở lên | A | hai phía, nhóm xen kẽ bắt đầu từ B | hai phía, nhóm xen kẽ bắt đầu từ A | B |

Xen kẽ nhóm (mỗi 8 s một phía) thay vì ra hai phía cùng lúc: bé kịp chạy sang, và nhịp ra quái giữ như cổng. Vì đội phải chạy hai bên, Giữ Đèn có thể khó hơn cổng ở cùng số quái; giữ bằng nhau cho tới khi đo (bot «dính nhau», 2.6).

### 3.3 Bảng đợt (cả hai chế độ; ô = cận chiến / bắn xa / giáp)

| Bé | Đợt 1 | Đợt 2 | Đợt 3 | Tổng con | Con mỗi bé | S giây thường / giáp / boss |
|---:|---|---|---|---:|---:|---|
| 1 | 4/0/0 | 5/1/0 | 4/2/2 | 18 | 18,0 | 2,5 / 4 / 30 |
| 2 | 6/0/0 | 7/2/0 | 6/3/3 | 27 | 13,5 | 2,5 / 4 / 50 |
| 3 | 8/0/0 | 9/3/0 | 8/4/4 | 36 | 12,0 | 2,5 / 4 / 70 |
| 4 | 9/0/0 | 11/3/0 | 10/4/4 | 41 | 10,2 | 3,0 / 4,8 / 90 |
| 5 | 10/0/0 | 12/3/0 | 10/5/5 | 45 | 9,0 | 3,3 / 5,2 / 105 |
| 6 | 11/0/0 | 13/4/0 | 12/5/5 | 50 | 8,3 | 3,6 / 5,8 / 120 |

Công thức: tổng đợt của 1–3 bé như 2.2; 4–6 bé = đợt của 1 bé × `enemyCountMul` 2,25 / 2,5 / 2,75 (mục 1.1), làm tròn nửa lên. Bắn xa (đợt 2, 3) và giáp (đợt 3) = phần nguyên của số con ÷ 4. Với 4–6 bé, S thường và giáp × 1,2 / 1,3 / 1,44 để «giây đánh mỗi bé» xấp xỉ 3 bé (`tổng × S ÷ n`); S boss ≈ 23 × n × hệ số chen chúc 0,95 / 0,9 / 0,87, làm tròn. Xếp quái trong đợt theo thứ tự cận chiến → bắn xa → giáp rồi cắt thành 2 / 3 / 4 nhóm đều nhau (nhóm đầu nhận con lẻ).

**Loại quái** theo vùng đã chốt (mục 2.3), lấy từ `enemies.json`, bỏ loại hỗ trợ; boss nhỏ là con **cận chiến** của vùng phóng to, giữ đòn của nó (không thêm loại mới).

### 3.4 Dữ liệu để Dev chép

Tên khoá chỉ là gợi ý, Dev đặt theo `sim/holdMap.ts`. `B>A` = nhóm xen kẽ bắt đầu từ B. `lampRingTiles`, `lampSidePerWave` chỉ Giữ Đèn; hàng "4"–"6" chỉ Giữ Đèn pha 2, 1.0.2 không đọc.

```json
{
  "objectHp": 100, "lookStages": [60, 30], "slots": 6,
  "downedMs": 8000, "reviveChannelMs": 1500, "riseHpPct": 0.5, "iframesMs": 2000,
  "pathSeconds": 20, "groupIntervalMs": 8000, "groupsPerWave": [2, 3, 4], "readyHoldMs": 1000, "lampRingTiles": 2,
  "objectDamage": {"normal": [1, 2000], "shield": [2, 2000], "boss": [6, 3000]},
  "hitPctMaxHp": {"normal": 0.06, "shield": 0.08, "boss": 0.12},
  "aggro": {"melee": {"enterTiles": 2, "leaveTiles": 3}, "ranged": {"enterTiles": 2, "leaveTiles": 7, "minChaseMs": 3000}},
  "wavesByKids_[melee,ranged,shield]": {
    "1": [[4, 0, 0], [5, 1, 0], [4, 2, 2]],
    "2": [[6, 0, 0], [7, 2, 0], [6, 3, 3]],
    "3": [[8, 0, 0], [9, 3, 0], [8, 4, 4]],
    "4": [[9, 0, 0], [11, 3, 0], [10, 4, 4]],
    "5": [[10, 0, 0], [12, 3, 0], [10, 5, 5]],
    "6": [[11, 0, 0], [13, 4, 0], [12, 5, 5]]
  },
  "hpSecondsByKids_[normal,shield,boss]": {
    "1": [2.5, 4, 30],
    "2": [2.5, 4, 50],
    "3": [2.5, 4, 70],
    "4": [3.0, 4.8, 90],
    "5": [3.3, 5.2, 105],
    "6": [3.6, 5.8, 120]
  },
  "lampSidePerWave_[w1,w2,w3,boss]": {"solo": ["A", "B", "A", "B"], "team": ["A", "B>A", "A>B", "B"]},
  "enemyByRegion_[melee,ranged,shield]": {
    "rung": ["moss_wolf", "leaf_beetle", "leaf_pangolin"],
    "mo": ["golem_dam", "tinh_the", "golem_khien"],
    "dam": ["nam_lao", "nam_bao_tu", "nam_dam"],
    "thanh_co": ["linh_cot", "phao_banh_rang", "linh_khien"],
    "lau_dai": ["long_vuot", "long_phun", "long_khien"]
  }
}
```

### 3.5 Thời gian và vàng

Một bé: 16 × 2,5 + 2 × 4 = 48 s quái + 30 s boss = 78 s đánh; × 2 đi lại, cộng đi đường và 4 lần chuẩn bị ≈ 4 phút. Ba bé: khoảng 32 s quái + 23 s boss mỗi bé, thêm chạy hai phía, vẫn nhắm 3–5 phút. Vàng / phút bằng cổng (bảng 2.5), thấp hơn mê cung thường; đo lại cùng ngưỡng ≤ 0,8 ×, dùng ván ngắn nhất.

### 3.6 AC ↔ số (US-102-GIU-DEN)

| AC (102D-) | Số / mục |
|---|---|
| 2-4 | 3.3, 3.4 |
| 2-5 | 2.3 |
| 2-6 | 2.3 (PD-936) |
| 2-9 | 3.5, 2.6 |
| 3-2 | 3.1 (6 chỗ, điểm đánh Đèn) |
| 3-3 | 3.1 (ngưỡng hình) |
| 3-4 | 3.1 (Đèn không tự đầy) |
| 4-2 | 3.1 (vòng 2 ô, 1000 ms) |
| 4-3, 4-6 | 3.2, 3.3 |
| 4-4 | 2.2 (2 / 3 ô; 7 ô + 3 s) |
| 4-7 | 3.1 (3 đợt) |
| 5-6, 5-7, 5-8 | 3.1 (8 s, phép kiểm) |
| 6-1, 6-2 | 3.1, 2.5 |
| 7-7, 7-10 | 2.3, 3.2 (tính theo số bé từ đợt sau) |
| Mục 9 «Việc cho Kane» | máu và chỗ đánh 3.1; phía 3.2; quái từng đợt 3.3; đo 2.6, 3.5; một lần ngã 3.1; vàng / phút 3.5 |

## Phần 4 · Việc phải đo, câu còn mở

**Kém chắc nhất:** (1) hệ số chen chúc của máu trùm 4–6 bé; (2) ca 6 → 1 trong bản đồ cỡ 6; (3) số S và thời gian ván Giữ Cổng; (4) vàng mê cung thường (ước tính cũ); (5) Giữ Đèn hai phía dùng cùng số quái với cổng; (6) hàng 4–6 bé của Giữ Đèn; (7) `long_khien` phản đòn và cứng trước mặt, ván Lâu Đài có thể dài hơn S dự tính.

**Đo trước khi chốt:** mục 1.4, 1.5, 2.6 (cả Giữ Đèn) và vàng / phút ở 2.5. Chưa đo thì ca tương ứng ghi TBD, không ghi Đạt.

**Hỏi Ben:** trần hồi máu trùm cho đội trên 3 (1.1); 6 chỗ đứng quanh cổng; quái lấy máu theo sát thương mỗi giây của đội (`TECH-101` mục 9 đã ước 0,5 Dev cho sức mạnh theo cấp).

**Cho Mia (không trả lời thì làm theo mặc định):**

| Mã | Câu hỏi bằng lời thường | Mặc định |
|---|---|---|
| Q-K1 | Trùm được hồi máu mỗi khi một bé ngã lần đầu. Đội 4–6 bé có hạ mỗi lần hồi để tổng không hơn đội 3 bé không? | Hạ: mỗi lần `healPct × 3 ÷ n` |
| Q-K2 | Giữ Cổng thắng lần đầu cho bao nhiêu? | 150 + 45 × cấp vàng và danh hiệu, không EXP |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.07 | 2027-01-02 | K-260101-234: 2.3 🔁 giữ loại quái (PD-1059); đầu phần 3 ghi chốt PD-1050, 1051, 1057 | (PO) Mia |
| v1.08 | 2027-01-02 | K-260101-254: 2.3 🔁 sau thắng là ván mới (PD-1063); không đổi số | (PO) Mia |
| v1.06 | 2027-01-02 | K-260101-224: mục 2.9 ghi số đang dùng, ngưỡng máy mới (PD-1037, 1039, 1040), 5 điều quan sát khi chơi thử | (PO) Mia |
| v1.05 | 2027-01-02 | K-260101-218: +2.9 (quái phá cổng, nhịp nhóm, ngưỡng đo mới) theo PD-1029..1031 | (PO) Mia |
| v1.04 | 2027-01-02 | K-260101-215: chỉnh số Giữ Cổng theo số đo (2.2, 2.3, thêm 2.8); ngưỡng cổng 30–80 chưa đạt | (BA) Kane |
| v1.03 | 2027-01-02 | K-260101-200: quái cận chiến cũng đuổi ít nhất 3 s sau khi trúng đòn (2.2); giảm đòn trỏ AC-102-2-10, 2-11 (2.3) | (BA) Kane |
| v1.02 | 2027-01-01 | K-260101-67: +phần 3 Giữ Đèn (số, phía quái, bảng đợt 1–6 bé, dữ liệu chép); PD-932 bỏ bé 7 ô + 3 s; PD-936, PD-937 vào 2.3; cách đo 2.6 viết lại; phần 3 cũ thành phần 4 | (BA) Kane |
| v1.01 | 2027-01-01 | K-260101-38: phần 2 Giữ Cổng, phần 3 việc phải đo và câu cho Mia; mục 1.5, 1.6 khớp TECH-101 | (BA) Kane |
| v1.00 | 2027-01-01 | K-260101-38: phần 1 đội 4–6 bé (đề xuất chưa đo) | (BA) Kane |
