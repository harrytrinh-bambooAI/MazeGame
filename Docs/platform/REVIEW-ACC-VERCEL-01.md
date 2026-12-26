# Soát độc lập ACC-VERCEL-01 · API tài khoản User ID chuyển sang Vercel Functions + Upstash Redis (commit 4c2e1b2)
Phiên bản: v1.00 · 2026-12-26

Người soát: (Tech Lead) Ben · thẻ K-251226-71 · REL-0.4.2. Chỉ đọc code (diff `git show 4c2e1b2` cùng `tools/sw.template.js`, `src/app/accountServer.ts` (toàn tệp), `tools/relay/core.mjs`, `public/vercel.json`, `Docs/AGENT-HANDOFF.md`). Không chạy build, deploy hay e2e, không đọc secret. Tiêu chí: ACC-04..ACC-07 trong `.claude/DECISIONS.md`. Mỗi mục có ghi độ tin cậy.

## Kết luận nhanh

| Tiêu chí | Kết quả |
|---|---|
| ACC-06: API `/api/accounts` chạy Vercel Functions cùng domain, kho Upstash REST | ✅ có route + kho; ❌ service worker bắt GET `/api` cùng domain (R1) |
| ACC-06: relay Fly chỉ còn LAN/Internet play, bỏ `[mounts]` | ✅ bỏ ổ đĩa; ❌ relay vẫn mở API tài khoản, nay lưu trong RAM (R3) |
| ACC-06: giới hạn chống dò trong Redis (INCR + TTL), dùng chung giữa các instance | ✅ |
| ACC-04: PUT bắt buộc token, kẹp updatedAt ≤ giờ máy chủ + 5 phút | ✅; ❌ ghi đè khi GET/PUT chạy song song (R2) |
| ACC-04: khoá sai theo IP (/64) + toàn cục "≥ 100 sai/phút → chậm lại" | ⚠️ toàn cục đang CHẶN hẳn mọi GET/PUT, kể cả PUT có token đúng (R4) |
| ACC-04/07: trần 2 000 tài khoản, 200 MB, 200 đăng ký/giờ, chỉnh bằng env | ✅ |
| ACC-07 (1): env KV_REST_API_* hoặc UPSTASH_REDIS_REST_* | ✅ |
| ACC-07 (6): khoá IP lưu dạng băm, có TTL, không có IP thô | ✅ (băm không muối, xem R8) |
| Không rò token / env / URL Redis ra log hoặc response | ✅ lỗi kho chỉ trả `{error:'store'}`, không có `console.*` |
| Cấp ID không trùng giữa các instance | ✅ `SET … NX` nguyên tử |

9 lỗi: 1 Cao · 4 Trung · 4 Thấp.

## Lỗi

### ACCV-R1 · Cao · Service worker lưu cache GET `/api/accounts/:id` (cacheFirst), lần sync sau kéo save cũ đè lên tiến độ của bé
- Tệp: `tools/sw.template.js:70-80`. Mọi GET cùng origin không phải điều hướng/config đều đi `cacheFirst` (`:61-68`, có `ignoreSearch`, kèm `anyCache` tìm trong mọi cache `mca-*`). Trước commit này API ở domain Fly (khác origin, `:74` bỏ qua). Sau ACC-06 thì `resolveAccountBase` (`src/app/accountServer.ts:29-34`) trả `location.origin`, nên GET `/api/accounts/K1234` rơi vào `cacheFirst`. `Cache-Control: no-store` không có tác dụng vì `cache.put` gọi tay.
- Kịch bản hỏng (bản PWA trên Vercel, SW đã kích hoạt):
  1. Bé đăng nhập hoặc sync lần đầu. GET thật trả save S0, updatedAt t0 và token. Response này nằm luôn trong Cache Storage.
  2. Bé chơi, `sync` đẩy PUT thành công, `setBase(charId, l, t1)` (`accountServer.ts:209-210`).
  3. App quay lại foreground hoặc có mạng lại (`App.ts:436`), gọi `sync`. GET trả bản cache (S0, t0). `serverChanged = t0 !== t1` thành true, local không đổi nên `serverWins` (`:190`). Kết quả là `importSave(S0)`: tiến độ của bé bị lùi về lần GET đầu tiên. Lỗi lặp lại cho tới khi lên bản app mới (cache đổi tên).
  4. Đường hồi token (`:204-207`) cũng hỏng. PUT bị 404 vì token đã bị đẩy ra khỏi 5 token gần nhất, client gọi GET lấy token mới nhưng nhận lại token cũ trong cache, PUT lại 404. Mỗi phiên tính 2 lần sai vào khoá IP và bộ đếm toàn cục, rồi ID bị đánh dấu `dead` nên không sync được nữa.
  5. Save và token thiết bị nằm dạng thường trong Cache Storage, trái với `no-store`.
- Vì sao test chưa bắt: e2e gọi relay ở cổng 5432 (khác origin), còn ca "host công khai" (`tests/e2e/account_id.spec.ts:226`) dùng `page.route` và chỉ đăng ký, không sync qua SW.
- Đề xuất: trong `fetch` của SW thêm `if (rel.startsWith('api/')) return;` ngay sau dòng kiểm origin, rồi tăng phiên bản SW. Thêm 1 unit test cho luật SW (hoặc grep trong `release:check`) và 1 bước e2e có SW thật: đăng nhập → PUT → sync lần 2 vẫn giữ save mới. Độ tin cậy: cao (đọc code cả hai đầu).

### ACCV-R2 · Trung · Ghi "đọc rồi ghi đè cả bản ghi" không nguyên tử trên Redis: GET và PUT song song làm mất save hoặc token
- Tệp: `tools/relay/accounts.mjs:186-192` (GET đọc `cur` rồi `putAccount({...cur, tokens})`), `:206-216` (PUT đọc `fresh`, so updatedAt rồi ghi đè), `tools/relay/accounts-store.mjs:142-146` (`SET` cả bản ghi). Instance serverless chạy song song thật, khác kho tệp một tiến trình trước đây.
- Kịch bản: máy A PUT save S2 (t2). Cùng lúc máy B nhập ID (GET). GET đọc bản ghi S1 trước, A ghi S2, rồi GET ghi lại `{...S1, tokens+tB}`. Trên máy chủ save lùi về S1, updatedAt lùi về t1, trong khi A đã nhận `saved:true`. Nếu A không chơi tiếp thì S2 chỉ còn trên máy A, còn B chơi tiếp từ S1. Chiều ngược lại, PUT ghi `{...fresh}` xoá mất token vừa cấp cho B, nên lần PUT đầu của B bị 404 và tính 1 lần sai. Hai PUT song song cũng thắng theo "ai ghi sau" chứ không theo updatedAt. Bộ đếm `mca:b` (bytes) lệch dần do `prevBytes` cũ.
- Đề xuất: tách khoá `acc:ID:save` (kèm updatedAt) và `acc:ID:tok` (LIST: `LPUSH` + `LTRIM 0 4`). PUT dùng một script `EVAL` (Upstash hỗ trợ) để so updatedAt rồi set trong cùng một lệnh nguyên tử. Không dùng được Lua thì ít nhất để GET chỉ ghi khoá token, không ghi lại save. Độ tin cậy: cao về cơ chế, khả năng xảy ra thấp (cần 2 máy cùng ID trong cùng khoảng ~100 ms).

### ACCV-R3 · Trung · Relay Fly (internet) vẫn mở `/api/accounts`, nay lưu trong RAM: ID mất khi khởi động lại, và có thể bị làm tràn bộ nhớ VM 256 MB
- Tệp: `tools/relay/relay-server.mjs:21` (`dir: accountsDir` = undefined thì `memoryStore`), `:113`, `:36`; `fly.toml:33-35` (256 MB). `originAllowed` của relay chỉ so header Origin (`core.mjs:118-122`), mà header này giả được bằng curl.
- Kịch bản 1: có client nào còn trỏ vào relay, ví dụ bản build LAN có `VITE_RELAY_URL` (`resolveAccountBase` quay về `accountApiBase(relay)` trên http/IP). Client đó vẫn nhận ID "thật", nhưng ID mất ngay lần deploy hoặc restart Fly tiếp theo, và không nằm cùng DB với Vercel (trái ACC-06 "relay chỉ còn LAN/Internet play").
- Kịch bản 2 (DoS): gửi POST kèm `Origin: https://me-cung-anh-sang.vercel.app`, save 512 KB, từ ≥ 20 IP. Theo trần 200 đăng ký/giờ thì được khoảng 100 MB/giờ, và trần bộ nhớ là 200 MB (mặc định ACC-07). Khoảng 2 giờ là OOM trên VM 256 MB, mọi phòng chơi cùng đang mở bị rớt.
- Đề xuất: chỉ gắn `createAccountApi` vào relay khi có `ACCOUNTS_DIR` hoặc `RELAY_MODE !== 'internet'`, còn lại trả 404 cho `/api/accounts*`. Thêm 1 test relay: chế độ internet không đặt `ACCOUNTS_DIR` thì POST nhận 404. Độ tin cậy: cao.

### ACCV-R4 · Trung · Bộ đếm sai toàn cục chặn hẳn mọi GET/PUT (kể cả PUT có token đúng), không phải "chậm lại"; churn token thường ngày cũng bị đếm vào
- Tệp: `tools/relay/accounts.mjs:98-101` (`g >= globalFails` thì 429), `:180` (kiểm `blocked` TRƯỚC khi kiểm token), `:102-107`; client `src/app/accountServer.ts:181` (mỗi `sync` đều GET, mỗi GET máy chủ cấp thêm token, chỉ giữ 5 token gần nhất) và `:204-207`.
- Kịch bản: kẻ quét dùng nhiều IP (IPv6 thuê được nhiều /64, mỗi /64 được 10 lần sai trong 5 phút) gửi ≥ 100 lần sai/phút. Mọi bé trên toàn hệ thống đều nhận 429 khi sync hoặc đăng nhập, kể cả PUT có token hợp lệ. Client bị `coolUntil` 60 s, tiến độ không lên máy chủ trong suốt đợt quét. ACC-04 ghi "chậm lại", không ghi "khoá". Thêm vào đó, mỗi lần token cũ bị đẩy ra (sau 5 lần GET từ các máy hoặc các lần sync) thì PUT 404 và `noteFail` cộng vào bộ đếm IP và toàn cục, dù không ai dò.
- Đề xuất: (a) PUT có token đúng không bị chặn bởi bộ đếm toàn cục: kiểm token trước, chỉ áp `gg` cho GET hoặc khi token sai; (b) khi chạm ngưỡng toàn cục thì chậm lại thật (trả 429 với `Retry-After` ngắn, hoặc chỉ chặn IP chưa có lần thành công), không chặn tất cả; (c) GET kèm `Authorization` hợp lệ thì trả lại token đó, không cấp thêm. Như vậy hết churn, và PUT 404 do hết hạn token không còn bị tính là "sai". Độ tin cậy: cao về code; còn ngưỡng "chậm lại" cụ thể là bao nhiêu thì PO cần chốt.

### ACCV-R5 · Trung · Tệp test và `.d.mts` nằm trong `api/` có thể bị Vercel dựng thành Function; lệnh deploy cũ `vercel deploy dist` vẫn còn trong tài liệu
- Tệp: `api/accounts/handler.test.ts`, `api/accounts/index.d.mts`, `api/accounts/[id].d.mts` (riêng `_lib/` có gạch dưới nên được bỏ qua); `.vercelignore` không loại các tệp này. `Docs/AGENT-HANDOFF.md:66` vẫn ghi `npx vercel deploy dist --prod --yes --project me-cung-anh-sang`. `public/vercel.json` cũng được chép vào `dist/` (bản cũ, không có `/api`).
- Kịch bản: Vercel coi mọi tệp `.ts/.mts/.mjs` trong `api/` là một route. `handler.test.ts` khi đó bị bundle cùng vitest thành `/api/accounts/handler.test` (500 khi gọi, bundle phình to, có thể vượt giới hạn hoặc làm build lỗi). `index.d.mts` thành route không có default export. Ngoài ra, agent hoặc chủ dự án làm theo AGENT-HANDOFF (hoặc ghi nhớ "redeploy dist") sẽ đẩy chỉ thư mục `dist`, mất toàn bộ `/api`, và mọi bé trên domain thật thấy "cần mạng để nhận ID".
- Đề xuất: chuyển `handler.test.ts` sang `tests/unit/` hoặc `tools/relay/`, và chuyển `.d.mts` vào `api/_lib/` (hoặc thêm `api/**/*.test.ts`, `api/**/*.d.mts` vào `.vercelignore`). Sửa `AGENT-HANDOFF.md:66` thành `npm run deploy:vercel`. Xoá `public/vercel.json` (hoặc đồng bộ với bản ở gốc). Kiểm bằng `npx vercel build` cục bộ: danh sách Function chỉ có `api/accounts/index` và `api/accounts/[id]`. Độ tin cậy: trung bình (hành vi Vercel với `.d.mts` cần xác minh bằng `vercel build`).

### ACCV-R6 · Thấp · `vercel.json`: luật `/(.*)` đứng sau `/api/(.*)` ghi đè `Cache-Control: no-store` của API
- Tệp: `vercel.json:8-33`. Khi nhiều luật khớp cùng một khoá header thì luật sau thắng (chính file này dựa vào điều đó cho `/build/(.*)` ở `:35`). Vì vậy `/api/*` nhận `public, max-age=0, must-revalidate`.
- Kịch bản: response GET (có token và save) bị đánh dấu `public`. CDN Vercel không lưu vì không có `s-maxage`, nhưng proxy trung gian hoặc trình duyệt có thể giữ bản lưu và kiểm tra lại. Header `no-store` do function tự đặt có giữ được hay không còn tuỳ thứ tự áp dụng của Vercel.
- Đề xuất: đổi nguồn thành `/((?!api/).*)`, hoặc chuyển luật `/api/(.*)` xuống cuối. Kiểm bằng `curl -sI https://<preview>/api/accounts/K0000 | grep -i cache-control`, phải ra `no-store`.

### ACCV-R7 · Thấp · `PEXPIRE … NX` và tham số số chưa được kiểm trên Upstash thật; lệnh không chạy được thì mọi request trả 503
- Tệp: `tools/relay/accounts-store.mjs:152` (`PEXPIRE key ms NX` cần Redis ≥ 7.0), `:139`, `:145`, `:159` (tham số kiểu number trong JSON). Test chỉ dùng Upstash giả (`accounts-store.test.ts:6-46`).
- Kịch bản: nếu DB Upstash từ chối tuỳ chọn `NX`, mục pipeline sẽ có `error`, `pipeline` ném `store`, và mọi đăng ký, GET, PUT đều trả 503 `store` (app báo "cần mạng"). Riêng `createAccount` thì khác: `SET NX` đã thành công nhưng `INCR n` / `INCRBY b` ở pipeline thứ hai có thể không chạy, nên bộ đếm lệch.
- Đề xuất: thêm 1 bước smoke trên preview (TC-ACC) trước khi lên prod. Đăng ký, rồi GET sai 2 lần, rồi kiểm `TTL`/`PTTL` của khoá `mca:gf:*` > 0. Gộp `SET NX` với `INCR`/`INCRBY` vào một lệnh `EVAL` (chung với R2), hoặc dùng `/multi-exec` cho phần đếm.

### ACCV-R8 · Thấp · Khoá IP băm sha256 không muối: IPv4 dò ngược được
- Tệp: `tools/relay/accounts.mjs:11`. ACC-07 (6) yêu cầu "lưu khoá BĂM". Nhưng không gian IPv4 chỉ có 2^32 địa chỉ, nên băm toàn bộ để dò ngược chỉ mất vài phút với người đọc được Redis (token Upstash bị lộ, hoặc người có quyền trên bảng điều khiển). TTL ≤ 5 phút (giờ với `rh`) giúp giảm rủi ro.
- Đề xuất: dùng HMAC-SHA256 với một secret env (`ACCOUNTS_IP_SALT`, không có thì sinh ngẫu nhiên theo instance; chấp nhận khoá lệch giữa các instance sẽ làm yếu khoá, nên tốt nhất bắt buộc đặt env).

### ACCV-R9 · Thấp · Trang https trên host công khai nhưng không phải Vercel (tunnel ngrok/Cloudflare để test) không có `/api`, nên đăng ký luôn báo "cần mạng"
- Tệp: `src/app/accountServer.ts:18-34`. `isPublicHost` coi mọi tên miền có dấu chấm là Vercel. Trước commit này, base suy từ relay nên chạy được ở mọi host.
- Đề xuất: build cho host khác thì đặt `VITE_ACCOUNT_BASE=https://me-cung-anh-sang.vercel.app` và thêm origin đó vào `ALLOWED_ORIGINS` trên Vercel; ghi điều này trong `ACCOUNT-API.md`. Hoặc khi không phải `*.vercel.app` hay domain đã khai báo thì fallback về `VITE_ACCOUNT_BASE` mặc định.

## Đã soát, không thấy lỗi
1. **Route Vercel**: `api/accounts/index.mjs` xử lý POST `/api/accounts`; `[id].mjs` lấy `req.query.id`, có đường lùi lấy phần cuối của `req.url` (`accounts-handler.mjs:54-62`). ID được chuẩn hoá chữ hoa và kiểm `ID_RE` trước khi đọc kho.
2. **Thân request**: `readBody` dùng `req.body` đã parse sẵn (object/chuỗi/Buffer), lỗi khi truy cập getter được bắt và trả 400; trần 512 KB vẫn áp dụng. Luồng stream cho relay giữ nguyên.
3. **Bundle**: handler import `../../tools/relay/*.mjs` bằng đường tương đối, nft dò được. `.vercelignore` không loại `tools/`, `src/`, `public/`, `package*.json`; các thư mục bị loại (`Docs`, `Design`, `Input`, `Story`, `art`, `tests`) không được `src`/`tools` import (grep 0 kết quả).
4. **Định dạng Upstash REST**: `POST {url}/pipeline`, `Authorization: Bearer`, thân là mảng lệnh, kết quả `[{result}|{error}]`. HTTP lỗi, mạng lỗi hoặc mục có `error` đều ném `{code:'store'}` không kèm URL/token. `SET NX` trả `'OK'` hoặc `null` và được so đúng.
5. **IP khách**: `x-forwarded-for` phần tử đầu. Vercel ghi đè header này ở biên nên khách không giả được (chỉ đúng khi không có proxy riêng đứng trước Vercel).
6. **CORS**: Origin lạ nhận 403 trước mọi xử lý; preflight chỉ phản hồi lại Origin đã được phép; không bật credentials; token gửi qua header `Authorization`.
7. **Token**: 16 byte ngẫu nhiên, máy chủ lưu sha256, so bằng `timingSafeEqual`; token sai trả 404 giống ID không tồn tại (không phân biệt được ID có thật hay không).
8. **Chọn base ở app**: Vercel (https + domain) dùng cùng origin; dev localhost / LAN IP / `.local` suy từ `VITE_RELAY_URL`, vắng thì chỉ dùng bản cục bộ. `VITE_ACCOUNT_BASE` được ưu tiên.
9. **Relay Fly**: Dockerfile bỏ `entrypoint.sh`/`su-exec`, chạy `USER node`, không còn `ACCOUNTS_DIR`; `fly.toml` bỏ `[mounts]`. Luồng WebSocket `/lan` và `/healthz` không đổi.

## Lịch sử
- v1.00 · 2026-12-26 · tạo mới: 9 lỗi (1 Cao, 4 Trung, 4 Thấp) + 9 mục đã soát · (Tech Lead) Ben, K-251226-71
