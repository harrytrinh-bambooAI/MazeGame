// Lô 8 (Docs/qa/AUTOMATION-PLAN.md): công cụ phát hành — release-check, release-notes, bump-version, workflow Release.
// Script dùng đường dẫn theo vị trí file (ROOT = thư mục cha của tools/), nên chép script vào thư mục tạm có repo giả
// để kiểm mà không đụng repo thật và không build. Không gọi mạng; phần GitHub Release thật là Thủ công khi đẩy tag.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmps: string[] = [];
afterEach(() => tmps.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

/** Repo giả: chép các script cần vào <tmp>/tools và ghi các file khác theo `files`. */
function fakeRepo(scripts: string[], files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'mca-rel-'));
  tmps.push(dir);
  mkdirSync(join(dir, 'tools'));
  for (const s of scripts) copyFileSync(join(ROOT, 'tools', s), join(dir, 'tools', s));
  for (const [p, txt] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), txt);
  }
  return dir;
}
const node = (cwd: string, args: string[]) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', timeout: 20_000 });

const MARKER = 'MARKER_TEST_123';
/** dist/ đủ file theo release-check; `patch` ghi đè/thêm file để tạo lỗi. */
function distRepo(patch: Record<string, string> = {}, drop: string[] = []) {
  const dist: Record<string, string> = {
    'dist/index.html': '<!doctype html><title>x</title>',
    'dist/sw.js': 'const V="0.3.0";',
    'dist/manifest.webmanifest': JSON.stringify({ icons: [{ src: 'icons/icon-192.png' }] }),
    'dist/icons/icon-192.png': 'png',
    'dist/icons/icon-512.png': 'png',
    'dist/icons/icon-maskable-512.png': 'png',
    'dist/_headers': '/*\n',
    'dist/assets/app.js': 'console.log(1)',
  };
  for (const d of drop) delete dist[d];
  return fakeRepo(['release-check.mjs'], { 'src/app/debugActions.ts': `export const DEBUG_MARKER = '${MARKER}';\n`, ...dist, ...patch });
}

describe('TC-REL-03-1 · checklist phát hành chạy bằng lệnh', () => {
  it('TC-REL-03-1 · package.json có lệnh release:check gọi tools/release-check.mjs', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts['release:check']).toBe('node tools/release-check.mjs');
    expect(pkg.scripts.release).toContain('release-check.mjs');
  });

  it('TC-REL-03-1 · đủ mục kiểm theo thứ tự: typecheck → boundaries → vitest → build (in "$ <lệnh>" từng mục)', () => {
    const src = readFileSync(join(ROOT, 'tools/release-check.mjs'), 'utf8');
    const order = ['npm run typecheck', 'npm run boundaries', 'npx vitest run', 'npx vite build'].map((s) => src.indexOf(s));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(src).toContain('console.log(`\\n$ ${cmd}`)');
  });

  it('TC-REL-03-1 · dist/ đủ → in "release:check OK" và thoát 0', () => {
    const r = node(distRepo(), ['tools/release-check.mjs', '--dist-only']);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain('Dung lượng dist');
    expect(r.stdout).toContain('release:check OK');
  });

  it.each([
    ['thiếu icon', {}, ['dist/icons/icon-192.png'], 'Thiếu dist/icons/icon-192.png'],
    ['sw.js chưa điền phiên bản', { 'dist/sw.js': 'const V="__VERSION__";' }, [], 'sw.js chưa được điền'],
    ['URL ngoài (CDN)', { 'dist/assets/app.js': 'fetch("https://fonts.googleapis.com/x")' }, [], 'URL ngoài'],
    ['mã DEBUG lọt vào bản phát hành', { 'dist/assets/app.js': `const m="${MARKER}"` }, [], 'Mã DEBUG'],
    ['manifest trỏ icon không có', { 'dist/manifest.webmanifest': JSON.stringify({ icons: [{ src: 'icons/none.png' }] }) }, [], 'Manifest trỏ tới icon không có'],
  ] as const)('TC-REL-03-1 · %s → THẤT BẠI, thoát khác 0', (_n, patch, drop, msg) => {
    const r = node(distRepo(patch, [...drop]), ['tools/release-check.mjs', '--dist-only']);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('release:check THẤT BẠI');
    expect(r.stderr).toContain(msg);
  });

  it('TC-REL-03-1 · không có dist/ → thoát khác 0', () => {
    const dir = fakeRepo(['release-check.mjs'], { 'src/app/debugActions.ts': `export const DEBUG_MARKER = '${MARKER}';\n` });
    const r = node(dir, ['tools/release-check.mjs', '--dist-only']);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('Không có dist/');
  });
});

const CHANGELOG = ['# Nhật ký', '', '## [Chưa phát hành]', '- món mới', '', '## [1.2.0] · 2026-12-01', '- tính năng A', '- sửa B', '', '## [1.1.0] · 2026-11-01', '', '## [1.0.0] · 2026-10-01', '- đầu tiên', ''].join('\n');

describe('TC-REL-04-1 · tag vX.Y.Z → GitHub Release lấy ghi chú từ CHANGELOG', () => {
  const notes = (arg?: string, log = CHANGELOG) => node(fakeRepo(['release-notes.mjs'], { 'CHANGELOG.md': log }), ['tools/release-notes.mjs', ...(arg ? [arg] : [])]);

  it.each(['v1.2.0', '1.2.0'])('TC-REL-04-1 · release-notes %s → đúng nội dung mục [1.2.0], không lẫn mục khác', (tag) => {
    const r = notes(tag);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.trim()).toBe('- tính năng A\n- sửa B');
  });

  it('TC-REL-04-1 · bỏ trống phiên bản → mục [Chưa phát hành]', () => {
    expect(notes().stdout.trim()).toBe('- món mới');
  });

  it('TC-REL-04-1 · không có mục / mục trống → thoát 1 (CI dừng, không tạo release trống)', () => {
    expect(notes('v9.9.9').status).toBe(1);
    expect(notes('v1.1.0').status).toBe(1);
    expect(notes('v1.2').status).toBe(1); // không khớp nhầm tiền tố của 1.2.0
  });

  it('TC-REL-04-1 · CHANGELOG thật có mục cho phiên bản hiện tại trong package.json', () => {
    const v = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version as string;
    const r = node(ROOT, ['tools/release-notes.mjs', `v${v}`]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.trim().length).toBeGreaterThan(0);
  });

  it.each([
    ['patch', '1.2.4'],
    ['minor', '1.3.0'],
    ['major', '2.0.0'],
  ])('TC-REL-04-1 · bump-version %s: 1.2.3 → %s (package.json + lock)', (kind, next) => {
    const dir = fakeRepo(['bump-version.mjs'], {
      'package.json': JSON.stringify({ name: 'x', version: '1.2.3' }),
      'package-lock.json': JSON.stringify({ name: 'x', version: '1.2.3', packages: { '': { version: '1.2.3' } } }),
    });
    const r = node(dir, ['tools/bump-version.mjs', kind]);
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version).toBe(next);
    const lock = JSON.parse(readFileSync(join(dir, 'package-lock.json'), 'utf8'));
    expect([lock.version, lock.packages[''].version]).toEqual([next, next]);
  });

  it('TC-REL-04-1 · bump-version từ chối loại lạ', () => {
    const dir = fakeRepo(['bump-version.mjs'], { 'package.json': '{"version":"1.0.0"}', 'package-lock.json': '{"version":"1.0.0"}' });
    expect(node(dir, ['tools/bump-version.mjs', 'huge']).status).not.toBe(0);
  });

  it('TC-REL-04-1 · workflow Release chạy khi đẩy tag v*, kiểm version khớp tag, ghi chú từ release-notes', () => {
    const yml = readFileSync(join(ROOT, '.github/workflows/release.yml'), 'utf8');
    expect(yml).toMatch(/push:\s*\n\s*tags:\s*\['v\*'\]/);
    expect(yml).toContain(`PKG="v$(node -p "require('./package.json').version")"`);
    expect(yml).toContain('node tools/release-notes.mjs "$TAG" > notes.md');
    expect(yml).toContain('gh release create "$TAG" --title "$TAG" --notes-file notes.md --verify-tag');
  });
});
