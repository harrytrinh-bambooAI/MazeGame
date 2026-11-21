# MazeGame — hướng dẫn cho agent

Game "Mê Cung Ánh Sáng" cho trẻ em, PWA điện thoại ngang. **Đọc `Docs/AGENT-HANDOFF.md` trước** (mục lục theo chủ đề: `Docs/README.md`) (tổng quan, lệnh, quy ước, trạng thái, việc kế tiếp), rồi mục cuối của `Docs/PROGRESS.md`.

Quy tắc cứng:
- Trả lời chủ dự án bằng tiếng Việt, ngắn gọn.
- Git (GitHub `origin`, từ v0.2.0): làm trên nhánh `feat/…`/`fix/…`, commit khi đã kiểm, push nhánh rồi mở PR vào `main`; không push thẳng/force-push `main`. Ghi `CHANGELOG.md` mục "[Chưa phát hành]"; khi phát hành nâng `version` (SemVer: MINOR = đợt/tính năng, PATCH = sửa lỗi) và gắn tag `vX.Y.Z`.
- n=1 (một người chơi) giữ giống từng bit: không tạo lại `src/sim/golden/*`.
- Luật phân lớp: `node tools/check-boundaries.mjs` phải sạch; `src/sim` không import ui/game/net, không dùng Math.random/Date.now.
- Giao diện cho trẻ chưa biết đọc: icon trước, chữ ngắn, nút ≥ 44 px, không cuộn dọc ở 667×375 và 932×430, tôn trọng `--sa-*` và giảm chuyển động. Không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không streak.
- Tên nhân vật: Bơ / Sữa / Kem.
- Chạy nhiều agent song song: mỗi agent một nhóm file và một cổng Playwright riêng; bản giao việc ngắn đúng phạm vi; thiếu thông tin thì hỏi agent chính, đừng đoán âm thầm.
