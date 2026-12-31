# BALANCE-NEW-CLASSES · Cấp 1–9 của nghề mới và số Dược Sĩ
Phiên bản: v1.00 · 2026-12-31 · (BA) Kane (BA-2) · thẻ K-251231-814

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

## Lịch sử
- v1.00 · 2026-12-31 · tạo: khoảng trống cấp 3–9, chiêu nhập môn cho 3 nghề mới, số Dược Sĩ, kiểm Sát Thủ, cách đo lại · (BA) Kane
