# BALANCE-NEW-CLASSES · Cấp 1–9 của nghề mới, số Dược Sĩ, đồ «hợp nghề»
Phiên bản: v1.01 · 2026-12-31 · (BA) Kane (BA-2) · thẻ K-251231-814, K-251231-823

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

## Lịch sử
- v1.01 · 2026-12-31 · thêm mục 7: rà chỗ trao món «hợp nghề» cho nghề mới (K-251231-823) · (BA) Kane
- v1.00 · 2026-12-31 · tạo: khoảng trống cấp 3–9, chiêu nhập môn cho 3 nghề mới, số Dược Sĩ, kiểm Sát Thủ, cách đo lại · (BA) Kane
