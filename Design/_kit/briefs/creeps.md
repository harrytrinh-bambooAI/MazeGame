# Brief nhóm: creeps

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG, bảng màu từng vùng. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: copy khung root, header, thẻ option, dải spec 3 cột, cách vẽ SVG chibi (hướng A) — con slime trong mẫu là chuẩn độ dễ thương của quái.
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 3.2, 7.1, 10, 13.

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu. Id trong SVG duy nhất trong file. Quái dễ thương/tinh nghịch, không máu me, không đáng sợ; bị hạ thì tan thành bụi sáng.

VIỆC CẦN LÀM — 5 bảng quái thường (creep) theo vùng:

1. Design/04-quai/map-1-rung-dom-dom/creeps-1-forest.dc.html — title "Quái · Map 1 Rừng Đom Đóm" (cấp 1–10)
2. Design/04-quai/map-2-mo-pha-le/creeps-2-crystal-mine.dc.html — title "Quái · Map 2 Mỏ Pha Lê" (11–20)
3. Design/04-quai/map-3-dam-lay-suong/creeps-3-mist-swamp.dc.html — title "Quái · Map 3 Đầm Lầy Sương" (21–30)
4. Design/04-quai/map-4-thanh-co-banh-rang/creeps-4-gear-citadel.dc.html — title "Quái · Map 4 Thành Cổ Bánh Răng" (31–40)
5. Design/04-quai/map-5-lau-dai-nhat-nguyet/creeps-5-sun-moon-castle.dc.html — title "Quái · Map 5 Lâu Đài Nhật Nguyệt" (41–50)

Mỗi bảng:
- Hàng option: 3 "họ quái" khác nhau thật sự cho vùng (ví dụ Rừng: A Slime & nấm, B Thú rừng nghịch ngợm (sóc, nhím, ong), C Đồ chơi gỗ bị phù phép). Mỗi thẻ chứa 5 quái nhỏ theo 5 vai trò của tài liệu mục 10: Cận chiến, Đánh xa, Phòng thủ (có khiên/hướng bảo vệ), Hỗ trợ (hồi phục/bảo vệ nhóm), Tinh anh (thêm 1 cơ chế đặc biệt, có hào quang tinh anh). Mỗi quái có tên tiếng Việt dễ thương + nhãn vai trò. Thêm 3 gạch đầu dòng + "Đánh đổi:".
- Hàng "Hành vi & báo trước" (theo option đề xuất): mỗi vai trò 1 ô nhỏ minh họa nhìn từ trên xuống cách đánh và tín hiệu báo trước (vùng cam trên đất, đường đạn bay rõ, nhún người…) + 1 dòng cách người chơi xử lý (theo bảng mục 10).
- Hàng "Biến thể theo độ khó" ngắn: Trung bình / Khó / Rất khó tăng yêu cầu quan sát và phối hợp, không chỉ tăng HP (mục 10).
- Dải spec: Hoạt ảnh (idle, move, windup, attack, hurt, poof — số khung, fps 10, khung gây sát thương), VFX (đạn, hào quang tinh anh, tan biến thành bụi sáng + đồ rơi bay về người chơi), Âm thanh (tiếng kêu đặc trưng từng vai trò, tiếng báo trước đòn, tiếng tan biến).
- Ghi chú phần thưởng ngắn theo mục 13: quái thường 20% có trang bị, tinh anh 60%.

Mỗi vùng dùng bảng màu vùng trong STYLE.md; độ "oai" tăng dần theo vùng nhưng vẫn dễ thương.

Root rộng 1600px; chiều cao tự ước lượng đủ, khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn, có bảng màu vùng mới) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong (vẽ lại SVG). Bỏ yêu cầu "quái dễ thương/tinh nghịch" trong brief cũ.
- Quái = sinh vật/cỗ máy bị Bóng Tối nhiễm: robot hỏng, thú giáp cơ khí, golem pha lê, drone, mech côn trùng, chiến binh bóng tối… Mắt phát sáng (#FF4D2E hoặc tím), vết nứt tím phát sáng (#8A2BE2), giáp góc cạnh, viền #14122B dày, cel-shading cứng. Mỗi họ quái (option) phải khác nhau thật sự, ví dụ Rừng: A Thú máy rừng (sói/bọ giáp), B Robot tàn tích phủ rêu, C Chiến binh gỗ bóng tối.
- Ngầu và có uy nhưng KHÔNG máu me, KHÔNG kinh dị (không răng nanh chảy dãi, không mặt người méo mó). Bị hạ = tắt nguồn, vỡ giáp thành mảnh sáng + tia điện, lõi bóng tối được thanh tẩy.
- Tinh anh có hào quang bóng tối + 1 phần biến hình (mở giáp/thêm vũ khí).
- Tên quái ngầu, dễ nhớ tiếng Việt. Âm thanh: tiếng kim loại, servo, tiếng điện, năng lượng nạp trước đòn.
- Chỉ lấy cảm hứng, không mô phỏng robot/nhân vật có bản quyền.
Phần định dạng file và bàn giao giữ nguyên.
