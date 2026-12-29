// June · TC-092 R1 · BẢN SAO NGUYÊN VĂN tests/e2e/trade6.spec.ts (K-251229-362) chỉ đổi: (1) mọi test.setTimeout → 1 500 000 ms, (2) mọi `timeout:` của expect / waitFor ×4, (3) thư mục ảnh. Lý do: ca '6 máy, 3 đôi' chạm trần 420 s khi tải máy ≥ 8 (đỏ do tải); bản nới giờ để biết logic đỏ thật hay chỉ hết giờ.
// K-251229-362 (US-092-14, đổi đồ trong tổ 6, FE): 2–6 máy qua relay cục bộ. Phòng 6 bé cần phiên `party6` (lobby.tsx chưa bật cờ: Brian) nên spec tự đưa
// một LanSession `party6` vào `app.takeLobbySession` trước khi sảnh mở. Sảnh hiện 3 hàng đầu (theo chỗ) nên đôi song song là 3→0, 4→1, 5→2.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5507/lan RELAY_PORT=5507 PW_PORT=5505 npx playwright test --project=chromium --workers=1 tests/e2e/trade6.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5507);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5507/lan (cùng cổng relay) rồi chạy lại');
const SHOTS = '/Users/harry/.claude/jobs/51cfd598/tmp/j371ev/shots-trade6long';
mkdirSync(SHOTS, { recursive: true });

type P = { ctx: BrowserContext; page: Page; name: string };
const SIZES = [
  { name: '667x375', width: 667, height: 375, sa: { t: 0, r: 0, b: 0, l: 0 } },
  { name: '932x430', width: 932, height: 430, sa: { t: 0, r: 0, b: 0, l: 0 } },
  { name: '812x375-sa21', width: 812, height: 375, sa: { t: 0, r: 47, b: 21, l: 47 } },
] as const;
type Size = (typeof SIZES)[number];
const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const view = `(await app.service.openCharacter(app.store.get().characters[0].id), app.service.view(app.store.get().characters[0].id))`;
const goldOf = (p: Page) => ev<number>(p, `return ${view}.character.gold;`);
const owned = (p: Page, tpl: string) => ev<number>(p, `return [...${view}.items.values()].filter((i) => i.state === 'OWNED' && i.templateId === '${tpl}').length;`);
const heldTrades = (p: Page) => ev<number>(p, `return Object.values(${view}.character.trades ?? {}).filter((t) => t.state === 'prep').length;`);

let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeEach(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
});
test.afterEach(async () => {
  await relay.close();
});

/** Máy mới vào sảnh Internet. `p6` = bật phiên party6 (cờ bật); false = như 0.9.1. */
async function player(browser: Browser, name: string, size: Size, p6: boolean, tpl: string, gold: number): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await ev(page, `await app.cmd('dev.grant', { gold: ${gold}, items: [{ templateId: '${tpl}', level: 1, rarity: 'rare' }, { templateId: '${tpl}', level: 1, rarity: 'common' }] });`);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 120_000 });
  if (p6)
    await page.evaluate(`(async () => {
      const app = window.__mca.app;
      const { LanSession } = await import('/src/net/session.ts');
      const c = app.store.get().characters[0];
      const hero = { cls: c.classId, g: c.gender === 'female' ? 'f' : 'm', n: c.name.slice(0, 12), lv: Math.max(1, Math.min(999, c.level)) };
      const s = new LanSession({ url: ${JSON.stringify(RELAY_URL)}, kind: 'internet', WebSocketCtor: WebSocket, hero, storage: localStorage, party6: true });
      window.__p6 = s;
      app.takeLobbySession = () => s;
    })()`);
  await page.getByTestId('net-pick-internet').click();
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), size.sa);
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 60_000 });
  return { ctx, page, name };
}

/** Host tạo phòng, các máy còn lại vào; mỗi máy thấy đủ n chỗ. */
async function roomOf(players: P[]) {
  const [host, ...rest] = players;
  await host!.page.getByTestId('lobby-create').tap();
  await host!.page.getByTestId('create-ok').tap();
  await expect(host!.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await host!.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const p of rest) {
    await p.page.getByTestId('lobby-enter-code').tap();
    for (const d of code) await p.page.getByTestId(`key-${d}`).tap();
    await p.page.getByTestId('key-ok').tap();
    await expect(p.page.getByTestId('lobby-code')).toBeVisible({ timeout: 60_000 });
  }
  // Phiên party6 (nếu có) thấy đủ n chỗ (4–6 chỗ chỉ có khi phòng 6); sảnh vẽ 3 hàng đầu.
  for (const p of players) if (await p.page.evaluate('!!window.__p6')) await expect.poll(() => p.page.evaluate('window.__p6.room.members.length'), { timeout: 120_000 }).toBe(players.length);
  for (const p of players) await expect.poll(() => p.page.evaluate(() => document.querySelectorAll('[data-testid^="member-"][data-state]').length), { timeout: 80_000 }).toBeGreaterThanOrEqual(Math.min(3, players.length));
}

/** Không cuộn dọc / ngang, nút ≥ 44 px (nút chính ≥ 56), trong vùng an toàn. */
async function audit(p: Page, label: string, sa: Size['sa']) {
  const bad = await p.evaluate((s) => {
    const root = document.querySelector<HTMLElement>('[data-testid="trade"]')!;
    const out: string[] = [];
    if (document.documentElement.scrollHeight > innerHeight + 1) out.push(`pageScrollY ${document.documentElement.scrollHeight}>${innerHeight}`);
    if (root.scrollHeight > root.clientHeight + 1) out.push(`scrollY ${root.scrollHeight}>${root.clientHeight}`);
    if (root.scrollWidth > root.clientWidth + 1) out.push(`scrollX ${root.scrollWidth}>${root.clientWidth}`);
    const main = new Set(['trade-confirm', 'trade-cancel', 'trade-unlock']);
    for (const b of root.querySelectorAll<HTMLElement>('button, [data-testid$="-slot-0"], .tw-half')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      const id = b.dataset.testid ?? b.className;
      const min = b.tagName === 'BUTTON' && main.has(b.dataset.testid ?? '') ? 56 : b.tagName === 'BUTTON' ? 44 : 0;
      if (q.width < min - 0.5 || q.height < min - 0.5) out.push(`small ${id} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.left < s.l - 0.5 || q.right > innerWidth - s.r + 0.5 || q.top < s.t - 0.5 || q.bottom > innerHeight - s.b + 0.5) out.push(`outside ${id}`);
    }
    return out;
  }, sa);
  expect(bad, label).toEqual([]);
}

/** Bé `from` bấm 🔁 tới chỗ `to` (hàng của sảnh), bé `to` ✔ → cả hai thấy cửa sổ. */
async function openWin(from: P, to: P, toSeat: number) {
  await from.page.getByTestId(`trade-open-${toSeat}`).tap();
  await expect(to.page.getByTestId('req-accept')).toBeVisible({ timeout: 60_000 });
  await to.page.getByTestId('req-accept').tap();
  await expect(from.page.getByTestId('trade-window')).toBeVisible({ timeout: 60_000 });
  await expect(to.page.getByTestId('trade-window')).toBeVisible({ timeout: 60_000 });
}
async function putItem(p: Page, filter: number) {
  await p.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
  await expect(p.getByTestId('trade-picker')).toBeVisible();
  await p.getByTestId(`pick-filter-${filter}`).tap();
  await p.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])').first().tap();
  await expect(p.getByTestId('trade-picker')).toHaveCount(0);
}
async function putGold(p: Page, digits: number[]) {
  await p.getByTestId('trade-my-gold').tap();
  await expect(p.getByTestId('trade-keypad')).toBeVisible();
  for (const d of digits) await p.getByTestId(`key-${d}`).tap();
  await p.getByTestId('key-ok').tap();
  await expect(p.getByTestId('trade-keypad')).toHaveCount(0);
}
const shot = (p: Page, size: Size, name: string) => p.screenshot({ path: `${SHOTS}/${name}-${size.name}.png` });

for (const size of SIZES) {
  test.describe(size.name, () => {
    test('6 máy, 3 đôi (3→0, 4→1, 5→2) đổi song song: đồ + vàng đổi đúng một lần, không nhân đôi / mất', async ({ browser }) => {
      test.setTimeout(1_500_000);
      // 0,1,2 = bên được mời (mũ + 100 vàng); 3,4,5 = bên mời (áo, 30 / 20 / 10 vàng đưa)
      const ps: P[] = [];
      for (let i = 0; i < 6; i++) ps.push(await player(browser, `B${i}`, size, true, i < 3 ? 'forest_helmet' : 'forest_armor', 1000));
      await roomOf(ps);
      const before = await Promise.all(ps.map(async (p) => ({ g: await goldOf(p.page), h: await owned(p.page, 'forest_helmet'), a: await owned(p.page, 'forest_armor') })));
      const pairs = [[3, 0, [3, 0]], [4, 1, [2, 0]], [5, 2, [1, 0]]] as const;
      for (const [f, t] of pairs) await openWin(ps[f]!, ps[t]!, t);
      await audit(ps[3]!.page, 'đôi 3→0 rỗng', size.sa);
      await shot(ps[3]!.page, size, 'win-6-3to0');
      for (const [f, t, g] of pairs) {
        await putItem(ps[f]!.page, 2); // mời đưa áo
        await putGold(ps[f]!.page, [...g]);
        await putItem(ps[t]!.page, 1); // được mời đưa mũ
      }
      for (const [f, t] of pairs) for (const p of [f, t]) await ps[p]!.page.getByTestId('trade-confirm').tap();
      for (const [f] of pairs) await expect(ps[f]!.page.getByTestId('trade-count')).toBeVisible({ timeout: 60_000 });
      await audit(ps[3]!.page, 'đôi 3→0 đếm', size.sa);
      // Màn kết quả chỉ hiện 2 s rồi tự đóng: chờ số dư của bé đầu mỗi đôi đổi (xong), rồi kiểm toàn bộ.
      for (const [, t, g] of pairs) await expect.poll(() => goldOf(ps[t]!.page), { timeout: 160_000 }).toBe(before[t]!.g + g[0] * 10 + g[1]);
      await shot(ps[0]!.page, size, 'done-6');
      for (const p of ps) await expect(p.page.getByTestId('trade')).toHaveCount(0, { timeout: 32_000 });
      for (const [f, t, g] of pairs) {
        const gv = g[0] * 10 + g[1];
        expect(await goldOf(ps[f]!.page), `vàng bé ${f}`).toBe(before[f]!.g - gv);
        expect(await goldOf(ps[t]!.page), `vàng bé ${t}`).toBe(before[t]!.g + gv);
        expect([await owned(ps[f]!.page, 'forest_armor'), await owned(ps[f]!.page, 'forest_helmet')], `đồ bé ${f}`).toEqual([before[f]!.a - 1, before[f]!.h + 1]);
        expect([await owned(ps[t]!.page, 'forest_armor'), await owned(ps[t]!.page, 'forest_helmet')], `đồ bé ${t}`).toEqual([before[t]!.a + 1, before[t]!.h - 1]);
      }
      for (const p of ps) expect(await heldTrades(p.page), 'không còn giữ chỗ').toBe(0);
      for (const p of ps) await p.ctx.close();
    });

    test('huỷ trong đếm 10 s (2 máy, phòng 6): mở khóa cả hai, đồ + vàng nguyên', async ({ browser }) => {
      test.setTimeout(1_500_000);
      const A = await player(browser, 'A', size, true, 'forest_helmet', 1000);
      const B = await player(browser, 'B', size, true, 'forest_armor', 1000);
      await roomOf([A, B]);
      const snap = async () => [await goldOf(A.page), await goldOf(B.page), await owned(A.page, 'forest_helmet'), await owned(B.page, 'forest_armor')];
      const before = await snap();
      await openWin(B, A, 0);
      await putItem(B.page, 2);
      await putItem(A.page, 1);
      await A.page.getByTestId('trade-confirm').tap();
      await B.page.getByTestId('trade-confirm').tap();
      await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 60_000 });
      await A.page.getByTestId('trade-cancel').tap();
      for (const P of [A.page, B.page]) {
        await expect(P.getByTestId('trade-count')).toHaveCount(0, { timeout: 32_000 });
        await expect(P.getByTestId('trade-confirm')).toBeEnabled();
      }
      await A.page.waitForTimeout(11_000); // qua hạn 10 s: không có giao dịch ngầm
      await expect(A.page.getByTestId('trade-result')).toHaveCount(0);
      expect(await snap()).toEqual(before);
      expect(await heldTrades(A.page)).toBe(0);
      await shot(A.page, size, 'cancel');
      await A.ctx.close();
      await B.ctx.close();
    });

    test('rớt mạng giữa đếm (4 máy, 2 đôi): đôi bị rớt huỷ nguyên vẹn, đôi kia vẫn xong; không nhân đôi / mất', async ({ browser }) => {
      test.setTimeout(1_500_000);
      const ps: P[] = [];
      for (let i = 0; i < 4; i++) ps.push(await player(browser, `D${i}`, size, true, i < 2 ? 'forest_helmet' : 'forest_armor', 1000));
      await roomOf(ps);
      const before = await Promise.all(ps.map(async (p) => ({ g: await goldOf(p.page), h: await owned(p.page, 'forest_helmet'), a: await owned(p.page, 'forest_armor') })));
      const pairs = [[2, 0], [3, 1]] as const;
      for (const [f, t] of pairs) await openWin(ps[f]!, ps[t]!, t);
      for (const [f, t] of pairs) {
        await putItem(ps[f]!.page, 2);
        await putGold(ps[f]!.page, [2, 0]);
        await putItem(ps[t]!.page, 1);
      }
      for (const [f, t] of pairs) for (const p of [f, t]) await ps[p]!.page.getByTestId('trade-confirm').tap();
      for (const [f] of pairs) await expect(ps[f]!.page.getByTestId('trade-count')).toBeVisible({ timeout: 60_000 });
      await ps[2]!.page.waitForTimeout(3000);
      await ps[3]!.ctx.close(); // bé 3 rớt mạng giữa đếm (đôi 3→1)
      // đôi 3→1 huỷ: bé 1 thấy đóng (không ok); đôi 2→0 vẫn xong
      await expect.poll(() => goldOf(ps[0]!.page), { timeout: 160_000 }).toBe(before[0]!.g + 20);
      await expect(ps[1]!.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 60_000 }); // đôi bị rớt: cửa sổ của bé 1 đóng
      await ps[1]!.page.waitForTimeout(11_000);
      const g = (i: number) => goldOf(ps[i]!.page);
      expect([await g(0), await g(2)]).toEqual([before[0]!.g + 20, before[2]!.g - 20]);
      expect(await g(1)).toBe(before[1]!.g);
      expect([await owned(ps[1]!.page, 'forest_helmet'), await owned(ps[1]!.page, 'forest_armor')]).toEqual([before[1]!.h, before[1]!.a]);
      expect([await owned(ps[0]!.page, 'forest_armor'), await owned(ps[0]!.page, 'forest_helmet')]).toEqual([before[0]!.a + 1, before[0]!.h - 1]);
      for (const i of [0, 1, 2]) expect(await heldTrades(ps[i]!.page)).toBe(0);
      await shot(ps[1]!.page, size, 'drop-peer');
      for (const i of [0, 1, 2]) await ps[i]!.ctx.close();
    });

    test('cờ party6 tắt: phiên không phải party6, 🔁 và cửa sổ đổi đồ chạy như 0.9.1', async ({ browser }) => {
      test.setTimeout(1_500_000);
      const A = await player(browser, 'A', size, false, 'forest_helmet', 1000);
      const B = await player(browser, 'B', size, false, 'forest_armor', 1000);
      await roomOf([A, B]);
      expect(await A.page.evaluate('!!window.__p6')).toBe(false); // sảnh dựng phiên thường (cờ tắt): không party6
      await openWin(B, A, 0);
      await expect(A.page.getByTestId('friend-list')).toHaveCount(0);
      await audit(A.page, 'cờ tắt', size.sa);
      await A.page.getByTestId('trade-close').tap();
      await A.ctx.close();
      await B.ctx.close();
    });
  });
}

// AC-092-14-3: tổ 6 (cờ party6) trong làng, hai bạn đứng chồng → chạm ra "danh sách bạn" (icon ≥ 44 px); chọn một bạn mở thẻ. Cờ tắt: như 0.9.1 (thẻ của bạn gần nhất).
const SMALL = [SIZES[0], SIZES[1]] as const;
for (const size of SMALL) {
  for (const p6 of [true, false]) {
    test(`${size.name}: làng, hai bạn chồng nhau → ${p6 ? 'danh sách bạn (party6)' : 'thẻ bạn gần nhất (cờ tắt)'}`, async ({ browser }) => {
      test.setTimeout(1_500_000);
      const ps: P[] = [];
      for (let i = 0; i < 3; i++) ps.push(await player(browser, `V${i}`, size, p6, 'forest_helmet', 100));
      await roomOf(ps);
      await ps[0]!.page.getByTestId('lobby-start').tap();
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 240_000 });
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 120_000 });
      // Thắng ván → về làng chung (như party_village T12).
      await ps[0]!.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of ps) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 120_000 });
      await ps[0]!.page.getByTestId('victory-village').tap();
      for (const p of ps) await expect.poll(() => p.page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined), { timeout: 160_000 }).toBe('village');
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 120_000 });
      const A = ps[0]!.page;
      expect(await A.evaluate('window.__mca.app.party.session.party6')).toBe(p6);
      await A.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), size.sa);
      // Trang tọa độ giữa hình bạn ở chỗ sim `s` (camera + sprite); chạm điểm giữa hai bạn.
      const pt = (s: number) =>
        A.evaluate((i) => {
          const m = window.__mca!.maze() as any;
          const b = m.heroViews[i].sprite.getBounds();
          const cam = m.cameras.main;
          const r = (m.game.canvas as HTMLCanvasElement).getBoundingClientRect();
          return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height };
        }, s);
      await A.evaluate('window.__mca.partyGather()'); // host: cả đội sát chỗ 0 (24 px) → hai bạn chồng nhau
      await A.waitForTimeout(600);
      const [p1, p2] = [await pt(1), await pt(2)];
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      await A.touchscreen.tap(mid.x, mid.y);
      if (p6) {
        await expect(A.getByTestId('friend-list')).toBeVisible({ timeout: 32_000 });
        const n = await A.locator('[data-testid^="friend-pick-"]').count();
        expect(n, 'icon bạn trong danh sách').toBe(2);
        const bad = await A.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-testid="friend-list"] button')].filter((b) => b.getBoundingClientRect().width < 44 || b.getBoundingClientRect().height < 44).length);
        expect(bad, 'nút < 44 px').toBe(0);
        expect(await A.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
        await shot(A, size, 'friend-list');
        await A.locator('[data-testid^="friend-pick-"]').first().tap();
        await expect(A.getByTestId('pcard')).toBeVisible({ timeout: 32_000 });
        await expect(A.getByTestId('friend-list')).toHaveCount(0);
      } else {
        await expect(A.getByTestId('pcard')).toBeVisible({ timeout: 32_000 });
        await expect(A.getByTestId('friend-list')).toHaveCount(0);
        await shot(A, size, 'flag-off-card');
      }
      for (const p of ps) await p.ctx.close();
    });
  }
}
