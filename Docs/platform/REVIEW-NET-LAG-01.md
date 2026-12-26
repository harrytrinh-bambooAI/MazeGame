Phiên bản: v1.00 · 2026-12-26

# REVIEW-NET-LAG-01 · Chơi qua Internet "ping rất chậm và lag"

Thẻ K-251226-77 (NET-PING-01) · (Tech Lead) Ben · chỉ đọc code và đo, không sửa code, không deploy.
Nguồn: `src/net/*`, `src/party/link.ts`, `src/game/scenes/MazeScene.ts`, `tools/relay/*`, `fly.toml`, `Docs/platform/MULTIPLAYER.md` §4, `Docs/platform/INTERNET-PLAY.md` §1 (bản trên nhánh feat/0.4.3, 2026-12-26).

## 1. Tóm tắt
- Relay Fly không chậm: RTT WebSocket tới `wss://mca-relay.fly.dev/lan` trung vị **~50 ms**. Vùng `sin` đã là vùng gần nhất.
- "Lag" khi chơi do **kiến trúc** gây ra: máy chủ phòng (host) chạy sim. Khách không dự đoán vị trí của chính mình, nên một lần bấm phải đi 4 chặng (khách → Fly → host → Fly → khách) rồi chờ tick, chờ snapshot và qua bước làm mượt. Tổng ≈ **200 ms trung vị** qua Internet, so với ≈ 100 ms qua LAN.
- "Giật / đứng hình" do **jitter** (Wi-Fi nhà cộng TCP) gặp bộ đệm nội suy cứng 100 ms, khi thiếu ảnh mới thì khách không ngoại suy.
- Số "ping" đang hiện chỉ là RTT khách ↔ relay, không phải độ trễ thật khách ↔ host (thật ra cao gấp khoảng 2 lần).

## 2. Số đo (2026-12-26 20:32–20:45, máy Mac của Harry, Wi-Fi nhà, script `/tmp/ben-netlag/rtt.mjs`: chỉ gửi `{t:'ping'}`, không vào phòng, không gửi dữ liệu cá nhân)

| Đo | Kết quả |
|---|---|
| `curl /healthz`, lần đầu (máy đang suspend) | tổng **925 ms**. Log Fly: `machine started in 651 ms` (13:32:56Z) |
| `curl /healthz`, 5 lần sau (máy đã thức) | TCP connect 49–56 ms · TLS xong 157–176 ms · tổng **209–275 ms** |
| Thời gian mở WebSocket (máy đã thức) | 194–240 ms (TCP + TLS + upgrade) |
| RTT ping WS, 60 mẫu × 2 lần (10 Hz) | min 46–50 · **p50 47–52** · p90 88–100 · max 112–129 ms |
| RTT ping WS, 300 mẫu (20 Hz) | min 47.6 · **p50 50.4** · **p90 93.5** · p99 122.3 · max 127.7 ms |
| ICMP tới mca-relay.fly.dev (10 gói) | min 45.9 / avg 73.0 / max 213.6 ms, mất 0 % |
| **Mốc LAN:** ICMP tới router 192.168.1.1 (20 và 40 gói) | min 2.7 / avg 10–15 / **max 73 ms** (Wi-Fi nhà tự giật) |
| **Mốc LAN:** relay chạy cục bộ 127.0.0.1:5291, 60 mẫu | p50 0.3 · p90 4.3 · max 12.9 ms (lõi relay xử lý gần như 0 ms) |
| Fly | 1 máy `48e6e94a4d6128`, `sin`, shared-cpu-1x 256 MB. Log: suspend lúc 13:23:44Z sau khi hết kết nối, thức lại 13:32:56Z |
| Băng thông snapshot (MULTIPLAYER.md:278, đo trước) | 4,5–8,2 KB/s mỗi khách, ảnh đầy đủ 1,5–7,4 KB: **rất nhỏ** |

Ước tính độ trễ "bấm → thấy bé của mình di chuyển" (khách):

| Chặng | LAN | Internet (Fly sin) |
|---|---|---|
| Gom input (`push`, gửi khi đổi hướng sau ≥ 12 ms, giữ hướng thì mỗi 33 ms) | ~10 | ~10 |
| Khách → relay → host (một chiều, 2 chặng) | ~5 | ~50 (p90 ~95) |
| Chờ tick sim 60 Hz + chờ snapshot 20 Hz (trung bình 8 + 25 ms) | ~33 | ~33 |
| Host → relay → khách (2 chặng) | ~5 | ~50 (p90 ~95) |
| Làm mượt chính mình (hằng số thời gian 60 ms, tới 63 %) + 1 khung vẽ | ~75 | ~75 |
| **Tổng** | **~130 ms** | **~220 ms (p90 ~310 ms)** |

Bạn khác (nội suy trễ 100 ms) thấy trễ thêm 100 ms nữa: ~330 ms qua Internet. Với hợp tác thì chấp nhận được, nhưng bé thấy rõ "nhân vật chạy sau tay".

## 3. Nguyên nhân xếp hạng (bằng chứng)

**N1 · Khách không dự đoán vị trí của chính mình, một lần bấm phải đi vòng 4 chặng qua Fly (ảnh hưởng lớn nhất, luôn xảy ra)**
- `src/game/scenes/MazeScene.ts:569-580`: `clientFrame` không chạy luật chơi, chỉ `link.frame()` vẽ ảnh của host rồi `link.push(input)` gửi đi.
- `src/party/link.ts:536-552` `smoothSelf`: vị trí của chính mình bám **ảnh mới nhất của host** qua `k = 1 - exp(-dt/60)`, tức là không có dự đoán.
- `Docs/platform/MULTIPLAYER.md` §4: "bắt đầu **không dự đoán** (LAN RTT thấp); nếu playtest thấy trễ thì thêm dự đoán di chuyển". Thiết kế này nhắm tới LAN, chưa làm phần Internet.
- Hai máy ở cùng một nhà mà chọn "Chơi qua Internet" thì vẫn đi vòng qua Singapore (RTT ~50 ms × 2 chặng), trong khi LAN chỉ 3–15 ms.

**N2 · Jitter làm cạn bộ đệm nội suy cứng 100 ms, khách không ngoại suy nên hình đứng lại rồi nhảy**
- `src/party/link.ts:33` `INTERP_MS = 100`, tức chỉ đệm 2 snapshot (20 Hz).
- `link.ts:515` `if (this.renderT > nf.t) this.renderT = nf.t; // hết ảnh mới: đứng yên chờ, không ngoại suy` → ảnh tới trễ hơn 100 ms là đứng hình.
- `link.ts:512` lệch quá 200 ms thì gán `renderT = target` → nhảy cóc.
- Số đo: p90 − p50 ≈ 43 ms mỗi lượt RTT. Ảnh đi qua 2 chặng (host lên, khách xuống) nên độ lệch thời điểm tới thường xuyên vượt 100 ms. WebSocket chạy trên TCP: chỉ cần mất một gói là mọi tin phía sau bị chặn (head-of-line) ≥ 1 RTO (~200 ms trở lên) → đứng hình theo cụm.
- Phụ: `link.ts:78` `HELD_STALE_MS = 400`. Chặn TCP quá 400 ms thì host thả cần của khách → bé "đi rồi khựng".

**N3 · Wi-Fi nhà tự có jitter (không phải do code)**
- ICMP tới router: avg 10–15 ms nhưng max **73 ms**, độ lệch chuẩn 18–19 ms. Phần này cộng thẳng vào N2 ở cả máy host lẫn máy khách.

**N4 · Host chạy chậm làm lệch trục thời gian (giả định, chưa đo trên điện thoại)**
- `MazeScene.ts:516` `acc += Math.min(delta, 100)` và `:548` `if (steps === maxSteps) this.acc = 0`: host tụt khung hình thì sim time chạy chậm hơn giờ thật.
- Khách tăng `renderT` theo giờ thật (`link.ts:509-513`) nhưng ảnh lại mang `t = world.time` (sim time, `src/sim/netSnapshot.ts:299`). Host chậm nên ảnh tới thưa → khách chạm trần ở dòng 515 → giật, kể cả khi mạng tốt.
- Cần đo: bật perf overlay trên máy host khi chơi Internet.

**N5 · Số "ping" hiển thị gây hiểu nhầm (không gây lag nhưng làm báo cáo lệch)**
- `src/net/clock.ts:23`: EWMA của RTT khách ↔ **relay**. Ping 2 s một lần (`src/net/connection.ts:87`) và đo trên main thread, nên khi JS bận (parse snapshot, vẽ) số ping phồng lên.
- Độ trễ thật mà bé cảm nhận (N1) gấp khoảng 2 lần con số này cộng ~100 ms. Will đang làm phần hiển thị ping: chỉ ghi nhận ở đây, không đụng.

**Không phải nguyên nhân (đã loại):**
- Vùng: `sin` là vùng gần VN nhất có trên Fly (không có `hkg`, INTERNET-PLAY §1). TCP connect 50 ms.
- Cỡ máy / CPU relay: relay chỉ parse rồi chuyển tin. Đo cục bộ p50 0.3 ms. Nâng máy không giảm lag.
- Nagle / nén: `ws` bật `setNoDelay` mặc định, `perMessageDeflate: false` (`tools/relay/relay-server.mjs:39`), trình duyệt cũng không bật Nagle cho WebSocket.
- Băng thông: 4,5–8,2 KB/s mỗi khách.
- Giới hạn tốc độ: xô 500 tin/s mỗi phòng (`tools/relay/core.mjs:27`), phòng 3 bé dùng ~110 tin/s.
- Khởi động lạnh: suspend → resume ~0,5–0,7 s, **chỉ ở lần nối đầu** sau khi relay không có ai dùng. Kết nối WebSocket đang mở giữ máy thức, nên không gây lag giữa ván.

## 4. Đề xuất sửa (xếp theo hiệu quả / chi phí)

| Mức | Việc | Giải N | Hiệu quả dự kiến | Ước tính | Ai | Cần Harry |
|---|---|---|---|---|---|---|
| **P1-a** | Bộ đệm nội suy thích ứng: đo jitter thời điểm tới của snapshot (EWMA p95 khoảng cách giữa hai ảnh), `INTERP_MS` = clamp(100, 50 + 2×jitter, 200). LAN giữ 100 ms. Thêm **ngoại suy ngắn ≤ 100 ms** theo vận tốc cho bạn và quái thay vì đứng yên (`link.ts:505-515`). Chỉ phía khách, không đụng `src/sim`, golden 0 khác | N2, N3, N4 | Hết phần lớn "đứng hình / nhảy"; trễ nhìn bạn có thể tăng 0–80 ms khi mạng xấu | 3–4 giờ + test đơn vị bằng đồng hồ giả (đã có `LinkClock`) | Dev FE (party/link) | Không |
| **P1-b** | Dự đoán di chuyển cho **chính mình** (chỉ đi, không đánh): khách tự cộng `input × tốc độ × dt` có chặn tường bằng hàm va chạm của mê cung, rồi hoà giải mềm về ảnh host (lệch > 1 ô thì gán thẳng). Thay `smoothSelf` (`link.ts:536-552`). Bật mặc định khi `kind === 'internet'` | N1 | Bé thấy nhân vật đi ngay khi bấm: trễ cảm nhận ~220 ms → ~20 ms khi di chuyển. Đòn đánh vẫn ~220 ms | 1–1,5 ngày (va chạm, hoà giải, test kịch bản lệch) | Dev FE + Ben soát | Không (nếu có PD cho hành vi) |
| P2-a | Gợi ý LAN: hai máy cùng Wi-Fi mà chọn Internet thì hiện gợi ý "chơi cùng nhà nhanh hơn" (khi `lanPing` = 204) | N1, N3 | Trễ mạng ~100 ms → ~10 ms cho ca chơi trong nhà | 2 giờ | Dev FE + Designer (icon) | Không |
| P2-b | Đo trên thiết bị thật: overlay chỉ cho dev hiện jitter tới ảnh, số lần đứng hình/phút, khung hình host, RTT khách ↔ host thật (đo khứ hồi qua `in.tick` → `snap`) | N4, N5 | Có số đo để chốt P1-a/b, tách lỗi máy host chậm khỏi lỗi mạng | 3 giờ | Dev FE | Không |
| P2-c | Snapshot mang thêm giờ thật của host (`wt`); khách dùng `wt` để đo jitter và kéo nhịp, giữ `t` cho nội suy (sửa N4 tận gốc) | N4 | Khách không giật khi host tụt khung hình | 2 giờ (protocol + test; không đụng sim) | Dev FE / BE | Không |
| P2-d | Giảm hằng số làm mượt chính mình 60 → 30 ms (khi chưa có P1-b) | N1 | −30 ms cảm nhận, đổi lại hơi giật hơn | 15 phút | Dev FE | Không |
| P3-a | Giữ relay luôn thức: `min_machines_running = 1` (bỏ ~0,7 s ở lần nối đầu). **Không giảm lag giữa ván** | Cold start | Vào phòng nhanh hơn ~0,7 s | 5 phút + `fly deploy` | Ben | **Có**: tốn tiền ~2 USD/tháng (*giả định* theo giá shared-cpu-1x 256 MB) |
| P3-b | WebRTC DataChannel (không thứ tự, không tin cậy) nối thẳng máy với máy, relay chỉ làm tín hiệu, có TURN dự phòng: bỏ chặn TCP head-of-line và bỏ chặng vòng qua Singapore khi các máy ở gần nhau | N1, N2 | Trễ mạng có thể còn ~10–30 ms trong cùng thành phố | 4–6 ngày + chi phí TURN | Ben + Dev FE | **Có**: TURN tốn tiền, đổi kiến trúc |
| — | Đổi vùng / nâng cỡ máy Fly | — | **Không khuyến nghị**: `sin` đã gần nhất, CPU relay không phải nút thắt | — | — | Không cần |

Thứ tự đề xuất: **P1-a → P1-b** (cùng chạm `src/party/link.ts`, nên giao một người làm tuần tự hoặc tách hàm trước). Làm P2-b song song để có số đo trên điện thoại thật. Sau đó Tester thử lại 3 máy khác mạng (Wi-Fi + 4G) theo F1 của INTERNET-PLAY §7.

## 5. Việc cần Harry
1. Duyệt P1-a + P1-b (hành vi mới phía khách cho chơi Internet; không đổi sim, golden 0 khác) → PO ghi dòng PD.
2. (Tuỳ chọn) P3-a: có muốn trả ~2 USD/tháng để relay luôn thức không? Việc này chỉ giúp vào phòng nhanh hơn, không chữa lag.
3. (Tuỳ chọn) Khi thử lại, cho biết: có chơi 2 máy trong cùng nhà không, máy nào làm chủ phòng (điện thoại yếu hay mạnh), Wi-Fi 2,4 hay 5 GHz. Các thông tin này giúp tách N3/N4 khỏi N1/N2.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Tạo mới: số đo Fly/LAN, 5 nguyên nhân xếp hạng có dòng code, đề xuất P1–P3, việc cần Harry | (Tech Lead) Ben |
