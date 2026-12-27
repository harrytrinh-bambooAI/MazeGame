# Kiểm kê icon món bộ (K-251227-188)
Phiên bản: v1.01 · 2026-12-27 · (Designer) Dom

Nguồn (đọc 27/12, nhánh feat/0.4.3): `src/content/data/sets.json`, `setTiers.json`, `items.json` (HEAD so với bản sửa), `slots.json`, `art/src/icons_items.mjs`, `art/src/set_regions.mjs`, `Docs/product/SET-TIER-COLOR.md` v1.01 §4 (Giao Dom: 8 bộ × 12 mẫu = 9 đồ mặc gồm Áo choàng, Nhẫn 2 dùng chung hình Nhẫn + 3 món tay), `Docs/design/SET-TIER-PROPOSAL.md`.

## 1. Trước khi sửa (đếm bằng script)
- 8 bộ × 8 ô trong bộ (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn) = 64 món có mẫu; thêm khiên Vệ Binh (ngoài bộ).
- 35 món đã có hình riêng: 5 bộ vùng × 7 ô (`set_regions.mjs`).
- 29 món dùng icon chung theo loại ô: 3 bộ nghề × 8 ô (24 món, không có trường `icon`) + nhẫn của 5 bộ vùng (`icon: "ring"`). Vì vậy Mũ Vệ Binh, Mũ Lữ Khách và Mũ Tinh Tú trông giống hệt nhau.

## 2. Sau khi sửa
Thêm 39 khung mới vào atlas `icons_items` (`art/src/set_class.mjs`), 102 khung cũ giữ nguyên từng byte (đã so bằng `diff`). Không đổi logic, chỉ số hay luật bộ.
- 29 món bộ (bảng dưới) + khiên Vệ Binh `set_dawn_guard_shield` (vẽ lại cùng họa tiết theo v1.01): nối qua trường `icon` có sẵn trong `items.json` (30 mẫu).
- Áo choàng (lời Harry 27/12): `cloak` (chung, đồ thường) + `set_<bộ>_cloak` cho 8 bộ = 9 khung. CHƯA nối: chưa có ô `cloak` và mẫu món; Dev thêm mẫu thì đặt `icon` = tên khung tương ứng.

| Bộ | helmet | armor | belt | pants | gloves | boots | necklace | ring |
|---|---|---|---|---|---|---|---|---|
| Vệ Binh Bình Minh (`dawn_guard`) | **MỚI** (trước: `helmet`) | **MỚI** (trước: `armor`) | **MỚI** (trước: `belt`) | **MỚI** (trước: `pants`) | **MỚI** (trước: `gloves`) | **MỚI** (trước: `boots`) | **MỚI** (trước: `necklace`) | **MỚI** (trước: `ring`) |
| Lữ Khách Gió (`wind_traveler`) | **MỚI** (trước: `helmet`) | **MỚI** (trước: `armor`) | **MỚI** (trước: `belt`) | **MỚI** (trước: `pants`) | **MỚI** (trước: `gloves`) | **MỚI** (trước: `boots`) | **MỚI** (trước: `necklace`) | **MỚI** (trước: `ring`) |
| Tinh Tú (`starlight`) | **MỚI** (trước: `helmet`) | **MỚI** (trước: `armor`) | **MỚI** (trước: `belt`) | **MỚI** (trước: `pants`) | **MỚI** (trước: `gloves`) | **MỚI** (trước: `boots`) | **MỚI** (trước: `necklace`) | **MỚI** (trước: `ring`) |
| Hộ Giáp Rêu Sáng (`forest_moss`) | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | **MỚI** (trước: `ring`) |
| Giáp Khoan Pha Lê (`mine_crystal`) | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | **MỚI** (trước: `ring`) |
| Giáp Lọc Sương (`swamp_mist`) | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | **MỚI** (trước: `ring`) |
| Giáp Bánh Răng (`citadel_gear`) | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | **MỚI** (trước: `ring`) |
| Giáp Nhật Nguyệt (`castle_sunmoon`) | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | có từ trước | **MỚI** (trước: `ring`) |

Khiên Vệ Binh `set_dawn_guard_shield`: icon `set_dawn_guard_shield` (mới, cùng họa tiết bộ, theo v1.01).

Đếm (script): {'moi': 29, 'co': 35, 'chung': 0}

## 3. Ngôn ngữ hình từng bộ (soát ở 44 px: `Docs/qa/dom-set-items/<ô>.png`, cột đầu là icon chung cũ)
| Bộ | Hình chủ đạo (silhouette) | Màu bộ |
|---|---|---|
| Vệ Binh Bình Minh | giáp tấm vuông dày, chùm tia nắng nhọn, mặt trời mọc trên vạch chân trời; nhẫn mặt lục giác | cam vàng + đỏ cam |
| Lữ Khách Gió | dáng thon, lưỡi vây vuốt ngược về sau, vệt gió, mũi tên; găng hở ngón, giày có cánh lưỡi ở gót | xanh ngọc + lime + cam |
| Tinh Tú | chóp nhọn, sừng trăng lưỡi liềm, sao 4 cánh, vòng quỹ đạo nét đứt; áo vạt dài loe | tím đêm + vàng sao |
| 5 bộ vùng | giữ hình cũ; nhẫn mới theo họa tiết bộ: lá + rêu / 3 gai pha lê / lọ sương hồng / bánh răng / đĩa nhật nguyệt | màu vùng |

Viền màu theo bậc vẫn do UI vẽ (SET-TIER-COLOR §3); hình đồ giữ màu bộ, không đổi theo độ hiếm.

## 4. Đợt còn lại (tổng theo v1.01 = 63 khung mới > 60 nên chia đợt)
- Đợt 1 (xong, 39 khung): mọi ô đang có trong game của cả 8 bộ (gồm các bộ rơi ở vùng 1–3: Rêu Sáng, Pha Lê, Lọc Sương, và 3 bộ nghề), khiên Vệ Binh, 9 áo choàng. Nhẫn 2 dùng chung hình Nhẫn nên không vẽ thêm. Sheet: `Docs/qa/dom-set-items/<ô>.png` (gồm `cloak.png`, `shield.png`).
- Đợt 2 (chờ, 24 khung): 3 món tay × 8 bộ (vũ khí 1 tay, khiên, vũ khí 2 tay; trừ khiên Vệ Binh đã có). Chưa có mẫu món bộ cho vũ khí/khiên các bộ khác để nối; làm khi Dev thêm mẫu (vũ khí theo nghề: Hộ vệ kiếm/búa, Xạ thủ cung/nỏ/súng/pháo, Pháp sư gậy/trượng).
- Lớp hình đồ mặc trên người: nhân vật hiện KHÔNG có lớp mặc đồ (rig chỉ đổi vũ khí, khiên và hào quang bộ `setAura`), nên không vẽ thêm. Nếu muốn áo choàng hiện trên người cần: 1 lớp áo choàng sau lưng cho 3 rig × 2 giới tính × 4 hướng × mọi clip (đi, đánh, tung chiêu), màu theo bộ (9 bảng màu), cờ hiển thị theo `equipment.cloak`; ước tính lớn, cần thẻ riêng do PO quyết.
- Khác với SET-TIER-COLOR §4 (TẠM, độ tin cậy trung bình): giữ màu bộ cũ khớp huy hiệu bộ đang có (Vệ Binh cam thay vì trắng ngà để không trùng Nhật Nguyệt bạc + vàng; Tinh Tú tím đêm thay vì xanh đêm, giống icon `set_star`); mũ Tinh Tú gắn sao 4 cánh thay vì 5 cánh (cả bộ dùng một kiểu sao). 35 món bộ vùng cũ không vẽ lại vì đã cùng họa tiết từng bộ.

## Lịch sử
- v1.01 · 2026-12-27 · theo SET-TIER-COLOR v1.01: +9 áo choàng (chung + 8 bộ), vẽ lại khiên Vệ Binh, đợt 2 = 24 món tay; ghi chú lớp đồ trên người · (Designer) Dom
- v1.00 · 2026-12-27 · tạo bảng kiểm kê + đợt 1 (29 hình) · (Designer) Dom
