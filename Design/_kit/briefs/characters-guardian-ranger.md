# Brief nhóm: characters-guardian-ranger

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: copy khung root, header, thẻ option (thẻ đề xuất viền #FFC857 + badge), dải spec 3 cột Hoạt ảnh / VFX / Âm thanh, và cách vẽ SVG chibi (hướng A).
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 1, 3, 4, 6, 12 (nghề, chỉ số, kỹ năng, trang bị).

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu đầy đủ. Id trong SVG duy nhất trong file (tiền tố theo file+option). Nhân vật nữ: trang phục thực dụng, che phủ như nam, phù hợp trẻ em; khác biệt ở kiểu tóc, nét mặt, màu sắc, phụ kiện.

VIỆC CẦN LÀM — 6 bảng:

1. Design/02-nhan-vat/1-ho-ve/nam/guardian-male.dc.html — title "Hộ vệ · Nam"
2. Design/02-nhan-vat/1-ho-ve/nu/guardian-female.dc.html — title "Hộ vệ · Nữ"
3. Design/02-nhan-vat/1-ho-ve/guardian-skills.dc.html — title "Hộ vệ · Kỹ năng"
4. Design/02-nhan-vat/2-xa-thu/nam/ranger-male.dc.html — title "Xạ thủ · Nam"
5. Design/02-nhan-vat/2-xa-thu/nu/ranger-female.dc.html — title "Xạ thủ · Nữ"
6. Design/02-nhan-vat/2-xa-thu/ranger-skills.dc.html — title "Xạ thủ · Kỹ năng"

Bảng nhân vật (1,2,4,5): 3 option ngoại hình khác nhau thật sự (khác hình khối/trang phục/tính cách). Mỗi thẻ: tư thế lớn mặt trước + hàng nhỏ 3 hướng (xuống, ngang, lên — hướng trái lật gương từ ngang) vì game nhìn từ trên xuống; tên option; 3–4 gạch đầu dòng; "Đánh đổi:". Gợi ý:
- Hộ vệ (kiếm–khiên là MỘT món ở slot vũ khí, hoặc búa): ví dụ A Hiệp sĩ lá chắn, B Thợ rèn cầm búa, C Lính gác đom đóm. Màu chủ đạo xanh dương #4F8DF5.
- Xạ thủ (cung hoặc nỏ; người dùng có nhắc "gun" — thêm 1 option dùng "súng ánh sáng" (bắn tia sáng, không giống súng thật), ghi rõ đây là bổ sung ngoài tài liệu cần người dùng xác nhận): ví dụ A Cung thủ rừng, B Xạ thủ nỏ cơ khí, C Xạ thủ súng ánh sáng. Màu chủ đạo xanh lá/cam.
- Phiên bản nam và nữ cùng nghề nên chung "ngôn ngữ" option (A nam ↔ A nữ cùng ý tưởng) để người dùng chọn đồng bộ.
- Thêm hàng phụ: bảng màu nhân vật (4–5 ô màu có mã) + 1 hàng "biểu cảm" nhỏ (vui, quyết tâm, đau nhẹ, ngạc nhiên) cho option đề xuất.
- Dải spec: Hoạt ảnh (idle, run, attack, skill-cast, hurt, rescued — được bong bóng ánh sáng đưa về điểm an toàn khi HP=0, level-up, victory; số khung, fps, loop, khung gây sát thương), VFX (vệt chém, khiên, bụi chân…), Âm thanh (bước chân theo nền, tiếng vung, tiếng hô dễ thương ngắn, không la hét).

Bảng kỹ năng (3,6): tiến trình theo tài liệu mục 6: Đánh thường (J, không tốn mana) → Cấp 3 Nhập môn (K) → Cấp 20 Gói I (K, nâng cấp) → Cấp 40 Gói II (L) → Cấp 50 Gói III (Space), mỗi gói kèm nội tại. Tên kỹ năng lấy đúng tài liệu (Hộ vệ: Khiên Sao, Bước Chân Sấm, Hộ Thần Ánh Sáng; Xạ thủ: Tên Xuyên Lá, Bẫy Dây Leo, Mưa Sao). Option ở cấp bảng: 2–3 phong cách ICON kỹ năng (ví dụ A huy hiệu tròn, B viên đá quý lục giác, C thẻ bài). Phần chính: mỗi kỹ năng một hàng/thẻ gồm icon (theo option đề xuất), mini minh họa SVG hiệu ứng trên sân (vùng tác dụng nhìn từ trên xuống), mô tả ngắn, Hoạt ảnh, VFX, SFX. Mana/hồi chiêu ghi "[chờ cân bằng]", không bịa số.

Root rộng 1600px; chiều cao tự ước lượng đủ (thừa hơn thiếu), khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong (vẽ lại SVG):
- Tỉ lệ chibi anh hùng 3–3,5 đầu, vai rộng ngực chữ V, giáp góc cạnh, visor/mặt nạ, mắt hẹp sắc, lông mày quyết tâm; bỏ má hồng, bỏ mắt tròn long lanh.
- Viền #14122B dày 4–5, cel-shading 3 tông cứng, đường panel, đường năng lượng neon (cyan #2DE2FF, cam #FF7A1A, vàng lõi #FFD23F).
- Thiết bị biến hình gốc của game: "Lõi Ánh Sáng" (lục giác/kim cương phát sáng ở ngực hoặc găng tay). Chỉ lấy cảm hứng, KHÔNG mô phỏng Omnitrix, huy hiệu Autobot, hay nhân vật có bản quyền.
- Quái = sinh vật/cỗ máy bị Bóng Tối nhiễm (robot, thú giáp cơ khí, golem, drone…), mắt phát sáng; boss biến hình giữa các giai đoạn. Ngầu nhưng không máu me, không kinh dị; bị hạ = tắt nguồn, vỡ giáp thành mảnh sáng, được thanh tẩy.
- Tên option, mô tả và âm thanh cũng theo giọng ngầu, hành động (nhạc điện tử/rock nhẹ, tiếng kim loại, tiếng năng lượng nạp).
Màu nghề mới: Hộ vệ #2F6BFF + #2DE2FF; Xạ thủ #2E8B57 + #FF7A1A; Pháp sư #6A3DE8 + #FFD23F. Phần định dạng file và bàn giao giữ nguyên.
