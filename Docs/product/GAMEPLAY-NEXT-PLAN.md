# Kế hoạch gameplay kế tiếp: vui hơn cho bé, nhiệm vụ nối nhau + co-op (tổ đội 6 bé), 3 nghề mới, chọn nghề tự do, chiêu Trấn Phái
Phiên bản: v0.12 · 2027-01-01
Thẻ: K-251228-273 · (PO) Mia · Trạng thái: BẢN NHÁP, chờ Ben (Tech Lead) soát rồi ra v1.00; sau đó Harry review. Chưa sửa code, chưa đổi chỉ số game.
Nguồn (nhánh origin/feat/0.4.3, commit 53a6c5a6, 28/12/2026): `Docs/product/{PLAN,STORY-QUESTS,COOP-PARTY-DIRECTION,PO-DECISIONS}.md`, `Docs/design/{CLASS-SKILL-PROPOSAL v1.02,WEAPON-SKILL-PROPOSAL v1.00,MAP-SELECT-REDESIGN v1.00}.md`, `Docs/platform/{MULTIPLAYER,PARTY-MAP-PLAN}.md`, `src/content/data/classKit.json`, `src/domain/character/character.ts`, `Design/03-ban-do/*`, `Design/_kit/DECISIONS.md`, `Docs/PROGRESS.md` (0.7.0), `.claude/DECISIONS.md`. Hai tài liệu cùng ngày, mới nhất, đã dùng: `Docs/design/MAP-SKIN-OPTIONS.md` v1.00 (Heather, nhánh `plan/gameplay-next-mapskin`, commit 962b81dd) và `Docs/tech/GAMEPLAY-NEXT-TECH.md` v1.00 (Ben, nhánh `plan/gameplay-next-tech`, commit 34187946). Chưa chạy test (chỉ tài liệu).
Công sức: **agent-ngày của Ben** (46–60 tổng, 0 mục đụng golden); mốc S/M/L của PO chỉ để xếp hạng ý tưởng. Số **[tạm]** chờ playtest. Tên chiêu/nghề/hệ là tên tạm. Lời thoại truyện giữ nguyên lời kịch bản: nhiệm vụ mới chỉ ghi khung, thoại do người viết truyện cung cấp (T.B.D).

## Cần Harry quyết (5 câu, mỗi câu có mặc định, không chặn việc; đã gộp câu của Ben và 4 câu mở của Heather; Q về cặp nghề mới đã được anh trả lời: Sát Thủ + Người Gọi Thú)
**Q1. Cây Trấn Phái: làm cây nghề trước hay cả cây hệ ngay?** Nghĩa: mỗi nghề có 1 cây, mỗi hệ (Lửa, Băng…) cũng có 1 cây; làm cả hai cùng lúc là khoảng 52 nhiệm vụ riêng.
- Chọn: (a) cây NGHỀ trước (6 cây, 24 nhiệm vụ), nhánh HỆ nằm trong cây nghề ở đợt sau, cây hệ riêng làm cuối; (b) đủ cây nghề lẫn cây hệ ngay từ đầu.
- **Cập nhật BREAK-01:** mỗi hướng nay là một **Lối Chơi** có Cỗ Máy và 4 tầng (Mục 0); chiêu lớn cuối giá 3 nên **trọn một Lối = 6/8 điểm** (đi một hướng tới cùng mới bùng nổ). Cần anh xác nhận giá này (khác "hướng 2–5 điểm" cũ: nay hướng dừng ở tầng nào tốn 2/3/4–5/6 điểm).
- Luật Harry 28/12 đã áp (TRAN-PHAI-01): "8 điểm" là tổng điểm bé TIÊU; mỗi cây ≈ 16 nút chia 4–5 hướng, mỗi hướng trọn tốn 2–5 điểm (nút lớn 1 hoặc 3, nút nhỏ 1), mỗi hướng phong cách riêng; tẩy miễn phí ở Làng. Cây mẫu + 3 build 8 điểm ở Mục 5.3.
- Cần anh trả lời: (a) hay (b). Mặc định: (a).

**Q2. Chiêu lớn Trấn Phái đặt ở đâu trong trận?** Nghĩa: bé có 1 đòn đánh + 3 nút chiêu; chiêu Trấn Phái cần chỗ.
- Chọn: (a) dùng chung 3 ô chiêu (không thêm nút; bé tự chọn thay chiêu kho); (b) thêm nút "Tuyệt Kỹ" thứ 4 (Dom vẽ lại HUD 667×375 và 932×430).
- Cần anh trả lời: (a) hay (b). Mặc định: (a); đo lại sau playtest.

**Q3. "Hệ" có đúng là nguyên tố không, và hệ mới + tính năng mới là gì?** Nghĩa: PO và Ben cùng hiểu "hệ" = nguyên tố của chiêu (hiện chỉ là nhãn dòng chiêu, game chưa tính hệ khi đánh). Ba nghề mới anh đã chốt (Sát Thủ hệ Ám, Người Gọi Thú hệ Sinh Vật, Dược Sĩ hệ Y dược + Độc dược), nên không hỏi về cặp nghề.
- Đề xuất: 4 hệ mới **Ám, Sinh Vật, Y dược, Độc dược** (bỏ Ánh Sáng), tổng 11 hệ; vòng khắc chế bằng màu viền: vòng chính Lửa → Thổ → Kim → Băng-Nước → Thực vật → Lửa, vòng phụ Gió → Độc dược → Sinh Vật → Ám → Sét → Gió, Y dược đứng ngoài vòng (hệ buff) (Mục 3.2); mỗi hệ mới có 1 bộ trang phục + vũ khí riêng, màu bộ Tím (Mục 3.4); tính năng mới **Phản Ứng Hệ** (hai chiêu khác hệ chạm cùng quái thì bật hiệu ứng vui; chơi một mình cũng dùng được), chạy trên cờ `elements` của Ben. Ben ước lại công sức vì Gọi Thú cần thực thể mới, Dược Sĩ cần trạng thái độc + buff cho bạn.
- Cần anh trả lời: "hệ" đúng nguyên tố không; OK 2 vòng khắc chế (Y dược ngoài vòng) + Phản Ứng Hệ + 4 bộ đồ Tím không. Mặc định: đúng; OK.

**Q4. Chọn nhân vật + nghề tự do: chốt 3 điều.** Nghĩa: Bơ / Sữa / Kem thành "bé" (tên + mặt + tóc + giới tính), tách khỏi nghề; bé chọn nghề nào cũng được.
- (i) Đổi nghề ở Làng **miễn phí, không giới hạn, không đếm ngược**, không đổi trong ván. (ii) Ngoại hình: đổi đầu/bảng màu trên thân theo nghề (phương án D1-a của Ben, rẻ), không vẽ riêng mọi cặp bé × nghề. (iii) Có thêm nhân vật ngoài 3 bé không?
- Cần anh trả lời: OK (i) (ii); (iii) có thêm không. Mặc định: OK; không thêm (3 bé × nam/nữ đã có art).

**Q5. Bộ trang trí map: duyệt 4 bộ đầu và cách mở.** Nghĩa: bản thiết kế ban đầu có 3 phương án mỗi map, chỉ 1 được dùng; Heather rà lại thành 13 bộ đổi-hình (không đổi luật). Đề xuất làm 4 bộ đầu: Mê Cung Neon (mọi vùng), Nghĩa Địa Robot (Rừng), Hang Pha Lê Sáng (Mỏ), Căn Cứ Cây (Làng); ảnh `Docs/design/map-skins/tong-quan.png`.
- PO tạm chốt 3 điểm Heather hỏi (Mục 1.2): mở bằng chơi (Gốc + Neon mở sẵn; còn lại mở khi hạ boss vùng đó), mỗi bé thấy bộ của mình, chọn theo từng vùng ở màn Căn cứ.
- Cần anh trả lời: duyệt 4 bộ + 3 điểm này không. Mặc định: duyệt (design cuối vẫn do anh xem mockup của Heather).

## 0. Điểm đột phá: Lối Chơi Bùng Nổ (Harry, BREAK-01, 28/12)
**Một câu:** bé chọn **một Lối** từ cấp 1 và kiên trì đi tới cùng; ban đầu hơi yếu, đến cấp 35–40 cỗ máy của Lối đó **bùng nổ** (độc lan khắp màn rồi nổ dây chuyền, bầy thú nhân lên, phước chồng cả đội…) theo cách bé không ngờ. Kết hợp được **không giới hạn** với Lối của bạn, Đá Ghép và hệ. Đi rải nhiều Lối thì không bao giờ thấy khoảnh khắc này. Đây là **trọng tâm** của kế hoạch; các Mục sau phục vụ nó (Mục 5 Trấn Phái là khung điểm của nó; Mục 0B là vũ khí + chiêu cho các nghề/hệ mới).
Ràng buộc giữ nguyên: không chat, không dữ liệu cá nhân, không hộp may rủi, không streak, không đếm ngược, không bảng xếp hạng; ≤ 3 lựa chọn mỗi màn, icon trước chữ, nút "Gợi ý", đổi miễn phí ở Làng; chạy sau cờ `engineLive`, golden n=1 không đổi.

### 0.1 Khái niệm
- **Lối Chơi** = một hướng Trấn Phái + **Cỗ Máy** riêng + **4 tầng** chiêu lớn. 6 nghề × 5 hướng = **30 Lối** (Mục 0.4). Mỗi nghề có ≥ 5 cách chơi khác hẳn nhau.
- **Cỗ Máy** là cơ chế **cộng dồn / lan / nối chuỗi tăng theo cấp số**, KHÔNG phải +% chỉ số. 7 loại cỗ máy (mọi Lối dùng một trong 7, nên Dev làm **7 động cơ**, 30 Lối chỉ là bảng dữ liệu):
| Loại | Cách chạy (bé hiểu) | Mẫu |
|---|---|---|
| **LAN** | trúng 1 quái thì nhảy sang quái gần, **mỗi lần nhảy đổi sức mạnh** (Độc Lan mạnh thêm, Sét Nhảy **yếu dần**) | Độc Lan, Sét Nhảy |
| **TÍCH** | mỗi đòn **chồng 1 lớp**, không trần; đủ X lớp thì **nổ** | Độc Tích, Dấu Chồng |
| **CHUỖI** | chiêu này **kích chiêu kia**, chạy thành vòng | Phép Kích Phép, Nhát Nối Nhát |
| **NHÂN BẢN** | mỗi bóng/thú/bẫy **đẻ thêm** bóng/thú/bẫy con | Bầy Sói, Bóng Nhân Đôi |
| **PHƯỚC** | buff **chồng lên cả đội**, càng nhiều bạn càng mạnh | Phước Vô Tận |
| **HỒI TIẾP** | hạ quái thì **hồi chiêu/mana**, tạo vòng lặp | Hồi Chiêu Vòng |
| **DỒN** | **tích** đòn/sát thương rồi **xả một phát** to | Tia Ngắm, Núi Tích Đá |
- **Tầng:** **T0** (cấp 1, miễn phí) = bản nhỏ của cỗ máy gắn vào đòn thường, để Lối **bắt đầu từ cấp 1**; **T1** cấp 10, **T2** cấp 20, **T3** cấp 30: mỗi tầng một chiêu lớn **đổi hẳn cách cỗ máy chạy** (không chỉ mạnh hơn); **T4 (chiêu lớn cuối)** cấp 40, **mở sớm ở cấp 35** nếu Độ Thuần Thục đủ (Mục 0.5).
- **Giá điểm (cập nhật TRAN-PHAI-01, PO đề xuất, Harry xem Q1):** ngân sách 8 cố định; T1–T3 giá **1**, T4 giá **3** (nút lớn 1 hoặc 3); nút nhỏ giá 1. Đi **trọn chiêu lớn** một Lối = 1+1+1+3 = **6 điểm**; còn 2 điểm cho nút nhỏ hoặc **2 tầng đầu của Lối phụ**. Hướng dừng ở tầng nào thì tốn 2 / 3 / 4–5 / 6 điểm.

### 0.2 Vì sao đi rải KHÔNG có khoảnh khắc bùng nổ (3 lý do, cả 3 cùng đúng)
1. **Điểm:** T4 giá 3 và cần T1–T3 trước nên **một Lối trọn tốn 6/8 điểm**; chia 4 + 4 cho hai Lối thì **cả hai dừng ở T3**, không có chiêu cuối.
2. **Cỗ máy cộng dồn:** T4 **kích nổ những gì T1–T3 tạo ra** (số lớp độc, số lần lan, số thú con, số phước đang chồng). Thiếu T2/T3 thì T4 không có gì để nổ: nó yếu như chiêu thường.
3. **Độ Thuần Thục** (Mục 0.5) chỉ tăng khi **dùng chính Lối đó**; chia thời gian cho hai Lối thì không Lối nào đủ bậc để mở T4 sớm ở cấp 35 và quy mô cỗ máy (số lần nhảy, trần lớp) nhỏ hơn. Bé muốn đi rải vẫn **chơi vui** (đủ nút), chỉ là không có "khoảnh khắc không ngờ".

### 0.3 Đường cong kiên định (mẫu Lối **Độc Lan**, Dược Sĩ, hệ Độc dược)
Cỗ máy LAN: *"Độc nhảy sang quái gần, mỗi lần nhảy mạnh thêm."* Số [tạm], Ben/QC đo.
| Mốc | Tầng · điểm | Chiêu (tên tạm) | Cỗ máy chạy thế nào | Cảm giác của bé |
|---|---|---|---|---|
| Cấp 1 | T0 · 0đ | Bong Bóng Nhỏ | đòn thường để lại 1 lớp độc nhẹ, **không lan** | hơi yếu, chậm hơn nghề rải |
| Cấp 10 | T1 · 1đ | **Độc Nhảy** | độc nhảy sang **1** quái kề khi quái chết, mạnh +10% mỗi nhảy | "ồ độc chạy qua quái khác" |
| Cấp 20 | T2 · 1đ | **Truyền Nhiễm** | nhảy tối đa **3** quái, mỗi nhảy +15%, quái dính 2 lần thì thêm lớp | dọn nhóm 3–4 quái |
| Cấp 30 | T3 · 1đ | **Độc Bùng** | số lần nhảy **không trần** (giảm dần 5%/nhảy), độc bắt đầu **nổ nhỏ** khi đủ 3 lớp | mạnh hẳn, cảm giác "sắp có gì" |
| Cấp 35–40 | **T4 · 3đ** | **Dịch Lan Khắp Màn** | quái nào ≥ 5 lớp thì **nổ thành bong bóng độc lớn, nổ dây chuyền** sang quái kề, **lan khắp màn**; quái thường chết hết | **khoảnh khắc "biến thái"**: ném 1 bình, 12 giây sau cả màn nổ lần lượt như pháo hoa bong bóng |
Đường cong sức mạnh quét **quái thường**, chỉ số 100 = bé đi rải cùng cấp [tạm]: cấp 1: **90** · cấp 10: **85** (cố ý yếu hơn) · cấp 20: **100** · cấp 30: **140** · cấp 35–40: **400+** (quét cả màn). Sát thương **đơn mục tiêu / boss** chỉ ~**130** (Giáp Cỗ Máy, 0.9): cỗ máy mạnh ở **quét và lan**, không phá boss. Mỗi một trong 30 Lối có đường cong **cùng khuôn** (T0 nhỏ → T1 mở cỗ máy → T2 mở rộng → T3 bắt đầu bùng → T4 bùng nổ), khác ở cỗ máy.

### 0.4 30 Lối Chơi: cỗ máy, icon, câu mô tả (6–10 chữ)
| Nghề | Lối (hệ) | Loại | Icon | Câu mô tả cho bé |
|---|---|---|---|---|
| **Hộ vệ** | Khiên Dày Lên (Kim) | TÍCH | 🛡➕ | Mỗi đòn chặn thêm một lớp khiên |
| | Cứu Nối Cứu (Kim) | CHUỖI | 🏃🔗 | Đỡ một bạn dậy, lao tới bạn kế |
| | Giáo Xuyên Nảy (Kim) | LAN | ⚔️↗ | Giáo xuyên rồi nảy, mỗi nảy mạnh hơn |
| | Gánh Chung (Thổ) | PHƯỚC | ⛰️🔗 | Càng nhiều bạn gần, càng đỡ đòn |
| | Núi Tích Đá (Thổ) | DỒN | ⛰️💥 | Hút đòn thành đá, rồi xả sóng đá |
| **Pháp sư** | Mana Chuyền (Sét) | PHƯỚC | ⚡💧 | Mana chuyền qua bạn, bạn nào cũng thêm |
| | Phép Kích Phép (Lửa) | CHUỖI | 🔥🔗 | Phép này làm phép kia tự bắn |
| | Hồi Chiêu Vòng (Băng-Nước) | HỒI TIẾP | 💧🔄 | Hạ quái đóng băng thì chiêu hồi nhanh |
| | Mưa Dày (Lửa) | TÍCH | 🔥🌧 | Mỗi đợt mưa thêm nhiều giọt hơn |
| | Sét Nhảy (Sét) | LAN | ⚡↗ | Sét nhảy sang quái kề, yếu dần |
| **Xạ thủ** | Dấu Chồng (Thực vật) | TÍCH | 🌿🎯 | Mỗi phát bắn thêm dấu, đủ dấu thì nổ |
| | Đạn Nảy Bạn (Gió) | LAN | 💨↗ | Đạn nảy qua quái và cả bạn buff |
| | Tia Ngắm (Gió) | DỒN | 💨🎯 | Ngắm càng lâu, phát bắn càng khủng |
| | Hạ Một Nổ Nhiều (Thực vật) | CHUỖI | 🌿🔗 | Hạ một quái, đạn tự bắn quái kề |
| | Bẫy Sinh Bẫy (Thực vật) | NHÂN BẢN | 🌿🕸 | Bẫy nở thêm bẫy con khắp nơi |
| **Sát Thủ** | Bóng Đánh Theo (Ám) | NHÂN BẢN | 🌙👥 | Mỗi lần hóa bóng để lại bóng đánh theo |
| | Nhát Nối Nhát (Ám) | CHUỖI | 🌙🔗 | Hạ một quái, lướt ngay sang quái kế |
| | Màn Đêm Chung (Ám) | PHƯỚC | 🌙⭕ | Bạn trong màn đêm đều ra đòn hiểm |
| | Lướt Liên Hoàn (Gió) | LAN | 💨↗ | Lướt qua bao nhiêu quái, mạnh bấy nhiêu |
| | Bóng Nhân Đôi (Ám) | NHÂN BẢN | 🌙✖2 | Bóng đẻ bóng, hết giờ thì nổ |
| **Người Gọi Thú** | Bầy Sói (Sinh Vật) | NHÂN BẢN | 🐺🐾 | Mỗi sói gọi thêm sói con |
| | Chim Đánh Dấu (Sinh Vật) | PHƯỚC | 🐦🎯 | Chim đánh dấu, cả đội đánh mạnh hơn |
| | Gấu Gầm Dồn (Sinh Vật) | DỒN | 🐻💥 | Gấu chịu đòn tích giận, rồi gầm nổ |
| | Dây Lan (Thực vật) | LAN | 🌿↗ | Dây trói lan sang quái kề |
| | Thú Hợp Thể (Sinh Vật) | NHÂN BẢN→DỒN | 🐯✨ | Các thú nhập lại thành một thú khổng lồ |
| **Dược Sĩ** | **Độc Lan** (Độc dược) | LAN | 🧪🫧↗ | Độc nhảy sang quái gần, mạnh thêm |
| | **Độc Tích** (Độc dược) | TÍCH | 🧪🫧➕ | Chồng lớp độc không trần, đủ thì nổ |
| | **Phước Vô Tận** (Y dược) | PHƯỚC | 🧪❤♾ | Ban phước chồng cả đội, bạn càng nhiều càng mạnh |
| | Thuốc Kích Thuốc (Y dược) | CHUỖI | 🧪🔗 | Ném bình này, bình kia tự bay theo |
| | Vạc Dây Chuyền (Độc dược + Y dược) | DỒN | 🧪💥 | Tích thuốc vào vạc, rồi nổ dây chuyền |
Các Lối cùng nghề **khác hệ khác loại** (Hộ vệ có 3 Lối Kim + 2 Lối Thổ, 5 loại cỗ máy khác nhau). Tên hướng ở 5.3–5.5 là bản cũ; **Mục 0.4 thay** (Designer/Dev viết lại bảng tầng đầy đủ ở v1.00).

### 0.5 Thưởng kiên trì phù hợp trẻ: Độ Thuần Thục ⭐
- Mỗi Lối có **Độ Thuần Thục 0–5 ⭐**, hiện bằng sao nhỏ trên icon Lối. **Chỉ tăng khi bé dùng đúng Lối đó** trong ván (cỗ máy trúng, lan, nổ…), có trần tăng mỗi ván để **không bắt cày** (không đếm ngược, không streak: nghỉ bao lâu cũng **không mất**).
- Tác dụng: mỗi ⭐ tăng **quy mô cỗ máy** (số lần nhảy, trần lớp, số bóng) chứ không tăng sát thương đơn; **⭐4 trở lên mở T4 sớm ở cấp 35** (cấp 40 nếu chưa đủ).
- **Đổi Lối không mất Lối cũ:** chiêu lớn đã mở và ⭐ của Lối cũ **được giữ** (lưu theo nghề, cờ `tal:<classId>:<lối>`); Lối mới bắt đầu từ ⭐0 nên cần luyện lại, **không phạt nặng** (không mất vàng, không mất đồ).
- **Khớp với "đổi nút miễn phí ở Làng":** *điểm Trấn Phái* (8 điểm) **tẩy và xếp lại miễn phí** ở Làng bất cứ lúc nào (muốn thử Lối khác thì xếp lại); *Độ Thuần Thục* là **công luyện** của bé và **không bao giờ bị tẩy hay mất**. Bé đổi Lối giữa chừng chỉ chậm hơn người đi thẳng, không mất gì đã có. Phòng Thử Chiêu cho thử bất kỳ Lối nào mà **không tăng ⭐ thật**.

### 0.6 Kết hợp không giới hạn: 15 combo mẫu (tên vui)
Ba kênh: **tự thân** (Lối + Đá Ghép + hệ), **với bạn** (Lối của bạn, Phước, Phản Ứng Hệ), **cả đội cùng lúc**. "Không giới hạn" = bé ghép **kiểu nào cũng ra hiệu ứng riêng**, không có danh sách cấm; số hiệu ứng trên màn có trần kỹ thuật nhưng bé **không thấy giới hạn** (Mục 0.8).
| # | Tên combo | Ghép | Chuyện xảy ra |
|---|---|---|---|
| 1 | Pháo Hoa Bong Bóng | Độc Lan + Đá Nảy | độc nhảy thêm 2 lần, nổ liên hoàn |
| 2 | Dịch Được Phước | Độc Lan (mình) + Phước Vô Tận (bạn Dược Sĩ) | mỗi lần độc nhảy nhận thêm phước, mạnh dần |
| 3 | Bão Độc Gió | Độc Lan + hệ Gió của bạn Xạ thủ | bong bóng độc bay xa sang quái ở xa |
| 4 | Thú Bong Bóng | Bầy Sói + Độc Tích | mỗi sói con mang độc, cắn là chồng lớp |
| 5 | Bóng Đầy Phước | Bóng Nhân Đôi + Phước Vô Tận | mỗi bóng nhận phước, bóng nào cũng đánh mạnh |
| 6 | Sét Nối Sét | Sét Nhảy + Phép Kích Phép | mỗi lần sét nhảy kích 1 phép của bạn |
| 7 | Mưa Lửa Tách Đôi | Mưa Dày + Đá Đôi | mỗi giọt mưa tách thành hai |
| 8 | Núi Lành | Núi Tích Đá + Phước Vô Tận (bạn) | sóng đá xả ra vừa nện vừa buff bạn |
| 9 | Dấu Độc | Dấu Chồng (Xạ thủ) + Độc Lan (bạn) | mỗi dấu nổ rải bong bóng độc |
| 10 | Gấu Đôi Gầm | Gấu Gầm Dồn + Khiên Dày Lên | gấu và Hộ vệ cùng tích giận, gầm một lúc |
| 11 | Rừng Dây Bất Tận | Dây Lan + Đạn Nảy Bạn | mỗi đạn nảy kéo theo dây trói |
| 12 | Lướt Phước | Lướt Liên Hoàn + Màn Đêm Chung | mỗi quái bị lướt qua nở một màn đêm nhỏ |
| 13 | Mưa Thuốc | Mưa Dày + Thuốc Kích Thuốc | mỗi giọt mưa rơi kèm một bình thuốc buff |
| 14 | Hơi Nước Có Độc | Lửa + Băng (Phản Ứng Hệ) + Độc Lan | hơi nước hoa mắt mang độc lan |
| 15 | Đồng Thanh Bùng Nổ | 3+ bạn, mỗi bé một cỗ máy T4 cùng lúc | huy hiệu "Đồng Thanh" (không xếp hạng), màn nổ sáng rực |
Nguyên tắc: **ghép hai cỗ máy thì kết quả = cỗ máy A chạy trên đầu ra của cỗ máy B**, nên số combo tăng theo cấp số mà code chỉ có 7 động cơ. QC/Designer thêm tên khi gặp combo mới.

### 0.7 Để bé dễ hiểu
- **1 icon + 1 câu 6–10 chữ mỗi cỗ máy** (bảng 0.4); không hiện số, không công thức.
- **Nhìn thấy cỗ máy lớn dần (ART-SYNC-01):** mỗi tầng tăng **kích cỡ, độ sáng, số hạt** theo **đúng màu + họ hình + kiểu hiệu ứng của hệ** (độc = bong bóng lime lớn dần; thú = số thú nhiều dần; bóng = số bóng nhiều dần); T4 phủ cả màn. **Đồng hồ cỗ máy** nhỏ cạnh chân dung: chấm/thanh lớp, sao Thuần Thục. Giảm chuyển động: giữ kích cỡ, bỏ nhấp nháy.
- **"Gợi ý Lối" cho bé chưa biết chọn:** 2 câu hỏi bằng icon (thích **👥 đông bạn / 💥 nổ / 🛡 chắc / 🏃 nhanh**), ra **1 Lối gợi ý** (+ 1 dự phòng), nút **"Thử 3 phút"** vào Phòng Thử Chiêu trước khi chọn; mặc định chọn sẵn Lối phổ thông nhất của nghề. Mỗi màn chọn ≤ 3 lựa chọn.

### 0.8 Giới hạn kỹ thuật để "biến thái" mà không sập máy (⚑ = nhờ Ben xác nhận)
- ⚑ **Trần hiệu ứng trên màn:** ≤ 60 hạt/bong bóng/vòng cùng lúc; vượt thì **gộp** (một vòng to thay nhiều vòng nhỏ), hiển thị số "×N" thay vì N con số; hạ chi tiết theo cấu hình máy, **kết quả sim không đổi**.
- ⚑ **Tất định:** lan/nhảy chọn mục tiêu theo thứ tự **id quái** và RNG của World (không `Math.random`, không `Date.now`); cùng seed cùng kết quả; cờ tắt thì không gọi RNG nào thêm.
- ⚑ **Chống vòng lặp vô hạn:** Chuỗi/Lan có độ sâu tối đa mỗi tick (đề xuất ≤ 8 kích hoạt/tick, ≤ 64/giây/bé); cảm giác vẫn "không giới hạn" nhờ gộp.
- ⚑ **Mạng:** cỗ máy tính ở host; một chuỗi nổ gửi **1 gói sự kiện gộp** (tâm, số lần, hạt giống) chứ không N tin; máy bé tự vẽ lại bằng hạt giống. Bản 6 bé: đo băng thông.
- ⚑ **Hiệu năng:** bot đo 60 s × 6 bé × cỗ máy T4 ở 667×375; giữ ≥ 30 fps trên máy thấp.
- **Cờ:** `engineLive` (app) + cờ giao thức `eng` ở `hello.f`; golden n=1 không đổi (chỉ chạy khi cờ bật); máy cũ trong phòng thì cỗ máy tắt cho cả ván.

### 0.9 Cân bằng: mạnh với quái thường, không phá boss, không phá chơi chung
- **Quái thường:** để bé **quét sạch thoải mái** (phần thưởng của kiên trì).
- **Giáp Cỗ Máy (boss, tinh anh):** sát thương từ cỗ máy lên một mục tiêu bị **trần mỗi giây = X% máu tối đa** [tạm 4% boss, 10% tinh anh]; phần dư **không mất mà đổi thành vỡ giáp**: boss choáng ngắn + hiệu ứng nổ lớn. Boss không bị hạ một đòn, nhưng bé vẫn thấy cỗ máy rất mạnh. Áp cả khi chơi một mình.
- **Chơi chung (1–6 bé):** Phước Vô Tận "càng nhiều bạn càng mạnh" có **trần** (đề xuất ×2 ở 3 bạn, ×2,5 ở 6); tổng sát thương cỗ máy của đội lên một mục tiêu theo `partyScale` (Ben, Mục 2.4); công hạ quái chia như luật hiện có để **không ai thấy mình vô dụng**; không ép đội hình.
- **Thẻ map (G6):** độ khó do bé chọn; thẻ khó thêm **giáp cỗ máy dày hơn** để bé biến thái vẫn có thử thách.
- Đo bằng bot như 0.7.0: Lối × cấp × số bé, so quái thường / tinh anh / boss.

### 0.10 Lộ trình của Mục 0 (Ben ước)
7 động cơ là phần nặng; 30 Lối là dữ liệu. Đề xuất: **0.9.1** khung (tầng, giá, Thuần Thục, tab Lối, `engineLive`) + động cơ **LAN, TÍCH, CHUỖI** + **mỗi nghề cũ 2 Lối** (showcase: Sét Nhảy, Dấu Chồng, Khiên Dày Lên…); **0.9.2** thêm **PHƯỚC** (cùng co-op); **0.9.3** thêm **NHÂN BẢN, DỒN, HỒI TIẾP**; **0.9.4–0.9.6** mỗi nghề mới ra với **3 Lối đủ 4 tầng**, kèm vũ khí + bộ chiêu (Mục 0B); **1.0.0** điền đủ 30 Lối + Giáp Cỗ Máy + combo đội 6 bé. Ben ước lại tổng (cỗ máy + mạng gộp + đo hiệu năng).

## 0B. Vũ khí mới + bộ chiêu mới của 3 nghề và 4 hệ mới (Harry 28/12)
Nối Mục 0: vũ khí và chiêu là **chất liệu** của các Lối. Tên, số [tạm]; Designer vẽ icon theo cột gợi ý (ART-SYNC-01: icon = hình = hiệu ứng = hệ); Ben ước.

### 0B.1 Vũ khí mới: mỗi nghề 3 loại RIÊNG (9 loại mới)
Theo ý Harry, vũ khí mới là **loại riêng**, không chỉ dùng lại 8 loại cũ. Hệ quả kỹ thuật (⚑ Ben): thêm 9 giá trị vào `HeroWeapon`/`weaponTypes.json`, kiểu đánh thường riêng trong `combat.ranged`, clip riêng (`HERO_CLIPS`), **chỉ bật sau cờ `cls2`** (máy cũ từ chối tin `start` nếu có vũ khí lạ, nên phòng có máy cũ thì tắt nghề mới). Loại cũ dùng lại được: **kiếm** (cho clip/hitbox của Đoản Đao), **súng ánh sáng** (clip ném của Phi Tiêu và Ống Phun), **búa** (cho clip nện vùng của Vạc), **gậy phép/quyền trượng** (clip của Còi và Trượng); còn lại vẽ mới.
| Nghề | Vũ khí (tay) | Đánh thường (gần / xa / vùng) | Cảm giác cho bé | Hình + hiệu ứng (đồng bộ hệ) | Hợp Lối | Dùng lại của loại cũ |
|---|---|---|---|---|---|---|
| **Sát Thủ** (Ám) | **Song Đoản Đao** (1 tay ×2) | **gần**, 3 nhát liên hoàn rất nhanh (tầm 60, mỗi nhát 0,12 s) | vèo vèo, ra đòn dồn dập | hai lưỡi trăng lưỡi liềm chàm viền tím nhạt; vệt trăng liềm + sao nhỏ | Nhát Nối Nhát, Bóng Đánh Theo | clip/hitbox của kiếm |
| | **Phi Tiêu Bóng** (1 tay) | **xa**, ném 2 phi tiêu quạt hẹp, tầm 5 ô, nảy 1 lần | né xa mà vẫn đánh, "ném sao" | phi tiêu sao 4 cánh chàm; vệt sao tím, cắm vào quái rồi tan bóng | Bóng Nhân Đôi, Lướt Liên Hoàn | clip ném của súng ánh sáng |
| | **Móng Vuốt Bóng** (2 tay) | **vùng**, vung vòng cung 120°, chậm hơn, mỗi 3 đòn 1 đòn "xé bóng" vùng | nặng, ngầu, như mèo đen | găng vuốt bạc viền chàm; ba vệt cào tím mờ | Màn Đêm Chung, Bóng Đánh Theo | hitbox của búa (vùng) |
| **Người Gọi Thú** (Sinh Vật) | **Còi Thú** (1 tay) | **xa**, sóng còi nhỏ tầm 5; mỗi 3 đòn thú nhỏ lao theo mục tiêu | "tớ thổi còi là thú tới" | còi hổ phách hình sừng; vòng sóng còi + dấu chân | Bầy Sói, Thú Hợp Thể | clip của gậy phép |
| | **Trượng Bạn Thú** (2 tay) | **vùng** nhỏ quanh đầu thú, chỉ trượng là thú nhảy vào, chậm | chỉ đâu thú đánh đó | trượng đầu thú giáp, mắt neon; dấu chân sáng, lông bay | Gấu Gầm Dồn, Chim Đánh Dấu | clip của quyền trượng |
| | **Roi Dây Leo** (1 tay) | **gần-trung**, quất vòng cung 3 ô, trói nhẹ 0,5 s | quất như cao bồi, trói quái vui | roi dây leo xanh lục; dây leo, hoa nhỏ nở | Dây Lan, Bẫy Sinh Bẫy (Xạ thủ cũng dùng được kiểu trói) | mới hoàn toàn |
| **Dược Sĩ** (Độc dược + Y dược) | **Bình Ném** (1 tay) | **xa**, ném vòng cung, nổ bong bóng nhỏ vùng 1 ô | ném bình "bụp", nhìn bong bóng bay | bình tròn (kiểu Độc lime / kiểu Y dược hồng); bong bóng lime / vòng hồng | Độc Lan, Độc Tích, Thuốc Kích Thuốc | mới (đạn cong) |
| | **Vạc Thuốc** (2 tay) | **vùng** quanh mình, khuấy vạc rồi bong bóng nở vùng 2 ô | khuấy vạc như phù thủy vui | vạc to có ống dẫn; bong bóng lime / sương hồng | Vạc Dây Chuyền, Phước Vô Tận | hitbox của búa |
| | **Ống Phun Bong Bóng** (1 tay) | **xa**, phun chùm 5 bong bóng nhỏ liên tục, tầm 4 ô | phun bong bóng như súng nước | ống kính neon; chùm bong bóng, nổ "bụp", 💤 | Độc Tích, Mưa Thuốc | clip của súng ánh sáng |
Ghi chú: 3.4 (bộ trang phục) đặt tên vũ khí theo kiểu hệ (Bình Hồi Sức, Bình Bong Bóng…) là **mẫu hình/màu** của các loại trên; **tên loại chính thức là bảng này**.

### 0B.2 Bộ chiêu kho của 3 nghề mới (theo khung classKit: 2 dòng × 5 mốc 10/20/30/40/50 = 10 chiêu mỗi nghề, chọn 3 ô)
Cột "Dạng theo vũ khí" = chiêu chạy hơi khác theo vũ khí đang cầm (a/b/c như thứ tự vũ khí ở 0B.1), theo mẫu chiêu theo vũ khí (`weaponSkills`). 💧 mana, ⏱ hồi chiêu gốc [tạm]. "Cỗ máy" = Lối (Mục 0.4) mà chiêu thuộc về; chiêu **thuộc cỗ máy** là chiêu chạy trên động cơ đó.
**Sát Thủ** (dòng 🌙 Ám + 💨 Gió)
| Mốc | Dòng | Chiêu · icon | Hiệu ứng | 💧 · ⏱ | Cỗ máy (Lối) | Dạng theo vũ khí |
|---|---|---|---|---|---|---|
| 10 | Ám | Hóa Bóng · 🌙👤 | tàng hình 3 s, quái bỏ mục tiêu | 14 · 8 s | Bóng Đánh Theo | a: để lại 1 bóng · b: bóng ném phi tiêu · c: bóng cào vùng |
| 10 | Gió | Lướt Gió · 💨🗡 | lướt 3 ô, chém đường đi | 14 · 4 s | Lướt Liên Hoàn | a: 2 nhát · b: ném 2 phi tiêu khi lướt · c: vệt vùng |
| 20 | Ám | Nhát Sau Lưng · 🌙🗡 | lướt ra sau quái, ×2,5 | 18 · 6 s | Nhát Nối Nhát | a: nối thêm 1 nhát · b: ném sau lưng · c: xé vùng nhỏ |
| 20 | Gió | Lướt Chẻ Đôi · 💨🗡 | lướt 2 lần liền | 18 · 6 s | Lướt Liên Hoàn | như trên |
| 30 | Ám | Bóng Đánh Theo · 🌙👥 | bóng chạy theo đánh 6 s | 24 · 10 s | Bóng Nhân Đôi | a: bóng 3 nhát · b: bóng ném · c: bóng cào |
| 30 | Gió | Lốc Dao · 💨🌀 | xoay vòng quanh mình, hút nhẹ | 24 · 9 s | Lướt Liên Hoàn | a: nhanh · b: tia ra xa · c: vùng lớn |
| 40 | Ám | Màn Đêm · 🌙⭕ | vùng bóng 5 s, bạn khó bị thấy | 34 · 14 s | Màn Đêm Chung | a/b/c: vùng nhỏ / xa / rộng |
| 40 | Gió | Lướt Liên Hoàn · 💨🔗 | lướt qua tối đa 3 quái liên tiếp | 34 · 14 s | Lướt Liên Hoàn | a: chém · b: ném · c: cào |
| 50 | Ám | Phân Thân Bóng · 🌙✖2 | 2 bóng giả nhử quái 4 s rồi nổ choáng | 44 · 20 s | Bóng Nhân Đôi | a: bóng chém · b: bóng ném · c: bóng cào |
| 50 | Gió | Bão Dao · 💨🌪 | 4 đợt dao gió vùng 3 ô | 44 · 20 s | Lướt Liên Hoàn | a/b/c |
**Người Gọi Thú** (dòng 🐾 Sinh Vật + 🌿 Thực vật)
| Mốc | Dòng | Chiêu · icon | Hiệu ứng | 💧 · ⏱ | Cỗ máy (Lối) | Dạng theo vũ khí |
|---|---|---|---|---|---|---|
| 10 | Sinh Vật | Gọi Sói · 🐺 | sói lao cắn quái gần nhất rồi biến mất (thú chớp) | 16 · 5 s | Bầy Sói | a: sói nhanh · b: sói to · c: sói trói |
| 10 | Thực vật | Roi Dây · 🌿🪢 | trói quái 1 s, vùng nhỏ | 14 · 5 s | Dây Lan | a/b/c |
| 20 | Sinh Vật | Gọi Chim Sáng · 🐦 | chim bay 8 s soi bẫy/quái ẩn, đánh dấu quái | 18 · 8 s | Chim Đánh Dấu | a: chim nhỏ · b: chim lớn · c: chim kéo dây |
| 20 | Thực vật | Dây Trói Lan · 🌿↗ | trói 1 quái, dây lan sang quái kề | 20 · 7 s | Dây Lan | a/b/c |
| 30 | Sinh Vật | Gọi Gấu Giữ Quái · 🐻 | gấu đứng chắn 5 s, kéo quái | 24 · 10 s | Gấu Gầm Dồn | a: gấu nhỏ · b: gấu to · c: gấu trói |
| 30 | Thực vật | Thú Cây Nở · 🌿🐾 | thú cây trồi, trói + hồi nhẹ | 24 · 9 s | Dây Lan | a/b/c |
| 40 | Sinh Vật | Bầy Sói · 🐺🐺 | nhiều sói lao, mỗi sói đẻ sói con | 34 · 14 s | Bầy Sói | a/b/c |
| 40 | Thực vật | Rừng Thú · 🌿🐾 | vùng rừng 5 s, thú cây nhỏ nở khắp nơi | 34 · 14 s | Dây Lan / Bẫy Sinh Bẫy | a/b/c |
| 50 | Sinh Vật | Gọi Thú Lớn · 🐯 | hổ lớn ở lại 8 s đánh cùng | 44 · 20 s | Thú Hợp Thể | a: hổ nhanh · b: hổ to · c: hổ trói |
| 50 | Thực vật | Cây Sinh Mệnh · 🌳 | cây lớn 6 s hồi nhẹ + trói | 44 · 20 s | Dây Lan | a/b/c |
**Dược Sĩ** (dòng 🧪🫧 Độc dược + 🧪❤ Y dược)
| Mốc | Dòng | Chiêu · icon | Hiệu ứng | 💧 · ⏱ | Cỗ máy (Lối) | Dạng theo vũ khí |
|---|---|---|---|---|---|---|
| 10 | Độc | Bong Bóng Ngủ Gật · 🧪🫧 | bong bóng vùng 1 ô: chậm 2 s + 💤 + độc nhẹ | 14 · 4 s | Độc Lan / Độc Tích | a: bình ném vòng cung · b: vạc vùng · c: chùm bong bóng |
| 10 | Y dược | Bình Sức Mạnh · 🧪💪 | ném cho bạn +20% sát thương 6 s (một mình: cho mình) | 14 · 6 s | Phước Vô Tận | a/b/c |
| 20 | Độc | Độc Truyền Nhiễm · 🧪🫧↗ | độc nhảy tối đa 3 quái | 20 · 6 s | Độc Lan | a/b/c |
| 20 | Y dược | Bình Chạy Nhanh · 🧪👟 | bạn +25% tốc độ 5 s | 18 · 6 s | Thuốc Kích Thuốc | a/b/c |
| 30 | Độc | Độc Tích Lớp · 🧪🫧➕ | chồng lớp độc, đủ 3 lớp nổ nhỏ | 24 · 8 s | Độc Tích | a/b/c |
| 30 | Y dược | Bình Giáp · 🧪🛡 | bạn +25% phòng thủ 6 s | 24 · 9 s | Phước Vô Tận | a/b/c |
| 40 | Độc | Vạc Bong Bóng Lớn · 🧪🫧⭕ | vùng 4 ô 6 s, chậm + độc nhẹ | 34 · 14 s | Vạc Dây Chuyền | a: vạc đặt xuống · b: vạc quanh mình · c: phun vùng |
| 40 | Y dược | Phước Vô Tận · 🧪❤♾ | phước chồng lên cả đội, bạn càng nhiều càng mạnh (có trần) | 36 · 14 s | Phước Vô Tận | a/b/c |
| 50 | Độc | Dịch Bùng Phát · 🧪🫧💥 | quái ≥ 5 lớp nổ dây chuyền | 46 · 20 s | Độc Lan / Độc Tích | a/b/c |
| 50 | Y dược | Mưa Thuốc Thần · 🧪🌧 | mưa bình thuốc buff đội 5 s | 46 · 20 s | Thuốc Kích Thuốc | a/b/c |

### 0B.3 Chiêu hệ mới cho NGHỀ CŨ dùng (học chéo)
Mỗi hệ mới có **2 chiêu học chéo** (mốc 30 và 50) để Hộ vệ / Pháp sư / Xạ thủ dùng, ví dụ Pháp sư học chiêu Độc. Mở bằng **nhiệm vụ Thử Luyện của hệ đó** hoặc sách hệ (không mua tiền, không may rủi). Người Gọi Thú 0.9.9 không kèm học chéo; cả 8 chiêu làm ở 1.0.1 (PD-748). Luật [tạm]: **tối đa 1 chiêu học chéo trong 3 ô** (giữ nét riêng của nghề); chiêu học chéo thuộc cỗ máy của Lối **cùng tên** nhưng bản nhẹ; Ben xác nhận schema kho chiêu cho "dòng ngoại".
| Hệ | Mốc | Chiêu · icon | Hiệu ứng (nghề cũ học được) | 💧 · ⏱ | Cỗ máy |
|---|---|---|---|---|---|
| Độc dược | 30 | Bong Bóng Độc · 🧪🫧 | vùng bong bóng chậm + 💤 (Pháp sư/Xạ thủ/Hộ vệ) | 22 · 8 s | Độc Lan |
| Độc dược | 50 | Mưa Độc · 🧪🌧 | 3 đợt bong bóng độc vùng 3 ô | 44 · 20 s | Độc Tích |
| Y dược | 30 | Bình Phước Nhỏ · 🧪❤ | buff nhẹ cho bạn gần hoặc cho mình | 20 · 9 s | Phước Vô Tận |
| Y dược | 50 | Thuốc Cả Đội · 🧪❤♾ | buff sức mạnh + giáp cả đội 5 s | 40 · 20 s | Phước Vô Tận |
| Ám | 30 | Bước Bóng · 🌙💨 | lướt ngắn, 1 s quái không thấy | 18 · 8 s | Bóng Đánh Theo |
| Ám | 50 | Màn Đêm Nhỏ · 🌙⭕ | vùng bóng 4 s cho bạn gần | 38 · 18 s | Màn Đêm Chung |
| Sinh Vật | 30 | Gọi Chim Nhỏ · 🐦 | chim soi bẫy/quái ẩn 6 s | 20 · 8 s | Chim Đánh Dấu |
| Sinh Vật | 50 | Gọi Sói Đôi · 🐺🐺 | 2 sói chớp lao cắn | 40 · 18 s | Bầy Sói |
Tổng bộ chiêu mới: **30 chiêu kho (3 nghề) + 8 chiêu học chéo = 38 chiêu**, **9 vũ khí mới** (+ dạng a/b/c cho 30 chiêu). Hành vi sim: dùng lại `dash`, `slam`, `power_shot`, `slow_zone`, `rain`, `shield`, `root_zone`; **MỚI** (⚑ Ben): tàng hình, bóng giả/nhân bản, trạng thái độc theo thời gian, buff lên bạn, thú chớp / thú ở lại, và 7 động cơ cỗ máy ở Mục 0.

## Tóm tắt 1 trang
| Phần | Đề xuất PO | Đợt (khớp thứ tự của Ben) |
|---|---|---|
| 0 **Điểm đột phá: Lối Chơi Bùng Nổ** | 30 Lối (6 nghề × 5 hướng), mỗi Lối 1 Cỗ Máy (7 loại: Lan, Tích, Chuỗi, Nhân Bản, Phước, Hồi Tiếp, Dồn), 4 tầng, Độ Thuần Thục ⭐, 15 combo, Giáp Cỗ Máy cho boss | 0.9.1 → 1.0 |
| 0B Vũ khí + chiêu mới | 9 vũ khí riêng + 30 chiêu kho 3 nghề + 8 chiêu học chéo hệ mới | 0.9.4–0.9.6 |
| 1 Gameplay vui hơn | 11 ý tưởng xếp hạng; top 3: Nhiệm vụ đội chia vai, Map tuỳ chọn, Phản Ứng Hệ | rải 0.9.x–1.0 |
| 2 Nhiệm vụ nối + co-op | **Tổ đội tối đa 6 bé (PARTY-6-01): tổ 6 ở làng/sảnh trước, ván 4–6 bé ở 1.0**; chuỗi "Lời Nhắn" nối 5 vùng; nhiệm vụ đội "Hội Đom Đóm" chia vai theo hành động; một mình thì tự đổi sang dạng một người | 0.9.0, 0.9.2 |
| 3 Nghề / hệ / tính năng mới | 3 nghề theo Harry: Sát Thủ (Ám), Người Gọi Thú (Sinh Vật), Dược Sĩ (Y dược + Độc dược); 11 hệ, 2 vòng khắc chế; 4 bộ trang phục + vũ khí theo hệ mới; Phản Ứng Hệ | 0.9.4 Sát Thủ, 0.9.5 Dược Sĩ, 0.9.6 Gọi Thú, 1.0 bộ đồ + cân bằng (Ben ước) |
| 4 Chọn tự do | Tách "bé" khỏi "nghề"; đổi nghề miễn phí ở Làng; điểm/chiêu lưu theo nghề | 0.9.3 |
| 5 Trấn Phái | mỗi cây ≈ 16 nút, 4–5 hướng (2–5 điểm/hướng), bé tiêu đúng 8; mở bằng nhiệm vụ riêng cấp 10/20/30/40 | cây 3 nghề cũ 0.9.1 |
| 6 Kết hợp 3 dòng game | 8 ý mượn cơ chế: Môn Phái, vòng Hệ màu, chuỗi NPC, cây nhiều hướng, Đá Ghép Chiêu, Thẻ Map, vai đội, chế độ Giữ Đèn | 0.9.0–1.0 |

## 1. Gameplay thú vị hơn cho bé
### 1.1 Mười một ý tưởng, xếp hạng
Giá trị cho bé 1–5 sao (bé 5–10 tuổi có vui, hiểu không cần đọc không). Công sức S ≤ 3 · M 4–8 · L ≥ 9 agent-ngày (PO ước; số thật theo Ben ở Mục 7). Rủi ro T thấp · V vừa · C cao. Cột Golden = có đụng `src/sim/golden` không.

| # | Ý tưởng | Vì sao vui cho bé | Giá trị | Công sức | Rủi ro | Golden |
|---|---|---|---|---|---|---|
| 1 | **Nhiệm vụ đội chia vai** "Hội Đom Đóm" (Mục 2.3) | mỗi bé một việc, cùng thắng, ai cũng quan trọng | 5 | M | V | Không (cờ `coopQuests`) |
| 2 | **Map tuỳ chọn** (Mục 1.2) | bé tự chọn "rừng của mình", muốn mở hết | 5 | S–M code + vẽ | T | Không (sim 0 dòng) |
| 3 | **Phản Ứng Hệ** (Mục 3.3) | thử chiêu này chạm chiêu kia, ra hiệu ứng bất ngờ | 5 | M–L | V–C | Không (cờ `elements`) |
| 4 | **Phòng Thử Chiêu** ở Làng (bù cho "chọn tự do") | thử mọi chiêu/nghề trên bù nhìn, không thua, không tốn gì | 4 | S | T | Không |
| 5 | **Huy hiệu vai kết trận** (Lá chắn / Mũi tên / Ngôi sao… theo việc đã làm) | ai cũng có huy hiệu, không ai "thua", không xếp hạng | 4 | S | T | Không |
| 6 | **Chế độ Cùng Gia Đình** (bé nhỏ nhận ít sát thương, anh/chị hỗ trợ) | bé 5 tuổi chơi được cùng anh chị 10 tuổi | 4 | S–M | V | Không (cờ) |
| 7 | **Phòng Đố Vui** (không đánh quái: xoay gương, bật đèn theo thứ tự) | bé không thích đánh nhau vẫn có việc vui | 4 | S | T | Không (dùng bước `rotate`/`sequence`/`light`) |
| 8 | **Boss chia vai mọi vùng** (nấp cột + đánh lõi như Gấu Rêu) | trận boss cần phối hợp thật | 4 | L | V | Không (boss có `partyPatterns`) |
| 9 | **Căn Nhà Đom Đóm** (trang trí căn cứ bằng đồ kiếm được; không bán, không mua) | "nhà của mình", khoe với bạn | 4 | M | T | Không |
| 10 | **Pet đi nhặt** (pet tự nhặt vật nhỏ, không lấy vật nhiệm vụ) | thú cưng "làm việc" | 3 | M | V | Không (cờ) |
| 11 | **Truyện tranh mở theo chặng** | phần thưởng để xem, không phải sức mạnh | 3 | L (art) | T | Không |

Không đề xuất (vi phạm luật an toàn trẻ): điểm danh/streak, bảng xếp hạng toàn cầu, đếm ngược giành thưởng, hộp quà may rủi, chat/emote mới (PD-484 bỏ chat), mua bằng tiền thật.

### 1.2 Map tuỳ chọn (dùng lại phương án thiết kế ban đầu; theo `MAP-SKIN-OPTIONS.md` của Heather)
- **Nguồn:** 6 bảng map ban đầu có 18 phương án A/B/C; chỉ A được chốt. Heather rà 27 mẫu (12 phương án B/C chưa dùng + 9 kiểu `StyleExplore`), **13 bộ dùng lại được** (K1..K13), 8 kiểu StyleExplore bị loại (ảnh 3D nghiêng, khác góc nhìn 2D của game).
- **Bộ trang trí = chỉ đổi hình:** cùng lưới 64 px, va chạm, mê cung sinh ra → `src/sim` và golden không đụng. Chỉ vẽ lại khung nền (sàn, tường, trang trí); giữ nguyên khung "tín hiệu chơi" (cửa, chìa, bẫy, công tắc, ô an toàn); tương phản tường/sàn ≥ 3:1; phong cách anh hùng ngầu (viền `#14122B`); hiệu ứng nhấp nháy tắt theo giảm chuyển động.
- **4 bộ làm trước** (Heather): ⚡ Mê Cung Neon (mọi vùng, S–M) · 🤖 Nghĩa Địa Robot (Rừng, M) · 💎 Hang Pha Lê Sáng (Mỏ, M) · 🏕️ Căn Cứ Cây (Làng, M). 9 bộ còn lại (Bến Hồ Đèn, Rừng Rễ Máy, Công Trường Mỏ, Đầm Nấm Sáng, Trạm Bơm Chìm, Tháp Đồng Hồ, Lò Hơi Lửa, Tường Thành Trắng, Đài Nhật Thực) để các đợt sau.
- **PO chốt TẠM 4 câu mở của Heather (ghi PD-509):**
| DQ | Quyết định | Lý do |
|---|---|---|
| 1 Mở bằng cách nào | Gốc + Neon **mở sẵn**; bộ riêng từng vùng mở khi **hạ boss vùng đó**; Căn Cứ Cây (Làng) mở khi hạ boss Rừng. Không tiền, không may rủi. Dùng `unlock.flag` (`boss:<id>`) của `mapSkins.json` (Ben) | cho bé một việc để làm, không ép; khớp luật mở vùng hiện có |
| 2 Chơi chung thấy bộ của ai | **Mỗi bé thấy bộ của mình**, không gửi qua mạng | Ben xác nhận không đổi giao thức; bộ chỉ là hình trên máy mỗi bé |
| 3 Theo vùng hay một bộ chung | **Theo từng vùng**; Neon là bộ duy nhất có ở mọi vùng | đúng thiết kế Heather; bé mê "rừng của mình" |
| 4 Nút chọn đặt ở đâu | **Màn Căn cứ** (cạnh chỗ chọn pet, `src/ui/base.tsx`), không thêm nút HUD, không thêm vào màn Chọn hành trình | màn Chọn hành trình vừa thiết kế gọn (MAP-SELECT-REDESIGN); Harry duyệt mockup Heather |
- Chọn: hàng 6 nút vùng 52 px + tối đa 4 thẻ/vùng 140×120, thẻ đầu luôn "✓ Gốc", bấm là đổi, không cuộn ở 667×375 (khung màn và ma trận trạng thái đã có ở `MAP-SKIN-OPTIONS` §6).
- **Công sức (Ben):** code 3–4 agent-ngày (`mapSkins.json`, cờ `mapskin:<region>:<skin>`, `tileGroupFor`), vẽ 1–2 agent-ngày Designer mỗi skin. Không làm: đổi bố cục mê cung theo lựa chọn (lệch ván chung, đụng sim; nếu muốn thì +4–5 ngày, để sau).

## 2. Nhiệm vụ có kết nối + co-op
### 2.1 Hiện trạng
- 40 nhiệm vụ chính + 30 phụ + 15 hợp đồng (STORY-QUESTS): nối **trong** một vùng (`prereq`), vùng sau mở khi hạ boss vùng trước. Giữa các vùng chưa có sợi nối nhìn thấy được.
- Co-op: LAN + Internet, làng chung, mời tổ, vào giữa ván; vật phẩm nhiệm vụ dùng chung đội (PD-475); `partyScale`; boss có mẫu đòn cho đội. **Chưa có nhiệm vụ nào đòi mỗi bé một việc riêng.**
- Bước nhiệm vụ có sẵn dùng lại: `light`, `visit`, `rotate`, `sequence`, `spawner`, `anchor`, `escort`, `elite`, `defeat`, `pickup`.

### 2.2 Chuỗi nối "Lời Nhắn" xuyên 5 vùng (cơ chế `questChains.json` của Ben, 3–4 agent-ngày)
Mỗi vùng 1 chuỗi 3 bước: **nhận lời nhắn ở vùng trước → mang tới NPC vùng sau → mang vật đáp lại về**. NPC có sẵn: Cô Bông, Bác Mộc, Bác Lâm, Thợ mỏ Đá. Bé thấy 5 vùng là một câu chuyện, NPC "nhớ" bé.
| Chuỗi | Nối | Bước dùng lại | Mở khi |
|---|---|---|---|
| L1 | Làng → Rừng → Làng | `pickup`, `visit` | xong MQ đầu vùng Rừng |
| L2 | Rừng → Mỏ → Rừng | `visit`, `escort` | vào Mỏ |
| L3 | Mỏ → Đầm → Mỏ | `pickup`, `sequence` | vào Đầm |
| L4 | Đầm → Thành Cổ → Đầm | `visit`, `anchor` | vào Thành Cổ |
| L5 | Thành Cổ → Lâu Đài → Làng (đóng chuỗi, thưởng cosmetic) | `rotate`, `visit` | vào Lâu Đài |
Quy tắc: thưởng EXP/vàng cố định đúng bảng cũ + 1 vật cosmetic (không sức mạnh); làm một mình hay cả đội đều được; thoại chờ kịch bản (T.B.D). Chơi chung: host mang danh sách nhiệm vụ, tiến độ ghi cho bé nào có chuỗi đang mở (Ben).

### 2.3 Nhiệm vụ đội "Hội Đom Đóm": mỗi bé một vai (Ben 5–7 agent-ngày, cờ `coopQuests`)
**Vai theo hành động, không theo nghề** (để chọn nghề tự do vẫn chơi được; bước `role` của Ben dùng vai hành động, nghề chỉ là gợi ý icon): Người Giữ Cửa · Người Thắp Đèn · Người Dẫn Đường · Người Canh Gác. Bước mới theo Ben: `together` (N bé cùng giữ/gạt trong cửa sổ ≥ 1,5 s), `handoff` (bé A nhặt, bé B đặt), `role`.
| Vùng | Nhiệm vụ | Vai | Cách chơi | Bước |
|---|---|---|---|---|
| Rừng | Hai Đèn Một Cổng | Giữ Cửa + Thắp Đèn | một bé giữ công tắc cổng, bé kia chạy bật 3 đèn trụ | `together` + `light` |
| Mỏ Pha Lê | Xe Mỏ Hộ Tống | Dẫn Đường + Canh Gác | một bé xoay ghi ray cho xe, bé kia chặn quái quanh xe | `rotate` + `escort` + `role` |
| Đầm Lầy Sương | Cầu Gãy | Thắp Đèn + Canh Gác | một bé bật ba đèn đúng thứ tự, bé kia giữ quái khỏi cổng sinh quái | `sequence` + `spawner` |
| Thành Cổ | Tường Đổi Chỗ | Giữ Cửa + Dẫn Đường | một bé neo giữ tường mở, bé kia mang lõi qua đoạn dài hơn 5 ô | `anchor` + `handoff` |
| Lâu Đài | Gương Nhật Nguyệt | Dẫn Đường + Giữ Cửa + Thắp Đèn | gương xoay, đĩa nhật/nguyệt đổi pha, tia sáng mở cổng | `rotate` + `together` |

**Cách tính khi chơi một mình hoặc thiếu người (theo Ben, thay phương án "bạn Đom Đóm" bản trước vì đỡ thêm thực thể):** lúc dựng màn, bước co-op **tự đổi sang dạng một người** (ví dụ `together` → gạt lần lượt, `handoff` → bé tự nhặt tự đặt, vai gộp lại) nên không bao giờ kẹt. Thưởng EXP/vàng/vật cố định **giống nhau** cho mọi số bé (không phạt chơi một mình). Huy hiệu vai và XP Cấp Tổ Đội (COOP-PARTY-DIRECTION §3, nếu duyệt) chỉ khi có ≥ 2 bé thật. Nhiệm vụ đội là **mục mới riêng** (id mới) → golden n=1 và seed cũ không đổi; host chỉ chọn nhiệm vụ đội khi **mọi** bé có cờ `coop` (giao thức v7); có máy cũ thì chọn nhiệm vụ thường. Không đếm ngược, không thua; rớt mạng giữa bước thì bước hạ về dạng một người sau X giây (Ben). Bé ngã được đỡ như luật hiện có.

### 2.4 Tổ đội 6 bé (PARTY-6-01, Harry 28/12: tổ đội tối đa 6 bé, hiện tối đa 3)
**Hiện trạng (Ben xác nhận số chính xác):** giới hạn 3 nằm ở sim (`src/sim/party.ts`, `world.ts`), `partyScale` (`combat.json` chỉ có khoá "1" "2" "3"), phòng/relay và bảng tổ đội HUD 3 ô.

**PO đề xuất [tạm], làm 2 pha (lý do: 6 bé trong một ván là việc nặng nhất mạng + cân bằng; làng chung và nhiệm vụ đội cho nhiều bé có giá trị ngay mà không đụng cân bằng cũ):**
- **Pha 1 (0.9.2): tổ 6 bé ở làng chung/sảnh + HUD 6 + mời + đổi đồ**; **ván chiến đấu thường (map tự do, cốt truyện) vẫn tối đa 3 bé**: tổ 6 bé vào map theo đường A `lock.party`: ≤ 3 bé vào ván, bé còn lại chờ ⏳ ở làng (PD-538, thay "tự chia 2 nhóm"; "phiên theo map" của PARTY-MAP-PLAN để sau).
- **Pha 2 (1.0.0): "ván đội" cho 4–6 bé** (nhiệm vụ đội 4–6 vai, chế độ Giữ Đèn, boss đội), dùng `partyScale` 4–6 mới.
- **Pha 3 (1.1.0, sau khi đo cân bằng bằng bot): 6 bé ở mọi map.** Harry muốn 6 ở mọi map ngay thì gạch pha 1/2 và gộp, nhưng công sức và rủi ro tăng (Ben ước).
Không thêm câu vào "Cần Harry quyết" (PO tự chốt TẠM, PD-513).

| Phần | Thiết kế cho 6 bé | Việc / ràng buộc |
|---|---|---|
| **HUD đội** (667×375, 932×430) | mình **to hơn** (chân dung 56 px) + 5 bạn nhỏ hơn (chân dung ≥ 44 px) xếp **2 cột × 3 hàng** ở góc trên trái, thanh máu mini dưới chân dung, viền đổi màu khi ngã/cần giúp, chấm chiêu lớn sẵn sàng; không cuộn; HUD che ≤ 20% chiều rộng; icon vai (🛡 💚 ⚔️ 🧪 🐾) nhỏ trên góc chân dung; chạm chân dung = xem thẻ bạn (đã có SOC-5) | Dom ra mockup; ≥ 44 px mọi nút; giảm chuyển động tắt nhấp nháy |
| **Vai đội với 6 bé** | 5 vai bằng icon: 🛡 Giữ Quái · 💚 Hồi/Hỗ trợ (thú cây của Gọi Thú) · ⚔️ Gây Sát Thương · 🧪 Buff (Dược Sĩ) · 🐾 Thú (Gọi Thú); sảnh hiện đội hình bằng icon; gợi ý nhẹ "2 giữ · 1 buff · 3 đánh", **không chặn** vào ván; không bắt đủ vai | thuần UI + gợi ý, không đổi luật |
| **Nhiệm vụ đội 4–6 bé** | "bản đội lớn" của 3 nhiệm vụ (Mỏ, Thành Cổ, Lâu Đài): **4–6 vai** = 4 vai gốc (Giữ Cửa, Thắp Đèn, Dẫn Đường, Canh Gác) + 2 vai thêm (Dọn Quái, Hộ Tống); `together` nhận N tới 6; host chọn bản theo số bé; thiếu người thì bước tự đổi sang dạng ít người hơn (như Mục 2.3); thưởng như nhau | Ben: `together`/`role` với N ≤ 6, rớt mạng một trong 6 thì hạ bước |
| **Làng chung, mời tổ, đổi đồ với 6** | làng chung hiện đủ 6 bé; đội trưởng 👑 mời tối đa 5, sảnh 6 ô icon; **đổi đồ vẫn hai bên** (mỗi bé tối đa 1 giao dịch cùng lúc, nhiều đôi song song được); chạm chọn bạn khi đứng chồng: nút "danh sách bạn" (6 icon) thay cho chạm trúng | khung mời/giao dịch hiện có (PD-480..484) giữ nguyên luật; Ben: số tin relay, ưu tiên băng thông |
| **Cân bằng quái/boss 1–6 bé** | `partyScale` thêm khoá "4" "5" "6" (khoá 1–3 **không sửa** → golden n=1 và ca đội cũ không đổi); mục tiêu như PD-479: thời gian hạ quái đội ≈ một mình ±20%; boss thêm mẫu đòn cho 4–6 (2 lõi / 2 cột), cho tới khi Ben đo xong thì boss thường ≤ 3 | bot đo n = 1..6 mỗi vùng; sim phải chạy 6 hero ở 60 Hz (Ben đo hiệu năng) |
| **Mạng** | host mô phỏng 6 hero; snapshot lớn gấp đôi; LAN dễ, Internet cần đo; phòng 6 khoá phụ huynh/mã 6 số như PD-474 | Ben: băng thông, relay phòng, giao thức v7 + cờ `party6` (máy cũ vẫn tối đa 3) |
| **An toàn trẻ em** | không chat, không dữ liệu cá nhân thêm; số bé không là dữ liệu cá nhân; mã phòng + khoá phụ huynh giữ như hiện nay | — |
Liên quan: Mục 1 ý #1, #6, #8; G7, G8 (Giữ Đèn nâng từ 3 lên 6 bé ở pha 2).

## 3. Ba nghề mới + hệ mới + tính năng mới
**Harry chốt 28/12: NEW-CLASS-01 = SÁT THỦ (hệ Ám) và NGƯỜI GỌI THÚ (hệ Động vật / Sinh vật); NEW-CLASS-02 = DƯỢC SĨ (hệ Y dược + Độc dược); ELEM-GEAR-01 = mỗi hệ mới thêm cùng lúc BỘ TRANG PHỤC + VŨ KHÍ riêng, đồng bộ skin / icon / hiệu ứng / hệ (ART-SYNC-01).** Tổng sau cập nhật: **6 nghề, 11 hệ.** Các phương án cũ (Người Thắp Sáng, Kiếm Sĩ Lướt, hệ Ánh Sáng) đã bỏ.

Hiện có: **Hộ vệ** (đỡ đòn, kiếm/búa + khiên), **Pháp sư** (phép rộng, gậy/quyền trượng), **Xạ thủ** (bắn xa chí mạng, súng/cung/nỏ/pháo). Bảy hệ (nhãn dòng chiêu trong classKit): Kim, Thổ (Hộ vệ) · Lửa, Băng-Nước, Sét (Pháp sư) · Gió, Thực vật (Xạ thủ). Chỗ trống vai trò: **đánh gần nhanh mục tiêu đơn** (Sát Thủ), **đánh cùng bạn thú** (Gọi Thú), **gây độc theo thời gian + buff đội** (Dược Sĩ).

### 3.1 Ba nghề mới và cách làm
Vũ khí: **theo Harry (28/12) mỗi nghề có 3 loại vũ khí RIÊNG (Mục 0B.1)**, tái dùng clip/hitbox của loại cũ khi tiện; phương án "chỉ tái dùng 8 loại cũ" của Ben v1.00 chỉ còn là đường lùi nếu thêm loại mới quá đắt (thêm loại mới phải nới `HeroWeapon` và bật sau cờ `cls2`). Mỗi nghề theo khung classKit: 2 dòng hệ × 5 mốc (10/20/30/40/50) = 10 chiêu kho, chọn 3 chiêu tự do, nội tại riêng (Người Gọi Thú không có nội tại ở 0.9.9, PD-740). **Không sửa số 3 nghề cũ** (golden).

| | **Sát Thủ** | **Người Gọi Thú** | **Dược Sĩ** |
|---|---|---|---|
| Vai trong đội | ⚔️ sát thương mục tiêu đơn, mở đường: tàng hình, lướt sau lưng, đòn hiểm; bóng giả nhử quái | ⚔️/🛡/💚 theo thú: sói đánh, gấu giữ quái, thú cây trói; đội "có thêm bạn" | 🧪 **vừa gây độc theo thời gian, vừa buff cho đội**: ném bình độc làm quái chậm/ngủ gật, ném bình thuốc cho bạn mạnh/nhanh/chắc hơn |
| Vũ khí (hình riêng trên loại sim) | Đoản Đao Bóng (1 tay, loại kiếm), Song Đao Dài (2 tay, loại búa) | Còi Thú (1 tay, loại gậy), Trượng Thú (2 tay, loại quyền trượng) | Bình Thuốc (1 tay, loại gậy), Vạc Thuốc Lớn (2 tay, loại quyền trượng); kiểu Y dược và kiểu Độc dược |
| Hệ | **Ám** (chính) + Gió (lướt) | **Sinh Vật** (chính) + Thực vật (thú cây) | **Y dược** + **Độc dược** (2 dòng chính) |
| Cảm giác cho bé 5–10 tuổi | "ninja bóng đêm" ngầu, biến thành bóng, xuất hiện sau lưng; **không máu me**: quái "ngất" rồi tan thành đom đóm | "tớ có bạn thú": gọi thú, thú nhảy vào đánh, bé thích đổi thú; thú dễ thương nhưng vẫn ngầu (giáp, mắt neon) | "bác sĩ phù thủy vui": ném bình bong bóng xanh làm quái **ngủ gật 💤 / chậm** (không đau, không máu), ném bình thuốc cho bạn thì bạn sáng lên 💪/👟/🛡 |
| Tên hiển thị thân thiện | giữ "**Sát Thủ**" (Harry); phụ đề "Ninja Bóng Đêm" (🌙🗡); chiêu "Hóa Bóng", "Nhát Sau Lưng"; HUD không có chữ "giết" | "**Người Gọi Thú**"; phụ đề "Bạn Của Thú" (🐾) | "**Dược Sĩ**"; phụ đề "Thầy Thuốc Bong Bóng" (🧪); chiêu gọi "Bong Bóng Ngủ Gật" |
| Khả thi (Ben ước) | **T–V**: dùng lại `dash`, `slam`, `power_shot`; tàng hình là hành vi MỚI nhỏ | **C**: thú là **thực thể mới** trong sim và mạng; Ben ước lại | **V**: độc = chậm + sát thương theo thời gian (dùng lại `slow_zone`/`rain` nhiều đợt, thêm trạng thái "độc" nếu cần); buff cho bạn = hành vi MỚI (đồng bộ mạng); Ben ước |

**Dược Sĩ chi tiết:** độc dược thể hiện **vui, không đáng sợ**: bình ném ra **bong bóng xanh lime**, quái dính bong bóng thì **chậm và ngủ gật 💤**, sát thương theo thời gian hiện bằng bong bóng nổ "bụp" (không đổi màu da, không máu, không mặt đau); quái bị hạ tan thành đom đóm như mọi quái. Y dược: **bình thuốc ném cho bạn** (vòng cung bay tới bạn), tăng 💪 sức mạnh / 👟 tốc độ / 🛡 giáp vài giây; bạn thấy icon buff trên đầu + vòng sáng hồng. **Chơi một mình: buff áp lên chính bé** (bình rơi dưới chân). Không có hồi máu tức thì mạnh để Dược Sĩ không thành "y tá cố định"; nghề tự gây độc đủ đánh một mình.

**Cách làm Gọi Thú theo 2 pha (Ben soát):** pha 1 "**thú chớp**": thú lao ra đánh một lần rồi biến mất, như một chiêu có hình thú (dùng lại `power_shot`/`rain`/`slow_zone`, không có con thú tự đi hay có máu; gấu, chim, hổ, cây của chiêu vẫn ở lại đủ số giây ở 0B.2, PD-746; cách làm kỹ thuật Ben chốt); pha 2 "**thú ở lại**" 5–8 s (thực thể thật, tối đa 1–2 con, host mô phỏng, đồng bộ qua snapshot). Đổi thú bằng cách chọn 3 chiêu trong 3 ô (PD-745: cây Trấn Phái là 16 nút của `TRAN-PHAI-ASCENDANCY.md` v1.07, không phải mỗi hướng một bạn thú).
**Việc Ben ước lại:** (1) thực thể thú + `netSnapshot` + máy cũ (`cls2`); (2) hành vi tàng hình, bóng giả; (3) trạng thái độc và buff cho bạn (đồng bộ mạng, máy cũ); (4) công sức 3 nghề (Ben v1.00 ước 16–20 cho cặp cũ).
Rủi ro cho bé: thú che tầm nhìn (giới hạn kích thước, mờ khi bé chạm), tàng hình làm bé "mất mình" (viền bóng mờ + icon 🌙), buff nhiều icon (tối đa 3 icon trên đầu).

### 3.2 Hệ và vòng khắc chế (ART-SYNC-01: màu · icon · kiểu hiệu ứng đồng bộ)
Hệ hiện chỉ là nhãn. Cờ `elements` (Ben) thêm hệ số sát thương và `element?` cho chiêu/quái; tắt thì không đọc, không gọi RNG.
**4 hệ mới theo Harry: Ám, Sinh Vật (Động vật), Y dược, Độc dược.** Bỏ Ánh Sáng (không còn nghề chữa). Tổng **11 hệ**.
| Hệ | Màu chủ đạo | Icon | Họ hình | Kiểu hiệu ứng | Thuộc tính điển hình |
|---|---|---|---|---|---|
| Ám (mới) | chàm đen `#1B1F3B` + viền tím nhạt `#B9A7FF`, sao nhỏ (**không** dùng vết nứt tím phát sáng: dấu của phản diện Bóng Tối) | 🌙 | bóng mờ, trăng lưỡi liềm, khói chàm | mờ dần, đom đóm tím, "vút" nhẹ; tắt nhấp nháy khi giảm chuyển động | tàng hình, đòn hiểm, nhử |
| Sinh Vật (mới) | hổ phách `#FFC857` + kem | 🐾 | dấu chân, lông, hình thú | dấu chân sáng, lông bay, tiếng thú nhỏ | gọi thú, đánh cùng, giữ quái |
| Y dược (mới) | hồng đào `#FF8FA3` + trắng | 🧪❤ | bình thuốc tròn, vòng sáng, trái tim nhỏ | vòng sáng hồng quanh bạn, hạt tim nổi lên, "ting" nhẹ | buff: sức mạnh / tốc độ / giáp |
| Độc dược (mới) | xanh lime `#8CE02F` + xám than | 🧪🫧 | bong bóng, bình, khói tròn (**không** lá, không giọt nhỏ: khác Thực vật và Băng-Nước) | bong bóng bay rồi nổ "bụp", 💤 trên quái | chậm, ngủ gật, sát thương theo thời gian |
| Lửa · Thổ · Kim · Băng-Nước · Thực vật · Gió · Sét | theo bảng hiện có / Mục 5.5 | 🔥 ⛰️ ⚔️ 💧 🌿 💨 ⚡ | — | — | — |
**Vòng khắc chế (PO đề xuất, Ben quyết số)**, hai vòng nhỏ để bé dễ nhớ ("đánh khác màu viền quái"):
- **Vòng chính 5 hệ** (đã có sẵn đủ): Lửa → Thổ → Kim → Băng-Nước → Thực vật → Lửa (mỗi hệ "mạnh với" hệ kế).
- **Vòng phụ 5 hệ:** Gió → Độc dược → Sinh Vật → Ám → Sét → Gió. Lý do dễ hiểu: gió thổi tan bong bóng độc; bong bóng làm thú ngủ gật; thú đánh hơi ra bóng; bóng nuốt tia sét; sét xé gió. **Độc dược đứng giữa Gió và Sinh Vật** vì nó gây độc theo thời gian lên sinh vật.
- **Y dược đứng NGOÀI vòng** (hệ buff, không gây sát thương nên không "mạnh/yếu"): mọi chiêu hệ nào của bạn có buff Y dược đều được thêm hiệu lực; Y dược "ăn khớp" với tất cả (Phản Ứng Hệ: Y dược + hệ bất kỳ = buff kéo dài thêm).
- Chiêu "mạnh với" hệ quái thì sáng viền + dấu ▲; "yếu với" thì mờ + dấu ▽ (không chữ, không số). Mặc định hệ số [tạm] ×1,25 / ×0,8; quái không có hệ ×1.
Hệ chia sẻ: Gió (Xạ thủ + Sát Thủ), Thực vật (Xạ thủ + Gọi Thú) dùng chung với chiêu khác theo nghề. Y dược và Độc dược chỉ Dược Sĩ có ở đợt này.

### 3.3 Tính năng mới: 4 phương án
| Mã | Tính năng | Bé thấy gì | Một mình | Rủi ro |
|---|---|---|---|---|
| F1 | **Phản Ứng Hệ** | hai chiêu khác hệ chạm cùng quái trong 3 giây thì có hiệu ứng riêng (Lửa+Băng = hơi nước hoa mắt; Gió+Lửa = cuộn lửa; Sét+Nước = giật lan; Ám+Sinh Vật = thú hóa bóng chạy nhanh; Gió+Độc dược = bong bóng bay xa; Y dược + hệ bất kỳ = buff kéo dài) | dùng được: tự nối hai chiêu của mình | V–C: khoá cờ `elements`; icon phản ứng rõ cho bé chưa đọc |
| F2 | Bạn Đồng Hành Trợ Chiến (pet đánh) | pet ra chiêu nhỏ | có | C: thực thể, mạng, cân bằng |
| F3 | Tháp Thử Luyện (nhiều tầng, không đếm giờ, không streak) | leo tầng khi sẵn sàng | có | V: dễ thành "cày" |
| F4 | Căn Nhà Đom Đóm (trang trí) | nhà riêng | có | T |
**PO đề xuất F1**: nối "nhiều hệ" với "chơi cùng nhau" (hai bé khác hệ phối hợp ra phản ứng, thay "Chiêu phối hợp" ở COOP-PARTY-DIRECTION §3) mà không thêm nút. F4 đã là ý #9. F2 (pet đánh) nay trùng một phần với nghề Gọi Thú; chỉ làm khi Gọi Thú pha 2 xong.

### 3.4 Trang phục + vũ khí theo hệ (ELEM-GEAR-01)
Mỗi hệ mới có **1 bộ trang phục đủ món theo ô hiện có + vũ khí riêng**, đồng bộ màu · icon · hình · hiệu ứng với hệ (ART-SYNC-01). Ô hiện có (`slots.json`, SET-TIER-COLOR v1.01): mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn, nhẫn 2, áo choàng = 10 ô đồ mặc + vũ khí tay chính (+ tay phụ/khiên) → bộ **đủ 12 món**.
| Bộ (tên tạm) | Hệ · nghề | Ý tưởng hình | Màu chủ đạo | Vũ khí riêng (loại sim) | Hiệu ứng khi đánh (chỉ hình) |
|---|---|---|---|---|---|
| **Bóng Đêm Sao** | Ám · Sát Thủ | mũ trùm viền neon tím nhạt có tai nhọn nhỏ, áo choàng khói chàm điểm sao, bao tay móng bạc | chàm đen + tím nhạt | Đoản Đao Bóng (1 tay, kiếm) lưỡi trăng lưỡi liềm · Song Đao Dài (2 tay, búa) | vệt trăng liềm chàm + sao tím |
| **Bạn Thú Giáp** | Sinh Vật · Gọi Thú | mũ giáp tai thú, áo choàng có đuôi, bao tay vuốt, giày dấu chân | hổ phách + kem | Còi Thú (1 tay) · Trượng Bạn Thú đầu thú (2 tay) · Roi Dây Leo (1 tay) (3 loại theo 0B.1, PD-744) | dấu chân sáng, lông bay |
| **Thầy Thuốc Đom Đóm** | Y dược · Dược Sĩ | mũ tròn có dấu trái tim nhỏ, áo giáp trắng kiểu áo choàng bác sĩ robot, đai gắn bình thuốc | hồng đào + trắng | Bình Hồi Sức (1 tay, gậy) · Hộp Thuốc Thần (2 tay, quyền trượng) | bình bay vòng cung hồng, hạt tim nhỏ |
| **Pháp Chế Bong Bóng** | Độc dược · Dược Sĩ | kính bảo hộ neon lime, áo giáp xám than có ống dẫn, đai bình bong bóng | xanh lime + xám than | Bình Bong Bóng (1 tay, gậy) · Vạc Bong Bóng (2 tay, quyền trượng) | bong bóng lime bay, nổ "bụp", 💤 |
- **Chỗ trong hệ thống bộ đồ theo màu (`SET-TIER-COLOR`):** màu của bộ = độ hiếm cố định (xanh / tím / cam). 4 bộ hệ mới đề xuất **màu TÍM (Hiếm)**, cùng nhóm 3 bộ nghề hiện có (Vệ Binh Bình Minh, Lữ Khách Gió, Tinh Tú); dùng **bảng mốc tím 2/4/6/8/10/12 × hệ số 1,2** có sẵn, **không thêm hiệu ứng số mới**. **Không lẫn "màu độ hiếm" với "màu hệ":** khung và viền món theo màu độ hiếm (tím), phần thân đồ + hiệu ứng theo màu hệ; thẻ món hiện thêm 1 chấm icon hệ (🌙 🐾 🧪❤ 🧪🫧).
- Nguồn rơi có thể có: mảnh bộ từ nhiệm vụ Thử Luyện Trấn Phái của nghề (Mục 5.2), boss và tinh anh theo bảng rơi đồ (PD-478), xưởng chế; không hộp may rủi, không mua bằng tiền thật. Bản cam của các bộ hệ mới là việc đợt sau (chưa đề xuất).
- Vũ khí riêng của hệ chỉ **đổi hình + hiệu ứng đánh**, số theo bảng vũ khí hiện có (không đổi cân bằng, không thêm loại sim). Mỗi bộ cần **bảng phong cách** (màu, họ hình, hiệu ứng, âm) do Designer duyệt TRƯỚC khi Dev gắn; QC đối chiếu "icon = hình món = hiệu ứng đánh = hệ" từng bộ (ca ART-SYNC).
- Công sức: **4 bộ × 12 món = 48 món + 8 vũ khí** là phần vẽ nặng nhất của 1.0. Đường rẻ: dùng khung búp bê có sẵn, đổi màu + vẽ riêng 2–3 chi tiết/món (mũ, áo choàng, vũ khí), dùng chung hạt/hiệu ứng theo hệ; Dom/Heather ước phần vẽ, Ben ước phần dữ liệu `sets.json`/`items.json`/`setTiers.json` (sau cờ, golden không đổi).

## 4. Chọn nhân vật + nghề tự do
### 4.1 Hiện trạng (đọc code, khớp Ben §2.4)
Nhân vật lưu `{tên, classId, giới tính}` (`character.ts`). Bơ / Sữa / Kem chỉ là **tên gợi ý mặc định** theo nghề, không khoá cứng. Giáp, màu, bộ đồ theo nghề. Chiêu/sách bậc/Ấn đã theo nghề; đồ bộ nghề dành cho nghề đó.

### 4.2 Thiết kế
- Tách hai lựa chọn khi tạo (và đổi ở Làng): **Bé** (Bơ / Sữa / Kem × nam/nữ: tên, mặt, tóc) và **Nghề** (3 nghề cũ + 2 mới). Hình: **D1-a của Ben** — thân theo nghề, đầu/bảng màu theo bé (vẽ ít). Save lưu bằng cờ `look:<heroId>` (vắng thì suy từ `classId` + giới tính như hiện nay → **save cũ không cần migrate**).
- Điểm/chiêu **lưu theo nghề** (`kitslot:` có sẵn; `tal:<classId>:…` của Trấn Phái): đổi nghề qua lại không mất. Dùng chung toàn bé: cấp, EXP, vàng, nhiệm vụ, kho đồ, sưu tập. "Tủ đồ nghề": đổi nghề thì mặc lại bộ cũ của nghề đó.
- Thoại truyện giữ nguyên; người nói theo "Bé", không theo nghề. Ben cảnh báo giả định "một bé một nghề" rải khắp repo (232 dòng `classId` ngoài test): quà mốc bộ nghề, nhiệm vụ theo nghề, thành tựu cần quét và test.

### 4.3 Chuyển từ save hiện tại
| Dữ liệu | Cách chuyển | Mất gì |
|---|---|---|
| `classId`, giới tính, tên | giữ nguyên (không đổi `SAVE_VERSION`); `look` suy từ nghề + giới tính | không |
| Chiêu/loadout/sách/Ấn hiện tại | thuộc nghề hiện tại; nghề khác bắt đầu trống (kho mở theo cấp, bậc sách 1) | không |
| Đồ đang mặc | thuộc bộ nghề hiện tại; đổi nghề thì món không hợp tự về balo | không |
| Cấp, vàng, kho, nhiệm vụ, sưu tập | giữ chung | không |
Nghề **mới** ghi `saveVersion 3` theo từng nhân vật; app cũ báo "hãy cập nhật game" riêng cho nhân vật đó, không đụng bé khác (Ben §2.3).

### 4.4 Đổi nghề tốn gì
Đề xuất [tạm]: **miễn phí, không giới hạn, không cooldown**; chỉ ở Làng/sảnh (Bệ Đổi Nghề), không đổi trong ván hay phòng chơi chung đã bắt đầu. Lý do: trẻ hay muốn thử, không nên phạt hay ép tiêu vàng, không đếm ngược gây áp lực. Đi kèm **Phòng Thử Chiêu** (ý #4) để bé xem trước. Lưu ý: nghề mới ở cấp cao vẫn phải làm nhiệm vụ Trấn Phái của nghề đó (không có đường tắt, nhưng ngắn); tẩy điểm miễn phí ở Làng.

### 4.5 Ảnh hưởng chơi chung
- Nghề **khoá trong ván**; sảnh hiện icon nghề từng bé. Không cấm 3 bé cùng nghề, không ép đội hình; gợi ý nhẹ bằng icon ("chưa có người chữa"), không chặn.
- `partyScale` theo **số người** nên không đổi; vai nhiệm vụ đội theo hành động (Mục 2.3).
- Đổi nghề chỉ ở làng nên không có tin mạng mới; `hello` gửi lại hồ sơ khi vào phòng. `HeroProfile.lk` (ngoại hình) là trường tùy chọn, máy cũ thấy hình theo nghề; **không** thêm vào `InfoCard` (`.strict()`) khi chưa có cờ.
- classKit trong ván chung đang tạm giữ đường cũ (CLASS-PARTY-A, 27/12): cần Ben chốt PA-B trước khi nghề mới vào ván chung (0.9.4). Nghề mới cần `cls2` trong `hello.f` (giao thức v7); máy cũ vẫn vào phòng nhưng không chơi nghề mới.

## 5. Chiêu Trấn Phái
> **Cập nhật v0.04 (BREAK-01):** khung điểm của Trấn Phái giữ ở đây, nhưng **cấu trúc hướng đã đổi thành Lối Chơi 4 tầng có Cỗ Máy (Mục 0)**. Các bảng 5.3–5.5 (1 chiêu lớn + nút nhỏ mỗi hướng, tên hướng cũ, giá trọn 2–5) đọc như **bản nháp trước**; tên hướng và tầng chính thức ở Mục 0.4. Designer + Dev viết lại bảng tầng đầy đủ ở v1.00.
### 5.1 Quan hệ với hệ chiêu đang có (không trùng)
| Tầng | Là gì | Mở bằng | Trấn Phái khác ở đâu |
|---|---|---|---|
| classKit (0.7.0) | 35 chiêu kho theo nghề × dòng hệ, mốc 10/20/30/40/50; chọn 3 tự do | cấp | Trấn Phái **không nằm trong 35 chiêu kho**, là lớp riêng |
| Chiêu theo vũ khí (0.8.x) | 22 "dạng 2" của chiêu gốc, mở bằng sách biến thể | sách | Trấn Phái **không chịu biến thể vũ khí** |
| Sách bậc / Ấn | ±10%/bậc, Ấn gắn chiêu | sách/Ấn | Trấn Phái có bậc riêng qua nút nhỏ, không dùng sách |
| **Trấn Phái (mới)** | cây ≈ 16 nút / 4–5 hướng, mỗi hướng phong cách riêng, tác động lên **cả đội** | **nhiệm vụ riêng + cấp 10/20/30/40** | — |
Nguyên tắc: chiêu kho = "đồ nghề mình dùng"; Trấn Phái = "tuyệt kỹ làm đội mạnh lên". Mỗi chiêu lớn có cột "khác kho" (cây mẫu). Một mình: chiêu có "bản một mình" áp lên chính bé.

### 5.2 Luật chung (Harry 28/12 + đề xuất PO [tạm], khớp mô hình `talents.json` của Ben)
- **"8 điểm" là tổng điểm bé TIÊU, không phải số nút.** Mỗi cây có khoảng **16 nút chia 4–5 HƯỚNG**; bé tự chọn nút nào cũng được miễn tổng ≤ 8 điểm. Tổng giá cả cây (≈ 18) lớn hơn 8 nên bé **phải chọn hướng**, và có nhiều cách build khác nhau.
- **Giá:** nút lớn (chiêu) 1 hoặc 3 điểm; nút nhỏ 1 điểm. **Mỗi hướng trọn vẹn tốn 2, 3, 4 hoặc 5 điểm** (tính cả nút nhỏ); bé có thể mua dở dang một hướng (nút nhỏ chỉ mua được khi đã có nút lớn của hướng đó).
- **Ngân sách 8 điểm cố định** (khớp Ben v1.01), không chia theo mốc: bé dồn điểm tuỳ ý vào các hướng **đã mở**. Cấp 10/20/30/40 chỉ quyết **hướng nào mở** (cấp mở của nút lớn); nút lớn 1 hoặc 3 điểm, nút nhỏ 1, hướng trọn 2–5.
- **Mở bằng nhiệm vụ riêng** "Thử Luyện Trấn Phái" mỗi mốc: cấp 10 **Thử Gan** (hạ tinh anh) · cấp 20 **Thử Trí** (đố xoay/thứ tự + đánh) · cấp 30 **Thử Đội** (bước co-op; một mình tự đổi sang dạng một người) · cấp 40 **Thử Lòng** (phòng boss nhỏ). 3–6 phút, bước có sẵn (data thuần), thoại chờ người viết truyện (T.B.D). Xong mốc nào thì mở các hướng của mốc đó (`unlockReady`, `pendingRitual` có sẵn).
- **Phong cách riêng mỗi hướng (Harry):** mỗi hướng có cách chơi + hình + hiệu ứng riêng, ghi trong cột "phong cách: icon · hình · hiệu ứng · hệ".
- **Luật ĐỒNG BỘ icon – hình – hiệu ứng – hệ – thuộc tính (Harry):** mô tả, icon, hình chiêu và hiệu ứng của một nút phải **cùng một hệ và cùng một thuộc tính** (nút "chậm" thì icon, hiệu ứng và chữ đều nói "chậm" bằng màu/hình của hệ đó). Tránh lỗi đang có: 3 chiêu Sữa hiện hiệu ứng búa sấm trong khi icon/mô tả là đá (H-26). Cách giữ: mỗi hướng có 1 **bảng phong cách** (màu chủ đạo, họ hình, hiệu ứng, âm) do Designer duyệt TRƯỚC khi Dev gắn; QC có ca đối chiếu "icon = mô tả = hiệu ứng" cho từng nút (chụp 3 thứ cạnh nhau, 667×375).
- Chiêu lớn dùng **chung 3 ô chiêu** (Q2), hồi 25–45 s [tạm], mana cao; tab "Trấn Phái ⭐" trong Balo → Sách. Chiêu lớn **chỉ dùng hành vi sim có sẵn** (khuyên của Ben); nút nhỏ là chỉ số/tham số có **trần** trong `characterStats`, đo bằng bot.
- Tẩy điểm miễn phí ở Làng; lưu cờ `tal:<classId>:<nodeId>`; cờ `TALENT_LIVE`, golden không đổi. Cây hệ: đợt đầu là **nhánh hệ** trong cây nghề (Ben); cây hệ riêng ở đợt cuối (Q1).
- Cần Ben (v1.01 đã khớp ngân sách 8 cố định): `talents.json` hiện cho `cost` 1..2; luật mới cần nút lớn giá 3 và "hướng" (nhóm nút), tổng chi tiêu ≤ 8: mở rộng schema.

### 5.3 Cây mẫu đầy đủ: Hộ vệ (Sữa), cây NGHỀ "Thủ Hộ Đội" · 16 nút · 5 hướng
Hệ của Hộ vệ: **Kim** (bạc, viền cyan `#2DE2FF`) và **Thổ** (nâu vàng, cam). Mỗi hướng bám đúng một hệ.
```
 CÂY THỦ HỘ ĐỘI (16 nút, cả cây 18 điểm, bé tiêu 8)        ◆ nút lớn   ○ nút nhỏ (số = điểm)
 ┌ A Khiên Vững [Kim · cấp 10 · trọn 2đ]   ◆A1 Tiếng Hô (1) ─ ○A2 Hô vang (1)
 ├ B Cứu Hộ    [Kim · cấp 20 · trọn 3đ]   ◆B1 Lao Cứu Bạn (1) ┬ ○B2 Đỡ dậy nhanh (1)
 │                                                            └ ○B3 Lao đẩy quái (1)
 ├ E Mũi Giáo  [Kim · cấp 20 · trọn 4đ]   ◆E1 Giáo Kim Xuyên (1) ┬ ○E2 Xa hơn (1)
 │                                                               ├ ○E3 Choáng 1 s (1)
 │                                                               └ ○E4 Hồi chiêu nhanh (1)
 ├ C Đồng Lòng [Thổ · cấp 30 · trọn 4đ]   ◆C1 Đồng Lòng (1) ┬ ○C2 Chia 40% (1)
 │                                                          ├ ○C3 Dư thì hồi (1)
 │                                                          └ ○C4 Khiên đá nảy (1)
 └ D Núi Trấn  [Thổ · cấp 40 · trọn 5đ]   ◆D1 Núi Trấn (3) ┬ ○D2 Vùng 5 ô (1)
                                                            └ ○D3 Quái chậm hẳn (1)
```
| Nút | Giá | Hiệu lực [tạm] | Hành vi sim | Khác chiêu kho gần nhất |
|---|---|---|---|---|
| A1 Tiếng Hô Hộ Vệ | 1 | quái trong 4 ô chậm 1 s, Hộ vệ khiên 30% 4 s | `slow_zone` + `shield` | Khiên Sao chỉ che mình |
| A2 Hô vang | 1 | +2 s thời gian | tham số | — |
| B1 Lao Cứu Bạn | 1 | lao tới bạn ngã gần nhất ≤ 8 ô, đỡ dậy tức thì | `dash` + đỡ dậy có sẵn | Lao Kim chỉ gây sát thương |
| B2 / B3 | 1 / 1 | hồi cho bạn được đỡ / lao đẩy quái trên đường | tham số | — |
| E1 Giáo Kim Xuyên | 1 | đâm xuyên hàng quái ×3,2 🗡 | `power_shot` xuyên có sẵn | Chém Kim chém vùng; đây đâm hàng thẳng |
| E2 / E3 / E4 | 1 / 1 / 1 | tầm +30% / choáng 1 s / hồi chiêu −15% | tham số | — |
| C1 Đồng Lòng | 1 | bạn gần nhận −30% sát thương, Hộ vệ gánh 6 s (chia thật là hành vi mới: Ben quyết; nếu không thì chỉ giảm sát thương) | `shield` phủ vùng | Khiên Neo che theo hướng |
| C2 / C3 / C4 | 1 / 1 / 1 | chia 40% / dư thì hồi máu Hộ vệ / khiên đá nảy sang bạn | tham số | — |
| D1 Núi Trấn | **3** | vùng 4 ô 6 s: bạn trong vùng −40% sát thương, quái chậm | `slow_zone` + `shield` | Núi Chắn (kho cấp 50) chỉ che mình |
| D2 / D3 | 1 / 1 | vùng 5 ô / quái trong vùng chậm hẳn | tham số | — |
Một mình: mỗi chiêu lớn có "bản một mình" áp lên chính bé (giảm sát thương, tự hồi), dùng được, không bắt buộc.

**Phong cách từng hướng (icon · hình · hiệu ứng · hệ); Designer chốt bảng cuối:**
| Hướng | Hệ | Icon | Hình chiêu | Hiệu ứng | Thuộc tính khớp |
|---|---|---|---|---|---|
| A Khiên Vững | Kim | 🛡 khiên lục giác viền cyan | vòm khiên bạc quanh Hộ vệ | vòng sáng cyan lan ra, tia kim loại; âm "keng" | chậm + chắn |
| B Cứu Hộ | Kim | 🏃🛡 mũi tên bạc chỉ về bạn | vệt lao bạc nối tới bạn ngã | sao sáng bạc nở trên bạn khi dậy | chạy + cứu |
| E Mũi Giáo | Kim | ⚔️ mũi giáo bạc thẳng | giáo kim xuyên một hàng | vệt bạc dài, tia lửa trắng; không dùng hiệu ứng búa/sấm | đâm xuyên |
| C Đồng Lòng | Thổ | ⛰️🔗 đá nối dây nâu | sợi dây đá nối Hộ vệ với bạn | hạt bụi đá vàng chảy về Hộ vệ khi gánh | chia sát thương |
| D Núi Trấn | Thổ | ⛰️🏔️ núi đá nâu vàng | núi đá nhỏ trồi lên giữa vùng | đất rung nhẹ, bụi nâu, vòng cam; tắt rung khi giảm chuyển động | vùng chắn + chậm |

**Ví dụ 3 build đúng 8 điểm (cấp 40):**
| Build | Chọn | Điểm | Cảm giác chơi |
|---|---|---|---|
| 1 "Hộ Đội Núi" | D trọn (D1 3 + D2 + D3 = 5) + B trọn (3) | 8 | đứng giữa đội như núi, đỡ bạn ngã nhanh |
| 2 "Tường Thành Giáo" | C trọn (4) + E trọn (4) | 8 | gánh sát thương cho đội rồi đâm xuyên hàng quái |
| 3 "Đa Năng" | A trọn (2) + B trọn (3) + E1 + E2 + E3 (3) | 8 | kéo quái, cứu bạn, đâm xuyên, chạy khắp trận |
Ở cấp 20 mới mở A, B, E nên chỉ build được trong 3 hướng đó (ví dụ A 2 + B 3 + E1–E3 3 = 8); lên cấp 30/40 thì tẩy và mua lại miễn phí ở Làng.

### 5.4 Cây mẫu rút gọn: hệ Lửa (cây HỆ, dùng được cho mọi nghề có chiêu Lửa) · 4 hướng
| Hướng | Cấp · trọn | Nút lớn (giá) + nút nhỏ | Icon · hình · hiệu ứng · hệ |
|---|---|---|---|
| A Đốt Dấu | 10 · 2đ | Dấu Lửa (1): quái bị đánh dấu 6 s chịu +15% từ cả đội · nhỏ: lâu hơn (1) | 🔥🎯 · dấu lửa tròn trên quái · lửa cam nhỏ cháy trên dấu · Lửa |
| B Dây Cháy | 20 · 3đ | Dây Cháy (1): nối 2 quái, đốt lan · nhỏ: thêm 1 quái (1), cháy lâu (1) | 🔥🔗 · sợi lửa nối 2 quái · lửa chạy dọc dây · Lửa |
| C Lò Lửa Đội | 30 · 4đ | Lò Lửa (1): vũ khí cả đội thêm lửa nhẹ 8 s · nhỏ: rộng (1), hồi mana nhẹ (1), cháy mạnh (1) | 🔥⚔️ · vũ khí bốc lửa · viền lửa trên mọi vũ khí đội · Lửa |
| D Phượng Hoàng | 40 · 5đ | Phượng Hoàng (3): đỡ dậy 1 bạn ngã + vòng lửa đẩy quái · nhỏ: hồi nhiều (1), vòng rộng (1) | 🔥🐦 · phượng lửa bay quanh · lông lửa rơi, vòng cam; giảm chuyển động thì bỏ lông rơi · Lửa |
Nối với Phản Ứng Hệ (F1): chiêu Lửa chạm hệ khác bật phản ứng (Ben thiết kế sim). Build mẫu 8 điểm: D (5) + B (3), hoặc A (2) + C (4) + B1 + 1 nút nhỏ (2).

### 5.5 Các cây còn lại (tên tạm; mỗi hướng ghi hệ · cấp · giá trọn; khoảng 16 nút mỗi cây, viết đủ nút khi Q1 chốt)
**Cây NGHỀ (2 cây cũ còn lại: Pháp sư, Xạ thủ)**
| Cây | Hướng (hệ · cấp · giá trọn) |
|---|---|
| Pháp sư: Nhà Phép Đội | Hạt Mana (Sét · 10 · 2đ) · Vòng Phép Chung (Lửa · 20 · 3đ) · Tiếp Sức Hồi Chiêu (Băng-Nước · 30 · 4đ) · Mưa Phép Đội (Lửa · 40 · 5đ) · Lưới Sét Đội (Sét · 20 · 4đ) |
| Xạ thủ: Thợ Săn Đội | Dấu Săn (Thực vật · 10 · 2đ) · Đạn Dẫn Đường (Gió · 20 · 3đ) · Nhìn Xa (Gió · 30 · 4đ) · Phát Bắn Hạ Gục (Thực vật · 40 · 5đ) · Bẫy Dây Đội (Thực vật · 20 · 4đ) |
**Cây HỆ (10 còn lại): Băng-Nước, Sét, Gió, Thực vật, Kim, Thổ, Ám, Sinh Vật, Y dược, Độc dược.** Mỗi cây 4 hướng theo mốc 10/20/30/40, giá trọn 2/3/4/5 như mẫu Lửa; phong cách đồng bộ theo hệ: Băng-Nước xanh lơ + tinh thể/giọt nước, Sét vàng tím + tia giật, Gió trắng xanh + vòng xoáy lá, Thực vật lục + dây leo, Kim bạc cyan, Thổ nâu vàng, Ám chàm đen + sao, Sinh Vật hổ phách + dấu chân, Y dược hồng đào + vòng sáng, Độc dược lime + bong bóng. Bảng hướng đầy đủ do Designer + Dev lập sau khi Q1 chốt.
**Ba nghề mới (theo NEW-CLASS-01/02; giá trọn hướng 2/3/4/4/5, ≈ 16–17 nút mỗi cây; nút đầy đủ viết khi Q1 chốt).** Cột "phong cách": icon · hình · hiệu ứng, đồng bộ theo hệ (ART-SYNC-01).

**Cây NGHỀ Sát Thủ "Bóng Đêm Đội"**
| Hướng | Hệ · cấp · trọn | Nút lớn (giá) + nút nhỏ | Phong cách (icon · hình · hiệu ứng) | Bản một mình |
|---|---|---|---|---|
| A Bước Bóng | Ám · 10 · 2đ | **Hóa Bóng** (1): tàng hình 3 s, quái bỏ mục tiêu · nhỏ: +1 s (1) | 🌙👤 · Sát Thủ thành bóng mờ viền sao · khói chàm + đom đóm tím | né quái, đi vòng |
| B Nhát Sau Lưng | Ám · 20 · 3đ | **Nhát Sau Lưng** (1): lướt ra sau quái, ×2,5 nếu từ phía sau · nhỏ: choáng 1 s (1), hồi chiêu −15% khi hạ quái (1) | 🌙🗡 · vệt đen cong sau quái · tia sao tím, quái "ngất" tan thành đom đóm | như đội |
| C Màn Đêm | Ám · 30 · 4đ | **Màn Đêm** (1): vùng bóng 5 s, bạn trong vùng khó bị quái thấy · nhỏ: rộng (1), bạn chạy nhanh +10% (1), quái trong vùng chậm (1) | 🌙⭕ · vòng bóng chàm trên đất · sương chàm + sao; không che đường đi/bẫy | tự ẩn |
| D Lướt Gió | Gió · 20 · 4đ | **Lướt Liên Hoàn** (1): lướt qua tối đa 3 quái liên tiếp · nhỏ: +1 quái (1), để lại vệt chậm (1), hồi mana (1) | 💨🗡 · vệt trắng xanh thẳng · lốc nhỏ, lá bay | như đội |
| E Phân Thân Bóng | Ám · 40 · 5đ | **Phân Thân Bóng** (3): 2 bóng giả nhử quái 4 s rồi nổ choáng nhẹ · nhỏ: lâu hơn (1), nổ choáng 1,5 s (1) | 🌙👥 · hai bóng mờ giống bé · khói chàm, nổ sao tím | bóng nhử quái |
Build mẫu 8 điểm: **"Bóng Thoắt Ẩn"** A (2) + B (3) + D1 + D2 + D3 (3) · **"Mở Đường Cho Đội"** C (4) + B (3) + A1 (1) · **"Hoàng Hôn"** E (5) + A (2) + B1 (1).

> Bảng 5 hướng dưới đây **hết dùng** (PD-745): cây Người Gọi Thú là 16 nút theo `TRAN-PHAI-ASCENDANCY.md` v1.07. Giữ lại để tra lịch sử.

**Cây NGHỀ Người Gọi Thú "Bầy Bạn Thú"** (mỗi hướng = một bạn thú; pha 1 thú chớp, pha 2 thú ở lại)
| Hướng | Hệ · cấp · trọn | Nút lớn (giá) + nút nhỏ | Phong cách (icon · hình · hiệu ứng) | Bản một mình |
|---|---|---|---|---|
| A Bạn Sói | Sinh Vật · 10 · 2đ | **Gọi Sói** (1): sói lao cắn quái gần nhất · nhỏ: cắn 2 lần (1) | 🐺🐾 · sói giáp bạc mắt neon · dấu chân sáng, lông bay | sói đánh cùng |
| B Bạn Chim | Sinh Vật · 20 · 3đ | **Gọi Chim Sáng** (1): chim bay quanh 8 s, hiện bẫy/quái ẩn · nhỏ: bay xa (1), đánh dấu quái cho đội (1) | 🐦🐾 · chim nhỏ cánh sáng · vệt lông vàng | soi đường |
| C Bạn Gấu | Sinh Vật · 30 · 4đ | **Gọi Gấu Giữ Quái** (1): gấu đứng chắn 5 s, kéo quái · nhỏ: lâu hơn (1), gầm choáng (1), hồi bạn gần nhẹ (1) | 🐻🐾 · gấu giáp hổ phách · bụi dấu chân, vòng vàng | gấu che bé |
| D Bạn Cây | Thực vật · 20 · 4đ | **Thú Cây Nở** (1): thú cây trồi, trói quái 3 s · nhỏ: trói thêm 1 quái (1), hồi nhẹ cho bạn (1), nở hoa (1) | 🌿🐾 · thú cây xanh lục · dây leo, hoa nhỏ nở | trói quái |
| E Thú Lớn | Sinh Vật · 40 · 5đ | **Gọi Thú Lớn** (3): hổ giáp ở lại 8 s đánh cùng · nhỏ: lâu hơn (1), gầm làm quái sợ chậm (1) | 🐯🐾 · hổ lớn giáp neon · vệt dấu chân lớn, lông sáng | thú lớn đánh cùng |
Build mẫu 8 điểm: **"Đội Hình Sói Chim"** A (2) + B (3) + D1 + D2 + D3 (3) · **"Gấu Thủ Hộ"** C (4) + D (4) · **"Thú Lớn Một Mình"** E (5) + A (2) + B1 (1).

**Cây NGHỀ Dược Sĩ "Thuốc Đội"** (2 dòng hệ: Độc dược + Y dược; chơi một mình thì buff áp lên chính bé)
| Hướng | Hệ · cấp · trọn | Nút lớn (giá) + nút nhỏ | Phong cách (icon · hình · hiệu ứng) | Bản một mình |
|---|---|---|---|---|
| A Bong Bóng Ngủ Gật | Độc dược · 10 · 2đ | **Bong Bóng Ngủ Gật** (1): ném bình, quái trong bong bóng chậm 2 s + 💤 + độc nhẹ theo thời gian · nhỏ: lâu hơn (1) | 🧪🫧 · bình ném vòng cung, bong bóng lime · nổ "bụp", 💤 trên quái | như đội |
| B Thuốc Sức Mạnh | Y dược · 20 · 3đ | **Bình Sức Mạnh** (1): ném cho bạn +20% sát thương 6 s · nhỏ: thêm 1 bạn (1), lâu hơn (1) | 🧪💪 · bình hồng bay tới bạn · vòng hồng + 💪 trên bạn | buff chính mình |
| C Thuốc Giáp | Y dược · 30 · 4đ | **Bình Giáp** (1): bạn +25% phòng thủ 6 s · nhỏ: rộng (1), hồi nhẹ (1), giáp nảy sang bạn kề (1) | 🧪🛡 · bình hồng nhạt · khiên hồng mờ quanh bạn | giáp cho mình |
| D Thuốc Chạy Nhanh | Y dược · 20 · 4đ | **Bình Chạy Nhanh** (1): bạn +25% tốc độ 5 s · nhỏ: lâu hơn (1), để vệt sáng (1), hồi mana (1) | 🧪👟 · bình hồng + giày nhỏ · vệt hồng sau chân | chạy nhanh |
| E Vạc Bong Bóng Lớn | Độc dược · 40 · 5đ | **Vạc Bong Bóng Lớn** (3): vùng 4 ô 6 s, quái chậm + độc nhẹ · nhỏ: lâu hơn (1), bong bóng nổ lan sang quái kề (1) | 🧪🫧 · vạc lime to giữa vùng · bong bóng bay lên, nổ "bụp", 💤 | vùng tự bảo vệ |
Build mẫu 8 điểm: **"Thầy Thuốc Đội"** B (3) + C (4) + A1 (1) · **"Pháp Chế Độc"** E (5) + A (2) + D1 (1) · **"Chạy Đua Cùng Bạn"** D (4) + B (3) + A1 (1).

**17 cây (6 nghề + 11 hệ) × 4 mốc = 68 nhiệm vụ Thử Luyện** (nghề trước: 24 nhiệm vụ); dùng 4 mẫu (Gan/Trí/Đội/Lòng) đổi bối cảnh nên phần lớn là dữ liệu; **thoại cần người viết truyện** (52 đoạn, hoặc 4 đoạn mẫu dùng chung: chờ Harry chỉ định).

## 6. Kết hợp cách chơi của 3 dòng game (chỉ mượn cơ chế)
Hướng Harry 28/12: kết hợp **cách chơi** của dòng game võ hiệp nhập vai (Võ Lâm Truyền Kỳ), game cây kỹ năng + đá ghép chiêu (Path of Exile) và game đồng đội đẩy đường (Dota). **Chỉ mượn cơ chế; không dùng tên, nhân vật, hình, map, âm thanh của 3 game đó; mọi tên và hình tự sáng tác.** Mục tiêu: bé dễ hiểu, sinh động, không nhàm, không quá khó.

**Luật trẻ em áp cho cả mục này (Harry):** mỗi màn ≤ 3 lựa chọn · icon trước chữ · luôn có nút **"Gợi ý"** (chọn sẵn một phương án hợp lý) · đổi lựa chọn miễn phí ở Làng · không bắt bé đọc chỉ số (hiện icon + thanh, không bảng số) · độ khó do bé chọn qua **thẻ map** · thua thì nhẹ nhàng (không mất đồ, không phạt, thử lại ngay).

| # | Ý | Mượn cơ chế gì | Phiên bản cho bé | Ví dụ 1 lượt chơi | Đợt |
|---|---|---|---|---|---|
| G1 | **Nghề = Môn Phái** | nghề là một "môn phái" có phong cách, sư môn, nhiệm vụ nhập môn (VLTK) | mỗi nghề có 1 "Sư Phụ" là NPC làng (tên + hình tự đặt, thoại chờ người viết truyện), 1 huy hiệu môn phái; đổi môn phái miễn phí ở Làng (Mục 4) | bé Sữa chọn Hộ vệ, gặp Sư Phụ Hộ vệ, nhận huy hiệu 🛡, bắt đầu nhiệm vụ Thử Gan | 0.9.1 + 0.9.3 |
| G2 | **Vòng Hệ tương sinh tương khắc bằng màu** | ngũ hành sinh-khắc (VLTK) | 2 vòng icon màu (Mục 3.2): vòng chính Lửa 🔥 → Thổ ⛰️ → Kim ⚔️ → Băng-Nước 💧 → Thực vật 🌿 → Lửa; vòng phụ Gió 💨 → Sinh Vật 🐾 → Ám 🌙 → Sét ⚡ → Gió; quái có viền màu hệ, bé chỉ cần "đánh khác màu viền", chiêu sáng ▲ khi mạnh (không đọc số) | quái viền xanh lục (Thực vật): bé chọn chiêu Lửa (viền cam) thì chiêu sáng ▲, quái bay lùi | 0.9.4 (cờ `elements`, bảng khắc chế của Ben); nối với Phản Ứng Hệ F1 |
| G3 | **Nhiệm vụ chuỗi NPC + mở trấn phái bằng nhiệm vụ** | chuỗi NPC nối nhau; nhiệm vụ nhập môn (VLTK) | chuỗi "Lời Nhắn" (Mục 2.2) và "Thử Luyện Trấn Phái" (5.2) | NPC Làng nhờ đưa thư lên Rừng, thư dẫn tới Sư Phụ, Sư Phụ mở Thử Gan | 0.9.0, 0.9.1 |
| G4 | **Cây nhiều hướng, bé tự xây** | cây kỹ năng nhiều nút nhiều hướng, tổng điểm có hạn (PoE) | luật TRAN-PHAI-01 (Mục 5): 16 nút, 4–5 hướng, tiêu 8 điểm, nút "Gợi ý" chọn sẵn 1 build theo vai (đỡ / chữa / đánh), tẩy miễn phí | bé bấm "Gợi ý" → cây tự sáng 8 điểm của build "Hộ Đội Núi"; bé đổi 1 nút nhỏ | 0.9.1 |
| G5 | **Đá Ghép Chiêu** | gắn viên đá vào chiêu để đổi cách chiêu chạy (PoE) | **mỗi chiêu có 1 ô đá**, mỗi viên đá = 1 biến tấu nhìn thấy rõ: Đá Đôi (tách 2 tia), Đá Lửa (thêm cháy), Đá Nảy (nảy sang quái kề), Đá Rộng (vùng lớn hơn); **màu đá theo hệ** (đá Lửa cam…); đá nhặt từ nhiệm vụ/boss (không hộp may rủi, không mua); gắn/đổi miễn phí ở Làng; mỗi chiêu ≤ 3 đá để chọn; "Gợi ý" gắn đá hợp chiêu | chiêu Cầu Lửa gắn Đá Đôi → bắn ra 2 cầu lửa; bé đổi sang Đá Nảy thử, thích cái nào giữ | 0.9.5 hoặc 1.0 (cần Ben: tái dùng `weaponSkills`/`params`, nút nhỏ có trần). **Không trùng:** khác "chiêu theo vũ khí" (đổi theo vũ khí, mở bằng sách) và nút nhỏ Trấn Phái (đổi chỉ số của chiêu lớn): đá đổi **cách chiêu chạy**, gắn cho bất kỳ chiêu kho |
| G6 | **Thẻ Map biến tấu** | thẻ đặt lên map đổi luật/thưởng, bé tự chọn độ khó (PoE) | **Thẻ Map** icon: 🧌 Quái To (quái lớn hơn, thưởng +), ✨ Nhiều Đom Đóm (nhiều đom đóm nhặt, vui), 🌑 Trời Tối (tầm nhìn ngắn, thưởng +), 🍀 Dễ Dãi (quái yếu, thưởng thường); chọn ≤ 3 thẻ, đi cùng **skin map** (Mục 1.2); không đếm ngược, thua nhẹ nhàng | bé vào Rừng, chọn thẻ 🌑 + 🍀, vào map skin Neon tối, nhặt thêm đom đóm | 0.9.0 skin + 0.9.2 (thẻ dùng tham số mê cung tự do có sẵn; Ben xác nhận có sau cờ, không đụng golden) |
| G7 | **Vai đội rõ + chiêu cuối theo cấp** | vai đội giữ quái / hồi máu / gây sát thương; chiêu cuối mở cấp 6/11/16 (Dota) | 3 vai bằng **icon**: 🛡 Giữ Quái · 💚 Hồi Máu · ⚔️ Gây Sát Thương (gợi ý theo nghề, không ép; vai nhiệm vụ đội theo hành động ở 2.3 nay thêm nhãn vai chiến đấu); chiêu lớn Trấn Phái là "chiêu cuối" mở ở cấp 10/20/30/40 | 3 bé vào ván: một chọn 🛡, một 💚, một ⚔️; sảnh hiện 3 icon đủ vai thì sáng ✔ | 0.9.2, 0.9.4 (vai 💚 do Gọi Thú hướng Bạn Cây + Pháp sư đảm nhận; không còn nghề chữa riêng) |
| G8 | **Chế độ đội "Giữ Đèn"** | đội chống đợt quái đẩy dọc đường tới một mục tiêu (Dota), **không PvP** | ván 5–8 phút cho 3 bé (1–3; nâng tới 6 bé ở pha 2 của Mục 2.4): giữ Đèn Trụ giữa map, quái tới theo 3–4 đợt, cuối là boss nhỏ; Đèn có thanh sáng, quái đánh Đèn thì tối dần; thua thì "đèn tắt, thử lại" ngay, không mất đồ; thưởng cosmetic + EXP cố định; một mình có thêm đèn phụ tự giữ | 3 bé giữ Đèn trụ Rừng: Sữa 🛡 đứng cổng, Kem ⚔️ bắn đợt 2, Bơ 💚…; đợt 3 boss nhỏ, Đèn sáng ⇒ thắng 6 phút | 1.0 (mê cung đặc biệt dùng `spawner`, `light`, `elite` có sẵn; Ben xác nhận) |

Nối với các mục đã có: G1 ↔ Mục 4 (đổi nghề); G2 ↔ Mục 3.2–3.3 (hệ, Phản Ứng Hệ); G3 ↔ Mục 2; G4 ↔ Mục 5; G5 ↔ chiêu theo vũ khí + Mục 5.1; G6 ↔ Mục 1.2 (skin); G7 ↔ Mục 2.3 + 3.1; G8 ↔ ý #8 Boss chia vai + Mục 2.3. Không đề xuất mượn: PvP, xếp hạng, mua bán vật phẩm bằng tiền thật, đóng góp/độ may mắn của đá (đá rơi cố định, không ngẫu nhiên có hại).

## 7. Lộ trình phát hành
Hiện tại **0.8.1** (28/12). **Theo thứ tự và agent-ngày của Ben** (46–60 tổng, 0 mục đụng golden), PO thêm việc Designer/QC và các ý nhỏ. Mọi luật mới nằm sau cờ.
| Đợt | Nội dung | Cờ / giao thức | Agent-ngày (Ben) | Designer | QC |
|---|---|---|---|---|---|
| **0.9.0** | Map tuỳ chọn (Neon trước, rồi Nghĩa Địa Robot, Hang Pha Lê Sáng, Căn Cứ Cây) + chuỗi Lời Nhắn L1–L5 | `MAP_SKIN_LIVE` (app), không đổi giao thức | 6–8 (+1–2 vẽ/skin) | vẽ 4 bộ (Heather), màn chọn ở Căn cứ | TC skin không đổi luật; 667×375 ngày/đêm; chuỗi nối |
| **0.9.1** | **Lối Chơi Bùng Nổ (Mục 0), phạm vi thu theo Ben (PD-497):** khung 4 tầng + Độ Thuần Thục + động cơ **LAN + TÍCH** + **1 Lối mỗi nghề cũ (3 Lối: Khiên Dày Lên, Sét Nhảy, Dấu Chồng; mỗi Lối = 6 điểm)**; Trấn Phái 3 nghề cũ + nhiệm vụ Thử Luyện chơi một người; tầng bị động, chiêu lớn chủ động; T4 khoá riêng (`talents.t4Live=false`) chờ Giáp Cỗ Máy (PD-499, PD-500 đã sửa bởi PD-516) | `TALENT_LIVE` (app, BẬT khi phát hành, PD-516) | **20–25 (Ben)** | icon chiêu lớn của 3 Lối, màn cây ngang | TC 14 US (US-091), mở theo cấp + nhiệm vụ, bản một mình, trần chỉ số |
| **0.9.2a** | **Lối (PD-517, PD-518):** động cơ **CHUỖI** (US-091-5), **3 Lối thứ 2** (Giáo Xuyên Nảy, Phép Kích Phép, Hạ Một Nổ Nhiều), đổi Lối, màn Gợi Ý Lối (US-091-14). **Cùng đợt trả nợ 0.9.1 (PD-522..525):** khuôn Khiên cấp 10, `starAt` riêng từng Lối (⭐1 8–12 phút, ⭐4 32–48 phút), tầng to + sáng dần (BUG-J2), cỗ máy không đánh boss là chủ ý tới 0.9.7. **Ưu tiên: starAt → khuôn Khiên → CHUỖI + Lối 2 → đổi Lối → Gợi Ý → BUG-J2** | `TALENT_LIVE` (đã bật từ 0.9.1, PD-516; **Lối 2 lên cùng tag 0.9.2, không cờ tắt**, PD-537), **không đổi `PROTOCOL_VERSION`** (PD-540) | **9,25–13,5 (Ben, EST-092)** | icon chiêu lớn 3 Lối thứ 2, 5 mức tầng (scale/alpha) | TC vòng lặp chéo CHUỖI, bench 21+ ô, bảng phút ⭐ từng Lối |
| **0.9.2b** | **Đội (PD-517, PD-521, PD-536, PD-538), làm sau 0.9.2a:** tổ 6 bé ở làng/sảnh + HUD 6 + mời + đổi đồ (Mục 2.4 pha 1). **Vào map theo đường A `lock.party`: ≤ 3 bé vào ván, bé còn lại chờ ⏳ ở làng (PD-538, thay "tự chia 2 nhóm").** Ván chiến đấu vẫn ≤ 3 bé. **Đã cắt sang 0.9.3 (luật cắt PD-517, PD-536): nhiệm vụ đội Hội Đom Đóm (Rừng + Mỏ) + Huy hiệu vai** | `party6`, v7 (`p6`) | **7–9,25 (Ben, EST-092)** | HUD 6, icon chờ ⏳ | TC 6 máy ở làng, đổi đồ song song, vào map chờ ⏳ |
| **0.9.3** | Chọn nhân vật + đổi nghề tự do, Bệ Đổi Nghề, Tủ đồ nghề, **Phòng Thử Chiêu** **+ dời từ 0.9.2b (PD-536): nhiệm vụ đội Hội Đom Đóm (khung `together` / `role`, Rừng "Hai Đèn Một Cổng", Mỏ "Xe Mỏ Hộ Tống"), Huy hiệu vai, Thử Đội co-op (US-092-7, 8, 9, 10, 18; cờ `coopQuests`, `coop`)** | `HERO_PICK_LIVE` | 7–9 (+ ~2 Phòng Thử Chiêu) | đầu/bảng màu 3 bé, màn Bé/Nghề, Phòng Thử | TC save cũ → mới, đổi nghề qua lại, ván chung khoá nghề |
| **0.9.4** | **Sát Thủ** (rẻ nhất) + hệ Ám + bộ Bóng Đêm Sao + cây Trấn Phái Sát Thủ + 2 vòng khắc chế (cờ `elements`) | `elements`, `cls2`, v7 | Ben ước (cặp cũ 16–20) | atlas Sát Thủ + bộ đồ Ám, VFX, icon | TC nghề × mọi map, cân bằng ±12%, ART-SYNC |
| **0.9.5** | **Dược Sĩ** + hệ Y dược + Độc dược + 2 bộ đồ (Thầy Thuốc Đom Đóm, Pháp Chế Bong Bóng) + cây Trấn Phái Dược Sĩ; Phản Ứng Hệ (nếu duyệt) | cờ trạng thái độc + buff bạn, `cls2` | Ben ước (buff + độc là hành vi mới) | atlas Dược Sĩ + 2 bộ đồ, bong bóng/buff | TC độc/buff 1–3 bé, buff một mình, ART-SYNC |
| **0.9.6** | **Người Gọi Thú** pha 1 (thú chớp) + hệ Sinh Vật + bộ Bạn Thú Giáp + cây Trấn Phái Gọi Thú | `cls2` | Ben ước lại (nặng nhất) | atlas Gọi Thú + bộ đồ, hình thú | TC thú chớp, 3 bé |
| **1.0.0** | Gọi Thú pha 2 (nếu Ben duyệt); **ván đội 4–6 bé** (`partyScale` 4–6, nhiệm vụ đội 4–6 vai, Giữ Đèn 6); cân bằng 6 nghề × 11 hệ × đội; nhiệm vụ đội Đầm/Thành Cổ/Lâu Đài; bật mặc định cờ app; cây hệ riêng nếu Q1 (b) | — | 3–4 (+ nhiệm vụ đội) | skin còn lại | e2e đủ bộ, golden 0 khác biệt |
| G1–G8 (Mục 6) | G1,G3,G4 theo 0.9.0–0.9.1; G6 skin 0.9.0 + thẻ 0.9.2; G7 0.9.2/0.9.4; G2 0.9.4; G5 0.9.5–1.0; G8 1.0 | cờ riêng, công sức Ben chưa ước | cần Ben ước ở v1.00 | thẻ map, đá, Đèn Trụ | TC từng ý |
| Sau 1.0 | N3 Cơ Thủ + H2 Cơ Khí, Boss chia vai mọi vùng, Căn Nhà Đom Đóm, Chế độ Cùng Gia Đình, skin còn lại | — | — | — | — |
Vì sao thứ tự này (PO đồng ý với Ben): 0.9.0 chỉ đụng lớp vẽ/domain, ra sản phẩm nhìn thấy ngay; Trấn Phái trước đổi nghề để điểm lưu theo nghề từ đầu; co-op đụng sim nhưng nhỏ và có cờ; 2 nghề + hệ nặng nhất, phụ thuộc vẽ nên để sau khi khung (cây, chọn nhân vật) ổn. Khác bản nháp trước của PO: "chọn tự do" lùi từ đầu xuống 0.9.3 vì cần cây lưu theo nghề trước.

### 7.1 Lộ trình hiện hành từ 2026-12-31 (thay cột «Đợt» của bảng trên; PD-747..764, 788, rà ở `PLAN-GAP-10.md`)
| Bản | Gồm (số `[#n]` = mục của `PLAN-GAP-10.md`) |
|---|---|
| 0.9.8 | bản đồ to [#33] + cẩm nang [#32], màn chào [#34], T4 / Giáp [#35], bốn phần giao diện từ hai nhánh cũ [KT-2], danh sách cờ mạng thứ hai [KT-1], bảo vệ bản lưu [BL] |
| 0.9.9 | Người Gọi Thú [#18] + 3 vũ khí [#38]; làm sớm phần lõi đổi nghề và Tủ đồ, khoá sau cờ (bé chưa thấy) |
| 1.0.0 | đổi nghề [#11], Tủ đồ nghề [#12], Phòng Thử Chiêu [#13]; mở Sát Thủ [#14], Dược Sĩ [#16] (Gọi Thú mở cùng); bật hệ [#15]; «Hai Đèn» [#7]; bật cờ [#24]; cân bằng 6 nghề, đội 1–3 [#22] |
| 1.0.1 | Chọn chế độ [#55a], Phòng Đố Vui [#66]; Xe Mỏ [#8], Huy hiệu vai [#9], Thử Đội co-op + DR-17 [#10]; Phản Ứng Hệ [#17]; học chéo [#37]; nền ván đội 4–6 [#20], tổ 6 ở làng [#6]; mời thay chỗ bé đã rời [K-910] |
| 1.0.2 | Giữ Cổng [#55b], Giữ Đèn [#21]; nhiệm vụ đội Đầm / Thành Cổ / Lâu Đài [#23]; vai đội ở sảnh [#30]; nhiệm vụ 4–6 vai + cân bằng 4–6 [#67] |
| 1.0.3 | Pet đi nhặt [#55c], Truyện tranh [#55d]; DR-06 [#57], 07 [#58], 09 [#59], 10 [#60], 11 [#61], 12 [#62], 13 [#63] · sau bản này mới deploy |
| 1.1 (sau 1.03) | thú pha 2 [#19], Môn Phái [#26], Thẻ Map [#29], Lối 3 nghề mới [#36], DR-14 [#64], 15 [#65], Bản Đồ Kho Báu, Đom Đóm Vàng |
| 1.2 (sau 1.03) | Đá Ghép [#28], Cưỡi Thú, Lễ Hội đèn lồng, Chụp Ảnh Tổ |
| 1.3 (sau 1.03) | Bé Hoá Boss, Thời Tiết Đổi Trận, Mê Cung Tự Xây |
| 1.4 (sau 1.03) | hàng «Sau 1.0» [#31]: Cơ Thủ + Cơ Khí, Boss chia vai, Căn Nhà Đom Đóm, Cùng Gia Đình |

## 8. Kiểm tra luật an toàn trẻ em
| Luật | Đạt? | Chỗ áp dụng |
|---|---|---|
| Không chat chữ / không emote mới | ✔ | không đề xuất chat; Phản Ứng Hệ và huy hiệu chỉ là hiệu ứng, icon |
| Không dữ liệu cá nhân | ✔ | tên bé như hiện tại; bộ map và ngoại hình lưu cục bộ, không gửi qua mạng |
| Không hộp quà may rủi (trừ gacha COS-05) | ✔ | mọi mở khoá bằng chơi: hạ boss, nhiệm vụ, cấp |
| Không ép nạp tiền | ✔ | đổi nghề miễn phí, bộ map không bán |
| Không streak/điểm danh, không xếp hạng toàn cầu, không đếm ngược gây áp lực | ✔ | huy hiệu vai không xếp hạng; cửa sổ `together` ≥ 1,5 s là độ trễ mạng chứ không phải đồng hồ ép bé |
| Icon trước chữ, nút ≥ 44 px, không cuộn dọc ở 667×375 | cần Designer/QC kiểm | bắt buộc ở mọi màn mới (cây, Bệ Đổi Nghề, chọn map, kết nhiệm vụ đội) |
| n=1 giữ golden | ✔ có điều kiện | cờ tắt mặc định, không sửa số 3 nghề cũ; lệnh kiểm `npx vitest run src/sim/golden` + `git diff --stat src/sim/golden` = 0 mỗi thẻ |
| Thoại truyện nguyên văn | ✔ | quest mới chỉ ghi khung; thoại chờ người viết truyện |

## 9. Đối chiếu với phương án kỹ thuật của Ben (việc nhờ soát)
Đã khớp: skin map chỉ đổi hình, mỗi máy tự vẽ; 8 điểm = 2/mốc; lưu theo nghề qua cờ `tal:<classId>`; nghề mới `saveVersion 3` + `cls2`; chọn nhân vật D1-a; thứ tự đợt; vũ khí tái dùng loại có sẵn; một mình tự đổi dạng một người.
Còn nhờ Ben soát ở v1.00:
1. Schema `talents.json`: thêm "hướng" (nhóm nút), nút lớn giá 3, tổng chi tiêu ≤ 8; chiêu Đồng Lòng (chia sát thương) làm bằng hành vi có sẵn được không?
2. PA-B (classKit trong ván chung) làm được trước 0.9.4 không? Có cần trước 0.9.2 không (nhiệm vụ đội chỉ dùng vai hành động nên không bắt buộc)?
3. Phản Ứng Hệ trên cờ `elements`: khoá RNG ra sao để cờ tắt giữ bit cũ; có làm bảng khắc chế vòng không?
4. Một hệ dùng chung nhiều nghề (Gió ở Xạ thủ và Sát Thủ, Thực vật ở Xạ thủ và Gọi Thú, với chiêu khác nhau): schema `classKit.json` mở rộng được không?
5. Mục 6: Đá Ghép Chiêu (tái dùng `params`/`weaponSkills`?), Thẻ Map (tham số mê cung tự do sau cờ), vòng Hệ (bảng khắc chế), chế độ Giữ Đèn (`spawner`+`light`+`elite`) có khả thi và công sức thật?
6. Trần chỉ số nút nhỏ Trấn Phái trong `characterStats`; "Phòng Thử Chiêu" và "Chế độ Cùng Gia Đình" thêm bao nhiêu agent-ngày (đang là mốc PO).

## Giả định tạm của PO (ghi `Docs/product/PO-DECISIONS.md` PD-504..PD-515, TẠM)
PD-504 Trấn Phái theo luật Harry: 8 điểm là tổng TIÊU, cây ≈ 16 nút / 4–5 hướng giá 2–5 điểm, phong cách riêng đồng bộ icon-hình-hiệu ứng-hệ, cây nghề trước · PD-505 chiêu lớn dùng chung 3 ô · PD-506 nghề mới Sát Thủ (Ám) + Người Gọi Thú (Sinh Vật) + Dược Sĩ (Y dược + Độc dược) theo Harry NEW-CLASS-01/02 (CHỐT, Harry), Gọi Thú làm 2 pha, thứ tự Sát Thủ → Dược Sĩ → Gọi Thú · PD-507 hệ = nguyên tố, hệ mới Ám + Sinh Vật + Y dược + Độc dược (bỏ Ánh Sáng), 2 vòng khắc chế (Y dược ngoài vòng), mỗi hệ 1 bộ đồ Tím + vũ khí riêng (ELEM-GEAR-01), tính năng Phản Ứng Hệ · PD-508 Bé tách nghề, đổi nghề miễn phí ở Làng, D1-a · PD-509 bộ map: 4 bộ đầu, mở bằng chơi, mỗi bé thấy bộ của mình, chọn theo vùng ở Căn cứ · PD-510 nhiệm vụ đội theo vai hành động, một mình tự đổi dạng một người · PD-514 Lối Chơi Bùng Nổ (BREAK-01): 30 Lối / 7 động cơ, tầng T0–T4 (T4 giá 3, mở sớm cấp 35 nếu ⭐4), trọn một Lối = 6/8 điểm, Độ Thuần Thục chỉ tăng không mất, Giáp Cỗ Máy cho boss, `engineLive` · PD-515 vũ khí riêng 9 loại + 38 chiêu mới (Mục 0B), tối đa 1 chiêu học chéo trong 3 ô · PD-513 tổ 6 bé (PARTY-6-01) 3 pha: tổ 6 ở làng/sảnh → ván đội 4–6 → 6 mọi map; `partyScale` 4–6 là khoá mới, không sửa 1–3 · PD-512 mượn cơ chế 3 dòng game (Mục 6), không dùng tên/hình của họ, luật ≤ 3 lựa chọn + nút Gợi ý · PD-511 thứ tự đợt theo Ben (0.9.0 map + chuỗi → 0.9.1 Trấn Phái → 0.9.2 co-op → 0.9.3 chọn tự do → 0.9.4–5 nghề + hệ → 1.0).

**0.9.2 (B-K-251229-337, `Docs/product/PO-DECISIONS.md` PD-516..PD-525, TẠM):** PD-516 sửa PD-500 (`TALENT_LIVE` bật, chỉ T4 khoá) · PD-517 tách 0.9.2a (Lối) / 0.9.2b (Đội), thứ tự ưu tiên · PD-518 0.9.2a CHUỖI + 3 Lối + đổi Lối + Gợi Ý Lối · PD-519 Hội Đom Đóm Rừng + Mỏ (dời 0.9.3, PD-536) · PD-520 Huy hiệu vai (dời 0.9.3, PD-536) · PD-521 tổ 6 làng/sảnh + HUD 6 + mời + đổi đồ · PD-522 khuôn Khiên · PD-523 starAt từng Lối · PD-524 BUG-J2 · PD-525 cỗ máy không đánh boss.

**0.9.2 áp EST-092 (B-K-251229-347, `Docs/product/PO-DECISIONS.md` PD-536..PD-540, TẠM):** PD-536 Hội Đom Đóm + Huy hiệu vai → 0.9.3 · PD-537 Lối 2 cùng tag 0.9.2, `TALENT_LIVE` không tắt · PD-538 tổ 6 vào map đường A `lock.party` (sửa PD-530) · PD-539 một Lối mỗi ghế · PD-540 0.9.2a không đổi `PROTOCOL_VERSION`.

## Lịch sử
- v0.12 · 2027-01-01 · Mia (K-251231-912): 1.0.1 nhận sửa K-910 mời thay chỗ bé đã rời (PD-821)
- v0.11 · 2026-12-31 · Mia (K-251231-830): tổ 6 ở làng [#6] từ 1.0.0 sang 1.0.1 (PD-788)
- v0.10 · 2026-12-31 · Mia (K-251231-803): §7.1 theo ước công của Ben (PD-755..764): ván 4–6 sang 1.0.1 / 1.0.2, Phòng Đố Vui trở lại 1.0.1, bảo vệ bản lưu 0.9.8
- v0.09 · 2026-12-31 · Mia (K-251231-798): thêm §7.1 lộ trình hiện hành; học chéo 1.0.1 (PD-747..754)
- v0.08 · 2026-12-31 · Mia (K-251231-795): Người Gọi Thú theo PD-739..746 (3 vũ khí ở 3.4; cây 16 nút thay 5 hướng; thú của chiêu ở lại đủ giây; không học chéo, không nội tại ở 0.9.9). Số bản 0.9.6 của Gọi Thú trong tệp này nay là 0.9.9 (PD-721), cờ `?cls4` (PD-729)
- v0.07 · 2026-12-29 · Mia (B-K-251229-347): §7 hàng 0.9.2a (Lối 2 cùng tag, không đổi PROTOCOL_VERSION, ước 9,25–13,5 theo Ben), 0.9.2b (còn tổ 6 + HUD + mời + đổi đồ, vào map đường A, 7–9,25), 0.9.3 (+ Hội Đom Đóm, Huy hiệu vai, Thử Đội co-op dời từ 0.9.2b); ghi chú PD-536..540; Sét Nhảy "mạnh thêm" → "yếu dần" (khớp game, B-340).
- v0.06 · 2026-12-29 · Mia (B-K-251229-337): §7 tách 0.9.2 thành 0.9.2a (Lối + nợ 0.9.1) và 0.9.2b (Đội), ghi thứ tự ưu tiên; 0.9.1 ghi `TALENT_LIVE` bật, T4 khoá riêng (PD-516 sửa PD-500); +ghi chú PD-516..525.
- v0.05 · 2026-12-29 · Mia (B-K-251229-312): §7 hàng 0.9.1/0.9.2 khớp PD-497 (0.9.1 = LAN + TÍCH + 3 Lối, 20–25 agent-ngày theo Ben; CHUỖI, 3 Lối thứ 2, đổi Lối, Gợi ý Lối dời 0.9.2); đổi số ghi chú tạm PD-485..496 → PD-504..515 để không trùng PD-485..488 của US-090 và PD-497..503 của US-091 (bảng đổi ở Lịch sử PO-DECISIONS v1.38).
- v0.04 · 2026-12-28 · Harry BREAK-01: thêm Mục 0 "Lối Chơi Bùng Nổ" (30 Lối, 7 động cơ cỗ máy, đường cong kiên định, Độ Thuần Thục, 15 combo, giới hạn kỹ thuật, Giáp Cỗ Máy) làm trọng tâm; thêm Mục 0B vũ khí mới (9 loại) + bộ chiêu mới (30 kho + 8 học chéo); Mục 5 đánh dấu cấu trúc hướng đổi; Q1 thêm giá chiêu cuối; lộ trình 0.9.1 chứa khung Mục 0; chưa commit · (PO) Mia · K-251228-273
- v0.03 · 2026-12-28 · Harry thêm NEW-CLASS-02 (Dược Sĩ, hệ Y dược + Độc dược), ELEM-GEAR-01 và PARTY-6-01: Mục 3 thành 3 nghề + 11 hệ (Y dược ngoài vòng khắc chế, Độc dược trong vòng phụ), Mục 3.4 trang phục + vũ khí theo hệ (4 bộ Tím), bảng hướng Trấn Phái Dược Sĩ, Mục 2.4 tổ đội 6 bé (3 pha), lộ trình 0.9.4 Sát Thủ / 0.9.5 Dược Sĩ / 0.9.6 Gọi Thú / 1.0 ván đội 4–6; chờ Ben ước; chưa commit · (PO) Mia · K-251228-273
- v0.02 · 2026-12-28 · Harry chốt NEW-CLASS-01: 2 nghề mới là Sát Thủ (hệ Ám) + Người Gọi Thú (hệ Sinh Vật), thay Người Thắp Sáng + Kiếm Sĩ Lướt; viết lại Mục 3 (vai, vũ khí, hệ, cảm giác, 2 pha Gọi Thú, vòng khắc chế + ART-SYNC-01), thêm bảng hướng Trấn Phái 2 nghề, §5.2 ngân sách 8 cố định khớp Ben v1.01, bỏ Q3 (còn 5 câu), cập nhật Q3 mới theo hệ; chưa commit · (PO) Mia · K-251228-273
- v0.01 · 2026-12-28 · Bản nháp đầu theo lời Harry 28/12 (6 phần + Mục 6 kết hợp 3 dòng game); mục 5 viết theo luật TRAN-PHAI-01 (8 điểm là tổng tiêu, ≈16 nút, nhiều hướng, phong cách riêng); đã dùng MAP-SKIN-OPTIONS v1.00 (Heather) và GAMEPLAY-NEXT-TECH v1.00 (Ben), chốt TẠM 4 câu mở của Heather, đổi lộ trình theo thứ tự của Ben; chờ Ben soát · (PO) Mia · K-251228-273
