// Service worker chơi offline (E17). Bản build điền phiên bản + danh sách phần lõi (xem vite.config.ts → offlinePlugin).
// - Bản mới cài xong thì CHỜ; trang gửi { type: 'SKIP_WAITING' } mới thay bản cũ (UPD-01).
// - Cài: lưu sẵn phần lõi (html, js, css, font, icon, manifest, cấu hình mặc định).
// - Trang gửi { type: 'warm', urls } → tải dần atlas đúng độ phân giải của máy; xong thì báo { type: 'warmed' }.
// - Trang + config/*.json: mạng trước (sửa file cấu hình vẫn có hiệu lực), mất mạng thì dùng bản đã lưu.
// - /api/*: bỏ qua hẳn, đi thẳng mạng.
// - Còn lại: bản đã lưu trước, chưa có thì tải mạng rồi lưu.
const VERSION = '__VERSION__';
const SHELL = __SHELL__;
// -r2: đổi tên cache để máy chạy SW cũ (từng cache nhầm /api/) xoá cache cũ khi kích hoạt bản này (ACCV-R1).
const CACHE = `mca-${VERSION}-r2`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  // Không skipWaiting ở đây: bản mới chờ tới khi trang gửi { type: 'SKIP_WAITING' } (nút 🔄, UPD-01).
});

// Phần tải dần (atlas hình, giọng đọc): chép từ cache cũ sang cache mới trước khi xoá, để cập nhật lúc mạng yếu không làm mất hình đã tải (UPD-R3).
const KEEP = /\/(assets\/atlases|audio\/voice)\//;
const carryOver = async (old) => {
  const dst = await caches.open(CACHE);
  const src = await caches.open(old);
  for (const req of await src.keys()) {
    if (!KEEP.test(req.url) || (await dst.match(req))) continue;
    const res = await src.match(req);
    if (res) await dst.put(req, res);
  }
};

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const olds = (await caches.keys()).filter((k) => k.startsWith('mca-') && k !== CACHE);
      for (const k of olds) {
        try {
          await carryOver(k);
        } catch {
          /* chép lỗi thì bỏ qua: warm sẽ tải lại khi có mạng */
        }
      }
      await Promise.all(olds.map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

// Trượt cache của chính mình thì thử mọi cache mca-* (SW cũ còn điều khiển trang mới trong lúc bản mới chờ) trước khi ra mạng (UPD-R2).
const anyCache = (req) => caches.match(req, { ignoreSearch: true, ignoreVary: true });

const networkFirst = async (req) => {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) await cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = (await cache.match(req, { ignoreSearch: true, ignoreVary: true })) ?? (await anyCache(req)) ?? (req.mode === 'navigate' ? await cache.match('./') : undefined);
    if (hit) return hit;
    throw err;
  }
};

const cacheFirst = async (req) => {
  const cache = await caches.open(CACHE);
  const hit = (await cache.match(req, { ignoreSearch: true, ignoreVary: true })) ?? (await anyCache(req));
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone());
  return res;
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // API tài khoản: đi thẳng mạng, không cache, không chặn (ACCV-R1)
  const rel = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (req.mode === 'navigate' || rel === '' || rel === 'index.html' || rel.startsWith('config/') || rel === 'assets/manifest.json' || rel === 'audio/voice/manifest.json') {
    e.respondWith(networkFirst(req));
  } else {
    e.respondWith(cacheFirst(req));
  }
});

self.addEventListener('message', (e) => {
  const msg = e.data;
  if (msg && msg.type === 'SKIP_WAITING') return void self.skipWaiting();
  if (!msg || msg.type !== 'warm' || !Array.isArray(msg.urls)) return;
  const source = e.source;
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      let done = 0;
      let failed = 0;
      for (const u of msg.urls) {
        try {
          if (!(await cache.match(u, { ignoreVary: true }))) {
            const res = await fetch(u);
            if (res.ok) await cache.put(u, res);
            else failed++;
          }
        } catch {
          failed++;
        }
        done++;
      }
      source?.postMessage({ type: 'warmed', total: msg.urls.length, done, failed });
    })(),
  );
});
