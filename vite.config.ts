import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { buildAssetManifest } from './tools/assetManifest.mjs';

/** Sinh dist/sw.js (E17 chơi offline): danh sách phần lõi cần lưu sẵn + phiên bản theo nội dung. Atlas tải sau (xem src/offline.ts). */
function offlinePlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'mca-offline',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    closeBundle() {
      if (!existsSync(outDir)) return; // build lỗi trước khi ghi dist: đừng che lỗi gốc
      const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
      // B-293: sổ tài nguyên của bản này (bộ atlas + số frame + mã băm; mọi tệp tĩnh ngoài build/ → mã băm). App và sw.js tải theo sổ này.
      const assetManifest = buildAssetManifest({ paths: walk(outDir).map((x) => relative(outDir, x).split('\\').join('/')), read: (p) => readFileSync(join(outDir, p)), appVersion: pkg.version });
      writeFileSync(join(outDir, 'assets/asset-manifest.json'), JSON.stringify(assetManifest));
      const files = walk(outDir)
        .map((f) => relative(outDir, f).split('\\').join('/'))
        .filter((f) => f !== 'sw.js' && !f.startsWith('assets/atlases/') && !f.endsWith('.html') && !f.endsWith('.map') && !/(^|\/)testHooks-[^/]*\.js$/.test(f)) // chunk hook test chỉ tải ở bản dev/?dev — không lưu sẵn cho máy người chơi
        // Worker sinh mê cung (US-MAZE-07) chứa lại cả nội dung game (~120 kB gzip): không lưu sẵn lúc cài, tải khi vào mê cung
        // lần đầu rồi service worker tự lưu (cacheFirst). Offline chưa có worker → asyncLevel dựng đồng bộ (cùng kết quả).
        .filter((f) => !/(^|\/)mazeGen\.worker-[^/]*\.js$/.test(f))
        // Tờ ảnh màn chào: hai cỡ, máy chỉ dùng một → không lưu sẵn lúc cài; offline.ts nhờ SW tải đúng cỡ (SPLASH-098 §7).
        .filter((f) => !f.startsWith('assets/splash/'))
        // Giọng đọc tạo sẵn (~7 MB mp3, tools/tts-gen.mjs): không lưu sẵn lúc cài; phát lần nào thì service worker lưu lần đó (cacheFirst).
        .filter((f) => !f.startsWith('audio/voice/'))
        // Tranh màn chọn trò (~1 MB): chỉ tải khi mở màn đó, xem rồi thì service worker tự lưu (cacheFirst).
        .filter((f) => !f.startsWith('ui/modes/'))
        // Font: chỉ woff2 bộ latin + tiếng Việt (bộ chữ khác không cần cho game).
        .filter((f) => !/\.(woff2?|ttf)$/.test(f) || (f.endsWith('.woff2') && /(latin|vietnamese)/.test(f)))
        .sort();
      const shell = ['./', ...files];
      const hash = createHash('sha1');
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)));
      // Tệp tĩnh không băm trong tên (giọng đọc đã có mã băm trong tên .mp3): sw lưu theo URL kèm ?h=<mã băm nội dung> nên đổi nội dung là máy phải tải lại (B-K-251228-281).
      const hashes: Record<string, string> = assetManifest.files;
      hash.update(JSON.stringify(hashes));
      const sw = readFileSync(fileURLToPath(new URL('./tools/sw.template.js', import.meta.url)), 'utf8')
        .replace("'__VERSION__'", () => JSON.stringify(hash.digest('hex').slice(0, 12)))
        .replace('__SHELL__', () => JSON.stringify(shell))
        .replace('__HASHES__', () => JSON.stringify(hashes));
      writeFileSync(join(outDir, 'sw.js'), sw);
    },
  };
}

/**
 * DEV: nhận lô nhật ký phiên chơi (POST /__mca_log {file, lines[]}) và nối vào logs/<file>.ndjson trong repo
 * (xem Docs/engineering/LOGGING.md). Chỉ chạy ở `vite` dev-server; tên file bị kiểm chặt (không thoát khỏi logs/).
 */
export function sessionLogPlugin(dir = 'logs'): Plugin {
  const NAME = /^[A-Za-z0-9_.-]{1,120}\.ndjson$/;
  return {
    name: 'mca-session-log',
    apply: 'serve',
    configureServer(server) {
      const root = isAbsolute(dir) ? dir : fileURLToPath(new URL(`./${dir}/`, import.meta.url));
      server.middlewares.use('/__mca_log', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          return res.end('POST only');
        }
        let size = 0;
        const chunks: Buffer[] = [];
        req.on('data', (c: Buffer) => {
          size += c.length;
          if (size > 4_000_000) req.destroy();
          else chunks.push(c);
        });
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { file?: unknown; lines?: unknown };
            if (typeof body.file !== 'string' || !NAME.test(body.file) || !Array.isArray(body.lines)) throw new Error('bad request');
            mkdirSync(root, { recursive: true });
            appendFileSync(join(root, body.file), body.lines.filter((l): l is string => typeof l === 'string').join('\n') + '\n');
            res.statusCode = 204;
            res.end();
          } catch {
            res.statusCode = 400;
            res.end('bad request');
          }
        });
      });
    },
  };
}

const pkg = JSON.parse(readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8')) as { version: string };

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { host: true, port: 5173 },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    // Mã băm tên file vào build/ (tách khỏi assets/ là atlas không băm) → _headers đặt cache vĩnh viễn gọn cho /build/*.
    assetsDir: 'build',
  }, // Phaser ~1.2MB; maze-lab.html chỉ dùng khi dev
  worker: { format: 'es' },
  plugins: [offlinePlugin(), sessionLogPlugin()],
  test: {
    globals: true,
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts', 'tools/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
  },
});
