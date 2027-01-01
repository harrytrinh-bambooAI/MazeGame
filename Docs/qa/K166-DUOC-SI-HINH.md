# K-260101-166 · 20 ô hình Dược Sĩ + 4 ca đổi nghề hai máy còn nợ của thẻ 115
Phiên bản: v1.00 · 2027-01-02 · (Tester) Anna (QT-2)

## Kết luận
- **24 dòng: 21 Đạt · 3 Đạt* · 0 Không đạt · 0 Chưa chạy.** Đạt* = đạt, kèm một điểm cần người có quyền xem (ghi ở dòng đó).
- Phần A (20 ô): 18 Đạt · 2 Đạt*. Không thấy hình tạm thay icon, emoji thay hình hay hình của nghề khác ở 10 điểm.
- Phần B (4 ca): 3 Đạt · 1 Đạt*. **Cả 4 ca đều có bước làm bằng lệnh** (lý do ghi ở từng dòng), nên không coi là đã thử trọn bằng giao diện.
- Không mở lỗi mới.

## Cách chạy
- Mã `origin/rc/1.0.0` @ `868bdb90`, vite dev, Chromium giả lập cảm ứng 667×375 và 932×430, chạy bằng kịch bản Playwright riêng (không phải bài test). Relay cục bộ mã rc `ws://127.0.0.1:5393/lan`, ID thử.
- Phần A mở `?cls3`, Dược Sĩ **nam**. Phần B bật `HERO_GATE.live` trong trang (bản rc còn `HERO_PICK_LIVE = false`).
- Đọc tên khung: ảnh giao diện đối chiếu toạ độ nền với bảng khung atlas; hình trong ván đọc `texture.key` / `frame.name` / tên clip. Quái được đặt sẵn, thắng ván bằng hook thử.
- Không tính bài tự động nào là Đạt cho Phần A. Chỉ ca 7-5 có nhật ký `42 passed`.

## Phần A · TC-097-11-1 (10 điểm × 2 cỡ)
Bảng ảnh: `k166/A-667.jpg`, `k166/A-932.jpg`.

| # | Điểm | Khung / tệp hình đọc được | 667×375 | 932×430 |
|---|---|---|---|---|
| 1 | Sảnh / thẻ nghề | atlas `alchemist_m-0`; `icons_portraits/alchemist_male` | Đạt | Đạt |
| 2 | Chân dung HUD | `icons_portraits/alchemist_male` | Đạt | Đạt |
| 3 | Chân dung đội (sảnh, dải đội trong ván; hai máy) | `icons_portraits/alchemist_male` | Đạt | Đạt |
| 4 | Nút J, ba vũ khí | `icons_skills/atk_potion_flask`, `atk_cauldron`, `atk_bubble_blaster` | Đạt | Đạt |
| 5 | Popup đòn thường, ba vũ khí | cùng ba khung ở ô 4 | Đạt ⁽¹⁾ | Đạt ⁽¹⁾ |
| 6 | Nút chiêu, đủ 10 chiêu | `icons_skills/kit_alchemist_doc_10..50`, `kit_alchemist_y_10..50` | Đạt ⁽²⁾ | Đạt ⁽²⁾ |
| 7 | Đạn từng vũ khí | `fx_weapons.flask_lob`, `fx_weapons.bubble_shot`; Vạc không có đạn: `alchemist_m.attack_hammer` + `alc_bubble_pop` | Đạt | Đạt |
| 8 | Hiệu ứng trúng | `fx_weapons.alc_bubble_pop` (cả ba vũ khí) | Đạt ⁽³⁾ | Đạt ⁽³⁾ |
| 9 | Hạt hạ quái | hạt `#b6f03c`, mảnh `#d9ff5a` (hệ Độc); texture `ph_spark` | Đạt* ⁽⁴⁾ | Đạt* ⁽⁴⁾ |
| 10 | Màn kết quả (một mình và đội) | `alchemist_m-0`; `vic-mate` = `icons_portraits/alchemist_male` | Đạt | Đạt |

1. Popup đòn thường chỉ mở được bằng **rê chuột khi cài đặt «Nút cảm ứng: Tắt»**. Trên điện thoại, giữ J là đánh liên tục, không có popup (chung mọi nghề). PO xem có cần không.
2. Dược Sĩ cấp 1 chưa có chiêu, nên chiêu được gắn vào ô bằng lệnh. Lượt chụp 932 đầu tiên thiếu 3 trong 4 ảnh (ô bị trả về khoá trước khi chụp); đã chụp lại, đọc khung trước và sau mỗi ảnh. Chiêu dạng Vạc / Ống không có icon riêng, dùng icon chiêu gốc.
3. Ảnh Vạc lượt đầu ở 932 lẫn một bình còn bay, đã chụp lại với đúng Vạc (clip `attack_hammer`, nút J hình vạc).
4. Hạt là ô vuông nhỏ vẽ bằng mã, tên texture `ph_spark`, dùng chung mọi nghề; `DUOC-SI-ART-097` mục 2 chỉ quy định màu và màu đúng hệ Độc. TC ghi «0 hình [tạm]»: Dom / PO chốt hạt này có bị tính là hình tạm không.

### Kèm: cùng kiểu thiếu hình ở nghề khác (chỉ soi chân dung, không quét đủ)
- `icons_portraits` **không có khung gốc `assassin_male` / `assassin_female`** (chỉ có `_bo`, `_sua`, `_kem`). Game đang cắt đầu từ atlas Sát Thủ để thay (`src/ui/icons.tsx`, K-596), nên bé không thấy ô trống.

## Phần B · 4 ca hai máy
Bảng ảnh: `k166/B.jpg`.

| Ca | Kết quả | Đã thấy | Chỗ làm bằng lệnh, vì sao |
|---|---|---|---|
| TC-100-8-2 (giữ chỗ trong sảnh) | Đạt | (a) trước ván đầu, 667: bấm «Đổi» sang Pháp sư được, máy chủ thấy Pháp sư, vẫn đủ 2 bé; «Thử» là «🔒👫 Thử», không vào Phòng Thử, không rời phòng; rời phòng thì «Thử» vào đúng Pháp sư | Vào phòng khi đang mở Bệ bằng lệnh (theo PD-986..992, US-100 v1.06: không cần dựng bằng giao diện). (b) sau ván **không chạy** |
| TC-100-8-3 (Gợi ý Lối, «Thử 3 phút») | Đạt | (a) làng chung 667 + 932, (b) chờ ⏳ 667, (c) đếm 3-2-1 667 + 932, (d) giữ chỗ 667 + 932: nút «🔒👫 Thử»; chạm và Enter đều không vào phòng, không rời tổ / phòng, kết quả Gợi ý còn nguyên | Không trạng thái nào mở được màn Gợi ý bằng giao diện, xem Q-1. (a) mở Balo bằng lệnh; (b) ép cờ `inVillage`; (c)(d) mở Gợi ý bằng tay rồi vào phòng thật qua relay bằng lệnh. Lệnh `enterPractice` ở (a) trả `false`. **(b) 932 chưa chạy.** Không thử tay cầm thật (chỉ Enter) |
| TC-100-8-5 (có bạn khi bảng đang mở) | Đạt* | 667. Bệ: có bạn thì nút tự thành «🔒👫 Thử», chạm không vào, tổ còn 2; rời thì «Thử» mở lại, vào được, không tải lại. Gợi ý: có bạn, chạm / Enter không vào, toast «Rời phòng rồi thử nhé»; rời thì chạm là vào. **Nhưng nút trên Gợi ý không đổi sang 🔒 khi bảng đang mở** (đóng mở lại thì 🔒) | Vào và rời phòng bằng lệnh: đang mở Bệ / Gợi ý một mình thì giao diện không có đường nào đưa bé vào tổ. Chưa chạy 932; «chủ bấm đếm» gộp ở 8-3 (c) |
| AC-100-7-5 (đổi đồ dở thì khoá đổi nghề) | Đạt (bằng lệnh) | `heroChange.test.ts` + `heroChangeGaps.test.ts` trên `868bdb90`: `Tests 42 passed (42)` | Đổi đồ chỉ mở trong sảnh, Bệ chỉ mở ở làng: không tới cùng lúc được (PD-986..992). Không chạy trên hai trang |

Số mã PD và US ở hai dòng trên lấy theo tin của Jarvis, tôi không đọc lại văn bản PD.

## Câu hỏi / việc cho người khác
- **Q-1 (PO Mia, QC June):** TC-100-8-3 đòi «Thử 3 phút» hiện 🔒 ở 4 trạng thái, nhưng bé không mở được màn Gợi ý ở trạng thái nào: trong tổ thì Balo khoá; chờ ⏳ ở làng thì Trấn Phái **không có nút 💡** (`inVillage=false`); đếm và giữ chỗ thì đang ở sảnh. Khoá vẫn an toàn. Sửa TC, hay bé chờ ⏳ phải có nút 💡?

## Chưa kiểm
- Dược Sĩ nữ; bé Sữa / Bơ / Kem đổi nghề; máy thật, mạng thật.
- Phần «vitest quét» và «danh sách ngoại lệ, cổng in số ngoại lệ» của TC-097-11-1.
- 8-2 (b) sau ván; 8-3 (b) ở 932; 8-5 ở 932; tay cầm thật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Bản đầu: 20 ô Phần A, 4 ca Phần B | (Tester) Anna |
