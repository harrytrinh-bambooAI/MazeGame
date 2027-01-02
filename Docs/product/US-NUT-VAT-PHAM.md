Phiên bản: v1.00 · 2027-01-02

# Hai nút vật phẩm trong ván, đổi món bằng bảng chọn · User Story + AC

Thẻ K-260101-362 · (PO) Mia. Bản đích: **1.0.3** (PD-1182). Chỉ tài liệu, chưa sửa mã, chưa chạy test. Mã đọc: `origin/wip/103-next` @ `cf2701a1`.

## 0. Lời chủ dự án (02/01 18:44, nguyên văn)
«các nút dùng vật phẩm khi hover vào sẽ có thể đổi vật phẩm cần dùng, nên mở ra một pop-up để thay thế vật phẩm cần dùng như dùng máu, dùng mana, dùng đèn đom đóm, dùng các cái khác nữa, và sẽ có được dùng 2 vật phẩm một lúc, 2 nút vừa một phẩm.»
Cách hiểu (giọng đọc): hai nút, mỗi nút một vật phẩm.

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
- **Nút 1** thay nút bình, **nút 2** thay nút đèn, đúng chỗ cũ. Mặc định: nút 1 = Bình hồi phục (hoặc loại bé đã chọn trước đây), nút 2 = Đèn lồng. Cả hai **luôn hiện**, kể cả khi số bằng 0.
- Không hai nút cùng một món: chọn món đang ở nút kia thì **hai nút đổi chỗ**.
- Dùng món: luật từng món giữ nguyên (hồi bình, đèn đang sáng thì không trừ, giày / khiên «chưa cần» thì để dành).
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
| AC-VP-1-1 | Nhân vật chưa chọn gì | Vào ván | Hai nút: Bình hồi phục và Đèn lồng, mỗi nút icon + số | e2e |
| AC-VP-1-2 | Nhân vật đã chọn «năng lượng» ở bản cũ | Vào ván | Nút 1 là Bình năng lượng | vitest |
| AC-VP-1-3 | Số của món = 0 | Nhìn, bấm | Nút mờ, số 0, vẫn hiện; bấm không trừ gì, không lỗi; bảng vẫn mở được | e2e |
| AC-VP-1-4 | Đủ món | Bấm nút 1 rồi nút 2 trong < 1 s (Máu + Đèn) | Cả hai tác dụng, mỗi món trừ đúng 1 | e2e |
| AC-VP-1-5 | Nút 1 máu, nút 2 năng lượng | Dùng một món | Cả hai nút cùng hiện vòng hồi 25 s; bấm nút kia không trừ món | e2e |
| AC-VP-2-1 | Đang trong ván | Mở bảng bằng từng cách ở mục 2 | Bảng hiện đúng 5 món: hình, số còn lại; món số 0 mờ; món đang gắn ở nút này được đánh dấu | e2e 4 cách |
| AC-VP-2-2 | Bảng đang mở | Chọn một món (kể cả món số 0) | Nút đổi hình, số ngay; bảng đóng; **không dùng** món, không trừ | e2e |
| AC-VP-2-3 | Chọn món đang ở nút kia | — | Hai nút đổi chỗ | vitest |
| AC-VP-2-4 | Giữ nút ≥ 0,5 s (cảm ứng, phím, tay cầm) | Nhả | Không dùng món; nhả trước 0,5 s thì dùng đúng một lần | vitest + e2e |
| AC-VP-2-5 | Bảng đang mở | Quái đánh, thời gian trôi, đi bằng cần / phím đi | Ván vẫn chạy, bé vẫn đi và đánh được | e2e |
| AC-VP-2-6 | Bảng đang mở | Bấm ra ngoài / rời chuột / mở Balo / Tạm dừng / bé ngã | Bảng đóng, không đổi lựa chọn | e2e |
| AC-VP-3-1 | 667×375 và 932×430, tay phải và tay trái, có vùng an toàn | Hiện hai nút và bảng | Nút ≥ 52 px; hai nút không đè J/K/L/␣, E, Giúp, Balo, Dừng, cần ảo; bảng nằm trọn màn, không đè J/K/L/␣ và E; không cuộn | e2e đo hộp + ảnh |
| AC-VP-3-2 | Máy tính, không cảm ứng | Vào ván | Hai ô vật phẩm trên HUD, ghi phím H, U (tay cầm ghi L2, L1); bấm và rê được | e2e |
| AC-VP-3-3 | Bé chưa đọc chữ | Nhìn nút và bảng | Hiểu được chỉ bằng hình và số: mỗi món một hình khác nhau, nút có dấu nhỏ «đổi được»; không chữ bắt buộc | Designer + ảnh |
| AC-VP-3-4 | Giảm chuyển động | Mở / đóng bảng | Bảng hiện và tắt thẳng, không trượt, không nhấp nháy | ảnh |
| AC-VP-4-1 | Đã chọn hai món, hai nhân vật trên cùng máy | Tải lại game, đổi nhân vật | Mỗi nhân vật nhớ lựa chọn riêng; bản lưu **không đổi** (lưu trên máy, không đồng bộ sang máy khác) | vitest + e2e |
| AC-VP-4-2 | Chơi chung 2–6 bé | Một bé mở bảng, đổi, dùng | Bạn không thấy bảng, không tin mạng mới; dùng món theo đường đang có; máy bản cũ chơi chung bình thường | e2e bản cũ + mới |
| AC-VP-4-3 | Khách, chủ phòng đang mất sóng | Dùng món | «Chờ chủ phòng», món còn nguyên (như bình hiện nay) | e2e |
| AC-VP-4-4 | Nơi nay cấm hoặc không hiện nút bình | Vào đó | Hai nút cũng không hiện hoặc không dùng được, đúng như nút bình | e2e |
| AC-VP-4-5 | Nút «Giúp bạn», Balo | Dùng như cũ | Không đổi, không phụ thuộc lựa chọn ở hai nút | vitest |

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
| H-e | Máu và năng lượng đang chung 25 s hồi nên không uống cùng lúc được. Có tách ra không? | Không tách (giữ cân bằng); hai nút vẫn dùng cùng lúc được với các cặp khác |
| H-f | La bàn đom đóm và Bùa ổn định chưa có tác dụng. Có cần bày trong bảng dạng khoá không? | Không bày: chưa bản nào có kế hoạch làm tác dụng |

## Lịch sử
- v1.00 · 2027-01-02 · (PO) Mia · bản đầu, K-260101-362: 20 AC (PD-1177..1182).
