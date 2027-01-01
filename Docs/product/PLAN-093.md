Phiên bản: v1.01 · 2026-12-30

# PLAN-093 · Kế hoạch đợt 0.9.3: 22 thẻ DR của Designer + Ascendancy + 6 US của Harry 29/12

Thẻ K-251230-404 · (PO) Mia (PO-1). Chỉ tài liệu, game không đổi, chưa chạy test. Quyết định ghi ở `PO-DECISIONS.md` PD-561..567 (TẠM, Harry xem lại sau).
Nguồn (đọc 30/12/2026): `Docs/design/UX-REVIEW-093.md` v1.00 (Dom, 22 thẻ DR) · `Docs/product/TRAN-PHAI-ASCENDANCY.md` v1.01 (cỡ L ≈ 12 agent-ngày, Ben xác nhận) · `Docs/product/US-093-HARRY-1229.md` v1.00 (§10: 5 M + 1 S ≈ 12–15 người-ngày) · `Docs/product/US-092.md` v1.04 (phần dời 0.9.3 theo PD-536) · `Docs/product/PO-DECISIONS.md` v1.48 · `Docs/product/EST-093.md` v1.00 (Ben, 58,25 agent-ngày, mục 7).
**v1.01 (K-251230-410):** (1) cắt US-092-18 Thử Đội co-op + US-092-9 Xe Mỏ sang 0.9.4 (PD-568) · (2) US-093-7 giữ luật rơi 15 %, chỉ hiển thị (PD-569) · (3) tên 4 boss tinh anh đã đặt, O3 gỡ (PD-570) · tổng đợt **53,75 agent-ngày**.
Tiêu chí chính xếp ưu tiên: **bé 5–10 tuổi chưa biết đọc vào game và chơi được không cần chữ.**
Ngoài phạm vi: code, test, đổi quyết định cũ của Harry, thêm tính năng ngoài 22 thẻ DR và các US đã có.

## 1. Bảng DR → quyết định → đợt → vai

Cỡ: S ≈ 0,5–1 · M ≈ 2–3 · L ≈ 5+ agent-ngày [tạm; Ben ước lại ở EST-093]. Đợt xem mục 3.

| DR | Việc (lời thường) | Quyết định | Lý do 1 dòng | Đợt | Vai | Cỡ |
|---|---|---|---|---|---|---|
| DR-01 | Màn chọn người chơi: nút ▶ Chơi to, "+ Người chơi mới" thành nút phụ | **Nhận** | Bé bấm nhầm tạo người mới là lỗi chặn ở màn đầu tiên | 1 | Designer, Dev FE | S |
| DR-02 | Đăng ký: điền sẵn tên, nút Bắt đầu sáng ngay | **Nhận, CHỐT** (PD-561) | Bé chưa biết gõ kẹt ở màn đầu, phải nhờ người lớn | 1 | Designer, Dev FE | S |
| DR-03 | Mục tiêu HUD bằng icon, ngày-đêm thành mặt trời / trăng | **Gộp** vào US-093-6 | Cùng HUD, cùng file, cùng ý "icon trước"; làm 2 lần là va nhau | 1 | Designer, Dev FE | +1 |
| DR-04 | Màn chào: logo + anh hùng to, 3 nút nghề, 1 nút CHƠI | **Nhận tạm, chờ H-47** (PD-564) | Hướng thẩm mỹ cần Harry duyệt; dùng hình có sẵn | 3 | Designer, Dev FE | M |
| DR-05 | PC ≥ 1600: trần độ phóng HUD + camera thấy rộng hơn | **Nhận tạm, chờ H-47** (PD-564) | Hướng bố cục PC cần Harry duyệt; chạm camera nên Ben ước trước | 3 | Dev FE, Ben soát | M |
| DR-06 | Căn cứ: cột "Chạm một món" thành ngăn kéo | **Hoãn 0.9.4** | Phần Trấn Phái đã nằm trong giao diện Ascendancy §7; phần Balo / Sách / Cửa hàng không chặn bé vào game | 0.9.4 | Designer, Dev FE | M |
| DR-07 | Vào hang boss: thẻ giới thiệu 1,5 s | **Hoãn 0.9.4** | Mới có ảnh tĩnh, Dom chưa có video xác nhận; boss tinh anh 4a vừa thêm, đợi có đủ rồi mới giới thiệu | 0.9.4 | Designer, Dev FE | S |
| DR-08 | Cảm ứng: ẩn chữ phím J/K/L, nút khoá 🔒 + số cấp | **Nhận, CHỐT** (PD-562) | Chữ phím vô nghĩa với bé cầm điện thoại; nút khoá chữ mờ trông như hỏng | 1 | Designer, Dev FE | S |
| DR-09 | Bản đồ: nút vùng có màu cổng + bóng boss + 🔒 | **Hoãn 0.9.5** | Chờ DR-21 (Tester kiểm chữ "cấp 11") xong mới biết sửa chữ hay sửa hình | 0.9.5 | Designer, Dev FE | S |
| DR-10 | Làng: lối sáng, thảm màu, biển icon khu NPC | **Hoãn 0.9.5** | Làng sẽ đổi vì Hội Đom Đóm; làm sau để khỏi vẽ hai lần | 0.9.5 | Designer, Dev FE | M |
| DR-11 | Balo: ẩn số lượng = 1, bỏ ↓ đỏ | **Hoãn 0.9.4** | Gọn hơn nhưng không chặn chơi; gom "Căn cứ gọn" | 0.9.4 | Designer, Dev FE | S |
| DR-12 | Chi tiết đồ: đồ bộ thu gọn + chip ▲/▼ Chiến lực | **Hoãn 0.9.4** | Gom "Căn cứ gọn"; chip dùng lại thành phần ▲ Chiến lực của US-093-5 (Designer vẽ 1 lần) | 0.9.4 | Designer, Dev FE | S |
| DR-13 | Nhặt đồ bay vào HUD, lên cấp có hiệu ứng, toast chỉ cho cảnh báo | **Hoãn 0.9.4** | M, chạm nhiều nơi; 0.9.3 đã đầy; hiệu ứng "mở chiêu" của US-093-5 làm trước làm mẫu | 0.9.4 | Designer, Dev FE | M |
| DR-14 | "Mở dần có ăn mừng", ngân sách hệ theo cấp | **Hoãn 0.9.4** | Cần PO + Harry duyệt bảng ngân sách; 0.9.3 không thêm tab hệ mới nên chưa cấp bách (PD-567) | 0.9.4 | PO, Designer | L |
| DR-15 | Style pass "anh hùng ngầu" trên token (mẫu 3 màn) | **Hoãn 0.9.5** | Hướng thẩm mỹ, đi cùng H-47; không làm khi Harry chưa duyệt mẫu | 0.9.5 | Designer | L |
| DR-16 | Luật "không chữ vẫn chơi được" vào DoD + soát 5 màn | **Nhận** (PD-566) | Đúng tiêu chí chính; luật 0 code, soát cuối đợt | 0 + 3 | PO, Designer, Tester | M |
| DR-17 | Sảnh Chơi cùng mất mạng: icon wifi gạch + ↻ | **Gộp** vào Thử Đội co-op (US-092-18); **cắt** lối "chơi trên 1 máy / cùng wifi". **v1.01: đi theo Thử Đội sang 0.9.4** (PD-568, giả định) | Thử Đội co-op đã cắt khỏi 0.9.3 nên sảnh co-op không còn được sửa ở 0.9.3; lối mới là tính năng mới | 0.9.4 | Dev FE | +0,5 |
| DR-18 | Tab Căn cứ: focus khác kiểu tab đang chọn | **Nhận** | S, thuần CSS, bàn phím / bé lớn; làm chung DR-01 | 1 | Dev FE | S |
| DR-19 | Tạm dừng: 3 nút icon cùng cỡ; nhãn bản "(thử)" qua biến build | **Từ chối** | Đã đo 0 nút < 44 px; nhãn build là hạ tầng ngoài phạm vi. Hậu quả: Tạm dừng giữ như cũ, tester biết bản qua CHANGELOG | — | — | — |
| DR-20 | 667: dời bình + Máu khỏi giữa vùng chơi | **Gộp** vào US-093-6 | Cùng HUD, cùng khung nhân vật | 1 | Dev FE | +0,5 |
| DR-21 | Tester kiểm "vùng kế cần cấp 11" với hồ sơ chơi thật | **Nhận** | Rẻ, quyết định DR-09; không dùng lệnh dev | 0 | Tester | S |
| DR-22 | 4 e2e đỏ có sẵn (Cài đặt tab icon 667/932, coach 932, UR-19) | **Nhận, đợt sửa lỗi** (PD-565) | Nền đỏ thì mọi PR sau không phân biệt được lỗi mới và cũ | 0 | Dev FE, Tester | S |

**Số quyết định (22):** nhận 9 (01, 02, 04*, 05*, 08, 16, 18, 21, 22) · gộp 3 (03, 17, 20) · hoãn 9 (06, 07, 09, 10, 11, 12, 13, 14, 15) · từ chối 1 (19). *chờ H-47.

## 2. Chốt PO hai thẻ Dom hỏi

**DR-02 (PD-561).** Nút Bắt đầu sáng ngay, tên điền sẵn theo nghề (Bơ / Sữa / Kem, đã có `HERO_PRESET`). Nút 🎲: chỉ lấy từ **danh sách tên ngắn có sẵn trong nội dung game** (3 tên nhân vật + tên thú nếu có), Designer liệt kê, Mia kiểm 100 % tiếng Việt; không thêm tên mới, không đổi luật kiểm tên. Bé muốn sửa thì gõ. Không có danh sách sẵn dùng được → bỏ 🎲, chỉ điền sẵn.
**DR-08 (PD-562).** Thiết bị cảm ứng: ẩn chữ phím J/K/L; nút khoá hiện 🔒 + số cấp lớn, viền đứt. PC / bàn phím giữ chữ phím như cũ. Dùng đúng cách nhận biết cảm ứng mà `TouchControls` đã có; không thêm cơ chế đoán đổi thiết bị giữa chừng. Đổi quyết định "cảm ứng → như cũ" (ghi trong mã, không phải quyết định của Harry).

## 3. Thứ tự đợt 0.9.3

Cỡ tổng [tạm]: Ascendancy L ≈ 12 · US-093 (2, 4a, 5, 6, 7, 8) ≈ 12–15 · DR nhận + gộp ≈ 14 (S ×8 ≈ 6, M ×3 ≈ 8) · phần dời từ 0.9.2 (Hội Đom Đóm + Huy hiệu; **v1.01: Thử Đội co-op US-092-18 và Xe Mỏ US-092-9 đã cắt sang 0.9.4**): Ben ước ở EST-093. **Tổng 53,75 agent-ngày** (EST-093 58,25 trừ 4,5 phần cắt); **trần 6 agent chạy cùng lúc** (mỗi agent 1 nhóm file, 1 cổng Playwright riêng).

| Đợt | Mục tiêu | Việc (song song, ≤ 6 slot) | Vai |
|---|---|---|---|
| **0 · Nền sạch + chuẩn bị** (ngày 1–2) | Nền xanh, luật rõ, ước xong | (1) DR-22 sửa 4 e2e đỏ · (2) DR-21 kiểm "cấp 11" · (3) DR-16 luật DoD (PO viết, 0 code) · (4) EST-093 Ben ước cả đợt · (5) BA tinh chỉnh US-093 + Ascendancy thành Dev-Ready · (6) Designer spec DR-01/02/08/18, mockup 093-2, 093-6 (+DR-03, DR-20) | Dev FE, Tester, PO, Tech Lead, BA, Designer |
| **1 · Vào game dễ** (ngày 2–5) | Bé vào và chơi không cần chữ | DR-01 + 02 + 18 (một agent, cùng màn đầu) · DR-08 · US-093-6 + DR-03 + DR-20 (HUD, một agent) · US-093-2 nhật ký quest · US-093-8 tăng rơi (số qua `lootLive`) · Ascendancy dữ liệu + schema (BE) | Dev FE ×4, Dev BE ×1–2 |
| **2 · Gameplay + Trấn Phái** (ngày 4–9) | Phần nặng của 0.9.3 | Ascendancy giao diện 4 tab · US-093-4a boss tinh anh + thưởng 2 điểm (tên boss đã đặt, PD-570) · US-093-5 mở skill thấy sức mạnh · US-093-7 chỉ hiển thị phần thưởng (HUD; luật rơi 15 % đã live 0.9.2) · Hội Đom Đóm + Huy hiệu (Thử Đội co-op + DR-17 đã dời 0.9.4) · QC viết TC theo US đã Dev-Ready | Dev FE, Dev BE, QC |
| **3 · Duyệt + test** (ngày 8–12) | Ra bản | DR-04 + DR-05 **nếu H-47 duyệt** (không duyệt: dời 0.9.4, không chặn bản) · DR-16 soát 5 màn · Tester chạy TC (≤ 4 tester song song) · demo PO rồi owner | Dev FE, Tester, PO |

**Luật cắt nếu vượt trần (áp PD-517, cắt từ cuối, không nén chất lượng):** DR-05 → DR-04 → soát DR-16 (giữ luật) → US-093-8 → US-093-7 → US-093-5 sang 0.9.4. **Giữ cứng ở 0.9.3:** DR-22, 21, 01, 02, 08, 18, 16 (luật), Ascendancy, US-093-2, 4a, 6.

## 4. Gom đợt sau (đã hoãn, để Harry thấy lộ trình)

- **0.9.4 "Căn cứ gọn":** DR-06, 11, 12, 13, 14 (PO duyệt ngân sách hệ trước), DR-07 · **dời từ 0.9.3 (v1.01):** US-092-18 Thử Đội co-op, US-092-9 Xe Mỏ, DR-17.
- **0.9.5 "Thế giới sống":** DR-09 (sau DR-21), DR-10, DR-15 (sau H-47).
- Từ chối: DR-19.

## 5. Điểm mở (PO ghi giả định, không chờ)

| Mã | Điểm | Mặc định PO | Ai |
|---|---|---|---|
| O1 | H-47 (hướng thẩm mỹ màn chào + HUD PC) | Chưa trả lời thì DR-04, DR-05 dời 0.9.4; 0.9.3 vẫn ra | Harry |
| O2 | Cỡ phần dời từ 0.9.2 (Hội Đom Đóm…) | **ĐÃ CHỐT v1.01:** Ben ước 13,5; cắt Thử Đội co-op + Xe Mỏ, tổng 53,75 (PD-568) | Ben, Jarvis |
| O3 | Tên boss tinh anh Trấn Phái (Q7 US-093) | **ĐÃ GỠ v1.01 (PD-570):** Hổ Vuốt Thép / Bọ Cạp Pha Lê / Rắn Độc Sương / Nhện Máy Bánh Răng; 4a giữ ở 0.9.3 | Mia; người viết truyện đổi được |
| O4 | Danh sách tên cho 🎲 (DR-02) | Dom liệt kê từ nội dung có sẵn; không có thì bỏ 🎲 | Dom, Mia |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-30 | Phản ánh PD-568..570: cắt Thử Đội co-op + Xe Mỏ (+ DR-17) sang 0.9.4, US-093-7 chỉ hiển thị, đặt tên boss gỡ O3; tổng 53,75 agent-ngày; thẻ K-251230-410 | Mia (PO-1) |
| v1.00 | 2026-12-30 | Bản đầu: quyết định 22 DR (9 nhận / 3 gộp / 9 hoãn / 1 từ chối), chốt DR-02 và DR-08, 4 đợt 0.9.3, luật cắt; thẻ K-251230-404 | Mia (PO-1) |
