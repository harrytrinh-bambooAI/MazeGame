# API tài khoản User ID (relay Fly)
Phiên bản: v1.00 · 2026-12-26 · (Dev BE) Justin · thẻ K-251226-60 · quyết định ACC-02 / ACC-03

Máy chủ: relay `https://mca-relay.fly.dev` (cùng tiến trình với WebSocket `/lan`). Mã nguồn: `tools/relay/accounts.mjs`, test: `tools/relay/accounts.test.ts`.
Máy chủ chỉ giữ `{id, name, save, updatedAt}` mỗi tài khoản (tệp `/data/accounts/<ID>.json`), không giữ IP hay dữ liệu khác.

## Quy ước chung
- Mọi yêu cầu phải có `Origin` thuộc `ALLOWED_ORIGINS` (Vercel); lạ hoặc thiếu → `403 {"error":"forbidden"}`. CORS: trả `Access-Control-Allow-Origin` đúng Origin; có preflight `OPTIONS` (204). Header cần gửi: `Content-Type: application/json`.
- ID: `^[A-Z]\d{4}$` (chữ đầu tên bỏ dấu, viết hoa; không có chữ → `B`; vd "Đào" → `D0417`). Gõ thường vẫn được (máy chủ đổi hoa).
- `updatedAt`: số, mili giây epoch (đồng hồ máy bé). Bản có `updatedAt` lớn hơn thắng; bằng hoặc nhỏ hơn thì không ghi đè.
- Cỡ thân yêu cầu tối đa 512 KB → `413 {"error":"too_large"}`. `save` phải là object JSON.
- Mọi lỗi dạng `{"error":"<mã>"}`; trả `Cache-Control: no-store`.

## Đường dẫn
| Việc | Yêu cầu | Thành công | Lỗi |
|---|---|---|---|
| Đăng ký | `POST /api/accounts` body `{"name":"Kem","save":{...}?,"updatedAt":123?}` (name 1–24 ký tự; có save thì nên kèm updatedAt, mặc định = giờ máy chủ) | `201 {"id":"K4821","name":"Kem","updatedAt":123}` | `400 bad_request` · `409 letter_full` (hết 10 000 số của chữ đó) · `413` · `429 try_later` (quá 30 lần đăng ký/phút/IP) |
| Lấy save | `GET /api/accounts/K4821` | `200 {"id","name","save","updatedAt"}` (`save` null nếu chưa có) | `404 not_found` · `429 try_later` |
| Gửi save | `PUT /api/accounts/K4821` body `{"save":{...},"updatedAt":123}` (cả hai bắt buộc) | `200 {"saved":true,"updatedAt":123}` nếu mới hơn; `200 {"saved":false,"save":{...},"updatedAt":N,"name":"Kem"}` nếu bản trên máy chủ mới hơn hoặc bằng → app lấy `save` đó về | `400 bad_request` · `404` · `413` · `429` |

Đồng bộ gợi ý cho app: mở app → `GET`, so `updatedAt` với bản cục bộ, bản nào mới thì thắng (cục bộ mới hơn thì `PUT`); khi lưu thì `PUT` (bỏ qua nếu offline, thử lại sau). Nhân vật đang có trên máy: `POST` kèm `save` + `updatedAt` của nó, nhận ID rồi hiện cho bé.

## Chống đoán ID
Mỗi IP (header `Fly-Client-IP`) sai 10 lần trong 60 giây (ID không có hoặc sai mẫu, cho GET và PUT) → khoá 5 phút: mọi GET/PUT từ IP đó trả `429 try_later` (kể cả ID đúng). Lỗi luôn trung tính (`not_found`, không nói ID nào gần đúng). Bộ đếm nằm trong bộ nhớ, mất khi máy chủ khởi động lại; không ghi IP ra đĩa.

## Lệnh Harry tự chạy (Jarvis và Justin KHÔNG chạy fly)
```
cd /Users/harry/IdeaProjects/MazeGame
fly volumes create mca_data --region sin --size 1 -a mca-relay     # 1 GB, một lần
fly deploy --ha=false -a mca-relay                                  # fly.toml đã có [mounts] mca_data -> /data
fly machines list -a mca-relay                                      # phải đúng 1 máy (volume gắn một máy)
curl -s -X POST https://mca-relay.fly.dev/api/accounts -H 'Origin: https://me-cung-anh-sang.vercel.app' -H 'Content-Type: application/json' -d '{"name":"Kem"}'   # ra {"id":"K....."}
fly ssh console -a mca-relay -C 'ls /data/accounts'                 # thấy K....json
```
Sao lưu: `fly volumes snapshots list -a mca-relay` (Fly tự chụp hằng ngày). Chạy cục bộ: `ACCOUNTS_DIR=/tmp/acc ALLOWED_ORIGINS=http://localhost:4173 npm run relay`. Lưu ý: Dockerfile chạy root để ghi được volume `/data`.

## Lịch sử
- v1.00 · 2026-12-26 · tạo mới: hợp đồng API, chống đoán ID, lệnh deploy · Justin
