Phiên bản: v1.19 · 2027-01-02

# 1.0.2 · Chế độ «Giữ Cổng» (map riêng kiểu thủ thành) · User Story + AC Dev-Ready

Thẻ K-260101-29 · (BA) Celine (BA-1) · mục #55b (`PLAN-100-103.md` v1.00), đi sau #55a. Bản v1.01 (K-260101-37) theo PD-873..882; v1.02 (K-260101-47) theo PD-884, 891; v1.03 (K-260101-61) theo PD-895, 902 và trỏ số sang `Docs/balance/BALANCE-101-102.md` v1.01; v1.05 (K-260101-76) theo PD-924..930; v1.06 (K-260101-85) theo PD-931..940; v1.09 (K-260101-200, Kane) chốt luật cho thẻ lõi C3..C5. Trạng thái: chờ Mia nghiệm thu. Chỉ tài liệu, chưa sửa mã, chưa chạy test.

**Story:** là bé, con muốn cùng bạn giữ cổng sáng qua từng đợt quái trên một map riêng, chọn được ngay lúc tạo phòng bằng hình, để chơi cùng theo cách mới.

## 0. Nguồn, phạm vi, luật

**Lời Harry (gốc):** «Có thêm phần chống cửa giống như Tower Defense nữa, là một custom map để chơi. Và trong tạo phòng sẽ luôn có lựa chọn các chế độ, các kiểu map để chơi cùng kèm giải thích và hình ảnh minh họa cho map để chơi như thế nào.»

| Mã gốc | Nội dung |
|---|---|
| H1 | «phần chống cửa giống như Tower Defense» |
| H2 | «một custom map để chơi» |
| H3 | «trong tạo phòng sẽ luôn có lựa chọn các chế độ, các kiểu map để chơi cùng» |
| H4 | «kèm giải thích và hình ảnh minh họa cho map để chơi như thế nào» |
| PD-631 | Map riêng, tách khỏi Giữ Đèn, chung động cơ đợt quái; một mình và tổ đều chơi; không PvP; thua thử lại không mất đồ; chỉ mượn thể loại |
| PD-631 §2 | Mô tả kèm PD-630..633: `FUN-IDEAS-POST10.md` v1.04 mục 2 (chỗ đứng theo vai, 3–4 đợt, boss nhỏ, thanh sáng, thưởng cố định + hình trang trí) |
| PD-632 | Màn tạo phòng luôn có danh sách chế độ: ảnh + icon + chữ ngắn, nút ≥ 44 px, không cuộn dọc |
| Khác | PD-419, 476, 521, 884, 891, 529, 613, 615, 616, 629, 638, 703, 733, 869 (`PO-DECISIONS.md`) |

Nguồn đọc 01/01 (`origin/docs/us-093` @ `21b611c8`): `FUN-IDEAS-POST10.md` v1.04, `EST-POST10.md` mục 2, 3, `Docs/tech/EST-098-103.md` (#55a Dev 3, #55b Dev 10), `PLAN-100-103.md` v1.00, `PLAN-GAP-10.md`. Mã đối chiếu (chỉ đọc): `origin/rc/0.9.9`. `SPRINT-098.md` mục 7 chỉ dùng cho nút mờ kèm 🔒.

**Trong phạm vi:** map Giữ Cổng, ván từ lúc chọn chế độ tới màn kết quả, thẻ Giữ Cổng trong danh sách chế độ.
**Ngoài phạm vi:** US của màn chọn chế độ (#55a, chỉ nêu điểm nối ở mục 7), Giữ Đèn (#21), chế độ khác, 8 chiêu học chéo, đặt tháp hay mua lính (không có trong lời Harry và PD).

**Luật cứng:** icon trước, chữ ngắn; nút ≥ 44 px; không cuộn dọc ở 667×375 và 932×430; tôn trọng `--sa-*` và giảm chuyển động; không chat chữ, không dữ liệu cá nhân, không hộp quà may rủi, không ép nạp, không streak, không đếm ngược giành thưởng, không PvP; phong cách anh hùng ngầu, không máu, không trái tim; không chép tên, số, hình của game khác; n = 1 ở chế độ cũ giống từng bit.

**Số chơi:** 1, 2, 3 bé. Một ván Giữ Cổng tối đa 3 bé kể cả khi trần phòng của 1.0.1 đã là 4–6 (PD-884: mở 4–6 bé không gồm Giữ Cổng; PD-521). Số cân bằng nằm ở `Docs/balance/BALANCE-101-102.md` v1.01 phần 2 (gọi tắt **BALANCE**): **đề xuất, chưa đo**. Q-1..Q-19 đã được Mia chốt TẠM (PD-873..882, 891, mục 10); **[CHỜ H-63]** đánh dấu chỗ sẽ đổi khi Harry trả lời câu «chơi không có mạng».

## 1. Từ dùng

| Từ | Nghĩa |
|---|---|
| Cổng | Vật bé phải giữ, có máu, hiện bằng thanh sáng. Không phải cổng sinh quái và không phải cổng của nhiệm vụ «Bảo vệ cổng làng» (PD-448 giữ nguyên, nhiệm vụ đó vẫn không có máu cổng) |
| Đợt | Một lượt quái. Ván có 3–4 đợt, sau đó boss nhỏ; số đợt và quái từng đợt: BALANCE mục 2.2 (chưa đo) |
| Đường quái đi | Lối cố định vẽ sẵn trên map, từ cửa vào tới cổng |
| Chuẩn bị | Quãng trước mỗi đợt: chưa có quái, bé chọn chỗ đứng |
| Ô vai | 3 chỗ đứng quanh cổng: 🛡 chặn, ⚔️ bắn, ➕ (dấu cộng xanh lá) giúp |
| Đội trưởng | Chủ phòng 👑 |
| Chơi một mình | Ván chỉ còn một ghế. Bạn vắng chưa quá 150 giây vẫn giữ ghế nên chưa phải một mình (PD-938) |
| Cờ Giữ Cổng | Cờ app riêng của chế độ; tên do Ben đặt |

## 2. Kịch bản chơi

### 2.1 Một bé
| # | Bé làm | Bé thấy / nghe |
|---|---|---|
| 1 | Ở Làng mở «Chơi cùng», bấm tạo phòng | Lưới thẻ chế độ, mỗi thẻ một ảnh (H3, H4) |
| 2 | Chạm thẻ 🏰 | Thẻ sáng, đọc lời giải thích V1 |
| 3 | Chọn 🔓, tạo phòng, bấm 🚀 khi chỉ có một mình (PD-873; cần mạng, [CHỜ H-63]) | Đếm 3-2-1, vào map: cổng ở một đầu, đường quái đi, 3 ô vai |
| 4 | Đi vào một ô vai hoặc chạm ▶ | Đợt 1 tới, đọc V3 |
| 5 | Đánh quái trên đường tới cổng | Quái chạm cổng thì thanh sáng tụt |
| 6 | Bé bị hạ (PD-875) | 💤, sau đó đứng dậy cạnh cổng; ván không đặt lại |
| 7 | Hết đợt | Quãng chuẩn bị, hiện icon quái đợt sau |
| 8 | Sau đợt cuối, hạ boss nhỏ | Màn thắng: thưởng cố định, hình trang trí |
| 8b | Hoặc cổng hết máu | «Cổng tối», 🔁 Thử lại / 🏠 Về làng |

### 2.2 Hai bé
Bé A tạo phòng (đội trưởng), bé B vào phòng như mọi ván chơi chung. B thấy thẻ chế độ A đã chọn, không tự đổi được. A bấm 🚀. Hai bé chọn ô vai (được trùng, không ép, PD-876). Bạn bị hạ thì bé kia đỡ dậy như luật đội sẵn có. Cả hai cùng ngã mà cổng còn sáng thì ván vẫn tiếp (PD-875). Thắng hoặc thua chung; mỗi bé nhận thưởng của mình.

### 2.3 Ba bé
Như 2.2 với ba bé. Số quái và máu boss nhỏ theo cỡ đội (BALANCE mục 2.2, 2.3; chưa đo). Mỗi bé một ô vai là cách gợi ý bằng ba icon, không bắt buộc.

### 2.4 Bốn tới sáu bé
Không mở ở bản này (PD-884). Không viết AC chơi 4–6; chỉ có AC chặn (102-2-8).

## 3. User Story và AC

### US-102-1 · Chọn «Giữ Cổng» bằng hình

**Là** bé chưa biết đọc, **con muốn** thấy hình và nghe lời kể của chế độ, **để** biết chơi thế nào trước khi vào.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-1-1 | H3 · PD-632 | Cờ Giữ Cổng và danh sách chế độ (#55a) bật, mạng được | Mở tạo phòng ở 667×375 và 932×430 | Có thẻ 🏰 «Giữ Cổng» trong danh sách, cùng các chế độ đã ra mắt; thẻ ≥ 44 × 44 px, không cuộn dọc | e2e + ảnh |
| AC-102-1-2 | H4 · PD-632 | Như trên | Nhìn thẻ | Thẻ có ảnh minh hoạ thấy được cổng, quái đi theo đường và bé đứng giữ; icon 🏰 đứng trước chữ «Giữ Cổng» | soát ảnh (Dom) + e2e |
| AC-102-1-3 | H4 · PD-632 | Như trên | Chạm thẻ | Thẻ được chọn (viền sáng), đọc câu V1, hiện 3 hình nhỏ cách chơi theo thứ tự: chọn chỗ đứng, đánh quái trên đường, cổng còn sáng là thắng | e2e |
| AC-102-1-4 | H3 · PD-632 | Đội trưởng đã tạo phòng | Đổi chế độ trong phòng trước khi bấm 🚀 | Đổi được giữa Giữ Cổng và chế độ khác; khách thấy đúng thẻ đội trưởng đang chọn và không tự đổi được | e2e hai máy |
| AC-102-1-5 | H2 · PD-631 | Đội trưởng chọn Giữ Cổng | Khách vào phòng, đội trưởng bấm 🚀 | Mọi bé trong nhóm vào cùng một map Giữ Cổng, không vào mê cung theo bản đồ vùng đang chọn trước đó | e2e hai máy |
| AC-102-1-6 | H3 · PD-869 | Có ghế dùng máy không chơi được Giữ Cổng (bản cũ hoặc cờ tắt) | Đội trưởng chọn Giữ Cổng | Nút «Bắt đầu» mờ kèm 🔒, không đếm 3-2-1; chạm thì rung (tắt khi giảm chuyển động) và đọc V9; dòng của bé đó hiện 🔒🔄; đổi sang chế độ khác thì nút sáng lại | e2e hai bản |
| AC-102-1-7 | **Từ 1.0.3: thay bởi US-103-PHAN-KHOA L1 (PD-1146)** · PD-631 | Cờ Giữ Cổng tắt | Mở tạo phòng và chơi các chế độ khác | Không có thẻ 🏰, không có chữ «sắp có»; ván cũ chạy như trước | e2e + golden |

### US-102-2 · Vào ván: 1, 2, 3 bé

**Là** bé, **con muốn** chơi một mình cũng được mà rủ bạn cũng được, **để** lúc nào cũng giữ cổng được.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-2-1 | H2 · PD-631 · PD-873 · PD-938 | Đội trưởng một mình trong phòng, thẻ Giữ Cổng, máy có mạng | Bấm 🚀 | Bắt đầu được thật (vào tới ván, không chỉ nút sáng) và ván tính là chơi một mình (ván chỉ một ghế); ở chế độ khác nút 🚀 một mình vẫn mờ như cũ. **[CHỜ H-63 · chỗ sẽ đổi]** 1.0.2 cần mạng: không có mạng thì không có thẻ 🏰, mê cung thường vẫn chơi được, không có lối vào nào khác | e2e |
| AC-102-2-2 | H2 · PD-631 | Phòng 2 bé, rồi 3 bé | Đội trưởng bấm 🚀 | Đếm 3-2-1, cả nhóm vào; mọi máy thấy cùng cổng, cùng máu cổng, cùng số đợt | e2e 2 và 3 máy |
| AC-102-2-3 | H1 · PD-631 §2 | Vừa vào ván | Nhìn màn hình ở 667×375 và 932×430 | Thấy thanh sáng cổng đầy, dãy chấm số đợt, icon quái đợt 1, nút ▶; không cuộn dọc, nút ≥ 44 px, trong vùng `--sa-*` | e2e + ảnh |
| AC-102-2-4 | PD-631 §2 · PD-874 | Đội 1, 2, 3 bé | Đợt quái được sinh | Số quái, máu, sát thương theo bảng cỡ đội ở BALANCE mục 2.2, 2.3 (đề xuất, chưa đo); một bé ít quái hơn ba bé; một mình không có cổng phụ hay vật tự đánh nào | vitest + bảng số |
| AC-102-2-5 | PD-631 §2 · PD-629 | Mục tiêu cân bằng | Tỉ lệ thắng, thời gian một ván, máu cổng còn và số lần ngã đạt ngưỡng của BALANCE mục 2.9 (PD-1029, 1030; số [TẠM]); chưa đo thì ca này TBD, không ghi Đạt | Ngưỡng đạt: BALANCE mục 2.9 (PD-1036, 1039, 1040); mục 2.4, 2.6 chỉ dùng cho phần 2.9 không thay; chưa đo thì ca này TBD, không ghi Đạt | probe + báo cáo |
| AC-102-2-6 | H2 · PD-631 · PD-936 | Bé có nghề, đồ, chiêu, cây, pet bất kỳ mà phòng hợp lệ | Vào ván | Dùng đúng nghề, đồ, chiêu, cây, pet như ván thường; không có bộ đồ hay sức mạnh riêng của chế độ. Cách đòn quái và boss nhỏ trừ máu bé: AC-102-2-10, 2-11 | vitest |
| AC-102-2-7 | H2 · PD-631 · PD-877 | Cổng và quái đợt | Đếm nhiệm vụ cốt truyện, hợp đồng, nhiệm vụ đội sau ván | Không nhiệm vụ cốt truyện, hợp đồng hay nhiệm vụ đội nào tiến bước vì ván Giữ Cổng | vitest |
| AC-102-2-8 | PD-521 · PD-884 · PD-895 | Phòng có 4–6 bé (trần phòng 4, 5 hoặc 6) | Đội trưởng chọn Giữ Cổng và bấm 🚀 | Không có ván nào quá 3 bé; cách chia theo luật tổ sẵn có (PD-538, PD-541: xoay vòng, vẫn áp dù trần phòng trên 3), không thêm màn mới. Bé ở lại chờ thấy ⏳, nghe V10 một lần lúc ở lại và khi chạm ⏳ (khớp AC-102A-4-5) | e2e 4 và 6 bé + vitest đọc V10 |
| AC-102-2-9 | PD-882 | Chế độ một mức, mở sẵn; bé hoặc đội ở cấp thấp, cấp cao, và đội lệch cấp | Vào ván | Máu và sát thương quái, boss nhỏ tính theo cấp bé để cấp nào cũng thắng được mà không quá dễ; không có nút chọn mức, không phải mở khoá. Cách tính theo cấp (kể cả đội lệch cấp) và số: BALANCE mục 2.3 (đề xuất, chưa đo) | vitest + probe theo cấp |
| AC-102-2-10 | PD-936 · PD-874 · PD-631 | Bé đứng, hết nhịp bất tử, không có chiêu khiên hay khiên hút đang bật; máu tối đa M; quái đợt hoặc boss nhỏ đánh trúng | Tính máu mất | Mất = làm tròn(M × p × k × n), ít nhất 1. p = `hitPermille` ÷ 1000 theo loại quái (thường và bắn xa, giáp, boss nhỏ); số chỉ ghi ở BALANCE mục 2.3 và `hold.json`, ca đọc số ở đó (PD-1032). k = 0,5 khi bé đang đeo khiên, không đang đánh, đòn tới trong cung 120° trước mặt (mọi nghề đeo khiên, như mê cung thường); ngoài ra k = 1. n = 0,5 với nghề Hộ vệ (bản sắc nghề, như mê cung thường), nghề khác n = 1. Chỉ số Phòng thủ (đồ, cấp, chiêu tăng Phòng thủ) **không** vào công thức. Đòn dưới chân: khiên đeo không đỡ (PD-401). Số ví dụ: bảng dưới (**chưa đo**) | vitest: đủ 12 ô bảng ví dụ; Phòng thủ 0 và 500 mất như nhau |
| AC-102-2-11 | PD-936 · PD-631 | Bé đang bật thứ mình bấm: chiêu khiên (Khiên Sao, Giáp Đá, Khiên Neo…) hoặc Khiên bong bóng; hoặc khiên định kỳ của bộ đồ 6 món đang bật [TẠM, Q-200-1] | Quái đợt hoặc boss nhỏ đánh trúng | Chạy y như mê cung thường: chiêu khiên chặn trọn đòn trong cung của chiêu (mất 0); khiên hút (bong bóng 30 % M, bộ đồ 10 % M) trừ vào khiên trước, phần dư mới trừ máu. Không thêm luật riêng cho chế độ | vitest: Khiên Sao trước mặt mất 0; Pháp Sư M = 256 có bong bóng (77): đòn 9 thứ 1..8 mất 0 máu, đòn thứ 9 mất 4 |
| AC-102-2-12 | PD-882 · PD-874 | Một quái hoặc boss nhỏ sắp ra; các bé đang nối (bé đang ngã vẫn tính) | Đặt máu tối đa cho nó | Máu = làm tròn(S × D), ít nhất 1. S = `hpSeconds` theo loại quái, boss nhỏ theo số bé chưa rời hẳn; số chỉ ghi ở BALANCE mục 2.3 và `hold.json` (PD-1032). D = trung bình các bé của «sát thương đánh thường mỗi giây sau giáp của loại quái đó»: vũ khí đang cầm, đủ đồ, cây, bản sắc nghề, chí mạng tính trung bình, một mục tiêu đứng yên; không tính chiêu, pet, thú, cỗ máy, vật phẩm, buff tạm. Giáp quái theo cấp màn (cấp bé thấp nhất lúc bấm 🚀 hoặc 🔁 sau thắng (PD-1063), kẹp trong dải vùng). Máu chốt lúc con đó ra, không đổi sau. Cả đội đang vắng thì sim đang dừng, không sinh quái | vitest: từng vũ khí, D tính lệch ≤ 10 % so với đánh bia 20 s; đội lệch cấp |
| AC-102-2-13 | PD-882 · PD-631 | Quái đợt hoặc boss nhỏ trong ván, kể cả sau khi đổi chủ phòng | Nó ra bất kỳ đòn nào | Mỗi lần trúng dùng p của loại nó (AC-102-2-10); không nhân thêm hệ số đòn nặng, tinh anh hay cỡ đội của mê cung; đòn nhiều viên thì mỗi viên trúng là một lần, nhịp bất tử sau khi trúng như mê cung thường; phần riêng sẵn có của kiểu đòn (ví dụ đạn phản × 0,3) giữ nguyên. Khiên đeo đỡ đúng k = 0,5 với mọi loại quái | vitest 5 vùng × 3 loại + boss; đổi chủ rồi đo lại |
| AC-102-2-14 | PD-869 · PD-882 · PD-1064 | Bảng thắng; có bạn đang chờ ⏳ ở sảnh vì máy không chơi được Giữ Cổng (bản cũ hoặc cờ tắt) | Đội trưởng bấm 🔁 | 🔁 đi cùng luật vào ván với 🚀: chỉ bé chơi được trò vào ván (tối đa 3, đông hơn thì xoay vòng); bạn thiếu trò ở lại ⏳: không vào ván, không đứng trong đội, không tính vào cỡ đội; 0 lỗi console ở mọi máy. Bạn chưa mở vùng hoặc chưa đủ cấp mê cung thường vẫn vào: 🔁 không mờ vì lý do đó. Máy đội trưởng đang nối lại thì bấm chưa vào, không mở ván riêng | vitest + e2e: một máy thiếu cờ, một máy 1.0.0; bé cấp thấp chưa mở vùng |
| AC-102-2-15 | PD-873 · PD-1064 | Một bé một mình trong phòng vừa thắng, còn mạng | Bấm 🔁 | Ván mới chạy trong phòng: phòng và mã phòng còn nguyên, bạn gõ mã vẫn vào giữa ván được; bạn đang vắng còn hạn thì vẫn giữ chỗ | e2e: 🔁 rồi máy thứ hai gõ mã |
| AC-102-2-16 | PD-937 · PD-1059 · PD-1063 | Bảng thắng | Đội trưởng bấm 🔁 | 🔁 sau thắng là **ván mới**: hạt giống mới; vùng quái và cấp màn chọn lại theo bé cấp thấp nhất trong nhóm vào ván lúc đó (BALANCE mục 2.3); thưởng ván mới tính riêng, mỗi bé một lần. Khác 🔁 Thử lại ở màn thua (giữ loại quái) | vitest: đổi thành phần đội giữa hai ván |
| AC-102-2-17 | PD-1065 | Bảng thắng mà máy không còn phòng (đã đóng, hoặc thôi giữ) | Bé bấm 🔁 hoặc 🏠 | Đội trưởng lúc thắng: 🔁 mở lại đúng map vừa chơi cho một mình, thắng vẫn nhận thưởng. Khách: 🔁 mờ ⏳. Mọi bé: 🏠 về Làng được. **[CHỜ H-63]** cho ca không có mạng | e2e: đóng máy chủ chuyển tiếp ở bảng thắng |

**Ví dụ số cho AC-102-2-10** (tính ở p của BALANCE v1.04; p đổi thì BALANCE thắng, bảng này chỉ là ví dụ; cấp 20, chưa mặc đồ cộng máu; M tính từ `classes.json`; máu mất mỗi lần trúng; **chưa đo**). «Có khiên» = đeo khiên và đòn tới từ phía trước lúc không đang đánh. Hộ Vệ cầm kiếm, Xạ Thủ cầm súng ánh sáng, Pháp Sư cầm gậy phép mới đeo được khiên (vũ khí hai tay khoá ô khiên).

| Nghề · M | Quái thường / bắn xa 3,5 %: không khiên / có khiên | Quái giáp 5 %: không / có | Boss nhỏ 6 %: không / có |
|---|---|---|---|
| Hộ Vệ · 386 | 7 / 3 | 10 / 5 | 12 / 6 |
| Xạ Thủ · 285 | 10 / 5 | 14 / 7 | 17 / 9 |
| Pháp Sư · 256 | 9 / 4 | 13 / 6 | 15 / 8 |

### US-102-3 · Cổng có máu

**Là** bé, **con muốn** nhìn thanh sáng là biết cổng còn khoẻ không, **để** chạy về kịp.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-3-1 | H1 · PD-631 §2 | Ván bắt đầu | Quái chưa tới cổng | Cổng đầy máu; thanh sáng luôn hiện trên HUD kể cả khi cổng ngoài màn hình; không cần đọc số | e2e + ảnh |
| AC-102-3-2 | H1 · PD-631 §2 · PD-874 · PD-925 | Quái đợt hoặc boss nhỏ tới sát cổng | Quái đánh cổng | Máu cổng giảm theo sát thương của quái đó (AC-102-3-9, **chưa đo**), thanh tụt; quái đứng đánh tiếp cho tới khi bị hạ hoặc rẽ sang bé (AC-102-4-13). Tối đa **6 quái** đánh cổng cùng lúc, quái bắn xa tính chung; con đến sau chờ ngoài và vào thế khi có con bị hạ | vitest sim: ≤ 6 con gồm cả bắn xa; hạ một con thì con chờ vào |
| AC-102-3-3 | PD-631 §2 | Máu cổng cao, vừa, thấp | Nhìn cổng và thanh | Cổng có 3 hình: sáng, mờ, tối; ngưỡng đổi hình: BALANCE mục 2.1 (đề xuất, chưa đo); phân biệt được khi không nhìn màu (hình khác nhau) | ảnh (Dom) |
| AC-102-3-4 | PD-631 §2 · PD-874 | Cổng còn máu giữa hai đợt | Đợt mới bắt đầu | Máu cổng giữ nguyên, không tự đầy | vitest sim |
| AC-102-3-5 | PD-631 | Bé đánh, ném chiêu vào cổng; thú và pet đứng cạnh cổng | Đòn chạm cổng | Đòn của bé, thú, pet không làm cổng mất máu (không PvP, không tự phá) | vitest sim |
| AC-102-3-6 | PD-631 · PD-419 | Cổng đang bị đánh | Thanh tụt | Thanh và cổng báo bị đánh, chớp ≤ 3 lần mỗi giây; giảm chuyển động: không rung, không chớp, chỉ đổi hình; đọc V5 tối đa một lần mỗi mức (mờ, tối) | e2e |
| AC-102-3-7 | PD-925 · PD-631 | 6 chỗ đánh là 6 ô sát cổng, đánh số 1..6: (17,6), (17,7), (17,8), (17,9), (18,5), (18,10) | Một quái còn cách ≤ 3 ô đường tới cổng và còn chỗ trống | Nó giữ chỗ trống gần nó nhất (bằng nhau: số nhỏ hơn; hai con cùng nhịp: con ra trước chọn trước) và đi tới đó. Một chỗ chỉ một con. Quái cận chiến, giáp, boss đứng ngay ô đó; quái bắn xa giữ chỗ nhưng đứng lùi 2 ô: (15,6), (15,7), (15,8), (15,9), (18,3), (18,12), bắn hình đạn vào cổng (đạn chỉ là hình, khiên không chặn) | vitest: 4 đánh gần + 3 bắn xa → đúng 6 con giữ chỗ, không hai con một chỗ |
| AC-102-3-8 | PD-925 · PD-930 | Cả 6 chỗ đã có con giữ | Một quái khác còn cách ≤ 4 ô đường tới cổng | Nó dừng lại tại đó, quay mặt về cổng, không trừ máu cổng, không tính là kẹt; vẫn rẽ sang bé theo AC-102-4-11. Có chỗ trống thì con đang chờ gần cổng nhất (bằng nhau: ra trước) nhận ngay | vitest: 16 con không ai giữ → 6 đánh, 10 chờ; hạ 1 con đang đánh → 1 con chờ vào |
| AC-102-3-9 | PD-874 · PD-925 | Quái đã tới đúng chỗ đứng của nó | Nó đứng đánh cổng | Lần trừ đầu sau 2000 ms (boss 3000 ms), rồi cứ mỗi 2000 ms: thường, bắn xa 1 điểm; giáp 2 điểm; boss mỗi 3000 ms 6 điểm (cổng 100 điểm; **chưa đo**). Đang choáng, đóng băng, trói thì đồng hồ đứng lại. Rời chỗ để đánh bé rồi quay lại thì đếm lại từ đầu | vitest: 1 con thường 10 s trừ đúng 5; boss 9 s trừ đúng 18 |

### US-102-4 · Chuẩn bị, đợt quái, đường quái đi

**Là** bé, **con muốn** biết quái sắp tới từ đâu và được chọn chỗ đứng, **để** kịp chuẩn bị.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-4-1 | PD-631 §2 | Trước mỗi đợt, kể cả boss nhỏ | Quãng chuẩn bị | Không có quái đang tới; hiện icon quái của đợt sắp tới, 3 ô vai và nút ▶; không có đồng hồ đếm ngược; đọc V2 ở lần chuẩn bị đầu | e2e |
| AC-102-4-2 | PD-631 §2 · PD-876 · PD-891 · PD-929 · PD-940 | Chuẩn bị | Mọi bé đang nối đã **được tính** là chọn chỗ (bước vào một ô vai trong quãng này rồi dừng một nhịp ngắn; độ dài: BALANCE mục 2.2 (đề xuất, chưa đo)), hoặc đội trưởng chạm ▶ | Đợt bắt đầu; đọc V3 (V4 với boss nhỏ); không đếm ngược. Đi ngang qua ô không tính. Bé còn nằm lúc chuẩn bị vẫn dậy theo giờ; chưa dậy thì chưa được tính, ▶ của đội trưởng vẫn dùng được. Bé đứng sẵn trong ô từ đợt trước không được tính: phải bước ra, vào lại và dừng một nhịp. ▶ của đội trưởng luôn dùng được, kể cả khi chưa bé nào được tính (chơi một mình thì bé là đội trưởng). Khách chạm ▶ thì chỉ đọc V8, đợt chưa bắt đầu. Bé ngã trong ô vai, được đỡ dậy hoặc tự dậy rồi đứng yên: chưa được tính, ô không sáng; phải bước ra, vào lại và dừng một nhịp | vitest + e2e |
| AC-102-4-3 | PD-631 §2 · PD-876 · PD-891 · PD-915 | Chuẩn bị | Bé được tính ở ô 🛡, ⚔️ hoặc ➕ (dấu cộng xanh lá), chưa được tính, hoặc không đứng ô nào | Chỉ khi đã được tính thì ô mới sáng và hiện chân dung bé (đứng sẵn từ đợt trước hay chưa đủ nhịp: ô không sáng, không chân dung); không cộng chỉ số, không khoá chiêu, không ép mỗi bé một ô; nhiều bé một ô được; đợt tới thì bé đi lại tự do | vitest + e2e |
| AC-102-4-4 | H1 · PD-631 §2 | Đợt bắt đầu | Quái xuất hiện | Quái vào từ cửa của đường, đi theo đường tới cổng, không xuyên tường; đường thấy được trên map trước khi quái ra | vitest sim + ảnh |
| AC-102-4-5 | H1 · PD-631 §2 · PD-932 | Quái đang đi, chờ hoặc đánh cổng | Bé đứng xa / bé tới gần hoặc đánh nó | Bé xa và không đánh: quái làm tiếp việc của nó. Bé gần hoặc đánh: quái đánh bé; bé đi khỏi hoặc ngã thì quái quay lại đường. Số và chi tiết: AC-102-4-11 (rẽ), 4-12 (quay về), 4-13 (đang ở cổng). **Trừ quái phá cổng** (AC-102-4-18) | vitest sim: bắn quái bắn xa từ xa thì nó đánh trả; chạy khỏi thì nó đi tiếp tới cổng |
| AC-102-4-6 | PD-631 §2 · PD-733 | Đợt đang chạy | Quái cuối của đợt bị hạ | Đợt kế không ra trước khi đợt hiện tại hạ hết; sang quãng chuẩn bị; dãy chấm đợt sáng thêm một | vitest sim |
| AC-102-4-7 | PD-631 §2 · PD-878 | Đợt cuối đã hạ hết | Hết quãng chuẩn bị | Boss nhỏ là một tinh anh to dựng từ hình và đòn có sẵn (không thêm hình trùm mới), ra từ đường quái đi; máu, sát thương: BALANCE mục 2.1, 2.3 (đề xuất, chưa đo) | vitest sim |
| AC-102-4-8 | PD-631 §2 | Cả ván | Đếm đợt | Số đợt trước boss nhỏ theo BALANCE mục 2.2 (đề xuất, chưa đo); mọi trận cùng cỡ đội gặp đúng thứ tự đợt đó, không bốc ngẫu nhiên loại đợt | vitest |
| AC-102-4-9 | H2 · PD-631 | Bất kỳ đợt nào | Bé đi khắp map | Map riêng, vẽ sẵn (không sinh ngẫu nhiên), không bẫy, không lối ra sang vùng khác; chỉ rời bằng màn kết quả hoặc 🏠 | vitest + e2e |
| AC-102-4-10 | PD-930 | Quái đợt hoặc boss nhỏ bất kỳ, mọi đợt | Đợt đang chạy | 0 quái đứng yên quá 5 giây, trừ khi đang đánh cổng, chờ chỗ ở cổng, giao chiến với bé, hoặc đang bị choáng / giữ chân; mọi quái về lại được đường | vitest sim + bot chạy hết các đợt |
| AC-102-4-11 | PD-631 · PD-932 | Quái (kể cả boss nhỏ, **trừ quái phá cổng**, AC-102-4-18) đang đi, chờ hoặc đánh cổng; bé đứng (không 💤, không tàng hình) | Tâm bé cách tâm quái ≤ 2 ô (128 px) và không có tường chắn giữa; **hoặc** quái trúng một đòn trực tiếp của bé, thú, pet, chiêu hay cỗ máy từ bất kỳ khoảng nào | Quái rẽ sang đánh bé bằng đòn sẵn có của nó; chọn bé nào trong các bé đủ điều kiện theo luật chọn mục tiêu sẵn có. Nhịp độc / cháy trừ máu sau đó **không** tính là đòn mới (mã hiện bật cờ cả với nhịp độc, Dev phải lọc) | vitest: 128 px rẽ, 129 px không; bắn từ 7 ô rẽ; chỉ còn nhịp độc thì không rẽ |
| AC-102-4-12 | PD-932 · PD-631 | Quái đang đánh bé | Với **mọi** bé còn đứng và không tàng hình: cách quá 3 ô (192 px; quái bắn xa: quá 7 ô, 448 px) **và** đã 3000 ms nó không trúng đòn trực tiếp nào (**chưa đo**); hoặc mọi bé đều 💤 hay tàng hình (khi đó bỏ ngay, không đợi 3 s) | Quái đi tiếp về cổng **từ chỗ đang đứng**, theo đường ngắn nhất (không quay lại điểm đã rẽ), máu giữ nguyên, tốc độ đi đường (cả đường 20 s). Đang báo trước, đang ra đòn, đang chui đất hay bổ nhào thì làm xong đòn rồi mới xét. Mỗi lần trúng đòn tính lại 3000 ms | vitest: đi khỏi 192 / 193 px; bắn cận chiến từ 6 ô rồi ngừng: đuổi đủ 3 s rồi về; máu trước = sau |
| AC-102-4-13 | PD-925 · PD-932 | Quái đang giữ một chỗ đánh hoặc đang chờ chỗ | Nó rẽ sang bé (AC-102-4-11) | Nhả chỗ ngay (con chờ vào được). Khi quay về thì xếp hàng như con mới tới: còn chỗ thì nhận chỗ trống gần nhất, hết thì chờ (AC-102-3-7, 3-8) | vitest: kéo 1 con khỏi chỗ → con chờ vào; con cũ về thì chờ |
| AC-102-4-14 | PD-930 · PD-631 | Quái đang đi đường (không giao chiến, không ở chỗ đánh, không chờ, không choáng / trói) | 3000 ms liền nó không gần cổng thêm được ít nhất 1 ô đường (**chưa đo**) | **Không tính là kẹt (PD-1038):** bị đánh bật lùi thì đo tiến độ lại từ chỗ rơi xuống; thân bé không đẩy được quái đang đi; bị làm chậm thì đồng hồ 3000 ms chạy chậm theo cùng tỉ lệ. Còn lại: đưa nó về giữa ô đường gần nhất đi được; không hồi máu. Trên map chuẩn, mục tiêu là số lần phải cứu = 0 | vitest 30 hạt giống: 0 con đứng yên quá 5 s, 0 lần cứu; bật lùi liên tục, bé đứng chắn, làm chậm nặng: 0 lần cứu |
| AC-102-4-15 | PD-876 · PD-891 · PD-940 | Quãng chuẩn bị | Xét bé «được tính», ▶ và bắt đầu đợt | «Trong ô vai» = tâm bé nằm trong ô của vùng. Đồng hồ 1000 ms chạy khi bé không đổi vị trí (đi, lướt, dịch chuyển đặt lại; đánh hay bật khiên tại chỗ thì không). Bé đang mở Balo hay ⏸ trong đội vẫn phải được tính, nên đội trưởng dùng ▶. Bé đang vắng không phải chờ; bé mới vào giữa quãng chuẩn bị thì phải chờ. Đội trưởng đang 💤 vẫn bấm ▶ được. Quãng chuẩn bị đầu bắt đầu sau 3-2-1 | vitest từng nhánh |
| AC-102-4-16 | PD-631 · PD-733 · PD-1031 | Đợt đang chạy; đợt chia nhóm (số nhóm: BALANCE mục 2.2, `groupsPerWave`) | Xét lúc nhóm kế ra; rồi hạ hết cả đợt | Nhóm đầu ra ở đầu đợt. Nhóm kế ra ở mốc **đến trước**: `groupIntervalMs` (15 s) sau nhóm trước, hoặc `groupClearDelayMs` (3 s, [TẠM]) sau khi trên sân hết quái sống. Đợt chỉ xong khi đã ra đủ nhóm và không còn con sống. HUD có 4 dấu: 3 chấm đợt và 1 icon boss; xong dấu nào sáng dấu đó. Quãng chuẩn bị hiện mỗi **loại** quái của đợt sắp tới một icon, không kèm số (quái phá cổng là một icon riêng, AC-102-4-19); sau đợt 3 hiện icon boss nhỏ | vitest: hạ sạch ở giây 6 thì nhóm kế ra ở giây 9; còn 1 con sống thì ra ở giây 15; + e2e |
| AC-102-4-17 | PD-878 · PD-631 | Boss nhỏ: con cận chiến của vùng ở dạng tinh anh | Nó ra ở đợt boss | Giữ đòn và kiểu đi của loại đó; không đòn chí tử, không khiên bất tử; mọi đòn báo trước ≥ 1000 ms; chịu choáng, đẩy lùi như tinh anh thường; rẽ / quay về như quái cận chiến (2 ô / 3 ô); chiếm 1 trong 6 chỗ; không gọi thêm quái. Cỡ vẽ: Dom chọn, mặc định như tinh anh trong mê cung | vitest sim 5 vùng + ảnh |
| AC-102-4-18 | H1 · PD-1029 | Đợt có **quái phá cổng** (số con mỗi đợt theo số bé **chốt lúc đợt bắt đầu**, rời hay vào giữa đợt thì đợt đó không đổi (PD-1034): BALANCE mục 2.9, `rushers`; là quái cận chiến thường, nằm trong số quái cận chiến của đợt; không phải bắn xa, giáp, boss) | Bé đứng gần, chặn đường, hoặc đánh nó | Nó **không bao giờ rẽ sang bé** và không làm bé mất máu; **thú, pet, cỗ máy, chim mồi cũng không dụ được nó** (PD-1035); đi tiếp tới cổng, giữ chỗ và đánh cổng như quái thường (AC-102-3-7..3-9). Máu, tốc độ như quái thường; **sát thương lên cổng = của quái thường × `rusherDamageMul` (đang 2, PD-1037)**; vẫn bị bé, thú, pet, cỗ máy đánh, choáng, trói, đẩy lùi, hạ được. Chia vào các nhóm từ nhóm cuối ngược lên, mỗi vòng mỗi nhóm một con; trong nhóm là con cận chiến cuối; không bốc ngẫu nhiên | vitest: đứng sát và đánh 1 đòn, nó vẫn đi, bé đủ máu; đếm đúng số con mỗi đợt ở 1, 2, 3 bé; chim mồi / cỗ máy đứng cạnh nó vẫn đi; một nhịp đánh cổng trừ gấp đôi quái thường |
| AC-102-4-19 | H1 · PD-1029 | Quái phá cổng đang trên sân, hoặc đợt sắp tới có nó | Bé nhìn | Trên đầu nó có hình cổng nhỏ (`gate_icon_whole` sẵn có, khoảng 0,4 ô), hiện suốt lúc nó sống, đứng yên, nhận ra không cần màu và khi bật giảm chuyển động; ở hàng icon quái lúc chuẩn bị nó có icon riêng kèm cùng hình cổng. Không thêm chữ, không thêm lời đọc | ảnh 667×375, 932×430, ảnh xám (Dom soát) |

### US-102-5 · Thắng, thua, bé ngã

**Là** bé, **con muốn** thua thì thử lại ngay, **để** không sợ chơi.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-5-1 | H1 · PD-631 §2 · PD-935 | Đợt cuối và boss nhỏ đã hạ, cổng còn máu > 0 | Quái cuối ngất | Thắng: quái tan thành đom đóm, hiện màn thắng, đọc V6. Đom đóm ở đây chỉ là hình: không cộng đom đóm (AC-102-6-5) | vitest + e2e |
| AC-102-5-2 | H1 · PD-631 §2 | Cổng còn > 0 | Máu cổng về 0 | Thua: cổng tối, quái dừng, đọc V7; màn có 2 nút icon 🔁 Thử lại và 🏠 Về làng, không đếm ngược | vitest + e2e |
| AC-102-5-3 | PD-631 · PD-878 | Boss nhỏ ngất và cổng về 0 trong cùng một nhịp | Xử lý nhịp đó | Tính thắng (có lợi cho bé) | vitest sim |
| AC-102-5-4 | PD-631 · PD-878 | Màn thua | Đội trưởng bấm 🔁 | Ván mới từ đợt 1, cổng đầy, mọi bé đứng dậy, chơi ngay, không giới hạn lượt; khách bấm 🏠 thì rời riêng được | e2e |
| AC-102-5-5 | PD-631 · PD-629 | Màn thua, hoặc bấm 🏠 giữa ván | So bản lưu trước và sau ván | Không mất đồ, vàng, EXP, cấp; không trừ gì; không màn «mua để chơi tiếp» | vitest |
| AC-102-5-6 | PD-631 · PD-878 | Bé đã uống bình trong ván | Thua rồi thử lại | Bình đã uống là đã dùng, không trả lại, như các màn khác; không có luật bình riêng cho chế độ | vitest |
| AC-102-5-7 | PD-631 §2 · PD-875 · PD-924 | Một bé bị hạ (chơi một mình) | Hết giờ nằm (**8 giây**, mọi cỡ đội; số chưa đo) | Bé đứng dậy cạnh cổng, máu khi dậy theo BALANCE mục 2.1; đợt, quái, máu cổng giữ nguyên; không đặt lại màn. Một lần ngã khi cổng còn đầy **không thể** tự làm thua: tới lúc bé dậy cổng vẫn > 0, kể cả không có ai khác giữ (phép kiểm: BALANCE mục 2.1) | vitest sim |
| AC-102-5-8 | PD-631 §2 · PD-924 | Đội 2–3 bé, một bé bị hạ | Bạn đứng cạnh đỡ 1,5 giây, hoặc hết giờ nằm 8 giây | Đỡ được hoặc tự dậy sau 8 giây (không phải 12 giây của luật đội), máu khi dậy theo BALANCE mục 2.1; không thua vì bé ngã | vitest sim |
| AC-102-5-9 | PD-631 §2 · PD-875 | Đội 2–3 bé | Cả đội cùng ngã, cổng còn máu | Không đặt lại màn, quái vẫn đi tới cổng, bé lần lượt tự dậy; chỉ thua khi cổng về 0; cả đội ngã một lần khi cổng còn đầy không tự làm thua | vitest sim |
| AC-102-5-10 | PD-878 · PD-631 | Boss nhỏ vừa ngất (cổng > 0) hoặc cổng vừa về 0 | Từ nhịp đó tới khi rời màn kết quả hoặc 🔁 | Quái đứng lại, đạn đang bay bị xoá, bé không mất máu, cổng không đổi thêm, không sinh quái | vitest sim: đạn đang bay lúc thắng / thua |
| AC-102-5-11 | PD-878 · PD-631 | Màn thua, đội 1–3 | Đội trưởng bấm 🔁; khách nhìn và chạm nút 🔁 | Ván dựng lại: cổng 100, đợt 1 ở quãng chuẩn bị, mọi bé đầy máu và mana, hồi chiêu về 0, đứng ở chỗ vào; quái, đạn, thú triệu hồi, vùng hiệu ứng của ván cũ mất; bình đã uống không trả. Khách thấy 🔁 mờ kèm ⏳, chạm thì đọc V8, ván không dựng lại; đổi chủ thì chủ mới có 🔁 sáng | vitest + e2e 2 máy |
| AC-102-5-12 | PD-613 · PD-1061 | Bảng thắng, đội ≥ 2 | Đội trưởng rời hẳn; bé được đưa lên đội trưởng có máy chơi được trò | Trong 2 giây trên máy chủ chuyển tiếp cục bộ, 🔁 của bé đó sáng (mất ⏳) và bấm được; bé khác vẫn ⏳ | e2e đổi chủ ở bảng thắng |
| AC-102-5-13 | PD-1061 | Bảng thắng, đội ≥ 2 | Đội trưởng rời hẳn; bé được đưa lên đội trưởng có máy **thiếu** trò đó | Không đổi cách chọn đội trưởng. Các bé ở bảng thắng: 🔁 giữ ⏳, chạm đọc V8; **🏠 luôn bấm được**; 0 lỗi console. Đội trưởng mới thấy thẻ 🔄, 🚀 mờ cho tới khi đổi cách chơi (AC-102A-5-2); đổi rồi bấm 🚀 thì bé được xếp vào nhóm vào ván được | e2e: đội trưởng mới là máy thiếu cờ |
| AC-102-5-14 | PD-1192 | Bảng thắng, phòng 2 hoặc 3–6 bé; đội trưởng **mất sóng** (không bấm rời), còn ít nhất một bạn đang nối | Bạn chờ | Trong hạn giữ chỗ 150 s: bạn thấy «⏳ Chờ đội trưởng…», không có nút đi tiếp; 🚪 «Rời đội» luôn bấm được (về Làng, thưởng ván vừa thắng giữ nguyên). Hết hạn (đo: ≤ 170 s từ lúc mất sóng): bạn đang nối ở chỗ nhỏ nhất lên đội trưởng, trong 2 s hết ⏳, hiện nút đi tiếp (▶ / 🔁 theo chế độ) bấm được và 🏡 «Về làng»; bạn khác vẫn ⏳; 0 lỗi console. Phòng 2 bé giống phòng đông | e2e đổi chủ ở bảng thắng (máy chủ thử đặt hạn ngắn được) |
| AC-102-5-15 | PD-1192 | Như trên | Đội trưởng nối lại trong 150 s | Vẫn là đội trưởng; bấm đi tiếp thì bạn đang chờ vào ván mới cùng, mỗi bé không nhận thưởng ván cũ lần hai | e2e |

### US-102-6 · Thưởng

**Là** bé, **con muốn** thắng thì nhận quà biết trước, **để** vui mà không phải hên xui.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-6-1 | PD-631 §2 · PD-629 · PD-879 · PD-902 · PD-928 · PD-929 · PD-1058 | Thắng lần đầu | Màn thắng | Mỗi bé có mặt (đang ngã vẫn tính; đang vắng thì theo AC-102-7-9) nhận cố định **150 + 45 × cấp của bé** vàng và danh hiệu «Người Giữ Cổng»; không EXP, không đồ, không trang sách, không rương ngẫu nhiên, không «bốc», không tỉ lệ; vàng không nhân +% nào; bé vắng không mất gì vĩnh viễn: «lần đầu» tính theo bản lưu, lần thắng sau vẫn nhận đủ vàng lần đầu và danh hiệu; hiện bằng icon + số (BALANCE mục 2.5 (đề xuất, chưa đo)) | vitest cấp 1, 10, 50; có đồ +% vàng; bé ngã, bé vắng lúc thắng rồi thắng lại |
| AC-102-6-2 | PD-631 §2 · PD-615 · PD-880 · PD-902 · PD-934 | Bé thắng lần đầu | Màn thắng | Danh hiệu «Người Giữ Cổng» (icon sẵn có) được ghi một lần, không cộng chỉ số, Chiến lực trước và sau bằng nhau (BALANCE mục 2.5, chưa đo). Nơi hiện: màn thắng lần đầu (icon danh hiệu + chữ) và dưới tên bé, xếp sau «Người Mở Lối», «Người Đưa Thư» (bé đã có một trong hai thì dưới tên vẫn là danh hiệu cũ). Ghi cờ riêng, không vào bảng kỷ vật, không cộng +1 Tấn công | vitest: Chiến lực bằng nhau; bé đã có danh hiệu cũ |
| AC-102-6-3 | PD-615 | Cùng cấp bé, đội 1, 2, 3 | Thắng | Phần thưởng của mỗi bé giống nhau, không chia theo đầu người, không xếp hạng ai giỏi hơn | vitest |
| AC-102-6-4 | PD-631 §2 · PD-616 · PD-879 · PD-929 | Đã thắng ít nhất một lần | Thắng lần nữa | Chơi lại không giới hạn; **mỗi lần thắng lại** mỗi bé nhận một ít vàng cố định, không nhân +% nào; hiện bằng túi vàng + số; không EXP, không đồ, không trang sách, không danh hiệu thêm; không trần ngày, không thưởng chuỗi. Số vàng: BALANCE mục 2.5 (đề xuất, chưa đo); vàng mỗi phút thấp hơn chơi mê cung thường cùng cấp | vitest + probe vàng / phút |
| AC-102-6-5 | PD-631 §2 · PD-877 · PD-935 | Hạ quái đợt và boss nhỏ | Trong ván, và ở màn kết quả (thắng hoặc thua) | Không rơi đồ hay trang sách, không cộng EXP / vàng lẻ; chỉ thưởng ở màn thắng. Quái không thả vật bổ trợ xuống đất; màn kết quả không có thẻ đom đóm, không cộng đom đóm, không tính vào chuỗi Lời Nhắn. Bình thuốc bé mang theo vẫn uống được | vitest sim: 0 vật rơi; đom đóm và chuỗi Lời Nhắn trước / sau bằng nhau |
| AC-102-6-6 | PD-629 | Thưởng đã nhận | Tải lại trang ở màn thắng rồi mở lại | Không nhận hai lần, không mất phần đã nhận | vitest + e2e |

### US-102-7 · Rớt mạng, đổi chủ phòng, vào giữa chừng

**Là** bé, **con muốn** mạng chập chờn thì cổng vẫn còn đó, **để** không phải chơi lại.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-7-1 | PD-529 · PD-613 | Đội ≥ 2, một bé khách rớt mạng giữa đợt | Trong lúc vắng | Bé đó đứng yên, quái không đánh; đợt và cổng chạy tiếp; cỡ đội của quái đang sống không đổi; không hiện đếm ngược | e2e đóng socket |
| AC-102-7-2 | PD-613 | Bé đó nối lại trong 150 s | Bấm «↩ Về đội» | Vào đúng chỗ cũ, đứng dậy cạnh cổng, thấy đúng đợt và máu cổng hiện tại **Ngoại lệ (PD-1047):** chủ bấm rời lúc không còn bạn nào đang nối thì phòng đóng ngay; bạn về thì ở Làng: không thưởng, không hiện «thua», không mất đồ, vàng, EXP **Ngoại lệ (PD-1189):** phòng 2 bé, đội trưởng rớt mạng đúng lúc bạn đang vắng thì phòng đóng (không còn máy nào giữ ván); ai về thấy «😴 Đội nghỉ rồi», về Làng, không thưởng ván đó. | e2e |
| AC-102-7-3 | PD-613 | Bé đó về sau 150 s, ván còn đang chạy | Vào lại bằng mã phòng | Vào như bé mới (AC-102-7-7), không nhân đôi nhân vật | e2e |
| AC-102-7-4 | PD-703 · PD-529 | Chủ phòng rớt hoặc rời giữa đợt, còn khách | Khách lên làm chủ | Giữ đúng máu cổng, số đợt, quái đang sống (không sinh lại đủ đợt, không mất đợt), máu boss nhỏ; 0 lỗi console. **PD-1047:** bạn được chọn làm chủ mà không dựng được ván, không còn ai khác đang nối, chủ cũ còn trong hạn: trả quyền cho chủ cũ, giữ phòng đủ 150 s tính từ lúc rớt. **PD-1049:** thông báo («Một bạn mất sóng», «Đội trưởng mới») không đè ▶ hay nút nào và đọc được trọn câu ở 667×375, 932×430; ▶ không đổi chỗ | e2e đổi chủ |
| AC-102-7-5 | PD-703 | Chủ phòng đổi đúng lúc chuẩn bị, hoặc đúng lúc đợt cuối quái chạm cổng | Chủ mới nhận ván | Không kẹt: ▶ hiện cho chủ mới; thắng / thua xảy ra đúng một lần | e2e đổi chủ |
| AC-102-7-6 | H2 · PD-631 · PD-927 · PD-931 · PD-938 · PD-939 · PD-944 | Chơi một mình (phòng chỉ một ghế), mất mạng giữa đợt | Có mạng lại trong 150 giây, hoặc quá 150 giây | Ván tạm dừng khi mất kết nối, không mất máu cổng trong lúc chờ. **≤ 150 giây:** nối lại, chạy tiếp đúng chỗ. **Quá 150 giây:** ván kết thúc, bé về Làng; không mất đồ, vàng, EXP; không thưởng; không hiện «thua»; báo «😴 Ván nghỉ rồi», không nói «Đội». Máy chủ giữ phòng một ghế đủ 150 giây, nối lại được ở mọi mốc ≤ 150 giây (mã hiện đóng sau 15 giây: phải sửa). Phòng từ 2 ghế và chế độ khác giữ như hôm nay. **Một bé chơi, bạn đang chờ trong phòng [TẠM]:** bé mất mạng quá 15 giây mà bạn đó còn nối thì bạn lên chủ, ván của bé kết thúc: không thưởng, không hiện «thua», không mất đồ, vàng, EXP; không thêm màn, không thêm chữ. Bạn đó rời hoặc rớt trước khi hết 15 giây thì không còn ai chờ: giữ đủ 150 giây như một mình **Không còn bạn nào đang nối lúc hết 15 giây (PD-1041, Giữ Cổng):** giữ phòng đủ 150 giây tính từ lúc chủ rớt, dù ván đang mấy ghế. **Bạn vào sau mốc 15 giây (PD-1042):** chờ tới khi chủ về hoặc phòng đóng, không chuyển quyền | e2e: 2 ghế, bạn rời / rớt trong 15 giây rồi chủ về ở giây 149, 151; mất mạng 14, 16, 149, 151 giây; bạn chờ trong phòng, mất mạng 14, 16 giây; bạn chờ rời trong 15 giây rồi mất mạng tới 149, 151 giây |
| AC-102-7-7 | PD-476 · PD-631 · PD-937 · PD-1059 | Ván đang chạy, đội < 3, máy bé mới chơi được Giữ Cổng | Bé mới vào phòng | Vào cạnh cổng, bất tử ngắn như luật sẵn có; cổng giữ máu; quái đang sống giữ hệ số cũ, đợt sau tính theo cỡ đội mới. Loại quái (hình và kiểu đánh) đã chốt lúc bấm 🚀: bé cấp thấp hơn vào giữa không đổi loại quái; 🔁 Thử lại **giữ nguyên loại quái** đã chốt (PD-1059); máu, đòn vẫn tính theo bé đang có mặt; ván mới (từ sảnh hoặc 🔁 ở bảng thắng, PD-1063) mới chọn lại (BALANCE mục 2.3) | vitest + e2e: vào giữa bằng bé cấp thấp |
| AC-102-7-8 | PD-869 · PD-476 | Ván đang chạy, máy bé mới không chơi được Giữ Cổng | Bé mới xin vào | Không vào ván, hiện 🔄; ván của đội không đổi, không lỗi | e2e hai bản |
| AC-102-7-9 | PD-476 · PD-615 · PD-880 · PD-928 · PD-1058 | Bé vào giữa chừng hoặc chơi từ đầu | Ván thắng | Có mặt lúc thắng (kể cả đang ngã): nhận thưởng như bé khác; **Đứt mạng đúng lúc thắng (PD-1022, 1058):** còn trong ván (chưa tự rời, chưa tải lại trang) và nối lại trong 150 giây thì nhận kết quả và thưởng đúng một lần; đã tự rời, tải lại trang hoặc quá 150 giây: không nhận. Lần đầu hay lần lại tính theo bản lưu của từng bé | vitest: vào giữa, đang ngã, đang vắng; đứt đúng lúc thắng rồi nối lại: nhận đúng một lần |
| AC-102-7-10 | PD-926 | Đội ≥ 2, đang chơi; một bé khách rời hẳn (bấm 🏠 hoặc vắng quá 150 giây) | Ván chạy tiếp, sang đợt sau hoặc thử lại | Quái và trùm đang sống giữ nguyên; đợt sau và trùm chưa ra tính theo số bé còn lại; không ô vai nào đòi bé đã rời; 🔁 dựng ván theo số bé hiện có | vitest + e2e: rời bằng 🏠 và quá 150 giây, 3→2, 2→1 |
| AC-102-7-11 | PD-1065 · AC-101-6-10 | Bé đã chơi trong phòng, đang vắng lúc đội trưởng bấm 🚀 hoặc 🔁 | Bé nối lại: lúc đang đếm 3-2-1, hoặc khi ván đã chạy | Đang đếm: máy chơi được trò và còn chỗ thì vào nhóm, giờ đếm không đổi; máy thiếu trò thì không thêm và **không huỷ đếm**. Ván đã chạy: máy chơi được trò và ván < 3 bé thì «↩ Về đội» vào được; không thì chờ ⏳ | vitest net + e2e |

### US-102-8 · Tải lại trang và tạm dừng

**Là** bé, **con muốn** nghỉ tay được, **để** không bị thua lúc mẹ gọi.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-8-1 | H2 · PD-631 · PD-873 · PD-938 · PD-939 · PD-944 | Chơi một mình (ván chỉ một ghế, kể cả trong phòng tổ hoặc sau khi bạn rời hẳn), **hoặc mọi bạn còn giữ ghế đều đang vắng** (PD-1043) | Bấm ⏸ / Esc giữa đợt, đợi 60 s, chơi tiếp | Quái, đợt, máu cổng đứng yên suốt lúc dừng; chơi tiếp đúng chỗ. **Bạn vắng nối lại lúc đang ⏸ thì ván chạy lại** (PD-1043). ⏸ không kéo dài mốc giữ chỗ: khoá máy hoặc chuyển app quá 150 giây khi đang ⏸ thì phòng đóng, bé về Làng; không mất gì, không thưởng, không hiện «thua», báo «😴 Ván nghỉ rồi». Còn bạn đang chờ trong phòng thì theo AC-102-7-6 (bạn lên chủ sau 15 giây) **[TẠM]** | e2e: thêm ca ⏸ rồi khoá máy 151 giây; ca bạn rời hẳn rồi ⏸ |
| AC-102-8-2 | H2 · PD-631 · PD-929 | Đội ≥ 2, một khách bấm ⏸; hoặc chơi một mình đang ⏸ thì có bạn vào phòng | Trong lúc bảng dừng mở, hoặc lúc bạn vào | Ván không dừng cho đội (như mọi ván chơi chung), chỉ khoá điều khiển của bé đang mở bảng. Đang ⏸ một mình mà bạn vào: thành đội, ván chạy lại | e2e 2 máy: khách ⏸; ⏸ một mình rồi bạn vào |
| AC-102-8-3 | H2 · PD-631 | Đội ≥ 2, chủ phòng ẩn trang | Trong lúc ẩn | Sim dừng cho cả đội (mã sẵn có): cổng không mất máu; hiện lại thì chạy tiếp | e2e 2 máy |
| AC-102-8-4 | PD-631 · PD-881 · PD-938 | Chơi một mình (ván chỉ một ghế), tải lại trang hoặc tắt app giữa ván | Mở lại | Về Làng; ván không lưu dở, không có «Chơi tiếp» cho Giữ Cổng; không mất đồ, EXP, vàng; lượt mê cung dở của chế độ khác còn nguyên; không có «↩ Về đội» | e2e |
| AC-102-8-5 | PD-613 | Đội ≥ 2, một bé tải lại trang | Mở lại trong 150 s | Có «↩ Về đội», vào lại đúng chỗ, đúng đợt và máu cổng | e2e |
| AC-102-8-6 | PD-638 | Đội ≥ 2, giữa ván | Mở Balo, đổi chiêu, vũ khí, cây | Khoá 🔒, chỉ xem; chơi một mình giữ như ván thường | e2e |

### US-102-9 · Bé chưa biết đọc, giảm chuyển động, hai cỡ màn

**Là** bé chưa biết đọc, **con muốn** nhìn hình là chơi được.

| Mã | Gốc | Cho | Khi | Thì | Kiểm |
|---|---|---|---|---|---|
| AC-102-9-1 | H4 · PD-632 | Tắt âm hoặc bật âm | Chơi trọn một ván chỉ dựa vào icon, hình cổng, thanh sáng, chấm đợt | Mọi trạng thái (chuẩn bị, đang đợt, boss, thắng, thua) nhận ra được không cần đọc chữ; chữ chỉ là nhãn ngắn đi sau icon | soát tay (Dom) + ảnh |
| AC-102-9-2 | H4 · PD-631 | Bật âm | Các mốc V1–V10 | Đọc đúng câu ở mục 5 bằng giọng sẵn có của game, **câu trong ván** đọc khi không tắt tiếng và âm lượng giọng > 0, **không đòi «Đọc to»** (PD-1044); màn chọn trò theo luật sẵn có của màn đó; không đọc chồng, không lặp mỗi nhịp | vitest + e2e |
| AC-102-9-3 | PD-419 | Bật giảm chuyển động | Cổng bị đánh, đợt mới, boss ra, thắng, thua, ô vai, thẻ chế độ | Không rung máy, không rung màn, không chớp, không phóng to; đổi hình đặc hoặc mờ dần; không mất thông tin nào | e2e |
| AC-102-9-4 | H2 · PD-632 | 667×375 (chừa dưới 21 px) và 932×430 | Chuẩn bị, đang đợt, thắng, thua, bảng dừng | Không cuộn dọc, không chữ bị cắt, HUD cổng không đè cần điều khiển, nút chiêu, HUD đội 3 bé; nút ≥ 44 px | e2e + ảnh |
| AC-102-9-5 | PD-629 | Cả chế độ | Soát toàn bộ màn | Không chat chữ, không nhập tên mới, không bảng xếp hạng, không đếm ngược giành thưởng, không mua bán | soát |

## 4. Bảng dữ liệu × giao diện

| Dữ liệu | Nguồn | Giao diện | Đang tải / thiếu | Giá trị biên | Đội ≥ 2 | AC |
|---|---|---|---|---|---|---|
| Chế độ đang chọn | đội trưởng | thẻ 🏰 viền sáng (không mạng: không có thẻ, [CHỜ H-63]) | ảnh chưa tải: icon 🏰 to, vẫn chọn được | máy không chơi được: nút mờ 🔒 | khách chỉ xem | 1-1..1-6 |
| Máu cổng | sim (chủ phòng) | thanh sáng HUD + hình cổng | khách chờ ảnh đầu: không vẽ thanh rỗng | đầy / mờ / tối / 0; đầy + bé ngã một lần thì chưa thể về 0 | mọi máy cùng giá trị | 3-1..3-4, 7-4 |
| Số đợt đã qua / tổng | sim | dãy chấm | — | đợt đầu, đợt cuối, boss | như trên | 2-3, 4-6 |
| Quái đợt sắp tới | dữ liệu map | icon quái lúc chuẩn bị | thiếu hình: hình lùi sẵn có | boss nhỏ: icon riêng | như trên | 4-1, 4-10 |
| Giai đoạn (chuẩn bị, đợt, boss, thắng, thua) | sim | ô vai + ▶ / quái / boss / màn kết quả | — | đổi chủ đúng lúc chuyển | như trên | 4-2, 5-1, 5-2, 7-5 |
| Ô vai | vị trí bé | 3 ô icon + chân dung | — | 0 bé / 3 bé một ô / đi ngang không tính / đứng sẵn từ đợt trước không tính, ô không sáng | mỗi máy thấy đủ | 4-2, 4-3 |
| Trạng thái bé | sim | 💤, chân dung đội | — | cả đội ngã | như ván thường | 5-7..5-9 |
| Thưởng | lệnh thưởng | icon + số ở màn thắng; hình trang trí | lưu chưa xong: theo luật bản lưu sẵn có | lần đầu: thưởng cố định + danh hiệu; lần lại: túi vàng cố định (PD-879); đang ngã có, đang vắng không (PD-928), trừ bé đứt đúng lúc thắng rồi nối lại (PD-1058) | mỗi bé một phần | 6-1..6-6 |
| Kết nối | relay | 📡 / «↩ Về đội» sẵn có | đang nối lại | quá 150 s | — | 7-1..7-6, 7-10 |

## 5. Lời thoại và chữ ngắn [TẠM] (người viết kịch bản soát; không câu nào quá 20 từ)

| Mã | Lúc | Đọc | Chữ trên màn |
|---|---|---|---|
| V1 | chạm thẻ chế độ | «Cùng giữ cổng! Quái đi theo đường, đừng cho chúng phá cổng.» | «Giữ Cổng» |
| V2 | chuẩn bị lần đầu | «Chọn chỗ đứng, rồi bấm nút tam giác nhé.» | ▶ |
| V3 | đợt bắt đầu | «Quái đến rồi!» | 🌊 |
| V4 | boss nhỏ | «Trùm nhỏ tới. Cùng giữ cổng!» | 👑 quái |
| V5 | cổng xuống mờ, tối | «Cổng yếu rồi, mau về giữ cổng!» | 🏰❗ |
| V6 | thắng | «Cổng vẫn sáng. Con giữ giỏi lắm!» | «Thắng!» |
| V7 | thua | «Cổng tối rồi. Mình thử lại nhé!» | 🔁 «Thử lại» |
| V8 | chạm ▶ khi là khách | «Chờ đội trưởng nhé.» | ⏳ |
| V9 | chạm nút mờ | «Có bạn chưa vào được. Chọn cách chơi khác nhé.» | 🔒 |
| V10 | bé ở lại chờ lượt (một lần), và khi chạm ⏳ của chỗ chờ | «Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.» (cùng câu với M10, thu một lần) | ⏳ |
| V11 | một mình vắng quá 150 giây, về Làng | (PD-939 không đòi đọc) | «😴 Ván nghỉ rồi» |

## 6. Hình và tiếng cần làm

| Thứ | Số lượng | Ai | Ghi chú |
|---|---|---|---|
| Ảnh thẻ chế độ Giữ Cổng | 1 | Dom | dùng ở danh sách #55a |
| Hình nhỏ cách chơi (AC-102-1-3) | 3 | Dom | không chữ |
| Cổng 3 trạng thái: sáng, mờ, tối | 3 | Dom | phong cách anh hùng ngầu, không đổ nát máu me |
| Nền map: đường quái đi, cửa vào, 3 ô vai 🛡 ⚔️ ➕ (dấu cộng xanh lá) | 1 map | Dom + Dev | ưu tiên gạch / đồ vật sẵn có |
| Icon HUD: thanh sáng, chấm đợt, ▶, icon boss nhỏ | 1 bộ | Dom | |
| Icon quái từng đợt | theo bảng đợt | Dev | dùng hình quái sẵn có |
| Hình trang trí phần thưởng lần đầu | 1 | Dom | theo PD-880 |
| Âm: cổng bị đánh, đợt tới, cổng tối, thắng | 4 | Dev | dùng tiếng tổng hợp sẵn có (`Sfx.ts`) nếu hợp |
| Giọng đọc V1–V10 | 10 câu | Dev | đường giọng sẵn có (`speech.ts`), có giọng máy dự phòng |

## 7. Điểm nối với màn chọn chế độ (#55a)

Giữ Cổng cần từ #55a, không tự làm lại:
1. Danh sách chế độ dạng dữ liệu; thêm Giữ Cổng là thêm một mục (PD-632).
2. Mỗi mục có: mã chế độ, icon, ảnh minh hoạ, chữ ngắn, câu đọc, 3 hình cách chơi, cờ app, số bé tối thiểu và tối đa.
3. Số bé tối thiểu của Giữ Cổng = 1 (AC-102-2-1); tối đa = 3, không theo trần phòng của 1.0.1 (PD-884).
4. Chế độ đội trưởng chọn phải tới được mọi máy trong phòng. Máy bản cũ không được mất tin chọn bản đồ hiện có (ghi chú kỹ thuật của Ben, `EST-POST10.md` mục 2.3: không thêm giá trị vào `pick.m`, dùng trường mới + cờ).
5. Trạng thái «có bạn chưa chơi được chế độ này» dùng cùng kiểu nút mờ 🔒 (AC-102-1-6).

Nếu #55a chưa xong khi làm Giữ Cổng thì #55b chờ (`PLAN-100-103.md`: #55a trước #55b).

## 8. Đã có trong mã `rc/0.9.9` và phải làm mới

| Phần | Đã có, dùng lại | Phải làm mới |
|---|---|---|
| Đợt quái | `World.updateWaves` + sự kiện `gate_wave`: đợt sau chỉ ra khi đợt trước hạ hết (`sim/world.ts`, nhiệm vụ `defend_gate`) | Đợt không gắn nhiệm vụ vùng; quãng chuẩn bị; boss nhỏ cuối |
| Quái nhắm cổng | Quái đợt được đặt `aggro` để kéo về phía bé đang giữ | Vật mục tiêu có máu; quái đi theo đường và đánh vật đó (hiện quái chỉ nhắm bé) |
| Thắng / thua | Màn thắng (`ui/victory.tsx`) | Thua vì cổng, màn thử lại |
| Bé ngã | Đội: nằm 12 s, đỡ, tự dậy (`combat.json`, `updateDowned`) | Một mình hiện đặt lại cả màn, cả đội ngã hiện đặt lại đội: chế độ này phải khác: nằm 8 giây (PD-924), không đặt lại (AC-102-5-7..5-9) |
| Phòng, vào giữa ván | `CreateRoom`, đếm 3-2-1, `World.addSeat`, giữ chỗ 150 s, «↩ Về đội» | Thẻ chế độ (#55a); 🚀 một mình cho Giữ Cổng (hiện mờ «👤+») |
| Đổi chủ phòng | `takeOver` dựng lại ván từ ảnh mạng; `restoreSpawnerCounts` làm mẫu | Máu cổng, giai đoạn, đợt trong ảnh mạng |
| Cỡ đội | `partyScale` 1–3 | Hàng số cho Giữ Cổng nếu Kane cần; không có hàng 4–6 (PD-884) |
| Map | Màn dựng từ chữ (`parseAsciiLevel`) | 1 map Giữ Cổng, bảng đợt |
| Thưởng | Lệnh thưởng, cờ danh hiệu (`title:giu_den` làm mẫu) | Khoản thưởng và hình trang trí của chế độ |
| Đọc, rung | `app/speech.ts`; `nudge` tắt rung khi giảm chuyển động (`lobby.tsx`) | Câu V1–V10 |
| Lượt dở | Màn ngắn không lưu (`isShortRun`) | Xếp Giữ Cổng vào loại không lưu (PD-881) |
| Một mình: bắt đầu | Tin bắt đầu đang đòi ít nhất 2 bé (`TECH-102` mục 2.3) | 🚀 một mình vào được ván thật (PD-938) |
| Một mình: ⏸ | ⏸ trong phòng chưa dừng ván | Ván một ghế thì ⏸ dừng ván (PD-938) |
| Một mình: ghế đã lưu | Tải lại còn ghế, có «↩ Về đội» | Ván một ghế: tải lại về Làng, không «↩» (PD-938) |
| Một mình: giữ phòng | Máy chủ đóng phòng một bé sau 15 giây | Giữ đủ 150 giây (PD-931, 939); có bạn đang chờ trong phòng thì bạn lên chủ sau 15 giây (PD-944) |

Ghi chú cho Dev (không phải AC): nhánh sim mới chỉ chạy khi màn khai báo cổng; golden và bitparity phải 0 khác biệt; `PROTOCOL_VERSION` giữ nguyên theo ước của Ben.

## 9. Ma trận AC ↔ lời Harry / PD

Cột «Gốc» của từng AC là chiều AC → nguồn. Bảng dưới là chiều ngược (mã AC viết tắt, bỏ «AC-102-»). PD-631 §2 tính vào PD-631.

| Gốc | Số AC | AC |
|---|---|---|
| H1 | 7 | 2-3, 3-1, 3-2, 4-4, 4-5, 5-1, 5-2 |
| H2 | 11 | 1-5, 2-1, 2-2, 2-6, 2-7, 4-9, 7-6, 8-1, 8-2, 8-3, 9-4 |
| H3 | 3 | 1-1, 1-4, 1-6 |
| H4 | 4 | 1-2, 1-3, 9-1, 9-2 |
| PD-419 | 2 | 3-6, 9-3 |
| PD-476 | 3 | 7-7, 7-8, 7-9 |
| PD-521 | 1 | 2-8 |
| PD-529 | 2 | 7-1, 7-4 |
| PD-613 | 4 | 7-1, 7-2, 7-3, 8-5 |
| PD-615 | 3 | 6-2, 6-3, 7-9 |
| PD-616 | 1 | 6-4 |
| PD-629 | 5 | 2-5, 5-5, 6-1, 6-6, 9-5 |
| PD-631 | 55 | 1-5, 1-7, 2-1, 2-2, 2-3, 2-4, 2-5, 2-6, 2-7, 2-10, 2-11, 2-13, 3-1, 3-2, 3-3, 3-4, 3-5, 3-6, 3-7, 4-1, 4-2, 4-3, 4-4, 4-5, 4-6, 4-7, 4-8, 4-9, 4-11, 4-12, 4-14, 4-16, 4-17, 5-1, 5-2, 5-3, 5-4, 5-5, 5-6, 5-7, 5-8, 5-9, 5-10, 5-11, 6-1, 6-2, 6-4, 6-5, 7-6, 7-7, 8-1, 8-2, 8-3, 8-4, 9-2 |
| PD-632 | 6 | 1-1, 1-2, 1-3, 1-4, 9-1, 9-4 |
| PD-638 | 1 | 8-6 |
| PD-703 | 2 | 7-4, 7-5 |
| PD-733 | 2 | 4-6, 4-16 |
| PD-869 | 2 | 1-6, 7-8 |
| PD-873 | 2 | 2-1, 8-1 |
| PD-874 | 6 | 2-4, 2-10, 2-12, 3-2, 3-4, 3-9 |
| PD-875 | 2 | 5-7, 5-9 |
| PD-876 | 3 | 4-2, 4-3, 4-15 |
| PD-877 | 2 | 2-7, 6-5 |
| PD-878 | 7 | 4-7, 4-17, 5-3, 5-4, 5-6, 5-10, 5-11 |
| PD-879 | 2 | 6-1, 6-4 |
| PD-880 | 2 | 6-2, 7-9 |
| PD-881 | 1 | 8-4 |
| PD-882 | 3 | 2-9, 2-12, 2-13 |
| PD-884 | 1 | 2-8 |
| PD-895 | 1 | 2-8 |
| PD-891 | 3 | 4-2, 4-3, 4-15 |
| PD-902 | 2 | 6-1, 6-2 |
| PD-915 | 1 | 4-3 |
| PD-924 | 2 | 5-7, 5-8 |
| PD-925 | 5 | 3-2, 3-7, 3-8, 3-9, 4-13 |
| PD-926 | 1 | 7-10 |
| PD-927 | 1 | 7-6 |
| PD-928 | 2 | 6-1, 7-9 |
| PD-929 | 4 | 4-2, 6-1, 6-4, 8-2 |
| PD-930 | 3 | 3-8, 4-10, 4-14 |
| PD-931 | 1 | 7-6 |
| PD-932 | 4 | 4-5, 4-11, 4-12, 4-13 |
| PD-934 | 1 | 6-2 |
| PD-935 | 2 | 5-1, 6-5 |
| PD-936 | 3 | 2-6, 2-10, 2-11 |
| PD-937 | 1 | 7-7 |
| PD-938 | 4 | 2-1, 7-6, 8-1, 8-4 |
| PD-939 | 2 | 7-6, 8-1 |
| PD-940 | 2 | 4-2, 4-15 |
| PD-944 | 2 | 7-6, 8-1 |

Tổng 84 AC; AC không có gốc Harry / PD: 0.

## 10. Câu hỏi

### 10.1 Đã chốt TẠM (Mia, `PO-DECISIONS.md` v1.113)

| Mã | Câu hỏi | Quyết định |
|---|---|---|
| Q-1 | Một bé chơi một mình thì vào bằng đâu? Hiện phòng một người không bấm «Bắt đầu» được | PD-873: Nhận mặc định; cần mạng, [CHỜ H-63] |
| Q-2 | Ý cũ ghi «một mình thì cổng phụ tự giữ»: là cổng thứ hai biết tự đánh, hay chỉ ít quái hơn? | PD-874: Không cổng phụ, chỉ ít quái hơn |
| Q-3 | Quái tới cổng thì đứng đánh mãi hay đánh một cái rồi biến mất? Cổng có tự hồi giữa hai đợt không? | PD-874: Nhận mặc định |
| Q-4 | Bé bị hạ thì sao (hiện chơi một mình là làm lại cả màn)? | PD-875: Nhận, thêm: một lần ngã khi cổng đầy không làm thua |
| Q-5 | Đợt bắt đầu khi nào? Một bé bỏ máy thì ai bấm? | PD-876: Nhận, thêm: dừng một nhịp mới tính |
| Q-6 | Ô 🛡 ⚔️ ➕ có cộng sức mạnh không, có ép mỗi bé một ô không? | PD-876: Nhận mặc định |
| Q-7 | Hạ quái ở Giữ Cổng có tính cho nhiệm vụ cốt truyện, hợp đồng không? | PD-877: Nhận mặc định |
| Q-8 | Boss nhỏ cuối là trùm có sẵn hay tinh anh to? | PD-878: Nhận mặc định |
| Q-9 | Trùm ngất đúng lúc cổng hết máu | PD-878: Nhận mặc định |
| Q-10 | Màn thua trong đội, ai bấm thử lại? | PD-878: Nhận mặc định |
| Q-11 | Bình đã uống trong ván thua có trả lại không? | PD-878: Nhận mặc định |
| Q-12 | Hình trang trí lần đầu thắng là gì? | PD-880: Nhận mặc định |
| Q-13 | Thắng lần sau có EXP, vàng nữa không? | PD-879: Đổi mặc định: lần thắng lại có ít vàng cố định |
| Q-14 | Quái trong đợt có rơi đồ, cho EXP như quái thường không? | PD-877: Nhận mặc định |
| Q-15 | Bé vào giữa chừng có được thưởng không? | PD-880: Nhận mặc định |
| Q-16 | Chơi một mình lỡ tải lại trang thì có chơi tiếp được ván dở không? | PD-881: Nhận mặc định |
| Q-17 | Danh sách phòng ở sảnh có cần hiện 🏰 để bé biết phòng nào đang chơi Giữ Cổng? | PD-882: Chưa hiện ở danh sách phòng |
| Q-18 | Giữ Cổng có mức Dễ / Vừa / Khó như trùm không? Có phải mở khoá mới chơi được không? | PD-882: Nhận, thêm: quái theo cấp bé (AC-102-2-9) |
| Q-19 | Bé đứng sẵn trong ô từ đợt trước có tính là đã chọn chỗ không? | PD-891: không tính; bước ra, vào lại và dừng một nhịp mới tính; ô chỉ sáng / hiện chân dung khi đã tính; ▶ của đội trưởng luôn dùng được |

### 10.2 Chốt thêm từ ca kiểm (TẠM, `PO-DECISIONS.md` v1.116; mã Q theo `TC-102`)

| Mã | Câu hỏi bằng lời thường | Quyết định | AC |
|---|---|---|---|
| TC-102 Q-1 | Bé nằm 8 giây hay 12 giây? | PD-924: 8 giây mọi cỡ đội, đỡ 1,5 giây | 5-7, 5-8 |
| TC-102 Q-2 | Trần quái đánh cổng có thành luật không? | PD-925: 6, bắn xa tính chung | 3-2 |
| TC-102 Q-3 | Khách rời hẳn giữa ván thì sao? | PD-926 | 7-10 |
| TC-102 Q-4 | Một mình mất mạng quá lâu? | PD-927: quá 150 giây ván kết thúc, không «thua» | 7-6 |
| TC-102 Q-5 | Đang ngã, đang vắng lúc thắng có thưởng? | PD-928: ngã có, vắng không; đứt đúng lúc thắng rồi nối lại thì có (PD-1058) | 6-1, 7-9 |
| TC-102 Q-6..Q-8 | Vàng nhân +%; bé nằm lúc chuẩn bị; ⏸ mà bạn vào? | PD-929 | 6-1, 6-4, 4-2, 8-2 |
| TC-102 Q-9 | Quái kẹt đường? | PD-930: 0 quái đứng yên quá 5 giây, trừ ngoại lệ | 4-10 |

### 10.3 Chốt thêm từ kế hoạch kỹ thuật (TẠM, `PO-DECISIONS.md` v1.117)

| Quyết định | Nội dung ngắn | AC |
|---|---|---|
| PD-931 | Một mình: giữ phòng đủ 150 giây | 7-6 |
| PD-932 | Quái bắn xa đánh trả, bỏ bé xa hơn tầm bắn | 4-5 |
| PD-933 | Bé mới vào đúng ghế bé đã rời hẳn | không đổi AC: 7-3, 7-7 đã đòi (dùng G1 + G2 của `TECH-101`) |
| PD-934 | Nơi hiện và thứ tự danh hiệu | 6-2 |
| PD-935 | Không vật bổ trợ rơi, không đom đóm | 5-1, 6-5 |
| PD-936 | Chỉ khiên và Hộ vệ giảm đòn theo % máu | 2-6 |
| PD-937 | Loại quái chốt lúc bấm 🚀 | 7-7 |
| PD-938 | Chơi một mình = ván một ghế | 2-1, 7-6, 8-1, 8-4, mục 1, mục 8 |
| PD-939 | ⏸ rồi vắng quá 150 giây: về Làng | 8-1, 7-6, mục 5 (V11) |
| PD-940 | Được dậy trong ô rồi đứng yên: chưa tính | 4-2 |
| PD-944 | Một bé chơi, bạn đang chờ: bạn lên chủ sau 15 giây, ván kết thúc | 7-6, 8-1 |
| PD-941 | Phòng giữ thẻ 🏰 sau ván | `US-102-CHON-CHE-DO.md` AC-102A-5-9 |

Đang chờ Harry: H-63 «chơi không có mạng» (mặc định: cần mạng). Chỗ sẽ đổi: AC-102-2-1, AC-102-1-1, bảng mục 4 dòng «Chế độ đang chọn».

**Số của Kane:** đã có ở BALANCE phần 2 (cổng, đợt, sức quái, thời gian ván, thưởng, cách đo), tất cả **chưa đo**; ca kiểm dựa trên ngưỡng cân bằng ghi TBD tới khi đo.

**Chờ Ben:** tên cờ, ảnh mạng cho cổng, cách quái đi theo đường, ước lại nếu đường đi cần mã riêng.

### 10.4 Câu cho Mia (K-260101-200; đã chốt TẠM, đồng ý cả ba mặc định: PD-1026..1028)

| Mã | Câu hỏi bằng lời thường | Mặc định (đã viết vào AC) | AC |
|---|---|---|---|
| Q-200-1 | PD-936 nói «chỉ thứ bé bấm hoặc chọn nghề mới giảm, có phần đỡ của Hộ vệ». Vậy hai thứ có từ đồ có còn đỡ không: khiên đeo tay của bé không phải Hộ vệ, và khiên tự bật của bộ đồ 6 món? | **Còn**, đúng như mê cung thường (bé thấy khiên thì khiên đỡ; không viết luật riêng) | 2-10, 2-11 |
| Q-200-2 | Dược Sĩ có chiêu tăng Phòng thủ. Trong Giữ Cổng đòn tính theo % máu nên chiêu này không đỡ được gì. Giữ vậy không? | **Giữ vậy** (PD-936: Phòng thủ không giảm); chiêu vẫn làm phần còn lại của nó | 2-10 |
| Q-200-3 | Bé đứng xa bắn trúng quái cận chiến: quái đuổi bé ít nhất 3 giây rồi mới về đường, nên bắn liên tục là giữ được quái xa cổng. Cho phép không? | **Cho phép** (một cách giữ cổng; nếu đo thấy quá dễ thì Kane chỉnh số giây) | 4-12 |

## 11. Điều chưa kiểm
Đọc mã `rc/0.9.9` theo đoạn, chưa chạy game. Bản v1.09: đọc lõi `feat/102-hold-core` @ `e01f14fa`, mọi số mới và bảng ví dụ tính tay, **chưa đo**. Chưa hỏi Ben, Dom, Kane. Lời đọc và tên danh hiệu là nháp. Chưa có ảnh mẫu màn nào.

## 12. AC đổi → ca phải xem (June; ca ở `origin/docs/tc-093`, `TC-102-GIU-CONG.md` v1.03)

| AC đổi / mới | Ca đang có phải xem | Việc |
|---|---|---|
| 2-6 (bỏ phần giảm đòn), +2-10, +2-11 | TC-102-2-6-1, 2-6-2 | Chuyển ca giáp / khiên / Hộ vệ sang 2-10, 2-11; thêm bảng 12 ô, bong bóng, khiên đeo ở nghề khác Hộ vệ |
| +2-12, +2-13 | TC-102-2-4-*, 2-9-1, 2-9-2, 7-4-* | Thêm đo D từng vũ khí; đòn không nhân thêm, kể cả sau đổi chủ |
| 3-2, +3-7, +3-8, +3-9 | TC-102-3-2-1, 3-2-2 | Thêm toạ độ 6 chỗ, chỗ đứng lùi, đồng hồ trừ máu |
| 4-5, +4-11, +4-12, +4-13 | TC-102-4-5-1, 4-5-3 | Biên 128 / 192 / 448 px; **đổi kết quả mong đợi**: quái cận chiến trúng đòn từ xa đuổi ít nhất 3 s; thêm nhịp độc, nhả chỗ |
| +4-14 | TC-102-4-5-2 (AC-102-4-10) | Thêm đếm số lần cứu = 0 |
| +4-15 | TC-102-4-2-1..4-2-6 | Thêm lướt, đánh tại chỗ, Balo / ⏸ trong đội, đội trưởng đang 💤 |
| +4-16 | TC-102-4-1-1, 4-6-1, 4-8-1 | Thêm nhịp 8 s khi sân trống, 4 dấu HUD, icon theo loại |
| +4-17 | TC-102-4-7-1 | Thêm báo trước ≥ 1000 ms, 1 chỗ đánh, không gọi quái |
| +5-10, +5-11 | TC-102-5-2-1, 5-2-2, 5-4-1, 5-4-2 | Thêm đạn đang bay; khách chạm 🔁 mờ; dựng lại gồm mana, hồi chiêu, thú |
| 7-7 (bỏ chữ «chờ Kane») | TC-102-7-7-* | Không đổi kết quả |
| v1.12: 2-5 | TC-102-2-5-1, 2-9-2 | Ngưỡng theo BALANCE 2.9; thêm bot «quên cổng» |
| v1.12: 2-10, 2-12 | TC-102-2-6-2, 2-12-* | p, S đọc ở BALANCE / `hold.json` (Q-20 đóng) |
| v1.12: 4-5, 4-11 | TC-102-4-5-1, 4-5-3 | Dùng quái không phải quái phá cổng |
| v1.12: 4-16 | TC-102-4-16-1 | **Đổi kết quả**: sân sạch thì nhóm kế ra sau 3 s |
| v1.12: +4-18, +4-19 | chưa có ca | Thêm ca |

**v1.13 (K-260101-224):**

| AC đổi | Ca đang có phải xem | Việc (June) |
|---|---|---|
| 2-5 | TC-102-2-5-1, 2-9-2 | Ngưỡng mới ở BALANCE 2.9; đóng Q-23 |
| 4-14 | TC-102-4-5-2 | Thêm bật lùi, bé đứng chắn, làm chậm: 0 lần cứu |
| 4-18 | TC-102-4-18-1..5 | Đóng Q-21, Q-22; thêm vế thú / pet / cỗ máy; sát thương lên cổng gấp đôi |
| 7-6 | TC-102-7-6-1..2 | Thêm 2 ghế, bạn rời / rớt trong 15 giây; bạn vào sau 15 giây |
| 8-1 | TC-102-8-1-* | Thêm ⏸ lúc bạn vắng, bạn nối lại |
| +2-14..2-17, +5-12, +5-13, +7-11; 2-12, 7-7 (🔁 sau thắng là ván mới) | TC-102-5-*, 7-* | Ca mới cho 7 AC; ca 🔁 sau thắng đòi vùng / cấp tính lại |
| 9-2 | TC-102-9-2-* | Ba trạng thái: bật, tắt tiếng, âm lượng giọng 0; «Đọc to» tắt vẫn đọc trong ván |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.19 | 2027-01-02 | K-260101-379: +AC-102-5-14, 5-15 đội trưởng mất sóng ở bảng thắng (PD-1192) | (PO) Mia |
| v1.18 | 2027-01-02 | K-260101-371: AC-102-7-2 thêm ngoại lệ phòng 2 bé (PD-1189) | (PO) Mia |
| v1.17 | 2027-01-02 | AC-102-1-7 thay bởi US-103-PHAN-KHOA (PD-1146), K-260101-335 | (PO) Mia |
| v1.16 | 2027-01-02 | K-260101-254: PD-1061..1065: +AC-102-2-14..2-17, +5-12, 5-13, 7-11; sửa 2-12, 7-7. 93 AC | (PO) Mia |
| v1.15 | 2027-01-02 | K-260101-234: PD-1058 (AC-102-6-1, 7-9: đứt đúng lúc thắng vẫn nhận), PD-1059 (AC-102-7-7: 🔁 giữ loại quái). Không sửa mã. Số AC không đổi (86) | (PO) Mia |
| v1.14 | 2027-01-02 | K-260101-230: PD-1047 (AC-102-7-2, 7-4), PD-1049 (AC-102-7-4). Số AC không đổi. June thêm ca 7-2, 7-4 | (PO) Mia |
| v1.13 | 2027-01-02 | K-260101-224: PD-1034..1038, 1041..1044 (sửa 2-5, 4-14, 4-18, 7-6, 8-1, 9-2; bảng việc June ở mục 12). Số AC không đổi (86) | (PO) Mia |
| v1.12 | 2027-01-02 | K-260101-218: PD-1029 (quái phá cổng: +AC-102-4-18, 4-19; sửa 4-5, 4-11), PD-1030 (2-5 trỏ BALANCE 2.9), PD-1031 (4-16: nhóm kế ra sớm khi sân sạch), PD-1032 (2-10, 2-12 trỏ số). 84 → 86 AC | (PO) Mia |
| v1.11 | 2027-01-02 | K-260101-215 (Kane): số sau đo, BALANCE 2.8: đòn 3,5 / 5 / 6 % (AC-102-2-10, 2-11 và bảng ví dụ), boss một bé S = 20 (2-12), nhịp nhóm 15 s và 3 / 4 / 5 nhóm (4-16). Số AC không đổi; June sửa số mong đợi ở ca của 2-10, 2-11, 2-12, 4-16 | (BA) Kane |
| v1.10 | 2027-01-02 | K-260101-211: Mia đồng ý ba mặc định mục 10.4 (PD-1026..1028). Số AC và luật không đổi, June không phải sửa ca | (PO) Mia |
| v1.09 | 2027-01-02 | K-260101-200: chốt chỗ Dev C3, C4, C5 còn phải đoán: +AC-102-2-10..13 (giảm đòn có bảng số, máu và đòn quái), 3-7..3-9 (6 chỗ, chờ, nhịp trừ), 4-11..17 (rẽ, quay về, kẹt, chuẩn bị, nhịp đợt, boss nhỏ), 5-10, 5-11; sửa 2-6, 3-2, 4-5, 7-7; mục 9, 10.4 (3 câu cho Mia), 12. 68 → 84 AC | (BA) Kane |
| v1.08 | 2027-01-01 | K-260101-95: PD-944: AC-102-7-6 thêm ca một bé chơi, bạn đang chờ (chủ đổi sau 15 giây); AC-102-8-1 trỏ ngoại lệ đó. Số AC không đổi (68) | (BA) Celine |
| v1.07 | 2027-01-01 | AC-102-4-5: quái bắn xa bỏ bé khi quá 7 ô thay 6 ô, theo BALANCE v1.02 (K-260101-67). 68 AC | Jarvis |
| v1.06 | 2027-01-01 | K-260101-85: PD-931..940: 2-1, 2-6, 4-2, 4-5, 5-1, 6-2, 6-5, 7-6, 7-7, 8-1, 8-4; mục 1, 5 (V11), 8, 9, 10.3. 68 AC | (BA) Celine |
| v1.05 | 2027-01-01 | K-260101-76: PD-924..930: 3-2, 4-2, 5-7, 5-8, 6-1, 6-4, 7-6, 7-9, 8-2; +AC-102-4-10 (quái kẹt), +AC-102-7-10 (khách rời hẳn); mục 4, 8, 9, 10.2. 68 AC | (BA) Celine |
| v1.04 | 2027-01-01 | K-260101-73: PD-915: ô 💚 thành ô ➕ dấu cộng xanh lá (bảng ô vai, AC-102-4-3, hình cần vẽ, Q-6); +PD-915 ở cột Gốc 4-3 và ma trận. Không đổi số AC, không đổi luật | (BA) Celine |
| v1.03 | 2027-01-01 | K-260101-61: PD-895 (AC-102-2-8, +V10, AC-102-9-2 thành V1–V10), PD-902 (AC-102-6-1, 6-2); các chỗ «TBD, Kane» trỏ BALANCE-101-102 v1.01 (chưa đo): AC-102-2-4, 2-5, 2-9, 3-2, 3-3, 4-2, 4-5, 4-7, 4-8, 5-7, 6-4 | (BA) Celine |
| v1.02 | 2027-01-01 | K-260101-47: PD-891 (AC-102-4-2, 4-3, mục 4, mục 10 đóng Q-19), PD-884 (AC-102-2-8, số chơi, mục 2.4, 7, 8) | (BA) Celine |
| v1.01 | 2027-01-01 | K-260101-37: theo PD-873..882 bỏ [TẠM] ở 20 AC, thêm AC-102-2-9 (sức quái theo cấp), lần thắng lại có vàng, mục 9 sinh lại, mục 10 đóng Q-1..Q-18 + Q-19 | (BA) Celine |
| v1.00 | 2027-01-01 | K-260101-29: tạo mới (9 US, 65 AC) | (BA) Celine |
