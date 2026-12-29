// June · thư viện nhỏ cho ca chơi chung (không phải code sản phẩm): dựng máy, vào phòng, bắt khung WebSocket.
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../../../tools/lan-server.mjs';
import { ALL_TUTORIALS } from '../../../../tests/e2e/helpers';

export type { LanServer };
export { startLanServer };
export const NEW = 'http://localhost:' + (process.env['PW_PORT'] ?? 5468);
export const OLD = 'http://localhost:' + (process.env['PW_OLD'] ?? 5469);
const PARTY_CARDS = ['partyHelp', 'partyRevive'];

export interface Machine {
  ctx: BrowserContext;
  page: Page;
  name: string;
  base: string;
  errors: string[];
  /** Khung WebSocket nhận (đã parse) theo thứ tự. */
  frames: { t: number; m: Record<string, unknown> }[];
  /** Khung điều khiển của relay (không phải tin trò chơi). */
  relay: Record<string, unknown>[];
  charId: string;
}
export const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

export interface MachineOpts {
  base?: string;
  cls?: 'guardian' | 'mage' | 'ranger';
  level?: number;
  flags?: string[];
  size?: { width: number; height: number };
  /** Tắt cờ TALENT_LIVE chỉ ở máy này bằng cách đổi module JSON mà Vite phục vụ (dữ liệu bản phát hành hiện live:true). */
  liveOff?: boolean;
}

export async function machine(browser: Browser, name: string, relay: LanServer, o: MachineOpts = {}): Promise<Machine> {
  const base = o.base ?? NEW;
  const size = o.size ?? { width: 667, height: 375 };
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  if (o.liveOff) await ctx.route(/\/content\/data\/talents\.json/, async (route) => { const res = await route.fetch(); await route.fulfill({ response: res, body: (await res.text()).replace(/export const live = true/, 'export const live = false').replace(/"live": true/, '"live": false') }); });
  const page = await ctx.newPage();
  const m: Machine = { ctx, page, name, base, errors: [], frames: [], relay: [], charId: '' };
  page.on('pageerror', (e) => m.errors.push(String(e)));
  page.on('websocket', (ws) => ws.on('framereceived', (f) => {
    try { const j = JSON.parse(String(f.payload)) as Record<string, unknown>; if (j['t'] === 'm' && j['d']) m.frames.push({ t: Date.now(), m: j['d'] as Record<string, unknown> }); else m.relay.push(j); } catch { /* khung nhị phân */ }
  }));
  const seen = ALL_TUTORIALS.filter((id) => !PARTY_CARDS.includes(id)).concat(PARTY_CARDS);
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, seen);
  await page.goto(base + '/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
  if (o.cls && o.cls !== 'guardian') {
    m.charId = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: '${name}x', classId: '${o.cls}', gender: 'male' }); return c.id;`);
    await app(page, `await app.openBase('${m.charId}', 'bag');`);
  } else await app(page, `app.updateSettings({ cheats: true });`);
  if (o.level) await app(page, `await app.runCheat('level ${o.level}');`);
  for (const f of o.flags ?? []) await app(page, `await app.runCheat('flag ${f}');`);
  await page.goto(`${base}/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 45_000 });
  await page.getByTestId('net-pick-lan').click({ timeout: 30_000 });
  return m;
}

export const tap = (m: Machine, id: string) => m.page.getByTestId(id).tap();

/** A tạo phòng, các máy còn lại vào, A bắt đầu; chờ mọi máy vào ván nối ổn. */
export async function startRoom(host: Machine, guests: Machine[]) {
  await tap(host, 'lobby-create');
  await tap(host, 'create-ok');
  const code = (await host.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const g of guests) await g.page.getByTestId(`room-card-${code}`).click();
  await expect(host.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 20_000 });
  await tap(host, 'lobby-start');
  const all = [host, ...guests];
  for (const p of all) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 40_000 });
  for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 40_000 });
  await host.page.evaluate(() => window.__mca!.partyCalm());
  return code;
}

/** Host: đặt các quái sát nhau quanh bé 0 rồi cho ghế `seat` đánh trúng quái `i` bằng đường sim thật (kích móc cỗ máy). */
export const hostHit = (m: Machine, seat: number, i = 0) =>
  m.page.evaluate(([s, k]) => {
    const w = window.__mca!.maze()!.world as never as { enemies: { alive: boolean; pos: { x: number; y: number }; prev: { x: number; y: number }; uid: number }[]; heroes: { pos: { x: number; y: number } }[]; hitEnemy: (...a: unknown[]) => void };
    const h = w.heroes[0]!.pos;
    const l = w.enemies.filter((x) => x.alive).slice(0, 8);
    l.forEach((e, j) => { e.pos = { x: h.x + 70 + j * 30, y: h.y + 20 }; e.prev = { ...e.pos }; (e as never as { freezeUntil: number }).freezeUntil = 1e12; });
    const e = l[k!]!;
    w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: s });
    return e.uid;
  }, [seat, i] as [number, number]);

/** Các sự kiện `eng` trong mọi khung `snap` đã nhận (kèm số byte JSON của sự kiện). */
export function engEvents(m: Machine, since = 0) {
  const out: { n: number; s: number; k: string; cnt: number; coords: number; bytes: number; frame: number }[] = [];
  m.frames.forEach((f, idx) => {
    if (f.t < since || f.m['k'] !== 'snap') return;
    const ev = (f.m['ev'] as Record<string, unknown>[] | undefined) ?? [];
    for (const e of ev) if (e['type'] === 'eng') out.push({ n: Number(f.m['n']), s: Number(e['s']), k: String(e['k']), cnt: Number(e['n']), coords: (e['p'] as number[]).length / 2, bytes: JSON.stringify(e).length, frame: idx });
  });
  return out;
}

/** Host: dựng sẵn 8 quái máu rất lớn, đứng yên, tụm gần bé 0 (một lần). */
export const prepEnemies = (m: Machine) =>
  m.page.evaluate(() => {
    const w = window.__mca!.maze()!.world as never as { enemies: { alive: boolean; pos: { x: number; y: number }; prev: { x: number; y: number }; hp: number; maxHp: number; defense: number; freezeUntil: number }[]; heroes: { pos: { x: number; y: number } }[] };
    const h = w.heroes[0]!.pos;
    w.enemies.filter((x) => x.alive).slice(0, 8).forEach((e, j) => { e.pos = { x: h.x + 70 + j * 30, y: h.y + 20 }; e.prev = { ...e.pos }; e.hp = e.maxHp = 1e7; e.defense = 0; e.freezeUntil = 1e12; });
    return w.enemies.filter((x) => x.alive).length;
  });

/** Host: trong `secs` giây, mỗi 60 ms cho từng ghế trong `seats` đánh trúng quái số 0 (đường sim thật). */
export const hostLoad = (m: Machine, secs: number, seats: number[], blockSeats: number[] = []) =>
  m.page.evaluate(async ([s, seatList]) => {
    const w = window.__mca!.maze()!.world as never as { enemies: { alive: boolean; pos: { x: number; y: number } }[]; hitEnemy: (...a: unknown[]) => void; heroes: unknown[]; engines: { onBlock(w: unknown, h: unknown): void } | null };
    const end = performance.now() + (s as number) * 1000;
    let n = 0;
    while (performance.now() < end) {
      const e = w.enemies.filter((x) => x.alive)[0]!;
      for (const seat of (seatList as number[][])[0]!) { w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat }); n++; }
      // Khiên Dày Lên chỉ chồng lớp khi bé CHẶN đòn: gọi đúng móc onBlock của cỗ máy (đường sim thật cho heroBlock), 4 lần = ngưỡng nổ T2.
      for (const seat of (seatList as number[][])[1]!) for (let i = 0; i < 4; i++) { w.engines?.onBlock(w, w.heroes[seat]); n++; }
      await new Promise((r) => setTimeout(r, 60));
    }
    return n;
  }, [secs, [seats, blockSeats]] as [number, number[][]]);

/** Máy khách: ghi mọi lần EngineFxView.remote (n, số toạ độ, tầng vẽ, màu) vào window.__remote. */
export const spyRemote = (m: Machine) =>
  m.page.evaluate(() => {
    const fx = window.__mca!.maze()!.engineFx as never as { remote: (ev: { n: number; p: number[] }, st: { color: number; tier: number }) => void };
    const w = window as never as { __remote: { n: number; coords: number; tier: number; color: number }[] };
    w.__remote = [];
    const orig = fx.remote.bind(fx);
    fx.remote = (ev, st) => { w.__remote.push({ n: ev.n, coords: ev.p.length / 2, tier: st.tier, color: st.color }); return orig(ev, st); };
  });
export const remoteCalls = (m: Machine) => m.page.evaluate(() => (window as never as { __remote: { n: number; coords: number; tier: number; color: number }[] }).__remote);
export const engHits = (m: Machine) => m.page.evaluate(() => (window.__mca!.maze()! as never as { engHits: number }).engHits);
export const flagsOf = (m: Machine) => app<string[]>(m.page, `return Object.keys(app.character.flags).filter((f) => /^(tal|mastery):/.test(f)).sort();`);
