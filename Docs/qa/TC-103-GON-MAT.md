# TC · 1.0.3 Phòng Đố Vui, Pet đi nhặt, Gọn mắt · AC-103Q, 103P, 103G
Phiên bản: v1.06 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-297 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `344a2c67`: `US-103-PHONG-DO-VUI.md` v1.01, `US-103-PET-DI-NHAT.md` v1.01, `US-103-GON-MAT.md` v1.01, PD-1115..1135. Mẫu Dom trên `origin/wip/103-next`: `Docs/design/NGAN-GON-103.md` v1.00, `Docs/design-art/ART-103-DO-VUI.md` v1.00. Bảng AC của Dev: K-295 (#61, #59, #30), K-303 (#57, #62). Mẫu ca: `TC-103-HE-TANG4.md`.

**120 ca** · CHẶN 97 (335 phút) · SAU 23 (96 phút) · cách: ES 70, VM 31, MN 13, TB 3, VS 2, MT 1 · ưu tiên: High 97, Medium 23 · AC 86 / 86. Phút là ước tính, chưa đo.

## 0. Quy ước

- **Cách:** `VS` = bài tự động đã có / lệnh đo · `VM` = bài tự động (vitest) chạy hoặc viết thêm · `ES` = trình duyệt bằng kịch bản tự động (e2e) · `TB` = trình duyệt làm theo bước · `MN` = mắt người soát ảnh / khung hình · `MT` = máy thật.
- **Tầng:** L1 đơn vị · L2 relay + sim · L3 nhiều máy giả · L4 trình duyệt · L5 máy thật.
- **1.0.3:** `CHẶN` = chưa Đạt thì không gắn nhãn 1.0.3 (riêng Đố Vui và Pet đi nhặt: có thể giữ cờ tắt thay vì chặn nhãn, theo PD-1119, PD-1122) · `SAU` = chạy được sau khi gắn nhãn, lỗi thì mở thẻ.
- **Môi trường:** 667×375 và 932×430; tai thỏ `?sa=t,r,b,l`; giảm chuyển động; relay chỉ `ws://localhost`, ID thử; máy cũ = bản 1.0.2 thật. Tay cầm giả lập bằng `navigator.getGamepads`.
- **Cờ:** `?quiz`, `?petpick`. Mục chưa gộp vào bản đang kiểm thì ca ghi TBD kèm thẻ chờ, không ghi Đạt; dời mục khỏi 1.0.3 là việc của PO.
- **Dev đã có bài (K-295, K-303):** #30, #57, #59, #61, #62 có bài đơn vị; ca `VM` của các mục đó chạy lại bài sẵn có, ca trình duyệt là phần Dev ghi «chưa chạy». Chưa có bài: Trấn Phái (G-57-5-2), phím và tay cầm khi lưới bị khoá (G-57-3-2, 3-3, 3-4).

## 1. US-103Q-1 · Chọn Đố Vui

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103Q-1-1-1 | AC-103Q-1-1 | `?quiz`, đội trưởng ở sảnh | mở danh sách chế độ, đếm thẻ, chạm thẻ Đố Vui | đúng 1 thẻ 🧩 có ảnh `quiz_card`, icon trước chữ ≤ 3 từ, nhãn số bé 1–6; chọn được như thẻ khác | ES | High | L4 | 4 | CHẶN |
| TC-103Q-1-1-2 | AC-103Q-1-1 | như trên, chỉ bàn phím rồi chỉ tay cầm (giả lập `getGamepads`) | đi tới thẻ, Enter / nút A, ✓ | chọn được Đố Vui, viền focus thấy rõ, không kẹt focus | ES | Medium | L4 | 4 | SAU |
| TC-103Q-1-2-1 | AC-103Q-1-2 | thẻ Đố Vui, mẫu ART-103-DO-VUI | xem cách chơi; soát 3 ảnh `quiz_step_1..3` | đúng 3 hình không chữ (trừ số 1, 2, 3 trên đèn): xoay gương, bật đèn theo số, cả đội ra cổng; tải được, không khung vỡ | MN | Medium | L4 | 5 | SAU |
| TC-103Q-1-3-1 | AC-103Q-1-3 | **GỘP → K-2-1-3 + K-2-5-1 (M4-103 v1.04, không chạy riêng).** không `?quiz`, `open: false` | tạo phòng, mở danh sách, chơi một ván; bắt tin phòng | không có thẻ Đố Vui; tin phòng và game như bản trước | ES | High | L4 | 4 | CHẶN |
| TC-103Q-1-3-2 | AC-103Q-1-3 | nhánh gộp, cờ tắt | golden + bitparity `--maxWorkers=1`; `git diff --stat` thư mục golden | 0 khác biệt | VS | High | L1 | 1 | CHẶN |
| TC-103Q-1-3-3 | AC-103Q-1-3 | **GỘP → K-4-2-2 (M4-103 v1.04, không chạy riêng).** bản phát hành có bật cờ (PD-1119) | mở app không tham số | chỉ khi mọi ca Đố Vui nhãn CHẶN đã Đạt thì `open: true`; còn ca CHẶN chưa Đạt thì thẻ không hiện | TB | High | L4 | 8 | CHẶN |
| TC-103Q-1-4-1 | AC-103Q-1-4 | **GỘP → K-2-4-1 (M4-103 v1.04, không chạy riêng).** đội trưởng bản mới `?quiz`, một ghế là bản 1.0.2 thật | đội trưởng nhìn thẻ, chạm; đội trưởng chọn lại vùng / trò khác | thẻ 🧩 VẪN SÁNG, 🚀 mờ + 🔒🔄 ở dòng bạn cũ (PD-1163); không vào được Đố Vui; `pick.m` không có giá trị mới; máy cũ 0 lỗi, vẫn nhận tin chọn bản đồ | ES | High | L4 | 4 | CHẶN |
| TC-103Q-1-4-2 | AC-103Q-1-4 | **GỘP → K-2-4-1 (M4-103 v1.04, không chạy riêng).** đang chọn Đố Vui rồi máy cũ / máy cờ tắt mới vào phòng | máy cũ vào sảnh; đội trưởng bấm 🚀 | thẻ vẫn sáng, 🚀 mờ + 🔒🔄 (PD-1163); không đưa máy cũ vào phòng đố, không treo sảnh; máy cũ rời thì 🚀 sáng lại | ES | High | L4 | 4 | CHẶN |
| TC-103Q-1-5-1 | AC-103Q-1-5 | 667×375 và 932×430, đủ mọi thẻ chế độ, có `?sa=0,44,21,44` | mở danh sách; đo `scrollHeight`, hộp thẻ và nút | không cuộn dọc; thẻ nào cũng tới được (lật trang nếu có); nút ≥ 44 px; không đè `--sa-*` | ES | High | L4 | 4 | CHẶN |
| TC-103Q-1-6-1 | AC-103Q-1-6 | 1 bé trong phòng, `?quiz` | chọn Đố Vui, bấm 🚀 | 🚀 sáng, vào phòng đố | ES | High | L4 | 4 | CHẶN |

## 2. US-103Q-2 · Giải đố

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103Q-2-1-1 | AC-103Q-2-1 | dữ liệu màn đố | đếm vật: quái, boss, bẫy sát thương, đồng hồ; đúng 2 `rotate`, 3 `sequence`, 1 cổng | 0 quái, 0 boss, 0 bẫy, không giờ đếm | VM | High | L1 | 1 | CHẶN |
| TC-103Q-2-1-2 | AC-103Q-2-1 | 1 bé, chơi từ đầu tới thắng rồi đứng yên 3 phút ván khác | chơi, theo dõi máu và HUD | máu không giảm; không đồng hồ; không có màn thua | ES | High | L4 | 4 | CHẶN |
| TC-103Q-2-2-1 | AC-103Q-2-2 | gương chưa đúng đích | VM: bấm tương tác 1 lần; đủ 4 lần; bấm khi đứng xa | mỗi lần đúng 1 nấc, 4 nấc về đầu; đứng xa không xoay | VM | High | L1 | 1 | CHẶN |
| TC-103Q-2-2-2 | AC-103Q-2-2 | ảnh phòng đố, bản mô phỏng mù màu | nhìn ký hiệu đích và kim ở 667×375 | thấy đích và đúng / chưa đúng mà không cần màu, không cần đọc | MN | High | L4 | 5 | CHẶN |
| TC-103Q-2-3-1 | AC-103Q-2-3 | gương còn 1 nấc | xoay tới đúng rồi bấm thêm 3 lần | khoá, giữ sáng, không xoay; đếm xoay +1 đúng một lần | VM | High | L1 | 1 | CHẶN |
| TC-103Q-2-4-1 | AC-103Q-2-4 | đèn 1, 2, 3 | bật lần lượt 1, 2, 3 | đèn sáng từng cái, đếm 1 → 2 → 3 | VM | High | L1 | 1 | CHẶN |
| TC-103Q-2-4-2 | AC-103Q-2-4 | 667×375 | nhìn số trên đèn tắt và sáng | đọc được số 1, 2, 3 không che nhau | MN | High | L4 | 5 | CHẶN |
| TC-103Q-2-5-1 | AC-103Q-2-5 | 1 gương đã khoá, đã bật đèn 1, 2 | bật sai (bấm lại đèn 1); làm lại 1, 2, 3 | các đèn tắt, đếm 0, gương vẫn khoá; làm lại được ngay, xong bình thường | VM | High | L1 | 1 | CHẶN |
| TC-103Q-2-5-2 | AC-103Q-2-5 | đã bật 1 đèn; bấm đèn 3 rồi bấm dồn 5 lần trong 1 s | trình duyệt | tắt và đếm 0; không mất máu, không khoá nút, không kẹt trạng thái | ES | Medium | L4 | 4 | SAU |
| TC-103Q-2-6-1 | AC-103Q-2-6 | hai thứ tự: gương trước, đèn trước; xen kẽ | VM ba thứ tự | cổng mở chỉ khi đủ 2 gương và 3 đèn; thiếu 1 thì đóng | VM | High | L1 | 1 | CHẶN |
| TC-103Q-2-7-1 | AC-103Q-2-7 | bản lưu trước ván | xuất bản lưu, thắng Đố Vui, xuất lại, so | EXP, vàng, đồ, danh hiệu, tiến độ cốt truyện y nguyên; màn thắng không hiện thưởng | ES | High | L4 | 4 | CHẶN |
| TC-103Q-2-7-2 | AC-103Q-2-7 | một bé ở ngoài cổng | 2 bé: 1 bé vào cổng, rồi cả 2 | 1 bé chưa thắng; cả đội đứng cổng thì ra màn thắng | VM | High | L2 | 1 | CHẶN |
| TC-103Q-2-8-1 | AC-103Q-2-8 | màn thắng; tạm dừng giữa chừng | bấm chơi lại; ván khác bấm về Làng | chơi lại: gương, đèn, cổng, đếm về đầu; về Làng như chế độ phòng khác | ES | High | L4 | 4 | CHẶN |
| TC-103Q-2-8-2 | AC-103Q-2-8 | 2 bé, đội trưởng bấm chơi lại khi một bé đang bấm đèn | 2 máy | cả hai máy về trạng thái đầu giống nhau, không còn đèn sáng sót | ES | High | L3 | 4 | CHẶN |
| TC-103Q-2-9-1 | AC-103Q-2-9 | 667×375 và 932×430, `?sa=0,44,21,44` | đứng cạnh từng gương, đèn; đo nút tương tác, HUD | nút ≥ 44 px; không cuộn dọc; vật đang đứng cạnh không bị HUD che; mục tiêu 🪞 0/2, 💡 0/3 đổi đúng | ES | High | L4 | 4 | CHẶN |
| TC-103Q-2-9-2 | AC-103Q-2-9 | chỉ bàn phím, rồi chỉ tay cầm | chơi trọn phòng, tạm dừng, chơi lại | làm được hết không cần chạm | ES | Medium | L4 | 4 | SAU |
| TC-103Q-2-10-1 | AC-103Q-2-10 | giảm chuyển động bật | xoay, bật đúng, bật sai, mở cổng; quay khung hình | đổi ngay, không tia chạy, nhấp nháy, rung; vẫn phân biệt đúng / chưa | MN | High | L4 | 5 | CHẶN |
| TC-103Q-2-11-1 | AC-103Q-2-11 | đọc to bật, rồi tắt | vào phòng, xoay, bật; chơi lại | câu `line` đọc đúng 1 lần mỗi lần vào; tiếng xoay / bật là tiếng sẵn có; tắt thì im | ES | Medium | L4 | 4 | SAU |

## 3. US-103Q-3 · Cùng bạn, rớt mạng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103Q-3-1-1 | AC-103Q-3-1 | 2 bé, `?quiz` | 🚀; bé A xoay gương, bé B bật đèn | cùng một phòng; máy kia thấy đổi trong ≤ 1 s | ES | High | L3 | 4 | CHẶN |
| TC-103Q-3-1-2 | AC-103Q-3-1 | 6 bé | 🚀; 6 bé đi tới các vật, làm xong, ra cổng | 6 máy cùng phòng, trạng thái giống nhau ≤ 1 s; 6 bé không kẹt nhau; thắng cùng lúc | ES | High | L3 | 8 | CHẶN |
| TC-103Q-3-2-1 | AC-103Q-3-2 | 2 bé cùng gương | VM: hai lệnh tương tác cùng tick; gương còn 1 nấc | xử lý lần lượt, mỗi lệnh 1 nấc; đã khoá thì lệnh sau bỏ, đếm chỉ +1 | VM | High | L2 | 1 | CHẶN |
| TC-103Q-3-2-2 | AC-103Q-3-2 | 2 bé bật đèn cùng lúc, đúng số | VM: hai lệnh cùng đèn k+1 cùng tick | ghi đúng một lần, không bị tính là sai rồi tắt hết (mặc định đề xuất, xem C-1) | VM | Medium | L2 | 1 | SAU |
| TC-103Q-3-3-1 | AC-103Q-3-3 | 3 bé, 1 gương khoá, đèn 1 sáng | bé không làm chủ mất mạng; 2 bé còn lại làm xong, ra cổng | tiến độ giữ; thắng được; cổng không chờ bé mất kết nối | ES | High | L3 | 4 | CHẶN |
| TC-103Q-3-3-2 | AC-103Q-3-3 | 2 bé, cổng đã mở, chủ đang đứng ở cổng | bé khách rời hẳn | ván thắng ngay hoặc khi chủ đứng cổng, không treo | ES | High | L3 | 4 | CHẶN |
| TC-103Q-3-4-1 | AC-103Q-3-4 | 1 gương khoá, đèn 1, 2 sáng | bé mất mạng nối lại; ván khác bé mới vào muộn | máy đó thấy đúng gương khoá, đèn đang bật, đếm đúng, tương tác được | ES | High | L3 | 4 | CHẶN |
| TC-103Q-3-4-2 | AC-103Q-3-4 | bé mất mạng, trong lúc đó đội bật sai (đèn tắt) rồi chơi lại | nối lại | thấy trạng thái hiện tại, không còn trạng thái cũ | ES | Medium | L3 | 4 | SAU |
| TC-103Q-3-5-1 | AC-103Q-3-5 | 3 bé, đang giải dở | chủ phòng bấm rời; ván khác chủ mất mạng > 15 s | xử lý giống hệt chế độ phòng khác của cùng bản (đối chiếu một ván Giữ Cổng / mê cung, xem C-2); không treo; bản lưu các máy còn nguyên | ES | High | L3 | 4 | CHẶN |
| TC-103Q-3-6-1 | AC-103Q-3-6 | phòng đố 2 bé, màn chơi, tạm dừng, màn thắng | quét DOM | không ô nhập chữ, không chat, không bảng so số gương / đèn của từng bé | ES | Medium | L4 | 4 | SAU |

## 4. US-103P-1 · Nhặt

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103P-1-1-1 | AC-103P-1-1 | cờ `petPickup`, 3 loại pet (drone, cáo, rùa), đứng yên | VM: đặt vật bổ trợ cách chủ 1, 2, 3 ô | drone, cáo nhặt ≤ 3 s; rùa ≤ 5 s | VM | High | L1 | 1 | CHẶN |
| TC-103P-1-1-2 | AC-103P-1-1 | app `?petpick`, bé có pet | trình duyệt: hạ quái tới khi rơi vật (hoặc đặt bằng lệnh), đứng yên | pet tới, chạm, vật mất; icon buff và tiếng như tự nhặt; pet quay về | ES | High | L4 | 4 | CHẶN |
| TC-103P-1-2-1 | AC-103P-1-2 | vật cách chủ 3 ô và 3,1 ô, 5 ô | VM | ≤ 3 ô thì đi; > 3 ô pet không rời chủ | VM | High | L1 | 1 | CHẶN |
| TC-103P-1-3-1 | AC-103P-1-3 | từng loại vật bổ trợ K-393, gồm ⭐ và 🔄; đang có buff cùng loại | VM: pet nhặt | vật mất; chủ pet nhận đúng hiệu lực qua `applyBuff`, làm mới hạn, không chồng; `buffTaken` mang ghế chủ | VM | High | L1 | 1 | CHẶN |
| TC-103P-1-4-1 | AC-103P-1-4 | chìa khoá, thùng vật tư, rương, manh mối, đèn, gương đặt cạnh pet | VM đủ 6 loại | không nhặt, không mở, không tương tác; tiến độ và số chìa không đổi | VM | High | L1 | 1 | CHẶN |
| TC-103P-1-5-1 | AC-103P-1-5 | 3 vật trong tầm; bé nhặt mất vật pet đang nhắm | VM | nhặt gần pet nhất trước, mỗi lần một; vật mất thì bỏ, chọn vật kế hoặc quay về; không nhận đôi | VM | High | L1 | 1 | CHẶN |
| TC-103P-1-6-1 | AC-103P-1-6 | chủ chạy ra xa khi pet đang đi; vật sau tường | VM: pet cách chủ > 6 ô; cáo, rùa | bỏ vật, bắt kịp chủ; không xuyên tường, không kẹt | VM | High | L1 | 1 | CHẶN |
| TC-103P-1-7-1 | AC-103P-1-7 | chủ ngã, vật gần; rồi được đỡ dậy | VM | đang ngã không nhặt; dậy thì nhặt | VM | High | L1 | 1 | CHẶN |
| TC-103P-1-8-1 | AC-103P-1-8 | pet đang báo bí mật / bắn tia, vật trong tầm | VM: đo nhịp và sát thương, so cờ tắt | nhịp báo và tia, sát thương bằng nhau; vẫn nhặt được | VM | High | L1 | 1 | CHẶN |

## 5. US-103P-2 · An toàn, cùng bạn, rớt mạng

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103P-2-1-1 | AC-103P-2-1 | sim cờ tắt | golden + bitparity `--maxWorkers=1`; `git diff --stat` thư mục golden | 0 khác biệt | VS | High | L1 | 1 | CHẶN |
| TC-103P-2-1-2 | AC-103P-2-1 | app cờ tắt (chưa bật), 2 bé | chơi, để vật rơi cạnh pet | pet không nhặt; hành vi như bản trước | ES | High | L4 | 4 | CHẶN |
| TC-103P-2-2-1 | AC-103P-2-2 | cờ bật, cùng seed, cùng thao tác | VM chạy 2 lần, so trạng thái và số lần rút ngẫu nhiên; `node tools/check-boundaries.mjs` | giống nhau; không rút thêm số; không `Math.random` / `Date.now`; lệnh sạch | VM | High | L1 | 1 | CHẶN |
| TC-103P-2-3-1 | AC-103P-2-3 | 2 bé, vật gần B hơn A nhưng trong tầm A | VM | pet A không lấy; B chạm vẫn nhặt; pet B lấy được nếu vật trong tầm B | VM | High | L2 | 1 | CHẶN |
| TC-103P-2-3-2 | AC-103P-2-3 | 6 bé đứng chụm, nhiều vật rơi | VM: 60 s giả | mỗi vật chỉ tới pet / bé theo luật «gần chủ»; tổng buff nhận = tổng vật mất | VM | High | L2 | 1 | CHẶN |
| TC-103P-2-4-1 | AC-103P-2-4 | 2 pet, một vật cách đều hai chủ | VM, đảo thứ tự vào phòng | đúng một pet nhặt, theo thứ tự ghế; một `buffTaken` | VM | High | L2 | 1 | CHẶN |
| TC-103P-2-5-1 | AC-103P-2-5 | 2 máy, `?petpick` cả hai | pet của khách nhặt; pet của chủ nhặt | mọi máy thấy pet đi, vật mất, buff đúng bé, lệch ≤ 1 s | ES | High | L3 | 4 | CHẶN |
| TC-103P-2-5-2 | AC-103P-2-5 | 6 bé, 6 pet | rơi nhiều vật | không vật nhân đôi hay còn bóng trên máy khách; 0 lỗi console | ES | Medium | L3 | 8 | SAU |
| TC-103P-2-6-1 | AC-103P-2-6 | 2 bé | chủ pet mất mạng (đứng chờ), thả vật cạnh pet; rồi nối lại | lúc chờ pet không nhặt; nối lại thì nhặt | ES | High | L3 | 4 | CHẶN |
| TC-103P-2-6-2 | AC-103P-2-6 | 3 bé | chủ pet rời hẳn khi pet đang đi tới vật | pet đi theo bé như hiện nay; vật còn cho bé khác; không lỗi | ES | High | L3 | 4 | CHẶN |
| TC-103P-2-6-3 | AC-103P-2-6 | đổi chủ phòng: đội trưởng rời khi pet đang đi tới vật, 2 máy đều bản mới | 2 bé khách còn lại, chủ mới nhận | vật không mất cũng không phát hai lần; pet chủ mới vẫn nhặt; 0 lỗi | ES | High | L3 | 4 | CHẶN |
| TC-103P-2-7-1 | AC-103P-2-7 | đội có máy bản 1.0.2 thật làm khách | pet máy mới và máy cũ nhặt | máy cũ không lỗi; `PROTOCOL_VERSION` giữ nguyên | ES | High | L3 | 4 | CHẶN |
| TC-103P-2-7-2 | AC-103P-2-7 | đổi chủ sang máy 1.0.2 hoặc máy cờ tắt | chủ mới mới nhận, thả vật cạnh pet | không lỗi, không mất đồ; pet có nhặt hay không: ghi hành vi thật (TBD C-3) | ES | Medium | L3 | 4 | SAU |
| TC-103P-2-8-1 | AC-103P-2-8 | 667×375 và 932×430 | ảnh trước và trong lúc pet nhặt | không thêm nút, bảng, chữ; không cuộn dọc; pet không che joystick, nút chiêu (soát ảnh) | MN | Medium | L4 | 5 | SAU |
| TC-103P-2-9-1 | AC-103P-2-9 | giảm chuyển động bật | quay khung hình lúc pet nhặt | pet vẫn đi tới vật; không vệt, tia hút, nảy; chỉ icon buff tĩnh | MN | High | L4 | 5 | CHẶN |

## 6. US-103G-30 · Vai đội ở sảnh

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103G-30-1-1 | AC-103G-30-1 | 6 nghề | VM hàm icon vai; mỗi nghề một bé | Hộ vệ 🛡; Xạ thủ, Pháp sư, Sát Thủ ⚔️; Dược Sĩ 🧪; Người Gọi Thú 🐾; đúng 1 icon, không 💚 | VM | High | L1 | 1 | CHẶN |
| TC-103G-30-2-1 | AC-103G-30-2 | 2 máy ở sảnh | bé B đổi nghề; vào; rời; đo giờ | máy kia đổi icon ≤ 1 s | ES | High | L3 | 4 | CHẶN |
| TC-103G-30-2-2 | AC-103G-30-2 | 3 bé, đội trưởng rời | 2 máy còn lại | đội trưởng mới: icon vai, số ô gợi ý, ✔ đúng theo đội hiện tại | ES | Medium | L3 | 4 | SAU |
| TC-103G-30-3-1 | AC-103G-30-3 | trần 3 (mặc định 1.0.3) | VM và ảnh trần 3 | ô: 🛡🧪⚔️; ô sáng khi có bé vai đó; 🐾 không lấp ô. Trần 4, 5, 6 xem `M4-104.md` | VM | High | L1 | 1 | CHẶN |
| TC-103G-30-3-2 | AC-103G-30-3 | khách và đội trưởng, trần 3 và 6 | ảnh 2 máy | cả hai thấy cùng dòng gợi ý, hiểu được không cần đọc | MN | Medium | L4 | 5 | SAU |
| TC-103G-30-4-1 | AC-103G-30-4 | đội đủ 🛡🧪⚔️; đội thiếu từng vai | VM + nhìn | đủ thì ✔; thiếu thì không ✔, không ✗, không đỏ | VM | High | L1 | 1 | CHẶN |
| TC-103G-30-5-1 | AC-103G-30-5 | đội 3 Xạ thủ | đội trưởng bấm 🚀 | vào ván ngay, không hộp hỏi | ES | High | L4 | 4 | CHẶN |
| TC-103G-30-6-1 | AC-103G-30-6 | phòng 6 bé, 667×375 và 932×430, `?sa=0,44,21,44` | đo DOM sảnh; chạy `lobby_overlap` | 6 hàng + gợi ý thấy hết, không cuộn dọc; icon ≥ 24 px; chạm được thì vùng ≥ 44 px và đọc tên vai (C-4) | ES | High | L4 | 4 | CHẶN |
| TC-103G-30-7-1 | AC-103G-30-7 | 3 bé, bé Dược Sĩ mất mạng rồi rời hẳn | nhìn hàng và gợi ý | đang chờ: icon mờ cùng hàng, ô 🧪 vẫn sáng; rời hẳn: ô tắt, ✔ mất | ES | High | L3 | 4 | CHẶN |
| TC-103G-30-8-1 | AC-103G-30-8 | phòng có máy 1.0.2 thật | xem sảnh máy mới; bắt tin phòng | icon suy từ nghề; không thêm tin; `PROTOCOL_VERSION` không đổi; máy cũ 0 lỗi | ES | High | L3 | 4 | CHẶN |

## 7. US-103G-57 · Ngăn chi tiết (DR-06)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103G-57-1-1 | AC-103G-57-1 | Balo, Cửa hàng, Chế tạo; chưa chọn; 667×375, 932×430, không tai thỏ | đo bề rộng danh sách, đếm cột | không cột trống «Chạm một món»; danh sách hết bề ngang; Cửa hàng 3 cột ở 667, 4 cột ở 932 (mẫu Dom); (667 có tai thỏ `?sa=0,44,21,44` còn 2 cột: chấp nhận, vẫn hết bề ngang) | ES | High | L4 | 4 | CHẶN |
| TC-103G-57-2-1 | AC-103G-57-2 | 3 màn, món dài nhất, `?sa=0,44,21,44` | chạm món; đo hộp nút | ngăn vào từ phải; Mặc / Bán / Mua / Chế nằm trọn màn, ≥ 44 px; lưới không xếp lại (cùng số cột, cùng thứ tự; lệch ≤ 2 px do làm tròn không tính) | ES | High | L4 | 4 | CHẶN |
| TC-103G-57-2-2 | AC-103G-57-2 | Balo, Cửa hàng, Chế tạo | bấm từng nút hành động trong ngăn (chạm thật) | hành động chạy đúng món; bán / dùng hết món thì ngăn tự đóng (mẫu Dom) | ES | High | L4 | 4 | CHẶN |
| TC-103G-57-3-1 | AC-103G-57-3 | ngăn mở, 3 màn | ✖; Esc; nút quay lại tay cầm | đóng đúng ngăn, Balo / Cửa hàng vẫn mở; focus về món đang chọn, viền còn | ES | High | L4 | 4 | CHẶN |
| TC-103G-57-3-2 | AC-103G-57-3 | ngăn mở, lưới phía sau bị khoá; bàn phím | Tab / Shift+Tab / 4 mũi tên 30 lần, Enter | focus chỉ trong ngăn (và phần không khoá), không bao giờ vào lưới bị che, không mua / bán nhầm món phía sau | ES | High | L4 | 4 | CHẶN |
| TC-103G-57-3-3 | AC-103G-57-3 | như trên, tay cầm giả lập | d-pad 4 hướng 30 lần, A; B / ○ | như trên; B đóng ngăn trước, bấm B lần nữa mới đóng Balo | ES | High | L4 | 4 | CHẶN |
| TC-103G-57-3-4 | AC-103G-57-3 | ngăn mở ở sảnh / trong ván 2 bé | đội trưởng 🚀 hoặc ván kết thúc; bé mất mạng rồi nối lại | ngăn đóng hoặc còn đúng món; đóng được; không màn khoá chết (lưới không kẹt `inert`) | ES | High | L3 | 4 | CHẶN |
| TC-103G-57-4-1 | AC-103G-57-4 | ngăn mở, còn món không bị che (Cửa hàng, Chế tạo); Balo N/A vì ngăn che hết lưới | chạm món khác | nội dung đổi tại chỗ, không đóng mở / trượt lại | ES | High | L4 | 4 | CHẶN |
| TC-103G-57-5-1 | AC-103G-57-5 | Sách | mở, nhìn phải; mở chi tiết riêng | không cột / ngăn chung; ô chi tiết Sách như cũ | ES | Medium | L4 | 4 | SAU |
| TC-103G-57-5-2 | AC-103G-57-5 | Trấn Phái (chưa có bài máy) | mở ngăn ở Balo, ✖ đóng ngăn rồi đổi sang Trấn Phái; và mở thẳng Trấn Phái (ngăn che hàng nhóm nên bé không đổi nhóm được khi ngăn còn mở) | không ngăn «Chạm một món», không cột trống; ô chi tiết Trấn Phái như cũ; không kẹt khoá từ ngăn trước | TB | High | L4 | 8 | CHẶN |
| TC-103G-57-6-1 | AC-103G-57-6 | 667, 932, 1280×720 | ảnh 3 khổ | 667, 932 dùng ngăn; ≥ 1280 giữ cột như cũ; nội dung #62 vẫn có trong cột | MN | Medium | L4 | 5 | SAU |
| TC-103G-57-7-1 | AC-103G-57-7 | giảm chuyển động | mở, đổi món, đóng; quay khung hình | hiện / ẩn ngay, không trượt | ES | High | L4 | 4 | CHẶN |

## 8. US-103G-58 · Thẻ giới thiệu boss (DR-07)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103G-58-1-1 | AC-103G-58-1 | 5 boss hang | vào từng trận, đo thời gian thẻ | thẻ 1,5 s (±0,2) có hình boss lớn + tên, tự tắt, một lần trong ván | ES | High | L4 | 8 | CHẶN |
| TC-103G-58-1-2 | AC-103G-58-1 | mê cung cốt truyện có boss ngủ | đi tới cho boss thức; chạy ra rồi quay lại | thẻ hiện lúc thức, lần sau không | ES | High | L4 | 4 | CHẶN |
| TC-103G-58-2-1 | AC-103G-58-2 | trận hang và mê cung | vào màn đứng xa | hang: thanh máu + tên có từ đầu; mê cung: hiện cùng lúc với thẻ | ES | High | L4 | 4 | CHẶN |
| TC-103G-58-3-1 | AC-103G-58-3 | thẻ đang hiện, cảm ứng + bàn phím + tay cầm | di chuyển, đánh, chạm lên thẻ | game không dừng; thẻ không ăn chạm / phím; không che nút và máu bé | ES | High | L4 | 4 | CHẶN |
| TC-103G-58-4-1 | AC-103G-58-4 | giảm chuyển động | vào trận | không thẻ; thanh máu boss vẫn hiện | ES | High | L4 | 4 | CHẶN |
| TC-103G-58-5-1 | AC-103G-58-5 | 2 và 3 bé | bắt đầu trận | mỗi máy hiện thẻ cùng một boss | ES | High | L3 | 8 | CHẶN |
| TC-103G-58-5-2 | AC-103G-58-5 | boss đã thức | một bé mất mạng rồi nối lại; đội trưởng rời cho máy khác nhận | máy nối lại và mọi máy sau đổi chủ không hiện lại thẻ; thanh máu còn | ES | High | L3 | 4 | CHẶN |
| TC-103G-58-6-1 | AC-103G-58-6 | boss tên dài nhất, 667×375 | ảnh | tên không tràn, ≤ 2 dòng | MN | Medium | L4 | 5 | SAU |

## 9. US-103G-59 · Bản đồ (DR-09)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103G-59-1-1 | AC-103G-59-1 | hồ sơ mới, Hành trình | nhìn 5 nút vùng | vùng khoá: viền `gateColor`, bóng đen boss vùng đó, 🔒 | MN | High | L4 | 5 | CHẶN |
| TC-103G-59-2-1 | AC-103G-59-2 | mọi nút | đọc DOM | dòng «Cấp a–b» dưới, nhỏ hơn hình; tên vùng còn trong nhãn đọc | VM | Medium | L1 | 1 | SAU |
| TC-103G-59-3-1 | AC-103G-59-3 | hồ sơ mở 2 vùng, hạ 1 boss | ảnh | vùng mở / đã thắng như cũ (ảnh, 📜 / 👑), không bóng đen | MN | Medium | L4 | 5 | SAU |
| TC-103G-59-4-1 | AC-103G-59-4 | vùng khoá | chạm, Enter, A tay cầm | báo «Hạ 👑 … để mở»; không mở | ES | High | L4 | 4 | CHẶN |
| TC-103G-59-5-1 | AC-103G-59-5 | 667×375, 932×430, 4 vùng khoá, `?sa=0,44,21,44` | đo DOM; Dom nhìn 4 bóng | 5 nút một hàng ≥ 44 px, không cuộn dọc; 4 bóng phân biệt được | ES | High | L4 | 4 | CHẶN |

## 10. US-103G-60 · Làng (DR-10)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103G-60-1-1 | AC-103G-60-1 | **THAY (PD-1140, không chạy)** bởi TC-103L-3-1..3-6 trong TC-103-LANG-5-VUNG. Cũ: mục tiêu trỏ cổng A, đổi sang cổng B, rồi mục tiêu không trỏ cổng | ở Làng | lối mũi tên tới đúng cổng, đổi theo; không trỏ cổng thì không vẽ | ES | High | L4 | 4 | CHẶN |
| TC-103G-60-2-1 | AC-103G-60-2 | **SỬA (PD-1140):** khu vùng chấm theo TC-103L-1-1, 1-2; ca này chỉ còn khu dịch vụ. Cũ: mọi khu NPC | ảnh, đối chiếu mẫu Dom (chưa có thì TBD C-6) | mỗi khu một thảm màu + biển icon to, icon không trùng | MN | Medium | L4 | 5 | SAU |
| TC-103G-60-3-1 | AC-103G-60-3 | 667×375, 932×430 | đi để NPC vào mép trái và mép phải, đo hộp nhãn và HUD | nhãn NPC không bị HUD / nút che (xuống dưới chân ở mép) | ES | High | L4 | 4 | CHẶN |
| TC-103G-60-4-1 | AC-103G-60-4 | **THAY (PD-1140, không chạy)** bởi TC-103L-4-3. Cũ: giảm chuyển động | ở Làng | mũi tên đứng yên, chỉ đúng hướng | MN | Medium | L4 | 5 | SAU |
| TC-103G-60-5-1 | AC-103G-60-5 | **GỘP → L-4-4-1 (M4-103 v1.04, không chạy riêng).** `sim/village.ts` | so va chạm, vị trí NPC, cổng trước / sau | không đổi | VM | High | L1 | 1 | CHẶN |
| TC-103G-60-6-1 | AC-103G-60-6 | **THAY (PD-1140, không chạy)** bởi TC-103L-3-7. Cũ: 2 bé, mục tiêu khác nhau; đổi chủ phòng | 2 máy ở Làng chung | mỗi máy lối của bé mình; không tin mạng mới; đổi chủ không đổi lối | ES | Medium | L3 | 4 | SAU |

## 11. US-103G-61, 62 · Balo gọn, đồ bộ

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103G-61-1-1 | AC-103G-61-1 | Thuốc, Nguyên liệu, Sách: 1 và 2 cái; trang bị cấp 1 | mở từng mục | «× 1» không hiện, ≥ 2 hiện «× n»; nút Dùng còn; cấp 1 trên ô trang bị vẫn có | VM | High | L1 | 1 | CHẶN |
| TC-103G-61-2-1 | AC-103G-61-2 | món yếu hơn, ngang, mạnh hơn; lọc theo ô đang bật | nhìn ô và dòng | không ↓ đỏ, không «=»; ô yếu tối nhẹ, khác mức mờ lọc (đậm hơn 0,25), chạm chọn được, viền hiếm phân biệt được | TB | High | L4 | 8 | CHẶN |
| TC-103G-61-3-1 | AC-103G-61-3 | ô thoả: ▲+bộ+★; bộ+★; chỉ ★; thêm 🔒 | VM từng tổ hợp | một dấu theo ▲ > bộ > ★; 🔒 và dấu đồ nghề khác vẫn giữ | VM | High | L1 | 1 | CHẶN |
| TC-103G-62-1-1 | AC-103G-62-1 | món bộ 0/12, 9/12, 12/12; món không bộ | mở chi tiết | một dòng «Bộ n/12 · ▲ mốc kế m»; 12/12 không phần mốc kế; không bộ thì không dòng | VM | High | L1 | 1 | CHẶN |
| TC-103G-62-2-1 | AC-103G-62-2 | 667×375, bảng dài nhất | chạm dòng bộ, chạm lại; cũng bằng Enter và A tay cầm; đổi món | vùng ≥ 44 px; mở / gọn đúng; bảng không đè hàng nút, cuộn trong ngăn; đổi món về gọn | ES | High | L4 | 4 | CHẶN |
| TC-103G-62-3-1 | AC-103G-62-3 | chưa mặc: mạnh, yếu, bằng; không mặc được; đang mặc | VM số; nhìn màu | chip ▲ +x % xanh / ▼ −x % đỏ số nguyên, «=» khi bằng; đang mặc không chip; bảng so giữ | VM | High | L1 | 1 | CHẶN |
| TC-103G-62-3-2 | AC-103G-62-3 | chênh 0,3 %; món sai nghề (TẠM theo DQ-1, DQ-2 của Dom) | nhìn chip | ghi 1 % với mũi tên, không «=»; sai nghề: chip viền + lý do | VM | Medium | L1 | 1 | SAU |
| TC-103G-62-4-1 | AC-103G-62-4 | 667×375, `?sa=0,44,21,44`, món bộ tên dài nhất, 3 màn | đo DOM khi vừa mở | tên, chip, dòng bộ, hàng nút thấy ngay, không cuộn | ES | High | L4 | 4 | CHẶN |

## 12. US-103G-63 · Đồ bay vào HUD (DR-13)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103G-63-1-1 | AC-103G-63-1 | hạ quái, mở rương; 5 lần trong 1 s | đo đường và thời gian | icon vàng bay về ô vàng HUD ≤ 0,8 s, «+N» nảy ở đích, cộng dồn một số đúng tổng | ES | High | L4 | 4 | CHẶN |
| TC-103G-63-2-1 | AC-103G-63-2 | một món giữ, một món tự bán; bộ lọc tự bán bật | nhận; đếm toast | món giữ bay về nút Balo; món tự bán thành vàng về ô vàng; 0 toast «🧥 tên · Cấp N» / «Đã nhặt … · Tự bán …» | ES | High | L4 | 4 | CHẶN |
| TC-103G-63-3-1 | AC-103G-63-3 | lên cấp thường; lên cấp mở kỹ năng | lên cấp | hiệu ứng toàn thân + số cấp lớn 1 s phía trên; 0 toast «Lên cấp N!»; toast mở kỹ năng còn | ES | High | L4 | 4 | CHẶN |
| TC-103G-63-4-1 | AC-103G-63-4 | balo đầy, thiếu tiền, hướng dẫn, mất mạng | gây từng cái | toast cảnh báo và hướng dẫn hiện như cũ | ES | High | L4 | 8 | CHẶN |
| TC-103G-63-5-1 | AC-103G-63-5 | giảm chuyển động | được vàng, đồ, lên cấp; quay khung hình | không bay, nảy, hạt; «+N», icon món, số cấp tĩnh ≤ 1 s | ES | High | L4 | 4 | CHẶN |
| TC-103G-63-6-1 | AC-103G-63-6 | 2 và 3 bé, mỗi bé phần riêng | rương chung; bạn nhặt đồ | máy nào chỉ bay đồ / vàng của bé đó; chip nhặt của bạn như cũ | ES | High | L3 | 8 | CHẶN |
| TC-103G-63-6-2 | AC-103G-63-6 | bé mất mạng sau khi nhận đồ rồi nối lại; đội trưởng rời | nhìn hiệu ứng | không phát lại hiệu ứng cũ trên máy nối lại và sau đổi chủ | ES | High | L3 | 4 | CHẶN |
| TC-103G-63-7-1 | AC-103G-63-7 | 667×375 đang đánh, 10 vật bay cùng lúc | ảnh + chạm nút lúc vật bay | không che joystick, nút chiêu, máu; vật bay không nhận chạm | ES | High | L4 | 4 | CHẶN |
| TC-103G-63-7-2 | AC-103G-63-7 | máy thật (ghi tên máy), 10 vật bay | đo khung hình 10 s | không dưới 50 khung / s | MT | Medium | L5 | 5 | SAU |

## 13. Câu hỏi (TBD)

| # | Câu | Mặc định đề xuất |
|---|---|---|
| C-1 | Q-3-2-2: hai bé bật cùng một đèn đúng số trong cùng tick thì tính thế nào? (US chỉ nói cho gương) | Ghi một lần, không tính là sai |
| C-2 | AC-103Q-3-5 ghi «y như chế độ phòng khác (báo đội nghỉ)»: nếu chế độ khác của bản đó chuyển chủ thay vì nghỉ thì lấy vế nào? | Lấy «y như chế độ phòng khác» của cùng bản |
| C-3 | P-2-7-2: chủ mới là máy cũ / cờ tắt thì pet ngừng nhặt, được không? (máy chủ phòng tính sim; US chỉ đòi máy cũ không lỗi) | Ngừng nhặt, không lỗi; không ghi Fail |
| C-4 | AC-103G-30-6 «chạm được thì đọc tên vai», Dev ghi icon không chạm được: như vậy là đạt? | Đạt; không thêm vùng chạm |
| C-5 | AC-103G-57-4 «chạm món khác (còn thấy được)»: ở Balo, Dev khoá cả lưới phía sau ngăn (`inert`). Món còn thấy mà chạm không đổi thì Đạt hay Fail? | Món thấy được (không bị ngăn che) phải chạm đổi được; không thì Fail |
| C-6 | AC-103G-60-2: danh sách khu và hình do Dom, chưa thấy mẫu trong nguồn | Ca ghi TBD tới khi Dom giao mẫu |

C-1..C-3: PO (Mia); C-4, C-5: BA (Celine) / Dom; C-6: Dom. DQ-1..3 của Dom còn TẠM, ca G-62-3-2 theo mặc định đó.

## 14. Ma trận AC ↔ TC (86 / 86, AC chưa phủ: 0)

| AC | Số TC | TC |
|---|---|---|
| AC-103Q-1-1 | 2 | TC-103Q-1-1-1, TC-103Q-1-1-2 |
| AC-103Q-1-2 | 1 | TC-103Q-1-2-1 |
| AC-103Q-1-3 | 3 | TC-103Q-1-3-1, TC-103Q-1-3-2, TC-103Q-1-3-3 |
| AC-103Q-1-4 | 2 | TC-103Q-1-4-1, TC-103Q-1-4-2 |
| AC-103Q-1-5 | 1 | TC-103Q-1-5-1 |
| AC-103Q-1-6 | 1 | TC-103Q-1-6-1 |
| AC-103Q-2-1 | 2 | TC-103Q-2-1-1, TC-103Q-2-1-2 |
| AC-103Q-2-2 | 2 | TC-103Q-2-2-1, TC-103Q-2-2-2 |
| AC-103Q-2-3 | 1 | TC-103Q-2-3-1 |
| AC-103Q-2-4 | 2 | TC-103Q-2-4-1, TC-103Q-2-4-2 |
| AC-103Q-2-5 | 2 | TC-103Q-2-5-1, TC-103Q-2-5-2 |
| AC-103Q-2-6 | 1 | TC-103Q-2-6-1 |
| AC-103Q-2-7 | 2 | TC-103Q-2-7-1, TC-103Q-2-7-2 |
| AC-103Q-2-8 | 2 | TC-103Q-2-8-1, TC-103Q-2-8-2 |
| AC-103Q-2-9 | 2 | TC-103Q-2-9-1, TC-103Q-2-9-2 |
| AC-103Q-2-10 | 1 | TC-103Q-2-10-1 |
| AC-103Q-2-11 | 1 | TC-103Q-2-11-1 |
| AC-103Q-3-1 | 2 | TC-103Q-3-1-1, TC-103Q-3-1-2 |
| AC-103Q-3-2 | 2 | TC-103Q-3-2-1, TC-103Q-3-2-2 |
| AC-103Q-3-3 | 2 | TC-103Q-3-3-1, TC-103Q-3-3-2 |
| AC-103Q-3-4 | 2 | TC-103Q-3-4-1, TC-103Q-3-4-2 |
| AC-103Q-3-5 | 1 | TC-103Q-3-5-1 |
| AC-103Q-3-6 | 1 | TC-103Q-3-6-1 |
| AC-103P-1-1 | 2 | TC-103P-1-1-1, TC-103P-1-1-2 |
| AC-103P-1-2 | 1 | TC-103P-1-2-1 |
| AC-103P-1-3 | 1 | TC-103P-1-3-1 |
| AC-103P-1-4 | 1 | TC-103P-1-4-1 |
| AC-103P-1-5 | 1 | TC-103P-1-5-1 |
| AC-103P-1-6 | 1 | TC-103P-1-6-1 |
| AC-103P-1-7 | 1 | TC-103P-1-7-1 |
| AC-103P-1-8 | 1 | TC-103P-1-8-1 |
| AC-103P-2-1 | 2 | TC-103P-2-1-1, TC-103P-2-1-2 |
| AC-103P-2-2 | 1 | TC-103P-2-2-1 |
| AC-103P-2-3 | 2 | TC-103P-2-3-1, TC-103P-2-3-2 |
| AC-103P-2-4 | 1 | TC-103P-2-4-1 |
| AC-103P-2-5 | 2 | TC-103P-2-5-1, TC-103P-2-5-2 |
| AC-103P-2-6 | 3 | TC-103P-2-6-1, TC-103P-2-6-2, TC-103P-2-6-3 |
| AC-103P-2-7 | 2 | TC-103P-2-7-1, TC-103P-2-7-2 |
| AC-103P-2-8 | 1 | TC-103P-2-8-1 |
| AC-103P-2-9 | 1 | TC-103P-2-9-1 |
| AC-103G-30-1 | 1 | TC-103G-30-1-1 |
| AC-103G-30-2 | 2 | TC-103G-30-2-1, TC-103G-30-2-2 |
| AC-103G-30-3 | 2 | TC-103G-30-3-1, TC-103G-30-3-2 |
| AC-103G-30-4 | 1 | TC-103G-30-4-1 |
| AC-103G-30-5 | 1 | TC-103G-30-5-1 |
| AC-103G-30-6 | 1 | TC-103G-30-6-1 |
| AC-103G-30-7 | 1 | TC-103G-30-7-1 |
| AC-103G-30-8 | 1 | TC-103G-30-8-1 |
| AC-103G-57-1 | 1 | TC-103G-57-1-1 |
| AC-103G-57-2 | 2 | TC-103G-57-2-1, TC-103G-57-2-2 |
| AC-103G-57-3 | 4 | TC-103G-57-3-1, TC-103G-57-3-2, TC-103G-57-3-3, TC-103G-57-3-4 |
| AC-103G-57-4 | 1 | TC-103G-57-4-1 |
| AC-103G-57-5 | 2 | TC-103G-57-5-1, TC-103G-57-5-2 |
| AC-103G-57-6 | 1 | TC-103G-57-6-1 |
| AC-103G-57-7 | 1 | TC-103G-57-7-1 |
| AC-103G-58-1 | 2 | TC-103G-58-1-1, TC-103G-58-1-2 |
| AC-103G-58-2 | 1 | TC-103G-58-2-1 |
| AC-103G-58-3 | 1 | TC-103G-58-3-1 |
| AC-103G-58-4 | 1 | TC-103G-58-4-1 |
| AC-103G-58-5 | 2 | TC-103G-58-5-1, TC-103G-58-5-2 |
| AC-103G-58-6 | 1 | TC-103G-58-6-1 |
| AC-103G-59-1 | 1 | TC-103G-59-1-1 |
| AC-103G-59-2 | 1 | TC-103G-59-2-1 |
| AC-103G-59-3 | 1 | TC-103G-59-3-1 |
| AC-103G-59-4 | 1 | TC-103G-59-4-1 |
| AC-103G-59-5 | 1 | TC-103G-59-5-1 |
| AC-103G-60-1 | 1 | TC-103G-60-1-1 |
| AC-103G-60-2 | 1 | TC-103G-60-2-1 |
| AC-103G-60-3 | 1 | TC-103G-60-3-1 |
| AC-103G-60-4 | 1 | TC-103G-60-4-1 |
| AC-103G-60-5 | 1 | TC-103G-60-5-1 |
| AC-103G-60-6 | 1 | TC-103G-60-6-1 |
| AC-103G-61-1 | 1 | TC-103G-61-1-1 |
| AC-103G-61-2 | 1 | TC-103G-61-2-1 |
| AC-103G-61-3 | 1 | TC-103G-61-3-1 |
| AC-103G-62-1 | 1 | TC-103G-62-1-1 |
| AC-103G-62-2 | 1 | TC-103G-62-2-1 |
| AC-103G-62-3 | 2 | TC-103G-62-3-1, TC-103G-62-3-2 |
| AC-103G-62-4 | 1 | TC-103G-62-4-1 |
| AC-103G-63-1 | 1 | TC-103G-63-1-1 |
| AC-103G-63-2 | 1 | TC-103G-63-2-1 |
| AC-103G-63-3 | 1 | TC-103G-63-3-1 |
| AC-103G-63-4 | 1 | TC-103G-63-4-1 |
| AC-103G-63-5 | 1 | TC-103G-63-5-1 |
| AC-103G-63-6 | 2 | TC-103G-63-6-1, TC-103G-63-6-2 |
| AC-103G-63-7 | 2 | TC-103G-63-7-1, TC-103G-63-7-2 |

## Lệnh đếm (chạy ở gốc repo)

```
grep -c '^| TC-103' Docs/qa/TC-103-GON-MAT.md
grep '^| TC-103' Docs/qa/TC-103-GON-MAT.md | awk -F'|' '{print $2}' | sort | uniq -d   # phải rỗng
```

## Lịch sử

- v1.01 · 2027-01-02 · (QC) June · K-260101-332: đánh dấu ca #60 bị thay / sửa theo US-103-LANG-5-VUNG (60-1-1, 60-4-1, 60-6-1 THAY; 60-2-1 SỬA; 60-3-1, 60-5-1 giữ). Không xoá ca; số đếm đầu tệp là số của v1.00.
- v1.00 · 2027-01-02 · (QC) June · bản đầu, thẻ K-260101-297: 120 ca, 86 AC. Chưa chạy.
- v1.02 (2027-01-02, K-260101-341, June): 5 ca đánh dấu «GỘP →», chi tiết ở M4-103 mục 4.3.
- v1.03 (2027-01-02, K-260101-352, June): Q-1-4-1, 1-4-2: thẻ vẫn sáng, 🚀 mờ + 🔒🔄 (PD-1163).
- v1.04 (2027-01-02, K-260101-387, June): ghi chú Anna (K-350): G-57-1-1, 2-1, 4-1, 5-2 theo đúng thao tác bé làm được.
- v1.05 (2027-01-02, K-260101-443, June): theo CA-103-DOI-104: G-58-5-1, G-63-6-1 còn 2–3 bé.
- v1.06 (2027-01-03, K-260101-446, June): G-30-3-1 chỉ còn trần 3 (4–6 sang M4-104).
