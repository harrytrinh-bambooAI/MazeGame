# Brief nhóm: items

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG, màu độ hiếm. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: copy khung root, header, thẻ option, dải spec 3 cột, cách vẽ SVG (hướng A: viền #2B2A4C đậm, 2 tông, highlight).
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 6.3, 12.3, 13, 14.2, 16.4.

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu. Id trong SVG duy nhất trong file. Icon vật phẩm vẽ trong ô vuông ~96–140px, nét rõ khi thu nhỏ còn 48px.

VIỆC CẦN LÀM — 4 bảng vật phẩm:

1. Design/06-vat-pham/1-tieu-hao/consumables-potions.dc.html — title "Vật phẩm tiêu hao · Bình & Cuộn"
   Vật phẩm: Bình hồi phục (HP, phím H), Bình năng lượng (Mana), Cuộn về làng (người dùng gọi "tower/town scroll": dịch chuyển về điểm an toàn gần nhất — bổ sung ngoài tài liệu, ghi chú cần xác nhận). Option ở cấp bảng: 3 phong cách họ vật phẩm khác nhau thật sự (ví dụ A Bình thủy tinh tròn, B Quả mọng & lá phép, C Lọ đom đóm đóng nắp). Mỗi thẻ option vẽ đủ 3 vật phẩm theo phong cách đó + có thể 2 cỡ (nhỏ/lớn) cho bình. Hàng phụ: khoảnh khắc sử dụng (mini minh họa nhân vật chibi + hiệu ứng hồi HP, hồi mana, dịch chuyển về làng có 1,5–2 giây kênh phép, bị đánh thì hủy?) — ghi "[cần quyết định]" cho quy tắc hủy. Dải spec: Hoạt ảnh dùng, VFX, SFX.
2. Design/06-vat-pham/1-tieu-hao/consumables-tools.dc.html — title "Vật phẩm tiêu hao · Đồ hỗ trợ"
   Vật phẩm theo tài liệu 13.4: Đèn lồng (tăng tầm nhìn), Giày gió (tăng tốc trong giới hạn), Khiên bong bóng (hấp thụ sát thương), La bàn đom đóm (gợi ý hướng mục tiêu), Bùa ổn định (tạm ngừng một cơ chế tường động). Option: 2 phong cách icon (A và B, cùng hệ chữ cái với bảng Bình & Cuộn nếu hợp lý). Mỗi vật phẩm: icon A, icon B, 1 dòng công dụng, mini hiệu ứng khi dùng (VFX nhìn từ trên xuống), SFX. Ghi chú: hiệu ứng trùng thì gia hạn/thay thế, không cộng dồn vô hạn.
3. Design/06-vat-pham/2-nguyen-lieu/materials-books.dc.html — title "Nguyên liệu, Huy hiệu & Sách"
   Nguyên liệu boss theo bảng 16.4: 5 vùng × (Mảnh cơ bản, Lõi hiếm, Huy hiệu): Mảnh Rêu Sáng/Lõi Rừng/Huy hiệu Rừng; Mảnh Pha Lê/Lõi Pha Lê/Huy hiệu Mỏ; Mảnh Sương/Lõi Đầm Lầy/Huy hiệu Đầm Lầy; Mảnh Cơ Khí/Lõi Bánh Răng/Huy hiệu Thành Cổ; Mảnh Nhật Nguyệt/Lõi Nhật Nguyệt/Huy hiệu Nhật Nguyệt. Cộng Sách kỹ năng, Trang sách, Công thức chế tạo, Chìa khóa nhiệm vụ (vật phẩm nhiệm vụ). Option: 2–3 cách thể hiện họ nguyên liệu (ví dụ A Mảnh tinh thể theo màu vùng, B Mảnh ghép hình biểu tượng vùng). Lưới 5×3 theo option đề xuất. Hiện quy tắc "4 Huy hiệu đổi 1 Lõi" bằng sơ đồ nhỏ. Dải spec: hiệu ứng nhận nguyên liệu (bay vào túi, số đếm +2), SFX.
4. Design/06-vat-pham/3-do-hiem/rarity-frames.dc.html — title "Khung độ hiếm & Đồ rơi"
   5 độ hiếm: Thường, Tốt, Hiếm, Huyền thoại, Thần thoại (màu trong STYLE.md, luôn có chữ + biểu tượng hình dạng khác nhau để không chỉ dựa vào màu — yêu cầu UI-01). Option: 3 kiểu khung ô vật phẩm (ví dụ A Viền bo tròn + dải tên, B Khung lục giác đá quý, C Thẻ có góc trang trí theo bậc). Mỗi thẻ option vẽ đủ 5 khung với cùng một thanh kiếm bên trong. Hàng phụ: hiệu ứng đồ rơi trên đất theo độ hiếm (cột sáng cao dần, Thần thoại có lấp lánh bạch kim) và luồng bay về nhân vật; thông báo gộp "Đã nhặt 8 món · Giữ 6 · Tự bán 2 · +24 vàng". Dải spec.

Root rộng 1600px; chiều cao tự ước lượng đủ, khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn, có MÀU ĐỘ HIẾM MỚI) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong (vẽ lại SVG):
- Vật phẩm mang chất công nghệ năng lượng: bình = ống/lọ năng lượng có vỏ kim loại và lõi phát sáng (HP cam/đỏ, Mana cyan), Cuộn về làng = thẻ/chip dịch chuyển hoặc cuộn ánh sáng có khung kim loại; đồ hỗ trợ = thiết bị (đèn pha, giày tăng tốc phản lực, máy tạo khiên, radar la bàn, thiết bị ổn định). Các option phải khác nhau thật sự (ví dụ A Thiết bị công nghệ, B Pha lê năng lượng, C Cổ vật ánh sáng).
- Nguyên liệu boss: mảnh giáp, lõi năng lượng, huy hiệu dạng chip/huân chương kim loại.
- Viền #14122B dày, cel-shading cứng, highlight kim loại, glow neon. Khung độ hiếm góc cạnh, kiểu game hành động.
- Màu độ hiếm mới: Thường #C9D1DE, Tốt #2DE2FF, Hiếm #B266FF, Huyền thoại #FF9F1A, Thần thoại #F2FBFF viền #9FF3FF (luôn có chữ nhãn).
- Âm thanh: tiếng nạp năng lượng, tiếng kim loại, tiếng điện tử.
Phần định dạng file và bàn giao giữ nguyên.
