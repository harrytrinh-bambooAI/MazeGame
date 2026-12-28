// Sổ tài nguyên của một phiên bản (B-K-251228-293): mỗi bộ atlas (tên, đường dẫn, mã băm, số frame) + mọi tệp tĩnh khác ngoài build/ (đường dẫn → mã băm).
// Dùng chung cho vite (sinh dist/assets/asset-manifest.json) và `npm run assets:registry` (sinh Docs/assets/ASSET-REGISTRY.md).
import { createHash } from 'node:crypto';

export const sha8 = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 8);

/** Tệp nào thuộc sổ: tĩnh, không băm trong tên. Giọng đọc (băm trong tên), build/, sw.js, html, sourcemap, tệp máy chủ, chính sổ này thì không. */
export const isTracked = (f) =>
  !f.startsWith('build/') && !f.startsWith('audio/voice/') && !['sw.js', '_headers', 'vercel.json', 'assets/asset-manifest.json'].includes(f) && !f.endsWith('.html') && !f.endsWith('.map');

const frameCount = (json) => {
  const f = json.frames ?? json.textures?.[0]?.frames;
  return Array.isArray(f) ? f.length : Object.keys(f ?? {}).length;
};

/**
 * @param {{ paths: string[]; read: (p: string) => Buffer; appVersion: string }} src paths tương đối gốc phát hành (vd `assets/atlases/x.png`)
 */
export function buildAssetManifest({ paths, read, appVersion }) {
  const files = {};
  for (const p of [...paths].sort()) if (isTracked(p)) files[p] = sha8(read(p));
  const atlasList = JSON.parse(read('assets/manifest.json').toString('utf8')).atlases;
  const sets = atlasList.map((a) => {
    const set = { key: a.key, group: a.group ?? a.key, png: {}, json: {}, frames: {} };
    for (const s of ['1', '2']) {
      const png = `assets/${a.png[s]}`;
      const js = `assets/${a.json[s]}`;
      set.png[s] = { path: png, hash: files[png] };
      set.json[s] = { path: js, hash: files[js] };
      set.frames[s] = frameCount(JSON.parse(read(js).toString('utf8')));
    }
    return set;
  });
  const version = createHash('sha1').update(JSON.stringify(files)).digest('hex').slice(0, 12);
  return { version, appVersion, sets, files };
}
