# Brief nhóm: anim-vfx-audio

> ƯU TIÊN: mục "PHONG CÁCH ĐÃ CHỐT" ở cuối file GHI ĐÈ mọi chỗ trong brief gốc nói "dễ thương", "chibi 2,2 đầu", viền `#2B2A4C`, "đầu tròn không sắc nhọn", màu nghề/độ hiếm cũ, ví dụ option cũ. Bảng mẫu `art-direction.dc.html` ĐÃ được vẽ lại theo phong cách mới — dùng nó làm chuẩn hình vẽ.
>
> File `.dc.html` nào trong danh sách ĐÃ TỒN TẠI là bản phong cách CŨ (dễ thương, viền #2B2A4C, má hồng) — viết lại TOÀN BỘ (ghi đè), có thể giữ cấu trúc/nội dung chữ đúng tài liệu nhưng SVG và giọng văn phải theo phong cách mới.

## Brief gốc

Bạn đang vẽ các bảng thiết kế (artboard cho canvas Claude Design) của game "Mê Cung Ánh Sáng". Working dir: /Users/harry/IdeaProjects/MazeGame.

ĐỌC TRƯỚC (bắt buộc):
1. Design/_kit/STYLE.md — quy chuẩn định dạng file .dc.html, giao diện bảng, phong cách vẽ SVG. Tuân thủ tuyệt đối.
2. Design/01-dinh-huong-my-thuat/art-direction.dc.html — bảng mẫu hoàn chỉnh: khung root, header, thẻ option, dải spec, cách vẽ SVG chibi (hướng A), và các nguyên tắc hoạt ảnh/VFX/âm thanh chung ở dải cuối (giữ nhất quán: nhân vật 12 fps, quái 10 fps, VFX 24 fps…).
3. Input/me_cung_anh_sang_game_context_v1_1.md — mục 3, 9, 10, 13.3, 18.

QUY TẮC LÀM VIỆC: chỉ tạo file bằng Write. KHÔNG gọi Artifact tool, KHÔNG publish, KHÔNG mở trình duyệt/screenshot, KHÔNG cài package. Được phép chạy node để kiểm tra JSON trong data-props parse được. Tiếng Việt có dấu. Id trong SVG duy nhất trong file. Không emoji.

VIỆC CẦN LÀM — 4 bảng:

1. Design/10-hoat-anh-hieu-ung/animation-sheet.dc.html — title "Hoạt ảnh · Quy chuẩn"
   Option: 3 cách sản xuất animation khác nhau thật sự: A Rig xương (Spine/DragonBones), B Vẽ từng khung (frame-by-frame), C Lai (thân rig + hiệu ứng vẽ khung). Mỗi thẻ: minh họa SVG (A: chibi với các khớp xương/điểm xoay; B: dải 4 khung chạy; C: kết hợp), 3 gạch đầu dòng, "Đánh đổi:" (chi phí khi có 6 biến thể nhân vật × 9 slot trang bị hiện trên người). Phần chính: "dải khung hình" cho nhân vật chibi theo option đề xuất: idle (4), run (6), attack (5, đánh dấu khung chuẩn bị và khung gây sát thương), hurt (2), rescued (6: bong bóng ánh sáng bao lấy và bay lên), level-up (8) — mỗi khung một hình chibi nhỏ đơn giản. Bảng quy chuẩn: 4 hướng (xuống/ngang/lên, trái = lật gương), fps theo loại, kích thước sprite gợi ý, điểm neo chân, quy tắc khung chuẩn bị cho đòn quái (2–4 khung), hit-stop 60–80 ms.
2. Design/10-hoat-anh-hieu-ung/vfx.dc.html — title "Hiệu ứng (VFX)"
   Option ở cấp bảng: 3 phong cách hiệu ứng (A Ánh sáng mềm + đom đóm, B Hình học sắc nét kiểu sticker, C Nét vẽ tay/phấn). Mỗi thẻ: cùng một khoảnh khắc "chém trúng slime" vẽ theo phong cách đó. Phần chính (theo option đề xuất), mỗi hiệu ứng một ô có minh họa + timing: tia sao trúng đòn, chớp trắng 1 khung, vùng báo trước trên đất (viền cam lấp dần), hạ quái tan thành bụi sáng, đồ rơi bay vòng cung về nhân vật + cột sáng theo độ hiếm, lên cấp, mở rương, vào điểm an toàn (vòm bảo vệ), chuyển ngày→đêm (vùng sáng thu hẹp dần 30–60 giây, tối thiểu 4–5 ô), tường di chuyển báo trước, giải cứu khi HP=0, chế độ "Giảm chuyển động" (tắt rung/chớp — thể hiện bản thay thế).
3. Design/11-am-thanh/music.dc.html — title "Âm nhạc"
   Option: 3 hướng âm nhạc toàn game (A Nhạc cụ mộc + chuông glockenspiel, B Chiptune 16-bit, C Dàn nhạc nhẹ + dương cầm; có thể gợi ý thêm chất liệu dân gian Việt như đàn bầu/sáo trúc làm điểm nhấn). Mỗi thẻ: minh họa (biểu tượng nhạc cụ vẽ SVG), tâm trạng, nhạc cụ, "Đánh đổi:". Phần chính: bảng danh sách bản nhạc theo option đề xuất: Màn hình chính, Làng, 5 vùng × (ngày, đêm — cùng giai điệu, phối nhẹ hơn), Boss (lớp nhạc tăng theo giai đoạn), Chiến thắng, Thanh tẩy boss, Cửa hàng/Xưởng. Mỗi bản: BPM gợi ý, giọng/điệu thức, nhạc cụ chính, thời lượng vòng lặp, ghi chú. Nguyên tắc: không hù dọa, chuyển nhạc mượt (crossfade 1–2 giây), thanh âm lượng riêng.
4. Design/11-am-thanh/sfx.dc.html — title "Hiệu ứng âm thanh (nghe thử)" — BẢNG TƯƠNG TÁC
   Option: 3 bộ âm thanh (A Mộc & chuông, B Chiptune, C Mềm & tròn). Với mỗi bộ, các nút "Nghe" cho 8 âm: Đánh thường, Trúng đòn, Nhặt vàng, Lên cấp, Mở rương, Báo trước đòn boss, Hồi máu, Giao diện chọn. Âm thanh tổng hợp bằng WebAudio trong logic class (không tải file). Danh mục SFX đầy đủ bên dưới dạng bảng (nhóm: Nhân vật, Chiến đấu, Quái, Boss, Vật phẩm, Giao diện, Môi trường, Ngày/đêm) với mô tả + thời lượng gợi ý. Giọng đọc tiếng Việt: liệt kê nhóm câu cần thu.
   CÚ PHÁP TƯƠNG TÁC (bắt buộc đúng):
   - Trong renderVals() trả về danh sách, mỗi phần tử có handler: `sets: SETS.map(s => ({ ...s, sounds: s.sounds.map(x => ({ ...x, play: () => this.play(s.id, x.id) })) }))`.
   - Markup: `<sc-for list="{{ sets }}" as="set" hint-placeholder-count="3"> ... <sc-for list="{{ set.sounds }}" as="snd" hint-placeholder-count="8"><button type="button" onClick="{{ snd.play }}" style="...">Nghe · {{ snd.label }}</button></sc-for></sc-for>`.
   - `{{ }}` chỉ là tra cứu, không biểu thức. Thẻ đề xuất: tính sẵn trong dữ liệu (ví dụ mỗi set có `cardStyle` chuỗi style) rồi bind `style="{{ set.cardStyle }}"`, hoặc viết 3 thẻ tĩnh riêng.
   - Phương thức `play(setId, soundId)` trong class: tạo lazily `this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)()`, rồi dùng OscillatorNode/GainNode (và noise buffer nếu cần) với envelope ngắn, âm lượng ≤0.15. Không global keydown handler. Không tạo DOM bằng script.
   - Có thể dùng state để hiện "Đang phát: …" (`this.setState({ playing: label })`).

Root rộng 1600px; chiều cao tự ước lượng đủ, khớp $preview.

KẾT QUẢ TRẢ VỀ (ngắn gọn): danh sách file + title + W×H (ghi rõ bảng nào tương tác); mỗi bảng: các option (chữ cái + tên), option đề xuất, 1 câu lý do + 1 câu đánh đổi mỗi option; các điểm cần người dùng quyết định thêm.

## PHONG CÁCH ĐÃ CHỐT (ghi đè brief gốc)

THAY ĐỔI PHONG CÁCH QUAN TRỌNG: người dùng đã chốt hướng A (vector viền đậm, rig xương), nhưng muốn phong cách NGẦU kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10), KHÔNG quá dễ thương gây chán. Đọc lại ngay mục 3 trong Design/_kit/STYLE.md (đã viết lại hoàn toàn) và áp dụng cho MỌI bảng của bạn, kể cả bảng đã viết xong:
- Animation: vì hướng A đã chốt, option đề xuất của bảng Hoạt ảnh nên là rig xương (hoặc lai). Thêm vào dải khung hình một clip "transform / power-up" (Lõi Ánh Sáng kích hoạt, giáp lắp ráp lên người, 10–12 khung) — đặc trưng siêu anh hùng. Nhân vật chibi anh hùng 3–3,5 đầu, giáp, visor, viền #14122B dày, cel-shading cứng.
- VFX: phong cách truyện tranh hành động — speed lines, vệt chém sắc, sóng xung kích hình nhẫn, tia năng lượng, mảnh giáp văng, chữ hiệu ứng (BÙM, XOẸT) tùy chọn. Option phong cách VFX đổi thành ví dụ: A Năng lượng neon, B Truyện tranh hành động, C Điện & plasma. Quái bị hạ = tắt nguồn, vỡ giáp thành mảnh sáng + tia điện.
- Âm nhạc: option đổi thành ví dụ A Điện tử hành động (synth + trống), B Rock dàn nhạc anh hùng (orchestra + guitar), C Chiptune hiện đại; vẫn không hù dọa.
- SFX nghe thử: bộ âm ngầu hơn — tiếng chém năng lượng, va chạm kim loại, nạp năng lượng, biến hình, laser; thêm âm "Biến hình". Âm lượng ≤0.15, envelope ngắn.
- Chỉ lấy cảm hứng, không mô phỏng âm thanh/thiết kế có bản quyền (ví dụ âm biến hình đặc trưng của Transformers).
Phần định dạng file và bàn giao giữ nguyên.
