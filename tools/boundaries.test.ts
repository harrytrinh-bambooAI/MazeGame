// Lô 8 · TC-M4X-36-2: gói vùng mới chỉ thêm module cơ chế + dữ liệu, 0 thay đổi sim lõi; check-boundaries sạch.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmps: string[] = [];
afterEach(() => tmps.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));
const run = (cwd: string) => spawnSync(process.execPath, ['tools/check-boundaries.mjs'], { cwd, encoding: 'utf8', timeout: 30_000 });

/** Repo giả chỉ có các file src cho trước + bản chép check-boundaries.mjs. */
function fakeSrc(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'mca-bnd-'));
  tmps.push(dir);
  mkdirSync(join(dir, 'tools'));
  copyFileSync(join(ROOT, 'tools/check-boundaries.mjs'), join(dir, 'tools/check-boundaries.mjs'));
  for (const [p, txt] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), txt);
  }
  return dir;
}

describe('TC-M4X-36-2 · gói vùng = module cơ chế + dữ liệu, sim lõi không đổi', () => {
  it('TC-M4X-36-2 · node tools/check-boundaries.mjs trên repo thật: sạch (thoát 0)', () => {
    const r = run(ROOT);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain('boundaries: OK');
  });

  it('TC-M4X-36-2 · công cụ bắt được vi phạm: sim import ui / dùng phaser → thoát 1', () => {
    const r = run(
      fakeSrc({
        'src/sim/mechanisms/newRegion.ts': "import { x } from '@/ui/screens';\nimport Phaser from 'phaser';\nexport const y = x ?? Phaser;\n",
        'src/ui/screens.tsx': 'export const x = 1;\n',
      }),
    );
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('lớp "sim" không được import "ui"');
    expect(r.stderr).toContain('lớp "sim" không được dùng "phaser"');
  });

  it('TC-M4X-36-2 · module cơ chế mới chỉ dùng core/content/domain → sạch', () => {
    const r = run(fakeSrc({ 'src/sim/mechanisms/newRegion.ts': "import { a } from '@/core/x';\nimport { b } from '../../content/y';\nexport const z = [a, b];\n" }));
    expect(r.status, r.stderr).toBe(0);
  });

  it('TC-M4X-36-2 · sim lõi (world/level/resolveLevel) không nhắc tên vùng cụ thể; cơ chế vùng nằm trong src/sim/mechanisms', () => {
    const regions = ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
    for (const f of ['world.ts', 'level.ts', 'resolveLevel.ts']) {
      const txt = readFileSync(join(ROOT, 'src/sim', f), 'utf8');
      for (const r of regions) expect(txt.includes(r), `${f} nhắc ${r}`).toBe(false);
    }
  });

  it('TC-M4X-36-2 · thêm cơ chế = thêm 1 file + 1 dòng import trong mechanisms/index.ts (mọi file cơ chế đều được đăng ký)', () => {
    const dir = join(ROOT, 'src/sim/mechanisms');
    const index = readFileSync(join(dir, 'index.ts'), 'utf8');
    const mods = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'index.ts' && f !== 'registry.ts');
    expect(mods.length).toBeGreaterThan(0);
    for (const m of mods) expect(index, m).toContain(`import './${m.replace(/\.ts$/, '')}';`);
  });
});
