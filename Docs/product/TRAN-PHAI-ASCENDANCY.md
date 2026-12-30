# Trấn Phái kiểu Ascendancy: vòng tròn 8 hướng, 16 nút, bé chọn 8 điểm (TRAN-PHAI-ASCENDANCY)
Phiên bản: v1.05 · 2026-12-30 · (PO) Mia (PO-1) · thẻ K-251230-451, K-251230-448 · nhánh docs/us-093 · **chờ Harry duyệt (H-49)**
Nguồn: lời Harry 30/12 ("trấn phái gồm 16 point, bé select 8 point; nhiều dòng, nhiều hệ skill, nhiều vũ khí; hỗ trợ tổng quát" + "làm y hệt ascendancy tree của PoE"); khung Jarvis TP-POE-RESET (DECISIONS, chốt TẠM 30/12); bản v1.03 cùng tệp; US-093-HARRY-1229 §4; PO-DECISIONS v1.51; EST-093 v1.01 §8; dữ liệu `origin/release/0.9.3` (`talents.json`, `engines.json`, `classKit.json`, `weaponTypes.json`, `classes.json`, đọc 30/12); nghiên cứu PoE mục 2.
Loại: yêu cầu sản phẩm (PO), **thay hẳn v1.03** (20 nút / 4 hướng). Chỉ tài liệu, game không đổi. Xếp bản: 0.9.3 (giữ PD-559: 4 mốc +2 điểm).

## 1. Tóm tắt (đọc 30 giây)
- Mỗi nghề có **1 vòng tròn, điểm Tâm ở giữa (miễn phí)**, **8 hướng tỏa ra**, mỗi hướng 2 nút: **nút nhỏ (1 điểm) mở đường tới nút lớn (1 điểm)**. Hai hướng "rẽ" thì Tâm chia thẳng ra **2 nút lớn khoá nhau (chọn 1, giá 2)**.
- **16 nút = 16 điểm nếu mở hết, bé chỉ có 8** (4 mốc boss tinh anh × 2, PD-559) ⇒ mỗi bé chọn khoảng 4 hướng, mỗi nghề có nhiều lối build.
- 4 loại hướng × 2: **DÒNG** (2 Lối cũ), **HỆ CHIÊU** (chiêu phụ theo hệ), **VŨ KHÍ** (theo loại vũ khí nghề cầm), **HỖ TRỢ CHUNG** (máu, giáp, tốc chạy, hồi…).
- **Bỏ chuỗi Lối T1–T4 tốn điểm**: tầng Lối lên **theo cấp** sau khi mở nút của Lối (mục 3). Giữ: Lối đang chọn miễn phí, tẩy ở Làng, 4 mốc × 2 điểm, nhiệm vụ Thử Luyện, golden n=1.
- Chỉ học **cấu trúc** của PoE, không chép tên / hình / số / chữ.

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
Khung Jarvis (TP-POE-RESET): vòng tròn, Tâm miễn phí, 16 nút = 8 hướng × (nhỏ → lớn), ~2 hướng ngã rẽ chọn 1 trong 2 lớn, 8 điểm = 4 thử thách × 2.
| # | Chỗ chỉnh so với khung | Lý do |
|---|---|---|
| C1 | Hướng ngã rẽ (2 hướng **HỆ CHIÊU**) không có nút nhỏ: Tâm chia ra **2 nút lớn khoá nhau, giá 2** | Giữ đúng **16 nút** (6 hướng × 2 + 2 hướng × 2) và mọi hướng đều tốn **2 điểm** ⇒ tổng mở hết = **16 điểm** đúng lời Harry; có nhỏ + 2 lớn sẽ thành 18 nút. |
| C2 | Nút lớn của Lối **không còn "bật Lối"** (Lối đang chọn vẫn miễn phí). Nút nhỏ Lối cho tầng T1–T2, nút lớn Lối cho tầng T3, **tầng tự lên theo cấp** | Giữ cỗ máy LAN / TÍCH / CHUỖI và ⭐ hiện có, bỏ chuỗi T1–T3 giá 3 điểm / Lối (ăn 6 / 8 điểm, không còn chỗ cho hướng khác). |
| C3 | Nút nhỏ Lối **là hiệu ứng tham số có sẵn** (từ 12 nút nhỏ v1.03 chia lại: nhỏ = hiệu ứng a, lớn = hiệu ứng b) | Không viết hiệu ứng mới; mã E2-2a dùng lại. |
| C4 | Điểm có thể "kẹt" ở T4: **không còn**: T4 không tốn điểm (mục 4) | T4 chờ 0.9.7 không còn chặn điểm. |

## 4. Luật chung
| # | Luật |
|---|---|
| L1 | Cây mỗi nghề: **16 nút** = 6 hướng thẳng (nhỏ → lớn) + 2 hướng rẽ (2 lớn khoá nhau). Đúng **10 nút lớn + 6 nút nhỏ**. Tâm không phải nút. |
| L2 | Giá: nhỏ **1**; lớn thẳng **1**; lớn rẽ **2**. Mỗi hướng = **2 điểm** ⇒ mở hết = **16**; bé có **8** ⇒ 4 hướng (hoặc 1 hướng rẽ = 1 hướng thẳng). |
| L3 | Điểm: 4 mốc boss tinh anh (cấp 10 / 20 / 30 / 40) × **2** (PD-559), `spent ≤ earned ≤ 8`. |
| L4 | **Cổng cấp** (kèm Thử Luyện `TL-<nghề>-<cấp>`, như hiện tại): nút nhỏ cấp **10**; nút lớn thẳng cấp **20**; hướng rẽ HỆ CHIÊU 1 cấp **20**, HỆ CHIÊU 2 cấp **30**. Mốc 40 không có nút riêng: điểm mốc 40 tiêu vào nút còn lại ⇒ tổng nút mở được theo cấp ≥ 8 mọi lúc (không kẹt điểm). |
| L5 | **Tầng Lối** (thay chuỗi T1–T4): chưa mua gì = T0; có nút nhỏ Lối = tối đa **T2**; có nút lớn Lối = tối đa **T3**; tầng thật = min(trần theo nút, tầng theo cổng cấp + Thử Luyện của nút `t1..t4` trong `talents.json`, cấp 10 / 20 / 30). **T4** vẫn khoá tới 0.9.7 (PD-516), **không tốn điểm** khi mở (mở theo cấp 40 + Thử Luyện, cho Lối đã có nút lớn). |
| L6 | **Khoá nhau**: đúng **2 cặp** mỗi nghề (2 hướng HỆ CHIÊU). Tẩy là gỡ khoá. |
| L7 | **Hai Lối**: Lối đang chọn (T0, miễn phí, đổi bằng `talent.pick` ở Làng); cả hai Lối đều có thể mua nút nhỏ + lớn. **Chỉ Lối đang chọn chạy cỗ máy**: nút của Lối kia chỉ có tác dụng khi bé đổi Lối ở Làng (PD-597); mô tả nút và giao diện phải nói rõ (dòng "đang chạy" / "chờ đổi Lối"). |
| L8 | **Hiệu ứng chỉ dùng tham số / hành vi có sẵn**, có **trần**: (a) DÒNG = `LaneParams` của Lối; (b) HỆ CHIÊU = hành vi có sẵn của `skills.json`; (c) VŨ KHÍ = tham số có sẵn của nghề / chiêu theo vũ khí, **chỉ có tác dụng khi đang cầm đúng loại vũ khí**; "đòn thường +x %" của vũ khí bắn xa (Gậy, Quyền trượng, Pháo / Súng) dùng chỉ số đồ `rangedDamage` có trần `rangedDamageCap` (PD-596), vũ khí cận chiến (Kiếm, Búa) vẫn `basicMul`; "radius / range +x" chỉ cộng cho **chiêu đang dùng khi cầm loại đó** và chỉ chiêu có thông số ấy, dòng tác dụng nói rõ chiêu nào (PD-597); (d) HỖ TRỢ = chỉ số nghề có sẵn trong `classKit.json` (`hp`, `def`, `baseSpeed`, `manaRegen`, `hpRegenPct`, `cdr`). Không thêm hệ thống mới. |
| L9 | Tẩy và đổi điểm **chỉ ở Làng**, miễn phí, `earned` không đổi (như hiện tại). Điểm và cây theo **(bé, nghề)** (PD-560). |
| L10 | Tên ≤ 2 từ, 100 % tiếng Việt, không trùng tên nút / chiêu đang có (quét lại 30/12 bằng script trên mọi `name` của `src/content/data` + `public/config` ở `origin/release/0.9.3` (1095 tên, trừ `talents.json` cũ sẽ bị viết lại) và 48 tên bảng mục 7: 0 trùng, PD-599); tên là "tạm" **ở tài liệu**, không `T.B.D` trong dữ liệu (PD-503, PD-549). |

## 5. Điểm có được và tiêu
| Mốc | Điều kiện | Điểm | Tích luỹ | Mở được (ví dụ) |
|---|---|---|---|---|
| 10 | boss tinh anh mốc 10 | +2 | 2 | 6 nút nhỏ (1 điểm mỗi nút) |
| 20 | boss tinh anh mốc 20 | +2 | 4 | nút lớn thẳng, HỆ CHIÊU 1 |
| 30 | boss tinh anh mốc 30 | +2 | 6 | HỆ CHIÊU 2 |
| 40 | boss tinh anh mốc 40 | +2 | 8 | điểm tiêu vào nút còn lại; T4 Lối (khoá 0.9.7) không tốn điểm |
Save đã tiêu nhiều hơn điểm kiếm: `earned = max(earned, spent)`. Cách kiếm điểm giống PoE (đợt thử thách × 2) và đã có ở 4a: không đổi.

## 6. Sơ đồ chữ một nghề (cho Dom vẽ): Hộ vệ
Vòng tròn, Tâm ở giữa, 8 nan đều nhau 45°. ● lớn · nhỏ · (số) giá · ⟷ chọn 1. Cấp mở ghi cạnh nút. **Bố cục theo DQ-R-2 (PD-598): 4 vùng, hướng cùng loại đứng cạnh nhau.**
```
        HỆ CHIÊU 1 (rẽ, cấp 20)        HỆ CHIÊU 2 (rẽ, cấp 30)
      ●Lao Cứu (2) ⟷ ●Neo Bạn (2)     ●Núi Trấn (2) ⟷ ●Đất Trói (2)
                         \                /
   DÒNG 1                  \            /                     HỖ TRỢ 1
 ·Nổ Sớm ─ ●Nổ Rộng  ───────( TÂM )───────  ·Da Dày ─ ●Giáp Sắt
  c10        c20          /      \             c10        c20
   DÒNG 2                /        \                        HỖ TRỢ 2
 ·Nảy Thêm ─ ●Nảy Xa    /          \          ·Chân Nhẹ ─ ●Hồi Sức
  c10         c20     VŨ KHÍ 1    VŨ KHÍ 2        c10        c20
                    ·Kiếm Sắc    ·Búa Nặng
                    ●Kiếm Nhanh  ●Búa Dội
                      c10 / c20    c10 / c20
```
Thứ tự vòng (kim đồng hồ, từ trên trái): HỆ CHIÊU 1 → HỆ CHIÊU 2 → HỖ TRỢ 1 → HỖ TRỢ 2 → VŨ KHÍ 2 → VŨ KHÍ 1 → DÒNG 2 → DÒNG 1 (sơ đồ chữ chỉ để hình dung vị trí; Dom đặt đúng 8 nan đều nhau như `TRAN-PHAI-RING` v1.00). **HỆ CHIÊU ở trên, HỖ TRỢ bên phải, VŨ KHÍ ở dưới, DÒNG bên trái** để bé nhìn ra "vùng". Nút nhỏ gần Tâm, nút lớn ở vòng ngoài (to hơn, có viền màu hệ). Hướng rẽ vẽ **hai nút lớn song song** nối chung vào Tâm, có dấu ⟷ 🚫 giữa hai nút. **Dải điểm ghi ◆ (không ⭐; ⭐ chỉ là tầng Lối), ví dụ "◆1 / 8" (PD-598, theo PD-501).**

## 7. Bảng 48 nút (3 nghề × 16)
Ghi chú chung: nhỏ → `requires` Tâm; lớn thẳng → `requires` nút nhỏ cùng hướng; lớn rẽ → `requires` Tâm + `excludes` nút kia. Nút DÒNG đổi id từ `m2a/m2b` (v1.03) thành `<lối>.s / .b`; id `<lối>.t0..t4` **giữ nguyên** (mục 8). Hiệu lực số là [tạm], QC / Ben đo.
Quy ước icon: icon đầu = hệ / loại, icon sau = hành vi (➕ thêm, ⏱ nhanh, 💥 rộng / nổ, ✨ mạnh / chí mạng, 📏 xa, ⤴ nảy, 🔗 nối / trói). ⚑ Ben: nút VŨ KHÍ cần điều kiện "đang cầm đúng loại vũ khí"; 24 nút HỖ TRỢ + VŨ KHÍ cần `characterStats` (v1.03 mục 8 đã có chỗ).

### Hộ vệ (Sữa) · Kim / Thổ · Kiếm, Búa
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> khien_day_len_s(["· Nổ Sớm (1)"]) --> khien_day_len_b["● Nổ Rộng (1)"]
  TAM --> giao_xuyen_nay_s(["· Nảy Thêm (1)"]) --> giao_xuyen_nay_b["● Nảy Xa (1)"]
  TAM --> he_kim_a["● Lao Cứu (2)"]
  TAM --> he_kim_b["● Neo Bạn (2)"]
  he_kim_a -. chọn 1 .- he_kim_b
  TAM --> he_tho_a["● Núi Trấn (2)"]
  TAM --> he_tho_b["● Đất Trói (2)"]
  he_tho_a -. chọn 1 .- he_tho_b
  TAM --> vk_kiem_s(["· Kiếm Sắc (1)"]) --> vk_kiem_b["● Kiếm Nhanh (1)"]
  TAM --> vk_bua_s(["· Búa Nặng (1)"]) --> vk_bua_b["● Búa Dội (1)"]
  TAM --> ht_ben_s(["· Da Dày (1)"]) --> ht_ben_b["● Giáp Sắt (1)"]
  TAM --> ht_chay_s(["· Chân Nhẹ (1)"]) --> ht_chay_b["● Hồi Sức (1)"]
```

| id | Hướng | Loại · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `khien_day_len.s` | DÒNG 1 | · nhỏ · 1 | **Nổ Sớm** | 🛡⏱ | Lối Khiên: `threshold` −1 (sàn 1); tầng Lối lên tới T2 theo cấp | cấp 10 + TL-guardian-10 | Tâm |  |
| `khien_day_len.b` | DÒNG 1 | ● lớn · 1 | **Nổ Rộng** | 🛡💥 | Lối Khiên: `radius` +0,5; tầng Lối lên tới T3 theo cấp | cấp 20 + TL-guardian-20 | `khien_day_len.s` |  |
| `giao_xuyen_nay.s` | DÒNG 2 | · nhỏ · 1 | **Nảy Thêm** | ⚔️➕ | Lối Giáo: `jumps` +1; tầng tới T2 | cấp 10 + TL-guardian-10 | Tâm |  |
| `giao_xuyen_nay.b` | DÒNG 2 | ● lớn · 1 | **Nảy Xa** | ⚔️↗ | Lối Giáo: `range` +0,5; tầng tới T3 | cấp 20 + TL-guardian-20 | `giao_xuyen_nay.s` |  |
| `he_kim.a` | HỆ CHIÊU 1 | ● lớn (rẽ) · 2 | **Lao Cứu** | 🏃🛡 | chiêu phụ `dash` thuần (hệ Kim): lao tới; bỏ "đỡ bạn dậy" (luật hero `reviveMs`, không phải hành vi chiêu; PD-597) | cấp 20 + TL-guardian-20 | Tâm | `he_kim.b` |
| `he_kim.b` | HỆ CHIÊU 1 | ● lớn (rẽ) · 2 | **Neo Bạn** | ⚓🛡 | chiêu phụ `anchor_shield` (hệ Kim): khiên neo che bạn gần nhất | cấp 20 + TL-guardian-20 | Tâm | `he_kim.a` |
| `he_tho.a` | HỆ CHIÊU 2 | ● lớn (rẽ) · 2 | **Núi Trấn** | ⛰️🏔️ | chiêu phụ `slow_zone` thuần (hệ Thổ): vùng 4 ô 6 s, quái chậm; bỏ `shield` (PD-588, PD-597) | cấp 30 + TL-guardian-30 | Tâm | `he_tho.b` |
| `he_tho.b` | HỆ CHIÊU 2 | ● lớn (rẽ) · 2 | **Đất Trói** | ⛰️🔗 | chiêu phụ `root_zone` (hệ Thổ): trói quái 2 s | cấp 30 + TL-guardian-30 | Tâm | `he_tho.a` |
| `vk_kiem.s` | VŨ KHÍ 1 | · nhỏ · 1 | **Kiếm Sắc** | ⚔️✨ | khi cầm Kiếm: đòn thường `basicMul` +6 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `vk_kiem.b` | VŨ KHÍ 1 | ● lớn · 1 | **Kiếm Nhanh** | ⚔️⏱ | khi cầm Kiếm: `cdr` +4 % | cấp 20 + TL-guardian-20 | `vk_kiem.s` |  |
| `vk_bua.s` | VŨ KHÍ 2 | · nhỏ · 1 | **Búa Nặng** | 🔨➕ | khi cầm Búa: đòn thường `basicMul` +8 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `vk_bua.b` | VŨ KHÍ 2 | ● lớn · 1 | **Búa Dội** | 🔨💥 | khi cầm Búa: chiêu theo vũ khí `radius` +0,5 | cấp 20 + TL-guardian-20 | `vk_bua.s` |  |
| `ht_ben.s` | HỖ TRỢ 1 | · nhỏ · 1 | **Da Dày** | ❤️➕ | `hp` +6 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `ht_ben.b` | HỖ TRỢ 1 | ● lớn · 1 | **Giáp Sắt** | 🛡🔩 | `def` +10 % | cấp 20 + TL-guardian-20 | `ht_ben.s` |  |
| `ht_chay.s` | HỖ TRỢ 2 | · nhỏ · 1 | **Chân Nhẹ** | 👟 | `baseSpeed` +4 % | cấp 10 + TL-guardian-10 | Tâm |  |
| `ht_chay.b` | HỖ TRỢ 2 | ● lớn · 1 | **Hồi Sức** | 💖⏱ | `hpRegenPct` +0,005 | cấp 20 + TL-guardian-20 | `ht_chay.s` |  |

### Pháp sư · Lửa / Băng-Nước / Sét · Gậy, Quyền trượng
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> set_nhay_s(["· Nhảy Thêm (1)"]) --> set_nhay_b["● Sét Xa (1)"]
  TAM --> phep_kich_phep_s(["· Kích Hạ (1)"]) --> phep_kich_phep_b["● Nối Mạnh (1)"]
  TAM --> he_bang_a["● Băng Chắn (2)"]
  TAM --> he_bang_b["● Vùng Lạnh (2)"]
  he_bang_a -. chọn 1 .- he_bang_b
  TAM --> he_lua_a["● Mưa Phép (2)"]
  TAM --> he_lua_b["● Cầu Nảy (2)"]
  he_lua_a -. chọn 1 .- he_lua_b
  TAM --> vk_gay_s(["· Gậy Mạnh (1)"]) --> vk_gay_b["● Gậy Tinh (1)"]
  TAM --> vk_truong_s(["· Trượng Nặng (1)"]) --> vk_truong_b["● Trượng Rộng (1)"]
  TAM --> ht_phep_s(["· Nguồn Phép (1)"]) --> ht_phep_b["● Phép Nhanh (1)"]
  TAM --> ht_ao_s(["· Áo Phép (1)"]) --> ht_ao_b["● Gót Gió (1)"]
```

| id | Hướng | Loại · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `set_nhay.s` | DÒNG 1 | · nhỏ · 1 | **Nhảy Thêm** | ⚡➕ | Lối Sét: `jumps` +1; tầng tới T2 | cấp 10 + TL-mage-10 | Tâm |  |
| `set_nhay.b` | DÒNG 1 | ● lớn · 1 | **Sét Xa** | ⚡📏 | Lối Sét: `range` +0,5; tầng tới T3 | cấp 20 + TL-mage-20 | `set_nhay.s` |  |
| `phep_kich_phep.s` | DÒNG 2 | · nhỏ · 1 | **Kích Hạ** | ⛓💀 | Lối Phép: `onKill` +1 (hạ quái cũng kích; PD-578); tầng tới T2 | cấp 10 + TL-mage-10 | Tâm |  |
| `phep_kich_phep.b` | DÒNG 2 | ● lớn · 1 | **Nối Mạnh** | ⛓💥 | Lối Phép: `burstMul` +~10 %; tầng tới T3 | cấp 20 + TL-mage-20 | `phep_kich_phep.s` |  |
| `he_bang.a` | HỆ CHIÊU 1 | ● lớn (rẽ) · 2 | **Băng Chắn** | 🧊🧱 | chiêu phụ `ice_wall` (hệ Băng-Nước): tường chặn / làm chậm 4 s | cấp 20 + TL-mage-20 | Tâm | `he_bang.b` |
| `he_bang.b` | HỆ CHIÊU 1 | ● lớn (rẽ) · 2 | **Vùng Lạnh** | 🧊🌀 | chiêu phụ `slow_zone` (hệ Băng-Nước): vùng lạnh 5 s, quái chậm | cấp 20 + TL-mage-20 | Tâm | `he_bang.a` |
| `he_lua.a` | HỆ CHIÊU 2 | ● lớn (rẽ) · 2 | **Mưa Phép** | 🔥🌧 | chiêu phụ `rain` (hệ Lửa): mưa lửa vùng 6 s | cấp 30 + TL-mage-30 | Tâm | `he_lua.b` |
| `he_lua.b` | HỆ CHIÊU 2 | ● lớn (rẽ) · 2 | **Cầu Nảy** | 🔥⤴ | chiêu phụ `bounce_shot` (hệ Lửa): cầu lửa nảy qua quái | cấp 30 + TL-mage-30 | Tâm | `he_lua.a` |
| `vk_gay.s` | VŨ KHÍ 1 | · nhỏ · 1 | **Gậy Mạnh** | 🪄➕ | khi cầm Gậy: `rangedDamage` +6 % (mọi đạn, trần `rangedDamageCap`; PD-596) | cấp 10 + TL-mage-10 | Tâm |  |
| `vk_gay.b` | VŨ KHÍ 1 | ● lớn · 1 | **Gậy Tinh** | 🪄✨ | khi cầm Gậy: `manaRegen` +0,5 | cấp 20 + TL-mage-20 | `vk_gay.s` |  |
| `vk_truong.s` | VŨ KHÍ 2 | · nhỏ · 1 | **Trượng Nặng** | 🔱➕ | khi cầm Quyền trượng: `rangedDamage` +8 % (PD-596) | cấp 10 + TL-mage-10 | Tâm |  |
| `vk_truong.b` | VŨ KHÍ 2 | ● lớn · 1 | **Trượng Rộng** | 🔱💥 | khi cầm Quyền trượng: chiêu theo vũ khí `radius` +0,5 | cấp 20 + TL-mage-20 | `vk_truong.s` |  |
| `ht_phep.s` | HỖ TRỢ 1 | · nhỏ · 1 | **Nguồn Phép** | 🔷➕ | `manaRegen` +0,5 | cấp 10 + TL-mage-10 | Tâm |  |
| `ht_phep.b` | HỖ TRỢ 1 | ● lớn · 1 | **Phép Nhanh** | 🔷⏱ | `cdr` +3 % | cấp 20 + TL-mage-20 | `ht_phep.s` |  |
| `ht_ao.s` | HỖ TRỢ 2 | · nhỏ · 1 | **Áo Phép** | 👘 | `hp` +6 % | cấp 10 + TL-mage-10 | Tâm |  |
| `ht_ao.b` | HỖ TRỢ 2 | ● lớn · 1 | **Gót Gió** | 👟💨 | `baseSpeed` +4 % | cấp 20 + TL-mage-20 | `ht_ao.s` |  |

### Xạ thủ · Thực vật / Gió · Cung, Nỏ, Pháo, Súng
```mermaid
flowchart LR
  TAM((Tâm))
  TAM --> dau_chong_s(["· Dấu Rộng (1)"]) --> dau_chong_b["● Dấu Mạnh (1)"]
  TAM --> ha_mot_no_nhieu_s(["· Hạ Xa (1)"]) --> ha_mot_no_nhieu_b["● Hạ Mạnh (1)"]
  TAM --> he_thucvat_a["● Bẫy Dây (2)"]
  TAM --> he_thucvat_b["● Gai Rào (2)"]
  he_thucvat_a -. chọn 1 .- he_thucvat_b
  TAM --> he_gio_a["● Phát Xuyên (2)"]
  TAM --> he_gio_b["● Tên Nảy (2)"]
  he_gio_a -. chọn 1 .- he_gio_b
  TAM --> vk_cung_s(["· Cung Căng (1)"]) --> vk_cung_b["● Tên Dài (1)"]
  TAM --> vk_sung_s(["· Đạn Mạnh (1)"]) --> vk_sung_b["● Đạn Sáng (1)"]
  TAM --> ht_chan_s(["· Chân Nhanh (1)"]) --> ht_chan_b["● Áo Nhẹ (1)"]
  TAM --> ht_sucben_s(["· Sức Bền (1)"]) --> ht_sucben_b["● Hồi Lực (1)"]
```

| id | Hướng | Loại · giá | Tên | Icon | Hiệu ứng (tham số / hành vi có sẵn) | Cổng cấp | Requires | Excludes |
|---|---|---|---|---|---|---|---|---|
| `dau_chong.s` | DÒNG 1 | · nhỏ · 1 | **Dấu Rộng** | 🌿🎯 | Lối Dấu: `radius` +0,5; tầng tới T2 | cấp 10 + TL-ranger-10 | Tâm |  |
| `dau_chong.b` | DÒNG 1 | ● lớn · 1 | **Dấu Mạnh** | 🌿💥 | Lối Dấu: `burstMul` +~10 %; tầng tới T3 | cấp 20 + TL-ranger-20 | `dau_chong.s` |  |
| `ha_mot_no_nhieu.s` | DÒNG 2 | · nhỏ · 1 | **Hạ Xa** | 🌿🔗 | Lối Hạ: `range` +0,5; tầng tới T2 | cấp 10 + TL-ranger-10 | Tâm |  |
| `ha_mot_no_nhieu.b` | DÒNG 2 | ● lớn · 1 | **Hạ Mạnh** | 🌿➕ | Lối Hạ: `burstMul` +~10 %; tầng tới T3 | cấp 20 + TL-ranger-20 | `ha_mot_no_nhieu.s` |  |
| `he_thucvat.a` | HỆ CHIÊU 1 | ● lớn (rẽ) · 2 | **Bẫy Dây** | 🌿🪢 | chiêu phụ `root_zone` (hệ Thực vật): trói quái 3 s | cấp 20 + TL-ranger-20 | Tâm | `he_thucvat.b` |
| `he_thucvat.b` | HỆ CHIÊU 1 | ● lớn (rẽ) · 2 | **Gai Rào** | 🌿🌵 | chiêu phụ `slow_zone` (hệ Thực vật): bãi gai làm chậm 5 s | cấp 20 + TL-ranger-20 | Tâm | `he_thucvat.a` |
| `he_gio.a` | HỆ CHIÊU 2 | ● lớn (rẽ) · 2 | **Phát Xuyên** | 🌪🏹 | chiêu phụ `power_shot` xuyên hàng quái (hệ Gió) | cấp 30 + TL-ranger-30 | Tâm | `he_gio.b` |
| `he_gio.b` | HỆ CHIÊU 2 | ● lớn (rẽ) · 2 | **Tên Nảy** | 🌪⤴ | chiêu phụ `bounce_shot` (hệ Gió): tên nảy qua quái | cấp 30 + TL-ranger-30 | Tâm | `he_gio.a` |
| `vk_cung.s` | VŨ KHÍ 1 | · nhỏ · 1 | **Cung Căng** | 🏹✨ | khi cầm Cung / Nỏ: `crit.rate` +3 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `vk_cung.b` | VŨ KHÍ 1 | ● lớn · 1 | **Tên Dài** | 🏹📏 | khi cầm Cung / Nỏ: chiêu theo vũ khí `range` +10 % | cấp 20 + TL-ranger-20 | `vk_cung.s` |  |
| `vk_sung.s` | VŨ KHÍ 2 | · nhỏ · 1 | **Đạn Mạnh** | 🔫➕ | khi cầm Pháo / Súng: `rangedDamage` +6 % (PD-596) | cấp 10 + TL-ranger-10 | Tâm |  |
| `vk_sung.b` | VŨ KHÍ 2 | ● lớn · 1 | **Đạn Sáng** | 🔫✨ | khi cầm Pháo / Súng: `crit.mul` +0,2 | cấp 20 + TL-ranger-20 | `vk_sung.s` |  |
| `ht_chan.s` | HỖ TRỢ 1 | · nhỏ · 1 | **Chân Nhanh** | 👟 | `baseSpeed` +5 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `ht_chan.b` | HỖ TRỢ 1 | ● lớn · 1 | **Áo Nhẹ** | 🧥 | `def` +10 % | cấp 20 + TL-ranger-20 | `ht_chan.s` |  |
| `ht_sucben.s` | HỖ TRỢ 2 | · nhỏ · 1 | **Sức Bền** | ❤️➕ | `hp` +6 % | cấp 10 + TL-ranger-10 | Tâm |  |
| `ht_sucben.b` | HỖ TRỢ 2 | ● lớn · 1 | **Hồi Lực** | 💖 | `hpRegenPct` +0,005 | cấp 20 + TL-ranger-20 | `ht_sucben.s` |  |

## 8. Ảnh hưởng: giữ, bỏ, việc Dev phải làm lại
**Giữ nguyên (không đổi)**
| Mục | Ghi chú |
|---|---|
| id `<lối>.t0..t4`, `engines.json`, cỗ máy LAN / TÍCH / CHUỖI và ⭐ | cây mới chỉ đổi **cách tầng được mở**, không đổi giá trị từng tầng |
| Save 0.9.2 (cờ `tal:<nghề>:<lối>.t1..t3`) | đọc một lần khi mở save để quy đổi (bên dưới); **không mất sức mạnh** |
| Tẩy ở Làng, `earned` không đổi, `earned = max(earned, spent)`, `talent.pick` Lối, Thử Luyện `TL-*`, 4 mốc × 2 điểm, T4 khoá 0.9.7 | PD-516, PD-559 |
| Golden n=1: 0 khác biệt, không tạo lại `src/sim/golden/*`, nút chưa mua = sim không đổi | AC-TP-14 |
**Quy đổi save 0.9.2 (đề xuất, Ben xác nhận):** với mỗi Lối, `n` = số cờ `t1..t3` đã mua. `n ≥ 1` ⇒ có nút nhỏ `<lối>.s`; `n ≥ 2` ⇒ thêm nút lớn `<lối>.b`; **hoàn `max(0, n − 2)` điểm** (chỉ khi đủ 3 nút; bé không mất tầng nào vì nút lớn cho tới T3). Ví dụ Lối trọn T1–T3 ở cả hai Lối: 6 điểm → 4 điểm, bé được **+2 điểm** tự chọn lại. Đây là chỗ **đổi luật "không hoàn điểm" của PD-560** (chỉ hoàn, không bao giờ lấy bớt).
**Bỏ**
| Bỏ | Thay bằng |
|---|---|
| Chuỗi T1 / T2 / T3 giá 1 và T4 giá 3 phải mua | tầng theo cấp, nút nhỏ / lớn của Lối (L5) |
| 20 nút / 4 hướng của v1.03; khoá `m2a ⟷ m2b` trong Lối; cặp `cuu_ho ⟷ nui_tran`, `tuong_bang ⟷ mua_phep`, `bay_day ⟷ phat_xuyen` | 16 nút / 8 hướng; 2 cặp rẽ HỆ CHIÊU |
| Tab 4 hướng (SPEC-093-D2) | vòng 8 nan quanh Tâm (Dom thiết kế lại) |
| AC-TP-1..4, 9, 10 bản v1.03 | bản sửa mục 9 |
**Việc Dev phải làm lại** (đã code trên `release/0.9.3`; cỡ do Ben ước lại, đề xuất ±)
| Thẻ | Đã làm | Phải sửa |
|---|---|---|
| E2-1 `talents.json` | 20 nút / nghề, 3 cặp `excludes` | viết lại 16 nút / nghề (48 nút mục 7); `excludes` còn 2 cặp; thêm `dir` (loại hướng) và trần tầng Lối theo nút · ≈ +0,5 ng-ngày |
| E2-2a nút nhỏ Lối | 12 nút nhỏ `m2a/m2b`, `LaneParams` | giữ hiệu ứng, đổi id `.s/.b` + **tầng Lối theo nút** (`talentMaxTier` theo nút sở hữu) · ≈ +1 |
| E2-2b chiêu lớn phụ | 6 chiêu phụ (1 / hướng) | **12 chiêu phụ** (4 / nghề, mỗi hướng rẽ 2 chiêu; 6 chiêu mới dùng hành vi có sẵn: `anchor_shield`, `root_zone`, `slow_zone`, `bounce_shot`) · ≈ +1,5 |
| E2-3 giao diện | tab 4 hướng | vòng 8 nan (Dom spec trước) · ≈ +2 |
| E2-4 `characterStats` | khoá `dur`, `slow` cho chiêu phụ | thêm cộng chỉ số nghề (HỖ TRỢ, 24 nút) và điều kiện "đang cầm vũ khí X" (VŨ KHÍ) · ≈ +1,5 |
| E2-6 test / migration | AC-TP-1..14 v1.03 | viết lại cho khung mới + test quy đổi save · ≈ +1 |
Tổng làm lại ≈ **+7,5 ng-ngày** so với v1.03 (Ben xác nhận; nếu bỏ điều kiện vũ khí cho VŨ KHÍ thì −1).
**PD mới đề xuất:** PD-590 (khung 16 nút / 8 hướng, thay PD-560 / PD-559-phần-cây) · PD-591 (tầng Lối theo cấp + nút, T4 không tốn điểm) · PD-592 (quy đổi save: hoàn điểm thừa, sửa PD-560) · PD-593 (nút VŨ KHÍ chỉ khi cầm đúng vũ khí) · PD-594 (nút HỖ TRỢ đổi chỉ số nghề, sửa AC-TP-9) · PD-595 (2 hướng rẽ HỆ CHIÊU giá 2; 4 hệ chiêu Lửa / Băng-Nước / Thực vật / Gió, hệ Sét / Kim / Thổ qua Lối + rẽ).
**Sửa US-093-4b** (để Celine / Kane áp vào Dev-Ready, không sửa ở đây): AC-093-4b-1 "14–18 nút" → "đúng 16 nút, 8 hướng, 10 lớn + 6 nhỏ"; AC-4b-2 giá [3,7] → "mỗi hướng = 2 điểm; tổng cây 16 > 8"; AC-4b-3 "mỗi nhánh có ngã rẽ" → "2 hướng rẽ HỆ CHIÊU"; AC-4b-7 (tab 4 hướng) → "vòng 8 nan"; thêm AC cho L5 (tầng Lối theo nút) và quy đổi save.

## 9. AC kiểm được bằng máy (thay mục 10 của v1.03; AC-TP-5..8, 11, 13, 14 giữ nghĩa)
| AC | Kiểm được bằng máy |
|---|---|
| AC-TP-1 | `talents.json`: mỗi nghề đúng **16 nút** (10 `major`, 6 `minor`), đúng **8 hướng** (2 DÒNG có `laneId`, 2 HỆ CHIÊU, 2 VŨ KHÍ, 2 HỖ TRỢ); `t0..t4` Lối giữ id / cổng như 0.9.2 |
| AC-TP-2 | Giá: nhỏ 1, lớn thẳng 1, lớn rẽ 2; mỗi hướng tổng 2; tổng cây **16 > 8** |
| AC-TP-3 | Đồ thị: không vòng; mọi nút tới được từ Tâm; nút lớn thẳng `requires` đúng 1 nút nhỏ cùng hướng |
| AC-TP-4 | Khoá nhau: đúng **2 cặp** `excludes` / nghề, đối xứng; mua nút này rồi mua nút kia ⇒ `lock` 🚫; tẩy rồi mua được |
| AC-TP-9 | DÒNG chỉ đổi `LaneParams` của đúng Lối; HỆ CHIÊU chỉ dùng hành vi trong `skills.json`; VŨ KHÍ chỉ có tác dụng khi cầm đúng loại (test: đổi vũ khí ⇒ hiệu ứng tắt / bật; 3 nút "đòn thường" của Gậy / Quyền trượng / Pháo-Súng đo qua `rangedDamage`, không sửa sim); HỖ TRỢ chỉ đổi chỉ số trong danh sách L8(d); mọi nút ≤ `cap` |
| AC-TP-10 | Giao diện vòng 8 nan ở 667×375 và 932×430: không cuộn; nút lớn ≥ 56 px, nhỏ ≥ 44 px; tôn trọng `--sa-*` (Dom chốt bố cục) |
| AC-TP-12 | 3 build mẫu 8 điểm mỗi nghề (mục 10) lệch **Chiến lực ≤ 12 %** (QC đo) |
| AC-TP-15 | Tầng Lối: không mua ⇒ T0; có `.s` ⇒ ≤ T2; có `.b` ⇒ ≤ T3; T4 không tốn điểm, khoá khi `t4Live=false` |
| AC-TP-16 | Quy đổi save 0.9.2: Lối `t1..t3` đủ ⇒ có `.s` + `.b`, `spent` giảm đúng 1 / Lối, `earned` không đổi, tầng Lối hiện tại không giảm; biên: save `spent > earned` thì `earned = max(earned, spent)` rồi hoàn theo công thức, **không có "+2 điểm chọn lại"** (chấp nhận, PD-597) |

## 10. Build mẫu 8 điểm (chưa T4)
**Hộ vệ (Sữa)**
| Build | Nút | Điểm | Chiến lực ước |
|---|---|---|---|
| **Hai Lối** | Nổ Sớm · Nổ Rộng · Nảy Thêm · Nảy Xa · Kiếm Sắc · Kiếm Nhanh · Da Dày · Giáp Sắt | 8 | +28 % |
| **Núi Búa** | Núi Trấn · Búa Nặng · Búa Dội · Nổ Sớm · Nổ Rộng · Da Dày · Giáp Sắt | 8 | +26 % |
| **Cứu Hộ Nhanh** | Lao Cứu · Đất Trói · Nảy Thêm · Nảy Xa · Chân Nhẹ · Hồi Sức | 8 | +25 % |

Lệch Chiến lực lớn nhất = **10.7 %** ≤ 12 % (ước: nút nhỏ Lối +3, lớn Lối +5, nhỏ vũ khí +3, lớn vũ khí +4, nhỏ hỗ trợ +2, lớn hỗ trợ +3, chiêu phụ +6; QC đo thật bằng vitest ở AC-TP-12).

**Pháp sư**
| Build | Nút | Điểm | Chiến lực ước |
|---|---|---|---|
| **Hai Lối** | Nhảy Thêm · Sét Xa · Kích Hạ · Nối Mạnh · Gậy Mạnh · Gậy Tinh · Nguồn Phép · Phép Nhanh | 8 | +28 % |
| **Băng Trượng** | Băng Chắn · Trượng Nặng · Trượng Rộng · Nhảy Thêm · Sét Xa · Áo Phép · Gót Gió | 8 | +26 % |
| **Mưa Lửa** | Mưa Phép · Vùng Lạnh · Kích Hạ · Nối Mạnh · Nguồn Phép · Phép Nhanh | 8 | +25 % |

Lệch Chiến lực lớn nhất = **10.7 %** ≤ 12 % (ước: nút nhỏ Lối +3, lớn Lối +5, nhỏ vũ khí +3, lớn vũ khí +4, nhỏ hỗ trợ +2, lớn hỗ trợ +3, chiêu phụ +6; QC đo thật bằng vitest ở AC-TP-12).

**Xạ thủ**
| Build | Nút | Điểm | Chiến lực ước |
|---|---|---|---|
| **Hai Lối** | Dấu Rộng · Dấu Mạnh · Hạ Xa · Hạ Mạnh · Cung Căng · Tên Dài · Chân Nhanh · Áo Nhẹ | 8 | +28 % |
| **Súng Gió** | Phát Xuyên · Đạn Mạnh · Đạn Sáng · Dấu Rộng · Dấu Mạnh · Sức Bền · Hồi Lực | 8 | +26 % |
| **Thợ Bẫy** | Bẫy Dây · Tên Nảy · Hạ Xa · Hạ Mạnh · Chân Nhanh · Áo Nhẹ | 8 | +25 % |

Lệch Chiến lực lớn nhất = **10.7 %** ≤ 12 % (ước: nút nhỏ Lối +3, lớn Lối +5, nhỏ vũ khí +3, lớn vũ khí +4, nhỏ hỗ trợ +2, lớn hỗ trợ +3, chiêu phụ +6; QC đo thật bằng vitest ở AC-TP-12).


## 11. Điểm mở và giả định tạm (PO ghi, không chờ trả lời)
| # | Điểm | Giả định tạm | Tin cậy |
|---|---|---|---|
| Q1 | "Vòng tròn" của PoE chưa có nguồn chữ | Vòng 8 nan quanh Tâm theo ảnh quen thuộc; Dom chốt bố cục | 70 % |
| Q2 | Hướng rẽ không có nút nhỏ (C1) | Giữ 16 nút; nếu Harry muốn nhỏ + 2 lớn thì cây 18 nút, mở hết = 18 điểm | 70 % |
| Q3 | Lối bỏ chuỗi T1–T3 mua điểm, tầng theo cấp (L5) | Có; hoàn điểm thừa khi quy đổi save | 70 % |
| Q4 | Hệ Sét / Gió / Kim / Thổ chỉ có ở Lối hoặc hướng rẽ (Pháp sư 3 hệ, Hộ vệ 2, Xạ thủ 2) | Pháp sư: Sét ở Lối Sét, Băng-Nước + Lửa ở 2 hướng rẽ; Xạ thủ: Thực vật + Gió | 65 % |
| Q5 | VŨ KHÍ chỉ tác dụng khi cầm đúng vũ khí | Có (⚑ Ben); nếu quá tốn thì đổi sang cộng cho cả nghề | 65 % |
| Q6 | Chiến lực ước (+3 / +5 …) | Ước PO; QC đo thật, lệch > 12 % thì chỉnh số, không đổi cấu trúc | 60 % |
| Q7 | (v1.05) `rangedDamage` áp cả chiêu bắn, không chỉ đòn thường (P1-i của Ben) | Chấp nhận, số giữ +6 / +8 / +6 % [tạm], trần `rangedDamageCap`; QC đo ở AC-TP-12 | 70 % |
| Q8 | (v1.05) Màu Lửa / Gió (DQ-R-3) | **Không chốt**: để Harry duyệt thẩm mỹ cùng H-49 | — |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-30 | Chốt P1–P6 của Ben (3 nút vũ khí bắn xa sang `rangedDamage`, đổi tên Gậy Nhanh → Gậy Mạnh, Đạn Nhanh → Đạn Mạnh; Lao Cứu = `dash`, Núi Trấn = `slow_zone` thuần; sửa L5, L7, L8, AC-TP-9, AC-TP-16), DQ-R-1 (◆) + DQ-R-2 (HỆ CHIÊU hai nan trên cùng) vào §6; quét trùng tên 0 (PD-596..599); DQ-R-3 để Harry · K-251230-448 | Mia (PO-1) |
| v1.04 | 2026-12-30 | **Thay hẳn v1.03** theo lời Harry 30/12 "16 điểm, bé chọn 8, nhiều dòng / hệ / vũ khí, y hệt Ascendancy PoE": nghiên cứu cấu trúc PoE (mục 2, có nguồn); vòng tròn 8 hướng × (nhỏ → lớn), 2 hướng rẽ; 16 nút / nghề, mở hết 16 điểm; bỏ chuỗi Lối T1–T4 tốn điểm; bảng 48 nút; 3 build / nghề lệch ≤ 12 % (ước); ảnh hưởng + việc Dev làm lại; PD-590..595 (đề xuất); chờ Harry duyệt H-49; thẻ K-251230-451 | (PO) Mia (PO-1) |
| v1.03 | 2026-12-30 | Nút `phep_kich_phep.m2a` đổi thành "Hạ Nối" (PD-575 sửa, PD-578) | (PO) Mia (PO-1) |
| v1.02 | 2026-12-30 | Chốt 6 điểm PO của Ben (PD-571..577) | (PO) Mia (PO-1) |
| v1.01 | 2026-12-29 | 20 nút / 4 hướng, Lối có nút nhỏ + rẽ T2 | (PO) Mia (PO-1) |
| v1.00 | 2026-12-29 | Bản đầu 16 nút / 4 hướng (PD-560) | (PO) Mia (PO-1) |
