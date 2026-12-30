# Trấn Phái kiểu Ascendancy: vòng tròn 8 hướng, 16 nút, giá không đồng dạng, bé có 8 → 12 điểm (TRAN-PHAI-ASCENDANCY)
Phiên bản: v1.06 · 2026-12-30 · (PO) Mia (PO-1) · thẻ K-251230-459 (Harry góp ý H-49, 30/12), K-251230-451, K-251230-448 · nhánh docs/us-093 · **chờ Harry duyệt (H-49)**
Nguồn: lời Harry 30/12 nói (giọng nói): "các chi đấy, nên có lúc phân đều, có lúc lệch 13, có lúc thì 22 tùy theo nhánh, có thể tăng lên thành 22 point total hoặc 24 point, và chỉ tăng 8 đến 12" (Jarvis hiểu, dùng làm giả định: mục 1 và 11); bản v1.05 cùng tệp (`origin/docs/us-093` c31c9a1d, đọc 30/12); PO-DECISIONS v1.53; REVIEW-TP-POE 44618394; TRAN-PHAI-RING 032b882f; dữ liệu `origin/release/0.9.3` (`talents.json`, `engines.json`, `classKit.json`, `weaponTypes.json`, `skills.json`, đọc 30/12); US-093-HARRY-1229 §4; nghiên cứu PoE mục 2.
Loại: yêu cầu sản phẩm (PO), **thay v1.05**: giữ khung 1 vòng / Tâm / 8 hướng / 4 loại × 2 / 16 nút; **đổi cấu trúc giá** (3 kiểu nhánh), **tổng mở hết 24**, **điểm bé 8 → 12**. Chỉ tài liệu, game không đổi. Xếp bản: 0.9.3.

## 1. Tóm tắt (đọc 30 giây)
- **Lời Harry hiểu thế này (giả định, mục 11):** các nhánh **không đồng dạng**: có nhánh chia **đều**, có nhánh **lệch 1–3** (nút đầu rẻ, nút cuối đắt và mạnh hơn), có nhánh **2–2**; tổng giá mở hết cây **22 hoặc 24 (chọn 24)**; bé có **8 → 12** điểm, tăng dần theo mốc thử thách.
- Khung giữ nguyên: **1 vòng tròn, Tâm miễn phí, 8 hướng, 16 nút** (6 hướng thẳng nhỏ → lớn + 2 hướng rẽ HỆ CHIÊU chọn 1). 4 loại hướng × 2: **DÒNG**, **HỆ CHIÊU**, **VŨ KHÍ**, **HỖ TRỢ**.
- **Giá mới (mỗi nghề đúng 3 kiểu thẳng + rẽ):** **lệch 1–3** (DÒNG 1, VŨ KHÍ 2: nút nhỏ 1, nút lớn 3, hiệu lực lớn gấp đôi) · **đều 1–1** (DÒNG 2, HỖ TRỢ 2) · **2–2** (VŨ KHÍ 1, HỖ TRỢ 1: mỗi nút 2, hiệu lực ×1,5) · **rẽ 2** (2 HỆ CHIÊU, chọn 1 trong 2 nút giá 2). Mở hết = 4 + 2 + 4 + 4 + 4 + 2 + 2 + 2 = **24** (L2).
- **Điểm bé:** mốc cấp 10 / 20 / 30 / 40 cho **+2 / +3 / +3 / +4 = 12**; tới mốc 30 bé có **8**, mốc 40 đủ **12** (nửa cây). Cùng 4 boss tinh anh đã có (US-093-4a), chỉ đổi số điểm thưởng.
- Mỗi nghề có **3 build mẫu, mỗi build ghi ở 8 điểm và mở rộng ở 12 điểm** (mục 10). Chiến lực lệch ≤ 12 % (ước).
- Giữ: Lối đang chọn miễn phí, tầng Lối theo cấp + nút (L5), tẩy ở Làng, golden n=1. Chỉ học **cấu trúc** của PoE, không chép tên / hình / số / chữ.

## 2. Cấu trúc cây Ascendancy của PoE (nghiên cứu 30/12/2026)
Wiki chính (poewiki.net, poe2wiki.net) chặn trình đọc tự động (trang "Access Denied"), nên dùng tổng hợp tìm kiếm từ các nguồn bên dưới; số nào chỉ có 1 nguồn thì ghi rõ.
| Điểm cấu trúc | PoE1 | PoE2 | Nguồn |
|---|---|---|---|
| Tổng điểm | **8** (tối đa) | **8**, chia 4 cặp | [poewiki Ascendancy](https://www.poewiki.net/wiki/Ascendancy_class) · [maxroll PoE2](https://maxroll.gg/poe2/getting-started/trials-of-ascendancy) |
| Cách kiếm | Hoàn thành thử thách "Labyrinth": Thường +2, Khó +2 (tổng 4), Tối thượng +2 (tổng 6), rồi Labyrinth cuối trò +2 = 8 | Mỗi thử thách +2, 4 thử thách = 8; thử thách 1 mở nhánh nghề; thử thách sau khó hơn (cấp khoá, số tầng) | [poewiki](https://www.poewiki.net/wiki/Ascendancy_class) · [maxroll](https://maxroll.gg/poe2/getting-started/trials-of-ascendancy) · [mobalytics](https://mobalytics.gg/poe-2/guides/how-to-ascend) |
| Số nút một cây | **12–16** nút / nhánh nghề (nhỏ + lớn) | Mỗi nghề phụ **6–8 nút lớn** (Hiệp sĩ 7, Pathfinder 8) | [poewiki](https://www.poewiki.net/wiki/Ascendancy_skill_tree) · [rankedboost](https://rankedboost.com/path-of-exile-2/tier-list/knight/) |
| Nút lớn ↔ nhỏ | Mỗi nút lớn **nằm sau 1 nút nhỏ** ⇒ lấy 1 nút lớn tốn **2 điểm**; có nút lớn nằm sau nút lớn khác = 4 điểm (chỉ được 1 nút kiểu này tới khi đủ 8) | Mỗi nút lớn 2 điểm; nút xa nhất cách gốc 4 điểm | [poewiki](https://www.poewiki.net/wiki/Ascendancy_skill_tree) · [rankedboost](https://rankedboost.com/path-of-exile-2/tier-list/pathfinder/) |
| Hình dạng | Cụm nhỏ tách khỏi cây thường, **nhánh tỏa ra từ điểm gốc** | **Nhiều nhánh (ví dụ 6) tỏa từ trung tâm** | [gamertagmythras Knight](https://gamertagmythras.com/blog/path-of-exile-2/path-of-exile-2-knight-ascendancy) (tin cậy 70 %; "vòng tròn" chưa có nguồn chữ, theo hình ảnh quen thuộc) |
| Lấy được bao nhiêu nút lớn | 8 điểm ⇒ **khoảng 4 nút lớn** (hoặc 3 nếu có đường 4 điểm) | **4 nút lớn** | suy từ các dòng trên |
| Ngoại lệ | Một nghề đặc biệt có cấu trúc khác (nút lớn cần 2 nút nhỏ đứng trước, tối đa 3 nút lớn khi đủ 8 điểm) | — | [poewiki](https://www.poewiki.net/wiki/Ascendancy_class) |
**Bài học cấu trúc (không chép nội dung):** (1) ngân sách nhỏ cố định (8) so với cây to hơn nhiều ⇒ luôn phải bỏ lại; (2) nút nhỏ là "phí vào cửa" của nút lớn; (3) nhánh tỏa từ một gốc, mỗi nhánh một hướng chơi; (4) điểm đến từng đợt thử thách, mỗi đợt 2.

## 3. Áp cho game: khung chốt và chỗ chỉnh
Khung Jarvis (TP-POE-RESET) + lời Harry 30/12 (H-49): vòng tròn, Tâm miễn phí, 16 nút = 8 hướng × 2, 2 hướng rẽ; **giá không đồng dạng**; tổng mở hết 22 / 24; bé 8 → 12.
| # | Chỗ chỉnh so với khung | Lý do |
|---|---|---|
| C1 | Hướng rẽ (2 HỆ CHIÊU) không có nút nhỏ: Tâm chia ra **2 nút lớn khoá nhau, giá 2** (giữ v1.05) | Giữ đúng **16 nút**; hướng rẽ là kiểu "rẽ 2" |
| C2 | Nút lớn của Lối **không còn "bật Lối"** (giữ v1.05); nút nhỏ cho tầng T1–T2, nút lớn cho T3 theo cấp | Giữ cỗ máy LAN / TÍCH / CHUỖI và ⭐ hiện có |
| C3 | Hiệu ứng nút Lối là tham số có sẵn (giữ v1.05); nút giá 3 lấy **cùng tham số, gấp đôi số**, nút giá 2 (kiểu 2–2) **×1,5** | Không viết hiệu ứng mới; mạnh theo giá (L8) |
| C4 | **Giữ 16 nút** (không thêm nút để ra các kiểu giá): chỉ đổi giá và số của nút sẵn có | "Đừng đẻ thêm": cùng 48 tên đã quét trùng, Dev không phải làm hành vi mới |
| C5 | **Tổng mở hết = 24, không phải 22** (lý do: mục 11 Q9) | 24 = 2 × 12 ⇒ bé có 12 là đúng **nửa cây**, 8 là **một phần ba**; 3 kiểu × 2 hướng cân xứng |
| C6 | **Điểm kiếm theo mốc 2 / 3 / 3 / 4** thay vì 2 / 2 / 2 / 2 (sửa PD-559; PD-601) | Dùng 4 boss tinh anh sẵn có, "tăng dần theo mốc" |

## 4. Luật chung
| # | Luật |
|---|---|
| L1 | Cây mỗi nghề: **16 nút** = 6 hướng thẳng (nhỏ → lớn) + 2 hướng rẽ (2 lớn khoá nhau). Đúng **10 nút lớn + 6 nút nhỏ**. Tâm không phải nút. |
| L2 | **Giá theo kiểu nhánh** (mọi nghề giống nhau theo vị trí): **lệch 1–3**: nhỏ 1, lớn 3 (hướng DÒNG 1, VŨ KHÍ 2). **Đều 1–1**: nhỏ 1, lớn 1 (DÒNG 2, HỖ TRỢ 2). **2–2**: nhỏ 2, lớn 2 (VŨ KHÍ 1, HỖ TRỢ 1). **Rẽ 2**: mỗi nút lớn 2, chọn 1 (HỆ CHIÊU 1, 2). **Tổng mở hết = 4 + 2 + 4 + 4 + 4 + 2 + 2 + 2 = 24** (lệch 4, đều 2, 2–2 4, lệch 4, 2–2 4, đều 2, rẽ 2, rẽ 2 theo thứ tự DÒNG 1, DÒNG 2, VŨ KHÍ 1, VŨ KHÍ 2, HỖ TRỢ 1, HỖ TRỢ 2, HC 1, HC 2). Tổng giá **mọi nút** kể cả nút bị khoá loại trừ = 28. |
| L3 | **Điểm kiếm:** 4 boss tinh anh (cấp 10 / 20 / 30 / 40) cho **+2 / +3 / +3 / +4**; tích luỹ **2 / 5 / 8 / 12**; `spent ≤ earned ≤ 12` (PD-601). |
| L4 | **Cổng cấp** (kèm Thử Luyện `TL-<nghề>-<cấp>`): nút nhỏ cấp **10**; nút lớn giá 1 hoặc 2 cấp **20**; **nút lớn giá 3 cấp 30**; HỆ CHIÊU 1 cấp **20**, HỆ CHIÊU 2 cấp **30**. Mốc 40 không có nút riêng: 4 điểm mốc 40 tiêu vào nút còn lại. Không kẹt điểm: ở mọi mốc, giá nút mở được theo cấp ≥ điểm đã kiếm (script mục 12). |
| L5 | **Tầng Lối** (giữ v1.05): chưa mua gì = T0; có nút nhỏ Lối = tối đa **T2**; có nút lớn Lối = tối đa **T3** (kiểu lệch: nút lớn giá 3 cấp 30, đúng cấp mở T3); tầng thật = min(trần theo nút, tầng theo cổng cấp + Thử Luyện `t1..t4`). **T4** khoá tới 0.9.7 (PD-516), không tốn điểm. |
| L6 | **Khoá nhau:** đúng **2 cặp** mỗi nghề (2 hướng HỆ CHIÊU). Tẩy là gỡ khoá. |
| L7 | **Hai Lối:** Lối đang chọn miễn phí (T0); cả hai Lối đều có thể mua nút; **chỉ Lối đang chọn chạy cỗ máy** (PD-597). |
| L8 | **Hiệu ứng chỉ dùng tham số / hành vi có sẵn, có trần.** Số theo giá: nút giá 1 = số v1.05; **giá 2 (kiểu 2–2) = ×1,5 số v1.05**; **giá 3 (kiểu lệch) = ×2 số v1.05**; HỆ CHIÊU giá 2 giữ hành vi sẵn có. Các điểm khác của L8 v1.05 (a)–(d) giữ nguyên (DÒNG = `LaneParams`; VŨ KHÍ chỉ khi cầm đúng loại; `rangedDamage` + `rangedDamageCap` cho vũ khí bắn xa, PD-596; HỖ TRỢ = chỉ số `classKit.json`). Số nào vượt trần: **chạm trần thì dừng, QC báo** (nút `radius` +1,0, `baseSpeed` +7,5 %, `def` +15 %, `burstMul` +20 % ⚑ Ben đo). |
| L9 | Tẩy và đổi điểm chỉ ở Làng, miễn phí, `earned` không đổi. Điểm và cây theo (bé, nghề) (PD-560). |
| L10 | Tên ≤ 2 từ, 100 % tiếng Việt, **giữ nguyên 48 tên v1.05** (PD-599); quét lại 30/12 bằng script (mục 12): 0 trùng. |

## 5. Điểm có được và tiêu
| Mốc | Điều kiện | Điểm | Tích luỹ | Mở được (ví dụ) |
|---|---|---|---|---|
| 10 | boss tinh anh mốc 10 | **+2** | 2 | 2 nút nhỏ giá 1, hoặc 1 nút nhỏ giá 2 |
| 20 | boss tinh anh mốc 20 | **+3** | 5 | nút lớn giá 1 / 2, HỆ CHIÊU 1 (giá 2) |
| 30 | boss tinh anh mốc 30 | **+3** | **8** | HỆ CHIÊU 2, nút lớn giá 3 (cấp 30) |
| 40 | boss tinh anh mốc 40 | **+4** | **12** | điểm tiêu vào nút còn lại; T4 Lối (khoá 0.9.7) không tốn điểm |
Save đã tiêu nhiều hơn điểm kiếm: `earned = max(earned, spent)` (giữ). Boss tinh anh, cách kiếm, nhiệm vụ làm lại khi chết: giữ US-093-4a, chỉ đổi số 2 / 3 / 3 / 4 (bảng một dòng trong `talentQuests.json`).

## 6. Sơ đồ chữ một nghề (cho Dom vẽ): Hộ vệ
Vòng tròn, Tâm giữa, 8 nan đều 45° (giữ TRAN-PHAI-RING v1.00). · nhỏ · ● lớn · (số) giá · ⟷ chọn 1. Hướng cùng loại đứng cạnh nhau (DQ-R-2, PD-598). **Dải điểm ghi ◆ "n / 12" (đổi từ "n / 8", PD-598).**
| Nan (kim đồng hồ từ trên trái) | Vị trí | Kiểu · cấp | Nút nhỏ → lớn (giá) |
|---|---|---|---|
| 1 · HỆ CHIÊU 1 | trên trái | rẽ 2 · cấp 20 | Tâm → ●Lao Cứu (2) ⟷ ●Neo Bạn (2) (chọn 1) |
| 2 · HỆ CHIÊU 2 | trên phải | rẽ 2 · cấp 30 | Tâm → ●Núi Trấn (2) ⟷ ●Đất Trói (2) (chọn 1) |
| 3 · HỖ TRỢ 1 | phải trên | 2–2 · cấp 10 / 20 | Tâm → ·Da Dày (2) → ●Giáp Sắt (2) |
| 4 · HỖ TRỢ 2 | phải dưới | đều 1–1 · cấp 10 / 20 | Tâm → ·Chân Nhẹ (1) → ●Hồi Sức (1) |
| 5 · VŨ KHÍ 2 | dưới phải | lệch 1–3 · cấp 10 / 30 | Tâm → ·Búa Nặng (1) → ●Búa Dội (3) |
| 6 · VŨ KHÍ 1 | dưới trái | 2–2 · cấp 10 / 20 | Tâm → ·Kiếm Sắc (2) → ●Kiếm Nhanh (2) |
| 7 · DÒNG 2 | trái dưới | đều 1–1 · cấp 10 / 20 | Tâm → ·Nảy Thêm (1) → ●Nảy Xa (1) |
| 8 · DÒNG 1 | trái trên | lệch 1–3 · cấp 10 / 30 | Tâm → ·Nổ Sớm (1) → ●Nổ Rộng (3) |
Thứ tự vòng (kim đồng hồ từ trên trái): HỆ CHIÊU 1 → HỆ CHIÊU 2 → HỖ TRỢ 1 → HỖ TRỢ 2 → VŨ KHÍ 2 → VŨ KHÍ 1 → DÒNG 2 → DÒNG 1. Cả 3 nghề cùng vị trí và cùng kiểu giá theo hướng, chỉ khác tên / hiệu ứng.

## 7. Bảng 48 nút (3 nghề × 16)
Ghi chú chung: nhỏ → `requires` Tâm; lớn thẳng → `requires` nút nhỏ cùng hướng; lớn rẽ → `requires` Tâm + `excludes` nút kia. Id và tên giữ v1.05; **đổi giá, cổng cấp của nút lớn giá 3, và số hiệu ứng theo L8**. Hiệu lực số là [tạm], QC / Ben đo. Icon: icon đầu = hệ / loại, icon sau = hành vi.
### Hộ vệ (Sữa) · Kim / Thổ · Kiếm, Búa
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> khien_day_len_s(["· Nổ Sớm (1)"]) --> khien_day_len_b["● Nổ Rộng (3)"]
  TAM --> giao_xuyen_nay_s(["· Nảy Thêm (1)"]) --> giao_xuyen_nay_b["● Nảy Xa (1)"]
  TAM --> he_kim_a["● Lao Cứu (2)"]
  TAM --> he_kim_b["● Neo Bạn (2)"]
  he_kim_a -. chọn 1 .- he_kim_b
  TAM --> he_tho_a["● Núi Trấn (2)"]
  TAM --> he_tho_b["● Đất Trói (2)"]
  he_tho_a -. chọn 1 .- he_tho_b
  TAM --> vk_kiem_s(["· Kiếm Sắc (2)"]) --> vk_kiem_b["● Kiếm Nhanh (2)"]
  TAM --> vk_bua_s(["· Búa Nặng (1)"]) --> vk_bua_b["● Búa Dội (3)"]
  TAM --> ht_ben_s(["· Da Dày (2)"]) --> ht_ben_b["● Giáp Sắt (2)"]
  TAM --> ht_chay_s(["· Chân Nhẹ (1)"]) --> ht_chay_b["● Hồi Sức (1)"]
```

| id | Hướng · kiểu | Loại · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `khien_day_len.s` | DÒNG 1 · lệch 1–3 | · nhỏ · **1** | **Nổ Sớm** | 🛡⏱ | Lối Khiên: `threshold` −1 (sàn 1); tầng Lối lên tới T2 theo cấp | cấp 10 + TL-guardian-10 | Tâm |  |
| `khien_day_len.b` | DÒNG 1 · lệch 1–3 | ● lớn · **3** | **Nổ Rộng** | 🛡💥 | Lối Khiên: `radius` +1,0 (gấp đôi v1.05); tầng Lối lên tới T3 theo cấp | cấp 30 + TL-guardian-30 | `khien_day_len.s` |  |
| `giao_xuyen_nay.s` | DÒNG 2 · đều 1–1 | · nhỏ · **1** | **Nảy Thêm** | ⚔️➕ | Lối Giáo: `jumps` +1; tầng tới T2 | cấp 10 + TL-guardian-10 | Tâm |  |
| `giao_xuyen_nay.b` | DÒNG 2 · đều 1–1 | ● lớn · **1** | **Nảy Xa** | ⚔️↗ | Lối Giáo: `range` +0,5; tầng tới T3 | cấp 20 + TL-guardian-20 | `giao_xuyen_nay.s` |  |
| `he_kim.a` | HỆ CHIÊU 1 · rẽ 2 | ● lớn (rẽ) · **2** | **Lao Cứu** | 🏃🛡 | chiêu phụ `dash` thuần (hệ Kim): lao tới (PD-597) | cấp 20 + TL-guardian-20 | Tâm | `he_kim.b` |
| `he_kim.b` | HỆ CHIÊU 1 · rẽ 2 | ● lớn (rẽ) · **2** | **Neo Bạn** | ⚓🛡 | chiêu phụ `anchor_shield` (hệ Kim): khiên neo che bạn gần nhất | cấp 20 + TL-guardian-20 | Tâm | `he_kim.a` |
| `he_tho.a` | HỆ CHIÊU 2 · rẽ 2 | ● lớn (rẽ) · **2** | **Núi Trấn** | ⛰️🏔️ | chiêu phụ `slow_zone` thuần (hệ Thổ): vùng 4 ô 6 s, quái chậm (PD-588, PD-597) | cấp 30 + TL-guardian-30 | Tâm | `he_tho.b` |
| `he_tho.b` | HỆ CHIÊU 2 · rẽ 2 | ● lớn (rẽ) · **2** | **Đất Trói** | ⛰️🔗 | chiêu phụ `root_zone` (hệ Thổ): trói quái 2 s | cấp 30 + TL-guardian-30 | Tâm | `he_tho.a` |
| `vk_kiem.s` | VŨ KHÍ 1 · 2–2 | · nhỏ · **2** | **Kiếm Sắc** | ⚔️✨ | khi cầm Kiếm: đòn thường `basicMul` +9 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `vk_kiem.b` | VŨ KHÍ 1 · 2–2 | ● lớn · **2** | **Kiếm Nhanh** | ⚔️⏱ | khi cầm Kiếm: `cdr` +6 % | cấp 20 + TL-guardian-20 | `vk_kiem.s` |  |
| `vk_bua.s` | VŨ KHÍ 2 · lệch 1–3 | · nhỏ · **1** | **Búa Nặng** | 🔨➕ | khi cầm Búa: đòn thường `basicMul` +8 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `vk_bua.b` | VŨ KHÍ 2 · lệch 1–3 | ● lớn · **3** | **Búa Dội** | 🔨💥 | khi cầm Búa: chiêu theo vũ khí `radius` +1,0 | cấp 30 + TL-guardian-30 | `vk_bua.s` |  |
| `ht_ben.s` | HỖ TRỢ 1 · 2–2 | · nhỏ · **2** | **Da Dày** | ❤️➕ | `hp` +9 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `ht_ben.b` | HỖ TRỢ 1 · 2–2 | ● lớn · **2** | **Giáp Sắt** | 🛡🔩 | `def` +15 % | cấp 20 + TL-guardian-20 | `ht_ben.s` |  |
| `ht_chay.s` | HỖ TRỢ 2 · đều 1–1 | · nhỏ · **1** | **Chân Nhẹ** | 👟 | `baseSpeed` +4 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `ht_chay.b` | HỖ TRỢ 2 · đều 1–1 | ● lớn · **1** | **Hồi Sức** | 💖⏱ | `hpRegenPct` +0,005 | cấp 20 + TL-guardian-20 | `ht_chay.s` |  |
### Pháp sư · Lửa / Băng-Nước / Sét · Gậy, Quyền trượng
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> set_nhay_s(["· Nhảy Thêm (1)"]) --> set_nhay_b["● Sét Xa (3)"]
  TAM --> phep_kich_phep_s(["· Kích Hạ (1)"]) --> phep_kich_phep_b["● Nối Mạnh (1)"]
  TAM --> he_bang_a["● Băng Chắn (2)"]
  TAM --> he_bang_b["● Vùng Lạnh (2)"]
  he_bang_a -. chọn 1 .- he_bang_b
  TAM --> he_lua_a["● Mưa Phép (2)"]
  TAM --> he_lua_b["● Cầu Nảy (2)"]
  he_lua_a -. chọn 1 .- he_lua_b
  TAM --> vk_gay_s(["· Gậy Mạnh (2)"]) --> vk_gay_b["● Gậy Tinh (2)"]
  TAM --> vk_truong_s(["· Trượng Nặng (1)"]) --> vk_truong_b["● Trượng Rộng (3)"]
  TAM --> ht_phep_s(["· Nguồn Phép (2)"]) --> ht_phep_b["● Phép Nhanh (2)"]
  TAM --> ht_ao_s(["· Áo Phép (1)"]) --> ht_ao_b["● Gót Gió (1)"]
```

| id | Hướng · kiểu | Loại · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `set_nhay.s` | DÒNG 1 · lệch 1–3 | · nhỏ · **1** | **Nhảy Thêm** | ⚡➕ | Lối Sét: `jumps` +1; tầng tới T2 | cấp 10 + TL-mage-10 | Tâm |  |
| `set_nhay.b` | DÒNG 1 · lệch 1–3 | ● lớn · **3** | **Sét Xa** | ⚡📏 | Lối Sét: `range` +1,0 (gấp đôi v1.05); tầng tới T3 | cấp 30 + TL-mage-30 | `set_nhay.s` |  |
| `phep_kich_phep.s` | DÒNG 2 · đều 1–1 | · nhỏ · **1** | **Kích Hạ** | ⛓💀 | Lối Phép: `onKill` +1 (hạ quái cũng kích; PD-578); tầng tới T2 | cấp 10 + TL-mage-10 | Tâm |  |
| `phep_kich_phep.b` | DÒNG 2 · đều 1–1 | ● lớn · **1** | **Nối Mạnh** | ⛓💥 | Lối Phép: `burstMul` +~10 %; tầng tới T3 | cấp 20 + TL-mage-20 | `phep_kich_phep.s` |  |
| `he_bang.a` | HỆ CHIÊU 1 · rẽ 2 | ● lớn (rẽ) · **2** | **Băng Chắn** | 🧊🧱 | chiêu phụ `ice_wall` (hệ Băng-Nước): tường chặn / làm chậm 4 s | cấp 20 + TL-mage-20 | Tâm | `he_bang.b` |
| `he_bang.b` | HỆ CHIÊU 1 · rẽ 2 | ● lớn (rẽ) · **2** | **Vùng Lạnh** | 🧊🌀 | chiêu phụ `slow_zone` (hệ Băng-Nước): vùng lạnh 5 s, quái chậm | cấp 20 + TL-mage-20 | Tâm | `he_bang.a` |
| `he_lua.a` | HỆ CHIÊU 2 · rẽ 2 | ● lớn (rẽ) · **2** | **Mưa Phép** | 🔥🌧 | chiêu phụ `rain` (hệ Lửa): mưa lửa vùng 6 s | cấp 30 + TL-mage-30 | Tâm | `he_lua.b` |
| `he_lua.b` | HỆ CHIÊU 2 · rẽ 2 | ● lớn (rẽ) · **2** | **Cầu Nảy** | 🔥⤴ | chiêu phụ `bounce_shot` (hệ Lửa): cầu lửa nảy qua quái | cấp 30 + TL-mage-30 | Tâm | `he_lua.a` |
| `vk_gay.s` | VŨ KHÍ 1 · 2–2 | · nhỏ · **2** | **Gậy Mạnh** | 🪄➕ | khi cầm Gậy: `rangedDamage` +9 % (mọi đạn, trần `rangedDamageCap`; PD-596) | cấp 10 + TL-mage-10 | Tâm |  |
| `vk_gay.b` | VŨ KHÍ 1 · 2–2 | ● lớn · **2** | **Gậy Tinh** | 🪄✨ | khi cầm Gậy: `manaRegen` +0,75 | cấp 20 + TL-mage-20 | `vk_gay.s` |  |
| `vk_truong.s` | VŨ KHÍ 2 · lệch 1–3 | · nhỏ · **1** | **Trượng Nặng** | 🔱➕ | khi cầm Quyền trượng: `rangedDamage` +8 % (PD-596) | cấp 10 + TL-mage-10 | Tâm |  |
| `vk_truong.b` | VŨ KHÍ 2 · lệch 1–3 | ● lớn · **3** | **Trượng Rộng** | 🔱💥 | khi cầm Quyền trượng: chiêu theo vũ khí `radius` +1,0 | cấp 30 + TL-mage-30 | `vk_truong.s` |  |
| `ht_phep.s` | HỖ TRỢ 1 · 2–2 | · nhỏ · **2** | **Nguồn Phép** | 🔷➕ | `manaRegen` +0,75 | cấp 10 + TL-mage-10 | Tâm |  |
| `ht_phep.b` | HỖ TRỢ 1 · 2–2 | ● lớn · **2** | **Phép Nhanh** | 🔷⏱ | `cdr` +4,5 % | cấp 20 + TL-mage-20 | `ht_phep.s` |  |
| `ht_ao.s` | HỖ TRỢ 2 · đều 1–1 | · nhỏ · **1** | **Áo Phép** | 👘 | `hp` +6 % | cấp 10 + TL-mage-10 | Tâm |  |
| `ht_ao.b` | HỖ TRỢ 2 · đều 1–1 | ● lớn · **1** | **Gót Gió** | 👟💨 | `baseSpeed` +4 % | cấp 20 + TL-mage-20 | `ht_ao.s` |  |
### Xạ thủ · Thực vật / Gió · Cung, Nỏ, Pháo, Súng
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> dau_chong_s(["· Dấu Rộng (1)"]) --> dau_chong_b["● Dấu Mạnh (3)"]
  TAM --> ha_mot_no_nhieu_s(["· Hạ Xa (1)"]) --> ha_mot_no_nhieu_b["● Hạ Mạnh (1)"]
  TAM --> he_thucvat_a["● Bẫy Dây (2)"]
  TAM --> he_thucvat_b["● Gai Rào (2)"]
  he_thucvat_a -. chọn 1 .- he_thucvat_b
  TAM --> he_gio_a["● Phát Xuyên (2)"]
  TAM --> he_gio_b["● Tên Nảy (2)"]
  he_gio_a -. chọn 1 .- he_gio_b
  TAM --> vk_cung_s(["· Cung Căng (2)"]) --> vk_cung_b["● Tên Dài (2)"]
  TAM --> vk_sung_s(["· Đạn Mạnh (1)"]) --> vk_sung_b["● Đạn Sáng (3)"]
  TAM --> ht_chan_s(["· Chân Nhanh (2)"]) --> ht_chan_b["● Áo Nhẹ (2)"]
  TAM --> ht_sucben_s(["· Sức Bền (1)"]) --> ht_sucben_b["● Hồi Lực (1)"]
```

| id | Hướng · kiểu | Loại · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `dau_chong.s` | DÒNG 1 · lệch 1–3 | · nhỏ · **1** | **Dấu Rộng** | 🌿🎯 | Lối Dấu: `radius` +0,5; tầng tới T2 | cấp 10 + TL-ranger-10 | Tâm |  |
| `dau_chong.b` | DÒNG 1 · lệch 1–3 | ● lớn · **3** | **Dấu Mạnh** | 🌿💥 | Lối Dấu: `burstMul` +~20 % (gấp đôi v1.05); tầng tới T3 | cấp 30 + TL-ranger-30 | `dau_chong.s` |  |
| `ha_mot_no_nhieu.s` | DÒNG 2 · đều 1–1 | · nhỏ · **1** | **Hạ Xa** | 🌿🔗 | Lối Hạ: `range` +0,5; tầng tới T2 | cấp 10 + TL-ranger-10 | Tâm |  |
| `ha_mot_no_nhieu.b` | DÒNG 2 · đều 1–1 | ● lớn · **1** | **Hạ Mạnh** | 🌿➕ | Lối Hạ: `burstMul` +~10 %; tầng tới T3 | cấp 20 + TL-ranger-20 | `ha_mot_no_nhieu.s` |  |
| `he_thucvat.a` | HỆ CHIÊU 1 · rẽ 2 | ● lớn (rẽ) · **2** | **Bẫy Dây** | 🌿🪢 | chiêu phụ `root_zone` (hệ Thực vật): trói quái 3 s | cấp 20 + TL-ranger-20 | Tâm | `he_thucvat.b` |
| `he_thucvat.b` | HỆ CHIÊU 1 · rẽ 2 | ● lớn (rẽ) · **2** | **Gai Rào** | 🌿🌵 | chiêu phụ `slow_zone` (hệ Thực vật): bãi gai làm chậm 5 s | cấp 20 + TL-ranger-20 | Tâm | `he_thucvat.a` |
| `he_gio.a` | HỆ CHIÊU 2 · rẽ 2 | ● lớn (rẽ) · **2** | **Phát Xuyên** | 🌪🏹 | chiêu phụ `power_shot` xuyên hàng quái (hệ Gió) | cấp 30 + TL-ranger-30 | Tâm | `he_gio.b` |
| `he_gio.b` | HỆ CHIÊU 2 · rẽ 2 | ● lớn (rẽ) · **2** | **Tên Nảy** | 🌪⤴ | chiêu phụ `bounce_shot` (hệ Gió): tên nảy qua quái | cấp 30 + TL-ranger-30 | Tâm | `he_gio.a` |
| `vk_cung.s` | VŨ KHÍ 1 · 2–2 | · nhỏ · **2** | **Cung Căng** | 🏹✨ | khi cầm Cung / Nỏ: `crit.rate` +4,5 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `vk_cung.b` | VŨ KHÍ 1 · 2–2 | ● lớn · **2** | **Tên Dài** | 🏹📏 | khi cầm Cung / Nỏ: chiêu theo vũ khí `range` +15 % | cấp 20 + TL-ranger-20 | `vk_cung.s` |  |
| `vk_sung.s` | VŨ KHÍ 2 · lệch 1–3 | · nhỏ · **1** | **Đạn Mạnh** | 🔫➕ | khi cầm Pháo / Súng: `rangedDamage` +6 % (PD-596) | cấp 10 + TL-ranger-10 | Tâm |  |
| `vk_sung.b` | VŨ KHÍ 2 · lệch 1–3 | ● lớn · **3** | **Đạn Sáng** | 🔫✨ | khi cầm Pháo / Súng: `crit.mul` +0,4 | cấp 30 + TL-ranger-30 | `vk_sung.s` |  |
| `ht_chan.s` | HỖ TRỢ 1 · 2–2 | · nhỏ · **2** | **Chân Nhanh** | 👟 | `baseSpeed` +7,5 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `ht_chan.b` | HỖ TRỢ 1 · 2–2 | ● lớn · **2** | **Áo Nhẹ** | 🧥 | `def` +15 % | cấp 20 + TL-ranger-20 | `ht_chan.s` |  |
| `ht_sucben.s` | HỖ TRỢ 2 · đều 1–1 | · nhỏ · **1** | **Sức Bền** | ❤️➕ | `hp` +6 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `ht_sucben.b` | HỖ TRỢ 2 · đều 1–1 | ● lớn · **1** | **Hồi Lực** | 💖 | `hpRegenPct` +0,005 | cấp 20 + TL-ranger-20 | `ht_sucben.s` |  |
## 8. Ảnh hưởng: giữ, bỏ, việc làm lại
**Giữ nguyên:** khung 16 nút / 8 hướng / 4 loại, id và 48 tên (v1.05), cổng cấp trừ 6 nút giá 3 (cấp 20 → 30), tầng Lối (L5), `engines.json`, cỗ máy LAN / TÍCH / CHUỖI và ⭐, tẩy ở Làng, golden n=1 (0 khác biệt, không tạo lại `src/sim/golden/*`; nút chưa mua = sim không đổi, AC-TP-14).
**Đổi so với v1.05**
| Mục | v1.05 | v1.06 |
|---|---|---|
| Giá | mọi hướng 1 + 1 (rẽ 2), tổng 16 | 3 kiểu nhánh + rẽ, **tổng 24** |
| Điểm bé | 4 mốc × 2 = 8 | **2 / 3 / 3 / 4 = 12** (8 tại mốc 30) |
| Hiệu ứng | 1 mức / nút | nút giá 2 ×1,5; nút giá 3 ×2 (L8) |
| Dải điểm UI | ◆ n / 8 | ◆ n / 12 |
| Build mẫu | 3 / nghề ở 8 điểm | 3 / nghề ở **8 và 12 điểm** |
**Dom vẽ lại** (TRAN-PHAI-RING v1.00 → v1.01, mock hình làm sau, không thuộc thẻ này): (1) **chữ giá 1 / 2 / 3 trên từng nút** (nút lớn giá 3 phân biệt được ngay khi nhìn, không bằng màu); (2) dải điểm **◆ n / 12**; (3) mốc điểm trên vòng hoặc dải ghi **+2 / +3 / +3 / +4** (4 chấm khác cỡ) thay "+2 × 4"; (4) khung vẫn 8 nan, 16 nút, 667×375 và 932×430 không cuộn, nút lớn ≥ 56 px, nhỏ ≥ 44 px. Không thêm kiểu nút mới.
**Ben ước lại** (E2-1..E2-6, đề xuất PO ± Ben xác nhận)
| Thẻ | Phải sửa so với v1.05 | Ước thêm |
|---|---|---|
| E2-1 `talents.json` | cột giá (1 / 2 / 3), cổng cấp 30 cho 6 nút giá 3, số hiệu ứng ×1,5 / ×2 | ≈ +0,25 |
| E2-3 giao diện | chữ giá, ◆ n / 12, 4 mốc điểm (Dom spec) | ≈ +0,25 |
| E2-4 `characterStats` | số mới trong L8; kiểm trần (`radius`, `baseSpeed`, `def`, `burstMul`, `rangedDamageCap`) | ≈ +0,25 |
| E2-6 test / migration | AC-TP-2, 12, 16 + test lịch điểm 2 / 3 / 3 / 4 + quy đổi save | ≈ +0,25 |
| Lệnh thưởng điểm (US-093-4a) | thưởng theo mốc 2 / 3 / 3 / 4 thay "2 mỗi lần"; `earned` trần 12 | ≈ +0,25 |
Tổng thêm ≈ **+1 ng-ngày** so với v1.05 (≈ +8,5 so với v1.03); không đổi lõi sim.
**Save 0.9.2 (sửa PD-592):** với mỗi Lối, `n` = số cờ `t1..t3` đã mua (mỗi cờ cũ 1 điểm). `n ≥ 1` ⇒ có nút nhỏ `<lối>.s`; `n ≥ 2` ⇒ thêm nút lớn `<lối>.b`. **Chỉ giữ, không lấy bớt:** giá mới của nút nhận được **≤** điểm đã tiêu ở Lối đó ⇒ hoàn phần chênh; **>** (Lối kiểu lệch: nút lớn giá 3, Lối đủ nhận 1 + 3 = 4 so với 3 cũ) ⇒ **không thu thêm**, nâng `earned = max(earned, spent)` (cơ chế có sẵn). Ví dụ Lối đều (DÒNG 2) trọn T1–T3: 3 điểm cũ → 2 điểm, hoàn 1; Lối lệch (DÒNG 1) trọn: 3 cũ → 4 mới, `earned` +1 (không bắt bé trả thêm). Bé 0.9.2 không mất tầng nào; chỉ Lối đang chọn chạy cỗ máy (L7). Ben xác nhận cách đọc cờ cũ.
**Sửa US-093-4b / US-093-4a** (cho Celine / Kane, PO không sửa ở đây): 4b: giá "mỗi hướng 2 điểm" → "3 kiểu nhánh, tổng 24"; "tổng cây 16 > 8" → "24 > 12"; 4a: "+2 điểm mỗi boss" → "+2 / +3 / +3 / +4, tổng 12".
**PD mới (PO-DECISIONS v1.54):** PD-600 (3 kiểu giá, tổng 24, 16 nút giữ) · PD-601 (điểm 2 / 3 / 3 / 4 = 12, sửa PD-559 / PD-590) · PD-602 (hiệu lực theo giá ×1,5 / ×2; nút lớn giá 3 cấp 30) · PD-603 (quy đổi save theo giá mới, sửa PD-592).

## 9. AC: chỗ phải đổi (BA viết, PO chỉ liệt kê)
AC-TP-1, 3..11, 13..15 giữ nghĩa v1.05 (AC-TP-9: thêm "số theo giá L8"; AC-TP-10: dải ◆ n / 12). Đổi:
| AC | Đề xuất cho BA (kiểm được bằng máy) |
|---|---|
| AC-TP-2 | Giá: kiểu lệch (1, 3), đều (1, 1), 2–2 (2, 2), rẽ 2; mỗi nghề đủ cả 3 kiểu thẳng; tổng mở hết **= 24** (kể cả khoá loại trừ: 28); hướng rẽ chọn 1 |
| AC-TP-12 | 3 build 8 điểm **và** 3 build 12 điểm mỗi nghề lệch Chiến lực **≤ 12 %** (QC đo) |
| AC-TP-16 | Quy đổi save 0.9.2: hoàn khi giá mới ≤ điểm cũ, không thu thêm khi giá mới > điểm cũ (`earned = max(earned, spent)`); tầng Lối không giảm |
| AC-TP-17 (mới) | Lịch điểm: boss tinh anh mốc 10 / 20 / 30 / 40 cho 2 / 3 / 3 / 4; `earned ≤ 12`; không kẹt điểm: ở mỗi mốc giá nút mở được theo cấp ≥ điểm kiếm |

## 10. Build mẫu: 8 và 12 điểm
Bé có 8 điểm tại mốc 30 (chơi tới đó đã dùng được hết) và 12 tại mốc 40; **build 12 = build 8 + 4 điểm mở thêm** (bé không phải bỏ nút đã mua). Chiến lực là **ước PO** theo bảng: DÒNG nhỏ +3, lớn giá 1 +5, lớn giá 3 +10; VŨ KHÍ nhỏ giá 1 +3, giá 2 +6, lớn giá 2 +7, lớn giá 3 +10; HỖ TRỢ giá 1 +2 / +3, giá 2 +5 / +6; HỆ CHIÊU +6; QC đo thật bằng vitest ở AC-TP-12.
**Hộ vệ (Sữa)**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực 8 → 12 |
|---|---|---|---|
| **Hai Lối** | Nổ Sớm · Nổ Rộng · Nảy Thêm · Nảy Xa · Kiếm Sắc (8) | + Da Dày · Chân Nhẹ · Hồi Sức (+4) | +27 % → +37 % |
| **Núi Búa** | Núi Trấn · Búa Nặng · Búa Dội · Chân Nhẹ · Hồi Sức (8) | + Da Dày · Giáp Sắt (+4) | +24 % → +35 % |
| **Cứu Hộ** | Lao Cứu · Đất Trói · Nảy Thêm · Nảy Xa · Kiếm Sắc (8) | + Búa Nặng · Chân Nhẹ · Hồi Sức · Nổ Sớm (+4) | +26 % → +37 % |

Lệch Chiến lực lớn nhất: **11.1 %** ở 8 điểm, **5.4 %** ở 12 điểm (≤ 12 %).
**Pháp sư**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực 8 → 12 |
|---|---|---|---|
| **Hai Lối** | Nhảy Thêm · Sét Xa · Kích Hạ · Nối Mạnh · Gậy Mạnh (8) | + Nguồn Phép · Áo Phép · Gót Gió (+4) | +27 % → +37 % |
| **Băng Trượng** | Băng Chắn · Trượng Nặng · Trượng Rộng · Áo Phép · Gót Gió (8) | + Nguồn Phép · Phép Nhanh (+4) | +24 % → +35 % |
| **Mưa Lửa** | Mưa Phép · Vùng Lạnh · Kích Hạ · Nối Mạnh · Nguồn Phép (8) | + Gậy Mạnh · Áo Phép · Gót Gió (+4) | +25 % → +36 % |

Lệch Chiến lực lớn nhất: **11.1 %** ở 8 điểm, **5.4 %** ở 12 điểm (≤ 12 %).
**Xạ thủ**
| Build | Nút (8 điểm, đủ tới cấp 30) | Thêm ở mốc 40 (đủ 12) | Chiến lực 8 → 12 |
|---|---|---|---|
| **Hai Lối** | Dấu Rộng · Dấu Mạnh · Hạ Xa · Hạ Mạnh · Cung Căng (8) | + Chân Nhanh · Sức Bền · Hồi Lực (+4) | +27 % → +37 % |
| **Súng Gió** | Phát Xuyên · Đạn Mạnh · Đạn Sáng · Sức Bền · Hồi Lực (8) | + Chân Nhanh · Áo Nhẹ (+4) | +24 % → +35 % |
| **Thợ Bẫy** | Bẫy Dây · Tên Nảy · Hạ Xa · Hạ Mạnh · Cung Căng (8) | + Đạn Mạnh · Sức Bền · Hồi Lực · Dấu Rộng (+4) | +26 % → +37 % |

Lệch Chiến lực lớn nhất: **11.1 %** ở 8 điểm, **5.4 %** ở 12 điểm (≤ 12 %).
### Bảng tóm tắt nhánh Hộ vệ (kiểu, giá, hiệu lực)
| Hướng | Kiểu | Nút nhỏ (giá) | Nút lớn (giá) | Cấp | Tổng |
|---|---|---|---|---|---|
| DÒNG 1 | lệch 1–3 | Nổ Sớm (1) | Nổ Rộng (3) | 10 / 30 | 4 |
| DÒNG 2 | đều 1–1 | Nảy Thêm (1) | Nảy Xa (1) | 10 / 20 | 2 |
| HỆ CHIÊU 1 | rẽ 2 (chọn 1) | — | Lao Cứu / Neo Bạn (2) | 20 | 2 |
| HỆ CHIÊU 2 | rẽ 2 (chọn 1) | — | Núi Trấn / Đất Trói (2) | 30 | 2 |
| VŨ KHÍ 1 | 2–2 | Kiếm Sắc (2) | Kiếm Nhanh (2) | 10 / 20 | 4 |
| VŨ KHÍ 2 | lệch 1–3 | Búa Nặng (1) | Búa Dội (3) | 10 / 30 | 4 |
| HỖ TRỢ 1 | 2–2 | Da Dày (2) | Giáp Sắt (2) | 10 / 20 | 4 |
| HỖ TRỢ 2 | đều 1–1 | Chân Nhẹ (1) | Hồi Sức (1) | 10 / 20 | 2 |
| **Cộng** | | | | | **24** |

## 11. Điểm mở và giả định tạm (PO ghi, không chờ trả lời)
| # | Điểm | Giả định tạm | Tin cậy |
|---|---|---|---|
| Q1 | "Vòng tròn" của PoE chưa có nguồn chữ | Vòng 8 nan quanh Tâm; Dom chốt bố cục | 70 % |
| Q2 | Hướng rẽ không có nút nhỏ (C1) | Giữ 16 nút; nếu Harry muốn nhỏ + 2 lớn thì cây 18 nút | 70 % |
| Q3 | Lối bỏ chuỗi T1–T3 mua điểm, tầng theo cấp (L5) | Có | 70 % |
| Q4 | Hệ Sét / Gió / Kim / Thổ chỉ có ở Lối hoặc hướng rẽ | Như v1.05 | 65 % |
| Q5 | VŨ KHÍ chỉ tác dụng khi cầm đúng vũ khí | Có (⚑ Ben) | 65 % |
| Q6 | Chiến lực ước | Ước PO; QC đo thật, lệch > 12 % thì chỉnh số, không đổi cấu trúc | 60 % |
| Q7 | `rangedDamage` áp cả chiêu bắn | Chấp nhận (PD-596) | 70 % |
| Q8 | Màu Lửa / Gió (DQ-R-3) | Không chốt, Harry duyệt cùng H-49 | — |
| Q9 | (v1.06) "22 point total hoặc 24 point": chọn **24** | 24 = 2 × 12: bé 12 điểm mở đúng nửa cây, 8 điểm một phần ba; 6 nhánh thẳng chia 2 đều / 2 lệch / 2 kiểu 2–2 cân xứng. **22 thì sao:** đổi 1 hướng 2–2 (HỖ TRỢ 1) thành đều 1–1 ⇒ tổng 22, 12 điểm = 55 % cây, chỉ đổi giá 2 nút × 3 nghề | 60 % |
| Q10 | (v1.06) "lệch 13" = nút đầu 1, nút cuối 3 (nút cuối mạnh gấp đôi); "phân đều" = 1 + 1; "22" = 2 + 2 | Hiểu như Jarvis ghi | 65 % |
| Q11 | (v1.06) "tăng 8 đến 12" = điểm bé tăng dần theo mốc | Lịch 2 / 3 / 3 / 4 (8 tại mốc 30, 12 tại mốc 40), dùng 4 boss tinh anh sẵn có; không thêm nguồn điểm mới. Nếu Harry muốn 8 cố định + 4 điểm thưởng riêng thì cần cơ chế mới (ngoài phạm vi) | 60 % |
| Q12 | (v1.06) Nút lớn giá 3 mở ở cấp 30 | Có (đúng cấp T3); bé chưa tới cấp 30 chưa mở được nút giá 3 | 70 % |
| Q13 | (v1.06) 16 nút: không thêm nút để tạo kiểu giá | Giữ 16; nhánh ngắn, không có nhánh 3 nút | 70 % |

## 12. Kiểm bằng máy (script tự đếm, chạy 30/12)
Script đọc bảng nút mục 7 và build mục 10, in: **tổng giá mở hết mỗi nghề = 24** (tổng mọi nút 28); mỗi nghề có đủ **đều 1–1, lệch 1–3, 2–2** (+ rẽ); mỗi build mẫu đúng **8** và **12** điểm, nút lớn có nút nhỏ, không chọn cả 2 nút khoá; cổng cấp ≤ 30 (8 điểm) / ≤ 40 (12 điểm); **không kẹt điểm** (giá nút mở được ≥ điểm kiếm ở cấp 10 / 20 / 30 / 40 = 2 / 5 / 8 / 12); lệch Chiến lực 11,1 % (8 điểm) và 5,4 % (12 điểm) mỗi nghề; **48 tên bảng duy nhất, 0 trùng** với mọi `name` ở `src/content/data` + `public/config` của `origin/release/0.9.3` (trừ `talents.json` cũ sẽ bị viết lại), mọi tên ≤ 2 từ. Kết quả: ĐẠT.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.06 | 2026-12-30 | Theo lời Harry (H-49): giá không đồng dạng (đều 1–1, lệch 1–3, 2–2, rẽ 2), tổng mở hết 24 (chọn 24, không 22), điểm bé 8 → 12 theo mốc 2 / 3 / 3 / 4; 16 nút và 48 tên giữ; hiệu lực theo giá (×1,5 / ×2), nút giá 3 mở cấp 30; build mẫu 8 và 12 điểm; quy đổi save theo giá mới; ảnh hưởng Dom / Ben; script kiểm tổng 24, kiểu nhánh, build 8 / 12, tên 0 trùng; PD-600..603 · K-251230-459 | (PO) Mia (PO-1) |
| v1.05 | 2026-12-30 | Chốt P1–P6 của Ben (3 nút vũ khí bắn xa sang `rangedDamage`, đổi tên Gậy Nhanh → Gậy Mạnh, Đạn Nhanh → Đạn Mạnh; Lao Cứu = `dash`, Núi Trấn = `slow_zone` thuần; sửa L5, L7, L8, AC-TP-9, AC-TP-16), DQ-R-1 (◆) + DQ-R-2 (HỆ CHIÊU hai nan trên cùng) vào §6; quét trùng tên 0 (PD-596..599); DQ-R-3 để Harry · K-251230-448 | Mia (PO-1) |
| v1.04 | 2026-12-30 | **Thay hẳn v1.03** theo lời Harry 30/12 "16 điểm, bé chọn 8, nhiều dòng / hệ / vũ khí, y hệt Ascendancy PoE": nghiên cứu cấu trúc PoE (mục 2, có nguồn); vòng tròn 8 hướng × (nhỏ → lớn), 2 hướng rẽ; 16 nút / nghề, mở hết 16 điểm; bỏ chuỗi Lối T1–T4 tốn điểm; bảng 48 nút; 3 build / nghề lệch ≤ 12 % (ước); ảnh hưởng + việc Dev làm lại; PD-590..595 (đề xuất); chờ Harry duyệt H-49; thẻ K-251230-451 | (PO) Mia (PO-1) |
| v1.03 | 2026-12-30 | Nút `phep_kich_phep.m2a` đổi thành "Hạ Nối" (PD-575 sửa, PD-578) | (PO) Mia (PO-1) |
| v1.02 | 2026-12-30 | Chốt 6 điểm PO của Ben (PD-571..577) | (PO) Mia (PO-1) |
| v1.01 | 2026-12-29 | 20 nút / 4 hướng, Lối có nút nhỏ + rẽ T2 | (PO) Mia (PO-1) |
| v1.00 | 2026-12-29 | Bản đầu 16 nút / 4 hướng (PD-560) | (PO) Mia (PO-1) |

