# API tài khoản User ID (Vercel Functions + Upstash Redis)
Phiên bản: v1.10 · 2027-01-03 · (Dev BE) Justin · thẻ K-260101-465 (đăng nhập kèm `sv`) · trước đó v1.09 (K-260101-451), v1.08 (K-260101-03), v1.07 (K-251231-989), v1.06 (K-251231-972), v1.05 (K-251231-967), v1.04 · 2026-12-26 · (Dev BE) Justin · thẻ K-251226-72 · quyết định ACC-02 / ACC-03 / ACC-04 / ACC-06 / ACC-07

Máy chủ (ACC-06): Vercel Functions cùng địa chỉ với game, `api/accounts/index.mjs` (POST, OPTIONS) và `api/accounts/[id].mjs` (GET, PUT, OPTIONS), Node. Kho: Upstash Redis (Vercel Marketplace) qua REST. Cầu nối Vercel: `tools/relay/vercel-accounts.mjs` (`api/_lib/accounts-handler.mjs` chỉ re-export; trong `api/` chỉ còn tệp route + `_lib`, không test/`.d.mts`). Lõi dùng chung: `tools/relay/accounts.mjs` (không biết kho) + `tools/relay/accounts-store.mjs` (kho tệp / bộ nhớ / Upstash). Relay Fly vẫn phục vụ cùng đường dẫn cho LAN/e2e: kho tệp khi có `ACCOUNTS_DIR`; KHÔNG có `ACCOUNTS_DIR` (relay Fly internet) thì `/api/accounts` trả 404, không lưu RAM; Fly KHÔNG còn volume. Test: `tools/relay/accounts.test.ts`, `tools/relay/accounts-store.test.ts`, `tools/relay/vercel-accounts.test.ts`.
Mỗi tài khoản chỉ giữ `{id, name, save, updatedAt, tokens}` (`tokens` = tối đa 5 bản băm sha256 của token thiết bị, không giữ token gốc); khoá đếm chống đoán dùng BĂM của IP (sha256 có muối `ACCOUNTS_IP_SALT`, không đặt thì muối cố định trong mã; cắt 24 hex) có TTL, không lưu IP thô. Trên Redis token nằm khoá riêng `tok:<id>` (danh sách băm), tách khỏi khoá save: GET cấp token và PUT ghi save không đè nhau (R2).

## Biến môi trường (đặt trên Vercel, không commit)
- Redis dùng chung `sos-gm2-kv` (DB-01, 26/12): mọi khoá có tiền tố `mcas_` — `mcas_acc:<id>` (tên+save+updatedAt), `mcas_tok:<id>` (danh sách băm token, tối đa 5), `mcas_n` (số tài khoản), `mcas_b` (tổng byte), `mcas_gg` (đếm toàn cục/phút), `mcas_gf:<ip>` / `mcas_gl:<ip>` (đoán sai / khoá theo IP băm), `mcas_rm:<ipHash>` (đăng ký/phút), `mcas_rh` (đăng ký/giờ). Bộ đếm có TTL; khoá dự án khác không bị đọc hay ghi.
- Kho: `KV_REST_API_URL` + `KV_REST_API_TOKEN` (Marketplace tự đặt khi gắn Upstash) hoặc `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`. Thiếu → mọi yêu cầu trả `503 {"error":"store"}` (không sập). Kho lỗi lúc chạy cũng `503 store`.
- Tuỳ chọn: `ALLOWED_ORIGINS` (phẩy; mặc định `https://me-cung-anh-sang.vercel.app`; luôn nhận thêm cùng host và localhost; không có `Origin` = nhận).
- Trần chỉnh được để thử trên preview: `ACCOUNTS_MAX` (2 000), `ACCOUNTS_MAX_MB` (200), `ACCOUNTS_REG_PER_MIN` (10), `ACCOUNTS_REG_PER_HOUR` (200).
- Không runtime nào cần khai trong `vercel.json` (`functions.runtime` chỉ nhận tên gói runtime cộng phiên bản; `nodejs22.x` không hợp lệ): thư mục `api/` tự chạy Node mặc định của Vercel.

## Quy ước chung
- `Origin` phải thuộc danh sách cho phép (cùng domain, `ALLOWED_ORIGINS`, localhost); lạ → `403 {"error":"forbidden"}` (Vercel nhận yêu cầu không có `Origin`, relay Fly internet thì thiếu cũng 403). CORS: trả `Access-Control-Allow-Origin` đúng Origin; có preflight `OPTIONS` (204). Header cần gửi: `Content-Type: application/json`.
- ID: `^[A-Z]\d{4}$` (chữ đầu tên bỏ dấu, viết hoa; không có chữ → `B`; vd "Đào" → `D0417`). Gõ thường vẫn được (máy chủ đổi hoa).
- `updatedAt`: số, mili giây epoch (đồng hồ máy bé). Bản có `updatedAt` lớn hơn thắng; bằng hoặc nhỏ hơn thì không ghi đè. Máy chủ KẸP `updatedAt ≤ giờ máy chủ + 5 phút` (POST và PUT); giá trị trả về là giá trị đã kẹp.
- **Một phiên mỗi ID (K-251229-383):** mỗi ID chỉ giữ MỘT token. `GET /api/accounts/<ID>?login=1` (không Bearer hợp lệ) cấp token mới và thu hồi token cũ; có Bearer đúng thì trả lại token đó. GET không `login` và không Bearer: chỉ đọc, không cấp token. Bearer đã bị thay (GET hoặc PUT) → `409 session_replaced`, không ghi, không tính đoán sai; PUT không Bearer → 404. App nhận 409 thì dừng đồng bộ ID đó và bắt nhập lại ID. Dưới đây "tối đa 5 token" là hành vi cũ (đã thay).
- Token thiết bị (ACC-04): `POST` và `GET` đúng ID đều trả `token` (32 ký tự hex, 128 bit). `PUT` bắt buộc header `Authorization: Bearer <token>` của đúng ID đó; thiếu/sai → `404 not_found` (trung tính) và tính một lần sai cho IP. Mỗi ID giữ tối đa 5 token gần nhất (cấp token thứ 6 thì thu hồi token cũ nhất). Nhập ID ở máy mới: `GET` cấp token mới (vẫn "chỉ cần ID là vào"). App lưu token cạnh ID; mất token thì `GET` lại.
- Mọi phản hồi thành công kèm `serverNow` (giờ máy chủ, ms) để app hiệu chỉnh độ lệch đồng hồ.
- Cỡ thân yêu cầu tối đa 512 KB → `413 {"error":"too_large"}`; riêng `PUT` có token đúng nhận thân **không nén** tới 4 MB (K-260101-451: máy iOS < 16.4 và app 0.9.6 không nén, bị `413` thì máy chủ giữ bản cũ và lần nhập lại ID đè mất đồ). Thân nén trên đường truyền vẫn tối đa 512 KB. `save` phải là object JSON.
- **App không đọc được bản đang giữ thì không được nhận phiên (K-260101-465):** app gửi `GET ?login=1&sv=<số bản lưu đọc được>`; không gửi = 4 (app 0.9.6). `save.saveVersion` đang giữ lớn hơn `sv` → `409 {"error":"session_replaced"}`, không cấp token, không thu hồi token đang dùng.
- **Máy từng bị đá nhập lại ID (K-260101-465):** chỉ vào chơi khi đã nhận bản máy chủ (sổ nợ `mca.acc.owed` trên máy, chờ tối đa 20 giây); mất mạng, 5xx, 429 thì ở lại màn nhập ID và thử lại được, bé khác vẫn chọn được. `409` trên lượt đăng nhập CÓ GỬI phiên: app bỏ phiên, hỏi lại một lần (PD-1225); mỗi ID một lượt đăng nhập một lúc. Ngoại lệ: máy chủ giữ bản app không đọc được (`409` khi đăng nhập không kèm phiên) hoặc không còn ID (`404`) thì vào bằng bản trên máy (AC-BL-2).
- **Thân nén (PD-849):** POST / PUT nhận thêm thân gzip của đúng JSON đó, nhận ra bằng 2 byte đầu `1f 8b`; app gửi `Content-Type: application/octet-stream` (Vercel đưa nguyên Buffer), không dùng `Content-Encoding` nên CORS không đổi. Trần trên đường truyền vẫn 512 KB; **sau giải nén tối đa 4 MB** → `413` (dừng giải nén ngay khi vượt); gzip hỏng → `400`. Thân JSON thường và mọi phản hồi giữ nguyên. App chỉ nén thân từ 64 KB; máy chủ cũ trả 400 / 413 thì app gửi lại dạng thường một lần.
- **Hỏi số phiên bản (K-251231-972):** `GET /api/accounts/<ID>?rev=1` kèm Bearer đúng → `200 {"id","updatedAt","serverNow"}`, không có `save` (kho Redis chỉ đọc đuôi bản ghi bằng `GETRANGE`). App đã có mốc thì hỏi trước, `updatedAt` khác mốc mới `GET` đầy đủ. Không đúng phiên → như `GET` thường (`409`, `404`…). Máy chủ cũ bỏ qua `rev` và trả đủ `save`; app dùng luôn, không hỏi lần hai.
- **Trần đăng ký (K-251231-989):** thân `POST` tối đa 512 KB, tính cả sau giải nén, và bản ghi sau khi ghi lại cũng không quá 512 KB → `413`. App gặp `413` thì đăng ký chỉ bằng tên rồi `PUT` bản lưu bằng token vừa cấp.
- **Trần theo cỡ bản ghi sau khi ghi (K-251231-989):** `PUT` cho bản ghi trên 4 MB → `413`. Bản ghi trên 512 KB chỉ được làm kho lớn thêm tới nửa trần dung lượng (100 MB), quá thì `503 full`; bản nhỏ vẫn dùng cả 200 MB.
- **Lồng quá 64 tầng ngoặc** → `400`.
- **413 khi thân quá trần:** máy chủ đọc bỏ phần còn lại rồi mới trả lời, để máy gửi không thấy đứt kết nối; đọc bỏ tối đa 4 MB hoặc 10 giây, quá thì trả `413` rồi ngắt.
- Mọi lỗi dạng `{"error":"<mã>"}`; trả `Cache-Control: no-store`.

## Đường dẫn
| Việc | Yêu cầu | Thành công | Lỗi |
|---|---|---|---|
| Đăng ký | `POST /api/accounts` body `{"name":"Kem","save":{...}?,"updatedAt":123?}` (name 1–24 ký tự; có save thì nên kèm updatedAt, mặc định = giờ máy chủ) | `201 {"id":"K4821","name":"Kem","updatedAt":123,"token":"<32 hex>","serverNow":N}` | `400 bad_request` · `409 letter_full` (hết 10 000 số của chữ đó) · `413` · `429 try_later` (quá 10 lần đăng ký/phút/IP) · `503 full` (trần toàn cục, xem dưới) |
| Lấy save | `GET /api/accounts/K4821` | `200 {"id","name","save","updatedAt","token","serverNow"}` (`save` null nếu chưa có; `token` mới cho thiết bị này) | `404 not_found` · `429 try_later` |
| Gửi save | `PUT /api/accounts/K4821` header `Authorization: Bearer <token>` + body `{"save":{...},"updatedAt":123}` (cả hai bắt buộc) | `200 {"saved":true,"updatedAt":123(đã kẹp),"serverNow":N}` nếu mới hơn **và** `save.saveVersion` không thấp hơn bản đang giữ; `200 {"saved":false,"save":{...},"updatedAt":N,"name":"Kem","serverNow":N}` nếu bản trên máy chủ mới hơn hoặc bằng theo `updatedAt`, hoặc `save.saveVersion` gửi lên thấp hơn bản đang giữ (vắng / không phải số nguyên dương = 0; bản đang giữ không có số thì vẫn ghi) → app lấy `save` đó về; app không đọc được định dạng đó thì giữ bản trên máy, hiện 🔄 (PD-774) | `400 bad_request` · `404` (cả khi token sai) · `413` · `429` · `503 full` |

Đồng bộ gợi ý cho app: mở app → `GET` (nhận token, lưu lại), so `updatedAt` với bản cục bộ, bản nào mới thì thắng (cục bộ mới hơn thì `PUT`); khi lưu thì `PUT` (bỏ qua nếu offline, thử lại sau). Nhân vật đang có trên máy: `POST` kèm `save` + `updatedAt` của nó, nhận ID rồi hiện cho bé.

## Chống đoán ID và trần tài nguyên (ACC-04)
- Khoá theo IP (Vercel: `x-forwarded-for` phần tử đầu, rồi `x-real-ip`; Fly: `Fly-Client-IP`), IPv6 gộp theo /64: 10 lần sai trong 60 giây (ID không có/sai mẫu/token sai, cho GET và PUT) → khoá 5 phút, mọi GET/PUT từ IP (hoặc /64) đó trả `429 try_later` (kể cả ID đúng). Lỗi luôn trung tính.
- Toàn cục: từ 100 lượt đoán sai ID/phút (mọi IP cộng lại) trở lên thì yêu cầu CHƯA XÁC THỰC (GET chỉ có ID, đoán ID) trả `429 try_later` cho đến khi tụt dưới 100 trong 60 giây. PUT/GET có token đúng KHÔNG bị chặn. Chỉ ID không tồn tại mới tính là "sai"; PUT token cũ/sai trên ID có thật trả 404 nhưng không tính.
- GET kèm `Authorization: Bearer` còn hợp lệ: không cấp token mới, trả lại chính token đó (không đẩy token cũ ra khỏi tối đa 5). GET không/sai token vẫn cấp token mới như cũ.
- Trần toàn cục, vượt thì `POST` trả `503 {"error":"full"}` (PUT làm phình dung lượng quá trần cũng 503): 2 000 tài khoản · 200 MB tổng (tổng byte JSON đã lưu, ACC-07) · 200 đăng ký/giờ. App coi `full` như mất mạng (chơi tiếp bằng hồ sơ cục bộ, thử đăng ký lại sau).
- **Trần giữ đúng cả khi gửi song song (K-260101-03):** kho kiểm trần dung lượng và ghi trong cùng một bước (Redis: một lệnh `EVAL`; kho bộ nhớ / tệp: không chen giữa). Đăng ký làm tổng vượt trần (bản ghi trên 512 KB: vượt nửa trần) → `503 full`, không còn cho lố một bản. Suất đăng ký/giờ được giữ trước khi tạo, tạo không thành thì trả lại. Nếu nhà cung cấp từ chối `EVAL` thì giữ chỗ bằng `INCRBY` rồi trả lại: vẫn không vượt trần, gửi dồn dập lúc gần đầy có thể bị từ chối dư.
- Mọi bộ đếm (sai theo IP, khoá, toàn cục, đăng ký/phút/giờ) đi qua kho nên đúng giữa nhiều instance serverless; đếm theo cửa sổ cố định có TTL (`SET NX PX` đặt TTL khi tạo khoá, rồi `INCR`; chạy chắc trên Upstash). Tạo ID mới bằng `SET NX` nguyên tử nên không cấp trùng. Số tài khoản và tổng byte là bộ đếm Redis (`INCR`/`INCRBY`), xấp xỉ khi lỗi giữa chừng.
- Giới hạn đã biết: `PUT` và `GET` (cấp token) cùng ghi cả bản ghi, hai yêu cầu đồng thời trên một ID có thể làm mất một bản ghi cuối cùng (rất hiếm; app thử lại). Kho tệp (relay) ghi tệp tạm + `fsync` + `rename`.
- Chưa làm (cần PD của PO): bỏ `name` khỏi GET/lưu (A-6); PIN (ACC-03).

## Lệnh Harry tự chạy (Jarvis và Justin KHÔNG chạy fly / vercel)
```
cd /Users/harry/IdeaProjects/MazeGame
# 1) Vercel: Storage > Marketplace > Upstash Redis, gắn vào dự án (tự đặt KV_REST_API_URL / KV_REST_API_TOKEN); rồi deploy lại.
# 2) Fly (chỉ relay phòng; không còn `fly volumes create`, không còn [mounts]):
fly deploy --ha=false -a mca-relay
fly machines list -a mca-relay                                      # phải đúng 1 máy (phòng nằm trong bộ nhớ)
# 3) Kiểm tài khoản trên Vercel:
curl -s -X POST https://me-cung-anh-sang.vercel.app/api/accounts -H 'Content-Type: application/json' -d '{"name":"Kem"}'   # ra {"id":"K....."}
```
Volume `mca_data` cũ (nếu đã tạo) không còn dùng: tài khoản trên đó không tự chuyển sang Redis; xoá bằng `fly volumes delete` khi Harry chắc chắn. Chạy relay cục bộ có tài khoản trên đĩa: `ACCOUNTS_DIR=/tmp/acc ALLOWED_ORIGINS=http://localhost:4173 npm run relay`.

## Lịch sử

- v1.10 · 2027-01-03 · không cấp phiên cho app không đọc được bản lưu đang giữ; `sv` khi đăng nhập · (Dev BE) Justin (K-260101-465)
- v1.09 · 2027-01-03 · `PUT` đã xác thực nhận thân không nén tới 4 MB · (Dev BE) Justin (K-260101-451)
- v1.08 · 2027-01-01 · trần dung lượng và trần đăng ký/giờ giữ đúng khi gửi song song · Hank (K-260101-03)
- v1.07 · 2027-01-01 · trần theo cỡ sau khi ghi, bản lớn chỉ nửa kho, đăng ký 512 KB, chặn lồng sâu, 413 tới được máy gửi · Hank (K-251231-989)
- v1.06 · 2027-01-01 · `GET ?rev=1` hỏi số phiên bản; trần đăng ký 96 KB · Hank (K-251231-972)
- v1.05 · 2027-01-01 · nhận thân gzip, trần sau giải nén 4 MB (PD-849) · Hank (K-251231-967)
- v1.05 · 2026-12-31 · `PUT` từ chối `saveVersion` thấp hơn bản đang giữ (K-251231-805); app gặp định dạng mới hơn: PD-774 (K-251231-817) · (Dev BE) Justin
- v1.04 · 2026-12-26 · DB-01: dùng chung Redis sos-gm2-kv, tiền tố khoá `mcas_` + danh sách khoá · Jarvis
- v1.03 · 2026-12-26 · sửa theo REVIEW-ACC-VERCEL-01: R2 token khoá riêng (không đè save), R3 relay không ACCOUNTS_DIR → 404, R4 toàn cục chỉ chặn yêu cầu chưa xác thực + GET Bearer không xoay token + PUT token cũ không tính sai, R5 dời test và `.d.mts` ra khỏi `api/` (vào `tools/relay/`), `SET NX PX`+`INCR` thay PEXPIRE NX, băm IP có muối ACCOUNTS_IP_SALT · Justin (K-251226-72)
- v1.02 · 2026-12-26 · ACC-06/07: chuyển sang Vercel Functions + Upstash Redis (lõi tách kho, 3 kho), env, bỏ volume/`[mounts]`/entrypoint root, trần dung lượng 200 MB, khoá IP băm có TTL, trần chỉnh bằng env, bỏ `functions.runtime` khỏi vercel.json · Justin (K-251226-68)
- v1.00 · 2026-12-26 · tạo mới: hợp đồng API, chống đoán ID, lệnh deploy · Justin
- v1.01 · 2026-12-26 · ACC-04: token thiết bị (POST/GET cấp, PUT bắt buộc), kẹp updatedAt +5 phút, `serverNow`, khoá /64 + toàn cục, trần 2 000 tài khoản / 500 MB / 200 đăng ký/giờ (503 full), PUT không chen ngang, fsync, chạy user node · Justin (K-251226-66)
