Phiên bản: v1.06 · 2027-01-02

# Hai nút vật phẩm trong ván, đổi món bằng bảng chọn · User Story + AC

Thẻ K-260101-362 · (PO) Mia. Bản đích: **1.0.3** (PD-1182). Chỉ tài liệu, chưa sửa mã, chưa chạy test. Mã đọc: `origin/wip/103-next` @ `cf2701a1`.

## 0. Lời chủ dự án (02/01 18:44, nguyên văn)
«các nút dùng vật phẩm khi hover vào sẽ có thể đổi vật phẩm cần dùng, nên mở ra một pop-up để thay thế vật phẩm cần dùng như dùng máu, dùng mana, dùng đèn đom đóm, dùng các cái khác nữa, và sẽ có được dùng 2 vật phẩm một lúc, 2 nút vừa một phẩm.»
Cách hiểu (giọng đọc): hai nút, mỗi nút một vật phẩm.

Chủ dự án nói rõ thêm (02/01): «Ý tao là có 2 ô hiện tại, một ô dùng để đèn đom đóm, một ô dùng để bình máu. Thì mình vẫn để 2 ô đấy, nhưng có thể thay thế 2 ô đấy bằng 2 vật phẩm khác nhau. Bình thường ta muốn là một cái dùng máu, một cái dùng mana, hoặc là 2 item gì đó khác.»

## 1. Đang có gì (đọc mã)
| Thứ | Hiện trạng |
|---|---|
| Nút bình | một nút; rê chuột hoặc giữ thì có bảng chọn **2 loại** (máu, năng lượng), nhớ theo nhân vật trên máy (`potionPick.ts`, K-276) |
| Nút 🏮 đèn lồng | nút riêng, ẩn khi có 0; tay cầm L1 |
| Giày gió, khiên bong bóng | chỉ dùng từ Balo |
| La bàn đom đóm, Bùa ổn định | **không có tác dụng** (PD-708 đã bỏ khỏi bảng rơi) |
| Hồi bình | máu và năng lượng **chung** một lượt hồi 25 s |

## 2. Quy tắc
- **Món chọn được (5):** Bình hồi phục, Bình năng lượng, Đèn lồng, Giày gió, Khiên bong bóng. La bàn và Bùa ổn định không hiện (PD-1177).
- **Nút 1** thay nút bình, **nút 2** thay nút đèn, đúng hai chỗ cũ. Mặc định: **nút 1 = Bình hồi phục, nút 2 = Bình năng lượng** (PD-1183). Bé đã chọn năng lượng ở bản cũ: nút 1 = năng lượng, nút 2 = máu. Cả hai **luôn hiện**, kể cả khi số bằng 0.
- Đèn lồng đổi vào một trong hai nút qua bảng chọn, hoặc dùng từ Balo như hiện nay. **Không thêm câu nhắc đổi món** ở vùng tối (PD-1184).
- Không hai nút cùng một món: chọn món đang ở nút kia thì **hai nút đổi chỗ**.
- Dùng món: hồi bình như mục «Lượt chờ»; đèn, giày, khiên theo mục «Món còn tác dụng».
- **Lượt chờ (chủ dự án duyệt 02/01 21:07, PD-1195):** bình máu và bình năng lượng mỗi loại một lượt chờ **riêng**, 25 s mỗi loại. Lượt chờ thuộc **loại bình**, không thuộc ô: đổi món không xoá, không chuyển.
- **Món còn tác dụng (PD-1196):** đèn lồng (đèn còn sáng), giày gió (còn hạn tăng tốc), khiên bong bóng (khiên của món còn hạn **và** còn chắn) thì dùng thêm **không trừ, không làm gì** (không làm mới hạn), ở mọi cách dùng: nút trên màn, chuột, phím H / U, tay cầm, Balo. Hết hạn hoặc khiên vỡ thì dùng được ngay. Thay ý «dùng lại làm mới hạn» của K-746 cho món trong túi; vật bổ trợ nhặt trên map vẫn làm mới như cũ.
- **Ở Làng (PD-1197):** đèn, giày, khiên **không dùng được, không trừ**.
- Bảng chọn **không dừng ván**, một mình cũng vậy.

| Cách | Dùng món | Mở bảng | Chọn | Đóng |
|---|---|---|---|---|
| Chuột | bấm nút | rê lên nút | bấm món | rời chuột 0,35 s, hoặc bấm ra ngoài |
| Cảm ứng (điện thoại, iPad) | chạm | giữ ≥ 0,5 s | chạm món | chạm ra ngoài |
| Bàn phím | H (nút 1), U (nút 2), nhả trước 0,5 s | giữ ≥ 0,5 s | ← → khi đang giữ | thả phím là chốt |
| Tay cầm | L2 (nút 1), L1 (nút 2), như nay | giữ ≥ 0,5 s | D-pad ← → khi đang giữ; cần trái vẫn đi | thả nút là chốt |

## 3. AC
| ID | Given | When | Then | Cách kiểm |
|---|---|---|---|---|
| AC-VP-1-1 | Nhân vật chưa chọn gì | Vào ván | Nút 1 Bình hồi phục, nút 2 Bình năng lượng, mỗi nút icon + số | e2e |
| AC-VP-1-2 | Nhân vật đã chọn «năng lượng» ở bản cũ, chưa chọn theo hai ô | Vào ván | Nút 1 Bình năng lượng, nút 2 Bình hồi phục | vitest |
| AC-VP-1-3 | Số của món = 0 | Nhìn, bấm | Nút mờ, số 0, vẫn hiện; bấm không trừ gì, không lỗi; bảng vẫn mở được | e2e |
| AC-VP-1-4 | Hai món không chung lượt chờ (vd máu + năng lượng, hoặc máu + khiên), cả hai dùng được | Bấm nút 1 rồi nút 2 trong < 1 s | Cả hai tác dụng, mỗi món trừ đúng 1 | e2e |
| AC-VP-1-5 | Cặp mặc định; một mình | Uống máu, rồi uống năng lượng ngay | Cả hai trừ đúng 1; ô máu và ô năng lượng mỗi ô một vòng hồi riêng, đếm từ lúc uống loại đó (PD-1195) | e2e |
| AC-VP-2-1 | Đang trong ván | Mở bảng bằng từng cách ở mục 2 | Bảng hiện đúng 5 món: hình, số còn lại; món số 0 mờ; món đang gắn ở nút này được đánh dấu | e2e 4 cách |
| AC-VP-2-2 | Bảng đang mở | Chọn một món (kể cả món số 0) | Nút đổi hình, số ngay; bảng đóng; **không dùng** món, không trừ | e2e |
| AC-VP-2-3 | Chọn món đang ở nút kia | — | Hai nút đổi chỗ | vitest |
| AC-VP-2-4 | Giữ nút ≥ 0,5 s (cảm ứng, phím, tay cầm) | Nhả | Không dùng món; nhả trước 0,5 s thì dùng đúng một lần | vitest + e2e |
| AC-VP-2-5 | Bảng đang mở | Quái đánh, thời gian trôi, đi bằng cần / phím đi | Ván vẫn chạy, bé vẫn đi và đánh được | e2e |
| AC-VP-2-6 | Bảng đang mở | Bấm ra ngoài / rời chuột / mở Balo / Tạm dừng / bé ngã | Bảng đóng, không đổi lựa chọn | e2e |
| AC-VP-3-1 | 667×375 và 932×430, tay phải và tay trái, có vùng an toàn | Hiện hai nút và bảng | Nút ≥ 52 px; hai nút không đè J/K/L/␣, E, Giúp, Balo, Dừng, **vòng cần ảo nhìn thấy** (PD-1199); bảng nằm trọn màn, không đè J/K/L/␣ và E; không cuộn | e2e đo hộp + ảnh |
| AC-VP-3-6 | iPad 1024×768, 1180×820, cảm ứng, tay phải và tay trái | Chạm hoặc giữ trên ô 2 (kể cả phần nằm trong nửa màn nhận cần ảo); rồi chạm ngay ngoài mép ô | Trên ô: ô nhận (dùng / mở bảng), cần ảo không khởi động; ngoài ô: cần ảo khởi động, không món nào bị dùng. Ô cách vòng cần nhìn thấy ≥ 16 px (PD-1199) | e2e đo hộp |
| AC-VP-3-7 | Máy cảm ứng | Đặt ngón ngoài nút, cách mép ô 2 px, rồi kéo | Điểm nằm trong vùng cần: bé đi, ô không giành ngón. Điểm ngoài vùng cần: ô không nhận, không bật bảng, bé không cần đi (PD-1212) | e2e |
| AC-VP-3-2 | Máy tính, không cảm ứng | Vào ván | Hai ô vật phẩm trên HUD, ghi phím H, U (tay cầm ghi L2, L1); bấm và rê được | e2e |
| AC-VP-3-3 | Bé chưa đọc chữ | Nhìn nút và bảng | Hiểu được chỉ bằng hình và số: mỗi món một hình khác nhau, nút có dấu nhỏ «đổi được»; không chữ bắt buộc | Designer + ảnh |
| AC-VP-3-4 | Giảm chuyển động | Mở / đóng bảng | Bảng hiện và tắt thẳng, không trượt, không nhấp nháy | ảnh |
| AC-VP-3-5 | Cài đặt «Nút cảm ứng: Tắt», có bàn phím | Giữ H hoặc U ≥ 0,5 s | Bảng đổi món vẫn hiện, chọn bằng ← → và thả phím để chốt như mục 2; nhả trước 0,5 s thì dùng đúng một lần (PD-1187) | e2e |
| AC-VP-4-1 | Đã chọn hai món, hai nhân vật trên cùng máy | Tải lại game, đổi nhân vật | Mỗi nhân vật nhớ lựa chọn riêng; bản lưu **không đổi** (lưu trên máy, không đồng bộ sang máy khác) | vitest + e2e |
| AC-VP-4-2 | Chơi chung 2–6 bé | Một bé mở bảng, đổi, dùng | Bạn không thấy bảng, không tin mạng mới; dùng món theo đường đang có; máy bản cũ chơi chung bình thường | e2e bản cũ + mới |
| AC-VP-4-3 | Khách, chủ phòng đang mất sóng | Dùng món | «Chờ chủ phòng», món còn nguyên (như bình hiện nay) | e2e |
| AC-VP-4-4 | Phòng Thử | Dùng món bằng nút, H / U, L2 / L1 | Không món nào dùng được, không trừ; không nơi nào khác cấm bình máu, bình năng lượng ở các chế độ đang mở (PD-1200) | e2e |
| AC-VP-4-6 | Cốt truyện, Tự do, nhiệm vụ đội, Xe Mỏ (cả một mình), Giữ Cổng, Giữ Đèn, đường tính giờ | Uống bình máu / năng lượng | Dùng được như trước, theo lượt chờ mục 2 (PD-1200). Đua Kỷ Lục (bản sau) theo `US-DUA-KY-LUC.md`: không bình | e2e |
| AC-VP-4-7 | Màn tính giờ có bóng ma (đường đua, phòng bẫy, xe tốc hành, mê cung nhanh) | Dùng giày gió bằng nút, phím, tay cầm, Balo | Không dùng, không trừ; tốc độ không đổi (PD-1200) | vitest |
| AC-VP-4-8 | Phòng Đố Vui (không quái) | Dùng đèn, giày, khiên bằng mọi cách | Không dùng, không trừ, như ở Làng (PD-1200) | vitest |
| AC-VP-4-5 | Một mình: Balo và «Giúp bạn». Chơi chung: «Giúp bạn», chạm Balo giữa ván | Dùng | Một mình: Balo dùng món như cũ. Chơi chung: «Giúp bạn» như cũ; chạm Balo chỉ hiện 🔒, Balo không mở, không trừ món (K-545, PD-1201). Không phụ thuộc món gắn ở hai ô | e2e 1 máy + 2 máy |
| AC-VP-5-1 | Vừa uống máu (một mình) | Bấm lại máu trong 25 s; sau đó sau 25 s | Trong 25 s: không trừ, báo số giây còn lại của máu; đủ 25 s: uống được. Năng lượng y như vậy, không ảnh hưởng nhau. Tạm dừng không tính giờ (PD-1195) | vitest + e2e |
| AC-VP-5-2 | Chơi chung, chủ phòng | Uống máu rồi năng lượng | Như 1-5 và 5-1; bạn trong phòng không bị khoá lượt nào | e2e 2 máy |
| AC-VP-5-3 | Chơi chung, khách | Uống máu rồi năng lượng; bấm lại từng loại trong 25 s | Như 1-5 và 5-1; chủ phòng áp đúng một lần mỗi món | e2e 2 máy |
| AC-VP-5-4 | Máu đang chờ | Gỡ máu khỏi ô, đổi sang ô kia, gắn lại, hoặc dùng máu từ Balo (một mình) | Vòng hồi đi theo loại máu, số giây không đổi; không lấy được thêm lượt. Ô gắn loại không chờ thì không có vòng (PD-1195) | vitest + e2e |
| AC-VP-6-1 | Giày gió hoặc khiên đang tác dụng; có ≥ 2 món | Bấm lại cách 0, 50, 600, 3000 ms bằng nút, phím H / U, tay cầm L2 / L1, Balo (một mình, chủ phòng, khách) | Tổng chỉ trừ 1; hạn không đổi; 0 lỗi console (PD-1196) | vitest + e2e |
| AC-VP-6-2 | Giày / khiên đã hết hạn, hoặc khiên đã vỡ | Bấm | Dùng được, trừ 1 | vitest |
| AC-VP-6-3 | Đèn còn sáng | Bấm lại bằng mọi cách | Không trừ (như hiện nay) | vitest |
| AC-VP-6-4 | Bé ở Làng (một mình hoặc Làng chung), có đèn, giày, khiên | Bấm bằng mọi cách | Không trừ, không hiệu ứng; bình máu, năng lượng giữ luật hiện nay (PD-1197) | vitest + e2e |

**Ghi chú (PD-1186, 1188):** lỗi cũ (khách chơi chung không có lượt chờ bình, uống liên tục được) đã vá ở thẻ K-260101-367 (`feat/103-item-slots` @ `b931fba7`, chưa gộp): khách chờ 25 s như chủ phòng (từ PD-1195: 25 s riêng từng loại). Chủ phòng không kiểm lại lượt chờ của khách, nên máy khách còn chạy bản cũ vẫn uống liên tục tới khi tải bản mới: chấp nhận (PD-1188).

## 4. Ngoài phạm vi
Vật phẩm mới, đổi số cân bằng hay thời gian hồi, hộp may rủi, tác dụng cho La bàn / Bùa ổn định, bản thử 3D, chọn món ngoài ván.

## 5. Ước công (ước, chưa đo)
| Vai | Việc | Agent-ngày |
|---|---|---|
| Designer | bảng 5 món, hai nút ở 667 / 932 / máy tính, dấu «đổi được» | 0,5 |
| Dev FE | hai ô + bảng (nới `potionPick`) 0,75 · giữ phím / tay cầm 0,5 · HUD máy tính 0,25 | 1,5 |
| QC | ca + e2e khoảng 20 ca | 0,5 |
| Tester | chạy, thêm khoảng 1,5–3 giờ trình duyệt | 0,5 |

Đụng `TouchControls`, `HudScene`, `InputMap`, `gamepadMap`, `MazeScene`: chạy lại bài HUD và tay cầm.

## 6. Hỏi chủ dự án (không chờ; làm theo mặc định)
| # | Câu | Mặc định |
|---|---|---|
| H-e | Cặp mặc định (máu, năng lượng) có tách lượt chờ không? | **Đã trả lời: tách** (duyệt 02/01 21:07, PD-1195) |
| H-f | La bàn đom đóm và Bùa ổn định chưa có tác dụng. Có cần bày trong bảng dạng khoá không? | Không bày: chưa bản nào có kế hoạch làm tác dụng |

## 7. Đo độ khó sau khi tách lượt chờ (PD-1195)
Game **dễ hơn** (suy luận, chưa đo): trong 25 s bé dùng được cả bình máu và bình năng lượng. Giá, số bình, lượng hồi giữ nguyên.

**Cần đo:** thêm cho bot luật uống (máu < 35 %, năng lượng < 20 %); so chung / tách, cùng hạt: boss vùng 4 và 5, 6 nghề, ≥ 3 hạt (≈ 72 trận). **Ngưỡng đạt:** thời gian hạ boss không nhanh hơn quá 10 %, số lần ngã không giảm quá một nửa. Không đạt thì PO báo chủ dự án kèm số, không tự bỏ phần đã duyệt. Ước thêm: bộ đo 0,5 agent-ngày + 1 giờ máy.

## Lịch sử
- v1.00 · 2027-01-02 · (PO) Mia · bản đầu, K-260101-362: 20 AC (PD-1177..1182).
- v1.01 · 2027-01-02 · (PO) Mia · mặc định máu + năng lượng (PD-1183), không thêm câu nhắc đèn (PD-1184), AC 1-1, 1-2, 1-4, 1-5, +mục 7 phương án H-e (PD-1185). 20 AC. K-260101-366.
- v1.02 · 2027-01-02 · (PO) Mia · AC-1-5: mọi bé chờ 25 s (b931fba7, PD-1186); +AC-VP-3-5 bảng đổi khi tắt nút cảm ứng (PD-1187); khách bản cũ chấp nhận (PD-1188). 21 AC. K-260101-371.
- v1.03 · 2027-01-02 · (PO) Mia · tách lượt chờ máu / năng lượng (chủ dự án duyệt, PD-1195); món còn tác dụng không trừ (PD-1196); Làng không trừ đèn, giày, khiên (PD-1197); AC 1-4, 1-5, +5-1..5-4, 6-1..6-4; mục 7 thành phép đo. 29 AC. K-260101-413.
- v1.04 · 2027-01-02 · (PO) Mia · K-394: vùng cần ảo (AC-3-1, +3-6, PD-1199); chế độ nào dùng được món (AC-4-4, +4-6..4-8, PD-1200); Balo khi chơi chung (AC-4-5, PD-1201). 33 AC. K-260101-420.
- v1.05 · 2027-01-02 · (PO) Mia · AC-4-7 hết TẠM: đo 70 lượt, giày làm nhanh hơn 12,5 % (PD-1210). K-260101-435.
- v1.06 · 2027-01-03 · (PO) Mia · +AC-VP-3-7 (PD-1212). K-260101-458.
