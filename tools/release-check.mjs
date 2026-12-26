#!/usr/bin/env node
// Kiểm trước phát hành (E17): typecheck, boundaries, vitest nhẹ, build, rồi soi dist/.
// --dist-only: chỉ soi dist/ (đã build sẵn). Không gọi mạng, không triển khai.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const distOnly = process.argv.includes('--dist-only');
const run = (cmd) => {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { cwd: ROOT, stdio: 'inherit' });
};

if (!distOnly) {
  run('npm run typecheck');
  run('npm run boundaries');
  run('npx vitest run src/content src/domain src/services src/core src/app/errorLog.test.ts');
  run('npx vite build');
}

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const problems = [];
if (!existsSync(DIST)) problems.push('Không có dist/');
else {
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', '_headers'])
    if (!existsSync(join(DIST, f))) problems.push(`Thiếu dist/${f}`);
  const sw = existsSync(join(DIST, 'sw.js')) ? readFileSync(join(DIST, 'sw.js'), 'utf8') : '';
  if (sw.includes('__VERSION__') || sw.includes('__SHELL__')) problems.push('sw.js chưa được điền phiên bản / danh sách file');
  const mf = existsSync(join(DIST, 'manifest.webmanifest')) ? JSON.parse(readFileSync(join(DIST, 'manifest.webmanifest'), 'utf8')) : { icons: [] };
  for (const i of mf.icons ?? []) if (!existsSync(join(DIST, i.src))) problems.push(`Manifest trỏ tới icon không có: ${i.src}`);

  // Không được có URL bên ngoài tải tài nguyên (font/CDN/analytics): game chạy hoàn toàn offline, không gửi gì đi.
  const BAD = /(fonts\.googleapis|fonts\.gstatic|googletagmanager|google-analytics|cdn\.jsdelivr|unpkg\.com|cdnjs\.|sentry\.io|facebook\.net|doubleclick\.net)/i;
  let total = 0;
  const files = walk(DIST);
  for (const f of files) {
    total += statSync(f).size;
    if (!/\.(html|js|css|json|webmanifest|svg|mjs)$/.test(f)) continue;
    const m = readFileSync(f, 'utf8').match(BAD);
    if (m) problems.push(`URL ngoài "${m[0]}" trong ${f.slice(DIST.length + 1)}`);
  }
  // Nút DEBUG (Qua màn / Quest tiếp theo…) chỉ có ở bản dev: chuỗi nhận diện + testid không được lọt vào dist/.
  const marker = /DEBUG_MARKER = '([^']+)'/.exec(readFileSync(join(ROOT, 'src/app/debugActions.ts'), 'utf8'))?.[1];
  if (!marker) problems.push('Không đọc được DEBUG_MARKER trong src/app/debugActions.ts');
  const DEBUG_STRINGS = [marker, 'debug-chip', 'debug-next-quest'].filter(Boolean);
  for (const f of files) {
    if (!/\.(html|js|mjs|map)$/.test(f)) continue; // CSS của chip có thể còn (vô hại)
    const txt = readFileSync(f, 'utf8');
    for (const d of DEBUG_STRINGS) if (txt.includes(d)) problems.push(`Mã DEBUG "${d}" lọt vào ${f.slice(DIST.length + 1)} (nút debug phải chỉ có ở dev)`);
  }
  const mb = (b) => (b / 1048576).toFixed(1);
  const core = files.filter((f) => !f.includes(`${join('assets', 'atlases')}`)).reduce((a, f) => a + statSync(f).size, 0);
  console.log(`\nDung lượng dist: ${mb(total)} MB (${files.length} file); phần lõi không kể atlas: ${mb(core)} MB`);
}
if (problems.length) {
  console.error('\nrelease:check THẤT BẠI:\n - ' + problems.join('\n - '));
  process.exit(1);
}
console.log('\nrelease:check OK');
