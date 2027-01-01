# ALCHEMIST-SIGN-100 · Ký hình Dược Sĩ (D1) và rà trái tim trong mọi hình (S3)
Phiên bản: v1.01 · 2027-01-02 · (Designer) Dom, DES-1 · thẻ K-260101-145, K-260101-165

## 0. Ký bổ sung v1.01 (bản mới nhất, thắng các mục dưới khi khác nhau)

Xem trên `rc/1.0.0` @ `3c932dc3` cộng nhánh `fix/100-beast-size`. Ảnh ở `img/alchemist-sign-100/`.

| Mục | Kết quả | Lý do | Ảnh |
|---|---|---|---|
| TC-097-5-8 · màu và hình chiêu Dược Sĩ | **ĐẠT** | D-1: chiêu Độc mốc 30 và 50 hết hồng, mốc 50 nhìn rõ bé và ô báo nguy. D-2: bốn chùm của Ống Phun có hai vòng sương hồng kèm dấu cộng trước mặt, rõ khoảng 0,2 giây rồi mờ dần; đủ để bé biết nút có tác dụng | `v101-hank-truoc-sau-667`, `v101-doc30-667-on`, `v101-suong-ong-phun-667-on` |
| TC-099-3-6 · sói và trúng đòn | **ĐẠT** | Sói hổ phách, bờm kem, mắt vàng, dấu chân sáng; hàm nanh và tia chớp lúc cắn, không máu. Khác hẳn ô cam báo nguy về hình và sắc | `soi-trong-game-667` |
| TC-099-7-7 · 13 món bộ Bạn Thú | **ĐẠT phần hình** | 13 hình khác nhau, cùng ý dấu chân, vuốt, lông; đọc được ở 44 px. Trong Balo, vương miện, mũi tên và số cấp che góc hình (chung mọi nghề): mũ, nhẫn, trượng khó đọc nhất. Việc che thuộc thẻ hình Balo của Charlie | `bo-thu-13-mon`, `bo-thu-trong-balo-667` |
| TC-099-10-4 (B-1) · thú ≤ 1 ô | **ĐẠT phần sói, chim** | Mọi khung sói, chim ≤ 64 × 64, bảng dưới. Tester chạy lại ca để đóng lỗi | `soi-chim-truoc-sau`, `chim-trong-game-667` |
| Cột đá thay bù nhìn lúc hình chưa tới (Phòng Thử) | **ĐẠT, giữ cột đá** | Đứng đúng ba chỗ của bù nhìn, cùng bệ kim loại nên đọc là đồ của phòng. Bóng xám dễ bị hiểu là hình hỏng | `phong-thu-cot-da` |

**Cỡ khung sói, chim** (rộng × cao lớn nhất trong các khung, tính cả bóng và quầng sáng, đơn vị điểm của map):

| Clip | Trước | Sau |
|---|---|---|
| `wolf_run` ngang | 72 × 61 | 63 × 55 |
| `wolf_bite` ngang | 68 × 59 | 59 × 53 |
| `wolf_bite` xuống | 50 × 68 | 44 × 60 |
| `bird_idle` | 73 × 77 | 63 × 61 |
| `bird_spawn` | 71 × 79 | 61 × 63 |
| `bird_act` | 66 × 79 | 57 × 63,5 |

Số trước cao hơn báo cáo thử vì tính cả bóng dưới đất. Sói thu còn 87,5 %, chim 87 % và bay thấp xuống 6 điểm; neo chân và bóng giữ nguyên chỗ. 136 khung còn lại của tờ thú không đổi một điểm ảnh.

**Lõi vàng của chiêu Độc mốc 30: nên giảm, không chặn ký.** Chơi thường lõi chỉ đặc khoảng 0,1 giây, sau 0,35 giây là hết, mặt bé vẫn hở. Bật giảm chuyển động thì lõi đứng nguyên khoảng 0,5 giây trên ngực bé, nên làm trong như mốc 50. Số này **không đổi được trong `skillFx.json`**: độ đục nằm ở hàm `faint` của `src/game/view/skillProgView.ts`, còn màu lõi dùng chung với vòng và cỡ lõi đã ở mức sàn của bài kiểm. Đề xuất cho Dev: `id.startsWith('kit_alchemist_doc_50')` thành `/^kit_alchemist_doc_[35]0/.test(id)`. Đã thử lúc chạy, chưa sửa mã: nhìn rõ bé, vòng lime vẫn đủ (`v101-doc30-667-rm` so với `-rm-de-xuat`; chuyển động thường: `-on-de-xuat`).

Chưa kiểm ở v1.01: máy thật; bạn đứng trong chùm khi chơi chung; sói, chim ở khổ 932×430. Còn thấy: clip tan chung `vanish_small` (chỉ dấu chân sáng, không có thân thú) rộng 68 × 86, không nằm trong lỗi B-1 nên không đổi.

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
| v1.01 | 2027-01-02 | Ca 5-8 đạt; ký 3-6, 7-7, cỡ sói / chim, cột đá Phòng Thử; đề xuất làm trong lõi Độc 30 | (Designer) Dom, K-260101-165 |
| v1.00 | 2027-01-01 | Bản đầu: ký 5 ca, rà 16 014 khung, biểu tượng Hồi Bóng | (Designer) Dom, K-260101-145 |
