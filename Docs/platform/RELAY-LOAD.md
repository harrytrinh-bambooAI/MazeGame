# Relay Internet chịu được bao nhiêu người chơi cùng lúc

Phiên bản: v1.00 · 2026-12-28 · K-251228-268 · (Dev BE) Justin

## Kết luận ngắn

| Ngưỡng | Số phòng | Số người | Căn cứ |
| --- | --- | --- | --- |
| p95 < 100 ms (đo thật trên Mac) | 300 (hết bậc đo, cũng là trần `maxRooms`) | 900 | p95 = 79 ms ở 300 phòng |
| RAM < 200 MB (đo thật) | 300 (trần `maxRooms`) | 900 | RSS 153 MB ở 300 phòng; trần Fly 256 MB |
| **Ước lượng cho Fly shared-cpu-1x, giữ CPU ≤ ~75–80%** | **~150** | **~450** | CPU là nút thắt; hệ số quy đổi bên dưới |

Số nên nói với chủ dự án: **khoảng 450 người cùng lúc (150 phòng) là mức êm; 600 là sát trần; 900 (trần cấu hình) sẽ nghẽn CPU trên Fly.** Đây là ước lượng, chưa đo trên Fly thật (cấm gọi máy chủ thật trong thẻ này).

## Cách đo

- Công cụ: `node tools/relay/loadtest.mjs --steps 10,25,50,100,200,300` (mặc định mỗi bậc 30 s đo + 5 s khởi động; `--json tệp` để lưu).
- Relay chạy cục bộ cổng 5380, chế độ internet, **một tiến trình Node một luồng** (đúng như Fly: một máy, một tiến trình). Mỗi bậc khởi động lại relay cho sạch RAM.
- N phòng × 3 máy giả (giao thức v6: `create` / `join`, host gửi `hello` + `lock`). Host gửi trạng thái 20 Hz (~600 B); 2 khách gửi input 60 Hz (~40 B), không chỉ định `to` (đi tới host và cả khách kia, tức trường hợp nặng hơn mức cần).
- Trễ khứ hồi: mỗi khách 10 lần/s gắn mẫu; host trả lại ngay cho đúng khách → khách → relay → host → relay → khách. Mẫu tính cả thời gian chờ của máy giả.
- Mỗi máy giả có `Fly-Client-IP` riêng (relay chỉ tin header này ở chế độ internet) để không đụng giới hạn 8 kết nối / địa chỉ; số liệu là tình huống người chơi ở nhiều địa chỉ khác nhau.
- CPU / RSS lấy từ `ps` của tiến trình relay (CPU = chênh thời gian CPU chia thời gian đo). Máy giả chạy ở 1–6 tiến trình con riêng.
- Máy đo: Apple M5, 10 nhân, Node v26.9.0. **Tải máy lúc đo ~8–10 (load average, trên 10 nhân)**: máy đang bận do agent khác, nên relay có thể bị tranh CPU; số đo thiên về xấu, chưa phải điều kiện sạch.

## Kết quả (đo 28/12/2026, mỗi bậc 30 s)

| Phòng | Người | CPU Mac (%) | CPU quy Fly (%) | RSS (MB) | p50 (ms) | p95 (ms) | p99 (ms) | Lỗi `rate` / `busy` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 30 | 3,0 | 6 | 67,1 | 0,6 | 2,9 | 4,4 | 0 / 0 |
| 25 | 75 | 7,0 | 14 | 68,8 | 1,4 | 3,5 | 5,1 | 0 / 0 |
| 50 | 150 | 11,8 | 24 | 71,3 | 1,6 | 3,9 | 5,3 | 0 / 0 |
| 100 | 300 | 23,8 | 48 | 82,8 | 1,9 | 4,8 | 7,3 | 0 / 0 |
| 200 | 600 | 51,8 | 104 (bão hòa) | 114,6 | 4,4 | 16,9 | 37,2 | 0 / 0 |
| 300 | 900 | 75,2 | 150 (quá tải) | 153,1 | 8,5 | 79,3 | 161,9 | 0 / 0 |

Mất mẫu ≈ 0% ở mọi bậc; không có lỗi `rate` (mỗi phòng ~140 tin/s vào, xa mức 500 tin/s) và không có `busy` (300 phòng chạm đúng trần `maxRooms`, không vượt).

## Hệ số quy đổi sang Fly shared-cpu-1x (giả định, nêu rõ)

- **Tốc độ một luồng:** giả định một nhân Mac M5 nhanh gấp **2 lần** một vCPU Fly (Fly dùng nhân máy chủ đời trước, chia sẻ). Nên CPU Fly = CPU Mac × 2. Đây là hệ số kinh nghiệm, **chưa kiểm**; nếu thực tế là 1,5 thì ngưỡng lên ~200 phòng, nếu 3 thì xuống ~100 phòng.
- **Ngưỡng êm:** hàng đợi sự kiện của Node bắt đầu trễ mạnh khi dùng > 75–80% một luồng (khớp số đo: 52% Mac → p95 17 ms; 75% Mac → p95 79 ms). Giữ CPU Fly ≤ ~80% ⇒ CPU Mac ≤ ~40% ⇒ ~150 phòng (CPU tăng ≈ 0,26 điểm % Mac cho mỗi phòng).
- **Cảnh báo:** shared-cpu-1x của Fly là CPU chia sẻ có cơ chế "cho phép bứt tốc rồi bị hạn chế" (theo hiểu biết của tôi: nền ~1/16 nhân, có quỹ bứt tốc). Nếu tải bền hơn quỹ đó, Fly có thể hạn chế CPU nặng hơn hệ số trên; chưa kiểm bằng tài liệu hay máy thật. Muốn chắc phải đo một lần trên Fly thật (ngoài phạm vi thẻ này).
- RAM không phụ thuộc hệ số: RSS ≈ 65 MB nền + ~0,3 MB mỗi phòng; 300 phòng ≈ 153 MB, dưới 200 MB và dưới 256 MB của máy Fly.

## Nút thắt và gợi ý (chỉ gợi ý, không làm)

Nút thắt là **CPU một luồng của relay** (bơm tin: mỗi phòng ~280 tin ra mỗi giây, chủ yếu input 60 Hz của 2 khách), không phải RAM, không phải giới hạn tốc độ, không phải `maxRooms` / 1000 kết nối. Nếu muốn nhiều hơn:

1. Gửi input khách chỉ tới host (`to` = chỗ host) thay vì `*`: bớt khoảng 1/3 số tin ra, mà nội dung host vẫn nhận đủ (cần FE soát vì khách kia có dùng input này không).
2. Giảm tần số input khách xuống 30 Hz hoặc gộp 2 input một tin: CPU gần giảm một nửa ở phần lớn tải.
3. Nâng máy Fly lên `shared-cpu-2x` / `performance-1x`, hoặc chạy nhiều máy (cần ghi nhớ phòng nằm trên một máy, mã phòng phải định tuyến đúng máy; hiện thiết kế là một máy).
4. Đo lại trên Fly thật một lần để chốt hệ số quy đổi trước khi cam kết con số.
