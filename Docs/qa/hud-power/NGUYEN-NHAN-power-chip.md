# Ô ⚡ chiến lực HUD "lúc hiện lúc không" — nguyên nhân và cách chặn (K-251227-205)

Phiên bản: v1.00 · 2026-12-27 · (Dev FE) Brian · nhánh hotfix/0.7.8

## Nguyên nhân tìm được
| # | Đường dẫn gây trống | Trạng thái |
|---|---|---|
| 1 | `powerKey` (khoá bộ nhớ đệm) sống qua lần `create()` lại của HudScene (xoay máy, đổi cỡ, vào màn mới dùng lại scene). Chữ `powerText` mới tạo thì rỗng nhưng khoá cũ khớp nên không đặt lại số. Đây là lỗi Harry thấy ở 0.7.7: khung viền vàng rỗng. | Sửa ở commit a3eefe5 (reset `powerKey` đầu `create`), bị bỏ ngỏ lần 2 |
| 2 | `if (c)`: khi `app.character` rỗng (tải chậm, khách chơi chung, đổi nhân vật, đăng nhập ID) không có nhánh tính nào, ô để trống mãi. | Sửa lần này |
| 3 | `this.app.service.view(c.id)!.items`: `view()` trả undefined thì ném lỗi TypeError giữa `update()` mỗi khung, dừng cả phần cập nhật còn lại phía sau (máu, vàng…). | Sửa lần này |
| 4 | `characterPower` ném lỗi (dữ liệu đồ thiếu) cũng ném thẳng ra ngoài. | Sửa lần này |
| 5 | Khoá chỉ gồm cấp, đồ, EXP: nếu chữ rỗng vì lý do khác thì không bao giờ tự lành. | Sửa lần này |
| 6 | Tween số nhảy dở khi scene khởi động lại, chữ đã bị huỷ. | Đã chặn: `powerTween = undefined` đầu `create`, hàm `show` kiểm `powerText.active` |

Đã rà và KHÔNG phải nguyên nhân: dòng lọc `t.text` ở `minTextCss` (chỉ đo cỡ chữ, không ẩn chữ), `setVisible` (không chỗ nào ẩn chip ⚡), phông (số và ⚡ hiện ở cả 3 cỡ trong ảnh test).

## Cách sửa (HudScene.update)
- Khoá mới: `c|id|cấp|đồ|exp` khi có nhân vật + kho đồ, ngược lại `h|maxHp|maxMana|atk|def|speed` của anh hùng.
- Thiếu dữ liệu hoặc `characterPower` lỗi → tính `powerOfStats` từ chỉ số anh hùng đang có (cùng công thức). Giá trị không hữu hạn → 0.
- Mỗi khung: chữ rỗng thì tính lại ngay (`|| !this.powerText.text`), nên ô không thể trống quá một khung.

## Kiểm
`tests/e2e/power_chip_matrix.spec.ts` (cổng 5255; ca chơi chung cần `VITE_LAN=1`): mỗi bước khẳng định `powerText` khớp `/^⚡ \d/`, hiện, chip hiện:
mở game, làng, mê cung, đổi cỡ 667↔932↔1920, ván tự do → làng, lên cấp, nhận / tháo / mặc đồ, đổi cỡ giữa lúc số nhảy, tải lại trang, chơi chung host + khách (có đổi cỡ).

## Lịch sử
- v1.00 · 2026-12-27 · tạo mới · Brian
