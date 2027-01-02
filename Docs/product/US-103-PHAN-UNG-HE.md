Phiên bản: v1.04 · 2027-01-02

# 1.0.3 · Phản Ứng Hệ (#17) · User Story + AC Dev-Ready

Thẻ K-260101-260 · (BA) Kane (BA-2). Mia đã chốt câu mở (v1.01), chờ Ben ước. Chỉ tài liệu và bài đo tạm.

**Story:** là bé, con muốn chiêu của con chạm chiêu khác thì nổ ra trò mới, để thử ghép và rủ bạn ghép cùng.

## 0. Nguồn, phạm vi, luật

Nguồn đọc 02/01: `origin/docs/us-093` @ `fa521786` (`PLAN-100-103.md` v1.11 #17, `GAMEPLAY-NEXT-PLAN.md` 3.3 F1, `GAMEPLAY-NEXT-TECH.md` câu 3, `EST-098-103.md`, PD-656, 749, 757). Mã: `origin/wk/102-int` @ `f7ecec5b`.

**Hiện trạng:** chưa có dòng mã nào (không có `reaction`, không lưu hệ trúng gần nhất trên quái). Nền cần: `US-103-BAT-HE.md` (#15) và ván 4–6 bé (#20) vì cùng đụng `world.ts`.

**Trong phạm vi:** đúng sáu phản ứng ở F1. **Ngoài phạm vi:** cặp mới, phản ứng lên trùm, chuỗi phản ứng gọi phản ứng, điểm thưởng / sưu tầm phản ứng.

**Luật cứng:** không RNG; golden không đổi (cờ `elements` tắt thì không ghi trạng thái); ≤ 1 phản ứng mỗi quái mỗi 2 s; hình trước chữ; giảm chuyển động; không trái tim, không máu.

## 1. Luật chung [TẠM]

Quái nhớ hệ chiêu trúng gần nhất và lúc trúng. Chiêu **hệ khác** trúng trong **3 s** và đúng cặp thì nổ phản ứng; hai chiêu của một bé hay của hai bé đều được. Phản ứng không chí mạng, không khắc chế, không gọi phản ứng khác, không nạp cỗ máy Lối, không tính là đòn thường. Trùm: không. Đòn kích nổ vẫn được nhớ làm hệ trúng gần nhất của quái đó (hết khoá mà còn trong 3 s thì hệ khác đúng cặp nổ tiếp); đòn của phản ứng, kể cả tia nảy, không được nhớ (PD-1137).

| # | Cặp | Tên [TẠM] | Tác dụng (H = sát thương đòn vừa kích, trước khắc chế) | Một bé tự làm được |
|---|---|---|---|---|
| R1 | Lửa + Băng-Nước | Hơi Nước | +0,4 × H; quái hoa mắt 0,8 s | Pháp sư |
| R2 | Gió + Lửa | Cuộn Lửa | +0,6 × H mọi quái trong 1,5 ô | không (cần 2 bé) |
| R3 | Sét + Băng-Nước | Giật Lan | 0,5 × H nảy tới tối đa 2 quái gần quái bị kích nhất, trong 3 ô quanh nó; không nảy nối tiếp (PD-1136) | Pháp sư |
| R4 | Ám + Sinh Vật | Thú Bóng | +0,4 × H; bé kích chạy nhanh +20 % trong 3 s | không |
| R5 | Gió + Độc dược | Bong Bóng Bay | +0,4 × H; lây 1 lớp độc cho quái trong 2 ô | không |
| R6 | Y dược + hệ bất kỳ | Thuốc Lâu | bé đang có bùa Dược Sĩ mà kích một phản ứng R1–R5 thì bùa dài thêm 2 s | Dược Sĩ khi có bạn hệ khác |

R6 viết vậy vì Y dược không đánh quái, nên không «chạm quái» được.

**Điều phải biết:** một bé chơi một mình chỉ Pháp sư ra được phản ứng (R1, R3). Câu F1 «dùng được một mình» **chưa đạt** cho năm nghề còn lại (Sát Thủ có Ám và Gió nhưng hai hệ đó không thành cặp). Thêm cặp là thêm luật, không tự thêm: đã chốt không thêm (PD-1086).

## 2. Bé nhìn vào đâu

| Lúc | Thấy | Nghe |
|---|---|---|
| Quái vừa trúng chiêu có hệ | hình hệ đó quay quanh quái 3 s (quái «đang chờ») | — |
| Đang nhắm quái đang chờ, nút có cặp | nút chiêu nhấp sáng + hai hình hệ ghép lại | — |
| Nổ phản ứng | một hình riêng cho mỗi phản ứng + hai hình hệ ghép to 0,8 s | một tiếng riêng |
| Đội: hai bé ghép | cả hai bé loé viền màu ghế của mình | tiếng cổ vũ sẵn có |
| Lần đầu | cẩm nang thêm một ô hình vào trang «bánh xe hệ» (đủ 6 ô thấy sẵn, chưa nổ thì mờ) | đọc tên khi chạm |

Quá 6 phản ứng trên màn trong 1 s thì gộp hình, vẫn tính đủ trong sim.

## 3. User Story và AC

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-103R-1-1 | F1 · PD-749 | `elements` bật, quái thường trúng chiêu hệ A | Chiêu hệ B đúng cặp trúng trong ≤ 3 s | Đúng một phản ứng theo bảng mục 1 | vitest bảng 5 cặp × 2 chiều |
| AC-103R-1-2 | F1 | Cùng hệ, hoặc cặp ngoài bảng, hoặc quá 3 s | Trúng | Không phản ứng; hệ nhớ thay bằng hệ mới | vitest |
| AC-103R-1-3 | EST #17 | Quái vừa phản ứng | Trúng cặp khác trong 2 s | Không phản ứng | vitest |
| AC-103R-1-4 | TECH câu 3 | Cùng hạt, cùng lệnh bấm | Chạy hai lần | Giống từng bit; 0 lượt gọi RNG thêm | vitest |
| AC-103R-1-5 | luật mục 1 | Trùm; đòn thường; pet; đòn cỗ máy; chính phản ứng | — | Không đặt hệ nhớ, không nổ | vitest |
| AC-103R-1-6 | R6 | Bé có bùa Dược Sĩ | Bé đó kích R1–R5 | Bùa dài thêm 2 s, tối đa một lần mỗi phản ứng, không quá gấp đôi thời gian gốc | vitest |
| AC-103R-1-7 | luật cứng | Cờ `he` tắt | golden, bitparity | Không đổi một bit | vitest `--maxWorkers=1` |
| AC-103R-2-1 | G2 | Quái đang chờ | Nhìn | Hình hệ quay quanh; hết 3 s thì tắt | e2e ảnh |
| AC-103R-2-2 | G2 | Phản ứng nổ | — | Sáu hình và sáu tiếng phân biệt được; 0 chữ, 0 số thêm | e2e + Dom soát |
| AC-103R-2-3 | Luật giao diện | Giảm chuyển động | — | Hình tĩnh hiện rồi mờ, không xoay, không rung màn | e2e |
| AC-103R-2-4 | hiệu năng | 6 bé, 40 quái, liên tục phản ứng | Đo bench | Bước sim không chậm quá 10 % so phản ứng tắt | bench |
| AC-103R-2-5 | PD-1174 | Phản ứng bật; quái đang nhắm đang chờ hệ A; một nút chiêu có hệ B đúng cặp, đã mở, hết hồi, đủ mana | Nhìn nút (cảm ứng và phím) | Nút nhấp sáng và hiện hai hình hệ ghép; nút khác không đổi | vitest + e2e 2 khổ |
| AC-103R-2-6 | PD-1174 | Một trong: chiêu đang hồi · thiếu mana · chiêu chưa mở · không hệ hoặc không đúng cặp · quái đang khoá 2 s sau phản ứng · hệ chờ đã quá 3 s · không nhắm quái nào · phản ứng tắt | Nhìn nút | Không nhấp, không hình ghép; điều kiện hết thì theo AC-103R-2-5 | vitest từng trường hợp |
| AC-103R-2-7 | Luật giao diện · PD-1174 | Giảm chuyển động, đủ điều kiện 2-5 | Nhìn nút | Sáng đứng yên, vẫn có hai hình hệ | e2e ảnh |
| AC-103R-2-8 | PD-1173, 1175 | Mỗi nhân vật (trên máy này), lần đầu thấy một phản ứng nổ; «Đọc to» bật, không tắt tiếng | — | Đọc V1 «Hai màu gặp nhau, nổ vui chưa!» đúng một lần; không hộp, không dừng ván, không cắt câu đang đọc; chưa đọc được thì lần nổ sau. «Đọc to» tắt: không đọc, không đánh dấu | vitest |
| AC-103R-3-1 | mẫu `eng` | Phòng 2–6 bé đủ cờ `he` | Hai bé khác hệ đánh một quái | Một phản ứng, mọi máy thấy | vitest snapshot + e2e |
| AC-103R-3-2 | mẫu `eng` | Có máy thiếu cờ khả năng phản ứng (`hx`) | Bắt đầu ván | Cả ván tắt phản ứng, hệ vẫn theo AC-103E-3 | vitest relay |
| AC-103R-3-3 | PD-703 | Đổi chủ / vào giữa ván | — | Không nổ lại phản ứng cũ; hệ nhớ mất cùng lắm một lần, không crash | vitest |

> **Bản 3D (PD-1164):** AC-103R-2-1..2-3 chỉ áp cho bản 2D ở 1.0.3. Bản thử 3D chỉ mở bằng `?r3d` trên đường dẫn, không có lối vào trong game; giữ hai hình hệ lúc nổ, phần còn lại làm khi 3D thành bản chơi thật.

## 4. Hình, giọng

| Hình cần vẽ | Số | Ai |
|---|---|---|
| Hiệu ứng nổ R1–R5 (R6 dùng lại vòng bùa + mũi tên) | 5 | Dom |
| Khung ghép hai hình hệ (1 khung, dùng lại hình #15) | 1 | Dom |
| Ô phản ứng trong cẩm nang | dùng lại 5 hình trên | — |
| **Tối đa** | **6** | |

Tiếng hiệu ứng: 5.

| Mã | Câu giọng [TẠM] |
|---|---|
| V1 | «Hai màu gặp nhau, nổ vui chưa!» (lần đầu) |
| V2–V6 | tên: «Hơi Nước», «Cuộn Lửa», «Giật Lan», «Thú Bóng», «Bong Bóng Bay» |
| V7 | «Thuốc Lâu» |

## 5. Số và cách đo

Lệnh ở `US-103-BAT-HE.md` mục 7 (nhánh `react`, chung hạt với `base` và `elem`, `K_FORCE=all`): 180 ván thêm, ≈ 18 phút khi tải 30–39 (ước). Đổi độ mạnh: `K_REACT=0.4|0.6|0.9`.

**Giới hạn của bài đo:** nhánh `react` là bản mô phỏng tạm, mọi cặp cộng 0,6 × H một quái, chỉ R1 có choáng; chưa có nổ vùng, nảy, chạy nhanh, lây độc. Đủ để biết cỡ; sau khi Dev làm xong phải đo lại bằng mã thật (`K_ARMS=base,elem` trên nhánh có phản ứng, thêm một tuỳ chọn tắt phản ứng để đối chứng: Dev thêm `WorldOptions.reactions`).

| Ngưỡng (so `elem`, cùng hạt) | Đạt |
|---|---|
| Pháp sư một bé, trung vị 5 vùng | thời gian ≥ 0,92 × |
| Nghề không tự ra phản ứng | trùng số `elem` |
| Đội 3 bé, trung vị mỗi vùng | thời gian ≥ 0,85 × |
| Đội 6 bé, Đầm | thời gian ≥ 0,85 ×, bước sim theo AC-103R-2-4 |
| Tần suất ở ván đội (để bé thật sự thấy) | ≥ 1 phản ứng mỗi 60 s |

Vượt thì hạ hệ số cộng (0,4 / 0,6 / 0,5) theo bậc 0,1; không hạ số chiêu nghề.

## 6. Ước công, cắt

| Việc | Agent-ngày |
|---|---|
| Sim: nhớ hệ, 6 luật, snapshot, cờ `hx` | 3 (Dev BE) |
| Hình trên màn, nút sáng, cẩm nang, tiếng | 2 (Dev FE) |
| Hình | 2 (Dom) |
| **Tổng Dev** | **5** (khớp EST) |

Cắt nếu trễ, theo thứ tự: ô cẩm nang → nút nhấp sáng → R6 → R4, R5, R2 (còn R1, R3; khi đó chỉ Pháp sư có trò, **nên dời cả mục** thay vì cắt tới đây).

## 7. Rủi ro với cân bằng ba nghề cũ

| Rủi ro | Mức | Đỡ bằng |
|---|---|---|
| Pháp sư được thêm một nguồn sát thương mà Hộ vệ, Xạ thủ một mình không có | Vừa (đúng ý «Pháp sư trội», nhưng phải giữ trong ngưỡng) | ngưỡng mục 5 |
| Đội nhiều bé khác hệ dọn màn nhanh hẳn | Cao | 2 s mỗi quái; ngưỡng 0,85 |
| Đầy hiệu ứng, bé nhỏ rối, máy yếu giật | Vừa | gộp hình; bench |
| Đổi sau khi đã cân #15 → đo lại toàn bộ | Vừa | đo chung một lượt |
| Độ tin ước công thấp (EST 55 %) | Cao | van PD-757: cho dời |

## 8. Câu đã chốt

Không còn câu mở.

| # | Câu | Đã chốt | PD |
|---|---|---|---|
| Q-1 | Thêm cặp phản ứng cho nghề chơi một mình? | Không thêm (mặc định của Kane): một bé chỉ Pháp sư tự ra phản ứng (R1, R3). Câu F1 «dùng được một mình» chưa đạt cho năm nghề còn lại; ghi là giới hạn đã biết. | PD-1086 |
| Q-2 | Trùm có phản ứng? | Không. | PD-1087 |
| Q-3 | Tên sáu phản ứng và câu giọng V1..V7? | Nhận tên và câu ở mục 1, 4. | PD-1088 |
| Q-4 | Chờ nền 4–6 bé (#20) mới làm? | Có: dựng trên nhánh đã có #20, sau #15 và #35b. | PD-1089 |

## Lịch sử

- v1.00 · 2027-01-02 · (BA) Kane · bản đầu, thẻ K-260101-260.

- v1.01 · 2027-01-02 · (PO) Mia · PD-1086..1089; một bé chơi một mình theo mặc định của Kane. K-260101-262.
- v1.02 · 2027-01-02 · (PO) Mia · PD-1136 (R3: 2 quái gần nhất, không nối tiếp), PD-1137 (đòn kích nổ được nhớ). K-260101-323.
- v1.03 · 2027-01-02 · (PO) Mia · PD-1164: bản 3D không cần hình quay, tiếng, viền ở 1.0.3. K-260101-346.
- v1.04 · 2027-01-02 · (PO) Mia · AC-103R-2-5..2-8: nút chiêu nhấp sáng và câu lần đầu (PD-1173..1175), K-260101-356.
