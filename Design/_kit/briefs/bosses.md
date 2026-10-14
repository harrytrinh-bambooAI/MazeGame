# Brief nhóm: bosses

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG, bảng màu từng vùng. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: copy khung root, header, thẻ option, dải spec 3 cột, cách vẽ SVG chibi (hướng A).
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 2.1, 3.2, 7.1, 10, 13.1, 16.4, 16.5.

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu. Id trong SVG duy nhất trong file. Boss "to và oai" nhưng không ghê rợn; đề xuất khi bị đánh bại boss được "thanh tẩy" — bóng tối tan, trở lại hiền lành (hợp cốt truyện khôi phục ánh sáng, không có cái chết).

VIỆC CẦN LÀM — 5 bảng boss:

1. Design/05-boss/boss-1-gau-reu/boss-1-moss-bear.dc.html — title "Boss 1 · Gấu Rêu" (cấp 10, Rừng Đom Đóm)
2. Design/05-boss/boss-2-cua-pha-le/boss-2-crystal-crab.dc.html — title "Boss 2 · Cua Pha Lê" (cấp 20, Mỏ Pha Lê)
3. Design/05-boss/boss-3-nam-khong-lo/boss-3-giant-mushroom.dc.html — title "Boss 3 · Nấm Khổng Lồ" (cấp 30, Đầm Lầy Sương)
4. Design/05-boss/boss-4-hiep-si-may/boss-4-mech-knight.dc.html — title "Boss 4 · Hiệp Sĩ Máy" (cấp 40, Thành Cổ Bánh Răng)
5. Design/05-boss/boss-5-rong-nhat-thuc/boss-5-eclipse-dragon.dc.html — title "Boss 5 · Rồng Nhật Thực" (cấp 50, Lâu Đài Nhật Nguyệt)

Mỗi bảng:
- Hàng option: 3 thiết kế ngoại hình khác nhau thật sự (hình khối/tính cách/chất liệu). Mỗi thẻ: boss lớn kèm nhân vật chibi nhỏ đứng cạnh để thấy tỉ lệ; tên option; 3 gạch đầu dòng; "Đánh đổi:".
- Hàng "Giai đoạn chiến đấu" (theo option đề xuất): 2–3 giai đoạn (boss vùng 1 đơn giản 2 giai đoạn; càng về sau càng nhiều cơ chế phòng). Mỗi giai đoạn: mini sơ đồ SVG nhìn từ trên xuống của đấu trường (boss, người chơi, vùng báo trước màu cam, vật cản/cột để nấp, cơ chế phòng), tên đòn, tín hiệu báo trước (hình + tiếng, 0,5–1 giây), cách người chơi xử lý. Ngưỡng HP chuyển giai đoạn ghi dạng "[chờ cân bằng]" hoặc %. Phù hợp trẻ lớp 1+: đọc được, không cần combo phím nhanh.
- Hàng "Thanh tẩy & phần thưởng": minh họa khoảnh khắc boss được thanh tẩy + phần thưởng theo tài liệu: EXP, vàng, ít nhất 1 trang bị, ≥2 Mảnh cơ bản của vùng, 1 Huy hiệu vùng, 20% thêm 1 Lõi hiếm (tên nguyên liệu đúng bảng 16.4).
- Dải spec: Hoạt ảnh (intro xuất hiện, idle, từng đòn với khung chuẩn bị, chuyển giai đoạn, choáng/sơ hở, thanh tẩy — số khung, fps), VFX, Âm thanh (nhạc boss: nhạc cụ, BPM, đổi lớp nhạc khi sang giai đoạn; tiếng báo trước đòn; không la hét đáng sợ).

Root rộng 1600px; chiều cao tự ước lượng đủ, khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H; mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A, nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn, có bảng màu vùng mới) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong (vẽ lại SVG):
- Boss = cỗ máy/quái vật khổng lồ bị Bóng Tối nhiễm, oai và đáng gờm: Gấu Rêu = gấu mech giáp rêu; Cua Pha Lê = cua cơ giới vỏ pha lê; Nấm Khổng Lồ = sinh-cơ khí nấm phát quang; Hiệp Sĩ Máy = mech hiệp sĩ khổng lồ; Rồng Nhật Thực = rồng cơ khí năng lượng nhật thực. Các option phải khác nhau thật sự.
- ĐIỂM NHẤN: boss BIẾN HÌNH giữa các giai đoạn (ví dụ dạng đi bộ → mở giáp dạng chiến đấu → lõi lộ ra). Vẽ hình dạng từng giai đoạn trong hàng "Giai đoạn chiến đấu".
- Viền #14122B dày, cel-shading cứng, đường năng lượng neon, mắt/lõi phát sáng, vết nứt tím #8A2BE2.
- Không máu me, không kinh dị. Khi thua: tắt nguồn, giáp vỡ thành mảnh sáng, lõi bóng tối được thanh tẩy thành ánh sáng — boss trở lại là cỗ máy hộ vệ/sinh vật hiền.
- Nhân vật cạnh boss: chibi anh hùng 3–3,5 đầu, giáp, Lõi Ánh Sáng ở ngực.
- Âm thanh: nhạc boss điện tử/rock dàn nhạc, tiếng servo, tiếng biến hình kim loại, tiếng nạp năng lượng báo trước đòn.
- Chỉ lấy cảm hứng, không mô phỏng robot có bản quyền.
Phần định dạng file và bàn giao giữ nguyên.
