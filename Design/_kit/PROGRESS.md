# Tiến độ vẽ bảng thiết kế — HOÀN TẤT 2026-10-14 (45/45 bảng hợp lệ, mọi batch [x])

Cập nhật: 2026-10-13. Tổng 43 bảng + Main + art-direction. Phong cách: "cool hero" (xem memory + `_kit/STYLE.md` mục 3).
Quy tắc user: tối đa 2 agent chạy song song; mỗi agent làm từng bảng một, Write ngay khi xong.

## Cách làm tiếp (cho session mới)
1. Mở file này, tìm các batch `[ ]` hoặc `[~]` (đang chạy dở = coi như chưa xong).
1b. Đọc `_kit/DECISIONS.md` — các lựa chọn đã chốt, agent mới phải theo.
2. Kiểm tra nhanh chỉ các file của batch đó: tồn tại? kết thúc bằng `</html>`? không chứa `#2B2A4C` / `#F7A8B8`?
   ```bash
   cd Design && for f in <file...>; do [ -f $f ] && printf '%s end=%s old=%s\n' $f "$(tail -c 8 $f|tr -d '\n')" $(grep -c '#2B2A4C\|#F7A8B8' $f) || echo "$f MISSING"; done
   ```
   File đạt → đánh `[x]`, chỉ giao agent các file còn thiếu/hỏng.
3. Chạy agent (general-purpose, background) với PROMPT MẪU bên dưới, tối đa 2 cùng lúc. Agent xong → cập nhật file này → chạy batch kế.
4. Khi tất cả xong: cập nhật `00-tong-quan/Main.dc.html` (đang còn 1 chỗ `#2B2A4C`, cần liệt kê/link đủ các bảng).

## Trạng thái
Ký hiệu: `[x]` xong (phong cách mới, đã kiểm tra) · `[~]` đang chạy · `[ ]` chưa làm

### Đã xong (26) — KHÔNG cần kiểm tra lại
art-direction, guardian-male, guardian-female, ranger-male, ranger-female, mage-male, mage-female,
map-1-forest, map-2-crystal-mine, map-3-mist-swamp, map-4-gear-citadel,
creeps-1-forest, creeps-2-crystal-mine, creeps-4-gear-citadel, creeps-5-sun-moon-castle,
boss-1-moss-bear, boss-4-mech-knight, consumables-potions, consumables-tools, weapons,
shop, forge, hud, inventory, animation-sheet

### Hàng đợi (đường dẫn tương đối từ `Design/`)
| # | Batch | Brief (`_kit/briefs/`) | File | Trạng thái |
|---|---|---|---|---|
| 1 | Kỹ năng Hộ vệ + Xạ thủ | characters-guardian-ranger.md | 02-nhan-vat/1-ho-ve/guardian-skills.dc.html | [x] |
|   | | | 02-nhan-vat/2-xa-thu/ranger-skills.dc.html | [x] |
| 2 | Kỹ năng Pháp sư + Pet | characters-mage-pet.md | 02-nhan-vat/3-phap-su/mage-skills.dc.html | [x] |
|   | | | 02-nhan-vat/4-pet/pets.dc.html | [x] |
| 3 | Boss 2, 3, 5 | bosses.md | 05-boss/boss-2-cua-pha-le/boss-2-crystal-crab.dc.html | [x] |
|   | | | 05-boss/boss-3-nam-khong-lo/boss-3-giant-mushroom.dc.html | [x] |
|   | | | 05-boss/boss-5-rong-nhat-thuc/boss-5-eclipse-dragon.dc.html | [x] |
| 4 | Bản đồ 0, 5 + quái map 3 | maps.md, creeps.md | 03-ban-do/0-lang-dom-dom/map-0-village.dc.html | [x] |
|   | | | 03-ban-do/5-lau-dai-nhat-nguyet/map-5-sun-moon-castle.dc.html | [x] |
|   | | | 04-quai/map-3-dam-lay-suong/creeps-3-mist-swamp.dc.html | [x] |
| 5 | Nguyên liệu + khung độ hiếm | items.md | 06-vat-pham/2-nguyen-lieu/materials-books.dc.html | [x] |
|   | | | 06-vat-pham/3-do-hiem/rarity-frames.dc.html | [x] |
| 6 | Giáp + bộ trang bị | equipment.md | 07-trang-bi/2-giap/armor-accessories.dc.html | [x] |
|   | | | 07-trang-bi/3-bo-trang-bi/equipment-sets.dc.html | [x] |
| 7 | VẼ LẠI (đang phong cách cũ) | shop-ui.md | 08-cua-hang/npcs.dc.html | [x] |
|   | | | 09-giao-dien/title-class-select.dc.html | [x] |
| 8 | VFX + âm thanh | anim-vfx-audio.md | 10-hoat-anh-hieu-ung/vfx.dc.html | [x] |
|   | | | 11-am-thanh/music.dc.html | [x] |
|   | | | 11-am-thanh/sfx.dc.html | [x] |
| 9 | Tổng quan (làm sau cùng, tự làm hoặc 1 agent) | — | 00-tong-quan/Main.dc.html | [x] |
| 10a | Áp quyết định — đồ & UI (xem DECISIONS.md) | — | 07-trang-bi/1-vu-khi/weapons.dc.html (ô độ hiếm chuẩn rarity-frames, tách gậy/đũa 1 tay vs quyền trượng 2 tay, kiếm & khiên tách, thêm súng 1 tay, nhãn 1 tay/2 tay) | [x] |
|   | | | 06-vat-pham/1-tieu-hao/consumables-tools.dc.html (Cuộn Về Làng → vật phẩm chìa khóa vĩnh viễn + dịch chuyển map/điểm) | [x] |
|   | | | 09-giao-dien/inventory.dc.html, 08-cua-hang/shop.dc.html, 08-cua-hang/forge.dc.html (11 ô, khóa khiên khi 2 tay, biểu tượng hình dạng độ hiếm) | [x] |
|   | | | 09-giao-dien/hud.dc.html (icon kỹ năng B, biểu tượng độ hiếm, Cuộn Về Làng) | [x] |
| 10b | Áp quyết định — nhân vật/map/đóng dấu | — | guardian-*, ranger-* (súng + khiên), mage-* (gậy 1 tay+khiên / quyền trượng 2 tay); pets (3 pet người chơi chọn, Rùa tím); map-0 (Bệ Đồng Hành); đóng dấu ĐÃ CHỐT trên các bảng có option đã chọn | [x] |
| 11a | BỔ SUNG 3 nghề — hoạt ảnh & hiệu ứng | anim-vfx-audio.md | 10-hoat-anh-hieu-ung/animation-sheet.dc.html (dải khung chỉ có Hộ vệ → thêm Xạ thủ: cung/nỏ/pháo 2 tay, súng+khiên; Pháp sư: gậy+khiên, quyền trượng) | [x] |
|   | | | 10-hoat-anh-hieu-ung/vfx.dc.html (thêm "Hiệu ứng theo nghề": đánh thường/vệt vũ khí, hit_spark 3 màu, biến hình theo màu nghề, đỡ khiên) | [x] |
|   | | | 11-am-thanh/sfx.dc.html (thêm hàng âm theo nghề nếu thiếu: biến hình, bước chân, vũ khí) | [x] |
| 11b | BỔ SUNG 3 nghề — trang bị | equipment.md | 07-trang-bi/3-bo-trang-bi/equipment-sets.dc.html (3 bộ × 3 nghề, nhuốm màu nghề) | [x] |
|   | | | 07-trang-bi/2-giap/armor-accessories.dc.html (icon chỉ màu Hộ vệ → biến thể màu 3 nghề; "hiện trên người" thêm Xạ thủ, Pháp sư) | [x] |
| 11c | BỔ SUNG 3 nghề — giao diện | shop-ui.md | 09-giao-dien/hud.dc.html, 09-giao-dien/inventory.dc.html, 08-cua-hang/shop.dc.html, 08-cua-hang/forge.dc.html (chỉ minh họa Hộ vệ → thêm Xạ thủ, Pháp sư) | [x] |
| 12a | Dải khung trên bảng nhân vật (số khung chuẩn bảng Hoạt ảnh) | anim-vfx-audio.md | 02-nhan-vat/1-ho-ve/nam/guardian-male.dc.html, 02-nhan-vat/1-ho-ve/nu/guardian-female.dc.html, 02-nhan-vat/2-xa-thu/nam/ranger-male.dc.html | [x] |
| 12b | | | 02-nhan-vat/2-xa-thu/nu/ranger-female.dc.html, 02-nhan-vat/3-phap-su/nam/mage-male.dc.html, 02-nhan-vat/3-phap-su/nu/mage-female.dc.html | [x] |
| 12c | Dải biến hình 12 khung cho Xạ thủ & Pháp sư trên bảng Hoạt ảnh (Hộ vệ đã có) — chạy SAU 12a/12b (giới hạn 2 agent) | anim-vfx-audio.md | 10-hoat-anh-hieu-ung/animation-sheet.dc.html | [x] |
| 13 | Đồng bộ màu khiên theo nghề trên mọi bảng còn lại (trừ 02-nhan-vat, animation-sheet) | — | 07-*, 08-*, 09-*, 10-hoat-anh-hieu-ung/vfx, 06-vat-pham/3-do-hiem, 00-tong-quan | [x] |
| 13b | Kiểm tra màu khiên trên animation-sheet sau khi 12c xong | — | 10-hoat-anh-hieu-ung/animation-sheet.dc.html | [x] |
| 13c | Khiên Hộ vệ thân #232A45 → #2F6BFF trên mọi bảng; inventory thẻ Nhân vật A đổi vũ khí sang kiếm/búa | — | 02-nhan-vat/1-ho-ve/**, 07-*, 09-*, 08-*, 10-*, 01-*, 06-* | [x] |
| 12d | Vẽ lại dải transform Hộ vệ theo chuẩn mới (lõi sáng k4, lắp giáp chân→mũ, motif lục giác) | — | 10-hoat-anh-hieu-ung/animation-sheet.dc.html | [x] |

## PROMPT MẪU cho agent (thay <...>)
```
Bạn vẽ bảng thiết kế cho game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

Đọc brief của nhóm: Design/_kit/briefs/<brief>.md (đọc cả mục PHONG CÁCH ĐÃ CHỐT cuối file — nó ghi đè brief gốc), rồi các file "ĐỌC TRƯỚC" trong đó (STYLE.md, art-direction.dc.html, phần liên quan của Input).

Bảng cùng nhóm đã vẽ xong theo phong cách mới — mở để giữ nhất quán (chỉ đọc, KHÔNG sửa): <các file liên quan đã xong>.

PHẠM VI CỦA BẠN — chỉ các bảng sau, làm lần lượt từng bảng:
<danh sách file>
<ghi chú riêng nếu có; với batch 7: file hiện có là phong cách CŨ — viết lại toàn bộ>
Đọc Design/_kit/DECISIONS.md — các lựa chọn đã chốt (icon kỹ năng B, 3 pet người chơi tự chọn, option boss/map…), theo đúng.

Cách làm: xong bảng nào Write ngay bảng đó. Kiểm tra bằng node: data-props parse được, id SVG không trùng, không còn #2B2A4C / #F7A8B8, file kết thúc bằng </html>. Không tạo agent con. Không publish, không Artifact tool.

Trả về ngắn gọn theo mục "KẾT QUẢ TRẢ VỀ" của brief.
```
Ghi chú riêng đã dùng: batch 1–2 — icon kỹ năng dùng chung hệ option A huy hiệu / B đá quý lục giác / C thẻ bài. Pet: bạn đồng hành robot/sinh vật năng lượng, không dễ thương.

## Nhật ký
- 2026-10-13: session 8f62… & 7f54… hết hạn mức giữa chừng. Session 3fc87d57 kiểm kê: 26 xong, 2 phong cách cũ, 15 thiếu. Bắt đầu batch 1 + 2.
- Batch 1 xong (guardian-skills, ranger-skills 1600×4500; đề xuất icon option B Lõi Lục Giác — chờ user chọn A/B/C chung cho 3 nghề). Bắt đầu batch 3.
- (Đã thay bằng DECISIONS.md ngày 2026-10-14) Quyết định chờ trước đó: icon kỹ năng, tên nhập môn, số cân bằng.
- Batch 2 xong (mage-skills 1600×4450, pets 1600×2760; pet đề xuất B Cáo Máy Đèn Lồng; tên tạm: Tia Lửa, Cầu Sáng, 3 nội tại — chờ duyệt). Bắt đầu batch 4.
- Batch 3 xong (boss 2/3/5, đều đề xuất option A; ngưỡng HP & thông số phòng boss [chờ cân bằng]). Bắt đầu batch 5.
- 2026-10-14: Batch 4 xong (creeps-3, map-0, map-5; đều đề xuất A; ý tưởng mới chờ chốt: tháp làng 5 đoạn năng lượng, làng không có ngày/đêm, đĩa nhật/nguyệt ở map 5, màu cổng vùng). Bắt đầu batch 6.
- 2026-10-14: User chốt: áp dụng mọi đề xuất của agent; riêng Pet làm cả 3 cho người chơi chọn. Ghi ở `_kit/DECISIONS.md`. Thêm batch 10. Batch 7 (title-class-select) thêm bước chọn pet.
- Batch 5 xong (materials-books 1600×4150, rarity-frames 1600×4450; chốt A/A, ghi DECISIONS). Bắt đầu batch 7.
- 2026-10-14: User xác nhận: Giày slot 10, Khiên slot riêng, gậy/đũa 1 tay vs quyền trượng 2 tay, Cuộn Về Làng vĩnh viễn + dịch chuyển giữa map/điểm dịch chuyển. Ghi DECISIONS, gửi cho agent batch 6, thêm vào batch 10.
- 2026-10-14: User thêm: Súng = loại vũ khí thêm của Xạ thủ, 1 tay, đi được với khiên. Ghi DECISIONS, gửi batch 6 & 7, thêm vào batch 10.
- Batch 7 xong (npcs 1600×4950, title-class-select 1600×5700 có chọn pet; chốt A/A). Bắt đầu batch 8. Lưu ý: agent dùng chung scratchpad — bảo mỗi agent dùng thư mục con riêng.
- Batch 6 xong (armor-accessories 1600×4250, equipment-sets 1600×4900; 11 ô; ghi DECISIONS). Batch 10 tách 10a/10b. Bắt đầu 10a (song song với batch 8). Batch 9 (Main) làm sau cùng.
- 2026-10-14 01:30: Hết hạn mức giữa batch 8 & 10a. Còn lại: vfx xong (1600×5450, hợp lệ); music, sfx chưa có; weapons sửa dở; 5 file 10a còn lại chưa động. Chạy lại batch 8 (music, sfx) + 10a.
- Batch 10a xong (weapons đã đủ; Cuộn Về Làng sửa ở consumables-potions 1600×3100; tools 2680; inventory 4520; shop 3600; forge 3960; hud 3900; phím T cho dịch chuyển). Bắt đầu 10b.
- Batch 8 xong (music 1600×5300, sfx 1600×4700 tương tác; chốt A/A). Batch 10b đang chạy. Bắt đầu batch 9 (Main).
- Batch 9 xong (Claude tự sửa Main: v1.0, mô tả các nhóm theo quyết định, mục "Đã chốt ngoài option", viền #14122B, 1600×1640). Chỉ còn batch 10b đang chạy.
- 2026-10-14: Batch 10b xong (pets 3020, map-0 2980, 6 bảng nhân vật thêm quy tắc tay, 3 bảng kỹ năng chốt, đóng dấu ĐÃ CHỐT). Kiểm tra cuối: 45 bảng, 0 lỗi. HẾT HÀNG ĐỢI.
- Việc có thể làm tiếp (chưa ai yêu cầu): xem trực quan trên canvas (chưa ai nhìn bảng render đầy đủ); chốt giọng đọc; số liệu cân bằng; đưa thiết kế vào code Phaser (src/).
- 2026-10-14: User yêu cầu: hiệu ứng, bộ trang bị, nội dung khác thiếu thiết kế cho các nghề còn lại → bổ sung. Kiểm kê: animation-sheet (chỉ Hộ vệ), vfx, equipment-sets, armor-accessories (icon màu Hộ vệ), hud/inventory/shop/forge (chỉ Hộ vệ). Thêm batch 11a/11b/11c. Chạy 11a + 11b.
- Batch 11b xong (equipment-sets 1600×8800, armor-accessories 1600×6200; lựa chọn tự quyết ghi DECISIONS). Bắt đầu 11c.
- Batch 11a xong (animation-sheet 1600×8600, vfx 9200, sfx 5400; lựa chọn tự quyết ghi DECISIONS). Chỉ còn 11c đang chạy.
- Batch 11c xong (hud 6150, inventory 6670, shop 5200, forge 5710). Claude sửa tóc chân dung nữ Xạ thủ/Pháp sư trên HUD cho khớp option A. HẾT HÀNG ĐỢI batch 11.
- 2026-10-14: User chốt số khung theo bảng Hoạt ảnh. Đã sửa: 6 bảng nhân vật (idle/hurt/rescued/level-up), title-class-select (idle), weapons (cung 14 fps; gậy attack_orb vs quyền trượng attack_scepter), animation-sheet (dải mẫu ghi rút gọn, bộ clip tối thiểu, bước chân khung 1 & 5), sfx (bước chân theo nghề).
- 2026-10-14: Vẽ lại dải mẫu Hộ vệ trên animation-sheet: run 8 khung (thêm 2 khung bật lên 4 & 8), attack 6 khung · 14 fps (thêm khung thu đòn 5). Các dải idle 4 / hurt 2 / rescued 6 / level-up 8 / transform 12 đã đúng sẵn.
- 2026-10-14: User yêu cầu thêm dải khung hình vẽ cho 6 bảng nhân vật (option A của từng bảng). Batch 12a + 12b chạy song song.
- 2026-10-14: User thêm: dải biến hình 12 khung cho từng nghề → gửi bổ sung cho agent 12a/12b (thêm transform trên 6 bảng nhân vật); thêm 12c cho bảng Hoạt ảnh.
- Batch 12a xong (guardian-male 4820, guardian-female 4740, ranger-male 5000; đủ 8 dải gồm transform). Bắt đầu 12c song song với 12b.
- Batch 12b xong (ranger-female 5030, mage-male 4850, mage-female 4740). User xác nhận khiên Xạ thủ tô màu nghề → Claude đổi khiên cyan cũ sang xanh lá/cam trên ranger-male, ranger-female (hình quy tắc tay + icon) và sơ đồ súng ở ranger-skills. Còn 12c đang chạy.
- 2026-10-14: Đồng bộ icon khiên trên mage-male/mage-female sang tím/vàng (theo dải khung). Không còn hình khiên cyan nào trên bảng Pháp sư.
- 2026-10-14: User yêu cầu đồng bộ màu khiên trên các bảng còn lại → batch 13 (agent rà), 13b animation-sheet sau 12c.
- Batch 12c xong (animation-sheet 9040; transform Xạ thủ nam + Pháp sư nữ). 13b: Claude đổi 3 khiên anc-shield-c/o/y sang thân màu nghề + neon (trước: thân xám). Lưu ý: dải transform Hộ vệ cũ chưa có nhãn/viền "lõi sáng" khung 4. Còn batch 13 đang chạy.
- Batch 13 xong: đổi khiên theo nghề ở armor-accessories, equipment-sets, inventory, shop, vfx (vxc-shield-c/o/y). Mở: thân khiên Hộ vệ trên bảng nhân vật là #232A45 (tối) vs #2F6BFF nơi khác; mockup inventory thẻ Nhân vật A (vũ khí Pháp sư, giáp màu Hộ vệ).
- 2026-10-14: User chốt mọi khiên thân màu nghề + inventory A đổi sang kiếm/búa → batch 13c.
- 2026-10-14: User yêu cầu vẽ lại transform Hộ vệ → 12d (song song 13c; đã báo 13c không đụng animation-sheet).
- Batch 12d xong: transform Hộ vệ vẽ lại 3/4 ngang, khớp Xạ thủ/Pháp sư (an-head-off đến k10, kính sáng k11). Còn 13c đang chạy.
- Batch 13c xong: khiên Hộ vệ #232A45 → #2F6BFF trên 12 file (guardian-*, guardian-skills, armor, equipment-sets, hud, title, npcs, shop, vfx, art-direction); inventory A đổi Kiếm Bình Minh / Búa Piston. Mở: khiên nhỏ phương án B (không chốt) bộ Vệ Binh giữ màu bộ. HẾT HÀNG ĐỢI.
- 2026-10-14: Đổi khiên nhỏ phương án B bộ Vệ Binh (equipment-sets) sang màu Hộ vệ #2F6BFF/#1E4BC2/#2DE2FF theo user.
- 2026-10-14: Tạo Design/index.html — trình xem tất cả 45 bảng (danh sách theo nhóm, tìm kiếm, ←/→, vừa khung/100%, lưới tổng, link #đường-dẫn). Danh sách nhúng tĩnh: thêm/bớt bảng thì tạo lại index.
- 2026-10-14: Thêm Design/11-am-thanh/support.js — runtime tối thiểu (DCLogic, {{ }}, sc-for, onClick) để bảng sfx nghe thử được khi mở trực tiếp; tự tắt nếu có runtime Claude Design. build-canvas chỉ copy .dc.html nên không ảnh hưởng canvas.
- 2026-10-14: index.html tự cập nhật: script `_kit/build-index.mjs` (mẫu `_kit/index.template.html`) + hook Claude Code trong `.claude/settings.json` (PostToolUse Write/Edit file Design/**/*.dc.html, và Stop/SubagentStop để bắt cả bảng do agent ghi bằng Bash). Chạy tay: `node Design/_kit/build-index.mjs`. Thư mục nhóm mới: thêm tên hiển thị vào GROUP_NAMES trong script.
