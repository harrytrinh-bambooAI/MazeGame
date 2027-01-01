# ALCHEMIST-SIGN-100 · Ký hình Dược Sĩ (D1) và rà trái tim trong mọi hình (S3)
Phiên bản: v1.00 · 2027-01-01 · (Designer) Dom, DES-1 · thẻ K-260101-145

Nguồn: `rc/1.0.0` @ `3771b182` cộng biểu tượng mới `429175a9`; PD-818, 819, 974, 975; `PLAN-100-103.md` v1.03 mục 7; `TC-097-DUOC-SI.md` v1.12.

## 1. Kết quả ký năm ca

| Ca | Kiểm gì | Kết quả | Lý do | Ảnh (`img/alchemist-sign-100/`) | Còn cần máy thật |
|---|---|---|---|---|---|
| TC-097-5-8 | màu và hình chiêu Độc dược, Y dược; giảm chuyển động | **KHÔNG ĐẠT** | Xem mục 2, hai lỗi D-1 và D-2. Phần đạt: bong bóng lime và 💤 đúng; Y dược của Bình Ném, Vạc (và mốc 50 của Ống) hồng đúng; bật giảm chuyển động thì hình chiêu đứng yên | `doc-*`, `yduoc-*` | không |
| TC-097-6-7 | đòn thường ba vũ khí | **ĐẠT 3/3** | Bình bay rồi nổ bong bóng; Vạc gõ nổ bong bóng; Ống phun chùm. Cả ba màu lime, nhìn ra ngay vũ khí nào. Đòn thường luôn lime, không có bản hồng: chấp nhận, vì đòn thường gây sát thương | `don-667-on`, `don-667-rm` | không |
| TC-097-11-9 | quái tan khi hạ bằng độc | **ĐẠT** | Lõi máy tắt, giáp nứt, tan thành đom đóm trong khoảng 0,5 giây; không máu, không chữ. Không có dáng nằm ngất riêng: chấp nhận, vì máy tắt nguồn đã đọc ra | `chet-doc-667-on`, `-rm` | không |
| TC-097-6-12 | tông hình nghề (phần Dom) | **ĐẠT** | Giáp than chì, kính hồng, bình độc có mắt lườm: ngầu, không trẻ sơ sinh, không đáng sợ, không máu. Phần quét mã "không đánh bạn" theo kết quả cũ K-720, tôi không chạy lại; PO ký phần của PO | `mau-man-choi-*`, `don-*` | không |
| TC-097-11-11 | màn chơi so với mẫu | **ĐẠT phần nhìn, mẫu chốt từ hôm nay** | Trước đây chưa có mẫu nên không so được. Chốt hai ảnh dưới làm mẫu (màn `gen:forest:dm145`, cấp 1, Dược Sĩ nam). Chụp hai lần độc lập lệch tối đa 0,11 % (667) và 0,01 % (932) nên ngưỡng 3 % dùng được. Đây là so bản này với chính nó, chưa phải bằng chứng cho bản sau | `mau-man-choi-667`, `mau-man-choi-932` | tai thỏ, độ sáng và độ nét trên điện thoại thật |

Cách xem: game chạy thật trong trình duyệt, tự bước từng khung nên không phụ thuộc máy chậm. Đủ 10 chiêu × 3 vũ khí × 2 chế độ chuyển động = 60 chuỗi, 6 mốc thời gian mỗi chuỗi, thêm 3 đòn thường và cảnh quái tan. Chiêu được gắn thẳng vào bé cấp 1. Vòng cam là đòn báo trước của quái, không phải hình Dược Sĩ.

## 2. Hai lỗi làm ca 5-8 không đạt

| Mã | Bé thấy gì | Nguyên nhân | Đề xuất |
|---|---|---|---|
| D-1 | Tung chiêu Độc mốc 30 và 50 (Bình Ném, Ống) thì quanh bé hiện vòng và đĩa **hồng**, là màu của Y dược. Mốc 50 đĩa hồng trắng che gần hết bé khoảng 0,5 giây; bật giảm chuyển động thì đĩa đứng nguyên, che rõ hơn | `src/content/data/skillFx.json`, hệ `doc`, màu thứ ba là `#ff4f9a` | Đổi đúng màu đó thành `#d9ff5a`. Đã thử lúc chạy, chưa sửa vào mã: hết hồng, mốc 50 còn đĩa sáng nhưng nhìn ra bé (`doc-flask-667-on-de-xuat`) |
| D-2 | Chơi một mình, Ống Phun tung Bình Sức Mạnh, Chạy Nhanh, Giáp, Phước Vô Tận: **không có hình gì** ngoài tay giơ, bé tưởng nút hỏng | Dạng chùm chỉ cho bạn nên không có người nhận (đúng luật Q-PO-9), và chùm không có hình riêng | Vẽ chùm sương hồng 60 độ ở đầu ống mỗi lần phun. Thêm hình nên cần Jarvis / PO xếp bản. Chưa xem lúc có bạn đứng trong chùm |

Chưa ưng, không chặn: bông nổ của các vùng Vạc phóng to nên nét hơi nhoè và che bé khoảng 0,2 giây; quái vẫn chớp trắng khi trúng đòn dù bật giảm chuyển động (chung mọi nghề).

## 3. Biểu tượng «Hồi Bóng» (`tp_assassin_ht2_2`)

Trái tim tím thành lục giác chàm, trăng liềm bạc, lá lục, dấu cộng lục. Ảnh: `ht2_2-truoc-sau.png`, `cay-667-da-mo.png`, `cay-932-da-mo.png`.
- So từng khung trước và sau: 226 khung, cả 1× và 2×, chỉ khung này đổi.
- Trong game nút rộng 56 px (667×375) và 64 px (932×430): đọc rõ ở cả ba trạng thái chưa mở, mở được, đã mở.
- «Hồi Bóng» là nút thụ động, không nằm trên nút chiêu nên **không có trạng thái đang hồi chiêu**; trạng thái mờ tương đương là «chưa mở».

## 4. Rà trái tim và nét trẻ sơ sinh

Đã xem đủ **16 014 khung / 192 tờ**, không lấy mẫu; cộng 64 hình lẻ (Lối, sảnh, biểu trưng, vùng) và 4 tờ màn chào. Khung nhân vật và quái xem ở cỡ nhỏ 44–60 px, nên chạy thêm máy dò hình trái tim trên mọi tờ 2×.

| Nhóm | Số khung |
|---|---|
| Biểu tượng (chiêu, cây, đồ, giao diện) | 601 |
| Chân dung, hình đứng, vật, dấu thú nuôi, cảnh kết | 150 |
| Hiệu ứng | 1 479 |
| Nhân vật gốc sáu nghề | 2 922 |
| Cặp bé + nghề khác | 7 368 |
| Thú, quái, trùm, người làng, thú nuôi, nền | 3 494 |

Máy dò thử trước trên bản cũ: bắt đúng hai trái tim đã biết. Chạy trên bản mới: 92 chỗ nghi, xem ảnh phóng to thì chỉ 1 là tim thật, còn lại là mặt người, mũi thú, đèn. Hình vẽ bằng mã trong `src/game`, `src/ui`: đọc mã vẽ, 0 trái tim; quét ký tự tim trong `src`, `art/src`, cấu hình: 0 (chỉ có trong bài kiểm).

**Mới từ 0.9.7 đến 1.0.0: không còn cái nào phải sửa.** Đã có ở v0.9.6, chỉ liệt kê, không đổi:

| Khung | Thấy gì | Đề xuất |
|---|---|---|
| `icons_core/heart` | trái tim đỏ thật, **không nơi nào trong game dùng** | xoá khung ở lần dựng `icons_core` kế tiếp |
| `kit_mage_bang_50_scepter` khung 03–07 | ba đám băng xếp hai trên một dưới, nhìn xa giống trái tim xanh mờ | xoay cụm 180 độ (một trên hai dưới) |
| `kit_assassin_am_10`, `_50`, `tp_assassin_loi1_1`, `_loi1_f1` | bóng mũ trùm tai nhọn, cỡ nhỏ hơi giống mèo | bỏ tai như hiệu ứng trong ván đã làm; ưu tiên thấp |

## 5. Chưa kiểm
- Máy thật; khổ 932×430 chỉ xem màn chơi và cây, chưa xem 30 chiêu.
- Dược Sĩ nữ và ba bé đổi nghề lúc tung chiêu; chơi chung.
- Chưa nhờ bé nào thử đọc biểu tượng mới.

## Căn cứ quyết định
Màu là thứ bé chưa biết đọc dùng để phân biệt «đánh» và «giúp bạn», nên Độc tô hồng là lỗi dù vẫn đẹp. Ba hình lá / trăng / lục giác theo PD-975. Độ tin cậy: cao với hình tĩnh và màu, trung bình với cảm giác khi chơi tay.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Bản đầu: ký 5 ca, rà 16 014 khung, biểu tượng Hồi Bóng | (Designer) Dom, K-260101-145 |
