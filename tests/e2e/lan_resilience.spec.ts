// US-PARTY-18 · chơi chung ổn định khi chủ phòng bị ẩn/đóng băng tab và khi Wi-Fi giật (giả lập, chưa phải máy thật).
// Relay thật cổng 4180 (tools/lan-server.mjs) + MỖI máy một proxy TCP riêng (giả Wi-Fi: trễ ngẫu nhiên / treo hẳn) + 2 trình duyệt điện thoại
// 667×375 (host) · 932×430. Đóng băng bằng CDP `Page.setWebLifecycleState` (frozen/active); ẩn trang bằng `visibilitychange` (document.hidden giả).
// Ảnh ở <outputDir>/shots/. Chạy: npx playwright test -c <config cổng riêng> --workers=1 tests/e2e/lan_resilience.spec.ts
import { createServer, connect as tcpConnect, type Server, type Socket } from 'node:net';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';


const RELAY_PORT = Number(process.env.LAN_RELAY_PORT ?? 4180);
const HOST_GRACE_MS = 3000;
/** Ân hạn giữ chỗ rút ngắn cho test (máy thật 150 s). */
const GRACE_MS = 20_000;

// ------------------------------------------------------------------ proxy giả Wi-Fi (một máy một proxy)
type Mode = { kind: 'pass' } | { kind: 'jitter'; min: number; max: number } | { kind: 'hole' };
class WifiProxy {
  server!: Server;
  port = 0;
  mode: Mode = { kind: 'pass' };
  private pipes = new Set<{ flush(): void; destroy(): void }>();
  constructor(private target: number) {}
  async start() {
    this.server = createServer((down) => this.onConn(down));
    await new Promise<void>((ok) => this.server.listen(0, '127.0.0.1', ok));
    this.port = (this.server.address() as { port: number }).port;
  }
  set(m: Mode) {
    const wasHole = this.mode.kind === 'hole';
    this.mode = m;
    if (wasHole && m.kind !== 'hole') for (const p of [...this.pipes]) p.flush();
  }
  private onConn(down: Socket) {
    let up: Socket | null = null;
    const held: { dir: 'up' | 'down'; buf: Buffer }[] = [];
    const last = { up: 0, down: 0 };
    let closedWhileHole = false;
    const write = (dir: 'up' | 'down', buf: Buffer) => {
      const m = this.mode;
      if (m.kind === 'hole' || !up) return void held.push({ dir, buf });
      const sock = dir === 'up' ? up : down;
      if (m.kind === 'pass') return void sock.write(buf);
      // Trễ ngẫu nhiên, giữ đúng thứ tự (TCP): mỗi gói ra sau gói trước.
      const at = Math.max(last[dir], Date.now() + m.min + Math.random() * (m.max - m.min));
      last[dir] = at;
      setTimeout(() => !sock.destroyed && sock.write(buf), at - Date.now());
    };
    const openUp = () => {
      up = tcpConnect(this.target, '127.0.0.1');
      up.on('data', (b: Buffer) => write('down', b));
      up.on('close', () => (this.mode.kind === 'hole' ? (closedWhileHole = true) : down.destroy()));
      up.on('error', () => {});
    };
    const pipe = {
      flush: () => {
        if (closedWhileHole) return pipe.destroy();
        if (!up) openUp();
        for (const h of held.splice(0)) write(h.dir, h.buf);
      },
      destroy: () => {
        up?.destroy();
        down.destroy();
        this.pipes.delete(pipe);
      },
    };
    this.pipes.add(pipe);
    down.on('data', (b: Buffer) => write('up', b));
    down.on('close', () => (this.mode.kind === 'hole' ? (closedWhileHole = true) : pipe.destroy()));
    down.on('error', () => {});
    // Wi-Fi treo: kết nối mới "nhận" nhưng không tới relay cho tới khi có mạng.
    if (this.mode.kind !== 'hole') openUp();
  }
  /** Cắt hẳn mọi kết nối đang có (iOS giết socket của trang nền). */
  killAll() {
    for (const p of [...this.pipes]) p.destroy();
  }
  close() {
    this.killAll();
    return new Promise<void>((ok) => this.server.close(() => ok()));
  }
}

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: RELAY_PORT, host: '127.0.0.1', hostGraceMs: HOST_GRACE_MS, graceMs: GRACE_MS });
});
test.afterAll(async () => {
  await relay.close();
});

interface Player {
  ctx: BrowserContext;
  page: Page;
  name: string;
  size: { width: number; height: number };
  proxy: WifiProxy;
}
type PartyView = NonNullable<ReturnType<NonNullable<Window['__mca']>['party']>>;
const view = (p: Player) => p.page.evaluate(() => window.__mca!.party()) as Promise<PartyView | null>;
const shot = (p: Player, name: string) => p.page.screenshot({ path: `${test.info().project.outputDir}/shots/resilience-${p.name}-${p.size.width}x${p.size.height}-${name}.png` });
const setInput = (p: Player, i: { mx?: number; my?: number } | null) =>
  p.page.evaluate((x) => window.__mca!.setInput(x ? { mx: 0, my: 0, attack: false, interact: false, ...x } : null), i);
const noVScroll = (p: Player) => p.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.body.scrollHeight <= innerHeight + 1);
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }): Promise<Player> {
  const proxy = new WifiProxy(RELAY_PORT);
  await proxy.start();
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, [...ALL_TUTORIALS, 'partyHelp', 'partyRevive']);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${proxy.port}`);
  await expect(page.getByTestId('lobby')).toBeVisible();
  await page.getByTestId('net-pick-lan').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  return { ctx, page, name, size, proxy };
}

/** Giả "ẩn trang" như chuyển app: document.hidden = true + visibilitychange (Chrome headless không tự ẩn). */
const setHidden = (p: Player, on: boolean) =>
  p.page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, on);

test('US-PARTY-18: chủ phòng ẩn/đóng băng → cả đội chờ, quay lại chơi tiếp; Wi-Fi trễ/treo → tự nối lại, khớp host; nghỉ quá hạn → đội nghỉ', async ({ browser }) => {
  test.setTimeout(360_000);
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 });
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 });
  const all = [A, B];

  await test.step('sảnh → vào ván 2 người', async () => {
    await A.page.getByTestId('lobby-create').tap();
    await A.page.getByTestId('create-ok').tap(); // ROOM-LOCK-01
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    await B.page.getByTestId(`room-card-${code}`).tap();
    await expect(B.page.getByTestId('lobby-code')).toBeVisible();
    await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
    await A.page.getByTestId('lobby-start').tap();
    for (const p of all) await waitForMaze(p.page);
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
    expect((await Promise.all(all.map(view))).map((v) => v!.role)).toEqual(['host', 'client']);
  });

  await test.step('1 · host bị đóng băng (CDP frozen) quá ân hạn chủ phòng → Sữa thấy ⏸👑 (wait), KHÔNG đổi chủ phòng; host active → chơi tiếp đúng chỗ', async () => {
    const cdp = await A.ctx.newCDPSession(A.page);
    await setHidden(A, true); // trình duyệt thật: ẩn trước rồi mới đóng băng
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'wait', null, { timeout: 5000 });
    const before = (await view(A))!;
    await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
    await B.page.waitForTimeout(HOST_GRACE_MS + 3000);
    const vb = (await view(B))!;
    expect(vb.role).toBe('client');
    expect(vb.net).toBe('wait');
    // ICON-01 #18: netText là Image icon (không còn .text) — ⏸👑 = icon 'crown' đang hiện, net 'wait'.
    expect(await B.page.evaluate(() => { const t = (window.__mca!.hud() as unknown as { netText?: { visible: boolean; getData(k: string): string } }).netText; return t ? { v: t.visible, g: t.getData('glyph'), n: t.getData('net') } : null; })).toEqual({ v: true, g: 'crown', n: 'wait' });
    expect(await noVScroll(B)).toBe(true);
    await shot(B, '1-wait-host');
    await cdp.send('Page.setWebLifecycleState', { state: 'active' });
    await setHidden(A, false);
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'ok', null, { timeout: 10_000 });
    const after = (await view(A))!;
    expect(after.role).toBe('host');
    expect(after.time).toBeGreaterThanOrEqual(before.time);
    expect(after.time).toBeLessThan(before.time + 2500); // sim không chạy lúc đóng băng, không tua bù
    // Đội chơi tiếp: Sữa đi, host thấy.
    const x0 = after.heroes[1]!.x;
    await setInput(B, { mx: 1 });
    await A.page.waitForFunction((x) => Math.abs(window.__mca!.party()!.heroes[1]!.x - x) > 24, x0, { timeout: 10_000 });
    await setInput(B, null);
    await cdp.detach();
  });

  await test.step('2 · host ẩn trang và iOS cắt socket (proxy cắt) → vẫn chờ; hiện lại → tự nối lại bằng token, vẫn là host, hết chờ', async () => {
    await setHidden(A, true);
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'wait', null, { timeout: 5000 });
    A.proxy.killAll();
    await B.page.waitForTimeout(HOST_GRACE_MS + 2000);
    expect((await view(B))!.role).toBe('client');
    expect((await view(B))!.net).toBe('wait');
    await setHidden(A, false);
    await A.page.waitForFunction(() => window.__mca!.party()?.role === 'host' && window.__mca!.party()!.net === 'ok', null, { timeout: 15_000 });
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'ok', null, { timeout: 15_000 });
  });

  await test.step('3 · Wi-Fi giật ở Sữa: trễ ngẫu nhiên 300–1500 ms trong 8 s khi đang đi → hết giật thì khớp host, không lệch', async () => {
    B.proxy.set({ kind: 'jitter', min: 300, max: 1500 });
    await setInput(B, { my: 1 });
    await B.page.waitForTimeout(4000);
    await setInput(B, { mx: -1 });
    await B.page.waitForTimeout(4000);
    await setInput(B, null);
    B.proxy.set({ kind: 'pass' });
    await B.page.waitForTimeout(2500);
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'ok', null, { timeout: 15_000 });
    await A.page.waitForTimeout(500);
    const ha = (await view(A))!.heroes;
    const hb = (await view(B))!.heroes;
    for (const s of [0, 1]) expect(dist(ha[s]!, hb[s]!)).toBeLessThan(48);
  });

  await test.step('4 · Wi-Fi rớt hẳn 12 s ở Sữa (proxy treo + context offline): Sữa tự thấy mất sóng, có mạng lại tự vào lại đúng chỗ, ảnh đầy đủ đè', async () => {
    B.proxy.set({ kind: 'hole' });
    await B.ctx.setOffline(true);
    await B.page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'stalled', null, { timeout: 10_000 });
    await shot(B, '4-wifi-down');
    await B.page.waitForTimeout(12_000 - 3000);
    await B.ctx.setOffline(false);
    B.proxy.set({ kind: 'pass' });
    await B.page.evaluate(() => window.dispatchEvent(new Event('online')));
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'ok', null, { timeout: 30_000 });
    await A.page.waitForFunction(() => !window.__mca!.party()!.heroes[1]!.removed, null, { timeout: 10_000 });
    await B.page.waitForTimeout(800);
    const ha = (await view(A))!.heroes;
    const hb = (await view(B))!.heroes;
    for (const s of [0, 1]) expect(dist(ha[s]!, hb[s]!)).toBeLessThan(48);
    // Điều khiển được tiếp.
    const x0 = ha[1]!.x;
    await setInput(B, { mx: 1 });
    await A.page.waitForFunction((x) => Math.abs(window.__mca!.party()!.heroes[1]!.x - x) > 24, x0, { timeout: 10_000 });
    await setInput(B, null);
    expect((await Promise.all(all.map(view))).map((v) => v!.role)).toEqual(['host', 'client']);
  });

  await test.step('5 · host nghỉ quá thời gian giữ chỗ (đóng băng) → Sữa: 😴 Đội nghỉ rồi, về làng', async () => {
    const cdp = await A.ctx.newCDPSession(A.page);
    await setHidden(A, true);
    await B.page.waitForFunction(() => window.__mca!.party()!.net === 'wait', null, { timeout: 5000 });
    await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
    await expect(B.page.locator('.toasts .toast', { hasText: '😴' })).toBeVisible({ timeout: GRACE_MS + 15_000 });
    await shot(B, '5-team-rest');
    await cdp.send('Page.setWebLifecycleState', { state: 'active' });
    await setHidden(A, false);
    await cdp.detach();
  });

  for (const p of all) {
    await p.ctx.close();
    await p.proxy.close();
  }
});
