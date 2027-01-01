# DUOC-SI-RING-QA · Design QA cây Trấn Phái Dược Sĩ + icon tab
Phiên bản: v1.00 · 2026-12-31 · (Designer) Dom · thẻ K-251231-714

Nguồn: bản Will làm d5d86286 (`src/ui/talentRing.tsx`, `talentRing.css`, `talentRingLayout.ts`); thiết kế gốc `Docs/design/TRAN-PHAI-RING.md` §5b và `tran-phai-ring/mockup.html` trên `origin/docs/us-093`.
Cách đo: mở app thật ở Làng, cấp 40, headless Chromium, 5 nghề × 667×375 và 932×430, đọc `getBoundingClientRect`. Đo dấu ✔ ở trường hợp xấu nhất: nút nào cũng có ✔.

## 1. Kết luận
1. **Vùng chạm đạt:** nút nhỏ nhất 44 px (667) / 48 px (932), 0 vùng chạm chồng ở cả 5 cây.
2. **Lệch trái là lỗi riêng Dược Sĩ:** 61 % diện tích nút nằm bên trái Tâm (Xạ thủ 57 %, ba cây kia 47–50 %); khe trung bình trái 8,4 px, phải 17,5 px ở 667. Dấu 🚫 của cặp rẽ Vạc Độc / Phước Hồng cũng không hiện vì không còn chỗ thoáng 20 px. → **Đổi toạ độ theo §3.**
3. **Dấu ✔ dính nút bên cạnh là lỗi chung:** có ở Dược Sĩ, Pháp sư, Sát Thủ; hai cây kia còn nặng hơn. Toạ độ mới làm hết ở Dược Sĩ; hai cây kia → đề xuất backlog §4.
4. **Thiếu màu nghề (lỗi chung Dược Sĩ + Sát Thủ):** `talentRing.css` chưa có `.c-alchemist`, `.c-assassin` nên `--cls`, `--cls-hi` rỗng: 12 kim cương điểm vô hình, nút vũ khí đã mở viền trắng và mất giá ◆, Tâm mất vòng sáng. → Dev thêm token §4.

## 2. Bảng số đo
"✔ dính nút" = số nút có ✔ đè hoặc bị nút khác đè; % = phần dấu ✔ bị dính nhiều nhất. "Khe" = khoảng cách tâm trừ hai bán kính, tính cả Tâm.

| Cây · khổ | Nút | Nút nhỏ nhất | Vùng chạm chồng | Khe nhỏ nhất (px) | Cặp khe < 8 | ✔ dính nút | Khe TB trái / phải | Diện tích nút bên trái |
|---|---|---|---|---|---|---|---|---|
| Hộ vệ · 667 | 16 | 44 | 0 | 4,4 | 4 | 0 | 10,4 / 10,2 | 50 % |
| Pháp sư · 667 | 16 | 44 | 0 | 2,0 | 7 | 2 (19 %) | 7,4 / 10,2 | 47 % |
| Xạ thủ · 667 | 14 | 44 | 0 | 8,2 | 0 | 0 | 15,1 / 27,6 | 57 % |
| Sát Thủ · 667 | 16 | 44 | 0 | 6,3 | 7 | 3 (19 %) | 10,5 / 11,0 | 48 % |
| **Dược Sĩ trước · 667** | 13 | 44 | 0 | 6,1 | 5 | 3 (15 %) | 8,4 / 17,5 | **61 %** |
| **Dược Sĩ sau · 667** | 13 | 44 | 0 | **13,9** | **0** | **0** | 22,7 / 20,5 | **47 %** |
| Hộ vệ · 932 | 16 | 48 | 0 | 11,4 | 0 | 0 | 17,1 / 16,8 | 50 % |
| Pháp sư · 932 | 16 | 48 | 0 | 10,5 | 0 | 1 (5 %) | 14,4 / 17,4 | 47 % |
| Xạ thủ · 932 | 14 | 48 | 0 | 13,0 | 0 | 0 | 22,7 / 39,0 | 57 % |
| Sát Thủ · 932 | 16 | 48 | 0 | 13,0 | 0 | 3 (7 %) | 17,8 / 18,5 | 48 % |
| **Dược Sĩ trước · 932** | 13 | 48 | 0 | 13,3 | 0 | 2 (2 %) | 15,5 / 26,8 | **60 %** |
| **Dược Sĩ sau · 932** | 13 | 48 | 0 | **22,4** | 0 | **0** | 32,5 / 30,4 | **47 %** |
| Dược Sĩ sau · 812×375 tai thỏ | 13 | 44 | 0 | 9,8 | 0 | 0 | 17,7 / 16,0 | 47 % |

Khi thêm màu nghề (§4 việc 1) Tâm dày thêm 8 px như ba cây cũ; khe nhỏ nhất của Dược Sĩ còn 11,7 px (667) và 22,4 px (932).

Khoảng cách tâm các cặp sát nhất của Dược Sĩ trước khi sửa, 667: loi1.2–loi1.f0 62,1 (cần ≥ 56) · loi1.2–loi1.f1 62,4 (56) · loi1.1–loi1.2 56,7 (50) · vk1.1–vk2.1 51,8 (44) · vk1.1–vk1.2 60,8 (53) · loi2.1–ht1.3 64,0 (56).

## 3. Toạ độ mới (Dev chép đè khối `alchemist` trong `talentRingLayout.ts`)
Giữ đủ 13 nút, 6 nhánh, thứ tự chuỗi và cặp rẽ. Đường nối không đi dưới nút khác.

```ts
  // Dược Sĩ · "Bình thuốc" (0.9.7, S97-17; toạ độ DUOC-SI-RING-QA v1.00)
  alchemist: {
    nodes: {
      'loi1.1': [-0.38, -0.18],
      'loi1.2': [-0.7, -0.95],
      'loi1.f0': [-1, -0.22],
      'loi1.f1': [0.12, -1],
      'loi2.1': [-0.6, 0.53],
      'vk1.1': [0.36, -0.4],
      'vk1.2': [0.7, -0.92],
      'vk2.1': [0.55, 0.13],
      'vk2.2': [0.97, -0.05],
      'vk3.1': [0.8, 0.85],
      'ht1.1': [0.24, 0.63],
      'ht1.2': [-0.25, 1],
      'ht1.3': [-1, 0.89],
    },
    joints: {},
  },
```

| | 667×375 | 932×430 |
|---|---|---|
| Trước | ![](img/duoc-si-ring-097/truoc-667.png) | ![](img/duoc-si-ring-097/truoc-932.png) |
| Sau (chỉ đổi toạ độ) | ![](img/duoc-si-ring-097/sau-667.png) | ![](img/duoc-si-ring-097/sau-932.png) |
| Sau + màu nghề + ✔ 22 px + icon tab mới | ![](img/duoc-si-ring-097/sau-kem-css-667.png) | ![](img/duoc-si-ring-097/sau-kem-css-932.png) |

Ảnh dựng từ bản sao tạm của app, chưa sửa `src/`.

## 4. Việc cho Dev và đề xuất backlog
| # | Loại | Việc | Lý do / số đo |
|---|---|---|---|
| 1 | Sửa cho 0.9.7 | Thêm vào `talentRing.css`: `.c-assassin { --cls: #4B3B8F; --cls-hi: #9c8cff }` và `.c-alchemist { --cls: #1E8E80; --cls-hi: #5fe0d0 }` | Token có sẵn trong mockup gốc (đánh dấu tạm), chưa được chép sang; đã dựng thử, dải điểm và nút vũ khí hiện đúng |
| 2 | Sửa cho 0.9.7 | `talentTab.tsx`: bỏ nhánh riêng `alchemist`, dùng `loiIcon(v.key, 'loi')` như 4 nghề kia | Đã có `alchemist_loi.svg` (§5) |
| 3 | Backlog, chung 5 cây | `.tr-ring .bd { box-sizing: border-box; right: 0; top: 0 }` | ✔ đang là 34×26, thiết kế 22×22 (mockup có `border-box`, app không). Chỉ thu nhỏ thì chưa đủ: vẫn dính ở Pháp sư, Sát Thủ. Thu nhỏ và kéo vào sát mép: tính ra 0 nút dính ở cả 5 cây, 2 khổ (chưa dựng ảnh phần kéo vào) |

## 5. Icon tab
`public/icons/talent/alchemist_loi.svg`: bình thuốc góc cạnh nền tối, độc lime `#B6F03C` có ánh mắt dữ, huy hiệu lục giác hồng `#FF4F9A` với dấu cộng; không tim. Cùng khung 64, viền mực `#14122B`, quầng sáng như icon của 4 nghề kia. Thư mục này là SVG rời, không vào atlas, nên không cần `npm run assets`.

![](img/duoc-si-ring-097/icon-tab-54-36-24.png)

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | tạo: số đo 5 cây × 2 khổ, toạ độ mới 13 nút, 3 việc cho Dev / backlog, icon tab | (Designer) Dom, K-251231-714 |
