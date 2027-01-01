/// <reference types="node" />
// K-260101-117: hình đổi nghề (Bệ + bù nhìn, chân dung cặp) tải khi cần, bé không đổi nghề không phải tải.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import type { AssetManifest } from '@/assets/types';

const ROOT = join(process.cwd(), 'public/assets');
const json = <T>(rel: string) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const manifest = json<AssetManifest>('manifest.json');
const sheet = json<AssetManifest>('atlases/hero_pairs.json');
const groups = (m: AssetManifest) => new Set(m.atlases.map((a) => a.group ?? a.key));
const frames = (m: AssetManifest, group: string) => m.atlases.filter((a) => (a.group ?? a.key) === group).flatMap((a) => Object.keys(json<{ frames: object }>(a.json['2']).frames));

/** Phần offline.ts tải trước (manifest.json) ở v0.9.9, @2x: PNG nguyên cỡ + JSON đã nén, KB. */
const V099_KB = 111355.5;
/** Nới số này chỉ khi chủ dự án đồng ý cho MỌI bé tải thêm. */
const ALLOW_KB = 30;

describe('K-260101-117 · hình đổi nghề không nằm trong phần tải trước', () => {
  it('Bệ, bù nhìn và chân dung cặp ở sổ riêng, không ở manifest.json', () => {
    for (const g of ['props_class', 'icons_portraits_pairs']) {
      expect(groups(manifest).has(g), g).toBe(false);
      expect(groups(sheet).has(g), g).toBe(true);
    }
    expect(frames(manifest, 'icons_portraits').filter((f) => /_(bo|sua|kem)$/.test(f))).toEqual([]);
    expect(frames(sheet, 'icons_portraits_pairs').filter((f) => /_(bo|sua|kem)$/.test(f))).toHaveLength(30);
  });

  it(`phần tải trước @2x không quá v0.9.9 cộng ${ALLOW_KB} KB`, () => {
    const gz = (rel: string) => gzipSync(readFileSync(join(ROOT, rel)), { level: 9 }).length;
    const bytes = manifest.atlases.reduce((sum, a) => sum + statSync(join(ROOT, a.png['2'])).size + gz(a.json['2']), gz('manifest.json'));
    expect(bytes / 1024).toBeLessThanOrEqual(V099_KB + ALLOW_KB);
  });
});
