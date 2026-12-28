# Bộ trang trí map (map skin) từ các phương án thiết kế ban đầu
Phiên bản: v1.00 · 2026-12-28
Thẻ: K-251228-275 · (Designer) Heather (DES-2) · Trạng thái: ĐỀ XUẤT, chờ Harry duyệt design
Nguồn đã đọc (origin/feat/0.4.3, commit 53a6c5a6, 28/12): `Design/03-ban-do/*/map-*.dc.html` (6 bảng, mỗi bảng 3 phương án A/B/C, vẽ 14/10/2026), `Design/_kit/DECISIONS.md` + `PROGRESS.md` (A được chốt cho cả 6 vùng), `Design/StyleExplore/01..09.png` (9 kiểu vẽ thử), `Design/Assets/target-render*` (ảnh mục tiêu, đều là hướng A), `Docs/design/MAP-SELECT-REDESIGN.md` v1.00, `Docs/design-art/M4-ART.md` §1 (tên khung tile), `art/src/regions.mjs` (bảng màu `THEMES` từng vùng), `src/ui/base.tsx` (mẫu chọn ngoại hình pet đang có).
Phạm vi: chỉ đề xuất trình bày. Không vẽ art mới, không sửa code, không đổi tile đang dùng, không đặt luật mở khoá hay giá (để PO chốt, xem §6).

## 1. Ý chính
- 6 bảng map ban đầu có **18 phương án**; A đã chốt và đang là map trong game. Còn **12 phương án B/C chưa dùng**, cộng 9 kiểu vẽ trong StyleExplore → tổng **27 mẫu đã rà**.
- **13 mẫu dùng lại được** làm bộ trang trí (12 B/C + Neon). 8 kiểu vẽ còn lại của StyleExplore **không dùng được**: là ảnh 3D góc nghiêng, khác hẳn góc nhìn từ trên xuống 2D của game.
- Bộ trang trí **chỉ đổi hình**, không đổi đường đi: cùng lưới ô 64 px, cùng va chạm, cùng mê cung sinh ra (sim và `src/sim/golden/*` không đụng). Phương án nào có "hồn" nằm ở bố cục (tường cong, vòng tròn xoay, nhiều tầng) thì chỉ mượn **vật liệu và màu**, không mượn bố cục.
- Đề xuất làm trước 4 bộ: **Mê Cung Neon** (mọi vùng), **Nghĩa Địa Robot** (Rừng), **Hang Pha Lê Sáng** (Mỏ), **Căn Cứ Cây** (Làng). Tổng công sức ước lượng: 1 S + 3 M.

## 2. Ảnh ghép xem nhanh
Mỗi dòng: phương án A (đang dùng, khung xanh lá) · B · C (khung trắng) · ảnh chụp game hiện tại 667×375 (khung cyan).
- Tổng quan 6 vùng: `Docs/design/map-skins/tong-quan.png`
- Từng vùng (cỡ lớn): `Docs/design/map-skins/vung-0.png` … `vung-5.png`

Ảnh game lấy từ bằng chứng đã có (`Docs/qa/heather-map-items/e2e/m667-*-vattu.png`, `Docs/qa/hud-power/after-village-667x375.png`); ảnh phương án chụp thẳng từ SVG trong bảng `.dc.html`.

## 3. Quy tắc chung cho mọi bộ
| # | Quy tắc | Lý do |
|---|---|---|
| R1 | Chỉ vẽ lại khung "nền cảnh": `floor_0..3`, `floor_path`, `wall_top_0..15`, `wall_face_0..2`, `deco_0..5` (tên theo M4-ART §1). | Cùng tên khung → game ghép tường bitmask như cũ, không đụng code sinh map. |
| R2 | Giữ nguyên khung "tín hiệu chơi": cửa, chìa, rương, cổng ra, bẫy, công tắc, ô an toàn, vật nhặt. | Bé đã quen hình này; đổi theo skin là mất dấu hiệu đọc trước (bẫy, cửa cùng màu công tắc). |
| R3 | Tường và sàn tương phản ≥ 3:1; cửa, vật nhặt, quái (mắt đỏ) vẫn nổi trên sàn mới. | Trẻ chưa biết đọc nhận đường bằng mắt; skin đẹp mà lẫn đường là hỏng. |
| R4 | Phong cách anh hùng ngầu: viền đậm `#14122B`, cel 3 tông, có đèn neon / máy móc; không hồng phấn, không mặt cười. | Direction A + ghi nhớ "cool hero". |
| R5 | Không thêm hiệu ứng động mới bắt buộc; đèn nhấp nháy (nếu có) tắt theo giảm chuyển động. | Luật giao diện cho trẻ. |
| R6 | Cỡ: S = chỉ thay bảng màu `THEMES` + dựng lại atlas · M = màu + vẽ lại mặt tường và 2–6 vật trang trí · L = vẽ bộ tường / sàn mới gần như toàn bộ. | Để PO so chi phí. |

## 4. Danh sách 13 bộ dùng lại được
| # | Tên gợi ý cho bé (icon + chữ) | Mẫu gốc | Hợp vùng | Cần vẽ thêm (sàn / tường / trang trí / ánh sáng) | Công sức | Anh hùng ngầu? |
|---|---|---|---|---|---|---|
| K1 | 🏕️ Căn Cứ Cây | Map 0 · B "Căn cứ trên cây khổng lồ" | Làng | Sàn ván gỗ viền thép; tường = mép sàn có lan can thép; trang trí: tán lá, thang máy cyan (tĩnh); ánh sáng đèn cyan trên lan can | M | Có — "căn cứ bí mật" |
| K2 | 🌊 Bến Hồ Đèn | Map 0 · C "Bến hồ có đảo Đèn Trụ" | Làng | Sàn cầu ván; tường = mép nước (nước chỉ là hình); trang trí: xuồng hơi phát sáng, nhà sàn; ánh sáng phản chiếu tĩnh | M | Vừa — đẹp nhưng hơi hiền, thêm đèn tín hiệu để ngầu hơn |
| K3 | 🌳 Rừng Rễ Máy | Map 1 · B "Rễ khổng lồ quấn ống dẫn" | Rừng | Sàn đất + rễ nhỏ; tường = đoạn rễ quấn ống **thẳng theo ô** (bỏ tường cong); trang trí: lõi phản ứng lime trong gốc cây | M | Có — cỗ máy bị rừng nuốt |
| K4 | 🤖 Nghĩa Địa Robot | Map 1 · C "Xác người máy khổng lồ" | Rừng (dùng được ở Thành) | Sàn rêu + tấm thép vỡ; tường = xương sườn thép; trang trí: đầu robot kính mắt mờ, bàn tay máy, dây cáp | M | Rất hợp — robot khổng lồ |
| K5 | 💎 Hang Pha Lê Sáng | Map 2 · B "Rừng cột pha lê" | Mỏ | Sàn đá tối; mặt trên tường = cụm cột lục giác **nằm trong ô vuông**; trang trí: tháp pha lê nứt tím; ánh sáng pha lê dịu để cửa / vật nhặt vẫn nổi | M | Có — "đã mắt" |
| K6 | 🏗️ Công Trường Mỏ | Map 2 · C "Mỏ lộ thiên bậc thang" | Mỏ | Sàn bê tông sọc vàng–đen; tường = khối đá cắt bậc (không có tầng thật); trang trí: cần cẩu, băng chuyền, thùng treo | M | Có — công trường máy |
| K7 | 🍄 Đầm Nấm Sáng | Map 3 · B "Rừng đước nấm phát quang" | Đầm | Sàn bùn; tường = rễ đước; trang trí: nấm phát quang đổi hồng → tím neon, tháp ăng-ten đèn đỏ | S–M | Vừa — phải đổi nấm hồng sang tím neon, không bo tròn dễ thương |
| K8 | 🚰 Trạm Bơm Chìm | Map 3 · C "Trạm bơm chìm" | Đầm | Sàn lưới thép; tường bể bê tông; trang trí: van đỏ, bánh xe bơm, ống xả | S | Có — nhưng dễ giống Thành, nên giữ nước xanh rêu |
| K9 | 🕰️ Tháp Đồng Hồ | Map 4 · B "Tháp đồng hồ vòng tròn" | Thành | Sàn đồng khắc vạch đồng hồ; tường đồng thau; trang trí: bánh răng, kim đồng hồ **đứng yên** (không tường quay) | M | Có |
| K10 | 🔥 Lò Hơi Lửa | Map 4 · C "Lò hơi ngầm" | Thành | Sàn tấm thép sáng hơn bản gốc; tường = thân nồi hơi đồng; trang trí: miệng lò cam, ống hơi (hơi chỉ là hình, không chắn đường) | S–M | Có — hành động mạnh; tránh tối ngột |
| K11 | 🏯 Tường Thành Trắng | Map 5 · B "Tường thành nhiều tầng" | Lâu Đài | Sàn cầu đá trắng, tường chàm tối (đảo màu bản A); không có tầng thật | S | Có |
| K12 | 🌗 Đài Nhật Thực | Map 5 · C "Đài thiên văn nhật thực" | Lâu Đài | Sàn chàm khảm bản đồ sao; tường viền vàng nửa nắng / nửa đêm theo biến thể ô (không phải hai nửa bản đồ); trang trí: kính thiên văn, đĩa nhật thực | M | Có |
| K13 | ⚡ Mê Cung Neon | StyleExplore 06 "neon" | **Mọi vùng** | Sàn lưới tối; tường = khối tối viền cyan / tím neon; trang trí: cột đèn, mũi tên sáng; một bảng màu dùng cho cả 6 vùng (mỗi vùng giữ 1 màu nhấn riêng) | S–M | Rất hợp — robot / không gian số |

Không dùng (14 mẫu): 6 phương án A (đang là map mặc định) và 8 kiểu StyleExplore 01–05, 07–09 (pixel, vector, anime, lowpoly, voxel, màu nước, 3D, đồ chơi mềm: ảnh 3D góc nghiêng, đổi kiểu vẽ toàn game chứ không phải đổi map; "đồ chơi mềm" và "màu nước" còn trái phong cách ngầu).

## 5. Đề xuất làm trước (4 bộ)
| Thứ tự | Bộ | Công sức | Vì sao trước |
|---|---|---|---|
| 1 | ⚡ Mê Cung Neon (K13) | S–M | Một bộ phủ cả 6 vùng → bé nào cũng dùng được ngay; chỉ thay bảng màu + viền, rẻ nhất trên mỗi vùng. |
| 2 | 🤖 Nghĩa Địa Robot (K4) | M | Đúng chất robot ngầu nhất; Rừng là vùng mọi bé chơi đầu tiên và chơi lại nhiều nhất. |
| 3 | 💎 Hang Pha Lê Sáng (K5) | M | Khác bản A rõ nhất (xám → lấp lánh); trẻ thích "đá quý sáng". |
| 4 | 🏕️ Căn Cứ Cây (K1) | M | Làng là nơi bé ở lâu nhất giữa các chuyến; đổi được "nhà mình" là động lực lớn. |

Trade-off nói bằng lời thường: Neon rẻ nhưng nếu tô quá sáng sẽ lẫn với ánh cyan của Hộ vệ và chiêu — khi vẽ cần giữ cyan cho viền tường mảnh, sàn thật tối. Ba bộ còn lại tốn công vẽ mặt tường mới nhưng chỉ cho một vùng mỗi bộ.

## 6. Cách bé chọn bộ map (khung màn đề xuất)
Đặt tại: màn **Căn cứ** (làng), cạnh chỗ chọn ngoại hình pet đã có trong `src/ui/base.tsx` — cùng kiểu "chip chọn, bấm là đổi ngay". Không thêm nút mới ở HUD khi đang chơi.

Khung 667×375 (không cuộn dọc; 932×430 cùng bố cục, thẻ to hơn):
```
┌ [🎨 Trang trí map]                                              [✖ 44px] ┐  thanh trên 44 px
│ [🏠][🌲][💎][🌫️][⚙️][🏯]   ← 6 nút vùng 52×52, icon vùng, vùng khoá 🔒 mờ   │  hàng vùng 60 px
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐                       │
│ │ ảnh nhỏ  │ │ ảnh nhỏ  │ │ ảnh nhỏ  │ │ ảnh nhỏ  │  ← tối đa 4 thẻ/vùng  │  hàng thẻ 150 px
│ │ 4×3 ô    │ │ 4×3 ô    │ │   🔒     │ │          │    thẻ 140×120        │
│ │ ✓ Gốc    │ │ ⚡ Neon  │ │ 🤖 Robot │ │          │                       │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘                       │
│ (ảnh xem trước lớn hơn của thẻ đang chọn — chỉ ở 932×430 trở lên)          │
└──────────────────────────────────────────────────────────────────────────┘
```
- Icon trước chữ: mỗi thẻ = ảnh mẫu 4×3 ô + icon bộ + tên ≤ 2 từ. Thẻ đầu luôn là **"✓ Gốc"** (bản A hiện tại).
- Nút vùng và thẻ ≥ 44 px (52 và 140×120). Đang chọn: viền vàng `#FFC857` dày + dấu ✓ góc; không dựa vào màu riêng.
- Bấm thẻ = đổi ngay, không hộp xác nhận; vào map lần sau thấy bộ mới. Có `aria-label` "Bộ map <tên>, vùng <tên vùng>, đang chọn / chưa mở".
- Accessible name cho selector (bàn giao QC): nút vùng `role=tab` "Vùng <tên>"; thẻ `role=radio` trong `radiogroup` "Bộ map vùng <tên>".

Ma trận trạng thái:
| Khối | Có dữ liệu | Rỗng | Khoá | Lỗi / thiếu ảnh | Màn thấp 667×375 |
|---|---|---|---|---|---|
| Hàng vùng | 6 nút, vùng đang xem sáng | — | vùng chưa mở: 🔒 mờ, bấm vẫn xem được thẻ | — | 6 × 52 px vừa một hàng |
| Hàng thẻ | Gốc + các bộ của vùng | Vùng chưa có bộ nào: chỉ thẻ "✓ Gốc" + ô trống mờ "sắp có" (không chữ dài) | bộ chưa mở: ảnh mờ + 🔒 | atlas bộ lỗi tải → game tự dùng Gốc, thẻ hiện ⚠ nhỏ | 4 thẻ × 140 = 560 px + khe, không cuộn |
| Trong map | Tile theo bộ đã chọn | — | — | thiếu khung nào → dùng khung Gốc cùng tên (như M4-ART: thiếu ảnh vẽ tạm, không lỗi) | không đổi HUD |

## 7. Câu hỏi mở (DQ) — PO chốt, chưa tự quyết
| DQ | Câu hỏi | Mặc định đề xuất (TẠM) | Ai chốt |
|---|---|---|---|
| DQ-1 | Bé mở bộ map bằng cách nào? | Mở sẵn bộ Gốc + Neon; bộ khác mở theo cách PO chọn (không mua bằng tiền thật, không hộp may rủi — đúng luật dự án) | PO (Mia) |
| DQ-2 | Chơi chung: mỗi bé thấy bộ của mình hay bộ của chủ phòng? | Mỗi bé thấy bộ của mình (chỉ là hình trên máy bé, không gửi qua mạng) | PO + Dev (Ben soát) |
| DQ-3 | Chọn bộ theo từng vùng hay một bộ cho mọi vùng? | Theo từng vùng; Neon là bộ duy nhất có ở mọi vùng | PO |
| DQ-4 | Đặt màn chọn ở Căn cứ hay thêm nút 🎨 trên màn Chọn hành trình (MAP-SELECT-REDESIGN)? | Căn cứ (cạnh pet), để màn Chọn hành trình giữ gọn | PO + Harry duyệt design |

## Lịch sử
- v1.00 · 2026-12-28 · Tạo mới: rà 27 mẫu (18 phương án map + 9 StyleExplore), 13 bộ dùng lại được, đề xuất 4 bộ, khung màn chọn + ma trận trạng thái, 4 DQ; ảnh ghép `Docs/design/map-skins/` · (Designer) Heather, K-251228-275
