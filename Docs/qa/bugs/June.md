# Bug · June (QT-4) · P6A điều khiển + LAN + đua
Phiên bản: v1.00 · 2026-12-13 · June (QT-4)

Khuôn: `BUG-J-nn | TC | màn | nghề | bước | mong đợi | thực tế | ảnh | mức` (mức: chặn / nên sửa / nhỏ). Ảnh ở `test-results-p6a-june/` (từ `Docs/qa/bugs/` là `../../../test-results-p6a-june/`). Số đo và cách đo ở `Docs/qa/OBSERVE-ControlLanRace.md`. Không có lỗi chặn; LAN (sảnh, cứu, Giúp, rớt, chuyển quyền chủ phòng, bản cũ) không phát hiện lỗi.

| ID | TC | Màn | Nghề | Bước | Mong đợi | Thực tế | Ảnh | Mức |
|---|---|---|---|---|---|---|---|---|
| BUG-J-01 | TC-MOBILE-01-1, TC-UI-03-1 | Mọi mê cung (đo ở Rừng), cảm ứng 667×375 và 932×430 | Xạ thủ | Đặt ngón xuống trong ô bản đồ nhỏ (vùng nửa trái, giữa màn) rồi kéo sang phải như kéo cần ảo | Bé đi theo ngón (cần ảo nhận cả nửa trái màn) hoặc bản đồ không chắn chỗ đặt ngón | Bản đồ lớn mở ra, bé không đi (0 px ở cả 2 cỡ). Bản đồ nhỏ chiếm 123×123 (667) / 140×140 (932) ngay nơi ngón cái bé thường đặt | [667](../../../test-results-p6a-june/ctrl-joy-on-map-667x375.png), [932](../../../test-results-p6a-june/ctrl-joy-on-map-932x430.png) | nhỏ (cần Designer xác nhận chủ ý: bản đồ chạm là mở bản đồ lớn) |
| BUG-J-02 | (HUD kỹ năng khoá; liên quan TC-SKILL, TC-MOBILE-02-1) | Rừng, 667×375 và 932×430 | Xạ thủ cấp 50 | Chạm nút L rồi nút ␣ (nhãn "Nghi thức") khi bé đã cấp 50 nhưng chưa mở nghi thức | Toast nói đúng điều kiện còn thiếu (làm nghi thức) | Toast "Kỹ năng L mở ở cấp 40." và "Kỹ năng Space mở ở cấp 50." dù bé đã cấp 50, nhãn nút ghi "Nghi thức": bé 5–10 tuổi không biết cần làm gì | [667](../../../test-results-p6a-june/ctrl-touch-667x375-L-locked.png), [932](../../../test-results-p6a-june/ctrl-touch-932x430-L-locked.png) | nhỏ (chữ; cần PO/Designer chốt câu) |
| BUG-J-03 | TC-RACE-02-1, TC-RACE-05-1 | 🏁 Đường Đua, ⚡ Hành lang bẫy (Rừng) | Xạ thủ | Vào đường đua 1 hoặc hành lang bẫy 1, nhìn cụm nút phải | Đường đua không có quái nên gọn: chỉ cần nút cần thiết (đi, có thể đánh) | Vẫn hiện K, L ("Cấp 40"), ␣ ("Cấp 50"), E, bình "Máu 3" như màn thường, ở xe mỏ thì khác (chỉ ▲▼) | [bẫy 932](../../../test-results-p6a-june/race-trap1-run-932x430.png), [đua 667](../../../test-results-p6a-june/race-track1-run-667x375.png) | nhỏ (cần Designer xác nhận chủ ý) |
| BUG-J-04 | TC-RACE-01-1 | ⏱ Nhanh (Rừng) | Xạ thủ | Vào ⏱ Nhanh, đọc HUD | Một đồng hồ chính (3 phút có vạch) và mục tiêu ngắn dạng icon | Hai đồng hồ cùng lúc: ⏱ `0:00` + vạch 3 phút ở giữa và "Ngày · còn 5:00" ở phải; mục tiêu là câu dài "Tìm chìa khóa hình lá mở cổng · còn 1 cửa · có 0 chìa" (cùng gốc BUG-A-06) | [667](../../../test-results-p6a-june/race-quick-run-667x375.png) | nhỏ (cần PO xác nhận ngày/đêm có chạy trong Nhanh không) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu, 4 lỗi (nhỏ ×4), không có lỗi chặn | June (QT-4) |
