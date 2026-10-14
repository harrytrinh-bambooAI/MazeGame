# Brief nhóm: maps

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG, bảng màu từng vùng. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: copy khung root, header, thẻ option (thẻ đề xuất viền #FFC857 + badge), dải spec 3 cột Hoạt ảnh / VFX / Âm thanh, cách vẽ SVG (hướng A).
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 2, 7, 8, 9, 11.2 (các cơ chế nhiệm vụ trong maze), 15.1, 16.2, 19 (ngôi làng hồi sinh).

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu. Id trong SVG duy nhất trong file.

VIỆC CẦN LÀM — 6 bảng bản đồ:

1. Design/03-ban-do/0-lang-dom-dom/map-0-village.dc.html — title "Làng Đom Đóm · Điểm an toàn"
2. Design/03-ban-do/1-rung-dom-dom/map-1-forest.dc.html — title "Map 1 · Rừng Đom Đóm"
3. Design/03-ban-do/2-mo-pha-le/map-2-crystal-mine.dc.html — title "Map 2 · Mỏ Pha Lê"
4. Design/03-ban-do/3-dam-lay-suong/map-3-mist-swamp.dc.html — title "Map 3 · Đầm Lầy Sương"
5. Design/03-ban-do/4-thanh-co-banh-rang/map-4-gear-citadel.dc.html — title "Map 4 · Thành Cổ Bánh Răng"
6. Design/03-ban-do/5-lau-dai-nhat-nguyet/map-5-sun-moon-castle.dc.html — title "Map 5 · Lâu Đài Nhật Nguyệt"

Header mỗi map vùng: cấp quái, quy mô maze tham chiếu, cơ chế, boss (đúng bảng 7.1 tài liệu).

Mỗi bảng map vùng:
- Hàng option: 3 hướng thể hiện vùng khác nhau thật sự (khác không khí/bố cục/địa danh), mỗi thẻ có một minh họa SVG nhìn từ trên xuống một đoạn mê cung (lưới ô, tường, sàn, đạo cụ, địa danh dễ nhận biết, nhân vật chibi nhỏ để thấy tỉ lệ). Ví dụ Rừng: A Rừng hàng rào cây bụi, B Rừng rễ cây khổng lồ, C Vườn nấm phát sáng.
- Hàng "Bộ ô gạch & đạo cụ" (theo option đề xuất): các ô nhỏ có chú thích: sàn, tường, cửa khóa + chìa khóa, công tắc, bẫy (có dấu hiệu báo trước), rương, điểm an toàn (vòng bảo vệ), lối thoát/cổng, cộng 2–3 đạo cụ cơ chế riêng của vùng (Mỏ: xe mỏ, đường ray, cửa pha lê; Đầm: nền chậm, cầu cần sửa, sương; Thành Cổ: tường đổi chỗ, phòng xoay, bẫy chu kỳ; Lâu Đài: gương dẫn ánh sáng, đường nhiều lớp…).
- Hàng "Ngày ↔ Đêm": cùng một ô cảnh vẽ 2 lần — ban ngày tầm nhìn 8–10 ô; ban đêm phủ tối và vùng sáng tối thiểu 4–5 ô quanh nhân vật, đèn trụ/đèn lồng tạo vùng sáng.
- Dải spec: Hoạt ảnh môi trường (lá bay, nước chảy, pha lê lấp lánh, bánh răng quay — số khung/fps), VFX (sương, hạt bụi sáng, chuyển ngày/đêm 30–60 giây), Âm thanh (nhạc nền ngày/đêm: nhạc cụ, nhịp BPM gợi ý, tâm trạng; âm thanh môi trường).

Bảng Làng (1): làng là hub an toàn: cửa hàng (quầy cố định + quầy ngẫu nhiên), xưởng rèn (bị hỏng, mở sau nhiệm vụ "Ánh Lửa Trong Xưởng"), Đèn Trụ trung tâm, bảng nhiệm vụ, nhà cư dân được cứu trở về (làng hồi sinh dần), cổng ra các vùng. 3 option bố cục làng (ví dụ A Làng quanh Đèn Trụ hình tròn, B Làng trên cây, C Làng bên hồ có cầu). Thêm hàng "Làng hồi sinh" 3 giai đoạn nhỏ (đầu game ít nhà sáng → sau vùng 3 → sau vùng 5). Spec: nhạc làng ấm áp, âm thanh cư dân, hiệu ứng Đèn Trụ sáng lại.

Root rộng 1600px; chiều cao tự ước lượng đủ (bảng map có thể cao 1800–2200px), khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn, có BẢNG MÀU VÙNG MỚI) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong (vẽ lại SVG):
- Bản đồ: tương phản cao, góc cạnh, pha trộn thiên nhiên với tàn tích công nghệ cổ (rừng có trụ máy phủ rêu, mỏ có máy khoan khổng lồ, đầm có ống dẫn và đèn tín hiệu, thành cổ là nhà máy bánh răng, lâu đài là pháo đài năng lượng nhật nguyệt). Làng = căn cứ của Đội Thám Hiểm Ánh Sáng (trạm sạc, xưởng mech, tháp Đèn Trụ năng lượng), vẫn ấm áp nhưng ngầu.
- Viền #14122B dày, cel-shading cứng, đèn neon (cyan #2DE2FF, cam #FF7A1A), vết nứt tím phát sáng của Bóng Tối (#8A2BE2).
- Nhân vật nhỏ trong cảnh: chibi anh hùng 3–3,5 đầu, giáp, visor, có Lõi Ánh Sáng phát sáng ở ngực. Đêm: phủ #0B0E24 .6, vùng sáng phát từ Lõi Ánh Sáng.
- Chỉ lấy cảm hứng, không mô phỏng thiết kế có bản quyền. Không kinh dị, không máu me.
- Âm thanh: nhạc điện tử/orchestral hành động, ambience có tiếng máy, tiếng năng lượng.
Phần định dạng file và bàn giao giữ nguyên.
