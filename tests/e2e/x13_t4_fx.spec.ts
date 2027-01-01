import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, newGameByKeyboard } from './helpers';

// x13 mở rộng (C9, S97-20) · AC-097G-6-5, 6-6, 6-7, AC-092-17-3: cỗ máy T4 của 6 Lối, đi đúng đường sự kiện `enemyHit eng` của ván (2D) và của renderer 3D.
// `t4Live` chỉ bật trong trang test. X13_OUT=<thư mục> → lưu ảnh T3 / T4 từng Lối.
const OUT = process.env['X13_OUT'];
if (OUT) mkdirSync(OUT, { recursive: true });
test.setTimeout(420_000);
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = (window.__mca ?? window.__mca3d.run()).app; ${code} })()`) as Promise<T>;
const LANES = { guardian: ['khien_day_len', 'giao_xuyen_nay'], mage: ['set_nhay', 'phep_kich_phep'], ranger: ['dau_chong', 'ha_mot_no_nhieu'] } as const;
type Cls = keyof typeof LANES;

/** Cờ thật để bé đạt T3 (thiếu Thử Lòng cấp 40) hoặc T4 của một Lối; chỉ trong bộ nhớ trang. */
const setTier = (page: Page, cls: Cls, lane: string, tier: 3 | 4) => app(page, `
  const f = app.character.flags;
  for (const k of Object.keys(f)) if (k.startsWith('tal:') || k.startsWith('story:TL-')) delete f[k];
  const nodes = app.content.talents.trees.find((t) => t.classId === '${cls}').branches.find((b) => b.laneId === '${lane}').nodes;
  for (const n of nodes) if (!n.auto) f['tal:${cls}:' + n.id] = true;
  for (const m of ${tier === 4 ? '[10, 20, 30, 40]' : '[10, 20, 30]'}) f['story:TL-${cls}-' + m] = true;`);

/** Ghim một quái đứng yên cạnh bé trên hàng ô trống + một vùng báo đòn cùng chỗ. */
const STAGE = `(() => {
  const m = window.__mca.maze(), w = m.world, h = w.hero, T = 64;
  w.godMode = true; w.hasDayNight = false;
  const free = (x, y) => !w.grid.isSolid(x, y);
  const hx = Math.floor(h.pos.x / T), hy = Math.floor(h.pos.y / T);
  let best = null;
  for (let y = 2; y < w.grid.h - 2; y++) for (let x = 2; x < w.grid.w - 6; x++) {
    if (![0, 1, 2, 3, 4].every((d) => free(x + d, y))) continue;
    const s = Math.hypot(x - hx, y - hy);
    if (!best || s < best.s) best = { x, y, s };
  }
  const at = (tx) => ({ x: tx * T + T / 2, y: best.y * T + T / 2 });
  h.pos = at(best.x); h.prev = { ...h.pos };
  const e = w.enemies[0];
  e.pos = at(best.x + 3); e.prev = { ...e.pos }; e.hp = e.maxHp = 1e6; e.freezeUntil = w.time + 1e9;
  for (const o of w.enemies.slice(1)) o.freezeUntil = w.time + 1e9;
  window.__x13 = { uid: e.uid, x: e.pos.x, y: e.pos.y };
})()`;

/** Một đòn cỗ máy qua onSimEvent; trả clip mới + độ sâu; dừng cảnh ở khung bung đủ để chụp. */
const HIT = `(async () => {
  const m = window.__mca.maze(), p = window.__x13;
  const before = new Set(m.children.list);
  m.onSimEvent({ type: 'enemyHit', uid: p.uid, damage: 128, x: p.x, y: p.y, killed: false, eng: true });
  const s = m.children.list.find((o) => o.type === 'Sprite' && !before.has(o) && /\\.kit_/.test(o.anims.currentAnim?.key ?? ''));
  if (!s) return null;
  const an = s.anims.currentAnim, moving = s.anims.isPlaying, n = an.frames.length;
  const r = { key: an.key, repeat: an.repeat, depth: s.depth, wide: 0, moving, drawn: m.engineFx.lastDrawn };
  window.__x13s = s;
  // Ghim ngay khung vòng đã bung đủ (không chờ theo giờ: máy chậm thì clip tự xoá trước khi kịp đọc).
  if (moving) s.anims.pause(an.frames[Math.floor(n * 0.65)]);
  r.frame = s.frame.name;
  r.wide = s.frame.realWidth * s.scaleX;
  await new Promise((q) => setTimeout(q, 90)); // cho hạt bung ra trước khi dừng cảnh
  window.__x13m = m; // maze() trả null khi cảnh đang dừng
  m.scene.pause();
  return r;
})()`;
type Hit = { key: string; repeat: number; depth: number; wide: number; moving: boolean; drawn: number; frame: string };

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`x13 T4 ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true });

    for (const cls of Object.keys(LANES) as Cls[]) {
      test(`AC-097G-6-5 · 2D ${cls}: 2 Lối, T4 có clip của hệ, to hơn T3, dưới quái và vùng báo đòn, tự xoá; giảm chuyển động đứng yên`, async ({ page }) => {
        await newGameByKeyboard(page, 'Bo');
        const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = true; return c.id;`);
        await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); await app.play('${id}', 'gen:forest:x13-${cls}');`);
        await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
        await page.evaluate(STAGE);
        await page.waitForTimeout(1500);
        const hit = async (name: string) => {
          const r = await page.evaluate(HIT) as Hit | null;
          expect(r, `${name}: có clip`).not.toBeNull();
          if (OUT) await page.screenshot({ path: `${OUT}/${name}_${vp.width}.png` });
          await page.evaluate(() => { const w = (window as unknown as { __x13m: { scene: { resume(): void } }; __x13s: { active: boolean; anims: { resume(): void } } }); w.__x13m.scene.resume(); if (w.__x13s.active) w.__x13s.anims.resume(); });
          return r!;
        };
        for (const lane of LANES[cls]) {
          const pre = await app<string>(page, `const l = app.content.engines.lanes.find((x) => x.id === '${lane}'); return app.content.engines.elementStyles[l.element].fxPrefix;`);
          await setTier(page, cls, lane, 3);
          const t3 = await hit(`${lane}_T3`);
          await page.waitForTimeout(900);
          await setTier(page, cls, lane, 4);
          const t4 = await hit(`${lane}_T4`);
          expect(t3.key, lane).toContain(`${pre}40`);
          expect(t4.key, lane).toContain(`${pre}50`);
          expect(t4.repeat, 'T4 phát một lần').toBe(0);
          expect(t4.wide / t3.wide, 'T4 to hơn hẳn').toBeGreaterThanOrEqual(1.5);
          expect(t4.depth, 'dưới vùng báo đòn (20) và quái (100+)').toBeLessThan(20);
          expect(t4.drawn).toBeLessThanOrEqual(60);
          await expect.poll(() => page.evaluate(() => (window as unknown as { __x13s: { active: boolean } }).__x13s.active), { timeout: 8000 }).toBe(false);
          if (cls === 'guardian') expect(t4.key, 'Kim không dùng khiên vàng').toBe('fx_weapons.kit_guardian_kim_50_engine.side');
          await app(page, `app.updateSettings({ reduceMotion: true });`);
          const still = await hit(`${lane}_T4giam`);
          expect(still.moving).toBe(false);
          expect(still.frame).toMatch(/\/05$/);
          expect(still.wide).toBeCloseTo(t4.wide, 0);
          await expect.poll(() => page.evaluate(() => (window as unknown as { __x13s: { active: boolean } }).__x13s.active), { timeout: 8000 }).toBe(false);
          await app(page, `app.updateSettings({ reduceMotion: false });`);
        }
      });
    }

    for (const cls of Object.keys(LANES) as Cls[]) test(`AC-097G-6-5 · 3D ${cls}: 2 Lối T4 có vòng màu hệ + màu phụ, mảnh ≤ 60 một khung, số không chồng; T3 giữ như cũ`, async ({ page }) => {
      await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
      await page.goto('/?r3d=cel');
      await page.getByTestId('register-name').fill('Kem');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 60_000 });
      await page.waitForTimeout(600);
      await app(page, `app.content.talents.live = true; app.content.talents.t4Live = true; app.character.flags = { ...app.character.flags };`);
      for (const lane of LANES[cls]) {
        const run = (tier: 3 | 4, n: number) => app(page, `app.character.classId = '${cls}';`).then(() => setTier(page, cls, lane, tier)).then(() => page.evaluate((k) => {
          const r = window.__mca3d!.run() as unknown as { onEvent(e: unknown): void; engBudget?: { beginFrame(): void }; world: { hero: { pos: { x: number; y: number } } }; fx: { burst(...a: number[]): void; timed: { kind: string; mat: { color: { getHex(): number } } }[]; sparks: unknown[]; nums: { el: HTMLElement }[] } };
          const { x, y } = r.world.hero.pos;
          r.engBudget?.beginFrame();
          let sparks = 0;
          const burst = r.fx.burst;
          r.fx.burst = function (...a: number[]) { sparks += a[3] ?? 12; return burst.apply(this, a); };
          const before = r.fx.timed.length;
          for (let i = 0; i < k; i++) r.onEvent({ type: 'enemyHit', uid: -99, damage: 100 + i, x: x + 128, y, killed: false, eng: true });
          r.fx.burst = burst;
          return { sparks, rings: r.fx.timed.slice(before).map((t) => t.kind) };
        }, n)) as Promise<{ sparks: number; rings: string[] }>;
        expect(await run(3, 1), `${lane} T3`).toEqual({ sparks: 8, rings: [] });
        await page.waitForTimeout(700);
        const t4 = await run(4, 1);
        expect(t4, `${lane} T4`).toEqual({ sparks: 22, rings: ['wave', 'zone'] });
        if (OUT) {
          // Đòn mới rồi tự chạy đồng hồ hiệu ứng tới giữa vòng và ghim lại (máy chậm chụp trễ hơn 0,45 s là vòng đã tắt).
          await page.waitForTimeout(700);
          await run(4, 1);
          await page.evaluate(() => { const f = (window.__mca3d!.run() as unknown as { fx: { update: (...a: unknown[]) => void } }).fx; const u = f.update; f.update = (...a) => { a[1] = 0.2; u.apply(f, a); f.update = () => {}; }; });
          await page.waitForTimeout(500);
          await page.screenshot({ path: `${OUT}/3d_${lane}_T4_${vp.width}.png` });
          await page.evaluate(() => { delete (window.__mca3d!.run() as unknown as { fx: { update?: unknown } }).fx.update; });
        }
        await page.waitForTimeout(700);
        expect((await run(4, 10)).sparks, `${lane} 10 đòn một khung`).toBeLessThanOrEqual(60);
        await page.waitForTimeout(250);
        const over = await page.evaluate(() => {
          const a = [...document.querySelectorAll('.r3d-num')].map((e) => e.getBoundingClientRect());
          let n = 0;
          for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
            const p = a[i]!, q = a[j]!;
            const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
            if (w > 0 && h > 0 && w * h >= 0.5 * Math.min(p.width * p.height, q.width * q.height)) n++;
          }
          return n;
        });
        expect(over, `${lane}: số 3D che nhau ≥ 50 %`).toBe(0);
        await page.waitForTimeout(1200);
      }
    });

    // K-251231-752: đòn cỗ máy lên boss (Giáp) có hình như đòn lên quái; đòn thường lên boss giữ như cũ.
    test('2D boss: bossHit eng vẽ clip T4; bossHit thường không', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = true; return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); await app.play('${id}', 'gen:forest:x13-boss');`);
      await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
      await page.evaluate(STAGE);
      await setTier(page, 'mage', 'set_nhay', 4);
      const clips = (eng: boolean) => page.evaluate((e) => {
        const m = window.__mca!.maze() as unknown as { children: { list: { type: string; anims?: { currentAnim?: { key: string } } }[] }; onSimEvent(ev: unknown): void };
        const p = (window as unknown as { __x13: { x: number; y: number } }).__x13;
        const before = new Set(m.children.list);
        m.onSimEvent({ type: 'bossHit', damage: 128, x: p.x, y: p.y, exposed: false, killed: false, ...(e ? { eng: true } : {}) });
        return m.children.list.filter((o) => !before.has(o) && o.type === 'Sprite' && /\.kit_/.test(o.anims?.currentAnim?.key ?? '')).map((o) => o.anims!.currentAnim!.key);
      }, eng);
      expect(await clips(false)).toEqual([]);
      expect((await clips(true)).join()).toContain('kit_mage_set_50');
    });

    test('3D boss: bossHit eng có vòng màu hệ; bossHit thường giữ như cũ', async ({ page }) => {
      await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
      await page.goto('/?r3d=cel');
      await page.getByTestId('register-name').fill('Kem');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 60_000 });
      await app(page, `app.content.talents.live = true; app.content.talents.t4Live = true; app.character.flags = { ...app.character.flags }; app.character.classId = 'mage';`);
      await setTier(page, 'mage', 'set_nhay', 4);
      const rings = (eng: boolean) => page.evaluate((e) => {
        const r = window.__mca3d!.run() as unknown as { onEvent(ev: unknown): void; engBudget: { beginFrame(): void }; world: { hero: { pos: { x: number; y: number } } }; fx: { timed: { kind: string }[] } };
        const { x, y } = r.world.hero.pos;
        r.engBudget.beginFrame();
        const before = r.fx.timed.length;
        r.onEvent({ type: 'bossHit', damage: 128, x: x + 128, y, exposed: false, killed: false, ...(e ? { eng: true } : {}) });
        return r.fx.timed.slice(before).map((t) => t.kind);
      }, eng);
      expect(await rings(false)).toEqual([]);
      expect(await rings(true)).toEqual(['wave', 'zone']);
    });
  });
}
