// K-260101-136 (TECH-101 T7, AC-101-3-1..5): HUD trong ván đội 4–6. Một trang chủ phòng + bé giả (chỉ giữ chỗ qua relay cục bộ) để nhẹ máy.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5533/lan PW_PORT=5376 npx playwright test --project=chromium --workers=1 tests/e2e/party_hud_101
// Ảnh: đặt SHOTS=… ; PIXEL=1 chỉ chạy bộ ảnh đội 2–3 để so trước / sau.
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const URL_ = process.env['VITE_RELAY_URL'] ?? '';
const PIXEL = !!process.env['PIXEL'];
const SHOTS = process.env['SHOTS'] ?? 'test-results/hud101';
mkdirSync(SHOTS, { recursive: true });
test.skip(!URL_, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5533/lan');
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, trace: 'off', video: 'off' });
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: 5533, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 }); });
test.afterAll(async () => { await relay.close(); });

/* eslint-disable @typescript-eslint/no-explicit-any */
const NAMES = ['Bo', 'Sữa', 'Kem', 'Mít Ướt', 'Dâu Tây', 'Chuối Tiêu'];

async function match(page: Page, n: number, level: string) {
  await skipTutorials(page);
  await page.goto('/?res=1&party=6');
  await page.getByTestId('register-name').fill(NAMES[0]!);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate(
    async ({ url, n, names, level }) => {
      const mod = '/src/net/session.ts';
      const { LanSession } = await import(/* @vite-ignore */ mod);
      const w = window as any;
      const app = w.__mca.app;
      const until = async (f: () => unknown) => { for (let i = 0; i < 900 && !f(); i++) await new Promise((r) => setTimeout(r, 100)); if (!f()) throw new Error(`hết giờ: ${f}`); };
      const make = (k: number, storage: unknown) => new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket, hero: { cls: ['guardian', 'ranger', 'mage'][k % 3], g: k % 2 ? 'f' : 'm', lv: 1, n: names[k] }, storage, cap: 6, party6: true });
      const host = make(0, localStorage);
      host.create();
      await until(() => host.room.phase === 'lobby' && host.room.code);
      app.lobbySess = host;
      app.newMazeId = () => level;
      app.storyLevelId = () => level;
      app.store.set({ partyAutoOpen: true, screen: 'journeys' });
      await until(() => host.summary);
      w.__host = host;
      w.__join = async (k: number) => {
        const mem = new Map<string, string>();
        const bot = make(k, { getItem: (key: string) => mem.get(key) ?? null, setItem: (key: string, v: string) => void mem.set(key, v), removeItem: (key: string) => void mem.delete(key) });
        bot.join(host.room.code);
        await until(() => bot.room.phase !== 'idle' && bot.room.me >= 0);
        bot.setHero(bot.hero, host.summary);
        return bot;
      };
      w.__bots = [null];
      for (let k = 1; k < n; k++) w.__bots.push(await w.__join(k));
      await until(() => host.room.members.filter((m: any) => m.hero && m.sum && !m.away).length === n);
    },
    { url: URL_, n, names: NAMES, level },
  );
  await page.getByTestId('lobby-start').tap();
  await page.waitForFunction((k) => window.__mca?.party()?.heroes.length === k && !!window.__mca?.hud(), n, { timeout: 120_000 });
  await page.evaluate(() => { (window as any).__mca.maze().world.godMode = true; });
  await page.waitForTimeout(2500);
}

/** Đặt các bé quanh mình theo độ lệch CSS px. */
const stand = (page: Page, offs: [number, number][]) =>
  page.evaluate((offs) => {
    const m = (window as any).__mca.maze();
    const c = m.cameras.main.width / m.scale.displaySize.width / m.cameras.main.zoom;
    const me = m.world.hero.pos;
    m.world.heroes.forEach((h: any, i: number) => {
      if (!i) return;
      h.pos = { x: me.x + offs[i - 1]![0] * c, y: me.y + offs[i - 1]![1] * c };
      h.prev = { ...h.pos };
    });
  }, offs);
const SPREAD: [number, number][] = [[-150, -40], [150, -30], [-140, 80], [140, 85], [0, 100]];
const CLUMP: [number, number][] = [[14, 3], [-14, 5], [26, -4], [-26, -2], [4, 9]];
const R = (a: any, b: any) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;

/** Ảnh + kiểm khung: 0 cặp thẻ chồng, ô HUD không đè nút và mảng khác. */
async function shot(page: Page, name: string, six: number) {
  await page.waitForTimeout(900);
  const d = await page.evaluate(() => {
    const w = window as any;
    const h = w.__mca.hud();
    return { panels: h.panelRects(), buttons: h.touchUi.buttonRects(), overlaps: w.__mca.maze().marks.big?.overlaps ?? 0, boxes: w.__mca.maze().marks.big?.boxes.length ?? 0, scroll: document.documentElement.scrollHeight <= innerHeight + 1 };
  });
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
  const t = d.panels.filter((p: any) => p.id.startsWith('team6-'));
  const bad: string[] = [];
  for (const o of t) {
    for (const b of d.buttons) if (R(o.r, b.r)) bad.push(`${o.id} đè nút ${b.id}`);
    for (const q of d.panels) if (!q.id.startsWith('team6-') && R(o.r, q.r)) bad.push(`${o.id} đè ${q.id}`);
    if (o.r.w < 43.9 || o.r.h < 43.9) bad.push(`${o.id} < 44`);
  }
  expect.soft(bad, name).toEqual([]);
  expect.soft(t.length, `${name}: số ô`).toBe(six);
  expect.soft(d.overlaps, `${name}: cặp thẻ chồng`).toBe(0);
  expect.soft(d.scroll, `${name}: không cuộn`).toBe(true);
}
async function layout(page: Page, v: { w: number; h: number }, lefty: boolean) {
  await page.setViewportSize({ width: v.w, height: v.h });
  await page.evaluate((lefty) => (window as any).__mca.app.updateSettings({ touchLefty: lefty, touchControls: 'on' }), lefty);
  await page.waitForTimeout(2000);
}
const VIEWS = [{ w: 667, h: 375 }, { w: 932, h: 430 }];

test.describe('đội 4–6', () => {
  test.skip(PIXEL);

  test('6 bé: hai khổ, hai tay, đứng rời và đứng sát; rồi ngã, mất mạng, sắp hết máu, đang chờ; về 5, 4, 3', async ({ page }) => {
    test.setTimeout(900_000);
    await match(page, 6, 'gen:forest:hud101');
    for (const v of VIEWS)
      for (const lefty of [false, true]) {
        await layout(page, v, lefty);
        const tag = `${v.w}${lefty ? '-trai' : ''}`;
        await stand(page, SPREAD);
        await shot(page, `6-${tag}-roi`, 6);
        await stand(page, CLUMP);
        await shot(page, `6-${tag}-sat`, 6);
      }
    await layout(page, VIEWS[0]!, false);
    // Chạy đan nhau 5 s: không lúc nào chồng, thẻ không đổi trên/dưới quá 1 lần mỗi 300 ms.
    const run = await page.evaluate(async () => {
      const w = window as any;
      const m = w.__mca.maze();
      const me = { ...m.world.hero.pos };
      const t0 = performance.now();
      let worst = 0;
      let quick = 0;
      const last = new Map<number, [boolean, number]>();
      while (performance.now() - t0 < 5000) {
        const t = (performance.now() - t0) / 700;
        m.world.heroes.forEach((h: any, i: number) => { if (i) { h.pos = { x: me.x + Math.sin(t + i) * 110, y: me.y + Math.cos(t * 0.8 + i * 2) * 60 }; h.prev = { ...h.pos }; } });
        await new Promise((r) => requestAnimationFrame(r));
        worst = Math.max(worst, m.marks.big.overlaps);
        for (const b of m.marks.big.boxes) {
          const p = last.get(b.seat);
          if (p && p[0] !== b.low) { if (!b.low && performance.now() - p[1] < 280) quick++; last.set(b.seat, [b.low, performance.now()]); } else if (!p) last.set(b.seat, [b.low, 0]);
        }
      }
      return { worst, quick };
    });
    expect(run).toEqual({ worst: 0, quick: 0 });
    await stand(page, SPREAD);
    await page.evaluate(() => {
      const w = (window as any).__mca.maze().world;
      const down = w.heroes[2];
      down.hp = 0;
      down.setState('down', w.time);
      down.downedUntil = w.time + 600_000;
      w.heroes[3].hp = Math.max(1, Math.round(w.heroes[3].maxHp * 0.15));
      (window as any).__bots[4].conn.rest(600_000);
    });
    await page.waitForFunction(() => window.__mca!.party()!.heroes[4]!.removed, null, { timeout: 30_000 });
    await shot(page, '6-667-trang-thai', 6);
    await layout(page, VIEWS[0]!, true);
    await shot(page, '6-667-trai-trang-thai', 6);
    await layout(page, VIEWS[0]!, false);
    // Bé ghế 6 rời hẳn → 5 ghế giữ; bé mới vào phòng đứng chờ ⏳.
    await page.evaluate(async () => { const w = window as any; w.__bots[5].leave(); await new Promise((r) => setTimeout(r, 1500)); w.__bots[5] = await w.__join(5); });
    await page.waitForTimeout(2000);
    await stand(page, SPREAD);
    await shot(page, '5-667-cho', 6);
    await page.evaluate(() => (window as any).__bots[5].leave());
    await page.waitForTimeout(2000);
    await shot(page, '5-667', 5);
    await page.evaluate(() => (window as any).__bots[1].leave());
    await page.waitForTimeout(2000);
    await shot(page, '4-667', 4);
    await layout(page, VIEWS[1]!, false);
    await stand(page, CLUMP);
    await shot(page, '4-932-sat', 4);
    await layout(page, VIEWS[0]!, false);
    // Còn 3 ghế giữ (một bé trong đó đang vắng) → HUD 3, không có ô team6.
    await page.evaluate(() => (window as any).__bots[3].leave());
    await page.waitForTimeout(3000);
    await stand(page, SPREAD);
    await shot(page, '3-tu-6-667', 0);
    expect(await page.evaluate(() => (window as any).__mca.hud().team.seats)).toEqual([2, 4]);
  });

  test('đánh trùm: 6, 5, 4 bé, hai khổ, hai tay', async ({ page }) => {
    test.setTimeout(900_000);
    await match(page, 6, 'boss:forest');
    await page.evaluate(() => {
      const w = (window as any).__mca.maze().world;
      w.hero.pos = { x: w.boss.pos.x, y: w.boss.pos.y + 170 };
      w.hero.prev = { ...w.hero.pos };
    });
    await page.waitForTimeout(3000);
    for (const [n, leaver] of [[6, 0], [5, 5], [4, 4]] as const) {
      if (leaver) {
        await page.evaluate((k) => (window as any).__bots[k].leave(), leaver);
        await page.waitForTimeout(3000);
      }
      for (const v of VIEWS)
        for (const lefty of [false, true]) {
          await layout(page, v, lefty);
          await stand(page, CLUMP);
          await shot(page, `trum-${n}-${v.w}${lefty ? '-trai' : ''}`, n);
          // Thẻ của mình không chui dưới thanh trùm / tên trùm.
          expect.soft(await page.evaluate(() => {
            const m = (window as any).__mca.maze();
            const c = m.cameras.main.width / m.scale.displaySize.width / m.cameras.main.zoom;
            const me = m.marks.big.boxes.find((b: any) => b.seat === m.mySeat);
            return (me.y - 17 * c - m.cameras.main.worldView.y) / c >= (window as any).__mca.hud().bossCover().top - 0.5;
          }), `trum-${n}-${v.w}: thẻ mình dưới thanh trùm`).toBe(true);
        }
    }
  });

  for (const region of ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])
    test(`6 bé ở ${region}`, async ({ page }) => {
      test.setTimeout(900_000);
      await match(page, 6, `gen:${region}:hud101`);
      await stand(page, SPREAD);
      await shot(page, `vung-${region}-roi`, 6);
      await stand(page, CLUMP);
      await shot(page, `vung-${region}-sat`, 6);
    });
});

// K-260101-137: bé đã rời hẳn thì mọi lớp đi theo hình (thanh máu, vòng chân, biểu tượng trên đầu) cũng tắt; bé mất sóng còn giữ ghế thì như cũ.
test.describe('bé đã rời', () => {
  test.skip(PIXEL);
  const layers = (page: Page, seat: number) =>
    page.evaluate((seat) => {
      const m = (window as any).__mca.maze();
      const v = m.heroViews[seat];
      const vis = (o: any) => !!o?.visible;
      return { sprite: vis(v.sprite), hp: vis(v.hpBar), aura: vis(v.auraGfx), stealth: vis(v.stealthRing), shield: vis(v.shieldFx), buffs: v.buffRow?.shown().length ?? 0 };
    }, seat);
  const GONE = { sprite: false, hp: false, aura: false, stealth: false, shield: false, buffs: 0 };

  for (const n of [2, 3, 6])
    test(`đội ${n}: rời hẳn thì không còn thanh máu; mất sóng thì như cũ`, async ({ page }) => {
      test.setTimeout(600_000);
      await match(page, n, 'gen:forest:hud101');
      await stand(page, SPREAD);
      // Khiên và ẩn đang bật lúc bé rời: các lớp này cũng phải tắt theo hình.
      await page.evaluate((k) => { const w = (window as any).__mca.maze().world; Object.assign(w.heroes[k], { starShieldUntil: w.time + 600_000, veilUntil: w.time + 600_000 }); }, n - 1);
      await page.waitForTimeout(600);
      expect((await layers(page, n - 1)).hp).toBe(true);
      await page.evaluate((k) => (window as any).__bots[k].leave(), n - 1);
      await page.waitForFunction((k) => (window as any).__mca.maze().world.heroes[k].removed, n - 1, { timeout: 30_000 });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${SHOTS}/roi-${n}.png` });
      expect(await layers(page, n - 1)).toEqual(GONE);
      if (n > 4) {
        await page.evaluate(() => (window as any).__bots[1].conn.rest(600_000));
        await page.waitForFunction(() => (window as any).__mca.maze().world.heroes[1].removed, null, { timeout: 30_000 });
        await page.waitForTimeout(600);
        expect(await layers(page, 1)).toMatchObject({ sprite: true, hp: true });
      }
    });
});

// Đội 2–3: đứng hình, chỉ vẽ lại lớp thẻ + HUD bằng cùng giờ, cùng ping → so trước / sau từng điểm ảnh.
test.describe('so điểm ảnh đội 2–3', () => {
  test.skip(!PIXEL);
  for (const n of [2, 3])
    test(`đội ${n}`, async ({ page }) => {
      test.setTimeout(900_000);
      await match(page, n, 'gen:forest:hud101');
      // Không quái: máu, vị trí giống hệt nhau giữa hai lần chạy.
      await page.evaluate(() => { (window as any).__mca.maze().world.enemies.length = 0; });
      await page.waitForTimeout(2000);
      for (const v of VIEWS)
        for (const lefty of [false, true]) {
          await layout(page, v, lefty);
          for (const [pose, offs] of [['roi', SPREAD], ['sat', CLUMP]] as const) {
            await freeze(page, offs);
            await page.screenshot({ path: `${SHOTS}/px-${n}-${v.w}${lefty ? '-trai' : ''}-${pose}.png` });
            await thaw(page);
          }
        }
      if (n === 3) {
        await layout(page, VIEWS[0]!, false);
        await page.evaluate(() => (window as any).__bots[2].leave());
        await page.waitForTimeout(3000);
        await freeze(page, SPREAD);
        await page.screenshot({ path: `${SHOTS}/px-3-667-da-roi.png` });
      }
    });
});

const freeze = (page: Page, offs: [number, number][]) =>
  page.evaluate((offs) => {
    const w = window as any;
    const m = w.__mca.maze();
    const h = w.__mca.hud();
    m.game.loop.sleep();
    const css = document.createElement('style');
    css.id = 'px';
    css.textContent = 'body *{visibility:hidden!important}canvas{visibility:visible!important}';
    document.head.append(css);
    m.marks.pingAt = () => 20;
    m.marks.emoteAt = () => null;
    const keep = new Set([m.marks.g, ...m.marks.tags, ...m.marks.zzz]);
    w.__hidden = m.children.list.filter((o: any) => o.visible && !keep.has(o));
    for (const o of w.__hidden) o.setVisible(false);
    const me = m.world.hero.pos;
    const c = m.cameras.main.width / m.scale.displaySize.width / m.cameras.main.zoom;
    m.world.heroes.forEach((k: any, i: number) => {
      k.hp = k.maxHp;
      if (!i) return;
      k.pos = { x: me.x + offs[i - 1]![0] * c, y: me.y + offs[i - 1]![1] * c };
      k.prev = { ...k.pos };
    });
    m.cameras.main.stopFollow();
    m.cameras.main.centerOn(Math.round(me.x), Math.round(me.y));
    m.cameras.main.preRender();
    m.marks.update(100000);
    h.updateParty();
    h.updateMinimap();
    const r = m.game.renderer;
    r.preRender();
    m.game.scene.render(r);
    r.postRender();
  }, offs);
const thaw = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    const m = w.__mca.maze();
    for (const o of w.__hidden) o.setVisible(true);
    document.getElementById('px')!.remove();
    m.cameras.main.startFollow(m.heroViews[m.mySeat].sprite, true);
    m.game.loop.wake();
  });
