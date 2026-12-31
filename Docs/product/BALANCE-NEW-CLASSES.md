# BALANCE-NEW-CLASSES · Cấp 1–9 của nghề mới, số Dược Sĩ, đồ «hợp nghề»
Phiên bản: v1.03 · 2027-01-01 · (BA) Kane (BA-2) · thẻ K-251231-814, K-251231-823, K-251231-871, K-251231-884

**Đây là đề xuất. Mia (PO) quyết.** Không sửa `src/`, US hay PD. Mọi số mới đều là **[TẠM]**, chưa chạy ván đo nào.

## Nguồn
| Ký hiệu | Tệp |
|---|---|
| Mã | `origin/integrate/097-giap` @aa8cc46e (đọc, không chạy) |
| K776 | `origin/docs/tc-093`: `Docs/qa/K776-BALANCE-DUOC-SI.md` v1.00 + `Docs/qa/k776/` (đo bản `release/0.9.7` @e42c0bab) |
| K634 | `origin/docs/tc-093`: `Docs/qa/K634-SAT-THU-RERUN.md` v1.00 |
| Ngưỡng | `Docs/product/NGUONG-DO-NGHE-AN.md` v1.00 (PD-661) |

## 1. Khoảng trống cấp 1–9: có thật, là bỏ sót, và chặn cốt truyện

### 1.1 Bé có gì ở ô K, L, Space
| Cấp | Hộ vệ, Xạ thủ, Pháp sư | Sát Thủ, Dược Sĩ |
|---|---|---|
| 1–2 | không có chiêu | không có chiêu |
| 3–9 | ô K: chiêu nhập môn (`skills.json`: `star_shield_intro`, `leaf_arrow_intro`, `fire_spark`); L, Space trống | **K, L, Space trống** |
| 10 trở lên | chiêu mốc từ `classKit.json` | chiêu mốc từ `classKit.json` |

Đường mã: `classKit.ts` `kitBasePool`: dưới cấp 10 (`KIT_FIRST_LEVEL`) chỉ trả chiêu có `unlock: skill_k_intro` trong `skills.json`; hai nghề mới không có dòng nào, nên kho rỗng. `CLASS_KIT_LIVE = true`. Vậy khoảng trống thật là **cấp 3–9** (cấp 1–2 nghề nào cũng không có chiêu).

### 1.2 Hậu quả (đọc mã, chưa chạy ván)
| # | Hậu quả | Bằng chứng | Mức |
|---|---|---|---|
| H1 | **Cốt truyện chính đứng ở `MQ01-03`** (mở cấp 3): bước 1 «Thử kỹ năng nhập môn (phím K) lên bia tập». Bước này chỉ tăng khi có sự kiện tung chiêu (`world.ts`: `skillCast` → `st_skill`). Sát Thủ / Dược Sĩ chơi một mình không tung được gì tới cấp 10, nên `MQ01-04` và nhiệm vụ đòi `MQ01-03` đều khoá | `story.json` `MQ01-03`; `world.ts` dòng 802 | **Cao** |
| H2 | Lên cấp 3, mọi nghề đều nhận báo «Mở khóa kỹ năng K!» và màn dạy `skillK`. Với nghề mới, ô K vẫn trống | `progression.json` `skillUnlocks`; `App.ts` dòng 350 (không xét nghề) | Vừa |
| H3 | Rừng (đo ở cấp 5): 0 lần tung chiêu; Pháp sư / Xạ thủ có 35–40 % sát thương từ chiêu | K776 `sim-runs.jsonl`; K634 cột «Lần chiêu» | Vừa |

Sách chiêu không đòi gì dưới cấp 10 (trang sách nâng chiêu gói / mốc). Nhiệm vụ còn lại đòi tung chiêu là `MQ10-03` (cấp 48), lúc đó nghề mới đã có chiêu.

### 1.3 Chủ đích hay sót
**Sót** (độ chắc 85 %).
- Harry đã chốt cấu trúc «Chiêu nhập môn cấp 3 giữ» tới cấp 10 (`Docs/design/CLASS-SKILL-PROPOSAL.md`), nhưng tài liệu đó viết khi mới có 3 nghề.
- `US-096`, `US-097` chỉ tả 10 chiêu mốc 10..50; không câu nào nói nghề mới không có chiêu nhập môn, và không PD nào bỏ.
- **`US-099-GOI-THU.md` đang lặp lại** (AC-099-5-15 chỉ có mốc 10..50). Người Gọi Thú chưa code, sửa bây giờ là rẻ nhất.

## 2. Đề xuất lấp: mỗi nghề mới một chiêu nhập môn, đúng cách 3 nghề cũ
Thêm một dòng `skills.json` cho mỗi nghề: `key: K`, `unlock: skill_k_intro`. Không thêm chiêu mới, hành vi mới, nút hay màn: chỉ là **bản nhẹ của một chiêu mốc 10** đã có, chiêu mốc 10 thay nó như ở 3 nghề cũ.

Cỡ «nhẹ» theo Pháp sư: nhập môn 14 mana / 3,5 s / ×1,9 so chiêu mốc 18 mana / 4 s / ×2,3 (sát thương ≈ 83 %).

| Nghề | Chiêu nhập môn đề xuất (tên) | Lấy từ | Mana · hồi | Số [TẠM] | So chiêu mốc 10 |
|---|---|---|---|---|---|
| Sát Thủ | Lướt Gió · Nhập môn | `kit_assassin_gio_10` | 12 · 3,5 s | `dash`: `tiles` 2,4 · `damageMul` 1,6 · `castMs` 300 | 14 · 4 s · 3 ô · ×2,0 |
| Dược Sĩ | Bong Bóng Ngủ Gật · Nhập môn | `kit_alchemist_doc_10` | 12 · 3,5 s | `power_shot`: `damageMul` 0,9 · `rangeTiles` 6 · `radius` 9 · `projectileSpeed` 400 · `aoeRadius` 64 · `aoeMul` 1,0 · `poisonStacks` 1 · `poisonMs` 4000 · `slowMs` 1500 · `slowMul` 0,45 · `castMs` 300 | 14 · 4 s · ×1,0 · độc 5 s · chậm 2 s |
| Người Gọi Thú (chưa code) | Gọi Sói · Nhập môn | 🐺 Gọi Sói (US-099-5, mốc 10) | 12 · 4,5 s | sát thương = 0,85 × Gọi Sói mốc 10 (S99-03 chốt số gốc) | 16 · 5 s |

- **Sát Thủ chọn Lướt Gió, không chọn Hóa Bóng:** `MQ01-03` bảo bé thử chiêu «lên bia tập», chiêu gây sát thương thấy được ngay. Phương án kia: Hóa Bóng nhập môn (an toàn hơn, không gây sát thương).
- **Dược Sĩ chọn Bong Bóng, không chọn Bình Sức Mạnh:** cùng lý do; một lần tung = 0,9 + 8 nhịp độc × 0,1 = 1,7 đòn công, bằng 85 % chiêu mốc (2,0).
- Ghi chú cho dev (cần xác nhận, không phải yêu cầu): `skills.json` có nhận tham số độc / chậm như `classKit.json` không; test đếm số chiêu có phải cập nhật không; hình icon dùng icon chiêu gốc.

**Cách kiểm (khi Mia duyệt):** bé Sát Thủ / Dược Sĩ cấp 3: ô K có chiêu; tung lên bia tập thì `MQ01-03` bước 1 đạt 1/1; ở cấp 2 ô K trống; ở cấp 10 chiêu mốc thay chỗ; 3 nghề cũ không đổi số, golden n = 1 không đổi.

## 3. Số Dược Sĩ mới

### 3.1 Vì sao yếu
Đòn thường chỉ bằng 49–51 % Pháp sư ở mọi cấp (K776 `probe.jsonl`), vì Pháp sư có hệ số bản sắc `classIdentity.mage.dmgMul` 2,0 còn Dược Sĩ không có. Ở Rừng thêm việc không có chiêu nào. Vạc còn phải áp sát với nhịp 673 ms.

### 3.2 Bảng số [TẠM] (`combat.json`)
dps đứng yên = công × `damageMul` × số đạn ÷ nhịp; công ở cấp 5: Bình / Ống 43, Vạc 48 (K776 `probe.jsonl`).

| Vũ khí | Khoá | Cũ → mới | Nhịp cũ → mới | Đòn thường ×  | dps đứng yên cấp 5 (cũ → mới) | % Pháp sư (202,7) |
|---|---|---|---|---|---|---|
| Bình Ném | `ranged.flask.damageMul` | 0,95 → **1,30** | 400 ms giữ | ×1,37 | 102 → 140 | 69 % |
| Ống Phun | `ranged.bubbler.damageMul` (mỗi bong bóng, 5 bóng) | 0,14 → **0,19** | 300 ms giữ | ×1,36 | 100 → 136 | 67 % |
| Vạc Thuốc | `cauldron.damageMul` | 1,35 → **1,55** | | ×1,49 | 98 → 146 | 72 % |
| | `cauldron.windupMs` / `recoverMs` | 333 / 340 → **250 / 270** | 673 → 520 ms | (đã tính) | | |
| | `cauldron.moveFactor` | 0,2 → **0,45** (bằng Bình / Ống) | | không tính vào dps | | |

Cả ba vẫn dưới Pháp sư (202,7) và Xạ thủ (149,3) khi đứng yên.

### 3.3 Công thức ước
Với từng lượt của Anna (seed s1–s3, `sim-runs.jsonl`):
- `x` = (`damageMul` mới ÷ cũ) × (nhịp cũ ÷ nhịp mới)
- `b` = phần sát thương đòn thường của lượt đó; `m = b·x + (1 − b)`; riêng Rừng nhân thêm 1,12 (chiêu nhập môn) [TẠM]
- dps mới = dps cũ × `m`; thời gian mới = thời gian cũ ÷ `m^k`, `k` = 0,8 (khoảng 0,6..1,0) [TẠM]; K634 đo `k` của đòn thường từ 0,4 đến 0,8
- Lấy trung vị như K776. Đối chứng: thời gian 231 s, dps Pháp sư 109,1. Chạy công thức với `x` = 1 ra đúng số K776 (292 / 463 / 341 / 371 s).

### 3.4 Kết quả ước
| Nhóm | Thời gian (s) cũ → mới | So đối chứng (ngưỡng ±25 %) | Khoảng theo `k` | dps % Pháp sư cũ → mới (60..120 %) | N3 ước |
|---|---|---|---|---|---|
| Bình Ném | 292 → 248 | +26 % → **+7 %** | +3..+12 | 74 → 90 | Đạt |
| Ống Phun | 341 → 283 | +48 % → **+23 %** | +17..+28 | 72 → 90 | Đạt sát biên |
| Vạc Thuốc | 463 → 370 | +101 % → **+60 %** | +51..+69 | 68 → 86 | **Không đạt** |
| Cả nghề | 371 → 289 | +60 % → **+25 %** | +17..+33 | 72 → 89 | **Sát biên** |

- **Pháp sư vẫn mạnh nhất** (lời Harry 31/12): ô cao nhất ước 94 % Pháp sư cùng vùng (Bình Ném Mỏ, Vạc Thành).
- **Chiêu + độc ≤ 70 %:** đo được tối đa 57 %; tăng đòn thường làm phần này giảm. Đạt.
- **Sàn 60 %:** đạt ở trung vị. Riêng ô Vạc Rừng ước 48 %.
- **N2 (hạ ≤ 6):** nếu số lần hạ giảm theo `1/m` [TẠM, thô] thì Vạc Rừng 3 · 7 · 8 → khoảng 2 · 4 · 5: ước Đạt.
- **N5 (trung vị hạ ≤ 3):** Vạc Rừng ước 4 ở 3 seed, **còn nguy cơ** (đo 6 seed hiện đã là 2,5, nên khả năng đạt khi đo đủ). Ống Phun Thành (4 hạ) ước còn khoảng 3, sát biên.

### 3.5 Vạc Thuốc: nói thẳng
Chỉ tăng sát thương và nhịp thì **không đủ** đưa Vạc vào ±25 %: cần `m` ≈ 1,8, tức Vạc vượt Pháp sư ở nhiều ô. Phần còn thiếu là đi lại và bị hạ (Đầm 491 s, trong khi Bình Ném cùng vùng 292 s), công thức không ước được `moveFactor`.
- **Bước 2** (chỉ khi đo vòng sau Vạc vẫn > +25 %): `cauldron.damageMul` 1,55 → 1,70 (ước Vạc +51 %, cả nghề +23 %, dps Vạc 91 % Pháp sư), sau đó mới xét `cauldron.range` 128 → 150.
- Sau bước 2 vẫn không đạt: PO ghi lý do và giữ Vạc là vũ khí «chậm mà chắc» [TẠM] (PD-730 cho phép «đạt hoặc ghi lý do»). Không đề xuất cơ chế mới.

## 4. Sát Thủ: cũng yếu ở cấp thấp, chủ yếu Móng Vuốt
Đã đo ở cấp 5 (Rừng, Chromium, K634); 0 lần tung chiêu. `damageMul` trong mã hiện tại (dao 0,7 · phi tiêu 0,7 · vuốt 1,5) đúng bằng bộ K634 đã đo.

| Rừng, cấp 5 | Thời gian 3 seed (s) | Trung vị so Pháp sư / Xạ thủ (≈ 92 s: trung bình 88 và 97) | Số hạ |
|---|---|---|---|
| Song Đoản Đao | 64 · 135 · 164 | +47 % | 0 · 2 · 4 |
| Phi Tiêu | 36 · 81 · 76 | −17 % | 0 · 0 · 1 |
| Móng Vuốt | 66 · 194 · 222 | **+111 %** | 0 · 3 · **8** (một lượt chạm 8 hạ) |

- Theo ngưỡng cả màn (mọi vùng) Sát Thủ **đạt N3** (+13 %), nên không nghiêm trọng như Dược Sĩ. Nhưng K634 **chưa đạt** N1, N2 đúng vì lượt Vuốt Rừng s3.
- Ba seed còn ít; theo luật nhiễu PD-661 phải đo thêm s4–s6 ở ô này.
- **Không đề xuất đổi số Sát Thủ** ở thẻ này: thêm chiêu nhập môn (mục 2) rồi đo lại. Nếu Vuốt Rừng vẫn > 6 hạ thì xét đề xuất có sẵn của Helen (vuốt 1,5 → 1,8, K634).
- **Harry chơi thử (H-51):** chơi từ cấp 1 sẽ thấy ô K trống tới cấp 10, cốt truyện đứng ở `MQ01-03`, và Móng Vuốt ở Rừng rất dễ bị hạ. Nên báo trước, hoặc vá mục 2 rồi mới mời chơi.

## 5. Đo lại sau khi dev áp số
Công cụ: `Docs/qa/k776/harness.ts.txt`.
- **Đổi thư mục `OUT`** trong harness: nó đọc lại tệp kết quả cũ nếu đã có.
- Kiểm `skills` của Dược Sĩ cấp 5 trong tệp kết quả không còn `{}` (đã nhận chiêu nhập môn).

| Vòng | Ô | Seed | Số lượt |
|---|---|---|---|
| 1 | 5 vùng × (Bình, Vạc, Ống); đối chứng Pháp sư / Xạ thủ dùng lại K776 (số không đổi) | s1–s3 (`AN_SEEDS=3`, `AN_ONLY` theo vũ khí) | 45 |
| 1b | ô vượt ngưỡng «mỗi lượt» đúng 1 lần, và Vạc Rừng | thêm s4–s6 | theo luật PD-661 |
| 2 | Sát Thủ Rừng, 3 vũ khí (sau khi có chiêu nhập môn) | s1–s6 | 18 |

- Harness chỉ dựng Dược Sĩ, Pháp sư, Xạ thủ: vòng 2 cần thêm Sát Thủ vào `WHO` / `clsOf` hoặc dùng lại spec K-610.
- Bot chỉ bấm K. Chromium theo K776: ít nhất 1 ô mỗi vũ khí khi máy tải < 40.
- Đạt khi: N2 ≤ 6 mọi lượt; N5 ≤ 3 (Nhật Nguyệt ≤ 4); N3 trong ±25 % cả nghề và từng vũ khí; dps ≥ 60 %, nghề ≤ +20 %, vũ khí ≤ +30 %; **thêm theo lời Harry:** trung vị dps nghề và từng vũ khí ≤ 100 % Pháp sư; chiêu + độc ≤ 70 %.

## 6. Cần Mia quyết
| # | Câu | Mặc định đề xuất | Cái giá nếu sai |
|---|---|---|---|
| Q-BA-1 | Thêm chiêu nhập môn cấp 3 cho Sát Thủ, Dược Sĩ (và ghi vào US-099 cho Gọi Thú)? | **Có**, bảng mục 2; trước 1.0.0 (nghề mới mở cho mọi bé theo PD-730) | Không làm thì bé nghề mới kẹt cốt truyện từ cấp 3 tới 9 |
| Q-BA-2 | Nhận bộ số Dược Sĩ mục 3.2 dù Vạc ước chưa đạt N3? | **Có**, đo một vòng rồi mới làm bước 2 | Vạc vẫn chậm hơn hai vũ khí kia |

## 7. Chỗ trao món «hợp nghề» cho 3 nghề mới (K-251231-823)
Nguồn: `origin/integrate/097-giap` @f168c8b8, đọc mã và dữ liệu, **không chạy ván**. Mục này không dùng nguồn của mục 1–5.

### 7.1 Kết luận
- **Không chỗ trao nào làm bé kẹt.** Kẹt duy nhất vẫn là `MQ01-03` (mục 1, PD-777, PD-779).
- **Một chỗ ra món không dùng được:** sách biến thể cho Sát Thủ, Dược Sĩ (dòng 1). Còn lại dùng được hoặc là món chung.
- **Không chỗ nào âm thầm đổi sang đồ của nghề mặc định** khi trao đồ. Chữ `?? 'guardian'` trong mã chỉ là hình khi thiếu dữ liệu nhân vật.
- **Gọi Thú** chưa có trong mã (`ClassId` có 5 nghề): phải thêm ở các chỗ liệt kê tại 7.3.

### 7.2 Bảng chỗ trao (Sát Thủ, Dược Sĩ)
| # | Chỗ trao | Tệp:dòng | Nghề mới nhận gì, dùng được không | Mức | Đề xuất nhỏ nhất | Bản |
|---|---|---|---|---|---|---|
| 1 | Sách biến thể: `SQ-THU-03`, `SQ-THU-05`, `SQ-BANDO-05` (trao thẳng); `SQ-BANDO-03`, `-04` (lựa chọn rương) | `rewardCommands.ts:272,292-303`; `milestone.ts` `chestPick` (`kind === 'book'`); `kitVault.tsx:173-200` | Nhận `book:variant*`. **Không dùng được:** 0 chiêu gói, 0 chiêu mốc có biến thể (`classKit.json`), nên nút «Học bằng sách» không bao giờ hiện; màn dạy `variantBook` vẫn chỉ tới nút đó | **Vừa** | Lúc trao, nghề không có chiêu biến thể nào thì đổi 1 sách thành 6 trang (`page:skill`, `pagesPerBook`), món đã có sẵn; nhãn rương ghi đúng trang. Sách đã nhận để yên | 1.0.0 |
| 2 | Đồ khởi đầu | `characterCommands.ts:96-121` | `forest_dagger` / `forest_flask` + 3 bình máu: dùng được. Không kèm khiên, trong khi Pháp sư (cũng vũ khí 1 tay) có | Thấp | Giữ; nếu Mia muốn ngang Pháp sư thì thêm `forest_shield` (món có sẵn) | (không đề xuất) |
| 3 | Quái thường, tinh anh rơi | `loot.ts:16-28, 50-105` | `classBias` phần hợp nghề; phần còn lại nghề nào cũng được (như nghề cũ). Ô nào cũng có mẫu từ cấp 1. Phi Tiêu, Móng Vuốt chỉ 1 mẫu rơi mỗi cấp (nghề cũ 3) | Thấp | Không làm gì | — |
| 4 | Boss rơi (món đầu luôn hợp nghề) | `loot.ts` `rollLoot`; `rewardCommands.ts:~223-250, 336` | Dùng được | Không | — | — |
| 5 | Boss: món bảo đảm Huyền thoại | `loot.ts` `rollPityPiece` | Vũ khí đúng loại đang cầm: dùng được | Không | — | — |
| 6 | Boss: món bộ vùng | `loot.ts` `rollRegionSetPiece`; `rewardCommands.ts:~343` | Chỉ đồ mặc và khiên dùng được. Bộ vùng không có mẫu vũ khí cho 6 loại mới, nên tối đa 11 mảnh thay vì 12; mốc thưởng bộ 2 / 4 / 6 không đổi | Thấp | Không làm gì | — |
| 7 | Boss: nguyên liệu bảo đảm | `rewardCommands.ts` nhánh `boss` | Món chung | Không | — | — |
| 8 | Boss: chọn 1 trong 3 (trang sách / mảnh / bình) | `bossPick.ts`; `wave1bCommands.ts:35-47` | Món chung; trang sách dùng được từ cấp 10 (nâng bậc chiêu mốc) | Không | — | — |
| 9 | Rương, kho báu trên bản đồ | `rewardCommands.ts:~180-197` → `rollLoot` | Như dòng 3 | Không | — | — |
| 10 | Hợp đồng (nhiệm vụ bảng) | `rewardCommands.ts:~198-214` | Vàng, EXP, trang sách, đồ kho báu: dùng được | Không | — | — |
| 11 | Chuỗi Lời Nhắn; nhiệm vụ đội | `rewardCommands.ts:~215-227`; nhánh `coopQuests` | Vàng + EXP | Không | — | — |
| 12 | Thử Luyện | `talentQuests.json` | EXP + vàng (PD-582) | Không | — | — |
| 13 | Quà mốc tuyến chính (`MQxx-04`, `MQ10-03`) | `milestone.ts:13-55` | Vũ khí `guide_<loại>` có đủ 6 loại; món bộ Bóng Đêm Sao / Thầy Thuốc; món thường hợp nghề: dùng được | Không | — | — |
| 14 | Rương «chọn 1»: ô đồ, `set:<ô>`, `missing` | `milestone.ts:60-80` | Dùng được (cả lựa chọn mặc định của `SQ-BANDO-03`, `-04`) | Không | — | — |
| 15 | Quà truyện `gear.slots` | `rewardCommands.ts:286-290` | Chưa nhiệm vụ nào dùng | Không | — | — |
| 16 | Trang sách (quái, `SQ-THU-*`, rương `pages:N`) | `loot.ts` nhánh `page` | Dùng được từ cấp 10; trước đó giữ trong Balo | Không | — | — |
| 17 | Cửa hàng đồ | `shop.ts:40-99` | Đề nghị «dùng được» theo nghề; hàng nghề khác là chủ đích như nghề cũ | Không | — | — |
| 18 | Quầy đồ tiêu hao | `shopCommands.ts:122` | Món chung. Món mua mà không bấm dùng được đã ở K-754 (PD-708..711), **không ghi lại ở đây** | — | — | — |
| 19 | Xưởng rèn | `craft.ts:23-25`; `recipes.json` `byClass` | Công thức theo nghề đủ cho `assassin`, `alchemist` (vũ khí ra Đoản Đao / Bình Ném, như nghề cũ mỗi nghề một loại); công thức cố định ra đồ chung | Không | — | — |
| 20 | Đổi lõi, chế Ấn | `craftCommands.ts:80`; `skillBookCommands.ts:123` | Món chung; Ấn gắn được vào chiêu mốc bậc 3 | Không | — | — |
| 21 | Trao đổi giữa bé; mua lại | `tradeCommands.ts:130`; `itemCommands.ts:150` | Bé tự chọn món | Không | — | — |
| 22 | Máy gacha điểm | (chưa có mã) | Không có mã gacha điểm (grep chỉ khớp hình khối `capsule` của 3D và một chú thích) | — | Rà khi làm | — |
| — | Lệnh thử nghiệm (`dev.grant`, cheat) | `characterCommands.ts:74-86`; `cheatCommands.ts:89-102` | Không phải đường của người chơi | — | — | — |

Quà mốc cấp (lên cấp) không trao món, chỉ mở chiêu (mục 1).

### 7.3 Gọi Thú (0.9.9): chỗ phải thêm, nếu thiếu thì ra sao
| Chỗ | Tệp:dòng | Thiếu thì | US-099 đã nói? |
|---|---|---|---|
| Đồ khởi đầu `STARTER_KIT` | `characterCommands.ts:96` | **Không được vũ khí** (`?? []`) | AC-099-1-5 (cầm Còi Thú) |
| Lọc mẫu riêng nghề (`cls2Only` / `cls3Only` → thêm cờ `cls4`) | `items.ts` `pickTemplate` | Nghề khác nhặt được vũ khí Gọi Thú, hoặc ngược lại | AC-099-7-6 (cờ tắt) |
| Vũ khí quà mốc `guide_<3 loại>` | `milestone.ts:18-24` | Quà mốc không có vũ khí | **Chưa** |
| Biến thể chỉ số quà mốc `VARIANT` | `milestone.ts:11` | Rơi về `attack` | **Chưa** |
| Công thức `byClass` | `recipes.json` | Bảng kiểu đòi đủ mọi nghề; thiếu thì lỗi nạp dữ liệu hoặc không rèn được | **Chưa** |
| Sách biến thể | như dòng 1 | Món không dùng được | **Chưa** |

Đề xuất: BA sửa US-099 thêm 4 dòng «Chưa» thành AC (bản 0.9.9).

### 7.4 Thấy thêm, ngoài phạm vi (chuyển Mia)
Nghề cũ cầm **kiếm, cung, gậy phép** cũng không có nút «Học bằng sách»: biến thể chiêu mốc chỉ có ở búa, quyền trượng, súng, nỏ, pháo (`classKit.json` `variantOf`; `skills.json` `variantOf` trỏ id chiêu cũ). Đọc mã, chưa mở màn kiểm. Nên có một thẻ riêng.

### 7.5 Lệnh đã dùng (`R=f168c8b8`)
```
git grep -nE "rollItemSpec\(|craftItemSpec\(|makeItemRecord\(|rollLoot|chestPick|milestoneSpecs|createItem\(" $R -- src ':!*.test.ts'
git grep -nE "addStack\(|putItem\(" $R -- src ':!*.test.ts'
git grep -nE "forClass|classAffinity|byClass|classId === '|guardian:|\?\? *'(guardian|ranger|mage)'" $R -- src ':!*.test.ts' ':!src/content/data'
git grep -niE "gacha|capsule|máy quay|quay thưởng" $R -- src ':!*.test.ts'
```
Thêm: đếm mẫu theo nghề / ô / cấp bằng script đọc `items.json`, `classes.json`, `recipes.json`, `story.json`, `classKit.json`.

## 8. Số bước 2 sau lần đo K-815 (K-251231-871)
Đề xuất để Mia chốt. Mọi số mới **[TẠM]**, ước bằng công thức, **chưa chạy ván nào ở thẻ này** (máy đang tải trên 90). Không đổi 3 nghề cũ, luật chơi hay chiêu.

Nguồn: `origin/docs/tc-093` @37fa3c3c `Docs/qa/K815-BALANCE.md` + `k815/sim-runs.jsonl`, `k815/harness.ts.txt`, `k776/sim-runs.jsonl`, `K634-SAT-THU-RERUN.md`; `combat.json` và `world.ts` trên `origin/rc/0.9.8`.

### 8.1 Bảng số cũ → mới
| Khoá `combat.json` | Cũ → mới | Ghi chú |
|---|---|---|
| `cauldron.range` | 128 → **160** (2 ô → 2,5 ô) | sửa gốc: phải áp sát lại |
| `cauldron.damageMul` | 1,55 → **1,70** | bước 2 đã nhận ở PD-778 |
| `dagger.damageMul` | 0,70 → **0,60** | giữ 3 nhát |
| `ranged.shuriken.damageMul` | 0,70 → **0,52** | giữ 2 phi tiêu, nảy 1 |
| `claw.damageMul` | 1,50 → **1,20** | giữ cào vùng |

Giữ nguyên nét Sát Thủ: chạy 225, chí mạng, `backstabMul` 2,5, nhịp đánh, chiêu. Giữ Bình Ném, Ống Phun.

### 8.2 Vạc: nguyên nhân (từ số K-815, trung vị s1–s3)
| Vùng | Thời gian đang vung đòn: Vạc / Bình (s) | Thời gian không vung: Vạc / Bình (s) |
|---|---|---|
| Mỏ | 59 / 50 | **186 / 153** (+33) |
| Đầm | 85 / 86 | **248 / 181** (+67) |
| Rừng · Thành · Nhật Nguyệt | 42 / 39 · 70 / 88 · 140 / 126 | 80 / 75 · 361 / 358 · 375 / 352 |

(Đang vung = số đòn × nhịp; hai cột lấy trung vị riêng.)
- Phần chậm ở Mỏ, Đầm nằm ở **lúc không đánh**, không ở lúc đánh. Không thiếu mana.
- Cơ chế khớp với số (đọc mã): mỗi cú Vạc đẩy mọi quái quanh mình 420 × 0,14 s ≈ 59 px (gần 1 ô), trong khi tầm chỉ 128 px; quái ra khỏi tầm, bé phải đi theo với tốc độ 45 % nếu đang vung.
- Một phần có thể do công cụ đo: bot bấm đánh khi quái cách ≤ 3 ô, xa hơn tầm Vạc (khoảng 2,2 ô), nên vung hụt và đi chậm.
- Đánh dư máu có thật nhưng nhỏ hơn: tổng sát thương cùng bản đồ cao hơn Bình 6–22 %. Vì vậy chỉ tăng sát thương thì lợi ít.
- Chưa kiểm bằng chạy thử: tỉ lệ vung hụt.

**Vì sao chọn tầm, không chọn giảm đẩy lùi:** giảm `knockback` cho quái đứng sát bé hơn, dễ bị hạ hơn (N2). Tầm 160 vẫn là đánh gần (Bình 6 ô, Ống 4 ô) và giữ cảm giác «húc văng» của Vạc. 160 thay vì 150 vì 100 px + 59 px đẩy ≈ 160.

### 8.3 Cách gộp N3: chọn «trung vị tỉ lệ theo vùng» (cách C)
- **Cách tính:** mỗi vùng lấy trung vị thời gian của vũ khí ÷ trung vị đối chứng **cùng vùng**; vũ khí = trung vị 5 tỉ lệ; cả nghề = trung vị 15 tỉ lệ.
- **Lý do:** PD-661 định «ô đo = vùng × vũ khí», 5 vùng, và đã chuyển N5 sang theo ô. Gộp mọi lượt (cách K776) thì trung vị là đúng một ván ở Đầm hoặc Mỏ, đổi chỗ một ván là đổi kết luận. Bỏ Rừng thì trái PD-661.
- **Không phải chọn để Vạc đạt:** số hiện tại Vạc vẫn không đạt theo cả A (+44 %) lẫn C (+41 %). Chỉ cách bỏ Rừng cho đạt (+11 %).
- **Nhưng cách C có lợi cho Sát Thủ:** xem 8.5. Đổi thước là quyền PO (PD-661 §6), câu Q-BA-5.

| Số hiện tại (K-815, K634) | A: gộp mọi lượt | B: bỏ Rừng | C: theo vùng |
|---|---|---|---|
| Vạc | +44 | +11 | +41 |
| Bình · Ống · cả Dược Sĩ | +15 · +24 · +24 | +21 · +23 · +20 | +11 · +19 · +20 |
| Dao · Phi Tiêu · Vuốt · cả Sát Thủ | +14 · −20 · +18 · +14 | — | −9 · −19 · 0 · −9 |

### 8.4 Công thức ước
- Chung: `x` = `damageMul` mới ÷ cũ; `b` = phần đòn thường của lượt; `m = b·x + (1 − b)`; dps mới = dps × `m`; thời gian mới = thời gian ÷ `m^k`, `k` = 0,4..0,8 [TẠM].
- Vạc thêm tầm: với từng cặp ván cùng vùng, cùng seed, `dư = max(0, không-vung Vạc − không-vung Bình)`; thời gian mới = (thời gian − `f`·dư) ÷ `m^k`. `f` = phần khoảng cách được bù, 0,3..0,7, giữa 0,5 **[TẠM, đoán theo hình học, độ tin thấp]**.
- Sát Thủ: 36 lượt K634 (Mỏ, Đầm, Thành, Nhật Nguyệt, bản 0.9.6) + 9 lượt Rừng s1–s3 của K-815. Đối chứng: 222 s, dps Pháp sư 114. Giả định đòn thường Sát Thủ từ 0.9.6 tới nay không đổi (số trong `combat.json` đúng bộ K634 đo).

### 8.5 Ước sau đổi
| Nhóm | Thời gian so đối chứng, C (khoảng) | Theo A | dps % Pháp sư |
|---|---|---|---|
| Vạc | **+18** (+13..+24) | +23 (+18..+29) | 90 (ô cao nhất 99) |
| Cả Dược Sĩ (Bình, Ống không đổi) | +18 (+13..+19) | +23 (+18..+24) | 84 |
| Dao | −3..+3 | +21..+28 | 98 |
| Phi Tiêu | −10..+1 | −10..+1 | 93 |
| Vuốt | +8..+19 | **+29..+39** | 99 |
| Cả Sát Thủ | −3..+6 | +21..+28 | 98 |

Rừng cấp 5 (Sát Thủ, so 72 s): Dao 75 s, Phi Tiêu 71 s, Vuốt 77 s; dps 87 · 97 · 87 % Pháp sư (hiện 98 · 116 · 98).

| Ngưỡng | Dược Sĩ | Sát Thủ |
|---|---|---|
| N1 không kẹt | Đạt (tầm xa hơn, không kém đi) | Đạt (ước) |
| N2 hạ ≤ 6 | Đạt (đang cao nhất 5, ở Vạc) | Đạt ở Rừng; 4 vùng kia TBD |
| N3 ±25 % | Đạt theo C; theo A đạt sát, xấu nhất +29 | Đạt theo C; **theo A Dao sát biên, Vuốt không đạt** |
| N4 và lời Harry ≤ 100 % Pháp sư, sàn 60 % | Đạt (ô Vạc Thành 99, sát) | Đạt ở trung vị (Vuốt 99, sát) |
| Chiêu + độc ≤ 70 % | Đạt | Đạt (Rừng Vuốt khoảng 50 %) |
| N5 trung vị hạ theo ô | Đạt | Đạt (ước); 0 lần hạ chỉ giữ được lời ở Rừng, nơi đã đo |

**Theo A thì Vuốt không thể vừa ≤ 100 % vừa trong ±25 % chỉ bằng sát thương:** `damageMul` 1,35 cho +28 % mà dps vẫn 111 %.

### 8.6 Đo lại vòng 2 (sau khi dev áp số)
| Nhóm | Ô | Seed | Lượt |
|---|---|---|---|
| Vạc | 5 vùng | s1–s3 | 15 |
| Sát Thủ | 5 vùng × 3 vũ khí | s1–s3 | 45 |
| Sát Thủ Rừng thêm (giữ cỡ mẫu PD-780) | 3 vũ khí | s4–s6 | 9 |
| Kiểm trôi mã | Bình, Ống: Mỏ s1; Pháp sư Rừng s1; Xạ thủ Đầm s1 | | 4 |
| **Tổng** | | | **73** |

- Bình, Ống và đối chứng dùng lại số K-815 / K776 nếu 4 lượt kiểm trôi trùng khít.
- Thêm s4–s6 cho ô nào vượt ngưỡng «mỗi lượt» đúng 1 lần (PD-661).
- Harness `k815` (chọn ô bằng `TI_CELLS`): **đổi `OUT`**, nếu không nó đọc lại kết quả cũ. Một luồng, chạy khi máy tải < 40.
- Báo cáo ghi cả cách A và C; mỗi vũ khí đã đổi thêm 1 ô Chromium, chưa chạy được thì ghi TBD.
- Vạc còn vượt: ghi tỉ lệ đòn vung hụt trước khi đề xuất tiếp. Ô Vạc nào dps > 100 % Pháp sư cả ở trung vị vũ khí thì trả `damageMul` về 1,55, giữ tầm 160.

### 8.7 Câu cho Mia
| # | Câu | Mặc định đề xuất | Nếu không |
|---|---|---|---|
| Q-BA-3 | Vạc: `range` 160 **cùng lúc** `damageMul` 1,70 (thay thứ tự của PD-778: sát thương trước, tầm 150 sau)? | **Có** | Chỉ 1,70: ước C +33 %, vẫn không đạt |
| Q-BA-4 | Sát Thủ: Dao 0,60, Phi Tiêu 0,52, Vuốt 1,20? Harry chơi thử rồi chỉnh thì số Harry thắng (PD-731) | **Có** | Phi Tiêu vẫn khoảng 116 % Pháp sư ở Rừng |
| Q-BA-5 | N3 gộp theo vùng (cách C) thay cách gộp mọi lượt? | **Có**, áp cho mọi lần đo từ vòng 2 | Giữ A: Vuốt không đạt ±25 %; đề xuất ưu tiên lời Harry (≤ 100 %) và ghi lý do Vuốt chậm |

## 9. Vì sao hai vòng chỉnh chưa cân, và đề xuất vòng 3 (K-251231-884)
Mọi số mới là **[TẠM]**, Mia quyết. Không sửa mã. Script, harness, số tách nguồn: `Docs/product/k884/`.

Nguồn: K776, K815, K881, K610, K634 (`origin/docs/tc-093` @e9978fd0); mã đo `64386f96` (phần `src/sim`, `src/domain`, `src/content` trùng `rc/0.9.8` @f66b9072); 6 lượt ngắn mới (Đầm, Thành × 3 vũ khí Sát Thủ, s1), **thời gian và sát thương trùng khít K881**.

### 9.1 Kết luận
1. **Giảm `damageMul` có tác dụng (bằng khoảng 2/3 mức tính theo từng đòn); thước gộp mọi lượt (A) đo sai cỡ.** Theo tổng (S, mục 9.5) Sát Thủ từ 113 % xuống **100 %** Pháp sư; theo A là 124 → 113 %. Số «trước» của 4 vùng đo bằng công cụ khác (mục 9.3).
2. **Chỉ Phi Tiêu thật sự còn trội** (112–121 % theo mọi cách gộp).
3. **Vạc «+77 % ở Đầm» là một ván (s1).** Tổng 3 ván Đầm giảm 6 % sau đổi.
4. **Thước A không đủ tin để chấm ±25 %:** lấy lại mẫu theo seed thì kết luận lật 25 % số lần; thước tổng (S) 0 %.

### 9.2 Sát thương Sát Thủ theo nguồn (đã đo, 6 lượt)
% tổng sát thương. «Đòn thường» gồm mọi thứ chịu `damageMul` của vũ khí: nhát vung, nhát 2–3 của Song Đao, cú xé của Vuốt, đạn Phi Tiêu (cả nảy).

| Vũ khí · vùng | Vung / đạn đầu | Nhát 2–3 | Xé vùng | **Chịu `damageMul`** | Chiêu vùng / hẹn giờ (gồm bóng) | Chiêu trúng trực tiếp (lướt, ném) | **Không chịu** | Phần cộng nhờ đòn sau lưng | Phần cộng nhờ chí mạng | Sát thương dư (quá máu quái) |
|---|---|---|---|---|---|---|---|---|---|---|
| Dao · Đầm | 31 | 38 | — | **69** | 0 | 31 | **31** | 26 | 23 | 12 |
| Phi Tiêu · Đầm | 63 | — | — | **63** | 0 | 37 | **37** | 23 | 24 | 9 |
| Vuốt · Đầm | 44 | — | 18 | **61** | 0 | 39 | **39** | 32 | 21 | 15 |
| Dao · Thành | 36 | 52 | — | **88** | 12 | 0 | **12** | 2 | 32 | 6 |
| Phi Tiêu · Thành | 64 | — | — | **64** | 9 | 27 | **36** | 4 | 27 | 6 |
| Vuốt · Thành | 61 | — | 19 | **80** | 20 | 0 | **20** | 2 | 29 | 11 |

- **Không chịu `damageMul`: chỉ phần chiêu** (`h.atk` × `damageMul` riêng của chiêu). Cả 45 lượt s1–s3 của K881: Dao 10 %, Phi Tiêu 31 %, Vuốt 36 %.
- **Đòn sau lưng và chí mạng là hệ số nhân**, nên trên đòn thường chúng giảm theo `damageMul`; không phải nguồn riêng. Nhát 2–3 của Song Đao không ăn đòn sau lưng (mã đánh dấu như đòn bóng).
- **Sát thương dư được tính vào dps** (6–15 %). Chưa đo cho Pháp sư nên chưa biết nó nghiêng về ai.
- **Rừng so bốn vùng** (tỉ trọng chiêu, % s1–s3):

| Vũ khí | Rừng | Mỏ | Đầm | Thành | Nhật Nguyệt |
|---|---|---|---|---|---|
| Dao | 26 | 0 | 31 | 13 | 0 |
| Phi Tiêu | 39 | 34 | 35 | 35 | 25 |
| Vuốt | 50 | 37 | 56 | 41 | 24 |

- Rừng có số trước / sau cùng công cụ (s1–s6): đòn thường mỗi giây Dao −4 % (`damageMul` −14 %), Phi Tiêu −10 % (−26 %), Vuốt −26 % (−20 %). Số đòn mỗi giây tăng nhẹ (Phi Tiêu 0,78 → 0,83). Dao giảm ít và Vuốt giảm nhiều hơn `damageMul` thì **chưa rõ vì sao**.
- **Đoán, chưa đo:** Rừng không tách được đòn sau lưng / chí mạng (hết 6 lượt).

### 9.3 Vì sao ước 98 % mà đo ra 112,6 %
| Cùng dữ liệu, % Pháp sư | Trước · A | Sau · A | Trước · S | Sau · S |
|---|---|---|---|---|
| Dao | 115 | 112 | 103 | 92 |
| Phi Tiêu | 130 | 121 | 127 | 112 |
| Vuốt | 129 | 113 | 111 | 97 |
| Cả Sát Thủ | 124 | 113 | 113 | 100 |

(«Trước» = K634 bốn vùng, Chromium 0.9.6, cộng Rừng K815; đối chứng headless; K881 ghi «trước» 118 % theo cách ghép khác. Hai công cụ cho Pháp sư lệch A 5 %, S 0 %.)
- **Đã kiểm:** A lấy một lượt giữa của 45 lượt Sát Thủ chia cho một lượt giữa của 15 lượt Pháp sư (109,1, là một lượt Đầm). Hai lượt đó khác bản đồ, nên tỉ lệ không đo sức vũ khí.
- **Đã kiểm:** theo S, mức giảm thật là Dao −11 %, Phi Tiêu −12 %, Vuốt −13 %. Phi Tiêu đáng lẽ giảm khoảng 18 % nếu chỉ tính số đòn (đòn thường 69 %, `damageMul` −26 %); phần thiếu là do số đòn mỗi giây tăng.
- **Lỗi của tôi ở mục 8.4:** ước bằng thước A trên nền khác công cụ, và ước 98 % cho một thước dao động ±16 điểm.

### 9.4 Vạc Thuốc ở Đầm
Đối chứng Đầm (giữa 6 lượt Pháp sư, Xạ thủ): 209 s.

| seed | Giờ cũ → mới (s) | Vung cũ → mới | Giờ không vung cũ → mới (s) | Vung hụt (mới) | Hạ quái (mới) |
|---|---|---|---|---|---|
| s1 | 333 → **369** | 163 → 149 | 248 → 291 | 50/131 | 33/34 (ra cửa) |
| s2 | 187 → 189 | 88 → 79 | 141 → 148 | 24/71 | 17/17 |
| s3 | 523 → **427** | 219 → 183 | 409 → 332 | 59/164 | 44/45 |

- **Đã kiểm:** giữa 3 ván là s1, nên +60 → +77 % chỉ phản ánh s1 chậm thêm 36 s. s3 nhanh hơn 96 s; tổng 1 043 → 985 s (−6 %); theo S, Đầm +28 → +21 %.
- **Đã kiểm:** Vạc mất giờ ở lúc không vung đòn (khoảng 3/4 đến 4/5 lượt); vung hụt 34–38 %, mỗi lượt tốn khoảng 12–31 s.
- **Đoán, chưa đo:** phần còn lại là đuổi theo quái bị đẩy văng và đường đi của bot; bot bấm đánh ở ≤ 3 ô, xa hơn tầm Vạc.

### 9.5 Độ ổn định của từng cách gộp
Lấy lại mẫu 4 000 lần: trong mỗi vùng rút lại 3 seed, dùng cùng seed cho vũ khí và đối chứng. «Rộng» = bề rộng khoảng 90 %; «lật» = tỉ lệ mẫu cho kết luận Đạt / Không khác kết luận gốc. Trung bình trên 8 mục: Bình, Ống, Vạc, Dao, Phi Tiêu, Vuốt, Pháp sư, Xạ thủ. **Hộ vệ không có trong K776: TBD.**

| Cách | Giờ: rộng / lật | dps: rộng / lật | Vạc cũ → mới, giờ (tổng giờ thật −5 %) |
|---|---|---|---|
| A: giữa mọi lượt (PD-804) | 38,8 / 25,2 % | 17,2 / 7,5 % | +44 → +50 %, **ngược chiều** |
| C: giữa 5 tỉ lệ vùng | 18,8 / 8,6 % | 13,9 / 10,2 % | +41 → +14 % |
| G: trung bình nhân 5 vùng | 15,1 / 14,3 % | 10,0 / 7,5 % | +34 → +27 % |
| **S: tổng 5 vùng** | **7,6 / 0,0 %** | **7,4 / 7,3 %** | **+19 → +13 %, cùng chiều** |

Số gốc theo từng cách (giờ so đối chứng % · dps % Pháp sư):

| Mục | A | C | G | S |
|---|---|---|---|---|
| Vạc | +50 · 86 | +14 · 86 | +27 · 88 | +13 · 86 |
| Bình | +15 · 78 | +11 · 78 | +21 · 75 | +17 · 76 |
| Ống | +24 · 77 | +19 · 71 | +16 · 71 | +15 · 74 |
| Dao | +34 · 112 | −3 · 95 | +1 · 95 | +0 · 92 |
| Phi Tiêu | −3 · 121 | −6 · 120 | −5 · 117 | −15 · 112 |
| Vuốt | +31 · 113 | +18 · 93 | +18 · 96 | +14 · 97 |
| Cả Sát Thủ | +18 · 113 | +2 · 101 | +4 · 104 | +0 · 100 |
| Cả Dược Sĩ | +24 · 84 | +15 · 79 | +20 · 78 | +15 · 78 |
| Pháp sư | −15 · 100 | +1 · 100 | +1 · 100 | −1 · 100 |
| Xạ thủ | +5 · 94 | −1 · 101 | +5 · 95 | +1 · 100 |

**Đề xuất: S, chốt trước vòng 3, áp cho mọi nghề, luôn in A bên cạnh.**
- Giờ: Σ (trung bình giờ 3 seed của vũ khí, từng vùng) ÷ Σ (cùng vậy của Pháp sư và Xạ thủ).
- dps: (Σ trung bình sát thương ÷ Σ trung bình giờ) của vũ khí ÷ cùng vậy của Pháp sư. Cả nghề: gộp các vũ khí, mỗi vũ khí trọng số bằng nhau.
- Ngưỡng ±25 %, ≤ 100 %, N1, N2, N5 giữ nguyên.
- **Cần biết trước khi nhận:** tôi đã thấy kết quả lúc chọn; tiêu chí là độ ổn định và cùng chiều giờ thật, nhưng S làm Vạc, Dao, Vuốt đạt. S cho vùng dài (Thành, Nhật Nguyệt) trọng số lớn, Rừng rất nhỏ: Vạc Rừng +34 % không còn hiện ở số gộp, nên vẫn phải in bảng theo vùng.
- **dps sát 100 % không phân định được:** Xạ thủ 100 % [98; 103], lật 36 %; Vuốt 97 % lật 21 %. Với 15 lượt, chênh dưới khoảng 5 điểm là nhiễu.

### 9.6 Số chỉnh lần ba: một khoá
| Khoá `combat.json` | Cũ → mới | Ước theo S | Ước theo A | Tin cậy |
|---|---|---|---|---|
| `ranged.shuriken.damageMul` | 0,52 → **0,42** | dps 97–102 % Pháp sư; giờ −7 … −2 % | dps 105–110 % (vẫn vượt) | Vừa |
| Nếu Mia giữ A | 0,52 → **0,38** | dps 91–98 % | dps 99–106 % | Thấp |

- Công thức: m = 1 − 0,69 × (1 − x), x = số mới ÷ 0,52; dps mới = dps × m^k, k = 0,65 (suy từ vòng 2, nền khác công cụ) đến 1; giờ mới ≈ giờ ÷ m^k.
- **Không đổi:** Vạc (`range` 160, 1,70), Dao 0,60, Vuốt 1,20. Theo S cả ba đạt. Theo A, Dao và Vuốt vượt cả giờ lẫn dps: giảm sát thương thì giờ tệ thêm, tăng thì dps tệ thêm, nên không có số nào đạt cả hai.
- Phi Tiêu Thành đang 130 %: sau đổi ô này ước vẫn trên 100 %. Ngưỡng chấm trên cả vũ khí, không theo ô.

### 9.7 Đo vòng 3 (sau khi dev áp số)
| Nhóm | Lượt |
|---|---|
| Phi Tiêu: 5 vùng × s1–s3 | 15 |
| Kiểm trôi: Pháp sư Rừng s1, Song Đao Mỏ s1 | 2 |
| **Tổng** | **17** |

- Mọi số khác dùng lại K881 / K815 / K776 nếu 2 lượt kiểm trôi trùng khít. Đổi `OUT` của harness.
- Chốt cách gộp (Q-BA-6) **trước** khi chạy. Báo cáo in S và A, kèm bảng theo vùng.
- Phi Tiêu còn trên 100 % theo S: chỉnh tiếp bằng m^k đo được ở vòng này, không đổi thước.

### 9.8 Câu cho Mia (thay Q-BA-5)
| # | Câu | Mặc định đề xuất | Nếu không |
|---|---|---|---|
| Q-BA-6 | Đổi cách gộp của PD-804 sang S (tổng 5 vùng), áp mọi nghề từ vòng 3, in A bên cạnh? | **Có** | Giữ A: ghi rõ Đạt / Không của A dao động (lật 25 % ở giờ); Vạc, Dao, Vuốt vẫn «Không đạt», không đề xuất số cho chúng |
| Q-BA-7 | Phi Tiêu `damageMul` 0,52 → 0,42? | **Có** (giữ A thì 0,38) | Phi Tiêu vẫn 112 % Pháp sư, trái lời Harry |

## Lịch sử
- v1.03 · 2027-01-01 · thêm mục 9: gốc của hai vòng chỉnh chưa cân (tách nguồn sát thương, Vạc Đầm, độ ổn định cách gộp), đề xuất thước tổng và Phi Tiêu 0,42 (K-251231-884) · (BA) Kane
- v1.02 · 2027-01-01 · thêm mục 8: số bước 2 cho Vạc và Sát Thủ sau K-815, chọn cách gộp N3, kế hoạch đo vòng 2 (K-251231-871) · (BA) Kane
- v1.01 · 2026-12-31 · thêm mục 7: rà chỗ trao món «hợp nghề» cho nghề mới (K-251231-823) · (BA) Kane
- v1.00 · 2026-12-31 · tạo: khoảng trống cấp 3–9, chiêu nhập môn cho 3 nghề mới, số Dược Sĩ, kiểm Sát Thủ, cách đo lại · (BA) Kane
