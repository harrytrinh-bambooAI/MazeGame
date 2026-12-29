import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251229-322 · lấp AC còn thiếu của US-091: 10-4 (HUD nhắc Thử Luyện), 13-1 (đếm hạt ≤ 60), 13-6 (giảm chuyển động cho vòng nổ), 1-5 (Pháp sư / Xạ thủ).
// Cờ = `app.content.talents.live` (B-314).
type R = { x: number; y: number; w: number; h: number };
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function play(page: Page, cls: string, level: number, live = true) {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = ${live}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}');`);
  await app(page, `await app.play('${id}', 'gen:forest:b322-${cls}');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
}

/** 40 đòn cỗ máy tầng 4 trong MỘT khung → số hạt còn sống mới thêm + vòng gộp. */
const BURST = `(() => {
  const m = window.__mca.maze();
  const emitters = () => m.children.list.filter((o) => o.type === 'ParticleEmitter');
  const alive = () => emitters().reduce((n, e) => n + e.getAliveParticleCount(), 0);
  const graphics = new Set(m.children.list.filter((o) => o.type === 'Graphics'));
  const before = alive();
  for (let i = 0; i < 40; i++) m.engineFx.hit({ uid: i % 5, damage: 10, x: 400 + i, y: 400 }, { color: 0x3fd0ff, tier: 4 }, performance.now());
  const drawn = m.engineFx.lastDrawn, overflow = m.engineFx.lastOverflow;
  window.__b322 = { graphics };
  return { added: alive() - before, drawn, overflow };
})()`;

/** Lấy mẫu kích cỡ lớn nhất của các Graphics MỚI (vòng gộp) trong 500 ms. */
const RING = `new Promise((res) => {
  const m = window.__mca.maze();
  const base = window.__b322.graphics;
  let max = 0, seen = 0;
  const t0 = performance.now();
  const tick = () => {
    for (const o of m.children.list) if (o.type === 'Graphics' && !base.has(o)) { seen++; max = Math.max(max, Math.abs(o.scaleX)); }
    if (performance.now() - t0 < 500) requestAnimationFrame(tick); else res({ max, seen });
  };
  tick();
})`;

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`US-091 lấp AC ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });

    test('AC-091-13-1 · 40 đòn tầng 4 một khung: hạt mới còn sống ≤ 60, phần vượt gộp thành vòng', async ({ page }) => {
      await play(page, 'mage', 12);
      const r = await page.evaluate(BURST) as { added: number; drawn: number; overflow: number };
      expect(r.drawn).toBeLessThanOrEqual(60);
      expect(r.added).toBeLessThanOrEqual(60);
      expect(r.added).toBeGreaterThan(0);
      expect(r.overflow).toBeGreaterThan(0);
      const ring = await page.evaluate(RING) as { max: number; seen: number };
      expect(ring.seen, 'có vòng gộp').toBeGreaterThan(0);
    });

    test('AC-091-13-6 · giảm chuyển động: vòng gộp giữ kích cỡ (không nở), số hạt vẫn ≤ 60; bình thường thì nở', async ({ page }) => {
      await play(page, 'mage', 12);
      const normal = await page.evaluate(BURST).then(() => page.evaluate(RING)) as { max: number; seen: number };
      expect(normal.max).toBeGreaterThan(1.05);
      await app(page, `app.updateSettings({ reduceMotion: true });`);
      await page.waitForTimeout(700);
      const r = await page.evaluate(BURST) as { added: number; drawn: number };
      expect(r.added).toBeLessThanOrEqual(60);
      const reduced = await page.evaluate(RING) as { max: number; seen: number };
      expect(reduced.seen).toBeGreaterThan(0);
      expect(reduced.max).toBeLessThanOrEqual(1.001);
    });

    test('x13 · BUG-J2 / PD-524: hạt mới sinh T0→T3 có scale và alpha tăng dần theo tầng (kể cả giảm chuyển động)', async ({ page }) => {
      await play(page, 'mage', 12);
      const PROBE = `(async (t) => {
        await new Promise((r) => setTimeout(r, 1600));
        const m = window.__mca.maze();
        const em = () => m.children.list.filter((o) => o.type === 'ParticleEmitter');
        const before = em().map((e) => e.getAliveParticleCount());
        m.engineFx.hit({ uid: 1, damage: 10, x: 400, y: 400 }, { color: 0x3fd0ff, tier: t }, performance.now());
        const cnt = em().reduce((n, e, i) => n + e.getAliveParticleCount() - (before[i] ?? 0), 0);
        const parts = em().flatMap((e, i) => e.alive.slice(e.getAliveParticleCount() - (before[i] ?? 0) > 0 ? -(e.getAliveParticleCount() - (before[i] ?? 0)) : e.alive.length));
        return { cnt, scale: Math.max(...parts.map((p) => p.scaleX)), alpha: Math.max(...parts.map((p) => p.alpha)) };
      })`;
      for (const reduce of [false, true]) {
        await app(page, `app.updateSettings({ reduceMotion: ${reduce} });`);
        const rows: { cnt: number; scale: number; alpha: number }[] = [];
        for (let t = 0; t <= 3; t++) rows.push(await page.evaluate(`${PROBE}(${t})`) as { cnt: number; scale: number; alpha: number });
        for (let t = 1; t <= 3; t++) {
          expect(rows[t]!.scale, `scale T${t} > T${t - 1} (reduce=${reduce})`).toBeGreaterThan(rows[t - 1]!.scale);
          expect(rows[t]!.alpha, `alpha T${t} > T${t - 1} (reduce=${reduce})`).toBeGreaterThan(rows[t - 1]!.alpha);
          expect(rows[t]!.cnt).toBeGreaterThan(rows[t - 1]!.cnt);
        }
      }
    });

    for (const cls of ['mage', 'ranger']) {
      test(`AC-091-1-5 · cờ bật, bé ${cls} chưa tiêu điểm: ván chạy, có cỗ máy T0, không lỗi console`, async ({ page }) => {
        const errs: string[] = [];
        page.on('pageerror', (e) => errs.push(String(e)));
        await play(page, cls, 12);
        expect(await page.evaluate(() => window.__mca!.maze()!.world.engines !== null)).toBe(true);
        await page.waitForTimeout(1500);
        expect(errs).toEqual([]);
      });
    }

    test('BUG-H-091-R3-01 · vòng Khiên Bùng (clip riêng kit_guardian_kim_50) lấy màu hệ Kim cyan #2de2ff', async ({ page }) => {
      await play(page, 'guardian', 12);
      const read = () => page.evaluate(`(async () => {
        const m = window.__mca.maze(); const h = m.world.hero;
        h.starShieldFx = 'kit_guardian_kim_50'; h.starShieldUntil = performance.now() + 60000; h.mana = h.maxMana;
        await new Promise((r) => setTimeout(r, 400));
        const s = m.heroView.shieldFx;
        return { key: m.heroView.shieldKey, on: !!s && s.visible, fill: !!s && s.tintFill, tint: s && s.isTinted ? s.tintTopLeft : null };
      })()`) as Promise<{ key: string; on: boolean; fill: boolean; tint: number | null }>;
      const on = await read();
      expect(on.key).toBe('fx_skills.kit_guardian_kim_50.side');
      expect(on.on).toBe(true);
      expect(on.fill).toBe(true);
      expect(on.tint).toBe(0x2de2ff);
      await page.screenshot({ path: `${process.env['M340_OUT'] ?? '/tmp'}/khien-bung-${vp.width}x${vp.height}.png` });
    });

    test('AC-091-10-4 · đủ cấp chưa xong Thử Gan: HUD nhắc 📜; xong thì hết; cờ tắt thì không nhắc', async ({ page }) => {
      await play(page, 'guardian', 10);
      const hud = () => page.evaluate(() => {
        const h = window.__mca!.hud() as unknown as { objective: { text: string }; objOpen: boolean; panelRects(): { id: string; r: R }[] };
        h.objOpen = true;
        return { text: h.objective.text, rect: h.panelRects().find((p) => p.id === 'objective')!.r };
      });
      await expect.poll(async () => (await hud()).text).toContain('📜');
      const on = await hud();
      expect(on.text).toMatch(/📜 .*Thử Gan/);
      expect(on.rect.y + on.rect.h).toBeLessThanOrEqual(vp.height);
      expect(on.rect.x + on.rect.w).toBeLessThanOrEqual(vp.width);
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
      await app(page, `await app.runCheat('flag story:TL-guardian-10');`);
      await expect.poll(async () => (await hud()).text).not.toContain('📜');
      await app(page, `await app.runCheat('level 40'); app.content.talents.live = false;`);
      await page.waitForTimeout(500);
      expect((await hud()).text).not.toContain('📜');
    });
  });
}
