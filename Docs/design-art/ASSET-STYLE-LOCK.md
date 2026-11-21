# Asset gốc cho game — style thống nhất (chốt 2026-11-16)

Quy tắc: **mọi asset trong game là thiết kế gốc**, không cắt từ truyện tranh, ảnh concept hay ảnh chụp game. Truyện, bảng concept và style explore chỉ để *tham khảo* hướng nhìn.

## 0. Nguồn chuẩn (cập nhật 2026-11-16, theo chủ dự án)
- **Nhân vật, NPC, boss, quái, icon chiêu = thiết kế đang dùng trong game** (`art/src/*.mjs` → `art/_preview/*.png`, bảng `Design/02-nhan-vat`, `Design/05-boss`). Mọi tranh mới phải vẽ *đúng* các thiết kế này, chỉ nâng độ chi tiết/ánh sáng.
- Truyện tranh (`Design/Comic`) **chỉ tham khảo** không khí, màu đêm, cách kể; không lấy tạo hình nhân vật từ truyện.
- Icon chiêu: dùng bộ **`icons_skills` (15 icon lục giác) đã có** trong atlas; bộ icon AI ở `Design/Icons/ai-pilot` chỉ là so sánh, không đưa vào game.

## 1. Style chung (dán vào mọi prompt / brief cho hoạ sĩ)
- **Vector viền đậm, cel-shading phẳng 2–3 tông**, viền mực **tối dày `#14122B`**, hình khối góc cạnh, robot-hero (đúng Hướng A `art-direction`). *Không* anime sơn, không tả thực.
- Năng lượng neon: cyan `#2DE2FF` · cam `#FF7A1A` · vàng lõi `#FFD23F` · lime `#9BFF3C` · tím Bóng Tối `#A64DFF`/`#8A2BE2`.
- Bảng màu nền: đêm navy–teal, rêu lime, đốm đom đóm vàng, đèn lồng ấm (học từ truyện, không copy hình).
- Trẻ em tỉ lệ ~3,8 đầu, mặt tròn mềm; quái = máy rừng bị nhiễm (vết nứt tím, mắt cam-đỏ), **không máu, không doạ**.
- Không chữ trong ảnh. Nền đơn sắc navy để tách nền.

## 2. Mô tả cố định nhân vật (từ `Design/Comic/STYLE-LOCK.md`, dạng Hero Mode)
- **SỮA** (Hộ vệ, 7t): tóc nâu đen dựng, mắt xanh dương; giáp xanh đại dương–trắng–cyan viền vàng, Lõi lục giác cyan ở ngực, visor; khiên pha lê lục giác.
- **BƠ** (Xạ thủ, 8t): tóc nâu hạt dẻ rối + băng đô lá, mắt xanh lá, nháy mắt; giáp xanh lục–đen, vạch sáng cam/lime, kính HUD, Lõi ở găng; cung cơ khí.
- **KEM** (Pháp sư, 5t): tóc bạc xoăn, mắt tím; giáp tím–bạc–vàng, áo choàng chòm sao, mũ phù thủy gắn visor đá; Lõi tím; gậy vàng cầu phép.

## 3. Quyết định
| # | Quyết định | Lý do |
|---|---|---|
| 1 | Style asset = **06 Neon + cel-shading** (không dùng 07 màu nước, 08 3D cho asset chính; hai bản đó giữ làm so sánh) | Khớp Hướng A đã chốt, HUD neon đã dựng, icon bộ 1 đã duyệt |
| 2 | **Gấu Rêu = cỗ máy gấu hộ vệ bị nhiễm** (bảng boss, option A xe tăng rêu); kết thúc trận là **thanh tẩy** → trở lại hiền lành | Vừa đúng cơ chế boss trong game, vừa khớp truyện (gấu không xấu, được giải cứu) |
| 3 | Icon chiêu dùng ảnh tranh sơn 512 px (raster), HUD/nút/khung là vector | Icon cần chi tiết; khung cần sắc ở mọi cỡ |
| 4 | Ảnh AI (Figma `generate_image`) là **bản nháp hướng**; hoạ sĩ chỉnh lại để đồng bộ nét trước khi vào atlas | AI lệch nét giữa các ảnh |

## 4. Asset gốc đã có (`Design/Assets/`, `Design/Icons/ai-pilot/`)
- `heroes/`: trio-sheet + `sua|bo|kem-portrait.png`
- `npc/bac-lam.png`
- `backgrounds/forest-arena.png` (+ `-hud` cắt 812×375)
- `monsters/`: sheet + `moss_wolf`, `leaf_beetle`, `leaf_pangolin`
- `boss/`: sheet + `moss-bear-phase1` (4 chân), `moss-bear-phase2` (2 chân, lộ lõi), `*-cut.png` (đã tách nền), `moss-bear-purified-victory.png` (màn thắng)
- `sprites/`: `sua|bo|kem-topdown.png` — 3 bé nhìn từ camera game, đang ra chiêu, đã tách nền
- `story/quest-page-01.png` — trang truyện gốc 3 khung (trạm → vào rừng → bóng Gấu Rêu), không chữ
- `monsters/*-cut.png` — quái đã tách nền
- `Icons/ai-pilot/skills/` 6 icon chiêu neon (+ `skills_watercolor`, `skills_3d` để so sánh); `vfx-sheet.png` 6 hiệu ứng
- Figma `MazeGame`: trang Skill Icons · HUD Kit · v2 Icon & HUD · Screens · Flow (13 bước)

## 4b. Target render v2 (theo thiết kế trong game) — `Design/Assets/target-render-v2/`
- `01…04` bốn khoảnh khắc chơi (mê cung + sói, Tên Xuyên Lá xuyên hàng, boss GĐ1 húc, boss GĐ2 pháo) vẽ đúng Hộ vệ A / Xạ thủ A / Pháp sư A, Gấu Rêu xe tăng, Sói thép; phong cách vector cel-shading phẳng.
- `sua|bo|kem-portrait.png`, `npc-bac-lam.png` (theo `npc_hai`). Bản v1 (anime sơn) giữ ở `target-render/` để so sánh, **không dùng**.
- Figma: trang "Màn chơi thật", "Screens", "Flow" đã thay sang v2.

## 5. Còn thiếu
- Trang truyện trong game (bước 3) — cần vẽ khung truyện gốc theo style trên.
- Tranh thanh tẩy / chiến thắng (gấu hiền sau trận).
- 12 icon chiêu còn lại; hiệu ứng từng chiêu dạng chuỗi khung; nền 4 vùng còn lại; sprite quái/boss dạng top-down để vào game (ảnh hiện là concept 3/4).
