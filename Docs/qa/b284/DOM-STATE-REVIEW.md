Phiên bản: v1.00 · 2026-12-28

# Soát hiện trạng giao diện bản 0.8.1 trên trang thật (B-K-251228-284)

(Designer) Dom · theo lời Harry 28/12: "Hãy review lại một loạt hiện trạng của game hiện tại". Harry chơi 0.8.1 trên PC (tay cầm) và iPhone, gặp nhiều lỗi hiển thị.

**Tổng: đã soát 138/147 màn×khổ** (21 màn × 7 khổ: 1440×900, 1920×1080, 1920×1080 có tay cầm, iPad 1180×820, điện thoại ngang 667×375 / 844×390 / 932×430 cảm ứng) + 25 ảnh Harry gửi.
Thiếu 9: màn Thua (cứu hộ) chưa dựng được ở 7 khổ (chỉ có toast "đưa về điểm an toàn"); Sắp xếp ở 667 và 844 (nút bị bảng chi tiết che khi script bấm).
Lỗi **MỚI: 1 Cao · 9 Vừa · 11 Thấp** (21). Gặp lại lỗi **đã có thẻ**: B-278, B-279, B-280 (thêm 2 chỗ), B-281, B-283, L06.

## 1. Kết luận chính (đọc trước)
- **Trang thật, hồ sơ mới tinh: icon đồ đủ.** 196 khung `icons_items` phủ hết mọi món (0 món thiếu khung, đo bằng script ở cả 7 khổ). Icon trống Harry thấy trên iPhone (ô Balo trống, chữ L thay icon chiêu) là do bản cũ còn giữ trong máy: thẻ B-281.
- **Ô Balo trống 1/41 Tiara báo (B-277) không phải món đồ:** đó là nút "Xem thêm (N món)" đứng thứ 41 trong lưới (mỗi trang 40 món, `base.tsx:40`, nút ở `base.tsx:500–504`). Không thiếu icon nào. Đề xuất nhỏ ở D19.
- **Icon trống thật duy nhất:** ô "+vàng" ở màn Thắng và Trạm nhiệm vụ gọi khung `cur_gold`, khung này không có trong `icons_ui` (atlas chỉ có `cur_goldbag`) → D03.
- **Lỗi nặng nhất mới:** thanh "bộ đồ" (12/12 ●●●) nằm **trên** bảng Bán nhanh và Sắp xếp, che chip và nút (D01), ở mọi khổ.
- Toast dựng dọc (B-280) chỉ tái hiện ở 1440 / 1920 / iPad, không tái hiện ở 667–932 (Chromium). Ngoài 4 loại trong thẻ, toast "Lên cấp N!" và "🧥 <món> · Cấp 1" cũng dựng dọc.

## 2. Bảng lỗi
Mức: Cao = chặn thao tác hoặc che nội dung chính · Vừa = khó đọc, dễ hiểu nhầm · Thấp = chưa đẹp, chưa gọn. Ảnh ở `img/`.

| Mã | Màn | Khổ | Mô tả ngắn | Mức | Thẻ | Ảnh | Vị trí code nghi | Đề xuất sửa |
|---|---|---|---|---|---|---|---|---|
| D01 | Balo · Bán nhanh, Sắp xếp | cả 7 khổ | Thanh bộ đồ (nút "12/12 ●●●●●") vẽ **trên** bảng Bán nhanh / Sắp xếp: che chip "Thường", che hàng đầu lưới món. Bé không bấm được chip bị che | **Cao** | MỚI (cạnh B-283) | `D01-p932-ban-nhanh-tim.jpg` · `D01-d1440-ban-nhanh-tim.jpg` · `D01-p932-sap-xep.jpg` · ảnh Harry pc-28 | `setBenefits.css:9` (`button.doll-set` z-index 2, bảng `.doll-set-pop` z-index 3); `.quicksell` / `.sort-panel` (`paperDoll.css:86`) không có lớp cao hơn | Đưa Bán nhanh và Sắp xếp lên lớp phủ của modal (z-index ≥ 10, có nền mờ che Balo), hoặc ẩn `doll-set` khi một bảng đang mở |
| D02 | Bán nhanh | 667→1920 | Chip "Huyền thoại 9/11" tràn ra ngoài viền bảng; ở 667 lưới món tràn phải bị cắt cột cuối | Vừa | MỚI | `D02-p667-ban-nhanh-tim.jpg` · ảnh Harry 9, 10 | `paperDoll.css:111–112` (`.qs-cats` 4 cột bằng nhau + `.qs-cat` `white-space: nowrap`) | Chip: chấm màu độ hiếm + số, tên ở dòng dưới (hoặc lưới 2×2 ở khổ thấp); lưới món `repeat(auto-fill, minmax(44px, 1fr))` |
| D03 | Thắng · Trạm nhiệm vụ | cả 7 khổ | Ô "+vàng" có icon trống (vòng xám) | Vừa | MỚI | `D03-d1440-thang.jpg` | `victory.tsx:153`, `station.tsx:107` gọi `frame="cur_gold"`; `icons_ui` chỉ có `cur_goldbag` (đo trên trang thật: 18 khung tĩnh, thiếu 1) | Đổi sang khung có thật (`cur_goldbag` hoặc icon vàng của HUD); không vẽ art mới |
| D04 | Trận · Balo · Tạm dừng | cả 7 khổ, nặng nhất 667 | Toast tự mặc đồ "🧥 <món> · Cấp 1" mỗi món một toast, chồng 3–5 cái: ở 667 che nửa trái trận (vùng cần điều khiển); trong Balo che chi tiết + nút công cụ; ở Tạm dừng nằm đè nút "Đọc to" | Vừa | MỚI | `D04-p667-tran-hud.jpg` · `D04-d1920p-tam-dung.jpg` | toast 🧥 trong `App.ts` (~dòng 347) + `.toasts` (`styles.css:357`, `:674`) | Gộp thành 1 toast "🧥 Đã mặc 5 món" trong 1 giây; khi đang mở Balo / Tạm dừng thì không hiện; điện thoại: đặt toast giữa trên, tránh vùng cần điều khiển |
| D05 | Trận (toast) | 1440, 1920, 1920 tay cầm, iPad | Toast dựng dọc mỗi chữ một dòng; thêm 2 loại ngoài thẻ: "Lên cấp N!" và "🧥 <món> · Cấp 1". Không tái hiện ở 667 / 844 / 932 | Cao | B-280 (mở rộng) | `D05-d1920p-tran-hud.jpg` · `D05-ipad-tran-toast.jpg` | như B-280 | Gửi Hank cùng thẻ B-280: kiểm cả 2 loại toast này |
| D06 | Cửa hàng | 1440, 1920, iPad, 844 | Tên món xuống 3 dòng hoặc bị cắt: hai món cùng hiện "Áo choàng…" / "Dây Chuyền…", bé không phân biệt được | Vừa | MỚI | `D06-d1440-cua-hang.jpg` · `D06-p844-cua-hang.jpg` | `base.tsx:1048` (`shop-offers`, thẻ 3 cột hẹp) | Desktop / iPad: 2 cột rộng; tên tối đa 2 dòng, không cắt tên (cắt phần "Cấp …" trước); nếu phải cắt thì giữ phần phân biệt (hậu tố bộ: "Bình Minh", "Tinh Tú") |
| D07 | Pet | 667, 844, 932 | Khung chi tiết pet là cột hẹp: "Drone Đom Đóm", "Bay xuyên tường", "+2 → ★1" xuống dòng từng chữ (gần dựng dọc); icon pet ~20 px trong thẻ lớn | Vừa | MỚI | `D07-p667-pet.jpg` | `petDetail.css:2–12` (lưới 76 px + 1fr nằm trong cột phải hẹp) | Khổ thấp: chi tiết pet trải hết chiều ngang dưới lưới pet; icon pet ≥ 40 px |
| D08 | Balo · Bán nhanh (màu độ hiếm) | cả 7 khổ | Màu "Tốt" (#2DE2FF xanh lơ) trùng màu viền "đang chọn" (ô món, tab nhóm, chip đã chọn) → bé không biết món đang chọn hay là món Tốt (B-279 là một biểu hiện). "Thần thoại" #F2FBFF gần trùng "Thường" #C9D1DE | Vừa | MỚI (liên quan B-279) | `D08-p932-balo-chi-tiet.jpg` · `D08-harry-iphone-balo.jpg` | `src/content/data/rarities.json`; viền `.bag-item.selected`, `.chip.selected` | Viền chọn dùng kiểu khác màu độ hiếm (viền trắng dày + nhấc nổi, hoặc vàng); Thần thoại thêm viền gradient / lấp lánh để khác Thường |
| D09 | Balo · Bán nhanh (tên độ hiếm) | cả 7 khổ | Cùng một độ hiếm có 2 tên: chi tiết món ghi "Hiếm", chip Bán nhanh ghi "Tím"; thẻ bộ dùng tên màu ("Xanh", "Tím", "Hoàng kim") | Thấp | MỚI | `D08-p932-balo-chi-tiet.jpg` · `D02-p667-ban-nhanh-tim.jpg` | `base.tsx:310–314` (`name: 'Tím'`) | Một tên cho một độ hiếm ở mọi nơi; cần PO chốt "Hiếm" hay "Tím" |
| D10 | Trận (số bay) | iPhone, PC | Số sát thương, "+5 vàng", "+12 vàng" chồng lên nhau, không đọc được | Vừa | MỚI | `D10-harry-iphone-so-bay.jpg` · `D10-harry-pc-so-bay.jpg` | `FxView.ts:115–130` (`number()` chỉ lệch ngẫu nhiên ±8 px); `MazeScene.ts:919, 995, 1293` | Số mới trên cùng mục tiêu đẩy lên 22 px (xếp hàng); vàng gộp "+17 vàng" ở hàng riêng |
| D11 | Trận (tên quái) | PC | Tên quái, vòng combo "×13" và chữ "KO!" đè nhau khi 2 quái đứng gần | Thấp | MỚI | `D11-harry-pc-ten-quai.jpg` | `ActorView.ts:292` (nhãn Lv / tên); vòng combo | Vòng combo đặt cạnh nhân vật; ≥ 2 quái sát nhau thì chỉ giữ thanh máu, ẩn tên |
| D12 | Danh sách nhân vật | cả 7 khổ (thấy ở PC) | Thẻ nhân vật ghi "· đã dùng cheat": chữ tiếng Anh, nghe như trách bé | Thấp | MỚI | `D12-harry-pc-danh-sach.jpg` | `screens.tsx:409` | Bỏ khỏi thẻ, chỉ ghi ở góc phụ huynh / nhật ký |
| D13 | Căn cứ · Hành trình | cả 7 khổ | Nút ↻ góc trái đè tiêu đề: "Dom · Cấp 23" còn "ı · Cấp 23" ở Căn cứ; "Dom" bị cắt ở Hành trình | Vừa | B-280 (mở rộng: không chỉ "ê Cung") | `D13-d1440-xuong.jpg` · `D16-p932-hanh-trinh.jpg` | như B-280 | Gửi Hank: chừa lề trái header bằng cỡ nút ↻ ở cả 3 màn |
| D14 | Balo · chi tiết món | 667, 844, 932, iPhone | Chữ chỉ số ~9–10 px (Cấp yêu cầu, mốc bộ, so sánh 392→390); phần cuối bị hàng nút Mặc vào / Khóa che ("HP +101" chỉ còn nửa) mà không có dấu còn nội dung | Vừa | MỚI | `D14-p667-balo-chi-tiet.jpg` · `D14-harry-iphone-chi-tiet.jpg` | `base.tsx` (`detail-pane`, `detail-sheet`) | Chữ tối thiểu 12 px; vùng cuộn có bóng mờ ở đáy; hàng nút cố định, không đè nội dung |
| D15 | Balo · dòng chỉ số | cả 7 khổ | "ATK DEF SPD" tiếng Anh; đuôi dòng bị cắt ("✷ 5…") | Thấp | MỚI | `D15-harry-pc-balo-kem.jpg` | chân `paperDoll.tsx` / `charPanel` | Icon + số (⚔ 🛡 👟), không chữ Anh; khổ hẹp cho xuống 2 hàng |
| D16 | Hành trình | 667–932 | Nền dải trên trong suốt: chữ HUD (mục tiêu, "Ngày · còn 4:29") lộ qua sau tiêu đề vùng | Thấp | MỚI | `D16-p932-hanh-trinh.jpg` | `journeys.css` | Nền dải trên đặc hơn (≥ 0,92) |
| D17 | Danh sách NV · Tạo NV · Thắng | cả 7 khổ | Hộp chọn quà boss "🎁 1/3" bật đè cả màn danh sách nhân vật và màn Thắng | Thấp | MỚI (cần PO xác nhận nơi được bật) | `D17-p932-qua-boss-de-danh-sach.jpg` | `App.offerPendingBossPick` | Chỉ bật khi đang ở làng hoặc trong trận, không bật ở màn ngoài |
| D18 | Đang tải (lần đầu) | 1920×1080 | Tải lần đầu ~25 s, chỉ có chữ "Đang tải…", không thanh tiến độ; khi máy bận thì quá 40 s | Vừa | MỚI | `D18-d1920-tai.jpg` | `splash.tsx` (màn loading) | Thanh % theo số atlas đã tải + hình nhân vật; 667–932 tải ~4 s nên chỉ cần ở khổ lớn |
| D19 | Balo · lưới món | cả 7 khổ | Ô "trống" thứ 41 = nút "Xem thêm (N món)" trông như ô đồ trống không icon (trả lời B-277) | Thấp | MỚI | `D19-p932-balo.jpg` | `base.tsx:40` (`PAGE = 40`), `base.tsx:500–504` | Nút "Xem thêm" trải hết hàng, có icon ▼ để không giống ô đồ |
| D20 | Trận · khung Mục tiêu | iPhone, 667–932 | Dòng 2 "2 cửa · có 0 chìa · +3" thò ra sát / ngoài mép trái khung; khung chiếm ~1/4 màn ở iPhone | Thấp | MỚI | `D20-harry-iphone-muc-tieu.jpg` | `HudScene.ts` (chữ mục tiêu, wrap) | Dòng 2 thụt bằng dòng 1; điện thoại: thu gọn mặc định (chỉ dòng đầu, "▼ xem hết" để mở) |
| D21 | Balo · nhóm chiêu (Sách chiêu) | cả 7 khổ | Hàng icon ~22 px kèm số 30 / 40 / 50 không có chú thích; bé không biết số là gì | Thấp | MỚI | `D21-p932-balo-nhom-chieu.jpg` | `base.tsx` (`skill-books`) | Icon ≥ 32 px; số kèm biểu tượng khóa + "Cấp 30" |
| D22 | Bán nhanh | 1440, 1920 | Lưới món chỉ 6 cột, nửa phải bảng trống | Thấp | MỚI | `D22-harry-pc-ban-nhanh.jpg` | `.quicksell` `max-width: min(560px, …)` (`paperDoll.css:86`) + lưới cố định | Cùng đề xuất D02: lưới auto-fill theo bề ngang |
| D23 | Balo · Căn cứ (tab) | cả 7 khổ | Tab nhóm Balo và tab Căn cứ chỉ có icon, không chữ; icon ngôi sao (đồ yêu thích?) và danh sách (đồ đã bán) khó đoán | Thấp | MỚI | `D19-p932-balo.jpg` · `D13-d1440-xuong.jpg` | `base.tsx` (`bag-groups`, tab Căn cứ) | Thêm nhãn 1–2 chữ dưới icon ở khổ ≥ 844, hoặc đọc to tên tab khi chạm |

### Gặp lại lỗi đã có thẻ (không tính vào số MỚI)
| Thẻ | Thấy ở | Ghi chú |
|---|---|---|
| B-278 | mọi khổ | Nhãn chiêu bị cắt: "Khiên …", "Dậm Đ…", "Giáp B…", "Chấn …", "Sét Ch…". Canvas trận nhỏ giữa màn: **không tái hiện** trên Chromium 932×430 (cần iPhone thật) |
| B-279 | 667, 844, 932, 1440, iPad | Chọn "Tím" → mọi món viền xanh lơ (xem thêm D08) |
| B-280 | 1440, 1920, iPad | Toast dọc (D05), nút ↻ đè tiêu đề (D13); ở chế độ tay cầm nhãn "Options / L1" che chữ "Dừng" và số ở ô vật phẩm |
| B-281 | ảnh Harry | Trang thật + hồ sơ mới: 0 icon trống ở đồ (196/196 khung), 0 chữ L thay icon. Ảnh iPhone của Harry (ô trống, "L" ở nút chiêu, so sánh có vòng trống) khớp với bản cũ còn trong máy |
| B-283 | mọi khổ | Thanh combo bộ dài, tràn hai đầu (thấy rõ ở 1440 và PC Harry). Lỗi lớp D01 là chuyện khác |
| L06 (B-272) | 667, 844, 932 | Ô trang bị đè người nhân vật, dây nối cắt qua thân: vẫn còn |

## 3. Không lệch (đã soát, đúng)
- Không màn nào cuộn dọc ở 667×375 / 844×390 / 932×430 (đo `scrollHeight` của trang: 0 ở cả 138 màn×khổ).
- Không có nút DOM nào nhỏ hơn 44 px theo máy đo (các nút trong trận vẽ bằng canvas, không đo được bằng cách này).
- Cài đặt, Tạm dừng, Sảnh Chơi cùng, Tạo nhân vật: bố cục gọn ở cả 7 khổ.
- Icon chiêu ↔ hiệu ứng: không thấy lệch mới ngoài L01–L06 của B-272.

## 4. Cách soát (để chạy lại)
- Trang thật https://me-cung-anh-sang.vercel.app (v0.8.1), mỗi khổ một hồ sơ trình duyệt mới tinh (Playwright Chromium, không service worker cũ). Tạo nhân vật thử "Dom" trên trình duyệt; `dev.grant` + 60 lần nhận quà boss để có đủ đồ; không đụng máy chủ.
- Mỗi màn: chụp JPEG + đo bằng script: cuộn dọc, nút < 44 px, chữ dựng dọc (số dòng ≥ 60 % số từ), chữ bị cắt, nút đè nhau, icon `ph`, ô Balo không icon; cuối mỗi khổ so mọi mẫu đồ với khung `icons_items` thật.
- Tay cầm giả: `navigator.getGamepads` trả 1 tay cầm chuẩn. Màn bị hộp quà boss che được chụp lại sau khi tắt hộp (bằng chứng hộp ở D17).
- Script: `/tmp/dom284/sweep.mjs`, `/tmp/dom284/sweep-late.mjs` (không đưa vào repo). Giới hạn: chỉ Chromium (không WebKit / iPhone thật); Xưởng chỉ ở trạng thái khóa; màn Thua chưa dựng.

## 5. Căn cứ quyết định
- Đã đọc: 25 ảnh Harry (15 iPhone, 10 PC), bản soát B-272 (L01–L06), kết quả B-277 của Tiara, mã v0.8.1 (`base.tsx`, `paperDoll.css`, `setBenefits.css`, `victory.tsx`, `FxView.ts`, `rarities.json`).
- Chọn đo bằng máy + xem ảnh thay vì chỉ xem ảnh: số liệu cuộn / nút / icon lấy từ script, mắt chỉ dùng cho đè nhau, khó đọc, màu.
- Giả định: lỗi chỉ có trên iPhone thật (sập bộ nhớ, canvas nhỏ) để lại cho B-278; độ tin cậy D01–D04, D06, D07, D19: cao (tái hiện ở nhiều khổ, có dòng code); D10, D11: vừa (chỉ có ảnh Harry, không tái hiện bằng script).

## Lịch sử
- v1.00 · 2026-12-28 · tạo bản đầu: 138/147 màn×khổ, 21 lỗi MỚI (1 Cao, 9 Vừa, 11 Thấp), gặp lại 6 thẻ cũ; truy ô Balo trống của B-277 · (Designer) Dom, B-K-251228-284
