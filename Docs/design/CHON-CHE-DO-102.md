Phiên bản: v1.00 · 2027-01-01

# Chọn trò và nơi chơi khi tạo phòng (1.0.2)
Thẻ K-260101-59, bước 1 · (Designer) Heather (DES-2) · trạng thái: chờ Harry duyệt ảnh mẫu, chưa vẽ đủ bộ, chưa lập trình.

- **Mục tiêu:** bé chưa biết đọc chọn được trò và nơi chơi bằng hình, hiểu cách chơi trước khi vào.
- **Nguồn:** lời Harry («luôn có lựa chọn các chế độ, các kiểu map… kèm giải thích và hình ảnh minh họa»); `US-102-CHON-CHE-DO.md` v1.00, đối chiếu lại với v1.01; PD-892..898; `US-102-GIU-CONG.md` v1.02; sảnh thật ở `rc/0.9.9` @ `e5265a96`.
- **Xong khi:** Harry duyệt `harry_chon_che_do.png`; bước 2 vẽ nốt hình ở mục 8.
- **Ngoài phạm vi:** lập trình màn, sảnh ngoài chỗ chọn trò, nội dung «Giữ Đèn» (bước này chỉ chừa khung).

Ảnh trong `Docs/design/chon-che-do-102/`. Mẫu dựng đè lên sảnh thật đang chạy, nên thanh trên, phông, màu là của game.

## 1. Ba màn
| Màn | Component | Bé làm gì | Ảnh (667×375 trên, 932×430 dưới) |
|---|---|---|---|
| A. Chọn trò (lúc tạo phòng) | hàng thẻ trò, ba hình, 🔊, 🔓/🔒, ✔ | Chạm một hình để chọn trò; ba hình bên dưới chỉ luôn cách chơi | `a_chon_tro.webp` |
| B. Chọn nơi chơi (trong phòng, trò Tự do) | lưới vùng, hình to, 🔊, ✔ | Chạm một vùng để xem ở đó có gì đặc biệt | `b_chon_noi_choi.webp` |
| C. Xem cách chơi (phóng to) | ba hình to, câu đọc, 🔊, ✔ | Xem ba hình theo thứ tự, chạm loa để nghe | `c_cach_choi.webp` |
| Thẻ trò (8 trạng thái) | thẻ trò | Nhìn biết thẻ nào đang chọn, đang khoá | `trang_thai.webp` |
| Thanh dưới trong phòng (chủ, chủ ở Tự do, chưa bắt đầu được, khách) | nút ảnh trò, nút ảnh vùng, 🚀, thẻ của khách | Thấy trò và nơi đang chọn, chạm để đổi hoặc xem | `thanh_duoi.webp` |

## 2. Lựa chọn thiết kế
| Chọn | Vì sao | Đã bỏ |
|---|---|---|
| **Cả 5 trò trên một hàng**, không lật trang tới khi có trò thứ 6 | Bé không biết có trang 2; đo thật vẫn vừa 667×375 | 4 thẻ một trang (US): trò thứ 5 bị giấu |
| **Một màn** cho phòng mở: chọn trò + 🔓 + ✔ | Không chọn gì vẫn vào phòng bằng 1 chạm ✔ (AC-102A-1-3 cho tối đa 2) | Hai bước cho mọi phòng |
| 🔒 thì sang bàn phím số có sẵn | Bàn phím cao khoảng 220 px, không đứng chung với thẻ được | Thu nhỏ phím dưới 44 px |
| Ba hình cách chơi nằm ngay dưới thẻ | Chạm là thấy, không thêm bước; chạm vào hình thì phóng to (màn C) | Chỉ hiện trong cửa sổ riêng |
| Trong phòng: một nút có ảnh mở lại cùng bảng chọn | 5 trò + 6 vùng + 🚀 không vừa một hàng dưới | Hàng nút nhỏ chỉ có icon như hiện nay |
| Nơi chơi = lưới bên trái, một hình to bên phải | Hình to mới đủ chỉ cách chơi; ảnh nhỏ giữ để nhận ra vùng | 5 hình nhỏ cạnh nhau |
| Tranh dùng đúng nhân vật, quái, chìa, bẫy, cửa của game | Bé vào ván gặp lại đúng thứ vừa thấy | Vẽ mới hoàn toàn |
| Ô 💚 của Giữ Cổng vẽ thành dấu cộng xanh lá | Luật phong cách: không trái tim | Trái tim xanh |

## 3. Khung và kích thước (CSS px)
Khung trong của `.lobby` đã trừ `--sa-*`. Kiểu mẫu: `mau.css` (chỉ là mẫu, dev viết lại trong `lobby.css`).

| Phần | 667×375 (dưới 21) | 667×375, hai bên 47 | 932×430 (dưới 21) | 932×430, hai bên 59 |
|---|---|---|---|---|
| A: ảnh thẻ khi 5 thẻ | 117×65 | 102×57 | 170×95 | 150×84 |
| A: ảnh thẻ khi 2–3 thẻ / 4 thẻ | 170×95 / 149×84 | chưa đo | 170×95 / 170×95 | chưa đo |
| A: hình cách chơi | 181×101 | 156×87 | 224×126 | 224×126 |
| B: ảnh vùng (lưới 3×2) | 100×53 | 87×46 | 147×79 | 129×69 |
| B: hình điểm riêng | 294×168 | 260×148 | 417×237 | 372×211 |
| C: hình cách chơi | 199×112 | 174×98 | 287×161 | 255×143 |

- Thẻ: viền 3, bo 14, ảnh 16:9 ở trên, dải chữ 28 cao (icon trước, chữ 14 đậm). Rộng tối đa 176, khoảng cách 8.
- Nút dưới cao 48; 🔊 52×64 (màn A), 52×48 (màn B), 72×56 (màn C). Mọi nút ≥ 44×44.
- Từ 6 thẻ: 5 thẻ một trang, ◀ ▶ 48×48 và chấm trang dùng lại `.lb-pager`, đặt vào giữa hàng nút dưới nên thẻ không nhỏ đi. Chưa vẽ mẫu, chưa đo.
- 1 thẻ: rộng 176, đứng giữa.
- Chỉ mở một vùng: vẫn có màn B với một ảnh vùng, hình điểm riêng và loa (PD-894).

## 4. Token (đều có sẵn)
| Dùng cho | Token / lớp |
|---|---|
| Nền thẻ, viền thường, chữ | `--card`, `--line`, `--text` |
| Đang chọn | viền `--cyan`, nền `#1f4d66`, viền ngoài trắng 3, dấu ✓ nền `--lime` (như `.lb-rthumb.on`, `.lb-tick`) |
| Khung đang đứng | viền ngoài `--cyan` 3, cách 2 |
| Loa, số 1–2–3, mũi tên, thẻ của khách | `--gold` |
| Quá số bé | `--orange`, chữ `#1d1030` |
| Nút chính | `.lb-btn.primary` |
| Chữ | `--font`; tên trò ở màn C `--font-title` |

## 5. Trạng thái
### 5.1 Thẻ trò
| Trạng thái | Nhìn thấy (không cần phân biệt màu) | Chạm thì |
|---|---|---|
| Thường | viền mảnh, ảnh đủ màu | chọn + đọc câu |
| Đang chọn | viền dày hai lớp + ✓ góc phải | đọc lại câu |
| Đang đứng (bàn phím, tay cầm) | viền ngoài cách thẻ | Enter như chạm |
| Phòng đông hơn số bé tối đa | nhãn số bé đổi cam + ⏳, **vẫn chọn được** (PD-895) | chọn + đọc câu |
| Phòng ít hơn số bé tối thiểu | thẻ thường; 🚀 mờ 👤+ | chọn + đọc câu |
| Khoá (đang đếm 3-2-1, đang trong ván) | ảnh xám + 🔒 góc phải | không đổi |
| Hình chưa tải | icon trò cỡ to trên nền sọc | như thường |
| Trò lạ từ máy mới hơn | 🔄, không chữ | đọc M8 |
| Khách chưa nhận lựa chọn | ⏳, viền đứt | không |
| Trò chưa ra mắt hoặc cờ tắt | **không hiện thẻ** (AC-102A-4-7) | — |

Ổ khoá chỉ dùng cho «đang khoá», không dùng làm «sắp có». Chạm thẻ không tự trượt hay phóng; giảm chuyển động thì giống hệt ảnh tĩnh. Ba hình luôn hiện cùng lúc.

### 5.2 Dữ liệu × giao diện
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Hàng thẻ trò | 1–5 thẻ một hàng | thẻ không đủ trường bị kiểm dữ liệu chặn (AC-6-5) | bạn thiếu cờ vào: thẻ 🔦 ẩn, về thẻ trước (PD-897) | tên tối đa 3 từ, một dòng | N/A: luôn có 📜 và 🌀 | icon to | icon to | khách không thấy hàng này |
| Ba hình cách chơi | 3 hình có số | nền sọc + icon trò | N/A: hình nằm trong game | N/A: không chữ | N/A: bắt buộc đủ 3 | nền sọc + icon trò | nền sọc + icon trò | khách xem được (màn C) |
| Lưới vùng | vùng đã mở + Làng khi phòng 6 bật | vùng chưa mở không hiện | vùng bị mất: về vùng đầu như hiện nay | tên ngắn ≤ 2 từ | N/A: Rừng luôn có | viền màu vùng + 🗺 | viền màu vùng + 🗺 | khách không đổi được |
| Hình điểm riêng | hình to 16:9 | Làng: dùng ảnh vùng phóng to (PD-894) | N/A: hình nằm trong game | câu tối đa 2 dòng | N/A: có ở cả 5 vùng | nền sọc + tên vùng | ảnh vùng phóng to | khách thấy trong màn C |
| Thẻ của khách | ảnh + 👑 + icon + tên + 🔒 | ⏳ | đổi chủ: giữ nguyên thẻ | một dòng | ⏳ | ⏳ | icon to | chạm mở C; muốn đổi thì đọc M6 |

## 6. Luồng
| Luồng | Bước | Lỗi / quay lại |
|---|---|---|
| Tạo phòng mở | ➕ → A (🌀 chọn sẵn) → ✔ → vào phòng | ✖ hoặc Esc: về danh sách phòng, không tạo |
| Tạo phòng khoá | A → 🔒 → bàn phím 4 số có sẵn → ✔ | ✖ ở bàn phím: về A, giữ trò đã chọn |
| Đổi trò trong phòng | nút ảnh trò ở thanh dưới → A (✔ «Xong», không có 🔓/🔒) | ✖: giữ trò cũ. Đang đếm: nút khoá 🔒 |
| Đổi nơi chơi | nút ảnh vùng ở thanh dưới → B → ✔ | ⬅ 🌀: về A, giữ vùng cũ |
| Khách xem | thẻ 👑 → C (trò Tự do: thêm hình điểm riêng của vùng, xem sau ba hình) | ✔: về phòng |
| Không vào được | 🚀 mờ 🔒 → đọc V9 | đổi trò khác thì 🚀 sáng lại |

Khi B hoặc A mở trong phòng, thanh trên giữ nguyên; nút ⬅ của thanh trên vẫn là rời phòng như hiện nay, nên bảng chọn có nút quay lại riêng ở dưới.

## 7. Phần tử tương tác (cho selector)
| Phần tử | Role | Tên đọc |
|---|---|---|
| Hàng thẻ | radiogroup | Chọn cách chơi |
| Thẻ | radio | tên trò |
| Ba hình (màn A) | button | Xem to cách chơi |
| 🔊 | button | Nghe |
| 🔓 / 🔒 | radio | Mở / Khoá (giữ `create-open`, `create-lock`) |
| ✔ / ✖ | button | Tạo phòng / Hủy (giữ `create-ok`, `create-close`) |
| Lưới vùng / ô vùng | radiogroup / radio | Chọn bản đồ cho cả đội / tên vùng (giữ `lobby-region-*`) |
| ⬅ 🌀 | button | Về chọn trò |
| Nút ảnh trò, ảnh vùng ở thanh dưới | button | Đổi cách chơi / Đổi nơi chơi |
| Thẻ của khách | button | Theo đội trưởng: tên trò (giữ `lobby-follow`) |

## 8. Hình
**Đã vẽ** (nhánh `art/102-mode-cards`, nguồn `art/src/mode_cards.mjs`, ảnh `public/ui/modes/*.webp` 960×540, tổng khoảng 210 KB, chưa nối vào game):

| Tệp | Nội dung |
|---|---|
| `gate_card` | quái đi theo đường, hộ vệ giơ khiên chặn trước cổng sáng |
| `gate_step_1` | chọn chỗ đứng: một bé đã đứng ô khiên sáng, một bé chạy tới ô cung |
| `gate_step_2` | đánh quái trên đường trước khi tới cổng |
| `gate_step_3` | cổng còn sáng, ba anh hùng mừng thắng |
| `region_forest` | lấy chìa khoá lá, vòng qua bẫy gai, tới cửa lá |

**Bước 2** (giờ agent Heather, suy từ 5 tranh vừa rồi mất chừng 5 phút kể cả một lượt sửa, có chừa dư; gồm vẽ, soát, đóng gói; chưa gồm lượt sửa theo góp ý):

| Hình | Số | Nội dung dự kiến | Ước công |
|---|---|---|---|
| Thẻ + 3 bước 📜 Cốt truyện | 4 | đội đi theo đường đèn; nhận việc → làm việc → đèn trụ sáng | 8 phút |
| Thẻ + 3 bước 🌀 Tự do | 4 | cửa xoáy vào mê cung; chọn vùng → tìm chìa → mở cửa ra | 8 phút |
| Thẻ + 3 bước 🔦 Hai Đèn | 4 | một bạn giữ công tắc, bạn kia thắp đèn; đủ ba đèn | 8 phút |
| Điểm riêng 4 vùng | 4 | Mỏ: xe mỏ + công tắc mở cửa pha lê · Đầm Lầy: sương + cầu sửa · Thành Cổ: tường đổi chỗ + phòng xoay · Lâu Đài: gương dẫn sáng + đĩa nhật nguyệt | 10 phút |
| **Cộng** | **16** | | **khoảng 35 phút** |
| Thẻ + 3 bước 💡 Giữ Đèn | 4 | theo `US-102-GIU-DEN.md` (vừa có, chưa đọc) | 8 phút, ngoài số cộng trên |

## 9. AC ↔ màn
Theo US v1.01 (40 AC).

| Yêu cầu (AC, bỏ «AC-102A-») | Màn | Ghi chú |
|---|---|---|
| 1-1, 1-2, 1-3, 1-4, 1-5, 1-6 | A. Chọn trò | mục 5.1, 6, 7 |
| 1-7 | không UI: dev giữ màn hiện nay khi cờ tắt | — |
| 2-1, 2-2, 2-3, 2-5 | A. Chọn trò, C. Xem cách chơi | mục 5.1 |
| 2-4 | A. Chọn trò, C. Xem cách chơi | 🔊 ẩn khi máy không đọc được, hình giữ nguyên |
| 2-6, 2-7 | B. Chọn nơi chơi | hình điểm riêng; bé một vùng vẫn thấy |
| 3-1, 3-2, 3-4 | Thanh dưới trong phòng | thẻ của khách, ⏳ |
| 3-3 | C. Xem cách chơi | trò Tự do: thêm hình điểm riêng của vùng; Làng: không thêm |
| 4-1, 4-2, 4-3 | Thanh dưới trong phòng | khoá 🔒, ⏳ |
| 4-4, 4-5, 4-6 | Thanh dưới trong phòng, A. Chọn trò | 🚀 mờ 👤+ / 🔒, nhãn số bé cam; chạm ⏳ đọc M10 |
| 4-7, 4-8 | A. Chọn trò | ẩn thẻ |
| 4-9 | Thanh dưới trong phòng | giữ nhóm ⭐ hiện có, chưa vẽ mẫu |
| 5-1, 5-3, 5-4, 5-5, 5-6, 5-7 | A. Chọn trò, Thanh dưới trong phòng | dùng lại, không có hình riêng |
| 5-2, 5-8 | Thanh dưới trong phòng | thẻ 🔄 |
| 6-1 | A. Chọn trò, B. Chọn nơi chơi, C. Xem cách chơi, Thanh dưới trong phòng | số đo ở mục 3, 11 |
| 6-2 | A. Chọn trò | 5 thẻ một trang, DQ-1 |
| 6-3 | A. Chọn trò, B. Chọn nơi chơi, C. Xem cách chơi | mục 5.1 |
| 6-4, 6-5 | không UI: dữ liệu và kiểm dữ liệu | khung thẻ dùng chung |
| Giữ Cổng 1-1, 1-2, 1-3, 1-4 | A. Chọn trò, C. Xem cách chơi | `gate_card`, `gate_step_*` |

## 10. Câu còn mở
| Mã | Câu hỏi | Mặc định đang vẽ | Ai chốt |
|---|---|---|---|
| DQ-1 | Năm trò trên một hàng hay bốn trò một trang như US? | Năm trò một hàng | Mia, Celine sửa AC-102A-6-2 |
| DQ-2 | Vùng bé chưa mở: ẩn hay hiện kèm ổ khoá? | Ẩn, như hiện nay và AC-102A-2-6 | Mia |
| DQ-3 | Chọn nơi chơi ngay lúc tạo phòng, hay vào phòng rồi chọn? | Vào phòng rồi chọn (US); màn B dùng được cho cả hai | Mia |
| DQ-4 | Câu đọc của vùng chỉ kể tên đồ vật («Lối rêu, chìa khóa hình lá, bẫy gai»). Đổi thành câu chỉ việc không? Nháp: «Lấy chìa khoá lá để mở cửa, nhớ tránh bẫy gai.» | Giữ câu có sẵn | Mia |
| DQ-5 | Ô 💚 trong ván Giữ Cổng có đổi thành dấu cộng xanh lá cho khớp tranh không? | Có | Mia, Celine sửa US |

## 11. Đã đo và chưa kiểm
- **Đã đo** bằng trình duyệt trên sảnh thật: 26 ca (A, B, C ở hai cỡ màn, có và không có vùng tai thỏ hai bên; A với 2, 3, 4 thẻ; bốn kiểu thanh dưới): 0 nút dưới 44 px, 0 tràn, 0 chồng nhau, 0 cuộn dọc.
- **Chưa kiểm:** máy thật, bé thật có hiểu tranh không, thanh dưới khi có nhóm ⭐, phòng 6 bé, trang thứ hai, tương phản chữ bằng công cụ.
- Luật bên trong Giữ Cổng chưa có bản chạy: nếu map thật khác tranh (dáng cổng, ô đứng) thì sửa tranh.

## Căn cứ quyết định
Đọc US, PD, mã sảnh `lobby.tsx` / `lobby.css`, `regions.json`; chụp sảnh thật trước khi vẽ. Phương án bỏ ghi ở mục 2. Giả định: bé nhận ra nhân vật và đồ vật của game. Độ tin cậy: bố cục cao (đã đo); tranh dễ hiểu khá (chưa thử với bé).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | K-260101-59 bước 1: ba màn mẫu, khung thẻ, 5 tranh đầu | (Designer) Heather |
