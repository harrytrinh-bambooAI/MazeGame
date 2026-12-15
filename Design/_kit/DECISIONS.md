# Quyết định đã chốt — Mê Cung Ánh Sáng

Chốt ngày 2026-10-14 (user: "áp dụng đề xuất của agent, riêng Pet: làm cả 3, người chơi tự chọn").
Mọi agent vẽ/sửa bảng PHẢI theo file này; nó ghi đè chữ "đề xuất"/"cần chốt" trong các bảng.
Mục đánh dấu (*) = agent không đề xuất cụ thể, Claude chọn mặc định hợp lý — user có thể đổi.

## Nhân vật & kỹ năng
- Phong cách icon kỹ năng (cả 3 nghề, HUD, sách kỹ năng): **B · Lõi Lục Giác**.
- Tên kỹ năng nhập môn cấp 3: Hộ vệ "Khiên Sao · Nhập môn", Xạ thủ "Tên Xuyên Lá · Nhập môn", Pháp sư "Tia Lửa".
- Pháp sư: đánh thường "Cầu Sáng"; nội tại "Lõi Mana Mở Rộng" / "Mạch Hồi Năng" / "Tinh Luyện Phép".
- Mưa Sao: 3 đợt.
- Mana, hồi chiêu, bán kính… : giữ "[chờ cân bằng]" (cân bằng lúc làm gameplay).

- Thiết kế 6 nhân vật (nam/nữ × 3 nghề): chốt theo option mà từng bảng đề xuất (màn chọn nghề đã dùng phương án A của mỗi nghề).

## Pet — KHÔNG chọn 1, làm CẢ 3
- Drone Đom Đóm (bay), Cáo Máy Đèn Lồng (chạy 4 chân, cần tìm đường + dịch chuyển bắt kịp), Rùa Pha Lê Hộ Tống (lơ lửng, vùng sáng rộng).
- Người chơi tự chọn pet yêu thích (khi mở pet ở cấp 10), đổi được ở làng. Chức năng cốt lõi giống nhau (soi sáng, phát hiện bí mật), khác cách di chuyển/cảm giác.
- Cần: màn/khung chọn pet (thêm vào batch 7 `title-class-select` hoặc bảng UI riêng). Rùa: chỉnh màu để không lẫn cyan Hộ vệ.

## Boss
- Boss 2: **A · Cua Xe Khoan**. Ngưỡng HP chuyển pha 50%. Cột pha lê vỡ sau 3 lần trúng. Chống kẹt: cua tự lật sau 2 lần lướt nếu người chơi không bấm công tắc.
- Boss 3: **A · Nấm Lò Phản Ứng**. Ngưỡng 65% / 30%. Vũng bùn 6 giây. Tầm nhìn trong sương 5 ô (*). Sửa 2 đoạn cầu.
- Boss 5: **A · Rồng Vành Nhật Thực**. Ngưỡng 70% / 35%. Chu kỳ ngày–đêm trong trận 20 giây. Đánh gương bằng nút đánh thường (*).
- Trang bị bảo đảm ưu tiên theo boss: có (*) — theo slot ghi trên từng bảng boss.
- Sau thanh tẩy boss 5: cảnh kết thúc tuyến chính, rồi mở nội dung sau game (*).

## Bản đồ & quái
- Quái Map 3: **A · Nấm Chiến Giáp** (khớp boss 3).
- Map 0 Làng: **A · Căn cứ vòng Đèn Trụ**. Tháp 5 đoạn năng lượng, mỗi vùng hoàn thành thắp 1 đoạn. Làng KHÔNG có chu kỳ ngày/đêm.
- Map 5: **A · Pháo đài gương**. Có đĩa nhật/nguyệt để đổi pha không cần chờ.
- Màu cổng vùng: Rừng lime, Mỏ cyan, Đầm hồng, Thành Cổ đồng, Lâu Đài vàng.
- Tên quái/công trình tạm: chấp nhận làm tên chính thức cho đến khi user đổi.

## Vật phẩm & độ hiếm (chốt theo đề xuất agent, 2026-10-14)
- Nguyên liệu: **A · Giáp & lõi kỹ thuật** (mảnh giáp / lõi lục giác / huy hiệu bát giác; 5 vùng khác chất liệu + biểu tượng khắc).
- Khung độ hiếm: **A · Ô vát góc + dải tên** cho mọi ô lưới; vây/mào kiểu C chỉ dùng ở thẻ phần thưởng lớn & tooltip Huyền thoại/Thần thoại.
- CHUẨN độ hiếm = `06-vat-pham/3-do-hiem/rarity-frames.dc.html` (lấy theo Balo). Bộ biểu tượng hình dạng: Thường vuông, Tốt thoi, Hiếm lục giác, Huyền thoại sao 4 cánh, Thần thoại sao 8 cánh — áp cho Balo, Cửa hàng, HUD, Vũ khí.
- Công thức chế tạo: tự học ngay khi nhận.
- Số trang ghép sách, tỉ lệ đổi sách trùng, số Mảnh/Lõi/Huy hiệu: [chờ cân bằng]. Tên tạm ("Kiếm Bình Minh", chìa khóa theo vùng): chấp nhận.

## Trang bị — xác nhận từ Main (user, 2026-10-14) — GHI ĐÈ Input mục 12.1 và dòng 159
- **Giày là slot thứ 10** (Input chỉ có 9 slot: Mũ, Áo, Dây lưng, Quần, Bao tay, Vũ khí, Nhẫn, Dây chuyền, Pet).
- **Khiên tách biệt**: slot tay phụ riêng, KHÔNG gộp "kiếm–khiên" vào slot vũ khí nữa.
- **Gậy/đũa phép ≠ Quyền trượng** (2 loại vũ khí Pháp sư):
  - Gậy/đũa phép: 1 tay → đi được với khiên.
  - Quyền trượng: 2 tay → KHÔNG đi với khiên (ô khiên khóa/xám khi cầm).
- Quy tắc tay (suy ra, *): kiếm 1 tay (đi với khiên); búa Hộ vệ 2 tay; cung/nỏ/pháo tia sáng 2 tay → không khiên; súng Xạ thủ 1 tay → có khiên.
- **Súng** (user, 2026-10-14): thêm 1 loại vũ khí cho Xạ thủ (bên cạnh cung/nỏ). Súng cầm 1 tay → trang bị thêm được khiên. Phong cách: súng năng lượng ánh sáng, không bạo lực thực tế (bắn tia/đạn sáng, không máu).
- **Cuộn Về Làng**: luôn có, KHÔNG bao giờ mất (vật phẩm chìa khóa, không tiêu hao, không bán/phân rã, không chiếm ô balo thường). Dùng để dịch chuyển giữa các map và giữa các điểm dịch chuyển đã mở với nhau (không chỉ về làng).

## NPC & giao diện (chốt theo đề xuất agent, 2026-10-14)
- NPC: **A · Đội căn cứ giáp kỹ thuật** (cùng khung 3,3 đầu + Lõi Ánh Sáng; lõi tắt = chưa cứu). Tên chấp nhận: Quân nhu Bảo, Bác Thiết, Trưởng làng Hải, Kỹ sư Lan, Thợ mỏ Đá, Robot Bin. Quy ước: mắt đỏ = quái.
- Chọn nghề: **A · Ba bệ đèn chiếu**, Q/E đổi nam/nữ.
- Chọn pet: miễn phí, chỉ đổi ở làng tại "Bệ Đồng Hành" (đặt cạnh Trạm sạc trên map-0). Rùa Pha Lê màu tím pha lê #C08BFF / #8E52F0.
- Nhạc tiêu đề: synth anh hùng ~100 BPM.

## Giáp, phụ kiện & bộ (chốt theo đề xuất agent, 2026-10-14)
- Giáp/phụ kiện: **option A cho mọi món** (Mũ trụ kính chắn, Giáp ngực chữ V, Đai khóa Lõi, Giáp đùi tấm vát, Găng Lõi Ánh Sáng, Giày phản lực, Khiên lục giác, Nhẫn lõi lục giác, Mặt kim cương năng lượng).
- Tổng **11 ô** trang bị: 9 gốc + Giày (10) + Khiên (11) (*) — thống nhất ở balo, cửa hàng, xưởng.
- Vũ khí 1 tay (có khiên): Kiếm, Súng ánh sáng, Gậy/đũa phép. 2 tay (không khiên): Búa, Cung, Nỏ, Pháo tia sáng (vẫn là món riêng, *), Quyền trượng.
- Đổi sang vũ khí 2 tay → khiên tự cất về balo (không hỏi).
- Bộ = 6 món giáp (Mũ, Áo, Dây lưng, Quần, Bao tay, Giày); Khiên là món thứ 7 tùy chọn chỉ cho Vệ Binh. Nhẫn/Dây chuyền/Vũ khí/Pet ngoài bộ.
- Bộ: Vệ Binh **A · Pháo Đài Bình Minh**, Lữ Khách **A · Trinh Sát Khăn Gió**, Tinh Tú **B · Giáp Quỹ Đạo**. Một phong cách chung cho 3 nghề, nhuốm màu nghề (*).
- Nhẫn, Dây chuyền không vẽ lên sprite.

## Bổ sung từ batch 10a (2026-10-14)
- Phím mở Cuộn Về Làng / bản đồ dịch chuyển: **T** (*) — HUD có ô T cạnh ô H.
- Cuộn Về Làng nằm trên bảng `consumables-potions.dc.html` (Bình & Cuộn), không phải consumables-tools.
- Danh mục shop thay Dây chuyền bằng Giày Phản Lực; công thức xưởng "Mũ Pha Lê" → "Giày Pha Lê" (để có Giày trong lưới 8 ô).

## Âm thanh (chốt theo đề xuất agent, 2026-10-14)
- Nhạc: **A · Điện tử hành động**. SFX: **A · Năng lượng & kim loại** (bảng sfx là bảng tương tác nghe thử WebAudio).
- Nhạc đêm giữ BPM chậm hơn như bảng Bản đồ, chuyển bằng crossfade 8 giây (*).
- Nhạc cụ dân gian Việt: dùng làm điểm nhấn tùy chọn (*).
- Giọng đọc (vùng miền, số câu): CHƯA chốt — hỏi user khi làm audio thật.

## Việc kéo theo
- Đánh dấu "ĐÃ CHỐT" trên các bảng có option được chọn (batch 10 trong PROGRESS.md).
- Bảng pets: đổi từ "chọn 1 option" sang "3 pet người chơi chọn" (batch 10).
- Kiểm tra HUD/inventory dùng icon kỹ năng kiểu B (batch 10).
- Chuẩn hóa ô độ hiếm ở weapons.dc.html (đang bo tròn, nền chung) + thêm biểu tượng hình dạng vào inventory/shop/hud theo rarity-frames (batch 10).
- Theo xác nhận trang bị: weapons (tách gậy/đũa 1 tay vs quyền trượng 2 tay, kiếm và khiên là 2 món), consumables-tools (Cuộn Về Làng → vật phẩm chìa khóa vĩnh viễn + bản đồ điểm dịch chuyển), inventory/shop/forge (10 slot + ô khiên, khóa khiên khi cầm vũ khí 2 tay), guardian-*, ranger-* (thêm súng 1 tay + khiên), ranger-skills (clip bắn súng), mage-* (ghi chú cầm khiên/vũ khí 2 tay), Main (batch 10/9).
- Thêm Bệ Đồng Hành vào map-0-village cạnh Trạm sạc; pets.dc.html đổi Rùa sang tím #C08BFF/#8E52F0 (batch 10).

## Bổ sung 3 nghề — trang bị (batch 11b, 2026-10-14)
- Bộ × nghề (*): bộ giữ hình bóng, tấm chính, huy hiệu; nghề đổi màu phụ (tấm giữa ngực, đỉnh vai/sừng, khăn), neon giáp, các lõi, kính chắn, vũ khí.
- Hiệu ứng mốc bộ (*): hình dạng theo bộ; nét chính/hào quang/viền sprite/vòng chân = neon nghề; chi tiết nhỏ trong (ô lục giác, vệt gió, sao, rune) giữ màu năng lượng bộ (vàng #FFD23F Vệ Binh & Tinh Tú, lime #9BFF3C Lữ Khách).
- Biến thể nữ (*): cùng món & icon, không có bộ riêng; thân hẹp ~6%, tóc là lớp riêng ngoài mũ theo option A nữ của từng nghề.
- Icon giáp/khiên (*): tô màu theo nghề của nhân vật đang xem; đồ thường dùng màu nghề cho tấm chính, đồ bộ dùng màu bộ; vùng cao thêm chi tiết chất liệu vùng.
- Nhẫn/Dây chuyền (*): không đổi theo nghề, theo màu vùng rơi; Lâu Đài dùng #E6B84A (tránh trùng Huyền thoại #FF9F1A).
- Quyền trượng 2 tay cầm ngang thân, đầu trượng bên phải (*). Xạ thủ dùng khiên chung, không có khiên riêng; khiên lục giác nhận neon nghề (*).

## Bổ sung 3 nghề — hoạt ảnh, VFX, SFX (batch 11a, 2026-10-14)
- Có khiên: khiên ở tay gần, vũ khí tay xa — cả 3 nghề (*).
- Clip block chung (4 khung · 16 fps, khung 3 chặn): tự phát thay hurt khi đòn trước mặt trúng khiên lúc không đánh; vũ khí 2 tay không có block. Mức giảm sát thương [chờ cân bằng] (*).
- Đánh xa: hit-stop chỉ dừng quái 60–80 ms, anh hùng vẫn di chuyển; sát thương tính khi đạn trúng (*).
- **Số khung: CHUẨN = bảng Hoạt ảnh** (user chốt 2026-10-14): idle 4 · 12 fps, run 8 · 12 fps, hurt 2 · 12 fps, rescued 6 · 12 fps, level-up 8 · 12 fps, transform 12 · 12 fps, block 4 · 16 fps; đánh thường theo bảng "Tóm tắt clip × nghề" (kiếm 6·14, búa 8·12, cung 6·14, nỏ 4·16 + nạp 6, pháo 8·12, súng 4·18, gậy 6·14, quyền trượng 8·12). Đã sửa 6 bảng nhân vật, chọn nghề, vũ khí, SFX theo đây. Dải mẫu Hộ vệ trên bảng Hoạt ảnh đã vẽ lại đúng chuẩn (run 8, attack kiếm 6 · 14 fps).
- Đánh thường: ưu tiên số khung bảng kỹ năng, rồi bảng vũ khí (kiếm 6 khung · 14 fps; cung 14 fps) (*).
- Quyền trượng: đánh thường vẫn là Cầu Sáng 0 mana, cầu to/chậm hơn (~0,6 ô) có đuôi tia (*).
- Đạn súng trắng viền cyan; tia trúng đòn luôn theo màu nghề người đánh (*).
- Hiệu ứng nghề khác màu + hình mảnh: Hộ vệ lục giác, Xạ thủ chữ V, Pháp sư thoi. Biến hình: vòng lục giác / quét chữ V / vòng quỹ đạo + rune; âm biến hình chung nền nạp, motif riêng từng nghề (*).
- Nam/nữ chung rig, số khung, SFX; nữ chỉ đổi sprite đầu/tóc/thân + xương bím trễ 1 khung (*).
- Cầu Sáng trúng: 3 tia điện vàng (theo bảng kỹ năng) (*).
- Bước chân theo nghề step_heavy / step_light / step_robe thay step_metal, khung 1 & 5 của run 8 khung (*).

## Bổ sung 3 nghề — giao diện (batch 11c, 2026-10-14)
- HUD: khung sức khỏe luôn viền cyan, mana luôn cyan; màu nghề chỉ ở viền chân dung, dải trái, icon (*). Chân dung lấy từ đầu sprite, theo mũ đang mặc (*).
- HUD Pháp sư: thanh mana cao 22px (nghề khác 14px) + vạch chi phí K/L [chờ cân bằng] (*). Hộ vệ: chip thời gian buff. Xạ thủ: khung ngắm cam trên quái; icon J đổi theo vũ khí (*).
- Cửa hàng: ưu tiên hàng hợp nghề, tối đa 2 món nghề khác [chờ cân bằng]; đồ nghề khác xem được, nút Mua tắt + chữ lý do; quầy Pháp sư đưa Bình năng lượng lên đầu (*).
- Xưởng: công thức vũ khí riêng từng nghề (cùng nguyên liệu theo bậc vùng), chỉ thấy bản nghề mình; giáp/khiên công thức chung tô màu nghề; biến thể mặc định Hộ vệ Chống chịu / Xạ thủ Tấn công / Pháp sư Năng lượng (*).
- Balo: vũ khí giữ màu nghề chủ; giáp/khiên tô màu nghề người xem (*).
- Tên tạm vũ khí mới (Cung Cánh Gãy, Súng Tia Đom Đóm, Nỏ Ray Thép, Pháo Lăng Kính, Búa Piston, đồ Rêu Sáng/Pha Lê, Pháo Bánh Răng): chấp nhận tạm.

## Dải khung trên bảng nhân vật (batch 12, 2026-10-14)
- Khiên trên sprite tô màu nghề — Xạ thủ: thân xanh lá #2E8B57 / mặt tối #1F6B42, neon + lõi cam #FF7A1A (user xác nhận 2026-10-14; đã đồng bộ hình cũ trên ranger-male, ranger-female, ranger-skills). Đạn súng vẫn trắng viền cyan. Pháp sư: thân tím #6A3DE8 / mặt tối #4E2BB8, neon + lõi vàng #FFD23F (user xác nhận 2026-10-14; đã đồng bộ icon khiên trên mage-male, mage-female).
- Cung: tay xa cầm cung, tay gần kéo dây (*). Khung bắn đánh xa nhãn "nhả"; level-up khung 6 nhãn "chạm đất"; transform khung 4 nhãn "lõi sáng" viền #7FE0C2 (*).
- Bong bóng rescued: lục giác viền màu nghề, nhân vật co lại 0,8 (*).
- Transform: giáp lắp k7–10 theo thứ tự chân → thân → tay/cầu vai → mũ; k11–12 rút vũ khí tạo dáng. Nhân vật không có kính chắn (Xạ thủ A) thì sáng mắt + viền mũ (*).

## Màu khiên (user chốt 2026-10-14)
- MỌI khiên thân màu nghề: Hộ vệ #2F6BFF / mặt tối #1E4BC2 / neon + lõi #2DE2FF; Xạ thủ #2E8B57 / #1F6B42 / #FF7A1A; Pháp sư #6A3DE8 / #4E2BB8 / #FFD23F. Bỏ kiểu thân thép tối #232A45. Ngoại lệ: khiên tháp Bình Minh (món 7 của bộ Vệ Binh) giữ màu bộ, ô khóa xám, khiên quái/boss. Khiên lục giác nhỏ ở phương án B bộ Vệ Binh cũng đổi theo màu Hộ vệ (user).
- Mockup thẻ Nhân vật option A ở inventory là Hộ vệ: vũ khí đổi thành Kiếm 1 tay / Búa 2 tay (thay Gậy Sao Băng / Quyền trượng).

## Code — E3/E4 (2026-10-15)
- Quái Map 1 (Rừng): **A · Thú máy rừng** (*, đề xuất của bảng): Sói Thép Rêu (cận chiến, lao theo làn), Bọ Pháo Lá (đánh xa, giữ 4–5 ô), Tê Tê Giáp Lá (giáp trước, mở giáp 1,5 s sau khi húc). Hỗ trợ & tinh anh làm sau.
- Cổng lối thoát Rừng màu lime (theo màu cổng vùng); đồng xu tròn khắc lục giác (không lẫn Huyền thoại).
- Boss 1 dùng khung 128 chung, game phóng 1,5×; thêm clip GĐ2 `*_p2` (dạng 2 chân) (*). Pháo Bào Tử dùng clip telegraph_roar/attack_roar.
- Hộ vệ nữ: kính chắn đẩy lên trán, tóc đỏ nâu đuôi ngựa trễ 1 khung, thân ×0,94 (*). Cầm búa 2 tay: khiên ẩn, clip idle_hammer/run_hammer/attack_hammer (*).
- Icon vũ khí giữ màu nghề chủ; icon giáp thép trung tính + điểm cyan để tô màu nghề (*).

## M3 (2026-10-16, tự chốt *)
- Xạ thủ nữ dùng chung tư thế ngang của nam, đổi đầu/bím; cung ở tay trái nhân vật. Pháp sư cao ~90px như Hộ vệ; quyền trượng mặt trước/sau phóng 1,3× cho dễ đọc.
- NPC: Bảo cam (thùng tiếp tế + bảng holo + tai nghe), Thiết đồng, Hải vàng (áo choàng chỉ huy), Lan lime (cờ lê + tablet hologram), Đá tím (cuốc pha lê), Bin cyan (robot thấp ~67px). Không NPC nào mắt đỏ.
- Tháp Đèn Trụ: 9 ô `tower_0..8` lát 3×3 + cột năng lượng 5 đoạn (màu cổng vùng) vẽ bằng game.

## Nhân vật nữ v2 — nữ tính hơn (2026-10-17, user yêu cầu; GHI ĐÈ "nữ chỉ đổi đầu/tóc/thân hẹp ~6%")
- Phản hồi: bản nữ cũ gần như giống nam (chỉ khác tóc nâu đỏ tối, dáng cứng). Nay nữ có **màu tóc nổi bật**, **váy giáp**, eo thon, viền vàng hồng, môi–mi–má hồng; vẫn giữ tông siêu anh hùng/robot, màu nghề, rig/số khung/fps/clip dùng chung với nam.
- Hộ vệ nữ: tóc hồng sen `#E0457B` (bóng `#A82D5C`, sáng `#FF8DB5`), đuôi ngựa dài + nơ vàng hồng, hai lọn mái ôm má; váy giáp xanh xếp nếp viền vàng hồng `#FF9FB8`; vây mũ vàng hồng.
- Xạ thủ nữ: tóc vàng mật ong `#F2C14E`, bím + nơ cam lớn; váy lá ngắn viền cam răng cưa, nơ cam + nút vàng sau lưng.
- Pháp sư nữ: tóc tím bạc `#E3C4FF` (bóng `#B58AE8`), hai lọn dài ôm mặt, bím kết ruy băng vàng, kẹp sao vàng; váy xòe viền vàng răng cưa + bùa sao, nơ hồng vàng ở eo (hướng ngang).
- Chung: môi `#D63A6E`, má `#FF8DB5` 55%, mi dài; thân hẹp ~10% (trước 6%).
- Nguồn code: `art/src/{guardian,ranger,mage}_f.mjs`; bảng `Design/02-nhan-vat/*/nu/*-female.dc.html` có mục "Cập nhật v2" ở đầu trang (ảnh sprite thật `*-female-v2.png`).

## US/AC/TC + chơi chung + gacha (2026-12-13, Harry)
- **COS-05 / FEATURES-VIRAL 3i "Máy Viên Nang Đom Đóm" (gacha): CHO PHÉP** — Harry 13/12 "cho phép COS-05 gacha". Ghi đè luật cứng "không hộp quà may rủi" (CLAUDE.md dự án) **riêng cho 3i**, theo đặc tả 3i: chỉ dùng điểm kiếm được trong game. Các nơi khác vẫn giữ luật cũ. Khi làm 3i: công bố tỉ lệ, kiểm luật kho ứng dụng (Kids Category) và luật nơi phát hành trong go/no-go (FEATURES-VIRAL §4).
- Team roster MazeGame = roster chung `TEAM_ROSTER.common.md` (roster duy nhất, Harry 13/12).
