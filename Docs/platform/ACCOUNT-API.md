# API tài khoản User ID (relay Fly)
Phiên bản: v1.01 · 2026-12-26 · (Dev BE) Justin · thẻ K-251226-60, K-251226-66 · quyết định ACC-02 / ACC-03 / ACC-04

Máy chủ: relay `https://mca-relay.fly.dev` (cùng tiến trình với WebSocket `/lan`). Mã nguồn: `tools/relay/accounts.mjs`, test: `tools/relay/accounts.test.ts`.
Máy chủ chỉ giữ `{id, name, save, updatedAt, tokens}` mỗi tài khoản (`tokens` = tối đa 5 bản băm sha256 của token thiết bị, không giữ token gốc) (tệp `/data/accounts/<ID>.json`), không giữ IP hay dữ liệu khác.

## Quy ước chung
- Mọi yêu cầu phải có `Origin` thuộc `ALLOWED_ORIGINS` (Vercel); lạ hoặc thiếu → `403 {"error":"forbidden"}`. CORS: trả `Access-Control-Allow-Origin` đúng Origin; có preflight `OPTIONS` (204). Header cần gửi: `Content-Type: application/json`.
- ID: `^[A-Z]\d{4}$` (chữ đầu tên bỏ dấu, viết hoa; không có chữ → `B`; vd "Đào" → `D0417`). Gõ thường vẫn được (máy chủ đổi hoa).
- `updatedAt`: số, mili giây epoch (đồng hồ máy bé). Bản có `updatedAt` lớn hơn thắng; bằng hoặc nhỏ hơn thì không ghi đè. Máy chủ KẸP `updatedAt ≤ giờ máy chủ + 5 phút` (POST và PUT); giá trị trả về là giá trị đã kẹp.
- Token thiết bị (ACC-04): `POST` và `GET` đúng ID đều trả `token` (32 ký tự hex, 128 bit). `PUT` bắt buộc header `Authorization: Bearer <token>` của đúng ID đó; thiếu/sai → `404 not_found` (trung tính) và tính một lần sai cho IP. Mỗi ID giữ tối đa 5 token gần nhất (cấp token thứ 6 thì thu hồi token cũ nhất). Nhập ID ở máy mới: `GET` cấp token mới (vẫn "chỉ cần ID là vào"). App lưu token cạnh ID; mất token thì `GET` lại.
- Mọi phản hồi thành công kèm `serverNow` (giờ máy chủ, ms) để app hiệu chỉnh độ lệch đồng hồ.
- Cỡ thân yêu cầu tối đa 512 KB → `413 {"error":"too_large"}`. `save` phải là object JSON.
- Mọi lỗi dạng `{"error":"<mã>"}`; trả `Cache-Control: no-store`.

## Đường dẫn
| Việc | Yêu cầu | Thành công | Lỗi |
|---|---|---|---|
| Đăng ký | `POST /api/accounts` body `{"name":"Kem","save":{...}?,"updatedAt":123?}` (name 1–24 ký tự; có save thì nên kèm updatedAt, mặc định = giờ máy chủ) | `201 {"id":"K4821","name":"Kem","updatedAt":123,"token":"<32 hex>","serverNow":N}` | `400 bad_request` · `409 letter_full` (hết 10 000 số của chữ đó) · `413` · `429 try_later` (quá 10 lần đăng ký/phút/IP) · `503 full` (trần toàn cục, xem dưới) |
| Lấy save | `GET /api/accounts/K4821` | `200 {"id","name","save","updatedAt","token","serverNow"}` (`save` null nếu chưa có; `token` mới cho thiết bị này) | `404 not_found` · `429 try_later` |
| Gửi save | `PUT /api/accounts/K4821` header `Authorization: Bearer <token>` + body `{"save":{...},"updatedAt":123}` (cả hai bắt buộc) | `200 {"saved":true,"updatedAt":123(đã kẹp),"serverNow":N}` nếu mới hơn; `200 {"saved":false,"save":{...},"updatedAt":N,"name":"Kem","serverNow":N}` nếu bản trên máy chủ mới hơn hoặc bằng → app lấy `save` đó về | `400 bad_request` · `404` (cả khi token sai) · `413` · `429` · `503 full` |

Đồng bộ gợi ý cho app: mở app → `GET` (nhận token, lưu lại), so `updatedAt` với bản cục bộ, bản nào mới thì thắng (cục bộ mới hơn thì `PUT`); khi lưu thì `PUT` (bỏ qua nếu offline, thử lại sau). Nhân vật đang có trên máy: `POST` kèm `save` + `updatedAt` của nó, nhận ID rồi hiện cho bé.

## Chống đoán ID và trần tài nguyên (ACC-04)
- Khoá theo IP (`Fly-Client-IP`), IPv6 gộp theo /64: 10 lần sai trong 60 giây (ID không có/sai mẫu/token sai, cho GET và PUT) → khoá 5 phút, mọi GET/PUT từ IP (hoặc /64) đó trả `429 try_later` (kể cả ID đúng). Lỗi luôn trung tính.
- Toàn cục: từ 100 lượt sai/phút (mọi IP cộng lại) trở lên thì mọi GET/PUT trả `429 try_later` cho đến khi tụt dưới 100 trong cửa sổ 60 giây (làm chậm kẻ quét bằng nhiều IP; app thử lại sau).
- Trần toàn cục, vượt thì `POST` trả `503 {"error":"full"}` (PUT làm phình dung lượng quá trần cũng 503): 2 000 tài khoản · 500 MB tổng · 200 đăng ký/giờ. App coi `full` như mất mạng (chơi tiếp bằng hồ sơ cục bộ, thử đăng ký lại sau).
- Bộ đếm nằm trong bộ nhớ, mất khi khởi động lại; không ghi IP ra đĩa. Ghi tệp: tệp tạm + `fsync` + `rename` + `fsync` thư mục. `PUT` đọc lại bản hiện có sau khi nhận thân yêu cầu rồi so `updatedAt` (không chen ngang được).
- Container chạy user `node` (entrypoint chạy root đúng một bước `chown` volume rồi `su-exec node`).
- Chưa làm (cần PD của PO): bỏ `name` khỏi GET/lưu (A-6); PIN (ACC-03).

## Lệnh Harry tự chạy (Jarvis và Justin KHÔNG chạy fly)
```
cd /Users/harry/IdeaProjects/MazeGame
fly volumes create mca_data --region sin --size 1 -a mca-relay     # 1 GB, một lần
fly deploy --ha=false -a mca-relay                                  # fly.toml đã có [mounts] mca_data -> /data
fly machines list -a mca-relay                                      # phải đúng 1 máy (volume gắn một máy)
curl -s -X POST https://mca-relay.fly.dev/api/accounts -H 'Origin: https://me-cung-anh-sang.vercel.app' -H 'Content-Type: application/json' -d '{"name":"Kem"}'   # ra {"id":"K....."}
fly ssh console -a mca-relay -C 'ls /data/accounts'                 # thấy K....json
```
Sao lưu: `fly volumes snapshots list -a mca-relay` (Fly tự chụp hằng ngày). Chạy cục bộ: `ACCOUNTS_DIR=/tmp/acc ALLOWED_ORIGINS=http://localhost:4173 npm run relay`. Lưu ý: `tools/relay/entrypoint.sh` chạy root một bước (chown `/data/accounts`) rồi hạ xuống user `node`.

## Lịch sử
- v1.00 · 2026-12-26 · tạo mới: hợp đồng API, chống đoán ID, lệnh deploy · Justin
- v1.01 · 2026-12-26 · ACC-04: token thiết bị (POST/GET cấp, PUT bắt buộc), kẹp updatedAt +5 phút, `serverNow`, khoá /64 + toàn cục, trần 2 000 tài khoản / 500 MB / 200 đăng ký/giờ (503 full), PUT không chen ngang, fsync, chạy user node · Justin (K-251226-66)
