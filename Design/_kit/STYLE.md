# Quy chuẩn bảng thiết kế — Mê Cung Ánh Sáng

Tài liệu nội bộ cho người/agent vẽ các bảng (artboard) trong `Design/`.
Nguồn nội dung game: `Input/me_cung_anh_sang_game_context_v1_1.md` (đọc phần liên quan trước khi vẽ).
Mẫu tham chiếu: `Design/01-dinh-huong-my-thuat/art-direction.dc.html` — copy khung, header, thẻ option, dải spec từ file này. Phong cách VẼ theo mục 3 bên dưới (đã đổi sang hướng ngầu), không theo hình chibi dễ thương cũ trong mẫu.

## 1. Định dạng file (bắt buộc — sai là hỏng im lặng)

Mỗi bảng là 1 file `.dc.html` tự chứa:

```html
<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Tên ngắn của bảng</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&amp;family=Be+Vietnam+Pro:wght@400;500;600;700&amp;display=swap">
<style>
body{margin:0}
</style>
</helmet>
<div style="width: 1600px; height: 1240px; ...root...">
  ...
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1600,"height":1240}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
```

- Giữ NGUYÊN dòng `<script src="./support.js"></script>`.
- Đóng mọi thẻ không-void; mọi attribute có dấu ngoặc kép. SVG: `<path ... />` tự đóng là được.
- Root rộng cố định **1600px**, cao cố định = `$preview.height`. Ước lượng chiều cao đủ cho nội dung (thừa còn hơn bị cắt). Báo lại W×H.
- Style viết inline `style="..."`. `<helmet><style>` chỉ cho `body{margin:0}`.
- Bố cục nhóm phần tử bằng flex/grid + `gap` (không dùng margin giữa anh em). Grid đều cột: `grid-template-columns: repeat(N, minmax(0, 1fr))`.
- KHÔNG emoji. KHÔNG `<iframe>`, script tạo DOM, `innerHTML`. Không mạng ngoài link Google Fonts ở trên.
- `{{hole}}` chỉ là tra cứu, không biểu thức. Bảng tĩnh: không cần hole nào, `renderVals` trả `{}`.
- Mỗi `<svg>` minh họa: `role="img" aria-label="mô tả tiếng Việt"`. SVG trang trí: `aria-hidden="true"`.
- **id trong SVG (gradient, filter, clipPath) phải duy nhất trong cả file**: đặt tiền tố theo bảng + option, ví dụ `gm-a-glow`.
- Tiếng Việt có dấu đầy đủ trong mọi nội dung. Tên file: chữ thường, không dấu, gạch nối, **stem duy nhất toàn dự án** (vd `guardian-male.dc.html`).

## 2. Giao diện bảng (chrome tài liệu)

| Token | Giá trị | Dùng cho |
|---|---|---|
| Nền bảng | `#161A33` | root |
| Thẻ | `#222750`, viền `2px solid #2F3566`, bo 24px, padding 24px | thẻ option, khối spec |
| Ô minh họa | bo 16px, nền theo ngữ cảnh (cỏ/hang/đầm…) hoặc `#1C2045` | vùng vẽ SVG |
| Chữ chính | `#F4F1E8` | |
| Chữ phụ | `#C9C6E0` | mô tả |
| Nhãn nhỏ | `#9EA3D6` | caption, chú thích kỹ thuật |
| Nhấn (đom đóm) | `#FFC857` | eyebrow, badge "Đề xuất", viền thẻ đề xuất |
| Nhấn phụ (bạc hà) | `#7FE0C2` | tag animation/âm thanh |
| Font tiêu đề | `'Baloo 2', 'Trebuchet MS', sans-serif` — 800 | h1 64px, tên option 28px, h2 32px |
| Font nội dung | `'Be Vietnam Pro', system-ui, sans-serif` | 16–20px |

Cấu trúc một bảng (từ trên xuống):

1. **Header**: eyebrow (`02 · NHÂN VẬT · HỘ VỆ`, 15px, chữ hoa, `#FFC857`, letter-spacing .08em) → h1 → 1–2 dòng bối cảnh lấy từ tài liệu Input (`#C9C6E0`, 20px, max-width 1000px).
2. **Hàng option**: 1–3 thẻ `A`, `B`, `C`. Thẻ đề xuất có viền `#FFC857` + badge "Đề xuất" (nền `#FFC857`, chữ `#1B1F3B`). Mỗi thẻ: tên option ("A · Hiệp sĩ lá chắn"), ô minh họa SVG lớn, 3–4 gạch đầu dòng đặc điểm, 1 dòng "Đánh đổi:" trung thực. Option khác nhau thật sự theo một trục gọi được tên (hình khối, chất liệu, tính cách…), không phải 3 sắc độ của một ý.
3. **Dải spec** (grid 3 cột, chung cho mọi option): **Hoạt ảnh** (tên clip · số khung · fps/thời lượng · loop?), **Hiệu ứng (VFX)**, **Âm thanh (SFX/nhạc)**. Viết cụ thể, đủ để làm thật (vd `attack · 6 khung · 14 fps · không lặp · khung 3 = khung gây sát thương`).
4. (Tùy) hàng phụ: bảng màu, biến thể ngày/đêm, các trạng thái.

Không nhồi chữ, không số liệu bịa. Số lấy từ tài liệu Input; số mới (fps, khung) là đề xuất sản xuất.

## 3. Phong cách vẽ SVG — ĐÃ CHỐT: Hướng A "Anh Hùng Ánh Sáng" (vector viền đậm, NGẦU)

Người dùng đã chọn hướng A (vector viền đậm, dựng theo bộ phận rời, rig xương) NHƯNG yêu cầu phong cách **ngầu, kiểu siêu anh hùng / robot / biến hình (cảm hứng Transformers, Ben 10)**, KHÔNG được quá dễ thương gây chán. Ghi đè mọi gợi ý "dễ thương" ở các phần khác.

Bản quyền: chỉ lấy cảm hứng về không khí. KHÔNG mô phỏng đồng hồ Omnitrix, huy hiệu Autobot/Decepticon, nhân vật hay robot cụ thể của thương hiệu nào. Thiết bị biến hình của game là **Lõi Ánh Sáng** (gắn ở ngực hoặc găng tay, hình lục giác/kim cương phát sáng) — thiết kế gốc.

**Hình khối & tỉ lệ**
- Tỉ lệ "chibi anh hùng" 3–3,5 đầu: vai rộng, ngực chữ V, tay chân khỏe, bàn tay/giày to; dáng đứng tấn, tư thế hành động chéo (không đứng thẳng đơ).
- Hình khối góc cạnh: mảng giáp vát, mũ trụ/kính chắn (visor), cầu vai, đường panel kỹ thuật, khớp cơ khí. Tròn chỉ dùng cho khớp và lõi năng lượng.
- Mặt: mắt hẹp sắc, lông mày quyết tâm, miệng cười nửa miệng tự tin; nhiều nhân vật có kính/mặt nạ phát sáng. KHÔNG má hồng, KHÔNG mắt tròn to long lanh.

**Nét & tô**
- Viền ngoài `#14122B`, `stroke-width` 4–5 (chi tiết 2–2,5), `stroke-linejoin="round"`; thêm đường panel mảnh bên trong giáp.
- Tô cel-shading 3 tông cứng: nền + bóng vát (mảng tối ~25%, cạnh sắc, không loang) + highlight cạnh kim loại (dải sáng mảnh).
- Đường năng lượng neon chạy dọc giáp, phát sáng bằng `filter` blur nhẹ hoặc `radialGradient`.
- Bóng đổ dưới chân: ellipse `#000` opacity .3.

**Bảng màu chung (độ tương phản cao)**
- Năng lượng ánh sáng: cyan điện `#2DE2FF`, cam anh hùng `#FF7A1A`, vàng lõi `#FFD23F`, xanh lime `#9BFF3C`.
- Kim loại: thép `#5B6478` / `#8C97AD` / highlight `#DDE6F5`; giáp tối `#232A45`.
- Bóng tối (phe quái bị nhiễm): tím than `#2A1747`, tím độc `#8A2BE2`, mắt đỏ cam `#FF4D2E`.
- Nghề: Hộ vệ = xanh thép + cyan (`#2F6BFF`, `#2DE2FF`); Xạ thủ = xanh lá quân sự + cam (`#2E8B57`, `#FF7A1A`); Pháp sư = tím + vàng lõi (`#6A3DE8`, `#FFD23F`).

**Phe đối địch (quái & boss)**
- Quái = sinh vật/cỗ máy bị **Bóng Tối** nhiễm: robot hỏng, thú giáp cơ khí, golem pha lê, drone, mech côn trùng… mắt phát sáng, vết nứt tím phát sáng. Ngầu và có uy, nhưng KHÔNG máu me, KHÔNG kinh dị (không răng nanh chảy dãi, không xác, không mặt người méo mó).
- Boss = cỗ máy/quái vật khổng lồ, **BIẾN HÌNH giữa các giai đoạn** (ví dụ dạng đi bộ → dạng chiến đấu mở giáp) — đây là điểm nhấn kiểu Transformers.
- Bị hạ: tắt nguồn, vỡ giáp thành mảnh sáng + tia điện, lõi bóng tối bị "thanh tẩy" thành ánh sáng. Không có cái chết.

**Hiệu ứng**
- Phong cách truyện tranh hành động: speed lines, khung chớp sáng góc cạnh, chữ hiệu ứng (BÙM, XOẸT) viết bằng Baloo 2 nghiêng — tùy dùng.
- Vệt chém sắc, sóng xung kích hình nhẫn, tia laser/năng lượng, mảnh giáp văng.
- Màu độ hiếm (luôn kèm chữ nhãn): Thường `#C9D1DE`, Tốt `#2DE2FF`, Hiếm `#B266FF`, Huyền thoại `#FF9F1A` (nhãn "Huyền thoại", khác tiền vàng), Thần thoại `#F2FBFF` viền ánh bạch kim `#9FF3FF`.

**Bảng màu vùng** (tăng độ tương phản, thêm chất công nghệ):
  - Rừng Đom Đóm: lá `#2F8F4E` / `#1F5F38`, gỗ `#6B4A3A`, đom đóm năng lượng `#9BFF3C`, tàn tích công nghệ cổ phủ rêu.
  - Mỏ Pha Lê: đá `#3B4560` / `#262E45`, pha lê `#2DE2FF` / `#B266FF`, máy khoan và đường ray thép.
  - Đầm Lầy Sương: nước `#1F5A55`, bùn `#4A3F2E`, sương `#BFE3DA` opacity .45, nấm phát quang `#FF4D8D`.
  - Thành Cổ Bánh Răng: đồng `#B87333`, sắt `#5B6478`, đèn đỏ cảnh báo `#FF4D2E`, hơi nước.
  - Lâu Đài Nhật Nguyệt: ngày `#FFB627` / đêm `#2B1E6B`, đá trắng `#E6E9F5`, vàng kim `#E6B84A`, năng lượng nhật thực tím–cam.
- Đêm: phủ `#0B0E24` opacity .6 + vùng sáng quanh nhân vật (tối thiểu 4–5 ô) phát từ Lõi Ánh Sáng.

Vẫn phù hợp trẻ lớp 1+: ngầu như phim hoạt hình siêu anh hùng buổi sáng — không bạo lực máu me, không hù dọa.

## 4. Bàn giao

Khi xong, báo lại cho điều phối viên (không publish gì):
- Danh sách file: đường dẫn, `title` hiển thị trên canvas (vd "Hộ vệ · Nam"), W×H.
- Với mỗi bảng: các option (chữ cái + tên) và option đề xuất, 1 câu lý do + 1 câu đánh đổi cho từng option.
