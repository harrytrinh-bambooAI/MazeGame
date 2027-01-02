Phiên bản: v1.08 · 2027-01-03

# 1.0.3 «Làng mới» · sàn theo 5 vùng, biểu tượng game ở giữa, 5 lối sáng · User Story + AC

Thẻ K-260101-327 (dựng theo K-260101-324) · (PO) Mia. Trạng thái: **nội dung đủ để dựng; hình (sàn, biểu tượng, trạng thái lối) chờ chủ dự án duyệt mẫu của Heather** (`art/103-village-floor`). Chỉ tài liệu, chưa sửa mã, chưa chạy test.

Vì sao tách tệp riêng, không thêm mục vào `US-103-GON-MAT.md`: đây là yêu cầu mới của chủ dự án (ưu tiên cao nhất), có thẻ, bộ ca và ngày riêng; tệp Gọn mắt đã xong mã.

Nguồn: lời chủ dự án 02/01/2027; mã `origin/wip/103-next` (`sim/village.ts`, `game/view/villageArt.ts`, `villageView.ts`, `App.openJourneys`), `fix/103-village-tip` @ `9cb4e91f` (câu nhắc); PD-1140..1144.

## 0. Lời chủ dự án (nguyên văn)
- (a) «Background đây không đặc sắc lắm, hãy vẽ lại để từng ô area như thế rất là tốt, nhưng vẽ lại có thể là một cái dung hợp cùng với background của 5 bản đồ theo main quest sẽ đặc trưng hơn cho việc là đi đến đâu, quest nhận là chỗ nào. Và ở giữa thì là một cái biểu tượng của game, cái biểu tượng chung, và có thể kích vào đó, lựa chọn tương tự như đi tất cả các cổng, chứ không phải đi đến từng cổng nữa.»
- (b) «có biểu tượng đường đi màu xanh rất tốt. Hãy làm tương tự các đường khác cho các cổng khác, 4 cổng còn lại.»

Năm vùng: Rừng, Mỏ Pha Lê, Đầm Sương, Thành Cổ Cơ Quan, Lâu Đài Nhật Nguyệt. «Vùng đã mở» = đúng điều kiện cổng đang dùng (`forest` luôn mở; còn lại theo `unlockedRegions` của bé trên máy đó). «Lối hiện tại» = lối tới vùng của nhiệm vụ hiện tại (`storyHint().region`) khi vùng đó đã mở.

## 1. Đổi so với #60 (`US-103-GON-MAT.md` mục 5)
| AC cũ | Nay |
|---|---|
| 60-1 (chỉ một lối, chỉ khi mục tiêu trỏ cổng) | **Thay** bằng US-103L-3 (5 lối luôn hiện) |
| 60-2 (thảm màu + biển mỗi khu) | **Giữ thảm và biển** của mọi khu (13 thảm, 12 biển, theo `LANG-BIEN-KHU-103.md` v1.01), kể cả năm khu nhiệm vụ vùng; sàn vùng (US-103L-1) nằm dưới, thảm trong 70 % nên vẫn thấy (PD-1190) |
| 60-3 (nhãn NPC né HUD) | Giữ |
| 60-4 (giảm chuyển động) | **Thay** bằng AC-103L-4-3 |
| 60-5 (va chạm, NPC, cổng không đổi) | Giữ; nhắc lại ở AC-103L-4-4 |
| 60-6 (mỗi máy theo mục tiêu của bé mình) | **Thay** bằng AC-103L-3-7 |

PD-1129 (một lối) hết hiệu lực do yêu cầu (b).

## 2. User Story và AC

### US-103L-1 · Nhìn sàn là biết đường nào đi đâu
| ID | Given | When | Then | Cách kiểm |
|---|---|---|---|---|
| AC-103L-1-1 | Ở Làng | Nhìn quanh từng cổng | Sàn quanh mỗi trong 5 cổng dùng chất liệu sàn của bản đồ vùng đó; 5 loại khác nhau | ảnh Làng cạnh ảnh 5 bản đồ, Designer soát |
| AC-103L-1-2 | Ở Làng | Nhìn khu nhận nhiệm vụ của từng vùng | Khu (kể cả chỗ NPC vùng đứng) dùng cùng chất liệu với cổng vùng đó; khu vẫn phân ô rõ, không lẫn sang khu bên | vitest: ô cổng và ô khu thuộc đúng vùng, 5 mảng sàn không chồng **nhau** + ảnh. Thảm dịch vụ được phủ trên mảng vùng (PD-1221): phải vẽ thảm đè trên sàn, viền và biển thảm thấy rõ |
| AC-103L-1-3 | Bé chỉ mở Rừng | Vào Làng | Cả 5 mảng sàn vẫn hiện (để biết nơi sẽ đến); khoá thể hiện ở lối và cổng, không đổi sàn | ảnh |
| AC-103L-1-4 | Sàn mới | Nhìn bé, NPC, nhãn, biển, cổng, lối trên từng mảng | Viền lối và cổng so với sàn kề tương phản ≥ 3:1; chữ nhãn ≥ 4,5:1. **Cổng vùng khoá (PD-1193):** thân cổng tối được dưới 3:1; ổ khoá ≥ 3:1 và nhãn ≥ 4,5:1 | đo điểm ảnh trên ảnh 5 mảng |
| AC-103L-1-5 | Sàn mới, ba kiểu bản đồ, sáu nghề và NPC · PD-1170 | Đo như `LANG-NEN-5-VUNG-103.md` mục 7 | Không nhân vật nào thấp hơn số trong bảng mục 7 quá 0,1 và không ô nào dưới **1,80, đo hai số lẻ, không làm tròn** (mức thấp nhất đang chơi). Sàn Đầm kiểu Gốc chỉnh tint từ 1 xuống khoảng 0,96 (Designer chốt số bằng bộ đo; PD-1194) và bảng mục 7 đo lại. **Giới hạn đã biết, không phải lỗi:** Sát Thủ, Pháp sư, Dược Sĩ, Robot Bin còn dưới 3:1 ở một số sàn Lòng lối sáng nằm ngoài AC này ở 1.0.3 (PD-1216). | đo điểm ảnh |

### US-103L-2 · Biểu tượng game ở giữa: chọn cổng mà không phải đi tới
| ID | Given | When | Then | Cách kiểm |
|---|---|---|---|---|
| AC-103L-2-1 | Ở Làng · PD-1167 | Nhìn giữa Làng | Bệ 3×3 ô có biểu tượng chung của game thay tháp và cột 5 màu, rõ là bấm được; thấy được ngay từ chỗ xuất phát ở 667×375 và 932×430 | ảnh 2 khổ |
| AC-103L-2-2 | Bệ đang ở trên màn, bé đứng đâu cũng được · PD-1168 | Chạm (hoặc bấm chuột) vào bệ, không trúng nút HUD: nhấc tay sau ≤ 0,4 s, xê dịch < 12 px | Mở màn Hành trình sẵn có (`app.openJourneys`); vùng chọn sẵn = vùng nhiệm vụ hiện tại nếu đã mở, không thì như màn Hành trình vẫn làm | e2e chạm + nhiệm vụ ở 2 vùng |
| AC-103L-2-3 | Bé đứng sát bệ (ô liền cạnh, không tính ô chéo góc; đang trong tầm NPC thì NPC được trước) · PD-1153 | Nhìn nút, bấm «Dùng» / phím E | Nút «Dùng» sáng; bấm mở đúng màn ở 2-2 | e2e 4 cạnh |
| AC-103L-2-4 | Tay cầm | Đứng sát bệ, bấm nút «Dùng» của tay cầm | Mở màn Hành trình; chọn vùng và đóng được bằng tay cầm như khi vào từ cổng | e2e giả tay cầm |
| AC-103L-2-5 | Đang giữ ngón để đi (cần ảo) | Kéo bắt đầu từ trên biểu tượng | Bé đi bình thường, không mở màn; đang giữ cần mà ngón **khác** chạm biểu tượng thì mở màn và nhả cần (PD-1153); bấm nút HUD nằm đè biểu tượng thì chỉ nút HUD chạy | e2e |
| AC-103L-2-6 | Bé chỉ mở Rừng | Mở từ biểu tượng, chạm vùng khoá | Vùng vẫn khoá, cùng lời báo như màn Hành trình hiện có; không vào được | e2e |
| AC-103L-2-7 | Màn mở từ biểu tượng | So với màn mở từ cổng Rừng, Mỏ… | Cùng nội dung, cùng khoá, cùng cách đóng (về đúng chỗ đang đứng trong Làng) | e2e so DOM |
| AC-103L-2-8 | Làng chung 2–6 bé · PD-1152 | Một bé mở từ biểu tượng | Chỉ máy bé đó mở; không thêm tin mạng nào. Bé đang ở tổ: màn Hành trình **không khoá**, y như khi qua cổng; bấm ▶ là bé rời tổ và vào ván một mình (`openLevel` gọi `endParty`). PD-620 chỉ khoá trạm vùng và Thử Luyện, không đổi | e2e 2 máy |
| AC-103L-2-9 | Năm cổng cũ | Đi tới cổng, bấm «Dùng» | Vẫn như trước, kể cả lời báo cổng khoá | e2e |
| AC-103L-2-10 | Các vùng ở ba trạng thái: chưa mở, đã mở, đã hạ boss · PD-1167 | Nhìn bệ | Tấm màu của vùng chưa mở bị phủ tối; vùng đã hạ boss có chấm trắng giữa tấm; vùng đã mở chưa hạ thì không chấm; biểu tượng không bị che | vitest + ảnh |

### US-103L-3 · Năm lối sáng
Lối Rừng (xanh) hiện có là mẫu; bốn lối kia cùng kiểu, theo màu cổng (`gateColor`). Đường đi theo bảng mục 5.3 của `Docs/design/LANG-NEN-5-VUNG-103.md` v1.01 (`art/103-village-floor` @ `08db9549`), **thay** `GATE_PATHS` cũ (PD-1190). Điểm gấp (tâm ô): Rừng (13,6)→(15,6)→(15,2)→(13,2); Mỏ (15,8)→(17,8)→(17,10)→(24,10)→(24,8); Đầm (14,10)→(14,17)→(19,17); Thành Cổ (12,10)→(12,17)→(7,17); Lâu Đài (11,7)→(2,7)→(2,8). Năm lối không chạm nhau. Biển Đổi Nghề dời từ ô (18,11) xuống (18,12) để khỏi che lối Mỏ. Chỉ đổi hình, không đổi ô đi.

| Trạng thái lối | Vẽ | Cổng cuối lối |
|---|---|---|
| Hiện tại | Sáng và rộng nhất, mũi tên chạy | như nay |
| Đã mở, không phải hiện tại | Cùng kiểu, dịu hơn, mũi tên đứng yên | như nay |
| Chưa mở | Mờ, không mũi tên | có 🔒 |

| ID | Given | When | Then | Cách kiểm |
|---|---|---|---|---|
| AC-103L-3-1 | Bất kỳ bé nào | Vào Làng | Đủ 5 lối từ khu xuất phát tới 5 cổng cùng hiện | vitest + ảnh |
| AC-103L-3-2 | Nhiệm vụ hiện tại thuộc vùng đã mở | Nhìn sàn | Đúng một lối «hiện tại»; năm lối không đè lên nhau (PD-1190) | vitest + ảnh |
| AC-103L-3-3 | Nhiệm vụ đổi sang vùng khác | Quay lại Làng | Lối nổi đổi theo | e2e |
| AC-103L-3-4 | Không có vùng nhiệm vụ, hoặc vùng đó chưa mở (PD-1169) | Vào Làng | Không lối nào ở mức «hiện tại»; lối đã mở và khoá vẫn vẽ đúng | vitest |
| AC-103L-3-5 | Bé mới | Vào Làng lần đầu | Lối Rừng nổi; 4 lối kia mờ, 4 cổng có 🔒 | e2e + ảnh |
| AC-103L-3-6 | Vừa mở thêm một vùng | Vào lại Làng | Lối vùng đó hết mờ, hết 🔒 | e2e |
| AC-103L-3-7 | Làng chung, hai bé tiến độ khác nhau | Mỗi máy nhìn | Lối nổi và lối khoá theo bé của máy đó; không gửi gì qua mạng | e2e 2 máy |

### US-103L-4 · Màn nhỏ, giảm chuyển động, câu nhắc
| ID | Given | When | Then | Cách kiểm |
|---|---|---|---|---|
| AC-103L-4-1 | 667×375 và 932×430 | Đi khắp Làng, mở màn từ biểu tượng | Vùng chạm biểu tượng ≥ 44×44 px; không cuộn dọc; không bị tai thỏ / mép (`--sa-*`) che | e2e 2 khổ |
| AC-103L-4-2 | Như trên | Đứng gần NPC, cổng, tháp | **Nhãn tên** (NPC, vùng, trò) không bao giờ bị biểu tượng, 🔒, biển, HUD hay cụm nút che, và không bị ẩn. **Bệ / ổ khoá bé đang đứng sát** (bệ: ô liền cạnh; ổ khoá: ô cuối lối cạnh cổng) không nằm dưới HUD hay nút khi khung nhìn đã dừng. Vật trên sân ở xa trôi dưới nút khi bé đi là bình thường; không đổi bố cục nút (PD-1227) | e2e đo hộp + ảnh |
| AC-103L-4-3 | Bật giảm chuyển động (công tắc trong game; bé chưa chọn thì theo máy, PD-1153) | Ở Làng | Mọi mũi tên đứng yên, biểu tượng không nhấp nháy / xoay; lối hiện tại vẫn phân biệt được nhờ độ sáng và độ rộng | ảnh |
| AC-103L-4-4 | Trước và sau đổi | So | Lưới đi được, vị trí NPC, 5 cổng, chỗ xuất phát không đổi; golden không đổi | vitest |
| AC-103L-4-5 | Đứng yên ở Làng đủ giờ nhắc, có lối hiện tại | Nghe câu nhắc | «Đi theo lối sáng nhất tới cổng, hoặc chạm biểu tượng ở giữa nhé!», chữ và giọng khớp | vitest + kiểm manifest giọng |
| AC-103L-4-6 | Như trên, không có lối hiện tại | Nghe câu nhắc | «Chạm biểu tượng ở giữa để chọn cổng nhé!» | vitest |

## 3. Ngoài phạm vi
Bản đồ 5 vùng, màn Hành trình, luật mở vùng, thưởng, mạng, vị trí NPC / cổng, khu dịch vụ, bản thử 3D.

## 4. Hình cần (Heather, K-324)
> **Chủ dự án đã chọn mức hoà A** (gọn: quanh cổng và khu nhiệm vụ), PD-1176. Ô thuộc vùng theo cột A, `LANG-NEN-5-VUNG-103.md` mục 5.2; đồ cố định nằm ngoài vùng A thì bỏ (mục 5.3).

Sàn 5 vùng + mối nối với sàn giữa; biểu tượng ở tháp (thường, sáng khi đứng sát); 3 trạng thái lối; 🔒 ở cổng.

## 5. Hỏi chủ dự án (không chờ; làm theo mặc định)
| # | Câu | Mặc định |
|---|---|---|
| H-a | Biểu tượng game ở giữa là hình nào? | Đúng icon app đang cài trên điện thoại; anh đổi khi duyệt mẫu |
| H-d | Một số nhân vật còn dưới 3:1 (thấp nhất Sát Thủ 1,8; ở Neon, Nhà Cây sàn mới làm Sát Thủ kém hơn sàn làng cũ chút: 3,2 → 2,9 và 2,7 → 2,3). Có thêm viền sáng quanh nhân vật không? | Không ở 1.0.3; nếu anh muốn thì làm thẻ riêng (PO đoán thêm khoảng 0,5 agent-ngày Dev FE và đo lại) |
| H-b | Chạm biểu tượng từ xa là mở ngay, hay phải đi tới gần? | Mở ngay khi thấy trên màn; nút «Dùng» / tay cầm thì đứng sát |

## Lịch sử
- v1.00 · 2027-01-02 · (PO) Mia · bản đầu, K-260101-327: 4 US, 26 AC (PD-1140..1144).
- v1.01 · 2027-01-02 · (PO) Mia · AC-2-8 theo mã (PD-1152); 2-3, 2-5, 4-3 rõ hơn (PD-1153; câu Q-5, Q-7, Q-9 của June). Q-1..Q-4, Q-6 chờ mẫu Heather. K-260101-333.
- v1.02 · 2027-01-02 · (PO) Mia · trả lời DQ-2..4 của Heather (PD-1167..1169), tương phản nhân vật (PD-1170): AC 1-5, 2-1, 2-2, 2-10, 3-4; +H-d. 28 AC. K-260101-349.
- v1.03 · 2027-01-02 · (PO) Mia · DQ-1 = A (PD-1176), K-260101-362.
- v1.04 · 2027-01-02 · (PO) Mia · DQ-5: năm lối theo spec v1.01, bỏ `GATE_PATHS`, biển Đổi Nghề dời ô; dòng 60-2 và AC-3-2 khớp spec (PD-1190). K-260101-371.
- v1.05 · 2027-01-02 · (PO) Mia · AC-1-4 ngoại lệ cổng khoá (DQ-6, PD-1193); AC-1-5 ngưỡng 1,80 không làm tròn, chỉnh tint sàn Đầm Gốc (PD-1194). K-260101-379.
- v1.06 · 2027-01-03 · (PO) Mia · AC-1-5: lối sáng để 1.0.4 (PD-1216). K-260101-458.
- v1.07 · 2027-01-03 · (PO) Mia · AC-1-2: thảm dịch vụ phủ trên mảng vùng là đúng (PD-1221). K-260101-476.
- v1.08 · 2027-01-03 · (PO) Mia · AC-4-2: chỉ bệ / ổ khoá đang đứng sát phải trống nút, nhãn luôn trống (PD-1227). K-260101-491.
