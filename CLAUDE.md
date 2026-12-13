# MazeGame — hướng dẫn cho agent

Game "Mê Cung Ánh Sáng" cho trẻ em, PWA điện thoại ngang. **Đọc `Docs/AGENT-HANDOFF.md` trước** (mục lục theo chủ đề: `Docs/README.md`) (tổng quan, lệnh, quy ước, trạng thái, việc kế tiếp), rồi mục cuối của `Docs/PROGRESS.md`.

Quy tắc cứng:
- Trả lời chủ dự án bằng tiếng Việt, ngắn gọn.
- Git (GitHub `origin`, từ v0.2.0): làm trên nhánh `feat/…`/`fix/…`, push nhánh rồi mở PR vào `main`; không force-push `main`.
- **Mỗi commit phải thêm dòng ghi chú** (tiếng Việt, ngắn, người chơi/chủ dự án hiểu được) vào mục `## [Chưa phát hành]` của `CHANGELOG.md`.
- Phát hành: đổi mục đó thành `## [X.Y.Z] · ngày` (mở mục "Chưa phát hành" mới), `npm version X.Y.Z --no-git-tag-version` (app tự hiện số này), commit, `git tag -a vX.Y.Z`, push kèm `--follow-tags` → GitHub Actions tạo Release từ CHANGELOG. SemVer: MINOR = đợt/tính năng, PATCH = sửa lỗi.
- n=1 (một người chơi) giữ giống từng bit: không tạo lại `src/sim/golden/*` — **trừ 18 kịch bản M4 (Vùng 2–5)** theo PD-418: chỉ tạo lại khi story đã duyệt + báo cáo khác biệt + Ben soát + dòng PD; kịch bản Rừng/Làng/lõi tuyệt đối không đổi.
- Luật phân lớp: `node tools/check-boundaries.mjs` phải sạch; `src/sim` không import ui/game/net, không dùng Math.random/Date.now.
- Giao diện cho trẻ chưa biết đọc: icon trước, chữ ngắn, nút ≥ 44 px, không cuộn dọc ở 667×375 và 932×430, tôn trọng `--sa-*` và giảm chuyển động. Không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp tiền, không streak.
- Tên nhân vật: Bơ / Sữa / Kem.
- Chạy nhiều agent song song: mỗi agent một nhóm file và một cổng Playwright riêng; bản giao việc ngắn đúng phạm vi; thiếu thông tin thì hỏi agent chính, đừng đoán âm thầm.
