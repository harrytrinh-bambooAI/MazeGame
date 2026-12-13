# Bug · Helen (QT-1) · P6A Hộ vệ 6 map
Phiên bản: v1.00 · 2026-12-13 · Helen (QT-1)

Khuôn: `BUG-H-nn | TC | map | nghề | bước | mong đợi | thực tế | ảnh | mức`. Ảnh ở `test-results-p6a-helen/` (từ `Docs/qa/bugs/` là `../../../test-results-p6a-helen/`). Số liệu gốc và cách đo ở `Docs/qa/OBSERVE-HoVe.md`.

| ID | TC | Map | Nghề | Bước | Mong đợi | Thực tế | Ảnh | Mức |
|---|---|---|---|---|---|---|---|---|
| BUG-H-01 | TC-CLASS-06-1 (khiên chỉ đỡ đòn trực diện) | Mỏ, Đầm, Thành Cổ, Lâu Đài | Hộ vệ | Đứng cách quái 3 ô, quay mặt về quái (đẩy 0,25 để đổi hướng), không đánh; chờ quái nện/húc vòng | Đòn từ phía trước giảm ×0,5 (`combat.json › shieldBlock`), như Sói 18 → 9, Tê Tê 20 → 10, Lính Máy 284 → 142 | Các đòn vòng không giảm: Golem Đấm Thạch 81 → 81 (cấp 1) và 32 → 32 (cấp 11), Nấm Chiến Giáp 179 → 179, Lính Khiên 156 → 156, Long Giáp 379 → 417; trong khi Lính Máy Dây Cót (cũng vòng) giảm đúng. Không rõ đòn vòng/AoE có cố ý ngoại lệ không | mineL_golem_dam_shield_telegraph.png, gear_linh_khien_shield_attack.png | nên sửa (hoặc ghi ngoại lệ vào AC; cần PO/BA xác nhận) |
| BUG-H-02 | TC-M4MINE-14-2, TC-M4SWAMP-14-2 | Mỏ, Đầm | Hộ vệ | BFS theo đường đi từ lối ra (X) tới trạm an toàn gần nhất | Có điểm an toàn ngay ngoài cửa | Trạm an toàn gần lối ra nhất cách 26 ô (Mỏ, (33,21) tới (27,3)) và 44 ô (Đầm, (27,27) tới (39,27)); chưa rõ "cửa phòng boss" có phải lối ra X không | doormine_atexit.png, doorswamp_atexit.png | nhỏ (chờ QC xác nhận định nghĩa cửa) |
| BUG-H-03 | (HUD mục tiêu) | Mỏ, Đầm, Thành Cổ, Lâu Đài | Hộ vệ | Vào màn, đọc ô "MỤC TIÊU" | Chữ chìa khóa phù hợp chủ đề vùng, hoặc chung chung | Mọi vùng đều ghi "Tìm chìa khóa hình lá mở cổng · còn N cửa · có 0 chìa" (cả Lâu Đài nhật/nguyệt); mã chữ ở `screens.tsx:172`, `MazeScene.ts:757` ("Nhặt được chìa khóa hình lá!") | night_castle_night.png | nhỏ (cần Designer/PO xác nhận chủ ý) |
