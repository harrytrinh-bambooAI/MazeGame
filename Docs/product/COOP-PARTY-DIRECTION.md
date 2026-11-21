# Hướng Co-op tổ đội kiểu MOBA điện thoại (tham khảo Liên Quân) — đề xuất 2026-11-16

Mục tiêu: 2–3 bé **cùng làm nhiệm vụ, cùng lên cấp tổ đội**, không PvP, không chat chữ, không xếp hạng gây so bì.

## 1. Lấy gì từ MOBA, bỏ gì
| Lấy | Cách áp vào Mê Cung Ánh Sáng | Bỏ |
|---|---|---|
| Bảng tổ đội góc trên trái: chân dung + máu + mana + trạng thái của cả đội | 3 ô dọc (mình trên cùng), đổi màu viền khi ngã/cần máu, chấm chiêu lớn sẵn sàng | PvP, 5v5, lane |
| Bộ 3 chiêu + đánh thường quanh ngón cái phải, vòng hồi chiêu | Đã có J/K/L/Space; mở dần theo cấp | Trang bị mua giữa trận |
| **Ping / tín hiệu nhanh** không cần gõ | Bánh xe 4 tín hiệu icon: Đi đây · Giúp tớ · Nguy hiểm · Đã hiểu — giữ nút 📣, kéo chọn; hiện trên bản đồ nhỏ + vang tiếng + đọc to | Chat chữ, voice |
| Mục tiêu chung (trụ/rồng) | Mục tiêu nhiệm vụ chung + boss vùng; cơ chế boss cần 2 vai (nấp cột + đánh lõi) | Giết người chơi |
| Vai trò rõ: đỡ đòn / sát thương / hỗ trợ | Sữa (Hộ vệ) chắn, Bơ (Xạ thủ) xuyên, Kem (Pháp sư) chậm + chữa nhẹ | Meta ép vai |
| Thanh kinh nghiệm đội, cấp đội | **Cấp Tổ Đội** riêng (ngoài cấp nhân vật), nhận XP khi hoàn thành nhiệm vụ cùng nhau | Bảng xếp hạng, MVP xếp 1-2-3 |
| Bảng kết trận | Mỗi bé **một huy hiệu** (Lá chắn / Mũi tên / Ngôi sao) theo việc đã làm, không ai "thua" | Chấm điểm, phạt rời trận |

## 2. Vòng chơi co-op
1. **Lập đội** (mã 4 số, cùng Wi-Fi) → chọn vùng → **nhận nhiệm vụ chung** từ NPC (1 mục tiêu chính + 1–2 phụ, chia vai gợi ý).
2. **Vào mê cung**: quái scale theo số người (đã có `partyScale`); nhiệm vụ phụ cần phối hợp (2 công tắc cùng lúc, một bé dẫn tia sáng một bé mở cổng).
3. **Boss**: cơ chế đòi 2 vai (ví dụ Gấu Rêu: một bé nấp sau cột để gấu húc choáng, bé kia đánh lõi).
4. **Kết nhiệm vụ**: XP tổ đội + huy hiệu từng bé + mở vùng/chiêu phối hợp.

## 3. Cấp Tổ Đội (party level) — đề xuất
- XP đội = nhiệm vụ chung hoàn thành (không tính giết quái lẻ) → tránh "farm" một mình.
- Mốc cấp đội mở **đặc quyền đội**: đỡ bạn dậy nhanh hơn · chia bình máu từ xa · **Chiêu phối hợp** (vd. Tên Xuyên Lá bay qua Vòng Băng → tên băng) · biểu cảm đội · khung chân dung đội.
- Cấp đội gắn với **nhóm bạn** (mã đội cố định lưu máy), không gắn tài khoản online.

## 4. Giao tiếp không chữ
- 4 tín hiệu icon + âm + giọng đọc tiếng Việt. Giới hạn 1 tín hiệu/3 s để không spam.
- Chạm chân dung đồng đội = "Giúp tớ" nhanh.

## 5. Việc kỹ thuật đã có / cần thêm
- Đã có: LAN host-authoritative 3 người, revive, help, partyScale, boss partyPatterns.
- Cần thêm: XP/cấp đội (lưu cục bộ theo mã đội), bánh xe tín hiệu (sự kiện qua relay), bảng tổ đội HUD mới, màn kết nhiệm vụ, chiêu phối hợp (sim), nhiệm vụ phụ 2 vai.

Bản vẽ: Figma `MazeGame` → trang "Co-op tổ đội".
