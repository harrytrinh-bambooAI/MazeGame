// K-251229-372 (BUG-092-T-03, Brian): đo GIAO NHAU toàn sảnh — nút × nút, nút × chân dung, chữ số mã × nút — ở mọi khổ × vùng an toàn.
// Một lần dựng phòng, đổi khổ + `--sa-*` ngay trong trang (setViewportSize + __mcaSafeArea) rồi đo từng trạng thái: đội trưởng (tự do / cốt truyện có boss) và khách.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5481/lan RELAY_PORT=5481 PW_PORT=5281 npx playwright test --project=chromium --workers=1 tests/e2e/lobby_overlap.spec.ts
// Ảnh: LOBBY_SHOTS (mặc định test-results-lobbyoverlap).
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5481);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5481/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { startLanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const SHOTS = process.env['LOBBY_SHOTS'] ?? 'test-results-lobbyoverlap';
mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 812, h: 375 },
] as const;
const BOTTOMS = [0, 21] as const;
const SIDES = [0, 59] as const;
const MAIN = ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04', 'MQ02-01', 'MQ02-02', 'MQ02-03'];
type P = { ctx: BrowserContext; page: Page; name: string };

/** Đo một sảnh: giao nhau (nút, chân dung, chữ số mã, ô cốt truyện), nút nhỏ, ra ngoài vùng an toàn, cuộn. */
const measure = (p: Page) =>
  p.evaluate(() => {
    const lobby = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
    const cs = getComputedStyle(lobby);
    const pad = { l: parseFloat(cs.paddingLeft), r: parseFloat(cs.paddingRight), b: parseFloat(cs.paddingBottom) };
    const bad: string[] = [];
    const rs: { id: string; r: DOMRect; btn: boolean }[] = [];
    const name = (e: HTMLElement) => e.dataset.testid ?? (e.closest<HTMLElement>('[data-testid^="member-"]')?.dataset.testid ?? '') + '/' + e.className.toString().split(' ')[0];
    for (const e of lobby.querySelectorAll<HTMLElement>('button, .lb-pwrap, .lb-digits, .lb-story')) {
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const btn = e.tagName === 'BUTTON';
      const id = btn ? (e.dataset.testid ?? e.textContent ?? '?') : name(e);
      rs.push({ id, r, btn });
      if (btn) {
        const big = e.classList.contains('big') || e.classList.contains('lb-follow');
        if (r.width < 43.5 || r.height < (big ? 55.5 : 43.5)) bad.push(`nhỏ ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      if (r.bottom > innerHeight - pad.b + 0.5 || r.right > innerWidth - pad.r + 0.5 || r.left < pad.l - 0.5 || r.top < -0.5) bad.push(`ngoài ${id}`);
    }
    for (let i = 0; i < rs.length; i++)
      for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i]!, c = rs[j]!;
        if (!a.btn && !c.btn) continue; // chân dung × chữ số: không cần
        if ((a.r.left <= c.r.left && a.r.right >= c.r.right && a.r.top <= c.r.top && a.r.bottom >= c.r.bottom) || (c.r.left <= a.r.left && c.r.right >= a.r.right && c.r.top <= a.r.top && c.r.bottom >= a.r.bottom)) continue; // lồng nhau (chip mức boss trong nút theo)
        if (Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left) > 1 && Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top) > 1) bad.push(`giao ${a.id}×${c.id}`);
      }
    return { over: lobby.scrollHeight - lobby.clientHeight, sw: lobby.scrollWidth - lobby.clientWidth, doc: document.documentElement.scrollHeight - innerHeight, bad, n: rs.length };
  });

const fails: string[] = [];
/** Quét hết khổ × bottom × sides cho một trang ở trạng thái `state`. */
async function sweep(p: Page, state: string, shot?: string) {
  for (const { w, h } of SIZES)
    for (const b of BOTTOMS)
      for (const sd of SIDES) {
        await p.setViewportSize({ width: w, height: h });
        await p.evaluate(([bb, ss]) => (window as unknown as { __mcaSafeArea(...a: number[]): void }).__mcaSafeArea(0, ss!, bb!, ss!), [b, sd]);
        await p.waitForTimeout(350);
        const r = await measure(p);
        const key = `${state} ${w}x${h} sab${b} side${sd}`;
        if (r.over > 1) fails.push(`${key}: cuộn dọc ${r.over}`);
        if (r.sw > 1) fails.push(`${key}: cuộn ngang ${r.sw}`);
        if (r.doc > 1) fails.push(`${key}: doc cuộn ${r.doc}`);
        for (const x of r.bad) fails.push(`${key}: ${x}`);
        if (shot && sd === 59 && (w !== 932 || b === 21)) await p.screenshot({ path: `${SHOTS}/${shot}-${w}x${h}-sab${b}-side${sd}.png`, animations: 'disabled' });
      }
}

async function player(browser: Browser, name: string, url: string, pick: string, boss: boolean): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  if (boss) {
    const xong = MAIN.map((id) => `await app.runCheat('xong ${id}');`).join(' ');
    await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); ${xong} })()`);
  }
  await page.goto(url);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 180_000 });
  await expect(async () => {
    if (await page.getByTestId(pick).isVisible()) await page.getByTestId(pick).click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 90_000 });
  return { ctx, page, name };
}
const joinCode = async (p: Page, code: string) => {
  await p.getByTestId('lobby-enter-code').tap();
  for (const d of code) await p.getByTestId(`key-${d}`).tap();
  await p.getByTestId('key-ok').tap();
  await expect(p.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
};
const createRoom = async (A: P): Promise<string> => {
  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
  return (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
};

/** Dựng phòng n bé; ở các mốc (1, 2, …, n) quét đội trưởng (tự do + cốt truyện boss) và khách vừa vào. */
async function scenario(browser: Browser, o: { tag: string; net: 'internet' | 'lan'; p6: boolean; n: number; relayUrl?: string; lanPort?: number }) {
  const lan = o.net === 'lan';
  const url = `/?res=1&lobby${o.p6 ? '&party6' : ''}${lan ? `&lan=127.0.0.1:${o.lanPort}` : ''}`;
  const pick = lan ? 'net-pick-lan' : 'net-pick-internet';
  const names = ['Bo', 'Sua', 'Kem', 'Mit', 'Dau', 'Cam'].slice(0, o.n);
  const ps: P[] = [];
  for (const nm of names) ps.push(await player(browser, nm, url, pick, true));
  const A = ps[0]!;
  const code = await createRoom(A);
  const sweepHost = async (n: number) => {
    const last = n === o.n;
    await A.page.getByTestId('lobby-mode-free').tap();
    await sweep(A.page, `${o.tag} chủ ${n}/${o.n} tự do`, last || n === 2 ? `${o.tag}-host-free-n${n}` : undefined);
    await A.page.getByTestId('lobby-mode-story').tap();
    await sweep(A.page, `${o.tag} chủ ${n}/${o.n} cốt truyện-boss`, last ? `${o.tag}-host-story` : undefined);
    await A.page.getByTestId('lobby-mode-free').tap();
  };
  await sweepHost(1);
  for (const [i, p] of ps.slice(1).entries()) {
    await joinCode(p.page, code);
    const n = i + 2;
    await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(n, { timeout: 30_000 });
    for (const q of ps.slice(0, n)) await expect(q.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(n, { timeout: 30_000 });
    if (n === 2 || n === 4 || n === o.n) {
      await sweepHost(n);
      await A.page.getByTestId('lobby-mode-story').tap();
      await sweep(p.page, `${o.tag} khách ${n}/${o.n} cốt truyện-boss`, n === o.n ? `${o.tag}-guest-story` : undefined);
      await A.page.getByTestId('lobby-mode-free').tap();
      await sweep(p.page, `${o.tag} khách ${n}/${o.n} tự do`, n === o.n ? `${o.tag}-guest-free` : undefined);
    }
  }
  for (const p of ps) await p.ctx.close().catch(() => undefined);
}

test.describe('Sảnh: đo giao nhau mọi khổ × sa', () => {
  test.setTimeout(1_500_000);
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  test.afterEach(() => {
    const out = [...new Set(fails)];
    fails.length = 0;
    expect(out, `giao nhau / nhỏ / ngoài / cuộn: ${out.length}`).toEqual([]);
  });

  test('Internet · cờ bật · 6 bé', async ({ browser }) => {
    const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
    try {
      await scenario(browser, { tag: `net-on${process.env['LOBBY_N'] ?? 6}`, net: 'internet', p6: true, n: Number(process.env['LOBBY_N'] ?? 6) });
    } finally {
      await relay.close();
    }
  });
  test('Internet · cờ tắt · 3 bé', async ({ browser }) => {
    const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
    try {
      await scenario(browser, { tag: 'net-off3', net: 'internet', p6: false, n: 3 });
    } finally {
      await relay.close();
    }
  });
  test('LAN · cờ tắt · 3 bé', async ({ browser }) => {
    const lan = await startLanServer({ port: 0, host: '127.0.0.1' });
    try {
      await scenario(browser, { tag: 'lan-off3', net: 'lan', p6: false, n: 3, lanPort: lan.port });
    } finally {
      await lan.close();
    }
  });
  test('LAN · cờ bật · 3 bé', async ({ browser }) => {
    const lan = await startLanServer({ port: 0, host: '127.0.0.1' });
    try {
      await scenario(browser, { tag: 'lan-on3', net: 'lan', p6: true, n: 3, lanPort: lan.port });
    } finally {
      await lan.close();
    }
  });
});
