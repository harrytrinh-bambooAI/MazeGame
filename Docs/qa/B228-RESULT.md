# B228 · Ca MOBILE "se 667x375" đỏ ở 13-collection
Phiên bản: v1.00 · 2026-12-27 · June (Tester, QT-4) · thẻ B-K-251227-228 · nền: hotfix/0.7.10-hud-text 2d2b0135

## Kết luận: (b) LỖI SẢN PHẨM, không phải kỳ vọng cũ, không phải môi trường

| Mục | Kết quả |
|---|---|
| Lần 1 · lần 2 (`PW_PORT=5285 npx playwright test tests/e2e/mobile_shell.spec.ts -g "se 667" --workers=1`) | Fail · Fail, cùng 1 lỗi, cùng số đo (`run1.log`, `run2.log`) |
| Đối chứng môi trường: font cho phép qua `server.fs.allow` (0 cảnh báo "outside of Vite serving allow list") | Vẫn Fail, cùng số đo (`ctrl-fontok.log`) → loại (c) |
| Bước khác trong ca | Chỉ 13-collection đỏ; các bước còn lại (01…21) không báo lỗi. Không thấy lỗi `__mca` undefined ở 3 lần chạy này (lỗi đó là chập chờn, chưa tái hiện) |
| Có phải "màn tràn / cuộn dọc ở 667"? | KHÔNG. Không có `tràn ngang`, `bị cắt`, `ra ngoài màn`, `chồng lấn`; chỉ có `nút thấp` |

## Số đo để Dev sửa
- Màn: Căn cứ → tab Bộ sưu tập (`.collection-phone`), điện thoại 667×375.
- Phần tử: 5 nút tab con `button#coll-tab-stamps | keep | skins | decos | album` (`.collection-phone .coll-tabs .chip`), mỗi nút **119×42 px**, ngưỡng luật là ≥ 44 px (CLAUDE.md, spec audit `r.height < 43.5`).
- Nguyên nhân: `src/ui/styles.css` dòng ~2915 (khối "Bộ sưu tập (0.7.8)", commit 912dc0ea, Charlie K-251227-195) đặt `min-height: 38px` + `padding: 3px 2px`, ghi đè `min-height: 44px` của `@media (pointer: coarse)` (dòng ~1486); chữ 2 dòng cho ra 42 px. Sửa gợi ý: `min-height: 44px` (kiểm lại không cuộn dọc ở 667×375).
- Ảnh: `Docs/qa/b228/mobile-se-13-collection.png`.
- Spec không đổi (kỳ vọng ≥ 44 px đúng theo luật hiện hành). Dev FE sửa CSS, rồi chạy lại lệnh kiểm ở trên.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-27 | Tạo | June (QT-4) |
