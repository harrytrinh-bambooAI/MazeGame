# TC · 1.0.3 Hai nút vật phẩm đổi được · AC-VP
Phiên bản: v1.05 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-359 · trạng thái: chờ QC lead duyệt; chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `a3c82103`: `US-NUT-VAT-PHAM.md` v1.04, PD-1177..1201. Mã và testid: `origin/feat/103-item-slots` @ `b931fba7` (chưa gộp).

**79 ca** · AC 33 / 33 · CHẶN 75 (337 phút) · SAU 4 (15 phút) · tổng ước tính **352 phút** (chưa đo).

## 0. Quy ước

- Cách, Tầng, 1.0.3 như `TC-103-PHAN-KHOA.md`.
- **testid:** ô 1 `touch-potion`, ô 2 `touch-lantern` (luôn hiện khi HUD báo món), `data-item` = món đang gắn, `data-potion-kind` chỉ khi là bình; bảng `touch-potion-pick`, nút món `touch-potion-pick-hp|mana|lantern|wind_boots|bubble_shield`. Phím H / U; tay cầm L2 / L1. Khoá lưu `mz.potionPick.<bé>` (ô 1), `mz.itemSlot2.<bé>` (ô 2).
- **Lượt chờ (PD-1195):** máu và năng lượng mỗi loại 25 s riêng, theo loại bình, không theo ô. **Món còn tác dụng (PD-1196):** bấm thêm không trừ. **Làng (PD-1197):** đèn, giày, khiên không dùng, không trừ.
- **Đo độ khó** sau khi tách (US mục 7) là việc đo cân bằng, không nằm trong bộ ca này.

## 1. Ca kiểm

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103V-1-1-1 | AC-VP-1-1 | nhân vật mới chưa chọn gì; cấp 2 bình mỗi loại; cảm ứng 667×375 | vào ván, đọc `data-item` của `touch-potion`, `touch-lantern` | ô 1 = `hp_potion`, ô 2 = `mana_potion`; cả hai hiện, mỗi ô 1 hình + 1 số; không chữ «Máu» | ES | High | Một máy | 4 | CHẶN |
| TC-103V-1-2-1 | AC-VP-1-2 | khoá cũ `mz.potionPick.<bé>` = `mana_potion`, chưa có `mz.itemSlot2.`; và đối chứng = `hp_potion` | gọi `getSlots` | mana → [mana, hp]; hp → [hp, mana]; giá trị lạ → [hp, mana] | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-1-3-1 | AC-VP-1-3 | cả hai món số 0 | nhìn; chạm, H / U, L2 / L1; rồi giữ để mở bảng | hai ô mờ, số 0, VẪN hiện; không trừ, không lỗi console; bảng vẫn mở được | ES | High | Một máy | 5 | CHẶN |
| TC-103V-1-4-1 | AC-VP-1-4 | ô 1 Bình hồi phục, ô 2 Khiên bong bóng; máu thiếu, khiên dùng được | bấm ô 1 rồi ô 2 trong < 1 s | cả hai tác dụng, mỗi món trừ đúng 1 | ES | High | Một máy | 4 | CHẶN |
| TC-103V-1-4-2 | AC-VP-1-4 | ô 1 Đèn lồng, ô 2 Bình năng lượng ở màn tối; thiếu mana | bấm liền hai ô < 1 s bằng hai ngón | tầm nhìn tăng và mana hồi; mỗi món trừ đúng 1 | ES | Medium | Một máy | 4 | SAU |
| TC-103V-1-5-1 | AC-VP-1-5 | cặp mặc định, một mình, máu và năng lượng thiếu | uống máu (ô 1), ngay sau đó uống năng lượng (ô 2) | cả hai trừ đúng 1; ô máu và ô năng lượng mỗi ô một vòng hồi riêng, đếm từ lúc uống loại đó (PD-1195) | ES | High | Một máy | 4 | CHẶN |
| TC-103V-1-5-2 | AC-VP-5-2 | phòng 2 bé, CHỦ phòng; máu, năng lượng thiếu ở cả hai bé | chủ uống máu rồi năng lượng; bấm lại từng loại trong 25 s | chủ trừ đúng 1 mỗi loại, hai vòng riêng; bấm lại không trừ; máy khách không có vòng hồi nào và uống được ngay | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-1-5-3 | AC-VP-5-3 | phòng 2 bé, KHÁCH; trễ mạng 0 và 220 ms | khách uống máu rồi năng lượng ngay; bấm dồn từng ô 10 lần trong 25 s; bấm lại ở giây 26 | mỗi loại trừ đúng 1 và chủ phòng áp đúng một lần mỗi món; hai vòng riêng; trong 25 s không trừ thêm; sau đó uống được | ES | High | Nhiều máy | 7 | CHẶN |
| TC-103V-1-5-4 | AC-VP-5-2 | khách và chủ phòng cùng dùng trong 1 s | chủ uống máu; khách uống máu và năng lượng | mỗi bé lượt chờ riêng theo loại của mình; không ai khoá lượt của ai | ES | Medium | Nhiều máy | 4 | CHẶN |
| TC-103V-1-5-5 | AC-VP-5-3 | khách: lượt chờ bình (vitest `lostPotion156`) | uống máu; uống năng lượng; hết giờ; chủ mất sóng | máu chờ không chặn năng lượng và ngược lại; hết giờ uống lại được; chủ mất sóng thì KHÔNG đặt lượt chờ, bình còn | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-1-5-6 | AC-VP-5-4 | ô 1 Bình hồi phục đang hồi, ô 2 Khiên hoặc Đèn | bấm ô 2 | món không phải bình dùng bình thường; ô gắn loại không chờ thì không có vòng hồi (PD-1195) | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-1 | AC-VP-2-1 | máy tính, chuột | rê lên ô 1, rồi ô 2 | bảng đúng 5 món (hình + số), món 0 mờ, món đang gắn ở ô đó được đánh dấu; không có La bàn, Bùa ổn định | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-2 | AC-VP-2-1 | cảm ứng 667×375 | giữ ô 1 ≥ 0,5 s, rồi ô 2 | như trên; giữ không dùng món | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-3 | AC-VP-2-1 | bàn phím | giữ H ≥ 0,5 s; giữ U | như trên | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-4 | AC-VP-2-1 | tay cầm giả lập | giữ L2; giữ L1 | như trên | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-5 | AC-VP-2-1 | 5 món với số 0, 1, 99, 100 | dựng bảng | đủ 5 món đúng thứ tự, số đúng (> 99 ghi 99+), đánh dấu món đang gắn | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-2-2-1 | AC-VP-2-2 | cả món số 0 | chọn một món bằng chuột, chạm, phím (← → rồi nhả), tay cầm (D-pad rồi nhả) | hình và số của ô đổi ngay, bảng đóng, KHÔNG trừ món nào | ES | High | Một máy | 8 | CHẶN |
| TC-103V-2-3-1 | AC-VP-2-3 | ô 1 máu, ô 2 năng lượng | `setSlot(ô 1, năng lượng)` | hai ô đổi chỗ: ô 1 năng lượng, ô 2 máu; không bao giờ trùng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-2-3-2 | AC-VP-2-3 | như trên, đèn ở ô 2 | chọn Đèn ở ô 1 | hai hình đổi chỗ trên màn | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-4-1 | AC-VP-2-4 | cảm ứng, phím, tay cầm | giả đồng hồ: nhả ở 0,4 s và 0,6 s | < 0,5 s: dùng đúng một lần; ≥ 0,5 s: mở bảng, nhả không dùng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-2-4-2 | AC-VP-2-4 | ba kiểu nhập trên trình duyệt | như trên; bấm hai lần cách nhau 0,2 s | như trên; hai lần bấm dồn chỉ dùng một lần | ES | High | Một máy | 8 | CHẶN |
| TC-103V-2-5-1 | AC-VP-2-5 | một mình, có quái, bảng đang mở bằng chuột / giữ chạm / phím | chờ 5 s, đi bằng cần / WASD, đánh J | ván vẫn chạy (`world.time` tăng), quái đánh, bé đi và đánh được; mở bằng phím thì ← → chọn món, không làm bé đi | ES | High | Một máy | 6 | CHẶN |
| TC-103V-2-5-2 | AC-VP-2-5 | tay cầm, bảng mở | cần trái đi, D-pad ← → | cần đi được; D-pad chỉ đổi món, không làm bé đi | ES | High | Một máy | 4 | CHẶN |
| TC-103V-2-6-1 | AC-VP-2-6 | bảng đang mở | bấm / chạm ra ngoài; rời chuột; mở Balo; Tạm dừng; cho bé ngã | mỗi cách đều đóng bảng, lựa chọn không đổi, không dùng món (rời chuột: đóng sau 0,35 s) | ES | High | Một máy | 8 | CHẶN |
| TC-103V-3-1-1 | AC-VP-3-1 | 667×375 + `?sa=0,44,21,44`, tay phải rồi tay trái, đủ nút kỹ năng | đo hộp hai ô và bảng với J/K/L/␣, E, Giúp, Balo, Dừng, cần ảo | ô ≥ 52 px; không đè nút nào; bảng nằm trọn màn, không đè J/K/L/␣, E; không cuộn | ES | High | Một máy | 6 | CHẶN |
| TC-103V-3-1-2 | AC-VP-3-1 | 932×430 + `?sa=0,44,21,44`, tay phải rồi tay trái, đủ nút kỹ năng | đo hộp hai ô và bảng với J/K/L/␣, E, Giúp, Balo, Dừng, cần ảo | ô ≥ 52 px; không đè nút nào; bảng nằm trọn màn, không đè J/K/L/␣, E; không cuộn | ES | High | Một máy | 6 | CHẶN |
| TC-103V-3-1-3 | AC-VP-3-1 | iPad 1024×768, 1180×820, tay phải và tay trái, có vùng an toàn | vào ván, đo hộp hai ô, các nút và VÒNG cần ảo đang vẽ; mở bảng | hai ô ≥ 52 px, không đè J/K/L/␣, E, Giúp, Balo, Dừng, vòng cần ảo nhìn thấy (lấn vùng nhận cần trong suốt KHÔNG phải lỗi, PD-1199); bảng nằm trọn màn, không cuộn. Vòng cần phải đang được vẽ lúc đo | ES | Medium | Một máy | 5 | CHẶN |
| TC-103V-3-1-4 | AC-VP-3-1 | điện thoại và iPad thật, ngón cái | giữ mở bảng, chọn, dùng 10 lần | không phóng to / cuộn trang, không hiện menu giữ lâu của trình duyệt, không bấm nhầm | MT | High | Máy thật | 8 | CHẶN |
| TC-103V-3-2-1 | AC-VP-3-2 | máy tính không cảm ứng; rồi cắm tay cầm | vào ván | hai ô trên HUD ghi H, U (tay cầm: L2, L1); bấm và rê được | ES | High | Một máy | 4 | CHẶN |
| TC-103V-3-3-1 | AC-VP-3-3 | ảnh hai ô và bảng, người chưa đọc chữ / Designer | hỏi «đổi món ở đâu, món nào là gì» | mỗi món một hình khác nhau, thấy dấu «đổi được» ⇄, hiểu không cần chữ | MN | Medium | Mắt người | 6 | CHẶN |
| TC-103V-3-4-1 | AC-VP-3-4 | bật giảm chuyển động | mở / đóng bảng, chụp 2 khung cách 0,1 s | hiện và tắt thẳng, không trượt, không nhấp nháy | ES | Medium | Một máy | 3 | SAU |
| TC-103V-3-5-1 | AC-VP-3-5 | Cài đặt «Nút cảm ứng: Tắt», có bàn phím; 667×375 và 1280×720 | giữ H ≥ 0,5 s, ← → chọn, thả; làm lại với U | bảng đổi món VẪN hiện, trỏ được 5 món, thả phím là chốt đúng ô, HUD đổi hình và số; không dùng món (PD-1187) | ES | High | Một máy | 5 | CHẶN |
| TC-103V-3-5-2 | AC-VP-3-5 | như trên | nhấn H / U rồi nhả ở 0,3 s; rồi bật lại «Nút cảm ứng» | nhả sớm dùng đúng một lần, không mở bảng; bật lại thì nút cảm ứng và bảng hoạt động như thường | ES | High | Một máy | 3 | CHẶN |
| TC-103V-3-6-1 | AC-VP-3-6 | iPad 1024×768, 1180×820, cảm ứng, tay phải và tay trái | chạm, rồi giữ trên ô 2, gồm điểm nằm trong nửa màn nhận cần ảo (đo hộp ô và hộp vùng cần) | ô nhận: chạm thì dùng đúng một lần, giữ thì mở bảng; cần ảo không khởi động, bé không đi | ES | High | Một máy | 6 | CHẶN |
| TC-103V-3-6-2 | AC-VP-3-6 | iPad 1024×768 và 1180×820, cảm ứng, hai tay; mỗi điểm cách mép ô 2 px (PD-1212). ô 2, 8 điểm TRONG vùng cần (x,y) · 1024 tay phải (444,547) (498,493) (498,601) · 1024 tay trái (581,547) (527,493) (527,601) · 1180 tay phải (561,584) · 1180 tay trái (619,584). 8 điểm NGOÀI vùng cần · 1024 tay phải (552,547) · 1024 tay trái (473,547) · 1180 tay phải (676,584) (618,527) (618,642) · 1180 tay trái (504,584) (562,527) (562,642). Toạ độ tính từ công thức bố cục @ `bcdb56e0`, vùng an toàn 0; khi chạy đo lại hộp ô và hộp `touch-joystick`. 16 điểm quanh ô 1 đều ngoài vùng, theo luật điểm ngoài | ở mỗi điểm: đặt ngón, kéo 60 px, nhấc; đo khoảng cách ô 2 tới vòng cần đang vẽ | điểm TRONG: cần ảo khởi động, bé đi theo hướng kéo. Điểm NGOÀI: cần không khởi động, bé không cần đi. Cả hai: nút không nhận (không món nào bị dùng), bảng chọn món không bật; nhấc thì cần nhả. Ô cách vòng cần nhìn thấy ≥ 16 px | ES | High | Một máy | 5 | CHẶN |
| TC-103V-4-1-1 | AC-VP-4-1 | hai nhân vật cùng máy | đặt lựa chọn khác nhau; đọc khoá lưu; so bản lưu nhân vật trước / sau | mỗi bé nhớ riêng (khoá trên máy), bản lưu nhân vật không đổi một byte | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-1-2 | AC-VP-4-1 | như trên trên trình duyệt | tải lại, đổi nhân vật qua lại | mỗi bé thấy đúng hai món đã chọn | ES | High | Một máy | 5 | CHẶN |
| TC-103V-4-2-1 | AC-VP-4-2 | phòng 2 bé và 3 bé | một bé mở bảng, đổi, dùng; ghi tin hai đầu | bạn không thấy bảng, không loại tin mới; dùng món đi đường đang có | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-4-2-2 | AC-VP-4-2 | khách bản 1.0.2 thật trong phòng của máy mới, và ngược lại | đổi món, dùng món | chơi chung bình thường, 0 lỗi; máy cũ không nhận tin lạ; khách bản cũ vẫn uống bình liên tục được: chấp nhận (PD-1188), không ghi lỗi | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103V-4-3-1 | AC-VP-4-3 | khách, chủ phòng mất sóng; ô 1 bình, ô 2 đèn | bấm từng ô | «Chờ chủ phòng», món còn nguyên, không đặt lượt chờ | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-4-3-2 | AC-VP-4-3 | như trên, mức đơn vị | vitest `itemSlots` | chờ, món còn; bé ngã / tạm dừng không dùng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-4-1 | AC-VP-4-4 | Phòng Thử; ô có bình, đèn, giày, khiên | dùng bằng nút, chuột, H / U, L2 / L1; đọc số món | không món nào dùng được, không trừ, 0 lỗi console (PD-1200) | ES | High | Một máy | 6 | CHẶN |
| TC-103V-4-6-1 | AC-VP-4-6 | Cốt truyện, Tự do; máu và năng lượng thiếu | uống bình máu rồi năng lượng ở từng chế độ | dùng được, mỗi loại trừ 1, chờ theo loại (AC-5-1); không chế độ nào ngoài Phòng Thử cấm bình | ES | High | Một máy | 6 | CHẶN |
| TC-103V-4-6-2 | AC-VP-4-6 | đường tính giờ (đường đua, phòng bẫy, xe tốc hành, mê cung nhanh) | uống hai loại bình ở từng nơi | dùng được như trước, theo lượt chờ | ES | High | Một máy | 8 | CHẶN |
| TC-103V-4-6-3 | AC-VP-4-6 | phòng 2 bé: Mê cung tự do, rồi Cốt truyện (1.0.3 khoá nhiệm vụ đội, Xe Mỏ, Giữ Cổng, Giữ Đèn) | chủ và khách uống hai loại | cả hai máy dùng được, trừ đúng 1 mỗi loại. Đua Kỷ Lục (bản sau) không thuộc ca này | ES | High | Nhiều máy | 10 | CHẶN |
| TC-103V-4-7-1 | AC-VP-4-7 | vitest: 4 màn tính giờ có bóng ma; ô có giày gió | gọi dùng từ ô và từ Balo | không dùng, không trừ, tốc độ không đổi (PD-1200) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-7-2 | AC-VP-4-7 | một mình, đường tính giờ; có 2 giày gió | bấm nút, chuột, H / U, L2 / L1; mở Balo → Dùng; rồi ra ván thường và dùng lại | trong màn tính giờ số giày không đổi, tốc độ và đồng hồ như khi không bấm; ra ván thường dùng được ngay (đối chứng) | ES | High | Một máy | 8 | CHẶN |
| TC-103V-4-8-1 | AC-VP-4-8 | vitest: cảnh Phòng Đố Vui; ô có đèn, giày, khiên | gọi dùng từng món | không dùng, không trừ, như ở Làng (PD-1200) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-8-2 | AC-VP-4-8 | Phòng Đố Vui (chủ và khách); mỗi bé có 2 đèn, 2 giày, 2 khiên | bấm nút, H / U, L2 / L1; chạm Balo (chỉ hiện 🔒 khi đội ≥ 2); bấm ô bình nếu đang gắn | ba món không dùng được, không trừ, không hiệu ứng trên máy nào; bình không bị cấm | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103V-4-5-1 | AC-VP-4-5 | hai ô gắn món khác Bình hồi phục | «Giúp bạn»; dùng món từ Balo | «Giúp bạn» vẫn đếm Bình hồi phục như cũ; Balo dùng được mọi món | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-5-2 | AC-VP-4-5 | (a) một mình; (b) phòng 2 bé giữa ván; hai ô gắn món khác Bình hồi phục | (a) bấm «Giúp bạn», mở Balo dùng đèn; (b) bấm «Giúp bạn», chạm Balo trên cả hai máy | (a) Balo dùng món như cũ, không phụ thuộc hai ô; (b) «Giúp bạn» như cũ, chạm Balo chỉ hiện 🔒, Balo không mở, không trừ món (K-545, PD-1201) | ES | Medium | Nhiều máy | 5 | SAU |
| TC-103V-5-1-1 | AC-VP-5-1 | một mình; máu, năng lượng thiếu | uống máu; bấm lại máu ở giây 10 và 24; uống năng lượng ở giây 11; bấm lại máu ở giây 26; rồi lượt ngược lại (năng lượng trước) | trong 25 s máu không trừ và báo số giây còn lại CỦA MÁU; năng lượng uống được, có số giây riêng; đủ 25 s uống lại được; hai loại không ảnh hưởng nhau | ES | High | Một máy | 5 | CHẶN |
| TC-103V-5-1-2 | AC-VP-5-1 | một mình; đang chờ máu còn khoảng 15 s | Tạm dừng 30 s (và mở Balo 30 s), rồi chơi tiếp | thời gian dừng không tính: còn khoảng 15 s như trước khi dừng | ES | High | Một máy | 3 | CHẶN |
| TC-103V-5-1-3 | AC-VP-5-1 | vitest lượt chờ theo loại | uống ở 0; hỏi lại ở 24 999 và 25 000 ms cho từng loại, xen kẽ loại kia | 24 999 còn chờ, 25 000 uống được; khoá theo loại bình, không theo số ô | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-5-3-1 | AC-VP-5-3 | khách bản cũ (1.0.2 thật) trong phòng chủ bản mới; và khách bản mới trong phòng chủ bản cũ | uống máu, năng lượng, bấm lại trong 25 s | khách cũ uống theo luật của bản cũ, kể cả liên tục: chấp nhận (PD-1188), không ghi lỗi; khách mới chờ riêng từng loại; 0 lỗi console, số bình hai máy khớp | ES | Medium | Nhiều máy | 8 | CHẶN |
| TC-103V-5-4-1 | AC-VP-5-4 | một mình; máu đang chờ còn khoảng 20 s; 667×375 | giữ ô 1 đổi sang khiên (gỡ máu), đợi 3 s; gắn máu vào ô 2; đổi chỗ hai ô; gắn lại ô 1 | vòng hồi luôn đi theo bình máu, số giây chỉ giảm theo thời gian; không lần nào uống thêm được | ES | High | Một máy | 5 | CHẶN |
| TC-103V-5-4-2 | AC-VP-5-4 | một mình; máu đang chờ | mở Balo, thử dùng Bình hồi phục từ đó (nếu có nút); đóng Balo, bấm ô máu | không lấy được thêm lượt: không trừ bình nào; vòng hồi giữ nguyên số giây. Balo không có nút dùng bình thì ghi vậy, đạt | ES | High | Một máy | 4 | CHẶN |
| TC-103V-5-4-3 | AC-VP-5-4 | vitest lượt chờ và đổi ô | uống máu; `setSlot` gỡ, chuyển ô, gắn lại; đọc thời gian còn theo từng ô | ô nào gắn máu đều thấy cùng số giây; ô gắn món không chờ thì 0 | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-6-1-1 | AC-VP-6-1 | vitest sim: giày, khiên (khiên mới và khiên đã mòn còn chắn) | dùng, rồi dùng lại ở +0, +50, +600, +3000 ms | lần sau trả «không áp được»: chỉ trừ 1, hạn và lượng khiên không đổi, không làm mới (PD-1196) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-6-1-2 | AC-VP-6-1 | vitest app: lệnh đang chạy / khách chờ chủ phòng | gọi dùng hai lần khi lần đầu chưa xong; chủ trả lời chậm, và chủ mất sóng | tổng trừ tối đa 1; chủ mất sóng thì 0 và lần sau bấm được | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-6-1-3 | AC-VP-6-1 | một mình; ô 1 Giày gió, ô 2 Khiên, cấp 3 mỗi món | bấm nút cảm ứng, rồi bấm chuột, lặp ở 0, 50, 600, 3000 ms cho từng món | mỗi món chỉ trừ 1 trong cả chuỗi; hạn không đổi; 0 lỗi console; ván không khựng | ES | High | Một máy | 6 | CHẶN |
| TC-103V-6-1-4 | AC-VP-6-1 | như 6-1-3, bàn phím | H và U: nhấn nhả nhanh ở cùng các khoảng cách | như 6-1-3 | ES | High | Một máy | 4 | CHẶN |
| TC-103V-6-1-5 | AC-VP-6-1 | như 6-1-3, tay cầm giả | L2 và L1 ở cùng các khoảng cách; rồi trộn nút / phím / tay cầm trong 1 s | như 6-1-3 | ES | High | Một máy | 5 | CHẶN |
| TC-103V-6-1-6 | AC-VP-6-1 | một mình; Balo có 3 giày, 3 khiên | Balo → Dùng; mở lại Balo bấm Dùng lần nữa; rồi trộn: dùng từ Balo, về ván bấm nút / H ngay (và ngược lại) | chỉ trừ 1 mỗi món khi còn tác dụng, dù dùng đường nào; lần bị chặn không trừ, không làm mới | ES | High | Một máy | 6 | CHẶN |
| TC-103V-6-1-7 | AC-VP-6-1 | phòng 2 bé, CHỦ phòng; giày ở ô 1, khiên ở ô 2 | bấm nút, H / U, L2 / L1 ở 0, 50, 600, 3000 ms | như 6-1-3; máy khách thấy đúng tác dụng, không có thông báo lạ | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-6-1-8 | AC-VP-6-1 | phòng 2 bé, KHÁCH; trễ mạng 0 và 220 ms | như 6-1-7 trên máy khách, dồn trước khi chủ kịp trả lời | khách trừ đúng 1 mỗi món, chủ phòng áp đúng một lần; khiên / tốc không đặt lại | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103V-6-1-9 | AC-VP-6-1 | phòng 2 bé, giữa ván: chủ và khách | mở Balo (nút, phím Tab) | cả hai máy hiện 🔒, Balo không mở (K-545): đường «Balo × chơi chung» không tồn tại; số món không đổi | ES | Medium | Nhiều máy | 3 | CHẶN |
| TC-103V-6-1-10 | AC-VP-6-1 | một mình; (a) đang chạy 👟 nhặt trên map; (b) khiên bộ đồ đang bật, chưa dùng khiên món; (c) nhặt 👟 / khiên trên map khi món đang chạy | bấm ô giày / khiên; đọc số món và hạn | (a) không trừ (không nhanh thêm được); (b) dùng được nếu không bị khiên lớn hơn chặn; (c) vật nhặt trên map vẫn làm mới như cũ, không cộng dồn | ES | Medium | Một máy | 5 | CHẶN |
| TC-103V-6-2-1 | AC-VP-6-2 | vitest sim: giày hết 20 s; khiên hết 15 s; khiên bị đánh vỡ ở giây 3 | dùng lại ngay sau mốc | được, trừ 1, hạn và lượng khiên mới đủ | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-6-2-2 | AC-VP-6-2 | KHIÊN VỠ SỚM: một mình và khách (2 máy); quái đánh hết khiên trước 15 s | thấy khiên hết trên thanh máu thì bấm ô khiên ngay (nút và H) | dùng được ngay: trừ đúng 1, có khiên mới; không phải chờ hết 15 s | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103V-6-2-3 | AC-VP-6-2 | MÓN HẾT HẠN ĐÚNG LÚC BẤM: vitest, đúng mốc hạn −1, 0, +1 ms cho giày và khiên | bấm tại từng mốc | −1: không trừ; từ mốc hết trở đi: trừ 1 và chạy đủ hạn mới; không có trường hợp trừ mà không có tác dụng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-6-2-4 | AC-VP-6-2 | như trên, trên trình duyệt: chủ và khách (220 ms), nút / H / L2 | bấm dồn quanh lúc icon sắp tắt; khách bấm khi khiên vừa vỡ ở chủ mà HUD chưa kịp đổi | mỗi lần trừ đều đi kèm tác dụng mới; tối đa 1 món cho một lần hết hạn; không trừ 2; 0 lỗi console | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103V-6-3-1 | AC-VP-6-3 | vitest: đèn đang sáng, rồi tắt | dùng lại khi sáng; dùng lại sau khi tắt | còn sáng: không trừ; đã tắt: trừ 1, sáng lại | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-6-3-2 | AC-VP-6-3 | một mình, màn tối; đèn ở ô 1 rồi ô 2; Balo có 3 đèn | khi đèn còn sáng bấm lại bằng nút, chuột, H / U, L2 / L1, Balo | không trừ thêm ở mọi đường; thời gian sáng không đặt lại | ES | High | Một máy | 6 | CHẶN |
| TC-103V-6-3-3 | AC-VP-6-3 | phòng 2 bé, chủ và khách, màn tối | bấm lại đèn bằng nút, H / U, L2 / L1 | không trừ thêm trên máy nào (Balo khoá khi chơi chung, xem 6-1-9) | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-6-4-1 | AC-VP-6-4 | vitest: cảnh Làng, có đèn, giày, khiên | gọi dùng từng món | không gửi lệnh trừ, không đặt hiệu ứng (PD-1197) | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-6-4-2 | AC-VP-6-4 | một mình ở Làng; 2 đèn, 2 giày, 2 khiên | mỗi món: nút, chuột, H / U, L2 / L1, Balo → Dùng; giữ để mở bảng đổi món; rồi vào một ván và bấm lại | ở Làng: số món không đổi, không hiệu ứng, 0 lỗi console, bảng đổi món vẫn mở được; vào ván: dùng được ngay | ES | High | Một máy | 7 | CHẶN |
| TC-103V-6-4-3 | AC-VP-6-4 | Làng chung 2 bé: chủ và khách | mỗi máy bấm ba món bằng nút, H / U, L2 / L1 | không máy nào trừ món hay có hiệu ứng | ES | High | Nhiều máy | 5 | CHẶN |
| TC-103V-6-4-4 | AC-VP-6-4 | ở Làng, máu và năng lượng đầy, rồi (nếu dựng được) thiếu | bấm hai ô bình | giữ luật bình hiện nay: đầy thì không trừ; thiếu thì ghi đúng hành vi đang có, không đổi so 1.0.2 | ES | Medium | Một máy | 3 | SAU |

## 2. Bài trình duyệt cũ lệch mã mới (chỉ ghi, chưa sửa)

Đọc mã `b931fba7`, chưa chạy bài nào.

| Bài `tests/e2e/` | Chỗ lệch | Phải sửa |
|---|---|---|
| `lantern.spec.ts` (ca «chạm 🏮», 667 và 932) | đòi `touch-lantern` ẩn khi hết đèn (`toBeHidden` trước khi cấp và sau khi dùng) và tên bài «hết đèn thì nút ẩn»; ô 2 nay mặc định là bình năng lượng và luôn hiện | gắn Đèn vào ô 2 qua bảng (hoặc đặt `mz.itemSlot2.<bé>` = `lantern`) trước; đổi hai `toBeHidden` thành «hiện, mờ, số 0»; đổi tên bài; ca «không đè» giữ nguyên |
| `potion_pick.spec.ts` | bảng nay 5 món; chọn «năng lượng» ở ô 1 làm hai ô đổi chỗ; có thêm khoá `mz.itemSlot2.` | thêm kiểm 5 món và kích thước cả 5 nút `touch-potion-pick-*`; sau khi chọn mana kiểm ô 2 thành máu; dòng lọc khoá `mz.potionPick.` giữ, thêm kiểm khoá ô 2; `data-potion-kind`, phím h giữ |
| `potion_cd.spec.ts` | (đã lỗi thời, xem mục 2b) cả hai ô mặc định là bình nên cùng có vòng hồi | kiểm `cooling` ở CẢ `touch-lantern`; bấm ô 2 trong lúc hồi không trừ bình; thêm nhánh khách chơi chung (thẻ 367) |
| `touch_potion.spec.ts` (HOTFIX-0421) | chỉ canh `touch-potion`; ô 2 nay cũng uống được bình | `r.down` không chứa cả `touch-lantern`; số lần dùng tính cả hai ô; lặp ca chạm dồn 0,6 s cho ô 2 |
| `dr20_potion_row.spec.ts` | tên và lời báo ghi «Máu», «đèn lồng»; ô 2 có sẵn không cần cấp đèn | đổi lời thành «ô 1», «ô 2»; thêm kiểm ô 2 không giao giữa vùng chơi ở cả các khổ của ca đầu; ca hai bỏ phần cấp đèn hoặc gắn Đèn vào ô 2 |
| `zz_pad_in47.spec.ts` | gán `m.input2.onPotion` nhưng 2D nay gọi `onItem(i)`: `calls` không còn `potion`, bài đỏ | gán `onItem = (i) => calls.push('item' + i)`; đòi `item0` khi bấm L2 (thêm L1 → `item1`); nhấn 160 ms < 500 ms vẫn là «dùng»; nhãn trang thử tay cầm là «Vật phẩm 1 / 2» |
| `icon_apply.spec.ts` | đòi `[touch-potion] .icon:not(.ph)` đúng 1; ô vật phẩm nay có hình món và dấu ⇄ | chạy lại trước; nếu đỏ thì đếm trong `.tb-key`; thêm `touch-lantern` vào danh sách |

Bản 3D (`src/render3d`) vẫn dùng `onPotion`, một ô; ngoài phạm vi US.

## 2b. Bài đã viết còn theo luật cũ (chung lượt chờ hoặc K-746 «dùng lại làm mới»), Tester / Dev sửa trước khi chạy

| Tệp (`origin/wip/103-next`) | Bài | Đòi gì (cũ) | Sửa theo |
|---|---|---|---|
| `tests/e2e/item_slots_103.spec.ts` | TC-103V-1-5-1 | hai ô chung vòng hồi | ca 1-5-1, 5-1-1 |
| `tests/e2e/item_slots_103.spec.ts` | TC-103V-1-5-2, 1-5-3 | ô 2 (năng lượng) bị khoá theo ô 1 | ca 1-5-2, 1-5-3; soát luôn 1-5-4 |
| `tests/e2e/potion_cd.spec.ts` | K-236 (uống ô 1, ô 2 cũng `cooling`), K-367 (cả hai ô hồi) | chung lượt chờ | AC-VP-5-1, 5-3 |
| `src/game/scenes/lostPotion156.test.ts` | K-367 «cả máu lẫn năng lượng phải chờ» | chung lượt chờ | ca 1-5-5 |
| `src/sim/windBoots.test.ts` | «dùng lại → làm mới hạn 20 giây» | K-746 | ca 6-1-1 (vật nhặt map vẫn làm mới) |
| `src/sim/bubbleShield.test.ts` | «dùng lại → đầy lại 30 % và 15 giây mới» | K-753 | ca 6-1-1, 6-2-1 |

Thêm theo PD-1199..1201: bài `item_slots_103` của 3-1-3, 4-4-1, 4-5-2 viết theo kỳ vọng cũ, sửa theo ca mới (bản đổi cho khớp game ở nhánh `test/103-item-run` không dùng nguyên trạng, xem `.claude/review/K-421.md`).

Tệp ca cũ: TC-097-R-2 (a) và TC-097-W-6 (a) trong `TC-097-DUOC-SI.md` đã đánh dấu hết hiệu lực.

## 3. Điểm cần Mia

| # | Vướng |
|---|---|
| Q-V1 | **ĐÃ ĐÓNG (PD-1186, US v1.02):** mọi bé, gồm khách, chờ 25 s; ca 1-5-3 đúng |
| H-e | **ĐÃ ĐÓNG (PD-1195):** tách, mỗi loại 25 s |

## 4. Ma trận AC ↔ TC (33 / 33)

| AC | Số ca | TC |
|---|---|---|
| AC-VP-1-1 | 1 | TC-103V-1-1-1 |
| AC-VP-1-2 | 1 | TC-103V-1-2-1 |
| AC-VP-1-3 | 1 | TC-103V-1-3-1 |
| AC-VP-1-4 | 2 | TC-103V-1-4-1, TC-103V-1-4-2 |
| AC-VP-1-5 | 1 | TC-103V-1-5-1 |
| AC-VP-2-1 | 5 | TC-103V-2-1-1, TC-103V-2-1-2, TC-103V-2-1-3, TC-103V-2-1-4, TC-103V-2-1-5 |
| AC-VP-2-2 | 1 | TC-103V-2-2-1 |
| AC-VP-2-3 | 2 | TC-103V-2-3-1, TC-103V-2-3-2 |
| AC-VP-2-4 | 2 | TC-103V-2-4-1, TC-103V-2-4-2 |
| AC-VP-2-5 | 2 | TC-103V-2-5-1, TC-103V-2-5-2 |
| AC-VP-2-6 | 1 | TC-103V-2-6-1 |
| AC-VP-3-1 | 4 | TC-103V-3-1-1, TC-103V-3-1-2, TC-103V-3-1-3, TC-103V-3-1-4 |
| AC-VP-3-6 | 2 | TC-103V-3-6-1, TC-103V-3-6-2 |
| AC-VP-3-2 | 1 | TC-103V-3-2-1 |
| AC-VP-3-3 | 1 | TC-103V-3-3-1 |
| AC-VP-3-4 | 1 | TC-103V-3-4-1 |
| AC-VP-3-5 | 2 | TC-103V-3-5-1, TC-103V-3-5-2 |
| AC-VP-4-1 | 2 | TC-103V-4-1-1, TC-103V-4-1-2 |
| AC-VP-4-2 | 2 | TC-103V-4-2-1, TC-103V-4-2-2 |
| AC-VP-4-3 | 2 | TC-103V-4-3-1, TC-103V-4-3-2 |
| AC-VP-4-4 | 1 | TC-103V-4-4-1 |
| AC-VP-4-6 | 3 | TC-103V-4-6-1, TC-103V-4-6-2, TC-103V-4-6-3 |
| AC-VP-4-7 | 2 | TC-103V-4-7-1, TC-103V-4-7-2 |
| AC-VP-4-8 | 2 | TC-103V-4-8-1, TC-103V-4-8-2 |
| AC-VP-4-5 | 2 | TC-103V-4-5-1, TC-103V-4-5-2 |
| AC-VP-5-1 | 3 | TC-103V-5-1-1, TC-103V-5-1-2, TC-103V-5-1-3 |
| AC-VP-5-2 | 2 | TC-103V-1-5-2, TC-103V-1-5-4 |
| AC-VP-5-3 | 3 | TC-103V-1-5-3, TC-103V-1-5-5, TC-103V-5-3-1 |
| AC-VP-5-4 | 4 | TC-103V-1-5-6, TC-103V-5-4-1, TC-103V-5-4-2, TC-103V-5-4-3 |
| AC-VP-6-1 | 10 | TC-103V-6-1-1, TC-103V-6-1-2, TC-103V-6-1-3, TC-103V-6-1-4, TC-103V-6-1-5, TC-103V-6-1-6, TC-103V-6-1-7, TC-103V-6-1-8, TC-103V-6-1-9, TC-103V-6-1-10 |
| AC-VP-6-2 | 4 | TC-103V-6-2-1, TC-103V-6-2-2, TC-103V-6-2-3, TC-103V-6-2-4 |
| AC-VP-6-3 | 3 | TC-103V-6-3-1, TC-103V-6-3-2, TC-103V-6-3-3 |
| AC-VP-6-4 | 4 | TC-103V-6-4-1, TC-103V-6-4-2, TC-103V-6-4-3, TC-103V-6-4-4 |

## Lịch sử

- v1.00 · 2027-01-02 · (QC) June · bản đầu, K-260101-359: 40 ca, 20 AC. Chưa chạy.
- v1.01 (2027-01-02, K-260101-372, June): theo US v1.02: +2 ca AC-VP-3-5, đóng Q-V1; 42 ca.
- v1.02 (2027-01-02, K-260101-413, June): theo US v1.03: viết lại ca lượt chờ (tách máu / năng lượng), +ca AC-5-1..5-4, 6-1..6-4, danh sách bài lỗi thời; 70 ca.
- v1.03 (2027-01-02, K-260101-420, June): US v1.04, PD-1199..1201: sửa 3-1-3, 4-4-1, 4-5-2, +ca AC-3-6, 4-6, 4-7, 4-8; 79 ca.
- v1.04 (2027-01-02, K-260101-443, June): theo CA-103-DOI-104: V-4-2-1 2–3 bé; V-4-6-2 bỏ Xe Mỏ; V-4-6-3 Mê cung tự do / Cốt truyện.
- v1.05 (2027-01-03, K-260101-446, June): V-3-6-2 theo PD-1212: 8 điểm trong / 8 điểm ngoài vùng cần.
