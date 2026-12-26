# TC · ACC · Tài khoản User ID (Vercel Functions + Upstash Redis)
Phiên bản: v1.00 · 2026-12-26 · (QC) Helen (QT-1) · thẻ K-251226-70

Phạm vi: quyết định ACC-02 (ID 1 chữ + 4 số, đăng nhập chỉ bằng ID), ACC-03 (PIN để sau), ACC-04 (sửa theo REVIEW-ACC-RESPAWN-01), ACC-05 (giữ `name`), ACC-06 (lưu ở Upstash Redis, API chạy Vercel Functions). Nguồn: `.claude/DECISIONS.md` dòng ACC-02..06; `Docs/platform/ACCOUNT-API.md` v1.01 (Justin sẽ nâng v1.02, các con số bên dưới theo v1.01, soát lại khi v1.02 ra); `Docs/platform/REVIEW-ACC-RESPAWN-01.md`; `tests/e2e/account_id.spec.ts` (4 ca hiện có).

Quy ước cột: **Mức** High/Med/Low. **Cách chạy**: `E2E` = Playwright tự động (cột ghi tệp/ca spec hiện có, hoặc "cần spec mới" cho Dev viết); `API` = gọi trực tiếp /api/accounts bằng curl hoặc test Vitest của handler (tự động được, không cần UI); `Thủ công` = chạy tay trên Vercel preview (có Redis thật). Kết quả gần nhất do Tester cập nhật; QC chưa chạy gì ở bản này.

Giá trị mặc định dùng trong bước: `$O` = Origin cho phép (domain Vercel preview); `$B` = `https://<preview>.vercel.app`. Đếm "sai" gồm: ID không tồn tại, sai mẫu, token sai.

## 1. Đăng ký (ACC-02)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-01-1 | ACC-02 | Đăng ký tên cho ID đúng dạng | Máy chưa có người chơi, có mạng | 1. Nhập tên "Kem" 2. Bấm đăng ký | Màn hiện ID to dạng `K` + 4 số (vd K4821), khớp `^[A-Z]\d{4}$`; chữ = chữ đầu tên viết hoa | High | E2E · account_id.spec.ts › đăng ký thấy ID (667×375 và 932×430) | TBD · Anna · chưa chạy |
| TC-ACC-01-2 | ACC-02 | Màn ID: đọc to, nhắc nhớ, xem lại | Vừa đăng ký xong | 1. Quan sát màn ID 2. Bấm 🔊 3. Thoát, vào Cài đặt xem lại ID | Có ID to + giọng đọc tự động + nhắc "nhớ ID này"; 🔊 đọc lại; Cài đặt hiện đúng ID đó; không cuộn dọc ở 667×375/932×430, nút ≥ 44 px | High | E2E (ID + Cài đặt) + Thủ công (nghe giọng đọc trên điện thoại thật) | TBD · Anna · chưa chạy |
| TC-ACC-01-3 | ACC-02 | Tên có dấu và tên bắt đầu bằng ký tự đặc biệt | Có mạng | 1. API: POST name "Đào" 2. POST name "Ánh" 3. POST name "123" hoặc "😀" | "Đào" → `D####`, "Ánh" → `A####`; tên không có chữ cái → chữ `B` (theo API doc), vẫn 201 | Med | API | TBD · Anna · chưa chạy |
| TC-ACC-01-4 | ACC-02 | Kiểm tên rỗng, quá dài, sai kiểu | — | 1. POST name "" 2. name 25 ký tự 3. name là số/object 4. body không phải JSON | Cả 4 → 400 `bad_request`; không tạo tài khoản (đếm tài khoản không đổi) | Med | API | TBD · Anna · chưa chạy |
| TC-ACC-01-5 | ACC-02 | ID duy nhất khi nhiều người cùng chữ | Có mạng | 1. API: POST 50 lần với tên "Kem" (có song song 10 yêu cầu cùng lúc) | 50 ID khác nhau đều bắt đầu `K`; không có cặp trùng; mỗi ID GET được đúng tên | High | API | TBD · Anna · chưa chạy |
| TC-ACC-01-6 | ACC-02 | Hết số của một chữ | Giả lập: đặt sẵn 10 000 khoá chữ `Z` (hoặc cấu hình trần thấp để test) | 1. POST name "Zed" | 409 `letter_full`; app báo thân thiện (📶/icon, không hiện ID); chữ khác vẫn đăng ký được | Low | API (cần seed Redis, Dev hỗ trợ) | TBD · Anna · chưa chạy |
| TC-ACC-01-7 | ACC-02, ACC-05 | Tên chỉ là tên hiển thị, không dữ liệu khác | Có mạng | 1. POST name+save 2. Đọc bản ghi trong Redis (Upstash console) | Bản ghi chỉ có `id, name, save, updatedAt, tokens(băm)`; không có IP, không email/thiết bị | High | Thủ công (cần quyền xem Redis) | TBD · Anna · chưa chạy |

## 2. Đăng nhập chỉ bằng ID (ACC-02, ACC-03, ACC-05)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-02-1 | ACC-02, ACC-05 | Nhập ID đúng vào đúng nhân vật | ID đã đăng ký ở máy A (có vàng/đồ) | 1. Trình duyệt mới (máy B) nhập ID | Vào đúng nhân vật: tên, vàng, đồ giống máy A; không hỏi PIN hay thông tin khác | High | E2E · account_id.spec.ts › máy chủ: đăng ký ở máy A, nhập ID ở máy B | TBD · Anna · chưa chạy |
| TC-ACC-02-2 | ACC-02, ACC-04 | ID không tồn tại: báo trung tính | Có mạng | 1. Nhập ID đúng mẫu nhưng chưa có (vd Q0000) | Báo "không tìm thấy" bằng icon + chữ ngắn; không nói "sai/đúng một phần"; 404 `not_found` | High | E2E · account_id.spec.ts › ID sai (nằm trong ca 667/932) | TBD · Anna · chưa chạy |
| TC-ACC-02-3 | ACC-02 | Sai mẫu ID | — | 1. Nhập "K12", "KK1234", "12345", "K 4821", chuỗi rỗng 2. Chuỗi có ký tự `%` hoặc `%E0%A4%A` | Không gọi mạng với ID rỗng; còn lại báo không tìm thấy; riêng chuỗi `%` hỏng trả 404 (không 500) | Med | E2E (nhập tay) + API (decode lỗi → 404, REVIEW A-7) | TBD · Anna · chưa chạy |
| TC-ACC-02-4 | ACC-02 | ID gõ thường vẫn vào | ID `K4821` tồn tại | 1. Nhập "k4821" | Vào đúng nhân vật K4821 | Med | E2E + API | TBD · Anna · chưa chạy |
| TC-ACC-02-5 | ACC-02 | Gõ nhầm O/I/L ở phần số (đề xuất REVIEW C-4) | ID `K4801` tồn tại | 1. Nhập "K48O1" 2. Nhập "K48l1" | Đề xuất: coi như K4801. CHƯA CÓ quyết định chốt (xem câu hỏi mơ hồ Q-3); nếu không làm thì phải báo không tìm thấy và không phát sinh lỗi khác | Low | Thủ công | TBD · Helen · chờ quyết định |
| TC-ACC-02-6 | ACC-02 | Đăng nhập không bật PIN | ACC-03 chưa nối | 1. Mở góc phụ huynh 2. Tìm tuỳ chọn PIN 3. Đăng nhập bằng ID | Chưa có tuỳ chọn PIN trong luồng; đăng nhập chỉ cần ID; code `accountPin.*` không được gọi | Low | E2E (kiểm không có phần tử PIN) | TBD · Anna · chưa chạy |
| TC-ACC-02-7 | ACC-02 | Đăng nhập trên máy B không làm mất phiên máy A | A và B cùng ID | 1. B nhập ID 2. A tiếp tục chơi và lưu | Cả hai vẫn lưu được (mỗi máy một token); A không bị đăng xuất | High | E2E hai context | TBD · Anna · chưa chạy |

## 3. Khoá đoán ID (ACC-02, ACC-04)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-03-1 | ACC-02, ACC-04 | 10 lần sai/phút/IP thì khoá 5 phút | IP sạch, có ID K4821 thật | 1. GET 10 ID không có trong 60 giây 2. GET K4821 (ID đúng) | Lần 11 trở đi 429 `try_later`, kể cả ID đúng; UI báo "chờ chút" bằng icon, không lộ lý do | High | E2E · account_id.spec.ts › chặn tạm + API | TBD · Anna · chưa chạy |
| TC-ACC-03-2 | ACC-02, ACC-04 | Hết khoá sau 5 phút | Đang bị khoá | 1. Chờ 5 phút (hoặc dùng đồng hồ Redis TTL rút ngắn ở preview) 2. GET ID đúng | 200 và vào được; bộ đếm sai về 0 | High | API (TTL ngắn) + Thủ công (5 phút thật) | TBD · Anna · chưa chạy |
| TC-ACC-03-3 | ACC-04 | PUT token sai cũng tính một lần sai | ID đúng, 9 lần sai trước đó | 1. PUT với token sai 2. GET ID đúng | PUT trả 404; lần sai thứ 10 kích khoá, GET kế tiếp 429 | Med | API | TBD · Anna · chưa chạy |
| TC-ACC-03-4 | ACC-04 | IPv6 gộp theo /64 | Có 2 địa chỉ IPv6 cùng tiền tố /64 (vd `2001:db8:1:2::1` và `::2`) | 1. Gửi 5 sai từ địa chỉ 1 và 5 sai từ địa chỉ 2 (đặt header IP chuyển tiếp của Vercel) 2. Gửi thêm 1 | Tính chung một bộ đếm; lần thứ 11 bị 429; địa chỉ /64 khác không bị ảnh hưởng | High | API (giả lập header `x-forwarded-for`/`x-real-ip`) | TBD · Anna · chưa chạy |
| TC-ACC-03-5 | ACC-04 | Toàn cục ≥ 100 sai/phút thì chậm lại | Nhiều IP khác nhau | 1. 100 lượt sai trong 60 giây từ ≥ 11 IP (mỗi IP < 10) 2. GET ID đúng từ IP sạch | 429 `try_later` cho mọi GET/PUT | High | API (kịch bản script nhiều IP) | TBD · Anna · chưa chạy |
| TC-ACC-03-6 | ACC-04 | Hết chậm khi dưới 100 trong 60 s | Đang trong trạng thái TC-ACC-03-5 | 1. Ngừng gửi 60 giây 2. GET ID đúng | 200 trở lại | Med | API | TBD · Anna · chưa chạy |
| TC-ACC-03-7 | ACC-04 | Bé nhập sai vài lần bình thường không bị chặn oan | IP sạch | 1. Nhập sai 3 lần rồi đúng | Vào được; không hiện chữ khoá | Med | E2E | TBD · Anna · chưa chạy |
| TC-ACC-03-8 | ACC-06 | Bộ đếm sai nằm ở Redis, không trong bộ nhớ hàm | Vercel preview, nhiều lượt gọi | 1. Gửi 10 sai (mỗi lượt có thể rơi vào instance khác) 2. Lần 11 | Luôn khoá đúng ở lần 11, không phụ thuộc số instance (xem thêm TC-ACC-09-1) | High | Thủ công (preview) | TBD · Anna · chưa chạy |

## 4. Đồng bộ 2 máy cùng ID (ACC-02, ACC-04)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-04-1 | ACC-02 | Máy A thêm vàng, máy B mở lại thấy | A và B cùng ID | 1. A nhặt thêm vàng, lưu 2. B mở lại app (về sảnh/title) | B thấy số vàng mới của A | High | E2E · account_id.spec.ts › đồng bộ: A thêm vàng, B mở lại | TBD · Anna · chưa chạy |
| TC-ACC-04-2 | ACC-02 | Bản mới hơn thắng; bản cũ không ghi đè | Máy chủ có save updatedAt=T | 1. PUT updatedAt=T-1000 2. PUT updatedAt=T (bằng) 3. PUT updatedAt=T+1000 | 1–2: 200 `saved:false` kèm save máy chủ; 3: 200 `saved:true`; save máy chủ chỉ đổi ở bước 3 | High | API | TBD · Anna · chưa chạy |
| TC-ACC-04-3 | ACC-02 | KHÔNG ghi đè giữa ván | B đang trong mê cung (đã nhặt vàng/đồ chưa lưu), A vừa đẩy bản mới | 1. A đẩy save mới lên 2. Chờ đủ lâu qua nhịp đồng bộ (và `syncAccounts`) trong lúc B chơi | Trạng thái ván của B (vàng, vị trí, đồ) không đổi giữa ván; chỉ khi B về title/base mới nhận bản mới (nếu mới hơn) | High | E2E (cần spec mới, 2 context) | TBD · Anna · chưa chạy |
| TC-ACC-04-4 | ACC-02, ACC-04 | Sync nền sau 3 s không nhập đè nhân vật đã mở (REVIEW C-3) | Mạng bị làm chậm > 3 s (Playwright route delay 5 s cho GET) | 1. Nhập ID trên máy B 2. Vào sảnh với bản cục bộ 3. Chờ GET trả về | Hết 3 s bé vào bằng bản cục bộ; khi GET về sau, giao diện không bị đè giữa chừng (bỏ nhập hoặc mở lại nhân vật đúng cách, không vỡ UI, không mất vàng vừa nhặt) | High | E2E (cần spec mới, route delay) | TBD · Anna · chưa chạy |
| TC-ACC-04-5 | ACC-02 | Chơi offline rồi đồng bộ khi có mạng | Đã đăng nhập, có token | 1. Tắt mạng, chơi nhận vàng 2. Bật mạng, về title | Bản cục bộ mới hơn được PUT lên; máy khác nhận được vàng đó | High | E2E (setOffline) | TBD · Anna · chưa chạy |
| TC-ACC-04-6 | ACC-04 | Hai PUT đồng thời không để bản cũ thắng | Cùng ID, 2 token | 1. Gửi song song PUT updatedAt=T+10 và T+20 (lặp 20 lần, đảo thứ tự) | Cuối cùng luôn là T+20, bất kể thứ tự đến; không có lần nào bản T+10 ghi đè T+20 | High | API (test đồng thời) | TBD · Anna · chưa chạy |
| TC-ACC-04-7 | ACC-02 | GET khi chưa có save | ID mới đăng ký không kèm save | 1. GET ID | 200 với `save: null`, có `name`, `token`; app mở nhân vật mới theo tên, không lỗi | Med | API + E2E | TBD · Anna · chưa chạy |
| TC-ACC-04-8 | ACC-05 | `name` trả về để máy mới hiện nhân vật | ID có name "Kem" | 1. B nhập ID khi chưa có hồ sơ cục bộ | Nhân vật hiện tên "Kem" đúng; không dữ liệu cá nhân nào khác trong phản hồi | Med | API + E2E | TBD · Anna · chưa chạy |

## 5. Token thiết bị (ACC-04)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-05-1 | ACC-04 | POST và GET đúng ID đều trả token 32 hex | — | 1. POST 2. GET ID đó | Cả hai có `token` khớp `^[0-9a-f]{32}$`; hai token khác nhau | High | API | TBD · Anna · chưa chạy |
| TC-ACC-05-2 | ACC-04 | PUT thiếu hoặc sai token | ID thật | 1. PUT không header 2. PUT `Bearer sai` 3. PUT token của ID khác | Cả 3: 404 `not_found` trung tính (không 401/403 lộ ID tồn tại); save không đổi; mỗi lần tính 1 sai cho IP | High | API | TBD · Anna · chưa chạy |
| TC-ACC-05-3 | ACC-04 | Tối đa 5 token, thu hồi cũ nhất | ID có token t1..t5 | 1. GET lần thứ 6 (nhận t6) 2. PUT bằng t1 3. PUT bằng t2..t6 | t1 bị từ chối (404); t2..t6 PUT được | High | API | TBD · Anna · chưa chạy |
| TC-ACC-05-4 | ACC-04 | Máy mới nhập ID tự nhận token, vẫn "chỉ cần ID" | ID đã có | 1. Xoá toàn bộ dữ liệu trình duyệt 2. Nhập ID 3. Chơi và lưu | Có token mới tự động; PUT thành công; người chơi không phải nhập gì thêm | High | E2E | TBD · Anna · chưa chạy |
| TC-ACC-05-5 | ACC-04 | App mất token vẫn lấy lại | Máy A có ID, xoá riêng khoá token trong localStorage | 1. Mở app, lưu game | App GET lại lấy token mới rồi PUT được; không báo lỗi cho bé | Med | E2E | TBD · Anna · chưa chạy |
| TC-ACC-05-6 | ACC-04, ACC-06 | Redis chỉ lưu băm token | Có quyền xem Redis | 1. POST lấy token T 2. Xem bản ghi trong Redis | Không có chuỗi T ở bất kỳ khoá nào; chỉ có sha256(T) | Med | Thủ công | TBD · Anna · chưa chạy |
| TC-ACC-05-7 | ACC-04 | Origin lạ hoặc thiếu bị từ chối, CORS đúng | — | 1. POST không Origin 2. POST với Origin lạ 3. OPTIONS với Origin cho phép | 1–2: 403 `forbidden`; 3: 204 và `Access-Control-Allow-Origin` đúng Origin | Med | API | TBD · Anna · chưa chạy |

## 6. Kẹp updatedAt (ACC-04)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-06-1 | ACC-04 | POST kẹp updatedAt ≤ giờ máy chủ + 5 phút | — | 1. POST kèm updatedAt = giờ + 1 năm | 201; `updatedAt` trả về ≤ serverNow + 300 000 ms | High | API | TBD · Anna · chưa chạy |
| TC-ACC-06-2 | ACC-04 | PUT kẹp tương tự | Có token | 1. PUT updatedAt = giờ + 1 năm 2. PUT updatedAt = giờ thật + 6 phút | Cả hai `updatedAt` trả về đã kẹp (≤ +5 phút); lưu theo giá trị kẹp | High | API | TBD · Anna · chưa chạy |
| TC-ACC-06-3 | ACC-04 | Máy lệch giờ nhanh không thắng mãi | Máy X đặt đồng hồ nhanh 1 năm, máy Y đúng giờ | 1. X lưu 2. Sau > 5 phút Y lưu bản mới hơn thật | Y thắng sau khoảng kẹp (bản X chỉ vượt tối đa +5 phút); xem Q-4 về xử lý trong khoảng 5 phút | Med | API (giả lập `updatedAt`) | TBD · Anna · chưa chạy |
| TC-ACC-06-4 | ACC-04 | App dùng serverNow hiệu chỉnh lệch đồng hồ | Máy đặt chậm 1 giờ | 1. Đăng nhập, chơi, lưu 2. Máy thứ hai đúng giờ mở lại | Bản của máy chậm không bị coi là cũ oan so với chính thao tác vừa làm (không mất tiến độ vừa chơi) | Med | E2E (clock mock) | TBD · Anna · chưa chạy |
| TC-ACC-06-5 | ACC-04 | Phản hồi thành công có `serverNow` | — | 1. Gọi POST/GET/PUT | Mọi phản hồi 2xx có `serverNow` số ms; `Cache-Control: no-store` ở mọi phản hồi (kể cả lỗi) | Low | API | TBD · Anna · chưa chạy |

## 7. Trần tài nguyên và giới hạn đăng ký (ACC-04, ACC-06)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-07-1 | ACC-04, ACC-06 | Trần 2 000 tài khoản → 503 | Redis preview đã có 1 999 tài khoản (seed bằng script) | 1. POST thứ 2 000 2. POST thứ 2 001 | Thứ 2 000: 201; thứ 2 001: 503 `full`; GET/PUT tài khoản cũ vẫn chạy | High | API (cần seed; chạy trên Redis riêng, không phải prod) | TBD · Anna · chưa chạy |
| TC-ACC-07-2 | ACC-04, ACC-06 | Trần 500 MB: PUT làm phình quá trần → 503 | Tổng dung lượng đo gần 500 MB (seed hoặc hạ trần bằng biến môi trường test) | 1. PUT save lớn đẩy tổng vượt trần | 503 `full`; save cũ giữ nguyên; app xử lý như mất mạng (📶) | Med | API (cần trần cấu hình được; xem Q-2) | TBD · Anna · chưa chạy |
| TC-ACC-07-3 | ACC-04 | 200 đăng ký/giờ toàn cục | Dùng nhiều IP để không chạm 10/phút/IP | 1. POST 200 lần trong 1 giờ (rải IP) 2. POST thứ 201 | Thứ 201: 503 `full`; sau khi qua cửa sổ giờ thì đăng ký lại được | High | API (script nhiều IP, hoặc hạ trần cho test) | TBD · Anna · chưa chạy |
| TC-ACC-07-4 | ACC-04 | 10 đăng ký/phút/IP | IP sạch | 1. POST 10 lần trong 60 giây 2. POST lần 11 3. Chờ sang phút mới | Lần 11: 429 `try_later`; sang phút mới đăng ký được | High | API | TBD · Anna · chưa chạy |
| TC-ACC-07-5 | ACC-04 | Thân yêu cầu > 512 KB | — | 1. POST/PUT save 513 KB | 413 `too_large`; không ghi; save là mảng/chuỗi (không object) → 400 | Med | API | TBD · Anna · chưa chạy |
| TC-ACC-07-6 | ACC-04, ACC-06 | Hết trần không làm hỏng bé đang chơi | Đang ở trạng thái 503 `full` | 1. Bé mới nhập tên 2. Chơi tiếp | Chơi bằng hồ sơ cục bộ, báo 📶 "cần mạng để nhận ID", không ID giả; khi trần mở lại thì tự đăng ký (xem TC-ACC-08-2) | High | E2E (route trả 503) | TBD · Anna · chưa chạy |

## 8. Mất mạng, 503, 429: không ID giả (ACC-04)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-08-1 | ACC-04 | Mất mạng lúc đăng ký | Máy chưa có người chơi; tắt mạng | 1. Nhập tên, đăng ký | Không hiện ID giả; icon 📶 + giọng "cần mạng để nhận ID"; vào chơi tiếp bằng hồ sơ cục bộ; không có ID lưu cục bộ nào dạng `X####` | High | E2E · account_id.spec.ts (ca ID cục bộ; xem REG-042 mục account_id: build có VITE_RELAY_URL không hiện ID giả) | TBD · Anna · chưa chạy |
| TC-ACC-08-2 | ACC-04 | Có mạng lại thì tự đăng ký và hiện ID | Đang ở TC-ACC-08-1 | 1. Bật mạng 2. Chờ nhịp đồng bộ hoặc về title | Tự POST kèm save hiện có, nhận ID, hiện màn ID cho bé; save giữ nguyên | High | E2E | TBD · Anna · chưa chạy |
| TC-ACC-08-3 | ACC-04 | Máy chủ 503 lúc đăng ký | Route trả 503 | 1. Đăng ký | Giống 08-1: không ID giả, 📶, chơi tiếp | High | E2E (route) | TBD · Anna · chưa chạy |
| TC-ACC-08-4 | ACC-04 | 429 lúc đăng ký/đăng nhập | Route trả 429 `try_later` | 1. Đăng ký 2. Nhập ID | Đăng ký: không ID giả, 📶; đăng nhập: báo "chờ chút" bằng icon, không nói "ID sai" | High | E2E (route) | TBD · Anna · chưa chạy |
| TC-ACC-08-5 | ACC-04 | Đăng nhập khi mất mạng | Máy mới, tắt mạng | 1. Nhập ID | Báo cần mạng (📶); không tạo hồ sơ rỗng thay thế; không tính vào khoá | Med | E2E | TBD · Anna · chưa chạy |
| TC-ACC-08-6 | ACC-04 | Mất mạng giữa lúc lưu (REVIEW C-5) | Đã có ID | 1. Cắt mạng giữa `push` 2. Bật lại sau > 24 giờ giả lập | Không văng lỗi cho bé; lần có mạng kế tiếp tự đẩy lại; (nếu làm) icon "chưa đồng bộ" ở Góc phụ huynh; xem Q-5 | Low | E2E | TBD · Anna · chưa chạy |

## 9. Vercel Functions + Upstash Redis (ACC-06)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-09-1 | ACC-06 | Nhiều instance serverless vẫn tính chung giới hạn | Vercel preview đã deploy; có Redis thật | 1. Gửi 40 GET sai song song (đủ ép Vercel tạo nhiều instance, ghi `x-vercel-id` từng phản hồi) 2. Đếm số lượt trả 429 | Có ≥ 2 giá trị `x-vercel-id`/instance khác nhau trong tập yêu cầu mà tổng chỉ tối đa 10 lượt sai đầu qua; từ lần thứ 11 đều 429; không instance nào "đếm lại từ 0" | High | Thủ công (preview) | TBD · Anna · chưa chạy |
| TC-ACC-09-2 | ACC-06 | Thiếu biến môi trường Redis → 503 không sập | Preview tạo không có `KV_REST_API_URL`/`KV_REST_API_TOKEN` (tên thật theo Dev, xem Q-1) | 1. POST /api/accounts 2. GET /api/accounts/K4821 3. Mở trang game | API trả 503 có mã lỗi rõ (JSON, không 500 trắng, không lộ stacktrace/URL Redis); trang game vẫn tải và chơi được offline; app báo 📶 | High | Thủ công (preview) hoặc API với env bị xoá | TBD · Anna · chưa chạy |
| TC-ACC-09-3 | ACC-06 | Redis không phản hồi (timeout) | Đặt URL Redis sai hoặc chặn mạng | 1. POST và GET | 503 trong thời gian hợp lý (< hàm timeout), không treo; app như mất mạng | Med | API (env sai) | TBD · Anna · chưa chạy |
| TC-ACC-09-4 | ACC-06 | Bộ đếm giới hạn tự hết hạn (INCR + TTL) | Redis preview | 1. Gây 5 sai 2. Chờ hết cửa sổ 60 s 3. Gây 6 sai | Bước 3 không khoá (bộ đếm đã reset); khoá 5 phút tự hết (TTL); không khoá nào còn sót sau khi hết | High | API + Thủ công (xem khoá trên Upstash console) | TBD · Anna · chưa chạy |
| TC-ACC-09-5 | ACC-06 | Không để lại IP thô lâu dài | Có quyền xem Redis | 1. Sau TC-ACC-03-1 liệt kê khoá | Khoá đếm IP có TTL ≤ vài phút (khoá 5 phút), mất sau đó; không có khoá IP không TTL; IP nên được băm hoặc nằm trong khoá có TTL (xem Q-6) | Med | Thủ công | TBD · Anna · chưa chạy |
| TC-ACC-09-6 | ACC-06 | Cold start không mất dữ liệu / không đăng ký trùng | Hàm vừa deploy lại | 1. POST ngay sau deploy 2. GET ID vừa nhận 3. Deploy lại, GET lại | Dữ liệu vẫn còn sau deploy (nằm ở Redis, không ở bộ nhớ/đĩa hàm) | High | Thủ công | TBD · Anna · chưa chạy |
| TC-ACC-09-7 | ACC-06 | API cùng domain game, không lỗi CORS | Preview và domain chính | 1. Từ trang game gọi /api/accounts 2. Từ Origin lạ gọi | Cùng domain chạy được; Origin lạ 403 (xem TC-ACC-05-7) | Med | E2E trên preview + API | TBD · Anna · chưa chạy |
| TC-ACC-09-8 | ACC-06 | Free tier: giới hạn lệnh Redis không làm chết game | Mô phỏng Redis trả lỗi hạn mức | 1. Làm Redis trả lỗi (hoặc 429 từ Upstash) | API trả 503; game chơi offline bình thường | Low | API (mock Redis) | TBD · Anna · chưa chạy |
| TC-ACC-09-9 | ACC-06 | Không có dữ liệu cũ cần chuyển | Fly chưa deploy theo H-11 | 1. Xác nhận không có tài khoản nào ở Fly 2. Đăng ký mới ở Vercel | Mọi tài khoản nằm ở Redis; không cần chuyển; không có đường code đọc `/data/accounts` | Low | Thủ công (đối chiếu code + Fly) | TBD · Anna · chưa chạy |

## 10. LAN và relay Fly không cần ổ đĩa (ACC-06)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-10-1 | ACC-06 | Relay khởi động không cần ổ đĩa/biến ACCOUNTS_DIR | Chạy relay cục bộ không đặt ACCOUNTS_DIR, thư mục `/data` không tồn tại | 1. Khởi động relay 2. Kiểm log và cổng | Relay lên, lắng nghe, không lỗi ghi/chown; `fly.toml` không còn `[mounts]` | High | E2E/script (`startLanServer`) + đọc `fly.toml` | TBD · Anna · chưa chạy |
| TC-ACC-10-2 | ACC-06 | Phòng chơi chung qua LAN/Internet vẫn chạy | Relay không ổ đĩa | 1. Chạy các spec chơi chung (`lan_lobby`, `lan_party`, `trade`) với relay thật | Đạt như REG-042 (lan_lobby 2/2, lan_party 1/1, trade 15/15) | High | E2E (có sẵn) | TBD · Anna · chưa chạy |
| TC-ACC-10-3 | ACC-06 | Relay không còn xử lý /api/accounts | Relay mới | 1. POST relay `/api/accounts` | 404 (hoặc đường đó đã bỏ); app không còn gọi tới relay cho tài khoản | Med | API + tìm trong mã nguồn | TBD · Anna · chưa chạy |
| TC-ACC-10-4 | ACC-06 | Nối LAN khi tài khoản 503 | Redis hỏng, relay bình thường | 1. Bé nhập tên chưa có ID 2. Vào phòng chơi chung | Vào phòng bình thường bằng hồ sơ cục bộ; không chặn chơi chung vì thiếu ID | Med | E2E | TBD · Anna · chưa chạy |
| TC-ACC-10-5 | ACC-06 | Relay mới chỉ deploy sau khi app nối token (ACC-05 / K-64) | Quy trình phát hành | 1. Kiểm bản app đang chạy trên Vercel trước khi deploy relay | App đã gửi Bearer token ở PUT trước khi relay mới đi vào dùng (nay API ở Vercel nên mục này chỉ cần xác nhận hết hiệu lực) | Low | Thủ công | TBD · Anna · chờ dev xác nhận (Q-7) |

## 11. Save cũ trên máy nhận ID mới (ACC-02)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-11-1 | ACC-02 | Save cũ (chưa ID) tự gửi lên và nhận ID | Máy có nhân vật Kem cũ (vàng, đồ), chưa ID; có mạng | 1. Mở bản mới | Hiện ID cho bé; dữ liệu cục bộ giữ nguyên từng bit (vàng, đồ, tiến trình); server có đúng save đó | High | E2E · account_id.spec.ts › save cũ được cấp ID | TBD · Anna · chưa chạy |
| TC-ACC-11-2 | ACC-02, ACC-04 | Save cũ khi chưa có mạng | Như 11-1 nhưng tắt mạng | 1. Mở bản mới 2. Chơi 3. Bật mạng | Không hiện ID giả; chơi tiếp; có mạng thì nhận ID kèm save mới nhất (không mất dữ liệu đã chơi offline) | High | E2E | TBD · Anna · chưa chạy |
| TC-ACC-11-3 | ACC-02 | Hai nhân vật cũ trên cùng máy (Kem và Sữa) | 2 hồ sơ cũ chưa ID | 1. Mở bản mới 2. Xem ID từng nhân vật | Mỗi nhân vật nhận ID riêng (chữ K và S), hiển thị lần lượt cho bé; không nhân vật nào bị bỏ sót hay nhận ID của nhân vật kia | High | E2E (cần spec mới) | TBD · Anna · chưa chạy |
| TC-ACC-11-4 | ACC-02 | Cùng nhân vật cũ trên hai điện thoại | Kem có save cũ ở máy 1 và máy 2, khác nhau | 1. Máy 1 mở bản mới, nhận ID 2. Máy 2 mở bản mới | Hành vi theo quyết định (xem Q-8): hoặc máy 2 tạo ID riêng (hai tài khoản), hoặc được hướng dẫn nhập ID của máy 1; không mất dữ liệu ở cả hai | Med | Thủ công trên 2 máy thật | TBD · Helen · chờ quyết định |
| TC-ACC-11-5 | ACC-02 | Mở lại app không tạo ID thứ hai | Đã có ID | 1. Đóng, mở app 5 lần | Vẫn một ID; server không có tài khoản mới (đếm không tăng) | Med | E2E + API | TBD · Anna · chưa chạy |

## 12. Riêng tư và ngoài luồng (ACC-03, ACC-05)
| Mã TC | Yêu cầu | Mục đích | Điều kiện trước | Bước | Kết quả mong đợi | Mức | Cách chạy | Kết quả gần nhất |
|---|---|---|---|---|---|---|---|---|
| TC-ACC-12-1 | ACC-05 | Phản hồi lỗi trung tính | — | 1. So phản hồi GET ID không có, PUT token sai, PUT ID không có | Cùng 404 `{"error":"not_found"}`, cùng thời gian xấp xỉ, không lộ ID có tồn tại | Med | API | TBD · Anna · chưa chạy |
| TC-ACC-12-2 | ACC-02, ACC-05 | UI không chữ dài, không dữ liệu cá nhân | Mọi màn ID | 1. Duyệt màn đăng ký/đăng nhập/lỗi ở 667×375 và 932×430 | Icon trước, chữ ngắn, nút ≥ 44 px, không cuộn dọc, không hỏi email/tuổi/họ tên thật | Med | E2E (ảnh chụp) + Thủ công | TBD · Anna · chưa chạy |
| TC-ACC-12-3 | ACC-03 | Mã PIN không ảnh hưởng luồng ID | Mã `accountPin.*` còn trong repo | 1. Chạy toàn bộ luồng đăng ký/đăng nhập | Không gọi PIN, không phần tử PIN; test đơn vị của `accountPin.*` vẫn đạt | Low | E2E + unit | TBD · Anna · chưa chạy |

## 13. Ma trận độ phủ: quyết định ↔ TC
| Mã | Nội dung yêu cầu | TC |
|---|---|---|
| ACC-02a | ID = 1 chữ + 4 số, chữ đầu tên bỏ dấu, duy nhất, máy chủ cấp | 01-1, 01-3, 01-4, 01-5, 01-6 |
| ACC-02b | Màn ID to + đọc to + nhắc nhớ + 🔊 + xem lại ở Cài đặt | 01-2 |
| ACC-02c | Đăng nhập chỉ bằng ID; máy khác vào được | 02-1, 02-2, 02-3, 02-4, 02-5, 02-7, 04-8 |
| ACC-02d | Save cũ Kem/Sữa tự gửi lên, nhận ID, không mất dữ liệu | 11-1, 11-2, 11-3, 11-4, 11-5 |
| ACC-02e | Đồng bộ: bản mới hơn thắng, chơi offline, không ghi đè giữa ván | 04-1, 04-2, 04-3, 04-4, 04-5, 04-6, 04-7 |
| ACC-02f | Máy chủ chỉ giữ tên + ID + save; khoá sai 10 lần/phút/IP, 5 phút | 01-7, 03-1, 03-2, 03-7, 12-1 |
| ACC-03 | PIN để bước sau, chưa nối | 02-6, 12-3 |
| ACC-04a | Mất mạng/503/429 không hiện ID giả, 📶, tự đăng ký khi có mạng | 07-6, 08-1, 08-2, 08-3, 08-4, 08-5, 08-6 |
| ACC-04b | Token thiết bị (POST/GET cấp, PUT cần Bearer, tối đa 5) | 05-1, 05-2, 05-3, 05-4, 05-5, 05-6, 05-7, 03-3 |
| ACC-04c | Kẹp updatedAt ≤ giờ máy chủ + 5 phút | 06-1, 06-2, 06-3, 06-4, 06-5 |
| ACC-04d | Khoá sai gộp /64 IPv6 và tổng toàn cục ≥ 100/phút | 03-4, 03-5, 03-6 |
| ACC-04e | Trần 2 000 TK, 500 MB, 200 đăng ký/giờ → 503 `full`; 10 đăng ký/phút/IP | 07-1, 07-2, 07-3, 07-4, 07-5 |
| ACC-05 | Giữ `name` trong GET/lưu | 01-7, 04-8, 12-1 |
| ACC-06a | Lưu ở Upstash Redis, API chạy Vercel Functions cùng domain | 09-2, 09-3, 09-6, 09-7, 09-8, 09-9 |
| ACC-06b | Giới hạn chống dò dùng Redis (INCR+TTL), tính chung nhiều instance | 03-8, 09-1, 09-4, 09-5 |
| ACC-06c | Relay Fly chỉ còn LAN/Internet play, bỏ ổ đĩa | 10-1, 10-2, 10-3, 10-4, 10-5 |
| ACC-06d | Không cần chuyển dữ liệu cũ | 09-9 |
| REVIEW | A-4 PUT đồng thời · A-7 decode lỗi · C-3 sync nền · C-4 O/I/L · C-5 mất mạng giữa push | 04-6 · 02-3 · 04-4 · 02-5 · 08-6 |

## 14. Thống kê
| Mức | Số TC |
|---|---|
| High | 41 |
| Med | 26 |
| Low | 9 |
| Tổng | 76 |

Theo cách chạy: E2E có sẵn (spec account_id) bao 7 ca; E2E cần spec mới ~20 ca; API/Vitest ~35 ca; Thủ công trên Vercel preview ~14 ca (nhiều ca ghi hai cách).

## 15. Câu hỏi còn mơ hồ cho dev (Q-)
- Q-1 · Tên biến môi trường Redis và nơi cấu hình trần (2 000 TK / 500 MB / 200 mỗi giờ / 10 mỗi phút): có ghi đè được ở preview để test không (TC-07-*, 09-2)?
- Q-2 · "500 MB": Upstash miễn phí thường nhỏ hơn 500 MB; trần này đo bằng gì (tổng byte `save` hay dung lượng Redis)? Nếu gói Redis thấp hơn 500 MB thì trần thực là số nào?
- Q-3 · `normalizeId` có đổi O→0, I/L→1 ở phần số (REVIEW C-4) không? Chưa có quyết định.
- Q-4 · Máy lệch giờ nhanh trong khoảng +5 phút vẫn thắng bản thật mới hơn: chấp nhận hay có cách khác?
- Q-5 · Có làm icon "chưa đồng bộ" ở Góc phụ huynh (REVIEW C-5) trong đợt này không?
- Q-6 · Khoá giới hạn trong Redis lưu IP thô hay băm? Doc ACCOUNT-API v1.01 nói "không ghi IP ra đĩa"; cần câu chữ cho Redis.
- Q-7 · Với ACC-06, mục "relay chỉ deploy sau khi app nối token (ACC-05)" còn hiệu lực không?
- Q-8 · "Giữa ván" cụ thể là trạng thái nào (đang trong mê cung?); spec/AC cần ghi rõ điểm nhận bản mới (title/base). Và cùng một nhân vật cũ trên 2 điện thoại thì sinh 2 ID hay gộp?
- Q-9 · Doc API v1.02 chưa ra: đường dẫn, mã lỗi khi thiếu Redis (503 `full` hay mã khác), và cách xác định IP (header Vercel) sẽ cập nhật TC 03-4, 09-2.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Tạo bộ TC tài khoản User ID sau chuyển Vercel + Upstash Redis (ACC-02..06), ma trận độ phủ, 9 câu hỏi cho dev | (QC) Helen (QT-1) |
