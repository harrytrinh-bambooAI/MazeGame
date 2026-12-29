// June · TC-091-13-4 (tham số vẽ theo tầng có thật được dùng không), 13-9 (tần số nháy / vòng gộp khi tải liên tục), 13-1 phụ (3 Lối).
import { appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from '../../../../tests/e2e/helpers';

const LOG = '/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/logs/x13.log';
const rec = (s: string) => appendFileSync(LOG, s + '\n');
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });

async function play(page: Page, cls: string) {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 12');`);
  await app(page, `await app.play('${id}', 'gen:forest:j326-fx');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
}

test('13-4 · hạt vẽ theo tầng T0→T4: số hạt, tỉ lệ, alpha, màu', async ({ page }) => {
  await play(page, 'mage');
  const rows: string[] = [];
  const res: { tier: number; count: number; scale: number[]; alpha: number[]; tint: number[] }[] = [];
  for (let tier = 0; tier <= 4; tier++) {
    await page.waitForTimeout(1600); // chờ hạt cũ tàn
    const r = await page.evaluate((t) => {
      const m = window.__mca!.maze()! as never as { children: { list: { type: string; getAliveParticleCount(): number; emitters?: unknown; alive?: { scaleX: number; alpha: number; tint: number }[]; getParticles?: () => never[] }[] }; engineFx: { hit(e: unknown, s: unknown, n: number): void } };
      const em = () => m.children.list.filter((o) => o.type === 'ParticleEmitter') as never as { getAliveParticleCount(): number; alive: { scaleX: number; alpha: number; tint: number }[] }[];
      const before = em().map((e) => e.getAliveParticleCount());
      m.engineFx.hit({ uid: 1, damage: 10, x: 400, y: 400 }, { color: 0x3fd0ff, tier: t }, performance.now());
      const after = em();
      const cnt = after.reduce((n, e, i) => n + e.getAliveParticleCount() - (before[i] ?? 0), 0);
      const parts = after.flatMap((e) => (e.alive ?? []).slice(-Math.max(1, cnt)));
      return { count: cnt, scale: parts.map((p) => +p.scaleX.toFixed(2)), alpha: parts.map((p) => +p.alpha.toFixed(2)), tint: parts.map((p) => p.tint) };
    }, tier);
    res.push({ tier, ...r });
    rows.push(`T${tier}: +${r.count} hạt · scale ${[...new Set(r.scale)].join('/')} · alpha ${[...new Set(r.alpha)].join('/')} · tint ${[...new Set(r.tint)].join('/')}`);
  }
  rec('13-4 ' + rows.join(' | '));
  expect(res[4]!.count).toBeGreaterThan(res[0]!.count);
  // kích cỡ / độ sáng theo tầng: mong đợi khác nhau giữa T0 và T4 (nếu chỉ khác số hạt thì ghi lại, không chặn)
  const sz = (r: (typeof res)[number]) => Math.max(0, ...r.scale);
  rec(`13-4 kích cỡ hạt T0=${sz(res[0]!)} T4=${sz(res[4]!)} · khác nhau: ${sz(res[0]!) !== sz(res[4]!)}`);
});

test('13-9 · tải liên tục 3 s: số vòng gộp tạo ra mỗi giây và số khung có vòng', async ({ page }) => {
  await play(page, 'mage');
  const r = await page.evaluate(() => new Promise<{ ringsPerSec: number[]; frames: number; withRing: number }>((res) => {
    const m = window.__mca!.maze()! as never as { children: { list: { type: string }[] }; engineFx: { hit(e: unknown, s: unknown, n: number): void } };
    const seen = new Set<unknown>();
    const per: number[] = [0, 0, 0];
    let frames = 0, withRing = 0;
    const t0 = performance.now();
    const tick = () => {
      const el = performance.now() - t0;
      for (let i = 0; i < 40; i++) m.engineFx.hit({ uid: i % 5, damage: 10, x: 400 + i, y: 400 }, { color: 0x3fd0ff, tier: 4 }, performance.now());
      let any = false;
      for (const o of m.children.list) if (o.type === 'Graphics' && !seen.has(o)) { seen.add(o); per[Math.min(2, Math.floor(el / 1000))]!++; any = true; }
      frames++; if (any) withRing++;
      if (el < 3000) requestAnimationFrame(tick); else res({ ringsPerSec: per, frames, withRing });
    };
    tick();
  }));
  rec(`13-9 tải liên tục 3 s: vòng mới mỗi giây ${r.ringsPerSec.join('/')} · khung ${r.frames} · khung có vòng mới ${r.withRing}`);
  expect(r.frames).toBeGreaterThan(10);
});
