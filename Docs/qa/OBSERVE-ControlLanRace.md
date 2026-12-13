# OBSERVE · Điều khiển + LAN + Đua · Chrome
Phiên bản: v1.00 · 2026-12-13 · June (QT-4)

Ghi chú quan sát bằng UI thật trên Chrome (Playwright, channel chrome, headless, giả lập cảm ứng `hasTouch`/`isMobile`), nhánh `integrate/0.4.0` (PR #1), nghề Xạ thủ (Bơ). Chưa sửa code/US/AC/TC, chưa commit.

## 0. Cách đo và giới hạn
- Dev server riêng cổng 5234 (`npx vite --port 5234 --strictPort`); relay LAN chạy riêng cổng 4184 (`startLanServer`, ân hạn chủ phòng mặc định 15 s). Cả hai đã tắt theo PID khi xong. Kịch bản Playwright nằm ngoài repo (`/tmp/june/*.mjs`); ảnh ở `test-results-p6a-june/` (từ `Docs/qa/` là `../../test-results-p6a-june/`).
- Viewport 667×375 và 932×430. Màn thử `gen:forest:p6a` (Rừng) cấp 5–50 cấp bằng `dev.grant`; `god` bật để quái không làm nhiễu, quái cho hồi chiêu vô hạn.
- **Độ trễ** = thời gian mô phỏng (`world.time`, 1 bước = 16,67 ms) từ lúc trình duyệt nhận `touchstart`/`keydown` (bắt ở pha capture) tới bước mô phỏng đầu tiên thấy hiệu ứng (đổi vị trí > 0,5 px, `attackAt`/`castAt` đổi). Làm tròn lên bước: 17 ms = 1 bước (không thể thấp hơn). Số wall-clock không dùng (swiftshader chậm, ảnh chụp làm chậm vòng lặp).
- Cảm ứng gửi bằng CDP `Input.dispatchTouchEvent` (đa điểm thật). Joystick đo từ `touchstart` của ngón thứ nhất (chưa kéo) nên gồm cả bước gia tốc đầu.
- Không có mắt người/ngón tay trẻ: ghi UT hoặc Blocked khi TC cần cảm giác, máy thật.
- Quan sát bản dev: nút `DEBUG ▸` dưới giữa màn chỉ có ở bản dev nên không tính là lỗi (nó chồng lên thông báo ở một số ảnh).

## 1. Điều khiển (667×375 và 932×430, cảm ứng)
**Bố cục nút (đo `getBoundingClientRect`)**

| Nút | 667×375 | 932×430 |
|---|---|---|
| J (đánh) | 84×84, cách phải 14, đáy 12 | 97×97 |
| K / L / ␣ | 56×56 | 65×65 |
| E | 61×61 | 70×70 |
| Bình máu | 52×52 | 58×58 |
| Dừng / Balo / Gợi ý | 56×56 | 65×65 |
| Bản đồ nhỏ (chạm mở bản đồ lớn) | 123×123 | 140×140 |
| Cần ảo (vùng chạm nửa trái, nhìn thấy vòng ở góc trái dưới) | 334×375 | 466×430 |

- Mọi nút ≥ 44 px (nhỏ nhất 52 px). Không cuộn dọc: `scrollHeight` 375/375 và 430/430, `scrollY` = 0, không cuộn ngang. Ảnh: [HUD 667](../../test-results-p6a-june/ctrl-touch-667x375-hud.png), [HUD 932](../../test-results-p6a-june/ctrl-touch-932x430-hud.png).
- **Vùng an toàn `--sa-*`**: gọi `__mcaSafeArea(0,47,21,47)`; 11 phần tử (667) và 8 phần tử (932) tự dời, không nút nào nằm trong lề 47 px trái/phải hay 21 px dưới. Ảnh: [667](../../test-results-p6a-june/ctrl-touch-667x375-safearea.png), [932](../../test-results-p6a-june/ctrl-touch-932x430-safearea.png). Xoay 180° chưa thử (UT).
- **Độ trễ bấm → phản hồi** (số lần thử → bước mô phỏng; 1 bước = 16,67 ms):

| Điều khiển | 667×375 | 932×430 |
|---|---|---|
| Cần ảo kéo → bé đi | 17 ms ×5 lần (một lượt đầu từng đo 50 ms, lúc chưa đổi điểm chạm) | 17 ms ×5 |
| Nút J → vào đòn đánh | 17, 33, 17, 17 ms | 17 ms ×4 |
| Nút K → vào kỹ năng | 17 ms ×4 | 17 ms ×4 |
| Phím mũi tên, D, J, K (máy tính) | 17 ms ×4 mỗi phím | 17 ms ×4 mỗi phím |
| ▲ / ▼ xe mỏ → đổi làn (mục 3) | 17 ms ×4 | 17 ms ×4 |

  Nhận input ở cùng bước (`consume` = 0 ms). Ảnh: [sau J 667](../../test-results-p6a-june/ctrl-touch-667x375-after-j.png), [sau J 932](../../test-results-p6a-june/ctrl-touch-932x430-after-j.png), [bàn phím 667](../../test-results-p6a-june/ctrl-key-667x375.png), [bàn phím 932](../../test-results-p6a-june/ctrl-key-932x430.png).
- **Đi + đánh cùng lúc** (ngón 1 cần ảo, ngón 2 giữ J): 667 có 32/67 bước nhận vừa đi vừa đánh; 932 có 43/95. Nhả cần: bé trượt thêm 8 px (667) / 25 px (932) rồi đứng; sau đó 0 px. Ảnh: [cần ảo 667](../../test-results-p6a-june/ctrl-touch-667x375-joystick.png), [cần ảo 932](../../test-results-p6a-june/ctrl-touch-932x430-joystick.png).
- **E**: ở Làng đứng sát Bác Lâm (13,5) chạm E mở hộp thoại nhiệm vụ (`story-dialog`) ở cả hai cỡ. Ảnh: [667](../../test-results-p6a-june/ctrl-touch-667x375-E-village.png), [932](../../test-results-p6a-june/ctrl-touch-932x430-E-village.png).
- **L / ␣**: khoá ở cấp 5 ("Cấp 40", "Cấp 50"); ở cấp 50 vẫn nhãn "Nghi thức" và không dùng được (cần mở nghi thức, chưa làm trong ca này), chạm cho toast khoá. Xem BUG-J-02. Ảnh: [667](../../test-results-p6a-june/ctrl-touch-667x375-L-locked.png), [932](../../test-results-p6a-june/ctrl-touch-932x430-L-locked.png). Đo độ trễ L/␣ khi dùng được: Blocked (cần mở nghi thức/kỹ năng).
- **Máy tính**: lớp nút cảm ứng ẩn (`touch-controls` width 0) khi không có cảm ứng.
- **Chạm bắt đầu trên bản đồ nhỏ**: ngón đặt xuống trong ô bản đồ (667: x 15–138, y 120–243; 932: x 16–156, y 137–277) thì mở bản đồ lớn, bé không đi (0 px, 2 cỡ). Xem BUG-J-01. Ảnh: [667](../../test-results-p6a-june/ctrl-joy-on-map-667x375.png), [932](../../test-results-p6a-june/ctrl-joy-on-map-932x430.png).
- **Giảm chuyển động**: splash có 14 (667) / 15 (932) hoạt ảnh chạy; với `prefers-reduced-motion: reduce` còn 0 (chỉ `splash-fade-in`). Ảnh: [splash](../../test-results-p6a-june/ctrl-splash-667x375.png), [giảm chuyển động](../../test-results-p6a-june/ctrl-splash-reduce-667x375.png). Cài đặt "Giảm chuyển động": mọi rung màn đi qua một hàm `shake()` kiểm cài đặt (đã đọc mã); lần thử cuối với cài đặt bật, `shake()` không chạy; hai lần thử trước bị nhiễu bởi rung còn dư của game, nên kết luận mức tin cậy vừa.
- Nút splash: Bắt đầu 190×56, Thoát 132×56, ô nghề 197×82; chọn Nam/Nữ 66×44 (đúng 44).
- 0 pageerror trong mọi lượt đo điều khiển.

## 2. LAN 3 người (3 trang Chrome: Bơ 667×375 cảm ứng, Sữa 932×430 cảm ứng, Kem 1280×720 máy tính; trang thứ 4 Dũng cho ca "đầy" và "bản cũ")
| Bước | Kết quả đo | Ảnh |
|---|---|---|
| Tạo phòng | Mã 4 số (mã mẫu 6191, 4453; trong 1000–9999); phòng hiện ngay ở sảnh Sữa, thẻ chỉ có mã + tên + 3 ô người | [sảnh trống](../../test-results-p6a-june/lan-Bơ-667x375-0-lobby-empty.png), [đã tạo](../../test-results-p6a-june/lan-Bơ-667x375-1-lobby-created.png), [danh sách](../../test-results-p6a-june/lan-Sữa-932x430-1-lobby-list.png) |
| Mã sai bằng bàn phím số | "🔎 Không thấy phòng"; phím nhỏ nhất 48 px | [bàn phím](../../test-results-p6a-june/lan-Sữa-932x430-2-keypad.png), [lỗi](../../test-results-p6a-june/lan-Sữa-932x430-3-wrong-code.png) |
| Mã đúng bằng bàn phím số | Vào phòng, danh sách "Bơ 👑, Sữa ⭐" | (cùng ảnh sảnh) |
| Vào/ra | Kem vào bằng thẻ phòng (3 người) → rời (còn 2) → vào lại (3): chỗ được trả | [sẵn sàng](../../test-results-p6a-june/lan-Bơ-667x375-6-lobby-ready.png) |
| Bắt đầu khi chưa sẵn sàng | Nút Bắt đầu bị khoá | |
| Người thứ 4 | Thẻ phòng hiện 🚫 và vô hiệu (disabled); nhập mã bằng bàn phím → "🚫 Đầy rồi" | [danh sách](../../test-results-p6a-june/lan-Dũng-932x430-4-full-list.png), [đầy](../../test-results-p6a-june/lan-Dũng-932x430-4-full.png) |
| Bản giao thức cũ | Trang gửi gói `v:1` (giả lập): nhập mã → "🔄 Cần cập nhật" | [bản cũ](../../test-results-p6a-june/lan-Dũng-932x430-5-old-protocol.png) |
| Bắt đầu | Cả 3 vào màn `gen:forest:0c109810`; vai host/client/client, chỗ 0/1/2 | [Bơ](../../test-results-p6a-june/lan-Bơ-667x375-7-start.png), [Sữa](../../test-results-p6a-june/lan-Sữa-932x430-7-start.png), [Kem](../../test-results-p6a-june/lan-Kem-1280x720-7-start.png) |
| HUD đội | Nút nhỏ nhất 52 px (667) / 58 px (932); nút Giúp 56×56 (667) và 65×65 (932), máy tính ẩn; không cuộn | |
| Đi | Bơ +97 px, Sữa +113 px, Kem −113 px; Kem (client) thấy Bơ lệch 0 px | |
| Ngã → cứu | Sữa ngã, Kem giữ E: dậy sau ~1,7 s thời gian mô phỏng (đang giữ 1,5 s); camera Sữa sang bạn | [ngã](../../test-results-p6a-june/lan-Sữa-932x430-8-down-self.png), [đang cứu](../../test-results-p6a-june/lan-Kem-1280x720-9-reviving.png), [dậy](../../test-results-p6a-june/lan-Sữa-932x430-10-revived.png) |
| Giúp | Kem bấm F: Sữa 76 → 120 máu, bình Kem 3 → 2; Bơ chạm 🤝: Kem 76 → 120, bình Bơ 3 → 2 | [Giúp](../../test-results-p6a-june/lan-Bơ-667x375-11-help.png) |
| Rớt 5 s (Kem) | Kem thấy mạng "stalled"; Bơ thấy bóng 📡 (removed); nối lại sau 5,9 s đúng chỗ 2, vai client | [bạn mất sóng](../../test-results-p6a-june/lan-Bơ-667x375-12-mate-offline.png), [Kem rớt](../../test-results-p6a-june/lan-Kem-1280x720-12-self-offline.png) |
| **Chuyển quyền chủ phòng** (Bơ rớt 22 s) | Sữa thành host sau **15,03 s** (đúng ân hạn 15 s); toast "👑 Bạn dẫn đội!"; cùng màn, thời gian mô phỏng không về đầu, chạy tiếp (+683 ms mô phỏng trong 1,5 s đo, máy chậm); Kem theo host mới; Bơ vào lại làm client sau 24,1 s; vai cuối `client/host/client`; không cuộn | [host mới](../../test-results-p6a-june/lan-Sữa-932x430-13-new-host.png), [Kem theo](../../test-results-p6a-june/lan-Kem-1280x720-13-follow.png), [host cũ về](../../test-results-p6a-june/lan-Bơ-667x375-14-old-host-back.png) |

Chưa thử: hết hạn giữ chỗ 150 s, máy thứ hai cùng chỗ thay máy cũ, vào phòng đã bắt đầu, ra cổng cùng đội, host rớt trong sảnh (UT, xem mục 4).

## 3. Đua (Chrome cảm ứng; Rừng cho 🏁 ⚡ ⏱, Mỏ Pha Lê cho 🛤️; bot tự chạy tua ×4 để về đích, bé bất tử)
| Chế độ | Quan sát (667×375 | 932×430 giống nhau trừ ghi chú) | Ảnh |
|---|---|---|
| Hộp chọn đường (Rừng) | Quick ⏱ 3:00 + 3 🏁 + 3 ⚡; nút nhỏ nhất 60×51; vừa màn, không cuộn, trong vùng an toàn | [667](../../test-results-p6a-june/race-hub-forest-667x375.png), [932](../../test-results-p6a-june/race-hub-forest-932x430.png) |
| 🏁 Đường Đua 1 | `race:forest:1`, 0 quái, 0 bóng ma; mục tiêu "▸ 🏁 Về đích"; không có chữ đồng hồ ngày/đêm; đồng hồ DOM `0:00.0` chưa chạy khi chưa rời chỗ; bé ở 43,7% (667) / 35,7% (932) chiều rộng màn; về đích 0:19.4, ★★★, nút 🔁 🏁 🏡 ≥ 62 px | [chạy](../../test-results-p6a-june/race-track1-run-667x375.png), [kết quả](../../test-results-p6a-june/race-track1-result-667x375.png) |
| Lần 2 (bóng ma) | 1 bóng ma của mình (`mine`), đồng hồ hiện `👻 0:19.4`; về đích lại 0:19.4 (bằng kỷ lục, không "mới tốt nhất"), kết quả có 👻; hộp chọn hiện ★★★ ở đường 1 | [bóng ma](../../test-results-p6a-june/race-track1-ghost-667x375.png), [kết quả 2](../../test-results-p6a-june/race-track1-result2-667x375.png), [hộp sau đua](../../test-results-p6a-june/race-hub-after-667x375.png) |
| ⚡ Hành lang bẫy 1 | `race:forest:1|t=trap`, 0 quái; mục tiêu "▸ ⚡ Canh nhịp → 🏁"; 27 điểm gai (`spike`); không ngày/đêm; về đích 0:19.5 (667) / 0:19.6 (932), ★★★ | [chạy 667](../../test-results-p6a-june/race-trap1-run-667x375.png), [chạy 932](../../test-results-p6a-june/race-trap1-run-932x430.png), [kết quả](../../test-results-p6a-june/race-trap1-result-667x375.png) |
| ⏱ Nhanh | `quick:forest:<mã>`, lưới 21×21 (4 quái ở lần 932, 0 ở lần 667), đồng hồ ⏱ `0:00` + vạch 3 phút; 0 chìa lúc đầu; thắng ở 0:42 (667) / 0:36 (932) → tem `✅ 0:42 ⏱▶`; vẫn có đồng hồ ngày/đêm "Ngày · còn 5:00" và mục tiêu dài (BUG-J-04) | [chạy](../../test-results-p6a-june/race-quick-run-667x375.png), [tem](../../test-results-p6a-june/race-quick-stamp-667x375.png) |
| Hộp chọn đường Mỏ Pha Lê | 3 hàng: 🏁, ⚡, 🛤️ (cart) + Nhanh; nút nhỏ nhất 60×51; không cuộn | [667](../../test-results-p6a-june/race-hub-mine-667x375.png), [932](../../test-results-p6a-june/race-hub-mine-932x430.png) |
| 🛤️ Xe mỏ tốc hành 1 | `race:crystal_mine:1|t=cart`, 0 quái; mục tiêu "▸ 🛤️ Né đá → 🏁"; không ngày/đêm; đồng hồ `🛤️ 0:00.0 💎 0`; **camera lệch trái**: bé ở 21,4% chiều rộng màn (đường thường 36–44%); 2 nút ▲▼ 76×68 px, trong lề an toàn (phải ≥ 55 px); đổi làn 1→2→1→0→1 mỗi lần 17 ms mô phỏng; về đích 0:18.5, 💎 3, ★★★ | [chạy 667](../../test-results-p6a-june/race-cart-run-667x375.png), [chạy 932](../../test-results-p6a-june/race-cart-run-932x430.png), [kết quả](../../test-results-p6a-june/race-cart-result-667x375.png) |
| 0 pageerror | cả hai cỡ | |

Ghi chú: US-RACE-07/08 trạng thái "Chưa" trong `US-BACKLOG.md` nên `TC-RACE.md` không có TC xe mỏ, nhưng code đã gộp và có e2e `raceCart.spec.ts`: đề xuất QC bổ sung TC-RACE-07-x (🛤️ chọn đường, ▲▼, camera lệch trái, 💎, bóng ma). Bóng ma anh chị em cùng máy (TC-RACE-04-1) chưa đo trong ca này.

## 4. TC Thủ công thuộc UI, KID, MOBILE, PARTY, RACE
Trong 5 tệp (UI 11 TC, KID 10, MOBILE 11, PARTY 19, RACE 8 = 59 TC) chỉ **2 TC có Loại = Thủ công**; UI, KID, PARTY không có.

| Mã TC | Kết quả | Lý do / bằng chứng |
|---|---|---|
| TC-MOBILE-07-2 Cài app trên máy thật | **Blocked** | Cần Android và iPhone thật; không làm được trên Chrome headless. Đã kiểm thay thế: `manifest.webmanifest` hợp lệ (tên "Mê Cung Ánh Sáng", `display: fullscreen`, `orientation: landscape`, icon 192 và lớn hơn). Cần: Harry hoặc người có máy thật, chạy Thêm vào Màn hình chính. |
| TC-RACE-05-2 Độ khó nhịp bẫy với ngón tay trẻ | **Blocked** | Cần bé 5 tuổi + máy thật. Số đo thay thế: hành lang bẫy có 27 điểm gai, bot về đích 0:19.5 ★★★; không thay được thử với trẻ. Cần: PO/Harry sắp bé thử, ghi số lần ngã/lần chạy; nếu khó thì nới `phaseMs`. |

**TC Tự động nhưng đã có quan sát UI trực tiếp trong ca này** (không thay cột "Kết quả gần nhất" của test tự động; để QC/Tester cập nhật):

| Mã TC | Quan sát | Ghi chú |
|---|---|---|
| TC-UI-03-1 HUD đọc được, không cuộn | **Pass** | 667×375 và 932×430, không cuộn, nút ≥ 52 px |
| TC-UI-03-2 HUD dựng lại khi đổi cỡ | TBD | chưa đổi cỡ giữa chừng (PIC June, lý do hết ngân sách ca) |
| TC-MOBILE-01-1 Cần ảo + J/K/L/␣/E đa điểm | **Pass** (J, K, E, cần ảo); L/␣ **UT** | L/␣ khoá, chưa mở được nghi thức |
| TC-MOBILE-02-1 Mọi phím có nút chạm | **UT** | J, K, E, Dừng, Balo, Gợi ý, bình, bản đồ có nút; L, ␣ khoá |
| TC-MOBILE-04-1 Lấp đầy màn, né tai thỏ | **UT** | thử vùng an toàn 47/21 đạt; chưa thử 21:9 và xoay 180° |
| TC-MOBILE-05-1 Mọi bảng vừa màn | **UT** | đã đo hộp chọn đường, kết quả đua, Nhanh, bàn phím số, nhưng chưa mở balo/shop/xưởng/pet/cài đặt |
| TC-KID-02-1, KID-03-1 | TBD | không thuộc trọng tâm ca này (PIC June) |
| TC-PARTY-01-1 Tạo phòng 4 số, danh sách | **Pass** | |
| TC-PARTY-01-2 Mã sai và phòng đóng | **UT** | mã sai Pass; phòng đóng chưa thử |
| TC-PARTY-02-1 3 bạn vào, bắt đầu; người thứ 4 chặn | **Pass** | thứ 4 bị chặn ở sảnh (thẻ khoá + "Đầy rồi"); sau khi bắt đầu chưa thử |
| TC-PARTY-02-2 Người rời giữa sảnh trả chỗ | **Pass** | |
| TC-PARTY-03-1 Rớt mạng giữ chỗ 150 s | **UT** | nối lại 5 s đúng chỗ Pass; hết hạn 150 s chưa chạy |
| TC-PARTY-04-1 Mỗi bé một nhân vật | **UT** | đi/đánh riêng Pass; ra cổng chưa |
| TC-PARTY-05-1, 05-2 Ngã, giữ E cứu | **Pass** | ~1,7 s mô phỏng; "tự dậy 12 s" chưa |
| TC-PARTY-06-1 Nút Giúp | **Pass** | F và nút 🤝 đều hồi máu, trừ 1 bình |
| TC-PARTY-11-2 Host rớt: đội chờ ân hạn, chuyển quyền | **Pass** | host mới sau 15,03 s |
| TC-RACE-01-1 Hợp đồng Nhanh | **UT** | đồng hồ + vạch 3 phút, tem ✅ Pass; "4×4 ô lớn", "giữ mê cung dở" chưa kiểm |
| TC-RACE-02-1 Đường Đua | **Pass** | |
| TC-RACE-03-1 Bóng ma của mình | **UT** | bóng ma + 👻 Pass; nhanh hơn thay bóng ma, dữ liệu hỏng chưa |
| TC-RACE-04-1 Bóng ma anh chị em | TBD | PIC June, chưa tạo nhân vật thứ hai |
| TC-RACE-05-1 Hành lang bẫy | **Pass** | |
| TC-RACE-06-1 Huy chương ★ trang trí | **UT** | ★ hiện; "chỉ để trang trí" chưa kiểm |

Số TC Thủ công đã ghi kết quả: **2/2** (2 Blocked). Thêm 24 TC Tự động có ghi quan sát (Pass 11, UT 9, TBD 4; xem bảng trên).

## 5. Lỗi (chi tiết ở `bugs/June.md`; bảng gộp ở `BUGS.md`)
4 lỗi, không có lỗi chặn: BUG-J-01 (nhỏ), J-02 (nhỏ), J-03 (nhỏ), J-04 (nhỏ).

## Giả định
- 1 bước mô phỏng = 16,67 ms, nên "17 ms" nghĩa là phản hồi ngay ở bước kế (tối thiểu có thể).
- Quái ở lượt quan sát bị cho hồi chiêu vô hạn và bé bất tử để không nhiễu; không đo độ trễ khi đang bị đánh.
- Giả lập "bản giao thức cũ" bằng cách sửa gói gửi (`v:2` → `v:1`) từ trang; relay thật vẫn trả `ver`. Độ tin cậy cao.
- Kết quả Pass chỉ cho điều đã quan sát trực tiếp; điều chưa thấy ghi UT hoặc TBD.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: điều khiển, LAN, đua, TC Thủ công | June (QT-4) |
