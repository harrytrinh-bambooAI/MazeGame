import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { newGameByKeyboard, skipTutorials, waitForMaze, submitCreate } from './helpers';

// US-090-9/10 · chuỗi Lời Nhắn L1–L5 (TC-090-10-6, 10-7, 10-12, X-16). Cờ `questChains.live` bật trong trang (mặc định tắt).
test.setTimeout(240_000);

/** Vùng chơi ván của bước 1, 2, 3 mỗi chuỗi (bước ở làng chơi ở vùng đích). */
const PLAY: Record<string, string[]> = {
  L1: ['forest', 'forest', 'forest'],
  L2: ['forest', 'crystal_mine', 'forest'],
  L3: ['crystal_mine', 'mist_swamp', 'crystal_mine'],
  L4: ['mist_swamp', 'gear_citadel', 'mist_swamp'],
  L5: ['gear_citadel', 'sun_moon_castle', 'sun_moon_castle'],
};
const VARIANT: Record<string, string[]> = {
  L1: ['find_key', 'trap_corridor', 'find_key'],
  L2: ['trap_corridor', 'escort', 'trap_corridor'],
  L3: ['find_key', 'find_key', 'find_key'],
  L4: ['trap_corridor', 'stabilize', 'trap_corridor'],
  L5: ['trap_corridor', 'trap_corridor', 'trap_corridor'],
};

async function start(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Chuoi');
  await page.evaluate(() => {
    window.__mca!.app.content.questChains.live = true;
  });
  return errors;
}
const cheat = (page: Page, ops: unknown[]) => page.evaluate((o) => window.__mca!.app.cmd('cheat.apply', { ops: o }), ops);
const flags = (page: Page) => page.evaluate(() => Object.keys(window.__mca!.app.character!.flags).filter((f) => f.startsWith('qchain:') || f.startsWith('title:')));

/** Vào ván mới ở vùng (do newMazeId chọn), trả bước chuỗi của ván và mẫu nhiệm vụ đầu. */
async function enter(page: Page, region: string) {
  const id = await page.evaluate(async (r) => {
    const a = window.__mca!.app;
    const levelId = a.newMazeId(r);
    await a.play(a.character!.id, levelId);
    return levelId;
  }, region);
  await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l || window.__mca?.app.store.get().levelId === l, id, { timeout: 60_000 });
  await page.waitForFunction(() => !!window.__mca?.maze()?.world.quests.length, null, { timeout: 30_000 });
  return id;
}

/** Làm xong nhiệm vụ đầu của ván (sự kiện questComplete như sim phát) rồi thắng ván. Sự kiện exitReached chỉ được xử lý ở khung hình kế tiếp: máy tải 35+ khung thưa, đo 5–11 s (cả nền v0.9.2) → chờ 30 s như waitForMaze. */
async function finish(page: Page, win: boolean) {
  await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    const q = w.quests[0]!;
    w.emit({ type: 'questComplete', questId: q.group?.id ?? q.id, templateId: q.group?.templateId ?? q.templateId, difficulty: q.difficulty, name: q.name, seat: 0, credit: [0] });
  });
  if (!win) return;
  await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'win' }));
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen), { timeout: 30_000 }).toBe('victory');
}

// Mỗi chuỗi một ca (3 ván/ca, ≈ 1–2 phút): bản cũ làm cả 15 ván trong MỘT ca 240 s, tải máy 40+ (mỗi thắng ván chờ khung hình 5–11 s) thì hết giờ dù không có lỗi.
// Ca L(n) bật sẵn cờ qchain của các chuỗi trước (cheat flag), nên chuỗi L(n) mở đúng như khi làm tuần tự; cờ danh hiệu (title:) KHÔNG bật sẵn — phải do ván cuối L5 cấp.
const IDS = Object.keys(PLAY);
for (const [n, id] of IDS.entries()) {
  test(`TC-090-10-6/7/12 · làm ${id} từng bước (thắng ván): cờ qchain ghi tuần tự, thưởng một lần${id === 'L5' ? ', cosmetic L5, làm lại không có bước chuỗi' : ''}`, async ({ page }) => {
    const errors = await start(page);
    const prior = IDS.slice(0, n).flatMap((p) => [1, 2, 3].map((st) => ({ op: 'flag', flag: `qchain:${p}:${st}` })));
    await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }, { op: 'regions' }, ...prior]);
    for (let step = 1; step <= 3; step++) {
      await enter(page, PLAY[id]![step - 1]!);
      const first = await page.evaluate(() => window.__mca!.maze()!.world.quests[0]!.group?.templateId ?? window.__mca!.maze()!.world.quests[0]!.templateId);
      expect(first, `${id}:${step} mẫu bước`).toBe(VARIANT[id]![step - 1]);
      const before = await page.evaluate(() => window.__mca!.app.character!.gold);
      await finish(page, true);
      await expect.poll(() => flags(page), { message: `${id}:${step} cờ`, timeout: 30_000 }).toContain(`qchain:${id}:${step}`);
      expect(await page.evaluate(() => window.__mca!.app.character!.gold)).toBeGreaterThan(before);
      if (step < 3) expect(await flags(page)).not.toContain(`qchain:${id}:${step + 1}`);
    }
    if (id === 'L5') {
      const f = await flags(page);
      expect(f.filter((x) => x.startsWith('qchain:')).sort()).toEqual(IDS.flatMap((c) => [1, 2, 3].map((st) => `qchain:${c}:${st}`)).sort());
      expect(f).toContain('title:nguoi_chuyen_thu');
      // Làm lại: không còn bước chuỗi nào, không cờ mới.
      await enter(page, 'forest');
      const names = await page.evaluate(() => window.__mca!.maze()!.world.quests.map((q) => q.group?.templateId ?? q.templateId));
      expect(names.length).toBeGreaterThan(0);
      expect(await flags(page)).toEqual(f);
    }
    expect(errors).toEqual([]);
  });
}

test('AC-090-8-4 · làm xong nhiệm vụ nhưng không thắng ván: không ghi cờ, bước vẫn mở lại', async ({ page }) => {
  const errors = await start(page);
  await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }]);
  await enter(page, 'forest');
  expect(await page.evaluate(() => window.__mca!.maze()!.world.quests[0]!.group?.templateId ?? window.__mca!.maze()!.world.quests[0]!.templateId)).toBe('find_key');
  await finish(page, false);
  await page.waitForTimeout(500);
  expect(await flags(page)).toEqual([]);
  await enter(page, 'forest');
  expect(await page.evaluate(() => window.__mca!.maze()!.world.quests[0]!.group?.templateId ?? window.__mca!.maze()!.world.quests[0]!.templateId)).toBe('find_key'); // vẫn bước 1
  expect(errors).toEqual([]);
});

test('TC-090-X-16 · chuỗi mở dần theo mốc thật: MQ01-01 → hạ boss Rừng/Mỏ/Đầm/Thành Cổ', async ({ page }) => {
  const errors = await start(page);
  const open = () =>
    page.evaluate(async () => {
      const path = '/src/domain/quest/chain.ts'; // vite dev phục vụ mã nguồn
      const m = (await import(/* @vite-ignore */ path)) as typeof import('../../src/domain/quest/chain');
      const a = window.__mca!.app;
      return a.content.questChains.chains.filter((c) => m.nextStep(a.content, a.character!, c.id) !== null).map((c) => c.id);
    });
  expect(await open()).toEqual([]);
  await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }]);
  expect(await open()).toEqual(['L1']);
  const route: [string, string, string][] = [['moss_bear', 'crystal_mine', 'L2'], ['crystal_crab', 'mist_swamp', 'L3'], ['giant_mushroom', 'gear_citadel', 'L4'], ['mech_knight', 'sun_moon_castle', 'L5']];
  const want = ['L1'];
  for (const [boss, next, chain] of route) {
    await cheat(page, [{ op: 'flag', flag: `boss:${boss}` }, { op: 'flag', flag: `region_gate:${next}` }]);
    expect(await open(), `trước khi rời ${next}`).toEqual(want); // cờ chờ chưa mở vùng
    await page.evaluate(() => window.__mca!.app.cmd('region.leave', { confirm: true }));
    want.push(chain);
    expect(await open(), `sau khi mở ${next}`).toEqual(want);
  }
  expect(errors).toEqual([]);
});

test('Ben b301 #2 · tải lại giữa ván rồi chơi tiếp: bước chuỗi (đã làm xong nhiệm vụ) vẫn nhận thưởng chuỗi', async ({ page }) => {
  const errors = await start(page);
  await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }]);
  await enter(page, 'forest');
  await finish(page, false); // xong nhiệm vụ bước 1, chưa thắng
  // Ghi lượt dở là bất đồng bộ (máy tải ~40: đo 1,4–1,8 s): chờ đúng lượt dở đã ghi xong kèm bước chuỗi, không chờ cứng.
  await page.evaluate(() => window.__mca!.maze()!.saveProgress());
  await expect
    .poll(() => page.evaluate(() => !!(window.__mca!.app.activeMaze(window.__mca!.app.character!.id)?.state as { chain?: { done?: boolean } } | undefined)?.chain?.done), { timeout: 30_000 })
    .toBe(true);
  // Mất trí nhớ trong bộ nhớ như tải lại: resumeMaze đọc lượt dở đã lưu.
  await page.evaluate(() => {
    const a = window.__mca!.app as unknown as { chainRuns: Map<string, unknown>; chainDone: Set<string> };
    a.chainRuns.clear();
    a.chainDone.clear();
  });
  await page.evaluate(() => window.__mca!.app.resumeMaze(window.__mca!.app.character!.id));
  await page.waitForFunction(() => !!window.__mca?.maze()?.world.quests.length, null, { timeout: 60_000 });
  const before = await page.evaluate(() => window.__mca!.app.character!.gold);
  await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'win' }));
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen), { timeout: 30_000 }).toBe('victory');
  await expect.poll(() => flags(page), { timeout: 30_000 }).toContain('qchain:L1:1');
  expect(await page.evaluate(() => window.__mca!.app.character!.gold)).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});

// US-090-10 · Trạm nhiệm vụ có ô chọn chuỗi Lời Nhắn (TC-090-12-5, TC-090-1-4 phần Trạm, TC-090-8-7 phần Trạm).
const SIZES = [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
] as const;
for (const size of SIZES) {
  test(`Trạm nhiệm vụ ${size.width}×${size.height} · ô chuỗi: biểu tượng trước chữ, nút ≥ 44, không cuộn dọc, bấm vào ván có bước chuỗi`, async ({ page }) => {
    await page.setViewportSize(size);
    const errors = await start(page);
    await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }]);
    const openStation = async (npc: string) => {
      await page.evaluate((n) => window.__mca!.app.openStation(n), npc);
      await expect(page.getByTestId('station')).toBeVisible();
    };
    const chainBtn = () => page.getByTestId('station-chain');
    const showChain = async () => {
      const tab = page.getByTestId('station-chain-tab');
      if (await tab.count()) await tab.click();
    };
    // Cờ tắt: Trạm không có ô chuỗi dù đủ điều kiện (TC-090-8-7).
    await page.evaluate(() => (window.__mca!.app.content.questChains.live = false));
    await openStation('bear');
    await expect(chainBtn()).toHaveCount(0);
    await expect(page.getByTestId('station-chain-tab')).toHaveCount(0);
    await page.evaluate(() => window.__mca!.app.closeStation());
    await page.evaluate(() => (window.__mca!.app.content.questChains.live = true));
    // Trạm vùng chưa có chuỗi mở (Mỏ): không ô chuỗi.
    await openStation('da');
    await expect(chainBtn()).toHaveCount(0);
    await page.evaluate(() => window.__mca!.app.closeStation());
    // Trạm Rừng: L1 bước 1.
    await openStation('bear');
    await showChain();
    await expect(chainBtn()).toBeVisible();
    await expect(chainBtn()).toHaveAttribute('data-chain', 'L1');
    await expect(chainBtn()).toHaveAttribute('data-step', '1');
    const lay = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="station-chain"]') as HTMLElement;
      const first = b.firstElementChild as HTMLElement;
      const r = b.getBoundingClientRect();
      const scrollers = [...document.querySelectorAll<HTMLElement>('[data-testid="station"], [data-testid="station"] *')].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1);
      return { iconFirst: first.getAttribute('aria-hidden') === 'true' && (first.textContent ?? '').trim().length > 0, w: r.width, h: r.height, doc: document.documentElement.scrollHeight - innerHeight, scrollers: scrollers.length };
    });
    expect(lay.iconFirst, 'biểu tượng đứng trước chữ').toBe(true);
    expect(lay.h).toBeGreaterThanOrEqual(44);
    expect(lay.w).toBeGreaterThanOrEqual(44);
    expect(lay.doc).toBeLessThanOrEqual(0);
    expect(lay.scrollers, 'không vùng cuộn dọc').toBe(0);
    await chainBtn().click();
    await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'playing' && !!window.__mca?.maze()?.world.quests.length, null, { timeout: 60_000 });
    expect(await page.evaluate(() => window.__mca!.app.store.get().levelId)).toMatch(/^gen:forest:/);
    const q0 = await page.evaluate(() => {
      const q = window.__mca!.maze()!.world.quests[0]!;
      return { t: q.group?.templateId ?? q.templateId, d: q.difficulty };
    });
    expect(q0).toEqual({ t: 'find_key', d: 'medium' });
    await finish(page, true);
    await expect.poll(() => flags(page), { timeout: 30_000 }).toContain('qchain:L1:1');
    // Về Trạm: chuỗi sang bước 2.
    await page.evaluate(() => window.__mca!.app.enterVillage(window.__mca!.app.character!.id));
    await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true, null, { timeout: 30_000 });
    await openStation('bear');
    await showChain();
    await expect(chainBtn()).toHaveAttribute('data-step', '2');
    expect(errors).toEqual([]);
  });
}

// US-090-11 · chuỗi trong chơi chung LAN (TC-090-11-1, 11-2, X-7, 10-8).
test.describe('LAN', () => {
  let relay: LanServer;
  test.beforeAll(async () => {
    relay = await startLanServer({ port: 0, host: '127.0.0.1' });
  });
  test.afterAll(async () => {
    await relay.close();
  });

  const gold = (p: Page) => p.evaluate(() => window.__mca!.app.character!.gold);
  async function player(browser: Browser, name: string, size: { width: number; height: number }, hasChain: boolean) {
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill(name);
    await submitCreate(page);
    await waitForMaze(page);
    if (hasChain) {
      await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }]);
      await page.evaluate(() => (window.__mca!.app as unknown as { service: { backupNow(): Promise<unknown> } }).service.backupNow());
    }
    await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await page.waitForFunction(() => !!window.__mca?.app);
    await page.evaluate(() => (window.__mca!.app.content.questChains.live = true));
    await page.getByTestId('net-pick-lan').click();
    return { ctx, page };
  }

  test('TC-090-11-1/11-2/X-7/10-8 · A, B có L1 và C chưa: A và B ghi qchain:L1:1, mỗi bé nhận đúng một thưởng chuỗi; C nhận thưởng hợp đồng thường, không cờ chuỗi', async ({ browser }) => {
    test.setTimeout(240_000);
    const A = await player(browser, 'Bo', { width: 667, height: 375 }, true);
    const B = await player(browser, 'Sua', { width: 932, height: 430 }, true);
    const C = await player(browser, 'Kem', { width: 667, height: 375 }, false);
    const all = [A, B, C];
    const errors: string[] = [];
    for (const p of all) p.page.on('pageerror', (e) => errors.push(e.message));
    await A.page.getByTestId('lobby-create').tap();
    await A.page.getByTestId('create-ok').tap();
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    for (const p of [B, C]) {
      await p.page.getByTestId(`room-card-${code}`).click();
      await expect(p.page.getByTestId('lobby-code')).toBeVisible();
    }
    await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
    await A.page.getByTestId('lobby-start').tap();
    for (const p of all) await p.page.waitForFunction(() => !!window.__mca?.maze() && window.__mca!.party()?.net === 'ok', null, { timeout: 60_000 });
    for (const p of all) await p.page.waitForFunction(() => !!window.__mca?.maze()?.world.quests.length, null, { timeout: 30_000 });
    const first = await A.page.evaluate(() => {
      const q = window.__mca!.maze()!.world.quests[0]!;
      return { t: q.group?.templateId ?? q.templateId, d: q.difficulty };
    });
    expect(first).toEqual({ t: 'find_key', d: 'medium' }); // host có L1 → bước 1 đứng đầu
    const before = await Promise.all(all.map((p) => gold(p.page)));
    // Mỗi máy ghi nhận làm xong nhiệm vụ đầu (như sim phát), rồi host kết thúc ván thắng.
    for (const p of all) {
      await p.page.evaluate(() => {
        const w = window.__mca!.maze()!.world;
        const q = w.quests[0]!;
        w.emit({ type: 'questComplete', questId: q.group?.id ?? q.id, templateId: q.group?.templateId ?? q.templateId, difficulty: q.difficulty, name: q.name, seat: 0, credit: [0, 1, 2] });
      });
    }
    // Chờ các máy xử lý xong sự kiện: A, B ghi nhớ bước chuỗi đã làm; C nhận thưởng hợp đồng thường.
    for (const p of [A, B]) await p.page.waitForFunction(() => (window.__mca!.app as unknown as { chainDone: Set<string> }).chainDone.size > 0, null, { timeout: 15_000 });
    await expect.poll(async () => (await gold(C.page)) - before[2]!, { timeout: 15_000 }).toBeGreaterThan(0);
    await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
    for (const p of all) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => flags(B.page), { timeout: 15_000 }).toContain('qchain:L1:1');
    await expect.poll(() => flags(A.page), { timeout: 15_000 }).toContain('qchain:L1:1');
    const f = await Promise.all(all.map((p) => flags(p.page)));
    expect(f[0]).toContain('qchain:L1:1');
    expect(f[1]).toContain('qchain:L1:1'); // B nhận dù không phải host
    expect(f[2].filter((x) => x.startsWith('qchain:'))).toEqual([]); // C chưa mở L1
    const d = (await Promise.all(all.map((p) => gold(p.page)))).map((g, i) => g - before[i]!);
    expect(d[0]).toBeGreaterThan(0);
    expect(d[1]).toBe(d[0]); // cùng một thưởng chuỗi, không nhận đôi
    expect(d[2]).toBeGreaterThan(0); // C: thưởng hợp đồng thường
    // Nhận lại cùng bước = trùng, không thưởng thêm.
    for (const p of [A, B]) {
      const dup = await p.page.evaluate(() => window.__mca!.app.claim({ kind: 'chain', key: 'qchain:L1:1', chainId: 'L1', step: 1 }));
      expect(!dup || dup.duplicate).toBe(true);
    }
    expect(errors).toEqual([]);
    for (const p of all) await p.ctx.close();
  });
});
