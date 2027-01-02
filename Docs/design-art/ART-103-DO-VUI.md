Phiên bản: v1.00 · 2027-01-02

# Hình Phòng Đố Vui (#66, 1.0.3)
Thẻ K-260101-294 · (Designer) Dom (DES-1) · Nguồn: `US-103-PHONG-DO-VUI.md` v1.01 (nhánh `docs/us-093`), mã `wk/103-int` @ `9480da8b`.

- **Tệp mới:** `public/ui/modes/quiz_card.webp`, `quiz_step_1..3.webp` (960×540). Nguồn: `art/scenes/mode_cards/`. Dựng lại: `node art/src/mode_cards.mjs quiz_card quiz_step_1 quiz_step_2 quiz_step_3`.
- Số 1, 2, 3 trên đèn vẽ bằng nét vì AC-103Q-1-2 cần «bật đèn theo số»; ngoài ra không có chữ.
- **Ảnh cỡ thật:** `do-vui-103-co-that.webp` (khung ghép, chưa phải màn của Dev).

| Hình | Kể gì |
|---|---|
| `quiz_card` | Ba bé, ba đèn có số, một gương đang xoay; không có quái. Góc trái trên chừa cho nhãn số bé |
| `quiz_step_1` | Xoay kim tới chấm xanh; gương bên phải đã đúng nên sáng xanh |
| `quiz_step_2` | Bật đèn 1, 2 rồi 3 |
| `quiz_step_3` | Gương và đèn đã sáng, cả đội chạy vào cổng |

## Vật trong phòng: dùng lại, không vẽ mới

| Cần | Dùng | Dev lưu ý |
|---|---|---|
| Gương xoay, ký hiệu đích | `rotor` trong `QuestProps.ts` | Giữ nguyên. Đích là chấm **ngoài** vòng, xong thì kim chỉ vào chấm nên đọc được cả khi không thấy màu |
| Đèn có số, tắt / sáng | `light_pillar_off` / `light_pillar_on` của `tiles_crystal_mine` | Nối như cặp `LAMP` trong `coopProps.ts`; không vẽ thêm ô vuông `node` dưới chân đèn |
| Số trên đèn | nhãn chữ đang có | Cỡ 18 chỉ còn khoảng 9 px ở 667×375. Đề xuất cỡ 32, viền mực 7, tâm số ở y − 50 (trên chóp đèn): cao khoảng 16 px |
| Cổng | `exit_closed` / `exit_open` của `tiles_crystal_mine` | Dùng nguyên |
| Mục tiêu trên HUD | 🪞 0/2, 💡 0/3 theo AC-103Q-2-9 | Không cần hình |

Chọn gạch Mỏ Pha Lê vì đèn lúc sáng màu xanh lơ, khác màu xanh lá của gương đã xong. Sàn mỏ tối hơn phòng trong tranh.

## Lịch sử
- v1.00 · 2027-01-02 · (Designer) Dom · bản đầu, K-260101-294.
