# K-251228-245 đợt 2 · 17 lỗi UI iPhone còn lại (UR-04–07, 16–21, 23–29)
Phiên bản: v1.00 · 2026-12-28 · Sven (Dev FE)
Nguồn: Docs/design/UI-REVIEW-IP14PM.md · nền feat/0.4.3 (đã có K-244 responsive) · ảnh trước: `before/`, sau: `after/` (932×430 và 667×375, tên `<cỡ>-urNN-….png`). UR-22/30/31 xong ở đợt 1; UR-01–03, 08–15 xong ở K-149.
Kiểm: `tests/e2e/ur_k245_iphone.spec.ts` 28/28 xanh (mỗi UR đã sửa có khẳng định đo; nút ≥ 44 px, không cuộn dọc trang).

| UR | Kết luận | Đã làm / lý do |
|---|---|---|
| 04 | Đã sửa một phần | ▲▼ chữ thành icon `cmp_up`/`cmp_down`, số tabular. Lưới 3 cột cố định đã thử rồi bỏ: nhãn xuống dòng, khung chi tiết cửa hàng cuộn dọc ở 667 (mobile_shell cấm) · `base.tsx`, `styles.css` |
| 05 | Đã sửa | Dòng tổng dưới búp bê không bị cắt: nhãn ATK/DEF/SPD 10 px, ẩn chí mạng / giảm hồi chiêu trên điện thoại ngang (đã ẩn sẵn ≤ 760 px). Thử xuống 2 hàng thì ô búp bê chồng nhau ở 667 nên bỏ · `paperDoll.css` |
| 06 | Đã sửa | Mũi tên, ổ khoá nằm trong ô; khung chọn `outline-offset: -3px` · `paperDoll.css` |
| 07 | Không sửa | Dây nối búp bê là bố cục hình của DES-BAG-01, đổi điểm nối = vẽ lại dây (ngoài phạm vi); đề xuất thẻ cho Designer |
| 16 | Đã sửa một phần | Bỏ "◆" lẻ trong thẻ hàng. Chỉ số 1 cột đã thử rồi bỏ: khung chi tiết cửa hàng ở 667 thành cuộn dọc (mobile_shell cấm). Tên 2 dòng, "Cấp yêu cầu 6", "Ghim để tích góp" 1 dòng: đã hết sau K-244 |
| 17 | Đã sửa một phần | "Đổi người chơi" (bỏ ngoặc); hàng icon 🔄 📖 🏠 🔒 cùng 52×52; "Học chơi" / "Đọc to" cùng cao 52. Chưa thêm nhãn 11 px dưới icon (không đủ chỗ ở 375, nút đã có aria-label) · `screens.tsx`, `styles.css` |
| 18 | Đã sửa một phần | Hết nhãn trùng: công tắc "Bật nhạc", "Bật hiệu ứng"; dòng ID "Mã của bé" + "Đọc mã". Không gộp thanh trượt + công tắc 1 dòng (đổi cấu trúc màn) · `settings.tsx`, `accountId.tsx` |
| 19 | Đã sửa | Thẻ vùng chỉ hiện "Chơi tiếp" khi lượt cốt truyện dở thuộc đúng vùng đang xem · `journeys.tsx`; e2e dựng lượt dở ở Rừng, xem Mỏ Pha Lê |
| 20 | Đã sửa | Tiêu đề 2 tầng (HOÀN THÀNH 13 px / tên màn 18 px + chip Màn·Cấp), "📜 n/m" không rơi dòng, bỏ cụm "🏡 ?" · `victory.tsx`, `wave1b.css` |
| 21 | Đã sửa | "(◆ PET)" thành "(nhiệm vụ Pet)". Ảnh pet trong thẻ đã 48 px từ trước (đã hết) · `base.tsx` |
| 23 | Đã sửa | Đồng xu thưởng ở trạm NPC và màn thắng dùng icon vàng `cur_gold` · `station.tsx`, `victory.tsx` |
| 24 | Đã sửa một phần | Tên thẻ tối đa 2 dòng (hết "…" 1 dòng), bóng mờ mép phải báo còn thẻ để cuộn ngang. Chưa làm vừa 6 cột (cần đổi cỡ thẻ) · `tutorial.css` |
| 25 | Đã sửa một phần | Ẩn thanh tiến độ khi 0 món. Chưa chuyển chip ⭐ lên hàng tab (hàng tab đã đủ 5 nút) · `collection.tsx` |
| 26 | Không sửa | Nhãn NPC vẽ trong cảnh game, HUD là cảnh khác: ẩn theo vùng HUD cần cầu nối kích thước HUD giữa hai cảnh = chức năng mới, ngoài phạm vi; đề xuất thẻ riêng |
| 27 | Đã sửa một phần | Nhãn "Tên người chơi" cách ô nhập 6 px. Ảnh nghề đã 56 px từ trước (khung ảnh có viền trống nên nhìn nhỏ), không đổi · `styles.css` |
| 28 | Đã sửa | Bỏ dấu "·" giữ chỗ khi chưa nhập (vạch dưới vẫn còn) · `parentCorner.tsx` |
| 29 | Đã sửa | Nút "Đi" chỉ còn icon bản đồ, bỏ mũi tên · `base.tsx` |

Lưu ý ảnh: "trước" của UR-21/23 chụp ở cấp 7 (màn khoá), "sau" ở cấp 30 (cheat `level 30`) nên khác nội dung; so chữ bằng khẳng định trong spec.

## Kiểm máy
- e2e mới `ur_k245_iphone.spec.ts`: 28/28 xanh (2 cỡ × 14 màn, có khẳng định đo, nút ≥ 44 px, không cuộn dọc trang).
- Hồi quy cùng đợt: responsive_parity phone932 xanh, mobile_shell MOBILE pixel7 xanh, touch (844) xanh, ur09_10_bag_panels xanh, set_tier_color, audio_settings xanh.
- Còn đỏ: mobile_shell `MOBILE · se 667x375` và `844x390` ở bước `14-shop-detail` (cuộn dọc `div.detail` 364>309). Lỗi này có sẵn trên origin/feat/0.4.3 (đo lại ở worktree nền chưa sửa: cùng 364>309), không do đợt này; đề xuất thẻ riêng cho khung chi tiết cửa hàng.
- tsc 0 lỗi · `check-boundaries` OK · không đụng `src/sim` nên golden 0 khác (không tạo lại).

## Lịch sử
- v1.00 · 2026-12-28 · tạo bảng kết quả · Sven
