# TC · 1.0.3 «Làng mới»: sàn 5 vùng, biểu tượng giữa, 5 lối sáng · AC-103L
Phiên bản: v1.10 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-332 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `f5499107`: `US-103-LANG-5-VUNG.md` v1.00 (v1.01 @ `1c922ff5` cho AC-2-3, 2-5, 2-8, 4-3; v1.02 @ `e97610fe` cho 1-5, 2-1, 2-2, 2-10, 3-4); spec `LANG-NEN-5-VUNG-103.md` v1.02 trên `origin/art/103-village-floor` @ `29b55d04`; US v1.04 @ `55427e4b` (PD-1176, 1190), `US-103-GON-MAT.md` mục 5, PD-1140..1144. Mã `origin/wip/103-next` @ `f851ccfd` (bản TRƯỚC khi dựng, dùng làm mốc so): `sim/village.ts`, `game/view/villageArt.ts`, `villageView.ts`, `MazeScene.ts` (`gateUse`), `ui/journeys.tsx`, `ui/screens.tsx`, `App.ts`, `mapSkins.json`, `regions.json`, `voiceNudge.json`.

**104 ca** · AC 28 / 28 · CHẶN 83 (376 phút) · SAU 21 (84 phút) · tổng ước tính **460 phút** (chưa đo) · ưu tiên: High 65, Medium 28.
Tầng chạy: Đơn vị 14, Một máy 57, Nhiều máy 8, Mắt người 21, Máy thật 4.

## 0. Quy ước

- **Cách:** `VS` lệnh đo / bài có sẵn · `VM` vitest · `ES` trình duyệt theo kịch bản · `MN` mắt người soát ảnh / khung hình · `MT` máy thật.
- **Tầng chạy:** Đơn vị · Một máy (trình duyệt) · Nhiều máy (relay `ws://localhost`, ID thử) · Mắt người · Máy thật.
- **1.0.3:** `CHẶN` = chưa Đạt thì không gắn nhãn · `SAU` = chạy sau được, lỗi thì mở thẻ.
- **Bé thử:** `B0` mới, chỉ mở Rừng, cờ rỗng · `B3` mở Rừng + Mỏ · `B5` mở đủ 5 vùng.
- **Ba kiểu của Làng** (chủ dự án chơi Neon, sàn gần đen): `K-Gốc` không cờ · `K-Neon` cờ `mapskin:village:neon` · `K-Cây` cờ `mapskin:village:treebase` + `boss:moss_bear` (nên bé mới tinh không có Nhà Cây).
- **Khổ:** 667×375, 932×430; iPad 1024×768, 1180×820; PC 1280×720, 1920×1080.
- Ca phụ thuộc câu Q-n (mục 5): đo và ghi số; tiêu chí chưa chốt thì ghi TBD + Q-n, không ghi Đạt.
- Ca hình chạy được khi mẫu của Heather (`art/103-village-floor`) đã được chủ dự án duyệt và đã vào mã; trước đó TBD.

## 1. US-103L-1 · Sàn theo vùng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103L-1-1-1 | AC-103L-1-1 | B5 + K-Gốc | vào Làng, chụp quanh 5 cổng; chụp 5 bản đồ vùng cùng máy; ghép cặp | mỗi cổng có sàn cùng chất liệu bản đồ vùng đó; 5 mảng là 5 chất liệu khác nhau, người soát gọi đúng vùng 5/5 khi che màu cổng và biển. Nguồn kiểu sàn vùng theo câu Q-1 | MN | High | Mắt người | 6 | CHẶN |
| TC-103L-1-1-2 | AC-103L-1-1 | B5 + K-Neon | vào Làng, chụp quanh 5 cổng; chụp 5 bản đồ vùng cùng máy; ghép cặp | mỗi cổng có sàn cùng chất liệu bản đồ vùng đó; 5 mảng là 5 chất liệu khác nhau, người soát gọi đúng vùng 5/5 khi che màu cổng và biển. Nguồn kiểu sàn vùng theo câu Q-1 | MN | High | Mắt người | 6 | CHẶN |
| TC-103L-1-1-3 | AC-103L-1-1 | B5 + K-Cây | vào Làng, chụp quanh 5 cổng; chụp 5 bản đồ vùng cùng máy; ghép cặp | mỗi cổng có sàn cùng chất liệu bản đồ vùng đó; 5 mảng là 5 chất liệu khác nhau, người soát gọi đúng vùng 5/5 khi che màu cổng và biển. Nguồn kiểu sàn vùng theo câu Q-1 | MN | High | Mắt người | 6 | CHẶN |
| TC-103L-1-1-4 | AC-103L-1-1 | dữ liệu mảng sàn, cả 3 kiểu Làng | đọc khoá ảnh sàn của ô quanh từng cổng | 5 khoá khác nhau, mỗi khoá thuộc đúng bộ sàn của vùng đó (không phải bộ sàn Làng); ảnh tải được, 0 khung thiếu | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-1-2-1 | AC-103L-1-2 | bố cục Làng, đủ NPC (B5) | duyệt ô cổng, ô khu nhận nhiệm vụ, ô mọi NPC vùng (gấu; cua, đá; say, miến, nấm; ốc vít, hiệp sĩ; hộ vệ) | ô cổng và ô khu cùng một chất liệu theo vùng; mọi ô đứng của NPC vùng nằm trong mảng vùng mình; giao của từng cặp 5 mảng = 0 ô; thảm dịch vụ được phủ trên sàn vùng (PD-1221): thảm vẽ đè trên sàn, viền và biển thảm thấy rõ (soát 1 ảnh toàn Làng) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-1-2-2 | AC-103L-1-2 | B5 + K-Gốc | ảnh toàn Làng, soát ranh giới 5 mảng và 7 khu dịch vụ | mỗi khu vùng thấy rõ mép, không lẫn sang khu bên; khu dịch vụ (tiệm, rèn, bảng, giúp, balo, thú, đổi nghề) giữ thảm và biển như bản f851ccfd | MN | Medium | Mắt người | 4 | CHẶN |
| TC-103L-1-2-3 | AC-103L-1-2 | B5 + K-Neon | ảnh toàn Làng, soát ranh giới 5 mảng và 7 khu dịch vụ | mỗi khu vùng thấy rõ mép, không lẫn sang khu bên; khu dịch vụ (tiệm, rèn, bảng, giúp, balo, thú, đổi nghề) giữ thảm và biển như bản f851ccfd | MN | High | Mắt người | 4 | CHẶN |
| TC-103L-1-2-4 | AC-103L-1-2 | B5 + K-Cây | ảnh toàn Làng, soát ranh giới 5 mảng và 7 khu dịch vụ | mỗi khu vùng thấy rõ mép, không lẫn sang khu bên; khu dịch vụ (tiệm, rèn, bảng, giúp, balo, thú, đổi nghề) giữ thảm và biển như bản f851ccfd | MN | Medium | Mắt người | 4 | CHẶN |
| TC-103L-1-3-1 | AC-103L-1-3 | B0 + K-Gốc, rồi B0 + K-Neon | vào Làng, chụp 5 mảng | cả 5 mảng sàn hiện, giống hệt bé B5 cùng kiểu; khoá chỉ thể hiện ở lối mờ và 🔒 ở cổng, sàn không tối / xám đi | ES | High | Một máy | 5 | CHẶN |
| TC-103L-1-3-2 | AC-103L-1-3 | bé đã hạ Gấu Rêu, mới mở Rừng và Mỏ + K-Cây (Nhà Cây cần boss:moss_bear nên bé mới không có) | vào Làng | 3 mảng của vùng còn khoá vẫn hiện đủ sàn | ES | Medium | Một máy | 3 | SAU |
| TC-103L-1-4-1 | AC-103L-1-4 | B5 + K-Gốc, mục tiêu lần lượt ở 5 vùng | đo 20 cặp điểm đều trên mỗi mảng (viền màu của lối / cổng so sàn cách 4 px ngoài viền), tỷ số WCAG, ghi trung vị và thấp nhất; 5 lối, 5 cổng, trạng thái hiện tại và đã mở | trung vị ≥ 3:1 ở cả 5 mảng và sàn giữa; lối đang nổi đúng là lối vùng mục tiêu; báo kèm số thấp nhất (tiêu chuẩn lấy trung vị hay thấp nhất: Q-3) | ES | High | Một máy | 6 | CHẶN |
| TC-103L-1-4-2 | AC-103L-1-4 | B5 + K-Gốc | đo chữ nhãn NPC, chữ trên biển so với nền ngay sau chữ, trên đủ 5 mảng | chữ nhãn ≥ 4,5:1 ở mọi mảng (tính cả viền chữ nếu viền ≥ 1 px) | ES | High | Một máy | 5 | CHẶN |
| TC-103L-1-4-3 | AC-103L-1-4 | B0 + K-Gốc, trạng thái lối khoá | đo lối khoá và 🔒 như trên; soát thêm bé, NPC, cổng trên từng mảng bằng mắt | ổ khoá ≥ 3:1, nhãn cổng khoá ≥ 4,5:1; thân cổng khoá tối được dưới 3:1 (PD-1193); lối khoá còn nhìn ra được đường đi (ghi tỷ số; ngưỡng lối mờ: Q-3); bé, NPC, cổng tách khỏi sàn | MN | Medium | Mắt người | 5 | CHẶN |
| TC-103L-1-4-4 | AC-103L-1-4 | B5 + K-Neon, mục tiêu lần lượt ở 5 vùng | đo 20 cặp điểm đều trên mỗi mảng (viền màu của lối / cổng so sàn cách 4 px ngoài viền), tỷ số WCAG, ghi trung vị và thấp nhất; 5 lối, 5 cổng, trạng thái hiện tại và đã mở | trung vị ≥ 3:1 ở cả 5 mảng và sàn giữa; lối đang nổi đúng là lối vùng mục tiêu; báo kèm số thấp nhất (tiêu chuẩn lấy trung vị hay thấp nhất: Q-3) | ES | High | Một máy | 6 | CHẶN |
| TC-103L-1-4-5 | AC-103L-1-4 | B5 + K-Neon | đo chữ nhãn NPC, chữ trên biển so với nền ngay sau chữ, trên đủ 5 mảng | chữ nhãn ≥ 4,5:1 ở mọi mảng (tính cả viền chữ nếu viền ≥ 1 px) | ES | High | Một máy | 5 | CHẶN |
| TC-103L-1-4-6 | AC-103L-1-4 | B0 + K-Neon, trạng thái lối khoá | đo lối khoá và 🔒 như trên; soát thêm bé, NPC, cổng trên từng mảng bằng mắt | ổ khoá ≥ 3:1, nhãn cổng khoá ≥ 4,5:1; thân cổng khoá tối được dưới 3:1 (PD-1193); lối khoá còn nhìn ra được đường đi (ghi tỷ số; ngưỡng lối mờ: Q-3); bé, NPC, cổng tách khỏi sàn | MN | High | Mắt người | 5 | CHẶN |
| TC-103L-1-4-7 | AC-103L-1-4 | B5 + K-Cây (đã hạ Gấu Rêu); mục tiêu lần lượt 4 vùng Mỏ, Đầm, Thành Cổ, Lâu Đài; mỗi lượt đo đủ 5 mảng, 5 lối, 5 cổng (Rừng ở trạng thái đã mở). Lối Rừng «hiện tại» không có trên K-Cây: hạ Gấu Rêu là mọi nhiệm vụ chính Rừng đã xong (`story.ts` `storyDone`) | đo 20 cặp điểm đều trên mỗi mảng (viền màu của lối / cổng so sàn cách 4 px ngoài viền), tỷ số WCAG, ghi trung vị và thấp nhất; 5 lối, 5 cổng, trạng thái hiện tại và đã mở | trung vị ≥ 3:1 ở cả 5 mảng và sàn giữa; lối đang nổi đúng là lối vùng mục tiêu; đủ số đo của 5 vùng, không bỏ vùng nào; báo kèm số thấp nhất (tiêu chuẩn lấy trung vị hay thấp nhất: Q-3) | ES | High | Một máy | 6 | CHẶN |
| TC-103L-1-4-8 | AC-103L-1-4 | B5 + K-Cây | đo chữ nhãn NPC, chữ trên biển so với nền ngay sau chữ, trên đủ 5 mảng | chữ nhãn ≥ 4,5:1 ở mọi mảng (tính cả viền chữ nếu viền ≥ 1 px) | ES | High | Một máy | 5 | CHẶN |
| TC-103L-1-4-9 | AC-103L-1-4 | bé mở Rừng + Mỏ + K-Cây | đo lối khoá và 🔒 như trên; soát thêm bé, NPC, cổng trên từng mảng bằng mắt | ổ khoá ≥ 3:1, nhãn cổng khoá ≥ 4,5:1; thân cổng khoá tối được dưới 3:1 (PD-1193); lối khoá còn nhìn ra được đường đi (ghi tỷ số; ngưỡng lối mờ: Q-3); bé, NPC, cổng tách khỏi sàn | MN | Medium | Mắt người | 5 | CHẶN |
| TC-103L-1-5-1 | AC-103L-1-5 | K-Gốc; 6 sàn (Làng + 5 vùng) × 6 nghề và mọi NPC trên thảm | đo như `LANG-NEN-5-VUNG-103.md` mục 7 (sàn = trung vị; nhân vật = phân vị 80 phần không viền), ghi bảng; ô đo là ô sàn trống theo spec v1.04 (`FLOOR_AT`, K-452), không đo trên thảm | từng nghề (6) và từng NPC (12) không thấp hơn số trong hai bảng mục 7 của spec v1.03 quá 0,1 (làm tròn một chữ số); không ô nào dưới 1,80 đo hai số lẻ, không làm tròn (Đầm sau tint 0,95: Sát Thủ 1,86); số đậm dưới 3:1 trong bảng là giới hạn đã biết (PD-1170), không ghi lỗi; chấm trên ô sàn trơn, loại hai ô nấm phát sáng (21,15) và (25,17) ở Đầm | ES | High | Một máy | 8 | CHẶN |
| TC-103L-1-5-2 | AC-103L-1-5 | K-Neon; 6 sàn (Làng + 5 vùng) × 6 nghề và mọi NPC trên thảm | đo như `LANG-NEN-5-VUNG-103.md` mục 7 (sàn = trung vị; nhân vật = phân vị 80 phần không viền), ghi bảng | từng nghề (6) và từng NPC (12) không thấp hơn số trong hai bảng mục 7 của spec v1.03 quá 0,1 (làm tròn một chữ số); không ô nào dưới 1,80 đo hai số lẻ, không làm tròn; số đậm dưới 3:1 trong bảng là giới hạn đã biết (PD-1170), không ghi lỗi; chấm trên ô sàn trơn, loại hai ô nấm phát sáng (21,15) và (25,17) ở Đầm | ES | High | Một máy | 8 | CHẶN |
| TC-103L-1-5-3 | AC-103L-1-5 | K-Cây; 6 sàn (Làng + 5 vùng) × 6 nghề và mọi NPC trên thảm | đo như `LANG-NEN-5-VUNG-103.md` mục 7 (sàn = trung vị; nhân vật = phân vị 80 phần không viền), ghi bảng | từng nghề (6) và từng NPC (12) không thấp hơn số trong hai bảng mục 7 của spec v1.03 quá 0,1 (làm tròn một chữ số); không ô nào dưới 1,80 đo hai số lẻ, không làm tròn; số đậm dưới 3:1 trong bảng là giới hạn đã biết (PD-1170), không ghi lỗi; chấm trên ô sàn trơn, loại hai ô nấm phát sáng (21,15) và (25,17) ở Đầm | ES | High | Một máy | 8 | CHẶN |

## 2. US-103L-2 · Biểu tượng giữa

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103L-2-1-1 | AC-103L-2-1 | B0 và B5, 667×375, 3 kiểu Làng | vào Làng, chưa bấm gì, chụp màn; đo hộp biểu tượng | biểu tượng nằm trên bệ 3×3 (thay tháp và cột 5 màu, không còn cả hai), 100 % trong khung, không bị HUD / cụm nút đè, cạnh hiển thị ≥ 44 px; khung nhìn lúc vào lệch dọc 96: biểu tượng ở y 88–157, dưới hàng nút (hết ở 64) | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-1-2 | AC-103L-2-1 | B0 và B5, 932×430, 3 kiểu Làng | vào Làng, chưa bấm gì, chụp màn; đo hộp biểu tượng | biểu tượng nằm trên bệ 3×3 (thay tháp và cột 5 màu, không còn cả hai), 100 % trong khung, không bị HUD / cụm nút đè, cạnh hiển thị ≥ 44 px; khung nhìn lúc vào lệch dọc 96: biểu tượng ở y 101–180, dưới hàng nút (hết ở 73) | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-1-3 | AC-103L-2-1 | ảnh 2 khổ × 3 kiểu; icon app đang cài (H-a) | soát hình | đúng icon app; người chưa biết trước chỉ vào được nó khi hỏi «bấm chỗ nào để đi» (có viền / sáng phân biệt với thân bệ) (Q-4) | MN | Medium | Mắt người | 5 | SAU |
| TC-103L-2-1-4 | AC-103L-2-1 | iPad 1024×768 và 1180×820, PC 1280×720 và 1920×1080 | vào Làng | biểu tượng thấy ngay từ chỗ xuất phát, đúng trên bệ, không vỡ / mờ ảnh | ES | Medium | Một máy | 5 | SAU |
| TC-103L-2-1-5 | AC-103L-2-1 | bé một mình, ô sinh (13,11); 667×375, 932×430, 1280×800 | vào Làng, đọc độ lệch dọc của khung nhìn; đo hộp biểu tượng và hàng nút trên | lệch = 96; biểu tượng y 88–157 / 101–180 / 188–335, nằm hẳn dưới hàng nút (64 / 73 / 109) | ES | High | Một máy | 5 | CHẶN |
| TC-103L-2-1-6 | AC-103L-2-1 | đang ở Làng lệch 96; 932×430 | đi xa tâm bệ quá 320 theo x; làm lại theo y; quay về cạnh bệ; rồi ra khỏi Làng và vào lại; vào một mê cung | quá 5 ô thì lệch về 30 và GIỮ 30 khi quay lại bệ; vào Làng lần mới lại 96; mê cung luôn 30 | ES | High | Một máy | 5 | CHẶN |
| TC-103L-2-1-7 | AC-103L-2-1 | 932×430, cặp ô vật phẩm mặc định | đi tới cổng Mỏ, chụp | khung nhìn đã về 30; ô vật phẩm không đè cổng Mỏ quá nửa chiều cao cổng, bấm «Dùng» được | ES | Medium | Một máy | 4 | CHẶN |
| TC-103L-2-1-8 | AC-103L-2-1 | Làng chung 3 bé (phòng đầy, không tham số); 667×375 và 932×430 | mỗi máy vào Làng, đo biểu tượng và hàng nút | cả 3 ghế: biểu tượng nằm hẳn dưới hàng nút, độ lệch theo công thức max(30, y bé − 544 − 96); khung nhìn của máy này không đổi theo máy khác. Phần ghế 4–6 xem `M4-104.md` | ES | High | Nhiều máy | 10 | CHẶN |
| TC-103L-2-2-1 | AC-103L-2-2 | B5, mục tiêu ở Mỏ; rồi mục tiêu ở Đầm; bé đứng ở chỗ xuất phát | chạm biểu tượng 0,1 s (chạm vào bệ, không trúng nút HUD) | mở màn Hành trình, vùng chọn sẵn lần lượt Mỏ rồi Đầm | ES | High | Một máy | 5 | CHẶN |
| TC-103L-2-2-2 | AC-103L-2-2 | bé đứng xa bệ nhất mà biểu tượng còn trên màn (667×375) | chạm biểu tượng (chạm vào bệ, không trúng nút HUD) | mở được, không bắt phải đi tới; bé không đi về phía biểu tượng | ES | High | Một máy | 3 | CHẶN |
| TC-103L-2-2-3 | AC-103L-2-2 | PC 1280×720, chuột | bấm chuột trái rồi thả tại chỗ; bấm giữ 1 s; bấm chuột phải (chạm vào bệ, không trúng nút HUD) | bấm thả: mở. Giữ 1 s: không mở. Chuột phải: không mở | ES | High | Một máy | 3 | CHẶN |
| TC-103L-2-2-4 | AC-103L-2-2 | chạm giả lập, đo bằng sự kiện con trỏ | nhấc sau 0,39 s / 0,45 s; xê dịch 11 px / 13 px (4 lượt) | 0,39 s và 11 px mở; 0,45 s và 13 px không mở (theo US, PD-1168; số 250 ms / 10 px trong spec Designer không dùng) | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-2-5 | AC-103L-2-2 | B3 (mở Rừng, Mỏ), mục tiêu ở Đầm còn khoá; rồi bé đã xong hết cốt truyện (không có vùng mục tiêu) | chạm biểu tượng; so với gọi màn Hành trình không kèm vùng (chạm vào bệ, không trúng nút HUD) | vùng chọn sẵn giống hệt màn Hành trình mở không kèm vùng (vùng chọn lần trước, không có thì vùng mở cao nhất); không bao giờ chọn vùng khoá | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-2-6 | AC-103L-2-2 | đang mở hội thoại NPC / cửa hàng / tạm dừng, biểu tượng nằm dưới bảng | chạm đúng vị trí biểu tượng qua bảng | chỉ bảng nhận chạm, không mở Hành trình chồng lên | ES | Medium | Một máy | 3 | SAU |
| TC-103L-2-2-7 | AC-103L-2-2 | điện thoại thật (iOS và Android) trong PWA, cầm ngang | chạm biểu tượng 10 lần bằng ngón cái, cả tay phải và tay trái | mở ≥ 9/10 lần, không phóng to / cuộn trang, không mở menu giữ lâu của trình duyệt | MT | High | Máy thật | 8 | CHẶN |
| TC-103L-2-3-1 | AC-103L-2-3 | B5; đứng sát 4 cạnh bệ (trên, dưới, trái, phải), mỗi cạnh cả 3 ô | nhìn nút «Dùng», bấm nút cảm ứng | nút sáng ở cả 4 cạnh; bấm mở Hành trình, vùng chọn sẵn như AC-2-2 | ES | High | Một máy | 6 | CHẶN |
| TC-103L-2-3-2 | AC-103L-2-3 | bàn phím; đứng sát cạnh dưới rồi cạnh trái | bấm E; đóng bằng Esc; đi tiếp bằng WASD / mũi tên | E mở màn; Tab / mũi tên và Enter chọn được vùng; Esc đóng; phím đi không kẹt sau khi đóng | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-3-3 | AC-103L-2-3 | đứng ở chỗ xuất phát (13,11), rồi cách bệ 2 ô, rồi ô chéo góc bệ | nhìn nút, bấm E | xa hơn 1 ô và ô chéo góc: nút tối, E không mở (PD-1153) | ES | Medium | Một máy | 3 | SAU |
| TC-103L-2-3-4 | AC-103L-2-3 | đứng ở ô vừa trong tầm bệ vừa trong tầm một NPC (nếu có, tìm bằng dữ liệu NPC gần bệ) | bấm «Dùng» 1 lần | NPC được trước: mở hội thoại NPC, không mở Hành trình; đúng một việc xảy ra (PD-1153) | VM | Medium | Đơn vị | 1 | SAU |
| TC-103L-2-4-1 | AC-103L-2-4 | tay cầm giả lập `navigator.getGamepads`, đứng sát bệ, B5 và B0 | bấm nút «Dùng»; đi giữa các vùng; chọn; bấm nút quay lại; mở lại từ cổng Rừng và lặp | mở, chọn vùng, đóng được như khi vào từ cổng; vùng khoá không chọn được; nút đóng không đồng thời đánh / dùng lại bệ làm mở lại màn | ES | High | Một máy | 5 | CHẶN |
| TC-103L-2-4-2 | AC-103L-2-4 | tay cầm Bluetooth thật | như trên trên máy thật | mở, chọn, đóng được, focus thấy rõ | MT | Medium | Máy thật | 6 | SAU |
| TC-103L-2-5-1 | AC-103L-2-5 | cần ảo, tay phải thuận (mặc định) | đặt ngón trên biểu tượng, kéo > 12 px theo 4 hướng, giữ 2 s, thả | bé đi theo hướng kéo; không mở màn cả lúc kéo lẫn lúc thả | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-5-2 | AC-103L-2-5 | bật tay trái (`touchLefty`); cỡ nút S, M, L | lặp phép kéo trên; chạm ngắn biểu tượng | kéo thì đi, chạm ngắn thì mở; cụm nút đổi bên không làm mất hai hành vi | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-5-3 | AC-103L-2-5 | cuộn camera cho một nút HUD / nút «Dùng» nằm đè biểu tượng (cả hai bên tay) | chạm vùng chồng | chỉ nút HUD chạy; màn Hành trình không mở | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-5-4 | AC-103L-2-5 | đang giữ ngón đi, ngón thứ hai chạm nhanh biểu tượng | thả cả hai, đóng màn | ngón thứ hai chạm thì MỞ màn và nhả cần (PD-1153); đóng màn bé đứng yên, không tự đi tiếp; không lỗi | ES | Medium | Một máy | 3 | SAU |
| TC-103L-2-6-1 | AC-103L-2-6 | B0 | chạm biểu tượng, chạm lần lượt 4 vùng khoá; thử phím Enter và nút A trên vùng khoá | vùng vẫn khoá, lời báo «Hạ 👑 <boss vùng trước> để mở» y như mở từ cổng; không vào được; dữ liệu bé không đổi `unlockedRegions` | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-6-2 | AC-103L-2-6 | B3 | chạm vùng Đầm, Thành, Lâu Đài | 3 vùng khoá, Rừng và Mỏ vào được | ES | Medium | Một máy | 3 | CHẶN |
| TC-103L-2-7-1 | AC-103L-2-7 | B3; mở từ cổng Rừng, cổng Mỏ, rồi từ biểu tượng (mục tiêu Rừng, rồi Mỏ) | so cây DOM của `journeys` (bỏ thời gian, id ngẫu nhiên) | cùng vùng chọn thì DOM giống nhau: cùng nút, cùng khoá, cùng chip Cùng bạn / Đua / Căn cứ | ES | High | Một máy | 5 | CHẶN |
| TC-103L-2-7-2 | AC-103L-2-7 | đứng ở 3 chỗ khác nhau trong Làng | mở từ biểu tượng, đóng bằng ✖, bằng Esc, bằng tay cầm; rồi mở lại 10 lần liên tiếp | về đúng chỗ đang đứng (lệch 0 px), ván không còn tạm dừng, không chồng hai màn | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-8-1 | AC-103L-2-8 | Làng chung 2 bé (chủ phòng B5, khách B0), relay `ws://localhost`; bắt mọi tin | khách mở từ biểu tượng rồi đóng; chủ phòng làm tương tự | chỉ máy bấm mở màn; máy kia vẫn đi được; không có loại tin mới, không tin nào phát sinh do mở / đóng; không cần là đội trưởng | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103L-2-8-2 | AC-103L-2-8 | Làng chung 3 bé (cờ tổ 6 khi > 3), tiến độ khác nhau | 2 bé mở cùng lúc, các bé khác đi lại; so với cùng thao tác ở cổng Rừng | mỗi máy mở riêng, vùng chọn sẵn theo bé của máy đó; hành vi giống hệt đường qua cổng; không ai bị văng khỏi phòng chỉ vì mở / đóng | ES | High | Nhiều máy | 7 | CHẶN |
| TC-103L-2-8-3 | AC-103L-2-8 | Làng chung 6 bé (cờ tổ 6 khi > 3), tiến độ khác nhau | 2 bé mở cùng lúc, các bé khác đi lại; so với cùng thao tác ở cổng Rừng | mỗi máy mở riêng, vùng chọn sẵn theo bé của máy đó; hành vi giống hệt đường qua cổng; không ai bị văng khỏi phòng chỉ vì mở / đóng | ES | Medium | Nhiều máy | 7 | SAU |
| TC-103L-2-8-4 | AC-103L-2-8 | tổ 2 bé đang ở Làng chung | khách mở từ biểu tượng, bấm ▶ chơi một mình (mê cung / cốt truyện / boss), chọn; lặp với cổng | hai đường cho cùng kết quả: Hành trình KHÔNG khoá trong tổ; bấm ▶ thì bé đó rời tổ và vào ván một mình, các bé còn lại ở lại phòng, không treo (PD-1152) | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103L-2-8-5 | AC-103L-2-8 | tổ 2 bé; relay LAN cục bộ, khách đi qua proxy để rút mạng (như `tests/e2e/pull_guest101.spec.ts`) | (a) khách mở từ biểu tượng, vào Cùng bạn; đội trưởng chọn ván; so với đường qua cổng. (b) trong ván đội: rút mạng khách lúc thắng; đội trưởng bấm đi tiếp khi khách còn mất mạng; cắm lại trong 150 s sau khi ván mới đã chạy → màn thắng cũ đóng, khách ở làng riêng có «↩ Về đội» (PD-1218); khách mở biểu tượng rồi đóng (đối chứng mở / đóng qua cổng); bấm «↩ Về đội» | (a) vào ván và chờ nhau như đi qua cổng. (b) mở / đóng màn không làm mất phiên phòng, «↩ Về đội» còn, giống đường qua cổng; bấm thì vào giữa ván, đúng ghế; thưởng ván thắng đúng một lần; không đứng kẹt ở màn thắng cũ; 0 lỗi console. Đội trưởng còn ở màn thắng thì khách thấy «⏳ Chờ đội trưởng…» và 🚪 bấm được là ĐÚNG, không phải lỗi (PD-1218) | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103L-2-9-1 | AC-103L-2-9 | B5 | đi tới từng cổng trong 5 cổng, bấm «Dùng» (chạm), E, nút tay cầm | mở Hành trình đúng vùng của cổng, không bị vùng mục tiêu ghi đè | ES | High | Một máy | 6 | CHẶN |
| TC-103L-2-9-2 | AC-103L-2-9 | B0 và B3 | «Dùng» ở từng cổng khoá | tiếng khoá + lời báo «Cổng <tên> còn khóa — thanh tẩy boss vùng trước để mở.»; không mở màn | ES | High | Một máy | 4 | CHẶN |
| TC-103L-2-10-1 | AC-103L-2-10 | B0 (4 vùng chưa mở), B3, bé đã hạ Gấu Rêu, bé hạ đủ 5 boss | đọc trạng thái 5 tấm màu của bệ | vùng chưa mở: tấm phủ tối; đã hạ boss: chấm trắng giữa tấm; đã mở chưa hạ: không chấm, không phủ | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-2-10-2 | AC-103L-2-10 | B0 (4 vùng chưa mở), B3, bé đã hạ Gấu Rêu, bé hạ đủ 5 boss; 3 kiểu Làng | chụp bệ, soát | ba trạng thái phân biệt được bằng mắt; chấm và lớp tối không che biểu tượng; không còn cột 5 màu | MN | High | Mắt người | 5 | CHẶN |

## 3. US-103L-3 · Năm lối sáng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103L-3-1-1 | AC-103L-3-1 | B0, B3, B5; vùng mục tiêu có / không | đọc dữ liệu lối được vẽ | đủ 5 lối, điểm cuối kề đúng cổng, đúng các điểm gấp mới: Rừng (13,6)→(15,6)→(15,2)→(13,2); Mỏ (15,8)→(17,8)→(17,10)→(24,10)→(24,8); Đầm (14,10)→(14,17)→(19,17); Thành Cổ (12,10)→(12,17)→(7,17); Lâu Đài (11,7)→(2,7)→(2,8); không còn đường `GATE_PATHS` cũ; không ô nào của lối là tường (PD-1190) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-3-1-2 | AC-103L-3-1 | B5 + K-Gốc, 667×375 và 932×430 | đi một vòng, chụp | thấy liền mạch 5 lối, màu đúng `gateColor` của cổng cuối (Rừng #9BFF3C, Mỏ #2DE2FF, Đầm #FF6FB5, Thành #D08A4E, Lâu Đài #FFD23F), không bị mảng sàn đè mất | MN | High | Mắt người | 5 | CHẶN |
| TC-103L-3-1-3 | AC-103L-3-1 | B5 + K-Neon, 667×375 và 932×430 | đi một vòng, chụp | thấy liền mạch 5 lối, màu đúng `gateColor` của cổng cuối (Rừng #9BFF3C, Mỏ #2DE2FF, Đầm #FF6FB5, Thành #D08A4E, Lâu Đài #FFD23F), không bị mảng sàn đè mất | MN | High | Mắt người | 5 | CHẶN |
| TC-103L-3-1-4 | AC-103L-3-1 | B5 + K-Cây, 667×375 và 932×430 | đi một vòng, chụp | thấy liền mạch 5 lối, màu đúng `gateColor` của cổng cuối (Rừng #9BFF3C, Mỏ #2DE2FF, Đầm #FF6FB5, Thành #D08A4E, Lâu Đài #FFD23F), không bị mảng sàn đè mất | MN | High | Mắt người | 5 | CHẶN |
| TC-103L-3-2-1 | AC-103L-3-2 | B5; vùng mục tiêu lần lượt 5 vùng | đọc trạng thái và thứ tự vẽ 5 lối | đúng 1 lối «hiện tại» (rộng hơn và sáng hơn mọi lối khác, mũi tên chạy), lối hiện tại vẽ sau cùng; năm lối không đè, không chạm nhau (PD-1190); 4 lối kia mũi tên đứng yên | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-3-2-2 | AC-103L-3-2 | B5 + K-Gốc; mục tiêu Lâu Đài rồi Thành (hai lối sát nhau nhất ở phía trái bệ) | hai khung cách 0,5 s; soát chỗ các lối đi gần nhau | nhận ra một lối nổi nhất trong ≤ 3 s (viền trắng, rộng nhất); mũi tên chỉ lối đó chạy; năm lối tách rời nhau, không đè, không chạm | MN | High | Mắt người | 4 | CHẶN |
| TC-103L-3-2-3 | AC-103L-3-2 | B5 + K-Neon; mục tiêu Lâu Đài rồi Thành (hai lối sát nhau nhất ở phía trái bệ) | hai khung cách 0,5 s; soát chỗ các lối đi gần nhau | nhận ra một lối nổi nhất trong ≤ 3 s (viền trắng, rộng nhất); mũi tên chỉ lối đó chạy; năm lối tách rời nhau, không đè, không chạm | MN | High | Mắt người | 4 | CHẶN |
| TC-103L-3-2-4 | AC-103L-3-2 | B5 + K-Cây; mục tiêu Lâu Đài rồi Thành (hai lối sát nhau nhất ở phía trái bệ) | hai khung cách 0,5 s; soát chỗ các lối đi gần nhau | nhận ra một lối nổi nhất trong ≤ 3 s (viền trắng, rộng nhất); mũi tên chỉ lối đó chạy; năm lối tách rời nhau, không đè, không chạm | MN | High | Mắt người | 4 | CHẶN |
| TC-103L-3-3-1 | AC-103L-3-3 | B5; đổi mục tiêu Rừng → Mỏ (xong nhiệm vụ trong ván rồi về Làng) | về Làng | lối nổi chuyển sang Mỏ; lối Rừng về mức dịu, đứng yên | ES | High | Một máy | 5 | CHẶN |
| TC-103L-3-3-2 | AC-103L-3-3 | B5, đang đứng ở Làng, mục tiêu Rừng; dựng bằng lệnh thử vì bé không có thao tác nào tại Làng đổi được mục tiêu chính (nhiệm vụ chính xong ở trong ván) | chạm Balo (che Làng); trong lúc đó chạy lệnh thử `xong <mã nhiệm vụ chính Rừng>`; đóng Balo, không rời Làng | lối nổi đổi trong ≤ 1 s sau khi đóng Balo, không cần vào lại; câu nhắc và vùng chọn sẵn ở biểu tượng đổi theo cùng lúc | ES | High | Một máy | 5 | CHẶN |
| TC-103L-3-3-3 | AC-103L-3-3 | đổi bé trên cùng máy (bé A mục tiêu Đầm, bé B mới) | thoát, chọn bé B, vào Làng | lối nổi và khoá theo bé B, không sót của bé A | ES | Medium | Một máy | 3 | CHẶN |
| TC-103L-3-4-1 | AC-103L-3-4 | (a) xong hết cốt truyện / màn kết (vùng = rỗng); (b) mục tiêu ở vùng khoá | đọc trạng thái lối | 0 lối «hiện tại»; lối đã mở ở mức dịu, lối khoá mờ không mũi tên, 🔒 đúng cổng khoá; vùng nhiệm vụ chưa mở thì không lối nào là đích (PD-1169) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-3-4-2 | AC-103L-3-4 | bé thiếu cấp / thiếu nhiệm vụ trước, mục tiêu ở vùng đã mở | vào Làng | lối vùng đó vẫn là «hiện tại» (vùng đã mở) | VM | Medium | Đơn vị | 1 | SAU |
| TC-103L-3-5-1 | AC-103L-3-5 | B0 tạo mới trên máy sạch + K-Gốc | vào Làng lần đầu, chụp | lối Rừng nổi, mũi tên chạy; 4 lối kia mờ, không mũi tên; đúng 4 cổng có 🔒, cổng Rừng không | ES | High | Một máy | 4 | CHẶN |
| TC-103L-3-5-2 | AC-103L-3-5 | B0 tạo mới trên máy sạch + K-Neon | vào Làng lần đầu, chụp | lối Rừng nổi, mũi tên chạy; 4 lối kia mờ, không mũi tên; đúng 4 cổng có 🔒, cổng Rừng không | ES | High | Một máy | 4 | CHẶN |
| TC-103L-3-6-1 | AC-103L-3-6 | B0; hạ boss Rừng (hoặc gieo `unlockedRegions` thêm Mỏ) | vào lại Làng | lối Mỏ hết mờ, có mũi tên (đứng hoặc chạy theo mục tiêu), 🔒 ở cổng Mỏ mất, «Dùng» ở cổng mở được; 3 cổng còn lại vẫn khoá | ES | High | Một máy | 5 | CHẶN |
| TC-103L-3-6-2 | AC-103L-3-6 | mở lần lượt tới đủ 5 vùng, sau đó tải lại app | vào Làng sau mỗi lần và sau khi tải lại | số 🔒 = 4, 3, 2, 1, 0; trạng thái giữ sau tải lại | ES | Medium | Một máy | 6 | SAU |
| TC-103L-3-6-3 | AC-103L-3-6 | B0, rồi mở dần tới đủ 5 vùng | đọc khung hình của 5 cổng sau mỗi mức | vùng đã mở: `exit_open` màu cổng (cả Mỏ, Đầm, Thành Cổ, Lâu Đài, không chỉ Rừng); vùng khoá: `exit_closed` + ổ khoá; cùng điều kiện `regionOpen` với lối; màu cổng mở Đầm `#FFA9D3`, Thành Cổ `#DEAD83` (LANG-NEN-5-VUNG spec v1.07) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-3-6-4 | AC-103L-3-6 | B5 và B3; K-Gốc, K-Neon, K-Cây | chụp 5 cổng, đo thân cổng so sàn | cổng mở vẽ hình mở ở cả 5 vùng, tương phản ≥ 3:1 (spec: thấp nhất 3,5); cổng khoá tối, ổ khoá ≥ 3:1 (thân cổng khoá dưới 3:1 được, PD-1193), nhãn ≥ 4,5:1 | ES | High | Một máy | 8 | CHẶN |
| TC-103L-3-7-1 | AC-103L-3-7 | Làng chung: chủ phòng B5 mục tiêu Đầm, khách B0 | chụp 2 máy; bắt tin | máy chủ: Đầm nổi, 0 khoá; máy khách: Rừng nổi, 4 khoá; không có tin mạng nào mang lối / khoá / mục tiêu | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103L-3-7-2 | AC-103L-3-7 | như trên rồi chủ phòng rời, khách thành chủ; thêm bé thứ 3 vào giữa chừng | chụp lại mọi máy | lối và khoá mỗi máy không đổi theo chủ phòng hay người mới vào; bé khách không mở được cổng khoá của mình dù chủ phòng đã mở | ES | Medium | Nhiều máy | 6 | SAU |

## 4. US-103L-4 · Màn nhỏ, giảm chuyển động, câu nhắc

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103L-4-1-1 | AC-103L-4-1 | 667×375 + `?sa=0,44,21,44` rồi `?sa=0,0,21,59`, tay phải và tay trái | đi tới 4 mép Làng và 5 cổng; mở từ biểu tượng; đo vùng chạm và `scrollHeight` | vùng chạm biểu tượng ≥ 44×44 px; `scrollHeight` = `clientHeight`; biểu tượng và màn mở ra không nằm dưới `--sa-*` | ES | High | Một máy | 5 | CHẶN |
| TC-103L-4-1-2 | AC-103L-4-1 | 932×430 + `?sa=0,44,21,44` rồi `?sa=0,0,21,59`, tay phải và tay trái | đi tới 4 mép Làng và 5 cổng; mở từ biểu tượng; đo vùng chạm và `scrollHeight` | vùng chạm biểu tượng ≥ 44×44 px; `scrollHeight` = `clientHeight`; biểu tượng và màn mở ra không nằm dưới `--sa-*` | ES | High | Một máy | 5 | CHẶN |
| TC-103L-4-1-3 | AC-103L-4-1 | iPhone tai thỏ thật, xoay ngang cả hai chiều; iPad thật | như trên | tai thỏ / mép không che biểu tượng, 🔒, nút đóng | MT | High | Máy thật | 8 | CHẶN |
| TC-103L-4-1-4 | AC-103L-4-1 | iPad 1180×820, PC 1920×1080; đổi cỡ cửa sổ khi đang mở màn | mở từ biểu tượng, đổi cỡ | không cuộn dọc, vùng chạm khớp hình sau khi đổi cỡ | ES | Medium | Một máy | 4 | SAU |
| TC-103L-4-2-1 | AC-103L-4-2 · PD-1227 | B0 + K-Gốc, 667×375 và 932×430 | đứng sát từng NPC gần bệ (bảng), 5 cổng, 4 cạnh bệ, chờ khung nhìn dừng; đo giao hộp bệ / ổ khoá bé đang đứng sát và nhãn tên với HUD, cụm nút, biểu tượng, 🔒, biển | nhãn tên (NPC, vùng, trò) không bao giờ bị che hay bị ẩn; bệ (ô liền cạnh) / ổ khoá (ô cuối lối cạnh cổng) bé đang đứng sát không nằm dưới HUD hay nút; vật ở xa trôi dưới nút khi bé đi là bình thường; không đổi bố cục nút | ES | High | Một máy | 6 | CHẶN |
| TC-103L-4-2-2 | AC-103L-4-2 · PD-1227 | B0 + K-Neon, 667×375 và 932×430 | đứng sát từng NPC gần bệ (bảng), 5 cổng, 4 cạnh bệ, chờ khung nhìn dừng; đo giao hộp bệ / ổ khoá bé đang đứng sát và nhãn tên với HUD, cụm nút, biểu tượng, 🔒, biển | nhãn tên (NPC, vùng, trò) không bao giờ bị che hay bị ẩn; bệ (ô liền cạnh) / ổ khoá (ô cuối lối cạnh cổng) bé đang đứng sát không nằm dưới HUD hay nút; vật ở xa trôi dưới nút khi bé đi là bình thường; không đổi bố cục nút | ES | High | Một máy | 6 | CHẶN |
| TC-103L-4-2-3 | AC-103L-4-2 | bé mở Rừng + Mỏ + K-Cây, 667×375 và 932×430 | đứng sát từng NPC gần bệ (bảng), 5 cổng, 4 cạnh bệ; đo giao hộp biểu tượng, 🔒, biển với nhãn NPC, HUD, cụm nút | giao = 0 px²; nhãn NPC đứng gần không bị ẩn vì biểu tượng mới | ES | Medium | Một máy | 6 | SAU |
| TC-103L-4-2-4 | AC-103L-4-2 | tay trái, cỡ nút L, 667×375 | đi quanh, chụp | như trên; 🔒 cổng Lâu Đài (mép trái) và cổng Mỏ (mép phải) không nằm dưới cụm nút / cần | ES | Medium | Một máy | 4 | SAU |
| TC-103L-4-3-1 | AC-103L-4-3 | bật công tắc giảm chuyển động trong game; B5 và B0 | 2 ảnh cách 1 s, so điểm ảnh mũi tên và biểu tượng | 0 điểm ảnh đổi ở mũi tên (cả 5 lối) và biểu tượng (không nhấp nháy, không xoay, không phóng to) | ES | High | Một máy | 4 | CHẶN |
| TC-103L-4-3-2 | AC-103L-4-3 | máy bật prefers-reduced-motion, bé chưa từng chỉnh công tắc; rồi chỉnh tắt công tắc | như trên | chưa chỉnh công tắc: theo máy, đứng yên. Đã tự tắt công tắc trong khi máy vẫn bật: theo công tắc, mũi tên hiện tại chạy (PD-1153) | ES | High | Một máy | 4 | CHẶN |
| TC-103L-4-3-3 | AC-103L-4-3 | giảm chuyển động, B5 + K-Gốc | ảnh tĩnh, hỏi người soát «lối nào là nhiệm vụ» | chỉ đúng trong ≤ 3 s nhờ độ sáng và độ rộng | MN | Medium | Mắt người | 3 | SAU |
| TC-103L-4-3-4 | AC-103L-4-3 | giảm chuyển động, B5 + K-Neon | ảnh tĩnh, hỏi người soát «lối nào là nhiệm vụ» | chỉ đúng trong ≤ 3 s nhờ độ sáng và độ rộng | MN | High | Mắt người | 3 | CHẶN |
| TC-103L-4-3-5 | AC-103L-4-3 | giảm chuyển động, B5 + K-Cây | ảnh tĩnh, hỏi người soát «lối nào là nhiệm vụ» | chỉ đúng trong ≤ 3 s nhờ độ sáng và độ rộng | MN | Medium | Mắt người | 3 | SAU |
| TC-103L-4-3-6 | AC-103L-4-3 | bật / tắt công tắc khi đang đứng ở Làng | mở cài đặt, đổi, về Làng | đứng yên / chạy lại ngay, không cần vào lại Làng | ES | Medium | Một máy | 3 | SAU |
| TC-103L-4-4-1 | AC-103L-4-4 | `villageLevel` với B0, B3, B5; so với bản f851ccfd | so lưới đi / chặn 27×19, danh sách spawn (NPC, 5 cổng, bệ, chỗ xuất phát, deco) | giống hệt 100 %: bệ 3×3 vẫn đặc, không ô nào đổi | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-4-4-2 | AC-103L-4-4 | nhánh đã gộp | golden + bitparity `--maxWorkers=1`; `git diff --stat v0.9.6 -- src/sim/golden`; `node tools/check-boundaries.mjs` | xanh; chỉ 1 dòng scenarios.ts; ranh giới sạch | VS | High | Đơn vị | 3 | CHẶN |
| TC-103L-4-4-3 | AC-103L-4-4 | B5 | đi thử: đâm vào 4 cạnh bệ và 4 bồn góc; đi trọn 5 lối tới cổng | bị chặn đúng chỗ cũ; đi trọn lối không vướng vật mới | ES | Medium | Một máy | 5 | CHẶN |
| TC-103L-4-4-4 | AC-103L-4-4 | **GỘP → L-2-9-1 (M4-103 v1.04, không chạy riêng).** 5 cổng cũ | «Dùng» ở từng cổng với B5 | đã phủ ở TC-103L-2-9-1; ở đây chỉ soát vị trí cổng trên ảnh không đổi so với f851ccfd | MN | Medium | Mắt người | 3 | SAU |
| TC-103L-4-5-1 | AC-103L-4-5 | B0 và B5 (mục tiêu vùng đã mở); đồng hồ giả, đứng yên | chờ 60 s, rồi mỗi 90 s | đúng câu «Đi theo lối sáng nhất tới cổng, hoặc chạm biểu tượng ở giữa nhé!»; tối đa 3 lần; không còn câu «Đi lên phía trên tới cổng Rừng nhé!» | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-4-5-2 | AC-103L-4-5 | manifest giọng + nguồn `tts-gen.mjs` | tra câu mới (cả hai câu AC-4-5, 4-6) | mỗi câu có đúng 1 mp3 trong manifest, tệp tồn tại, dung lượng > 0, chữ nguồn khớp từng ký tự | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-4-5-3 | AC-103L-4-5 | điện thoại thật, bật tiếng, đứng yên 60 s ở Làng | nghe và đọc bong bóng | giọng đọc đúng chữ, cùng giọng các câu khác, không cắt câu; tắt tiếng thì chỉ có chữ | MT | Medium | Máy thật | 4 | SAU |
| TC-103L-4-6-1 | AC-103L-4-6 | (a) xong hết cốt truyện; (b) mục tiêu ở vùng khoá | đứng yên 60 s (đồng hồ giả) | câu «Chạm biểu tượng ở giữa để chọn cổng nhé!»; không nhắc «lối sáng nhất» | VM | High | Đơn vị | 1 | CHẶN |
| TC-103L-4-6-2 | AC-103L-4-6 | mục tiêu đổi từ có lối sang không lối khi đang đứng ở Làng | chờ lần nhắc kế | câu đổi theo trạng thái lúc nhắc, không đọc câu cũ | ES | Medium | Một máy | 5 | SAU |

## 5. AC mơ hồ hoặc chưa đo được (cho Mia sửa)

| # | AC | Vướng | Đề xuất (chỉ đề xuất) |
|---|---|---|---|
| Q-1 | 1-1, 1-2, 1-3 | «Sàn của bản đồ vùng đó» là bộ Gốc, bộ bé đang chọn cho vùng đó (`mapskin:<vùng>:*`, chọn độc lập với kiểu Làng), hay theo kiểu Làng? Neon có đủ 5 bộ, Nhà Cây chỉ có bộ Làng | Theo bộ bé đang chọn cho vùng đó; ghi vào AC |
| Q-2 | 1-1, 1-2 | Không nói mảng sàn rộng mấy ô, khu gồm ô nào; «5 loại khác nhau» không có ngưỡng, dễ không phân biệt được trên Neon | Bảng ô cho 5 mảng (theo mẫu đã duyệt); đạt = người soát gọi đúng 5/5 |
| Q-3 | 1-4 | «Viền lối» là vòng màu hay viền tối `#14122B` (trên sàn Neon gần 1:1); lấy trung vị hay điểm thấp nhất; lối khoá «mờ» (PD-1142) có phải đạt 3:1; nhãn NPC vs biển | Viền = vòng màu; lấy trung vị, điểm thấp nhất ≥ 2,5:1; lối khoá miễn, 🔒 ≥ 3:1 |
| Q-4 | 2-1 | «Rõ là bấm được» không đo được | Cạnh ≥ 44 px + viền sáng khác thân tháp, Designer ký ảnh |
| Q-5 | 2-2, 2-5 | **ĐÃ TRẢ LỜI (PD-1153, US v1.01).** Đang giữ cần, ngón thứ hai chạm biểu tượng: mở hay không? | Mở, và nhả cần |
| Q-6 | 3-2 | «Sáng và rộng nhất», «dịu hơn», «mờ» không có số | Rộng hiện tại ≥ 1,2 lần lối khác; độ đục đã mở và khoá ghi số theo mẫu |
| Q-7 | 2-3 | **ĐÃ TRẢ LỜI (PD-1153, US v1.01).** «Đứng sát»: ô chéo góc có tính? Cùng lúc gần NPC và tháp thì ai được? | Không tính chéo; NPC được trước |
| Q-8 | 2-8 | **ĐÃ TRẢ LỜI (PD-1152, US v1.01).** AC ghi «luật tổ (khoá lối một mình khi ≥ 2 bé) y như qua cổng hôm nay», nhưng đọc mã `f851ccfd` thì màn Hành trình KHÔNG khoá trong tổ (chỉ trạm vùng và Thử Luyện khoá, PD-620): bấm ▶ thì `play` gọi `endParty`, bé rời tổ. Hai vế mâu thuẫn. Chưa chạy để xác nhận | Nói rõ: giữ nguyên như cổng (không khoá), hoặc là yêu cầu mới (cần AC và thẻ) |
| Q-9 | 4-3 | **ĐÃ TRẢ LỜI (PD-1153, US v1.01).** «Công tắc game hoặc máy»: bé tự tắt công tắc mà máy vẫn bật giảm chuyển động thì theo ai (mã hiện theo công tắc) | Theo công tắc bé đã chọn |

Hai câu chủ dự án còn treo: H-a (hình biểu tượng), H-b (chạm từ xa); ca viết theo mặc định của US.

**Q-10 ĐÃ ĐÓNG:** spec v1.02 @ `29b55d04` mục 7 ghi đủ từng nghề và NPC. DQ-6 đã đóng (PD-1193). Còn chờ: H-d (viền sáng).

## 6. Ma trận AC ↔ TC (28 / 28, AC chưa phủ: 0)

| AC | Số ca | TC |
|---|---|---|
| AC-103L-1-1 | 4 | TC-103L-1-1-1, TC-103L-1-1-2, TC-103L-1-1-3, TC-103L-1-1-4 |
| AC-103L-1-2 | 4 | TC-103L-1-2-1, TC-103L-1-2-2, TC-103L-1-2-3, TC-103L-1-2-4 |
| AC-103L-1-3 | 2 | TC-103L-1-3-1, TC-103L-1-3-2 |
| AC-103L-1-4 | 9 | TC-103L-1-4-1, TC-103L-1-4-2, TC-103L-1-4-3, TC-103L-1-4-4, TC-103L-1-4-5, TC-103L-1-4-6, TC-103L-1-4-7, TC-103L-1-4-8, TC-103L-1-4-9 |
| AC-103L-1-5 | 3 | TC-103L-1-5-1, TC-103L-1-5-2, TC-103L-1-5-3 |
| AC-103L-2-1 | 8 | TC-103L-2-1-1, TC-103L-2-1-2, TC-103L-2-1-3, TC-103L-2-1-4, TC-103L-2-1-5, TC-103L-2-1-6, TC-103L-2-1-7, TC-103L-2-1-8 |
| AC-103L-2-2 | 7 | TC-103L-2-2-1, TC-103L-2-2-2, TC-103L-2-2-3, TC-103L-2-2-4, TC-103L-2-2-5, TC-103L-2-2-6, TC-103L-2-2-7 |
| AC-103L-2-3 | 4 | TC-103L-2-3-1, TC-103L-2-3-2, TC-103L-2-3-3, TC-103L-2-3-4 |
| AC-103L-2-4 | 2 | TC-103L-2-4-1, TC-103L-2-4-2 |
| AC-103L-2-5 | 4 | TC-103L-2-5-1, TC-103L-2-5-2, TC-103L-2-5-3, TC-103L-2-5-4 |
| AC-103L-2-6 | 2 | TC-103L-2-6-1, TC-103L-2-6-2 |
| AC-103L-2-7 | 2 | TC-103L-2-7-1, TC-103L-2-7-2 |
| AC-103L-2-8 | 5 | TC-103L-2-8-1, TC-103L-2-8-2, TC-103L-2-8-3, TC-103L-2-8-4, TC-103L-2-8-5 |
| AC-103L-2-9 | 2 | TC-103L-2-9-1, TC-103L-2-9-2 |
| AC-103L-2-10 | 2 | TC-103L-2-10-1, TC-103L-2-10-2 |
| AC-103L-3-1 | 4 | TC-103L-3-1-1, TC-103L-3-1-2, TC-103L-3-1-3, TC-103L-3-1-4 |
| AC-103L-3-2 | 4 | TC-103L-3-2-1, TC-103L-3-2-2, TC-103L-3-2-3, TC-103L-3-2-4 |
| AC-103L-3-3 | 3 | TC-103L-3-3-1, TC-103L-3-3-2, TC-103L-3-3-3 |
| AC-103L-3-4 | 2 | TC-103L-3-4-1, TC-103L-3-4-2 |
| AC-103L-3-5 | 2 | TC-103L-3-5-1, TC-103L-3-5-2 |
| AC-103L-3-6 | 4 | TC-103L-3-6-1, TC-103L-3-6-2, TC-103L-3-6-3, TC-103L-3-6-4 |
| AC-103L-3-7 | 2 | TC-103L-3-7-1, TC-103L-3-7-2 |
| AC-103L-4-1 | 4 | TC-103L-4-1-1, TC-103L-4-1-2, TC-103L-4-1-3, TC-103L-4-1-4 |
| AC-103L-4-2 | 4 | TC-103L-4-2-1, TC-103L-4-2-2, TC-103L-4-2-3, TC-103L-4-2-4 |
| AC-103L-4-3 | 6 | TC-103L-4-3-1, TC-103L-4-3-2, TC-103L-4-3-3, TC-103L-4-3-4, TC-103L-4-3-5, TC-103L-4-3-6 |
| AC-103L-4-4 | 4 | TC-103L-4-4-1, TC-103L-4-4-2, TC-103L-4-4-3, TC-103L-4-4-4 |
| AC-103L-4-5 | 3 | TC-103L-4-5-1, TC-103L-4-5-2, TC-103L-4-5-3 |
| AC-103L-4-6 | 2 | TC-103L-4-6-1, TC-103L-4-6-2 |

**Ca cũ của #60** (`TC-103-GON-MAT.md` mục 10, đã đánh dấu tại chỗ ở v1.01): 60-1-1 THAY bởi 3-1..3-6; 60-2-1 SỬA (khu vùng theo 1-1, 1-2; khu dịch vụ giữ); 60-3-1 GIỮ; 60-4-1 THAY bởi 4-3; 60-5-1 GIỮ (nhắc lại ở 4-4); 60-6-1 THAY bởi 3-7.

## Lệnh đếm (chạy ở gốc repo)

```
grep -c '^| TC-103L' Docs/qa/TC-103-LANG-5-VUNG.md
grep '^| TC-103L' Docs/qa/TC-103-LANG-5-VUNG.md | awk -F'|' '{print $2}' | sort | uniq -d   # phải rỗng
```

## Lịch sử

- v1.01 · 2027-01-02 · (QC) June · K-260101-338: DỰNG LẠI các bảng ca (bản v1.00 đã đẩy ở `50568b23` có bảng trống, chỉ còn tiêu đề và ma trận mã); sửa 2-3-3, 2-3-4, 2-5-4, 2-8-4, 4-3-2 theo US v1.01 (PD-1152, 1153); đánh dấu Q-5, Q-7, Q-8, Q-9 đã trả lời. Số ca không đổi (93).
- v1.00 · 2027-01-02 · (QC) June · bản đầu, thẻ K-260101-332: 93 ca, 26 AC. Chưa chạy.
- v1.02 (2027-01-02, K-260101-341, June): 1 ca đánh dấu «GỘP →», chi tiết ở M4-103 mục 4.3.
- v1.03 (2027-01-02, K-260101-352, June): theo US v1.02: +5 ca (1-5, 2-10), tháp → bệ, ghi PD-1167..1170; 98 ca.
- v1.04 (2027-01-02, K-260101-372, June): theo US v1.04 và spec v1.02: 5 lối mới (bỏ GATE_PATHS), +4 ca khung nhìn lúc vào Làng, +2 ca cổng mở 5 vùng, đóng Q-10; 104 ca.
- v1.05 (2027-01-02, K-260101-387, June): PD-1193 (cổng khoá), PD-1194 / K-382 (Đầm ≥ 1,80 không làm tròn, loại hai ô nấm), US v1.05.
- v1.06 (2027-01-02, K-260101-392, June): 1-4-7 dựng được trên K-Cây (4 mục tiêu, đo đủ 5 vùng); 1-4-1/4 đòi lối nổi = mục tiêu; 3-3-2 che Làng bằng Balo.
- v1.07 (2027-01-03, K-260101-446, June): L-2-1-8 còn 3 bé (4–6 sang M4-104); L-2-8-5 dựng bé chờ bằng đường mất mạng lúc thắng rồi nối lại (AC-101-6-10), tổ 6 không còn ở 1.0.3.
- v1.08 (2027-01-03, K-260101-472, June): L-2-8-5 theo PD-1218; L-1-5-1 đo trên ô sàn trống (K-452).
- v1.09 (2027-01-03, K-260101-478, June): L-1-2-1 theo PD-1221 (AC-103L-1-2 mới).
- v1.10 (2027-01-03, K-260101-495, June): L-4-2-1/2 theo PD-1227; L-3-6-3 màu cổng mở theo spec v1.07.
