# Brief nhóm: equipment

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG, màu độ hiếm. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: copy khung root, header, thẻ option, dải spec 3 cột, cách vẽ SVG (hướng A: viền #2B2A4C đậm, 2 tông, highlight). Nhân vật chibi Hộ vệ trong mẫu là chuẩn để vẽ "búp bê giấy" mặc trang bị.
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 4.1, 12 (toàn bộ), 7.1.

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu. Id trong SVG duy nhất trong file. Icon trang bị vẽ trong ô ~110–140px, đọc rõ khi thu nhỏ 48px. Vũ khí thân thiện trẻ em (đầu tròn, phát sáng, không sắc nhọn đáng sợ).

LƯU Ý KHÁC BIỆT GIỮA NGƯỜI DÙNG VÀ TÀI LIỆU (đánh dấu "[cần quyết định]" rõ trên bảng):
- Người dùng liệt kê: sword, gun, bow, shield, staff, scepter, armour, boots, gloves.
- Tài liệu: 9 slot = Mũ, Áo, Dây lưng, Quần, Bao tay, Vũ khí, Nhẫn, Dây chuyền, Pet. Kiếm–khiên là MỘT món ở slot vũ khí (không có slot khiên riêng). Không có slot giày. Xạ thủ dùng cung hoặc nỏ (không có súng).
→ Vẽ đủ các món người dùng nêu, nhưng đánh dấu: Súng ánh sáng (bổ sung), Khiên riêng (phương án slot tay phụ — hoặc giữ là phần của kiếm–khiên), Giày (phương án: thêm slot thứ 10, hoặc gộp "Quần & Giày" thành một slot).

VIỆC CẦN LÀM — 3 bảng:

1. Design/07-trang-bi/1-vu-khi/weapons.dc.html — title "Trang bị · Vũ khí"
   Theo nghề: Hộ vệ: Kiếm–khiên, Búa; Xạ thủ: Cung, Nỏ, Súng ánh sáng (bổ sung); Pháp sư: Gậy phép, Quyền trượng. Mỗi loại vũ khí 2–3 option kiểu dáng (A/B/C, khác hình khối thật sự) + nhãn nghề. Hàng phụ "Tiến hóa theo vùng": cho loại Kiếm–khiên (option đề xuất) vẽ 5 bậc ngoại hình theo 5 vùng (gỗ rừng → pha lê → đồng sương → bánh răng → nhật nguyệt) để thấy đồ cấp cao trông khác đồ cấp thấp, độc lập với độ hiếm. Dải spec: hoạt ảnh vung/bắn theo vũ khí (vệt chém, đường tên, tia sáng), VFX trúng đích, SFX theo chất liệu.
2. Design/07-trang-bi/2-giap/armor-accessories.dc.html — title "Trang bị · Giáp & Phụ kiện"
   Mũ, Áo, Dây lưng, Quần, Bao tay, Giày (bổ sung), Nhẫn, Dây chuyền. Mỗi món 2 option icon (A/B) + 1 dòng vai trò chỉ số theo bảng 12.1. Hàng phụ: sơ đồ "búp bê giấy" — màn nhân vật chibi giữa, các ô slot xung quanh (thể hiện cả 2 phương án Giày), và minh họa trang bị hiện trên người (mũ, áo, vũ khí đổi được trên sprite). Dải spec.
3. Design/07-trang-bi/3-bo-trang-bi/equipment-sets.dc.html — title "Trang bị · Bộ trang bị"
   3 bộ theo 12.4: Vệ Binh Bình Minh (HP/phòng thủ, khiên định kỳ), Lữ Khách Gió (cơ động, đánh xa), Tinh Tú (mana, kỹ năng). Với mỗi bộ: 2 option phong cách toàn thân trên nhân vật chibi (A/B) + dải icon các món của bộ + mốc 2/4/6 món và hiệu ứng (text từ tài liệu). Hàng phụ: VFX kích hoạt mốc bộ (2 món: viền sáng nhẹ; 4: vòng sáng chân; 6: hào quang + hiệu ứng riêng của bộ) và cảnh báo so sánh "thay áo sẽ mất hiệu ứng 4 món Tinh Tú". Dải spec.

Root rộng 1600px; chiều cao tự ước lượng đủ, khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn, có màu độ hiếm mới) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong (vẽ lại SVG). Bỏ yêu cầu "đầu tròn, không sắc nhọn" trong brief cũ — vũ khí được góc cạnh, ngầu, nhưng vẫn là vũ khí năng lượng không máu me.
- Vũ khí công nghệ năng lượng: kiếm năng lượng có lưỡi phát sáng + khiên mở ra/gập lại (biến hình), búa piston, cung năng lượng, nỏ cơ khí, súng ánh sáng (blaster năng lượng, không giống súng thật), gậy/quyền trượng có lõi năng lượng lơ lửng. Có thể thêm ý tưởng vũ khí biến hình (2 dạng).
- Giáp: giáp mech góc cạnh, visor, cầu vai, găng tay có Lõi Ánh Sáng, giày phản lực.
- Bộ trang bị: 3 bộ trên nhân vật chibi anh hùng 3–3,5 đầu (vai rộng, ngực chữ V, visor), mỗi bộ như một "bộ giáp anh hùng" riêng; mốc 6 món có thể là trạng thái "giáp hoàn chỉnh" phát sáng.
- Viền #14122B dày 4–5, cel-shading cứng, highlight kim loại, glow neon (cyan #2DE2FF, cam #FF7A1A, vàng #FFD23F).
- Màu độ hiếm mới: Thường #C9D1DE, Tốt #2DE2FF, Hiếm #B266FF, Huyền thoại #FF9F1A, Thần thoại #F2FBFF viền #9FF3FF.
- Chỉ lấy cảm hứng, không mô phỏng thiết kế có bản quyền.
Phần định dạng file và bàn giao giữ nguyên.
