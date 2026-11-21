# Đề xuất nâng cấp đồ hoạ, giao diện, khung game (bản đề xuất — chưa làm)

Tham chiếu: game MOBA điện thoại (Liên Quân) cho cách bố cục chơi + style **06 Neon** (`Design/StyleExplore/06-neon.png`) + token thật của game (`src/ui/styles.css`, `Design/_kit/STYLE.md`).
Ảnh hiện trạng để đối chiếu: `Docs/guides/guide-shots/phone-maze.jpg`.

## 1. Review: vì sao chơi thấy nghèo và chán

| # | Vấn đề đang thấy | Hậu quả |
|---|---|---|
| 1 | HUD là các khung chữ nhật phẳng, nút Dừng/Balo/Gợi ý dùng chữ, mỗi màn một kiểu viền/bo | Không có "bản sắc"; sảnh, túi đồ, tổ đội, HUD nhìn như 4 game khác nhau |
| 2 | Nút kỹ năng (J/K/E/Máu) chỉ có **chữ phím + tên**, không có icon chiêu; không có mô tả | Trẻ không hiểu chiêu làm gì; không có cảm giác "học chiêu mới" |
| 3 | Nút khoá ghi "Cấp 40/50" bằng chữ xám | Không tạo mong đợi; không thấy chiêu sắp có |
| 4 | Hình đã vẽ (nhân vật, quái, boss, vật phẩm, truyện) gần như **không xuất hiện trong lúc chơi**: NPC nói chuyện chỉ là hộp chữ, nhận nhiệm vụ không kể gì về boss | Phần đầu tư nghệ thuật bị lãng phí; thiếu động lực đi tiếp |
| 5 | Mô tả chỉ xem được trong menu; không có thẻ thông tin khi chạm/rê vào | Người chơi phải đoán |
| 6 | Cảnh chơi tối, nền đơn điệu, hiệu ứng đánh/trúng ít "đã" | Cảm giác chiến đấu nhẹ |

## 2. Hệ giao diện thống nhất "Neon Hero" (một bộ cho mọi màn)

- **Nền**: `--bg #14122b`, nền màn có lưới mạch sáng mờ (như 06 Neon), vignette tối góc.
- **Khung**: một kiểu duy nhất — viền neon 2 px (cyan = thường, cam = chính, vàng = hiếm/boss), góc vát 45° ở 2 góc (không bo tròn tuyệt đối), nền kính `#222750` mờ. Thay cho 5 kiểu bo khác nhau hiện nay.
- **Nút**: 3 loại cố định — *Chính* (cam, chữ tối), *Phụ* (nền `#1c2045`, viền `--line`), *Nguy/khoá* (xám, có ổ khoá). Mọi nút ≥ 48 px, icon trước chữ.
- **Phân màu có nghĩa**: cyan = di chuyển/dụng cụ, cam = tấn công, tím = phép, đỏ = máu/nguy hiểm, vàng = thưởng. Độ hiếm: xám / xanh dương / tím / vàng (có thêm hình dạng viền để không chỉ dựa vào màu).
- **Chữ**: Baloo 2 cho tiêu đề và số, Be Vietnam Pro cho chữ thường (đã dùng sẵn).
- **Bộ icon**: một bộ nét dày đồng nhất (kỹ năng, trang bị, chỉ số). Hiện icon vật phẩm đã có trong atlas; cần thêm bộ icon chiêu thức.

## 3. HUD chiến đấu kiểu MOBA điện thoại

Bố cục theo thói quen ngón cái (như Liên Quân), vẫn không cuộn ở 667×375 và 932×430:

- **Trái dưới**: cần điều khiển, thả nổi theo ngón tay, vòng ngoài sáng khi đang chạy.
- **Phải dưới (vòng cung quanh nút đánh)**: nút đánh thường to nhất; 3 nút chiêu xếp cung quanh nó; nút hồi máu và nút "dùng" nhỏ hơn ở ngoài rìa.
- **Nút chiêu**: icon chiêu lớn ở giữa, phím nhỏ ở góc, **vòng hồi chiêu quét tròn + số giây**, chấm cấp chiêu, rung nhẹ khi sẵn sàng. Nút chưa mở: icon mờ có ổ khoá + "Cấp 40" nhỏ, chạm vào thấy xem trước chiêu.
- **Thẻ mô tả chiêu**: máy tính rê chuột; điện thoại **giữ ngón 0,4 giây** (không kích hoạt chiêu) → thẻ nổi hiện tên, icon lớn, vẽ vùng đánh, sát thương, hồi chiêu, mana, 1 câu mô tả ngắn + nút 🔊 đọc to (đã có read-aloud). Thả ra là biến mất.
- **Góc trên trái**: chân dung nhân vật + vòng cấp, thanh máu/mana dày hơn, thanh kinh nghiệm mảnh dưới. **Tổ đội**: 2 chân dung nhỏ của bạn kèm thanh máu và dấu ngủ 💤 khi ngã (thay cho chữ).
- **Góc trên phải**: bản đồ nhỏ tròn/vát, ghim đồng đội và đích. Mục tiêu thu thành 1 dòng + icon; bấm mở rộng.
- **Dải trên giữa**: Dừng / Balo / Gợi ý đổi thành 3 nút icon nhỏ (không chữ), gọn hơn.
- **Phản hồi chiến đấu**: số sát thương nổi, rung khung khi trúng, vệt chém, nổ nhẹ khi diệt quái, vòng báo trước của quái giữ nguyên (đã tốt).

## 4. Khung "Thẻ giới thiệu" để khoe hình đã vẽ

Một khung dùng chung cho nhân vật, quái, boss, vùng, vật phẩm, NPC:

- Bên trái: **hình lớn** (chân dung/boss/ảnh vùng), viền theo loại; bên phải: tên, vai trò, 3 chỉ số icon, 2 dòng đặc điểm, nút xem tiếp (◀ ▶).
- Boss: thêm thanh "điểm yếu" và chiêu nguy hiểm kèm biểu tượng.
- Vật phẩm: viền độ hiếm, so sánh với đồ đang mặc (mũi tên xanh/đỏ).

## 5. Dùng hình đã vẽ trong cốt truyện và nhiệm vụ

| Tình huống | Hiện cái gì | Nguồn hình có sẵn |
|---|---|---|
| Nói chuyện với NPC | Chân dung lớn bán thân bên cạnh hộp thoại, đổi biểu cảm, tên và vai trò | `art/src/npcs.mjs`, `portraits.mjs` |
| Nhận nhiệm vụ lớn / dẫn tới boss | **Trang truyện 1 khung** (tranh boss + 2 câu kể), có thể lướt, đọc to | `Design/Comic`, `Story/*.png`, ảnh boss `guide-shots/boss-*` |
| Lần đầu thấy boss | Màn "giới thiệu boss" 2–3 giây: tên, tranh, 1 câu | Thẻ giới thiệu (mục 4) |
| Nhật ký / Sách truyện | Tab "Truyện": các trang đã mở, trang khoá còn bóng mờ | Comic tập 1 |
| Vùng mới mở | Tranh toàn cảnh vùng + tên + boss cuối | `guide-shots/region-*` |
| Sách quái | Đã có bộ sưu tập; thêm tranh lớn + nơi gặp + mẹo đánh | Sprite quái |
| Kết thúc ván | Thẻ 3 đom đóm kèm tranh boss/khoảnh khắc | thẻ D1 đã có |

Mọi trang truyện: icon trước, tối đa 2 câu, nút đọc to, bỏ qua được.

## 6. Tổ đội, nhân vật, cảm ứng

- **Tổ đội** (đã vẽ: `Design` canvas "Lập đội"): 3 ô nhân vật lớn, mã 4 số trên đầu, danh sách bạn cùng Wi-Fi + nút Mời, chọn bản đồ ngay ở đó. Nút "Chơi cùng" đặt ở màn chọn bản đồ (**đã làm**), kèm thẻ hướng dẫn (**đã làm**). Mời qua LAN cần làm thêm ở máy chủ.
- **Nhân vật** (đã vẽ: "Nhân vật và túi đồ"): ô trang bị quanh nhân vật, lưới túi viền độ hiếm, 3 chỉ số icon lớn, bộ trang bị hiện "2/3".
- **Cảm ứng**: kích thước nút theo cỡ ngón (cài đặt: nhỏ/vừa/to), kéo để dời vị trí nút (lưu), chế độ thuận tay trái.

## 7. Đồ hoạ khung trò chơi

Lộ trình đề xuất, rẻ trước đắt sau (khớp `RENDER3D.md` và `FEATURES-VIRAL.md §7`):

1. **Thêm ánh sáng và hạt** trong engine hiện tại: đèn neon trên tường/cửa, bóng đổ mềm, bụi sáng, màu theo vùng. Ít rủi ro, thấy khác ngay.
2. **Hiệu ứng chiêu thức** có icon + màu theo hệ (cùng bộ icon ở mục 2).
3. **Làm lại bộ khung UI** theo mục 2 (một lần cho mọi màn).
4. Bản 3D three.js: chỉ khi có hoạ sĩ 3D; chưa nên làm trước 1–3.

## 8. Thứ tự đề xuất

1. Bộ khung + nút + icon thống nhất (nền cho mọi thứ khác).
2. Nút chiêu có icon, hồi chiêu vòng tròn, thẻ mô tả khi giữ.
3. Thẻ giới thiệu + chân dung NPC trong hộp thoại.
4. Trang truyện boss khi nhận nhiệm vụ.
5. HUD tổ đội và bản đồ nhỏ.
6. Ánh sáng/hạt và hiệu ứng chiêu.

Rủi ro: cần hoạ sĩ vẽ bộ icon chiêu (~30 icon); trang truyện cần bám bible (lời thoại nguyên văn từ kịch bản); mọi màn phải giữ luật không cuộn, nút ≥ 44 px, `--sa-*`, giảm chuyển động.
