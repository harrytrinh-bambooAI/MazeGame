// 1.0.3 bổ sung · TC-103S-1-3..6 (Phép Kích Phép tầng 3: cứ 2 lần tung mới kích chiêu nối). Nguồn: TC-103-BO-SUNG (docs/tc-093).
// Chạy: PW_PORT=5383 RELAY_PORT=5493 npx playwright test tests/e2e/bo_sung_103.spec.ts --project=chromium --workers=1
import { expect, test, type Browser, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
import { closeAll, create, join, pick, player, startRelay, stopRelay, win, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
const LANE = 'phep_kich_phep';
const SHOTS = process.env['SHOTS'];
const shot = async (p: Page, name: string) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png` }); };
const run = <T = unknown>(p: Page, code: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

/** Bé Pháp Sư cấp 40, Phép Kích Phép tới tầng 3 (dựng bằng cờ như khi đã mua: `tal:mage:phep_kich_phep.tN`, đủ Thử Luyện). */
async function mageT3(page: Page) {
  const id = await run<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); app.content.talents.live = true; app.store.set({ charId: c.id }); return c.id;`);
  await run(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); for (const l of [10, 20, 30, 40]) await app.runCheat('flag story:TL-mage-' + l); for (const t of [0, 1, 2, 3]) await app.runCheat('flag tal:mage:${LANE}.t' + t);`);
  const flags = await run<string[]>(page, `return Object.keys(app.service.view('${id}').character.flags).filter((f) => f.startsWith('tal:'));`);
  expect(flags, 'cờ Trấn Phái đã ghi').toContain(`tal:mage:${LANE}.t3`);
  return id;
}

/** Ghi lại mọi `skillCast` của cảnh đang chơi. */
const watch = (p: Page) => p.evaluate(() => {
  const w = window.__mca!.maze()!.world as any;
  (window as any).__casts = [] as { key: string; seat: number }[];
  if (w.__watched) return;
  w.__watched = true;
  const emit = w.emit.bind(w);
  w.emit = (e: any) => { if (e.type === 'skillCast') (window as any).__casts.push({ key: e.key, seat: e.seat }); return emit(e); };
  void log;
});
const casts = (p: Page, seat: number) => p.evaluate((s) => ((window as any).__casts as { key: string; seat: number }[]).filter((c) => c.seat === s).map((c) => c.key), seat);
const seatOf = (p: Page) => p.evaluate(() => ((window.__mca!.maze() as any).mySeat ?? 0) as number);
const ticks = (p: Page, ms: number) => p.evaluate(() => window.__mca!.maze()!.world.time).then((t) => p.waitForFunction((v) => window.__mca!.maze()!.world.time > v, t + ms, { timeout: 120_000 }));

/** Tung K `n` lần (chiêu đã hồi, đủ mana — dựng trên máy chủ ván); trả về các lần (1..n) có chiêu nối bắn. */
async function castK(me: Page, host: Page, n: number) {
  const seat = await seatOf(me);
  const fired: number[] = [];
  for (let i = 1; i <= n; i++) {
    for (const p of new Set([host, me])) await p.evaluate((s) => { const w = window.__mca!.maze()!.world as any; const h = w.heroes?.[s] ?? w.hero; h.cooldownUntil = {}; h.mana = 999; }, seat);
    const before = (await casts(host, seat)).length;
    await me.keyboard.down('k');
    await me.waitForTimeout(120);
    await me.keyboard.up('k');
    await expect.poll(async () => (await casts(host, seat)).slice(before).includes('K'), { timeout: 60_000, message: `lần tung ${i}` }).toBe(true);
    await ticks(host, 2000);
    if ((await casts(host, seat)).slice(before).some((k) => k !== 'K')) fired.push(i);
    console.log(`tung ${i}: ${(await casts(host, seat)).slice(before).join(',')} lớp ${await host.evaluate((s) => JSON.stringify((window.__mca!.maze()!.world as any).engines?.layers ?? null))}`);
  }
  return fired;
}

const enter = async (p: Page, id: string, level: string) => {
  await run(p, `await app.play('${id}', '${level}');`);
  await p.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l && window.__mca.app.store.get().screen === 'playing', level, { timeout: 120_000 });
  await run(p, `window.__mca.god(true);`);
  expect(await p.evaluate(() => JSON.stringify((window.__mca!.maze()!.world as any).engines?.lanes ?? null)), 'ván đã dựng Lối Phép Kích Phép tầng 3').toMatch(/"kind":"chain","params":\{"threshold":2,"burstMul":2/);
  await watch(p);
};

test.describe('một máy', () => {
  test.beforeEach(() => test.setTimeout(600_000));

  test('TC-103S-1-3: một mình, tầng 3, quái và trùm: 6 lần tung → chiêu nối bắn đúng ở lần 2, 4, 6', async ({ page }) => {
    await newGameByKeyboard(page, 'Bo');
    const id = await mageT3(page);
    for (const level of ['gen:forest:s13', 'boss:forest']) {
      await enter(page, id, level);
      expect(await castK(page, page, 6), level).toEqual([2, 4, 6]);
      await shot(page, `s-1-3_${level.replace(/\W/g, '-')}`);
      await run(page, `await app.endMaze();`);
    }
  });

  test('TC-103S-1-5 một mình: tung lẻ 1 lần rồi rời ván; ván mới: lần 1 không kích, lần 2 kích', async ({ page }) => {
    await newGameByKeyboard(page, 'Bo');
    const id = await mageT3(page);
    await enter(page, id, 'gen:forest:s15a');
    expect(await castK(page, page, 1)).toEqual([]);
    await run(page, `await app.endMaze();`);
    await enter(page, id, 'gen:forest:s15b');
    expect(await castK(page, page, 2)).toEqual([2]);
  });

  for (const [w, h] of [[667, 375], [932, 430]] as const)
    // DỞ: vòng Trấn Phái không có nút «Phép Dồn»; câu tả tầng 3 nằm ở gợi ý chọn Lối (LaneHint), cần dựng bé mua nút vòng. Chưa tính.
    test.fixme(`TC-103S-1-6 ${w}×${h}: mô tả tầng 3 nói «mỗi 2 lần tung», không cắt chữ, không cuộn`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await newGameByKeyboard(page, 'Bo');
      await mageT3(page);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.getByTestId('book-sub-talent').click();
      // Vòng Trấn Phái: nút Lối mang tên tầng; tầng 3 của Phép Kích Phép là «Phép Dồn».
      const tree = page.getByTestId('talent-ring');
      await expect(tree).toBeVisible();
      const seen: string[] = [];
      let text = '';
      // Vòng mở ở Lối kia: đổi Lối (miễn phí ở Làng) nếu chưa thấy.
      for (let lane = 0; lane < 2 && !text; lane++) {
        if (lane) {
          await page.getByTestId('talent-swap').click();
          const ok = page.getByTestId('talent-swap-ok');
          if (await ok.isVisible()) await ok.click();
          await page.waitForTimeout(1000);
        }
        for (const node of await page.locator('[data-testid^="talent-node-loi"]').all()) {
          await node.click({ timeout: 15_000 });
          const name = (await page.getByTestId('talent-node-name').first().innerText()).trim();
          seen.push(name);
          if (name === 'Phép Dồn') {
            text = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
            await shot(page, `s-1-6_${w}`);
            break;
          }
        }
      }
      console.log(`S-1-6 ${w}: nút Lối ${seen.join(' | ')} · ${text}`);
      expect(text, `thấy nút tầng 3 «Phép Dồn» trong ${seen.join(', ')}`).not.toBe('');
      expect.soft(text, 'nói đúng «mỗi 2 lần tung»').toMatch(/(mỗi|cứ) 2 lần (tung|phép)/i);
      const cut = await tree.evaluate((root) => [root, ...root.querySelectorAll<HTMLElement>('*')].filter((e) => {
        const c = getComputedStyle(e);
        return (e as HTMLElement).innerText && ((c.overflow !== 'visible' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)));
      }).map((e) => `${e.className}: ${(e as HTMLElement).innerText.slice(0, 40)}`));
      expect.soft(cut, 'không cắt chữ, không cuộn').toEqual([]);
    });
});

test.describe('nhiều máy', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);

  /** Trễ khứ hồi 220 ms giữa máy này và máy chuyển tiếp. */
  const lag = (p: Page) => p.routeWebSocket(new RegExp(`:${process.env['RELAY_PORT']}`), (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((m) => void setTimeout(() => server.send(m), 110));
    server.onMessage((m) => void setTimeout(() => ws.send(m), 110));
  });

  async function pair(browser: Browser, mageIsHost: boolean) {
    const A = await player(browser, 'Bơ');
    const B = await player(browser, 'Sữa');
    const mage = mageIsHost ? A : B;
    const id = await mageT3(mage.page);
    await run(mage.page, `await app.endMaze?.(); await app.title?.();`).catch(() => {});
    await mage.page.reload();
    await mage.page.waitForFunction(() => !!window.__mca);
    return { A, B, mage, id };
  }

  for (const mageIsHost of [true, false])
    test(`TC-103S-1-4 phòng 2 bé, Pháp Sư là ${mageIsHost ? 'CHỦ' : 'KHÁCH'} (trễ 220 ms): 6 lần tung → kích đúng 3 lần trên cả hai máy`, async ({ browser }) => {
      test.setTimeout(900_000);
      const { A, B, mage } = await pair(browser, mageIsHost);
      await lag(B.page);
      const code = await create(A.page);
      await pick(A.page, 'free');
      await join(B.page, code);
      await A.page.getByTestId('lobby-start').tap();
      for (const p of [A, B]) {
        await p.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.maze()?.world.level.id !== 'village' && window.__mca.maze()!.world.time > 500, null, { timeout: 180_000 });
        await watch(p.page);
      }
      await run(A.page, `window.__mca.god(true);`);
      const other = mage === A ? B : A;
      const seat = await seatOf(mage.page);
      const fired = await castK(mage.page, A.page, 6);
      expect(fired, 'máy chủ ván').toEqual([2, 4, 6]);
      await ticks(A.page, 3000);
      for (const p of [mage, other] as P[]) {
        const keys = await casts(p.page, seat);
        expect.soft(keys.filter((k) => k === 'K').length, `${p === mage ? 'máy Pháp Sư' : 'máy bạn'}: 6 lần tung`).toBe(6);
        expect.soft(keys.filter((k, i) => k !== 'K' && keys[i - 1] === 'K').length, `${p === mage ? 'máy Pháp Sư' : 'máy bạn'}: 3 lần kích`).toBe(3);
      }
      await shot(mage.page, `s-1-4_${mageIsHost ? 'chu' : 'khach'}`);
    });

  test('TC-103S-1-5 phòng 2 bé: tung lẻ 1 lần rồi hết ván, 🔁 vào ván mới: lần 1 không kích, lần 2 kích', async ({ browser }) => {
    test.setTimeout(900_000);
    const { A, B } = await pair(browser, true);
    const code = await create(A.page);
    await pick(A.page, 'free');
    await join(B.page, code);
    await A.page.getByTestId('lobby-start').tap();
    const inRun = async () => {
      for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.maze()?.world.level.id !== 'village' && window.__mca.maze()!.world.time > 500 && window.__mca.app.store.get().screen === 'playing', null, { timeout: 180_000 });
      await run(A.page, `window.__mca.god(true);`);
      await watch(A.page);
    };
    await inRun();
    expect(await castK(A.page, A.page, 1)).toEqual([]);
    await win(A.page);
    await A.page.getByTestId('replay').tap();
    await inRun();
    expect(await castK(A.page, A.page, 2)).toEqual([2]);
  });
});
