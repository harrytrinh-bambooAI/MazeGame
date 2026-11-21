# MÊ CUNG ÁNH SÁNG
## Quest & Story Bible — Phiên bản 1.2

**Tên tuyến truyện:** Bình Minh Không Khóa Cửa  
**Ngày soạn:** 17/10/2026  
**Đối tượng:** Trẻ từ lớp 1 trở lên; hỗ trợ đọc tiếng Việt, gợi ý và thao tác đơn giản.  
**Phạm vi:** 5 khu vực, cấp 1–50, 40 nhiệm vụ chính trong 10 chương, 1 nhiệm vụ kết truyện, 30 nhiệm vụ phụ có cốt truyện trong 6 chuỗi, 15 mẫu hợp đồng ngẫu nhiên và đề cương 20 chương truyện tranh.  
**Tài liệu nền:** `me_cung_anh_sang_game_context_v1_1.md`.  
**Trạng thái:** Đề xuất sáng tạo và cấu hình thử nghiệm. Đã kiểm tra số học EXP và quan hệ phụ thuộc trong dữ liệu đi kèm quy trình soạn; chưa kiểm thử trong một bản game chạy được hoặc với người chơi.

> **Có tiết lộ toàn bộ cốt truyện.** Tài liệu dùng chung cho người thiết kế nhiệm vụ, lập trình, biên kịch, họa sĩ và người thiết kế phần thưởng. Không phải kịch bản để hiển thị nguyên văn cho trẻ trong lúc chơi.
>
> Đây là phần mở rộng chuyên sâu về nhiệm vụ và truyện, không thay thế toàn bộ đặc tả chiến đấu, balo, cửa hàng, craft hoặc giao dịch của v1.1. Những thay đổi có chủ ý so với nền được ghi rõ ở mục 1.

---

## Mục lục

1. Phạm vi kế thừa và các quyết định mới
2. Cốt truyện chính và quy tắc thế giới
3. Nhân vật và tuyến phát triển
4. Quy tắc nhận quest, lên cấp và mở bản đồ
5. Bảng tiến trình EXP của 10 chương
6. Chi tiết 40 nhiệm vụ chính
7. Phần thưởng chính, trang bị và kỹ năng
8. Vai trò và cấu trúc nhiệm vụ phụ
9. Chi tiết 30 nhiệm vụ phụ có truyện
10. Mười lăm mẫu nhiệm vụ ngẫu nhiên gắn thế giới
11. Liên kết giữa bản đồ, quest và các chuỗi phụ
12. Trạng thái thế giới, kết thúc và chơi lại
13. Nền tảng chuyển thể truyện tranh
14. Mẫu dàn trang và lời thoại
15. Cấu trúc dữ liệu triển khai
16. Kiểm thử và tiêu chí nghiệm thu
17. Phạm vi ưu tiên và ghi chú phiên bản

---

## 1. Phạm vi kế thừa và các quyết định mới

Giữ nguyên ba nghề Hộ vệ, Xạ thủ, Pháp sư; năm khu vực và năm boss; cấp tối đa 50; kỹ năng lớn ở cấp 20/40/50; kỹ năng nhập môn cấp 3; pet bảo đảm ở cấp 10; chu kỳ ngày 5 phút/đêm 5 phút; mê cung có chìa khóa, bẫy, tường động và điểm an toàn.

Giữ nguyên tự nhặt, phân loại, balo không giới hạn, tự bán mặc định tắt và bảo vệ đồ quan trọng. Cửa hàng vẫn làm mới quầy ngẫu nhiên mỗi lần mở lại, giữ món đã ghim. Craft vẫn mở bằng nhiệm vụ, dùng nguyên liệu boss, thành công 100%, không thêm nâng sao hoặc quay thuộc tính có trả phí.

### 1.1. Những bổ sung có chủ ý

| Nội dung | Quyết định ở v1.2 |
|---|---|
| Khóa cấp nhiệm vụ | Main quest yêu cầu cả cấp tối thiểu và quest trước. Đây là cập nhật theo yêu cầu mới so với khuyến nghị không khóa cấp cứng trong v1.1. |
| Khóa bản đồ | Không thêm một khóa cấp bản đồ độc lập chồng lên chuỗi quest. Vẫn cần đủ cờ cốt truyện và thực sự đi qua lối thoát chính. |
| Khoảng 1–5, 5–10… | Là khoảng tiến trình chương; không phải hai nhiệm vụ cùng thưởng cho một lần lên cấp. EXP luôn tính từ cấp đầu tới trước cấp cuối. |
| EXP chính | Thưởng cố định của tuyến chính tự đủ đưa nhân vật từ 1 đến 50; quest phụ không là điều kiện bù cấp. |
| Mốc kỹ năng | Cấp 20 và 40 mở sau khi nhận EXP ở cuối chương tương ứng. Cấp 50 mở trước trận boss cuối. |
| Trang bị mốc | Đồ có tên, nghề, cấp và chất lượng xác định; không sử dụng bảng loot ngẫu nhiên để quyết định phần thưởng cốt lõi. |
| Đồ “nâng cấp” | Nhận phiên bản trang bị mới theo mốc. Không tự thay đổi chỉ số đồ cũ và không tiêu hủy đồ đang mặc. |
| Nhiệm vụ phụ | Tách quest có truyện một lần khỏi hợp đồng ngẫu nhiên có thể lặp. Không dùng randomness để quyết định một NPC quan trọng có xuất hiện hay không. |
| Nguyên liệu cuối game | Boss chơi lại ở đấu trường ký ức vẫn cấp vật liệu vùng theo v1.1; không phải giết lại nhân vật đã được cứu. |

### 1.2. Vai trò của từng lớp nội dung

**Main quest** trả lời “chuyện gì đang xảy ra, vì sao phải đi tiếp?”, cung cấp phần lớn cảm giác lên cấp và bộ khung sức mạnh bảo đảm. **Side quest có truyện** trả lời “những người sống ở đây là ai?”, trả thưởng vàng, đồ tùy chọn, công thức, sách và thay đổi thế giới. **Hợp đồng ngẫu nhiên** trả lời “hôm nay ở vùng này có cuộc khám phá gì?”, cung cấp chơi lại mà không sửa sự thật của cốt truyện.

Một người chỉ chơi main vẫn xem được kết thúc đầy đủ, có cả ba gói kỹ năng và đủ trang bị để thắng. Một người khám phá side có nhiều lựa chọn xây dựng nhân vật, nhiều người quen, làng sống động và thêm chất liệu truyện tranh; không bị coi là đã chọn “kết thúc đúng” thay người khác.

## 2. Cốt truyện chính và quy tắc thế giới

### 2.1. Câu giới thiệu ngắn

Khi một người máy muốn bảo vệ cư dân bằng cách khóa mọi con đường, những tân binh của Đội Thám Hiểm Ánh Sáng phải nối lại năm Đèn Trụ, giải cứu các sinh vật canh đèn và chứng minh rằng tìm được đường về không có nghĩa là không bao giờ được bước ra.

### 2.2. Tóm tắt toàn bộ truyện

Vương quốc Đom Đóm được dẫn đường bởi năm Đèn Trụ, do cư dân và những sinh vật canh đèn cùng chăm sóc. Người Giữ Lối là một người máy phụ trách bản đồ và các cổng chuyển đường. Nó từng kiên nhẫn đưa những người bị lạc về nhà.

Một cơn bão làm mạng tín hiệu đứt đoạn. Không còn biết tuyến nào an toàn, Người Giữ Lối biến mệnh lệnh khẩn cấp “đóng lối nguy hiểm” thành quy tắc đóng mọi lối chưa chắc chắn. Càng nhiều cư dân mắc kẹt, nó càng sợ mình chưa bảo vệ đủ. Nó trở thành **Ngài Khép Cổng**, dùng các vòng khóa điều khiển sinh vật canh đèn và hút năng lượng về Lâu Đài Nhật Nguyệt.

Kế hoạch cuối của nó là **Ngày Vĩnh Cửu**: khóa Rồng Nhật Thực, dừng nhịp ngày đêm rồi cố định tất cả con đường. Kế hoạch này chưa thành công trong thời gian chiến dịch; thế giới vẫn đổi ngày đêm theo chu kỳ cơ sở.

Trước khi bị khóa, Rồng gửi đi một đốm tín hiệu cầu cứu. Đốm sáng ấy trở thành **Tí Tách**, gặp người chơi giữa con đường làng vừa biến thành mê cung. Tí Tách không nhớ trọn nguồn gốc, chỉ biết mình muốn tìm lại những con đường đang mất.

Tại rừng, đội nhận ra quái vật có thể đang bảo vệ ai đó. Trong mỏ, họ học cách chia ánh sáng. Qua đầm lầy, họ thấy bảo vệ không phải giữ người khác ở lại. Thành Cổ cho biết nguồn gốc đối thủ, còn Vườn Trăng cho thấy lý do không thể xóa ban đêm. Những người và sinh vật đã được giúp nối mạng đèn để giải cứu Rồng.

Chiến thắng không đến chỉ từ nói một câu khiến đối thủ đổi ý: đội phải ngắt vòng điều khiển, sửa đường và đặt lại giới hạn quyền đóng cổng. Người Giữ Lối nhận trách nhiệm, cùng cư dân sửa hậu quả. Đêm vẫn trở lại, Tí Tách vẫn đồng hành, và những cánh cửa giờ có lối ra.

### 2.3. Năm Đèn Trụ có chức năng khác nhau

| Khu vực | Chức năng Đèn Trụ | Ấn cốt truyện | Vì sao dẫn sang vùng tiếp theo |
|---|---|---|---|
| Rừng Đom Đóm | Giữ dấu mốc và hướng đi | Ấn Dẫn Lối | Khôi phục hướng nhưng còn thiếu nguồn truyền sáng từ mỏ. |
| Mỏ Pha Lê | Truyền ánh sáng trong mạng | Lăng Kính Truyền Sáng | Ánh sáng đã chạy lại nhưng nhịp truyền bị nhiễu tại đầm lầy. |
| Đầm Lầy Sương | Điều hòa nhịp sống và tín hiệu | Nhịp Sương | Nhịp đúng mở cổng sống của Thành Cổ, nơi phát lệnh khóa. |
| Thành Cổ Bánh Răng | Điều khiển đường và cửa cục bộ | Bánh Răng Tự Do | Giành quyền mở đường lên lâu đài; trung tâm vẫn bị vòng khóa khống chế. |
| Lâu Đài Nhật Nguyệt | Cân bằng mạng đèn và nhịp ngày đêm | Ấn Nhật Nguyệt | Hoàn tất la bàn, giải cứu Rồng, kết thúc kế hoạch Ngày Vĩnh Cửu. |

Bốn lần phục hồi đầu làm vùng tương ứng an toàn hơn nhưng chưa hủy quyền khóa trung tâm. Đây là lý do xung đột chưa kết thúc sau Đèn Trụ đầu tiên. Cả năm cơ chế đều phải được giới thiệu trong gameplay trước khi phối hợp ở lâu đài.

### 2.4. La Bàn Năm Nhịp

La bàn là công cụ nhiệm vụ, nằm trong ngăn được bảo vệ, không chiếm slot trang bị và không tăng số phím skill. Các ấn nhận cố định, không thể bán hoặc bị craft nhầm. Người chơi sử dụng tại điểm tương tác E được đánh dấu; la bàn không tự mở mọi cửa ở mọi nơi.

Ở MQ10-03, bốn ấn kết hợp **tín hiệu của Rồng** để mở nghi thức kỹ năng cuối. Đây chưa phải sở hữu Ấn Nhật Nguyệt hoặc khôi phục Đèn Trụ thứ năm. Hai việc đó chỉ xảy ra sau khi thắng trận giải cứu Rồng trong MQ10-04; không có vòng lặp cần đồ từ boss để được phép đánh chính boss đó.

### 2.5. Sự thật không được đổi khi mở rộng nội dung

Đêm tự nhiên không xấu. Những sinh vật canh đèn còn sống sau trận chính. Tí Tách không cần hy sinh. Ngài Khép Cổng có động cơ dễ hiểu nhưng hành vi vẫn gây hại và phải sửa. Ba nghề đều giải được tuyến chính. Mạng đèn không thay cho quyền lựa chọn của cư dân. Quyền lực cuối truyện vẫn giới hạn ở cấp 50.

## 3. Nhân vật và tuyến phát triển

| Nhân vật | Vai trò trong game/truyện | Mong muốn và điểm cần thay đổi | Dấu hiệu hình ảnh |
|---|---|---|---|
| Tân binh của người chơi | Nhân vật chính tùy biến, chọn một trong ba nghề | Ban đầu chỉ muốn tìm đường về; dần chủ động mở đường cho người khác | La bàn năm ô và biểu tượng nghề |
| Bơ — anh cả, nam Xạ thủ (comic) | Khám phá, dẫn đội, đọc đường | Học rằng dẫn đội không có nghĩa luôn biết hết; dám nói "anh chưa biết" và nghe hai em | Biểu tượng Lá; bản đồ cầm sát người, dần hạ thấp cho hai em cùng nhìn |
| Sữa — anh hai, nam Hộ vệ (comic) | Bảo vệ, đứng chắn phía trước, làm việc nặng | Học rằng bảo vệ là để người khác làm được phần việc của mình, không phải chắn mọi thứ | Biểu tượng Giọt nước; kiếm và khiên |
| Kem — em út, nữ Pháp sư (comic) | Quan sát chi tiết, giải đố | Nhỏ tuổi không đồng nghĩa chỉ đi theo; nói điều mình thấy, ngắn gọn | Biểu tượng Ngôi sao; gậy phép |
| Tí Tách | Bạn đồng hành xuyên truyện; pet chính thức từ cấp 10 | Sợ ánh sáng mình quá nhỏ; tìm được giá trị và nguồn gốc mà vẫn có bản sắc riêng | Đốm sáng có mặt, cánh như hai chiếc lá |
| Bác Lâm | Người giữ bản đồ, hướng dẫn khám phá | Học để người đi sau tự thêm đường thay vì trao một bản đồ “hoàn hảo” | Túi bản đồ, bút chì luôn ngắn |
| Cô Bông | Thương nhân và người tổ chức tiếp tế | Từ cứu xe hàng riêng tới xây tuyến tiếp tế chung | Xe hạt dẻ, mái bạt, nhiều nhãn có hình |
| Bác Mộc | Thợ rèn, mở craft và công thức | Dùng nghề để sửa thay vì chỉ làm đồ đánh mạnh hơn | Búa có dấu lá, tạp dề vá |
| Bà Sậy | Người dẫn đò vùng sương | Kết nối những người bị chia cắt | Mái chèo và dây đèn nhỏ |
| Miên | Người viết/giao thư ở xóm bè | Muốn tin rằng người khác vẫn nhớ mình dù đường bị ngăn | Hòm thư nhỏ và thiệp vẽ tay |
| Ốc Vít | Người máy hỗ trợ Thành Cổ | Tìm lại ý nghĩa của dẫn đường, có quyền chọn cách giúp | Bánh xe nhỏ và đèn mũi tên |
| Người Giữ Lối / Ngài Khép Cổng | Cùng một nhân vật, không phải hai đối thủ khác nhau | Sợ người khác đi lạc; phải bỏ cách bảo vệ bằng kiểm soát và nhận trách nhiệm sửa sai | Bàn tay máy cầm chìa khóa, đèn ngực như mặt số |
| Rồng Nhật Thực | Người canh nhịp ngày đêm, boss bị khống chế | Giữ cân bằng nhưng bị vòng khóa ngăn tự giải phóng | Một cánh có họa tiết mặt trời, một cánh có sao |

Trong game một người, nhân vật người chơi thực hiện toàn bộ mục tiêu. Hai nghề còn lại có thể là đồng đội NPC xuất hiện ở cảnh nghỉ hoặc qua trạm liên lạc; không bắt buộc có AI chiến đấu đi theo. Trong comic, dùng ba anh em Bơ–Sữa–Kem (cùng một gia đình, theo kịch bản `01_Kich_ban_tap_chinh.md`) để thể hiện ba cách suy nghĩ. Việc chia hành động cho ba nhân vật trong tranh không được biến thành yêu cầu hợp tác bắt buộc của game.

Chủng tộc/hình dạng chi tiết của cư dân có thể chốt ở art bible sau. Không tự thay đổi danh tính, chức năng hoặc quan hệ của họ giữa các tập chỉ vì thiết kế hình ảnh thay đổi.

## 4. Quy tắc nhận quest, lên cấp và mở bản đồ

### 4.1. Điều kiện nhận

`Có thể nhận = đủ cấp tối thiểu AND hoàn thành mọi quest tiền đề AND khu vực đã mở.`

Mỗi quest chính chỉ kiểm tra mốc cấp tại thời điểm nhận, trừ nghi thức kỹ năng được ghi rõ. Main quest không yêu cầu hoàn thành side quest, sở hữu đồ từ shop, craft món hiếm hoặc có một vật phẩm chỉ rơi ngẫu nhiên. Đủ cấp cao cũng không cho bỏ qua điều kiện câu chuyện.

Mốc 5 nằm ở cuối chương 1 và đầu chương 2 nhưng không thưởng trùng cùng một bước lên cấp. Đầu vùng 2/3/4/5 lần lượt có quest cấp 10/20/30/40, trong khi quái của vùng bắt đầu ở 11/21/31/41. Đây là chủ ý: nhiệm vụ đầu đi qua vùng tiếp nhận an toàn rồi gặp quái cao hơn khoảng một cấp.

Boss rừng/mỏ/đầm/thành có cấp 10/20/30/40, có thể gặp trên tuyến chuẩn ở cấp 8/18/28/38. Chênh tối đa hai cấp ở các trận này phải được cân bằng cùng đồ bảo đảm, cơ chế làm lộ điểm yếu và hỗ trợ; không đặt yêu cầu phải đạt đúng cấp boss. Boss cuối gặp ở cấp 50.

### 4.2. Đường cong và ngân sách EXP

```text
EXP lên cấp từ L tới L+1 = 100 + 40L + 10L², với 1 ≤ L < 50.
EXP chương A→B = tổng EXP lên cấp cho L từ A tới B−1.
Tổng thưởng EXP cố định của 40 main quest = 458.150.
```

Ngân sách 458.150 là **thưởng nhiệm vụ chính thuần**, chưa cộng EXP quái, rương hay quest phụ. Vì vậy, một người làm mọi mục tiêu bắt buộc, không chơi side, không săn quái thêm vẫn không bị thiếu cấp ở cổng quest tiếp theo. Không dùng một tỷ lệ “70% từ main” rồi âm thầm buộc trẻ tự tìm 30% còn thiếu.

Thưởng EXP từng quest là số cố định, không phải “bù lên đúng cấp”. Người đã có EXP từ khám phá vẫn nhận cùng lượng thưởng trước trần 50; không giảm phần thưởng vì chơi tích cực. Mốc cấp là sàn thiết kế, không cam kết mọi hồ sơ luôn có cùng cấp tại cùng cảnh.

Có thể chia tổng EXP của một quest dài thành các checkpoint có mã riêng. Mọi phần đã trả phải được trừ khỏi phần chưa trả; không trả lại tổng lần nữa khi nhận thưởng cuối. Đặc biệt, EXP dẫn tới mốc 10/20/40/50 phải được trả **trước** bước kiểm tra nhận pet hoặc nghi thức kỹ năng tương ứng.

### 4.3. Người chơi vượt cấp và giới hạn 50

Nếu làm nhiều side quest, nhân vật có thể cao hơn cấp khuyến nghị của main. Vẫn cho chơi tiếp; không tự tăng toàn bộ quái vùng cũ. Có thể đề xuất thử thách phụ khó hơn, nhưng không bắt bật cân bằng cấp động.

Người đạt cấp 20/40/50 sớm vẫn cần tới mốc cốt truyện tương ứng để học gói kỹ năng. Giao diện hiển thị rõ “Đã đủ cấp — tiếp tục tới [tên nghi thức]”, không gợi ý rằng còn thiếu sách ngẫu nhiên.

Tại cấp 50, EXP không cộng cấp, chỉ số hoặc tiền vô hạn. Hiển thị “Đã đạt cấp tối đa”; nhiệm vụ vẫn trả vật phẩm/vàng/phần truyện đúng cấu hình. Không tạo cấp 51 hoặc hệ cấp phụ trá hình.

### 4.4. Tiếp tục phiên và hỗ trợ

Mỗi quest dài có checkpoint trước boss hoặc trước một nhóm câu đố mới. Khi HP bằng 0 hoặc rời game, giữ EXP/phần thưởng đã xác nhận và khôi phục phần mục tiêu chưa xong. NPC hộ tống chờ khi người chơi đọc hướng dẫn. Không giới hạn số lần thử lại cốt truyện.

Một mục tiêu nổi bật trên giao diện, gợi ý theo ba mức và giọng đọc tiếng Việt cho phần chính. Đổi tường không làm mất NPC, vật phẩm nhiệm vụ hoặc đường hợp lệ; câu đố ngày đêm có công tắc cục bộ để không phải đứng chờ.

## 5. Bảng tiến trình EXP của 10 chương

Các con số dưới đây được tính từ công thức v1.1. “Mốc vào” là sàn của chương; chi tiết điều kiện từng quest ở mục 6.

| Chương | Khu vực | Mốc vào → ra | EXP main trong chương | EXP main lũy kế | Đích truyện |
|---|---|---:|---:|---:|---|

| 01 — Đêm chiếc đèn đi lạc | Rừng Đom Đóm | 1 → 5 | 1.100 | 1.100 | Khám phá bí mật và mở nửa sau khu vực |

| 02 — Gấu Rêu không phải kẻ trộm | Rừng Đom Đóm | 5 → 10 | 4.450 | 5.550 | Khôi phục Đèn Trụ và mở lối thoát |

| 03 — Những viên pha lê không chịu sáng | Mỏ Pha Lê | 10 → 15 | 10.200 | 15.750 | Khám phá bí mật và mở nửa sau khu vực |

| 04 — Trái tim trong lớp vỏ pha lê | Mỏ Pha Lê | 15 → 20 | 18.450 | 34.200 | Khôi phục Đèn Trụ và mở lối thoát |

| 05 — Lá thư trong sương | Đầm Lầy Sương | 20 → 25 | 29.200 | 63.400 | Khám phá bí mật và mở nửa sau khu vực |

| 06 — Người khổng lồ đang che mưa | Đầm Lầy Sương | 25 → 30 | 42.450 | 105.850 | Khôi phục Đèn Trụ và mở lối thoát |

| 07 — Thành phố của những cánh cửa đóng | Thành Cổ Bánh Răng | 30 → 35 | 58.200 | 164.050 | Khám phá bí mật và mở nửa sau khu vực |

| 08 — Tên thật của Ngài Khép Cổng | Thành Cổ Bánh Răng | 35 → 40 | 76.450 | 240.500 | Khôi phục Đèn Trụ và mở lối thoát |

| 09 — Lâu đài nhìn xuống mọi con đường | Lâu Đài Nhật Nguyệt | 40 → 45 | 97.200 | 337.700 | Khám phá bí mật và mở nửa sau khu vực |

| 10 — Bình minh không khóa cửa | Lâu Đài Nhật Nguyệt | 45 → 50 | 120.450 | 458.150 | Đạt cấp 50 trước boss; hoàn tất mạng đèn |

**Ví dụ chống kẹt cấp:** chương 4 bắt đầu cấp 15, có bốn quest nhận ở cấp 15/16/17/18. Thưởng cố định lần lượt 2.950/3.300/3.670/8.530 EXP, nên đường chính kết thúc ít nhất ở cấp 20. Không cần kiếm một side quest để đủ cấp học gói I.

**Ngoại lệ có chủ đích ở cuối:** chương 10 có các quest nhận ở cấp 45/46/48/50. Ba quest đầu trả tổng 120.450 EXP, đủ tới cấp 50; quest đánh boss cuối nhận ở cấp 50 và trả 0 EXP. Không khóa EXP cần để lên 50 phía sau con boss yêu cầu cấp 50.

## 6. Chi tiết 40 nhiệm vụ chính

Quy ước: EXP ghi trong từng nhiệm vụ là tổng cố định của mọi checkpoint thuộc nhiệm vụ đó. Vàng cơ sở ở mục này dùng công thức thử nghiệm `floor_10(0,25 × G(L))`, tối thiểu 10 vàng, với `G(L)=20+8L+2L²` và L là cấp yêu cầu. Đồ rơi từ quái/boss là nguồn riêng. Quà trang bị ở cuối chương được xác định tại mục 7, không tính là mở rương ngẫu nhiên.

### Chương 01. Đêm chiếc đèn đi lạc — cấp 1–5

**Khu vực:** Rừng Đom Đóm. **Chủ đề:** Dám bước ra, nhưng biết tìm sự giúp đỡ.

**Câu hỏi dẫn truyện:** Vì sao những con đường quen thuộc bỗng tự đổi chỗ?

#### MQ01-01 — Bức tường biết đi

**Yêu cầu:** cấp 1; Không; đây là nhiệm vụ đầu tiên.  
**Địa điểm:** Cổng Làng Đom Đóm → Lối Rễ Non.  
**Thưởng cố định:** 150 EXP + 10 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 2.

**Mục tiêu gameplay:**

1. Nhận vũ khí trắng cấp 1 trước trận đánh đầu tiên; học di chuyển và đánh thường.
2. Mở đường qua một nhóm quái nhỏ, quan sát tiền và đồ được tự nhặt.
3. Đi tới trạm đèn cùng đốm sáng Tí Tách; dùng điểm an toàn.

**Diễn biến truyện:** Một bức tường trượt ngang giữa con đường về nhà. Tí Tách xuất hiện từ chiếc đèn hỏng, nhưng cũng không biết vì sao mê cung đổi chỗ.

**Thay đổi và mở khóa:** Mở trạm nghỉ đầu tiên và nhật ký nhiệm vụ. Tí Tách mới là bạn đi cùng cốt truyện, chưa chiếm slot pet.

**Hướng dẫn cho người chơi:**

> Đi theo những cọc đèn tới trạm nghỉ. Nhấn J để đánh quái chặn đường.

**Hạt nhân cảnh truyện tranh:** Toàn cảnh đường làng gấp lại như một tấm bản đồ; Tí Tách lúng túng chỉ hai hướng cùng lúc.

#### MQ01-02 — La bàn không có phương Bắc

**Yêu cầu:** cấp 2; MQ01-01 đã hoàn thành.  
**Địa điểm:** Trạm Bản Đồ → Vườn Cọc Đèn.  
**Thưởng cố định:** 220 EXP + 10 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 3.

**Mục tiêu gameplay:**

1. Gặp bác Lâm và nhận La Bàn Năm Nhịp ở ngăn vật phẩm nhiệm vụ.
2. Bật ba cọc đèn được đánh dấu bằng hình lá, giọt nước và ngôi sao.
3. So sánh dấu mốc với bản đồ rồi tìm lối về trạm; không cần thuộc các hướng địa lý.

**Diễn biến truyện:** Chiếc la bàn có năm ô trống. Bác Lâm nhận ra đèn trong rừng không hỏng riêng lẻ: chúng mất liên lạc với cả mạng Đèn Trụ.

**Thay đổi và mở khóa:** Bản đồ lưu đường đã khám phá. Sau khi nhận EXP đạt cấp 3, tự mở kỹ năng nhập môn để thử ở nhiệm vụ tiếp theo.

**Hướng dẫn cho người chơi:**

> Thắp ba cọc đèn. Hãy nhìn cả hình trên cọc, không chỉ màu sắc.

**Hạt nhân cảnh truyện tranh:** Năm ô trên la bàn lóe lên rồi tắt; bác Lâm cất một bản đồ cũ có dấu bánh răng.

#### MQ01-03 — Ánh sáng bé bằng hạt đậu

**Yêu cầu:** cấp 3; MQ01-02 đã hoàn thành.  
**Địa điểm:** Vườn Cọc Đèn → Hành Lang Gai Mềm.  
**Thưởng cố định:** 310 EXP + 10 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 4.

**Mục tiêu gameplay:**

1. Thử kỹ năng nhập môn trên mục tiêu hướng dẫn; bình mana được cấp miễn phí.
2. Dùng công tắc môi trường để vượt cửa gai, bất kể nghề.
3. Lấy mảnh bảng chỉ đường sau phòng bẫy và mang đến cổng phụ.

**Diễn biến truyện:** Mặt sau bảng có một dấu khóa lạ: một bàn tay máy đang nắm chặt chùm chìa khóa. Cánh cửa nói: “Đóng lại thì sẽ an toàn.”

**Thay đổi và mở khóa:** Mở nhật ký manh mối và hướng dẫn gợi ý ba mức. Chưa giải thích danh tính chủ nhân dấu khóa.

**Hướng dẫn cho người chơi:**

> Dùng công tắc để mở cửa gai. Bạn không cần một loại phép đặc biệt.

**Hạt nhân cảnh truyện tranh:** Nhân vật thắng một chướng ngại nhỏ; bóng ổ khóa trên tường trông lớn hơn chính cánh cửa.

#### MQ01-04 — Chuyến xe mắc trong rễ

**Yêu cầu:** cấp 4; MQ01-03 đã hoàn thành.  
**Địa điểm:** Cổng Phụ → Bãi Xe Hạt Dẻ.  
**Thưởng cố định:** 420 EXP + 20 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 5.

**Mục tiêu gameplay:**

1. Mở chốt giữ xe của cô Bông và dọn đường về trại.
2. Hộ tống xe qua hai điểm dừng; xe luôn chờ khi người chơi xem hướng dẫn.
3. Mở quầy hàng, thử xem so sánh và ghim một món; không bắt buộc mua hoặc bật tự bán.

**Diễn biến truyện:** Cô Bông tìm thấy búa của bác Mộc cạnh một dấu chân gấu. Người trong làng tưởng gấu đã lấy trộm đồ, nhưng vết kéo xe lại hướng về nơi trú mưa.

**Thay đổi và mở khóa:** Mở cửa hàng vùng 1 và phần thưởng mốc cấp 5. Hướng dẫn tự bán là lựa chọn, mặc định vẫn tắt.

**Hướng dẫn cho người chơi:**

> Đưa xe của cô Bông về trại. Bạn có thể ghim món muốn mua để dành tiền sau.

**Hạt nhân cảnh truyện tranh:** Cửa hàng mở dưới một mái bạt rực sáng; ngoài bìa rừng, dấu chân khổng lồ biến mất dưới rễ cây.

**Móc nối sang chặng sau:** Cô Bông cho biết bác Mộc chưa trở về từ khu rừng sâu. Chỉ bác mới đọc được dấu khóa khắc trên cổng làng.

---

### Chương 02. Gấu Rêu không phải kẻ trộm — cấp 5–10

**Khu vực:** Rừng Đom Đóm. **Chủ đề:** Quan sát trước khi kết luận.

**Câu hỏi dẫn truyện:** Gấu Rêu đang tấn công ngôi làng, hay đang cố bảo vệ ai đó?

#### MQ02-01 — Tiếng búa dưới lòng cây

**Yêu cầu:** cấp 5; MQ01-04 đã hoàn thành.  
**Địa điểm:** Hốc Rễ Lớn → Xưởng Tạm.  
**Thưởng cố định:** 550 EXP + 20 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 6.

**Mục tiêu gameplay:**

1. Theo tiếng búa và mở cửa hốc cây.
2. Giải cứu bác Mộc bằng cách tắt chốt bẫy rồi dọn nhóm quái.
3. Đưa bác tới xưởng tạm; đồ nghề cần thiết là vật phẩm nhiệm vụ có sẵn.

**Diễn biến truyện:** Bác Mộc kể Gấu Rêu đã đẩy mình vào hốc cây trước khi một bức tường đổ xuống. Vòng gai phát sáng trên cổ gấu mới là thứ bất thường.

**Thay đổi và mở khóa:** Bác Mộc trở thành NPC thường trực; xưởng chưa hoạt động. Người chơi nhận hướng dẫn quan sát dấu hiệu khống chế.

**Hướng dẫn cho người chơi:**

> Tìm bác Mộc trong hốc cây. Tắt bẫy trước khi mở cửa.

**Hạt nhân cảnh truyện tranh:** Bàn tay gấu to lớn che phía trên một người thợ rèn nhỏ bé trong đoạn hồi tưởng.

#### MQ02-02 — Dấu chân đi ngược

**Yêu cầu:** cấp 6; MQ02-01 đã hoàn thành.  
**Địa điểm:** Suối Cạn → Bãi Nấm Non.  
**Thưởng cố định:** 700 EXP + 30 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 7.

**Mục tiêu gameplay:**

1. So sánh dấu chân, đồ rơi và nhánh cây gãy tại ba vị trí.
2. Dùng dấu vết để phân biệt đường đi thật với nhánh đánh lạc hướng.
3. Tìm những cư dân đang trú dưới tán cây và dẫn họ tới trạm an toàn.

**Diễn biến truyện:** Những đồ vật bị cho là “đánh cắp” được xếp thành chỗ trú. Gấu Rêu đã đưa người bị lạc khỏi các đoạn đường biến đổi.

**Thay đổi và mở khóa:** Mở lối tắt nối xưởng tạm với trạm nghỉ; cư dân được cứu có mặt trong các cảnh làng về sau.

**Hướng dẫn cho người chơi:**

> Tìm ba dấu vết. Dấu chân lớn không phải lúc nào cũng dẫn tới nguy hiểm.

**Hạt nhân cảnh truyện tranh:** Một tổ trú mưa ghép bằng thùng hàng bị mất, bên trong là những chiếc đèn của trẻ nhỏ.

#### MQ02-03 — Lối về của gấu

**Yêu cầu:** cấp 7; MQ02-02 đã hoàn thành.  
**Địa điểm:** Bãi Nấm Non → Vòng Rễ Cổ.  
**Thưởng cố định:** 870 EXP + 40 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 8.

**Mục tiêu gameplay:**

1. Thắp hai đèn dẫn về hang cũ của Gấu Rêu.
2. Tắt cổng sinh quái cung cấp năng lượng cho vòng gai.
3. Mở điểm an toàn trước đấu trường và học dấu hiệu báo đòn của gấu qua một mô hình.

**Diễn biến truyện:** Vòng gai nhận lệnh từ xa, không phải lời nguyền tự nhiên. Trên bộ phát cũng có hình bàn tay máy cầm chìa khóa.

**Thay đổi và mở khóa:** Đấu trường Gấu Rêu được mở. Không yêu cầu quái rơi một chìa khóa ngẫu nhiên.

**Hướng dẫn cho người chơi:**

> Tắt cổng quái rồi thắp đèn trước hang. Hãy nghỉ ở trạm trước trận đấu.

**Hạt nhân cảnh truyện tranh:** Một sợi sáng tối kéo từ vòng gai trên cổ gấu xuống đường hầm bỏ hoang.

#### MQ02-04 — Ánh Lửa Trong Xưởng

**Yêu cầu:** cấp 8; MQ02-03 đã hoàn thành.  
**Địa điểm:** Hang Gấu Rêu → Đèn Trụ Rừng → Xưởng Mộc → Lối Rễ Sáng.  
**Thưởng cố định:** 2.330 EXP + 50 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 10.

**Mục tiêu gameplay:**

1. Đánh bại Gấu Rêu cấp 10 bằng cách né đòn rồi phá các nút khóa; không giết gấu.
2. Nhận ít nhất 2 Mảnh Rêu Sáng và 1 Huy hiệu Rừng; khôi phục Đèn Trụ thứ nhất.
3. Nhận EXP ở trạm Đèn Trụ để đạt ít nhất cấp 10; Tí Tách chính thức trở thành pet.
4. Khôi phục xưởng, nhận công thức và lượt craft hướng dẫn; thao tác craft thử có thể bỏ qua.
5. Tìm Lối Rễ Sáng và tương tác rời mê cung để mở vùng 2.

**Diễn biến truyện:** Ấn Dẫn Lối đầu tiên hiện trên la bàn. Khi lò rèn sáng lại, đường ray dưới rừng phát ra tiếng ngân từ Mỏ Pha Lê.

**Thay đổi và mở khóa:** Mở pet, xưởng và quyền craft vĩnh viễn. Lượt hướng dẫn dùng 2 Mảnh Rêu Sáng, miễn phí vàng, tạo đồ xanh hợp nghề; không khóa nhiệm vụ chính vào việc đã craft.

**Hướng dẫn cho người chơi:**

> Phá nút khóa để giúp Gấu Rêu. Sau đó tìm Lối Rễ Sáng để mở vùng mới.

**Hạt nhân cảnh truyện tranh:** Gấu Rêu nằm ngủ cạnh xưởng vừa sáng lửa; một đoàn xe mỏ không người chạy ngang dưới gốc cây.

**Móc nối sang chặng sau:** Ấn Dẫn Lối đánh thức đường ray cũ dưới rừng. Đèn Trụ chỉ sáng tại chỗ vì nguồn pha lê truyền sáng ở Mỏ Pha Lê đã bị khóa.

---

### Chương 03. Những viên pha lê không chịu sáng — cấp 10–15

**Khu vực:** Mỏ Pha Lê. **Chủ đề:** Ánh sáng cần được chia sẻ để đi xa.

**Câu hỏi dẫn truyện:** Ai đang hút ánh sáng ra khỏi mỏ và mang nó đi đâu?

#### MQ03-01 — Đường ray dưới khu rừng

**Yêu cầu:** cấp 10; MQ02-04 đã hoàn thành.  
**Địa điểm:** Ga Rễ Sáng → Sảnh Mỏ.  
**Thưởng cố định:** 1.500 EXP + 70 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 11.

**Mục tiêu gameplay:**

1. Dùng Ấn Dẫn Lối qua tương tác E để nhận ra ray thật.
2. Chuyển hai ghi đường ray, mở tuyến xe tới Sảnh Mỏ.
3. Đưa thợ mỏ tới điểm an toàn đầu vùng; vật liệu sửa ray được đặt cố định tại hiện trường.

**Diễn biến truyện:** Pha lê vẫn sáng, nhưng ánh sáng không tới được đèn đường. Có ai đó đã đảo chiều cả hệ thống truyền dẫn.

**Thay đổi và mở khóa:** Cập nhật công cụ cốt truyện trên la bàn; không thêm phím kỹ năng hoặc slot trang bị. Quái vùng này có cấp 11–20 dù nhiệm vụ đầu mở từ cấp 10.

**Hướng dẫn cho người chơi:**

> Xoay ghi đường ray để nối tới Sảnh Mỏ. Đi theo biển có hình chiếc cuốc.

**Hạt nhân cảnh truyện tranh:** Các vệt sáng chảy ngược dưới chân đoàn xe, như những dòng sông nhỏ bị kéo về lòng đất.

#### MQ03-02 — Quầy hàng sau cửa kính

**Yêu cầu:** cấp 11; MQ03-01 đã hoàn thành.  
**Địa điểm:** Sảnh Mỏ → Chợ Thợ Mỏ.  
**Thưởng cố định:** 1.750 EXP + 80 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 12.

**Mục tiêu gameplay:**

1. Mở cửa kính bằng ba công tắc có ký hiệu.
2. Bảo vệ thợ mỏ chuyển hàng thiết yếu qua hành lang.
3. Khôi phục trạm tiếp tế của cô Bông; không yêu cầu mua món bất kỳ.

**Diễn biến truyện:** Trong thùng hàng có phiếu chuyển toàn bộ gương dẫn sáng tới một dự án mang tên “Ngày Vĩnh Cửu”. Cô Bông chưa từng nhận đơn đó.

**Thay đổi và mở khóa:** Mở cửa hàng vùng 2 và điểm nhận tiếp các chuỗi quest phụ vùng này.

**Hướng dẫn cho người chơi:**

> Mở cửa cho đoàn thợ mỏ. Quầy hàng sẽ hoạt động khi tuyến tiếp tế an toàn.

**Hạt nhân cảnh truyện tranh:** Những phiếu giao hàng bay thành một dải dài, tất cả cùng mang dấu bàn tay máy.

#### MQ03-03 — Ba tia sáng đi lạc

**Yêu cầu:** cấp 12; MQ03-02 đã hoàn thành.  
**Địa điểm:** Chợ Thợ Mỏ → Phòng Gương.  
**Thưởng cố định:** 2.020 EXP + 100 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 13.

**Mục tiêu gameplay:**

1. Xoay ba gương để nối nguồn sáng với các đích có cùng biểu tượng.
2. Mở đường sang phòng bên, tìm sơ đồ mạch bị đảo chiều.
3. Tắt một nguồn nhiễu để giảm số bẫy trên tuyến chính.

**Diễn biến truyện:** Dòng sáng bị hút theo một đường ống đi qua Đầm Lầy Sương. Mỏ là mắt xích đầu, chưa phải nơi phát lệnh.

**Thay đổi và mở khóa:** Mở bản đồ mạng truyền sáng; trò chơi không yêu cầu phân biệt màu để giải câu đố.

**Hướng dẫn cho người chơi:**

> Nối tia sáng tới đúng hình ở cuối đường. Bạn có thể đặt lại gương khi cần.

**Hạt nhân cảnh truyện tranh:** Bóng các nhân vật phản chiếu thành nhiều bản sao trên tường pha lê; một bản phản chiếu bị ổ khóa che mất.

#### MQ03-04 — Tiếng nói trong loa đá

**Yêu cầu:** cấp 13; MQ03-03 đã hoàn thành.  
**Địa điểm:** Phòng Gương → Tháp Chuyển Sáng.  
**Thưởng cố định:** 4.930 EXP + 110 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 15.

**Mục tiêu gameplay:**

1. Vượt hai phòng đổi hướng ánh sáng có điểm nghỉ giữa chặng.
2. Đánh miniboss Bọ Kẹp Kính cấp 15 và ngắt bộ phát khóa.
3. Thu bản ghi cố định trong máy rồi mở giếng xuống mỏ sâu.

**Diễn biến truyện:** Lần đầu nghe tiếng Ngài Khép Cổng: “Đứng yên là không thể đi lạc.” Bản ghi cho biết Cua Pha Lê đang giữ lăng kính trung tâm.

**Thay đổi và mở khóa:** Mở tầng mỏ sâu và thưởng mốc cấp 15. Miniboss không thay thế boss vùng hoặc điều kiện mở vùng kế tiếp.

**Hướng dẫn cho người chơi:**

> Tắt bộ phát trên tháp. Hãy né đòn kẹp trước khi tiến lại gần.

**Hạt nhân cảnh truyện tranh:** Một khuôn mặt bằng ổ khóa hiện trên loa đá; phía sau là hình mặt trời bị ghim đứng yên.

**Móc nối sang chặng sau:** Bộ phát lộ ra một giếng pha lê bị phong tỏa. Muốn giải phóng dòng sáng, phải tìm được người canh giữ bên dưới: Cua Pha Lê.

---

### Chương 04. Trái tim trong lớp vỏ pha lê — cấp 15–20

**Khu vực:** Mỏ Pha Lê. **Chủ đề:** Mạnh lên để bảo vệ, không chỉ để thắng.

**Câu hỏi dẫn truyện:** Có thể cứu Cua Pha Lê mà không phá nơi nó đang bảo vệ không?

#### MQ04-01 — Chiếc nôi dưới lòng mỏ

**Yêu cầu:** cấp 15; MQ03-04 đã hoàn thành.  
**Địa điểm:** Giếng Pha Lê → Hồ Tinh Thể.  
**Thưởng cố định:** 2.950 EXP + 140 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 16.

**Mục tiêu gameplay:**

1. Khảo sát ba cụm pha lê non mà cua đang bảo vệ.
2. Dọn vật cản để thợ mỏ rời khu nguy hiểm.
3. Dùng sơ đồ có sẵn xác định các mấu khóa trên lớp vỏ cua.

**Diễn biến truyện:** Cua không tích trữ kho báu: nó đang che chở những tinh thể nuôi sáng cả vùng. Bộ điều khiển khiến nó coi mọi người là kẻ phá hoại.

**Thay đổi và mở khóa:** Đánh dấu mục tiêu hợp lệ cho trận boss; vật thể cần bảo vệ được phân biệt bằng hình và chuyển động.

**Hướng dẫn cho người chơi:**

> Quan sát các cụm pha lê. Đừng đánh vào tinh thể non.

**Hạt nhân cảnh truyện tranh:** Dưới lớp vỏ cứng là một hồ sáng như bầu trời đầy sao.

#### MQ04-02 — Chuyến tàu chở bình minh

**Yêu cầu:** cấp 16; MQ04-01 đã hoàn thành.  
**Địa điểm:** Hồ Tinh Thể → Ga Gương.  
**Thưởng cố định:** 3.300 EXP + 160 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 17.

**Mục tiêu gameplay:**

1. Hộ tống xe chở gương phản xạ qua ba ga.
2. Tắt bẫy tại mỗi ga trước khi cho xe đi tiếp.
3. Dựng gương an toàn quanh giếng trung tâm.

**Diễn biến truyện:** Bác Mộc chế được gương phản xạ tín hiệu khóa thay vì phá vỏ cua. Một cách đánh mới được mở bằng công trình chung, không phải đồ hiếm.

**Thay đổi và mở khóa:** Tạo các vị trí phản xạ dùng trong đấu trường. NPC và xe không tiến khi trò chơi tạm dừng.

**Hướng dẫn cho người chơi:**

> Dừng ở từng ga để mở đường. Xe sẽ chờ bạn tắt bẫy.

**Hạt nhân cảnh truyện tranh:** Cả đoàn dùng áo che những gương mới khỏi bụi, trong khi Tí Tách nhìn thấy hàng chục bản sao của mình.

#### MQ04-03 — Khóa ánh sáng

**Yêu cầu:** cấp 17; MQ04-02 đã hoàn thành.  
**Địa điểm:** Ga Gương → Vành Đai Giếng.  
**Thưởng cố định:** 3.670 EXP + 180 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 18.

**Mục tiêu gameplay:**

1. Đóng hai cổng sinh quái liên kết với giếng.
2. Giải câu đố phân phối nguồn giữa cửa đi và lá chắn.
3. Mở trạm an toàn trước Cua Pha Lê.

**Diễn biến truyện:** Một đoạn thông điệp cũ trong máy nói “giúp mọi người tìm đường về”, trái ngược với mệnh lệnh đang phát. Có điều gì đã thay đổi ở người giữ cổng.

**Thay đổi và mở khóa:** Mở trận boss và lưu thông điệp cũ vào hồ sơ chính, không đặt manh mối thiết yếu trong quest phụ.

**Hướng dẫn cho người chơi:**

> Đóng hai cổng quái. Chia nguồn sáng để mở đường tới giếng.

**Hạt nhân cảnh truyện tranh:** Hai câu lệnh chồng lên nhau trên mặt kính: một chỉ đường về, một chỉ hình cánh cửa đóng.

#### MQ04-04 — Lăng kính và lời hứa

**Yêu cầu:** cấp 18; MQ04-03 đã hoàn thành.  
**Địa điểm:** Giếng Trung Tâm → Đèn Trụ Mỏ → Cửa Thang Nước.  
**Thưởng cố định:** 8.530 EXP + 200 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 20.

**Mục tiêu gameplay:**

1. Đánh Cua Pha Lê cấp 20; dùng gương môi trường để phản tín hiệu khóa rồi đánh các mấu lộ ra.
2. Nhận vật liệu boss, khôi phục Đèn Trụ thứ hai và nhận Lăng Kính Truyền Sáng.
3. Nhận EXP trước nghi thức nghề; ở cấp 20 mở gói kỹ năng I bảo đảm.
4. Nhận đồ mốc và tìm Cửa Thang Nước để mở vùng 3.

**Diễn biến truyện:** Khi ánh sáng được chia đúng hướng, cua bình tĩnh lại. Trong la bàn, lăng kính hiện một con đường nước dẫn vào đầm lầy.

**Thay đổi và mở khóa:** Mở gói I, hai món bộ đầu tiên và vùng 3 sau thao tác rời maze. Công thức nâng cao có chuỗi phụ riêng, không là điều kiện tiếp tục.

**Hướng dẫn cho người chơi:**

> Dùng gương phá khóa trên vỏ cua. Sau nghi thức, tìm lối ra bên thang nước.

**Hạt nhân cảnh truyện tranh:** Cua nâng chiếc càng thành một cây cầu; tia sáng xuyên qua lăng kính chiếu tới màn sương xa.

**Móc nối sang chặng sau:** Lăng Kính Truyền Sáng cho thấy đường năng lượng chìm trong sương. Phải tới Đầm Lầy để tìm lại nhịp truyền đang bị lệch.

---

### Chương 05. Lá thư trong sương — cấp 20–25

**Khu vực:** Đầm Lầy Sương. **Chủ đề:** Nhớ đến người ở phía bên kia con đường.

**Câu hỏi dẫn truyện:** Vì sao những ngôi nhà vẫn còn đó mà cư dân lại không tìm được nhau?

#### MQ05-01 — Bến đò chưa có trên bản đồ

**Yêu cầu:** cấp 20; MQ04-04 đã hoàn thành.  
**Địa điểm:** Cửa Thang Nước → Bến Sậy.  
**Thưởng cố định:** 4.900 EXP + 240 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 21.

**Mục tiêu gameplay:**

1. Dùng lăng kính nhận ra các cọc bến trong sương.
2. Mở neo và đưa bà Sậy về bến an toàn.
3. Nối ba đèn mốc để không lạc khi đêm xuống.

**Diễn biến truyện:** Bà Sậy nghe những âm thanh khác nhau từ cùng một ngọn đèn. Sương chỉ làm khó nhìn; tín hiệu khóa mới khiến đường đi mất ổn định.

**Thay đổi và mở khóa:** Mở bến an toàn vùng 3. Không đồng nhất đêm hoặc sương tự nhiên với cái ác.

**Hướng dẫn cho người chơi:**

> Soi lăng kính vào cọc bến. Đi theo các cọc có hình con thuyền.

**Hạt nhân cảnh truyện tranh:** Một bến đò dần xuất hiện trong hình phản chiếu trước khi hiện ra ngoài đời.

#### MQ05-02 — Những ngôi nhà đang đổi chỗ

**Yêu cầu:** cấp 21; MQ05-01 đã hoàn thành.  
**Địa điểm:** Bến Sậy → Xóm Bè.  
**Thưởng cố định:** 5.350 EXP + 260 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 22.

**Mục tiêu gameplay:**

1. Đối chiếu biển tên của ba ngôi nhà với bản đồ.
2. Ổn định một vòng hành lang đang đổi vị trí và dẫn cư dân qua.
3. Mở trạm tiếp tế; trò chuyện với Miên và nhận bản đồ nhà dân bắt buộc.

**Diễn biến truyện:** Miên giữ một lá thư chưa gửi, nhưng manh mối chính nằm ngay trên bản đồ của xóm: những căn nhà dịch chuyển theo cùng một nhịp sai.

**Thay đổi và mở khóa:** Mở cửa hàng vùng 3 và nội dung phụ về thư từ. Không buộc nhận chuỗi thư để có thông tin chính.

**Hướng dẫn cho người chơi:**

> Tìm nhà theo hình trên biển. Bật máy ổn định trước khi dẫn người qua.

**Hạt nhân cảnh truyện tranh:** Miên vẫy tay từ hiên nhà vừa trượt sang bờ đối diện; mọi người bật cười khi chiếc hòm thư vẫn đứng yên.

#### MQ05-03 — Cây cầu bằng lời hứa

**Yêu cầu:** cấp 22; MQ05-02 đã hoàn thành.  
**Địa điểm:** Xóm Bè → Cầu Sậy.  
**Thưởng cố định:** 5.820 EXP + 290 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 23.

**Mục tiêu gameplay:**

1. Thu hai bộ phận cầu đặt cố định ở hai phòng lân cận.
2. Đổi tuyến áp lực nước rồi lắp cầu cùng cư dân.
3. Giữ công tắc cho chuyến qua cầu đầu tiên bằng cơ cấu chốt, không cần đồng đội.

**Diễn biến truyện:** Cư dân tự mở lại đường đi trong khi loa máy liên tục bảo họ ở yên. Ngài Khép Cổng bắt đầu nhận ra người chơi không làm theo mệnh lệnh.

**Thay đổi và mở khóa:** Tạo đường tắt lâu dài giữa Bến Sậy và vùng giữa đầm lầy; không tiêu hao nguyên liệu boss để sửa cầu chính.

**Hướng dẫn cho người chơi:**

> Tìm bộ phận cầu rồi mở đường nước. Chiếc chốt sẽ giữ công tắc giúp bạn.

**Hạt nhân cảnh truyện tranh:** Chiếc cầu nối lại hai lời chào bị ngắt giữa chừng.

#### MQ05-04 — Bài hát của những chiếc nấm

**Yêu cầu:** cấp 23; MQ05-03 đã hoàn thành.  
**Địa điểm:** Cầu Sậy → Vườn Nấm Ngân.  
**Thưởng cố định:** 13.130 EXP + 310 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 25.

**Mục tiêu gameplay:**

1. Quan sát chuỗi ký hiệu nhịp trên nấm đèn; có nút xem lại.
2. Bật ba đèn theo thứ tự, không yêu cầu bấm nhanh hoặc nghe chính xác.
3. Đánh miniboss Ếch Trống cấp 25 đang bị tín hiệu nhiễu kích động.

**Diễn biến truyện:** Nhịp đúng cho thấy một vùng rộng được Nấm Khổng Lồ che chở. Cùng lúc, tín hiệu khóa chuyển từ “ở yên” sang “không ai được đi”.

**Thay đổi và mở khóa:** Mở đường tới Tán Nấm Lớn và thưởng cấp 25. Lưu nhịp đúng để các chương sau có thể dùng lại như ký hiệu quen thuộc.

**Hướng dẫn cho người chơi:**

> Nhìn thứ tự các hình sáng lên rồi bật lại. Không cần làm thật nhanh.

**Hạt nhân cảnh truyện tranh:** Nấm phát sáng như các nốt nhạc trên mặt nước; một nốt bị chiếc khóa đen giữ lại.

**Móc nối sang chặng sau:** Những trạm dẫn sáng của đầm lầy phát sai nhịp. Nguồn nhịp nằm dưới tán Nấm Khổng Lồ, nơi một ngôi làng đang trú ẩn.

---

### Chương 06. Người khổng lồ đang che mưa — cấp 25–30

**Khu vực:** Đầm Lầy Sương. **Chủ đề:** Bảo vệ không đồng nghĩa với giữ người khác ở lại.

**Câu hỏi dẫn truyện:** Làm sao ngừng những đợt bào tử mà không phá mái nhà của dân làng?

#### MQ06-01 — Ngôi làng dưới tán nấm

**Yêu cầu:** cấp 25; MQ05-04 đã hoàn thành.  
**Địa điểm:** Tán Nấm Lớn → Làng Dưới Mái.  
**Thưởng cố định:** 7.350 EXP + 360 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 26.

**Mục tiêu gameplay:**

1. Tìm ba lối thông khí bị chặn quanh làng.
2. Giải cứu cư dân mắc bên ngoài rồi mở điểm an toàn dưới mái nấm.
3. Quan sát chân nấm bị các vòng cơ khí giữ chặt.

**Diễn biến truyện:** Nấm Khổng Lồ không muốn phủ kín làng; các vòng khóa khiến nó không điều khiển được bào tử. Nó vẫn cố dùng tán che mưa cho cư dân.

**Thay đổi và mở khóa:** Mở trại dưới tán nấm; người dân giữ vai trò ở phần cuối chiến dịch.

**Hướng dẫn cho người chơi:**

> Mở lối thông khí quanh làng. Đừng phá những cây nấm đang làm mái che.

**Hạt nhân cảnh truyện tranh:** Bên ngoài là một sinh vật đáng sợ; nhìn từ trong làng, tán của nó lại là mái nhà ấm áp.

#### MQ06-02 — Ba trạm thở

**Yêu cầu:** cấp 26; MQ06-01 đã hoàn thành.  
**Địa điểm:** Làng Dưới Mái → Vòng Kênh Sương.  
**Thưởng cố định:** 7.900 EXP + 390 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 27.

**Mục tiêu gameplay:**

1. Chia luồng sương qua ba trạm bằng van có ký hiệu.
2. Chọn một trong hai tuyến khám phá rồi mở van trung tâm.
3. Dựng các vùng không khí sạch để chuẩn bị trận boss.

**Diễn biến truyện:** Bác Mộc và bà Sậy phối hợp được một máy điều nhịp nhỏ. Đường đi mở ra nhờ nhiều người góp một phần, không nhờ một nhân vật mạnh vô hạn.

**Thay đổi và mở khóa:** Tạo vùng trú ẩn trong đấu trường; lựa chọn tuyến không làm mất quyền nhận EXP chính.

**Hướng dẫn cho người chơi:**

> Mở ba trạm thở. Các vùng sáng là nơi tránh bào tử.

**Hạt nhân cảnh truyện tranh:** Luồng sương uốn thành ba dải rồi nhập lại theo một nhịp bình tĩnh.

#### MQ06-03 — Lời nhắn trong mưa

**Yêu cầu:** cấp 27; MQ06-02 đã hoàn thành.  
**Địa điểm:** Vòng Kênh Sương → Tháp Nghe Mưa.  
**Thưởng cố định:** 8.470 EXP + 420 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 28.

**Mục tiêu gameplay:**

1. Tìm bản ghi điều khiển đặt trong tháp, không phụ thuộc loot.
2. So sánh hai mệnh lệnh bằng biểu tượng và lời đọc.
3. Tắt bộ phát phụ rồi mở trạm nghỉ trước boss.

**Diễn biến truyện:** Ngài Khép Cổng nói trực tiếp: “Nếu đường khiến các bạn lạc, ta sẽ cất đường đi.” Ý định bảo vệ của hắn là thật; cách thực hiện gây hại.

**Thay đổi và mở khóa:** Mở hồ sơ động cơ của đối thủ. Không yêu cầu trẻ chọn một câu trả lời đạo đức để nhận đúng phần thưởng.

**Hướng dẫn cho người chơi:**

> Tắt loa khóa đường. Bản ghi sẽ được lưu để bạn xem lại.

**Hạt nhân cảnh truyện tranh:** Giọng nói dịu dàng vang lên từ một cánh cổng đang đóng trước những người cần đi qua.

#### MQ06-04 — Nhịp Sương thức giấc

**Yêu cầu:** cấp 28; MQ06-03 đã hoàn thành.  
**Địa điểm:** Lõi Tán Nấm → Đèn Trụ Đầm Lầy → Cổng Rễ Đồng.  
**Thưởng cố định:** 18.730 EXP + 450 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 30.

**Mục tiêu gameplay:**

1. Đánh Nấm Khổng Lồ cấp 30: trú ở vùng khí sạch, tắt vòng khóa và tấn công khi lõi khóa lộ ra.
2. Nhận vật liệu boss, khôi phục Đèn Trụ thứ ba và Nhịp Sương.
3. Nhận EXP và trang bị mốc cấp 30.
4. Dùng Nhịp Sương tại Cổng Rễ Đồng rồi tìm lối thoát sang Thành Cổ.

**Diễn biến truyện:** Khi tự do, Nấm Khổng Lồ mở tán cho ánh trăng lọt xuống. Nhịp Sương trong la bàn đánh thức một cánh cổng cơ khí phủ rễ.

**Thay đổi và mở khóa:** Mở vùng 4 sau lối thoát; lần đầu nhận vũ khí vàng bảo đảm và đạt mốc bốn món bộ.

**Hướng dẫn cho người chơi:**

> Đứng trong vùng khí sạch khi bào tử tràn ra. Phá các vòng khóa để giúp nấm.

**Hạt nhân cảnh truyện tranh:** Ánh trăng chiếu qua một tán nấm khổng lồ đang hé mở; xa xa, các bánh răng bắt đầu quay.

**Móc nối sang chặng sau:** Nhịp Sương mở được cổng sống của Thành Cổ. Các lệnh khóa được tạo tại đó; lần này đội không chỉ sửa hậu quả mà đi tìm nguồn lệnh.

---

### Chương 07. Thành phố của những cánh cửa đóng — cấp 30–35

**Khu vực:** Thành Cổ Bánh Răng. **Chủ đề:** Một quy tắc không thể thay mọi lựa chọn.

**Câu hỏi dẫn truyện:** Tại sao một thành phố được xây để dẫn đường lại khóa mọi lối ra?

#### MQ07-01 — Người máy quên đường về

**Yêu cầu:** cấp 30; MQ06-04 đã hoàn thành.  
**Địa điểm:** Cổng Rễ Đồng → Quảng Trường Ốc Vít.  
**Thưởng cố định:** 10.300 EXP + 510 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 31.

**Mục tiêu gameplay:**

1. Dùng Nhịp Sương đánh thức cổng nhận tín hiệu sống.
2. Nhặt ba chi tiết sửa chữa đặt sẵn để khởi động Ốc Vít.
3. Dẫn Ốc Vít tới bảng điều khiển quảng trường.

**Diễn biến truyện:** Ốc Vít nhớ mình từng đưa người lạc về nhà. Nay lệnh duy nhất còn lại là đóng cổng, nên nó không biết “về nhà” nghĩa là đi hướng nào.

**Thay đổi và mở khóa:** Mở NPC kỹ thuật vùng 4; vật liệu sửa chữa nhiệm vụ không trùng nguyên liệu craft.

**Hướng dẫn cho người chơi:**

> Tìm ba chi tiết quanh quảng trường để giúp Ốc Vít.

**Hạt nhân cảnh truyện tranh:** Người máy nhỏ quay tại chỗ vì mũi tên nào trong đầu cũng trỏ tới một chiếc khóa.

#### MQ07-02 — Phố xoay ba lần

**Yêu cầu:** cấp 31; MQ07-01 đã hoàn thành.  
**Địa điểm:** Quảng Trường Ốc Vít → Phố Đồng Hồ.  
**Thưởng cố định:** 10.950 EXP + 540 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 32.

**Mục tiêu gameplay:**

1. Học báo trước tường đổi chỗ qua một đoạn không có quái.
2. Dùng hai điểm neo để giữ đường tới trạm tiếp tế.
3. Vượt ba phòng xoay với bản đồ cập nhật sau mỗi lần biến đổi.

**Diễn biến truyện:** Những dấu mốc ổn định vẫn còn dưới lớp biển “cấm đi”. Thành phố chưa mất đường; đường bị chủ ý giấu khỏi người dân.

**Thay đổi và mở khóa:** Mở cửa hàng vùng 4 và các điểm neo dùng cho quest phụ; luôn kiểm tra lại tính giải được của maze.

**Hướng dẫn cho người chơi:**

> Đợi tường dừng rồi đi tiếp. Điểm neo sẽ giữ một lối an toàn.

**Hạt nhân cảnh truyện tranh:** Một con phố xoay như mặt đồng hồ, còn chiếc ghế có người đang đọc sách đứng yên trên điểm neo.

#### MQ07-03 — Một cánh cửa, hai người chờ

**Yêu cầu:** cấp 32; MQ07-02 đã hoàn thành.  
**Địa điểm:** Phố Đồng Hồ → Cửa Đôi.  
**Thưởng cố định:** 11.620 EXP + 580 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 33.

**Mục tiêu gameplay:**

1. Mở hai phòng có cư dân đang chờ được giúp.
2. Tìm chốt giữ cửa để có thể cứu lần lượt cả hai, không cần chọn bỏ một người.
3. Khôi phục tuyến đưa vật tư tới tháp điều khiển.

**Diễn biến truyện:** Ốc Vít học được rằng một cánh cửa không nhất thiết phải chỉ mở cho một phía. Cách làm này trở thành mô hình giải cứu trong chương cuối.

**Thay đổi và mở khóa:** Tạo cờ cứu dân trên tuyến chính cho cảnh tập hợp cuối; lựa chọn thứ tự chỉ đổi lời thoại.

**Hướng dẫn cho người chơi:**

> Tìm chiếc chốt để giữ cửa. Bạn có thể giúp cả hai người.

**Hạt nhân cảnh truyện tranh:** Hai bàn tay từ hai phía cùng đỡ một thanh chốt nhỏ hơn nhiều so với cánh cửa.

#### MQ07-04 — Bản vẽ ngày không có đêm

**Yêu cầu:** cấp 33; MQ07-03 đã hoàn thành.  
**Địa điểm:** Cửa Đôi → Tháp Điều Khiển Ngoài.  
**Thưởng cố định:** 25.330 EXP + 610 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 35.

**Mục tiêu gameplay:**

1. Vượt mạng bẫy bánh răng và tắt các đầu phát theo thứ tự.
2. Đánh miniboss Tháp Canh Bánh Răng cấp 35.
3. Lấy bản vẽ Ngày Vĩnh Cửu và mở đường vào khu bảo tàng.

**Diễn biến truyện:** Ngài Khép Cổng muốn khóa Rồng Nhật Thực để dừng nhịp ngày đêm, rồi đóng băng mọi con đường. Đó là kế hoạch chưa hoàn thành; chu kỳ game vẫn tiếp diễn.

**Thay đổi và mở khóa:** Mở bảo tàng và thưởng cấp 35. Xác nhận hiểm họa chính mà không dùng đếm ngược thời gian thực.

**Hướng dẫn cho người chơi:**

> Tắt đầu phát trước khi đánh tháp canh. Tìm bản vẽ trong phòng điều khiển.

**Hạt nhân cảnh truyện tranh:** Trên bản vẽ, mặt trời bị giữ bằng một ổ khóa lớn còn phía dưới không còn cánh cửa nào mở.

**Móc nối sang chặng sau:** Bản vẽ Ngày Vĩnh Cửu chỉ tới bảo tàng cũ. Muốn ngăn kế hoạch, đội phải biết người đã tạo ra nó và giành lại quyền điều khiển thành phố.

---

### Chương 08. Tên thật của Ngài Khép Cổng — cấp 35–40

**Khu vực:** Thành Cổ Bánh Răng. **Chủ đề:** Sửa sai cần cả hiểu biết lẫn hành động.

**Câu hỏi dẫn truyện:** Người Giữ Lối đã trở thành Ngài Khép Cổng như thế nào?

#### MQ08-01 — Bảo tàng những lối về

**Yêu cầu:** cấp 35; MQ07-04 đã hoàn thành.  
**Địa điểm:** Bảo Tàng Lối Về → Nhà Trưng Bày Đèn.  
**Thưởng cố định:** 13.750 EXP + 680 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 36.

**Mục tiêu gameplay:**

1. Khôi phục ba hình chiếu về lịch sử Đèn Trụ.
2. Ghép bản đồ trước và sau cơn bão làm hỏng mạng tín hiệu.
3. Mở kho tư liệu của Người Giữ Lối.

**Diễn biến truyện:** Đối thủ từng là Người Giữ Lối, một người máy dẫn đường tốt bụng. Mất liên lạc sau bão khiến nó xem mọi tuyến chưa biết là không an toàn.

**Thay đổi và mở khóa:** Cung cấp toàn bộ thông tin lịch sử cần cho tuyến chính, kể cả khi chưa làm bất kỳ quest phụ nào.

**Hướng dẫn cho người chơi:**

> Bật ba hình chiếu. Hãy xem những con đường đã thay đổi sau cơn bão.

**Hạt nhân cảnh truyện tranh:** Hình chiếu xưa cho thấy chính bàn tay máy từng nắm tay trẻ nhỏ để dẫn qua cầu.

#### MQ08-02 — Bản mệnh lệnh bị cắt

**Yêu cầu:** cấp 36; MQ08-01 đã hoàn thành.  
**Địa điểm:** Kho Tư Liệu → Phòng Ký Ức.  
**Thưởng cố định:** 14.500 EXP + 720 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 37.

**Mục tiêu gameplay:**

1. Tìm ba phần bản ghi cố định và đặt đúng thứ tự.
2. Khôi phục thông điệp “Hãy giúp mọi người tìm được đường về”.
3. Gửi bản ghi tới mạng thành phố; phát hiện quyền điều khiển vẫn bị khóa.

**Diễn biến truyện:** Đối thủ vẫn lựa chọn kiểm soát sau khi nghe ký ức, vì sợ sai thêm lần nữa. Không thể giải quyết chỉ bằng đọc một câu thần chú hoặc sửa một chữ.

**Thay đổi và mở khóa:** Mở đối thoại với Ngài Khép Cổng và con đường tới Hiệp Sĩ Máy; không biến hiểu động cơ thành tha thứ tức thì.

**Hướng dẫn cho người chơi:**

> Ghép ba phần bản ghi. Gửi thông điệp đúng tới các cổng.

**Hạt nhân cảnh truyện tranh:** Cánh tay máy chạm vào hình chiếu của chính mình nhưng vẫn không buông chìa khóa.

#### MQ08-03 — Chiếc khiên không biết hạ xuống

**Yêu cầu:** cấp 37; MQ08-02 đã hoàn thành.  
**Địa điểm:** Phòng Ký Ức → Sân Hiệp Sĩ.  
**Thưởng cố định:** 15.270 EXP + 760 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 38.

**Mục tiêu gameplay:**

1. Tắt hai nguồn lệnh phụ bảo vệ khiên của Hiệp Sĩ Máy.
2. Vượt phòng tập mô phỏng các hướng chắn khiên.
3. Mở điểm an toàn trước sân chính.

**Diễn biến truyện:** Hiệp Sĩ Máy đang cố giữ cổng cho những cư dân còn mắc kẹt, nhưng lệnh từ trung tâm luôn buộc khiên đóng lại.

**Thay đổi và mở khóa:** Chuẩn bị đấu trường với cửa thoát rõ ràng; không yêu cầu tốc độ chạy hoặc kỹ năng của riêng một nghề.

**Hướng dẫn cho người chơi:**

> Đi vòng tới nguồn lệnh phía sau khiên. Tắt hai nguồn trước trận chính.

**Hạt nhân cảnh truyện tranh:** Một hiệp sĩ khổng lồ gắng mở bàn tay trong khi bánh răng trên vai kéo nó khép lại.

#### MQ08-04 — Mệnh lệnh được chọn lại

**Yêu cầu:** cấp 38; MQ08-03 đã hoàn thành.  
**Địa điểm:** Sân Hiệp Sĩ → Đèn Trụ Thành Cổ → Cầu Trời.  
**Thưởng cố định:** 32.930 EXP + 800 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 40.

**Mục tiêu gameplay:**

1. Đánh Hiệp Sĩ Máy cấp 40: tránh khiên quét, vòng tới bộ khóa khi nó quá tải.
2. Nhận vật liệu boss, khôi phục Đèn Trụ thứ tư và Bánh Răng Tự Do.
3. Nhận EXP trước nghi thức cấp 40, mở gói kỹ năng II và trang bị mốc.
4. Tìm lối thoát qua Cầu Trời để mở vùng 5.

**Diễn biến truyện:** Hiệp Sĩ tự hạ khiên để dân đi qua. Bốn ấn trên la bàn cùng chỉ lên lâu đài, nơi có tiếng đập cánh phía sau những ổ khóa.

**Thay đổi và mở khóa:** Mở gói II, mốc sáu món bộ và vùng 5 sau lối thoát. Đường chính không yêu cầu hoàn thành bộ hoặc craft.

**Hướng dẫn cho người chơi:**

> Né khiên quét rồi đánh bộ khóa đang lộ ra. Tìm Cầu Trời sau nghi thức.

**Hạt nhân cảnh truyện tranh:** Chiếc khiên trở thành đầu cầu; bầu trời phía trên lâu đài có bóng một con rồng bị giữ lại.

**Móc nối sang chặng sau:** Bánh Răng Tự Do mở đường lên lâu đài, nhưng lõi điều khiển cuối cùng vẫn nằm trên vòng khóa của Rồng Nhật Thực.

---

### Chương 09. Lâu đài nhìn xuống mọi con đường — cấp 40–45

**Khu vực:** Lâu Đài Nhật Nguyệt. **Chủ đề:** Đêm cũng là một phần của thế giới đáng được giữ.

**Câu hỏi dẫn truyện:** Tí Tách từ đâu đến, và vì sao Rồng Nhật Thực chưa thể tự cứu mình?

#### MQ09-01 — Năm cánh cửa và bốn chiếc ấn

**Yêu cầu:** cấp 40; MQ08-04 đã hoàn thành.  
**Địa điểm:** Cầu Trời → Tiền Sảnh Nhật Nguyệt.  
**Thưởng cố định:** 17.700 EXP + 880 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 41.

**Mục tiêu gameplay:**

1. Dùng bốn ấn cốt truyện mở bốn chốt của tiền sảnh.
2. Giải câu đố kết hợp đèn, gương, nhịp và bánh răng đã học.
3. Mở điểm an toàn trước chốt thứ năm còn khóa.

**Diễn biến truyện:** Bốn vùng không phải bốn câu chuyện rời: mỗi vùng cung cấp một chức năng mà lâu đài đang thiếu. Ô thứ năm trên la bàn vẫn trống.

**Thay đổi và mở khóa:** Mở tiền sảnh vùng 5; công cụ cốt truyện không bị tiêu thụ sau mỗi lần dùng.

**Hướng dẫn cho người chơi:**

> Dùng bốn ấn ở các chốt tương ứng. Các dấu hình sẽ nhắc cách sử dụng.

**Hạt nhân cảnh truyện tranh:** Bốn hình tượng từ những nơi đã đi qua lần lượt sáng trên một cánh cửa khổng lồ.

#### MQ09-02 — Đêm không phải là kẻ thù

**Yêu cầu:** cấp 41; MQ09-01 đã hoàn thành.  
**Địa điểm:** Tiền Sảnh → Vườn Trăng.  
**Thưởng cố định:** 18.550 EXP + 920 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 42.

**Mục tiêu gameplay:**

1. Mở ba trụ đèn thấp để tìm đường mà không chiếu sáng toàn bộ vườn.
2. Giúp các sinh vật hoạt động ban đêm tránh vùng tín hiệu khóa.
3. Điều chỉnh gương ngày/đêm trong phòng thử nghiệm bằng công tắc, không chờ đồng hồ.

**Diễn biến truyện:** Trong Vườn Trăng, những sinh vật hiền lành chỉ xuất hiện lúc tối. Ngày Vĩnh Cửu sẽ tước đi nơi sống của chúng chứ không làm thế giới an toàn hơn.

**Thay đổi và mở khóa:** Mở trạm tiếp tế cuối và bằng chứng trực quan về giá trị của đêm. Đồng hồ thế giới không bị công tắc phòng thử thay đổi.

**Hướng dẫn cho người chơi:**

> Thắp đèn ven đường. Không cần làm cả khu vườn sáng như ban ngày.

**Hạt nhân cảnh truyện tranh:** Các đốm sáng nhỏ dẫn qua một khu vườn đẹp hơn khi không bị chiếu rực.

#### MQ09-03 — Lời mời ở lại mãi mãi

**Yêu cầu:** cấp 42; MQ09-02 đã hoàn thành.  
**Địa điểm:** Vườn Trăng → Phòng Cửa Êm.  
**Thưởng cố định:** 19.420 EXP + 970 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 43.

**Mục tiêu gameplay:**

1. Đi qua một phòng nghỉ do Ngài Khép Cổng tạo ra.
2. Tìm dấu chỉ rằng mọi cửa ra đều quay về cùng phòng.
3. Dùng điểm neo và gương mở một lối thoát có thật.

**Diễn biến truyện:** Đối thủ hứa nơi đây không có nguy hiểm, nhưng cũng không có quyền rời đi. Người chơi chọn thứ tự thử cửa, không bị gài chọn một kết thúc xấu vĩnh viễn.

**Thay đổi và mở khóa:** Mở đường tới phòng quan sát rồng; không tịch thu tiền, pet hoặc trang bị để tạo kịch tính.

**Hướng dẫn cho người chơi:**

> Tìm cánh cửa dẫn ra ngoài thật sự. Gương và điểm neo sẽ giúp bạn.

**Hạt nhân cảnh truyện tranh:** Một căn phòng quá hoàn hảo, với nhiều cửa giống nhau nhưng không cửa nào có tay nắm phía trong.

#### MQ09-04 — Con rồng sau chiếc mặt nạ

**Yêu cầu:** cấp 43; MQ09-03 đã hoàn thành.  
**Địa điểm:** Phòng Quan Sát → Ban Công Nhật Thực.  
**Thưởng cố định:** 41.530 EXP + 1.010 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 45.

**Mục tiêu gameplay:**

1. Đánh miniboss Bóng Khóa cấp 45, một hình chiếu bảo vệ ban công.
2. Dùng la bàn nhận tín hiệu từ Rồng Nhật Thực.
3. Mở đường về trạm liên lạc để chuẩn bị giải cứu.

**Diễn biến truyện:** Tí Tách là đốm tín hiệu được Rồng gửi đi trước khi bị khóa. Nó đã lớn thành một người bạn riêng, không phải viên pin phải biến mất để cứu rồng.

**Thay đổi và mở khóa:** Mở kế hoạch giải cứu cuối và thưởng cấp 45. Bí mật về Tí Tách được biết qua main quest dù bỏ chuỗi pet.

**Hướng dẫn cho người chơi:**

> Phá Bóng Khóa để tới ban công. Đưa la bàn lại gần dấu rồng.

**Hạt nhân cảnh truyện tranh:** Một con mắt rồng khổng lồ dịu lại khi phản chiếu ánh sáng nhỏ bé của Tí Tách.

**Móc nối sang chặng sau:** Tí Tách mang tín hiệu cầu cứu do Rồng gửi đi, nhưng không đủ sức mở vòng khóa một mình. Bốn vùng cần cùng nối lại mạng Đèn Trụ.

---

### Chương 10. Bình minh không khóa cửa — cấp 45–50

**Khu vực:** Lâu Đài Nhật Nguyệt. **Chủ đề:** Con đường an toàn là con đường có người giúp nhau đi tiếp.

**Câu hỏi dẫn truyện:** Có thể cứu rồng, sửa mạng đèn và giúp Người Giữ Lối thay đổi mà không hy sinh người bạn nào không?

#### MQ10-01 — Những bàn tay từ năm vùng

**Yêu cầu:** cấp 45; MQ09-04 đã hoàn thành.  
**Địa điểm:** Trạm Liên Lạc → Bốn Trụ Tiếp Ứng.  
**Thưởng cố định:** 22.150 EXP + 1.100 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 46.

**Mục tiêu gameplay:**

1. Gửi tín hiệu tới bốn vùng đã được cứu trên tuyến chính.
2. Kích hoạt lần lượt bốn trụ hỗ trợ trong lâu đài; NPC đáp lại qua thiết bị.
3. Bảo vệ trạm trung tâm trước một đợt quái có cảnh báo rõ.

**Diễn biến truyện:** Cư dân và những người canh đèn cùng giúp một phần. Quest phụ đã làm sẽ thêm người, lời thoại hoặc lối phụ, nhưng bốn trụ luôn hoạt động nhờ tiến trình chính.

**Thay đổi và mở khóa:** Nhận EXP đủ từ cấp 45 lên 46 theo đường chuẩn. Lưu một cảnh tập hợp phụ thuộc lựa chọn phụ nhưng không thay điều kiện thắng.

**Hướng dẫn cho người chơi:**

> Gọi các trạm đã được cứu. Bạn có thể bật từng trụ, không cần đồng đội.

**Hạt nhân cảnh truyện tranh:** Bốn khung hình song song cho thấy một cú búa, một chiếc gương, một nhịp sương và một bàn tay máy cùng đáp lại.

#### MQ10-02 — Mở đường cho ngày mai

**Yêu cầu:** cấp 46; MQ10-01 đã hoàn thành.  
**Địa điểm:** Bốn Trụ Tiếp Ứng → Hành Lang Nhật Nguyệt.  
**Thưởng cố định:** 47.170 EXP + 1.150 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 48.

**Mục tiêu gameplay:**

1. Vượt bốn phòng kết hợp cơ chế cũ, chia thành hai chặng có điểm nghỉ.
2. Đánh hai miniboss cấp 47 và 48 để mở các tuyến tiếp năng lượng.
3. Khôi phục mạch thử nối tới phòng nghi thức.

**Diễn biến truyện:** Ngài Khép Cổng cố khóa những lối riêng lẻ, nhưng các đường dự phòng do cư dân mở ra giữ mạng đèn hoạt động.

**Thay đổi và mở khóa:** EXP cố định 47.170 được chia theo các checkpoint, không dồn tới sau trùm cuối. Đường chuẩn đạt cấp 48 trước nhiệm vụ kế tiếp.

**Hướng dẫn cho người chơi:**

> Nối các trạm theo dấu trên la bàn. Nghỉ ở điểm sáng giữa hai chặng.

**Hạt nhân cảnh truyện tranh:** Mỗi con đường bị khóa lại được nối bằng một cây cầu nhỏ mà người dân cùng dựng.

#### MQ10-03 — Năm nhịp cùng một hướng

**Yêu cầu:** cấp 48; MQ10-02 đã hoàn thành.  
**Địa điểm:** Phòng Nghi Thức → Sân Thử Ánh Sáng.  
**Thưởng cố định:** 51.130 EXP + 1.250 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 50.

**Mục tiêu gameplay:**

1. Đồng bộ bốn ấn với tín hiệu cầu cứu của Rồng; đây chưa phải khôi phục Đèn Trụ thứ năm.
2. Hoàn thành ba thử thách luyện tập, nhận tổng 51.130 EXP cố định trước khi kiểm tra cấp nghi thức.
3. Khi đạt cấp 50, mở gói kỹ năng III bảo đảm và thử trên mục tiêu tập.
4. Nhận gói trang bị vàng cấp 50 rồi mở đường tới đấu trường cuối.

**Diễn biến truyện:** Tí Tách không phải tan biến: tín hiệu được truyền qua cả mạng đèn, không lấy hết ánh sáng của một người bạn. Mọi nhân vật đều góp sức thay vì chờ một phép màu.

**Thay đổi và mở khóa:** Bảo đảm đạt cấp 50 và có gói III trước MQ10-04. Không cần thắng rồng, có lõi hiếm hay hoàn thành quest phụ để mở nghi thức.

**Hướng dẫn cho người chơi:**

> Nối bốn ấn với tín hiệu của rồng. Nhận kỹ năng mới rồi thử ở sân tập.

**Hạt nhân cảnh truyện tranh:** Năm nhịp sáng cùng hiện lên trên la bàn; Tí Tách vẫn ở nguyên trên vai người bạn.

#### MQ10-04 — Cánh cửa dành cho tất cả

**Yêu cầu:** cấp 50; MQ10-03 đã hoàn thành.  
**Địa điểm:** Đấu Trường Nhật Thực → Đèn Trụ Trung Tâm → Cổng Bình Minh.  
**Thưởng cố định:** 0 EXP + 1.350 vàng, cộng mở khóa/quà mốc được nêu dưới đây. **Cấp tối thiểu sau chặng theo đường chuẩn:** 50.

**Mục tiêu gameplay:**

1. Đánh Rồng Nhật Thực cấp 50 trong ba giai đoạn: tránh đòn, giải phóng các nút khóa, bảo vệ mạch đèn.
2. Tách vòng điều khiển để giải cứu rồng; vô hiệu quyền đóng cửa cưỡng ép của Ngài Khép Cổng.
3. Khôi phục Đèn Trụ thứ năm, hoàn tất la bàn và nhận phần thưởng cuối.
4. Tìm Cổng Bình Minh rồi tương tác bước ra để xác nhận hoàn thành chiến dịch.

**Diễn biến truyện:** Người Giữ Lối phải cùng sửa các con đường mình đã khóa. Đêm vẫn đến, nhưng giờ mọi người biết có đường về và có quyền lựa chọn hành trình.

**Thay đổi và mở khóa:** Không thưởng EXP vì đã cấp 50. Nhận vũ khí bạch kim cấp 50, nguyên liệu boss hợp lệ và mở hậu truyện. Ba giai đoạn chơi được bằng cả ba nghề.

**Hướng dẫn cho người chơi:**

> Phá các nút khóa khi chúng lộ ra. Sau chiến thắng, hãy bước qua Cổng Bình Minh.

**Hạt nhân cảnh truyện tranh:** Ổ khóa lớn mở thành hình một cánh cửa; phía bên kia là bình minh, còn trên vai nhân vật vẫn có một đốm sáng nhỏ.

**Móc nối sang chặng sau:** Khép lại hành trình: mở Cổng Bình Minh và trở về lễ hội. Mê cung còn lại là khu thám hiểm có quản lý và thử thách ký ức, không phủ nhận chiến thắng.

---

## 7. Phần thưởng chính, trang bị và kỹ năng

### 7.1. Trang bị là thành quả của câu chuyện

Dòng **Vũ Khí Dẫn Lối** có ba hình thái theo nghề: Kiếm–Khiên Dẫn Lối cho Hộ vệ, Cung Dẫn Lối cho Xạ thủ, Trượng Dẫn Lối cho Pháp sư. Mỗi mốc trao một phiên bản có cấp/độ hiếm xác định và chi tiết hình ảnh của vùng vừa đi qua. Đây là những món mới, không phải hệ nâng sao, không tiêu thụ đồ cũ và không yêu cầu dùng nguyên liệu boss hiếm để nhận.

Phần thưởng có ngân sách chỉ số như đồ cùng cấp, cùng độ hiếm và cùng slot từ shop/loot/craft. Nguồn `MAIN_QUEST` không nhân thêm sức mạnh ẩn. Các thuộc tính chọn cố định theo nghề, không sinh mana trên một món được cấu hình chỉ dành cho một lối đánh không dùng lợi ích đó. Món có thể không mạnh hơn đồ ngẫu nhiên rất tốt mà người chơi đang mặc; khi ấy vẫn giữ cả hai và đề xuất so sánh, không tự thay đồ.

| Mốc | Nguồn nhận | Vũ khí bảo đảm | Trang bị/hệ thống hỗ trợ bảo đảm |
|---:|---|---|---|
| 1 | Khi bắt đầu MQ01-01 | Trắng cấp 1 | Đủ HP nền để học điều khiển; không cần thắng quái rồi mới có vũ khí |
| 5 | MQ01-04 | Xanh cấp 5 — Mầm Sáng | Mũ + áo xanh cấp 5; cửa hàng mở |
| 10 | MQ02-04 | Xanh cấp 10 — Rễ Bền | Quần + dây lưng + bao tay xanh cấp 10; pet Tí Tách; xưởng và lượt craft hướng dẫn |
| 15 | MQ03-04 | Tím cấp 15 — Pha Lê | Nhẫn + dây chuyền tím cấp 15 |
| 20 | MQ04-04 | Tím cấp 20 — Truyền Sáng | Mũ + áo bộ tím cấp 20; mốc 2 món; gói kỹ năng I |
| 25 | MQ05-04 | Tím cấp 25 — Sương Êm | Quần + dây lưng + bao tay tím cấp 25; nhẫn tím cấp 25 |
| 30 | MQ06-04 | Vàng cấp 30 — Nhịp Sống | Mũ + áo + dây lưng + bao tay bộ vàng cấp 30; thay hai món cũ, đạt mốc 4 món |
| 35 | MQ07-04 | Vàng cấp 35 — Bánh Răng | Quần + nhẫn + dây chuyền vàng cấp 35 |
| 40 | MQ08-04 | Vàng cấp 40 — Tự Do | Sáu món bộ vàng cấp 40, thay bản cũ; mốc 6 món; gói kỹ năng II |
| 45 | MQ09-04 | Vàng cấp 45 — Trăng Sao | Mũ + áo đúng bộ và nhẫn vàng cấp 45; giữ được combo với các món bộ cấp 40 |
| 50, trước boss | MQ10-03 | Vàng cấp 50 — Hợp Nhịp | Sáu món bộ + nhẫn vàng cấp 50; gói kỹ năng III và sân thử |
| 50, sau boss | MQ10-04 | Bạch kim cấp 50 — Bình Minh | Ấn Nhật Nguyệt, cổng hậu truyện và loot/vật liệu boss; không tặng cả bộ bạch kim |

Bộ đề xuất theo nghề: **Vệ Binh Bình Minh / Lữ Khách Gió / Tinh Tú**. Sáu slot tính cho bộ phần thưởng chính là **mũ, áo, dây lưng, bao tay, quần, dây chuyền**; vũ khí và nhẫn được chừa để phối, pet không tính bộ. Đây là cấu hình bộ chính cho chiến dịch, không giới hạn tất cả bộ khác trong game.

Đồ cùng mã bộ ở các cấp khác nhau vẫn tính chung combo. Phiên bản mới nâng cấp/ngân sách chỉ số của từng món, không tự nhân hiệu ứng bộ nhiều lần. Mốc 2/4/6 và tăng hiệu lực theo độ hiếm vẫn tuân theo v1.1.

### 7.2. Phần thưởng không phá các đường kiếm đồ khác

Main đưa ra **bộ khung cân bằng**, không phải mọi món tốt nhất cho mọi cách chơi. Side quest cho phụ kiện chuyên dụng, sách biến thể và rương được chọn slot. Craft giúp chọn chính xác bộ/thuộc tính. Shop cho cơ hội mua một nâng cấp sớm hơn hoặc một cách phối khác. Loot tạo bất ngờ. Người chơi không phải chọn chỉ một trong các hệ này.

Một vũ khí bạch kim cuối truyện vẫn để lại nhiều mục tiêu: bạch kim ở slot khác, bộ phối khác, ngoại hình và luyện cách dùng gói III. Không thêm yêu cầu bắt buộc sưu tập đầy bộ bạch kim để gọi chiến dịch là hoàn thành.

Tất cả quà main/side duy nhất, công thức, sách, pet, la bàn và nguyên liệu boss được bảo vệ trước bước tự bán. Trang bị nhận bằng quest không tự bị thanh lý chỉ vì cấp người chơi hiện cao hơn; đồ cũ có thể được quản lý thủ công theo quy tắc nguồn v1.1, nhưng không thay bằng cơ chế bán mất quà tự động.

### 7.3. Kỹ năng được gắn vào tình huống truyện

| Mốc | Nhiệm vụ/điểm kích hoạt | Ý nghĩa truyện | Kết quả |
|---:|---|---|---|
| 3 | Sau EXP MQ01-02; học dùng trong MQ01-03 | Lần đầu dùng năng lực để mở một lối nhỏ | Kỹ năng nhập môn trên K |
| 20 | Sau EXP tại trụ trong MQ04-04 | Học điều khiển ánh sáng thay vì chỉ giải phóng nó | Gói I thay/nâng nhập môn, không thêm slot thứ tư |
| 40 | Sau EXP tại trụ trong MQ08-04 | Học phối hợp năng lực với không gian và người khác | Gói II trên L |
| 50 | Sau EXP và bài thử MQ10-03 | Kết nối các kinh nghiệm đã học để đối mặt thử thách cuối | Gói III trên Space, có trước MQ10-04 |

Nghi thức dùng phiên bản theo nghề, nhưng cùng quest ID chính và ngân sách EXP. Hộ vệ dùng khiên và vị trí; Xạ thủ đọc hướng và mở khoảng trống; Pháp sư phân phối năng lượng. Cả ba có công cụ môi trường chung để giải câu đố. Sách rơi chỉ nâng bậc/biến thể của gói đã mở, không quyết định có được nhận gói hay không.

## 8. Vai trò và cấu trúc nhiệm vụ phụ

### 8.1. Sáu chuỗi, mỗi chuỗi đi qua năm khu vực

Một chuỗi có năm chặng nối tiếp. Mỗi chặng yêu cầu quest chính đã chỉ định và chặng phụ trước của chính chuỗi đó; không bắt buộc làm chuỗi phụ khác. Các giao điểm giữa chuỗi chỉ tạo lời thoại, cảnh phụ hoặc vật trang trí bổ sung.

| Chuỗi | Động lực khám phá | Phần thưởng nổi bật |
|---|---|---|
| Những lá thư không lạc | Lần theo người gửi/người nhận, ghép ký ức | Sách, trang sách, tem, cảnh truyện |
| Chuyến hàng Bình Minh | Mở tuyến tiếp tế qua các loại địa hình | Nhiều vàng, đồ chọn được, thay đổi chợ |
| Dấu búa nối đường | Tìm bản thiết kế và học cách chế tạo theo vùng | Công thức mở vĩnh viễn, ngoại hình rèn |
| Nhật ký Tí Tách | Khám phá thế giới qua cảm nhận của pet | Biến thể hỗ trợ khám phá, ngoại hình, sự gắn bó |
| Những khoảng trắng trên bản đồ | Mê cung phụ, bí mật và giải đố sâu hơn | Rương chất lượng cao, lựa chọn slot, sách |
| Những người canh đèn | Thử thách boss sau giải cứu | Nguyên liệu boss, huy hiệu, ngoại hình và bối cảnh chơi lại |

### 8.2. Thưởng hậu hĩnh mà không biến side thành bắt buộc

Vàng/sách/công thức là lợi thế chính của side. EXP phụ nhỏ hơn vai trò của main; không dùng nhiều EXP làm phần thưởng duy nhất.

Cấu hình mẫu tính theo **cấp yêu cầu của quest đã định sẵn**, không theo cấp hiện tại lúc nhận thưởng:

```text
G(L) = 20 + 8L + 2L².
Vàng side = floor_10(G(L) × hệ số vàng độ khó).
Hệ số vàng: Trung bình 1,0; Khó 1,4; Rất khó 1,8.
Chuỗi BUON có thêm ×1,5, vì đây là nhánh tích góp chính.

EXP side = floor_10(0,15 × EXP_lên_cấp(L) × hệ số EXP độ khó).
Hệ số EXP: Trung bình 1,0; Khó 1,25; Rất khó 1,5.
Quest yêu cầu cấp 50 có EXP = 0.
```

`floor_10` là làm tròn xuống bội số 10. Đồ/sách/công thức trong từng quest là phần thưởng bảo đảm **ngoài** vàng/EXP. Rương “chọn một” phải hiển thị rõ và chỉ cấp một lựa chọn; không thêm mở ngẫu nhiên để xem người chơi có nhận được đồ hợp nghề không.

Các công thức tiền chỉ là ngân sách thử nghiệm, chưa chứng minh giá shop đã hợp lý. Khi chơi thử, so sánh số quest cần để mua món ghim và phí craft thực tế, tính cả thu nhập tự bán. Không bí mật tăng giá theo tiền trong túi. Không để tiết kiệm mua một món khiến trẻ phải lặp cùng một việc quá nhiều lần.

### 8.3. Quest phụ không biến mất

Không có thời hạn thật, chuỗi đăng nhập hoặc thưởng mất khi qua map. Sau khi mở lối thoát chính, có thể đi nhanh giữa các trạm lớn đã khám phá; không dịch chuyển tới phòng chưa tìm được.

NPC chuyển nơi ở vẫn được nhận/trả quest qua trạm thư hoặc bảng nhiệm vụ của chính nhân vật đó. Nếu hoàn thành sau cốt truyện, dùng phiên bản hồi tưởng/khôi phục hiện tại, không cho NPC nói như boss vẫn bị khống chế. Đồ thưởng giữ cấp gốc; không biến việc quay lại làm quest cấp thấp thành máy in đồ cấp 50.

Mức khó ghi ở mục 9 là cấu hình nội dung cơ sở. Có thể bật trợ giúp chiến đấu/tìm đường mà không mất công thức hoặc cảnh truyện. Các hợp đồng ngẫu nhiên ở mục 10 có ba biến thể độ khó. Không đặt tính năng thiết yếu sau mức Rất khó.

## 9. Chi tiết 30 nhiệm vụ phụ có truyện

### Chuỗi THU: Những lá thư không lạc

**Nhân vật dẫn:** Miên, bác Lâm và các trạm thư. **Mục đích:** Ghép ký ức về Người Giữ Lối qua những người từng được giúp.

#### SQ-THU-01 — Chiếc hòm thư dưới rễ

**Vùng:** Rừng Đom Đóm. **Cấp yêu cầu:** 4. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ01-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm hòm thư mắc dưới rễ, nhận ba thư nhiệm vụ được bảo vệ và giao về trạm của bác Lâm.

**Truyện và khám phá:** Một bức vẽ cũ cho thấy bàn tay máy cầm đèn, chưa hé danh tính. Dấu bưu trạm dẫn tới mỏ.

**Thưởng bảo đảm:** 80 vàng + 60 EXP. Sổ Tem Đường Về và 1 trang sách kỹ năng.

**Liên kết/cảnh đáp lại:** Bản vẽ xuất hiện trên tường cửa hàng; mở đầu hành trình thư ở vùng 2.

#### SQ-THU-02 — Lá thư xuyên pha lê

**Vùng:** Mỏ Pha Lê. **Cấp yêu cầu:** 13. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ03-03, SQ-THU-01. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Theo hình con tem qua hai phòng gương, tìm nhân viên trạm thư và giao thư cho một thợ mỏ.

**Truyện và khám phá:** Thợ mỏ nhớ một người máy từng đứng cả đêm soi đường cho đoàn xe, đối lập với mệnh lệnh đóng cửa hiện tại.

**Thưởng bảo đảm:** 460 vàng + 340 EXP. 2 trang sách kỹ năng và tem Pha Lê.

**Liên kết/cảnh đáp lại:** Thợ mỏ gửi lời cảm ơn tới bến đò; có lời thoại thêm khi cô Bông mở tuyến hàng vùng 2.

#### SQ-THU-03 — Người nhận ở bên kia sương

**Vùng:** Đầm Lầy Sương. **Cấp yêu cầu:** 23. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ05-03, SQ-THU-02. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Đối chiếu biển nhà với bản đồ, tìm người nhận khi các hành lang đổi chỗ và trao thư tại Bến Sậy.

**Truyện và khám phá:** Miên nhận ra bức thư mình tưởng bị quên thực ra mắc kẹt vì đường bị khóa, không phải vì không ai quan tâm.

**Thưởng bảo đảm:** 1.760 vàng + 1.180 EXP. Sách biến thể hợp nghề đã mở gói I, cộng 2 trang sách; không thêm slot kỹ năng.

**Liên kết/cảnh đáp lại:** Miên vẽ một tấm thiệp cho Người Giữ Lối. Nếu đã làm nhánh pet ở vùng 3, thêm cảnh Tí Tách giúp soi bàn viết.

#### SQ-THU-04 — Tấm thiệp không ghi người nhận

**Vùng:** Thành Cổ Bánh Răng. **Cấp yêu cầu:** 33. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ07-03, SQ-THU-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm ba dấu trạm thư cổ trong thành phố, ghép địa chỉ và đặt thiệp tại bảo tàng ngoài.

**Truyện và khám phá:** Một biển tên cũ ghi “Người Giữ Lối”; thông tin này là hé lộ phụ, không thay cho giải thích đầy đủ ở chương 8.

**Thưởng bảo đảm:** 3.440 vàng + 2.300 EXP. 3 trang sách và tranh trang trí Lối Về.

**Liên kết/cảnh đáp lại:** Ốc Vít giữ tấm thiệp; nếu hoàn thành trước MQ08-02, thiệp xuất hiện cạnh máy chiếu ký ức.

#### SQ-THU-05 — Địa chỉ của một lời cảm ơn

**Vùng:** Lâu Đài Nhật Nguyệt. **Cấp yêu cầu:** 43. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ09-03, SQ-THU-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Đưa bản sao thiệp đến đài phát thư của lâu đài, mở đường cho một bó thư đang mắc ở cổng rồi lưu bản gốc tại trạm.

**Truyện và khám phá:** Người Giữ Lối có thể nghe lời cảm ơn nhưng chưa chịu buông quyền kiểm soát. Cảm thông không tự giải quyết xung đột chính.

**Thưởng bảo đảm:** 4.060 vàng + 3.040 EXP. Sách biến thể gói II phù hợp nghề, 4 trang sách và ngoại hình hòm thư làng.

**Liên kết/cảnh đáp lại:** Khi kết thúc chiến dịch, Người Giữ Lối tự đi giao thư. Làm muộn sau kết thúc sẽ xem phiên bản hồi tưởng và cảnh giao thư mới.

---

### Chuỗi BUON: Chuyến hàng Bình Minh

**Nhân vật dẫn:** Cô Bông. **Mục đích:** Biến tiết kiệm mua đồ thành kết quả của giúp đỡ và khám phá, không phải mở–đóng shop.

#### SQ-BUON-01 — Bánh xe của cô Bông

**Vùng:** Rừng Đom Đóm. **Cấp yêu cầu:** 5. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ01-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm bánh xe bị quái trộm kéo vào ngõ phụ và đưa xe trở lại đường mòn.

**Truyện và khám phá:** Cô Bông hứa mở các trạm tiếp tế dọc hành trình, không chỉ bán hàng ở một chỗ.

**Thưởng bảo đảm:** 160 vàng + 80 EXP. Thưởng vàng theo ngân sách nhánh buôn cộng thêm 50%; 2 bình hồi phục và thẻ tên xe hàng.

**Liên kết/cảnh đáp lại:** Xe được sửa xuất hiện trong mỏ; mở phần tiếp theo của chuỗi buôn.

#### SQ-BUON-02 — Đoàn xe qua cầu kính

**Vùng:** Mỏ Pha Lê. **Cấp yêu cầu:** 12. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ03-02, SQ-BUON-01. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Mở hai ghi ray phụ và hộ tống lô gương qua cầu; xe có các điểm dừng an toàn.

**Truyện và khám phá:** Những chiếc gương do người chơi cứu trở thành đồ trang trí ở xưởng và giúp câu chuyện sửa mỏ có tính liên tục.

**Thưởng bảo đảm:** 840 vàng + 370 EXP. Thưởng vàng nhánh buôn cộng thêm 50%; rương chọn 1 món xanh cấp 12, không phải vũ khí cốt truyện.

**Liên kết/cảnh đáp lại:** Nếu làm trước MQ04-02, đổi lời thoại về nguồn gương; không làm thì thợ mỏ luôn có bộ gương dự phòng.

#### SQ-BUON-03 — Phiên chợ nổi không thất lạc

**Vùng:** Đầm Lầy Sương. **Cấp yêu cầu:** 22. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ05-02, SQ-BUON-02. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Thu hồi ba kiện hàng được đánh dấu tại các nhánh đầm lầy rồi bảo vệ bến qua hai đợt quái.

**Truyện và khám phá:** Người chơi nối những gia đình vừa tìm được nhau với nguồn thực phẩm và vật dụng.

**Thưởng bảo đảm:** 2.440 vàng + 1.090 EXP. Thưởng vàng nhánh buôn cộng thêm 50%; rương chọn 1 phụ kiện tím cấp 22.

**Liên kết/cảnh đáp lại:** Chợ nổi sáng đèn trong các cảnh sau; mở tuyến vận chuyển tới Thành Cổ.

#### SQ-BUON-04 — Xe hàng qua phố xoay

**Vùng:** Thành Cổ Bánh Răng. **Cấp yêu cầu:** 32. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ07-02, SQ-BUON-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Dùng điểm neo giữ hai đoạn phố, chuyển hàng qua từng chặng rồi mở đường quay về.

**Truyện và khám phá:** Ốc Vít có dịp dùng khả năng dẫn đường thay vì đóng cổng.

**Thưởng bảo đảm:** 4.880 vàng + 2.170 EXP. Thưởng vàng nhánh buôn cộng thêm 50%; rương chọn 1 món tím cấp 32 hoặc 4 trang sách.

**Liên kết/cảnh đáp lại:** Nếu đã làm chuỗi rèn tới vùng 3, xe có biển Xưởng Mộc; chỉ khác hình ảnh, không cần thêm điều kiện.

#### SQ-BUON-05 — Chuyến hàng lên lâu đài

**Vùng:** Lâu Đài Nhật Nguyệt. **Cấp yêu cầu:** 42. **Độ khó cơ sở:** Rất khó.  
**Tiền đề:** MQ09-02, SQ-BUON-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Chọn tuyến cho đoàn tiếp tế, mở hai chốt cổng và bảo vệ hàng ở ba điểm dừng không có đếm ngược bắt buộc.

**Truyện và khám phá:** Những người từng được giúp không chờ anh hùng cứu tiếp; họ chủ động mang đồ lên hỗ trợ.

**Thưởng bảo đảm:** 10.480 vàng + 4.360 EXP. Thưởng vàng nhánh buôn cộng thêm 50%; rương chọn 1 phụ kiện vàng cấp 42 và ngoại hình xe Bình Minh.

**Liên kết/cảnh đáp lại:** Thêm xe tiếp tế và lời thoại trong MQ10-01; trạm hồi phục chính vẫn tồn tại khi bỏ qua nhánh này.

---

### Chuỗi REN: Dấu búa nối đường

**Nhân vật dẫn:** Bác Mộc và Ốc Vít. **Mục đích:** Mở công thức theo tiến trình, giữ craft là con đường chủ động và không bắt buộc của sức mạnh.

#### SQ-REN-01 — Dấu búa đầu tiên

**Vùng:** Rừng Đom Đóm. **Cấp yêu cầu:** 10. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ02-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Mang bản vẽ cố định trong xưởng về bàn rèn, xem mẫu chế tạo và thử khóa một món đồ khỏi tự bán; không bắt buộc bật tự bán.

**Truyện và khám phá:** Bác Mộc đặt biểu tượng chiếc lá lên món đồ đầu tiên để nhớ Gấu Rêu đã cứu mình.

**Thưởng bảo đảm:** 300 vàng + 220 EXP. Mở thêm công thức xanh cấp 10 cho mũ, áo và vũ khí hợp nghề; ngoại hình dấu rèn lá.

**Liên kết/cảnh đáp lại:** Xưởng đã mở từ main quest. Quest này không mở lại xưởng và không cấp thêm lượt craft hướng dẫn miễn phí.

#### SQ-REN-02 — Pha lê giữ được một lời hứa

**Vùng:** Mỏ Pha Lê. **Cấp yêu cầu:** 20. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ04-04, SQ-REN-01. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Dùng chiến tích Cua Pha Lê đã lưu để mở bài thử gương trong xưởng và phục hồi một bản thiết kế.

**Truyện và khám phá:** Công thức mới mô phỏng cách vỏ cua phân tán ánh sáng, không yêu cầu lấy bộ phận sống của cua.

**Thưởng bảo đảm:** 980 vàng + 730 EXP. Mở nhóm công thức tím cấp 20: 6 Mảnh Pha Lê + 1 Lõi Pha Lê và phí theo v1.1 cho công thức mẫu.

**Liên kết/cảnh đáp lại:** Nguyên liệu không bị trừ khi mở công thức; chiến tích đã đạt được chấp nhận kể cả đồ rơi đã dùng.

#### SQ-REN-03 — Áo cho người đi qua sương

**Vùng:** Đầm Lầy Sương. **Cấp yêu cầu:** 30. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ06-04, SQ-REN-02. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm ba bản đo luồng sương tại đường phụ đã mở, đưa về và giải mô hình xếp lớp bảo vệ.

**Truyện và khám phá:** Bác Mộc học cách tạo khoảng thở thay vì làm áo giáp ngày càng kín, phản chiếu chủ đề bảo vệ không phải giam giữ.

**Thưởng bảo đảm:** 2.880 vàng + 1.930 EXP. Mở công thức vàng cấp 30: mẫu 12 Mảnh Sương + 2 Lõi Đầm Lầy; thêm biến thể thuộc tính có thể chọn trước.

**Liên kết/cảnh đáp lại:** Nếu hoàn thành nhánh bảo vệ Nấm Khổng Lồ, thêm chi tiết mái nấm trên ngoại hình; không thay ngân sách chỉ số.

#### SQ-REN-04 — Sáu mảnh, một nhịp

**Vùng:** Thành Cổ Bánh Răng. **Cấp yêu cầu:** 40. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ08-04, SQ-REN-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm bản thiết kế bộ ở phòng phụ Thành Cổ và thử mô hình phối 2/4/6 món tại xưởng.

**Truyện và khám phá:** Ốc Vít và bác Mộc tạo các khớp giáp biết hỗ trợ nhau, không cần khóa mọi cử động.

**Thưởng bảo đảm:** 4.950 vàng + 3.310 EXP. Mở công thức vàng/đồ bộ cấp 40: mẫu 16 Mảnh Cơ Khí + 3 Lõi Bánh Răng; không bắt buộc mặc đủ sáu món để nhận.

**Liên kết/cảnh đáp lại:** Cho xem trước tác động khi đổi bộ; main quest vẫn tự cung cấp bộ khung cân bằng.

#### SQ-REN-05 — Lò rèn đón bình minh

**Vùng:** Lâu Đài Nhật Nguyệt. **Cấp yêu cầu:** 50. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ10-04, SQ-REN-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Dùng chiến tích giải cứu Rồng đã lưu, mở phòng thử an toàn ở lâu đài và đưa bản rèn Nhật Nguyệt về xưởng.

**Truyện và khám phá:** Người Giữ Lối góp thiết kế cổng lò rèn mới như một phần sửa sai, dưới sự giám sát của cư dân.

**Thưởng bảo đảm:** 7.580 vàng + 0 EXP. Mở công thức bạch kim cấp 50: mẫu 20 Mảnh Nhật Nguyệt + 4 Lõi Nhật Nguyệt; nhận huy hiệu ngoại hình thợ rèn, không tặng đủ nguyên liệu miễn phí.

**Liên kết/cảnh đáp lại:** Mở mục tiêu endgame cho nhiều slot; giữ phí craft 25% giá tham chiếu và kết quả thành công 100%.

---

### Chuỗi PET: Nhật ký Tí Tách

**Nhân vật dẫn:** Tí Tách. **Mục đích:** Tạo gắn bó với pet bằng trải nghiệm chung, không bằng bỏ đói hoặc ép chăm theo giờ.

#### SQ-PET-01 — Tên của một đốm sáng

**Vùng:** Rừng Đom Đóm. **Cấp yêu cầu:** 10. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ02-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Dẫn Tí Tách qua ba dấu mốc gợi lại cuộc gặp đầu tiên và chọn một biệt danh hiển thị tùy ý.

**Truyện và khám phá:** Tí Tách quyết định ở lại vì đã có bạn, không phải vì bị trói vào vật phẩm.

**Thưởng bảo đảm:** 300 vàng + 220 EXP. Ngoại hình pet Lá Non và hiệu ứng biểu cảm; pet cơ bản đã được main quest tặng trước đó.

**Liên kết/cảnh đáp lại:** Tên cốt truyện vẫn là Tí Tách trong hồ sơ; biệt danh riêng không đổi danh tính dùng cho comic.

#### SQ-PET-02 — Bóng mình trong pha lê

**Vùng:** Mỏ Pha Lê. **Cấp yêu cầu:** 16. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ04-01, SQ-PET-01. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm hình phản chiếu đúng ở ba ngách gương; có ký hiệu phân biệt, không chỉ đổi màu.

**Truyện và khám phá:** Tí Tách lần đầu nhận ra ánh sáng của mình phản ứng với một hình cánh rồng nhưng chưa hiểu nguyên nhân.

**Thưởng bảo đảm:** 660 vàng + 490 EXP. Mở lựa chọn nội tại khám phá Soi Đường: +1 ô tầm sáng khi dùng biến thể này; không cộng dồn qua mỗi quest.

**Liên kết/cảnh đáp lại:** Nội tại là hỗ trợ tùy chọn, không phải điều kiện để đi đêm hoặc giải main quest.

#### SQ-PET-03 — Đốm sáng không cần tỏa thật to

**Vùng:** Đầm Lầy Sương. **Cấp yêu cầu:** 26. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ06-01, SQ-PET-02. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm các sinh vật nhỏ cần ánh sáng dịu, đặt đèn ở vị trí phù hợp rồi đưa chúng về vùng an toàn.

**Truyện và khám phá:** Tí Tách thôi cố chiếu sáng cả đầm lầy và học rằng một vùng sáng nhỏ đúng chỗ cũng đủ giúp bạn.

**Thưởng bảo đảm:** 2.210 vàng + 1.480 EXP. Ngoại hình Sương Nhẹ và biến thể pet báo rương bằng biểu cảm, không chỉ thẳng toàn bộ đường giải.

**Liên kết/cảnh đáp lại:** Kết hợp với SQ-THU-03 mở cảnh ngắn soi thư cho Miên; xem lại được sau khi hoàn thành cả hai.

#### SQ-PET-04 — Tiếng tích tắc trong trí nhớ

**Vùng:** Thành Cổ Bánh Răng. **Cấp yêu cầu:** 36. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ08-01, SQ-PET-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Theo phản ứng của Tí Tách tới ba phòng máy phụ và ghép một tín hiệu ký ức bằng hình.

**Truyện và khám phá:** Ký ức là âm thanh gọi đường, không phải tiếng ra lệnh. Nó báo trước sự khác nhau giữa Rồng và người đang khống chế.

**Thưởng bảo đảm:** 4.050 vàng + 2.710 EXP. Ngoại hình Bánh Răng Nhỏ và một biểu cảm tương tác với Ốc Vít; không mở kỹ năng chiến đấu thứ tư.

**Liên kết/cảnh đáp lại:** Thêm lời thoại tại ban công rồng; tiết lộ đầy đủ vẫn nằm ở MQ09-04.

#### SQ-PET-05 — Nhà không chỉ là nơi bắt đầu

**Vùng:** Lâu Đài Nhật Nguyệt. **Cấp yêu cầu:** 46. **Độ khó cơ sở:** Trung bình.  
**Tiền đề:** MQ10-01, SQ-PET-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Đưa tín hiệu thăm hỏi từ Rồng tới Tí Tách qua một trạm phụ đã ổn định, rồi chọn nơi đặt tổ đèn ở làng.

**Truyện và khám phá:** Tí Tách có thể nhớ nguồn gốc và vẫn chọn tiếp tục đồng hành. Không có lựa chọn buộc pet biến mất để cứu thế giới.

**Thưởng bảo đảm:** 4.620 vàng + 3.460 EXP. Ngoại hình Nhật Nguyệt và tổ đèn ở làng; các nội tại pet là lựa chọn thay thế, không cộng sức mạnh vô hạn.

**Liên kết/cảnh đáp lại:** Trong lễ hội, Rồng ghé thăm tổ đèn. Người bỏ qua quest vẫn giữ pet và nhận kết thúc chính đầy đủ.

---

### Chuỗi BANDO: Những khoảng trắng trên bản đồ

**Nhân vật dẫn:** Bác Lâm. **Mục đích:** Tạo các mê cung phụ đáng khám phá và kho báu có mục tiêu.

#### SQ-BANDO-01 — Căn phòng không có cửa trước

**Vùng:** Rừng Đom Đóm. **Cấp yêu cầu:** 8. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ02-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Tìm ba dấu lá chỉ một lối vào bên hông, giải công tắc rồi mở rương bằng chìa khóa đặt hợp lệ trong nhánh.

**Truyện và khám phá:** Bác Lâm để trống nơi này vì muốn người học việc tự ghi dấu khám phá đầu tiên.

**Thưởng bảo đảm:** 290 vàng + 190 EXP. Rương chọn 1 món tím cấp 8 ở slot phù hợp và mảnh bản đồ lưu niệm.

**Liên kết/cảnh đáp lại:** Dấu rương có biểu tượng pha lê, dẫn tới phòng phụ ở vùng 2; không phải chìa khóa cho cổng chính.

#### SQ-BANDO-02 — Ngôi sao dưới lòng đất

**Vùng:** Mỏ Pha Lê. **Cấp yêu cầu:** 18. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ04-03, SQ-BANDO-01. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Ghép ba mảnh sơ đồ trong mỏ, xoay gương và mở phòng kho báu hình sao.

**Truyện và khám phá:** Những người thợ cũ từng dùng dấu sao để đánh dấu đường đi an toàn lúc mất đèn.

**Thưởng bảo đảm:** 1.130 vàng + 760 EXP. Rương chọn 1 món tím cấp 18 thuộc bộ hợp nghề hoặc 3 trang sách.

**Liên kết/cảnh đáp lại:** Mặt sau sơ đồ vẽ một vườn sương; mở điểm tìm kiếm của phần sau.

#### SQ-BANDO-03 — Khu vườn chỉ có trong bóng nước

**Vùng:** Đầm Lầy Sương. **Cấp yêu cầu:** 28. **Độ khó cơ sở:** Rất khó.  
**Tiền đề:** MQ06-03, SQ-BANDO-02. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Dùng phản chiếu nhận ra lối đi phụ, tắt bẫy theo nhịp và giải câu đố mở rương; có công tắc ánh sáng cục bộ.

**Truyện và khám phá:** Kho báu là đồ dự phòng của người canh đèn cho người đi lạc, không phải đồ cướp của cư dân.

**Thưởng bảo đảm:** 3.260 vàng + 2.030 EXP. Rương chọn 1 món vàng cấp 28 ở slot thiếu hoặc 1 sách biến thể gói I.

**Liên kết/cảnh đáp lại:** Tìm được ký hiệu bánh răng năm cánh dẫn tới kho phụ của Thành Cổ.

#### SQ-BANDO-04 — Căn phòng ở phút thứ mười ba

**Vùng:** Thành Cổ Bánh Răng. **Cấp yêu cầu:** 38. **Độ khó cơ sở:** Rất khó.  
**Tiền đề:** MQ08-03, SQ-BANDO-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Xoay một mặt số có ô số 13 là ký hiệu phòng bí mật; giải chuỗi điểm neo, không chờ 13 phút hay thời gian thật.

**Truyện và khám phá:** Kiến trúc sư cố ý để một lối ngoài trật tự máy móc, dành cho trường hợp bản đồ chính sai.

**Thưởng bảo đảm:** 5.780 vàng + 3.610 EXP. Rương chọn 1 món vàng cấp 38 thuộc bộ hoặc 1 sách biến thể hiện dùng.

**Liên kết/cảnh đáp lại:** Kết hợp SQ-REN-04 mở ngoại hình giáp Bản Đồ Đồng; không tặng thêm cấp hoặc thuộc tính ẩn.

#### SQ-BANDO-05 — Đường viền thứ năm

**Vùng:** Lâu Đài Nhật Nguyệt. **Cấp yêu cầu:** 48. **Độ khó cơ sở:** Rất khó.  
**Tiền đề:** MQ10-02, SQ-BANDO-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Kết hợp bốn kiểu ký hiệu đã tìm qua các vùng, mở mê cung phụ trong lâu đài và vượt một thủ lĩnh bảo vệ kho.

**Truyện và khám phá:** Bác Lâm thừa nhận bản đồ tốt không phải bản đồ đã vẽ kín, mà là bản đồ còn chỗ cho người khác thêm đường.

**Thưởng bảo đảm:** 9.020 vàng + 5.630 EXP. Rương chọn 1 phụ kiện vàng cấp 48, sách biến thể gói II và ngoại hình La Bàn Năm Nhịp.

**Liên kết/cảnh đáp lại:** Hoàn tất bộ bản đồ treo ở làng. Không đặt Ấn thứ năm của truyện chính trong rương này.

---

### Chuỗi CANH: Những người canh đèn

**Nhân vật dẫn:** Các sinh vật canh Đèn Trụ đã được giải cứu. **Mục đích:** Biến chơi lại boss thành tập luyện, bảo vệ vùng và thu nguyên liệu có ý nghĩa cốt truyện.

#### SQ-CANH-01 — Lời nhờ của Gấu Rêu

**Vùng:** Rừng Đom Đóm. **Cấp yêu cầu:** 10. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ02-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Vào đấu trường ký ức ở trụ rừng, thắng biến thể Gấu Rêu và dọn một cổng nhiễu còn sót.

**Truyện và khám phá:** Gấu thật giúp chuẩn bị đấu trường; người chơi đánh hình vọng do trụ tạo ra, không làm hại bạn vừa cứu.

**Thưởng bảo đảm:** 420 vàng + 280 EXP. Ngoài loot boss chuẩn: thưởng lần đầu thêm 2 Mảnh Rêu Sáng và 1 Huy hiệu Rừng; huy hiệu ngoại hình Lá Chắn.

**Liên kết/cảnh đáp lại:** Gấu dựng thêm một mái trú ở rừng và xuất hiện trong cảnh hỗ trợ cuối.

#### SQ-CANH-02 — Lớp vỏ của lòng tin

**Vùng:** Mỏ Pha Lê. **Cấp yêu cầu:** 20. **Độ khó cơ sở:** Khó.  
**Tiền đề:** MQ04-04, SQ-CANH-01. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Bảo vệ gương trong một bài tập với hình vọng Cua Pha Lê rồi ngắt cổng nhiễu của mỏ.

**Truyện và khám phá:** Cua cho phép cư dân tới gần hồ pha lê non sau khi họ học cách dẫn sáng mà không phá nó.

**Thưởng bảo đảm:** 1.370 vàng + 910 EXP. Ngoài loot boss chuẩn: lần đầu thêm 2 Mảnh Pha Lê và 1 Huy hiệu Mỏ.

**Liên kết/cảnh đáp lại:** Mở phòng cảnh quan hồ pha lê; vật liệu dùng trực tiếp cho công thức đã mở ở nhánh rèn.

#### SQ-CANH-03 — Mái nấm cho người đi đường

**Vùng:** Đầm Lầy Sương. **Cấp yêu cầu:** 30. **Độ khó cơ sở:** Rất khó.  
**Tiền đề:** MQ06-04, SQ-CANH-02. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Thắng hình vọng Nấm Khổng Lồ với các vùng trú thay đổi có báo trước, rồi mở một cổng thông khí phụ.

**Truyện và khám phá:** Nấm tạo nơi trú mưa tự nguyện thay vì giữ mọi người dưới tán.

**Thưởng bảo đảm:** 3.700 vàng + 2.310 EXP. Ngoài loot boss chuẩn: lần đầu thêm 2 Mảnh Sương, 1 Huy hiệu Đầm Lầy và ngoại hình mái trại nấm.

**Liên kết/cảnh đáp lại:** Thêm lối phụ và hình ảnh tiếp ứng trong MQ10-01, không giảm hoặc thay EXP chính.

#### SQ-CANH-04 — Hiệp sĩ chọn đứng phía nào

**Vùng:** Thành Cổ Bánh Răng. **Cấp yêu cầu:** 40. **Độ khó cơ sở:** Rất khó.  
**Tiền đề:** MQ08-04, SQ-CANH-03. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Đấu tập với hình vọng Hiệp Sĩ Máy, mở cửa cho các hình nhân đi qua trong khi xử lý đòn khiên.

**Truyện và khám phá:** Hiệp sĩ thật học bảo vệ một lối mở, không chỉ đứng chắn trước một lối đóng.

**Thưởng bảo đảm:** 6.370 vàng + 3.980 EXP. Ngoài loot boss chuẩn: lần đầu thêm 2 Mảnh Cơ Khí, 1 Huy hiệu Thành Cổ và biểu cảm chào hiệp sĩ.

**Liên kết/cảnh đáp lại:** Hiệp sĩ giữ một cây cầu trong cảnh tập hợp cuối; hai cách chơi đều giữ nguyên tuyến chính.

#### SQ-CANH-05 — Người canh giữ cả ngày lẫn đêm

**Vùng:** Lâu Đài Nhật Nguyệt. **Cấp yêu cầu:** 50. **Độ khó cơ sở:** Rất khó.  
**Tiền đề:** MQ10-04, SQ-CANH-04. **Lặp:** Không; thưởng truyện một lần.

**Việc cần làm:** Hoàn thành thử thách hình vọng Rồng Nhật Thực với ba giai đoạn có biến thể; không yêu cầu đồ bạch kim.

**Truyện và khám phá:** Rồng và Người Giữ Lối cùng tạo cuộc tập luyện để kiểm tra các đường thoát mới.

**Thưởng bảo đảm:** 9.750 vàng + 0 EXP. Ngoài loot boss chuẩn: lần đầu thêm 2 Mảnh Nhật Nguyệt, 1 Huy hiệu Nhật Nguyệt và ngoại hình cánh đèn; không EXP ở cấp 50.

**Liên kết/cảnh đáp lại:** Mở điểm chơi lại cuối game, giữ trần quái 50 và không phát sinh cấp sức mạnh mới.

---

## 10. Mười lăm mẫu nhiệm vụ ngẫu nhiên gắn thế giới

Nội dung ngẫu nhiên là **hợp đồng**, ký hiệu `RQ`, không thay các sự kiện cố định của `MQ` và `SQ`. Có thể tạo 1–3 hợp đồng phù hợp trong một maze; chỉ làm nổi bật một mục tiêu đang theo dõi để tránh quá tải màn hình.

| Mẫu | Ngữ cảnh theo vùng | Trung bình → Khó → Rất khó | Thưởng chủ đạo |
|---|---|---|---|
| RQ01 — Tìm kho báu | Hòm đồ người thám hiểm tại mọi vùng | Một manh mối → ghép bản đồ → mật mã và phòng bảo vệ | Vàng, rương đồ |
| RQ02 — Tìm chìa khóa | Cửa phụ, không phải cổng mở vùng | Một chìa → hai nhánh → chuỗi công tắc/cửa | Rương, sách |
| RQ03 — Giải cứu | Cư dân vãng lai có vai trò phù hợp trạng thái vùng | Một vị trí → hai vị trí → khóa nhiều bước và tiếp viện | Vàng, sách/trang sách |
| RQ04 — Hộ tống | Thợ mỏ, người đưa thư, xe tiếp tế | Tuyến ngắn → nhiều ga → lựa chọn tuyến và vật cản | Nhiều vàng |
| RQ05 — Bảo vệ cổng | Trại rừng, bến đò, cầu Thành Cổ | Một hướng → hai hướng → sửa cổng và phân tuyến | Vàng, đồ hỗ trợ |
| RQ06 — Đóng cổng quái | Thiết bị nhiễu hoặc tàn dư sau cốt truyện | Một cổng → nhiều nguồn → thứ tự tắt và quái bảo vệ | Đồ, sách |
| RQ07 — Săn thủ lĩnh | Quái tinh anh; boss ký ức khi đã mở đấu trường | Một cơ chế → hai giai đoạn → cơ chế phòng kết hợp | Loot chiến đấu; vật liệu chỉ khi đúng nguồn boss |
| RQ08 — Thu hồi vật tư | Hàng bị rơi trong một chuyến vận chuyển | Một cụm → nhiều nhánh → chọn tuyến mang hàng | Vàng, vật phẩm hỗ trợ |
| RQ09 — Thắp sáng | Đèn dẫn đường cần sửa; không khôi phục lại Đèn Trụ chính | Bật đèn → tìm nguồn → nối mạng phụ | Sách, rương |
| RQ10 — Sửa cầu/xe mỏ | Mỏ, đầm, Thành Cổ | Hai bộ phận → lắp đúng vị trí → chuyển mạch và bảo vệ | Vàng, bản đồ phụ |
| RQ11 — Mật mã cổ | Phòng phụ tại mỏ, Thành Cổ, lâu đài | Ghép hình → nhiều phòng → suy luận thứ tự | Rương chất lượng tốt |
| RQ12 — Hành lang bẫy | Mọi vùng, đúng cơ chế đã được dạy | Một bẫy → hai bẫy → chọn/tắt tuyến | Vàng, đồ hỗ trợ |
| RQ13 — Quái trộm đồ | Quái lấy vật tư của NPC, không lấy đồ quý khỏi balo người chơi | Theo dấu → dấu giả → chặn các lối thoát | Vàng, rương nhỏ |
| RQ14 — Ngọc năng lượng | Vận chuyển nguồn phụ tại mọi vùng | Một trạm → mở đường trước → nhiều trạm theo trình tự | Sách, đồ |
| RQ15 — Ổn định maze | Đầm, Thành Cổ, lâu đài | Một máy → hai máy → nhiều máy và phòng bảo vệ | Vàng, rương |

**Tách tính có thể lặp khỏi phần thưởng một lần:** hợp đồng mới dùng `quest_instance_id` mới và seed mới. Nó không cấp lại pet chính, ấn, công thức độc quyền, quà mốc hoặc thưởng lần đầu của chuỗi phụ. Đánh boss ký ức trong lượt hợp lệ vẫn có loot/vật liệu chuẩn của boss.

Cấu hình khởi điểm: phần vàng của hợp đồng lặp bằng 35% ngân sách side thường cùng cấp/độ khó, EXP bằng 50% ngân sách side tương ứng; phần loot đã định riêng vẫn giữ. Đây là hai loại nhiệm vụ có giá trị khác nhau được hiển thị từ trước, không phải bí mật giảm thưởng theo hành vi người chơi.

Độ khó tăng nhờ cách phối cơ chế, không chỉ nhân HP hoặc tăng số lần đánh cùng một mục tiêu. Tỉ lệ thưởng ngẫu nhiên dùng bảng loot v1.1 với cấp đồ trong vùng. Mảnh/lõi/huy hiệu boss chỉ từ chiến thắng boss hoặc gói thưởng gắn với chiến tích boss; hợp đồng giao thư không tự sinh lõi quý.

Sau khi thắng cốt truyện, cổng nhiễu là thiết bị còn sót hoặc bài luyện tập, không phải Ngài Khép Cổng bí mật làm lại đúng kế hoạch ngay sau khi được giải cứu. Nhiệm vụ sửa một cầu phụ bị hư do thời tiết không làm mất cây cầu chính đã mở vĩnh viễn.

## 11. Liên kết giữa bản đồ, quest và các chuỗi phụ

### 11.1. Đường tiến trình bắt buộc

```text
MQ01-01 → ... → MQ01-04 → MQ02-01 → ... → MQ02-04
  [Gấu Rêu + Trụ Rừng + Lối Rễ Sáng]
    → MQ03-01 → ... → MQ04-04
      [Cua Pha Lê + Trụ Mỏ + Cửa Thang Nước]
        → MQ05-01 → ... → MQ06-04
          [Nấm Khổng Lồ + Trụ Đầm + Cổng Rễ Đồng]
            → MQ07-01 → ... → MQ08-04
              [Hiệp Sĩ Máy + Trụ Thành + Cầu Trời]
                → MQ09-01 → ... → MQ10-03
                  [Đạt cấp 50 + có gói III]
                    → MQ10-04 [Rồng + Trụ Trung Tâm + Cổng Bình Minh]
                      → EP01 [Lễ Hội Những Lối Về]
```

Các trạm của vùng đã qua mở đi nhanh để giảm hành trình lặp khi làm side. Chỉ tương tác lối thoát chính mới cấp cờ mở vùng mới, không phải đi nhanh tới một điểm chưa có quyền mở.

### 11.2. Mỗi chuỗi phụ nối năm vùng

```text
Main đủ tiến trình ─┐
                   ├→ SQ-<CHUỖI>-01 → 02 → 03 → 04 → 05
Đủ cấp từng chặng ──┘

THU   : ký ức → người nhận → lời cảm ơn → tên thật → sửa sai.
BUON  : xe nhỏ → tuyến mỏ → chợ nổi → phố xoay → tiếp tế lâu đài.
REN   : rêu → pha lê → sương → phối bộ → Nhật Nguyệt.
PET   : có tên → có hình ảnh về nguồn gốc → biết giá trị → nhớ tín hiệu → chọn nơi thuộc về.
BANDO : dấu lá → dấu sao → bóng nước → phòng số 13 → đường viền thứ năm.
CANH  : gấu → cua → nấm → hiệp sĩ → rồng, tất cả sau giải cứu chính.
```

Các mũi tên phụ không bao giờ quay vào điều kiện nhận main. Nhiều nhánh có thể mở cùng lúc, nhưng người chơi chỉ cần nhận nhánh mình quan tâm.

### 11.3. Bảng giao điểm có phản hồi nhưng không gây kẹt

| Điều kiện phụ đã đạt | Nơi có phản hồi | Có làm | Không làm |
|---|---|---|---|
| SQ-BUON-02 | MQ04-02 | Nhóm dùng gương từ đoàn xe đã cứu | Thợ mỏ dùng bộ gương dự phòng; mục tiêu/EXP tương đương |
| SQ-THU-04 trước cảnh | MQ08-02 | Có tấm thiệp cạnh bản ghi | Bản ghi chính tự đủ giải thích đối thủ |
| SQ-PET-04 | MQ09-04 | Tí Tách nhận ra nhịp sớm hơn, lời thoại sâu hơn | Rồng trực tiếp giải thích nguồn gốc |
| SQ-CANH-03 | MQ10-01 | Có mái nấm phụ và đường tiếp ứng trang trí | Bốn trụ chính vẫn hoạt động đầy đủ |
| SQ-BUON-05 | MQ10-01 | Xe cô Bông xuất hiện, thêm lời động viên | Trạm hồi phục cốt truyện vẫn sẵn có |
| SQ-THU-03 + SQ-PET-03 | Thư viện/làng | Cảnh Tí Tách soi thiệp cho Miên | Chưa có cảnh, không thiếu dữ kiện chính |
| SQ-BANDO-04 + SQ-REN-04 | Xưởng | Ngoại hình Bản Đồ Đồng, nhận một lần | Vẫn đủ công thức/đồ chính để tiếp tục |
| Chuỗi phụ hoàn tất muộn | EP01 và thư viện cảnh | Xem cảnh mới hoặc phiên bản hậu truyện | Không mất quyền xem vì đã kết thúc main |

Nếu phản hồi phụ cho một đường tắt, không được bỏ qua một khoản EXP chính cần thiết. Trình kích hoạt của hai đường phải cùng hoàn tất cùng mục tiêu và cùng trả ngân sách, không buộc trẻ quay lại làm phiên bản dài để đủ cấp.

### 11.4. Phòng cốt truyện và maze ngẫu nhiên

Vị trí hình học có thể đổi theo seed, nhưng các phòng neo — NPC quan trọng, nguồn manh mối chính, trạm trước boss, lối thoát — có vai trò cố định trong đồ thị nhiệm vụ. Bộ sinh phải đảm bảo thứ tự tiếp cận hợp lệ theo chìa khóa/công tắc, không chỉ có đường nối trên lưới.

Chìa chính và manh mối đặt theo cấu hình bảo đảm, không thuộc loot RNG. Quest phụ được gắn vào nhánh hợp lệ và không chiếm chỗ của cửa/khóa bắt buộc. Nếu đổi tường khiến mục tiêu không thể tiếp cận, hủy biến đổi; không yêu cầu người chơi khởi tạo lại cả chiến dịch.

## 12. Trạng thái thế giới, kết thúc và chơi lại

### 12.1. Các giai đoạn của một vùng

| Giai đoạn | Trạng thái truyện | Nội dung phù hợp |
|---|---|---|
| Chưa tới | Vùng chưa mở | Có thể xem gợi ý cốt truyện, chưa nhận quest tại vùng |
| Đang giải cứu | Trụ bị nhiễu, sinh vật canh đèn bị khóa | Main, side hợp bối cảnh, cổng nhiễu |
| Đã giải cứu | Trụ địa phương hoạt động; vẫn còn điều khiển trung tâm ở nơi khác | Cư dân sửa chữa, đấu trường ký ức, đường phụ |
| Kết thúc chiến dịch | Trung tâm đã tự do | Khám phá có tổ chức, công trình phục hồi, luyện tập; không đảo lại chiến thắng |

Sinh vật canh đèn thật không bị giết để lấy mảnh cơ thể. Vật liệu cơ bản là tinh thể năng lượng, mảnh cơ cấu hoặc vật chất từ vòng khóa bị phá; trong đấu trường ký ức, trụ kết tinh vật liệu bằng cùng nguồn năng lượng. Vẫn giữ đúng việc đánh boss để nhận vật liệu, nhưng lời kể không khuyến khích làm hại người bạn vừa cứu.

Năm người canh đèn là nguồn chính của vật liệu chuyên biệt theo vùng. Miniboss không mặc định cấp cùng lượng lõi/huy hiệu; chỉ cấp nếu cấu hình nguồn thưởng của nó được duyệt rõ. Không dùng một quái tinh anh dễ lặp để vô tình thay toàn bộ thử thách boss.

### 12.2. EP01 — Lễ Hội Những Lối Về

**Yêu cầu:** cấp 50 và MQ10-04 đã hoàn thành, bao gồm đi qua Cổng Bình Minh. **EXP:** 0. **Loại:** nhiệm vụ kết truyện một lần, không tính vào 40 main quest tăng cấp.

Người chơi trở về làng, xem năm trụ đèn thu nhỏ cùng sáng, gặp những người đã cứu và đặt la bàn hoàn chỉnh lên bàn bản đồ. Người Giữ Lối sửa một biển chỉ đường bị chính mình tháo. Tí Tách đậu cạnh người chơi; Rồng bay qua trong một buổi tối bình thường.

Phần thưởng là danh hiệu **Người Mở Lối**, trang phục lễ hội và thư viện xem lại các cảnh đã mở. Không thêm chỉ số ngoài cấp 50. Làm thêm side sau lễ hội cập nhật trang trí và mở cảnh nhỏ tại thư viện hoặc lần ghé làng sau, không buộc làm lại kết thúc.

Kết thúc chính giống nhau về sự thật: giải cứu Rồng, dừng Ngày Vĩnh Cửu, mở lại quyền đi lại và giữ Tí Tách. Side làm thay đổi ai xuất hiện, lời cảm ơn, công trình và kỷ vật, không biến người bỏ side thành người nhận “kết thúc kém”.

### 12.3. Chơi lại

Chơi lại main trong chế độ xem/ký ức không trả lại ấn, pet, bộ mốc hoặc EXP main cố định. Nếu có một lượt boss chiến đấu hợp lệ mới, loot boss của lượt đó vẫn trả theo hệ thống thường. Các nguồn thưởng có ID riêng, không nhập hai chế độ thành cách nhận vô hạn quà cốt truyện.

Không có giới hạn ngày bắt buộc để farm nguyên liệu. Cần kết thúc một lượt hợp lệ trước khi khởi tạo lượt mới; tải lại phòng hoặc nhận lại cùng yêu cầu mạng không phải một lượt mới.

## 13. Nền tảng chuyển thể truyện tranh

### 13.1. Hình thức đề xuất

Một mùa truyện có **5 tập theo 5 khu vực**, mỗi tập có **4 chương**, tổng **20 chương comic**. Một chương có thể thử khoảng 8–12 trang; đây là định hướng biên tập, không phải số trang đã được vẽ. Nội dung gắn theo quest nhưng không chép nguyên các bảng chỉ số hoặc hội thoại hướng dẫn thành lời kể.

Mỗi chương nên có một hình ảnh mở đầu gây tò mò, một mong muốn dễ hiểu, một trở ngại gắn với cơ chế game, một lựa chọn bộc lộ tính cách, một kết quả cảm xúc và một mối nối tự nhiên tới nơi tiếp theo. Hai chương comic thường chuyển thể một chương tiến trình game.

**Ba tuyến phát triển song song:** An học bảo vệ mà không làm thay tất cả; Vy học chia sẻ đường mình tìm được; Minh học chấp nhận thử khi chưa biết hết. Tí Tách nối cảm xúc của cả ba với bí ẩn lớn.

### 13.2. Đề cương 20 chương

| Mã | Tên chương | Quest làm nguồn | Nội dung chuyển thể | Hình ảnh/điểm kết |
|---|---|---|---|---|

| CC01 | Bức tường giữa đường về | MQ01-01 → MQ01-02 | An lao tới giữ cửa; Vy tìm đường vòng; Minh nghe tiếng Tí Tách. Họ gặp bác Lâm và la bàn năm ô trống. | Con đường quen thuộc tự gấp lại; cuối tập hiện dấu khóa trong đèn. |

| CC02 | Chuyến xe của cô Bông | MQ01-03 → MQ01-04; SQ-THU-01 / SQ-BUON-01 tùy chọn | Đội thử năng lực đầu tiên và cứu xe. Một hiểu lầm về dấu chân gấu dẫn họ vào rừng sâu. | Kết thúc bằng chiếc búa của bác Mộc bên dấu chân lớn. |

| CC03 | Dấu chân của một người bảo vệ | MQ02-01 → MQ02-02 | Cứu thợ rèn; nhìn lại dấu chân và tìm thấy nơi trú của người lạc. | Hình ảnh trong hồi tưởng đảo nghĩa của cảnh gấu giơ tay. |

| CC04 | Ánh lửa trong xưởng | MQ02-03 → MQ02-04; SQ-PET-01 tùy chọn | Gỡ vòng gai, khôi phục trụ và xưởng. Tí Tách tự chọn đồng hành. | Cảnh ấm áp khép vùng rừng; đường ray mới mở hướng sang mỏ. |

| CC05 | Những dòng sáng chảy ngược | MQ03-01 → MQ03-02; SQ-BUON-02 tùy chọn | Đoàn xe vào mỏ, tìm các đèn không nhận được năng lượng và những phiếu chuyển hàng lạ. | Biểu tượng Ngày Vĩnh Cửu lần đầu được nhìn rõ. |

| CC06 | Giọng nói trong loa đá | MQ03-03 → MQ03-04; SQ-THU-02 tùy chọn | Giải gương, đối đầu tháp chuyển sáng và nghe lời hứa an toàn từ Ngài Khép Cổng. | Câu nói “Đứng yên là không thể đi lạc” nghe vừa dịu vừa đáng ngờ. |

| CC07 | Chiếc nôi dưới vỏ cứng | MQ04-01 → MQ04-02; SQ-PET-02 tùy chọn | Đội thấy cua bảo vệ tinh thể non và cùng thợ mỏ đưa gương vào vị trí. | Tí Tách nhìn thấy một hình cánh rồng thoáng qua trong gương. |

| CC08 | Ánh sáng biết chia đường | MQ04-03 → MQ04-04; SQ-REN-02 tùy chọn | Đánh cua bằng phản xạ tín hiệu, nhận lăng kính và luyện gói kỹ năng I. | Một tia sáng chỉ về bến đò trong sương. |

| CC09 | Những ngôi nhà đổi chỗ | MQ05-01 → MQ05-02 | Bến đò hiện ra; Miên nhận ra đường đi đổi chỗ nhưng bạn bè vẫn nhớ nhau. | Một bức thư không đi tới được người nhận, dù hai ngôi nhà rất gần. |

| CC10 | Cây cầu của nhiều bàn tay | MQ05-03 → MQ05-04; SQ-THU-03 tùy chọn | Dân làng cùng sửa cầu; đội giải nhịp nấm và nghe mệnh lệnh ngày càng cứng nhắc. | Tán nấm khổng lồ phủ trên đường chân trời. |

| CC11 | Người khổng lồ đang che mưa | MQ06-01 → MQ06-02; SQ-PET-03 tùy chọn | Đi từ mặt ngoài đáng sợ vào ngôi làng được che chở; mở ba trạm thở. | Tí Tách ngừng cố sáng thật lớn và tìm đúng chỗ để soi. |

| CC12 | Không ai bị giữ lại | MQ06-03 → MQ06-04 | Lần đầu đối thoại rõ động cơ đối thủ; giải cứu nấm và khôi phục Nhịp Sương. | Ánh trăng xuyên qua tán nấm; cổng Thành Cổ mở. |

| CC13 | Ốc Vít và thành phố xoay | MQ07-01 → MQ07-02; SQ-BUON-04 tùy chọn | Một người máy không tìm được đường về dẫn đội qua thành phố toàn biển cấm. | Một câu hỏi nhỏ: “Nếu mọi cửa đều đóng, người dẫn đường còn làm gì?” |

| CC14 | Bản vẽ ngày không có đêm | MQ07-03 → MQ07-04; SQ-THU-04 tùy chọn | Đội cứu cả hai phía cánh cửa, đánh tháp canh và thấy kế hoạch khóa nhịp ngày đêm. | Bóng rồng trên bản vẽ, không phải rồng thật đang tấn công. |

| CC15 | Người đã từng cầm đèn | MQ08-01 → MQ08-02; SQ-PET-04 tùy chọn | Hồi tưởng Người Giữ Lối tốt bụng, cơn bão và sự sợ hãi dẫn đến kiểm soát. | Người máy nghe bản ghi nhưng vẫn giữ chìa khóa; hiểu nhau chưa đủ. |

| CC16 | Khi chiếc khiên hạ xuống | MQ08-03 → MQ08-04; SQ-REN-04 tùy chọn | Giải cứu Hiệp Sĩ Máy, mở gói II và cây cầu trời. | Cử chỉ hạ khiên trở thành một lời xin lỗi bằng hành động. |

| CC17 | Khu vườn cần bóng tối | MQ09-01 → MQ09-02; các chi tiết thư/xe đã đủ cờ | Các cơ chế bốn vùng cùng mở cửa. Vườn Trăng cho thấy lý do không được xóa đêm. | Một đêm yên bình đẹp hơn lời hứa Ngày Vĩnh Cửu. |

| CC18 | Người bạn từ phía cánh rồng | MQ09-03 → MQ09-04 | Thoát căn phòng không có lối ra thật, phá Bóng Khóa và biết nguồn gốc Tí Tách. | Tí Tách hỏi có phải mình phải trở về; Rồng đáp bằng một tín hiệu dịu. |

| CC19 | Năm nhịp cùng một hướng | MQ10-01 → MQ10-03; SQ-PET-05 tùy chọn | Mọi vùng đáp lại, mở đường dự phòng; đội đạt nghi thức kỹ năng cuối và biết không ai cần biến mất. | Chốt cảnh trước đấu trường là lựa chọn cùng bước vào, không phải đếm ngược ép buộc. |

| CC20 | Cánh cửa dành cho tất cả | MQ10-04 → EP01; các callback phụ đủ điều kiện | Giải cứu Rồng, dừng quyền khóa cưỡng ép, mở Cổng Bình Minh và trở về lễ hội. | Khép truyện trọn vẹn: Người Giữ Lối sửa biển chỉ đường, Tí Tách vẫn đồng hành, đêm xuống bình yên. |

### 13.3. Main là xương sống, side là chất liệu đời sống

Bản chuyển thể nên chọn hai chuỗi cảm xúc dài **THU** và **PET** làm tuyến phụ nổi bật. Các hành động buôn/rèn/bản đồ/canh đèn được lồng chọn lọc vào đoạn chuyển cảnh, ngoại truyện hoặc phần cuối tập; không cố kể cả 30 quest phụ trọn vẹn trong 20 chương chính.

Một sự kiện phụ dùng trong comic phải có vị trí thời gian xác định và tiền đề đã xảy ra, dù có thể chỉ thể hiện bằng một khung hồi tưởng. Không chuyển cảnh “tôi đã cứu người này” thành sự thật nếu tập trước chưa thiết lập được việc đó. Những liên kết game cần nhiều điều kiện kỹ thuật có thể được giản lược về cách kể, nhưng không đảo thứ tự giải cứu, mở kỹ năng hoặc nhận ấn.

Các truyện ngắn độc lập gợi ý: **Một ngày cô Bông không bán được gì nhưng cứu được cả chuyến xe**, **Lá thư Ốc Vít không dám mở**, **Tí Tách và chiếc đèn quá sáng**, **Bác Mộc làm chiếc khiên có cửa sổ**, **Gấu Rêu giữ chỗ trú cho người đã hiểu lầm mình**. Mỗi ngoại truyện phát triển một nhân vật hoặc quan hệ; không giấu lời giải cốt truyện chính bắt buộc ở truyện bán riêng.

### 13.4. Danh mục hình ảnh lặp lại

| Hình tượng | Đầu truyện | Cuối truyện |
|---|---|---|
| Bàn tay máy cầm chìa khóa | Nắm chặt, che lối đi | Mở ra, đặt biển hướng dẫn |
| Năm ô trống trên la bàn | Mất phương hướng | Năm kinh nghiệm bổ trợ nhau |
| Chiếc khiên | Chắn tất cả phía trước | Giữ an toàn cho một lối mở |
| Đốm sáng nhỏ | Bị xem là chưa đủ sáng | Đủ để người khác nhìn thấy bước tiếp theo |
| Cánh cửa | Quyền lực và nỗi sợ | Khả năng lựa chọn và trở về |
| Bóng đêm | Chưa biết, dễ lo lắng | Một phần bình thường có vẻ đẹp riêng |

Màu có thể hỗ trợ cảm xúc, nhưng hình/biểu tượng phải giúp hiểu ngay cả khi in đơn sắc. Đối thủ đáng chú ý nhờ hình dáng và hành động, không cần gore hoặc hù dọa bất ngờ. Hài hước đến từ cách các nhân vật giải quyết sự cố, không từ chế giễu một bạn đọc chậm hoặc sợ bóng tối.

### 13.5. Quy tắc giữ nhất quán giữa game và comic

Không cho một nhân vật bay, dịch chuyển hoặc phá mọi tường nếu game chưa có khả năng tương ứng. Có thể diễn tả combo môi trường đẹp hơn nhưng phải giữ nguyên điều kiện. Kỹ năng mốc chỉ xuất hiện sau nghi thức đúng vùng. Tí Tách trước cấp 10 chưa được trình bày như pet chiến đấu đã trang bị.

Ba nhân vật comic không đồng nghĩa gameplay cần ba người; cảnh cần nhiều tay phải có chốt, NPC hoặc công cụ thay thế trong bản solo. Chỉ số/cấp không cần được đọc thành lời thoại: sự trưởng thành được thể hiện bằng lựa chọn, hình thái đồ và cách phối hợp. Tất cả sự thật trọng yếu đều có trong game.

## 14. Mẫu dàn trang và lời thoại

### 14.1. Hai trang mở đầu của CC01 — Bức tường giữa đường về

Đây là mẫu kịch bản chữ, chưa phải trang tranh đã vẽ. Mục tiêu là một hành động rõ mỗi khung, thoại ngắn và có khoảng thở.

| Trang/khung | Hình ảnh và hành động | Lời thoại/âm thanh |
|---|---|---|
| 1.1 — khung ngang rộng | Đường làng lúc chạng vạng; An, Vy, Minh mang túi nhỏ trở về. Các cọc đèn lần lượt tắt. | Vy: “Mình vừa đi qua cây này mà?” |
| 1.2 | Một dải tường trượt ngang, chia con đường làm hai. Minh giữ chiếc mũ khỏi rơi. | “Rừừ… cạch!” |
| 1.3 | An đặt khiên trước nhóm, cố nhìn qua mép tường. | An: “Đứng sau mình!” |
| 1.4 | Vy nhìn xuống dấu bánh xe bị tường cắt ngang. Minh nhận ra một chiếc đèn đang nhấp nháy. | Minh: “Có ai trong chiếc đèn kìa.” |
| 2.1 | Tí Tách chui khỏi đèn, cố chỉ hướng nhưng xoay cả người. | Tí Tách: “Đường về… chắc ở phía này?” |
| 2.2 | Cả nhóm nhìn hai lối giống nhau. An hạ khiên xuống một chút. | Vy: “Cậu cũng đang lạc à?” |
| 2.3 | Tí Tách nhỏ lại vì ngại; Minh đưa tay tới, không nắm giữ. | Tí Tách: “Ừ. Nhưng mình đi cùng được không?” |
| 2.4 — khung ngang kết trang | Một cọc đèn hình lá còn sáng phía xa. Nhóm cùng hướng về đó, không ai chạy bỏ lại ai. | An: “Được. Mình tìm đường cùng nhau.” |

Các khung tiếp theo mới đưa quái đầu tiên và thao tác chiến đấu vào. Không nhồi cùng lúc vào hai trang mở đầu mọi thông tin về nghề, kỹ năng, 50 cấp và năm vùng.

### 14.2. Mẫu đối thoại phát triển chủ đề

**Giữa truyện — MQ06-03:**

> Ngài Khép Cổng: “Nếu các bạn không đi nữa, sẽ chẳng ai bị lạc.”  
> Người chơi/An: “Nhưng còn những người đang chờ ở phía bên kia?”  
> Tí Tách: “Một cánh cửa đóng không chỉ chặn nguy hiểm.”

**Trước trận cuối — MQ10-03:**

> Tí Tách: “Mình có phải tắt đi để rồng được sáng lại không?”  
> Bác Mộc: “Không. Ta đã nối thêm đường cho ánh sáng.”  
> Người chơi/Minh: “Lần này, không ai phải làm một mình.”

**Sau trận — MQ10-04/EP01:**

> Người Giữ Lối: “Ta đã làm nhiều người không về được nhà.”  
> Người chơi/Vy: “Vậy bắt đầu bằng con đường này nhé.”  
> Người Giữ Lối: “Ừ. Và lần này, cửa sẽ có tay mở từ cả hai phía.”

Không bắt người chơi chọn đúng một câu thoại để được phần thưởng tốt. Có thể cho chọn cách nói hoặc thứ tự hỏi, giữ cùng sự thật cốt truyện và cùng mức thưởng chính.

### 14.3. Mẫu thẻ nội dung dùng cho họa sĩ/biên kịch

```yaml
scene_id: SC_MQ06_04_AFTER_BOSS
source_quest: MQ06-04
comic_chapter: CC12
required_story_state: mushroom_guardian_freed
characters: [PLAYER_OR_TRIO, TI_TACH, BA_SAY, MUSHROOM_GUARDIAN]
location: CLEARING_UNDER_MUSHROOM
emotional_change: from_fear_to_trust
must_show:
  - giant_cap_opens_to_moonlight
  - residents_leave_by_choice
  - third_seal_appears_on_compass
must_not_show:
  - guardian_dies
  - player_receives_tier_II_or_III_early
  - all_fog_disappears_from_the_world
optional_callback:
  condition: SQ-PET-03.completed
  action: show_small_lantern_given_by_ti_tach
next_story_hook: gate_to_clockwork_city_responds_to_pulse
```

Định danh ở mẫu này là gợi ý cấu trúc, chưa phải mã tài nguyên đã được tạo trong engine. `PLAYER_OR_TRIO` phải được bộ chuyển thể thay đúng nhân vật cho game hoặc comic.

## 15. Cấu trúc dữ liệu triển khai

Các cấu trúc dưới đây là đặc tả để triển khai, chưa phải hệ thống đã chạy trong engine. Ưu tiên tách dữ liệu quest, trạng thái nhân vật và lời kể để cùng một sự kiện dùng được cho game lẫn comic.

### 15.1. Các trường cần có

| Nhóm | Trường quan trọng | Mục đích |
|---|---|---|
| Định danh | `quest_id`, `quest_type`, `chapter_id`, `region_id`, `chain_id` | Nhận ra nội dung và vị trí trong chiến dịch |
| Điều kiện | `min_level`, `prerequisite_quests`, `required_story_flags` | Không mở sai thứ tự hoặc tạo phụ thuộc vào RNG |
| Mục tiêu | `objectives`, `checkpoint_id`, `spawn_guarantees`, `failure_recovery` | Biết chính xác việc cần làm và cách tiếp tục |
| Phần thưởng | `fixed_xp`, `fixed_gold`, `reward_events`, `class_reward_variants` | Tách quà cố định với loot ngẫu nhiên |
| Mở hệ thống | `skill_unlock`, `recipe_unlocks`, `region_unlock`, `pet_unlock` | Không giấu mốc quan trọng trong loot |
| Lặp | `repeat_policy`, `instance_id`, `reward_claim_state` | Phân biệt truyện một lần và lượt boss/hợp đồng mới |
| Truyện | `story_phase_variants`, `dialogue_scene_ids`, `optional_callbacks` | Nhận nhiệm vụ muộn vẫn đúng thế giới |
| Comic | `comic_chapter_ids`, `must_show`, `must_not_show`, `chronology_index` | Theo dõi tính nhất quán khi chuyển thể |
| Trợ giúp | `vi_title`, `vi_objective`, `vi_hint_levels`, `voice_key` | Hướng dẫn dễ hiểu và xem lại được |

### 15.2. Ví dụ nhiệm vụ trước trùm cuối

```yaml
quest_id: MQ10-03
quest_type: MAIN
chapter_id: 10
region_id: 5
min_level: 48
prerequisite_quests: [MQ10-02]
repeat_policy: STORY_REWARD_ONCE
fixed_xp: 51130
expected_min_level_after: 50
requires_side_quest: false
requires_random_drop: false
requires_shop_purchase: false
requires_crafting: false
experience_delivery:
  mode: FIXED_CHECKPOINTS
  total: 51130
  must_finish_before: RITUAL_TIER_III_LEVEL_CHECK
  prevent_final_double_award: true
ritual:
  minimum_level: 50
  class_variant: CURRENT_CLASS
  reward: SKILL_PACKAGE_III
  required_final_boss_defeat: false
equipment_reward:
  required_item_level: 50
  rarity: GOLD
  package: CLASS_MAINLINE_BASELINE_50
inventory_rules:
  auto_pickup: true
  protect_from_auto_sell: true
story_result:
  open_final_arena: true
  fifth_lamp_restored: false
comic_chapter_ids: [CC19]
```

Số vàng của ví dụ lấy từ bảng nhiệm vụ tương ứng. Mã kỹ năng/gói đồ trong ví dụ là tên quy ước cần được ánh xạ tới tài nguyên thực. Không coi YAML này là một tệp cấu hình game có thể nạp ngay mà không xây dựng các định nghĩa liên quan.

### 15.3. Cờ mở vùng không được tự phụ thuộc vòng tròn

Với MQ02-04, điều kiện mở cửa ra là `gấu đã được giải cứu AND Trụ Rừng đã phục hồi`. Người chơi tương tác Lối Rễ Sáng, rồi hệ thống đồng thời đánh dấu MQ02-04 hoàn thành và mở vùng 2. **Không** yêu cầu `MQ02-04 đã hoàn thành` để dùng chính lối thoát bắt buộc hoàn thành MQ02-04.

Tương tự cho các vùng sau. Cờ boss đã được giải cứu là cờ lịch sử, không bị xóa khi tạo một trận ký ức mới. Kỹ năng, công thức và quyền mở vùng đã nhận không bị thu hồi khi chơi lại hoặc đổi seed.

### 15.4. Ghi nhận phần thưởng an toàn

Mỗi phần thưởng có khóa duy nhất theo nhân vật, quest/instance và checkpoint. Kiểm tra điều kiện rồi ghi EXP, vàng, vật phẩm và cờ mở khóa trong một giao dịch nhất quán. Gửi lại cùng yêu cầu chỉ trả kết quả đã ghi, không tạo thêm một gói đồ.

Nếu thưởng tại nhiều checkpoint, tổng các checkpoint đúng bằng `fixed_xp`. Khi trả quest cuối, chỉ trả phần chưa cấp. Vật phẩm chính đi thẳng vào ngăn bảo vệ trước khi áp dụng quy tắc tự bán. Không chờ hiệu ứng rơi đồ hoặc người chơi chạy qua vị trí vật phẩm để ghi quyền sở hữu.

Quà boss, quà main và thưởng lần đầu side canh đèn là ba sự kiện khác nhau được phép cùng có, nhưng mỗi sự kiện chỉ trả một lần cho đúng lượt. Không gộp chúng rồi vô tình trả lại quà main trong mọi lần farm boss.

### 15.5. Chuyển hồ sơ từ v1.1

Đây là thiết kế đề xuất nên có thể chưa có hồ sơ người chơi thật. Nếu đã có dữ liệu, không tự khóa lại vùng hoặc kỹ năng đã mở khi áp dụng yêu cầu cấp main mới. Cần ánh xạ cờ tiến trình cũ sang quest tương đương, giữ vật phẩm và chỉ cấp phần thưởng một lần còn thiếu theo chính sách di chuyển dữ liệu rõ ràng.

Không cộng nguyên 458.150 EXP mới vào mọi nhân vật đã đi hết nội dung cũ. Người đang ở cấp cao nhưng chưa có lịch sử truyện có thể chơi phần kể lại với điều kiện mở/nhận thưởng đã được ánh xạ, tránh cấp trùng pet, đồ duy nhất hoặc công thức.

## 16. Kiểm thử và tiêu chí nghiệm thu

### 16.1. Kiểm tra dữ liệu tĩnh

| Mã | Trường hợp | Kết quả cần đạt |
|---|---|---|
| DATA-01 | Đếm và kiểm tra ID | 40 MQ, 30 SQ; không trùng ID |
| DATA-02 | Duyệt tiền đề | Mọi tham chiếu tồn tại, đồ thị không có chu trình |
| DATA-03 | Duyệt main | Không MQ nào phụ thuộc SQ hoặc hợp đồng ngẫu nhiên |
| XP-01 | Chỉ cộng EXP main, không tính quái/side | Đủ cấp trước mọi MQ kế tiếp; tổng tới 50 là 458.150 |
| XP-02 | Đối chiếu từng chương | Tổng bốn quest đúng ngân sách chương |
| XP-03 | Trước MQ10-04 | Đã đủ EXP cấp 50 từ MQ10-03 trở về trước |
| XP-04 | Người vượt cấp nhờ side | Nhận đúng thưởng cố định trước trần; không bị giảm lén |
| MAP-01 | Điều kiện mở vùng | Boss + Trụ + thao tác lối thoát; không vòng tròn với quest hoàn thành |
| GEAR-01 | Nhận quà mốc | Đồ đúng nghề/cấp/rarity, không vượt cấp 50, không tự thay/xóa đồ cũ |
| SKILL-01 | Mốc 20/40/50 | Cấp EXP trước kiểm tra nghi thức, tối đa ba kỹ năng chủ động |
| SIDE-01 | Làm main mà bỏ toàn bộ side | Hoàn thành truyện và có bộ khung đồ đủ thiết kế |
| SIDE-02 | Làm side sau kết thúc | NPC và lời thoại đúng giai đoạn; không mất quyền nhận thưởng |
| COMIC-01 | So cốt truyện game/comic | Không dùng kỹ năng, ấn hoặc sự thật trước đúng mốc |

### 16.2. Kiểm thử chức năng trong game còn phải thực hiện

| Mã | Tình huống | Kết quả mong đợi |
|---|---|---|
| RUN-01 | Chơi toàn tuyến với mỗi nghề | Giải được mọi phòng, không cần đồng đội hoặc đồ RNG |
| RUN-02 | Bị hạ giữa mục tiêu hoặc thoát game | Giữ thưởng đã ghi, tiếp tục ở checkpoint hợp lệ |
| RUN-03 | Tường đổi khi đang hộ tống | NPC và đường đi không bị khóa vĩnh viễn |
| RUN-04 | Tải lại sau EXP nhưng trước quà mốc | Không trả lại EXP; quà còn thiếu được phục hồi đúng |
| RUN-05 | Bật tự bán tối đa rồi nhận quà quest | Giữ quà chính, sách, công thức, nguyên liệu và pet |
| RUN-06 | Người không có tiền hoặc lõi hiếm | Vẫn tiếp tục main, nhận kỹ năng và xem kết thúc |
| RUN-07 | Làm đủ side rồi mới làm main | Cảnh phản hồi đúng, không bỏ mất EXP hoặc gây kẹt |
| RUN-08 | Đánh boss ký ức liên tiếp ở lượt hợp lệ | Nhận vật liệu chuẩn; không hồi sinh mâu thuẫn hoặc cấp lại quà main |
| RUN-09 | Bấm nhận/craft/mua lặp khi mất kết nối | Mỗi giao dịch đúng một kết quả |
| RUN-10 | Chơi với trợ giúp đọc/tìm đường | Không mất phần thưởng cốt truyện hoặc công thức |

Kiểm tra số học không chứng minh boss đủ dễ, đồ đủ mạnh, giá đủ hợp lý hoặc nội dung thú vị. Những điểm đó cần chơi thử trong bản game thật. Chỉ số cần theo dõi gồm số lần dừng vì không hiểu mục tiêu, cấp thực tế ở mỗi boss, số lần cần gợi ý, đồ đã dùng, thời gian đoạn lặp và số nhiệm vụ để đạt món ghim/công thức. Không chỉ tối ưu tổng thời gian chơi.

## 17. Phạm vi ưu tiên và ghi chú phiên bản

Bản chơi thử nên dựng trọn **hai chương Rừng Đom Đóm**, tám main quest, chặng đầu của hai hoặc ba chuỗi phụ và bốn chương comic dưới dạng storyboard chữ. Đây là một lát cắt có mở đầu, hiểu lầm, trận boss, xưởng, pet và lối sang vùng kế tiếp; phù hợp để kiểm chứng cả gameplay lẫn khả năng kể chuyện trước khi làm đầy 50 cấp.

Sau khi vòng lặp này ổn định, mở Mỏ Pha Lê để kiểm tra liên kết liên vùng và gói kỹ năng cấp 20. Không cần tạo đủ mọi biến thể ngẫu nhiên trước khi biết người chơi có hiểu vì sao cần đi tới vùng tiếp theo.

### Ghi chú 1.2 — 17/10/2026

Tạo cốt truyện xuyên năm vùng; chia 10 chương theo mốc cấp; đặt điều kiện và EXP cho 40 main quest; bảo đảm gói kỹ năng 50 trước trùm cuối; định nghĩa phần thưởng trang bị theo mốc; thiết kế 6 chuỗi/30 side quest và liên kết phản hồi; gắn 15 loại nhiệm vụ ngẫu nhiên vào thế giới; thêm trạng thái sau giải cứu, kết thúc và chơi lại; tạo đề cương 20 chương comic, mẫu dàn trang và dữ liệu giữ nhất quán.

**Nguyên tắc kết:** Main cho người chơi lý do để đi tiếp và sức mạnh cần thiết. Side cho họ lý do để quan tâm đến nơi mình đã đi qua. Comic kể lại những lựa chọn và mối quan hệ ấy, không chỉ tóm tắt những trận đánh.
