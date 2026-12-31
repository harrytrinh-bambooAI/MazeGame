#!/usr/bin/env node
// Tờ ảnh riêng của màn chào (mẫu B): art/splash/cast.json + SVG có sẵn → public/assets/splash/splash_cast[@2x][-n].webp + .json
// Chỉ chứa khung màn chào dùng; KHÔNG đụng public/assets/atlases hay manifest.json. Cần `cwebp` (brew install webp).
// Chạy: npm run assets:splash
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MAX_PAGE, PADDING, ROOT, extrude, rasterize } from './asset-pipeline/build.mjs';
import { packPage } from './asset-pipeline/lib/pack.mjs';
import { alphaBounds, blit, createImage, encodePng } from './asset-pipeline/lib/png.mjs';

const QUALITY = '86';
const src = JSON.parse(readFileSync(join(ROOT, 'art/splash/cast.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(ROOT, 'public/assets/manifest.json'), 'utf8'));
const speed = new Map(manifest.clips.map((c) => [c.key, c])); // nhịp và lặp lấy đúng như trong game
const out = join(ROOT, 'public/assets/splash');

/** Đọc SVG; đổi khung nhìn khi hình tràn ô 128 (quầng nhật thực của Rồng). */
function readSvg(rel, vb) {
  let svg = readFileSync(join(ROOT, rel), 'utf8');
  if (!vb) return { rel, svg };
  const old = 'viewBox="0 0 128 128" width="128" height="128"';
  if (!svg.includes(old)) throw new Error(`${rel}: thiếu ${old}`);
  return { rel, svg: svg.replace(old, `viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}"`) };
}

const clips = [];
const groups = []; // mỗi nhóm = một clip, luôn nằm trọn trong một trang
for (const a of src.actors) {
  for (const [name, dir] of Object.entries(a.clips)) {
    const d = `${a.dir ?? `art/sprites/${a.id}`}/${dir}_side`;
    const key = `${a.id}.${name}.side`;
    const like = speed.get(`${a.id}.${dir}.side`);
    const fps = like?.fps ?? src.fps[`${a.id}.${name}`];
    if (!fps) throw new Error(`${key}: chưa có nhịp (fps)`);
    const frames = readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.svg')).sort()
      .map((f, i) => ({ name: `${a.id}.${name}/${String(i).padStart(2, '0')}`, svg: readSvg(`${d}/${f}`, a.viewBox), size: 128, vb: a.viewBox ?? [0, 0, 128, 128], res: src.scales[a.scale] }));
    if (!frames.length) throw new Error(`${d}: không có khung`);
    clips.push({ key, frames: frames.map((f) => f.name), fps, loop: like?.loop ?? (name === 'idle' || name === 'run') });
    groups.push(frames);
  }
}
groups.push(src.tiles.names.map((n) => ({ name: n, svg: readSvg(`${src.tiles.dir}/${n}.svg`), size: 64, vb: [0, 0, 64, 64], res: src.scales.fx, tile: true })));

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [si, suffix] of [[0, ''], [1, '@2x']]) {
  const item = (f) => ({ name: f.name, w: f.t.w + PADDING * 2, h: f.t.h + PADDING * 2 });
  for (const f of groups.flat()) {
    f.img = rasterize(f.svg, f.size, f.res[si], f.vb[3]);
    f.t = f.tile ? { x: 0, y: 0, w: f.img.width, h: f.img.height } : alphaBounds(f.img);
  }
  const pages = [];
  for (const g of groups) {
    const page = pages.find((p) => packPage([...p, ...g].map(item), MAX_PAGE));
    if (page) page.push(...g);
    else pages.push([...g]);
  }
  const frames = {};
  const images = [];
  pages.forEach((page, pi) => {
    const packed = packPage(page.map(item), MAX_PAGE);
    if (!packed) throw new Error(`trang ${pi} không vừa ${MAX_PAGE}`);
    const img = createImage(packed.width, packed.height);
    for (const f of page) {
      const p = packed.placed.get(f.name);
      const [x, y] = [p.x + PADDING, p.y + PADDING];
      const r = f.res[si];
      blit(f.img, f.t.x, f.t.y, f.t.w, f.t.h, img, x, y);
      if (f.tile) extrude(img, x, y, f.t.w, f.t.h, PADDING);
      // spriteSourceSize tính theo ô 128 gốc (có thể âm khi khung nhìn mở rộng) → neo (64, 112) dùng như atlas game.
      frames[f.name] = { page: pi, res: r, frame: { x, y, w: f.t.w, h: f.t.h }, spriteSourceSize: { x: f.t.x + f.vb[0] * r, y: f.t.y + f.vb[1] * r } };
    }
    const name = `splash_cast-${pi}${suffix}`;
    const png = join(tmpdir(), `${name}-${process.pid}.png`);
    writeFileSync(png, encodePng(img));
    execFileSync('cwebp', ['-quiet', '-q', QUALITY, '-m', '6', '-alpha_q', '90', png, '-o', join(out, `${name}.webp`)]);
    rmSync(png);
    images.push(`${name}.webp`);
    console.log(`  ${name}: ${packed.width}×${packed.height}, ${page.length} khung, ${(statSync(join(out, `${name}.webp`)).size / 1024).toFixed(0)} KB`);
  });
  const json = { anchor: { x: 64, y: 112 }, images, slots: src.slots, clips, frames };
  writeFileSync(join(out, `splash_cast${suffix}.json`), JSON.stringify(json) + '\n');
  const total = readdirSync(out).filter((f) => f.includes('@2x') === !!suffix).reduce((s, f) => s + statSync(join(out, f)).size, 0);
  console.log(`✓ ${suffix || '@1x'}: ${Object.keys(frames).length} khung, ${(total / 1048576).toFixed(2)} MB`);
}
