# TC · 1.0.2 «Chọn chế độ» (US-102A, #55a) · AC-102A-1..6
Phiên bản: v1.03 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-259 · trước đó K-260101-192 · trước đó K-260101-96 · trước đó K-260101-86 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 01/01/2027): `origin/docs/us-093` @ `63781e8a`: `US-102-CHON-CHE-DO.md` v1.04 (41 AC), `PO-DECISIONS.md` v1.117 (PD-892..898, 912, 916, 941, TẠM), `Docs/tech/TECH-102-GIU-CONG.md` v1.00. Mã: `origin/feat/102-modes` @ `a7b6342e` (chỉ bước 1: dữ liệu `src/content/data/modes.json`, `pick.md`, `hello.x`, giữ chế độ khi đổi chủ / tải lại; **chưa có giao diện thẻ**).

**v1.02:** theo `origin/docs/us-093` @ `b662ebea`, `US-102-CHON-CHE-DO.md` v1.06 (PD-1010: lưu ý qua loa, bố cục đứng yên); mã `origin/fix/102-mode-layout` @ `732814a0` (màn B chọn vùng chưa nối sảnh: ca cần sảnh thật ghi TBD tới khi nối). Sửa 2-4-1, 2-6-1, 2-7-1, 3-3-1; thêm 2-8-1, 2-8-2.

**v1.01:** theo `origin/docs/us-093` @ `875e5b95`, `US-102-CHON-CHE-DO.md` v1.05 (PD-943, 946); lỗi M-1, M-2, M-3 đã sửa ở `origin/feat/102-modes` @ `8dc2fda7`.

63 TC · ưu tiên High 50 / Medium 13 / Low 0 · cách: VS 8, VM 2, ES 0, TB 51, MT 2 · AC 43 / 43

**v1.03:** theo `origin/docs/us-093` @ `900f13cd`: `US-102-CHON-CHE-DO.md` v1.07 (PD-1062). +3-5-1, 3-5-2 (AC-102A-3-5); mã đọc `515fc3a4`. 63 TC, AC 43 / 43.

## 0. Quy ước
- **Cách:** `VS` = vitest (hoặc lệnh) có sẵn · `VM` = vitest cần viết · `ES` = e2e có sẵn · `TB` = trình duyệt cần viết · `MT` = máy thật hoặc soát tay.
- **Tầng (cũng là lô):** L1 đơn vị · L2 relay + sim · L3 nhiều máy giả · L4 trình duyệt · L5 máy thật (chỉ kiểm được trên máy thật).
- **Thẻ chờ:** `#55a` (Tommy; TECH-102 không chia nhỏ #55a), `C8`, `C12`, `C13`, `Đ2`, `Đ3` theo TECH-102 mục 7. Thẻ chưa xong thì ca ghi TBD. Ghi «bước 1» = đã có bài trong `a7b6342e`, tester chạy được ngay trên nhánh đó.
- **Thử 🏰 💡 khi cờ còn tắt:** bật bằng cờ thử do Ben đặt (tên TBD), không sửa `open` của bản phát hành.
- **Dựng sẵn:** e2e hiện có dùng `/?res=1&lobby&nocount&lan=127.0.0.1:<cổng>`; id: `lobby-create`, `create-ok`, `lobby-code`, `room-card-<mã>`, `lobby-mode-story`, `lobby-coop-quest`, `lobby-follow` (`data-mode`, `data-region`), `lobby-leave`, `lobby-rejoin`, `lobby-start`.
- «Bản 0.9.6» = bản dựng tag `v0.9.6`. Relay chỉ `ws://localhost`. Trạng thái chạy: Pass / Fail / Blocked / UT / TBD (kèm người và lý do).

## 1. Ca kiểm

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-102A-1-1-1 | AC-102A-1-1 | cờ chọn chế độ bật; (a) `coop` tắt, (b) `coop` bật; `gate`, `lamp` còn `open:false` | TB: «Chơi cùng» → tạo phòng, đếm thẻ trước khi tạo | (a) đúng 2 thẻ 📜 🌀; (b) đúng 3 thẻ 📜 🌀 🔦; 0 thẻ 🏰 💡; chọn được ngay ở màn tạo phòng, chưa cần vào phòng | TB | High | L4 | #55a |
| TC-102A-1-1-2 | AC-102A-1-1 | cờ bật, `coop` + cờ `gate`, `lamp` mở (bản thử) | TB: mở tạo phòng, đọc thứ tự thẻ | Đúng 5 thẻ theo thứ tự 📜 🌀 🔦 🏰 💡, khớp thứ tự mục trong `modes.json` | TB | High | L4 | #55a, C13, Đ2 |
| TC-102A-1-2-1 | AC-102A-1-2 | 3 thẻ | TB: chạm lần lượt từng thẻ; chụp ảnh xám | Mỗi lúc đúng 1 thẻ `aria-checked=true` có viền sáng + dấu ✓; trên ảnh xám vẫn phân biệt được | TB | High | L4 | #55a |
| TC-102A-1-3-1 | AC-102A-1-3 | vừa mở màn tạo phòng, không chạm thẻ nào | TB: đếm số chạm tới khi ở trong phòng; bấm 🚀 với khách | 🌀 đã chọn sẵn; vào phòng trong ≤ 2 chạm; phòng và ván y như bản trước (🌀, vùng đang chọn) | TB | High | L4 | #55a |
| TC-102A-1-4-1 | AC-102A-1-4 | chọn 📜 (rồi lượt khác 🔦); (a) 🔓, (b) 🔒 + mật khẩu 1234 | TB: ✓; máy 2 vào bằng danh sách / mã, nhập sai rồi đúng | Phòng mở đúng chế độ đã chọn ở cả (a)(b); 🔒: sai mật khẩu không vào, đúng thì vào; luật cũ không đổi | TB | High | L4 | #55a |
| TC-102A-1-5-1 | AC-102A-1-5 | màn tạo phòng, đã chọn 📜 | TB: chạm ✕; mở lại, bấm Esc; đọc danh sách phòng ở máy 2 | Về danh sách phòng; máy 2 thấy 0 phòng được tạo | TB | High | L4 | #55a |
| TC-102A-1-6-1 | AC-102A-1-6 | bàn phím, rồi tay cầm giả lập; 6 thẻ giả | TB: đi Tab / mũi tên qua mọi thẻ, ◀ ▶, 🔓 / 🔒, ✓, ✕; bấm Enter | Mọi mục tới được và kích hoạt được; khung focus thấy rõ trên ảnh ở từng mục | TB | Medium | L4 | #55a |
| TC-102A-1-7-1 | AC-102A-1-7 | cờ chọn chế độ tắt; ảnh mốc từ commit trước thẻ #55a | TB: ảnh tạo phòng và thanh chế độ trong phòng, đóng băng khung; chơi 1 ván 📜, 1 ván 🌀 | 0 điểm ảnh khác ngoài vùng hoạt ảnh; ván tới kết quả; 0 lỗi console | TB | High | L4 | #55a |
| TC-102A-1-7-2 | AC-102A-1-7 | cờ tắt, mọi kịch bản golden | VS: `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --maxWorkers=1`; `git diff --stat v0.9.6 -- src/sim/golden` | Xanh; diff golden chỉ 1 dòng `scenarios.ts` | VS | High | L1 | #55a |
| TC-102A-2-1-1 | AC-102A-2-1 | `modes.json` thật (5 mục) | VM: đọc dữ liệu: ảnh, icon, chữ, số bé | Mỗi mục có ảnh, icon, chữ ≤ 3 từ, min / max; 0 cặp trùng ảnh hoặc icon | VS | Medium | L1 | #55a (bước 1: `src/party/modes.test.ts`) |
| TC-102A-2-1-2 | AC-102A-2-1 | mọi thẻ đang mở | MT: Dom soát ảnh chụp thẻ | Icon đứng trước chữ; có icon số bé; ảnh các thẻ khác nhau thấy rõ, đúng nội dung trò | MT | Medium | L4 | #55a |
| TC-102A-2-2-1 | AC-102A-2-2 | bật âm, mỗi thẻ đang mở | TB: chạm thẻ, ghi hàng đợi giọng và ảnh 3 hình | 3 hình theo thứ tự 1 → 3, không chữ trong hình; đọc đúng câu M1..M5 của thẻ, ≤ 20 từ, đúng 1 lần | TB | High | L4 | #55a |
| TC-102A-2-3-1 | AC-102A-2-3 | bật âm, 📜 đang chọn | TB: chạm 🔊; chạm lại thẻ; chạm 🌀 khi câu 📜 đang đọc | Đọc lại đúng câu 📜; sang 🌀 thì câu cũ dừng trước, 0 lúc chồng tiếng | TB | High | L4 | #55a |
| TC-102A-2-4-1 | AC-102A-2-4 | (a) giả không có `speechSynthesis` và không có bản thu; (b) máy thiếu giọng Việt; (c) mất mạng, bộ giọng tải sẵn chưa đủ; (d) bố mẹ tắt «Đọc to», máy có giọng. 667×375 | TB: đo hộp nút `mode-say` khi máy đọc được; ở từng điều kiện nhìn nút, chạm thẻ, chạm nút | (a)(b)(c): 🔇 đúng chỗ, đúng cỡ của 🔊 (lệch 0 px); chạm mở màn phóng to (`mode-zoom`) có 3 hình + câu thành chữ; 0 hộp lỗi, 0 lỗi console, ảnh và icon đủ để chọn. (d): 0 lần tự đọc; 🔊 hiện, chạm thì đọc đúng 1 lần. Mã `732814a0` ẩn nút khi máy không đọc được và 🔇 mở ghi chú cài giọng: dự kiến Fail tới khi thẻ 190 gộp | TB | Medium | L4 | #55a, K-190 |
| TC-102A-2-5-1 | AC-102A-2-5 | chặn tải ảnh thẻ và 3 hình (route abort) | TB: mở tạo phòng, chạm thẻ | Ô hiện icon chế độ cỡ to; 0 ô trắng, 0 ảnh vỡ; thẻ chọn được và tạo phòng được | TB | High | L4 | #55a |
| TC-102A-2-6-1 | AC-102A-2-6 | phòng 🌀, bản lưu mở đủ 5 vùng, cờ tổ 6 bật (có 🏡) | TB: đội trưởng chạm lần lượt 5 vùng và Làng, ghi giọng đọc; đọc toàn bộ chữ màn phòng; mở màn phóng to cho từng vùng | Mỗi vùng: ✓, đọc tên + câu vùng M9 đúng chữ, **0 lần câu đó in ở màn phòng**; màn phóng to: 3 hình chế độ + 1 hình «điểm riêng» không chữ + câu thành chữ; Làng: câu cũ, không hình thêm; vùng chưa mở không hiện; chặn ảnh hình: icon thay, vẫn chọn | TB | High | L4 | #55a, K-181/190 |
| TC-102A-2-6-2 | AC-102A-2-6 | dữ liệu vùng `regions.json` | VS: đọc 5 vùng chiến đấu | Đủ 5 câu vùng đúng chữ bảng mục 5 + 5 tên hình; Làng không có; `blurb` không đổi | VS | Medium | L1 | #55a (bước 1: `src/party/modes.test.ts`) |
| TC-102A-2-7-1 | AC-102A-2-7 | bản lưu chỉ mở Rừng; phòng 🌀 | TB: nhìn phòng, chạm ảnh Rừng, mở màn phóng to | Hàng vùng hiện đúng 1 ảnh đã ✓ (không ẩn); chạm thì đọc tên + câu Rừng, câu **không** in ở màn phòng; màn phóng to có hình «điểm riêng» và câu chữ | TB | High | L4 | #55a, K-181/190 |
| TC-102A-2-8-1 | AC-102A-2-8 | 3 màn: tạo phòng, đội trưởng, khách; đủ 5 thẻ (bản thử), 6 ô vùng; 667×375 và 932×430 | TB: chạm lần lượt mọi thẻ, mọi ảnh vùng, 🔊 / 🔇; sau mỗi lần chạm đọc mọi chữ thấy được trên màn (không tính màn phóng to) | 0 câu giải thích / lưu ý / chú ý in trên màn; mỗi nhãn ≤ 3 từ (tên bé, mã phòng không tính); câu dài đọc qua loa đúng chữ bảng mục 5 | TB | High | L4 | #55a, K-181/190 |
| TC-102A-2-8-2 | AC-102A-2-8 | như 2-8-1 | TB: ghi toạ độ + cỡ mọi thẻ, hàng vùng, 🔊, ✓, ✕, «Chơi ở đây» trước; chạm từng mục, ghi lại sau mỗi lần. Nền: VS `tests/e2e/mode_layout_102` (trang thử `mode_ui.html`) | Mọi hộp lệch 0 px (x, y, rộng, cao) giữa mọi lựa chọn, ở cả 3 màn và 2 cỡ; chạy trên sảnh thật, trang thử chỉ là nền | TB | High | L4 | #55a, K-181 |
| TC-102A-3-1-1 | AC-102A-3-1 | 2 máy relay cục bộ; đội trưởng chọn 🌀 Mỏ, 📜, 🔦; khách vào (a) qua danh sách, (b) bằng mã | TB: đo từ lúc khách vào tới lúc `lobby-follow` có thẻ | ≤ 2 s: đúng ảnh, icon, chữ, 👑; 🌀 kèm ảnh vùng; 📜 kèm số màn đúng | TB | High | L4 | #55a |
| TC-102A-3-2-1 | AC-102A-3-2 | giữ chậm tin chọn tới khách 5 s | TB: khách vào, chụp ở giây 2; rồi thả tin | Trước khi có tin: ⏳, 0 thẻ chế độ, 0 ảnh đoán; có tin: thẻ đúng hiện ra | TB | High | L4 | #55a |
| TC-102A-3-3-1 | AC-102A-3-3 | khách thấy 🌀 Đầm; rồi 🌀 Làng; rồi 📜 | TB: khách chạm thẻ, ghi giọng đọc; đọc chữ màn khách; đọc lựa chọn phía đội trưởng | Mở màn phóng to (`mode-zoom`): 3 hình + đọc câu chế độ; Đầm: thêm hình vùng, đọc câu M9 sau câu chế độ, không chồng; câu thành chữ chỉ ở màn này, 0 câu dài ở màn khách; Làng không thêm hình; ✔ đóng, lựa chọn phòng không đổi | TB | High | L4 | #55a, K-181/190 |
| TC-102A-3-4-1 | AC-102A-3-4 | khách trong phòng | TB: chạm thẻ, vùng; ghi tin khách gửi đi | 0 nút đổi; 0 tin đổi lựa chọn; đọc M6 «Chờ đội trưởng chọn nhé.» | TB | High | L4 | #55a |
| TC-102A-3-5-1 | AC-102A-3-5 | phòng 2 máy, đang 🌀 Mỏ; 667×375 và 932×430 | TB: đội trưởng đổi 🏰, rồi 💡, rồi về 🌀; chụp máy khách mỗi bước, đếm ảnh vùng | 🏰, 💡: khách **không** thấy ảnh vùng cạnh thẻ; về 🌀: ảnh vùng Mỏ hiện lại. Game ở `515fc3a4` (đầu nhánh mới nhất) **chưa làm**: thanh khách vẫn vẽ ảnh vùng khi có `regionId`, không xét trò có chọn vùng hay không; chờ việc Dev FE (PD-1062) | TB (2 máy) | High | L4 | Dev FE (PD-1062) |
| TC-102A-3-5-2 | AC-102A-3-5 | như trên; thêm bé thứ 3 vào khi ván 🏰 đang chạy | TB: đội trưởng ở 🏰 / 💡 tìm nút vùng; bé thứ 3 nhìn phòng | Đội trưởng: không có nút vùng (không khoá, không 🔒). Bé chờ ⏳ vẫn thấy ảnh bản đồ của ván đang chạy (AC-102A-4-3) | TB (3 máy) | Medium | L4 | Dev FE (PD-1062) |
| TC-102A-4-1-1 | AC-102A-4-1 | phòng ở sảnh, khách đã ✅ | TB: đội trưởng đổi 🌀 → 📜 → 🔦 → 🌀 | Mã phòng không đổi; khách thấy thẻ mới ≤ 2 s; khách bị bỏ ✅ sau mỗi lần đổi | TB | High | L4 | #55a |
| TC-102A-4-1-2 | AC-102A-4-1 | chế độ chỉ đi ở trường riêng | VS: máy giả, đổi chế độ khi khách đã sẵn sàng | Khách bỏ sẵn sàng; chế độ đi ở `md`, `pick.m` chỉ còn `s` / `f` | VS | High | L3 | #55a (bước 1: `src/net/modePick.test.ts`) |
| TC-102A-4-2-1 | AC-102A-4-2 | (a) đang đếm 3-2-1, (b) đội đang trong ván, khách mới chờ | TB: đội trưởng (ở (b): mở lại phòng nếu vào được) chạm thẻ khác | Thẻ khoá; lựa chọn và chế độ vào ván không đổi; 0 tin đổi gửi đi | TB | High | L4 | #55a |
| TC-102A-4-3-1 | AC-102A-4-3 | ván 🌀 Mỏ đang chạy, bé thứ 3 vào | TB: nhìn phòng của bé mới | ⏳ + thẻ 🌀 + vùng Mỏ của ván đang chơi (không phải thẻ mặc định) | TB | Medium | L4 | #55a |
| TC-102A-4-4-1 | AC-102A-4-4 | đội trưởng một mình; thẻ 📜, 🌀, 🔦, 🏰, 💡 | TB: chọn từng thẻ, đọc trạng thái 🚀, bấm 🚀 | 📜 🌀 🔦: 🚀 mờ 👤+; 🏰 💡: 🚀 sáng, vào tới ván thật trong 10 s (không chỉ nút sáng) | TB | High | L4 | #55a, C8 |
| TC-102A-4-5-1 | AC-102A-4-5 | phòng 4 bé, rồi 6 bé; chọn 🔦, 🏰, 💡 | TB: 🚀; bé ở lại chạm ⏳; ván kế | Thẻ chọn được, hiện icon số bé tối đa 3; không ván nào quá 3; bé chờ thấy ⏳, nghe M10 1 lần và 1 lần mỗi lần chạm; ván kế xoay vòng; 0 màn mới | TB | High | L4 | #55a, C8 |
| TC-102A-4-5-2 | AC-102A-4-5 | bảng lời đọc | VM: đọc M10 | Đúng chữ «Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.», = V10; không lặp | VM | Medium | L1 | #55a, C13 |
| TC-102A-4-6-1 | AC-102A-4-6 | khách dùng app `v0.9.6`; đội trưởng chọn 🏰 (rồi 💡) | TB hai bản: nhìn 🚀, chạm; lặp với giảm chuyển động; đổi sang 🌀 | 🚀 mờ 🔒, 0 tin `start`, 0 đếm; chạm: rung (giảm chuyển động: 0 rung) + đọc «Có bạn chưa vào được. Chọn cách chơi khác nhé.»; dòng bé đó 🔒🔄; sang 🌀 thì 🚀 sáng và vào ván được | TB | High | L4 | #55a, C8 |
| TC-102A-4-6-2 | AC-102A-4-6 | khách bản mới tắt cờ `gate`; và máy có `gate` thiếu `lamp` với thẻ 💡 | TB: như trên | Cùng kết quả 🔒: mỗi chế độ xét mã riêng, có `gate` không mở được 💡 | TB | High | L4 | #55a, C8, Đ2 |
| TC-102A-4-7-1 | AC-102A-4-7 | bản phát hành mặc định: `gate`, `lamp` `open:false` (hai chế độ còn tắt) | TB: tạo phòng, phòng đội trưởng, phòng khách; VS: `src/party/modes.test.ts` | 0 thẻ 🏰, 0 thẻ 💡, 0 thẻ mờ, 0 chữ «sắp có», 0 ảnh của 2 chế độ được vẽ; `hello.x` không có mã `gate` / `lamp` | TB | High | L4 | #55a |
| TC-102A-4-7-2 | AC-102A-4-7 | đội trưởng tắt cờ `gate`, khách bật | TB hai máy | Đội trưởng không có thẻ 🏰; khách không thấy thẻ 🏰 | TB | Medium | L4 | #55a |
| TC-102A-4-8-1 | AC-102A-4-8 | `coop` bật; (a) khách thiếu cờ `coop` (0.9.6 hoặc tắt), (b) có ghế chưa mở Rừng | TB: xem tạo phòng và phòng; đang chọn 🔦 (đã từng chọn 📜) thì bạn thiếu cờ vào | Tạo phòng chỉ xét máy đội trưởng (🔦 hiện); trong phòng thẻ 🔦 ẩn; đang chọn 🔦 → phòng về 📜 (chưa chọn gì trước: 🌀) và thẻ đó sáng | TB | High | L4 | #55a |
| TC-102A-4-9-1 | AC-102A-4-9 | 📜 ở màn có trùm; 📜 ở màn không trùm; 🌀; 🔦 | TB: nhìn phòng, chọn ⭐ khi có, vào ván | Có trùm: 3 mức ⭐ hiện, mức chọn áp vào ván như hiện nay; không trùm chọn mức: 0 hàng ⭐ | TB | Medium | L4 | #55a |
| TC-102A-5-1-1 | AC-102A-5-1 | 3 máy; đội trưởng chọn 🔦 (rồi lượt 📜 + ⭐2, lượt 🌀 Mỏ); đội trưởng bấm rời | TB: đọc phòng chủ mới và khách; chủ mới đổi thẻ | Chủ mới giữ đúng thẻ, vùng, ⭐ (không về 🌀) và đổi được; khách thấy không đổi | TB | High | L4 | #55a (bước 1: `tests/e2e/modes_102.spec.ts`) |
| TC-102A-5-1-2 | AC-102A-5-1 | đội trưởng rớt quá 150 s ở sảnh | VM: máy giả, đồng hồ giả | Giây 149: chưa đổi chủ; sau 150 s: chủ mới giữ thẻ, vùng, mức | VM | High | L3 | #55a |
| TC-102A-5-2-1 | AC-102A-5-2 | chủ mới dùng máy không chơi được thẻ đang chọn (0.9.6; hoặc bản mới tắt `gate` khi phòng chọn 🏰) | TB hai bản: đội trưởng rời | Bản mới thiếu cờ (app có bảng thẻ): thẻ 🔄, 🚀 mờ 🔒 tới khi chọn thẻ khác. Bản 0.9.6 lên chủ (không có bảng thẻ, được miễn vế 🔄 / 🚀 mờ, PD-946 TẠM): tạo và chơi được 🌀 và 📜. Cả hai: không treo, 0 lỗi console | TB | High | L4 | #55a |
| TC-102A-5-3-1 | AC-102A-5-3 | khách tải lại ở sảnh, thẻ 📜 | TB: «↩ Về đội» ở giây 10 và 149 | Vào lại phòng, thấy đúng 📜 trong ≤ 2 s; đúng 1 ghế cho bé | TB | High | L4 | #55a |
| TC-102A-5-4-1 | AC-102A-5-4 | đội trưởng chọn 📜 + ⭐3, tải lại ở sảnh | TB: «↩ Về đội» trong 150 s | Vẫn làm chủ; thẻ, vùng, ⭐ như trước; không về 🌀; khách không đổi | TB | High | L4 | #55a (bước 1: `modes_102.spec.ts`) |
| TC-102A-5-4-2 | AC-102A-5-4 | chỗ lưu của bản trước (không có `pick`, như sau khi app vừa cập nhật); đội trưởng và 1 bạn đã ✅ ở sảnh, thẻ 🌀 | VS: `src/net/modePick.test.ts` «chỗ lưu của bản trước (không có pick): Về đội giữ lựa chọn sảnh đang có, 🚀 sáng (M-1)»; TB: xoá `pick` trong chỗ lưu, tải lại, «↩ Về đội» | Vào lại đúng phòng; lựa chọn là 🌀 đang có ở sảnh; 🚀 sáng khi bạn trong phòng đã ✅, bấm vào được ván | VS | High | L3 | #55a |
| TC-102A-5-5-1 | AC-102A-5-5 | (a) tải lại khi đang ở màn tạo phòng đã chọn 📜, (b) chơi 🔦, rời phòng, tạo phòng mới | TB: mở lại màn tạo phòng | Thẻ chọn sẵn 🌀 ở cả 2; 0 khoá mới trong localStorage lưu lựa chọn | TB | High | L4 | #55a |
| TC-102A-5-5-2 | AC-102A-5-5 | chỗ lưu có 📜 mức rất khó nhưng phòng đã đóng | VS: `src/net/modePick.test.ts` «Về đội hỏng rồi tạo phòng mới (create / browse): phòng mới 🌀 (M-2)» | «↩ Về đội» báo không còn phòng; tạo phòng mới (ngay, hoặc qua danh sách phòng): 🌀, không dính 📜 hay mức trùm cũ | VS | High | L3 | #55a |
| TC-102A-5-5-3 | AC-102A-5-5 | 2 máy; đội trưởng chọn 📜 mức khó (lượt khác 🔦) ở vùng bé khách chưa mở; vùng sảnh của khách là Rừng | ES: `tests/e2e/modes_102.spec.ts` «khách theo 📜 rồi rời…»; TB: khách rời (✔) rồi tự tạo phòng; đội trưởng rời rồi tạo lại | Cả 2: phòng mới chọn sẵn 🌀, mức trùm mặc định; khách lấy lại vùng của chính mình, không mang vùng của đội trưởng (M-3) | TB | High | L4 | #55a |
| TC-102A-5-6-1 | AC-102A-5-6 | khách app `v0.9.6` vào phòng bản mới; đội trưởng lần lượt 📜, 🌀 Mỏ, 🔦 (khách có `coop`), 🏰 | TB hai bản: nhìn phòng khách cũ; bấm 🚀 | Khách cũ 0 lỗi, theo đúng 📜 / 🌀 + vùng (`pick.m` chỉ `s` / `f`); 🏰: đội trưởng 🚀 mờ 🔒 như TC-102A-4-6-1; đổi lại 🌀 thì cả hai vào ván được | TB | High | L4 | #55a |
| TC-102A-5-7-1 | AC-102A-5-7 | đội trưởng app `v0.9.6`, khách bản mới | TB hai bản: đội trưởng chọn 📜 rồi 🌀, 🚀 | Khách thấy đúng 📜 / 🌀; vào ván được; không ⏳ kẹt quá 5 s | TB | High | L4 | #55a |
| TC-102A-5-8-1 | AC-102A-5-8 | tin chọn có mã chế độ lạ `zz` | VS: `src/net/modePick.test.ts` (mã lạ); TB: dựng thẻ khách | Không bỏ tin (vùng, mức vẫn áp); thẻ 🔄 không chữ, đọc M8; 0 lỗi | VS | High | L3 | #55a (bước 1 có ca net) |
| TC-102A-5-8-2 | AC-102A-5-8 | như trên trên giao diện | TB: bơm mã lạ tới khách | Đúng 1 thẻ 🔄, chạm đọc «Cách chơi mới, con cần cập nhật game.», không màn trắng | TB | Medium | L4 | #55a |
| TC-102A-5-9-1 | AC-102A-5-9 | đội trưởng một mình, 🏰; lượt khác 💡 | TB: thắng ván, về phòng | Thẻ vừa chơi vẫn `aria-checked`; 🚀 sáng ngay, bấm vào ván mới cùng chế độ | TB | High | L4 | #55a, C8, C12, Đ3 |
| TC-102A-5-9-2 | AC-102A-5-9 | 2 máy, 🏰; lượt khác 💡; khách đã ✅ trước ván | TB: thua ván, cả 2 bé bấm 🏠; rồi mở lại màn phòng khi phòng còn mở và bé còn trong phòng | 🏠 đưa bé về Làng, không tự về phòng (PD-943). Mở lại phòng: thẻ vừa chơi vẫn chọn (không về 🌀); khách bỏ ✅; đội trưởng chỉ cần 🚀 (sau khi khách ✅) là chơi lại | TB | High | L4 | #55a, C8, C12, Đ3 |
| TC-102A-5-9-3 | AC-102A-5-9 | 3 máy, sau ván 🏰 đội trưởng rời phòng (đổi chủ); bé đó sau tạo phòng mới | TB: đọc phòng chủ mới; màn tạo phòng của bé đã rời | Chủ mới thấy 🏰 đang chọn; bé đã rời thấy 🌀 chọn sẵn | TB | High | L4 | #55a, C8 |
| TC-102A-5-9-4 | AC-102A-5-9 | sau ván 📜, 🌀, 🔦; so với mốc trước #55a | TB: thắng rồi về phòng; thua rồi 🏠 (về Làng), mở lại phòng khi còn trong phòng | Lựa chọn sau ván giống hệt mốc (ghi giá trị ở mốc rồi so) | TB | Medium | L4 | #55a |
| TC-102A-5-9-5 | AC-102A-5-9 | 2 máy, 🏰; lượt khác 💡; thua ván | TB: ở màn thua bấm 🔁 | Chơi lại ngay đúng chế độ vừa chơi, không về 🌀 (PD-943 TẠM) | TB | High | L4 | #55a, C8, C12, Đ3 |
| TC-102A-6-1-1 | AC-102A-6-1 | 667×375 (`&sa=0,59,21,59`) và 932×430; 1, 3, 4, 5 thẻ giả; 3 màn: tạo phòng, đội trưởng, khách | TB: đo `scrollHeight`, `scrollWidth`, khung mọi nút; chụp | 0 cuộn dọc / ngang; mọi nút và thẻ ≥ 44×44 px, trong `--sa-*`, giao nhau ≤ 1 px; ✓ và ✕ thấy đủ | TB | High | L4 | #55a |
| TC-102A-6-1-2 | AC-102A-6-1 | 2 điện thoại thật cầm ngang, tai thỏ trái và phải, 5 thẻ | MT (CHỈ máy thật): chạm từng thẻ bằng ngón cái | Chạm trúng 20/20 lần, không kẹt vùng an toàn, đọc được icon (TBD: máy của Harry) | MT | Medium | L5 | #55a |
| TC-102A-6-2-1 | AC-102A-6-2 | 5 thẻ, rồi 6 thẻ giả; chọn thẻ thứ 6 | TB: mở màn, lật ◀ ▶, đóng mở lại màn trong phòng | 5 thẻ: 1 hàng, 0 ◀ ▶, 0 chấm; 6 thẻ: 2 trang có chấm, thẻ đang chọn giữ qua lật, mở lại đứng ở trang 2 | TB | High | L4 | #55a |
| TC-102A-6-3-1 | AC-102A-6-3 | giảm chuyển động bật | TB: chạm thẻ, lật trang, đổi chế độ, chạm nút mờ; so 2 khung cách 300 ms | 0 trượt, 0 phóng, 0 rung, 0 chớp; 3 hình hiện cùng lúc, đứng yên | TB | High | L4 | #55a |
| TC-102A-6-4-1 | AC-102A-6-4 | thêm mục giả `test` đủ trường vào dữ liệu, không sửa mã màn | VM: nạp schema; TB: 2 máy | Thẻ mới hiện ở 3 màn, chọn được, đọc đúng câu, khách thấy; `git diff --stat` chỉ tệp dữ liệu / hình | TB | High | L4 | #55a |
| TC-102A-6-5-1 | AC-102A-6-5 | mục giả lần lượt thiếu ảnh, câu đọc, 1 trong 3 hình, icon, min / max | VS: `npx vitest run src/party/modes.test.ts` | Mỗi biến thể: kiểm đỏ và thông báo nêu đúng mã mục + tên trường | VS | High | L1 | #55a (bước 1 đã có) |

## 2. Khó đo và mặc định
- AC-102A-2-1, 2-2 («ảnh không trùng», «không chữ trong hình»): dữ liệu kiểm bằng máy, nội dung hình do Dom soát.
- AC-102A-2-3 «không chồng tiếng»: đo bằng ghi lại lệnh đọc / huỷ, không đo âm thanh thật.
- AC-102A-5-2 với chủ mới là app 0.9.6: đã chốt PD-946 (TẠM): miễn vế 🔄 / 🚀 mờ, chỉ đòi không treo, 0 lỗi, chơi được 📜 / 🌀.
- AC-102A-4-4 / AC-102A-1-3: «vào được ván» cần `C8` (tin bắt đầu đang đòi 2 bé, TECH-102 mục 2.3).

## 3. Chia lô chạy

| Lô | Số TC | High | Medium | Low | Cần | TC |
|---|---|---|---|---|---|---|
| L1 · đơn vị (sim, dữ liệu, soát) | 5 | 2 | 3 | 0 | worktree mã; từng tệp, `--maxWorkers=2`; golden `--maxWorkers=1` | TC-102A-1-7-2, TC-102A-2-1-1, TC-102A-2-6-2, TC-102A-4-5-2, TC-102A-6-5-1 |
| L2 · relay + sim | 0 | 0 | 0 | 0 | như L1; relay trong tiến trình, đồng hồ giả | (không có) |
| L3 · nhiều máy giả | 5 | 5 | 0 | 0 | như L1; `src/party/testkit.ts`, `src/net/fake.ts` | TC-102A-4-1-2, TC-102A-5-1-2, TC-102A-5-8-1, TC-102A-5-4-2, TC-102A-5-5-2 |
| L4 · trình duyệt | 52 | 43 | 9 | 0 | tới 6 trang; PW_PORT riêng, `--workers=1`, relay `ws://localhost`; bản `v0.9.6` cho ca hai bản | TC-102A-1-1-1, TC-102A-1-1-2, TC-102A-1-2-1, TC-102A-1-3-1, TC-102A-1-4-1, TC-102A-1-5-1, TC-102A-1-6-1, TC-102A-1-7-1, TC-102A-2-1-2, TC-102A-2-2-1, TC-102A-2-3-1, TC-102A-2-4-1, TC-102A-2-5-1, TC-102A-2-6-1, TC-102A-2-7-1, TC-102A-2-8-1, TC-102A-2-8-2, TC-102A-3-1-1, TC-102A-3-2-1, TC-102A-3-3-1, TC-102A-3-4-1, TC-102A-4-1-1, TC-102A-4-2-1, TC-102A-4-3-1, TC-102A-4-4-1, TC-102A-4-5-1, TC-102A-4-6-1, TC-102A-4-6-2, TC-102A-4-7-1, TC-102A-4-7-2, TC-102A-4-8-1, TC-102A-4-9-1, TC-102A-5-1-1, TC-102A-5-2-1, TC-102A-5-3-1, TC-102A-5-4-1, TC-102A-5-5-1, TC-102A-5-6-1, TC-102A-5-7-1, TC-102A-5-8-2, TC-102A-5-9-1, TC-102A-5-9-2, TC-102A-5-9-3, TC-102A-5-9-4, TC-102A-6-1-1, TC-102A-6-2-1, TC-102A-6-3-1, TC-102A-6-4-1, TC-102A-5-5-3, TC-102A-5-9-5, TC-102A-3-5-1, TC-102A-3-5-2 |
| L5 · máy thật (CHỈ kiểm được trên máy thật) | 1 | 0 | 1 | 0 | điện thoại thật; Tester + người cầm máy | TC-102A-6-1-2 |
| **Tổng** | **63** | **50** | **13** | **0** | - | - |

Thứ tự: L1 → L3 → L4 → L5.

## 4. Ma trận AC ↔ TC (43 / 43, AC chưa phủ: 0)

| AC | Số TC | Tầng | TC |
|---|---|---|---|
| AC-102A-1-1 | 2 | L4 | TC-102A-1-1-1, TC-102A-1-1-2 |
| AC-102A-1-2 | 1 | L4 | TC-102A-1-2-1 |
| AC-102A-1-3 | 1 | L4 | TC-102A-1-3-1 |
| AC-102A-1-4 | 1 | L4 | TC-102A-1-4-1 |
| AC-102A-1-5 | 1 | L4 | TC-102A-1-5-1 |
| AC-102A-1-6 | 1 | L4 | TC-102A-1-6-1 |
| AC-102A-1-7 | 2 | L1, L4 | TC-102A-1-7-1, TC-102A-1-7-2 |
| AC-102A-2-1 | 2 | L1, L4 | TC-102A-2-1-1, TC-102A-2-1-2 |
| AC-102A-2-2 | 1 | L4 | TC-102A-2-2-1 |
| AC-102A-2-3 | 1 | L4 | TC-102A-2-3-1 |
| AC-102A-2-4 | 1 | L4 | TC-102A-2-4-1 |
| AC-102A-2-5 | 1 | L4 | TC-102A-2-5-1 |
| AC-102A-2-6 | 2 | L1, L4 | TC-102A-2-6-1, TC-102A-2-6-2 |
| AC-102A-2-7 | 1 | L4 | TC-102A-2-7-1 |
| AC-102A-2-8 | 2 | L4 | TC-102A-2-8-1, TC-102A-2-8-2 |
| AC-102A-3-1 | 1 | L4 | TC-102A-3-1-1 |
| AC-102A-3-2 | 1 | L4 | TC-102A-3-2-1 |
| AC-102A-3-3 | 1 | L4 | TC-102A-3-3-1 |
| AC-102A-3-4 | 1 | L4 | TC-102A-3-4-1 |
| AC-102A-3-5 | 2 | L4 | TC-102A-3-5-1, TC-102A-3-5-2 |
| AC-102A-4-1 | 2 | L3, L4 | TC-102A-4-1-1, TC-102A-4-1-2 |
| AC-102A-4-2 | 1 | L4 | TC-102A-4-2-1 |
| AC-102A-4-3 | 1 | L4 | TC-102A-4-3-1 |
| AC-102A-4-4 | 1 | L4 | TC-102A-4-4-1 |
| AC-102A-4-5 | 2 | L1, L4 | TC-102A-4-5-1, TC-102A-4-5-2 |
| AC-102A-4-6 | 2 | L4 | TC-102A-4-6-1, TC-102A-4-6-2 |
| AC-102A-4-7 | 2 | L4 | TC-102A-4-7-1, TC-102A-4-7-2 |
| AC-102A-4-8 | 1 | L4 | TC-102A-4-8-1 |
| AC-102A-4-9 | 1 | L4 | TC-102A-4-9-1 |
| AC-102A-5-1 | 2 | L3, L4 | TC-102A-5-1-1, TC-102A-5-1-2 |
| AC-102A-5-2 | 1 | L4 | TC-102A-5-2-1 |
| AC-102A-5-3 | 1 | L4 | TC-102A-5-3-1 |
| AC-102A-5-4 | 2 | L3, L4 | TC-102A-5-4-1, TC-102A-5-4-2 |
| AC-102A-5-5 | 3 | L3, L4 | TC-102A-5-5-1, TC-102A-5-5-2, TC-102A-5-5-3 |
| AC-102A-5-6 | 1 | L4 | TC-102A-5-6-1 |
| AC-102A-5-7 | 1 | L4 | TC-102A-5-7-1 |
| AC-102A-5-8 | 2 | L3, L4 | TC-102A-5-8-1, TC-102A-5-8-2 |
| AC-102A-5-9 | 5 | L4 | TC-102A-5-9-1, TC-102A-5-9-2, TC-102A-5-9-3, TC-102A-5-9-4, TC-102A-5-9-5 |
| AC-102A-6-1 | 2 | L4, L5 | TC-102A-6-1-1, TC-102A-6-1-2 |
| AC-102A-6-2 | 1 | L4 | TC-102A-6-2-1 |
| AC-102A-6-3 | 1 | L4 | TC-102A-6-3-1 |
| AC-102A-6-4 | 1 | L4 | TC-102A-6-4-1 |
| AC-102A-6-5 | 1 | L1 | TC-102A-6-5-1 |

## 5. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess,collections
us=subprocess.check_output(['git','show','origin/docs/us-093:Docs/product/US-102-CHON-CHE-DO.md'],text=True)
tc=open('Docs/qa/TC-102-CHON-CHE-DO.md',encoding='utf-8').read()
ac=set(re.findall(r'^\| (AC-102A-\d+-\d+) \|',us,re.M))
rows=[l.strip('| ').split(' | ') for l in tc.splitlines() if re.match(r'^\| TC-102A-\S+ \| AC-102A-',l) and l.count(' | ')==8]
got={r[1] for r in rows}
print(len(ac),len(got&ac),sorted(ac-got),len(rows),collections.Counter(r[7] for r in rows),collections.Counter(r[6] for r in rows))
PY
```

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | K-260101-86: tạo mới, 41 AC, 55 TC | (QC) June (QT-4) |
| v1.01 | 2027-01-01 | K-260101-96: PD-943, 946; sửa 5-2-1, 5-9-2, 5-9-4; +5-4-2, 5-5-2, 5-5-3 (lỗi M-1..M-3), 5-9-5. 59 TC | (QC) June (QT-4) |
| v1.02 | 2027-01-02 | K-260101-192: US-102 v1.06 (PD-1010); sửa 2-4-1, 2-6-1, 2-7-1, 3-3-1; +2-8-1, 2-8-2 (AC-102A-2-8). 59 → 61 TC | (QC) June (QT-4) |
| v1.03 | 2027-01-02 | K-260101-259: US-102 v1.07 (PD-1062). +3-5-1, 3-5-2. 61 → 63 TC | (QC) June (QT-4) |
