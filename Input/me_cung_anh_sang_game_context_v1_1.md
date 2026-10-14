# MÊ CUNG ÁNH SÁNG
## Game Context & Concept Design — Phiên bản 1.1

- **Ngày cập nhật:** 13/10/2026.
- **Đối tượng:** Trẻ từ lớp 1 trở lên.
- **Thể loại:** Nhập vai hành động 2D, khám phá mê cung, chiến đấu và giải đố.
- **Mục đích tài liệu:** Làm đầu vào thống nhất cho thiết kế game, nội dung, giao diện và phát triển phần mềm.
- **Trạng thái:** Bản thiết kế đề xuất; chưa phải cấu hình đã cân bằng bằng chơi thử.

> **Thay đổi chính trong phiên bản 1.1:** Tích hợp rơi đồ và tự động nhặt; balo không giới hạn ô; phân loại và tự bán có bảo vệ; cửa hàng đổi hàng ngẫu nhiên mỗi lần mở lại; tỉ lệ xuất hiện và giá trang bị hiếm; ghim món để tích góp; chế tạo mở bằng nhiệm vụ, sử dụng nguyên liệu thu thập từ boss.
>
> **Cách đọc:** Yêu cầu người dùng là các cơ chế sản phẩm cần giữ. Tên riêng, công thức, tỉ lệ, số lượng, giá và giải pháp triển khai trong tài liệu là phương án cơ sở để thử nghiệm, không phải số liệu thực tế hoặc kết quả nghiên cứu đã kiểm chứng.

---

## Mục lục

1. [Tầm nhìn và phạm vi](#1-tầm-nhìn-và-phạm-vi)
2. [Thế giới và vòng lặp chơi](#2-thế-giới-và-vòng-lặp-chơi)
3. [Điều khiển và chiến đấu cơ bản](#3-điều-khiển-và-chiến-đấu-cơ-bản)
4. [Ba nghề và chỉ số nhân vật](#4-ba-nghề-và-chỉ-số-nhân-vật)
5. [Cấp độ và kinh nghiệm](#5-cấp-độ-và-kinh-nghiệm)
6. [Kỹ năng và sách kỹ năng](#6-kỹ-năng-và-sách-kỹ-năng)
7. [Năm khu vực và tiến trình mở bản đồ](#7-năm-khu-vực-và-tiến-trình-mở-bản-đồ)
8. [Thiết kế và biến đổi mê cung](#8-thiết-kế-và-biến-đổi-mê-cung)
9. [Ngày đêm, tầm nhìn và điểm an toàn](#9-ngày-đêm-tầm-nhìn-và-điểm-an-toàn)
10. [Hệ thống quái và boss](#10-hệ-thống-quái-và-boss)
11. [Nhiệm vụ ngẫu nhiên và ba độ khó](#11-nhiệm-vụ-ngẫu-nhiên-và-ba-độ-khó)
12. [Trang bị, độ hiếm và bộ trang bị](#12-trang-bị-độ-hiếm-và-bộ-trang-bị)
13. [Rơi đồ, rương và tự động nhặt](#13-rơi-đồ-rương-và-tự-động-nhặt)
14. [Balo vô hạn, phân loại và tự bán](#14-balo-vô-hạn-phân-loại-và-tự-bán)
15. [Cửa hàng và hàng hóa ngẫu nhiên](#15-cửa-hàng-và-hàng-hóa-ngẫu-nhiên)
16. [Chế tạo và nguyên liệu từ boss](#16-chế-tạo-và-nguyên-liệu-từ-boss)
17. [Kinh tế và tính nhất quán của giao dịch](#17-kinh-tế-và-tính-nhất-quán-của-giao-dịch)
18. [Giao diện, hướng dẫn và trải nghiệm trẻ em](#18-giao-diện-hướng-dẫn-và-trải-nghiệm-trẻ-em)
19. [Nội dung bổ sung và động lực dài hạn](#19-nội-dung-bổ-sung-và-động-lực-dài-hạn)
20. [Phạm vi phát triển và dữ liệu cấu hình](#20-phạm-vi-phát-triển-và-dữ-liệu-cấu-hình)
21. [Tiêu chí nghiệm thu và các quyết định còn mở](#21-tiêu-chí-nghiệm-thu-và-các-quyết-định-còn-mở)

---

## 1. Tầm nhìn và phạm vi

### 1.1. Mô tả sản phẩm

**Mê Cung Ánh Sáng** là game nhập vai hành động 2D, góc nhìn từ trên xuống. Người chơi chọn một trong ba nghề, khám phá năm vùng đất bị biến thành những mê cung sống, chiến đấu với quái vật, giải cứu cư dân và khôi phục các nguồn ánh sáng đã thất lạc.

Trong mỗi hành trình, người chơi tìm đường, nhận nhiệm vụ, vượt bẫy, giải đố, thu thập chìa khóa và mở kho báu. Nhân vật mạnh lên qua cấp độ, kỹ năng, trang bị, bộ trang bị và pet. Đồ rơi được tự nhặt vào balo không giới hạn; đồ không cần thiết có thể được tự bán theo bộ lọc an toàn. Tiền dùng để mua hàng, còn nguyên liệu từ boss dùng để chế tạo theo công thức đã mở bằng nhiệm vụ.

Mê cung là trung tâm của trải nghiệm: đường đi, tầm nhìn, chướng ngại vật và lựa chọn khám phá phải có ý nghĩa, không chỉ làm nền cho việc đánh quái.

### 1.2. Các yêu cầu sản phẩm cần giữ

| Nhóm | Yêu cầu |
|---|---|
| Điều khiển | 2D, bàn phím, có nút đánh thường và sử dụng kỹ năng |
| Nhân vật | Ba nghề; có HP, mana, lên cấp và tự tăng chỉ số hợp lý |
| Giới hạn | Cấp nhân vật tối đa 50 cho toàn server; không có cấp sức mạnh ẩn vượt trần |
| Thế giới | Năm khu vực với khoảng cấp quái tăng dần; tìm đúng lối thoát để mở vùng tiếp theo |
| Kỹ năng | Tối đa ba gói phát triển lớn, mở tại cấp 20, 40 và 50 |
| Nhiệm vụ | Nhiệm vụ rõ ràng; 15 loại có biến thể Trung bình, Khó và Rất khó |
| Trang bị | Có cấp yêu cầu, thuộc tính, năm độ hiếm và hiệu ứng bộ |
| Khám phá | Maze có quy mô và độ phức tạp khác nhau, chìa khóa, câu đố, bẫy, tường biến đổi |
| Ngày đêm | Ban ngày 5 phút, ban đêm 5 phút; đêm giảm tầm nhìn nhưng luôn có mức nhìn tối thiểu |
| Đồ rơi | Quái, boss và rương cung cấp tiền, trang bị, sách; boss cung cấp nguyên liệu chế tạo |
| Balo | Không giới hạn số ô; tự nhặt và phân loại; hỗ trợ tự bán nhưng giữ đồ tốt và đồ hiếm |
| Cửa hàng | Danh sách hàng ngẫu nhiên làm mới mỗi lần mở lại; đồ tốt có tỉ lệ thấp và giá cao hơn |
| Chế tạo | Tính năng và công thức được mở bằng phần thưởng nhiệm vụ; cần nguyên liệu từ boss |
| Ngôn ngữ | Tiếng Việt trong giao diện, nhiệm vụ và hướng dẫn |

### 1.3. Giả định nền cho bản đầu

- PvE một người; kiến trúc có thể lưu hồ sơ trên server. Cụm từ “toàn server” không tự động mở rộng phạm vi thành MMO.
- Không PvP, không mua bán giữa người chơi và không tiền thật trong nền kinh tế của phiên bản này.
- Phong cách hoạt hình, chiến đấu không máu me, không hù dọa bất ngờ.
- Độ sâu nằm ở khám phá, cách dùng kỹ năng và chọn trang bị; tránh thao tác phức tạp hoặc bắt trẻ tính nhiều chỉ số.
- Mỗi phiên có điểm dừng tự nhiên và lưu tiến trình. Không phạt vì nghỉ chơi hoặc không đăng nhập.

## 2. Thế giới và vòng lặp chơi

### 2.1. Bối cảnh

Vương quốc Đom Đóm được bảo vệ bởi năm Đèn Trụ. Khi các Đèn Trụ mất ánh sáng, đường đi bắt đầu biến đổi, sinh vật trở nên hung hăng và cư dân bị mắc kẹt trong các mê cung.

Người chơi gia nhập **Đội Thám Hiểm Ánh Sáng**, đi qua năm vùng đất để giải cứu cư dân, khôi phục Đèn Trụ và tìm nguyên nhân khiến thế giới thay đổi.

Bối cảnh giải thích thống nhất cho pet phát sáng, tầm nhìn ban đêm, cổng sinh quái, tường chuyển động, cửa hàng của cư dân được cứu và xưởng chế tạo được khôi phục.

### 2.2. Vòng lặp chiến đấu và khám phá

```text
Điểm an toàn
  → nhận mục tiêu, chuẩn bị trang bị
  → vào mê cung
  → khám phá, chiến đấu, giải đố
  → tự nhận tiền, đồ, EXP và nguyên liệu
  → hoàn thành nhiệm vụ, tìm lối thoát
  → trở về hoặc sang chặng tiếp theo
  → nâng cấp, mua hàng, chế tạo
  → chọn hành trình mới
```

### 2.3. Vòng lặp kinh tế bổ sung

```text
Đánh quái → tự nhặt → tự phân loại → giữ đồ hữu ích / tự bán đồ đủ điều kiện
                                         ↓
                                       tích tiền
                                         ↓
                         mua món phù hợp hoặc món đã ghim

Đánh boss → nhận nguyên liệu bảo đảm và phần thưởng bổ sung
                                         ↓
                     hoàn thành nhiệm vụ mở xưởng / công thức
                                         ↓
                           chế tạo món có mục tiêu rõ ràng
```

Ba con đường nhận trang bị bổ trợ cho nhau: **đồ rơi tạo bất ngờ; cửa hàng tạo lựa chọn và mục tiêu tiết kiệm; chế tạo tạo tiến trình có thể chủ động hướng tới.** Không con đường nào được bắt buộc để vượt toàn bộ tuyến chính.

## 3. Điều khiển và chiến đấu cơ bản

### 3.1. Bố trí bàn phím đề xuất

| Thao tác | Phím |
|---|---|
| Di chuyển | WASD hoặc các phím mũi tên |
| Đánh thường | J |
| Kỹ năng thứ nhất | K |
| Kỹ năng thứ hai | L |
| Kỹ năng thứ ba | Space |
| Tương tác cửa, rương, nhân vật, cửa hàng | E |
| Dùng bình hồi phục | H |
| Balo, bản đồ, nhiệm vụ, nhân vật | Tab để mở và chuyển thẻ |
| Tạm dừng, cài đặt | Esc |

Tất cả phím được phép đổi. Các màn hình cửa hàng, balo và chế tạo phải thao tác được bằng bàn phím: chọn bằng phím hướng, xác nhận bằng Enter, trở về bằng Esc. Chuột là tùy chọn.

Hướng dẫn ban đầu chỉ giới thiệu di chuyển, đánh thường và tương tác. Phím kỹ năng xuất hiện khi kỹ năng được mở. Có tùy chọn hỗ trợ đánh lặp để giảm việc bấm liên tục.

### 3.2. Quy tắc chiến đấu

- Đánh thường không tiêu hao mana, kể cả Pháp sư. Kỹ năng sử dụng mana và có hồi chiêu.
- Đòn đánh xa hỗ trợ chọn mục tiêu theo hướng nhìn, trong tầm và không bị tường chặn. Người chơi vẫn chủ động bấm đánh.
- Quái có đòn chuẩn bị, âm thanh hoặc vùng báo trước phù hợp. Không gây sát thương xuyên tường ngoài cơ chế đã giải thích.
- Không bắt buộc combo bàn phím nhanh để hoàn thành tuyến chính.
- Khi HP về 0, nhân vật được giải cứu về điểm an toàn. Không mất cấp, tiền hoặc trang bị đã ghi nhận; chỉ phải thử lại phần thử thách chưa hoàn thành.

## 4. Ba nghề và chỉ số nhân vật

### 4.1. Các nghề

| Nghề | Vũ khí | Lối chơi | Ưu điểm | Giới hạn |
|---|---|---|---|---|
| **Hộ vệ** | Kiếm–khiên hoặc búa | Cận chiến, bảo vệ, đẩy lùi | HP và phòng thủ cao | Tầm đánh ngắn, cơ động vừa phải |
| **Xạ thủ** | Cung hoặc nỏ | Đánh xa, di chuyển, đặt bẫy | Cơ động, sát thương ổn định | Cần giữ khoảng cách |
| **Pháp sư** | Gậy phép | Phép diện rộng, khống chế | Mana lớn, xử lý nhóm quái | Chống chịu thấp hơn |

Kiếm–khiên là một món trong slot vũ khí, không phát sinh slot khiên riêng. Mỗi nghề phải tự hoàn thành được mọi nhiệm vụ chính. Nội dung có thể cho các nghề cách xử lý khác nhau, nhưng không khóa đường bắt buộc theo nghề.

### 4.2. Chỉ số và tăng trưởng tự động

| Chỉ số | Vai trò |
|---|---|
| HP | Khả năng chịu đòn trước khi được giải cứu |
| Mana | Nguồn lực sử dụng kỹ năng |
| Tấn công | Tăng sát thương, được kỹ năng chuyển thành loại sát thương phù hợp nghề |
| Phòng thủ | Giảm sát thương nhận theo công thức cân bằng của hệ thống chiến đấu |
| Tốc độ | Tốc độ di chuyển trong maze |

Nhân vật tự cộng chỉ số khi lên cấp, không có điểm tự phân phối. HP, mana, tấn công và phòng thủ có thể khởi đầu bằng công thức tuyến tính:

```text
Chỉ số cơ bản ở cấp L = Chỉ số cấp 1 + (L − 1) × Tăng trưởng của nghề
Chỉ số cuối = Cơ bản + Trang bị + Nội tại + Bộ trang bị + Hiệu ứng tạm thời
```

Thứ tự cộng, nhân và giới hạn chỉ số phải được quy định thống nhất trong cấu hình; không áp dụng nhiều lần cùng một hiệu ứng.

| Nghề | Ưu tiên tăng trưởng |
|---|---|
| Hộ vệ | HP và phòng thủ, sau đó tấn công, mana |
| Xạ thủ | Tấn công, HP, mana, phòng thủ; có tốc độ nền nhỉnh hơn |
| Pháp sư | Mana và tấn công, sau đó HP và phòng thủ |

Tốc độ dùng đường tăng trưởng riêng: đề xuất tăng khoảng 2% tốc độ nền tại cấp 10, 20, 30, 40 và 50. Phần tăng từ cấp và trang bị có trần cấu hình; hiệu ứng tạm thời cũng không được làm nhân vật vượt qua kiểm tra va chạm hoặc phá nhịp bẫy.

## 5. Cấp độ và kinh nghiệm

### 5.1. Giới hạn

Cấp nhân vật từ 1 đến 50. Tại cấp 50, EXP không tiếp tục tạo cấp hoặc chỉ số sức mạnh ẩn. Nội dung cuối game tập trung vào kỹ năng đã mở, khám phá, hoàn thiện trang bị và ngoại hình.

### 5.2. Đường cong EXP thử nghiệm

Không dùng trực tiếp `2^L` làm cấu hình mặc định: riêng bước 49 → 50 sẽ cần `562.949.953.421.312 EXP`. Đường cong này chỉ phù hợp để thử nghiệm riêng khi đã kiểm soát đồng thời phần thưởng, không nên đưa thẳng vào tiến trình người chơi.

Phương án cơ sở:

```text
EXP cần từ cấp L lên L+1 = 100 + 40L + 10L²
Áp dụng với 1 ≤ L < 50.
```

| Cấp hiện tại | EXP lên cấp tiếp theo |
|---:|---:|
| 1 | 150 |
| 10 | 1.500 |
| 20 | 4.900 |
| 30 | 10.300 |
| 40 | 17.700 |
| 49 | 26.070 |

Tổng EXP từ cấp 1 đến 50 theo công thức trên là **458.150**. Đây là phép tính của cấu hình đề xuất, không xác định trước tổng giờ chơi.

EXP đến từ chiến đấu, hoàn thành nhiệm vụ, giải đố và khám phá lần đầu. Khi thử nghiệm phải đo cả EXP nhận trong một hành trình và thời gian hoàn thành, không chỉ nhìn lượng EXP cần lên cấp.

## 6. Kỹ năng và sách kỹ năng

### 6.1. Các mốc phát triển

“Ba bộ kỹ năng” được chuẩn hóa thành **ba gói phát triển cộng dồn theo nghề**. Mỗi gói chứa một kỹ năng chủ động và một nội tại. Không phải ba nghề phụ và không phải hiệu ứng bộ trang bị.

| Cấp | Mở khóa |
|---:|---|
| 1 | Đánh thường và đặc điểm nghề |
| 3 | Kỹ năng nhập môn trên phím K |
| 10 | Nhiệm vụ nhận pet đầu tiên, phần thưởng bảo đảm |
| 20 | Gói I, nâng kỹ năng nhập môn thành phiên bản hoàn chỉnh |
| 40 | Gói II, thêm kỹ năng chủ động trên phím L |
| 50 | Gói III, thêm kỹ năng chủ động trên phím Space |

Kỹ năng nhập môn không tạo gói thứ tư; nó được thay thế/nâng cấp trong gói I. Nhân vật tối đa có ba kỹ năng chủ động gắn phím ngoài đánh thường.

### 6.2. Gói kỹ năng theo nghề

| Nghề | Cấp 20 — Gói I | Cấp 40 — Gói II | Cấp 50 — Gói III |
|---|---|---|---|
| Hộ vệ | **Khiên Sao:** dựng khiên, phản công; nội tại tăng HP | **Bước Chân Sấm:** lao ngắn, đẩy lùi; nội tại giảm làm chậm | **Hộ Thần Ánh Sáng:** tạo vùng bảo vệ; nội tại tạo khiên định kỳ |
| Xạ thủ | **Tên Xuyên Lá:** bắn xuyên mục tiêu; nội tại tăng hiệu quả đánh xa | **Bẫy Dây Leo:** làm chậm theo vùng; nội tại tăng cơ động | **Mưa Sao:** tấn công diện rộng theo đợt; nội tại hỗ trợ hồi mana có giới hạn |
| Pháp sư | **Cầu Lửa:** sát thương vùng nhỏ; nội tại tăng mana | **Vòng Băng:** khống chế khu vực; nội tại tăng hồi mana | **Bão Ánh Sáng:** phép diện rộng mạnh; nội tại giảm tiêu hao mana |

### 6.3. Sách kỹ năng

Kỹ năng cốt lõi mở bằng cấp và nhiệm vụ nghề, không phụ thuộc may mắn rơi sách. Sách dùng nâng bậc hoặc mở biến thể của kỹ năng trong gói tương ứng, không tạo thêm slot chủ động.

Sách trùng có thể đổi thành trang sách để ghép cuốn cần thiết. Sách chưa học, sách nâng cấp được và trang sách luôn nằm trong nhóm bảo vệ khỏi tự bán.

## 7. Năm khu vực và tiến trình mở bản đồ

### 7.1. Phân vùng

Các khoảng cấp không chồng lấn: **1–10, 11–20, 21–30, 31–40, 41–50**. Cấp quái trong khoảng là số nguyên bất kỳ, không bắt buộc tròn chục.

| Vùng | Cấp quái | Quy mô maze tham chiếu | Cơ chế | Boss tuyến chính |
|---|---:|---:|---|---|
| **Rừng Đom Đóm** | 1–10 | 25 × 25 ô | Chìa khóa, nhánh ngắn, bẫy rõ | Gấu Rêu, cấp 10 |
| **Mỏ Pha Lê** | 11–20 | 35 × 35 ô | Công tắc, xe mỏ, cửa pha lê | Cua Pha Lê, cấp 20 |
| **Đầm Lầy Sương** | 21–30 | 45 × 45 ô | Sương, nền chậm, cầu cần sửa | Nấm Khổng Lồ, cấp 30 |
| **Thành Cổ Bánh Răng** | 31–40 | 55 × 55 ô | Tường đổi chỗ, phòng xoay, bẫy chu kỳ | Hiệp Sĩ Máy, cấp 40 |
| **Lâu Đài Nhật Nguyệt** | 41–50 | 65 × 65 ô | Kết hợp cơ chế, ánh sáng và đường nhiều lớp | Rồng Nhật Thực, cấp 50 |

Kích thước áp dụng cho một maze tham chiếu, không phải toàn bộ khu vực. Maze lớn có thể chia thành các chặng và điểm an toàn. Mỗi vùng gồm tuyến chính và mê cung phụ chơi lại được.

### 7.2. Mở vùng tiếp theo

```text
Hoàn thành điều kiện mở cổng tuyến chính
  → tìm đúng lối thoát
  → tương tác xác nhận rời maze
  → mở vùng tiếp theo vĩnh viễn
```

Điều kiện mở cổng có thể là đánh boss, khôi phục Đèn Trụ hoặc thu thập chìa khóa. Chỉ tìm thấy một cửa chưa đủ nếu điều kiện của cửa chưa hoàn thành. Ngược lại, đánh boss nhưng chưa đi đến lối thoát cũng chưa mở vùng mới.

Thoát maze phụ không thay thế lối thoát tuyến chính. Cấp vùng là mức khuyến nghị; phương án cơ sở không thêm khóa cấp cứng nếu người chơi đã vượt được thử thách. Quái vùng cũ không tự tăng toàn bộ lên bằng cấp người chơi.

## 8. Thiết kế và biến đổi mê cung

### 8.1. Các thành phần

Maze gồm hành lang, phòng chiến đấu, nhánh khám phá, ngõ cụt có giá trị, phòng rương, câu đố, cửa khóa, công tắc, bẫy, điểm an toàn và lối thoát.

Độ khó tìm đường phụ thuộc số ngã rẽ, vòng nối, độ dài đường chính, độ dễ nhận biết của địa danh và số bước giải đố. Không chỉ tăng diện tích để tạo độ khó.

### 8.2. Tường và bẫy động

Maze có thể đổi một phần bố cục khi người chơi dùng công tắc, hoàn thành nhiệm vụ hoặc kích hoạt sự kiện. Tường di chuyển phải báo trước, không xuất hiện chồng lên nhân vật, NPC hộ tống hoặc vật phẩm nhiệm vụ.

Bẫy có dấu hiệu nhận biết và thời gian chuẩn bị. Các phòng đẩy vật thể hoặc đổi hướng cơ cấu có thao tác đặt lại, không để một lần thử sai phá hỏng toàn bộ hành trình.

### 8.3. Điều kiện không được vi phạm

- Luôn tồn tại cách hoàn thành xét theo cả vị trí, chìa khóa, trạng thái cửa, công tắc và nhiệm vụ; không chỉ kiểm tra có đường hình học tới đích.
- Chìa khóa không nằm sau chính cửa mà nó mở. Mục tiêu không nằm ở vị trí không thể tiếp cận bằng nghề hiện tại.
- Thay đổi tường không khóa vĩnh viễn đường cần thiết hoặc điểm an toàn. Khi bố cục không hợp lệ, hủy biến đổi hoặc khôi phục trạng thái trước.
- Bản đồ đã khám phá cập nhật các đoạn đường bị đổi. Địa danh chính giữ dấu hiệu nhận biết.
- Phần thưởng quan trọng đã sinh và ghi nhận không biến mất vì phòng đổi vị trí.

## 9. Ngày đêm, tầm nhìn và điểm an toàn

### 9.1. Chu kỳ

Một chu kỳ đầy đủ kéo dài **10 phút chơi trong maze**: 5 phút ban ngày, 5 phút ban đêm. Trong bản một người, đồng hồ dừng khi tạm dừng, ở màn hình quản lý hoặc thoát game.

| Trạng thái | Tầm nhìn tham chiếu | Quy tắc |
|---|---|---|
| Ban ngày | 8–10 ô | Tường vẫn che tầm nhìn |
| Đầu đêm | Thu hẹp dần trong 30–60 giây đầu của pha đêm | Báo trước bằng biểu tượng, chữ và ánh sáng |
| Ban đêm ổn định | Tối thiểu 4–5 ô | Không tiếp tục co vô hạn |

Bản đồ giữ các đường đã khám phá nhưng không hiện quái ngoài tầm nhìn. Đèn lồng, trụ đèn và pet có thể tăng vùng sáng. Không bắt buộc phải nhặt ngẫu nhiên một vật phẩm mới nhìn đủ để đi tiếp.

Câu đố tuyến chính không buộc trẻ đứng chờ pha ngày đêm. Cung cấp công tắc hoặc cơ chế thay thế khi trạng thái ánh sáng là điều kiện giải đố.

### 9.2. Điểm an toàn

Điểm an toàn dùng hồi HP/mana, lưu tiến trình, xem đồ và nhận hướng dẫn. Làng hoặc trại lớn có cửa hàng; xưởng xuất hiện sau nhiệm vụ mở khóa. Không nhất thiết điểm an toàn nhỏ nào cũng có đủ hai dịch vụ.

Quái và đòn đánh không vượt ranh giới bảo vệ. Người chơi ở trong vùng bảo vệ cũng không được đánh ra ngoài để gây sát thương miễn phí.

Tiến trình được lưu khi vào điểm an toàn và sau giao dịch/phần thưởng quan trọng. Nghỉ chơi không làm pet đói, nhiệm vụ suy giảm hoặc nhân vật tiếp tục chịu sát thương.

## 10. Hệ thống quái và boss

| Nhóm | Hành vi | Thử thách |
|---|---|---|
| Cận chiến | Đuổi theo, đánh gần | Di chuyển và giữ khoảng cách |
| Đánh xa | Bắn đạn có đường bay rõ | Né và dùng vật cản |
| Phòng thủ | Có khiên hoặc hướng bảo vệ | Đổi góc, chờ sơ hở |
| Hỗ trợ | Hồi phục hoặc bảo vệ nhóm quái | Ưu tiên mục tiêu |
| Tinh anh | Thêm một cơ chế đặc biệt | Kết hợp kỹ năng |
| Boss | Nhiều giai đoạn và cơ chế phòng | Nhận biết tín hiệu, xử lý thứ tự |

Độ khó cao tăng yêu cầu quan sát và phối hợp cơ chế, không chỉ tăng HP. Boss có bảng phần thưởng riêng, cung cấp nguyên liệu chế tạo của khu vực. Boss ở độ khó cao vẫn nằm trong khoảng cấp của vùng.

Mỗi lần đánh bại hợp lệ chỉ cấp thưởng một lần. Chơi lại boss trong một hành trình mới vẫn được nhận nguyên liệu; không bắt buộc đăng nhập mỗi ngày để giữ chuỗi hoặc mở lượt đánh.

## 11. Nhiệm vụ ngẫu nhiên và ba độ khó

### 11.1. Cấu trúc nhiệm vụ

Một maze có một mục tiêu chính và khoảng 1–3 nhiệm vụ phụ tùy quy mô. Tuyến chính sử dụng cấu trúc có kiểm soát; nhiệm vụ phụ được tạo từ mẫu:

```text
Loại nhiệm vụ + Khu vực + Vị trí hợp lệ + Đối tượng + Biến thể khó + Phần thưởng
```

Nhiệm vụ đang theo dõi luôn nêu rõ mục tiêu, tiến độ và hành động tiếp theo. Hệ thống hạn chế lặp lại ngay loại nhiệm vụ vừa hoàn thành.

Ba mức độ khó là **Trung bình, Khó, Rất khó**. Phần hướng dẫn trước đó không tính là một bậc khó bổ sung. Có thể bật hỗ trợ chiến đấu, đọc hướng dẫn hoặc tìm đường độc lập với mức nhiệm vụ.

### 11.2. Mười lăm loại nhiệm vụ

| Loại | Trung bình | Khó | Rất khó |
|---|---|---|---|
| **1. Tìm kho báu thất lạc** | Theo một manh mối tới rương | Ghép ba mảnh bản đồ | Suy luận nhiều manh mối và mở phòng kho báu |
| **2. Tìm chìa khóa mở cổng** | Tìm một chìa khóa | Tìm hai chìa ở các nhánh khác nhau | Mở chuỗi cửa theo thứ tự kết hợp đổi đường |
| **3. Giải cứu người mắc kẹt** | Mở lồng và đánh nhóm canh | Cứu nhiều người ở hai vị trí | Vô hiệu hóa khóa và chặn tiếp viện |
| **4. Hộ tống qua mê cung** | Dẫn một NPC qua đoạn ngắn | Qua nhiều điểm dừng và phục kích | Chọn tuyến, mở vật cản và bảo vệ NPC |
| **5. Bảo vệ cổng làng** | Hai đợt quái từ một hướng | Bảo vệ hai lối vào | Luân phiên nhiều lối và sửa cổng |
| **6. Đóng cổng sinh quái** | Phá một nguồn năng lượng | Tắt hai trụ rồi đóng cổng | Xử lý nhiều cổng theo trình tự |
| **7. Săn thủ lĩnh** | Một quái tinh anh | Boss nhỏ có hai giai đoạn | Boss nhiều giai đoạn kết hợp cơ chế phòng |
| **8. Thu hồi vật tư** | Nhặt vật tư trong một cụm phòng | Tìm ở nhiều nhánh có quái canh | Chọn tuyến và mở đường vận chuyển về trại |
| **9. Thắp sáng mê cung** | Kích hoạt ba đèn | Tìm nguồn năng lượng trước | Nối mạng ánh sáng để xua sương và mở đường |
| **10. Sửa cầu hoặc xe mỏ** | Tìm hai bộ phận | Tìm và đặt bộ phận đúng chỗ | Lắp cơ cấu, đổi đường ray, bảo vệ công trình |
| **11. Giải mật mã cổ** | Ghép ba biểu tượng theo gợi ý | Kết hợp manh mối từ nhiều phòng | Suy luận thứ tự từ bản đồ và dấu hiệu môi trường |
| **12. Vượt hành lang bẫy** | Bẫy nhịp chậm, dễ nhận biết | Kết hợp hai loại bẫy | Chọn đường và vô hiệu một phần hệ thống |
| **13. Truy tìm quái trộm đồ** | Theo dấu chân tới nơi cất đồ | Phân biệt dấu thật và dấu đánh lạc hướng | Chặn đường thoát và thu hồi đồ |
| **14. Vận chuyển ngọc năng lượng** | Mang ngọc đến một trụ | Mở đường trước khi mang ngọc | Chuyển ngọc qua các trạm để duy trì cầu và cửa |
| **15. Ổn định mê cung sống** | Bật một máy ổn định | Tìm hai máy khi hành lang đổi vị trí | Bật mạng máy theo trình tự và bảo vệ điểm đã ổn định |

NPC hộ tống chờ khi người chơi cần đọc hướng dẫn hoặc giải đố; có điểm khôi phục thay vì bắt làm lại toàn bộ tuyến dài. Ở chế độ hợp tác tương lai, người mang vật phẩm đặc biệt có thể đảm nhiệm vai trò cần bảo vệ.

### 11.3. Phần thưởng và công bằng

EXP, vàng, trang bị, sách và nguyên liệu nhiệm vụ được cấu hình theo cấp và độ khó. Có thể thử hệ số phần thưởng 1,0 / 1,25 / 1,5; đây không phải hệ số tăng đồng loạt mọi thuộc tính của quái.

Không khóa toàn bộ trang bị mạnh, tính năng craft hoặc cốt truyện sau mức Rất khó. Thời gian đếm ngược chỉ dùng cho thử thách tự chọn. Khi thất bại, người chơi được thử lại và giữ phần thưởng đã xác nhận từ hoạt động khác.

Vật phẩm nhiệm vụ không thể bị bán, bỏ hoặc tiêu thụ nhầm. Chế tạo không được tiêu thụ một vật phẩm còn đang cần cho nhiệm vụ, trừ bước nhiệm vụ được thiết kế rõ để sử dụng chính vật phẩm đó.

### 11.4. Nhiệm vụ mở tính năng

Một số nhiệm vụ là mốc cố định, không được phụ thuộc hoàn toàn vào bộ sinh nhiệm vụ ngẫu nhiên:

| Mốc | Phần thưởng hệ thống |
|---|---|
| Làm quen làng và trại | Quyền dùng cửa hàng, hướng dẫn mua bán |
| Cuối vùng 1: khôi phục xưởng | Mở chế tạo, công thức nhập môn, lượt chế tạo hướng dẫn |
| Mốc nghề 20, 40, 50 | Gói kỹ năng tương ứng |
| Nhiệm vụ thợ rèn ở vùng 2–5 | Công thức theo vùng, công thức đồ bộ và độ hiếm cao hơn |

Không tạo nhiệm vụ yêu cầu mở–đóng cửa hàng nhiều lần hoặc chờ đồ hiếm xuất hiện để tiếp tục cốt truyện.

## 12. Trang bị, độ hiếm và bộ trang bị

### 12.1. Chín slot

| Slot | Vai trò thông thường |
|---|---|
| Mũ | HP, phòng thủ và thuộc tính hỗ trợ |
| Áo | Nguồn phòng thủ/HP chính |
| Dây lưng | HP, mana và hỗ trợ |
| Quần | Phòng thủ, HP và cơ động có giới hạn |
| Bao tay | Tấn công và hiệu quả thao tác chiến đấu |
| Vũ khí | Tấn công, đặc trưng nghề và hiệu ứng đòn đánh |
| Nhẫn | Mana, tấn công hoặc thuộc tính bổ trợ |
| Dây chuyền | HP, mana hoặc hiệu ứng hỗ trợ |
| Pet | Bạn đồng hành, hỗ trợ khám phá và chiến đấu nhẹ |

Pet là slot riêng và không tính vào số món của bộ giáp thông thường. Không bán tự động, phân rã hoặc dùng pet làm nguyên liệu. Pet đầu tiên là phần thưởng bảo đảm, không phụ thuộc mở rương.

### 12.2. Thuộc tính và cấp yêu cầu

Mỗi món có mã loại, cấp yêu cầu, slot, độ hiếm, điều kiện nghề nếu có, chỉ số cơ bản, thuộc tính phụ và mã bộ nếu thuộc bộ.

Cấp yêu cầu từ 1 đến 50, độc lập với độ hiếm. Món trắng cấp cao có thể tốt hơn món vàng cấp thấp. Vật phẩm chưa đủ cấp được cất bình thường và hiển thị rõ điều kiện sử dụng.

### 12.3. Năm độ hiếm

Hệ số dưới đây chỉ so sánh đồ **cùng slot, loại và cấp yêu cầu**.

| Màu/bậc | Tên | Thuộc tính phụ | Hệ số chỉ số cơ bản tham chiếu |
|---|---|---:|---:|
| Trắng | Thường | 0 | ×1,00 |
| Xanh | Tốt | 1 | ×1,15 |
| Tím | Hiếm | 2 | ×1,35 |
| Vàng | Huyền thoại | 3 | ×1,60 |
| Bạch kim | Thần thoại | 4 | ×1,90 |

Thuộc tính phụ có thể gồm HP, mana, tấn công, phòng thủ, hồi mana, tốc độ hoặc giảm hồi chiêu. Số thuộc tính tăng theo độ hiếm; giá trị thuộc tính tăng theo ngân sách sức mạnh tương ứng, không cộng vô hạn. Không sinh thuộc tính vô dụng với loại đồ hoặc nghề mà món đồ dành riêng.

Luôn hiển thị tên và biểu tượng độ hiếm cùng màu. Màu vàng của trang bị phải được phân biệt bằng nhãn với tiền tệ “vàng”.

### 12.4. Hiệu ứng bộ

Bộ có mốc **2 / 4 / 6 món**; các mốc cộng dồn. Một món chỉ đóng góp cho một bộ, mỗi slot chỉ được tính một lần. Người chơi có thể phối hai bộ nếu đủ slot.

| Bộ | 2 món | 4 món | 6 món |
|---|---|---|---|
| **Vệ Binh Bình Minh** | Tăng HP | Tăng hiệu quả phòng thủ | Khiên định kỳ khi chịu đòn |
| **Lữ Khách Gió** | Tăng cơ động trong giới hạn | Tăng hiệu quả đánh xa | Hiệu ứng xuyên hoặc lan cho đòn đủ điều kiện |
| **Tinh Tú** | Tăng mana | Giảm chi phí kỹ năng | Kỹ năng kích hoạt phép hỗ trợ bổ sung |

Đồ cùng bộ ở độ hiếm cao hơn có thể tăng phần giá trị số của combo. Đề xuất dùng độ hiếm trung bình của các món đang mặc thuộc bộ để nội suy hệ số **×1,0 đến ×1,4**; không dùng món hiếm nhất để nâng toàn bộ bộ đồ. Chỉ tăng các thông số đã chỉ định, không tự tăng số lần kích hoạt hoặc tạo vòng lặp hiệu ứng.

### 12.5. Đánh giá “đồ ngon”

“Đồ ngon” không đồng nghĩa với màu cao nhất hoặc một con số sức mạnh duy nhất. Hệ thống phải xem xét cấp sử dụng, nghề, chỉ số, kỹ năng, hiệu ứng bộ đang được giữ/mất và mục tiêu người chơi đánh dấu.

Gợi ý “Phù hợp hơn” là hỗ trợ lựa chọn, không được dùng một mình để quyết định bán tự động. Nếu chưa xác định chắc món đồ là thừa, giữ lại; balo không giới hạn nên không cần chấp nhận rủi ro xóa đồ tốt để tiết kiệm chỗ.

## 13. Rơi đồ, rương và tự động nhặt

### 13.1. Nguồn phần thưởng

| Nguồn | Phần thưởng cơ sở | Phần thưởng có xác suất |
|---|---|---|
| Quái thường | EXP, vàng theo cấu hình | Trang bị, vật phẩm hỗ trợ, trang sách |
| Quái tinh anh | EXP và vàng cao hơn quái thường cùng cấp | Trang bị chất lượng tốt hơn, sách |
| Boss | EXP, vàng, một phần thưởng trang bị, nguyên liệu boss cơ bản và huy hiệu | Lõi hiếm, sách, trang bị bổ sung |
| Rương thường | Một gói vật phẩm theo vùng | Trang bị và vật phẩm hỗ trợ |
| Rương nhiệm vụ/kho báu | Phần thưởng hoàn thành bảo đảm | Trang bị hiếm hoặc phần thưởng thêm |
| Nhiệm vụ mốc | Mở hệ thống, công thức, kỹ năng hoặc vật phẩm đã chỉ định | Phần thưởng thêm nếu có |

Nguyên liệu cốt lõi của craft đi từ boss. Cửa hàng không bán nguyên liệu boss trong phương án cơ sở, để không làm mất vai trò của việc khám phá và chiến đấu.

### 13.2. Hai bước xác định đồ rơi

Tách biệt **xác suất có trang bị** và **độ hiếm khi đã có trang bị**. Cấu hình thử nghiệm cho mỗi quái thường là 20% có một món; tinh anh 60%; boss bảo đảm ít nhất một món. Sách, vàng và nguyên liệu dùng lượt tính riêng, không bị một món trang bị thay thế.

Bảng sau là xác suất độ hiếm **có điều kiện sau khi đã sinh một món trang bị**. Mỗi hàng cộng thành 100%.

| Nguồn trang bị | Trắng | Xanh | Tím | Vàng | Bạch kim |
|---|---:|---:|---:|---:|---:|
| Quái thường | 70% | 24% | 5,5% | 0,48% | 0,02% |
| Quái tinh anh | 45% | 35% | 17% | 2,8% | 0,2% |
| Boss | 0% | 45% | 40% | 14% | 1% |
| Rương thường | 60% | 30% | 9% | 0,9% | 0,1% |
| Rương kho báu lớn | 0% | 35% | 45% | 18% | 2% |

Đây là bảng khởi điểm để thử nghiệm, chưa bao gồm pet, sách, công thức hoặc phần thưởng nhiệm vụ định sẵn. Mức tăng chỉ số vẫn phụ thuộc cấp yêu cầu, nên trang bị bạch kim vùng đầu không tương đương bạch kim cấp 50.

### 13.3. Tự động nhặt

Tiền, trang bị, sách và nguyên liệu được ghi nhận tự động khi sự kiện phần thưởng hợp lệ được tạo. Có hiệu ứng rơi và bay về nhân vật để dễ cảm nhận, nhưng không bắt người chơi chạy tới từng món, nhấn nhặt hoặc đi vào bẫy.

Trong phương án cơ sở, hiệu ứng đồ nằm trên mặt đất chỉ là hiển thị; quyền sở hữu đã được ghi nhận. Việc hết thời gian hiệu ứng, rời phòng, tầm nhìn ban đêm hoặc nhân vật bị hạ ngay sau đó không làm mất phần thưởng.

Quy trình nhận đồ:

```text
Tạo sự kiện phần thưởng duy nhất
  → ghi nhận vàng/EXP/vật phẩm vào hồ sơ
  → phân loại vật phẩm
  → kiểm tra các điều kiện bảo vệ
  → chỉ áp dụng tự bán với trang bị đủ điều kiện
  → ghi giao dịch và thông báo gọn
```

Tiền và EXP cộng vào bộ đếm, nguyên liệu cùng loại cộng số lượng, trang bị khác thuộc tính giữ mã riêng. Khi rương mở, nội dung cũng dùng cùng quy trình tự nhặt.

### 13.4. Vật phẩm tăng cường

| Vật phẩm | Công dụng |
|---|---|
| Bình hồi phục | Hồi HP |
| Bình năng lượng | Hồi mana |
| Đèn lồng | Tăng tầm nhìn tạm thời |
| Giày gió | Tăng tốc tạm thời trong giới hạn |
| Khiên bong bóng | Hấp thụ sát thương |
| La bàn đom đóm | Gợi ý hướng mục tiêu |
| Bùa ổn định | Tạm ngừng một cơ chế tường động |

Hiệu ứng trùng được gia hạn hoặc thay thế theo cấu hình, không cộng dồn vô hạn. Các vật phẩm hỗ trợ này không thuộc nhóm tự bán mặc định.

## 14. Balo vô hạn, phân loại và tự bán

### 14.1. Không giới hạn ô

Không giới hạn số ô, trọng lượng hoặc số trang bị được giữ. Không bán gói mở rộng balo. Không từ chối nhặt vì “túi đầy”.

Giao diện có thể phân trang hoặc chỉ tải phần đang xem để vận hành hiệu quả; đó là cách hiển thị, không phải giới hạn sở hữu. Nguyên liệu cộng số lượng không bị tách thành hàng nghìn ô nhỏ. Không dùng giới hạn kỹ thuật của bộ đếm để âm thầm xóa vật phẩm.

### 14.2. Phân loại tự động

Balo có các nhóm: **Trang bị; Vật phẩm dùng; Sách kỹ năng; Nguyên liệu; Nhiệm vụ; Pet; Đã khóa/Ưa thích; Lịch sử bán**. Vàng hiển thị riêng, không chiếm ô.

Trang bị lọc được theo slot, độ hiếm, cấp yêu cầu, nghề, bộ, dùng được ngay, chưa đủ cấp, đồ mới và đồ được gợi ý. Có tìm kiếm bằng tên tiếng Việt.

Một vật phẩm có thể xuất hiện ở nhiều bộ lọc nhưng chỉ có một bản ghi sở hữu. Không nhân bản món đồ khi nó vừa nằm trong “Trang bị” vừa được đánh dấu “Ưa thích”.

### 14.3. Tự bán: có hỗ trợ nhưng mặc định tắt

Khi người chơi chủ động bật, cấu hình khởi đầu chỉ xét **đồ trắng chắc chắn không cần**. Tự bán đồ xanh là một tùy chọn riêng, cần xem trước và xác nhận. Phiên bản cơ sở không cho tự bán đồ tím, vàng hoặc bạch kim.

Mở tính năng kèm giải thích: “Đồ trắng không cần sẽ đổi thành vàng. Đồ hiếm, đồ bộ và đồ bạn khóa luôn được giữ.” Thay đổi bộ lọc không tự quét bán toàn bộ đồ cũ; phải chọn **Xem trước áp dụng cho balo hiện tại**.

### 14.4. Thứ tự bảo vệ bắt buộc

**Kiểm tra bảo vệ trước, kiểm tra quy tắc bán sau.** Một vật phẩm phải được giữ nếu thỏa bất kỳ điều kiện nào dưới đây:

| Nhóm bảo vệ | Quy tắc |
|---|---|
| Đang dùng hoặc đã khóa | Đang trang bị, đang gắn với cấu hình, đánh dấu ưa thích/khóa |
| Hiếm | Tím, vàng, bạch kim |
| Bộ trang bị | Mọi món thuộc bộ, không phụ thuộc màu; người chơi có thể bán thủ công món trùng |
| Dùng cho tiến trình | Vật phẩm nhiệm vụ, công thức, sách, trang sách, nguyên liệu, huy hiệu boss |
| Bạn đồng hành | Mọi pet |
| Chưa đủ cấp hoặc nghề khác | Giữ để xem sau, không coi là kém chỉ vì hiện chưa dùng được |
| Có khả năng nâng cấp nhân vật | Cải thiện chỉ số liên quan nghề, giữ/mở hiệu ứng bộ hoặc có hiệu ứng riêng |
| Slot chưa được lấp | Giữ món dùng được phù hợp nhất và không tự loại đồ khi chưa có mốc so sánh |
| Nguồn chủ động | Đồ vừa mua, vừa craft, hoặc phần thưởng duy nhất của nhiệm vụ |
| Không đủ thông tin | Không tính được an toàn tác động của món đồ |

Nguồn “vừa mua/vừa craft” được bảo vệ theo nguồn nhận cho đến khi người chơi chủ động đánh dấu món đó là không cần; không dựa vào một bộ đếm thời gian tự hết hạn.

### 14.5. Điều kiện được tự bán

Một món chỉ được bán tự động khi **đồng thời**:

1. Tự bán đã bật và độ hiếm nằm trong nhóm cho phép.
2. Là trang bị thông thường, không có bất kỳ cờ bảo vệ nào ở trên.
3. Nhân vật có phương án trang bị dùng được để so sánh.
4. Món đó không đem lại cải thiện ở chỉ số liên quan nghề, không có lợi ích bộ/kỹ năng/hiệu ứng riêng và không cần cho mục tiêu đã đánh dấu.
5. Hệ thống đủ thông tin để kết luận là đồ thừa; trường hợp nghi ngờ phải giữ.

Ví dụ: một kiếm trắng cấp thấp, mọi chỉ số liên quan đều không hơn kiếm đang dùng và không có hiệu ứng riêng có thể được tự bán. Một nhẫn mana có điểm sức mạnh thấp hơn nhưng có ích cho bộ kỹ năng hiện tại phải được giữ.

Không coi hai món cùng tên là hoàn toàn trùng nếu khác thuộc tính, cấp hoặc mã bộ.

### 14.6. Ghi nhận và thu hồi

- Sau một nhóm giao dịch, hiển thị gọn: “Đã nhặt 8 món · Giữ 6 · Tự bán 2 · +24 vàng”.
- Lưu nguyên trạng đồ đã tự bán cùng số vàng thực nhận. Có tab mua lại; người chơi hoàn trả đúng số vàng đã nhận, không trả phụ phí.
- Bản ghi mua lại không phải một bản sao vẫn thuộc balo. Khi mua lại, giao dịch cũ được đánh dấu đã thu hồi để không thể lấy món nhiều lần.
- Danh sách mua lại tự động không hết hạn theo đồng hồ trong phương án cơ sở. Lịch sử dài có thể phân trang; không tự xóa trang bị hiếm vì trang bị hiếm vốn không được tự bán.
- Mua lại cần đủ vàng để hoàn trả. Quy tắc này phải được hiển thị rõ; không hứa hoàn tác miễn phí sau khi vàng đã tiêu.
- Bán thủ công đồ hiếm cần xác nhận; đồ đang mặc, đã khóa, pet và đồ nhiệm vụ không được bán khi chưa xử lý đúng điều kiện.

Tự bán là tính năng giảm thao tác, không phải áp lực ép người chơi thanh lý vì balo đầy.

## 15. Cửa hàng và hàng hóa ngẫu nhiên

### 15.1. Vai trò và vị trí

Cửa hàng xuất hiện ở làng và các trại lớn an toàn. Người chơi dùng vàng kiếm được trong game để mua đồ, không dùng tiền thật hoặc tiền quay thưởng.

Cửa hàng có hai phần:

- **Quầy cố định:** Vật phẩm thiết yếu như bình HP/mana, giá rõ ràng và nguồn cung ổn định.
- **Quầy trang bị ngẫu nhiên:** Đề xuất 8 ô hàng mỗi lần mở. Có thể xuất hiện trang bị hiếm, đồ bộ và món tốt để người chơi tích góp.

Pet, công thức mở hệ thống và nguyên liệu boss không nằm trong quầy trang bị ngẫu nhiên của bản cơ sở. Sách kỹ năng có thể thêm thành danh mục riêng ở giai đoạn sau, không trộn vào bảng tỉ lệ trang bị dưới đây.

### 15.2. Làm mới mỗi lần mở lại

**Giữ đúng yêu cầu: mỗi lần đóng cửa hàng rồi mở lại, toàn bộ quầy trang bị ngẫu nhiên được tạo lại.** Làm mới không mất vàng.

| Thao tác | Hành vi |
|---|---|
| Mở cửa hàng lần đầu | Tạo một lượt ghé và 8 món |
| Xem chi tiết món, đổi bộ lọc, xem so sánh | Không làm mới |
| Mua một món | Món đó thành đã bán; không tự tạo món thay thế ngay |
| Đóng rồi mở lại cửa hàng | Tạo lượt ghé mới, làm mới 8 ô |
| Gửi lại yêu cầu do mạng hoặc nút xác nhận lặp | Trả kết quả của lượt hiện tại; không cấp hàng/phần thưởng trùng |
| Mở lại sau khi thoát game | Là lượt ghé mới; món đã ghim được giữ |

Một lần ngẫu nhiên mới vẫn có thể xuất hiện loại đồ giống lần trước. Không bảo đảm mỗi lần đều khác và không tự nâng tỉ lệ theo số lần mở trong cấu hình cơ sở.

Lượt ghé được nhận diện bằng `shop_visit_id`; dữ liệu mua dùng `offer_id`. Chống yêu cầu kỹ thuật trùng lặp không được biến thành một giới hạn lượt mở ẩn đối với thao tác hợp lệ của người chơi.

### 15.3. Tỉ lệ trang bị tốt

Mỗi ô chọn độ hiếm độc lập theo bảng, sau đó chọn loại đồ, cấp, bộ và thuộc tính hợp lệ. Bảng áp dụng **cho từng ô**, không phải cho cả lần mở:

| Độ hiếm | Tỉ lệ mỗi ô | Vai trò |
|---|---:|---|
| Trắng | 55% | Mua bổ sung cơ bản |
| Xanh | 30% | Nâng cấp dễ tiếp cận |
| Tím | 12% | Mục tiêu tiết kiệm ngắn hơn |
| Vàng | 2,8% | Món mạnh, giá cao |
| Bạch kim | 0,2% | Mục tiêu trang bị dài hạn, không bắt buộc |
| **Tổng** | **100%** | |

Với 8 ô độc lập, xác suất có ít nhất một món bạch kim trong một lần mở là `1 − (1 − 0,002)^8`, xấp xỉ **1,59%**. Con số này không phải xác suất được tặng món đồ; người chơi vẫn phải mua bằng vàng.

Tỉ lệ không bí mật thay đổi theo số tiền người chơi đang có, hành vi chi tiêu hoặc việc sắp đủ giá mua. Toàn bộ độ hiếm đều có mẫu đồ ở dải cấp hợp lệ; không loại một bậc khỏi danh sách mà vẫn hiển thị tỉ lệ như cũ.

### 15.4. Cấp và mức phù hợp của hàng

Danh sách ưu tiên đồ dùng được cho nghề hiện tại hoặc đồ dùng chung. Trong mỗi lần mở có ít nhất bốn món sử dụng được ngay theo cấp và nghề.

Các món còn lại có thể cao hơn người chơi tối đa 3 cấp để tạo mục tiêu chuẩn bị, nhưng không vượt cấp 50 hoặc trần của vùng cao nhất đã mở. Nếu không có dải cấp tương lai hợp lệ, sử dụng đồ hiện tại/thấp hơn thay thế.

Cấp tham chiếu của quầy không vượt `min(cấp nhân vật, trần vùng đã mở, 50)`. Một món cao cấp về độ hiếm không tự có cấp yêu cầu cao hơn. Bạch kim cấp thấp vẫn tuân theo ngân sách chỉ số của cấp thấp.

### 15.5. Giá mua và tích góp

Giá được xác định từ cấp yêu cầu, slot, độ hiếm và bộ; không tăng chỉ vì người chơi đang có nhiều tiền.

```text
Giá mua tham chiếu
  = Giá nền(slot, cấp yêu cầu) × Hệ số độ hiếm × Hệ số bộ

Hệ số bộ = 1,15 nếu thuộc bộ; ngược lại = 1,00.
Làm tròn theo một quy tắc thống nhất trước khi hiển thị và giao dịch.
```

| Độ hiếm | Hệ số giá đề xuất | Ví dụ khi giá nền là 200 vàng, không thuộc bộ |
|---|---:|---:|
| Trắng | ×1 | 200 vàng |
| Xanh | ×2,5 | 500 vàng |
| Tím | ×6 | 1.200 vàng |
| Vàng | ×15 | 3.000 vàng |
| Bạch kim | ×35 | 7.000 vàng |

Ví dụ chỉ minh họa quan hệ giá, không ấn định giá của mọi món. Cần thử nghiệm giá cùng thu nhập vàng thực nhận sau một hành trình, gồm cả tự bán.

Món vàng/bạch kim cần tích góp nhưng không được trở thành điều kiện bắt buộc để qua tuyến chính. Khi giá khiến người chơi phải lặp nội dung quá lâu mà không có tiến triển mới, giảm giá hoặc tăng các con đường nhận đồ có mục tiêu; không mặc định tăng thời gian chơi là kết quả tốt.

### 15.6. Ghim món muốn mua

Làm mới mỗi lần mở tạo ra một vấn đề: món muốn mua sẽ biến mất trước khi người chơi đủ tiền. Để giữ mục tiêu tích góp, thêm **kệ món đã ghim**, tách khỏi 8 ô ngẫu nhiên.

- Người chơi ghim tối đa 3 đề nghị mua, không mất phí và không phải mua ngay.
- Món ghim giữ nguyên cấp, thuộc tính và giá tại lúc ghim; không hết hạn khi đổi ngày, đóng game hoặc lên cấp.
- Ghim chuyển đề nghị đó sang kệ giữ, không tạo bản sao. Nếu mua từ kệ, đề nghị được đánh dấu đã mua ở mọi nơi.
- Lần mở sau vẫn làm mới đầy đủ 8 ô quầy chính; món ghim không chiếm các ô này.
- Có thể bỏ ghim để dành chỗ cho món khác. Giới hạn 3 là số đề nghị được giữ tại cửa hàng, **không phải giới hạn balo**.
- Giao diện hiển thị: “Bạn có 1.800 / 3.000 vàng — còn thiếu 1.200 vàng”. Không có đồng hồ ép mua.

### 15.7. Đánh đổi của cơ chế refresh

**Tỉ lệ thấp mỗi ô không bảo đảm món hiếm khó được nhìn thấy nếu người chơi có thể mở lại miễn phí không giới hạn.** Vì vậy, trong thiết kế này, tỉ lệ tạo bất ngờ còn giá và tiến trình kiếm vàng kiểm soát sức mua. Không tuyên bố rằng chỉ tỉ lệ 0,2% đủ bảo đảm sự khan hiếm toàn server.

Không thưởng cho hành vi mở–đóng lặp, không thêm nhiệm vụ refresh và không thiết kế âm thanh/hiệu ứng thúc ép lặp thao tác. Thu nhập vàng vẫn đến từ chơi maze, không đến từ việc mở cửa hàng.

Phương án thay thế **chưa áp dụng** là chỉ đổi hàng sau một hành trình hoặc khi hoàn thành nhiệm vụ. Phương án đó giảm việc mở–đóng liên tục nhưng thay đổi yêu cầu “mỗi lần mở lại”, nên cần quyết định sản phẩm riêng trước khi chuyển.

### 15.8. Quy tắc mua bán

Mỗi đề nghị trang bị bán một món. Khi mua, hệ thống kiểm tra đề nghị còn hợp lệ, đủ vàng, trừ vàng và cấp đồ như một giao dịch hoàn chỉnh. Đề nghị cũ không ghim hết hiệu lực sau khi quầy đã được làm mới.

Balo vô hạn nên giao dịch không thất bại vì thiếu ô. Đồ mua được đánh dấu nguồn `SHOP`, tự khóa khỏi bộ lọc bán tự động cho đến khi người chơi chủ động đánh dấu không cần.

## 16. Chế tạo và nguyên liệu từ boss

### 16.1. Mục tiêu của craft

Craft là cách người chơi chủ động làm ra một món cụ thể, bù cho tính ngẫu nhiên của đồ rơi và cửa hàng. Hệ thống không phải một vòng quay may rủi mới.

**Yêu cầu chính:** mở chế tạo bằng phần thưởng nhiệm vụ; chế tạo cần công thức, nguyên liệu từ boss và phí vàng nếu công thức yêu cầu.

### 16.2. Mở xưởng

Nhiệm vụ cố định đề xuất: **“Ánh Lửa Trong Xưởng”**, nằm ở cuối Rừng Đom Đóm.

```text
Giải cứu thợ rèn bị mắc kẹt
  → hoàn thành thử thách boss của vùng
  → nhận nguyên liệu boss bảo đảm
  → trở về khôi phục lò rèn
  → nhận quyền dùng xưởng và công thức nhập môn
  → thực hiện một lượt chế tạo hướng dẫn
```

Quyền dùng xưởng mở vĩnh viễn trên hồ sơ nhân vật, không cần làm lại mỗi ngày. Nhiệm vụ phải luôn xuất hiện khi đạt tiến trình tương ứng, không phải chờ ngẫu nhiên.

Lượt hướng dẫn được miễn phí vàng, chỉ dùng 2 Mảnh Rêu Sáng bảo đảm từ boss và tạo một món xanh phù hợp nghề. Chọn phiên bản công thức có cấp yêu cầu không vượt cấp người chơi khi nhận; phiên bản này được lưu cố định, không tự đổi cấp hoặc giá về sau.

### 16.3. Mở công thức

Công thức cơ bản, công thức theo vùng, đồ bộ và bậc hiếm cao hơn là phần thưởng của các chuỗi nhiệm vụ thợ rèn hoặc thành tựu nhiệm vụ đã xác định.

Mở xưởng không đồng nghĩa biết mọi công thức. Công thức đã học không mất khi chế tạo và không thể tự bán. Sách kỹ năng rơi từ quái vẫn thuộc hệ kỹ năng, không dùng để mở xưởng thay cho nhiệm vụ.

Một công thức phải chỉ rõ: món đầu ra, slot, nghề, độ hiếm, cấp yêu cầu để dùng, nhiệm vụ mở khóa, nguyên liệu, số lượng, phí vàng và chỉ số kết quả.

### 16.4. Nguyên liệu theo khu vực

| Vùng | Nguyên liệu cơ bản | Nguyên liệu hiếm | Chứng nhận đổi nguyên liệu |
|---|---|---|---|
| Rừng Đom Đóm | Mảnh Rêu Sáng | Lõi Rừng | Huy hiệu Rừng |
| Mỏ Pha Lê | Mảnh Pha Lê | Lõi Pha Lê | Huy hiệu Mỏ |
| Đầm Lầy Sương | Mảnh Sương | Lõi Đầm Lầy | Huy hiệu Đầm Lầy |
| Thành Cổ Bánh Răng | Mảnh Cơ Khí | Lõi Bánh Răng | Huy hiệu Thành Cổ |
| Lâu Đài Nhật Nguyệt | Mảnh Nhật Nguyệt | Lõi Nhật Nguyệt | Huy hiệu Nhật Nguyệt |

Các vật phẩm này đi vào ngăn Nguyên liệu, không chiếm số ô hữu hạn và không được tự bán. Huy hiệu đổi nguyên liệu cùng vùng, không phải tiền vàng.

Phương án cơ sở không đổi nguyên liệu vùng thấp thành nguyên liệu vùng cao và không bán nguyên liệu boss ở shop. Nguyên liệu đã nhận không bị mất khi nhân vật về điểm an toàn.

### 16.5. Phần thưởng bảo đảm và giảm phụ thuộc may mắn

Cấu hình thử nghiệm cho một chiến thắng boss hợp lệ:

| Phần thưởng craft | Số lượng hoặc tỉ lệ |
|---|---:|
| Mảnh cơ bản của vùng | Ít nhất 2, bảo đảm |
| Huy hiệu của vùng | 1, bảo đảm |
| Lõi hiếm của vùng | Thêm 1 với xác suất 20% |
| Đổi huy hiệu | 4 huy hiệu đổi 1 lõi cùng vùng |

Lõi hiếm là phần thưởng bổ sung độc lập với lượt rơi trang bị. Người chơi không may mắn vẫn tích huy hiệu để đạt công thức cụ thể. Quy đổi hiển thị rõ tại xưởng và không bị giới hạn bằng lịch đăng nhập.

Số lượng/tỉ lệ cần thử nghiệm cùng số nguyên liệu công thức. Chơi lại có thể dùng bố cục và nhiệm vụ phụ khác nhau; không thiết kế việc đứng giết lại cùng boss trong cùng một lần chạm để nhận thưởng vô hạn.

### 16.6. Công thức tham chiếu

Bảng dưới là ví dụ cho một món; từng slot có thể được cân bằng riêng. “Mảnh/Lõi” luôn là vật liệu đúng vùng của công thức.

| Công thức ví dụ | Cấp yêu cầu | Nguyên liệu | Phí vàng | Điều kiện |
|---|---:|---|---|---|
| Trang bị xanh vùng 1 | 10 | 4 Mảnh Rêu Sáng | 25% giá mua tham chiếu của món | Nhiệm vụ xưởng vùng 1 |
| Trang bị tím vùng 2 | 20 | 6 Mảnh Pha Lê + 1 Lõi Pha Lê | 25% giá mua tham chiếu | Nhiệm vụ thợ rèn vùng 2 |
| Trang bị vàng vùng 3 | 30 | 12 Mảnh Sương + 2 Lõi Đầm Lầy | 25% giá mua tham chiếu | Nhiệm vụ thợ rèn vùng 3 |
| Trang bị vàng/đồ bộ vùng 4 | 40 | 16 Mảnh Cơ Khí + 3 Lõi Bánh Răng | 25% giá mua tham chiếu | Nhiệm vụ bộ trang bị vùng 4 |
| Trang bị bạch kim vùng 5 | 50 | 20 Mảnh Nhật Nguyệt + 4 Lõi Nhật Nguyệt | 25% giá mua tham chiếu | Nhiệm vụ chinh phục vùng 5 |

Công thức hướng dẫn miễn phí là ngoại lệ một lần, tách khỏi công thức xanh cấp 10 có thể dùng lặp. Điều kiện nhiệm vụ chinh phục là cờ mở khóa vĩnh viễn, không phải vật phẩm duy nhất bị tiêu thụ khiến người chơi không thể craft món thứ hai.

Người chơi có thể biết công thức hoặc sở hữu đồ trước khi đủ cấp dùng. Giao diện phải phân biệt **đủ điều kiện chế tạo** với **đủ cấp trang bị** và cảnh báo rõ trước khi xác nhận.

### 16.7. Kết quả craft

- **Tỉ lệ thành công 100%.** Đủ điều kiện thì nhận đúng món; không mất nguyên liệu vì thất bại ngẫu nhiên.
- Xem trước đầy đủ cấp, slot, độ hiếm, chỉ số, hiệu ứng bộ và chi phí trước khi bấm chế tạo.
- Công thức xác định thuộc tính hoặc cho chọn biến thể rõ ràng như Tấn công / Chống chịu / Năng lượng trước khi xác nhận. Không trả vàng để quay lại thuộc tính ẩn.
- Craft không có đồng hồ chờ nhiều giờ, không cần mua vật phẩm tăng tốc, không tiêu thụ pet hoặc đồ hiếm trong balo.
- Món craft có thể thuộc bộ. Cùng cấp, độ hiếm và ngân sách thuộc tính thì đồ craft, đồ rơi và đồ shop tương đương về sức mạnh; nguồn nhận không tự tạo một bậc sức mạnh ẩn.
- Đầu ra có nguồn `CRAFT`, tự khóa khỏi tự bán. Vẫn phải thỏa cấp/nghề để trang bị.
- Không bổ sung phân rã hoặc nâng sao trong bản cơ sở; các hệ này chỉ xem xét sau để không xung đột với quy tắc tự bán và nguyên liệu boss.

### 16.8. Quy trình giao dịch craft

```text
Chọn công thức
  → xem điều kiện và kết quả
  → xác nhận
  → kiểm tra lại quyền mở, nguyên liệu và vàng
  → trừ đúng nguyên liệu/phí, đồng thời cấp một món
  → đánh dấu giao dịch thành công
  → đưa vào balo, bảo vệ khỏi tự bán
  → gợi ý trang bị nếu dùng được và có lợi
```

Nếu mất kết nối hoặc người chơi bấm nhiều lần, cùng một mã yêu cầu chỉ hoàn thành một lần. Không được trừ nguyên liệu mà không cấp đồ, cấp đồ mà không trừ nguyên liệu, hoặc tự craft thêm khi người chơi chỉ đang gửi lại yêu cầu.

## 17. Kinh tế và tính nhất quán của giao dịch

### 17.1. Nguồn vào và đầu ra

| Tài nguyên | Nguồn vào | Cách sử dụng |
|---|---|---|
| EXP | Quái, nhiệm vụ, khám phá, giải đố | Lên cấp đến 50 |
| Vàng | Quái, rương, nhiệm vụ, bán đồ | Mua trang bị/vật phẩm, phí craft, mua lại đồ đã bán |
| Nguyên liệu boss | Chiến thắng boss, phần thưởng bảo đảm liên quan boss | Craft theo vùng |
| Huy hiệu boss | Chiến thắng boss hợp lệ | Đổi lõi cùng vùng |
| Sách/trang sách | Quái, boss, nhiệm vụ; đổi sách trùng | Nâng kỹ năng hoặc mở biến thể |
| Công thức | Nhiệm vụ mở xưởng và nhiệm vụ thợ rèn | Quyền chế tạo vĩnh viễn |

Nguyên liệu boss, huy hiệu và công thức không bán trực tiếp trong bản đầu. Không thêm nhiều tiền tệ mua bằng tiền thật, phí refresh hoặc phí mở balo.

### 17.2. Giá bán lại

```text
Giá bán trang bị thông thường = floor(20% × Giá mua tham chiếu của chính món đó)
```

Với món mua từ cửa hàng, giá bán lại còn bị giới hạn không quá 20% giá thực trả ban đầu để không tạo chênh lệch mua–bán có lãi khi bảng giá đổi. Mua lại từ lịch sử dùng đúng số vàng đã nhận ở giao dịch bán tương ứng, không dùng giá niêm yết của quầy ngẫu nhiên.

Phí craft thông thường là 25% giá tham chiếu, cao hơn giá bán lại 20%. Nguyên liệu boss cũng bị tiêu thụ nên không có vòng lặp craft rồi bán tạo vàng miễn phí. Lượt craft hướng dẫn miễn phí là phần thưởng một lần, không được lặp bằng cách nhận lại nhiệm vụ.

Không coi việc “shop refresh miễn phí” là nguồn tạo tiền: chỉ nhìn món không cấp món; món mua luôn có giá bán lại thấp hơn giá đã mua. Giá của món ghim lưu cố định theo đề nghị đã nhận.

### 17.3. Ghi nhận an toàn

Mọi nguồn sinh thưởng và hành động mua, bán, mua lại, đổi huy hiệu, craft phải có mã giao dịch duy nhất. Các bước trừ tiền/nguyên liệu và nhận đồ được hoàn thành cùng nhau hoặc không bước nào hoàn thành.

Nếu có server, server quyết định kết quả loot, hàng shop, giá, điều kiện mở công thức, cấp và số dư; giao diện chỉ gửi yêu cầu. Gửi lại cùng mã yêu cầu trả về kết quả cũ. Không tin một yêu cầu do giao diện tự gửi rằng người chơi vừa nhận món bạch kim hoặc có thêm vàng.

Rương và boss lưu trạng thái đã cấp thưởng của từng lần khám phá. Tải lại game không tạo thêm lượt thưởng trong cùng sự kiện. Shop đổi hàng ở lượt mở mới là cơ chế có chủ đích, không áp dụng cơ chế đó cho rương, boss hoặc kết quả craft đã xác nhận.

### 17.4. Các ràng buộc cân bằng

- Tuyến chính hoàn thành được với đồ nhận bảo đảm, đồ xanh/tím hợp lý và kỹ năng cốt lõi; không bắt buộc bạch kim.
- Tự bán làm tăng lượng vàng thực nhận, vì vậy phải được tính khi định giá shop; không cân bằng dựa trên giả định người chơi bỏ qua toàn bộ đồ thừa.
- Balo vô hạn không đồng nghĩa được bán, craft hoặc mua một món nhiều lần từ cùng bản ghi.
- Không tự tăng giá theo tài khoản để triệt tiêu việc người chơi tiết kiệm hiệu quả.
- Tỉ lệ hiếm và giá có thể cân bằng theo phiên bản cấu hình chung; không đổi bí mật theo hành vi của từng trẻ.
- Sát thương và chỉ số của đồ mua/craft/rơi sử dụng cùng ngân sách sức mạnh. Không có nguồn nhận luôn vượt trần vì một hệ số bị cộng thêm hai lần.

## 18. Giao diện, hướng dẫn và trải nghiệm trẻ em

### 18.1. Các màn hình chính

| Màn hình | Thông tin ưu tiên |
|---|---|
| Khi chơi | HP, mana, nhiệm vụ đang theo dõi, kỹ năng đã mở, bản đồ nhỏ |
| Nhân vật | Nghề, cấp, năm chỉ số chính, trang bị và hiệu ứng bộ |
| Balo | Nhóm đồ, tìm kiếm, bộ lọc, khóa đồ, so sánh và xem trước tự bán |
| Cửa hàng | Tám món ngẫu nhiên, quầy thiết yếu, giá, điều kiện dùng, món ghim |
| Chế tạo | Công thức đã mở/chưa mở, vật liệu có/cần, nguồn boss, kết quả và phí |
| Nhiệm vụ | Một mục tiêu nổi bật, tiến độ, gợi ý và phần thưởng |
| Lịch sử | Đồ nhận, vàng thay đổi, món tự bán, mua lại, giao dịch craft |

Các thông tin quan trọng không chỉ dùng màu. Chữ có thể phóng to; hỗ trợ giọng đọc tiếng Việt cho hướng dẫn cốt lõi. Tránh hiển thị quá nhiều thông báo rơi đồ che chiến đấu; gộp thông báo và lưu lịch sử để đọc sau.

### 18.2. Mẫu nội dung tiếng Việt

**Nhiệm vụ:**

> Tìm chìa khóa hình lá — 0/1  
> Chìa khóa ở gần hồ nước.  
> Nhấn E để mở rương.

**Đồ chưa dùng được:**

> Gậy Sao Băng — Tím · Cấp yêu cầu 20  
> Bạn đang cấp 17. Món này được giữ trong balo.

**Tự bán:**

> Đã tự bán 3 món trắng không cần: +36 vàng.  
> Đồ hiếm và nguyên liệu được giữ lại. Xem lịch sử để mua lại.

**Tiết kiệm mua hàng:**

> Kiếm Bình Minh đã được ghim.  
> Bạn có 1.800 / 3.000 vàng. Món này không hết hạn.

**Thiếu nguyên liệu:**

> Còn thiếu 1 Lõi Pha Lê.  
> Bạn có thể đánh Cua Pha Lê hoặc đổi 4 Huy hiệu Mỏ tại xưởng.

**So sánh trang bị:**

> Áo mới: +18 HP, +3 phòng thủ.  
> Lưu ý: thay áo sẽ mất hiệu ứng 4 món Tinh Tú.

Các ví dụ số liệu ở trên là nội dung minh họa, không tạo thêm cấu hình giá hoặc chỉ số bắt buộc.

### 18.3. Hướng dẫn theo tiến trình

Giới thiệu thao tác mới ngay khi có tình huống để thử: mở rương đầu tiên để dạy tự nhặt; gặp thợ buôn để dạy so sánh và ghim; có đồ thừa để giới thiệu tự bán; khôi phục xưởng để dạy craft.

Không yêu cầu đọc một trang hướng dẫn dài trước khi chơi. Hướng dẫn có thể mở lại, không tự biến mất trước khi người chơi đọc xong. Gợi ý tìm đường gồm nhiều mức: nhắc mục tiêu → chỉ vùng liên quan → chỉ bước tiếp theo. Không trừ EXP vì dùng gợi ý.

Tự tăng chỉ số, tự nhặt và phân loại chạy sẵn. Tự bán chỉ bật sau khi được giải thích và được người chơi xác nhận.

### 18.4. Điểm dừng và bảo vệ lựa chọn

Có lưu tiến trình, tạm dừng thực sự trong bản một người và nhắc nghỉ tùy chọn do gia đình cấu hình. Không dùng chuỗi đăng nhập mất thưởng, giảm sức mạnh pet khi nghỉ, rương trả tiền hoặc khuyến mại đếm ngược.

Trang bị ghim không hết hạn; craft không thất bại ngẫu nhiên; nguyên liệu có con đường tích lũy bảo đảm. Đây là các lựa chọn thiết kế nhằm giữ mục tiêu dài hạn mà không tạo áp lực phải chơi ngay.

## 19. Nội dung bổ sung và động lực dài hạn

Mục tiêu là khiến người chơi muốn quay lại vì khám phá, làm chủ kỹ năng và thấy thành quả, không chỉ vì phần thưởng ngẫu nhiên.

| Bổ sung | Cách hoạt động | Vai trò |
|---|---|---|
| **Ngôi làng hồi sinh** | Cứu cư dân, mở lại cửa hàng/xưởng, khôi phục Đèn Trụ | Thành quả thay đổi thế giới |
| **Pet có cá tính** | Phản ứng với bí mật, ánh sáng và môi trường; ngoại hình mở bằng nhiệm vụ | Gắn bó, hỗ trợ khám phá |
| **Combo môi trường** | Đóng băng nước, dẫn ánh sáng, dùng gió với cơ cấu | Giải quyết vấn đề theo nhiều cách |
| **Chọn đường có ý nghĩa** | Đường an toàn, đường nhiều quái, nhánh câu đố hoặc kho báu | Chủ động chọn thử thách |
| **Sổ tay khám phá** | Ghi sinh vật, dấu chân, địa danh, công thức và nguồn vật liệu | Mục tiêu sưu tập rõ ràng |
| **Nhân vật phụ trở lại** | Cư dân được cứu trở về làng và tham gia nhiệm vụ sau | Liên kết cốt truyện với hoạt động |
| **Mục tiêu chế tạo** | Đánh dấu một công thức, theo dõi nguyên liệu trong HUD tùy chọn | Biết hành trình tiếp theo giúp đạt món gì |
| **Mục tiêu tiết kiệm** | Ghim đồ shop, nhìn số vàng còn thiếu | Tiến trình mua sắm minh bạch |
| **Nội dung cấp 50** | Boss biến thể, maze đặc biệt, công thức bộ và ngoại hình | Có nơi dùng gói kỹ năng cuối mà không vượt cấp 50 |
| **Hợp tác gia đình, giai đoạn sau** | Hai người giúp nhau vượt maze và cứu nhau | Chơi cùng; chưa thuộc phạm vi bản cơ sở |

Các tương tác môi trường của nghề không được khóa tuyến chính: nếu chỉ một nghề có phép phù hợp, cần có công cụ hoặc đường khác cho hai nghề còn lại.

Sổ sưu tập, pet và công thức không bắt buộc đăng nhập đúng một ngày cụ thể. Nội dung chơi lại cần thay đổi bố cục, mục tiêu hoặc cách giải quyết, không chỉ tăng lượng quái cần tiêu diệt.

## 20. Phạm vi phát triển và dữ liệu cấu hình

### 20.1. Lộ trình đề xuất

| Giai đoạn | Phạm vi | Mục tiêu kiểm chứng |
|---|---|---|
| **1. Nguyên mẫu lõi** | Một nghề, một maze nhỏ, di chuyển, đánh, HP, vài quái, rương, lối thoát | Tìm đường và chiến đấu có rõ ràng, có vui không? |
| **2. Vòng lặp đồ và kinh tế** | Tự nhặt, balo vô hạn, bộ lọc giữ đồ, tự bán, shop 8 ô đổi mỗi lần mở, ghim đồ, một quest mở craft, một boss và một nhóm công thức | Đồ không mất/nhân đôi; mua và craft tạo mục tiêu hữu ích |
| **3. Bản chơi thử vùng 1** | Ba nghề cơ bản, ngày đêm, điểm an toàn, khoảng năm mẫu quest, mở vùng theo lối thoát | Trẻ hiểu mục tiêu, thao tác và không mắc kẹt |
| **4. Nội dung đầy đủ** | Năm vùng, cấp 50, 15 loại quest, ba gói kỹ năng, bộ đồ, craft theo vùng, nội dung cấp 50 | Tiến trình đủ đa dạng và kinh tế không ép cày lặp |

Không cần làm đủ 50 cấp hoặc tất cả độ hiếm trước khi kiểm chứng vòng lặp lõi. Có thể dùng cấu hình thử nghiệm nội bộ để kiểm tra đồ bạch kim và craft cấp 50 mà không coi đó là tiến trình công khai đã hoàn thiện.

### 20.2. Nhóm dữ liệu đề xuất

Tên kỹ thuật dưới đây là gợi ý phân tách dữ liệu, không khóa vào một engine hoặc ngôn ngữ lập trình.

| Nhóm | Nội dung quan trọng |
|---|---|
| `Character` | Nghề, cấp, EXP, HP/mana, chỉ số, vàng, vùng và cờ mở khóa |
| `ClassDefinition` | Chỉ số nền, tăng trưởng, vũ khí hợp lệ, gói kỹ năng |
| `SkillDefinition` | Cấp mở, mana, hồi chiêu, tác động, biến thể |
| `RegionDefinition` | Khoảng cấp quái, cơ chế, boss, yêu cầu mở cổng |
| `MazeInstance` | Bố cục, seed, trạng thái cửa/bẫy/công tắc, điểm an toàn, đồng hồ ngày đêm |
| `QuestTemplate` / `QuestInstance` | Mẫu, độ khó, mục tiêu đã chọn, tiến độ, phần thưởng đã nhận |
| `ItemTemplate` | Slot, nghề, cấp, bậc hiếm, ngân sách thuộc tính, bộ, giá nền |
| `ItemInstance` | Mã món duy nhất, thuộc tính thực tế, nguồn nhận, cờ khóa, trạng thái sở hữu |
| `EquipmentSet` | Mốc 2/4/6 món, hiệu ứng, quy tắc tăng theo độ hiếm |
| `Inventory` | Danh sách mã trang bị, số lượng nguyên liệu/vật phẩm, bộ lọc và dấu yêu thích |
| `LootTable` / `LootEvent` | Xác suất có đồ, độ hiếm có điều kiện, nguồn, mã thưởng và trạng thái đã cấp |
| `AutoSellPolicy` | Trạng thái bật, nhóm độ hiếm cho phép, các quy tắc bảo vệ |
| `ShopVisit` / `ShopOffer` | Lượt ghé, món đã sinh, giá chốt, đã mua/hết hiệu lực/đã ghim |
| `PinnedOffer` | Mã đề nghị, giá và thuộc tính giữ nguyên, trạng thái đã mua |
| `Recipe` | Nhiệm vụ mở, đầu ra, nguyên liệu, phí, phiên bản công thức |
| `CraftTransaction` | Mã yêu cầu, đầu vào, đầu ra, kết quả xử lý |
| `TransactionLedger` | Tiền và vật phẩm trước/sau giao dịch, liên kết hoàn tác/mua lại |

### 20.3. Dữ liệu cần lưu

Lưu cả tiến trình nhân vật, đồ trong balo, pet, sách, công thức, vật liệu, shop ghim, bộ lọc tự bán, lịch sử thu hồi và trạng thái maze đang chơi. Chỉ lưu “cấp + tiền” là không đủ để tiếp tục đúng một maze đã thay đổi tường hoặc một nhiệm vụ đang hộ tống.

Cấu hình EXP, tỉ lệ loot/shop, giá, công thức, thuộc tính và nhiệm vụ có phiên bản riêng để điều chỉnh mà không sửa logic xử lý ở nhiều nơi. Một món đã mua hoặc craft giữ thuộc tính đã ghi nhận; không tự thay đổi theo một lượt ngẫu nhiên mới khi tải hồ sơ.

## 21. Tiêu chí nghiệm thu và các quyết định còn mở

### 21.1. Kiểm tra chức năng bắt buộc

| Mã | Tình huống | Kết quả mong đợi |
|---|---|---|
| CORE-01 | Chơi bằng bàn phím, không dùng chuột | Đi, đánh, mở cửa, mua đồ và craft đều thực hiện được |
| LEVEL-01 | Đạt cấp 50 rồi nhận thêm EXP | Không lên cấp 51 hoặc nhận chỉ số cấp ẩn |
| LEVEL-02 | Đối chiếu EXP cấp 1–49 | Khớp công thức và tổng 458.150 của cấu hình cơ sở |
| SKILL-01 | Đi qua mốc 20, 40, 50 | Mở đúng gói; không tạo hơn ba kỹ năng chủ động gắn phím |
| MAP-01 | Sinh quái ở từng vùng | Không có cấp ngoài khoảng đã cấu hình |
| MAP-02 | Đánh boss nhưng chưa tìm lối thoát | Chưa mở vùng tiếp theo |
| MAP-03 | Đủ điều kiện cổng và đi qua lối thoát tuyến chính | Mở vùng kế tiếp; maze phụ không thay thế mốc này |
| MAZE-01 | Sinh maze và đổi tường qua nhiều trạng thái | Không chặn chìa khóa, NPC, mục tiêu hoặc tạo tình huống không thể giải |
| DAY-01 | Chạy đủ chu kỳ ngày đêm | Ngày 5 phút, đêm 5 phút; tầm nhìn không dưới mức cấu hình |
| SAFE-01 | Quái/nhân vật đứng hai bên vùng bảo vệ | Không thể đánh xuyên ranh giới để lợi dụng |
| LOOT-01 | Quái chết và sinh tiền/đồ | Tự nhận, không cần nhấn nhặt hoặc đi tới món |
| LOOT-02 | Nhân vật bị hạ, rời phòng hoặc ngắt kết nối sau khi thưởng được ghi nhận | Không mất hoặc nhận trùng thưởng |
| BAG-01 | Có số lượng trang bị rất lớn | Vẫn nhặt được; giao diện tải từng phần, không báo đầy balo |
| SELL-01 | Bật tự bán rồi nhận đồ tím/vàng/bạch kim, đồ bộ hoặc nguyên liệu | Tất cả được giữ |
| SELL-02 | Nhận đồ điểm thấp hơn nhưng tăng mana hữu ích hoặc kích hoạt bộ | Không tự bán |
| SELL-03 | Nhận đồ chưa đủ cấp, nghề khác, đồ mới mua hoặc vừa craft | Không tự bán |
| SELL-04 | Đổi quy tắc tự bán khi balo có đồ cũ | Không tự bán hàng loạt trước khi xem trước và xác nhận |
| SELL-05 | Mua lại một món đã tự bán | Trừ đúng vàng đã nhận, khôi phục đúng món, không thể lấy lần hai |
| SHOP-01 | Đóng rồi mở lại shop | Tạo lượt mới và 8 đề nghị mới theo bảng xác suất |
| SHOP-02 | Chỉ xem chi tiết hoặc gửi lại yêu cầu cùng lượt | Không tạo thêm lượt ngoài ý muốn |
| SHOP-03 | Ghim món rồi mở shop lại, thoát game hoặc lên cấp | Món ghim giữ nguyên giá/thuộc tính, quầy chính vẫn đổi |
| SHOP-04 | Mua hàng đã bán, đề nghị cũ hết hiệu lực hoặc không đủ vàng | Từ chối an toàn, không trừ tiền/cấp đồ sai |
| SHOP-05 | Tạo mẫu thống kê đủ lớn | Tỉ lệ độ hiếm hội tụ về cấu hình; không yêu cầu khớp chính xác trong một mẫu nhỏ |
| SHOP-06 | Mua rồi bán ngay | Không tạo lợi nhuận từ chênh lệch giá |
| CRAFT-01 | Chưa làm nhiệm vụ mở xưởng/công thức | Hiển thị điều kiện, không cho craft trái phép |
| CRAFT-02 | Hoàn thành nhiệm vụ mở xưởng | Mở vĩnh viễn; nhận được lượt hướng dẫn có đủ đầu vào |
| CRAFT-03 | Đánh boss không rơi lõi qua nhiều lượt | Vẫn tích mảnh/huy hiệu và đổi được lõi |
| CRAFT-04 | Craft hợp lệ | Nhận đúng món 100%, trừ đúng nguyên liệu/phí và tự bảo vệ đầu ra |
| CRAFT-05 | Bấm lặp hoặc ngắt kết nối giữa giao dịch | Một yêu cầu chỉ tạo một kết quả, không mất đầu vào hoặc nhân đôi đồ |
| UI-01 | Không phân biệt được màu hiếm hoặc chưa đọc nhanh | Có tên, biểu tượng và hướng dẫn không tự biến mất |
| SAVE-01 | Lưu, thoát và tiếp tục | Giữ tiến trình, đồ, nhiệm vụ, shop ghim, công thức và trạng thái maze |

### 21.2. Kiểm chứng qua chơi thử

Quan sát trẻ có hiểu nhiệm vụ tiếp theo, dùng được bàn phím, nhận ra đòn nguy hiểm và tìm được trợ giúp không. Kiểm tra xem tự nhặt/tự bán có giảm thao tác mà vẫn khiến trẻ hiểu mình vừa nhận gì.

Đo thu nhập vàng ròng mỗi hành trình, số món bị tự bán, tần suất giữ đồ đúng, số lần người chơi phải sửa quyết định của bộ lọc, số lượt boss để đạt một công thức và lý do mở lại shop. Nếu mở–đóng shop lặp trở thành hoạt động chính thay vì khám phá, cần xem lại giá trị các vòng lặp và cân nhắc phương án refresh thay thế đã nêu.

Không tối ưu duy nhất theo tổng thời gian chơi. Theo dõi cả khả năng dừng sau một mục tiêu, cảm giác tiến triển và việc hoàn thành mà không cần trang bị hiếm nhất. Chơi thử với trẻ cần sự đồng ý và giám sát phù hợp của phụ huynh.

### 21.3. Những điểm chưa chốt bằng dữ liệu

| Quyết định | Phương án cơ sở hiện tại | Phần còn cần kiểm chứng |
|---|---|---|
| Nền tảng | 2D, bàn phím; chưa chọn engine | Web hay ứng dụng máy tính, thiết bị mục tiêu |
| Hạ tầng | PvE một người, có thiết kế giao dịch để lưu server | Phạm vi offline, tài khoản, đồng bộ |
| Giá và thu nhập | Giá theo cấp/slot/độ hiếm; đồ tốt đắt hơn | Mức tiết kiệm hợp lý trong thực tế chơi |
| Tỉ lệ đồ | Bảng loot/shop riêng, tỉ lệ nêu rõ theo lượt | Tần suất nâng cấp và phân bố sức mạnh |
| Tự bán | Mặc định tắt; ưu tiên giữ, chỉ xét trắng/xanh được bật | Độ chính xác nhận diện đồ thật sự thừa |
| Craft | Mở bằng nhiệm vụ, nguyên liệu boss, thành công 100% | Chi phí vật liệu, mức lặp boss, số công thức |
| Refresh shop | Mỗi lần đóng rồi mở lại, miễn phí | Có bị lấn át hoạt động khám phá hay không |
| Tiến trình | Năm vùng, ba nghề, cấp 50 | Nhịp mở nội dung và độ dài hành trình |

**Ưu tiên thiết kế cuối cùng:** tìm đường thú vị, chiến đấu dễ điều khiển và tiến bộ nhìn thấy rõ. Đồ rơi, cửa hàng, tự bán và chế tạo phải hỗ trợ ba yếu tố này; không biến việc quản lý hoặc săn may mắn thành công việc chính của người chơi.

---

## Ghi chú phiên bản

### 1.1 — 13/10/2026

- Hợp nhất nội dung concept ban đầu thành tài liệu xuyên suốt, không chỉ phụ lục tính năng.
- Bổ sung quy tắc rơi đồ và xác suất có điều kiện; tự động ghi nhận tiền/vật phẩm.
- Chốt balo không giới hạn ô, phân loại và tự bán ưu tiên bảo vệ đồ hữu ích/hiếm.
- Bổ sung cửa hàng làm mới mỗi lần mở lại, tỉ lệ hàng, định giá và ghim món để tích góp.
- Bổ sung xưởng mở bằng nhiệm vụ, nguyên liệu boss, đổi huy hiệu, công thức và craft có kết quả xác định.
- Bổ sung kiểm tra mất/nhân đôi đồ, chênh lệch giá mua–bán và điều kiện nghiệm thu.
- Giữ ba nghề, năm vùng, giới hạn cấp 50, kỹ năng 20/40/50, 15 loại nhiệm vụ, ngày đêm và mê cung biến đổi.
