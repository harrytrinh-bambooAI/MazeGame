# Soát độc lập UPD-01 · cập nhật PWA bằng nút 🔄 (commit e1f09ce)
Phiên bản: v1.00 · 2026-12-26

Người soát: (Tech Lead) Ben · thẻ K-251226-55 · REL-0.4.2. Chỉ đọc code (diff `git show e1f09ce` + `tools/sw.template.js`, `src/offline.ts`, `vite.config.ts` offlinePlugin, `src/ui/screens.tsx`). Không chạy build/e2e; mọi kết luận là đọc code, độ tin cậy ghi theo từng mục.

## Kết luận nhanh

| Tiêu chí UPD-01 | Kết quả |
|---|---|
| PWA đã cài lên bản mới không cần gỡ/cài lại | ✅ (đi qua 🔄, hoặc tự lên khi đóng hẳn app) |
| Save (IndexedDB `me-cung-anh-sang`, localStorage) giữ nguyên | ✅ SW chỉ xoá cache `mca-*`, không đụng IDB/localStorage |
| Nút 🔄 chỉ khi có SW chờ | ✅ (`flagWaiting` bỏ qua lần cài đầu) |
| Không hiện / không tải lại giữa ván chơi cùng hoặc boss | ❌ hai chỗ: nút nổi hiện trên sảnh chơi cùng (UPD-R1); nút "🔄 Cập nhật" trong Cài đặt mở từ tạm dừng giữa ván (UPD-R6) |
| Cài đặt có phiên bản + Kiểm tra cập nhật | ✅ |
| iOS kiểm khi quay lại foreground | ✅ (visibilitychange, ≥ 10 phút) |

6 lỗi: 0 Cao · 4 Vừa · 2 Thấp.

## Lỗi

### UPD-R1 · Vừa · Nút 🔄 hiện trên sảnh chơi cùng, bấm là rời phòng
- Tệp: `src/app/swUpdate.ts:30-32` (`UPDATE_CHIP_SCREENS = ['title','journeys','base']`), `src/ui/updateChip.tsx:13`; sảnh được vẽ BÊN TRONG màn `title` (`src/ui/screens.tsx:119`) và `journeys` (`src/ui/screens.tsx:306`, kể cả lúc quay về sảnh sau ván qua `partyAutoOpen`). Trạng thái sảnh là `useState` cục bộ, `UpdateChip` không thấy.
- Tái hiện: máy A có bản chờ (status `available`) → Hành trình → "Chơi cùng bạn" (hoặc đội vừa xong ván, về sảnh) → nút 🔄 nổi trên sảnh → bé bấm → `location.reload()` → mất kết nối phòng; nếu là chủ phòng, cả đội rớt.
- Chú thích trong `swUpdate.ts:29` nói "không hiện khi … sảnh chơi cùng" nhưng code không chặn; test `swUpdate.test.ts` không có ca sảnh.
- Đề xuất: đưa cờ sảnh/phiên vào store (vd. `lobbyOpen` hoặc `app.party`/session đang sống) và thêm vào `canShowUpdateChip(status, screen, splash, inParty)`; thêm 1 ca unit + 1 bước e2e (mở sảnh → không có `update-chip`).

### UPD-R2 · Vừa · Code mới chạy dưới SW cũ cho tới khi bấm 🔄 → offline thiếu chunk lười tải
- Tệp: `tools/sw.template.js:53-56` (điều hướng = networkFirst, phần còn lại = cacheFirst trên `CACHE` của chính SW), `:38-45` (`cacheFirst` chỉ tìm trong cache phiên bản mình), `:11-14` (bỏ skipWaiting).
- Cơ chế: trước đây skipWaiting nên khoảng "lệch bản" chỉ vài giây; nay SW mới CHỜ tới khi bấm 🔄 (có thể nhiều ngày). Trong lúc đó mỗi lần mở app có mạng, `index.html` lấy từ mạng (bản mới) → JS bản mới chạy, nhưng SW đang điều khiển vẫn là bản cũ: bundle mới được lưu vào cache CŨ chỉ khi đã tải; chunk lười tải (`./lobby`, render3d, `mazeGen.worker`, giọng đọc…) chưa tải thì không có ở cache cũ, còn cache mới (`mca-<mới>`, đã precache đủ) thì SW cũ không đọc.
- Tái hiện: deploy B; máy đang ở A mở app có mạng (chạy code B, SW A) → chưa bấm 🔄 → tắt mạng → mở "Chơi cùng bạn" hoặc vào mê cung dùng chunk chưa tải → lỗi tải module.
- Đề xuất (rẻ nhất): trong `cacheFirst` và nhánh catch của `networkFirst`, khi `cache.match` trượt thì thử `caches.match(req, {ignoreSearch:true, ignoreVary:true})` (mọi cache `mca-*`) trước khi ra mạng. Chỉ có tác dụng từ bản SW kế tiếp trở đi (SW 0.4.1 đã phát hành không sửa được), nên nên vào ngay 0.4.2.

### UPD-R3 · Vừa · Bấm 🔄 khi mạng chập chờn: atlas đã "warm" bị xoá, ván sau thiếu hình
- Tệp: `tools/sw.template.js:16-22` (activate xoá mọi `mca-*` khác `CACHE`), `vite.config.ts:21` (atlas `assets/atlases/` không nằm trong SHELL), `src/offline.ts:58-74` (warm lại sau khi tải lại).
- Tái hiện: máy đã báo "chơi được không cần mạng" (atlas nằm trong cache cũ) → có bản chờ → bấm 🔄 lúc mạng yếu/mất → SW mới kích hoạt, xoá cache cũ (kèm atlas) → trang tải lại từ shell mới (được) → `warm` gửi lại nhưng fetch atlas lỗi → vào mê cung thiếu atlas. Lỗi này có từ trước (skipWaiting), nhưng UPD-01 biến việc cập nhật thành hành động bé chủ động bấm, kể cả khi offline (bản chờ đã cài sẵn nên bấm vẫn chạy).
- Đề xuất: trong `activate`, trước khi xoá, chép các mục `assets/atlases/*` (và `audio/voice/*`) từ cache cũ sang `CACHE` nếu tên trùng với manifest mới (atlas có băm/ETag thì chỉ chép bản trùng), hoặc tách atlas/giọng sang cache không theo phiên bản (`mca-media`) do warm quản lý. Phụ: `updateActions.apply` có thể chặn khi `navigator.onLine === false` và cache mới chưa có atlas (hiện ⚠️).

### UPD-R4 · Thấp · Nhiều tab: tab khác giữa ván mất cache bản cũ
- Tệp: `src/offline.ts:29-31` (tab không bấm thì không tải lại, đúng tiêu chí), kết hợp `tools/sw.template.js:16-22`.
- Tái hiện (Android/desktop: PWA đã cài và tab trình duyệt chung SW): tab 1 đang chơi bản A; tab 2 bấm 🔄 → SW B kích hoạt, `clients.claim()` giành tab 1, xoá cache A → tab 1 cần chunk/atlas bản A chưa tải → SW B trượt cache → ra mạng; trên Vercel URL băm của bản cũ không còn (404) → lỗi tải giữa ván. iOS: PWA và Safari tách bộ nhớ nên ít gặp.
- Đề xuất: chấp nhận (hiếm) hoặc SW B chỉ xoá cache cũ khi không còn client nào đang ở bản cũ (đếm qua `clients.matchAll` + tin `version`), hoặc tab không chủ động nhận `controllerchange` thì hiện nút 🔄 ngay khi về màn được phép. Tab 1 về màn chính vẫn còn nút 🔄 (status `available` dính) → bấm → `reload` (vì `reg.waiting` null) — đúng.

### UPD-R5 · Thấp · `apply` không có đường lùi; `check` báo "✓ mới nhất" khi cài bản mới lỗi/chậm
- Tệp: `src/offline.ts:32-36` và `:40-44`.
- (a) Bấm 🔄 → `applying = true`, gửi SKIP_WAITING; nếu `controllerchange` không tới (SW chờ bị thay/redundant giữa chừng, trình duyệt bỏ tin) thì nút bấm không có phản hồi. Đề xuất: `setTimeout(() => location.reload(), 3000)` làm đường lùi (không gây vòng lặp: sau tải lại không còn bản chờ).
- (b) Mạng chậm: cài shell > 20 s (40 × 500 ms) → kết luận `noUpdate` → hiện ✓ dù đang cài; tự sửa khi `statechange` → `installed` (reduce latest → available). Cài lỗi (addAll đứt mạng) → SW redundant → cũng ra ✓ thay vì ⚠️. Đề xuất: còn `reg.installing` khi hết vòng chờ thì để `checking`/`error`; nghe `statechange === 'redundant'` → `failed`.

### UPD-R6 · Vừa · Nút "🔄 Cập nhật" trong Cài đặt tải lại được giữa ván (kể cả chơi cùng / boss)
- Tệp: `src/ui/updateChip.tsx:28-31` (`update-apply` hiện mọi lúc khi `available`), `src/app/App.ts:1153-1156` (`openSettings` từ `playing` → `pause` rồi vào `settings`; nút gọi ở `src/ui/screens.tsx:635`, `:844`).
- Tái hiện: có bản chờ → đang đánh boss hoặc ván chơi cùng → Tạm dừng → Cài đặt → "🔄 Cập nhật" → `reload` → rời phòng (cả đội rớt nếu là chủ phòng), lượt boss/ván chung dở bị bỏ.
- Đề xuất: khi `settingsReturn` là `paused`/`playing` hoặc `app.party` đang sống thì đổi `update-apply` thành dòng chữ ngắn "Cập nhật khi về màn chính" (hoặc disabled + icon ⏸), vẫn cho "Kiểm tra cập nhật".

## Đã soát, không thấy lỗi

1. **0.4.1 → bản này** (SW cũ có skipWaiting): SW mới tự quyết theo handler install của chính nó → CHỜ. Trang 0.4.1 đang mở không có nút (code cũ chỉ nghe `controllerchange`) — không sao. Lần mở kế có mạng: `index.html` mới → code mới thấy `reg.waiting` + controller → 🔄 (`src/offline.ts:57`). Mở kế mà offline: chạy code cũ từ cache, thông báo cũ "Có bản mới — Tải lại" có thể lặp mỗi lần tải lại (reload không kích hoạt bản chờ) — vô hại; đóng hẳn app là SW mới tự lên. Lưu ý: e2e `app_update.spec.ts` dựng cả A và B từ code mới, không phủ đường từ SW 0.4.1 — nên thêm 1 lần thử tay trên máy thật (iOS + Android) với bản 0.4.1 đã cài.
2. **Bản này → bản sau**: updatefound → installed → `setUpdate('waiting')`; SW ≥ 0.4.2 đều có nhánh `SKIP_WAITING` (`tools/sw.template.js:62`). Nếu đổi tên tin nhắn ở bản sau thì tin của trang cũ vẫn phải được hiểu — giữ nguyên `SKIP_WAITING`.
3. **Vòng lặp controllerchange**: chỉ tải lại khi `applying` của chính tab (`src/offline.ts:29-31`); lần cài đầu (`clients.claim` → controllerchange) không tải lại; sau tải lại không còn bản chờ → không lặp.
4. **Save**: activate chỉ `caches.delete` khoá `mca-*`; IndexedDB và localStorage (`mca.offline.ready` …) không đổi. Tải lại chỉ xảy ra ở màn title/journeys/base (ngoài UPD-R1). Chưa soát sâu việc ghi save đang dở khi `reload` (không có flush `pagehide` trong `src/app`) — ở các màn này thường không có ghi đang chờ; độ tin cậy vừa.
5. **sw.js không bị cache HTTP**: deploy Vercel (không có `vercel.json`, `public/_headers` chỉ cho Netlify/Cloudflare) — mặc định Vercel `max-age=0, must-revalidate` + trình duyệt bỏ HTTP cache khi kiểm sw.js → kiểm bản mới hoạt động.
6. **iOS PWA**: `visibilitychange` → `reg.update()` cách ≥ 10 phút (`src/offline.ts:50-55`); app bị hệ thống giết rồi mở lại thì `register` tự kiểm. Bấm "Kiểm tra cập nhật" không cập nhật `lastCheck` — không ảnh hưởng.
7. **Màn boss / ván chơi (nút nổi)**: `playing`/`paused`/`victory`/`bag`/`settings` không nằm trong danh sách màn → nút nổi 🔄 không hiện (nút trong Cài đặt xem UPD-R6).

## Lịch sử
- v1.00 · 2026-12-26 · tạo mới: 6 lỗi (4 Vừa, 2 Thấp) + 7 mục đã soát · (Tech Lead) Ben, K-251226-55
