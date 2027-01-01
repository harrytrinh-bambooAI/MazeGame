# GIAP-T4-BOSS-NUMBERS · Số để 6 Lối không hạ boss quá nhanh khi bật T4 (S97-19 / S97-20)
Phiên bản: v1.00 · 2026-12-31 · (BA) Kane, BA-2 · thẻ K-251231-740

Trạng thái: **đề xuất [TẠM], chờ Mia chốt.** Chưa đổi mã nhánh code, chưa bật `t4Live`.

## 1. Đề xuất

| # | Tệp | Trường | Cũ | Mới |
|---|---|---|---|---|
| 1 | `src/content/data/combat.json` | `engineArmor.capPctBoss` | 0.04 | **0.0015** |
| 2 | `src/content/data/engines.json` | `lanes[id=phep_kich_phep].tiers[3].params.bossBurstMul` | (chưa có) | **1.4** |
| 3 | `src/content/data/engines.json` | `lanes[id=phep_kich_phep].tiers[4].params.bossBurstMul` | (chưa có) | **1.4** |

`burstMul` = 2 giữ nguyên (quái thường, và mọi trận khi `t4Live = false`).

**Phần mã tối thiểu cho #2 và #3** (số không đủ: `engines.json` không có chỗ ghi số chỉ dành cho `t4Live = true`; đổi `burstMul` T3 sẽ đổi cả bản đang chơi 0.9.6; chiêu do CHUỖI thả không đi qua trần nên #1 không chạm tới):
- `src/sim/engines/types.ts` `LaneParams`: thêm `bossBurstMul?: number`.
- `src/content/talentSchemas.ts` `Params` (đang `.strict()`): thêm `bossBurstMul: z.number()` (tuỳ chọn như các khoá khác).
- `src/sim/engines/chain.ts`, dòng lấy `mul`: `const mul = (en.armor && w.boss?.alive && w.boss.state !== 'dormant' ? lane.params.bossBurstMul : undefined) ?? lane.params.burstMul ?? 1;`

`en.armor` chỉ có khi `t4Live = true`, nên cờ tắt không đọc khoá mới. Khoá chỉ có tác dụng khi boss đã thức (gồm cả quái phụ trong trận boss đó). Chơi chung: `laneOfLoadout` lấy tham số từ dữ liệu của chủ phòng nên khoá tự đi theo.

**Kết quả:** đo theo thước PD-689, cả 6 Lối × T3, T4 × 6 ô đều rút thời gian hạ boss **≤ 15,6 %** (ngưỡng 16,7 %). Phép Kích Phép T3 từ +17,5…+38,5 % còn +1,4…+15,6 %. Dấu Chồng T3 từ +34…+41 % còn −4,0…+9,9 %; T4 từ +58…+64 % còn −1,9…+13,5 %.

## 2. Trước / sau (boss một mình)

Số = % rút thời gian hạ boss so với **cùng nghề cùng cấp không Lối** (dương = nhanh hơn; âm = chậm hơn; **đậm = vượt 16,7 %**). Trung vị 9 seed, `medium`, n = 1. Thành = Thành Cơ Quan cấp 40 (vùng 4), Lâu Đài = cấp 50 (vùng 5). Thứ tự bấm A = SPACE>K>L, B = K>L>SPACE, C = L>K>SPACE. T4 gắn chiêu lớn T4 vào ô K. Nghề: Phép / Sét = Pháp sư, Dấu / Hạ = Xạ thủ, Khiên / Giáo = Hộ vệ.

| Lối, tầng | Thành A | Thành B | Thành C | Lâu Đài A | Lâu Đài B | Lâu Đài C |
|---|---|---|---|---|---|---|
| Phép Kích Phép T3 trước | **+24,4** | **+26,5** | **+38,5** | **+17,5** | **+27,6** | **+32,6** |
| Phép Kích Phép T3 **sau** | +1,4 | +4,1 | +11,3 | +15,4 | +15,6 | +14,6 |
| Phép Kích Phép T4 trước | −15,3 | **+22,5** | **+18,3** | +4,5 | **+28,6** | **+20,1** |
| Phép Kích Phép T4 **sau** | −16,0 | +0,7 | +12,2 | +2,9 | +12,4 | +8,2 |
| Dấu Chồng T3 trước | **+39,0** | **+38,0** | **+34,5** | **+41,3** | **+35,9** | **+34,4** |
| Dấu Chồng T3 **sau** | +9,4 | +0,7 | −4,0 | +9,9 | +7,4 | +4,8 |
| Dấu Chồng T4 trước | **+63,7** | **+60,2** | **+58,1** | **+60,6** | **+61,8** | **+61,4** |
| Dấu Chồng T4 **sau** | −1,9 | +8,7 | −0,9 | +10,8 | +13,5 | +11,2 |
| Khiên Dày Lên T3 trước | 0 | 0 | 0 | −4,7 | +0,4 | +7,3 |
| Khiên Dày Lên T3 **sau** | 0 | 0 | 0 | 0 | 0 | −5,3 |
| Khiên Dày Lên T4 trước | −15,2 | −4,1 | −4,0 | +2,7 | +9,2 | +8,2 |
| Khiên Dày Lên T4 **sau** | −15,2 | −4,1 | −4,0 | +2,7 | +0,1 | +1,9 |
| Sét Nảy T3 trước | 0 | 0 | 0 | 0 | 0 | 0 |
| Sét Nảy T3 **sau** | 0 | 0 | 0 | 0 | 0 | 0 |
| Sét Nảy T4 trước | −11,7 | −24,4 | −9,7 | +0,2 | +1,8 | +1,1 |
| Sét Nảy T4 **sau** | −11,7 | −24,4 | −9,7 | +0,2 | +1,8 | +1,1 |
| Giáo Xuyên Nảy T3 trước | 0 | 0 | 0 | 0 | 0 | 0 |
| Giáo Xuyên Nảy T3 **sau** | 0 | 0 | 0 | 0 | 0 | 0 |
| Giáo Xuyên Nảy T4 trước | −1,3 | −2,8 | −2,9 | +5,6 | +11,4 | +10,2 |
| Giáo Xuyên Nảy T4 **sau** | −1,3 | −2,8 | −2,9 | +5,6 | +11,4 | +10,2 |
| Hạ Một Nổ Nhiều T3 trước | 0 | 0 | 0 | 0 | 0 | 0 |
| Hạ Một Nổ Nhiều T3 **sau** | 0 | 0 | 0 | 0 | 0 | 0 |
| Hạ Một Nổ Nhiều T4 trước | −14,0 | −2,3 | −10,2 | +3,1 | +0,5 | −2,6 |
| Hạ Một Nổ Nhiều T4 **sau** | −14,0 | −2,3 | −10,2 | +3,1 | +0,5 | −2,6 |

### 2.1 T4 khi bé không gắn chiêu lớn (chỉ cỗ máy)

| T4 không gắn chiêu lớn | Thành A | Thành B | Thành C | Lâu Đài A | Lâu Đài B | Lâu Đài C |
|---|---|---|---|---|---|---|
| Phép Kích Phép sau (= T3 sau) | +1,4 | +4,1 | +11,3 | +15,4 | +15,6 | +14,6 |
| Dấu Chồng sau | +9,4 | +0,7 | −4,0 | +10,3 | +10,1 | +6,6 |
| Khiên Dày Lên sau | 0 | 0 | 0 | +1,5 | 0 | −5,0 |
| Sét Nảy sau | 0 | 0 | 0 | 0 | 0 | 0 |
| Giáo Xuyên Nảy sau | 0 | 0 | 0 | 0 | 0 | 0 |

Trước khi sửa, T4 không chiêu lớn đo 3 seed: Dấu Chồng tới +68,1 %, Phép Kích Phép tới +35,5 %.

### 2.2 Có quái phụ (thêm 1 quái 1 máu mỗi 3 s; thứ tự A; 3 seed)

LAN chỉ đánh được boss khi có quái phụ để nảy, nên đo riêng. Cột = Thành / Lâu Đài.

| Lối | T3 trước | T3 sau | T4 trước | T4 sau |
|---|---|---|---|---|
| Sét Nảy | +6,9 / **+30,3** | −9,5 / −0,3 | +7,1 / **+21,5** | −15,4 / +3,2 |
| Giáo Xuyên Nảy | **+23,0 / +32,6** | +10,2 / +0,6 | **+32,5 / +37,8** | +6,5 / +8,4 |
| Dấu Chồng | **+33,2 / +35,5** | −8,2 / +5,1 | **+60,0 / +61,3** | +2,1 / +4,4 |
| Khiên Dày Lên | +1,1 / +0,3 | +1,1 / −1,9 | −12,0 / −1,2 | −12,0 / −10,2 |

Phát hiện mới: ở trần 0,04, **hai Lối LAN cũng vượt ngưỡng khi có quái phụ**; trần 0,0015 kéo về dưới ngưỡng. Phép Kích Phép và Hạ Một Nổ Nhiều ở bảng này đo với số cũ (Phép: −55 … +22,5 %; Hạ: −24,5 … +18,6 %), trần không chạm tới, `bossBurstMul` chưa đo ca có quái phụ.

## 3. Phương án đã loại

| # | Phương án | Sửa gì | Phép Kích Phép / kết quả | Vì sao loại |
|---|---|---|---|---|
| 1 | (a) của PD-689: chiêu do CHUỖI thả tính vào trần 0,04 | mã (gắn cờ lên đòn trễ: `chain.ts`, `world.ts` strike, `skills.ts`) | T3 −47,6 … +1,2 · T4 −44,6 … +6,3 | Lối thành **yếu hơn không Lối** (bé tốn mana, boss không mất máu vì đã đầy trần). Trần 0,005 / 0,002 / 0,001 còn tệ hơn (tới −91 %). Vỡ ràng buộc 3 |
| 2 | Chỉ hạ `capPctBoss` (0 dòng mã) | dữ liệu | Dấu Chồng đạt; Phép Kích Phép không đổi | CHUỖI không đi qua trần. Vẫn dùng cho phần TÍCH / LAN, nhưng một mình thì không đủ |
| 3 | Đổi `burstMul` T3 sẵn có | dữ liệu | không đo | Đổi cả khi `t4Live = false` (bé đang có ở 0.9.6). Vỡ ràng buộc 1 |
| 4 | `bossBurstMul` 1,6 cho T4 (T3 1,4) | mã như đề xuất | T4 có chiêu lớn −8,2 … +15,3; không chiêu lớn tới **+23,3** | Bé không gắn chiêu lớn thì vượt ngưỡng |
| 5 | `bossBurstMul` 1,0 / 0,75 / 0,5 | mã | T3 tới −50 (3 seed) | Lối yếu hơn không Lối nhiều ô |
| 6 | `bossBurstMul` 1,75 (3 seed) | mã | T3 −16,2 … **+29,7** · T4 −20,1 … +14,4 | T3 vượt ngưỡng |
| 7 | `bossThreshold` 2 hoặc 3 (kích thưa hơn khi đánh boss) | mã | T3 0 … tới **+48,9**; T4 tới −32,8 (3 seed) | Số phụ thuộc mạnh vào thứ tự bấm, không chỉnh được |
| 8 | Chỉ kích 1 chiêu khi đánh boss (không nối tiếp) + `bossBurstMul` 1,7 | mã nhiều hơn (khoá mới + nhánh) | T3 −11,6 … +15,7 · T4 −14,1 … +10,8 | Đạt ngưỡng nhưng còn ô âm sâu hơn đề xuất |
| 9 | Hệ số sát thương cỗ máy riêng theo Lối (`bossMul`) cho Dấu Chồng | mã | T3 ×0,4 tới **+22,3** (3 seed) | Trần làm được bằng 1 số dữ liệu, và là chốt cứng khi bé mạnh thêm |
| 10 | Tắt hẳn CHUỖI Phép lên boss (`bossThreshold` 999) | mã | T3 = 0 đúng · T4 −28,9 … +2,1 | An toàn tuyệt đối nhưng Lối không còn lợi gì lên boss. **Phương án lui** nếu Mia muốn 0 rủi ro |

## 4. Chưa đạt và tác dụng phụ (Mia cần biết)

1. **"Có Lối lợi hơn không Lối" không đạt ở mọi ô, và không số nào ở đây sửa được hết:**
   - Sét Nảy, Giáo Xuyên Nảy, Hạ Một Nổ Nhiều ở T3 = **0 %** lên boss một mình (không có quái để nảy / hạ). Có từ trước; lợi của Lối nằm ở quái thường.
   - T4 gắn chiêu lớn vào ô K chậm hơn không Lối ở vài ô: Sét Phủ tới −24,4 %, Khiên Bùng −15,2 %, Hạ Rền −14,0 % (ba số này **giống trước**: chiêu lớn hồi 30 s thay mất một chiêu thường), Phép Vòng −16,0 % (trước −15,3 %).
   - Có quái phụ (mục 2.2), trần mới làm Sét Nảy và Giáo Xuyên Nảy gần như không còn làm boss nhanh hơn (Sét: −15,4 … +3,2 %). Lối LAN vẫn lợi ở quái thường vì trần boss không chạm quái.
2. **T4 so với T3:** phần cỗ máy T4 không yếu hơn T3 (Phép: T4 không chiêu lớn = T3; Dấu: T4 ≥ T3 ở mức trung vị). Nhưng **T4 có gắn chiêu lớn thì trung vị Phép thấp hơn T3** (+5,6 so với +12,9 %). Muốn sửa phải chỉnh số chiêu lớn `tiers[4].skill`, ngoài thẻ này. Với `bossBurstMul` T4 = 1,6 thì trung vị T4 chỉ lên +7,1 % mà bé không gắn chiêu lớn vượt ngưỡng.
3. **Phép Kích Phép T3 sát ngưỡng:** ô cao nhất +15,6 % (dư 1,1 điểm). Ở `bossBurstMul` < 2 số không đơn điệu theo thứ tự bấm, nên đừng nội suy; đổi thì phải đo lại.
4. **Vỡ giáp boss sẽ nổ thường xuyên:** thanh dư cần `breakMul × cap`, trần nhỏ thì đầy nhanh. Dấu Chồng khoảng 12 lần một trận (LAN có quái phụ: 7–15). Boss không bị choáng (PD-675) nên chỉ là hình `shockwave` lặp lại. Muốn thưa thì tăng `breakCdMsBoss` (đang 8000); chưa đo, không đề xuất đổi.
5. **Chơi chung:** trần tính theo mục tiêu, chung cho cả đội, nên 3 bé Lối TÍCH chia nhau một trần. Chỉ đo n = 1.
6. **Mức khó:** `diff` nhân vào trần (hard 0,75, very_hard 0,5), Lối TÍCH / LAN lợi ít hơn ở mức cao. Chỉ đo `medium`.
7. **Tinh anh và quái thường:** `capPctElite` không đổi, trần boss không chạm quái.

## 5. Việc cho Mia (AC / PD phải sửa)

| Mục | Sửa gì |
|---|---|
| PD mới (thay câu «Đổi sang (a)» của PD-689) | Điều kiện đổi của PD-689 đã xảy ra, nhưng (a) đo rồi: Lối yếu hơn không Lối. Giữ (b), thêm `bossBurstMul`; hạ `capPctBoss` còn 0,0015 |
| AC-097G-3-9 | «nhân `burstMul` của tầng» → khi Giáp bật và boss đã thức: nhân `bossBurstMul` nếu Lối có khoá, không thì `burstMul` |
| US-097-GIAP-T4 bảng số (dòng `capPctBoss`), AC-097G-1-1 | Mặc định 0,04 → 0,0015; câu «4 % maxHp» (kể cả chỗ dẫn PLAN 0.9) → 0,15 % |
| AC-097G-1-2 | Công thức `floor(M × 0,04)` → `floor(M × capPctBoss)` |
| AC-097G-8-3 | Ghi rõ cách đếm ô: trung vị ≥ 3 seed; nên đo đủ 3 thứ tự bấm cho Phép Kích Phép |
| AC vỡ giáp (nhóm 097G-2) | Xác nhận chấp nhận tần suất ở mục 4.4 |
| TECH-GIAP-T4-097 Q-Ben-G2 | Câu «CHUỖI `onCast` cũng bị trần» trái PD-689, sửa |

**Test sẽ đỏ khi đổi số (đã chạy, 3 / 116, Dev sửa theo):** `src/content/engineArmor.test.ts` «giá trị mặc định», `src/sim/engines/armor.test.ts` «1-12» và «3-3» (ghi cứng 150 / 100).

## 6. Cách đo

- Mã: `5d746f70` (`origin/feat/giap-t4-097`), World không giao diện, `talents.live` và `t4Live` bật. Đồ tham chiếu, `kitCombat`, bộ chiêu `kitSkillsFor` mặc định, **vũ khí gán theo nghề** (kiếm / cung / gậy), máu bé giữ đầy, bot như `bnchain.test.ts` của Ben (bấm chiêu đầu tiên dùng được khi boss trong 5 ô). Đo thời gian từ lúc boss thức tới lúc bị hạ, trần 360 s.
- Chưa dùng nút cây trừ khi ghi; đo thêm với đủ nút của Lối cho `bossBurstMul` 1,4 / 1,6 và trần 0,0015: Phép Kích Phép không đổi, Dấu Chồng lệch ≤ 1,5 điểm, Khiên T3 lệch ≤ 9 điểm (cao nhất +3,7).
- Kịch bản và số thô: `jobs/51cfd598/tmp/kn740-tmp/` (`v0` = trước; `v6`, `v8` = sau; `v1`–`v5` = sàng lọc). Mã vá thử phương án nằm trong worktree đo, đã gỡ, không commit.
- **Giới hạn:** chưa đo Chromium (PD-665 vẫn đòi, lượt S97-23 của Helen), chưa đo `hard` / `very_hard`, chơi chung, vùng 1–3.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: đo 6 Lối trước / sau, đề xuất trần 0,0015 + `bossBurstMul` 1,4, 10 phương án loại, AC / PD cần sửa | (BA) Kane |
