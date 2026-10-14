# Brief nhóm: characters-mage-pet

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: copy khung root, header, thẻ option (thẻ đề xuất viền #FFC857 + badge), dải spec 3 cột Hoạt ảnh / VFX / Âm thanh, và cách vẽ SVG chibi (hướng A).
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 1, 3, 4, 6, 9, 12 (pet), 19 (pet có cá tính).

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu đầy đủ. Id trong SVG duy nhất trong file. Nhân vật nữ: trang phục thực dụng, che phủ như nam, phù hợp trẻ em.

VIỆC CẦN LÀM — 4 bảng:

1. Design/02-nhan-vat/3-phap-su/nam/mage-male.dc.html — title "Pháp sư · Nam"
2. Design/02-nhan-vat/3-phap-su/nu/mage-female.dc.html — title "Pháp sư · Nữ"
3. Design/02-nhan-vat/3-phap-su/mage-skills.dc.html — title "Pháp sư · Kỹ năng"
4. Design/02-nhan-vat/4-pet/pets.dc.html — title "Pet đồng hành"

Bảng nhân vật (1,2): 3 option ngoại hình khác nhau thật sự. Vũ khí: gậy phép (tài liệu); người dùng có nhắc "scepter" → cho một option cầm quyền trượng (ghi chú là biến thể vũ khí của Pháp sư). Gợi ý: A Học trò tinh tú (áo choàng sao, gậy), B Phù thủy thảo mộc (mũ lá, gậy gỗ nảy mầm), C Pháp sư cung đình (quyền trượng pha lê). Màu chủ đạo tím #9C7BEA. A nam ↔ A nữ cùng ý tưởng để chọn đồng bộ. Mỗi thẻ: tư thế lớn mặt trước + hàng nhỏ 3 hướng (xuống, ngang, lên); tên; 3–4 gạch đầu dòng; "Đánh đổi:". Hàng phụ: bảng màu + 4 biểu cảm nhỏ cho option đề xuất. Dải spec: Hoạt ảnh (idle có hạt sáng lơ lửng quanh gậy, run, attack = bắn quả cầu sáng nhỏ, skill-cast, hurt, rescued — bong bóng ánh sáng đưa về điểm an toàn khi HP=0, level-up, victory; số khung, fps, loop, khung phóng đạn), VFX, Âm thanh.

Bảng kỹ năng (3): Đánh thường (J, không tốn mana dù là Pháp sư) → Cấp 3 Nhập môn (K) → Cấp 20 Gói I Cầu Lửa (+ nội tại tăng mana) → Cấp 40 Gói II Vòng Băng (+ nội tại hồi mana) → Cấp 50 Gói III Bão Ánh Sáng (+ nội tại giảm tiêu hao). Option ở cấp bảng: 2–3 phong cách ICON kỹ năng (A huy hiệu tròn, B đá quý lục giác, C thẻ bài) — dùng cùng bộ chữ cái với bảng Hộ vệ/Xạ thủ do agent khác làm. Mỗi kỹ năng: icon, mini minh họa SVG vùng tác dụng nhìn từ trên xuống, mô tả, Hoạt ảnh, VFX, SFX. Mana/hồi chiêu ghi "[chờ cân bằng]". Lưu ý tài liệu: hiệu ứng lửa/băng phải thân thiện trẻ em (lửa tròn mềm, băng là bông tuyết).

Bảng pet (4): pet đầu tiên nhận ở nhiệm vụ cấp 10 (bảo đảm). Vai trò: tăng vùng sáng ban đêm, phản ứng khi gần bí mật/rương ẩn, hỗ trợ chiến đấu nhẹ. 3 option pet khác nhau (ví dụ A Đom đóm con, B Cáo đèn lồng, C Rùa pha lê). Mỗi thẻ: pet lớn + pet bay/đi cạnh nhân vật chibi nhỏ (để thấy tỉ lệ) + 3 trạng thái nhỏ (vui, phát hiện bí mật — dấu chấm than sáng, ngủ khi đứng yên lâu). Hàng phụ: minh họa vùng sáng ban đêm có/không có pet (nhìn từ trên xuống). Dải spec: hoạt ảnh pet, VFX ánh sáng, âm thanh (tiếng kêu dễ thương, chuông khi phát hiện bí mật). Pet không đói, không buồn khi người chơi nghỉ (tài liệu 9.2).

Root rộng 1600px; chiều cao tự ước lượng đủ, khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong (vẽ lại SVG):
- Tỉ lệ chibi anh hùng 3–3,5 đầu, vai rộng ngực chữ V, giáp góc cạnh, visor/mặt nạ, mắt hẹp sắc, lông mày quyết tâm; bỏ má hồng, bỏ mắt tròn long lanh.
- Viền #14122B dày 4–5, cel-shading 3 tông cứng, đường panel, đường năng lượng neon (cyan #2DE2FF, cam #FF7A1A, vàng lõi #FFD23F).
- Thiết bị biến hình gốc của game: "Lõi Ánh Sáng" (lục giác/kim cương phát sáng ở ngực hoặc găng tay). Chỉ lấy cảm hứng, KHÔNG mô phỏng Omnitrix, huy hiệu Autobot, hay nhân vật có bản quyền.
- Pháp sư: phong cách pháp sư công nghệ/chiến binh năng lượng (áo giáp nhẹ + áo choàng góc cạnh, gậy/quyền trượng có lõi năng lượng), không phải phù thủy dễ thương. Pet: bạn đồng hành ngầu — drone robot, thú máy, linh thú năng lượng có thể biến hình (ví dụ dạng nhỏ bay theo ↔ dạng chiến đấu), không phải thú bông.
- Quái/boss: cỗ máy/sinh vật bị Bóng Tối nhiễm, ngầu nhưng không máu me, không kinh dị.
- Tên option, mô tả và âm thanh theo giọng ngầu, hành động (nhạc điện tử/rock nhẹ, tiếng kim loại, tiếng năng lượng nạp).
Màu nghề mới: Hộ vệ #2F6BFF + #2DE2FF; Xạ thủ #2E8B57 + #FF7A1A; Pháp sư #6A3DE8 + #FFD23F. Phần định dạng file và bàn giao giữ nguyên.
