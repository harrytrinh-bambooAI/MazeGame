// K-251229-361 · US-092-12 HUD đội 6 bé (AC-092-12-1..7, FC-12-8, AC-092-11-6/-11-11c ⏳) + luật 14 (thẻ tên không chồng chữ).
// 6 trình duyệt + relay local trong tiến trình (KHÔNG dùng relay Fly). Cờ `party6` bật bằng cách giao thẳng phiên `LanSession({ party6 })` cho App giữ (sảnh nhận lại).
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5533/lan RELAY_PORT=5533 PW_PORT=5503 npx playwright test --project=chromium --workers=1 tests/e2e/party_hud6
// Ảnh: /Users/harry/.claude/jobs/51cfd598/tmp/s361shots (đặt SHOTS=… để đổi).
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5533);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5533/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/s361shots';
mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { w: 667, h: 375, sa: '', bottom: 0 },
  { w: 932, h: 430, sa: '', bottom: 0 },
  { w: 812, h: 375, sa: '&sa=0,59,21,59', bottom: 21 },
] as const;
type R = { x: number; y: number; w: number; h: number };
type P = { ctx: BrowserContext; page: Page; name: string };
type Hud = { panelRects(): { id: string; r: R }[]; touchUi: { buttonRects(): { id: string; r: R }[] } };
const startRelay = () => startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
const NAMES = ['Bo', 'Sua', 'Kem', 'Mit', 'Dau', 'Chuoi'];
const hit = (a: R, b: R) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;

async function player(browser: Browser, v: (typeof SIZES)[number], name: string): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto(`/?res=1${v.sa}`);
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  return { ctx, page, name };
}
/** Giao cho App một phiên đã ở phòng (host tạo / bạn vào theo mã) rồi mở sảnh: sảnh nhận lại phiên này. */
async function enter(p: P, party6: boolean, code?: string): Promise<string> {
  return p.page.evaluate(
    async ({ url, name, party6, code }) => {
      const mod = '/src/net/session.ts';
      const { LanSession } = await import(/* @vite-ignore */ mod);
      const app = (window as unknown as { __mca: { app: Record<string, unknown> & { store: { set(p: object): void } } } }).__mca.app;
      const s = new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket as never, hero: { cls: 'guardian', g: 'm', lv: 1, n: name }, storage: localStorage, party6 });
      if (code) s.join(code);
      else s.create();
      for (let i = 0; i < 200 && !(s.room.phase === 'lobby' && s.room.code); i++) await new Promise((r) => setTimeout(r, 100));
      (window as unknown as { __s: unknown }).__s = s;
      app['lobbySess'] = s;
      app.store.set({ partyAutoOpen: true, screen: 'journeys' });
      return s.room.code ?? '';
    },
    { url: RELAY_URL, name: p.name, party6, code },
  );
}
/** n bé vào một phòng (bé đầu = chủ phòng); trả mã phòng. Chủ phòng bấm 🚀 khi sảnh đủ n bé. */
async function team(browser: Browser, v: (typeof SIZES)[number], n: number, party6: boolean): Promise<P[]> {
  const ps = await Promise.all(NAMES.slice(0, n).map((nm) => player(browser, v, nm)));
  const code = await enter(ps[0]!, party6);
  for (const p of ps.slice(1)) {
    await enter(p, party6, code);
  }
  await expect(ps[0]!.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 30_000 });
  await expect.poll(() => ps[0]!.page.evaluate(() => (window as unknown as { __s: { room: { members: unknown[] } } }).__s.room.members.length), { timeout: 30_000 }).toBe(n);
  // Chủ phòng chỉ nhận bé vào ván khi đã có hồ sơ của bé (hello + tóm tắt) và bé không `away` (hostGroup, room.ts). Tải cao: hồ sơ bé thứ 3 đến muộn → bé bị gạt ra hàng chờ ⏳, trang bé đứng ở sảnh, party() không bao giờ có. Chờ đúng điều kiện đó rồi mới bấm 🚀.
  await expect.poll(() => ps[0]!.page.evaluate(() => (window as unknown as { __s: { room: { members: { away?: boolean; hero: unknown; sum?: unknown }[] } } }).__s.room.members.filter((m) => !m.away && m.hero !== null && !!m.sum).length), { timeout: 60_000, message: 'chủ phòng đã nhận hồ sơ đủ n bé' }).toBe(n);
  await ps[0]!.page.getByTestId('lobby-start').tap();
  for (const p of ps.slice(0, Math.min(n, 3))) await p.page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, { timeout: 90_000 });
  for (const p of ps.slice(0, Math.min(n, 3))) await p.page.waitForTimeout(800);
  return ps;
}
const rects = (p: Page) => p.evaluate(() => { const h = window.__mca!.hud() as unknown as Hud; return { panels: h.panelRects(), buttons: h.touchUi.buttonRects() }; });
const closeAll = async (ps: P[]) => { for (const p of ps) await p.ctx.close(); };

for (const v of SIZES) {
  test.describe(`HUD 6 @${v.w}x${v.h}${v.sa ? ' sa21' : ''}`, () => {
    test.use({ viewport: { width: v.w, height: v.h }, hasTouch: true, isMobile: true });

    test('cờ BẬT, phòng 6 bé: lưới 2×3, mình 56 px, bạn ≥ 44 px, ≤ 20% rộng, không cuộn, bé chờ ⏳ (AC-12-1/2/3, 11-6, 11-11c)', async ({ browser }) => {
      test.setTimeout(900_000);
      const relay = await startRelay();
      const ps = await team(browser, v, 6, true);
      const inGame = ps.slice(0, 3);
      for (const p of inGame) {
        const { panels, buttons } = await rects(p.page);
        const t = panels.filter((o) => o.id.startsWith('team6-'));
        if (process.env['DBG']) console.log(JSON.stringify({ panels, buttons }));
        expect(t.length, 'đủ 6 ô').toBe(6);
        const me = t.find((o) => o.id === 'team6-me')!.r;
        expect(Math.round(me.w), 'mình 56 px').toBe(56);
        for (const o of t.filter((o) => o.id !== 'team6-me')) expect(o.r.w, `${o.id} ≥ 44`).toBeGreaterThanOrEqual(44);
        const xs = [...new Set(t.map((o) => Math.round(o.r.x)))];
        expect(xs.length, '2 cột').toBe(2);
        expect(new Set(t.map((o) => Math.round(o.r.y))).size, '3 hàng').toBe(3);
        const x0 = Math.min(...t.map((o) => o.r.x));
        const x1 = Math.max(...t.map((o) => o.r.x + o.r.w));
        expect(x1 - x0, '≤ 20% chiều rộng').toBeLessThanOrEqual(v.w * 0.2);
        expect(Math.max(...t.map((o) => o.r.y + o.r.h)), 'trong vùng an toàn dưới').toBeLessThanOrEqual(v.h - v.bottom);
        for (const o of t) for (const b of buttons) expect(hit(o.r, b.r), `${o.id} đè ${b.id}`).toBe(false);
        for (const o of t) for (const q of panels.filter((q) => !q.id.startsWith('team6-'))) expect(hit(o.r, q.r), `${o.id} đè ${q.id}`).toBe(false);
        expect(t.filter((o) => o.id.startsWith('team6-wait-')).length, '3 bé chờ ⏳').toBe(3);
        expect(await p.page.evaluate(() => (window.__mca!.hud() as unknown as { t6: { flag: { text: string }[] } }).t6.flag.filter((f) => f.text === '⏳').length), 'ô bé chờ vẽ icon ⏳ có sẵn').toBe(3);
        expect(await p.page.evaluate(() => (window.__mca!.hud() as unknown as { t6: { flag: { text: string }[] } }).t6.flag.filter((f) => /\d/.test(f.text)).length), 'không số, không đếm ngược').toBe(0);
        expect(await p.page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
      }
      for (const p of ps.slice(3)) await expect(p.page.getByTestId('lobby-waiting'), 'bé chờ ở sảnh thấy ⏳ có sẵn').toBeVisible({ timeout: 30_000 });
      await inGame[0]!.page.screenshot({ path: `${SHOTS}/hud6-on-${v.w}x${v.h}.png` });
      await closeAll(ps);
      await relay.close();
    });

    test('cờ TẮT hoặc phòng ≤ 3 bé: HUD y như 0.9.1, không có ô team6 (AC-12-7)', async ({ browser }) => {
      test.setTimeout(900_000);
      const relay = await startRelay();
      // Panel HUD trong suốt, bản đồ mê cung mỗi ván một khác → không so ảnh cả vùng; so đúng thứ HUD vẽ: lệnh vẽ của thanh bạn (Graphics.commandBuffer), chữ cờ, ô chân dung, khung trạng thái (cùng nghề / cấp / đầy máu).
      const shot = async (p: P) => {
        const m = await rects(p.page);
        const st = m.panels.find((o) => o.id === 'status')!.r;
        const hud = await p.page.evaluate(() => {
          const h = window.__mca!.hud() as unknown as { hud6: boolean; t6?: unknown; stripH: number; team: { seats: number[]; g: { commandBuffer: number[] }; flag: { text: string }[]; glyph: { text: string }[] } };
          return { hud6: h.hud6, t6: h.t6 === undefined, stripH: h.stripH, seats: h.team.seats, cmds: [...h.team.g.commandBuffer], flag: h.team.flag.map((f) => f.text), glyph: h.team.glyph.map((f) => f.text) };
        });
        return { m, st, hud };
      };
      const off = await team(browser, v, 3, false);
      const a = await shot(off[0]!);
      await off[0]!.page.screenshot({ path: `${SHOTS}/hud6-off-${v.w}x${v.h}.png` });
      await closeAll(off);
      await relay.close();
      const relay2 = await startRelay();
      const on3 = await team(browser, v, 3, true);
      const b = await shot(on3[0]!);
      for (const m of [a.m, b.m]) expect(m.panels.filter((o) => o.id.startsWith('team6-')).length).toBe(0);
      expect(b.st).toEqual(a.st);
      expect(a.hud.hud6).toBe(false);
      expect(a.hud.cmds.length, 'thanh bạn có lệnh vẽ').toBeGreaterThan(0);
      // Số máu của bạn đổi theo ván (quái đánh) nên không so từng số trong lệnh vẽ; so hình dạng: cùng số lệnh vẽ, cùng chỗ bạn, cùng cờ chữ, cùng cao thanh bạn.
      const shape = (h: typeof a.hud) => ({ ...h, cmds: h.cmds.length });
      expect(shape(b.hud), 'thanh bạn 3 ô: cờ bật 3 bé = cờ tắt').toEqual(shape(a.hud));
      await on3[0]!.page.screenshot({ path: `${SHOTS}/hud6-on3-${v.w}x${v.h}.png` });
      await closeAll(on3);
      await relay2.close();
    });

    test('thẻ tên của các bé đứng sát nhau không chồng chữ (luật 14, B-350)', async ({ browser }) => {
      test.setTimeout(900_000);
      const relay = await startRelay();
      const ps = await team(browser, v, 3, true);
      const host = ps[0]!;
      await host.page.evaluate(() => {
        const m = window.__mca!.maze() as unknown as { world: { heroes: { pos: { x: number; y: number }; prev: { x: number; y: number }; vel?: { x: number; y: number } }[] } };
        const a = m.world.heroes[0]!.pos;
        m.world.heroes.forEach((h, i) => { h.pos = { x: a.x + i * 8, y: a.y + i * 3 }; h.prev = { ...h.pos }; });
      });
      await host.page.waitForTimeout(500);
      const r = await host.page.evaluate(() => {
        const m = window.__mca!.maze() as unknown as { marks: { tags: { text: string; visible: boolean; getBounds(): { x: number; y: number; width: number; height: number } }[] } };
        const t = m.marks.tags.filter((x) => x.visible && x.text).map((x) => ({ text: x.text, b: x.getBounds() }));
        let overlaps = 0;
        for (let i = 0; i < t.length; i++)
          for (let j = i + 1; j < t.length; j++) {
            const p = t[i]!.b, q = t[j]!.b;
            if (Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x) > 3 && Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y) > 3) overlaps++;
          }
        return { n: t.length, overlaps };
      });
      await host.page.screenshot({ path: `${SHOTS}/tags-${process.env['SHOT'] ?? 'after'}-${v.w}x${v.h}.png` });
      expect(r.n).toBe(3);
      expect(r.overlaps).toBe(0);
      await closeAll(ps);
      await relay.close();
    });
  });
}
