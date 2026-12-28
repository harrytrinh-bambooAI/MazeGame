# Ba bộ map riêng vùng: Robot (Rừng), Pha Lê (Mỏ), Nhà Cây (Làng)
Phiên bản: v1.01 · 2026-12-29 · (Designer) Heather · thẻ B-K-251229-305 · nguồn: `Docs/design/MAP-SKIN-OPTIONS.md` v1.00 mục K4, K5, K1 (nhánh `plan/gameplay-next-mapskin`, 962b81dd); cách làm theo bộ Neon (`Docs/design/map-skins/neon/README.md` v1.00)

## 1. Tóm tắt
- 3 atlas mới (1x + @2x) trong `public/assets/atlases/`, mỗi atlas một bundle riêng:
  - `tiles_robot_forest` (bundle `robot_forest`),
  - `tiles_crystal_crystal_mine` (bundle `crystal_crystal_mine`),
  - `tiles_treebase_village` (bundle `treebase_village`).
- Nguồn SVG ở `art/tiles/<atlas>/`, sinh bằng `node art/src/region_skins.mjs` rồi `npm run assets`.
- **Chỉ đổi hình, không đổi luật:** mỗi atlas chỉ có 30 khung nền, cùng tên + cỡ 64×64 với bộ gốc. **Không có khung tín hiệu** (BUG-090-R1-01, AC-090-6-2): game lấy cửa / chìa / rương / cổng / bẫy từ `tiles_<vùng>` Gốc, nên luôn là hình mới nhất.
- `mapSkins.json`: bỏ `soon` ở 3 bộ → thẻ hiện ở tab 🎨 Căn cứ; vẫn khoá tới khi hạ boss (Robot, Nhà Cây: Gấu Rêu; Pha Lê: Cua Pha Lê).
- Kiểm bằng máy: `node tools/check-neon-frames.mjs robot crystal treebase` (script Neon mở rộng, đọc mọi bộ trong `mapSkins.json`) → 0 thiếu khung nền, 0 khung tín hiệu, 0 lệch cỡ, tương phản đạt (cả 6 atlas Neon).

## 2. Vẽ lại gì, giữ gì (giống Neon)
| Nhóm khung | Robot | Pha Lê | Nhà Cây |
|---|---|---|---|
| `floor_0..3` | Sàn rêu tối `#1C2F24`, cọng rêu, mảnh thép vỡ, ốc rơi, tấm thép nứt | Đá tối `#161B2E`, vụn pha lê mờ, vết nứt, sỏi | Ván gỗ tối `#3A281E`, nẹp thép, mắt gỗ, nắp hầm thép |
| `floor_path` | Tấm thép tối + đèn lime tròn | Lục giác cyan + chấm tím | Ván + vòng đèn cyan |
| `wall_top_0..15` | Khối thép sáng `#B6BFD0`: sống lưng nối theo hướng tường kề, xương sườn ngang, khớp đinh tán, vệt rêu/gỉ | Đá tím nhạt `#8A86CA` + cụm cột pha lê lục giác (nhìn từ trên) tím / cyan, nối sang khối kề | Bục thép chống trượt `#C6CDD9`, lan can tối ở cạnh hở, đèn cyan ở góc |
| `wall_face_0..2` | Thép tối, khe thông gió, đèn lime, rêu/gỉ | Đá tối, mũi pha lê nhú, vết nứt | Dầm gỗ, giá thép, đèn cyan, dây leo |
| `deco_0..5` | Đầu robot vùi đất (chỉ khe kính mờ), bàn tay máy, bó cáp đứt, bánh răng gãy, ăng-ten gãy, đoạn sườn thép | Tháp pha lê nứt, cụm tinh thể, đèn mỏ, hốc đá vỡ, xe goòng, gốc pha lê bị chặt | Tán lá vòng thép, buồng thang máy cyan (tĩnh), thang dây, đèn tín hiệu, kính tiềm vọng, chảo ra-đa |
| Khung tín hiệu (cửa, chìa, rương, cổng, bẫy, công tắc, ô an toàn, máy vùng, tháp làng…) | **Không có trong atlas**, lấy từ `tiles_forest` | **Không có**, lấy từ `tiles_crystal_mine` | **Không có**, lấy từ `tiles_village` |

## 3. Tương phản và ảnh
| Bộ | Vùng | Tương phản tường/sàn (xấu nhất) | Ảnh trong game |
|---|---|---|---|
| 🤖 Robot | Rừng (có đêm) | 3,52:1 | `robot/robot-forest-{667,932}-{day,night}.png` |
| 💎 Pha Lê | Mỏ Pha Lê | 3,23:1 | `crystal/crystal-crystal_mine-{667,932}-day.png` |
| 🏕️ Nhà Cây | Làng | 3,45:1 | `treebase/treebase-village-{667,932}-day.png` |
Ảnh chụp bằng e2e `tests/e2e/map_skin.spec.ts` (ca "Ảnh bộ riêng trong game"), khổ 667×375 và 932×430.

## 4. Lựa chọn và lý do
- Đèn Robot màu lime, không đỏ: đỏ là mắt quái (R3), đèn đỏ trên sàn làm bé lẫn quái.
- Đầu robot chỉ có khe kính mờ, không mắt tròn, không miệng (R4: không mặt cười).
- Nhà Cây không có thùng gỗ và lá rời trên bục: dễ nhầm với vật nhặt "supply" (K-192).
- Pha Lê: vạch tím ở cạnh tường có lõi trắng mờ, vì tím tối một mình không đủ tương phản (bài học Neon).
- Tường sáng hơn sàn ở cả 3 bộ (như Neon), để lớp đêm (tối đều) vẫn giữ tỉ lệ.
- Giả định TẠM: tên tệp `region_skins.mjs` gộp 3 bộ (dùng chung hàm build, gờ tường, mặt tường). Tin cậy: cao.

## Lịch sử
- v1.01 · 2026-12-29 · BUG-090-R1-01 (Helen): bỏ khung tín hiệu khỏi 3 atlas này và 6 atlas Neon (Neon từng chép chìa cũ trước 0.8.4); script kiểm cấm khung tín hiệu; e2e kiểm khung tín hiệu lấy từ Gốc · (Designer) Heather, B-K-251229-305
- v1.00 · 2026-12-29 · Tạo mới: 3 atlas Robot / Pha Lê / Nhà Cây, script kiểm mở rộng, e2e AC-090-3-4, 3-7, 4-4, ảnh trong game · (Designer) Heather, B-K-251229-305
