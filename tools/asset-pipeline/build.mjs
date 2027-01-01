#!/usr/bin/env node
// Pipeline ảnh: art/ (SVG) → atlas PNG 1×/2× + JSON Hash (Phaser) + public/assets/manifest.json
// + contact sheet art/_preview/<atlas>.png để duyệt bằng mắt.
// Chạy: npm run assets   (tùy chọn: --no-preview bỏ contact sheet;
//   --only a,b chỉ dựng lại các atlas này, giữ nguyên tệp và dòng manifest của atlas khác: npm run assets -- --only mage_f_sua)
// Kiểu manifest: src/assets/types.ts. Quy ước nguồn: xem lib/spec.mjs.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { loadArt } from './lib/spec.mjs';
import { packPage } from './lib/pack.mjs';
import { alphaBounds, blit, createImage, encodePng, fromPremultiplied } from './lib/png.mjs';
import { writeContactSheet } from './lib/contact.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const MAX_PAGE = 2048;
export const PADDING = 2;
export const SCALES = [1, 2];
export const SPRITE_ANCHOR = { x: 64, y: 112 };

/** Rasterize một SVG ở tỉ lệ cho trước → ảnh RGBA thẳng, đúng size*scale (tranh cảnh: rộng size, cao h). */
export function rasterize(frame, size, scale, h = size) {
  const r = new Resvg(frame.svg, {
    fitTo: { mode: 'width', value: size * scale },
    font: { loadSystemFonts: false },
    shapeRendering: 2,
  }).render();
  if (r.width !== size * scale || r.height !== h * scale)
    throw new Error(`${frame.rel}: kết xuất ra ${r.width}×${r.height}, cần ${size * scale}×${h * scale} (kiểm width/height/viewBox)`);
  return fromPremultiplied(r.width, r.height, r.pixels);
}

/** Tô phần đệm bằng điểm ảnh mép (extrude) — chống đường nối giữa các ô nền khi lọc tuyến tính. */
export function extrude(img, x, y, w, h, pad) {
  const px = (xx, yy) => (yy * img.width + xx) * 4;
  for (let yy = y - pad; yy < y + h + pad; yy++) {
    for (let xx = x - pad; xx < x + w + pad; xx++) {
      if (xx >= x && xx < x + w && yy >= y && yy < y + h) continue;
      if (xx < 0 || yy < 0 || xx >= img.width || yy >= img.height) continue;
      const sx = Math.min(Math.max(xx, x), x + w - 1);
      const sy = Math.min(Math.max(yy, y), y + h - 1);
      img.data.copy(img.data, px(xx, yy), px(sx, sy), px(sx, sy) + 4);
    }
  }
}

export function build({ root = ROOT, preview = true, only, log = console.log } = {}) {
  const t0 = Date.now();
  const artDir = join(root, 'art');
  const outDir = join(root, 'public/assets');
  const atlasDir = join(outDir, 'atlases');
  const { atlases, errors, warnings } = loadArt(artDir, only);
  for (const w of warnings) log(`⚠ ${w}`);
  if (errors.length) return { ok: false, errors };

  // 1) Kết xuất + cắt viền trong suốt.
  for (const a of atlases) {
    for (const f of a.frames) {
      f.img = {};
      f.trim = {};
      for (const s of SCALES) {
        let img;
        try {
          img = rasterize(f, a.size, s, a.h);
        } catch (e) {
          errors.push(e.message.startsWith('art/') ? e.message : `${f.rel}: không kết xuất được — ${e.message}`);
          break;
        }
        f.img[s] = img;
        const full = { x: 0, y: 0, w: img.width, h: img.height };
        // Ô nền giữ nguyên 64×64 (không cắt) để lát khít, tranh cảnh giữ nguyên khung; sprite/icon cắt viền trong suốt.
        f.trim[s] = a.kind === 'tile' || a.kind === 'scene' ? full : alphaBounds(img) ?? { x: 0, y: 0, w: 1, h: 1 };
      }
    }
  }
  if (errors.length) return { ok: false, errors };

  // 2) Chia trang theo nhóm (sprite: cả clip_hướng ở chung trang) — quyết định ở tỉ lệ lớn nhất.
  const big = SCALES[SCALES.length - 1];
  const itemOf = (f, s) => ({ name: f.name, w: f.trim[s].w + PADDING * 2, h: f.trim[s].h + PADDING * 2 });
  for (const a of atlases) {
    const groups = new Map();
    for (const f of a.frames) {
      if (!groups.has(f.group)) groups.set(f.group, []);
      groups.get(f.group).push(f);
    }
    const pages = [];
    let cur = [];
    for (const [g, list] of groups) {
      const trial = [...cur, ...list];
      if (packPage(trial.map((f) => itemOf(f, big)), MAX_PAGE)) {
        cur = trial;
        continue;
      }
      if (cur.length === 0 || !packPage(list.map((f) => itemOf(f, big)), MAX_PAGE)) {
        errors.push(`atlas "${a.atlas}": nhóm khung "${g}" không vừa một trang ${MAX_PAGE}×${MAX_PAGE} ở ${big}× — giảm số/kích thước khung`);
        cur = [];
        continue;
      }
      pages.push(cur);
      cur = list;
    }
    if (cur.length) pages.push(cur);
    a.pages = pages.map((frames, i) => ({ key: pages.length === 1 ? a.atlas : `${a.atlas}-${i}`, frames }));
  }
  if (errors.length) return { ok: false, errors };

  // 3) Ghi atlas.
  const pageOf = (key) => key.replace(/-\d+$/, '');
  const old = only && JSON.parse(readFileSync(join(outDir, 'manifest.json'), 'utf8'));
  if (only) {
    for (const f of readdirSync(atlasDir)) if (only.includes(pageOf(f.replace(/(@2x)?\.(png|json)$/, '')))) rmSync(join(atlasDir, f));
  } else rmSync(atlasDir, { recursive: true, force: true });
  mkdirSync(atlasDir, { recursive: true });
  const manifest = {
    version: 1,
    frameSize: { sprite: 128, tile: 64, icon: 64 },
    spriteAnchor: { ...SPRITE_ANCHOR },
    atlases: [],
    clips: [],
    bundles: {},
  };
  const stats = [];
  for (const a of [...atlases].sort((x, y) => (x.atlas < y.atlas ? -1 : 1))) {
    const pageOfFrame = new Map();
    for (const page of a.pages) {
      const entry = { key: page.key, group: a.group ?? a.atlas, png: {}, json: {} };
      for (const s of SCALES) {
        const packed = packPage(page.frames.map((f) => itemOf(f, s)), MAX_PAGE);
        if (!packed) throw new Error(`Lỗi nội bộ: trang ${page.key} không xếp được ở ${s}×`);
        const img = createImage(packed.width, packed.height);
        const framesJson = {};
        for (const f of [...page.frames].sort((x, y) => (x.name < y.name ? -1 : 1))) {
          const p = packed.placed.get(f.name);
          const t = f.trim[s];
          const x = p.x + PADDING, y = p.y + PADDING;
          blit(f.img[s], t.x, t.y, t.w, t.h, img, x, y);
          if (a.kind === 'tile') extrude(img, x, y, t.w, t.h, PADDING);
          const src = a.size * s;
          const srcH = (a.h ?? a.size) * s;
          const trimmed = t.w !== src || t.h !== srcH;
          framesJson[f.name] = {
            frame: { x, y, w: t.w, h: t.h },
            rotated: false,
            trimmed,
            spriteSourceSize: { x: t.x, y: t.y, w: t.w, h: t.h },
            sourceSize: { w: src, h: srcH },
            ...(a.kind === 'sprite' ? { pivot: { x: SPRITE_ANCHOR.x / 128, y: SPRITE_ANCHOR.y / 128 } } : {}),
          };
          pageOfFrame.set(f.name, page.key);
        }
        const suffix = s === 1 ? '' : `@${s}x`;
        const pngName = `${page.key}${suffix}.png`;
        const jsonName = `${page.key}${suffix}.json`;
        writeFileSync(join(atlasDir, pngName), encodePng(img));
        const json = {
          frames: framesJson,
          meta: {
            app: 'tools/asset-pipeline',
            version: '1',
            image: pngName,
            format: 'RGBA8888',
            size: { w: packed.width, h: packed.height },
            scale: String(s),
          },
        };
        writeFileSync(join(atlasDir, jsonName), JSON.stringify(json, null, 1) + '\n');
        entry.png[String(s)] = `atlases/${pngName}`;
        entry.json[String(s)] = `atlases/${jsonName}`;
        stats.push({ key: page.key, scale: s, w: packed.width, h: packed.height, frames: page.frames.length });
      }
      manifest.atlases.push(entry);
      (manifest.bundles[a.bundle] ??= []).push(page.key);
    }
    for (const c of a.clips) {
      const pageKey = pageOfFrame.get(c.frames[0]);
      const clip = { key: c.key, atlas: pageKey, frames: c.frames, fps: c.fps, loop: c.loop };
      if (c.events) clip.events = c.events;
      manifest.clips.push(clip);
    }
  }
  if (old) {
    // Ghép với phần cũ, xếp lại đúng thứ tự của lần dựng đủ bộ (theo tên atlas, rồi số trang).
    const keep = (key) => !only.includes(pageOf(key));
    const num = (key) => Number(/-(\d+)$/.exec(key)?.[1] ?? 0);
    const cmp = (a, b) => (pageOf(a) < pageOf(b) ? -1 : pageOf(a) > pageOf(b) ? 1 : num(a) - num(b));
    manifest.atlases = [...old.atlases.filter((a) => keep(a.key)), ...manifest.atlases].sort((a, b) => cmp(a.key, b.key));
    manifest.clips.push(...old.clips.filter((c) => keep(c.atlas)));
    for (const [b, keys] of Object.entries(old.bundles)) {
      const all = [...keys.filter(keep), ...(manifest.bundles[b] ?? [])].sort(cmp);
      if (all.length) manifest.bundles[b] = all;
    }
  }
  manifest.clips.sort((x, y) => (x.key < y.key ? -1 : 1));
  const sortedBundles = {};
  for (const k of Object.keys(manifest.bundles).sort()) sortedBundles[k] = manifest.bundles[k];
  manifest.bundles = sortedBundles;
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  // 4) Contact sheet.
  if (preview) {
    const prevDir = join(artDir, '_preview');
    mkdirSync(prevDir, { recursive: true });
    const keep = new Set(atlases.map((a) => `${a.atlas}.png`));
    for (const f of readdirSync(prevDir)) if (!only && f.endsWith('.png') && !keep.has(f)) rmSync(join(prevDir, f));
    for (const a of atlases) writeContactSheet(a, join(prevDir, `${a.atlas}.png`));
  }

  for (const st of stats) log(`  ${st.key} @${st.scale}×: ${st.w}×${st.h}, ${st.frames} khung`);
  log(`✓ ${atlases.length} atlas, ${manifest.clips.length} clip → public/assets/manifest.json (${Date.now() - t0} ms)`);
  return { ok: true, manifest, stats };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--only');
  const only = at < 0 ? undefined : (process.argv[at + 1] ?? '').split(',').filter(Boolean);
  const res = build({ preview: !process.argv.includes('--no-preview'), only });
  if (!res.ok) {
    console.error(`✗ Pipeline ảnh dừng — ${res.errors.length} lỗi:`);
    for (const e of res.errors) console.error(`  • ${e}`);
    process.exit(1);
  }
}
