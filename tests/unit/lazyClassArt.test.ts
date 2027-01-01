/// <reference types="node" />
// K-260101-117: hình đổi nghề (Bệ + bù nhìn, chân dung cặp) tải khi cần, bé không đổi nghề không phải tải.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { preloadAtlases } from '@/assets/pairs';
import type { AssetManifest } from '@/assets/types';

const ROOT = join(process.cwd(), 'public/assets');
const json = <T>(rel: string) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const manifest = json<AssetManifest>('manifest.json');
const sheet = json<AssetManifest>('atlases/hero_pairs.json');
const groups = (m: AssetManifest) => new Set(m.atlases.map((a) => a.group ?? a.key));
const frames = (m: AssetManifest, group: string) => m.atlases.filter((a) => (a.group ?? a.key) === group).flatMap((a) => Object.keys(json<{ frames: object }>(a.json['2']).frames));

/** Phần tải trước ở v0.9.6, @2x: PNG nguyên cỡ + JSON đã nén, KB. */
const V096_KB = 82781.9;
/** K-260101-168. Nới số này chỉ khi chủ dự án đồng ý cho MỌI bé tải thêm. */
const ALLOW_KB = 3 * 1024;

describe('K-260101-117 · hình đổi nghề không nằm trong phần tải trước', () => {
  it('Bệ, bù nhìn và chân dung cặp ở sổ riêng, không ở manifest.json', () => {
    for (const g of ['props_class', 'icons_portraits_pairs']) {
      expect(groups(manifest).has(g), g).toBe(false);
      expect(groups(sheet).has(g), g).toBe(true);
    }
    expect(frames(manifest, 'icons_portraits').filter((f) => /_(bo|sua|kem)$/.test(f))).toEqual([]);
    expect(frames(sheet, 'icons_portraits_pairs').filter((f) => /_(bo|sua|kem)$/.test(f))).toHaveLength(30);
  });

  it(`bé nghề cũ: phần tải trước @2x không quá v0.9.6 cộng ${ALLOW_KB} KB`, () => {
    const gz = (rel: string) => gzipSync(readFileSync(join(ROOT, rel)), { level: 9 }).length;
    const bytes = preloadAtlases(manifest.atlases, ['guardian_m', 'ranger_f', 'mage_m_bo']).reduce((sum, a) => sum + statSync(join(ROOT, a.png['2'])).size + gz(a.json['2']), gz('manifest.json'));
    expect(bytes / 1024).toBeLessThanOrEqual(V096_KB + ALLOW_KB);
  });
});
