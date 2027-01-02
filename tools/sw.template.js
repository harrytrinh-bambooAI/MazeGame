// Service worker chơi offline (E17). Bản build điền phiên bản + danh sách phần lõi (xem vite.config.ts → offlinePlugin).
// - Bản mới cài xong thì CHỜ; trang gửi { type: 'SKIP_WAITING' } mới thay bản cũ (UPD-01).
// - Cài: lưu sẵn phần lõi (html, js, css, font, icon, manifest, cấu hình mặc định).
// - Trang gửi { type: 'warm', urls } → tải dần atlas đúng độ phân giải của máy; xong thì báo { type: 'warmed' }.
// - Trang + config/*.json: mạng trước (sửa file cấu hình vẫn có hiệu lực), mất mạng thì dùng bản đã lưu.
// - /api/*: bỏ qua hẳn, đi thẳng mạng.
// - Còn lại: bản đã lưu trước, chưa có thì tải mạng rồi lưu.
const VERSION = '__VERSION__';
const SHELL = __SHELL__;
// Mã băm nội dung của mọi tệp tĩnh không băm trong tên (atlas, manifest, config, icon, ui…; đường dẫn tương đối → 8 ký tự) → lưu cache theo URL kèm ?h=<mã> (B-K-251228-281, B-K-251228-293).
const HASHES = __HASHES__;
// -r4: đổi tên cache để máy còn tệp cũ không mã băm (atlas, manifest, config, icon…) bỏ chúng khi kích hoạt bản này.
const CACHE = `mca-${VERSION}-r4`;
// Chỉ lưu khi nội dung đúng mã băm trong khoá (?h=): bản tải về lệch mã (máy chủ/CDN trả tệp cũ) vẫn trả cho trang nhưng không vào cache.
const putIfHashOk = async (cache, key, res) => {
  const want = new URL(key).searchParams.get('h');
  if (want) {
    const buf = await res.clone().arrayBuffer();
    const sum = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', buf)), (b) => b.toString(16).padStart(2, '0')).join('');
    if (sum.slice(0, 8) !== want) return false;
  }
  await cache.put(key, res.clone());
  return true;
};
const SCOPE_PATH = new URL(self.registration.scope).pathname;
// URL dùng làm khoá cache cho tệp có mã băm; tệp khác → null.
const keyOf = (u) => {
  const url = new URL(typeof u === 'string' ? u : u.url, self.registration.scope);
  const h = HASHES[url.pathname.slice(SCOPE_PATH.length)];
  if (!h) return null;
  url.search = `?h=${h}`;
  return url.href;
};

self.addEventListener('install', (e) => {
  // Tệp có mã băm lưu dưới URL kèm ?h=<mã> (khớp đúng cách cacheFirst tra cứu).
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(
        SHELL.map(async (u) => {
          const res = await fetch(u, { cache: 'reload' });
          if (!res.ok) throw new Error(`${u} ${res.status}`);
          await c.put(keyOf(u) ?? new URL(u, self.registration.scope).href, res);
        }),
      ),
    ),
  );
  // Không skipWaiting ở đây: bản mới chờ tới khi trang gửi { type: 'SKIP_WAITING' } (nút 🔄, UPD-01).
});

// Phần tải dần (atlas hình, giọng đọc): chép từ cache cũ sang cache mới trước khi xoá, để cập nhật lúc mạng yếu không làm mất hình đã tải (UPD-R3).
// Atlas: chỉ giữ mục có đúng URL kèm mã băm hiện tại (nội dung chưa đổi); không mã băm hoặc mã cũ thì bỏ. Giọng đọc (.mp3 + manifest.json trong audio/voice): giữ nguyên.
const VOICE = /\/audio\/voice\//;
const carryOver = async (old) => {
  const dst = await caches.open(CACHE);
  const src = await caches.open(old);
  for (const req of await src.keys()) {
    if ((keyOf(req.url) !== req.url && !VOICE.test(req.url)) || (await dst.match(req))) continue;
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
    const k = keyOf(req);
    if (res.ok) await (k ? putIfHashOk(cache, k, res) : cache.put(req, res.clone()));
    return res;
  } catch (err) {
    // Tệp có mã băm: chỉ nhận đúng bản (URL kèm mã), không mượn bản cũ của cache khác.
    const key = keyOf(req);
    const hit = key ? await cache.match(key) : ((await cache.match(req, { ignoreSearch: true, ignoreVary: true })) ?? (await anyCache(req)) ?? (req.mode === 'navigate' ? await cache.match('./') : undefined));
    if (hit) return hit;
    throw err;
  }
};

const cacheFirst = async (req) => {
  const cache = await caches.open(CACHE);
  const key = keyOf(req);
  if (key) {
    // Khớp đủ URL kèm mã băm (không ignoreSearch): bản atlas cũ không bao giờ khớp.
    const hit = (await cache.match(key)) ?? (await caches.match(key));
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) await putIfHashOk(cache, key, res);
    return res;
  }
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
  if (req.mode === 'navigate' || rel === '' || rel === 'index.html' || rel.startsWith('config/') || rel === 'assets/manifest.json' || rel === 'assets/asset-manifest.json' || rel === 'audio/voice/manifest.json') {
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
        const key = keyOf(u) ?? u;
        try {
          if (!(await cache.match(key, { ignoreVary: true }))) {
            const res = await fetch(u);
            if (!res.ok || !(await putIfHashOk(cache, key, res))) failed++;
          }
        } catch {
          failed++;
        }
        done++;
      }
      source?.postMessage({ type: 'warmed', total: msg.urls.length, done, failed, version: VERSION });
    })(),
  );
});
