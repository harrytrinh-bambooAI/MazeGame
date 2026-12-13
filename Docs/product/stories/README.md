# User Story — quy ước chung
Phiên bản: v1.00 · 2026-12-13 · Jarvis

Thư mục này chứa toàn bộ user story (US) của Mê Cung Ánh Sáng, chia lại từ đầu (13/12/2026). AC và TC viết ở pha sau, **không** viết trong tệp US.

## Tệp
| Tệp | Phạm vi |
|---|---|
| `US-BACKLOG.md` | Toàn game trừ nội dung Vùng 2–5 (M4) |
| `US-M4.md` | Mốc M4: Vùng 2–5 (Mỏ Pha Lê, Đầm Lầy Sương, Thành Cổ Bánh Răng, Lâu Đài Nhật Nguyệt) + hệ thống xuyên vùng của M4 |

## Mã
- Dạng `US-<NHÓM>-<nn>` (nn hai chữ số, đánh liên tục trong nhóm). Nhóm là chữ in hoa ngắn, ví dụ `CORE`, `MAZE`, `LOOT`, `SHOP`, `CRAFT`, `PARTY`, `RACE`, `JUICE`, `KID`, `MOBILE`, `R3D`…
- Mọi US của `US-M4.md` dùng nhóm bắt đầu bằng `M4` (`M4MINE`, `M4SWAMP`, `M4GEAR`, `M4CASTLE`, `M4X` cho xuyên vùng). `US-BACKLOG.md` **không** dùng nhóm bắt đầu bằng `M4`.

## Vai (chỉ dùng các vai này)
Bé (người chơi 5–10 tuổi) · Nhóm bé (2–3 bé chơi chung) · Phụ huynh · Chủ dự án (vận hành, phát hành, nội dung).

## Khuôn mỗi nhóm (epic)
```
## <NHÓM> · <Tên epic> 
Nguồn: <tệp §mục>, …

| Mã | User story | Trạng thái | Bằng chứng | Nguồn |
|---|---|---|---|---|
| US-CORE-01 | Là Bé, tôi muốn … để … | Xong | `src/sim/hero.ts`; test `tests/e2e/core.spec.ts` | PLAN §3 E3 |
```
- **User story**: một câu "Là <vai>, tôi muốn <hành vi> để <giá trị>". Một US = một hành vi kiểm được riêng; cỡ tương đương nhau (≈ 1–3 ngày làm).
- **Trạng thái**: đúng một trong `Xong` · `Dở` · `Chưa`. `Xong` = có code **và** test tự động; `Dở` = có code một phần hoặc thiếu test; `Chưa` = chưa có code.
- **Bằng chứng**: đường dẫn tệp code + tệp test có thật (đã kiểm bằng `ls`/`grep`). `Chưa` thì ghi `—`. Không bịa đường dẫn.
- **Nguồn**: tài liệu sinh ra yêu cầu (PLAN, Input §, FEATURES-VIRAL §, M4-REGIONS §, PROGRESS mục…). Nếu có mã kiểm tra Input §21.1 (CORE-01, SELL-03…) thì ghi kèm.
- Không viết AC, không viết bước test.

## Đầu tệp và cuối tệp
- Dòng 2: `Phiên bản: v1.00 · <ngày> · <agent>`.
- Ngay sau tiêu đề: bảng tổng hợp `Nhóm | Số US | Xong | Dở | Chưa`.
- Cuối tệp: mục `## Giả định` (điểm không rõ trong nguồn, cách đã chọn) và `## Lịch sử` (phiên bản, ngày, thay đổi, ai).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Tạo quy ước US cho P1 | Jarvis |
