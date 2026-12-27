# Bug nghiệm thu LAN xã hội 0.8.1 · đợt A
Phiên bản: v1.00 · 2026-12-28
Bản thử: `origin/feat/lan-081` @ 2496a856. Bằng chứng ở `Docs/qa/soc8/ev/` (xem RESULTS-A.md).

| Mã | Mức | AC | Bước tái hiện | Mong đợi | Thực tế | Bằng chứng |
|---|---|---|---|---|---|---|
| BUG-SOC8-01 | Cao | AC-SOC-1-5, 3-2 | A+B đang chơi, C vào phòng (⏳); A bấm ➕, C bấm ✔; đo bằng đồng hồ test từ lúc C chạm ✔ | Cả 3 máy thấy đủ 3 hình ≤ 1000 ms | 1300–2273 ms (A), 1444–2343 (B), 1744–3254 (C) trong 11 lần, 3 cỡ (load 8–25). Mốc: A nhận `invAns` ~0,5–1,0 s; A gửi `start` cho C ~1,3–1,6 s; C dựng maze ~1,7–2,4 s. Dưới tải nên cần đo lại ở máy rảnh, nhưng chặn dưới 1,3 s ở chính host | `ev/log-*.txt` dòng `ac15`/`ac32/15` |
| BUG-SOC8-02 | Trung bình | AC-SOC-1-5, 3-2 | Như trên; mở console A và B lúc C vào | Không lỗi console | Mỗi lần hero thứ 3 vào, A và B mỗi máy ném 1 `Uncaught TypeError: Cannot read properties of undefined (reading 'update')` tại `MazeScene.ts:650` trong `syncViews` (`heroViews[i]` chưa dựng cho hero mới); 3/3 lần ở 932×430. Tự hết sau vài khung | `ev/log-932x430.txt` dòng `ac15 lần N lỗi console`, `ev/run-932x430-t16b.txt` |
| BUG-SOC8-03 | Trung bình | AC-SOC-2-5 | 3 máy trong ván tự do; đưa B và C chồng nhau (cách 17 px trang, C lệch phải); A chạm đúng tâm C | Thẻ của C (người gần điểm chạm nhất); chỉ 1 thẻ | Mở thẻ của B (Sua). `MazeScene.tapMate` (dòng ~630) duyệt `world.heroes` và `return` ở hero đầu tiên lọt vùng chạm (+22 px đệm), không chọn theo khoảng cách | `ev/log-932x430.txt` dòng `ac25`, `ev/ac25-tapC-932x430.png` |
| BUG-SOC8-04 | Thấp | AC-SOC-2-7 | Bắn PointerEvent tại hình bạn: pointerdown, pointerup lệch 11 px sau 60 ms | Không mở thẻ (AC: > 10 px hoặc giữ > 300 ms) | Thẻ mở. Ngưỡng trong `watchMateTaps`: ≤ 12 px và ≤ 400 ms | `ev/log-932x430.txt` dòng `ac27` |
| BUG-SOC8-05 | Thấp | AC-SOC-3-4 | Bé không đội trưởng (B) chạm A trong ván, xem nút ➕ | Nút ➕ xám, icon 👑 | Nút xám, không gửi gì (đúng) nhưng nhãn 🚫 vì `infoCard.tsx` kiểm "đã trong tổ" trước `inviteBlock`; 👑 chỉ ra từ `inviteBlock` (đã xác nhận trả 👑) mà thẻ không bao giờ hiển thị | `ev/log-932x430.txt` dòng `ac34`, `ev/ac34-B-card-932x430.png` |
| BUG-SOC8-06 | Thấp | FC-SOC-2-10 / §4.1 (ngoài 23 AC) | Mở thẻ ở 667×375 và 1180×820, đo chồng lấn với `touch-*` | Thẻ không đè nút điều khiển | 667×375: thẻ phủ `touch-e` 61×7 px, `touch-k` 2×12 px, `touch-potion`, `touch-help`, panel mục tiêu 73×63; 1180×820: phủ `touch-help` 58×85 px (nút Giúp 96×96), mục tiêu 44×93; 932×430 chỉ mục tiêu 8×67. Thẻ không chặn chạm (đóng khi chạm ngoài, game chạy tiếp) | `ev/log-*.txt` dòng `fc210`, `ev/fc210-card-*.png` |

## Quan sát (không tính Fail)
- O-1 (AC-SOC-3-1/3-3 nghĩa thực tế): bạn ⏳ không có hình trong ván nên không chạm mở thẻ được; thẻ chỉ mở cho bạn đã trong tổ, mà bạn đã trong tổ thì ➕ luôn 🚫. Vậy nút ➕ trên thẻ không bao giờ dùng được; mời thực tế đi qua nút ➕ HUD của SOC-7. Đề nghị PO/BA xác nhận AC-3-1 viết lại theo nút HUD.
- O-2 (AC-SOC-3-6): máy cũ ⏳ bị ẩn nút ➕ chứ không xám 🔄 — đề nghị sửa chữ AC.
- O-3 (AC-SOC-3-7): lời mời ở C đóng sau ~15 s khi đội trưởng rớt, không tức thì; trong lúc đó ✔ vẫn bấm được.
- O-4 (AC-SOC-1-6): sau rớt mạng bé phải bấm nút rejoin ở màn mạng; app không tự nối lại.

## Lịch sử
- v1.00 · 2026-12-28 · 6 bug + 4 quan sát từ đợt A · Anna (QT-2)
