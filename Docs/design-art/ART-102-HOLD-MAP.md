Phiên bản: v1.00 · 2027-01-02

# Hình trong ván «Giữ Cổng» (1.0.2)
Thẻ K-260101-184 · (Designer) Dom (DES-1) · Nguồn: `src/game/view/mech/hold.ts`, `src/sim/holdMap.ts` @ 58bfe7d7; tranh `gate_card` và `gate_step_1..3` (`ART-102-MODE-CARDS.md` v1.00); `TECH-102-GIU-CONG.md` mục 3, thẻ C11.

- **Atlas:** `props_hold`, bundle `core`, 27 khung 64×64. Nguồn `art/src/props_hold.mjs` → `art/tiles/props_hold/`.
- **Dựng lại:** `node art/src/props_hold.mjs` rồi `npm run assets`. Lần này tôi chỉ dựng riêng atlas này rồi ghép vào manifest; atlas khác giữ từng byte.
- **Dung lượng:** máy nét cao (2×) tải thêm 77 KB, máy 1× thêm 43 KB; cả hai bộ trong bản dựng 120 KB. Mọi bé đều tải vì nằm ở `core`.

| Khung | Là gì | Nhận ra bằng hình (không cần màu) |
|---|---|---|
| `gate_whole_0..3` | Cổng lành, 1×4 ô từ trên xuống | Hai trụ đủ bốn cánh thép, màn sáng đặc, lõi lục giác liền |
| `gate_cracked_0..3` | Cổng nứt | Vết nứt đen chạy ngang màn sáng, lõi nứt dọc, trụ trên gãy một cánh, trụ dưới tắt đèn |
| `gate_breaking_0..3` | Cổng sắp vỡ | Lòng cổng thành lỗ tối, chỉ còn mảnh nhọn, lõi vỡ đôi, trụ cụt không cánh |
| `door_0..2` | Cửa quái, 1×3 ô, miệng quay sang phải | Hàm sắt có gai, lòng tối |
| `queue_slot` | Đĩa dưới chân quái đang chờ | Đĩa dẹt sáu cạnh |
| `queue_slot_boss` | Chỗ của trùm nhỏ. **View chưa gọi khung này** | Đĩa dày hơn, có vương miện |
| `zone_<shield, sword, plus>_<off, on>` | Góc trái trên của ô đứng 2×2, ba góc kia lật hình | Trống: viền đứt, lòng tối. Có bé: viền dày, lòng sáng |
| `role_<shield, sword, plus>` | Huy hiệu đỡ, đánh, hồi máu | Khiên, hai kiếm chéo, dấu cộng |
| `road_arrow` | Mũi chỉ đường, hướng phải, xoay khi vẽ | Cùng dáng mũi trên đường trong tranh |

**Màu:** không có cam (bài kiểm quét mọi màu trong nguồn). Mũi tên trong tranh màu cam, trong ván đổi sang tím nhạt của cửa quái để cam chỉ còn là báo đòn.

**Ảnh** (`hold-map-102/`, cỡ điểm ảnh bằng cỡ màn điện thoại)
- `bang_truoc_sau_667x375.webp`, `bang_truoc_sau_932x430.webp`: trước, sau và bản xám.
- `cua_quai.webp`: cửa quái và quái chờ đúng độ phóng trong ván.
- `nam_vung.webp`: đủ bộ trên lối đi của năm vùng, cạnh cửa khoá thường của vùng đó (ảnh ghép, không phải ảnh chụp ván).

## Chỗ còn yếu
- Cổng chỉ rộng 1 ô nên là bản nhìn nghiêng của cổng trong tranh; nhận ra nhờ trụ, màn sáng và lõi vàng, không nhờ vòm.
- Lúc chuẩn bị, ba loại quái đứng che gần hết cửa; chỉ thấy rõ cửa khi chúng đã ra.
- Ô đỡ nằm trên đường nên khi trống vẫn thấy mờ một mũi tên bên dưới, như bản cũ.
- Cửa chỉ có miệng quay phải và cao từ 2 ô; «Giữ Đèn» có cửa hướng khác hoặc 1 ô thì cần thêm khung. Vòng đứng của «Giữ Đèn» (vai `ring`) vẫn vẽ bằng nét như cũ.

## Chưa kiểm
Ván thật (luật chưa nối, ảnh chụp từ trang xem thử với dữ liệu giả, vùng Rừng), máy thật, và chưa thử với bé.

## Căn cứ quyết định
Cắt cổng thành bốn khung vì view đặt một khung mỗi ô: không phải đổi luật hiển thị. Atlas riêng thay vì thêm vào `props_quest` để sau này tách khỏi `core` được, nếu muốn chỉ tải khi vào chế độ này. Tin cậy: cỡ, tên khung, dung lượng cao (đã đo); ba mức cổng đọc được ở bản xám khá (tôi tự soi).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Bộ hình đầu, thay hình tạm của C11 | (Designer) Dom |
