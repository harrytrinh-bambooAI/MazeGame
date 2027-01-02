Phiên bản: v1.00 · 2027-01-02

# Tranh màn chọn trò (1.0.2): phiếu tự chấm 20 hình
Thẻ K-260101-68 · (Designer) Heather (DES-2) · Nguồn: `CHON-CHE-DO-102.md` v1.00, `US-102-CHON-CHE-DO.md` v1.05, `US-102-GIU-DEN.md` v1.05 (nhánh `docs/us-093`). Harry chưa trả lời H-66.

- **Tệp:** `public/ui/modes/<tên>.webp`, 960×540, không chữ; nguồn SVG `art/scenes/mode_cards/`. Tên khớp `modes.json` ở `feat/102-modes`; bốn hình vùng theo mẫu `region_<mã vùng>`.
- **Dựng lại:** `node art/src/mode_cards.mjs` (cả bộ) hoặc thêm tên hình để dựng riêng. Đổi kiểu cả bộ thì sửa các hàm chung trong tệp đó.
- **Dung lượng:** 20 hình 756 KB, cả 25 hình 965 KB. Không nằm trong danh sách tải trước (`vite.config.ts` bỏ `ui/modes/`); màn chọn tự nạp khi mở, xem rồi máy tự lưu. Mất mạng khi chưa xem lần nào thì hiện icon to (AC-102A-2-5).
- **Ảnh cỡ thật:** `mode-cards-102/bang_co_that_667x375.webp`, `bang_co_that_932x430.webp` (khung mẫu, chưa phải màn của Dev).

«Hiểu» là tôi tự đoán khi nhìn ở cỡ thẻ, **chưa thử với bé**.

| Hình | Kể gì | Hiểu | Chỗ yếu |
|---|---|---|---|
| `story_card` | Bơ, Sữa, Kem đi theo đường đèn tới đèn lớn | Khá | Ở cỡ nhỏ chỉ thấy «đi tới đèn», không thấy «chuyện» |
| `story_step_1` | Bác Lâm chỉ bảng: có đường tới đèn trụ | Khá | Bảng nhỏ ở 181×101 |
| `story_step_2` | Kem và Sát Thủ đánh quái chắn đèn tắt | Tốt | Việc trong truyện nhiều loại, hình chỉ nêu đánh quái |
| `story_step_3` | Đèn sáng, cả đội mừng | Tốt | Gần giống bước 3 của Giữ Đèn |
| `free_card` | Ba bé trước mê cung, lối ra xanh ở cuối | Tốt | Không |
| `free_step_1` | Chọn một trong năm vùng | Tốt | Mũi tên vàng là «chọn», bé có thể tưởng chỉ vào được vùng nấm |
| `free_step_2` | Đi theo lối tới chìa khoá | Tốt | Bé trong hình nhỏ |
| `free_step_3` | Chạy vào lối ra đang mở | Tốt | Không thấy chìa mở cửa |
| `coop_card` | Sữa đứng công tắc, Kem thắp đèn | Khá | Cửa ở giữa nhỏ; chỉ thấy một đèn |
| `coop_step_1` | Sữa đứng công tắc thì cửa mở cho Kem qua | Tốt | Không |
| `coop_step_2` | Sữa vẫn giữ, Kem thắp đèn, còn hai đèn tắt | Tốt | Sữa nhỏ ở phía sau |
| `coop_step_3` | Đủ ba đèn sáng | Tốt | Không |
| `lamp_card` | Hai bé chặn quái hai phía quanh một đèn | Tốt | Nhãn số bé chạm sát tia sáng của đèn |
| `lamp_step_1` | Chạy vào đứng trong vòng sáng cạnh đèn | Khá | «Đứng cạnh đèn» khó tả nếu không nghe câu đọc |
| `lamp_step_2` | Đánh quái tới từ hai phía | Tốt | Chơi một mình thì mỗi đợt chỉ một phía |
| `lamp_step_3` | Đèn còn sáng là thắng | Tốt | Gần giống `story_step_3` |
| `region_crystal_mine` | Giẫm công tắc mở cửa; xe mỏ phá đá ra rương | Khá | Cửa mở trông hơi giống tấm gương |
| `region_mist_swamp` | Bật đèn xua sương; đem mảnh cầu tới chỗ gãy | Khá | Sương nhạt; mảnh cầu nhỏ |
| `region_gear_citadel` | Tường mở cho qua; gạt cần, đĩa xoay ra rương | Khá | Sữa chưa cầm cần rõ ràng |
| `region_sun_moon_castle` | Đĩa trăng mở cửa; gương bẻ tia sáng ra rương | **Yếu nhất** | Hai cơ chế lạ trong một hình, bé khó đoán gương xoay được |

**Nghề:** đủ sáu (Hộ Vệ, Xạ Thủ, Pháp Sư, Sát Thủ, Dược Sĩ, Người Gọi Thú). **Quái:** dùng hình thật trong game; chưa vẽ trùm vì không hình nào cần.

**Màu:** mũi tên cam chỉ nằm trên đường quái. Cam còn lại là màu sẵn của vật trong game: cọc đèn Đầm Lầy, viền áo Bơ. Lối ra, đèn trụ: xanh lá của game. Năm tranh cũ giữ nguyên từng byte nên còn icon cung, chớp va chạm và quầng bẫy gai màu cam.

**Khi lập trình:** góc trái trên của thẻ và của hình bước bị nhãn che; tranh đã chừa chỗ đó, đừng dời nhãn sang phải.

## Căn cứ quyết định
Ghép từ SVG thật của game để bé vào ván gặp lại đúng thứ vừa thấy. Hai Đèn giữ nguyên Sữa và Kem ở cả bốn hình để bé theo được ai làm gì. Giả định: đèn trụ của Giữ Đèn cùng dáng đèn trụ hiện có; map thật vẽ khác thì dựng lại bốn hình `lamp_*`. Tin cậy: cỡ, tên, dung lượng cao (đã đo); dễ hiểu khá (chưa thử với bé).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | 20 hình đầu đủ bộ | (Designer) Heather |
