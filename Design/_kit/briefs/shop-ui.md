# Brief nhóm: shop-ui

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG, màu độ hiếm. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu: khung root, header, thẻ option, dải spec, cách vẽ SVG chibi (hướng A), bảng màu và chữ trong game (Baloo 2 + Be Vietnam Pro).
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 3.1, 9, 13.3, 14, 15, 16, 18 (toàn bộ), 11.1.

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu, nội dung giao diện dùng đúng câu mẫu mục 18.2. Id trong SVG duy nhất trong file. Không emoji.

CÁCH TRÌNH BÀY BẢNG GIAO DIỆN: vì là màn hình game, mỗi option là một HÀNG: bên trái mockup màn hình game 16:9 (khoảng 960×540, vẽ bằng HTML div + SVG nhỏ, không ảnh), bên phải tên option, 3–4 gạch đầu dòng, "Đánh đổi:". Thẻ đề xuất viền #FFC857 + badge. Mockup phải thể hiện điều khiển bằng bàn phím (ô đang chọn có viền focus rõ, gợi ý phím: phím hướng · Enter chọn · Esc trở về) theo mục 3.1. Chữ trong mockup ≥14px. Các nút trong mockup dùng thẻ <button> thật.

VIỆC CẦN LÀM — 6 bảng:

1. Design/08-cua-hang/shop.dc.html — title "Cửa hàng"
   3 option bố cục. Nội dung: quầy cố định (Bình hồi phục, Bình năng lượng…, giá rõ), quầy ngẫu nhiên 8 ô (độ hiếm có chữ + màu), kệ ghim tối đa 3 món tách riêng, dòng "Bạn có 1.800 / 3.000 vàng — còn thiếu 1.200 vàng", so sánh với đồ đang mặc, đánh dấu món dùng được ngay/chưa đủ cấp. Không đồng hồ đếm ngược, không nút "làm mới" thúc ép. Hàng phụ: NPC thương nhân (chibi) + hoạt ảnh/âm thanh khi mua, khi thiếu vàng (nhẹ nhàng, không âm báo lỗi gắt).
2. Design/08-cua-hang/forge.dc.html — title "Xưởng chế tạo"
   2–3 option bố cục. Nội dung: danh sách công thức đã mở/chưa mở (kèm nhiệm vụ mở khóa), nguyên liệu có/cần ("Còn thiếu 1 Lõi Pha Lê. Bạn có thể đánh Cua Pha Lê hoặc đổi 4 Huy hiệu Mỏ tại xưởng."), phí vàng, xem trước kết quả đầy đủ, chọn biến thể Tấn công/Chống chịu/Năng lượng, phân biệt "đủ điều kiện chế tạo" vs "đủ cấp trang bị", nút đổi huy hiệu 4→1, thành công 100%. Hàng phụ: NPC thợ rèn + lò rèn hỏng → được khôi phục (nhiệm vụ "Ánh Lửa Trong Xưởng"); hoạt ảnh rèn (búa gõ 3 nhịp, tia lửa sao), SFX.
3. Design/08-cua-hang/npcs.dc.html — title "NPC làng"
   NPC: Thương nhân, Thợ rèn, Trưởng làng (giao nhiệm vụ chính), Cư dân được cứu (2–3 người). 2–3 option phong cách cư dân (ví dụ A Người tí hon đội mũ đèn, B Động vật nhân hóa, C Người làng áo truyền thống Việt cách điệu). Mỗi thẻ vẽ đủ các NPC. Spec: hoạt ảnh idle/vẫy tay/nói chuyện, bong bóng thoại, giọng đọc tiếng Việt.
4. Design/09-giao-dien/hud.dc.html — title "Giao diện khi chơi (HUD)"
   3 option. Nội dung theo 18.1: HP, mana, nhiệm vụ đang theo dõi ("Tìm chìa khóa hình lá — 0/1 · Chìa khóa ở gần hồ nước. · Nhấn E để mở rương."), ô kỹ năng J/K/L/Space (khóa thì ẩn/mờ), phím H bình hồi phục, bản đồ nhỏ, biểu tượng ngày/đêm + báo sắp tối, thông báo gộp nhặt đồ (góc, không che chiến đấu), cấp/EXP. Mockup ban ngày cho option đề xuất có thêm 1 bản đêm nhỏ. Dải spec: hoạt ảnh UI (thanh HP trừ mượt, nhấp nháy khi thấp), âm thanh UI.
5. Design/09-giao-dien/inventory.dc.html — title "Balo & Tự bán"
   2 option bố cục balo: các nhóm Trang bị; Vật phẩm dùng; Sách kỹ năng; Nguyên liệu; Nhiệm vụ; Pet; Đã khóa/Ưa thích; Lịch sử bán; vàng hiển thị riêng; bộ lọc; tìm kiếm tiếng Việt; khóa đồ; so sánh ("Áo mới: +18 HP, +3 phòng thủ. Lưu ý: thay áo sẽ mất hiệu ứng 4 món Tinh Tú."). Hàng phụ: hộp thoại bật Tự bán lần đầu (câu giải thích mục 14.3), màn "Xem trước áp dụng cho balo hiện tại", tab mua lại. Không hiển thị "balo đầy" ở đâu cả.
6. Design/09-giao-dien/title-class-select.dc.html — title "Màn hình chính & Chọn nghề"
   3 option cho màn chọn nghề (3 nghề × nam/nữ; so sánh ưu điểm/giới hạn bằng hình và chữ ngắn dễ hiểu với trẻ, không bắt tính chỉ số) + 1 mockup màn tiêu đề (Chơi tiếp, Chơi mới, Cài đặt; phụ huynh: nhắc nghỉ). Spec: hoạt ảnh chọn nghề (nhân vật vẫy tay, đèn chiếu), nhạc tiêu đề.

Root rộng 1600px; chiều cao tự ước lượng đủ (bảng giao diện có thể cao 2000–2600px), khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn, có màu độ hiếm mới) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong:
- Giao diện kiểu HUD công nghệ của đội anh hùng: khung góc vát, viền neon cyan #2DE2FF / cam #FF7A1A, nền kính tối trong suốt, đường quét, biểu tượng lục giác (Lõi Ánh Sáng). Vẫn dễ đọc với trẻ lớp 1: chữ to, tương phản cao, ít chữ.
- Cửa hàng = trạm tiếp tế/kho vũ khí; Xưởng chế tạo = xưởng mech có cánh tay robot, lò năng lượng; NPC = thành viên căn cứ Đội Thám Hiểm Ánh Sáng (chỉ huy, kỹ sư, thợ rèn mech, robot trợ lý…), chibi anh hùng 3–3,5 đầu, ngầu, không dễ thương kiểu thú bông.
- Màn chọn nghề: kiểu chọn anh hùng — tư thế hành động, đèn chiếu, hiệu ứng biến hình khi chọn.
- Viền #14122B dày, cel-shading cứng cho nhân vật. Màu độ hiếm mới: Thường #C9D1DE, Tốt #2DE2FF, Hiếm #B266FF, Huyền thoại #FF9F1A, Thần thoại #F2FBFF viền #9FF3FF.
- Âm thanh UI: tiếng điện tử, servo, xác nhận kiểu hệ thống công nghệ (nhẹ, không gắt).
- Chỉ lấy cảm hứng, không mô phỏng giao diện/nhân vật có bản quyền.
Phần định dạng file và bàn giao giữ nguyên.
