Phiên bản: v1.04 · 2027-01-02

# 1.0.3 «Gọn mắt» · US + AC cho các mục giao diện còn thiếu (#30, #57..#63; #55d chỉ ghi phần thiếu)

Thẻ K-260101-292 · (BA) Celine (BA-1). Trạng thái: **Dev-Ready; không còn câu mở** (PD-1124..1132, mục 9). #57, #58, #60, #63 còn cần hình / mẫu của Designer. Chỉ tài liệu, chưa sửa mã, chưa chạy test.

Nguồn: `PLAN-100-103.md` v1.14, `PLAN-GAP-10.md`, `PLAN-093.md` mục DR, PD-562, 563, 753; `Docs/design/UX-REVIEW-093.md` (DR-06..13, UX-06..16; commit `6b3c085b`, nhánh `origin/art/103-coop`, **không có trên `docs/us-093`**); `GAMEPLAY-NEXT-PLAN.md` mục 2.4 và §7 hàng G7. Mã chỉ đọc: `origin/wk/103-int` @ `9480da8b`.

## 0. Bảng soát 11 mục

| Mục | US trước thẻ này (tệp:dòng) | Mã đã làm phần nào (@ `9480da8b`) | Nay |
|---|---|---|---|
| #30 vai đội ở sảnh | thiếu (`US-092.md:28`, `US-099-GOI-THU.md:321` ghi ngoài phạm vi) | chưa; `party/roleBadge.ts` là vai **nhiệm vụ đội**, việc khác | mục 1 |
| #55c pet đi nhặt | thiếu | pet theo chủ, chưa nhặt | `US-103-PET-DI-NHAT.md` |
| #55d truyện tranh | thiếu | chưa có màn xem; có 7 trang ảnh ở `Design/Comic/Full/` | mục 8 (chỉ ghi phần thiếu) |
| #57 DR-06 | thiếu (`PLAN-093.md:22` một dòng) | một phần: Balo 667 đã là tấm trượt; còn cột trống «👈 Chạm một món để xem» (`ui/base.tsx:156`) | mục 2 |
| #58 DR-07 | thiếu (`PLAN-093.md:23`) | thanh máu boss hiện khi boss thức (`HudScene.updateBossBar`); chưa có thẻ giới thiệu | mục 3 |
| #59 DR-09 | thiếu (`PLAN-093.md:25`) | một phần: nút vùng có ảnh vùng, 🔒, xám, chữ cấp (`ui/journeys.tsx`, `journeys.css:24`) | mục 4 |
| #60 DR-10 | thiếu (`PLAN-093.md:26`) | chưa; chỉ nhãn tên NPC (`LevelView.ts`) | mục 5 |
| #61 DR-11 | thiếu (`PLAN-093.md:27`) | chưa; ↓ đỏ và «=» còn (`bag-item-power`), «× 1» còn ở `StackList`; ô lọc đã có mức mờ (`.bag-item.dim`) | mục 6 |
| #62 DR-12 | thiếu (`PLAN-093.md:28`) | một phần: bảng so Chiến lực trước → sau (`equipCompare.tsx`); khối bộ chỉ tự rút khi chật (`setBenefits.tsx`) | mục 6 |
| #63 DR-13 | thiếu (`PLAN-093.md:29`) | một phần: số «+N vàng» nổi, chip nhặt của bạn bay về HUD, lên cấp có bắn hạt + tiếng + toast | mục 7 |
| #66 Đố Vui | thiếu (chỉ nhắc ở `FUN-IDEAS-POST10.md:15`, `EST-POST10.md`) | bước `rotate`, `sequence` có sẵn; chưa có phòng | `US-103-PHONG-DO-VUI.md` |

**Luật chung cho mọi AC dưới đây (G):** đo ở 667×375 và 932×430; không cuộn dọc trang; nút ≥ 44 px; không đè `--sa-*`; bật giảm chuyển động thì không trượt, bay, nảy, nhấp nháy (trạng thái cuối vẫn thấy); chơi một mình và đội 2–6 bé như nhau trừ khi ghi khác; chỉ đổi hình, không đổi luật sim, golden 0 khác biệt. Số đo không có trong nguồn (thời gian đồng bộ, thời gian bay, khung hình) là mặc định của BA, Mia / Ben đổi được.

## 1. US-103G-30 · Vai đội bằng icon ở sảnh + gợi ý

Là bé trong phòng, con muốn thấy mỗi bạn lo việc gì bằng icon, để biết đội còn thiếu ai.

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-30-1 | PLAN §2.4 · PD-1124 | Đang trong phòng | Nhìn hàng thành viên | Mỗi bé có 1 icon vai theo nghề: Hộ vệ 🛡; Xạ thủ, Pháp sư, Sát Thủ ⚔️; Dược Sĩ 🧪; Người Gọi Thú 🐾 | e2e đủ 6 nghề |
| AC-103G-30-2 | §2.4 | Bé đổi nghề, vào hoặc rời phòng | Danh sách cập nhật | Icon đổi theo trên mọi máy ≤ 1 s | e2e 2 máy |
| AC-103G-30-3 | §2.4 «2 giữ · 1 buff · 3 đánh» · PD-1125 | Đội trưởng và khách ở sảnh | Nhìn dòng gợi ý | Số ô bằng trần phòng đang mở: 3 → 🛡🧪⚔️; 4 → 🛡🧪⚔️⚔️; 5 → 🛡🛡🧪⚔️⚔️; 6 → 🛡🛡🧪⚔️⚔️⚔️; ô sáng khi đội đã có bé vai đó (🐾 không lấp ô nào); không chữ bắt buộc phải đọc | e2e + ảnh, đủ trần 3 và 6 |
| AC-103G-30-4 | G7 «đủ vai thì sáng ✔» · PD-1125 | Đội có ≥ 1 🛡, ≥ 1 🧪, ≥ 1 ⚔️ | Nhìn gợi ý | Hiện ✔; thiếu thì không hiện ✗, không cảnh báo đỏ | e2e |
| AC-103G-30-5 | §2.4 «không chặn» | Đội thiếu vai bất kỳ | Bấm 🚀 | Vào ván như cũ; không hỏi lại, không ép đổi nghề | e2e |
| AC-103G-30-6 | G | Phòng 6 bé ở 667×375 | Mở sảnh | 6 hàng, icon vai và gợi ý đều thấy, không cuộn dọc trang; icon ≥ 24 px, vùng chạm ≥ 44 px nếu chạm được (chạm thì đọc tên vai) | e2e đo DOM |
| AC-103G-30-7 | mặc định | Một bạn mất sóng (đứng chờ) | Nhìn hàng bạn đó | Icon vai mờ cùng hàng; ô gợi ý của bạn đó vẫn tính; rời hẳn thì bỏ | e2e cắt mạng |
| AC-103G-30-8 | §2.4 «thuần UI» | Đội có máy bản cũ | Xem sảnh | Icon suy từ nghề đã gửi; không thêm tin mạng, không đổi `PROTOCOL_VERSION` | e2e hai bản |

## 2. US-103G-57 · Cột «Chạm một món» thành ngăn kéo (DR-06; làm cùng #62)

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-57-1 | DR-06 · UX-09 | Balo, Cửa hàng, Chế tạo; chưa chọn món | Mở màn | Không còn cột trống «👈 Chạm một món để xem»; danh sách dùng cả bề ngang đó. Ở 667×375 **có vùng an toàn hai bên** được còn 2 cột, miễn là vẫn hết bề ngang và không cuộn ngang (PD-1202) | e2e đo bề rộng + ảnh |
| AC-103G-57-2 | DR-06 | Đang xem danh sách | Chạm một món | Ngăn chi tiết trượt vào từ phải, đủ nút hành động (Mặc / Bán / Mua / Chế) không bị cắt; lưới phía sau không xếp lại: cùng số cột, cùng thứ tự, xê dịch ≤ 2 px (PD-1203) | e2e |
| AC-103G-57-3 | DR-06 | Ngăn đang mở | Bấm ✖, Esc hoặc nút quay lại tay cầm | Đóng ngăn, về đúng món đang chọn; không đóng cả Balo | e2e |
| AC-103G-57-4 | DR-06 | Ngăn đang mở | Chạm món khác (còn thấy được) | Ngăn đổi nội dung, không đóng rồi mở lại | e2e |
| AC-103G-57-5 | DR-06 «ẩn ở Sách / Trấn Phái» | Mở Sách hoặc Trấn Phái | Nhìn bên phải | Không có cột hay ngăn chung; ô chi tiết riêng của màn đó giữ nguyên | e2e |
| AC-103G-57-6 | G | 667, 932, và màn ≥ 1280 | Mở ngăn | 667 và 932 như trên; màn máy tính giữ cột như cũ (PD-1126) | ảnh 3 khổ |
| AC-103G-57-7 | G | Bật giảm chuyển động | Mở / đóng | Hiện và ẩn ngay, không trượt | e2e |

## 3. US-103G-58 · Thẻ giới thiệu boss (DR-07)

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-58-1 | DR-07 · PD-1127 | Vào trận boss (hang boss), hoặc boss trong mê cung cốt truyện vừa thức | Lần đầu trong ván | Thẻ hiện 1,5 s: hình boss lớn + tên boss, rồi tự tắt | e2e đo thời gian, đủ 5 boss |
| AC-103G-58-2 | DR-07 «thanh máu hiện ngay» | Trận boss ở hang | Vào màn | Thanh máu + tên boss hiện từ đầu, cả khi boss còn xa; ở mê cung cốt truyện thì hiện cùng lúc với thẻ | e2e |
| AC-103G-58-3 | mặc định | Thẻ đang hiện | Bé di chuyển, đánh | Game không dừng, thẻ không nhận chạm, không che nút điều khiển và thanh máu của bé | e2e + ảnh |
| AC-103G-58-4 | DR-07 «tắt được khi giảm chuyển động» · PD-1127 | Bật giảm chuyển động | Vào trận | Không hiện thẻ; thanh máu boss vẫn hiện | e2e |
| AC-103G-58-5 | mặc định | Chơi chung 2–6 | Trận boss bắt đầu | Mỗi máy hiện thẻ của mình, cùng boss; máy nối lại khi boss đã thức không hiện lại thẻ | e2e cắt mạng |
| AC-103G-58-6 | G | 667×375 | Thẻ hiện | Tên boss dài nhất không tràn, không xuống quá 2 dòng | ảnh |

## 4. US-103G-59 · Bản đồ: màu cổng, bóng boss, khoá (DR-09)

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-59-1 | DR-09 · UX-12 | Màn Hành trình, vùng khoá | Nhìn hàng nút vùng | Nút có viền màu `gateColor` của vùng (không xám #666), bóng đen hình boss vùng đó, và 🔒 | ảnh 5 vùng |
| AC-103G-59-2 | DR-09 «chữ cấp nhỏ dưới» | Mọi nút vùng | Nhìn | Dòng «Cấp a–b» ở dưới, nhỏ hơn hình; tên vùng vẫn có trong nhãn đọc | e2e |
| AC-103G-59-3 | DR-09 | Vùng đã mở hoặc đã thắng boss | Nhìn | Giữ như hiện nay (ảnh vùng, 📜 / 👑); bóng boss chỉ ở vùng khoá, tô đen hình boss có sẵn (PD-1128) | ảnh |
| AC-103G-59-4 | mã hiện có | Chạm vùng khoá | — | Vẫn báo «Hạ 👑 … để mở», không đổi luật mở | e2e |
| AC-103G-59-5 | G | 667, 932 | 4 vùng khoá | 5 nút cùng một hàng, ≥ 44 px, 4 bóng boss phân biệt được với nhau | ảnh + đo DOM |

## 5. US-103G-60 · Làng: lối sáng, biển khu NPC (DR-10; cần Dom vẽ)

> **Đổi 02/01 (chủ dự án, PD-1140):** 60-1, 60-4, 60-6 bị thay, 60-2 sửa; 60-3, 60-5 giữ. Xem `US-103-LANG-5-VUNG.md` mục 1.

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-60-1 | DR-10 · PD-1129 | Ở Làng, mục tiêu đang trỏ tới một cổng vùng | Nhìn sàn | Lối sáng có mũi tên chạy dẫn từ khu xuất phát tới đúng cổng đó; mục tiêu đổi thì lối đổi; mục tiêu không trỏ cổng thì không vẽ lối | e2e + ảnh |
| AC-103G-60-2 | DR-10 | Ở Làng | Nhìn từng khu NPC | Mỗi khu một thảm màu + một biển icon to, không trùng icon giữa hai khu; danh sách khu và hình do Dom | ảnh đủ khu |
| AC-103G-60-3 | UX-13 | NPC ở mép màn, dưới vùng HUD trái hoặc cụm nút phải | Đi lại | Nhãn NPC không bị HUD / nút che (đặt xuống dưới chân khi ở mép) | e2e đo hộp 2 khổ |
| AC-103G-60-4 | G | Bật giảm chuyển động | Ở Làng | Mũi tên đứng yên, vẫn chỉ đúng hướng | ảnh |
| AC-103G-60-5 | mã hiện có (`sim/village.ts`) | Trước và sau đổi | So | Va chạm, vị trí NPC, cổng không đổi | vitest |
| AC-103G-60-6 | mặc định | Làng chung 2–6 bé | Mỗi máy nhìn | Lối sáng theo mục tiêu của chính bé đó; không gửi gì qua mạng | e2e 2 máy |

## 6. US-103G-61 / 62 · Balo gọn (DR-11) và chi tiết đồ bộ thu gọn (DR-12)

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-61-1 | DR-11 · PD-1130 | Balo, mục Thuốc, Nguyên liệu hoặc Sách có dòng số lượng = 1 | Mở mục đó | Dòng không hiện «× 1»; ≥ 2 thì hiện «× n» như cũ; nút «Dùng» giữ. Số **cấp** trên ô trang bị giữ nguyên, kể cả cấp 1 | e2e |
| AC-103G-61-2 | DR-11 «bỏ ↓ đỏ» · PD-1130 | Món yếu hơn hoặc ngang món đang mặc | Nhìn ô và dòng trong Balo | Không còn ↓ đỏ, không còn dấu «=»; ô món yếu hơn tối nhẹ (nhìn khác mức mờ của lọc theo ô, mức do Dev đặt, đậm hơn 0,25), vẫn chạm chọn được, viền độ hiếm vẫn phân biệt được; khung chi tiết và bảng so không đổi | ảnh + e2e |
| AC-103G-61-3 | DR-11 «▲ > bộ > sao» · PD-1130 | Ô thoả nhiều dấu | Nhìn ô | Chỉ một dấu ưu tiên, theo thứ tự ▲ mạnh hơn > dấu bộ > ★ (nếu ô có); 🔒 chưa đủ cấp và dấu đồ nghề khác vẫn giữ vì là trạng thái dùng được hay không | e2e từng tổ hợp |
| AC-103G-62-1 | DR-12 · UX-11 | Mở chi tiết món thuộc bộ | Xem | Khối bộ mặc định một dòng: «🛡 Bộ n/12 · ▲ mốc kế m»; đủ mốc cao nhất thì không có phần «mốc kế» | e2e + ảnh |
| AC-103G-62-2 | DR-12 | Dòng thu gọn | Chạm (vùng ≥ 44 px) | Mở bảng % đầy đủ; chạm lại thì gọn; bảng không đè hàng nút, cuộn trong ngăn nếu dài | e2e |
| AC-103G-62-3 | DR-12 «chip ▲/▼ to» · PD-1131 | Món chưa mặc | Xem đầu khung | Một chip lớn ▲ +x % Chiến lực (xanh) hoặc ▼ −x % (đỏ), x làm tròn số nguyên, «=» khi bằng; món đang mặc thì không có chip; bảng so trước → sau hiện có giữ nguyên | vitest + ảnh |
| AC-103G-62-4 | G | 667×375, món có bộ | Mở chi tiết | Tên món, chip, dòng bộ và hàng nút thấy được ngay, không cuộn | đo DOM |

## 7. US-103G-63 · Đồ bay vào HUD, lên cấp (DR-13)

| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-63-1 | DR-13 · UX-16 · PD-1132 | Trong ván, được vàng | Quái hạ hoặc mở rương | Icon vàng bay từ chỗ đó về **ô vàng trên HUD** trong ≤ 0,8 s, số «+N» nảy ở đích; nhiều lần trong 1 s thì cộng dồn một số | e2e |
| AC-103G-63-2 | DR-13 · PD-1132 | Được đồ | Nhận | Món giữ: icon món bay về nút Balo. Món tự bán: bay thành vàng về ô vàng. Không còn toast chữ «🧥 tên · Cấp N» hay «Đã nhặt … · Tự bán …» trong ván | e2e đếm toast |
| AC-103G-63-3 | DR-13 | Lên cấp | Đạt cấp mới | Hiệu ứng toàn thân nhân vật + số cấp lớn 1 s giữa phía trên; không còn toast «Lên cấp N!»; toast mở kỹ năng giữ | e2e |
| AC-103G-63-4 | DR-13 «toast chỉ cho cảnh báo» · PD-1132 | Toast cảnh báo và hướng dẫn khác | Xảy ra | Giữ nguyên | e2e |
| AC-103G-63-5 | G | Bật giảm chuyển động | Được vàng, đồ, lên cấp | Không bay, không nảy, không bắn hạt; «+N», icon món, số cấp hiện tĩnh ≤ 1 s | e2e + ảnh |
| AC-103G-63-6 | AC-PARTY-21-3 | Chơi chung 2–6 | Mỗi bé được phần của mình | Chỉ đồ / vàng của bé đó bay; chip nhặt của bạn giữ như hiện nay; nối lại sau rớt mạng không phát lại hiệu ứng cũ | e2e |
| AC-103G-63-7 | G | 667×375 đang đánh | Nhiều vật bay | Không che joystick, nút chiêu, máu; không nhận chạm; không tụt dưới 50 khung / s khi 10 vật cùng lúc trên máy đo | đo + ảnh |

## 8. #55d · Truyện tranh theo chặng: **chưa viết US, còn thiếu**

Đã biết: phần thưởng để xem, không phải sức mạnh (PD-627, `FUN-IDEAS-POST10.md` mục 1); chỉ giao diện + cờ mốc (`GAMEPLAY-NEXT-TECH.md`); code Ben ước 1, vẽ L; phong cách ở `Design/Comic/STYLE-LOCK.md`.

Còn thiếu, chờ người giao:
1. Số truyện và **số trang** mỗi truyện (`PLAN-100-103.md` ghi «chưa có»).
2. **Kịch bản** từng trang (lời, khung); không tự viết.
3. «Chặng» là mốc nào (thắng boss vùng? xong cốt truyện? số khác) và mốc nào mở truyện nào.
4. Có dùng 7 trang đang có ở `Design/Comic/Full/` không, hay vẽ mới.
5. Bé xem ở đâu (Căn cứ / Bộ sưu tập / bật lên ngay khi đạt mốc) và có đọc to không.
6. Giới hạn dung lượng ảnh và có cần xem được khi mất mạng.

## 9. Câu đã chốt

Không còn câu mở cho #30, #57..#63. Mục 8 (#55d) vẫn thiếu nguồn, chưa làm được.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-1 | #30: 5 vai hay 3 vai 🛡💚⚔️? | Theo §2.4, mỗi nghề một icon; không dùng 💚. | PD-1124 |
| Q-2 | Gợi ý khi phòng ít chỗ; khi nào ✔? | Số ô bằng trần phòng; ✔ khi đủ 🛡, 🧪, ⚔️. | PD-1125 |
| Q-3 | DR-06 áp cho máy tính? | Không. | PD-1126 |
| Q-4 | DR-07: gồm mê cung cốt truyện? giảm chuyển động? | Gồm cả hai; ẩn thẻ. | PD-1127 |
| Q-5 | DR-09: bóng boss? | Chỉ vùng khoá, tô đen hình có sẵn. | PD-1128 |
| Q-6 | DR-10: lối tới cổng nào? | Cổng của mục tiêu hiện tại; làm nguyên thẻ. | PD-1129 |
| Q-7 | DR-11: số «1» là cấp món | Giữ số cấp; #61 còn ba việc (AC-103G-61-1..3). | PD-1130 |
| Q-8 | DR-12: % thay số? | Chip % thêm ở đầu; bảng so giữ số. | PD-1131 |
| Q-9 | DR-13: toast nào giữ; vàng bay về đâu? | Bỏ toast nhặt và «Lên cấp»; vàng về ô vàng HUD. | PD-1132 |

### Thẻ hướng dẫn mở đúng lúc thắng (PD-1208)
| ID | Nguồn | Given | When | Then | Cách kiểm |
|---|---|---|---|---|---|
| AC-103G-64-1 | PD-1208 · K-260101-433 | Thẻ hướng dẫn đang mở đúng lúc thắng (một mình hoặc chơi chung) | Bé đóng thẻ | Màn thắng hiện ngay sau khi đóng, không có hai lớp đè nhau; thưởng đã ghi từ lúc thắng, tải lại không mất; máy bạn không phải chờ bé này | vitest + e2e |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Celine · bản đầu, thẻ K-260101-292. 46 AC.
- v1.01 · 2027-01-02 · (PO) Mia · PD-1124..1132; sửa AC 30-3, 30-4, 60-1, 61-1..3, 63-1, 63-2. K-260101-293.
- v1.02 · 2027-01-02 · (PO) Mia · mục 5: ghi AC #60 bị thay bởi US-103-LANG-5-VUNG (PD-1140). K-260101-327.
- v1.03 · 2027-01-02 · (PO) Mia · AC-57-1, 57-2 (PD-1202, 1203). K-260101-424.
- v1.04 · 2027-01-02 · (PO) Mia · +AC-103G-64-1 (PD-1208). K-260101-435.
