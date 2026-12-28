# Bộ map Mê Cung Neon: hình tile cho 5 vùng + Làng
Phiên bản: v1.01 · 2026-12-29 · (Designer) Heather · thẻ B-K-251229-297 · nguồn đề xuất: `Docs/design/MAP-SKIN-OPTIONS.md` v1.00 mục K13 (nhánh `plan/gameplay-next-mapskin`, 962b81dd)

## 1. Tóm tắt
- 6 atlas mới `tiles_neon_<vùng>` (1x + @2x) trong `public/assets/atlases/`, nguồn SVG ở `art/tiles/tiles_neon_<vùng>/`, sinh bằng `node art/src/neon.mjs` rồi `npm run assets`.
- **Chỉ đổi hình, không đổi luật:** cùng ô 64×64, cùng tên khung nền với bộ gốc `tiles_<vùng>`; khung tín hiệu lấy từ bộ gốc (v1.01).
- **Chưa nối vào game.** Mỗi atlas ở bundle riêng `neon_<vùng>`, không bundle nào trong game gọi tới. Dev nối sau cờ `MAP_SKIN_LIVE` (ngoài phạm vi thẻ này).
- Kiểm bằng máy: `node tools/check-neon-frames.mjs`, kết quả 0 thiếu khung nền, 0 khung tín hiệu, 0 lệch cỡ; tương phản tường/sàn ≥ 3:1 ở cả 6 vùng.

## 2. Vẽ lại gì, giữ gì
| Nhóm khung | Bộ Neon | Lý do |
|---|---|---|
| `floor_0..3`, `floor_path` | Vẽ mới: sàn lưới tối `#171D38`, nét mép ô sáng trên/trái để đếm ô | R1: nền cảnh |
| `wall_top_0..15` (bitmask N=1 E=2 S=4 W=8) | Vẽ mới: khối tường xám chàm `#8C97D8`, cạnh hở có gờ + vạch neon màu vùng, lõi trắng; ống dẫn cyan mờ nối khối kề | R1; tường sáng hơn sàn rõ, để bé thấy đường cả ngày lẫn đêm |
| `wall_face_0..2` | Vẽ mới: mặt tường 16 px, vạch / đèn neon màu vùng, bóng đổ | R1 |
| `deco_0..5` | Vẽ mới: cột đèn, bảng điều khiển, thùng thép, đèn hiệu sàn, bó cáp, đế biểu tượng vùng (nhỏ, xám chàm, không giống vật nhặt) | R1 |
| Mọi khung còn lại (cửa, chìa, rương, cổng ra, bẫy, công tắc, ô an toàn, cột sáng, máy móc riêng vùng, tháp làng…) | **Không có trong atlas Neon** (từ v1.01); game lấy khung Gốc cùng tên | R2 + AC-090-6-2: tín hiệu luôn là hình mới nhất (bản chép cũ từng giữ chìa trước 0.8.4, BUG-090-R1-01) |

Ghi chú riêng:
- **Lâu Đài:** `floor_0` vẫn là dấu kim cương đếm nhịp 3 ô (PD-405, AC-M4CASTLE-01-1), vẽ bằng neon vàng; `floor_2` trơn, như bộ gốc.
- **`floor_path`:** đèn tròn ở giữa ô, không dùng mũi tên. Ô này không biết đường rẽ đi hướng nào, mũi tên có thể chỉ sai (bản đề xuất có ghi "mũi tên sáng", đã bỏ vì lý do này).
- Không có hiệu ứng động (R5); không có mặt cười, không hồng phấn (R4).

## 3. Màu nhấn từng vùng
| Vùng | Atlas | Màu nhấn (viền tường, đèn) | Biểu tượng `deco_5` | Tương phản tường/sàn (xấu nhất) |
|---|---|---|---|---|
| Làng | `tiles_neon_village` | cyan `#2DE2FF` | tháp | 3,44:1 |
| Rừng | `tiles_neon_forest` | xanh bạc hà `#00F0A8` (tránh lime `#9BFF3C` của chìa Rừng) | lá | 3,45:1 |
| Mỏ Pha Lê | `tiles_neon_crystal_mine` | tím `#B266FF` | pha lê | 3,14:1 |
| Đầm Sương | `tiles_neon_mist_swamp` | cam `#FF7A1A` | sóng | 3,21:1 |
| Thành Cổ | `tiles_neon_gear_citadel` | đỏ `#FF3B5C` | bánh răng | 3,09:1 |
| Lâu Đài | `tiles_neon_sun_moon_castle` | vàng `#FFD23F` | mặt trời | 3,49:1 |

"Xấu nhất" = ô sàn sáng nhất (floor_0..3, floor_path) so với khối tường tối nhất (wall_top_0..15), tính theo độ sáng trung bình WCAG. Số do script in ra.

## 4. Bảng đối chiếu tên khung (in từ `node tools/check-neon-frames.mjs`)
| Atlas | Khung gốc | Khung Neon | Thiếu | Thừa / lệch cỡ |
|---|---|---|---|---|
| tiles_neon_village | 47 | 47 | 0 | 0 |
| tiles_neon_village@2x | 47 | 47 | 0 | 0 |
| tiles_neon_forest | 46 | 46 | 0 | 0 |
| tiles_neon_forest@2x | 46 | 46 | 0 | 0 |
| tiles_neon_crystal_mine | 66 | 66 | 0 | 0 |
| tiles_neon_crystal_mine@2x | 66 | 66 | 0 | 0 |
| tiles_neon_mist_swamp | 57 | 57 | 0 | 0 |
| tiles_neon_mist_swamp@2x | 57 | 57 | 0 | 0 |
| tiles_neon_gear_citadel | 64 | 64 | 0 | 0 |
| tiles_neon_gear_citadel@2x | 64 | 64 | 0 | 0 |
| tiles_neon_sun_moon_castle | 67 | 67 | 0 | 0 |
| tiles_neon_sun_moon_castle@2x | 67 | 67 | 0 | 0 |

Mỗi atlas: đúng 30 khung vẽ mới (5 sàn + 16 mặt trên tường + 3 mặt tường + 6 trang trí), không có khung tín hiệu (từ v1.01). Danh sách 30 khung = `SKIN_FRAMES` trong `art/src/neon.mjs`.

## 5. Ảnh mẫu
Ghép từ atlas @2x: mê cung hành lang 1 ô, tường ghép bitmask như `LevelView`, sàn theo `floorPattern`, trang trí thưa ~9 % ô (game 7 %), vật tín hiệu, Hộ vệ + Sói Thép. **Đêm là bản xấp xỉ:** lớp tối 78 % + vùng sáng quanh anh hùng / cột đèn / ô an toàn / cổng ra, không phải đúng cách game vẽ đêm.
| Khổ | Ngày | Đêm |
|---|---|---|
| 667×375 · Rừng | `neon-forest-667-day.png` | `neon-forest-667-night.png` |
| 932×430 · Rừng | `neon-forest-932-day.png` | `neon-forest-932-night.png` |
| 1440×810 · Rừng | `neon-forest-1440-day.png` | `neon-forest-1440-night.png` |
| 667×375 · Làng, Mỏ, Đầm, Thành, Lâu Đài | `neon-<vùng>-667-day.png` | `neon-<vùng>-667-night.png` |

## 6. Bàn giao Dev (khi nối sau cờ `MAP_SKIN_LIVE`)
- Atlas key: `tiles_neon_<regionId>`; bundle: `neon_<regionId>`. Bộ gốc `tiles_<regionId>` ở bundle `<regionId>`.
- Lưu ý: `queueBundle` trả texture của bundle khác (trừ `core`) khi nạp bundle mới. Nạp `neon_<vùng>` sau bundle vùng sẽ trả texture vùng gốc. Dev cần chọn: nạp một trong hai, hoặc đổi luật trả texture. Không sửa trong thẻ này.
- `LevelView` đã tra khung qua `tileGroup` → chỉ cần đổi `tileGroup` (và key tileset canvas `tileset:<group>:<RES>` tự khác nhau).

## 7. Căn cứ quyết định
- Đã đọc: `MAP-SKIN-OPTIONS.md` v1.00 (K13, R1–R6), `art/src/regions.mjs` (THEMES, cách vẽ tường bitmask), `src/game/view/LevelView.ts` (bitmask, mặt tường, deco), `src/game/view/floorPattern.ts` (tỉ lệ floor_0..3, nhịp kim cương Lâu Đài), `tools/asset-pipeline/build.mjs`.
- Phương án: (a) chỉ đổi bảng màu THEMES (rẻ nhất nhưng Rừng / Làng có tệp vẽ riêng, không dùng THEMES) · (b) **một tệp `neon.mjs` vẽ 30 khung nền cho cả 6 vùng, chép khung tín hiệu** · (c) vẽ lại mọi khung. Chọn (b): một kiểu vẽ cho mọi vùng, giữ tín hiệu (R2), và tên khung khớp 100 % nhờ chép.
- Giả định TẠM: tường sáng hơn sàn (thay vì "tường tối viền neon" như mô tả ban đầu ở K13), vì khối tối trên sàn tối không đạt 3:1 (R3). Tin cậy: cao. Đêm trong ảnh mẫu là xấp xỉ, cần Design QA trên bản chạy khi Dev nối.
- Độ tin cậy chung: cao cho tên khung / cỡ / tương phản (máy kiểm); trung bình cho cảm nhận ngầu trên máy thật (chưa chạy trong game).

## Lịch sử
- v1.01 · 2026-12-29 · Bỏ khung tín hiệu khỏi 6 atlas Neon (BUG-090-R1-01); kiểm bằng `node tools/check-neon-frames.mjs` (0 khung tín hiệu) · (Designer) Heather, B-K-251229-305
- v1.00 · 2026-12-29 · Tạo mới: 6 atlas Neon, script kiểm khung + tương phản, 16 ảnh mẫu · (Designer) Heather, B-K-251229-297
