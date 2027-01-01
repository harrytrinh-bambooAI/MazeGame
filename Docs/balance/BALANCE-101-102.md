Phiên bản: v1.00 · 2027-01-01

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
| **Trùm đang đánh, còn nửa máu** | giữ nguyên, không đổi giữa trận | nếu cả đội ngã: máu tối đa mới = máu tối đa cũ × `bossHpMul(m)` ÷ `bossHpMul(n)`, máu còn = cùng tỉ lệ. Ví dụ 6 → 4: còn 50 % vẫn 50 %, tổng 7,8 → 5,7 (ít hơn 27 %) |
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
| 101-7-1, 7-2 | trần 180 (1.1); nếu gói vượt 16 KB hoặc khung hình dưới 30 thì hạ `enemyCapLevel` trước khi đổi số khác |
| Mục 3 «Hàng cỡ đội», «Ngã» | 1.1, 1.2 |

## Phần 2 · «Giữ Cổng»

Đang viết (K-260101-38, phần 2).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | K-260101-38: phần 1 đội 4–6 bé (đề xuất chưa đo) | (BA) Kane |
