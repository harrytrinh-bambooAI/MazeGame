/// <reference types="node" />
// Kiểm tra output THẬT của pipeline ảnh (public/assets) so với nguồn art/.
// Chạy `npm run assets` trước; thiếu output → test báo lỗi rõ.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { AssetManifest } from '../../src/assets/types';
// @ts-expect-error — module JS thuần của pipeline
import { LAZY_BUNDLE, PAIR_BUNDLES, PAIR_REGISTRY } from './build.mjs';
// @ts-expect-error — module JS thuần của pipeline
import { checkViewBox, KIND_SIZE, kindH, loadArt } from './lib/spec.mjs';
// @ts-expect-error — module JS thuần của pipeline
import { decodePng, pngSize } from './lib/png.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ASSETS = join(ROOT, 'public/assets');
const MANIFEST = join(ASSETS, 'manifest.json');
const MAX = 2048;

interface HashFrame {
  frame: { x: number; y: number; w: number; h: number };
  trimmed: boolean;
  spriteSourceSize: { x: number; y: number; w: number; h: number };
  sourceSize: { w: number; h: number };
}
interface HashJson {
  frames: Record<string, HashFrame>;
  meta: { image: string; size: { w: number; h: number }; scale: string };
}

if (!existsSync(MANIFEST)) throw new Error('Chưa có public/assets/manifest.json — chạy `npm run assets` trước khi test.');
const manifest: AssetManifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
// Atlas tải khi cần (bundle `lazy`) nằm ở sổ riêng, không ở manifest.json: gộp vào để kiểm chung như mọi atlas.
const side: AssetManifest = JSON.parse(readFileSync(join(ASSETS, 'atlases', PAIR_REGISTRY), 'utf8'));
const lazy: string[] = side.bundles[LAZY_BUNDLE] ?? [];
manifest.atlases.push(...side.atlases.filter((a) => lazy.includes(a.key)));
manifest.clips.push(...side.clips.filter((c) => lazy.includes(c.atlas)));
manifest.bundles[LAZY_BUNDLE] = lazy;
const art = loadArt(join(ROOT, 'art'));
/** Atlas phải có trong manifest.json: hình cặp nằm ở sổ riêng (pairExport.test.ts). */
const inManifest = art.atlases.filter((a: { bundle: string }) => !PAIR_BUNDLES.includes(a.bundle));
const readJson = (rel: string): HashJson => JSON.parse(readFileSync(join(ASSETS, rel), 'utf8'));
const pages = new Map(manifest.atlases.map((a) => [a.key, a]));

/** Chuẩn khung DECISIONS (bảng Hoạt ảnh) cho atlas anh hùng. */
const HERO_STANDARD: Record<string, { frames: number; fps: number; loop: boolean }> = {
  idle: { frames: 4, fps: 12, loop: true },
  run: { frames: 8, fps: 12, loop: true },
  hurt: { frames: 2, fps: 12, loop: false },
  rescued: { frames: 6, fps: 12, loop: false },
  levelup: { frames: 8, fps: 12, loop: false },
  transform: { frames: 12, fps: 12, loop: false },
  block: { frames: 4, fps: 16, loop: false },
  attack_sword: { frames: 6, fps: 14, loop: false },
  attack_hammer: { frames: 8, fps: 12, loop: false },
};
const HERO_RE = /^(guardian|ranger|mage)_[mf]$/;

/** Khung khai cỡ riêng trong `sizes` của spec (K-260101-216): phải đúng y cỡ đó; mọi khung khác theo cỡ chung của loại. */
const ownSize = (atlas: string, frame: string): [number, number] | undefined => {
  const p = join(ROOT, 'art/spec', `${atlas}.json`);
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as { sizes?: Record<string, [number, number]> }).sizes?.[frame] : undefined;
};

describe('nguồn art/', () => {
  it('spec hợp lệ, đủ khung, viewBox đúng (loader của pipeline không báo lỗi)', () => {
    expect(art.errors).toEqual([]);
  });

  it('mọi SVG nguồn có viewBox đúng loại', () => {
    for (const a of art.atlases) {
      for (const f of a.frames) {
        const [w, h] = ownSize(a.atlas, f.name) ?? [KIND_SIZE[a.kind], kindH(a.kind)];
        expect(checkViewBox(f.svg, w, h), f.rel).toBeNull();
      }
    }
  });

  it('atlas anh hùng theo đúng chuẩn số khung/fps', () => {
    for (const a of art.atlases.filter((x: { atlas: string }) => HERO_RE.test(x.atlas))) {
      for (const c of a.clips) {
        const std = HERO_STANDARD[c.clip];
        if (!std) continue;
        expect({ frames: c.frames.length, fps: c.fps, loop: c.loop }, c.key).toEqual(std);
      }
    }
  });
});

describe('manifest.json', () => {
  it('đúng khung cơ bản', () => {
    expect(manifest.version).toBe(1);
    expect(manifest.frameSize).toEqual({ sprite: 128, tile: 64, icon: 64 });
    expect(manifest.spriteAnchor).toEqual({ x: 64, y: 112 });
  });

  it('mọi atlas trong spec có mặt, bundle khớp spec, mỗi trang thuộc đúng 1 bundle', () => {
    const inBundles = Object.values(manifest.bundles).flat();
    expect(new Set(inBundles).size).toBe(inBundles.length);
    expect([...inBundles].sort()).toEqual(manifest.atlases.map((a) => a.key).sort());
    expect(Object.keys(manifest.bundles).filter((b) => PAIR_BUNDLES.includes(b))).toEqual([]);
    for (const a of inManifest) {
      const mine = manifest.atlases.filter((p) => (a.group ? p.key.replace(/-\d+$/, '') === a.atlas && p.group === a.group : (p.group ?? p.key) === a.atlas));
      expect(mine.length, `atlas ${a.atlas}`).toBeGreaterThan(0);
      for (const p of mine) expect(manifest.bundles[a.bundle], `${p.key} ∈ bundle ${a.bundle}`).toContain(p.key);
    }
  });

  it('clip khớp spec: số khung, fps, lặp, sự kiện', () => {
    const want = inManifest.flatMap((a: { clips: unknown[] }) => a.clips) as {
      key: string; frames: string[]; fps: number; loop: boolean; events?: Record<number, string>;
    }[];
    expect(manifest.clips.map((c) => c.key).sort()).toEqual(want.map((c) => c.key).sort());
    for (const w of want) {
      const c = manifest.clips.find((x) => x.key === w.key)!;
      expect(c.frames, w.key).toEqual(w.frames);
      expect(c.fps, w.key).toBe(w.fps);
      expect(c.loop, w.key).toBe(w.loop);
      expect(c.events ?? {}, w.key).toEqual(w.events ?? {});
      expect(c.key.split('.')[0]).toBe((pages.get(c.atlas)?.group ?? c.atlas));
    }
  });
});

describe('atlas PNG + JSON', () => {
  for (const page of manifest.atlases) {
    for (const scale of ['1', '2'] as const) {
      it(`${page.key} @${scale}×: kích thước ≤ ${MAX}, khung nằm trong ảnh, không chồng nhau`, () => {
        const json = readJson(page.json[scale]);
        const png = readFileSync(join(ASSETS, page.png[scale]));
        const size = pngSize(png);
        expect(size).toEqual({ width: json.meta.size.w, height: json.meta.size.h });
        expect(size.width).toBeLessThanOrEqual(MAX);
        expect(size.height).toBeLessThanOrEqual(MAX);
        expect(json.meta.scale).toBe(scale);
        const rects = Object.entries(json.frames);
        for (const [name, f] of rects) {
          const { x, y, w, h } = f.frame;
          expect(x >= 2 && y >= 2 && x + w <= size.width && y + h <= size.height, name).toBe(true);
          const src = f.sourceSize.w;
          const own = ownSize(page.key, name);
          if (own) expect(f.sourceSize, name).toEqual({ w: own[0] * Number(scale), h: own[1] * Number(scale) });
          else expect(Object.values(KIND_SIZE).map((s) => (s as number) * Number(scale))).toContain(src);
          const s = f.spriteSourceSize;
          expect(s.x + s.w <= src && s.y + s.h <= f.sourceSize.h && s.w === w && s.h === h, name).toBe(true);
        }
        // Không chồng nhau (kể cả 2px đệm phải đủ: khoảng cách ≥ 2px ⇒ nới 1px vẫn không giao).
        const sorted = rects.map(([, f]) => f.frame).sort((a, b) => a.x - b.x);
        for (let i = 0; i < sorted.length; i++) {
          const a = sorted[i]!;
          for (let j = i + 1; j < sorted.length && sorted[j]!.x < a.x + a.w + 2; j++) {
            const b = sorted[j]!;
            const overlap = a.x < b.x + b.w + 2 && b.x < a.x + a.w + 2 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2;
            expect(overlap).toBe(false);
          }
        }
      });
    }
  }

  it('mọi khung của clip có trong JSON của đúng trang, cả 1× và 2×', () => {
    for (const c of manifest.clips) {
      const page = pages.get(c.atlas);
      expect(page, `${c.key} → atlas ${c.atlas}`).toBeDefined();
      for (const scale of ['1', '2'] as const) {
        const json = readJson(page!.json[scale]);
        for (const fr of c.frames) expect(json.frames[fr], `${c.key}: ${fr} @${scale}×`).toBeDefined();
      }
    }
  });

  it('không trùng tên khung trong cùng atlas gốc (kể cả khi chia trang); đủ khung theo nguồn', () => {
    const groupOf = (a: { atlas: string; group?: string }) => a.group ?? a.atlas; // atlas khai `group` thì chung tên khung với atlas gốc (S99-05)
    for (const g of new Set<string>(inManifest.map(groupOf))) {
      const names: string[] = [];
      for (const p of manifest.atlases.filter((x) => (x.group ?? x.key) === g)) {
        names.push(...Object.keys(readJson(p.json['1']).frames));
      }
      expect(new Set(names).size, g).toBe(names.length);
      expect(names.sort()).toEqual(inManifest.filter((a: { atlas: string; group?: string }) => groupOf(a) === g).flatMap((a: { frames: { name: string }[] }) => a.frames.map((f) => f.name)).sort());
    }
  });

  it('khung 1× không trống, 2× đúng gấp đôi nguồn', () => {
    for (const page of manifest.atlases) {
      const j1 = readJson(page.json['1']);
      const j2 = readJson(page.json['2']);
      const img = decodePng(readFileSync(join(ASSETS, page.png['1'])));
      for (const [name, f] of Object.entries(j1.frames)) {
        expect(j2.frames[name]!.sourceSize.w).toBe(f.sourceSize.w * 2);
        let opaque = 0;
        const { x, y, w, h } = f.frame;
        for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (img.data[(yy * img.width + xx) * 4 + 3] > 0) opaque++;
        expect(opaque, `${page.key}/${name} trống`).toBeGreaterThan(0);
      }
    }
  });
});
