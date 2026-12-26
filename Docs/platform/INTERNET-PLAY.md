Phiên bản: v1.00 · 2026-12-26

# Chơi chung qua Internet, vật phẩm đội, sảnh theo bản đồ, giao dịch vàng (0.4.1) · thiết kế kỹ thuật

Tác giả: (Tech Lead) Ben, TL-1 · thẻ K-251226-08 · nhánh fix/0.4.1.
Nguồn (đọc 26/12/2026): `.claude/DECISIONS.md` REL-03, REL-04, DES-01 · `Docs/product/PO-DECISIONS.md` v1.33 PD-474, PD-475, PD-476 (PD-477 giao dịch: CHƯA có lúc viết, phần 4 dùng mặc định *giả định*) · `Docs/product/stories/US-BACKLOG.md` US-PARTY-17/20/21/22 · `Docs/qa/P7-LAN-DEPLOY.md` (June: `/lan` 404 trên Vercel) · `Docs/platform/MULTIPLAYER.md`, `LAN-DECISIONS.md` · mã: `tools/lan-server.mjs`, `src/net/*`, `src/sim/world.ts`, `src/sim/quests.ts`, `src/sim/netSnapshot.ts`, `src/party/teamCard.ts`, `src/domain/commands/registry.ts`.
Đã kiểm bằng lệnh: `fly platform regions` → vùng gần Việt Nam có `sin` (Singapore) và `nrt` (Tokyo); **không có `hkg`**.

Tóm tắt quyết định kỹ thuật:
- **Relay Internet** = chính lõi phòng của `tools/lan-server.mjs`, tách thành mô-đun dùng chung, chạy ở chế độ `internet` trên **một máy Fly ở `sin`**, `auto_stop = suspend`. Không chạy game trên máy chủ, không lưu gì (giữ nguyên tinh thần MULTIPLAYER).
- **Vật phẩm nhiệm vụ đội**: rà xong, sim đã gần như chung đội sẵn. Chỉ còn chìa nằm trên từng `Hero.keys`; giữ nguyên chỗ lưu (n=1 giống từng bit), chỉ đổi **cách đọc** (HUD + gợi ý dùng `World.partyKeys`). **Không sửa `src/sim`** cho PD-475.
- **Sảnh theo bản đồ**: thêm tin `pick` và `count` (đếm 3-2-1 do host phát), relay cho vào phòng đang chơi ở dạng **chờ** (⏳). **Hai nhóm bản đồ trong một phòng: KHÔNG làm ở 0.4.1** → xác nhận phương án TẠM của Mia: nhóm đầu vào, người còn lại chờ.
- **Giao dịch vàng**: hai pha qua host (đề nghị → hai bên ✔ → giữ chỗ → áp dụng), mỗi bên áp dụng nửa của mình bằng lệnh dịch vụ có `requestId = trade:<id>` (sổ ledger chống trùng có sẵn), nhật ký giao dịch trong bản lưu từng bé để phục hồi khi rớt mạng.
- Giao thức lên **v4** (máy 0.4.0 nhận `ver` → "cần cập nhật", đã có sẵn).

---

## 1. Relay qua Internet trên Fly.io

### 1.1 Hiện trạng và vì sao 404
- Trang lấy URL relay **cùng nguồn**: `src/net/session.ts` `defaultLanUrl()` → `wss://<host trang>/lan` (hoặc `?lan=host:port`).
- Relay chỉ có trong `tools/lan-server.mjs` (HTTP tĩnh + WebSocket `/lan`). Vercel là trang tĩnh nên `/lan` = 404, sảnh quay mãi (P7 ca 1, 2, 4).
- Lõi phòng của `lan-server.mjs` đã đủ tốt để đưa lên Internet: giới hạn tin theo phòng (xô token 600/500 mỗi giây), `maxPayload` 16 KB, nhịp tim 10 s, giữ chỗ 150 s, chuyển quyền chủ phòng, giới hạn 12 lần thử vào phòng mỗi kết nối. Phần thiếu: mã 6 số, khoá đoán theo địa chỉ mạng, kiểm Origin, hết hạn phòng, tắt danh sách phòng công khai, giới hạn kết nối theo địa chỉ.

### 1.2 Kiến trúc
```
Điện thoại bé (trang https://me-cung-anh-sang.vercel.app)
   │  wss://mca-relay.fly.dev/lan   (TLS do Fly kết thúc)
   ▼
Fly proxy (vùng sin) ──► 1 máy Fly: node relay-server.mjs (RELAY_MODE=internet, cổng 8080)
                             └─ rooms: Map trong bộ nhớ (không DB, không ghi đĩa)
Máy chủ phòng (host) = trình duyệt của bé tạo phòng: chạy World, phát snap 20 Hz (như LAN)
```
- **Đúng MỘT máy.** Phòng nằm trong bộ nhớ của một tiến trình; hai máy thì bé A và bé B có thể rơi vào hai máy khác nhau và không thấy phòng của nhau. Khi cần mở rộng mới tính `fly-replay` theo mã phòng (ngoài phạm vi 0.4.1).
- **Vùng `sin`** (Singapore): gần Việt Nam nhất trong danh sách Fly đã kiểm. Dự phòng `nrt`. Độ trễ ước tính Việt Nam → `sin` 30–60 ms một chiều (*giả định*, đo lại ở bước thử Fly). Input của khách đi khách → relay → host, ảnh đi host → relay → khách, nên khách thấy trễ khoảng 2 lần RTT (~100–150 ms). Chơi hợp tác vẫn ổn vì client đã nội suy ảnh (Giai đoạn 2); ghi rủi ro R3.
- **Tách mã relay** khỏi máy chủ LAN, cả hai dùng chung lõi:
  - `tools/relay/core.mjs`: lõi phòng (Bucket, phòng, giữ chỗ, chuyển quyền, định tuyến tin), tham số theo `mode: 'lan' | 'internet'`. Chuyển gần như nguyên văn từ `startLanServer`.
  - `tools/lan-server.mjs`: giữ lệnh `npm run lan` như cũ (HTTP tĩnh + `core` ở mode `lan`). Thêm `GET /lan/ping` → 204 để trang biết "có máy chủ LAN cùng nguồn" (mục 1.6).
  - `tools/relay/relay-server.mjs`: chỉ WebSocket `/lan` + `GET /healthz` → 200 `ok`, mode `internet`, không phục vụ tệp tĩnh. Đọc cấu hình từ biến môi trường.
  - `tools/relay/package.json`: chỉ phụ thuộc `ws` (bản khớp `package.json` gốc), để ảnh Docker nhỏ, không kéo cả Vite/Phaser.

### 1.3 Khác nhau giữa chế độ `lan` và `internet`
| Mục | `lan` (như nay) | `internet` (mới) | Nguồn |
|---|---|---|---|
| Mã phòng | 4 số, bỏ mã dễ đoán | **6 số** (100000–999999), bỏ mã dễ đoán (mở rộng `isGuessable` cho 6 số: toàn số giống nhau, dãy tăng/giảm, lặp 2 hoặc 3 ký tự, đối xứng) | PD-474 (2) |
| Danh sách phòng `list` | có (thẻ phòng trong sảnh) | **có từ ROOM-LOCK-01** (trước đó tắt, PD-474 (1)): tối đa 20 thẻ, phòng còn chỗ lên trước; thẻ chỉ có mã/nghề/tên ngắn/cấp/số người (+ `lk` nếu Khoá), không địa chỉ, không mật khẩu | ROOM-LOCK-01 |
| Thẻ phòng `hostHero` | có | không lưu, không gửi | AC-PARTY-17-7 |
| Sai mã | `nocode` | 5 lần sai **liên tiếp** theo địa chỉ mạng → khoá 60 s, mã lỗi mới `wait` kèm `s` (giây còn lại). Sai mã, phòng đã đóng, mã đã hết hạn: cùng một lỗi `nocode` (trung tính) | PD-474 (2), AC-PARTY-17-5/6 |
| Phòng trống | xoá khi `members.size === 0` | thêm: không còn ai **nối** trong **10 phút** → đóng (`closed why:'idle'`) | PD-474 (3) |
| Tuổi phòng | không giới hạn | **3 giờ**: tới hạn thì không nhận bé mới; nếu đang ở sảnh thì đóng ngay, nếu đang chơi thì đóng khi `lock off` (ván kết thúc) | AC-PARTY-17-6 |
| Mã đã đóng | cấp lại ngay | không cấp lại trong **24 giờ** (`recentCodes: Map<code, closedAt>`, dọn mỗi 10 phút) | PD-474 (3) |
| Origin | không kiểm | chỉ nhận Origin trong `ALLOWED_ORIGINS` | mục 1.4 |
| Địa chỉ mạng | `socket.remoteAddress` | header `Fly-Client-IP` (chỉ tin header này khi `RELAY_MODE=internet` và chạy sau Fly) | — |
| `maxRooms` | 50 | 300 (*giả định*; bộ nhớ ~2 KB/phòng) | — |

Hằng số đặt trong `core.mjs`, đọc đè bằng biến môi trường (`CODE_LEN`, `LOCK_FAILS=5`, `LOCK_MS=60000`, `IDLE_MS=600000`, `ROOM_MAX_MS=10800000`, `CODE_COOLDOWN_MS=86400000`), để PO đổi số TẠM mà không sửa mã.

### 1.4 Kiểm Origin, giới hạn kết nối và tốc độ
- **Origin** (bước `upgrade`, trước `handleUpgrade`): `ALLOWED_ORIGINS="https://me-cung-anh-sang.vercel.app"` (phân tách bằng dấu phẩy). Sai Origin → `socket.destroy()`, không trả nội dung. Bản xem thử của Vercel (`*.vercel.app` khác) không được nhận, trừ khi thêm vào biến (đặt khi cần thử).
  - Chế độ `lan`: chỉ nhận Origin cùng host với trang (`origin.host === req.headers.host`) hoặc không có Origin (Node test). Giữ được `?lan=` khi mở trang từ chính máy LAN.
  - Origin chỉ chặn trang web lạ nhúng relay; công cụ ngoài trình duyệt giả được Origin. Lớp chặn thật là giới hạn tốc độ và khoá đoán mã ở dưới.
- **Giới hạn theo địa chỉ mạng** (chỉ `internet`, bảng `perIp: Map<ip, {conns, fails, lockUntil, at}>` trong bộ nhớ, dọn mục cũ quá 10 phút, **không ghi log**):
  - tối đa **8 kết nối đồng thời**/địa chỉ (một nhà 3 máy + mở lại tab vẫn dư); quá → đóng mã 1008 `busy`;
  - mở kết nối mới tối đa 20 lần/phút/địa chỉ;
  - khoá đoán mã: `join` hoặc `rejoin` sai → `fails++`; đúng → `fails = 0`; `fails >= 5` → `lockUntil = now + 60 s`, mọi `join` trong thời gian khoá trả `{t:'err', c:'wait', s}` **mà không tra mã** (không lộ phòng có hay không). Khoá theo địa chỉ nên tải lại trang hay xoá dữ liệu không lách được (AC-PARTY-17-5). Client vẫn giữ bộ đếm riêng chỉ để vẽ ⏳ ngay.
  - Ghi nhận: nhiều nhà dùng chung một địa chỉ (trường học, mạng di động CGNAT) có thể khoá lẫn nhau 60 s. Chấp nhận ở 0.4.1 (R6).
- **Giữ nguyên**: xô token mỗi phòng (600 tin, nạp 500/s), xô 20/10 cho kết nối chưa vào phòng, `maxPayload` 16 KB, `maxJoinTries` 12 mỗi kết nối, nhịp tim 10 s (cũng giữ kết nối sống qua Fly proxy).
- **Không ghi**: địa chỉ mạng, mã phòng, nội dung tin. Log chỉ có số đếm mỗi 5 phút (`rooms`, `conns`, `locks`) để theo dõi chi phí và lạm dụng.

### 1.5 Fly: cấu hình đề xuất (CHƯA tạo app, CHƯA deploy)
Ảnh Docker: `tools/relay/Dockerfile` (ngữ cảnh build = gốc repo):
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY tools/relay/package.json tools/relay/package-lock.json ./
RUN npm ci --omit=dev
COPY tools/relay/*.mjs ./
ENV NODE_ENV=production PORT=8080 RELAY_MODE=internet
USER node
EXPOSE 8080
CMD ["node", "relay-server.mjs"]
```
`.dockerignore` ở gốc: loại `node_modules`, `dist`, `Docs`, `test-results`, `.claude`.

`fly.toml` (gốc repo hoặc `tools/relay/fly.toml`):
```toml
app = "mca-relay"            # tên đề xuất, Harry chọn khi tạo
primary_region = "sin"

[build]
  dockerfile = "tools/relay/Dockerfile"

[env]
  RELAY_MODE = "internet"
  ALLOWED_ORIGINS = "https://me-cung-anh-sang.vercel.app"

[http_service]
  internal_port = 8080
  force_https = true
  auto_stop_machines = "suspend"   # giữ bộ nhớ (phòng đang chờ) khi ngủ, dậy nhanh hơn "stop"
  auto_start_machines = true
  min_machines_running = 0
  [http_service.concurrency]
    type = "connections"
    soft_limit = 800
    hard_limit = 1000

[[http_service.checks]]
  method = "GET"
  path = "/healthz"
  interval = "30s"
  timeout = "2s"
  grace_period = "5s"

[[vm]]
  size = "shared-cpu-1x"
  memory = "256mb"
```
Các bước khi Harry duyệt (ghi ở đây để Dev làm đúng, KHÔNG chạy trong thẻ này):
1. `fly apps create mca-relay` (hoặc `fly launch --no-deploy --copy-config`).
2. `fly deploy --ha=false` (**bắt buộc `--ha=false`**: mặc định Fly tạo 2 máy, phòng sẽ bị chia đôi), rồi `fly scale count 1 --region sin` và kiểm `fly machines list` = 1.
3. Kiểm: `curl -s https://mca-relay.fly.dev/healthz` = `ok`; script node mở `wss://mca-relay.fly.dev/lan` với Origin Vercel tạo phòng, nhận mã 6 số; Origin khác bị đóng.
4. Vercel: thêm biến `VITE_RELAY_URL=wss://mca-relay.fly.dev/lan` cho môi trường Production rồi build lại.

**Tự ngủ và khởi động lạnh**
- Fly proxy dừng máy khi **không còn kết nối** một lúc; mỗi WebSocket đang mở (kể cả bé đang ở sảnh) giữ máy thức. Chọn `suspend` thay vì `stop`: phòng có thành viên đang "mất sóng" (giữ chỗ 150 s) không còn kết nối nào nhưng vẫn còn trong bộ nhớ, máy ngủ rồi dậy vẫn giữ được.
- Máy ngủ: kết nối đầu tiên đánh thức máy. Ước tính dậy từ `suspend` dưới 1 s, từ `stop` 2–4 s (*giả định*, đo ở bước thử Fly). Client đặt `connectTimeoutMs` = **8 s** cho relay Internet (LAN giữ 5 s) để lần nối đầu không bị tính là hỏng.
- Máy khởi động lại (deploy, Fly bảo trì) = mất mọi phòng. Client nhận `close`, nối lại, `rejoin` trả `nocode` → hiện "phòng đã đóng" như khi chủ phòng rời. Deploy relay chỉ làm lúc không có ai chơi (xem `fly logs` số đếm `conns`).

**Chi phí ước tính** (*giả định*, kiểm lại bảng giá Fly trước khi tạo app):
| Khoản | Cách tính | Ước / tháng |
|---|---|---|
| Máy shared-cpu-1x 256 MB | ~2 USD/tháng nếu chạy 24/7; ngủ khi không ai chơi nên trả theo giờ thức | 0,3–2 USD |
| Băng thông ra | snap ~1,5 KB × 20 Hz ≈ 30 KB/s cho mỗi khách; phòng 3 bé ≈ 60 KB/s ≈ 0,22 GB/giờ chơi; vùng châu Á ~0,04 USD/GB | 100 giờ-phòng ≈ 22 GB ≈ 0,9 USD |
| IPv4 riêng | không cần (dùng IPv4 chung + IPv6 của Fly) | 0 |
| **Tổng** | | **dưới 5 USD/tháng** ở quy mô gia đình |
Đặt giới hạn chi tiêu trong tổ chức Fly. Đo cỡ snap thật bằng `worldLogger`/đếm byte ở host trước khi chốt số.

### 1.6 URL relay cho bản build
Thay `defaultLanUrl()` bằng `relayEndpoints()` trả danh sách đường nối:
```ts
type Endpoint = { kind: 'lan' | 'internet'; url: string };
// 1. ?lan=host:port (thử tay) → chỉ [lan] như hiện nay.
// 2. LAN cùng nguồn: chỉ khi GET /lan/ping trả 204 (trang đang mở từ `npm run lan`) → thêm { kind:'lan', url: ws(s)://<host>/lan }.
// 3. Internet: import.meta.env.VITE_RELAY_URL có giá trị VÀ công tắc phụ huynh "Chơi qua Internet" đang bật (REL-04: mặc định BẬT) → thêm { kind:'internet', url }.
```
- Biến Vite: `VITE_RELAY_URL` (đặt ở Vercel; khai báo trong `src/vite-env.d.ts`). Build cục bộ không có biến → chỉ còn LAN, hành vi như 0.4.0.
- Bản `npm run lan` dùng cùng `dist/` với Vercel vẫn hoạt động: `/lan/ping` trả 204 nên có nút 🏠💻 LAN; nếu `dist/` có `VITE_RELAY_URL` thì có thêm nút Internet.
- Sảnh: hai nút to ở pha chọn đường: 🏠💻 (LAN, chỉ khi có) và 🌐 (Internet, mờ khi công tắc tắt, AC-PARTY-17-1). Chỉ có một đường thì vào thẳng.
- Phiên (`LanSession`) nhận thêm `kind`; ở `internet` sảnh không gửi `list`, chỉ có Tạo phòng và bàn phím **6 số**. Độ dài bàn phím lấy theo `kind`, không đoán theo mã.
- CSP/Service worker: thêm `connect-src wss://mca-relay.fly.dev` nếu `vercel.json` có CSP (hiện chưa có); `sw.js` không chặn WebSocket.

### 1.7 Không nối được (theo PD-474, AC-PARTY-20-1..3)
- `LanConnection` thêm `maxConnectTries` (mặc định **3**). Đường `list` (đang xem sảnh) và lần nối đầu của `create`/`join` đếm số lần hỏng **liên tiếp**; tới 3 → `wanted = false`, `setState('idle')`, phát `{type:'failed', reason:'connect'}`. Hiện nay đường `list` thử mãi (`connection.ts` ~dòng 276): đó là gốc lỗi "quay mãi".
- Nối được một lần thì đặt lại bộ đếm. Đường `rejoin` giữa ván giữ nguyên logic ân hạn 150 s (`reason:'grace'`).
- UI (Dev FE, theo PD-474): dừng quay, hiện 📶✖ + 🏠 + nút 🔄 to, đọc to một lần; 🔄 gọi lại `browse()/create()` với bộ đếm mới (tối đa 3 lần nữa). Nếu còn đường `lan` thì nút 🏠💻 vẫn bấm được (AC-PARTY-20-3).
- Mã lỗi relay mới: `wait` (khoá đoán mã, kèm `s`), `idle`/`time` trong `closed.why`. Thêm vào `ErrCode` và `ERR_TEXT` (icon ⏳, 🚪).

---

## 2. Vật phẩm nhiệm vụ chung đội (PD-475)

### 2.1 Kết quả rà (mọi trạng thái "đồ nhiệm vụ" trong sim)
| Thứ | Nằm ở | Riêng từng bé hay chung | Đồng bộ qua `netSnapshot` | Việc cần làm |
|---|---|---|---|---|
| Chìa đang giữ | `Hero.keys` (`world.ts` 1935 nhặt: `h.keys++`) | **lưu riêng**, nhưng **dùng chung**: cửa lấy của người mở trước, rồi của chỗ có chìa đầu tiên (`world.ts` 2197); bé bị gỡ chỗ thì chìa chuyển cho bé còn lại (`world.ts` 1844) | `h[i].k` (`netSnapshot.ts` 198/598) | Chỉ đổi cách hiển thị: HUD dùng `World.partyKeys` (`world.ts` 538) |
| Chìa trên đất | `World.keysOnGround` | chung (một danh sách) | `kg` | không |
| Tiến độ nhiệm vụ (mọi mẫu: `supplies`, `rescue`, `treasure` mảnh bản đồ, `st_pickup`, `st_clue`, `st_light`, `st_visit`, `st_rotate`, `st_sequence`, `st_spawner`, `st_anchor`, `st_escort`, `st_defeat`, `st_boss`, `st_skill`…) | `World.quests[].progress/done/revealed/step/vals` (`quests.ts` `QuestState`) | **chung** (một bản cho cả World, `questHook` không phân biệt bé) | `q` | không |
| Đồ nhiệm vụ đã nhặt/đã dùng (hòm tiếp tế, manh mối, trụ sáng…) | `World.questDone` (Set id) | chung | `qd` | không |
| Rương kho báu ẩn/hiện | `World.chests[].hidden` | chung | `hd` | không |
| Xe hộ tống, cơ cấu | `World.cart`, `mechanisms` | chung | `ct`, `m` | không |
| Pet | `World.pets[].ownerSeat` | riêng (không phải đồ nhiệm vụ) | — | không |
| Vàng, EXP, đồ rơi, rương thường, bình máu, mảnh boss/rune (`materials` kind `shard`/`badge`) | ngoài sim (bản lưu từng bé, qua `reward.claim`/`credit`) | **riêng** (giữ nguyên, PD-475 "KHÔNG chung", LAN-DECISIONS #9) | — | không |

Kết luận: trong sim **chỉ chìa là lưu theo bé**; mọi tiến độ gom/nhặt khác đã là trạng thái của World nên đã chung đội và đã đồng bộ. Sự kiện đã có chỗ người nhặt: `keyTaken.seat`, `questProgress.seat`, `questComplete.seat/credit` (`src/sim/types.ts` 57–76), đủ để vẽ hiệu ứng "ai nhặt".

### 2.2 Thiết kế "kho chung đội" (không đổi sim)
- **Không chuyển `keys` từ Hero sang World.** Lý do: `Hero.keys` nằm trong bản lưu giữa màn (`world.ts` 2384/2411), trong ảnh mạng và trong vết golden; dời chỗ lưu thì phải tạo lại golden (cấm theo CLAUDE.md, PD-418) mà hành vi không đổi. Ngữ nghĩa "chung đội" đã đúng ở 3 điểm: nhặt (một chìa, không nhân theo số bé), dùng (ai đứng ở cửa cũng dùng được), gỡ chỗ (không mất).
- "Kho đội" là một **khung nhìn chỉ đọc** ở tầng game, tính từ World mỗi khung:
  ```ts
  // src/game/party/teamBag.ts (mới, game không import net)
  export function teamBag(w: World): { keys: number; quests: { id: string; icon: string; n: number; of: number }[] }
  // keys = w.partyKeys; quests = nhiệm vụ đang mở có target > 1 và loại gom/nhặt (progress/target)
  ```
  n=1 dùng chung hàm này (một bé thì `partyKeys === hero.keys`), nên HUD một mình không đổi số hiển thị.
- **Sửa nhỏ bắt buộc** (lỗi có sẵn khi chơi chung): `HudScene.ts` 1061 hiện "Cửa khóa — cần …" khi `h.keys === 0` dù bạn đang giữ chìa. Đổi thành `w.partyKeys === 0`. Rà các chỗ còn đọc `hero.keys` trong `src/game`, `src/ui`: `grep -rn "\.keys\b" src/game src/ui`.
- **Hiệu ứng nhặt cho cả đội** (AC-PARTY-21-3): `MazeScene` đã nhận `keyTaken`/`questProgress` trên mọi máy (khách nhận qua `ev` của snap). Hiện chỉ máy người nhặt hiện toast (`mine`). Thêm: mọi máy vẽ chip nhỏ "chân dung Bơ/Sữa/Kem của `seat` + icon vật" bay vào ô HUD đội, tiếng `pickup` nhẹ; giảm chuyển động thì đứng yên. Không chữ mới.
- **Rớt mạng** (AC-PARTY-21-5): bé rớt vẫn là bóng giữ chỗ, `keys` còn trên Hero của bé đó và vẫn được tính trong `partyKeys` và vẫn dùng được ở cửa (`world.ts` 2197 tìm mọi bé có chìa `!removed`). Hết 150 s thì `removeSeat` chuyển chìa. Không cần mã mới.
- **Hết ván**: chìa/tiến độ thuộc World nên tự mất khi World mới; thưởng nhiệm vụ vẫn theo `credit` (không đổi).
- **Golden n=1**: phần này không đụng `src/sim`. Cổng kiểm vẫn chạy `npx vitest run src/sim/golden` (baseline 0 diff) và `node tools/check-boundaries.mjs`.

---

## 3. Sảnh theo bản đồ và vào chơi chung mọi lúc (PD-476, DES-BAG-01 §3)

### 3.1 Hiện trạng
- Sảnh hiện tại: chỉ host chọn vùng (`lobby.tsx` 198, 455–464), khách bấm Sẵn sàng, host bấm 🚀 → `start` kèm `StartInfo` (màn, hạt giống, các chỗ). Relay khoá phòng (`lock`), người mới vào nhận `started`.
- Host = trình duyệt chạy World. Một phòng chỉ có một host và một World.

### 3.2 Thay đổi giao thức (v4)
Tin ván (`AppMsg`, đi trong `m.d`):
| Tin | Chiều | Trường | Ý nghĩa |
|---|---|---|---|
| `pick` | mọi máy → tất cả | `r` (id vùng ≤ 24), `lv?` | bản đồ bé đang chọn; gửi lại khi đổi, khi có người vào, khi nối lại (như `ready`) |
| `ready` | như cũ | `on` | sẵn sàng; tự tắt khi đổi bản đồ |
| `count` | host → tất cả | `r`, `party` (chỗ), `at` (giờ relay, ms) hoặc `cancel: true` | host phát khi đủ điều kiện; mọi máy vẽ 3-2-1 theo `at` (đồng hồ đã đồng bộ qua `ClockSync`) |
| `start` | như cũ | `party` = đúng nhóm của `count` | host gửi khi tới `at` |
| `wait` | host → máy không trong nhóm | `r` | vẽ ⏳ "đội đang chơi" + bản đồ của đội |

Luật host (thuần dữ liệu, đặt trong `src/net/room.ts` để test được):
- **Nhóm** = các chỗ đang nối, `pick.r` bằng `pick.r` của **host**, `ready` (host coi như sẵn sàng khi đã chọn). Cần ≥ 2 chỗ.
- Đủ nhóm → `count` với `at = now + 3000`. Trong 3 s nếu có bé trong nhóm đổi bản đồ, bỏ sẵn sàng, mất sóng hoặc rời → `count cancel`. Bé ngoài nhóm đổi sang bản đồ đó **trước `at`** → host phát `count` mới cùng `at` với nhóm lớn hơn (AC-PARTY-22-5).
- Tới `at` → `start {party}` + relay `lock {on:true, party}`. Chỗ ngoài nhóm nhận `wait`.
- Bản 0.4.1: **nhóm phải có host** (host là máy chạy World). Hai khách chọn chung một bản đồ khác host thì thấy 🔀 cạnh host và không đếm. Đây là giới hạn đơn giản nhất mà vẫn đúng PD-476 ("chọn cùng bản đồ với bạn là vào"); ghi rõ cho Dom/Mia. Bản sau có thể chọn "host của ván" = chỗ nhỏ nhất trong nhóm (relay đã có cơ chế đổi `hostSeat` qua tin `host`), ước 4–6 giờ.

Thay đổi relay (`core.mjs`):
- `lock` nhận thêm `party: Seat[]`. Khi khoá: `room.party = new Set(party)`.
- Định tuyến: `to: '*'` khi phòng khoá = **chỉ trong nhóm** (snap 20 Hz không gửi cho bé đang chờ, đỡ băng thông và đỡ bé chờ phải phân tích ảnh); thêm `to: 'all'` = mọi người trong phòng (dùng cho `pick`, `ready`, `wait`, emote ở sảnh).
- `join` khi phòng **đang khoá** và còn chỗ: được vào ở dạng chờ (`joined.locked = true`, không trong `party`), thay cho `err started` (AC-PARTY-22-6). Phòng đủ 3 chỗ vẫn `full`.
- `lock {on:false}` (ván kết thúc, host gửi kèm `end`) → `party` xoá, mọi người về sảnh, `ready` đặt lại.
- Số người của ván vẫn chốt lúc bắt đầu (LAN-DECISIONS #6): bé chờ không bao giờ được thêm vào World đang chạy.

### 3.3 Vào chơi chung từ bảng Tạm dừng (phía app, Dev FE)
- `App.openPartyFromMaze()`: gọi lệnh lưu mê cung có sẵn (`maze.save`, `App.ts` ~400) **xong mới** mở sảnh với `initialRegion` = vùng đang chơi và tự gửi `pick` vùng đó. Không hỏi xác nhận (DES-01 DQ-03).
- Nút mờ khi đang đánh boss (DQ-02), ẩn khi đang ở ván chung, đua, cảnh truyện.
- Thoát sảnh / ván chung xong → màn Hành trình, thẻ "Tiếp tục mê cung đang dở" chọn sẵn (đọc bản lưu `ACTIVE_MAZE`). Lỗi mạng trong sảnh mở từ mê cung → nút "Quay lại mê cung" gọi thẳng đường tiếp tục, không qua Hành trình (AC-PARTY-22-3).
- Ván chung luôn tạo World mới (`newMazeId(region)`), không đụng bản lưu mê cung riêng (không trộn).

### 3.4 Hai nhóm bản đồ trong một phòng: đánh giá khả thi
| Cách | Cần gì | Chi phí / rủi ro | Kết luận |
|---|---|---|---|
| A. Host chạy 2 World | host điện thoại chạy 2 sim + 2 luồng snap | CPU/pin host gấp đôi (máy yếu đã sát 60 fps với 1 World), relay phải định tuyến theo nhóm, giao thức snap thêm id World, `partyScale` theo từng nhóm | Không |
| B. Mỗi nhóm một host | relay có `hostSeat` theo nhóm, chuyển quyền chủ phòng theo nhóm | viết lại phần host/`decline`/`hostLeft` của relay + `link.ts`; ước 12–16 giờ + e2e mới | Không ở 0.4.1 |
| C. Tự tách phòng | relay tạo phòng con, chuyển nhóm sang | đổi mã giữa chừng, bé chưa biết đọc khó hiểu | Không |
| **D. Một ván một bản đồ, người khác chờ (TẠM của Mia)** | như 3.2 | không thêm tải; với tối đa 3 bé, "nhóm thứ hai" chỉ có thể là **một bé**, mà một bé thì chơi một mình được | **Chọn** |

Thêm cho phương án D: bé đang chờ có thể bấm ✕ để về mê cung riêng (vẫn ở trong phòng nếu chọn "chờ ở đây" 🔔; ngoài phạm vi 0.4.1 nếu Dom chưa thiết kế). Ván kết thúc thì bé chờ vào nhóm kế tiếp.
→ **Ben xác nhận cho PD-476: kỹ thuật 0.4.1 KHÔNG cho 2 nhóm bản đồ cùng lúc trong một phòng; nhóm có host vào trước, người còn lại chờ.** Mia ghi lại TẠM → CHỐT nếu đồng ý.

---

## 4. Khung giao dịch đổi đồ bằng vàng giữa các bé

PD-477 chưa có lúc viết. Các luật sản phẩm dưới đây là **mặc định đề xuất (*giả định*)** để Mia chốt; phần kỹ thuật không phụ thuộc vào số cụ thể.

### 4.1 Luật đề xuất (*giả định*, chờ PD-477)
- Chỉ giữa các bé **trong cùng một phòng**, chỉ ở **sảnh** (không giữa ván, không giữa trận boss).
- Một lần đổi: bên A đưa tối đa 3 món đồ (không đang mặc, không khoá ⭐) và/hoặc vàng; bên B trả vàng và/hoặc tối đa 3 món. Mỗi bé chỉ một giao dịch đang mở.
- Giá vàng gợi ý = giá bán ở cửa hàng; giới hạn trong khoảng 0,5×–2× giá đó (chống bé lớn "mua rẻ" bé nhỏ). Cho tặng (0 vàng) hay không: Mia quyết.
- Mọi bước bằng icon (đồ, 🪙 số, ✔/✖), không ô gõ chữ.
- Công tắc phụ huynh "Cho đổi đồ" (mặc định do Mia quyết).

### 4.2 Giao thức (tin `AppMsg` v4, host làm điều phối)
```
A ──tOffer{id?,to:B,give,want}──► host  (host kiểm: cùng phòng, ở sảnh, A/B không có giao dịch mở, số món ≤ 3, vàng ≥ 0)
host ──tOffer{id,from:A,give,want}──► B        id = `${code}-${n}-${rand6}` do host cấp
B ──tAns{id, ok}──► host ──► A                 B ✖ hoặc 30 s không trả lời → tStop{id,'no'}
A ──tAns{id, ok:true}──► host                  (A xác nhận lại lần cuối sau khi B ✔: "hai bên xác nhận")
host ──tPrep{id}──► A, B
A, B: lệnh trade.prepare (giữ chỗ) ──tReady{id, ok}──► host
host: cả hai ok → tDo{id} cho A và B ; có bên lỗi/10 s → tStop{id,'fail'} cho cả hai
A, B: nhận tDo → lệnh trade.commit ──tDone{id}──► host ; nhận tStop → trade.abort
```
- `give`/`want` dùng `ItemWire` (id mẫu đồ, độ hiếm, cấp, dòng chỉ số đã quay, sao) + `gold`. Không có id bản lưu, không tên.
- **Zero-trust**: bên nhận kiểm lại `ItemWire` với nội dung (`content`): mẫu tồn tại, chỉ số nằm trong khoảng quay của mẫu/cấp, cấp ≤ cấp tối đa. Sai → `tReady{ok:false}` → hủy. Bên đưa kiểm mình thật sự có đồ/vàng (lệnh prepare thất bại nếu không). Host chỉ điều phối, **không chạm bản lưu bé khác** (LAN-DECISIONS #9 giữ nguyên).

### 4.3 Lệnh dịch vụ và bản lưu từng bé
Thêm vào `src/domain/commands/` (tệp mới `tradeCommands.ts`, đăng ký ở `registry.ts`):
| Lệnh | `requestId` | Việc |
|---|---|---|
| `trade.prepare` | `trade:<id>:prep` | kiểm sở hữu/đủ vàng; ghi `char.trades[id] = {state:'prep', give, want, peer: seat-tạm, at}`; đánh dấu món đưa là **đang giữ** (ẩn khỏi bán/mặc/đổi khác), trừ tạm vàng đưa vào `escrowGold` |
| `trade.commit` | `trade:<id>:commit` | bỏ món đưa, cộng món nhận (tạo bản ghi đồ mới, id mới), vàng: trừ phần đưa / cộng phần nhận; `trades[id].state = 'done'` |
| `trade.abort` | `trade:<id>:abort` | trả món/vàng đang giữ; `state = 'void'`; gọi khi đã `done` thì không làm gì |
- Sổ `ledger` theo `requestId` đã có (`src/storage/types.ts` `findLedger`, `records.ts` 101–116): gửi lại cùng lệnh trả nguyên kết quả cũ, **không cộng hai lần**. Đây là chốt chống trùng chính.
- `trades` giữ tối đa 20 mục gần nhất (mục `done`/`void` quá 7 ngày thì dọn). Thêm trường vào schema nhân vật có giá trị mặc định → bản lưu cũ đọc được (DV7: không cần migration dữ liệu, chỉ mặc định rỗng).

### 4.4 Rớt mạng và chống trùng lặp
| Lúc rớt | Bên rớt khi quay lại | Kết quả |
|---|---|---|
| Trước `tPrep` | không có gì trong bản lưu | host `tStop` cho bên kia; không ai mất gì |
| Đã `prepare`, chưa nhận `tDo`/`tStop` | thấy `trades[id].state='prep'` → gửi `tAsk{id}` cho host **và** cho bên kia (`to: peer`) | bên nào đã nhận `tDo` (đã ghi `done`) trả `tDo`, host còn nhớ trả quyết định; nhận `tDo` → commit, nhận `tStop` → abort |
| Đã nhận `tDo`, chưa commit xong (tắt app) | `state='prep'` + quyết định chưa ghi → như dòng trên | commit chạy lại an toàn nhờ `requestId` |
| Host rớt / phòng đóng trước khi phát `tDo` | không ai nhận `tDo` | cả hai hết hạn → abort (không ai mất gì) |
| Một bên nhận `tDo` rồi phòng đóng, bên kia chưa | bên chưa nhận giữ `prep` (món/vàng hiện ⏳) tới khi gặp lại bạn trong phòng nào đó (`tAsk`) hoặc **24 giờ** → abort | ca hiếm duy nhất có thể lệch (một bên đã đổi, bên kia hoàn lại). Lệch theo hướng **không bé nào mất đồ** (chấp nhận "thừa" một chút vàng/đồ hơn để bé không khóc); ghi số đếm để theo dõi (R9) |
- Host giữ `decisions: Map<id, 'do'|'stop'>` suốt đời phòng và gửi kèm trong ảnh đầy đủ khi chuyển quyền chủ phòng? **Không cần**: quyết định luôn hỏi lại được từ bản lưu của bên kia.
- Một bé không thể mở 2 giao dịch (host chặn + `prepare` từ chối nếu có `prep` khác chưa xong), nên không tiêu một món hai lần.

---

## 5. Chia việc cho Dev, rủi ro, cách kiểm

### 5.1 Danh sách việc (ước lượng giờ agent, đã gồm test)
| # | Việc | Tệp | Phụ thuộc | Ai (đề xuất) | Giờ |
|---|---|---|---|---|---|
| R1 | Tách lõi phòng `tools/relay/core.mjs` từ `lan-server.mjs`, không đổi hành vi; test relay cũ vẫn xanh | `tools/relay/core.mjs`, `tools/lan-server.mjs`, test relay | — | Dev BE (Justin) | 2 |
| R2 | Chế độ `internet`: mã 6 số, tắt `list`, khoá đoán theo địa chỉ, giới hạn kết nối/địa chỉ, hết hạn 10 phút/3 giờ/24 giờ, Origin, `/healthz`, `/lan/ping` | `core.mjs`, `tools/relay/relay-server.mjs`, `lan-server.mjs` | R1 | Dev BE | 5 |
| R3 | Dockerfile, `package.json` riêng, `fly.toml`, `.dockerignore`, `npm run relay` (chạy cục bộ mode internet) | `tools/relay/*`, `fly.toml`, `package.json` (script) | R2 | Dev BE | 1 |
| R4 | Giao thức v4 phía relay: `lock.party`, `to:'all'`, vào phòng khoá ở dạng chờ, mã 4/6 số, lỗi `wait` | `core.mjs` | R1 | Dev BE | 2 |
| C1 | `protocol.ts` v4 (Code 4|6, ErrCode `wait`, tin `pick/count/wait`, tin giao dịch), `relayEndpoints()`, `VITE_RELAY_URL`, `kind` trong `LanSession` | `src/net/protocol.ts`, `session.ts`, `src/vite-env.d.ts` | — (song song R2) | Dev FE (Will) | 3 |
| C2 | `maxConnectTries=3` + `connectTimeoutMs` 8 s cho internet | `src/net/connection.ts`, `net.test.ts` | C1 | Dev FE | 1,5 |
| C3 | Luật nhóm/đếm trong `room.ts` (thuần, có unit test) + UI sảnh: ô bản đồ từng bé, 🔀, đếm 3-2-1, ⏳ chờ, chọn đường 🏠💻/🌐, bàn phím 6 số | `src/net/room.ts`, `src/ui/lobby.tsx`, css | C1, R4, thiết kế Dom | Dev FE | 6 |
| C4 | `openPartyFromMaze`, nút Chơi cùng trong Tạm dừng (mờ ở boss), thẻ tiếp tục, Quay lại mê cung | `src/app/App.ts`, `src/ui/*` bảng Tạm dừng, Hành trình | C3 | Dev FE | 3 |
| C5 | Công tắc phụ huynh "Chơi qua Internet" (REL-04 mặc định BẬT) | góc phụ huynh `src/ui` | — | Dev FE | 1 |
| S1 | HUD kho đội (`teamBag`), sửa gợi ý cửa `partyKeys`, hiệu ứng nhặt cả đội | `src/game/party/teamBag.ts`, `HudScene.ts`, `MazeScene.ts` | — | Dev FE | 3 |
| T1 | Lệnh `trade.prepare/commit/abort` + schema `trades`/`escrowGold` + kiểm `ItemWire` | `src/domain/commands/tradeCommands.ts`, `registry.ts`, `records.ts`/schema nhân vật | PD-477 | Dev BE | 5 |
| T2 | Điều phối giao dịch ở host + phục hồi `tAsk` | `src/party/trade.ts` (mới), `link.ts` | T1, C1 | Dev BE | 4 |
| T3 | UI giao dịch (sau thiết kế Dom) | `src/ui/trade.tsx` (mới) | T2, Dom | Dev FE | 6 |
| Q1 | e2e 3 trình duyệt qua relay mode internet cục bộ + ca "relay không tồn tại" + ca khoá 5 lần sai | `tests/e2e/internet_party.spec.ts`, config riêng | R2, C1–C3 | QC thiết kế TC, Tester chạy | 4 |
| F1 | Thử trên Fly (sau khi Harry duyệt tạo app): deploy `--ha=false`, đo cold start, RTT, cỡ snap, 3 điện thoại | — | R3, Q1 | Ben + Tester | 1,5 |
Tổng ≈ 48 giờ agent. Đường găng: R1 → R2/R4 → C3 → C4 → Q1 → F1 (~21 giờ). Giao dịch (T1–T3, ~15 giờ) độc lập, chờ PD-477 + thiết kế Dom; có thể dời sang 0.4.2 nếu cần ra 0.4.1 sớm.
Song song an toàn (khác nhóm tệp): {R1–R4} ‖ {C1, C2, C5} ‖ {S1} ‖ {T1}.

### 5.2 Rủi ro
| # | Rủi ro | Mức | Giảm thiểu |
|---|---|---|---|
| R1 | Fly chạy 2 máy (mặc định HA) → phòng bị chia, bé không vào được mã bạn | Cao | `fly deploy --ha=false`, `fly scale count 1`, kiểm `fly machines list` trong F1; thêm `/healthz` trả `machine` id để test |
| R2 | Máy relay khởi động lại (deploy, bảo trì) → mất mọi phòng | Trung bình | deploy khi `conns = 0`; client hiện "phòng đã đóng" rõ ràng; không có dữ liệu bé nào mất (bản lưu ở máy bé) |
| R3 | Trễ Internet (~100–150 ms cho khách) làm đánh/né khó chịu | Trung bình | đo ở F1; nội suy sẵn có; nếu tệ, gợi ý bé có máy ổn định làm chủ phòng (LAN-DECISIONS #7) |
| R4 | Khởi động lạnh làm lần nối đầu quá giờ → tưởng hỏng | Thấp | `suspend`, `connectTimeoutMs` 8 s, 3 lần thử |
| R5 | Lạm dụng (bot dò mã, mở nhiều kết nối) → tốn tiền | Thấp | 10⁶ mã + khoá 5 lần + 8 kết nối/địa chỉ + `maxRooms`, giới hạn chi tiêu Fly, `hard_limit` 1000 |
| R6 | Mạng chung địa chỉ (trường, CGNAT) khoá lẫn nhau 60 s | Thấp | chấp nhận ở 0.4.1; nếu báo lỗi, khoá theo (địa chỉ + mã thử) |
| R7 | Máy 0.4.0 còn trong bộ nhớ đệm PWA nói giao thức v3 | Trung bình | relay trả `ver` → "cần cập nhật" (đã có); `sw.js` cập nhật khi mở lại |
| R8 | Origin giả được bằng công cụ ngoài trình duyệt | Thấp | Origin chỉ là lớp ngoài; không có dữ liệu cá nhân trên relay; lớp thật là R5 |
| R9 | Giao dịch lệch ở ca hiếm (mục 4.4 dòng cuối) | Thấp | lệch về phía không ai mất đồ; số đếm `trade.void_after_peer_done` trong nhật ký phiên |
| R10 | Sửa UI/HUD vô tình đụng `src/sim` → golden đổi | Thấp | thiết kế này không cần sửa `src/sim`; cổng golden + `check-boundaries` trong mọi PR |
| R11 | Bé chờ nhận snap 20 Hz nếu định tuyến sai → lag máy yếu | Thấp | `to:'*'` = chỉ nhóm khi khoá; unit test relay |

### 5.3 Cách kiểm (lệnh máy)
- **Unit relay** (Node, đồng hồ giả qua `now` đã có trong `startLanServer`): mã 6 số đúng dạng và không dễ đoán; `list` rỗng ở internet; sai 5 lần → `wait` lần 6 kể cả kết nối mới cùng địa chỉ, hết 60 s vào được; phòng không ai nối 10 phút → đóng, mã cũ trả `nocode`; 3 giờ → không nhận mới; mã đóng không cấp lại trong 24 giờ; Origin sai bị hủy; 9 kết nối cùng địa chỉ → cái thứ 9 bị đóng; `to:'*'` khi khoá không tới bé chờ; join khi khoá → `joined.locked`. Lệnh: `npx vitest run tools/relay` (hoặc test hiện có của lan-server).
- **Unit client**: `net.test.ts` thêm ca 3 lần nối hỏng → `failed connect` và dừng; `room.ts` luật nhóm/đếm/huỷ đếm; `relayEndpoints()` theo bảng (có/không `VITE_RELAY_URL`, có/không `/lan/ping`, công tắc tắt).
- **Unit giao dịch**: prepare → commit gửi hai lần cùng `requestId` → vàng/đồ chỉ đổi một lần; prepare → abort trả đúng; prepare khi đang có giao dịch khác → từ chối; `ItemWire` sai khoảng chỉ số → từ chối; dừng giữa prepare và commit rồi chạy lại.
- **Golden**: `npx vitest run src/sim/golden` = 0 diff; `node tools/check-boundaries.mjs` sạch.
- **e2e 3 trình duyệt qua relay thật cục bộ**: `node tools/relay/relay-server.mjs` với `RELAY_MODE=internet PORT=<cổng riêng> ALLOWED_ORIGINS=http://localhost:<cổng preview>`; build với `VITE_RELAY_URL=ws://127.0.0.1:<cổng>/lan`; 3 context Playwright: tạo phòng 6 số, 2 bé vào bằng bàn phím số, chọn cùng bản đồ → đếm 3-2-1 → cùng vào; bé thứ ba chọn bản đồ khác → 🔀 rồi ⏳; nhặt chìa ở máy B, cửa mở ở máy C; ca "relay không tồn tại" (URL trỏ cổng đóng) → 📶✖ sau 3 lần, không quay; ca 5 lần sai mã → ⏳. Cổng riêng, không chạy song song build (bài học B13/B16).
- **Thử Fly (F1, sau khi Harry duyệt)**: `curl /healthz`; script node đo thời gian mở WebSocket khi máy đang ngủ (5 lần) và RTT `ping` (20 mẫu) từ Việt Nam; 3 điện thoại khác mạng (Wi-Fi nhà, 4G) chơi 10 phút; đọc cỡ snap trung bình để chốt bảng chi phí.

---

## Lịch sử
- v1.00 · 2026-12-26 · tạo mới: relay Internet trên Fly (sin, 1 máy, suspend, Origin, mã 6 số, khoá đoán, hết hạn, URL `VITE_RELAY_URL`), rà vật phẩm nhiệm vụ (chỉ `Hero.keys` lưu theo bé, kho đội chỉ đọc, không đổi sim), giao thức sảnh v4 theo bản đồ + xác nhận không làm 2 nhóm bản đồ/phòng ở 0.4.1, khung giao dịch vàng hai pha qua host (mặc định chờ PD-477), chia việc ~48 giờ agent + rủi ro + cách kiểm · (Tech Lead) Ben (TL-1), thẻ K-251226-08

## 5. Phòng Mở / Khoá (ROOM-LOCK-01, Hank K-251226-89, 26/12/2026)
- Tạo phòng: `{t:'create', pin?:'1234'}` (pin 4 số; vắng = phòng Mở, mặc định). Sai dạng thì bỏ qua (phòng Mở). Không đổi `v` (3/4 vẫn nhận): trường lạ bị relay cũ bỏ qua, nên phòng Khoá chỉ có hiệu lực khi relay đã cập nhật.
- Vào phòng: `{t:'join', code, pin}`. Máy mới luôn gửi `pin` (rỗng = chưa có). Phòng Khoá: `pin` rỗng → `err pin` (không tính lần sai, client mở ô mật khẩu); sai → `err pin`; sai 5 lần liên tiếp (theo địa chỉ + phòng) → `err wait s=30` rồi nghỉ 30 s kể cả nhập đúng; máy cũ (không có trường `pin`) vào phòng Khoá → `err bad`. `rejoin` bằng token không cần mật khẩu. Vào bằng mã vẫn dùng được nhưng đòi mật khẩu nếu phòng Khoá.
- Mật khẩu chỉ nằm trong RAM của phòng: không log, không ghi đĩa, không có trong `created`/`joined`/`rooms`. Thẻ phòng Khoá có `lk:true` (client vẽ 🔒).
- Client: nút ➕ Tạo phòng mở màn 🔓 Mở / 🔒 Khoá (bàn phím số chỉ hiện khi Khoá); thẻ 🔒 trong danh sách → ô mật khẩu; danh sách có ở cả LAN lẫn Internet. Cần **deploy lại relay Fly** để Internet có danh sách + mật khẩu (client mới nối relay cũ vẫn chạy, chỉ thiếu hai tính năng này).
