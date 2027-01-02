// K-260101-315 nợ trình duyệt (#63 · #58 · #60): đo trong game thật thứ bài máy không đo được (hộp thật, HUD thật). Chưa chạy lần nào.
// Chạy: PW_PORT=<cổng> npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/tidy_motion_103.spec.ts  (ảnh: SHOTS=<thư mục>)
import { expect, test, type Browser, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
import { closeAll, create, join, pick, player, SMALL, startRelay, stopRelay, type P } from './lobby102';
import { ev, solo, tc, ticks, until } from './modes103';

test.use({ hasTouch: true, isMobile: true, actionTimeout: 15_000 });

/* eslint-disable @typescript-eslint/no-explicit-any -- đọc cảnh Phaser qua hook thử */
type Box = { x: number; y: number; w: number; h: number };
const hit = (a: Box, b: Box) => a.x + 1 < b.x + b.w && b.x + 1 < a.x + a.w && a.y + 1 < b.y + b.h && b.y + 1 < a.y + a.h;
const shot = (page: Page, name: string) => (process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }) : Promise.resolve());
const start = async (page: Page, lefty: boolean) => {
  await newGameByKeyboard(page, 'Bo');
  await page.evaluate((l) => window.__mca!.app.updateSettings({ touchLefty: l, reduceMotion: false }), lefty);
};

for (const [w, h] of [[667, 375], [932, 430]] as const) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    for (const lefty of [false, true])
      test(`AC-103G-63-1, 63-7: vàng và 10 món bay, không đè số máu, tối đa 10 hình, không toast (${lefty ? 'tay trái' : 'tay phải'})`, async ({ page }) => {
        test.setTimeout(240_000);
        await start(page, lefty);
        const r = await page.evaluate(
          () =>
            new Promise<{ frames: number; most: number; onHp: number }>((done) => {
              const m = window.__mca as any;
              const hud = m.hud();
              const item = { icon: 'sword', color: '#4da3ff', autoSold: false };
              m.app.bus.emit('loot', { gold: 40, items: Array.from({ length: 10 }, () => item) });
              let frames = 0;
              let most = 0;
              let onHp = 0;
              const t0 = performance.now();
              const tick = () => {
                const hp = hud.hpText.getBounds();
                const o = hud.hpText.parentContainer;
                const box = { x: hp.x + (o?.x ?? 0), y: hp.y + (o?.y ?? 0), r: hp.x + (o?.x ?? 0) + hp.width, b: hp.y + (o?.y ?? 0) + hp.height };
                const on = hud.loot.slots.filter((s: any) => s.on && s.size > 0);
                most = Math.max(most, on.length);
                onHp += on.filter((s: any) => s.x > box.x && s.x < box.r && s.y > box.y && s.y < box.b).length;
                frames++;
                if (performance.now() - t0 < 2500) requestAnimationFrame(tick);
                else done({ frames, most, onHp });
              };
              requestAnimationFrame(tick);
            }),
        );
        expect(r.most).toBeGreaterThan(0);
        expect(r.most).toBeLessThanOrEqual(10);
        expect(r.onHp, `${r.frames} khung`).toBe(0);
        await expect(page.locator('.toast')).toHaveCount(0);
      });

    for (const lefty of [false, true])
      test(`AC-103G-58-1, 58-2, 58-3: thẻ boss không che nút, cần ảo; thanh máu cùng lúc (${lefty ? 'tay trái' : 'tay phải'})`, async ({ page }) => {
        test.setTimeout(300_000);
        await start(page, lefty);
        // Đóng băng ván ngay khi thẻ dựng xong, để máy chậm không lỡ mất 1,5 s.
        await page.evaluate(() => {
          const m = window.__mca as any;
          const tick = () => {
            if (m.maze()?.world.level.id === 'boss:forest' && m.hud()?.bossCardView) return void m.maze().setMapPause(true);
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          void m.load('boss:forest', 'guardian');
        });
        await page.waitForFunction(() => (window.__mca as any).maze()?.mapPaused === true, null, { timeout: 120_000 });
        const r = await page.evaluate(() => {
          const hud = (window.__mca as any).hud();
          const b = hud.bossCardView.c.getBounds();
          const g = hud.touchUi.geometry();
          return {
            card: hud.toCss(b.x, b.y, b.width, b.height),
            controls: [...hud.touchUi.buttonRects().map((x: any) => x.r), g.rest],
            bar: !!hud.bossBar?.g.visible,
            input: !!hud.bossCardView.c.input,
            screen: { w: innerWidth, h: innerHeight },
          };
        });
        await shot(page, `58_${w}_${lefty ? 'trai' : 'phai'}`);
        expect(r.bar).toBe(true);
        expect(r.input).toBe(false);
        expect(r.card.y + r.card.h).toBeLessThanOrEqual(r.screen.h);
        for (const c of r.controls as Box[]) expect(hit(r.card as Box, c), JSON.stringify([r.card, c])).toBe(false);
      });

    test('AC-103G-60-1, 60-3, 60-4: lối sáng đổi theo mục tiêu, không mục tiêu thì tắt; nhãn né HUD; giảm chuyển động đứng yên', async ({ page }) => {
      test.setTimeout(300_000);
      await start(page, false);
      const aim = async (region: string | null) => {
        await page.evaluate((g) => {
          const app = (window.__mca as any).app;
          app.storyHint = () => ({ text: '', region: g });
        }, region);
        await page.waitForFunction((g) => (window.__mca as any).maze().villageGate === g, region, { timeout: 30_000 });
        await page.waitForTimeout(700); // nhãn đo lại mỗi 0,2 s
      };
      const view = () =>
        page.evaluate(() => {
          const m = window.__mca as any;
          const maze = m.maze();
          const v = maze.levelView.village;
          const cam = maze.cameras.main;
          const c = maze.game.canvas.getBoundingClientRect();
          const k = c.width / cam.worldView.width;
          return {
            gate: maze.villageGate as string | null,
            arrows: v.arrows.filter((a: any) => a.visible).map((a: any) => [Math.round(a.x), Math.round(a.y)]),
            labels: v.labels
              .filter((l: any) => l.text.visible)
              .map((l: any) => { const b = l.text.getBounds(); return { x: c.left + (b.x - cam.worldView.x) * k, y: c.top + (b.y - cam.worldView.y) * k, w: b.width * k, h: b.height * k }; }),
            blocks: m.hud().blockRects() as Box[],
            goal: m.hud().objFullText as string,
            nudge: maze.nudgeSnap()?.kind ?? null,
          };
        });

      await aim('forest');
      const forest = await view();
      expect(forest.arrows.length).toBeGreaterThan(0);
      expect(forest.goal).toContain('đi theo lối sáng');
      expect(forest.nudge).toBe('village');
      for (const l of forest.labels) for (const b of forest.blocks) expect(hit(l, b), JSON.stringify([l, b])).toBe(false);
      await shot(page, `60_${w}_rung`);

      await page.evaluate(() => { const app = (window.__mca as any).app; app.updateSettings({ cheats: true }); return app.runCheat('movung'); });
      await aim('crystal_mine');
      const mine = await view();
      expect(mine.arrows).not.toEqual(forest.arrows);
      expect(mine.goal).not.toContain('cổng Rừng');

      await page.evaluate(() => (window.__mca as any).app.updateSettings({ reduceMotion: true }));
      await page.waitForTimeout(500);
      const still = (await view()).arrows;
      await page.waitForTimeout(700);
      expect((await view()).arrows).toEqual(still);

      await aim(null);
      const none = await view();
      expect(none.arrows).toEqual([]);
      expect(none.goal).not.toContain('lối sáng');
      expect(none.goal).not.toContain('cổng');
      expect(none.nudge).toBeNull();
    });
  });
}

/** Tay cầm giả qua `navigator.getGamepads`. */
async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), timestamp: 0 };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? pad : null] as any;
  });
}
async function press(page: Page, b: number, hold = 150) {
  const set = (on: boolean) => page.evaluate(([i, v]) => { const p = (window as any).__pad; p.connected = true; p.buttons[i as number] = { pressed: v, value: v ? 1 : 0 }; p.timestamp++; }, [b, on] as const);
  await set(true);
  await page.waitForTimeout(hold);
  await set(false);
}
const axis = (page: Page, i: number, v: number) => page.evaluate(([a, x]) => { const p = (window as any).__pad; p.connected = true; p.axes[a as number] = x as number; p.timestamp++; }, [i, v] as const);

// ───────────── K-260101-389: 13 ca TC-103G còn thiếu (M4-103 v1.08 §4.5). Mã ca trong tên bài, bỏ «TC-103». CHƯA CHẠY. ─────────────
// Ca nhiều máy cần relay cục bộ (RELAY_PORT). Ảnh: SHOTS=<thư mục>; kết quả từng điểm: RESULTS=<tệp jsonl>.
const wake = (p: Page) => ev(p, 'const b = w.boss, h = w.hero; h.pos = { x: b.pos.x, y: b.pos.y + 3 * 32 }; h.prev = { ...h.pos };');
/** Đếm số LẦN thẻ trùm được dựng (mỗi lần một đối tượng khác). */
const watchCard = (p: Page) => p.evaluate(() => {
  const w = window as any;
  if (w.__cards !== undefined) return;
  w.__cards = 0;
  let last: unknown = null;
  setInterval(() => { const c = w.__mca?.hud?.()?.bossCardView ?? null; if (c && c !== last) w.__cards++; if (c) last = c; }, 50);
});
const cardN = (p: Page) => p.evaluate(() => (window as any).__cards as number);
const bar = (p: Page) => p.evaluate(() => { const h = (window as any).__mca.hud(); return !!h?.bossBar?.g.visible; });
async function level(page: Page, id: string, query = '') {
  await solo(page, query);
  await watchCard(page);
  await ev(page, `const id = app.store.get().charId; await app.endMaze(); await app.play(id, '${id}');`);
  await until(page, `w && w.level.id === '${id}' && mca.hud() && w.time > 300`, 180_000);
  await ev(page, 'mca.god(true);');
}

test.describe('thẻ trùm', () => {
  test.use({ viewport: { width: 667, height: 375 } });

  test('G-58-2-1 hang: thanh máu + tên có từ đầu; mê cung: hiện cùng lúc với thẻ', async ({ page }) => {
    test.setTimeout(420_000);
    await level(page, 'boss:forest');
    const far = await ev<number>(page, 'return Math.hypot(w.boss.pos.x - w.hero.pos.x, w.boss.pos.y - w.hero.pos.y) / 32;');
    await expect.poll(() => bar(page), { timeout: 10_000 }).toBe(true).catch(() => {});
    tc('G-58-2-1', (await bar(page)) && (await cardN(page)) === 1, { at: 'hang', far });
    await ev(page, `const id = app.store.get().charId; await app.endMaze(); await app.play(id, 'forest_01');`);
    await until(page, `w && w.level.id === 'forest_01' && w.boss && mca.hud() && w.time > 500`, 180_000);
    const n = await cardN(page);
    tc('G-58-2-1', !(await bar(page)) && (await ev<string>(page, 'return w.boss.state;')) === 'dormant', { at: 'mê cung, trước khi thức' });
    const seen = await page.evaluate(() => new Promise<{ card: number; bar: number }>((done) => {
      const m = (window as any).__mca;
      const w = m.maze().world, b = w.boss;
      w.hero.pos = { x: b.pos.x, y: b.pos.y + 3 * 32 }; w.hero.prev = { ...w.hero.pos };
      const r = { card: -1, bar: -1 };
      let f = 0;
      const tick = () => {
        f++;
        const h = m.hud();
        if (r.card < 0 && h.bossCardView) r.card = f;
        if (r.bar < 0 && h.bossBar?.g.visible) r.bar = f;
        if ((r.card >= 0 && r.bar >= 0) || f > 600) done(r);
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }));
    tc('G-58-2-1', seen.card > 0 && seen.bar > 0 && Math.abs(seen.card - seen.bar) <= 2 && (await cardN(page)) === n + 1, { at: 'mê cung, cùng lúc', ...seen });
    await shot(page, 'G-58-2-1_me-cung');
  });

  for (const how of ['cảm ứng', 'bàn phím', 'tay cầm'] as const)
    test(`G-58-3-1 thẻ đang hiện, ${how}: ván không dừng, thẻ không ăn thao tác, không che nút và máu`, async ({ page }) => {
      test.setTimeout(420_000);
      if (how === 'tay cầm') await installPad(page);
      await solo(page, '');
      // Giữ thẻ trên màn đủ lâu để máy chậm kịp thao tác: đứng đồng hồ của thẻ, ván vẫn chạy.
      await page.evaluate(() => {
        const m = (window as any).__mca;
        const tick = () => { const c = m.hud?.()?.bossCardView; if (c) { c.step = () => true; return; } requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
      await ev(page, `const id = app.store.get().charId; await app.endMaze(); await app.play(id, 'boss:forest');`);
      await until(page, `mca.hud()?.bossCardView && w.time > 300`, 180_000);
      await ev(page, 'mca.god(true);');
      const geo = await page.evaluate(() => {
        const hud = (window as any).__mca.hud();
        const b = hud.bossCardView.c.getBounds();
        const s = hud.statusC.getBounds();
        return { card: hud.toCss(b.x, b.y, b.width, b.height), keep: [...hud.touchUi.buttonRects().map((x: any) => x.r), hud.touchUi.geometry().rest, hud.toCss(s.x, s.y, s.width, s.height)], input: !!hud.bossCardView.c.input };
      });
      const t0 = await ev<number>(page, 'return w.time;');
      const x0 = await ev<number>(page, 'return w.hero.pos.y;');
      if (how === 'bàn phím') { await page.keyboard.down('w'); await until(page, `w.time >= ${t0 + 800}`); await page.keyboard.up('w'); }
      if (how === 'tay cầm') { await axis(page, 1, -1); await until(page, `w.time >= ${t0 + 800}`); await axis(page, 1, 0); }
      if (how === 'cảm ứng') {
        // Chạm thẳng lên thẻ rồi kéo cần ảo.
        await page.touchscreen.tap(geo.card.x + geo.card.w / 2, geo.card.y + geo.card.h / 2);
        const c = await page.context().newCDPSession(page);
        const j = { x: geo.keep[geo.keep.length - 2].x + geo.keep[geo.keep.length - 2].w / 2, y: geo.keep[geo.keep.length - 2].y + geo.keep[geo.keep.length - 2].h / 2 };
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [j] });
        await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: j.x, y: j.y - 60 }] });
        await until(page, `w.time >= ${t0 + 800}`);
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      }
      const moved = Math.abs((await ev<number>(page, 'return w.hero.pos.y;')) - x0);
      tc('G-58-3-1', (await ev<number>(page, 'return w.time;')) > t0 && moved > 8 && !geo.input, { how, moved, input: geo.input });
      for (const k of geo.keep) tc('G-58-3-1', !hit(geo.card, k), { how, at: 'che', card: geo.card, k });
      await shot(page, `G-58-3-1_${how === 'cảm ứng' ? 'cam-ung' : how === 'bàn phím' ? 'ban-phim' : 'tay-cam'}`);
    });

  test('G-58-4-1 giảm chuyển động: không thẻ, thanh máu trùm vẫn hiện', async ({ page }) => {
    test.setTimeout(420_000);
    await solo(page, '');
    await ev(page, 'app.updateSettings({ reduceMotion: true });');
    await watchCard(page);
    await ev(page, `const id = app.store.get().charId; await app.endMaze(); await app.play(id, 'boss:forest');`);
    await until(page, `w && w.level.id === 'boss:forest' && mca.hud() && w.time > 3000`, 180_000);
    tc('G-58-4-1', (await cardN(page)) === 0 && (await bar(page)), { cards: await cardN(page), bar: await bar(page) });
    await shot(page, 'G-58-4-1');
  });
});

/** Đội `n` bé, đội trưởng chọn «tự do» rồi vào màn `id`. */
async function squad(browser: Browser, n: number, id: string, size = SMALL) {
  const all: P[] = [];
  for (let i = 0; i < n; i++) all.push(await player(browser, `B${i}`, { query: n > 3 ? '&party6' : '', size, before: async (p) => { await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.addInitScript(() => { const w = window as any; w.__cards = 0; let last: unknown = null; setInterval(() => { const c = w.__mca?.hud?.()?.bossCardView ?? null; if (c && c !== last) w.__cards++; if (c) last = c; }, 50); }); } }));
  const code = await create(all[0]!.page);
  for (const m of all.slice(1)) await join(m.page, code);
  await ev(all[0]!.page, `app.newMazeId = () => '${id}'; app.storyLevelId = () => '${id}';`);
  await pick(all[0]!.page, 'free');
  await all[0]!.page.getByTestId('lobby-start').tap();
  for (const m of all) await until(m.page, `mca.party() && mca.hud() && w && w.level.id === '${id}' && w.time > 300`, 240_000);
  await ev(all[0]!.page, 'mca.god(true);');
  return all;
}

test.describe('nhiều máy', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);

  for (const n of [2, 3])
    test(`G-58-5-1 ${n} bé: mỗi máy hiện thẻ cùng một trùm, đúng một lần`, async ({ browser }) => {
      test.setTimeout(900_000);
      const all = await squad(browser, n, 'boss:forest');
      const names: string[] = [];
      for (const m of all) {
        await expect.poll(() => cardN(m.page), { timeout: 30_000 }).toBe(1).catch(() => {});
        names.push(await ev<string>(m.page, 'return w.boss.displayName;'));
        tc('G-58-5-1', (await cardN(m.page)) === 1 && (await bar(m.page)), { n, cards: await cardN(m.page) });
      }
      tc('G-58-5-1', new Set(names).size === 1, { n, names });
    });

  test('G-58-5-2 trùm đã thức: bé mất mạng rồi nối lại, đội trưởng rời: không hiện lại thẻ, thanh máu còn', async ({ browser }) => {
    test.setTimeout(900_000);
    const [A, B, C] = (await squad(browser, 3, 'boss:forest')) as [P, P, P];
    await wake(A.page);
    for (const m of [A, B, C]) await until(m.page, `w.boss.state !== 'dormant'`, 60_000);
    await ticks(A.page, 3000);
    const before = await Promise.all([A, B, C].map((m) => cardN(m.page)));
    await B.page.context().setOffline(true);
    await ticks(A.page, 4000);
    await B.page.context().setOffline(false);
    await until(B.page, `mca.party()?.net === 'ok'`, 90_000);
    await ticks(B.page, 3000);
    tc('G-58-5-2', (await cardN(B.page)) === before[1] && (await bar(B.page)), { at: 'nối lại', cards: await cardN(B.page), before: before[1] });
    await ev(A.page, 'await app.enterVillage(app.store.get().charId);');
    await expect.poll(() => ev<string>(B.page, 'return mca.party().role;'), { timeout: 90_000 }).toBe('host').catch(() => {});
    await ticks(B.page, 3000);
    for (const [i, m] of [[1, B], [2, C]] as const) tc('G-58-5-2', (await cardN(m.page)) === before[i] && (await bar(m.page)), { at: 'đổi chủ', cards: await cardN(m.page), before: before[i] });
  });
});

test.describe('vùng khoá trên bản đồ', () => {
  const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
  const map = async (page: Page, query = '') => {
    await newGameByKeyboard(page, 'Bo', query ? { query } : {}); // bé mới: bốn vùng còn khoá
    await ev(page, `await app.endMaze(); app.openJourneys('forest');`);
    await expect(page.getByTestId('journey-region-forest')).toBeVisible({ timeout: 60_000 });
  };
  test('G-59-4-1 vùng khoá: chạm, Enter, A tay cầm báo «Hạ 👑 … để mở», không mở', async ({ page }) => {
    test.setTimeout(420_000);
    await page.setViewportSize({ width: 667, height: 375 });
    await installPad(page);
    await map(page);
    const node = page.getByTestId('journey-region-crystal_mine');
    for (const how of ['tap', 'enter', 'pad'] as const) {
      await expect(page.locator('.toast')).toHaveCount(0, { timeout: 20_000 });
      if (how === 'tap') await node.tap();
      else {
        await node.focus();
        if (how === 'enter') await page.keyboard.press('Enter');
        else await press(page, 0);
      }
      const said = await page.locator('.toast').first().textContent({ timeout: 5_000 }).catch(() => '');
      tc('G-59-4-1', /Hạ 👑 .+ để mở/.test(said ?? '') && (await ev<string>(page, 'return app.store.get().journeyRegion ?? "forest";')) !== 'crystal_mine', { how, said });
    }
  });
  for (const [w, h] of [[667, 375], [932, 430]] as const)
    test(`G-59-5-1 ${w}x${h} ?sa=0,44,21,44: 5 nút một hàng ≥ 44, không cuộn dọc, chụp 4 bóng`, async ({ page }) => {
      test.setTimeout(420_000);
      await page.setViewportSize({ width: w, height: h });
      await map(page, '&sa=0,44,21,44');
      const boxes = [];
      for (const r of REGIONS) boxes.push((await page.getByTestId(`journey-region-${r}`).boundingBox())!);
      const ok = boxes.every((b) => Math.min(b.width, b.height) >= 43.5 && b.x >= 43 && b.x + b.width <= w - 43 && b.y + b.height <= h - 20) && new Set(boxes.map((b) => Math.round(b.y))).size === 1;
      tc('G-59-5-1', ok && (await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)), { w, boxes: boxes.map((b) => [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]) });
      for (const r of REGIONS.slice(1)) await expect(page.getByTestId(`journey-region-${r}`).locator('.asprite.sil[data-clip]')).toBeVisible({ timeout: 30_000 });
      await shot(page, `G-59-5-1_${w}`); // Dom soát bằng mắt: 4 bóng phân biệt được
    });
});

// ── #63 đồ bay / lên cấp ──
/** Ghi mỗi khung: ô đang bay [loại, x, y, cỡ], số cấp. Đọc bằng `window.__fly`. */
const record = (p: Page) => p.evaluate(() => {
  const w = window as any;
  w.__fly = [];
  w.__loot = [];
  w.__mca.app.bus.on('loot', (e: any) => w.__loot.push({ gold: e.gold, items: e.items.length }));
  const tick = () => {
    const h = w.__mca.hud?.();
    if (h?.loot) w.__fly.push({ at: performance.now(), on: h.loot.slots.filter((s: any) => s.on && s.size > 0).map((s: any) => ({ kind: s.kind, mode: s.mode, x: Math.round(s.x), y: Math.round(s.y), size: Math.round(s.size) })), lv: h.loot.levelAge < 1360 ? h.loot.levelN : 0, pop: h.loot.goldLabel() });
    if (w.__fly.length < 4000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
type Frame = { at: number; on: { kind: string; mode: string; x: number; y: number; size: number }[]; lv: number; pop: string | null };
const frames = (p: Page) => p.evaluate(() => (window as any).__fly as Frame[]);
const clearFly = (p: Page) => p.evaluate(() => { (window as any).__fly.length = 0; (window as any).__loot.length = 0; });
const drops = (p: Page, n = 10, gold = 40) => p.evaluate(([k, g]) => (window as any).__mca.app.bus.emit('loot', { gold: g, items: Array.from({ length: k as number }, () => ({ icon: 'sword', color: '#4da3ff', autoSold: false })) }), [n, gold] as const);
const toasts = (p: Page) => p.evaluate(() => [...document.querySelectorAll('.toast')].map((e) => e.textContent ?? ''));
const grant = (p: Page, exp: number) => ev(p, `await app.cmd('dev.grant', { exp: ${exp} });`);

test.describe('đồ bay và lên cấp', () => {
  test.use({ viewport: { width: 667, height: 375 } });

  test('G-63-3-1 lên cấp thường và lên cấp mở kỹ năng: số cấp lớn 1 s, 0 toast «Lên cấp», toast mở kỹ năng còn', async ({ page }) => {
    test.setTimeout(420_000);
    await level(page, 'gen:forest:b63');
    await ev(page, 'w.enemies.length = 0;');
    await record(page);
    const said: string[] = [];
    let ups = 0;
    // Cấp thêm EXP từng nấc nhỏ tới khi có toast mở kỹ năng (lên cấp mở kỹ năng) — mỗi nấc là một lần lên cấp.
    for (let i = 0; i < 400 && !said.some((t) => /Mở khóa kỹ năng/.test(t)); i++) {
      const lv = await ev<number>(page, 'return app.character.level;');
      if (lv >= 20) break;
      await grant(page, 120);
      if ((await ev<number>(page, 'return app.character.level;')) > lv) { ups++; await ticks(page, 400); }
      said.push(...(await toasts(page)));
    }
    const f = await frames(page);
    tc('G-63-3-1', ups >= 2 && f.some((x) => x.lv > 0) && !said.some((t) => /Lên cấp \d+!/.test(t)) && said.some((t) => /Mở khóa kỹ năng/.test(t)), { ups, said: [...new Set(said)] });
    await shot(page, 'G-63-3-1');
  });

  test('G-63-4-1 cảnh báo, hướng dẫn, mất mạng: hiện như cũ trong ván', async ({ page }) => {
    test.setTimeout(420_000);
    await level(page, 'gen:forest:b63');
    await ev(page, 'w.enemies.length = 0; w.hero.mana = 0; mca.god(false); w.hero.hp = w.hero.maxHp;');
    const seen = async (re: RegExp) => expect.poll(async () => (await toasts(page)).some((t) => re.test(t)), { timeout: 10_000 }).toBe(true).then(() => true, () => false);
    await page.keyboard.press('k');
    tc('G-63-4-1', await seen(/Chưa đủ mana/), { at: 'thiếu mana', t: await toasts(page) });
    await page.keyboard.press('1');
    tc('G-63-4-1', await seen(/đang đầy|Không có|hết/i), { at: 'dùng bình khi đầy', t: await toasts(page) });
    await ev(page, "app.tutorial('pet');");
    await expect(page.getByText('Thú cưng', { exact: false }).first()).toBeVisible({ timeout: 10_000 }).catch(() => {});
    tc('G-63-4-1', (await page.locator('[role=dialog], .tutorial').count()) > 0, { at: 'hướng dẫn' });
    await shot(page, 'G-63-4-1');
    // Balo đầy / thiếu tiền nằm ở bảng đổi đồ, mất mạng ở ca nhiều máy G-63-6-2: ghi rõ trong DANH-SACH.
  });

  test('G-63-5-1 giảm chuyển động: không bay, nảy, hạt; «+N», icon món, số cấp tĩnh ≤ 1 s', async ({ page }) => {
    test.setTimeout(420_000);
    await level(page, 'gen:forest:b63');
    await ev(page, 'w.enemies.length = 0; app.updateSettings({ reduceMotion: true });');
    await record(page);
    await drops(page, 3);
    await grant(page, 100_000);
    await ticks(page, 2500);
    const f = await frames(page);
    const spots = new Set(f.flatMap((x) => x.on.map((o) => `${o.mode}:${o.x}:${o.y}:${o.size}`)));
    const span = (has: (x: Frame) => boolean) => { const t = f.filter(has).map((x) => x.at); return t.length ? t[t.length - 1]! - t[0]! : 0; };
    tc('G-63-5-1', spots.size > 0 && spots.size <= 3 && [...spots].every((s) => s.startsWith('still:')), { spots: [...spots] });
    tc('G-63-5-1', f.some((x) => x.pop?.startsWith('+')) && f.some((x) => x.lv > 0), { at: '«+N» và số cấp' });
    tc('G-63-5-1', span((x) => x.on.length > 0) <= 2300, { at: 'món tắt', ms: span((x) => x.on.length > 0) }); // số cấp trước, món sau: tối đa 1 s + 1 s
    await shot(page, 'G-63-5-1');
  });

  for (const lefty of [false, true])
    test(`G-63-7-1 đang đánh, 10 vật bay cùng lúc (${lefty ? 'tay trái' : 'tay phải'}): không che cần, nút, máu; chạm vẫn ăn`, async ({ page }) => {
      test.setTimeout(420_000);
      await level(page, 'gen:forest:b63');
      await ev(page, `w.enemies.length = 0; app.updateSettings({ touchLefty: ${lefty}, reduceMotion: false });`);
      await record(page);
      const geo = await page.evaluate(() => {
        const hud = (window as any).__mca.hud();
        const s = hud.hpText.getBounds(), o = hud.hpText.parentContainer;
        return { buttons: hud.touchUi.buttonRects().map((x: any) => x.r) as Box[], stick: hud.touchUi.geometry().rest as Box, hp: hud.toCss(s.x + (o?.x ?? 0), s.y + (o?.y ?? 0), s.width, s.height) as Box, k: hud.cssUnit as number };
      });
      const atk = geo.buttons[0]!;
      await drops(page);
      await page.touchscreen.tap(atk.x + atk.w / 2, atk.y + atk.h / 2);
      const swung = await until(page, `w.hero.state === 'attack' || w.hero.cooldownUntil.attack > w.time`, 5_000).then(() => true, () => false);
      await shot(page, `G-63-7-1_${lefty ? 'trai' : 'phai'}`);
      await ticks(page, 2000);
      const css = (o: Frame['on'][number]): Box => ({ x: o.x / geo.k - o.size / 2, y: o.y / geo.k - o.size / 2, w: o.size, h: o.size });
      const all = (await frames(page)).flatMap((x) => x.on.map(css));
      const over = [geo.stick, geo.hp, ...geo.buttons].map((b) => all.filter((a) => hit(a, b)).length);
      tc('G-63-7-1', all.length > 0 && over.every((n) => n === 0), { lefty, over, n: all.length });
      tc('G-63-7-1', swung, { at: 'chạm nút đánh khi vật đang bay' });
    });

  test.describe('nhiều máy', () => {
    test.beforeAll(startRelay);
    test.afterEach(closeAll);
    test.afterAll(stopRelay);
    const foe = 'leaf_beetle';
    const gold = (p: Page) => ev<number>(p, 'return app.character.gold;');
    const openChest = async (all: P[]) => {
      const host = all[0]!.page;
      await ev(host, `const c = w.chests.find((x) => !x.opened && !x.hidden); const x = c.spawn.tx * 64 + 32, y = c.spawn.ty * 64 + 32; w.enemies.length = 0; // ô rộng 64 px (K-260101-432: trước dùng 32 nên bé đứng xa rương)
        for (const [i, h] of w.heroes.entries()) mca.partyMove ? mca.partyMove(i, c.spawn.tx, c.spawn.ty + 1) : (h.pos = { x, y: y + 64 });
        w.hero.pos = { x, y: y + 48 }; w.hero.facing = { x: 0, y: -1 };`);
      await ticks(host, 600);
      await host.keyboard.press('e');
      await ticks(host, 4000);
    };

    for (const n of [2, 3])
      test(`G-63-6-1 ${n} bé: rương chung và bạn nhặt đồ — máy nào chỉ bay đồ / vàng của bé đó`, async ({ browser }) => {
        test.setTimeout(900_000);
        const all = await squad(browser, n, 'gen:forest:c63');
        for (const m of all) await record(m.page);
        const before = await Promise.all(all.map((m) => gold(m.page)));
        const bag = (p: Page) => ev<number>(p, 'return app.service.view(app.store.get().charId).items.size;');
        const had = await Promise.all(all.map((m) => bag(m.page)));
        let chestItems = 0;
        await openChest(all);
        for (const [i, m] of all.entries()) {
          const ev_ = await m.page.evaluate(() => (window as any).__loot as { gold: number; items: number }[]);
          const flown = ev_.reduce((s, e) => s + e.gold, 0);
          tc('G-63-6-1', flown > 0 && flown === (await gold(m.page)) - before[i]!, { n, may: i, flown, vang: (await gold(m.page)) - before[i]! });
          // K-260101-432: phần đồ — số món bay ở máy nào đúng bằng số món bé đó nhận.
          const items = ev_.reduce((s, e) => s + e.items, 0);
          chestItems += items;
          tc('G-63-6-1', items === (await bag(m.page)) - had[i]!, { n, may: i, doBay: items, doNhan: (await bag(m.page)) - had[i]! });
        }
        tc('G-63-6-1', chestItems > 0, { n, at: 'rương có đồ bay', chestItems });
        // Bạn (ghế khách) tự hạ quái rồi nhặt: mỗi máy vẫn chỉ bay đúng phần vàng của bé mình.
        for (const m of all) await clearFly(m.page);
        const mid = await Promise.all(all.map((m) => gold(m.page)));
        const midBag = await Promise.all(all.map((m) => bag(m.page)));
        const seat = await ev<number>(all[1]!.page, 'return mca.party().seat;');
        await ev(all[0]!.page, `const h = w.heroes[${seat}]; const e = w.spawnEnemy('${foe}', Math.floor(h.pos.x / 64) + 1, Math.floor(h.pos.y / 64)); w.hitEnemy(e, 1e9, h.pos, 0, 0, { seat: ${seat} });`);
        await ticks(all[0]!.page, 4000);
        for (const [i, m] of all.entries()) {
          const got = await m.page.evaluate(() => (window as any).__loot as { gold: number; items: number }[]);
          const flown = got.reduce((s, e) => s + e.gold, 0);
          // Bé hạ quái (ghế 1) phải thấy vàng bay thật, không chỉ «0 = 0».
          tc('G-63-6-1', flown === (await gold(m.page)) - mid[i]! && (i !== 1 || flown > 0), { n, at: 'bạn nhặt', may: i, flown, vang: (await gold(m.page)) - mid[i]! });
          const items = got.reduce((s, e) => s + e.items, 0);
          tc('G-63-6-1', items === (await bag(m.page)) - midBag[i]!, { n, at: 'bạn nhặt, đồ', may: i, doBay: items, doNhan: (await bag(m.page)) - midBag[i]! });
        }
      });

    test('G-63-6-2 mất mạng sau khi nhận đồ rồi nối lại; đội trưởng rời: không phát lại hiệu ứng cũ', async ({ browser }) => {
      test.setTimeout(900_000);
      const [A, B, C] = (await squad(browser, 3, 'gen:forest:c63')) as [P, P, P];
      for (const m of [B, C]) await record(m.page);
      await openChest([A, B, C]);
      for (const m of [B, C]) await clearFly(m.page);
      await B.page.context().setOffline(true);
      await ticks(A.page, 4000);
      await B.page.context().setOffline(false);
      await until(B.page, `mca.party()?.net === 'ok'`, 90_000);
      await ticks(B.page, 3000);
      const again = async (m: P) => (await m.page.evaluate(() => (window as any).__loot.length as number)) + (await frames(m.page)).filter((x) => x.on.length > 0).length;
      tc('G-63-6-2', (await again(B)) === 0, { at: 'nối lại' });
      await ev(A.page, 'await app.enterVillage(app.store.get().charId);');
      await expect.poll(() => ev<string>(B.page, 'return mca.party().role;'), { timeout: 90_000 }).toBe('host').catch(() => {});
      await ticks(B.page, 3000);
      tc('G-63-6-2', (await again(B)) === 0 && (await again(C)) === 0, { at: 'đổi chủ', B: await again(B), C: await again(C) });
    });
  });
});
