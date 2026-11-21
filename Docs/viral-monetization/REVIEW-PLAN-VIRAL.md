# Mê Cung Ánh Sáng — Đánh giá & kế hoạch: AI Quản trò · Nâng cấp hình ảnh · Kiếm tiền an toàn cho trẻ

> Nguồn: báo cáo của agent Fable ngày 2026-11-15 (đọc `Docs/guides/Gioi-thieu-Me-Cung-Anh-Sang-xem-thu.pdf`, 16 ảnh trong `Docs/guides/guide-shots/`, `Docs/AGENT-HANDOFF.md` §1/§4/§6, `Docs/platform/MULTIPLAYER.md` §1/§7; không đọc mã nguồn — chỗ suy đoán ghi **(giả định)**). Đây là **đề xuất**, chưa phải quyết định. Phần pháp lý **không phải tư vấn pháp luật**, cần luật sư xác nhận.
> Liên quan: ảnh 10 phong cách đồ hoạ ở `Design/StyleExplore/` và bảng thiết kế "Mê Cung Ánh Sáng — Style Options".

## 1. Nhận xét nhanh
- Nền tảng tốt: sim tất định có seed, 5 vùng với cơ chế riêng, pet, 158 mẫu trang bị, sổ sưu tập, đọc to tiếng Việt, co-op LAN đang làm. Thiếu nhất là **thứ để kể lại**: chưa có sự kiện, chưa có khoảnh khắc "mang ra khoe".
- Nhân vật quá nhỏ so với màn hình (≈ 60 px trên khung 1600; trên điện thoại ~1/15 chiều cao); sàn phẳng, rộng, lặp — "ảnh đại diện" của game là ô cỏ/đá chứ không phải anh hùng.
- Kết thúc trận chỉ là vài dòng chữ; thắng boss không có fanfare, không pose, không ảnh đẹp để chụp.
- Hiệu ứng kỹ năng là hình học phẳng một lớp; vùng cam cảnh báo nổi hơn cả đòn của bé — đúng về an toàn, sai về cảm xúc.
- Làng là lưới xám có nhãn chữ; chưa có cảm giác "nhà của mình".
- Balo rõ ràng nhưng không có "phòng thử đồ" để thấy nhân vật đổi dáng.
- Lâu Đài Nhật Nguyệt: hoa văn sàn cạnh tranh với nhân vật; Rừng thiếu ánh sáng vùng.
- Giữ lại: bảng màu neon trên nền tối, bóng đổ ban đêm đẹp, HUD lục giác, boss to dễ nhận.

## 2. AI Quản trò (Game Master)

### 2.1 Nguyên tắc
1. **AI chỉ chọn, không sáng tác luật.** Mọi sự kiện là một "thẻ sự kiện" viết tay trong JSON (zod kiểm), tham số trong khoảng cho phép, qua validator và test như quest. Không số liệu, sát thương, phần thưởng nào sinh ở runtime.
2. **Ba tầng**: (a) tầng sim — thẻ chạy tất định theo `seed + runIndex + eventIndex`, host chọn và phát `eventId + seed` cho client co-op; (b) Đạo diễn trên máy — nhịp độ, ngân sách bất ngờ, đọc trạng thái bé (số lần ngã, thời gian lạc, pet); (c) tường thuật đám mây (tùy chọn) — LLM chỉ chọn và điền câu từ **ngân hàng mẫu câu + từ vựng trắng**, máy kiểm lại từng từ trước khi hiện/đọc to. Mất mạng → mẫu câu tĩnh.
3. **Không chat tự do**: bé không gõ cho AI; đầu vào LLM chỉ là trạng thái game ẩn danh.

### 2.2 Ngân sách bất ngờ
- Mỗi lượt mê cung: tối đa **1 sự kiện lớn** (≤ 90 s) + **≤ 3 sự kiện nhỏ**, cách nhau ≥ 3 phút; không trong 60 s đầu, trong phòng boss, hay 20 s quanh lúc đổi ngày/đêm.
- Sự kiện luôn **dương hoặc trung tính**; không thêm quái mạnh hơn vùng, không khóa đường, không mất mát.
- Thích ứng: bé ngã ≥ 2 lần hoặc dùng gợi ý mức 3 → chỉ sự kiện giúp đỡ; thắng liền 3 mê cung → được sự kiện thử thách.
- Mỗi ngày tối đa 1 nhiệm vụ ẩn và 1 Thẻ Chuyện; mỗi mùa ≈ 12 nhiệm vụ ẩn để sưu tập trọn bộ.
- Khi có sự kiện: biểu tượng ✦ to + đọc to một câu; không chồng lên hướng dẫn.

### 2.3 Nhiệm vụ ẩn cho bé chưa biết đọc
- Gieo ở nhánh phụ, không sau cửa khóa của chính nó.
- Phát hiện: pet chạy hai bước về hướng bí mật rồi quay lại nhìn bé; đèn ✦ nhấp nháy trên bản đồ nhỏ.
- Manh mối: chuỗi 3 ô hình *[vật] → [nơi] → [việc]*, đọc to; nhật ký ẩn là bộ thẻ tranh úp.
- Thưởng: ngoại hình, tem Sổ Quái, trang Nhật ký Tí Tách, nhãn dán co-op — không chỉ số.

### 2.4 Co-op (3 máy LAN)
- Host chọn thẻ; mỗi thẻ có vai theo nghề (Hộ vệ giữ/đỡ, Xạ thủ bắn bia xa, Pháp sư thắp/đóng băng); xong khi cả ba góp phần → thưởng chung + Thẻ Đội.
- "Giúp" (cứu bạn, chia bình) thành điểm mùa; không xếp hạng cá nhân giữa anh em.

### 2.5 Khoảnh khắc để khoe
- **Thẻ Chuyện**: ảnh 1080×1350 dựng từ sprite (anh hùng + pet + tên sự kiện + vùng + ngày), chia sẻ/lưu ảnh **(giả định PWA cho phép)**; viền ánh kim theo mùa.
- **Clip 8 giây**: lưu `seed + input` 8 s cuối trước khi hạ boss, phát lại và xuất video **(cần thử MediaRecorder trên iOS)**.
- Thư viện "Kỷ niệm" trong làng.

### 2.6 Ví dụ thẻ sự kiện / nhiệm vụ ẩn
1. Rừng · **Đom Đóm Dẫn Đường** (đêm): vệt sáng 30 s dẫn tới rương ẩn; ưu tiên khi bé lạc.
2. Rừng · **Vết Chân Gấu Rêu** (sau thanh tẩy): theo 3 dấu chân → 3 lá rêu → skin pet "Lá Non".
3. Mỏ · **Xe Mỏ Vàng**: chở tới phòng pha lê ẩn chỉ có công tắc (khớp B2).
4. Mỏ · **Giai Điệu Trụ Cộng Hưởng**: đánh 3 trụ theo nốt được đọc to.
5. Đầm Lầy · **Thư Trong Chai**: mang về Bà Sậy → trang thư + Thẻ Chuyện.
6. Đầm Lầy · **Sương Vàng**: 60 s nấm ngủ, đèn xua sương bật hết.
7. Thành Cổ · **Phòng Xoay Thứ Tư**: xoay 4 lần lộ "Bảo tàng lối về" thu nhỏ.
8. Thành Cổ · **Thi Chạy Băng Chuyền với Bóng Ma** (B3); chỉ khi bé chưa ngã lượt này.
9. Lâu Đài · **Nhật Thực Ngắn**: 45 s thành đêm, dẫn tia bạc → rương "Trăng Sao".
10. Mọi vùng · **Quái Tinh Anh Đội Mũ**: ngoại hình ngộ nghĩnh, tem đặc biệt, chỉ số như tinh anh thường.
11. Co-op · **Ba Đèn Cùng Thắp**: mỗi bé một đèn trong 10 s → Thẻ Đội + vệt sáng đội 1 ngày.
12. Làng · **Khách Ghé Làng**: NPC lữ hành giao nhiệm vụ nhỏ, không bán bằng tiền thật.
13. Pet · **Giấc Mơ Tí Tách**: mê cung mơ 10×10 không quái, giải đố 2 phút → trang Nhật ký.

### 2.7 Kỹ thuật, chi phí, an toàn
- Trên máy: Đạo diễn + thẻ JSON (zod, validator) → chạy offline hoàn toàn.
- Đám mây tùy chọn: 1 lần gọi LLM nhỏ/lượt, nạp trước ở làng, ~300–600 token/lượt **(giả định)**, cache theo (vùng, thẻ, mùa).
- Rào chắn: mẫu câu do biên kịch duyệt; LLM chỉ chọn mẫu + điền từ danh sách trắng; kiểm độ dài, danh sách cấm; góc phụ huynh có công tắc "Quản trò AI trực tuyến" (mặc định **tắt**), nhật ký sự kiện, không gửi dữ liệu cá nhân.

## 3. Nâng cấp hình ảnh (ưu tiên từ trên xuống)

| # | Việc | Vì sao bé mê | Công | Tái dùng / vẽ mới |
|---|---|---|---|---|
| 1 | Phản hồi đòn đánh (Đợt 1A): khựng hình, lóe trắng, mảnh vỡ, rung nhẹ, số nảy; đòn kết liễu to 1,5× | Cảm giác "mạnh" là thứ trẻ nhận ra đầu tiên | S–M | VFX trên sprite có sẵn |
| 2 | Màn thắng boss: boss vỡ thành mảnh sáng, pose chiến thắng 2 s, nút "Lưu Thẻ Chuyện" | Ảnh bé sẽ chụp và khoe | M | Pose mới 1 khung/nghề/giới |
| 3 | Phóng to nhân vật & camera: ≥ 1/9 chiều cao màn, zoom 1,25–1,4×, gần hơn ở phòng boss | Thấy được skin | S | Không vẽ mới |
| 4 | Thang skin 4 bậc: Nhập môn → Sơn giáp 2 màu → Giáp Vùng → Dạng Biến Hình | "Bậc cao hơn ngầu hơn" | L | Palette → phụ kiện → sprite mới |
| 5 | Biến thể hiệu ứng kỹ năng (lửa, băng, ánh sáng, pha lê) | Rẻ, thấy liên tục | S | Tint + particle |
| 6 | Vệt sáng & aura dưới chân, đuôi sáng pet | Thấy cả ở màn nhỏ | S | Particle |
| 7 | Skin pet: bảng màu vùng + 1 phụ kiện | Anh em so pet | M | Palette + phụ kiện |
| 8 | Ánh sáng vùng, bụi lơ lửng theo vùng | Sàn hết phẳng | M | Light-mask như ban đêm **(giả định)** |
| 9 | Làng của bé: 6–8 ô trang trí theo mùa | Nền cho đồ trang trí trong pass | M | Props nhỏ |
| 10 | Phòng thử đồ: nhân vật to 3× trong Balo | Mặc thử, khoe | S | Sprite có sẵn |
| 11 | Khung hồ sơ, 12 emote, nhãn dán | "Ngôn ngữ" co-op an toàn | S–M | Dựng từ sprite |
| 12 | UI: bớt chữ, hạ tương phản sàn Lâu Đài 40%, viền tối 1 px quanh anh hùng/pet | Dễ đọc trên 6 inch | S | Chỉnh |

Wow/công cao nhất: 1, 2, 3, 5, 6 — toàn VFX/palette/camera trên tài sản có sẵn. Giữ bản sắc lục giác + lá/giọt/sao của ba anh em, không mượn tên hay hình game khác.

## 4. Kiếm tiền & Mùa Gia Đình (Battle Pass)

### 4.1 Về "nạp liên tục"
Vòng "nạp liên tục" kiểu MOBA (gacha trả tiền, đếm ngược FOMO, chuỗi đăng nhập gắn tiền, tiền ảo che giá) **xung đột** với luật trẻ em và lòng tin phụ huynh — người thực sự trả tiền. Phương án mạnh mà vẫn có doanh thu đều: **phụ huynh mua gói định kỳ, giá rõ, dùng cho cả nhà, đồ không bao giờ mất.** Doanh thu đều đến từ mùa mới đẹp hơn, không từ áp lực.

### 4.2 Cấu trúc đề xuất
- **Mùa 6 tuần** (≈ 8 mùa/năm): 3–4 buổi/tuần × 20–30 phút đạt ~80% không cần cày; mỗi mùa gắn một vùng/bộ chuyện.
- **Hai tuyến × 36 bậc**: tuyến miễn phí có thưởng thật (1 skin bậc 2, 1 skin pet, 4 emote, 2 khung, 6 tem, 1 trang trí làng); tuyến cao cấp: skin Giáp Vùng nhận ngay ở bậc 1, Dạng Biến Hình ở bậc 36, 2 biến thể hiệu ứng, 2 skin pet, 3 trang trí làng, 1 vệt sáng, 6 Thẻ Chuyện viền kim, 1 nhạc nền làng.
- **Điểm mùa** từ nhiệm vụ, boss, hợp đồng, 3 "việc nhỏ" mỗi ngày (không phạt bỏ lỡ), giúp đồng đội, nhiệm vụ ẩn. Không bán bậc; điểm/giờ giảm dần sau 60 phút.
- **Không mất gì**: hết mùa vẫn giữ bậc chưa nhận; mùa cũ vào "Thư viện mùa" mua lại cùng giá; không đếm ngược trên màn của bé.
- **Gia đình**: 1 gói = mọi hồ sơ trên máy + tối đa 5 hồ sơ trong nhóm gia đình.
- **Giá (cần thử A/B)**: Mùa Gia Đình **99.000 đ**; Cả Năm **599.000 đ** (8 mùa + 1 skin Biến Hình riêng); cửa hàng giá cố định: skin bậc 3 **49.000 đ**, skin pet **29.000 đ**, bộ "Ba Anh Em" **129.000 đ**. Không tiền ảo mua bằng tiền thật; vàng chỉ kiếm bằng chơi.
- **Giá trị cho phụ huynh**: báo cáo tuần, thời gian chơi, nhắc nghỉ, giới hạn giờ; truyện tranh đọc chung; Thẻ Chuyện in được.

### 4.3 Kiểm soát của phụ huynh (bắt buộc)
- Mua qua Apple/Google (Ask to Buy, Family Link) cộng cổng phụ huynh trong game; giá tiền thật; biên lai gửi email phụ huynh; hạn mức mặc định (ví dụ 200.000 đ/tháng); chính sách hoàn tiền rõ.
- Màn của bé: không nút mua, không "chỉ còn X giờ", không pop-up; chỉ "Hỏi bố mẹ".

### 4.4 "Cảm giác gacha" an toàn cho trẻ — Máy Viên Nang Đom Đóm
- **Chỉ bằng tiền kiếm từ chơi**: 1 lượt = 30 Đom Đóm (quest, boss, hợp đồng, nhiệm vụ ẩn, giúp đồng đội). Không bán Đom Đóm, không tiền ảo mua bằng tiền thật đổi được lượt, không "mua thêm lượt"; Thẻ Mùa chỉ tặng vật phẩm cố định, không tặng lượt quay.
- **Nhịp lành mạnh**: tối đa 3 lượt/ngày, 12 lượt/tuần; Đom Đóm dư chuyển thành Mảnh, không "cháy".
- **Hoàn toàn mỹ phẩm**: nhãn dán, emote, biến thể màu hiệu ứng, skin pet, trang trí làng, Thẻ Chuyện viền màu.
- **Tỉ lệ trên màn hình**, bằng hình và đọc to: Thường 60% · Hiếm 30% · Siêu hiếm 9% · Huyền thoại 1%; **bảo đảm** Siêu hiếm trong 10 lượt, Huyền thoại trong 40 lượt (đèn trụ sáng dần); kho mỗi mùa ≈ 40 món, **không trùng** cho tới khi đủ bộ; Mảnh mua món muốn ở bảng giá cố định.
- **Không mánh "suýt trúng"**: hoạt cảnh mở 3 s, viên nang đổi màu đúng độ hiếm trước khi mở, không tua chậm giả, luôn có Bỏ qua.
- **Bộ sưu tập**: đủ 5 món cùng bộ → thưởng mốc cố định (1 skin bậc 3); hết mùa bộ cũ vào Thư viện.
- **Gắn Quản trò**: "Viên Nang Lạc" (1/ngày) rơi nang có nhãn độ hiếm sẵn; "Quái Đội Mũ" rơi nang Hiếm — vẫn trừ hạn mức ngày.
- **Rủi ro pháp lý (tránh hoàn toàn)**: loot box trả tiền thật hoặc tiền ảo mua được (cờ bạc ở Bỉ, hạn chế ở Hà Lan; Apple/Google bắt công bố tỉ lệ; UK/EU xem là nudge; NĐ 147 siết vật phẩm ảo; Kids Category gần như không chấp nhận); pass trả tiền tặng lượt quay, "quay bảo đảm" bán lẻ, tỉ lệ ẩn, "giảm giá chỉ hôm nay".

### 4.5 Cần luật sư xác nhận trước khi ra mắt
- **Việt Nam**: Nghị định 147/2024/NĐ-CP (giờ chơi dưới 18, xác thực tài khoản, phân loại độ tuổi, giấy phép G1; đối chiếu mô hình PWA/offline), Luật Bảo vệ quyền lợi NTD 2023, Nghị định 13/2023 về dữ liệu cá nhân (dữ liệu trẻ em cần cha mẹ đồng ý).
- **Mỹ**: COPPA và luật bang về thiết kế cho trẻ.
- **EU/UK**: GDPR-K, UK Age Appropriate Design Code, hướng dẫn CPC 2025 về tiền ảo, DSA về dark pattern.
- **Cửa hàng app**: Apple Kids Category/Guideline 1.3 và 3.1, Google Play Families.
- **Chung**: không loot box; minh bạch gói định kỳ (khuyên **không tự gia hạn** gói mùa); nội dung AI sinh ra.

### 4.6 KPI lành mạnh và cờ đỏ
- Lành mạnh: D1 ≥ 40%, D7 ≥ 20%, D30 ≥ 10%; phiên trung vị 15–25 phút, ≤ 2 phiên/ngày; tỉ lệ gia đình mua mùa 3–6%, gia hạn mùa sau ≥ 50%; ≥ 50% người chơi tích cực đạt bậc 20 tuyến miễn phí; tỉ lệ lưu/chia sẻ Thẻ Chuyện; số phòng co-op/tuần; tỉ lệ bật đọc to.
- Cờ đỏ: phiên sau 21:00 hoặc > 60 phút/ngày tăng; mua lặp trong 24 giờ; hoàn tiền > 2%; nhiều lần thử cổng phụ huynh thất bại; bỏ chơi ngay khi hết mùa; chi tiêu tập trung vào ít gia đình.

## 5. Lộ trình 3 tháng
1. **Tuần 1–3** · Đợt 1A + màn thắng boss + camera zoom (mục 3.1–3.3). Không phụ thuộc; cho "wow" ngay.
2. **Tuần 2–5** · Hệ thống sự kiện tất định (thẻ JSON + Đạo diễn + ngân sách + 6 thẻ đầu: 1, 3, 6, 9, 10, 13). Phụ thuộc: sim N anh hùng ổn định; đồng bộ host→client như seed mê cung.
3. **Tuần 4–6** · Thẻ Chuyện + thư viện Kỷ niệm + chia sẻ ảnh. Phụ thuộc 1, 2. Clip 8 s để sau.
4. **Tuần 5–8** · Thang skin bậc 2–3 + biến thể hiệu ứng + vệt/aura + phòng thử đồ.
5. **Tuần 6–9** · Khung mùa + tuyến miễn phí chạy thử (chưa bán), lưu cục bộ.
6. **Tuần 7–10** · Tài khoản phụ huynh tối thiểu + đồng bộ đám mây (đồng ý theo COPPA/NĐ 13). Cổng cho mọi khoản thu và co-op Internet.
7. **Tuần 9–12** · Cổng thanh toán + cổng phụ huynh + hạn mức + biên lai; bán Mùa 1 "Mùa Rêu Sáng". Phụ thuộc 5, 6, rà soát pháp lý; gói Vercel Hobby không dùng thương mại → chuyển gói.
8. **Tuần 10–12** · Lớp tường thuật LLM tùy chọn (ngân hàng mẫu câu, lọc, cache, công tắc phụ huynh). Có thể lùi sang tháng 4.

Trang trí làng, emote/nhãn co-op, ánh sáng vùng xếp vào Mùa 2–3.

## 6. Câu hỏi mở cho chủ dự án
1. Thị trường đầu tiên là Việt Nam hay toàn cầu? (đổi thứ tự rà soát pháp lý và giá)
2. PWA tự host hay lên App Store/Google Play? Thanh toán qua cửa hàng app (phí 15–30%, có Ask to Buy) hay cổng nội địa (MoMo/VNPay, tự làm cổng phụ huynh)?
3. Bắt buộc tài khoản phụ huynh để mua và co-op Internet, hay giữ "không cần tài khoản" trừ khi mua?
4. Ngân sách vẽ mới: mỗi mùa 1 skin Dạng Biến Hình/nghề/giới (6 sprite sheet), hay mùa đầu chỉ bậc 2–3?
5. Quản trò AI trực tuyến có cần ở mùa 1, hay ra mắt bằng sự kiện tất định + mẫu câu tĩnh rồi bật LLM khi có tài khoản phụ huynh?
