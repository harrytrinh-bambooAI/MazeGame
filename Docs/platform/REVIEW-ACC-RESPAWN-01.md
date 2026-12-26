# REVIEW-ACC-RESPAWN-01 · Soát quái hồi (sim) + API tài khoản User ID
Phiên bản: v1.00 · 2026-12-26 · (Tech Lead) Ben · thẻ K-251226-65 · REL-0.4.2

Phạm vi: chỉ đọc code (`git show`), không sửa code, không chạy deploy.
- cfc9281: `src/sim/world.ts` (quái hồi, `updateFoeRespawn`, `restoreSpawnerCounts`)
- e97468b: `tools/relay/accounts.mjs`, `tools/relay/Dockerfile`, `fly.toml`
- 30356f2: `src/app/accountServer.ts`, `src/app/accountId.ts`, phần nối trong `src/app/App.ts`

Số dòng lấy theo HEAD c141921 (bằng 30356f2 với các tệp trên).

## Tóm tắt
| Mức | Số | Mã |
|---|---|---|
| Cao | 4 | A-1, A-2, A-3, C-1 |
| Trung | 7 | S-1, S-2, A-4, A-5, A-6, C-2, C-3 |
| Thấp | 8 | S-3, S-4, S-5, A-7, A-8, A-9, C-4, C-5 |

**Nên sửa trước khi phát hành 0.4.2:** C-1 (ID cục bộ giả rồi ghi đè save của bé khác), A-1 + A-2 (ai biết ID cũng ghi đè được; đoán ID quá dễ), A-3 (một IP làm đầy ổ 1 GB trong khoảng 1 giờ).

**Kết luận n=1 / golden (cfc9281):** đạt. Khi cờ tắt: `initRespawnSlots` thoát sớm (world.ts:1276), `updateFoeRespawn` thoát trước mọi lần rút rng (world.ts:1286), `restoreSpawnerCounts` chỉ được gọi từ `promoteMirror` (netSnapshot.ts:804, chỉ chơi chung), thêm trường vào `enemyDefeated` chỉ khi `spawnId` khớp `/:r\d+$/` (world.ts:1525). `spawnId` của màn có dạng `${kind}${k}` (maze/generate.ts:226), không bao giờ khớp. Chơi một mình (MazeScene.ts:376-381) không truyền cờ.

## Cao

### A-1 · Ai biết ID cũng đọc và ghi đè được save, và khoá chết tài khoản
- Tệp: `tools/relay/accounts.mjs:178-193`
- Lỗi: GET/PUT chỉ cần ID 5 ký tự, không có bí mật nào khác. Kẻ đoán được ID gửi `PUT {save: {...}, updatedAt: 9e15}`. Từ đó mọi PUT thật của bé đều thua (`saved:false`), máy bé tải bản rác về: `sync` (accountServer.ts:114-118) nhập đè nhân vật cùng id. GET còn trả tên thật của bé (dữ liệu cá nhân).
- Cách sửa:
  1. POST trả thêm `token` ngẫu nhiên 128 bit; máy chủ lưu bản băm (`sha256`). PUT bắt buộc header `Authorization: Bearer <token>`; sai thì trả 404 trung tính và tính một lần sai.
  2. Máy mới đăng nhập bằng ID thì cần thêm lớp xác minh: nối `accountPin` (đã viết sẵn) lên máy chủ. PIN băm có muối, khoá sai theo ID (A-2). GET đúng ID + PIN thì cấp token mới.
  3. Kẹp `updatedAt ≤ now() + 1 ngày` ở máy chủ (cả POST lẫn PUT).

### A-2 · Đoán ID: 10⁴ số mỗi chữ, khoá theo IP thì vượt được
- Tệp: `tools/relay/accounts.mjs:92-103`, `:172-177`; `core.mjs:125-131`
- Lỗi:
  - Mỗi IP sai 10 lần thì khoá 5 phút, tức khoảng 2 400 lần thử mỗi ngày cho mỗi IP. Một dải IPv6 /64 có 2⁶⁴ địa chỉ, nên khoá theo địa chỉ đầy đủ coi như không khoá. Thuê vài VPS thì quét hết 10 000 số của một chữ trong vài giờ.
  - Lần đoán TRÚNG không bị tính, nên khi một chữ đã dày (ví dụ 3 000 tài khoản chữ "B") thì cứ 10 lần trượt là có trung bình khoảng 4 lần trúng trước khi bị khoá.
  - Ngược lại: cả trường (hoặc gia đình) dùng chung một IP NAT, một bé gõ sai 10 lần thì cả nhóm bị khoá (xem thêm C-1: PUT tự động bị 404 cũng cộng vào bộ đếm).
- Cách sửa: thêm bộ đếm sai THEO ID (ví dụ 5 lần sai PIN/token thì khoá ID đó 15 phút); khoá IPv6 theo tiền tố /64; thêm trần toàn cục (ví dụ tối đa 300 lượt 404 mỗi phút cho cả máy chủ, vượt thì 429); tính cả lần trúng vào trần tần suất GET mỗi IP (ví dụ 30 GET/phút). Lâu dài: dùng ID dài hơn (chữ + 6 số) hoặc ID + PIN (A-1).

### A-3 · DoS ổ đĩa: một IP làm đầy volume 1 GB, đồng thời làm cạn ID của một chữ
- Tệp: `tools/relay/accounts.mjs:147-167`, `:109-123`; `fly.toml` (volume 1 GB)
- Lỗi: POST cho 30 lần/phút/IP, mỗi lần save tối đa 512 KB, tức khoảng 15 MB/phút, đầy 1 GB sau khoảng 65 phút. Khi đầy, `writeFileSync` báo ENOSPC, mọi PUT của mọi bé trả 500. Thêm nữa, đăng ký 10 000 tên cùng chữ (khoảng 5,5 giờ từ một IP) thì bé mới tên chữ đó nhận `409 letter_full`. `newId` có thể gọi `existsSync` đồng bộ tới 10 200 lần, chặn vòng lặp sự kiện.
- Cách sửa: trần toàn cục số tệp (ví dụ 50 000) và dung lượng thư mục (kiểm `statfs`, còn dưới 100 MB thì trả 507 cho POST); POST có save thì kẹp chặt hơn (ví dụ 128 KB, đo cỡ save thật rồi đặt); giảm `registerPerMin` xuống 5 và thêm trần POST toàn cục; giữ một `Set` ID trong bộ nhớ (đọc thư mục lúc khởi động) để khỏi gọi `existsSync` lặp.

### C-1 · Offline lúc cấp ID thì tạo ID cục bộ giả: không bao giờ đăng ký lên máy chủ, có thể trùng ID của bé khác
- Tệp: `src/app/accountServer.ts:78-89` (nhánh `catch`), `src/app/accountId.ts:20-27`, `:78-87`; `App.ts` (`refreshCharacters`: `ensure` rồi `push` mọi nhân vật)
- Lỗi:
  - Mất mạng (hoặc POST chạy xong nhưng hết 8 s mới nhận phản hồi) thì `local.ensure` sinh ID `X/chữ + 1000..9999` và hiện cho bé như ID thật. Lần sau `ensure` thấy đã có ID nên không đăng ký nữa.
  - `push` của ID đó: nếu ID chưa ai dùng thì nhận 404, và mỗi lần `refreshCharacters` lại cộng vào bộ đếm sai của IP. Vài nhân vật như vậy là IP gia đình bị khoá 5 phút (A-2).
  - Nếu ID đó TRÙNG một tài khoản thật trên máy chủ: `updatedAt` của máy này lớn hơn thì PUT ghi đè save của bé khác. Nhỏ hơn thì `sync` nhập save của bé khác vào máy này.
  - Chữ cái cũng lệch: tên không bắt đầu bằng chữ cái thì máy khách dùng `X` (accountId.ts:16), máy chủ dùng `B` (accounts.mjs:14).
- Cách sửa: ID cục bộ ghi kèm cờ `pending: true` và KHÔNG hiện như ID thật (hiện "đang lấy ID…"). Có mạng lại (lúc `refreshCharacters` / `online` event) thì gọi `create` rồi `adopt`. `push`/`sync` bỏ qua ID `pending`. Thống nhất quy tắc chữ cái hai phía (dùng chung một hàm, hoặc chỉ máy chủ cấp). Nếu POST hết giờ thì thử lại với `idempotencyKey` (charId) để máy chủ trả lại đúng ID đã cấp, không tạo tài khoản mồ côi.

## Trung

### S-1 · Mảng `enemies` lớn mãi: quái hồi đã chết không bao giờ được dọn, ảnh mạng đầy đủ phình theo thời gian chơi
- Tệp: `src/sim/world.ts:1302-1311`; `src/sim/netSnapshot.ts:316-321`
- Lỗi: mỗi lần hồi thêm tối đa 6 `Enemy` mới (uid mới). Quái chết vẫn nằm trong `this.enemies`. Tần suất hồi bị chặn bởi ngưỡng 20 %, nhưng TỔNG số không có trần: chơi đội đánh nhanh, mỗi 30 s một lượt, khoảng 720 bản ghi/giờ. Ảnh mạng đầy đủ gửi mọi quái "sinh thêm" (không có bản gốc trong màn) kể cả đã chết. `reduce` tìm uid và `slotAlive` đều O(số quái). Đây cũng là chỗ cày EXP vô hạn ở mức 50 %.
- Cách sửa: thêm `FOE_RESPAWN.totalMax` (ví dụ 4 × số chỗ, hoặc 60) và/hoặc `perSlotMax` (ví dụ 3 lần mỗi chỗ). Hết trần thì dừng hồi. KHÔNG dọn quái chết khỏi mảng, vì `restoreSpawnerCounts` (world.ts:1359-1363) dựng bộ đếm `:r<k>` từ chính mảng này. Dọn đi thì `k` bị dùng lại, khoá nhận thưởng `run:<runId>:<spawnId>` (MazeScene.ts:700) báo trùng và bé mất thưởng. PO cần xác nhận trần (thêm 1 dòng PD).

### S-2 · Bé đã rời phòng (`removed`) vẫn chặn hồi quái quanh chỗ đứng cuối
- Tệp: `src/sim/world.ts:1293-1296`
- Lỗi: `this.heroes.every(...)` tính cả bé `removed`, nên mọi chỗ trong 8 ô quanh vị trí cuối của bé đã thoát ván không bao giờ hồi. Chú thích có ghi ý định tính cả bé đã NGÃ, chứ không phải bé đã rời phòng.
- Cách sửa: `this.heroes.filter((h) => !h.removed).every(...)`. Thêm 1 ca test: 2 bé, bé 2 rời phòng cạnh chỗ quái, chỗ đó vẫn hồi.

### A-4 · Hai PUT cùng lúc: so `updatedAt` với bản đọc trước `await`, bản cũ hơn có thể ghi đè bản mới
- Tệp: `tools/relay/accounts.mjs:173` (đọc `cur`), `:183` (`await readBody`), `:187-189` (so rồi ghi)
- Lỗi: `cur` được đọc TRƯỚC khi chờ thân yêu cầu. Hai máy cùng PUT: cả hai so với cùng `cur` cũ, máy gửi chậm hơn (dù `updatedAt` nhỏ hơn) vẫn ghi sau cùng. Kết quả là mất bản mới.
- Cách sửa: đọc thân trước, rồi `load(id)` lại ngay trước khi so và ghi. Đoạn đó chạy đồng bộ, không có `await` xen giữa, nên Node bảo đảm nguyên tử.

### A-5 · Chạy root trong container
- Tệp: `tools/relay/Dockerfile:8` (bỏ `USER node`)
- Lỗi: relay mở cửa ra Internet và nhận JSON từ người lạ, lại chạy quyền root. Lỗi RCE nào trong `ws`/Node cũng thành root trong VM, ghi được mọi thứ trên volume. "VM Fly đã cô lập" chỉ giới hạn phạm vi, không làm giảm tác động bên trong.
- Cách sửa: giữ `USER node`; thêm entrypoint chạy root đúng một bước `mkdir -p /data/accounts && chown node:node /data/accounts` rồi `exec su-exec node node relay-server.mjs` (alpine: `apk add su-exec`). Một cách khác: khởi động bằng root, tạo thư mục rồi `process.setgid/setuid('node')` trước `listen`.

### A-6 · Lưu và trả tên thật của bé cho bất kỳ ai biết ID
- Tệp: `tools/relay/accounts.mjs:158-159`, `:164`, `:179`
- Lỗi: `name` là bắt buộc và GET trả ra tên đó. Quy tắc dự án ghi "không dữ liệu cá nhân". Tên thật kèm tiến độ chơi là dữ liệu cá nhân của trẻ em.
- Cách sửa: máy chủ chỉ cần chữ cái để cấp ID. Không lưu `name` (hoặc chỉ lưu tên nhân vật đã chọn trong game, không phải tên thật), và GET không trả `name`. PO xác nhận bằng 1 dòng PD.

### C-2 · `updatedAt` lấy từ đồng hồ máy bé: máy chạy chậm giờ thì mất tiến độ, máy chạy nhanh giờ thì thắng mãi
- Tệp: `src/app/App.ts` (`exportSave`: `updatedAt = character.updatedAt ?? Date.now()`), `src/app/accountServer.ts:114-120`
- Lỗi: máy B chậm 1 giờ chơi sau máy A. `updatedAt` của B nhỏ hơn bản trên máy chủ, nên `sync` tải bản A về và đè nhân vật B, làm mất phần vừa chơi (chỉ còn `backupNow`, bé không tự khôi phục được). Máy chỉnh giờ tương lai thì luôn thắng.
- Cách sửa: máy chủ giữ `rev` tăng dần. PUT gửi `baseRev` (lần đồng bộ trước): khớp thì ghi và `rev+1`, lệch thì trả 409 kèm bản máy chủ. Máy khách hỏi phụ huynh (hoặc chọn bản có tiến độ lớn hơn theo cấp/EXP) thay vì chọn theo giờ. Tối thiểu cho 0.4.2: máy chủ trả `serverNow` và máy khách hiệu chỉnh độ lệch giờ trước khi so.

### C-3 · Đăng nhập: `sync` chạy nền sau 3 s vẫn có thể nhập đè nhân vật bé đã mở
- Tệp: `src/app/accountServer.ts:131-133`, `:114-117`
- Lỗi: `Promise.race(..., 3000)` không huỷ `sync`. Mạng chậm thì bé vào sảnh với bản cục bộ; vài giây sau `sync` xong, `canApply()` vẫn đúng (bé còn ở `base`) nên `importSave` đè nhân vật đang mở. Khác `syncAccounts` (App.ts:435-440, có `openCharacter` lại), đường `login` không mở lại nhân vật nên giao diện giữ bản cũ trong bộ nhớ.
- Cách sửa: truyền `AbortSignal` hoặc cờ "đã hết giờ" vào `sync`: hết 3 s thì bỏ nhập, để lần `syncAccounts` sau xử lý. Hoặc sau `pulled` gọi cùng đường `openCharacter` + `bump` như `syncAccounts`.

## Thấp

### S-3 · Hồi quái không kiểm ô còn đi được
- Tệp: `src/sim/world.ts:1308`
- Cách sửa: bỏ qua chỗ có `this.grid.isSolid(s.tx, s.ty)`. Cơ chế tường đổi chỗ có thể làm ô gốc thành tường; khi đó quái kẹt trong tường.

### S-4 · Đổi chủ phòng: thứ tự hồi khác với chủ cũ
- Tệp: `src/sim/world.ts:1297-1300`, `netSnapshot.ts:803`
- Ghi nhận: `reseedRng(rngSeed)` làm thứ tự xáo trộn trên chủ mới khác chủ cũ. Như vậy vẫn xác định (cùng `rngSeed` thì cùng kết quả) và đúng thiết kế "ảnh mạng là ảnh để vẽ". Bộ đếm `:r<k>` được dựng lại từ mảng phản chiếu, gồm cả quái chết (ảnh đầy đủ gửi mọi quái sinh thêm), nên không dùng lại khoá thưởng. `respawnNextAt` lùi thêm 30 s, không hồi dồn. Không cần sửa. Nên thêm 1 test: chuyển chủ khi đã có `:r2` thì lần hồi kế ra `:r3`.

### S-5 · Lưu ván dở khi chơi chung bỏ quái hồi
- Tệp: `src/sim/world.ts:2457` (`defeated` gồm cả id `:r`), `:2484`
- Ghi nhận: `restore` bỏ qua id `:r` (quái chưa có lúc khôi phục), nên quái hồi biến mất khi vào lại, chấp nhận được. Nếu ván chung có lưu, danh sách `defeated` phình theo S-1. Trần ở S-1 xử lý luôn chỗ này.

### A-7 · `decodeURIComponent` lỗi thì trả 500 thay vì 400/404
- Tệp: `tools/relay/accounts.mjs:170`
- Cách sửa: bọc `try` riêng; lỗi thì trả `404 not_found` và gọi `noteFail` cho đồng nhất.

### A-8 · Ghi "nguyên tử" chưa `fsync`
- Tệp: `tools/relay/accounts.mjs:73-83`
- Cách sửa: `openSync` + `writeSync` + `fsyncSync(fd)` trước `rename`, sau đó `fsync` thư mục. Nếu không làm, máy sập ngay sau `rename` có thể để lại tệp rỗng, và `load` trả `null` thành 404 (bé "mất" tài khoản).

### A-9 · `sweep()` quét toàn bộ Map ở mọi yêu cầu
- Tệp: `tools/relay/accounts.mjs:34-38`, `:144`
- Cách sửa: quét theo hẹn giờ (mỗi 60 s, `unref`), không quét mỗi yêu cầu. Xoay IPv6 sinh nhiều khoá thì mỗi yêu cầu tốn O(n).

### C-4 · Đọc ID cho bé và nhập ID
- Tệp: `src/app/accountId.ts:11`, `:31`; `src/ui/accountId.tsx:21`
- Ghi nhận: `speakId` dùng TTS của máy. Trên iOS hoặc khi offline có thể không có giọng tiếng Việt, và chữ cái ("K") đọc theo âm tiếng Anh hoặc tiếng Việt tuỳ máy. `normalizeId` không đổi `O→0`, `I/L→1` ở 4 vị trí số, nên bé gõ nhầm "K48O1" bị tính sai và góp vào khoá IP.
- Cách sửa: ở 4 ký tự sau, `O/o→0` và `I/i/l/L→1`. Có thể đọc chữ cái bằng tên gắn hình ("K như Kem") với 26 tệp mp3 thu sẵn.

### C-5 · Mất mạng giữa `ensure` và `push` không báo lại cho bé
- Tệp: `src/app/accountServer.ts:92-101`
- Ghi nhận: `push` nuốt mọi lỗi. Không có trạng thái "chưa đồng bộ", nên phụ huynh không biết save chưa lên máy chủ. Cách sửa: lưu `lastSyncedAt` theo nhân vật và hiện một icon nhỏ ở Góc phụ huynh khi bản cục bộ mới hơn lần đồng bộ cuối quá 24 giờ.

## Lịch sử
- v1.00 · 2026-12-26 · tạo mới: soát cfc9281 / e97468b / 30356f2, 4 Cao · 7 Trung · 8 Thấp · (Tech Lead) Ben · K-251226-65
