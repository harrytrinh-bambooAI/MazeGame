Phiên bản: v1.00 · 2026-12-31

# T4-LAYOUT-098 · Bố cục ô tầng 4 trên cây Trấn Phái, Kho chiêu Pháp sư 4 hàng, 6 icon chiêu lớn (bản 0.9.8)
Thẻ K-251231-747 · (Designer) Dom (DES-1) · người nối: Hank (Dev FE).
Nguồn: mã `origin/feat/giap-t4-097` @20e4462b (31/12); `US-097-GIAP-T4.md` v1.07 trở lên (AC-097G-5-9, 5-10, 6-1); ảnh hiện trạng của Hank (K-725 C8). Số đo lấy trên app thật (Chromium), 6 Lối × 5 khổ.
Ngoài phạm vi: luật mở T4, `src/sim`, hiệu ứng T4. **`t4Live` tắt thì không có gì ở mục 1 được áp** (cây giữ đúng toạ độ hiện nay).

Ảnh: `img/t4-098/t4_layout_v1.png` (trước / sau 6 Lối và Kho chiêu), `img/t4-098/t4_icons_v1.png` (6 icon, 3 cỡ 54 / 44 / 24). Ảnh "sau" là app thật được tiêm toạ độ và CSS của tài liệu này; chưa phải bản Hank nối.

## 1. Ô T4 trên cây
### 1.1 Lỗi hiện nay
Ô T4 đặt cứng ở góc dưới phải (`left: W − 32, top: H − 30`), xa Lối của nó, đè nút Hỗ Trợ / Vũ Khí bên cạnh; vòng chọn vẽ đè lên nhãn 🔒40 / ✔.

### 1.2 Bảng toạ độ
Cùng hệ với `RING_LAYOUT` (gốc = Tâm, phần của a / b, y dương là xuống), nên dùng thẳng công thức `P()` đang có. T4 nằm **cạnh nhánh Lối đang chạy**, ở mép trái khung. Cột "dịch nút" chỉ áp khi `rv.t4` có mặt và đúng Lối đó.

| Lối (`laneId`) | Nghề | T4 (x, y) | Góc nhãn | Dịch nút cùng Lối (cũ → mới) | Tâm T4 px ở 667×375 | Tâm T4 px ở 932×430 |
|---|---|---|---|---|---|---|
| Khiên Dày Lên (`khien_day_len`) | Hộ vệ | **−1,059 ; −1,104** | trên trái | `loi1.2`: (−0,95 ; −0,4) → (−0,94 ; −0,388) | 27 ; 28 | 76 ; 31 |
| Giáo Xuyên Nảy (`giao_xuyen_nay`) | Hộ vệ | **−0,845 ; 1,08** | dưới trái | `loi2.2`: (−0,95 ; 0,4) → (−1 ; 0,4) | 64 ; 224 | 122 ; 267 |
| Sét Nhảy (`set_nhay`) | Pháp sư | **−1,02 ; 1** | dưới trái | không | 34 ; 217 | 85 ; 258 |
| Phép Kích Phép (`phep_kich_phep`) | Pháp sư | **−1,02 ; 1** | dưới trái | không | 34 ; 217 | 85 ; 258 |
| Dấu Chồng (`dau_chong`) | Xạ thủ | **−1,051 ; −1,083** | trên trái | không | 28 ; 30 | 78 ; 33 |
| Hạ Một Nổ Nhiều (`ha_mot_no_nhieu`) | Xạ thủ | **−1,058 ; 1,109** | dưới trái | `loi2.2`: (−0,95 ; 0,46) → (−0,905 ; 0,442) | 27 ; 227 | 76 ; 270 |

### 1.3 Cỡ và lớp vẽ
| Phần | Cao < 420 px | Cao ≥ 420 px | Ghi chú |
|---|---|---|---|
| Ô T4 (đường kính = vùng chạm) | **48 px** (bán kính 24) | **56 px** (bán kính 28) | ≥ 44 px; bỏ class `big` để không dính `--big` và vòng phụ `::before` |
| Icon trong ô | 30 px | 36 px | khung atlas `tal_<laneId>_t4` (mục 3) |
| Vòng chọn | ra ngoài mép 2 px | như bên | viền 3 px trắng, như hiện nay |
| Nhãn trạng thái | cao 18 px, chữ 10 px, rộng ≥ 18 px | như bên | nằm **trong** hộp ô T4, trên vòng chọn (`z-index: 1`), nền đặc nên không bị vòng chọn cắt chữ |

Góc nhãn: T4 ở nửa trên (y < 0) thì nhãn ở **góc trên trái**; ở nửa dưới thì **góc dưới trái**. Đó là phía không có nút nào.

### 1.4 Mã mẫu cho Hank
`talentRingLayout.ts`:
```ts
/** Ô T4 theo Lối (T4-LAYOUT-098 §1.2): vị trí + nút cùng Lối phải nhích; chỉ dùng khi RingView có `t4`. */
export const RING_T4: Readonly<Record<string, { at: readonly [number, number]; nodes?: Readonly<Record<string, readonly [number, number]>> }>> = {
  khien_day_len: { at: [-1.059, -1.104], nodes: { 'loi1.2': [-0.94, -0.388] } },
  giao_xuyen_nay: { at: [-0.845, 1.08], nodes: { 'loi2.2': [-1, 0.4] } },
  set_nhay: { at: [-1.02, 1] },
  phep_kich_phep: { at: [-1.02, 1] },
  dau_chong: { at: [-1.051, -1.083] },
  ha_mot_no_nhieu: { at: [-1.058, 1.109], nodes: { 'loi2.2': [-0.905, 0.442] } },
};
```
`talentRing.tsx`:
```tsx
const t4At = rv.t4 && RING_T4[rv.t4.laneId];
const at = (p: readonly [number, number]): Pt => [c0[0] + p[0] * a, c0[1] + p[1] * b];
const P = (id: string): Pt => at(t4At?.nodes?.[id] ?? layout.nodes[id] ?? [0, 0]);
// nút T4: bỏ `big`, thêm `up` khi t4At.at[1] < 0; style = at(t4At.at)
// class={`nd t4${t4At.at[1] < 0 ? ' up' : ''} …`}   style={{ left: at(t4At.at)[0], top: at(t4At.at)[1] }}
```
Dây nối đi qua `P()` nên tự theo nút đã nhích. Không thêm dây từ nút Lối tới T4 (DQ-747-1).

`talentRing.css` (thay các dòng `.nd.t4` hiện có):
```css
.tr-book { --t4: 48px }
@media (min-height: 420px) { .tr-book { --t4: 56px } }
.tr-ring .nd.t4 { width: var(--t4); height: var(--t4) }
.tr-ring .nd.t4 .face { width: 100%; height: 100% }
.tr-ring .nd.t4 .face::before { display: none }
.tr-ring .nd.t4.sel::after { inset: -2px }
.tr-ring .nd.t4 .bd { z-index: 1; box-sizing: border-box; min-width: 18px; height: 18px; padding: 0 3px; font-size: 10px; left: 0; right: auto; top: auto; bottom: 0 }
.tr-ring .nd.t4.up .bd { top: 0; bottom: auto }
/* icon: <Icon size> 30 px khi cao < 420, 36 px khi cao ≥ 420 */
```

### 1.5 Trạng thái ô T4
Giữ `data-state`, `aria-label`, `data-testid="talent-node-t4"` và bảng chi tiết như C8; chỉ đổi vị trí, cỡ, icon.
| `data-state` | Vẽ | Nhãn | Chạm |
|---|---|---|---|
| `level` (chưa cấp 40) | mặt xám `v-gate` | 🔒40, viền vàng | chọn; bảng phải hiện lý do 🔒 40 |
| `quest` (thiếu Thử Lòng) | mặt xám `v-gate` | 📜40, viền vàng | chọn; lý do 📜 40 👑 |
| `prev` (thiếu 2 nút Lối) | mờ `v-dim` | ⛓, viền vàng | chọn; lý do ⛓ 2 nút Lối |
| `owned` | sáng màu hệ `v-owned` | ✔ nền lime | chọn; "✔ Đã mở" |
| đang chọn (cộng thêm) | vòng trắng 2 px ngoài mép | nhãn vẫn nằm trên vòng | không có nút Mở ở mọi trạng thái |
| `t4Live` tắt / Sát Thủ / Dược Sĩ | không vẽ ô, không nhích nút | không có | không có |
| thiếu khung icon | hình `icons/talent/<lối>_t4.svg` (dự phòng sẵn có trong `Icon`) | như trên | như trên |

### 1.6 Kết quả đo
Mỗi ô: khe nhỏ nhất (px) giữa ô T4 (kể cả vòng chọn) hoặc nhãn T4 với mọi nút, nhãn 🔒30, thẻ giá, dấu ✦, Tâm, 🚫 và mép khung. Số âm = chồng. Lấy giá trị xấu nhất của hai trạng thái: mọi nút hiện 🔒30 (nhãn rộng nhất) và nút thường.

| Lối | 667×375 trước | 667×375 **sau** | 932×430 trước | 932×430 **sau** | 812×375 tai thỏ sau | 844×390 tai thỏ sau | 932×430 tai thỏ sau |
|---|---|---|---|---|---|---|---|
| Khiên Dày Lên | −3,5 | **0,8** | 0,0 | **0,8** | 0,7 | 1,6 | 1,5 |
| Giáo Xuyên Nảy | −3,5 | **3,8** | 0,0 | **3,4** | 1,1 | 3,8 | 4,0 |
| Sét Nhảy | −8,5 | **7,5** | 0,0 | **12,0** | 11,0 | 11,0 | 12,0 |
| Phép Kích Phép | −8,5 | **7,5** | 0,0 | **12,0** | 11,0 | 11,0 | 12,0 |
| Dấu Chồng | −3,4 | **2,2** | 0,0 | **3,0** | 2,3 | 3,5 | 3,7 |
| Hạ Một Nổ Nhiều | −3,4 | **1,0** | 0,0 | **0,2** | 0,1 | 1,2 | 1,0 |

Trước: 24/60 trường hợp có chồng. Sau: **0/60**, hộp chạm không giao nhau, trang không cuộn dọc (tràn 0 px).
Khe của Hạ Một Nổ Nhiều chỉ 0,1–0,2 px ở vài khổ: **không làm tròn toạ độ**.
Giới hạn: nút Lối được nhích lại gần nút bên cạnh, nên nhãn 🔒 hoặc thẻ giá của nó đè nút kề nhiều hơn hiện nay tối đa khoảng 2 px (chồng này có sẵn trên cây, không do T4).

## 2. Kho chiêu 4 hàng (Pháp sư)
### 2.1 Vì sao bị cắt
Ở 667×375, đáy vùng thấy được là 367 px nhưng hàng 4 kết thúc ở **372 px** (ở 812×375 có tai thỏ: 372 so với 352). Hai thủ phạm: hàng Băng-Nước cao 52 px vì tên xuống dòng, và hàng 3 ô chiêu cao 48 px. Lỗi này **không chỉ do T4**: Pháp sư có chiêu phụ Trấn Phái cũng có hàng 4.

### 2.2 Số đo
| Phần | Nay | Đề xuất (chỉ khi kho có ≥ 4 hàng và cao ≤ 400 px) |
|---|---|---|
| Hàng 3 ô chiêu | 48 px | 44 px (ô vẫn 44 px trở lên, icon 40) |
| Dòng gợi ý | 16 px | 12 px, chữ 11 px, sát hàng ô chiêu |
| Mỗi hàng chiêu | 44 px, riêng Băng-Nước 52 px | **44 px cả 4 hàng**; tên hàng một dòng |
| Cột huy hiệu + khe | 54 + 6 px | 58 + 2 px (tổng giữ 60, ô chiêu không dời ngang) |
| Khe giữa hàng | 2 px | 2 px |
| Ô chiêu | 44 px, khe 4 px | giữ nguyên |
| Khung phải `.bag-right` | khe 6 px, đệm đáy 6 px | khe 2 px, đệm đáy 2 px |

`kitVault.tsx`: thêm class theo số hàng **trước khi lọc** theo chiêu đang chọn, để chạm chiêu không làm các ô nhảy chỗ:
```tsx
<div class={`kit-vault${vault.length >= 4 ? ' rows4' : ''}`} data-testid="kit-vault">
```
`kitVault.css`, đặt **sau** khối `@media (max-height: 400px)` hiện có:
```css
@media (max-height: 400px) {
  .bag-right:has(.kit-vault.rows4) { gap: 2px; padding-bottom: 2px !important }
  .kit-vault.rows4 .kit-head { height: 44px; margin-bottom: -2px }
  .kit-vault.rows4 .kit-slot { height: 44px; padding: 0 }
  .kit-vault.rows4 .kit-hint { margin: 0; font-size: 11px; line-height: 12px }
  .kit-vault.rows4 .kit-line { gap: 2px }
  .kit-vault.rows4 .kit-badge { width: 58px; white-space: nowrap }
  .kit-vault.rows4 .kit-badge b { max-width: none }
}
```

### 2.3 Kết quả đo
| Pháp sư | Đáy hàng 4 trước | Đáy hàng 4 sau | Đáy vùng thấy được |
|---|---|---|---|
| 667×375 | 372 (cắt) | **350** | 367 |
| 844×390, tai thỏ 47 / 21 | 372 (cắt) | **350** | 367 |
| 812×375, tai thỏ 44 / 21 | 372 (cắt) | **350** | 352 |
| 932×430 | 392 | 392 (không đổi) | 422 |
| 932×430, tai thỏ 59 / 21 | 392 | 392 (không đổi) | 407 |

Ô nhỏ nhất 44 px, không cuộn dọc. Hộ vệ, Xạ thủ (3 hàng): vị trí từng hàng **giữ nguyên** ở cả 5 khổ. Chưa đo khi đang chọn một chiêu của kho 4 hàng (lúc đó chỉ còn 1 hàng và bảng sách, thấp hơn).

## 3. Sáu icon chiêu lớn T4
Khung `tal_<laneId>_t4` trong atlas `icons_skills` (trùng id chiêu trong `engines.json`), nên Kho chiêu và nút HUD tự lấy, không cần sửa mã. Nguồn `art/src/talent_t4_icons_k747.mjs`.

| Khung | Chiêu | Tác dụng trong dữ liệu | Hình |
|---|---|---|---|
| `tal_khien_day_len_t4` | Khiên Bùng | khiên 360° 5 giây, hồi 10 % cho đội | khiên lớn có chữ thập, hai khiên đồng đội xoè hai bên |
| `tal_giao_xuyen_nay_t4` | Giáo Rền | nện vùng rộng quanh mình | giáo cắm thẳng xuống đất, vòng sóng lan |
| `tal_set_nhay_t4` | Sét Phủ | mưa sét 4 đợt | lõi sét xoè 4 tia nanh xuống mặt đất |
| `tal_phep_kich_phep_t4` | Phép Vòng | mưa lửa 4 đợt nối nhau | 4 cầu lửa đuổi nhau thành vòng |
| `tal_dau_chong_t4` | Hạ Gục | một phát rất mạnh, nổ vùng khi trúng | mũi tên thép phá đôi quái trên chùm nổ |
| `tal_ha_mot_no_nhieu_t4` | Hạ Rền | một phát nổ lan, đạn nối sang quái kề | tâm nổ, 3 mũi tên toả ra 3 quái |

Trên cây và bảng chi tiết T4, thay `loiIcon(laneId, 't4')` bằng `<Icon atlas="icons_skills" frame={`tal_${laneId}_t4`} />` để bé thấy **cùng một hình** ở cây, Kho chiêu và nút bấm.

### 3.1 Gộp với nhánh Dược Sĩ (atlas có thêm 14 khung K-732)
Hai nhánh cùng sinh lại `icons_skills*`, git không gộp được ảnh. Cách làm:
1. `art/src/skills_packs.mjs`: giữ **cả hai** dòng import và cả hai dòng gọi (`addTalentSkillIcons`, `addTalentT4Icons`). Các tệp SVG trong `art/icons/icons_skills/` không trùng tên, giữ hết.
2. Bốn tệp `public/assets/atlases/icons_skills*` và `art/_preview/icons_skills.png`: lấy tạm một bên cho hết xung đột.
3. Chạy `node art/src/skills_packs.mjs`, rồi `git checkout -- art/sprites` (lệnh này làm lệch vài khung hiệu ứng không liên quan).
4. Dựng lại atlas: `npm run assets`, rồi chỉ giữ thay đổi của `icons_skills*` và ảnh xem trước của nó.
5. Kiểm: atlas có **226 khung** (206 gốc + 14 của K-732 + 6 T4); chạy `npx vitest run src/app/talentT4Icon.test.ts src/app/talentSkillIcon.test.ts`.

## 4. Việc của Hank
1. Mục 1.4 (toạ độ, cỡ, nhãn), mục 2.2 (Kho chiêu), icon trên cây ở mục 3.
2. Chạy lại `tests/e2e/talent_t4_ui.spec.ts` ở 667×375 và 932×430. Lưu ý: hàm `checkLayout` hiện chỉ so hộp chạm và mép khung, nên vẫn xanh với bố cục cũ; nó **không** bắt được nhãn hay thẻ giá bị đè, và e2e mới chỉ có Lối thứ nhất của mỗi nghề.
3. Dòng dò hình trong e2e đó đã đổi từ `img[src$="_t4.svg"]` sang `.icon:not(.ph)` cùng commit với atlas, vì chiêu T4 nay là khung atlas. Đã chạy lại ca "T4 đã mở" ở 667×375: 3/3 đạt (với bố cục cũ + atlas mới).

## 5. Câu hỏi thiết kế (DQ)
| Mã | Màn | Câu hỏi | Mặc định | Ai chốt | Trạng thái |
|---|---|---|---|---|---|
| DQ-747-1 | Cây Trấn Phái | Có vẽ dây từ nút Lối cuối tới ô T4 không? | Không: AC không yêu cầu, ô đã nằm cạnh Lối | Mia (PO) | TẠM |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: toạ độ ô T4 cho 6 Lối, Kho chiêu 4 hàng, 6 icon, cách gộp atlas | Dom (DES-1) |
