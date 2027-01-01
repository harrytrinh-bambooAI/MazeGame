/// <reference types="node" />
// HP-1 (TECH-100-PAIR-LOAD mục 2, 3.1): hình cặp ra WebP không mất nét và sổ riêng ngoài manifest.json.
// Dùng `hero_stills` (một khung) cho nhanh; cả tờ cặp thì đường đi y hệt.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error — module JS thuần của pipeline
import { build } from './build.mjs';
// @ts-expect-error — module JS thuần của pipeline
import { decodePng } from './lib/png.mjs';

const hasCwebp = ['cwebp', 'dwebp'].every((c) => { try { execFileSync(c, ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } });
const roots: string[] = [];
/** Gốc dựng tạm: art/ thật (liên kết), manifest.json thật, thư mục atlas trống. */
function tmpRoot() {
  const root = mkdtempSync(join(tmpdir(), 'mca-pair-'));
  roots.push(root);
  symlinkSync(join(process.cwd(), 'art'), join(root, 'art'));
  mkdirSync(join(root, 'public/assets'), { recursive: true });
  copyFileSync(join(process.cwd(), 'public/assets/manifest.json'), join(root, 'public/assets/manifest.json'));
  return root;
}
afterAll(() => roots.forEach((r) => rmSync(r, { recursive: true, force: true })));
const run = (root: string, opts: object) => build({ root, preview: false, log: () => {}, ...opts });
const read = (root: string, rel: string) => readFileSync(join(root, 'public/assets', rel));
const json = (root: string, rel: string) => JSON.parse(read(root, rel).toString('utf8'));
/** Điểm ảnh RGBA của một tệp WebP (dwebp -pam). */
function webpPixels(file: string): Buffer {
  const pam = execFileSync('dwebp', ['-quiet', '-pam', '-o', '-', '--', file], { maxBuffer: 64 << 20 });
  return pam.subarray(pam.indexOf('ENDHDR\n') + 7);
}

describe('xuất hình cặp', () => {
  it.skipIf(!hasCwebp)('ra WebP giống từng điểm ảnh, ghi sổ riêng, manifest.json không đổi một byte, giữ dòng cũ của sổ', () => {
    const root = tmpRoot();
    const before = read(root, 'manifest.json');
    const kept = { key: 'guardian_f_bo', group: 'guardian_f_bo', png: {}, json: {} };
    mkdirSync(join(root, 'public/assets/atlases'));
    writeFileSync(join(root, 'public/assets/atlases/hero_pairs.json'), JSON.stringify({ atlases: [kept], clips: [], bundles: { hero_pairs: ['guardian_f_bo'] } }));

    const res = run(root, { only: ['hero_stills'], keepPng: true });
    expect(res.errors).toBeUndefined();
    expect(read(root, 'manifest.json').equals(before)).toBe(true);

    const reg = json(root, 'atlases/hero_pairs.json');
    expect(reg.atlases.map((a: { key: string }) => a.key)).toEqual(['guardian_f_bo', 'hero_stills']);
    expect(reg.bundles).toEqual({ hero_pairs: ['guardian_f_bo'], hero_stills: ['hero_stills'] });
    const entry = reg.atlases[1];
    for (const s of ['1', '2']) {
      expect(entry.png[s]).toMatch(/\.webp$/);
      expect(json(root, entry.json[s]).meta.image).toBe(entry.png[s].replace('atlases/', ''));
      const png = decodePng(read(root, entry.png[s].replace('.webp', '.png')));
      expect(webpPixels(join(root, 'public/assets', entry.png[s])).equals(png.data)).toBe(true);
    }
  });

  it.skipIf(!hasCwebp)('không giữ lại PNG của hình cặp', () => {
    const root = tmpRoot();
    run(root, { only: ['hero_stills'] });
    expect(readdirSync(join(root, 'public/assets/atlases')).sort()).toEqual(['hero_pairs.json', 'hero_stills.json', 'hero_stills.webp', 'hero_stills@2x.json', 'hero_stills@2x.webp']);
  });

  it('máy thiếu cwebp: dừng, báo lệnh cài, không ghi gì', () => {
    const root = tmpRoot();
    const res = run(root, { only: ['hero_stills'], cwebp: 'cwebp-khong-co' });
    expect(res.ok).toBe(false);
    expect(res.errors.join('\n')).toContain('brew install webp');
    expect(existsSync(join(root, 'public/assets/atlases'))).toBe(false);
  });

  it('atlas thường không cần cwebp và vẫn ra PNG', () => {
    const root = tmpRoot();
    expect(run(root, { only: ['icons_portraits'], cwebp: 'cwebp-khong-co' }).ok).toBe(true);
    expect(existsSync(join(root, 'public/assets/atlases/icons_portraits.png'))).toBe(true);
    expect(existsSync(join(root, 'public/assets/atlases/hero_pairs.json'))).toBe(false);
  });
});
