// K-260101-122 (AC-101-6-10): khách mất mạng lúc ván thắng, nối lại về Làng riêng, vẫn đi cùng ván kế. Relay LAN cục bộ + proxy TCP để rút mạng.
//   PW_PORT=5486 VITE_ACCOUNT_BASE=http://127.0.0.1:1 npx playwright test tests/e2e/pull_guest101.spec.ts --workers=1
// Trợ lực của bài (không phải thao tác của bé): thắng ván bằng lệnh kết thúc phía chủ; đặt anh hùng đứng cạnh cổng / NPC rồi bấm E.
import { connect, createServer, type Server, type Socket } from 'node:net';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';

const OUT = process.env['SHOT_DIR'] ?? 'test-results/pull-guest101';
const SIZES = [{ width: 667, height: 375 }, { width: 932, height: 430 }];
let relay: LanServer;
test.beforeAll(async () => void (relay = await startLanServer({ port: 0, host: '127.0.0.1' })));
test.afterAll(async () => void (await relay.close()));

interface P { page: Page; name: string; errors: string[] }
async function member(browser: Browser, port: number, name: string, i: number): Promise<P> {
  const ctx = await browser.newContext({ viewport: SIZES[i % 2]!, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto('/?res=1');
  await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 180_000 });
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${port}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('net-pick-lan').click();
  return { page, name, errors };
}
/** Dây mạng của một máy: `cut()` rút, `plug()` cắm lại. */
async function proxy(port: number) {
  const live = new Set<Socket>();
  let down = false;
  const srv: Server = createServer((a) => {
    if (down) return void a.destroy();
    const b = connect(port, '127.0.0.1');
    for (const [x, y] of [[a, b], [b, a]] as const) {
      live.add(x);
      x.on('data', (d) => y.write(d));
      x.on('error', () => y.destroy());
      x.on('close', () => (live.delete(x), y.destroy()));
    }
  });
  await new Promise<void>((r) => srv.listen(0, '127.0.0.1', r));
  const drop = () => { for (const s of live) s.destroy(); };
  return { port: (srv.address() as { port: number }).port, cut: () => ((down = true), drop()), plug: () => void (down = false), close: () => (drop(), srv.close()) };
}
const ev = <T>(p: P, body: string) => p.page.evaluate(`(() => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const level = (p: P) => p.page.evaluate(() => (window.__mca as any).maze()?.world.level.id as string | undefined);
const inMaze = async (p: P) =>
  expect
    .poll(() => level(p).then((id) => !!id && id !== 'village'), { timeout: 120_000, message: `${p.name} vào ván` })
    .toBe(true)
    .catch(async (e) => {
      await p.page.screenshot({ path: `${OUT}/khong-vao-${p.name}.png` });
      throw e;
    });
const inVillage = (p: P) => p.page.waitForFunction(() => (window.__mca as any).maze()?.world.level.id === 'village', null, { timeout: 120_000 });
const char = (p: P) => ev<string>(p, 'const c = app.character; return JSON.stringify([c.gold, c.level, c.exp, c.equipment, Object.keys(app.service.view(c.id).items ? Object.fromEntries(app.service.view(c.id).items) : {}).sort()]);');
async function shot(name: string, ps: P[]) {
  for (const p of ps) {
    const own = p.page.viewportSize()!;
    for (const s of SIZES) {
      await p.page.setViewportSize(s);
      await p.page.waitForTimeout(500);
      await p.page.screenshot({ path: `${OUT}/${name}-${p.name}-${s.width}.png` });
    }
    await p.page.setViewportSize(own);
  }
}
async function room(players: P[]) {
  const [h, ...g] = players as [P, ...P[]];
  await h.page.getByTestId('lobby-create').tap();
  await h.page.getByTestId('create-ok').tap();
  await expect(h.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await h.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const p of g) {
    await p.page.getByTestId(`room-card-${code}`).tap();
    await expect(p.page.getByTestId('lobby-code')).toBeVisible();
  }
  await expect(h.page.getByTestId(`member-${g.length}`)).toBeVisible();
  await expect(h.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 60_000 });
  await h.page.getByTestId('lobby-start').tap();
  for (const p of players) await p.page.waitForFunction(() => !!window.__mca?.maze() && (window.__mca as any).party()?.net === 'ok', null, { timeout: 240_000 });
}
const awayCount = (h: P, n: number) => h.page.waitForFunction((k) => (window.__mca!.app as any).party.session.room.members.filter((m: any) => m.away).length === k, n, { timeout: 60_000 });
async function win(players: P[]) {
  await players[0]!.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
  for (const p of players) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
}
async function backToVillage(p: P, px: { plug(): void }) {
  px.plug();
  await p.page.waitForFunction(() => (window.__mca as any).maze()?.world.level.id === 'village' && !!(window.__mca!.app as any).lobbySess, null, { timeout: 120_000 });
}
const next = async (h: P) => {
  await expect(h.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 60_000 });
  await h.page.getByTestId('new-maze').tap();
};
const heroes = (h: P) => ev<number>(h, 'return window.__mca.maze().world.heroes.filter((x) => !x.removed).length;');

/** Đứng cạnh cổng Rừng, bấm E, mở sảnh (phòng đang giữ). */
async function openLobby(p: P) {
  await p.page.evaluate(() => {
    const w = (window.__mca as any).maze().world;
    const n = w.npcs.find((x: any) => x.kind === 'gate' && x.regionId === 'forest');
    const h = w.heroes[0];
    h.pos.x = h.prev.x = n.tx * 64 + 32;
    h.pos.y = h.prev.y = (n.ty + 1) * 64 + 20;
  });
  const lob = p.page.getByTestId('lobby'), jp = p.page.getByTestId('journey-party');
  await expect(async () => {
    if (!(await lob.isVisible()) && !(await jp.isVisible())) {
      await p.page.keyboard.down('e');
      await p.page.waitForTimeout(700);
      await p.page.keyboard.up('e');
    }
    await expect(lob.or(jp).first()).toBeVisible({ timeout: 5000 });
  }).toPass({ timeout: 60_000 });
  if (await jp.isVisible()) await jp.tap();
  await expect(lob).toBeVisible({ timeout: 30_000 });
  if (await p.page.getByTestId('net-pick-lan').isVisible()) await p.page.getByTestId('net-pick-lan').tap();
}

async function talk(p: P, npcId: string) {
  await p.page.evaluate((id) => {
    const w = (window.__mca as any).maze().world;
    const n = w.npcs.find((x: any) => x.npcId === id);
    const h = w.heroes[0];
    h.pos.x = h.prev.x = n.tx * 64 + 32;
    h.pos.y = h.prev.y = (n.ty + 1) * 64 + 20;
  }, npcId);
  await expect(async () => {
    await p.page.keyboard.down('e');
    await p.page.waitForTimeout(700);
    await p.page.keyboard.up('e');
    expect(await ev(p, 'return app.store.get().screen !== "playing" || !!app.store.get().dialogue;')).toBe(true);
  }).toPass({ timeout: 45_000 });
}

test('V1a · 2 máy: khách đang ở Balo rồi Cửa hàng vẫn được đưa vào ván kế, không mất gì', async ({ browser }) => {
  test.setTimeout(900_000);
  const px = await proxy(relay.port);
  const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, px.port, 'Sua', 1);
  await room([A, B]);
  for (const what of ['balo', 'cuahang'] as const) {
    px.cut();
    await awayCount(A, 1);
    await win([A]);
    // PD-1218 (K-260101-466): đội trưởng còn ở màn thắng thì khách chờ ở màn thắng (ca «o-man-thang» bên dưới). Muốn khách ở Làng
    // (để mở Balo / Cửa hàng) thì đội trưởng về làng trước, rồi bắt đầu ván kế ở sảnh.
    await A.page.getByTestId('victory-village').tap();
    await inVillage(A);
    await backToVillage(B, px);
    if (what === 'balo') await B.page.getByTestId('touch-bag').tap();
    else await talk(B, 'bao');
    await B.page.waitForTimeout(1000);
    const before = await char(B);
    await shot(`v1a-${what}-1-truoc`, [B]);
    const t0 = Date.now();
    await openLobby(A);
    await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 60_000 });
    await A.page.getByTestId('lobby-start').tap();
    await inMaze(A);
    await inMaze(B);
    console.log(`@@ v1a ${what}: khách vào sau ${Date.now() - t0} ms`);
    await A.page.waitForTimeout(6000);
    expect(await char(B)).toBe(before);
    expect(await ev(B, 'return [app.store.get().screen, app.store.get().dialogue, app.party.mySeat];')).toEqual(['playing', null, 1]);
    expect(await heroes(A)).toBe(2);
    await shot(`v1a-${what}-2-vao`, [A, B]);
  }
  expect([...A.errors, ...B.errors]).toEqual([]);
  px.close();
});

test('V1c + V1b · 3 máy: ↩ Về đội khi ván đã chạy; nối lại giữa lúc đếm thì vào luôn', async ({ browser }) => {
  test.setTimeout(900_000);
  const pb = await proxy(relay.port), pc = await proxy(relay.port);
  const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, pb.port, 'Sua', 1), C = await member(browser, pc.port, 'Kem', 0);
  await room([A, B, C]);
  // V1c: C vắng lúc chủ bấm «Đi tiếp»
  pc.cut();
  await awayCount(A, 1);
  await win([A, B]);
  await next(A);
  await inMaze(A);
  await inMaze(B);
  await backToVillage(C, pc);
  await expect(C.page.getByTestId('return-team')).toBeVisible({ timeout: 60_000 });
  await C.page.waitForTimeout(3000);
  expect(await level(C)).toBe('village'); // không tự bị kéo
  const box = (await C.page.getByTestId('return-team').boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await shot('v1c-1-nut', [C]);
  await C.page.getByTestId('return-team').tap();
  await inMaze(C);
  await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(3);
  await C.page.waitForTimeout(5000);
  expect(await level(C)).toBe(await level(A));
  await shot('v1c-2-vao', [A, B, C]);
  // V1b: cả B, C rớt lúc thắng; chủ mở sảnh bấm «Bắt đầu», C nối lại đúng lúc đếm
  pb.cut();
  pc.cut();
  await awayCount(A, 2);
  await win([A]);
  await A.page.getByTestId('victory-village').tap();
  await inVillage(A);
  await backToVillage(B, pb);
  await A.page.evaluate(() => {
    const w = (window.__mca as any).maze().world;
    const n = w.npcs.find((x: any) => x.kind === 'gate' && x.regionId === 'forest');
    const h = w.heroes[0];
    h.pos.x = h.prev.x = n.tx * 64 + 32;
    h.pos.y = h.prev.y = (n.ty + 1) * 64 + 20;
  });
  // Phòng đang giữ nên cổng có thể mở thẳng sảnh, hoặc qua Hành trình → «Cùng bạn».
  const lob = A.page.getByTestId('lobby'), jp = A.page.getByTestId('journey-party');
  await expect(async () => {
    if (!(await lob.isVisible()) && !(await jp.isVisible())) {
      await A.page.keyboard.down('e');
      await A.page.waitForTimeout(700);
      await A.page.keyboard.up('e');
    }
    await expect(lob.or(jp).first()).toBeVisible({ timeout: 5000 });
  }).toPass({ timeout: 60_000 });
  if (await jp.isVisible()) await jp.tap();
  await expect(lob).toBeVisible({ timeout: 30_000 });
  if (await A.page.getByTestId('net-pick-lan').isVisible()) await A.page.getByTestId('net-pick-lan').tap();
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 60_000 });
  // C còn đứng ở ván cũ (mạng đứt); cắm lại ngay khi chủ bắt đầu đếm, giục nối lại để kịp 3 giây trên máy đang tải nặng.
  pc.plug();
  const watch = (p: P, tag: string) => p.page.on('console', (m) => m.text().startsWith('@@') && console.log(tag, m.text()));
  watch(A, 'A');
  await ev(A, 'const s = app.keptLobby ?? app.store; window.__seen = []; return 0;');
  await A.page.getByTestId('lobby-start').tap();
  await ev(C, '(app.party?.session ?? app.keptLobby)?.kick();');
  await inMaze(A);
  const got = await ev<string>(A, 'const r = app.party.session.room; return JSON.stringify({ party: r.party, members: r.members.map((m) => [m.seat, m.away]) });');
  const cState = await ev<string>(C, 'const s = app.party?.session ?? app.keptLobby; return JSON.stringify({ party: !!app.party, level: app.store.get().levelId, conn: s?.connState, phase: s?.room.phase, waiting: s?.room.waiting, can: s?.canReturn });');
  console.log('@@ v1b chủ', got, 'C', cState);
  await inMaze(A);
  await inMaze(B);
  await inMaze(C);
  await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(3);
  await C.page.waitForTimeout(5000);
  await shot('v1b-vao', [A, B, C]);
  expect([...A.errors, ...B.errors, ...C.errors]).toEqual([]);
  pb.close();
  pc.close();
});

test('V1c · sảnh: bé mở sảnh lúc ván đang chạy thấy ↩, chạm thì vào giữa ván', async ({ browser }) => {
  test.setTimeout(600_000);
  const pc = await proxy(relay.port);
  const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, relay.port, 'Sua', 1), C = await member(browser, pc.port, 'Kem', 0);
  await room([A, B, C]);
  pc.cut();
  await awayCount(A, 1);
  await win([A, B]);
  await next(A);
  await inMaze(A);
  await backToVillage(C, pc);
  await expect(C.page.getByTestId('return-team')).toBeVisible({ timeout: 60_000 });
  await C.page.evaluate(() => {
    const w = (window.__mca as any).maze().world;
    const n = w.npcs.find((x: any) => x.kind === 'gate' && x.regionId === 'forest');
    const h = w.heroes[0];
    h.pos.x = h.prev.x = n.tx * 64 + 32;
    h.pos.y = h.prev.y = (n.ty + 1) * 64 + 20;
  });
  const lob = C.page.getByTestId('lobby'), jp = C.page.getByTestId('journey-party');
  await expect(async () => {
    if (!(await lob.isVisible()) && !(await jp.isVisible())) {
      await C.page.keyboard.down('e');
      await C.page.waitForTimeout(700);
      await C.page.keyboard.up('e');
    }
    await expect(lob.or(jp).first()).toBeVisible({ timeout: 5000 });
  }).toPass({ timeout: 60_000 });
  if (await jp.isVisible()) await jp.tap();
  await expect(lob).toBeVisible({ timeout: 30_000 });
  if (await C.page.getByTestId('net-pick-lan').isVisible()) await C.page.getByTestId('net-pick-lan').tap();
  const btn = lob.getByTestId('return-team');
  await expect(btn).toBeVisible({ timeout: 60_000 });
  const box = (await btn.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  expect(await C.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  await shot('v1c-sanh-1-nut', [C]);
  await btn.tap();
  await inMaze(C);
  await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(3);
  expect([...A.errors, ...B.errors, ...C.errors]).toEqual([]);
  pc.close();
});

// K-260101-147 (TC 6-10-17): phòng HAI bé, khách vắng lúc chủ bấm ván kế. Chủ chơi ngay, phòng còn; khách trở lại thì ↩.
const againSolo = async (h: P) => {
  await expect(h.page.getByTestId('new-maze')).not.toHaveAttribute('data-next', 'wait', { timeout: 60_000 });
  await h.page.getByTestId('new-maze').tap();
};
test('K-147 · 2 máy: khách mất mạng lúc thắng, chủ «Đi tiếp» hai lần, khách nối lại bấm ↩ vào giữa ván', async ({ browser }) => {
  test.setTimeout(900_000);
  const px = await proxy(relay.port);
  const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, px.port, 'Sua', 1);
  await room([A, B]);
  const before = await char(B);
  px.cut();
  await awayCount(A, 1);
  await win([A]);
  await A.page.waitForTimeout(5000);
  await shot('k147-1-chu-man-thang', [A]);
  const t0 = Date.now();
  await againSolo(A);
  await inMaze(A);
  console.log(`@@ k147: chủ vào ván sau ${Date.now() - t0} ms`);
  await A.page.waitForTimeout(3000);
  await shot('k147-2-chu-choi-cho', [A]);
  const alone = await ev(A, 'return [window.__mca.maze().world.heroes.filter((x) => !x.removed).length, app.party ? app.party.session.room.members.length : 0];');
  console.log(`@@ k147: [anh hùng, ghế trong phòng] = ${JSON.stringify(alone)}`);
  // Thắng thêm một ván một mình rồi đi tiếp: khách vẫn phải là bé của đội.
  if ((alone as number[])[1] === 2) {
    await win([A]);
    await againSolo(A);
    await inMaze(A);
  }
  px.plug();
  await B.page.waitForTimeout(20_000);
  await shot('k147-3-khach-noi-lai', [B]);
  await expect(B.page.getByTestId('return-team')).toBeVisible({ timeout: 60_000 });
  expect(alone).toEqual([1, 2]);
  await B.page.getByTestId('return-team').tap();
  await inMaze(B);
  await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(2);
  await B.page.waitForTimeout(5000);
  expect(await level(B)).toBe(await level(A));
  expect(await ev(B, 'return app.party.mySeat;')).toBe(1);
  expect(await char(B)).toBe(before);
  await shot('k147-4-vao', [A, B]);
  expect([...A.errors, ...B.errors]).toEqual([]);
  px.close();
});

// TC 6-10-6 và 6-10-16: 3 máy. Màu của bé = màu thẻ tên trên đầu (số chấm đi cùng một chỗ tính).
const looks = (p: P) => p.page.evaluate(() => Object.fromEntries((window.__mca as any).maze().marks.tags.map((t: any) => [t.text, t.style.color])) as Record<string, string>);
test('TC 6-10-6 + 6-10-16 · 3 máy: đi cùng ván kế giữ đúng màu, kể cả khi bé ghế thấp hơn vắng', async ({ browser }) => {
  test.setTimeout(900_000);
  const pb = await proxy(relay.port), pc = await proxy(relay.port);
  const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, pb.port, 'Sua', 1), C = await member(browser, pc.port, 'Kem', 0);
  await room([A, B, C]);
  await A.page.waitForTimeout(3000);
  const first = await looks(A);
  expect(new Set(Object.values(first)).size).toBe(3);
  // Ca 6: B nối đủ, chờ ở màn thắng; C rớt lúc thắng, nối lại thì cũng chờ đội trưởng ở màn thắng (PD-1218).
  pc.cut();
  await awayCount(A, 1);
  await win([A, B]);
  pc.plug();
  await expect(C.page.getByTestId('victory-wait-lead')).toBeVisible({ timeout: 60_000 });
  const before = await char(C);
  await next(A);
  // Màn thắng cũ còn cảnh mê cung cũ phía sau: chờ chủ thật sự vào ván mới rồi mới đếm anh hùng.
  await expect.poll(() => ev(A, 'return app.store.get().screen === "playing" && !!window.__mca.maze()?.world;'), { timeout: 120_000 }).toBe(true);
  for (const p of [A, B, C]) await inMaze(p);
  await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(3);
  await C.page.waitForTimeout(6000);
  expect(await char(C)).toBe(before);
  for (const p of [A, B, C]) expect(await looks(p), p.name).toEqual(first);
  expect(await ev(C, 'return [app.party.mySeat, app.store.get().screen];')).toEqual([2, 'playing']);
  // Ca 16: B vắng lúc chủ bấm; C nối đủ, đang chờ ở màn thắng.
  pb.cut();
  pc.cut();
  await awayCount(A, 2);
  await win([A]);
  pc.plug();
  await expect(C.page.getByTestId('victory-wait-lead')).toBeVisible({ timeout: 60_000 });
  await next(A);
  // Màn thắng cũ còn cảnh mê cung cũ phía sau: chờ chủ thật sự vào ván mới rồi mới đếm anh hùng.
  await expect.poll(() => ev(A, 'return app.store.get().screen === "playing" && !!window.__mca.maze()?.world;'), { timeout: 120_000 }).toBe(true);
  await inMaze(A);
  await inMaze(C);
  await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(2);
  await C.page.waitForTimeout(6000);
  await shot('ca16-vao', [A, C]);
  console.log(`@@ ca16: ván 1 ${JSON.stringify(first)} · chủ ${JSON.stringify(await looks(A))} · Kem ${JSON.stringify(await looks(C))}`);
  for (const p of [A, C]) expect(await looks(p), p.name).toEqual({ Bo: first['Bo'], Kem: first['Kem'] });
  expect([...A.errors, ...B.errors, ...C.errors]).toEqual([]);
  pb.close();
  pc.close();
});

// TC 6-10-11: rút mạng lần nữa đúng lúc đang đếm 3-2-1 (đường sảnh «Bắt đầu»).
test('TC 6-10-11 · 3 máy: rớt giữa lúc đếm thì chủ và bạn vẫn vào đúng giờ; nối lại thấy ↩, vào đúng ghế', async ({ browser }) => {
  test.setTimeout(900_000);
  const pb = await proxy(relay.port), pc = await proxy(relay.port);
  const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, pb.port, 'Sua', 1), C = await member(browser, pc.port, 'Kem', 0);
  await room([A, B, C]);
  // B, C rớt lúc thắng để «Về làng» không kéo cả đội vào làng chung (K-223); nối lại thì ai ở Làng nấy.
  pb.cut();
  pc.cut();
  await awayCount(A, 2);
  await win([A]);
  await A.page.getByTestId('victory-village').tap();
  await inVillage(A);
  await backToVillage(B, pb);
  await backToVillage(C, pc);
  await openLobby(A);
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 60_000 });
  await A.page.getByTestId('lobby-start').tap();
  await C.page.waitForTimeout(700);
  pc.cut(); // đang đếm (khoảng số 2)
  await inMaze(A);
  await inMaze(B);
  expect(await heroes(A)).toBeLessThanOrEqual(3);
  await A.page.waitForTimeout(3000);
  pc.plug();
  await expect(C.page.getByTestId('return-team').first()).toBeVisible({ timeout: 90_000 });
  await C.page.getByTestId('return-team').first().tap();
  await inMaze(C);
  await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(3);
  await C.page.waitForTimeout(5000);
  expect(await level(C)).toBe(await level(A));
  expect(await ev(C, 'return app.party.mySeat;')).toBe(2);
  await shot('ca11-vao', [A, C]);
  expect([...A.errors, ...B.errors, ...C.errors]).toEqual([]);
  pb.close();
  pc.close();
});

// K-260101-466 (PD-1218, AC-101-6-10): khách mất mạng đúng lúc thắng rồi cắm lại thì đi theo đội, không kẹt ở màn thắng cũ.
for (const cap of ['o-man-thang', 've-lang', 'da-vao-van-moi'] as const)
  test(`K-466 ${cap} · 2 máy: khách nối lại sau khi thắng lúc mất mạng`, async ({ browser }) => {
    test.setTimeout(400_000);
    const px = await proxy(relay.port);
    const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, px.port, 'Sua', 1);
    await room([A, B]);
    px.cut();
    await awayCount(A, 1);
    await win([A]);
    if (cap === 've-lang') {
      await A.page.getByTestId('victory-village').tap();
      await inVillage(A);
    }
    if (cap === 'da-vao-van-moi') {
      await againSolo(A);
      await inMaze(A);
    }
    px.plug();
    if (cap === 'o-man-thang') {
      await expect(B.page.getByTestId('victory-wait-lead')).toBeVisible({ timeout: 60_000 });
      await expect(B.page.getByTestId('victory-leave')).toBeVisible();
      await next(A);
      await inMaze(B);
    } else {
      await inVillage(B);
      await expect(B.page.getByTestId('victory')).toHaveCount(0);
      if (cap === 'da-vao-van-moi') {
        await B.page.getByTestId('return-team').tap();
        await inMaze(B);
        await expect.poll(() => heroes(A), { timeout: 30_000 }).toBe(2);
      }
    }
    expect([...A.errors, ...B.errors]).toEqual([]);
    px.close();
  });

// K-260101-493 · TC-103W-1-4, AC-101-6-12 (PD-1228): đội trưởng rời màn thắng bằng đường khác; khách được chờ, 🚪 bấm được, thưởng đúng một lần.
// Đội trưởng không có nút 🚪 ở màn thắng: «đường khác» (a) là «Đổi người chơi», (b) là đóng app.
const purse = (p: P) => ev<{ gold: number; exp: number; level: number; grants: number }>(p, 'const c = app.character; const v = app.service.view(c.id); return { gold: c.gold, exp: c.exp, level: c.level, grants: [...v.grants.keys()].filter((k) => /^(run|ff|story):/.test(k)).length };');
for (const how of ['doi-nguoi-choi', 'dong-app'] as const)
  test(`TC-103W-1-4 ${how} · 2 máy: khách cắm lại, chờ tới 170 s, 🚪 bấm được thì về Làng, thưởng đúng một lần`, async ({ browser }) => {
    test.setTimeout(600_000);
    const px = await proxy(relay.port);
    const A = await member(browser, relay.port, 'Bo', 0), B = await member(browser, px.port, 'Sua', 1);
    await room([A, B]);
    const id = await ev<string>(B, 'return app.store.get().charId;');
    const before = await ev<number>(B, 'return app.character.gold;');
    px.cut();
    await awayCount(A, 1);
    await win([A]);
    if (how === 'doi-nguoi-choi') await A.page.getByTestId('victory-switch').tap();
    else await A.page.context().close();
    px.plug();
    await B.page.waitForTimeout(170_000);
    const leave = B.page.getByTestId('victory-leave');
    if (await B.page.getByTestId('victory').isVisible()) {
      const lead = B.page.getByTestId('new-maze');
      if (await lead.isVisible()) await expect(lead).toBeEnabled();
      else {
        await expect(leave).toBeVisible();
        await leave.tap();
        await B.page.getByTestId('victory-leave-yes').tap();
        await inVillage(B);
      }
    }
    const once = await purse(B);
    expect(once.gold, 'có thưởng ván vừa thắng').toBeGreaterThan(before);
    expect(once.grants).toBeGreaterThan(0);
    await B.page.reload();
    await B.page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title', null, { timeout: 180_000 });
    await ev(B, `return app.service.openCharacter('${id}');`);
    await ev(B, `app.store.set({ charId: '${id}' });`);
    expect(await purse(B), 'mở lại: không mất, không nhân đôi').toEqual(once);
    expect([...B.errors, ...(how === 'doi-nguoi-choi' ? A.errors : [])]).toEqual([]);
    px.close();
  });
