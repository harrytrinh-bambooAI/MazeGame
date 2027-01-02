Phiên bản: v1.09 · 2027-01-03 · (PO) Mia · thẻ K-260101-497

# Sổ tay ngày deploy 1.0.3

Đang chạy thật: **0.9.6**. Bản sẽ lên: 1.0.3 (chưa gắn nhãn; mã `origin/wip/103-next` @ `dea8b13f` lúc viết). Bản lùi: `rollback/1.0.0-safe` @ `64520700`. Lệnh dừng deploy của chủ dự án còn hiệu lực tới khi xong 1.0.3.

**Trạng thái:** «Đạt» = có bằng chứng ghi ở cột cuối · «Chưa» = thiếu việc hoặc thiếu bằng chứng · «Chờ Harry» = chỉ chủ dự án gỡ được. Bài chạy trên bản giữa chừng chỉ là chạy thử; kết quả chính thức phải trên bản ứng viên cuối.

## 1. Bảng cổng

| # | Điều kiện | Cách kiểm | Ai | Trạng thái | Bằng chứng · thẻ gốc |
|---|---|---|---|---|---|
| C01 | G1: bản lưu 0.9.6 mở thẳng 1.0.3, đủ bé, đồ, vàng | Chạy bài nâng bản lưu trên bản ứng viên | QC, Justin | Chưa | Có bài và dữ liệu mẫu (`bagAndMigration.test.ts`, `save-v096-v4.json`), chưa có kết quả trên bản cuối · K-251231-794 |
| C02 | G2: app 0.9.6 đã cài tự lên bản mới | Điện thoại thật Android, iPhone, bản xem thử https; bấm 🔄 một lần; đủ bé, đồ, vàng | Tester | Chưa | **CHƯA ĐẠT.** Phần máy chủ đạt trên trình duyệt: máy còn 0.9.6 không đè được bản mới, 3/3 (`review/K-473.md`, Chromium, máy chủ tại chỗ). Phần app chờ K-260101-465 đợt 3. Điện thoại thật chưa thử |
| C03 | G3: máy cũ chơi chung máy mới; độ trễ bản đồ hai máy, cả lúc hạ trùm | 2 máy thật, máy tải thấp | Tester, Ben | Chưa | Chạy thử với máy 1.0.2 thật trên máy bàn: K-2-4-1, 2-4-2, 2-5-1 đạt 3/3 (`review/K-432.md`); hai máy thật và độ trễ chưa đo · K-251231-940, K-260101-94 |
| C04 | G4: máy chủ lên trước hoặc cùng app; gói lưu trên 512 KB lưu được, kéo 3.000 món về đủ; bản lùi nhận được gói nén | Redis riêng trước deploy; ngày deploy trên bản chưa gắn tên miền, ID thử (mục 2a) | Justin, Ben, Jarvis | Chưa | Đạt thử trên Redis riêng: 3.000 món, nén 25.954 B, kéo về đủ (`review/K-448.md`, nhánh chưa gộp); chưa chạy ở bản xem thử; bản lùi nhận gói nén chưa ghi · K-251231-975 |
| C05 | Chạy với cờ mặc định: đúng cấu hình sẽ deploy (trò ở PLAN mục 0 khoá / tắt) | Chạy ca chặn trên bản ứng viên, không công tắc thử | Tester | Chưa | Thẻ 326 chạy thử: 66 ca, 61 đạt, 5 đỏ (`review/K-432.md`); nút đổi đồ ở sảnh thò ngoài lề an toàn đang sửa (K-260101-459); chưa chạy trên bản ứng viên |
| C06 | G6: golden và bitparity so v0.9.6 | Chạy trên bản ứng viên | Ben | Chưa | Đạt trên `6ad2bbbd` (38 đạt, 3 bỏ qua, `review/K-370.md`), chưa chạy trên bản cuối |
| C07 | G7: dung lượng, thời gian vào Làng ≤ 0.9.6 + 10 %, 30 khung/giây với 3 bé (6 bé chuyển 1.0.4) | Điện thoại yếu thật | Helen | Chưa | Bộ nhớ hình nghề đã giảm còn 78,5 MB (K-260101-168, đã gộp); thời gian vào Làng chưa đo · K-251231-953 |
| C08 | G8: có bản lùi dựng sẵn, lùi không mất nhân vật | Bài dữ liệu đi về, phòng lẫn bản | Jarvis, QC, Justin | Đạt | Bản lùi nay ở `64520700` (v1.0.0 + vá V-1, thêm vá lưu; soát **Đạt**, `review/K-440.md`); dữ liệu đi về đủ ở `fe151cba` (`review/K-331.md`) · K-260101-396, 439 |
| C09 | G9: an toàn trẻ và hồi quy | Soát trên điện thoại, bản ứng viên | Mia, Tester | Chưa | Chưa soát trên bản cuối |
| C10 | G10: máy cũ không đè bản lưu mới | Bài hai máy cùng ID, một máy còn 0.9.6 (như K-174 mục 6): bản máy mới trên máy chủ giữ nguyên (PD-1219) | Tester, Ben | Chưa | **CHƯA ĐẠT.** Phần máy chủ đạt trên trình duyệt (`review/K-473.md` ca a, b, c, d, f); phần app (nhập lại ID, `US-103-NHAP-ID.md`) chờ K-260101-465 đợt 3 |
| C11 | G11: không quá 8 cờ mạng | Bài đếm cờ | Justin, Tester | Chưa | Đạt thử: bật hết công tắc là 8/8, máy 0.9.6 vẫn đọc (`review/K-448.md`). **Hết chỗ:** thêm một cờ nữa là hỏng; chạy lại trên bản ứng viên |
| C12 | G12: các cờ **mở ở 1.0.3**, 6 nghề × 5 vùng × 1 / 3 bé (phần 6 bé và cờ khoá chuyển 1.0.4) | Máy rảnh | Helen | Chưa | Chưa chạy |
| C13 | G13: bản lưu ≤ 70 % trần; tin mạng lúc dồn quái, phòng 3 bé | Bản lưu: Redis riêng. Tin mạng: máy chủ phòng chạy trên máy phát triển, 4 bé (không cần kho dữ liệu) | Justin | Chưa | Bản lưu đạt thử: 3.002 món, 31,4 % trần thô, 28,5 % trần nén (`review/K-448.md`); tin mạng lúc dồn quái chưa đo; máy iOS < 16.4 gửi thô: đã sửa, `PUT` đúng token nhận tới 4 MB (K-260101-451, `f50d0d68`, PD-1222) |
| C14 | G14: tắt nhanh từng tính năng đang mở; trò khoá không mở được bằng cách thường | Thử từng công tắc | Dev FE | Chưa | Đạt mức đơn vị 11/11 (`review/K-448.md`, `review/K-278.md`); Làng 5 vùng và gọn mắt **chỉ tắt bằng lùi bản** (PD-1213); chưa bấm thử trên app |
| C15 | G15: chạy toàn bộ test ở 1.0.0 và 1.0.3 | Trả lời H-58 | Harry, rồi QC | Chờ Harry | Mặc định: không chạy toàn bộ |
| C16 | G16: lùi sau khi đã lên 1.0.3 không kẹt, danh sách bé không trống | 3 đường nâng / lùi trong trình duyệt | Justin, Hank | Đạt | Chromium: nhận bản lùi ở lần mở đầu, đủ hai bé (`review/K-400.md`, thử với `fe151cba`; `64520700` chỉ thêm vá lưu). iOS chưa thử (xem C27) |
| C17 | Lệnh ghi nguyên tử, cả trường hợp bị từ chối | (a) Redis riêng trước deploy; (b) ngày deploy: bản chưa gắn tên miền, một ID thử mới, chỉ qua app và API của game (mục 2a) | Justin chạy, Tester soát | Chưa | (a) đạt: ghi nguyên tử 18/18, đường lùi khi cấm lệnh `EVAL` (`review/K-448.md`); (b) chưa chạy. Không tạo kho thử, vẫn chung `sos-gm2-kv` (H-61 đóng, PD-1220) |
| C18 | Hạn dung lượng nơi deploy đủ cho bản khoảng 283 MB | Tải bản production chưa gắn tên miền (`--skip-domain`, thẻ 447; mục 2a) | Harry, Jarvis | Chưa | **Chưa kết luận** (`review/K-463.md`): trần 100 MB không đọc được từ mã; bản 1.0.3 có khoảng 252 MB tệp mới. Thử tải thật, không đổi tên miền (`--skip-domain`), ở thẻ 447 · gói Hobby (PD-1215) |
| C19 | Các lỗi chặn đã sửa mã được kiểm lại trên bản ứng viên | Như C01, C03 | Tester | Chưa | K-251231-936, 956, 964, 967, 972, 982, 989, K-260101-03: sửa xong, chưa kiểm lại trên bản cuối |
| C20 | iPhone / iPad dưới iOS 16.4 với bản lưu lớn; app lùi bản có hiện 🔄 | Thử tay | Dev, Tester | Chưa | K-251231-991 (mức thấp) |
| C21 | Đổi nghề ≤ 2 giây trên điện thoại thật | Đồng hồ bấm giờ | Tester hoặc Harry (việc H4) | Chưa | Máy không GPU đo 5–7 giây · K-260101-135 |
| C22 | Từ lúc thắng tới màn kết quả ≤ 1,5 giây trên điện thoại yếu | Đo; quá thì sửa trước khi deploy | Tester | Chưa | Đã sửa mã: hiện kết quả trước, sao lưu sau (K-260101-409, soát Đạt ở K-416); **chưa đo trên điện thoại** · K-260101-153 |
| C23 | Trần phòng 3 bé ở máy chủ khi chưa mở đội 4–6 | Đặt `ROOM_CAP_MAX=3` lúc deploy máy chủ | Jarvis | Chưa | Làm ở bước 2 mục 2 · K-260101-201 |
| C24 | Lỗi C-2 (bé có sóng lại thì đứng im) đã vá | Soát độc lập | Justin, Ben | Đạt | 1.0.1, 1.0.2, 1.0.3 đều Đạt (`review/K-370.md`) |
| C25 | 374 ca chặn (theo `M4-103.md` v1.18, `docs/tc-093` @ `f9fa7ca7`, lúc 03/01) có kết quả trên bản ứng viên | Bảng chạy | QC, Tester | Chưa | Chưa có bản ứng viên nên cả 374 ca phải chạy (lại) trên bản đó; kết quả trên mã cũ không chép sang. Số đổi theo M4-103, đếm lại ở đó. W-1-6 là nợ đã biết (mục 1c), sẽ sang 1.0.4, không chặn deploy |
| C26 | Khi lùi, máy chủ tài khoản đi theo bản lùi vẫn đọc, ghi được bản lưu của 1.0.3 | Redis riêng trước deploy; ngày deploy: bản lùi dựng chưa gắn tên miền, đọc và ghi đúng ID thử (mục 2a) | Justin | Chưa | Đạt thử ở bài hai cây mã (`review/K-406.md`); còn thử trên kho thật bằng ID thử. Lùi web là lùi luôn máy chủ tài khoản |
| C27 | Nâng và lùi trên iPhone / iPad thật (app đã cài) | Một vòng trên bản xem thử | Tester, Harry | Chưa | `review/K-400.md`: rủi ro còn lại chính |
| C28 | 23 tệp kiểm nặng chạy đủ trên bản ứng viên | Chạy lúc máy rảnh (thẻ 456), không chạy chung khi máy đang tải nặng | Jarvis, Tester | Chưa | Bắt buộc; chưa chạy trên bản ứng viên |

**Đếm 03/01 (K-486): 3 Đạt · 24 Chưa · 1 Chờ Harry** (28 dòng), trong đó C02 và C10 đang đỏ (phần app, chờ K-465 đợt 3).

## 1b. Ai gỡ được (phạm vi mới, PD-1206)
Không cổng nào về dữ liệu của bé bị bỏ: C01, C02, C04, C08, C10, C13, C16, C17, C19, C20, C26, C27 giữ nguyên.

| Nhóm | Cổng | Ghi chú |
|---|---|---|
| Cần chủ dự án trả lời | C15 (H-58) | làm đầu tiên |
| Cần điện thoại / iPad thật | C02, C03, C07, C20, C21, C22, C27, và H1..H5 | gộp một buổi |
| Đội tự làm được ngay | C01, C05, C06, C09, C10 (kho giả cục bộ), C11, C12, C14, C19, C25 | chạy trên bản ứng viên |
| Đội làm được trước ngày deploy hoặc khi có bản chưa gắn tên miền | C04, C17, C18, C26, C13 | C13 không cần kho dữ liệu; C04, C17, C26 thử thật bằng ID thử ở bước 3 |
| Làm lúc deploy | C23 | đặt `ROOM_CAP_MAX=3`, giữ đội 4–6 bé khoá |

## 1c. Biết trước, chưa sửa ở 1.0.3

1. **Mất thưởng một ván (K-494, sửa ở 1.0.4, PD-1229):** khách rớt mạng đúng lúc đội thắng, đội trưởng bấm 🚪 hoặc đóng app trước khi khách về (đội 2 máy, hoặc mọi bạn còn lại đều rời). Khách không nhận thưởng ván đó; bé, đồ, vàng đã có giữ nguyên. Bản 1.0.2 cũng vậy.
2. **Máy đầy bộ nhớ, bé chỉ thấy 📶 (B-4):** bé phải nhập lại ID mà máy không lưu nổi bản từ máy chủ (hoặc trùng tên bé khác trên máy) thì chưa vào được, game chỉ báo «📶 Chưa có mạng» dù mạng tốt. Đồ vẫn an toàn trên máy chủ; dọn bộ nhớ hoặc chơi trên máy khác. Đi cùng phần app của thẻ 465.

## 2. Thứ tự ngày deploy

Chọn giờ không ai đang chơi. Bước nào không đạt dấu hiệu thì **dừng, không làm bước sau**.

| Bước | Làm | Dấu hiệu đạt | Dừng khi |
|---|---|---|---|
| 0 | Soát bảng mục 1; chốt bản ứng viên; bản lùi đã đẩy và **Đạt** (`fix/rb-save-guards`, mục 3); Harry làm việc H1 (tạo bé Thử trên bản đang chạy) | Không còn «Chưa» nào mà Harry chưa chấp nhận bằng lời; C08, C16 Đạt | Còn C01, C02, C18, C28 hoặc bản lùi chưa đạt, hoặc phần Redis riêng của C04, C17, C26 chưa đạt (phần thử thật làm ở bước 3) |
| 1 | Đổi mục CHANGELOG, đặt số 1.0.3, gắn nhãn; `npm run release:check`; build từ một worktree sạch đúng nhãn | Lệnh kiểm và build sạch | Đỏ, hoặc mã khác bản đã kiểm |
| 2 | Deploy **máy chủ phòng trước** từ đúng nhãn (`fly deploy --ha=false --remote-only`), đặt `ROOM_CAP_MAX=3` | Máy chủ chạy; hai máy 0.9.6 vẫn mở phòng và chơi được | Máy cũ không vào được phòng: deploy lại máy chủ phòng bản trước |
| 3 | `npm run deploy:vercel -- --dry-run`, chép lệnh, thêm `--skip-domain`, chạy (bản production **chưa gắn tên miền**, trang cũ vẫn phục vụ bé). Kiểm theo mục 2a | Không có dòng `Skipping file`; màn chào ghi **v1.0.3**; đủ 4 việc ở mục 2a | Một việc không đạt: **không** gắn tên miền, dừng deploy; trang cũ vẫn chạy |
| 4 | Gắn tên miền cho đúng bản vừa kiểm: `npx vercel promote <URL-vừa-tạo>` (web và máy chủ tài khoản lên cùng lúc) | Trang thật ghi **v1.0.3**; bé thử đăng nhập và lưu được | Màn trắng, không lưu được, sai số bản |
| 5 | Harry làm H2..H5 | Bé Thử còn đủ; chơi chung được | Danh sách trống, mất đồ hoặc vàng, không vào được ván |
| 6 | Gửi lời nhắn mục 5 cho bố mẹ | Đã gửi | Chưa qua bước 5 thì chưa gửi |
| 7 | Theo dõi một ngày: phòng, lưu, lời báo của nhà | Không có báo mất dữ liệu | Có một báo mất dữ liệu: lùi ngay (mục 3) |

### 2a. Kiểm dữ liệu khi không có kho thử (PD-1220)

Bản chưa gắn tên miền dùng **kho thật** `sos-gm2-kv` (`review/K-463.md`). Mọi bản xem thử có đăng nhập tài khoản cũng coi như chạm kho thật và theo cùng luật.

Một ID THỬ mới, tên bé «Thu», làm bằng app, API của game chỉ dùng khi app không làm được:
1. Tạo tài khoản và bé.
2. Chơi một đoạn, lưu: báo `saved:true`.
3. Mở cửa sổ thứ hai cùng ID rồi lưu ở cửa sổ cũ (lệch số): **bị từ chối**, bản mới còn nguyên.
4. Đóng hẳn, nhập lại ID: đủ bé, đồ, vàng.

**Cấm:** lệnh quét hoặc xoá hàng loạt trên kho chung; đụng khoá ngoài tiền tố `mcas_`; dùng ID thật của bé; đọc env. Tài khoản thử để lại trong kho, không dọn bằng lệnh. Trang hỏi đăng nhập Vercel thì chủ dự án đăng nhập trên máy mình, không tắt bảo vệ.

**Rủi ro còn lại (chấp nhận theo H-61):** lần đầu mã 1.0.3 chạm Upstash thật là trên kho chung với SOS GM2 và với dữ liệu thật của các bé; qua app không biết kho thật chạy đường `EVAL` hay đường lùi (đường lùi không nguyên tử giữa nhiều máy chủ); gói 3.000 món mới thử trên Redis riêng.

## 3. Bước lùi

1. **Không** dùng nút lùi tức thì (Instant Rollback) của Vercel: nó trả về 0.9.6 và danh sách bé **trống**.
2. **Không** lùi về 0.9.6, 0.9.7, 0.9.8. Bé tạo thêm ở các bản đó mất khi tải lại. Dữ liệu 1.0.3 vẫn nằm trên máy, lên lại 1.0.3 thì đọc được.
3. Giữ máy chủ phòng đang chạy (bản lùi nối được, thử trên máy phát triển).
4. Deploy web từ worktree sạch của nhánh lùi:
   ```
   git fetch origin && git worktree add ../mca-lui origin/rollback/1.0.0-safe
   cd ../mca-lui && npm ci
   npm run deploy:vercel -- --dry-run
   npm run deploy:vercel
   ```
   (Cần đã đăng nhập và liên kết đúng dự án trang thật ngay trong thư mục đó; kiểm tên dự án trước khi chạy.)
5. Dấu hiệu đạt: màn chào và Cài đặt ghi **v1.0.0-safe**; bé Thử còn đủ.
6. Dặn người lớn: có mạng, **đóng hẳn app** (vuốt bỏ khỏi danh sách app đang chạy) rồi mở lại. Không xoá dữ liệu trang, không gỡ app.
7. Bản lùi bỏ lượt dở của bốn nhiệm vụ đội mới và không hiện tên danh hiệu mới; bé, đồ, vàng giữ nguyên.
8. Bé rớt khỏi ván đội, đội xong nhiệm vụ Rừng «Hai Đèn» lúc bé vắng, bé về bằng bản lùi: **không có thưởng** của lượt đó, lên lại 1.0.3 cũng không còn. Nhiệm vụ chưa ghi là xong nên chơi lại vẫn nhận được; bé, đồ, vàng giữ nguyên (`review/K-391.md` Th-1; chỉ xảy ra khi công tắc Hai Đèn đang mở, PD-1198).
9. **Phải Đạt trước deploy:** nhánh `fix/rb-save-guards` (thẻ 474, đang làm) mang sửa 413 và chốt `sv` sang bản lùi; đạt rồi thì lùi bằng commit đó, ghi số commit vào đây. Bản `64520700` hiện chưa có sửa 413: sau khi lùi, máy không nén được mà bản lưu trên 512 KB lại bị từ chối (K-451-BEN). Nếu mang phần máy chủ K-465 sang nhánh lùi thì **phải mang cả dòng app gửi `sv`**, nếu không bản lùi nhận 409 và tự khoá bé (K-465-BEN B-2).

## 4. Việc Harry làm trên điện thoại / iPad thật

**Bé chơi hai máy (ngày deploy):**
1. Đóng hẳn game rồi mở lại trên **CẢ HAI máy** trước khi cho bé chơi.
2. Màn chào hai máy đều phải ghi **v1.0.3**. Máy còn số cũ thì chưa cho chơi: phần chơi trên đó sẽ mất, game không báo.

**Harry phải làm (tính tới 03/01):**
1. Trả lời **H-58** (có chạy toàn bộ test không; mặc định không). H-61 đã đóng 03/01: không tạo kho riêng.
2. Trước ngày deploy: việc H1 (tạo bé «Thử» trên bản đang chơi).
3. Ngày deploy: việc H2–H5, cần một iPad và một điện thoại.
H-70 đã xong; dự án thừa «rel096» đã xoá 03/01 (H-52). Dời kho dữ liệu nằm ở backlog, chưa xếp bản.

Chỉ dùng bé thử, đặt tên «Thử». Mỗi việc không quá 2 phút. Làm trên cả iPad và một điện thoại.

| # | Khi nào | Làm gì | Đúng là |
|---|---|---|---|
| H1 | Trước khi deploy | Mở game đang dùng, tạo bé «Thử», vào một màn, nhặt ít vàng, đóng hẳn game | Bé «Thử» có trong danh sách |
| H2 | Ngay sau deploy | Có mạng, mở game, thấy 🔄 thì bấm; xem số bản | Ghi 1.0.3, bé «Thử» còn đủ vàng và đồ |
| H3 | Sau H2 | Đóng hẳn game, tắt mạng, mở lại | Vẫn vào được, bé còn |
| H4 | Có mạng lại | Đổi nghề cho bé «Thử», đếm giây | Xong trong khoảng 2 giây |
| H5 | Có hai máy | Hai bé thử vào chung một phòng, đi một đoạn, một máy tắt mạng 10 giây rồi bật | Cả hai thấy nhau và đi được |

Một câu cần trả lời trước ngày deploy (trả lời trên điện thoại được): **H-58** có chạy toàn bộ test không.

## 5. Lời nhắn cho bố mẹ

> Game vừa có bản mới 1.0.3. Nhờ bố mẹ cập nhật **tất cả máy trong nhà cùng một lúc**:
> 1. Nối mạng.
> 2. **Đóng hẳn game** (vuốt bỏ khỏi các app đang chạy) rồi mở lại. Thấy nút 🔄 thì bấm.
> 3. Xem màn chào **mọi máy** đều ghi 1.0.3 rồi mới cho bé chơi; máy còn số cũ thì phần chơi trên đó sẽ mất.
>
> Nếu danh sách bé trống: **đừng xoá dữ liệu trang web, đừng tạo bé mới**, nhắn lại cho chúng tôi. Máy chưa cập nhật có thể không chơi chung được với máy đã cập nhật.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Bản đầu: 27 dòng cổng, thứ tự deploy, bước lùi, việc của Harry, lời nhắn | (PO) Mia, K-260101-402 |
| v1.01 | 2027-01-02 | mục 3 +dòng 8 mất thưởng khi lùi (K-391 Th-1) | (PO) Mia, K-260101-413 |
| v1.02 | 2027-01-02 | phạm vi mới: C05, C07, C12, C13, C14, C22, C25; +mục 1b | (PO) Mia, K-260101-435 |
| v1.03 | 2027-01-03 | trạng thái cổng theo K-440, K-448, K-432, K-278; C18 đổi cách kiểm; bản lùi `64520700`; +mục việc của Harry | (PO) Mia, K-260101-458 |
| v1.04 | 2027-01-03 | C02, C10 chưa đạt (K-174, chờ 465); C18 chưa kết luận (K-463); rel096 đã xoá | (PO) Mia, K-260101-465 |
| v1.05 | 2027-01-03 | H-61 đóng, không có kho thử: C17, C04, C13, C26 đổi cách kiểm; bước 3-4 `--skip-domain` rồi `promote`; +mục 2a; 3 Đạt / 23 Chưa / 1 Chờ Harry (PD-1220) | (PO) Mia, K-260101-471 |
| v1.06 | 2027-01-03 | 332 ca chặn; C13 sửa 413; mục 3 +dòng 9 (`sv`, 413) | (PO) Mia, K-260101-476 |
| v1.07 | 2027-01-03 | +việc cho bé hai máy; C02, C10 theo K-473; 368 ca; +C28 (23 tệp nặng); bản lùi phải Đạt | (PO) Mia, K-260101-486 |
| v1.08 | 2027-01-03 | C25: 372 ca theo M4-103 lúc 03/01 | (PO) Mia, K-260101-491 |
| v1.09 | 2027-01-03 | +mục 1c (K-494, B-4); C25 374 ca, W-1-6 là nợ | (PO) Mia, K-260101-497 |
