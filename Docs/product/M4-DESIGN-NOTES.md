# Ghi chú thiết kế M4 · 15 US "Chưa" (S0 kế hoạch)
Phiên bản: v1.00 · 2026-12-13 · Mia (PO-1)

Mục đích: Dev code không phải đoán. Chỉ ghi chú, không sửa US/AC. Nguồn: `stories/US-M4.md` v1.01, `stories/AC-M4.md` v1.04, `M4-REGIONS.md`. Chỗ thiếu chọn mặc định, ghi ở `PO-DECISIONS.md` (PD-419..PD-420). Tên tệp code là **dự kiến** (Dev xác nhận khi vào việc). Luật chung: icon trước, chữ ngắn, nút ≥ 44 px, giảm chuyển động tắt chập chờn, không ép, không streak; thoại chỉ lấy nguyên văn kịch bản có sẵn. Golden n=1 không tạo lại ngoài PD-418.

Ký hiệu: **[cb]** chờ cân bằng; **(*)** suy luận từ M4-REGIONS; **Harry duyệt** = cần Harry xem trước khi Dev/Art làm.

## Vùng 2 · Mỏ Pha Lê

### US-M4MINE-06 · Đèn hầm tắt dần, đèn mỏ trạm 2,5 ô
- Hành vi: pha đêm bắt đầu, đèn hầm tắt từng dãy; chập chờn 3 lần rồi tắt dần trong 45 s; tầm nhìn co 9 → 4,5 ô. Trạm đèn mỏ: vùng sáng bán kính 2,5 ô, quái trong vùng thấy được, ngoài vùng ẩn.
- Số liệu: 45 s, 3 lần chập chờn (≤ 3 lần/s, an toàn nhạy sáng), 9 → 4,5 ô, bán kính 2,5 ô; báo trước đêm 10 s (M4-REGIONS §1.3).
- Content thêm: danh sách "dãy đèn" theo nhánh mê cung (dãy tắt theo thứ tự, mặc định trái → phải (*)); vị trí trạm đèn đã là điểm an toàn.
- Hình: lớp sáng dãy đèn hầm, vòng sáng trạm (gradient 2,5 ô); mạch pha lê lóe nhẹ nhưng không soi đường.
- Giảm chuyển động bật: bỏ chập chờn, mờ dần thẳng (PD-419).
- Phụ thuộc: chu kỳ ngày/đêm đã có (§1.3); `FogView`.
- Tệp dự kiến: `src/game/view/FogView.ts`, `src/game/view/LevelView.ts`, `src/content/data/regions.json` (tham số dãy đèn).

### US-M4MINE-07 · Máy khoan địa danh 3×2 ô
- Hành vi: đúng 1 máy khoan mỗi nhánh lớn, chiếm 3 × 2 ô, địa danh để nhớ nhánh. Có điện: clip `drill_idle` quay; mất điện: đứng yên (khung đầu).
- Số liệu: 3 × 2 ô; 1 máy/nhánh lớn; số nhánh theo bố cục Mỏ (dự kiến 3–4 (*)).
- Content thêm: vị trí máy trong bố cục mê cung (ô đặc, không chặn đường bắt buộc); màu mắt mỗi nhánh + biểu tượng riêng (không chỉ màu, PD-420).
- Hình: sprite máy khoan 3×2, clip `drill_idle` (số khung do Art, vòng lặp), 4 biến thể mắt.
- Phụ thuộc: trạng thái điện của Mỏ (công tắc/ổ điện đã có ở US MINE khác).
- Tệp dự kiến: `src/sim/maze/decorate.ts` (đặt địa danh), `src/game/view/QuestProps.ts` hoặc `BossProps.ts` kiểu địa danh, `art/src/*` (sprite).

### US-M4MINE-13 · Quái Mỏ theo độ khó
- Hành vi: Trung bình: nhóm 2–3 quái, không đặt quái đánh xa canh cửa pha lê, cột đá/xe mỏ dừng luôn gần Tinh Thể. Khó: Trụ đứng sau cửa pha lê (bé phải bấm công tắc mở đường vòng); combo xe mỏ làm choáng 2 s. Rất khó: Thạch Anh Tím + Tinh Thể, Golem Khiên chắn trước Trụ.
- Số liệu: nhóm 2–3; choáng 2 s; báo trước giữ nguyên bản Trung bình (sàn 0,9 s).
- Content thêm: bảng sinh quái theo `difficulty` cho Mỏ (loại, số lượng, ô đặt theo luật).
- Hình: không thêm (dùng sprite quái có sẵn).
- Phụ thuộc: cửa pha lê + công tắc (đã có); golden Mỏ theo PD-418, PD-421.
- Tệp dự kiến: `src/sim/maze/params.ts`, `src/sim/maze/generate.ts`, `src/content/data/enemies.json`, test mới cạnh `src/sim/crystal.test.ts`.

## Vùng 3 · Đầm Lầy Sương

### US-M4SWAMP-07 · Cần gạt van, gạt lại để đặt lại
- Hành vi: đèn đỏ → lime, van mở; gạt lại về trạng thái đầu, không tính lượt thử hỏng, đường không bị khóa.
- Số liệu: không giới hạn số lần gạt; không có hồi chiêu; đổi trạng thái tức thì + tiếng "cạch" (*).
- Content thêm: cần gạt van gắn với cửa van (cùng hình ổ vuông); trạng thái khởi tạo trong bố cục.
- Hình: sprite cần gạt 2 trạng thái (đỏ / lime) + icon van; đèn đổi màu kèm hình (núm lên/xuống) để không chỉ dựa màu.
- Phụ thuộc: cửa van khóa + chìa van (đã có); validator mê cung: mọi trạng thái van đều có đường đi.
- Tệp dự kiến: `src/sim/mechanisms/lightchain.ts` hoặc `registry.ts` (cơ cấu mới `valve`), `src/game/view/QuestProps.ts`.

### US-M4SWAMP-08 · Đèn tín hiệu cam xuyên sương
- Hành vi: ban đêm đèn trên cọc sáng bán kính 2,5 ô, thấy xuyên sương, là địa danh dẫn đường và mạng đèn nhiệm vụ; nhấp nháy `signal_blink` 2 fps khi đèn bật.
- Số liệu: 2,5 ô; 2 fps (dưới ngưỡng nhạy sáng 3 lần/s); Lõi Ánh Sáng 4,5 ô giữ nguyên.
- Content thêm: vị trí cọc đèn (cọc ở góc, M4-REGIONS §3), liên kết với nhiệm vụ mạng đèn.
- Hình: sprite cọc + đèn cam `#FF4D2E`-họ, clip `signal_blink` 2 khung; quầng sáng.
- Giảm chuyển động bật: sáng liên tục, không nhấp nháy (PD-419).
- Phụ thuộc: `mist.ts` (sương) để đèn không bị sương che; nhiệm vụ mạng đèn.
- Tệp dự kiến: `src/sim/mechanisms/mist.ts`, `src/game/view/FogView.ts`, `src/game/view/QuestProps.ts`.

## Vùng 4 · Thành Cổ Bánh Răng

### US-M4GEAR-07 · Đèn xưởng + đèn đỏ cảnh báo ban đêm
- Hành vi: đêm, đèn xưởng bật lần lượt theo dãy, sáng vàng 2,5 ô. Đèn đỏ cảnh báo của tường trượt/bẫy luôn sáng trong tối, quay quầng `#FF4D2E`, chỉ bật khi cơ cấu sắp chuyển động.
- Số liệu: 2,5 ô vàng; đèn đỏ ở góc ngã rẽ; tường đổi chỗ báo 2 s trước, trượt 0,8 s (đã có ở GEAR khác).
- Content thêm: thứ tự dãy đèn xưởng (mặc định theo dãy trái → phải (*)); điểm đặt đèn đỏ khớp vị trí tường/bẫy.
- Hình: sprite đèn xưởng vàng, đèn đỏ quay; phủ đêm không được che đèn đỏ (vẽ trên lớp tối).
- Giảm chuyển động bật: đèn đỏ không quay, sáng nháy chậm ≤ 2 lần/s (PD-419).
- Phụ thuộc: `gear.ts`, `rotroom.ts` (tín hiệu "sắp chuyển động").
- Tệp dự kiến: `src/sim/mechanisms/gear.ts`, `src/game/view/FogView.ts`, `src/game/view/mech/*`.

### US-M4GEAR-08 · Bản đồ nhỏ chớp vàng đoạn tường vừa đổi
- Hành vi: tường vừa đổi chỗ, đoạn đó trên bản đồ nhỏ chớp vàng 2,0 s rồi về màu thường.
- Số liệu: 2,0 s; chớp 2 lần/s (4 nhịp); nhiều đoạn đổi cùng lúc chớp độc lập.
- Content thêm: không (sự kiện sinh từ cơ cấu tường).
- Hình: màu vàng `#FFD23F` kèm viền dày hơn (không chỉ màu); giảm chuyển động bật: vàng đặc 2,0 s rồi tắt.
- Phụ thuộc: sự kiện "tường đổi chỗ xong" từ sim (event, không đọc trạng thái trực tiếp); bản đồ nhỏ ở HUD.
- Tệp dự kiến: `src/sim/mechanisms/gear.ts` (phát event), `src/game/scenes/HudScene.ts` (bản đồ nhỏ).

### US-M4GEAR-14 · Quái Thành Cổ theo độ khó
- Hành vi: Trung bình: 2–3 quái, mỗi nhóm 1 loại báo trước, quái ngoài phòng xoay, bẫy và đòn quái không trùng nhịp. Khó: Thợ đi kèm Khiên, quái đánh theo nhịp bẫy chu kỳ. Rất khó: Đội Trưởng chỉ huy (khiên đi trước, pháo thủ bắn qua khe khiên, phòng xoay giữa trận).
- Số liệu: nhóm 2–3; "không trùng nhịp" = lệch pha tối thiểu 1,0 s giữa đòn bẫy và đòn quái (PD-422); báo trước giữ nguyên.
- Content thêm: bảng sinh quái theo `difficulty` cho Thành Cổ; pha lệch bẫy–quái.
- Hình: không thêm.
- Phụ thuộc: chu kỳ bẫy (`hazard.ts`), phòng xoay; golden theo PD-418, PD-421.
- Tệp dự kiến: `src/sim/maze/params.ts`, `src/sim/maze/generate.ts`, `src/sim/enemyAttacks.ts` (nhịp), test cạnh `src/sim/gearEnemies.test.ts`.

## Vùng 5 · Lâu Đài Nhật Nguyệt

### US-M4CASTLE-03 · Nút đặt lại gương
- Hành vi: bấm nút → mọi gương về hướng đầu; cửa liên kết đóng lại; đường không bị khóa.
- Số liệu: đặt lại tức thì (≤ 0,3 s hoạt cảnh); không giới hạn số lần; không tốn gì.
- Content thêm: hướng đầu của từng gương lưu trong bố cục.
- Hình: nút icon vòng mũi tên ≥ 44 px, đặt gần nhóm gương; hiện suốt khi bé ở phòng có gương (PD-423).
- Phụ thuộc: `castleMirror` + validator: hướng đầu luôn có đường (gương đặt lại không khóa lối).
- Tệp dự kiến: `src/sim/mechanisms/sunmoon.ts`, `src/sim/castleMirror.test.ts`, `src/game/view/QuestProps.ts`, `src/ui` (nút).

### US-M4CASTLE-07 · Camera không che nhân vật dưới cầu
- Hành vi: bé đi dưới cầu tầng trên vẫn thấy mình; cầu giảm độ mờ khi nhân vật bên dưới (hoặc vẽ cầu phía sau).
- Số liệu: alpha cầu 0,35 khi có nhân vật/đồng đội dưới cầu, hồi 1,0 khi rời; chuyển 150 ms (PD-424).
- Content thêm: không.
- Hình: không (dùng alpha); đổ bóng cầu giữ nguyên để đọc được tầng.
- Phụ thuộc: `layers.ts` (đường nhiều lớp); cầu thang là điểm nối duy nhất.
- Tệp dự kiến: `src/sim/mechanisms/layers.ts` (truy vấn "dưới cầu"), `src/game/view/LevelView.ts`.

### US-M4CASTLE-08 · Đêm Lâu Đài: quái chỉ còn chấm mắt, đèn trăng 2 ô
- Hành vi: quái ngoài vùng sáng ẩn, chỉ hiện chấm mắt mờ khi bé ở gần; đèn trăng cyan soi 2 ô; Lõi Ánh Sáng 4,5 ô.
- Số liệu: đèn trăng 2 ô; Lõi 4,5 ô; "ở gần" = trong 4,5 ô (bằng bán kính Lõi) (PD-425); chấm mắt mờ alpha ≈ 0,4.
- Content thêm: vị trí đèn trăng (đài trăng là điểm an toàn đã có).
- Hình: chấm mắt đỏ mờ (2 chấm, không chớp); quầng cyan.
- Phụ thuộc: phủ đêm `#0B0E24` ~0,6; không ẩn đòn báo trước: vùng cam báo đòn vẫn hiện dù quái ẩn (an toàn trẻ em).
- Tệp dự kiến: `src/game/view/FogView.ts`, `src/game/view/ActorView.ts`.

## Xuyên vùng

### US-M4X-15 · Vật phẩm nhiệm vụ không bán / vứt / dùng nhầm
- Hành vi: giữ vật nhiệm vụ mà thử bán, vứt, dùng → bị chặn, hiện lý do, vật vẫn còn.
- Số liệu: không có.
- Content thêm: cờ `quest: true` ở vật phẩm nhiệm vụ trong content (kiểm schema); hiện chưa có cờ này trong `schemas.ts` (Dev xác nhận).
- Hình: biểu tượng ổ khóa nhỏ trên ô; lý do hiện bằng icon khóa + chữ ngắn (PD-426); nút bán/vứt/dùng mờ xám, vẫn bấm được để ra lý do. Đọc to theo `readAloud`.
- Phụ thuộc: kho đồ, cửa hàng, kéo thả vứt; chặn ở tầng sim/nghiệp vụ, không chỉ ở UI.
- Tệp dự kiến: `src/content/schemas.ts`, `src/sim/hero.ts` (thao tác kho), `src/ui/*` (kho, cửa hàng).

### US-M4X-27 · Dải cảnh báo đỏ khi số món bộ rơi qua mốc + VFX chồng lớp
- Hành vi: số món bộ 6→5, 4→3, 2→1 (kể cả đổi vũ khí 2 tay tự cất Khiên) hiện dải cảnh báo đỏ. VFX bộ: 2 món viền sáng, 4 thêm vòng chân, 6 thêm hào quang.
- Số liệu: dải hiện 1,5 s rồi tự tắt, không chặn thao tác (PD-427); năng lượng bộ: vàng `#FFD23F` (Vệ Binh, Tinh Tú), lime `#9BFF3C` (Lữ Khách); mức hiệu ứng bộ [cb].
- Content thêm: VFX theo bộ (3 bộ) × 3 mốc; `sets.json` đã có hệ số.
- Hình: dải đỏ kèm icon giáp vỡ (không chỉ màu); viền, vòng chân, hào quang 3 lớp theo bộ; VFX 6 món: vòm khiên lục giác vàng / lốc gió / chòm sao.
- Phụ thuộc: bộ trang bị M2 (`sets.json`); sự kiện đổi trang bị.
- Tệp dự kiến: `src/sim/hero.ts` (phát event mốc), `src/game/view/FxView.ts`, `src/game/view/ActorView.ts`, `src/game/scenes/HudScene.ts`, test cạnh `src/sim/heroGear.test.ts`.

### US-M4X-32 · Clip biến hình mini 0,8 s + icon kỹ năng kiểu Lõi Lục Giác — **Harry duyệt**
- Hành vi: mở gói kỹ năng (cấp 20 / 40 / 50) phát clip 0,8 s; icon kiểu Lõi Lục Giác hiện trên ô kỹ năng ở 667×375, nút ≥ 44 px; clip bỏ qua được, giảm chuyển động → ảnh tĩnh.
- Số liệu: 0,8 s; 3 nghề × 3 gói = 9 icon (tên kỹ năng theo bảng §6.6, thoại không có).
- Phương án cần Harry chọn (mặc định đề xuất = A, PD-428):
  - A. Lõi Lục Giác sáng rồi nở thành icon (6 mặt lục giác ráp lại, màu nghề), 12 khung, không nhân vật. Rẻ, nhất quán icon.
  - B. Bé "biến hình mini": 0,8 s nhân vật chớp sáng + đổi trang phục nghề (không đổi vĩnh viễn), hình ảnh hoành tráng, tốn Art ×3 nghề.
  - C. Chỉ hiệu ứng vòng sáng quanh ô kỹ năng + icon trượt vào (không clip nhân vật). Rẻ nhất, ít "phần thưởng" cảm xúc.
- Phụ thuộc: gói kỹ năng theo cấp qua nhiệm vụ nghề; 9 icon trong `art/src/skills_packs.mjs`.
- Tệp dự kiến: `art/src/skills_packs.mjs`, `src/game/view/FxView.ts`, `src/ui/icons.tsx`.

### US-M4X-33 · Cảnh kết thúc tuyến chính + mở nội dung sau game — **Harry duyệt**
- Hành vi: sau thanh tẩy Rồng và thắp Đèn Trụ cuối (chuông 5 tiếng) phát cảnh kết thúc tuyến chính; sau cảnh mở nội dung sau game; ghi cờ lưu. Cảnh bỏ qua được (nút ≥ 44 px), không có thoại mới: chỉ dùng thoại kịch bản có sẵn.
- Số liệu: độ dài 30–45 s (*, PD-429); cờ `mainStoryDone` bền vững, không phát lại tự động lần sau (có nút "Xem lại" ở album).
- Phương án cần Harry chọn (mặc định đề xuất = A, PD-429):
  - A. Cảnh tĩnh: 5 tranh vẽ (5 vùng sáng lại, 5 Đèn Trụ) + chuông 5 tiếng + Bơ/Sữa/Kem và các pet chào, ~35 s, bỏ qua được. Rẻ, an toàn thứ tự Art.
  - B. Clip hoạt cảnh toàn Đèn Trụ sáng bay qua bản đồ 5 vùng (~45 s), có nhạc chủ đề; tốn nhiều Art/Audio.
  - C. Cảnh tương tác ngắn: bé tự thắp 5 đèn trên bản đồ (mỗi đèn 1 chạm), rồi mở sau game. Có tham gia nhưng phải có lối bỏ qua.
- Nội dung sau game (đề xuất tối thiểu §6.5, chưa làm trong US này): boss 1–5 bản "Rất khó", mê cung phụ, công thức bạch kim; US này chỉ cần **mở cổng + cờ lưu**.
- Phụ thuộc: boss 5 thanh tẩy (US-M4CASTLE-16..), `src/domain/story/milestone.ts`.
- Tệp dự kiến: `src/domain/story/milestone.ts`, `src/ui/screens.tsx` (cảnh), `src/ui/splashArt.ts`, lưu `src/ui/memoryCard.ts` (cờ).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: 15 ghi chú thiết kế S0 kế hoạch M4; PD-419..PD-429 | Mia (PO-1) |
