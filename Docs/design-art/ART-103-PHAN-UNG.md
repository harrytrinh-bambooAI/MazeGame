Phiên bản: v1.00 · 2027-01-02

# Hình Phản Ứng Hệ (1.0.3): tên clip và số cho Dev
Thẻ K-260101-342 · (Designer) Dom (DES-1) · Nguồn: `US-103-PHAN-UNG-HE.md` v1.02 (AC-103R-2-1 tới 2-3), `src/game/view/reactFx.ts` @ `9ed56e2d`.

Atlas riêng `fx_react` (bundle `core`, khung 128). Dựng lại: `node art/src/fx_react.mjs` rồi `npm run assets -- --only fx_react`.

| Phản ứng | Khoá clip | Khung · tốc độ | Lặp | Khung đứng yên | Dáng |
|---|---|---|---|---|---|
| R1 Hơi Nước | `fx_react.r1_steam.side` | 6 · 8/giây (0,75 giây) | không | 03 | mây thấp, bốn cột hơi uốn |
| R2 Cuộn Lửa | `fx_react.r2_fire_spin.side` | như trên | không | 03 | ba lưỡi lửa xoay chong chóng |
| R3 Giật Lan | `fx_react.r3_chain.side` | như trên | không | 03 | tia gãy góc, hai nút sáu cạnh |
| R4 Thú Bóng | `fx_react.r4_shadow_wolf.side` | như trên | không | 03 | sói bóng phóng ngang |
| R5 Bong Bóng Bay | `fx_react.r5_bubbles.side` | như trên | không | 03 | bong bóng rời bay lên |
| Khung ghép | `fx_react.pair_frame.side` | 1 | không | 00 | hai ổ tám cạnh, chốt giữa |
| Khung ghép, bản R6 Thuốc Lâu | `fx_react.pair_frame_long.side` | 1 | không | 00 | thêm vòng bùa và mũi tên lên |

**Đặt hình**
- Năm hiệu ứng vẽ cho đúng chỗ mã đang đặt: tâm cao hơn chân quái 24, phóng `1.2 / RES`. Khung 03 trùng khung giữa mà `burst` đang lấy khi giảm chuyển động. Đổi chỗ hoặc cỡ thì mây, sói và lưỡi lửa sẽ che thân quái.
- Khung ghép: cũng phóng `1.2 / RES`, tâm đặt ở chỗ nhãn hiện nay (`ev.y - 96`). Hai hình hệ là hai chữ riêng, cỡ 26, tâm lệch −24 và +24, vẽ trên khung; bỏ nền chữ và bỏ ⬆️ vì bản R6 đã có mũi tên.
- Lửa R2 vẽ vừa quanh quái, nhỏ hơn vùng nổ 1,5 ô của luật. Muốn hình đúng vùng thì phóng khoảng 1,8 lần cỡ này, chưa ghép thử cỡ đó.

**Đo (máy, khung 03 trên năm quái của năm vùng):** che thân quái 3–6 % ở R3, 4–12 % ở R2, 4–9 % ở R5, 13–20 % ở R1, 20–21 % ở R4 (phần chân). Cao nhất ở khung khác: R2 khung 00 che 23–29 % trong 0,125 giây rồi mở ra. Độ sáng trung bình mỗi clip chỉ tăng rồi giữ, không khung nào tắt sáng lại nên không nhấp nháy.

**Chưa kiểm:** trên trình duyệt, lúc nhiều phản ứng chồng nhau, và với bé. Hình 🫧 và 🐾 của máy khá nhạt ở cỡ 26; ổ hệ đã đổi sang nền tím vừa để đỡ.

## Căn cứ quyết định
Atlas riêng để không phải đóng lại khung cũ. Giữa hình để trống vì hiệu ứng vẽ trên quái. Thú Bóng là sói vì Người Gọi Thú đã có sói. Giả định: bảng ghép dùng hình đứng của quái thường; quái to hơn bị che ít hơn. Tin cậy: cao về dáng và cỡ, khá về việc bé đoán ra tên.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Năm hiệu ứng, hai khung ghép | (Designer) Dom |
