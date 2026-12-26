// US-PARTY-19: emote 8 biểu tượng + Thẻ Đội khi chơi chung LAN. Relay thật + 3 trình duyệt (667×375 · 932×430 cảm ứng, 1280×720 chuột).
// Ảnh ở test-results-p19/shots/. Chạy: npx playwright test -c <config> --workers=1 tests/e2e/party19.spec.ts
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

interface Player {
  ctx: BrowserContext;
  page: Page;
  name: string;
  size: { width: number; height: number };
  touch: boolean;
}
type PartyView = NonNullable<ReturnType<NonNullable<Window['__mca']>['party']>>;
const view = (p: Player) => p.page.evaluate(() => window.__mca!.party()) as Promise<PartyView | null>;
const shot = (p: Player, name: string) => p.page.screenshot({ path: `test-results-p19/shots/${p.name}-${p.size.width}x${p.size.height}-${name}.png` });
const tap = (p: Player, id: string) => (p.touch ? p.page.getByTestId(id).tap() : p.page.getByTestId(id).click());

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, touch: boolean): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: [...ids, 'partyHelp', 'partyRevive'], coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}`); // `nocount`: tắt đếm 3-2-1 tự động (v4)
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-lan').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  return { ctx, page, name, size, touch };
}

/** Thẻ Đội: hiện, không cuộn dọc, thẻ nằm trọn trong màn, nút đóng ≥ 44 px. */
async function auditCard(p: Player, label: string) {
  await expect(p.page.getByTestId('team-card')).toBeVisible();
  const r = await p.page.evaluate(() => {
    const se = document.scrollingElement!;
    const card = document.querySelector('[data-testid=team-card] .tc-card')!.getBoundingClientRect();
    const ok = document.querySelector('[data-testid=team-card-close]')!.getBoundingClientRect();
    const inner = [...document.querySelectorAll('[data-testid=team-card] .tc-card *')].some((el) => el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'visible');
    return { scroll: se.scrollHeight - innerHeight, card: { top: card.top, bottom: card.bottom }, h: innerHeight, ok: { w: ok.width, h: ok.height }, inner };
  });
  expect(r.scroll, `${label}: không cuộn trang`).toBeLessThanOrEqual(0);
  expect(r.inner, `${label}: không có khung cuộn trong thẻ`).toBe(false);
  expect(r.card.top, label).toBeGreaterThanOrEqual(0);
  expect(r.card.bottom, label).toBeLessThanOrEqual(r.h);
  expect(r.ok.w).toBeGreaterThanOrEqual(44);
  expect(r.ok.h).toBeGreaterThanOrEqual(44);
}

test('US-PARTY-19: Thẻ Đội ở sảnh + màn thắng, emote hiện ở máy khác, giới hạn 1 emote / 2 s', async ({ browser }) => {
  test.setTimeout(300_000);
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 }, true);
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 }, true);
  const C = await newPlayer(browser, 'Kem', { width: 1280, height: 720 }, false);
  const all = [A, B, C];

  await test.step('sảnh: 3 bạn vào phòng; Thẻ Đội ở sảnh vừa 667×375 và 932×430, không cuộn', async () => {
    await tap(A, 'lobby-create');
    await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    for (const p of [B, C]) {
      await p.page.getByTestId(`room-card-${code}`).click();
      await expect(p.page.getByTestId('lobby-code')).toBeVisible();
    }
    await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
    for (const p of [A, B]) {
      await tap(p, 'lobby-team');
      await auditCard(p, `sảnh ${p.name}`);
      await expect(p.page.locator('[data-testid^=team-hero-]')).toHaveCount(3);
      await expect(p.page.getByTestId('team-hero-0')).toContainText('Bơ');
      await expect(p.page.getByTestId('team-revives-0')).toHaveCount(0); // sảnh: chưa có số liệu
      await shot(p, '1-team-lobby');
      await tap(p, 'team-card-close');
      await expect(p.page.getByTestId('team-card')).toHaveCount(0);
    }
    await tap(A, 'lobby-start');
    for (const p of all) await waitForMaze(p.page);
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
  });

  await test.step('nút 😀 ≥ 44 px, không chồng nút cảm ứng; vòng 8 biểu tượng nằm trong màn, không che cần ảo (nửa trái)', async () => {
    for (const p of all) {
      await expect(p.page.getByTestId('emote-btn')).toBeVisible({ timeout: 10_000 });
      await p.page.waitForTimeout(700); // nút bám chỗ nút cảm ứng (đọc lại mỗi 500 ms)
      const r = await p.page.evaluate(() => {
        const b = document.querySelector('[data-testid=emote-btn]')!.getBoundingClientRect();
        const others = [...document.querySelectorAll<HTMLElement>('[data-testid=touch-controls] [data-testid]')]
          .filter((el) => el.offsetParent !== null && el.getBoundingClientRect().width > 0 && el.dataset['testid'] !== 'touch-zone' && !el.classList.contains('tz'))
          .map((el) => ({ id: el.dataset['testid'], r: el.getBoundingClientRect() }))
          .filter((o) => o.r.width < 200);
        const hit = others.filter((o) => !(o.r.right <= b.left || o.r.left >= b.right || o.r.bottom <= b.top || o.r.top >= b.bottom)).map((o) => o.id);
        return { w: b.width, h: b.height, inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, hit };
      });
      expect(r.w).toBeGreaterThanOrEqual(44);
      expect(r.h).toBeGreaterThanOrEqual(44);
      expect(r.inside, p.name).toBe(true);
      expect(r.hit, `${p.name}: chồng nút`).toEqual([]);
    }
    await tap(A, 'emote-btn');
    await expect(A.page.getByTestId('emote-wheel')).toBeVisible();
    const items = await A.page.evaluate(() =>
      [...document.querySelectorAll('[data-testid^=emote-]')].filter((el) => /^emote-\d$/.test((el as HTMLElement).dataset['testid']!)).map((el) => {
        const r = el.getBoundingClientRect();
        return { t: (el.textContent ?? '').trim(), x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
      }),
    );
    expect(items.length).toBe(8);
    for (const it of items) {
      expect(it.w).toBeGreaterThanOrEqual(44);
      expect(it.x).toBeGreaterThanOrEqual(667 / 2); // nửa phải: cần ảo ở nửa trái
      expect(it.y).toBeGreaterThanOrEqual(0);
      expect(it.r).toBeLessThanOrEqual(667);
      expect(it.b).toBeLessThanOrEqual(375);
      expect(it.t).not.toMatch(/[a-zA-ZÀ-ỹ]/); // không chữ
    }
    await shot(A, '2-emote-wheel');
  });

  await test.step('Bơ gửi 🎉 → vẽ trên đầu Bơ ở cả 3 máy; bấm lại ngay bị chặn; spam qua phiên bị máy nhận bỏ; hết 2 s tắt', async () => {
    // Bấm + đọc trạng thái nút trong cùng một lượt (máy test tải nặng: mỗi lệnh Playwright có thể mất cả giây, dài hơn 2 s hiện emote).
    const r = await A.page.evaluate(async () => {
      const t = Date.now();
      (document.querySelector('[data-testid=emote-6]') as HTMLElement).click();
      window.__mca!.partyEmoteRaw(0); // máy lạ: gửi dồn qua phiên, bỏ qua nút
      await new Promise((res) => setTimeout(res, 50));
      const b = document.querySelector('[data-testid=emote-btn]') as HTMLButtonElement;
      return { t, disabled: b.disabled, cd: b.dataset['cooldown'], again: window.__mca!.partyEmote(1), wheel: !!document.querySelector('[data-testid=emote-wheel]') };
    });
    expect(r.wheel).toBe(false);
    expect(r.disabled, 'nút khóa trong hồi chiêu').toBe(true);
    expect(r.cd).toBe('1');
    expect(r.again, 'gửi lại ngay bị chặn').toBe(false);
    const lags: number[] = [];
    for (const p of all) {
      await p.page.waitForFunction((t) => (window.__mca!.party()!.emoteSeen[0] ?? []).some(([g, at]) => g === '🎉' && at >= t - 50), r.t, { timeout: 10_000 });
      const seen = (await view(p))!.emoteSeen[0]!;
      lags.push(seen.find(([g, at]) => g === '🎉' && at >= r.t - 50)![1] - r.t);
      expect(seen.some(([g]) => g === '👋'), `${p.name}: emote dồn bị bỏ`).toBe(false);
      expect(seen.some(([g]) => g === '👍'), `${p.name}: emote bị chặn không hiện`).toBe(false);
    }
    console.log(`emote 🎉 trễ vẽ (ms) Bơ/Sữa/Kem: ${lags.join(' / ')}`);
    for (const l of lags) expect(l).toBeLessThan(1500);
    await shot(B, '3-emote-on-head');
    await shot(C, '3-emote-on-head');
    // Hết 2 s: emote tắt ở mọi máy; nút bấm lại được.
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()!.emotes[0] === null, null, { timeout: 10_000 });
    await expect(A.page.getByTestId('emote-btn')).toBeEnabled({ timeout: 5_000 });
    await expect(A.page.getByTestId('emote-btn')).toHaveAttribute('data-cooldown', '0');
  });

  await test.step('Sữa (chạm) và Kem (chuột, Esc đóng vòng) cũng gửi được; mọi máy thấy', async () => {
    const t = Date.now();
    await tap(B, 'emote-btn');
    await tap(B, 'emote-2');
    await shot(B, '4-emote-self');
    await C.page.getByTestId('emote-btn').click();
    await expect(C.page.getByTestId('emote-wheel')).toBeVisible();
    await C.page.keyboard.press('Escape');
    await expect(C.page.getByTestId('emote-wheel')).toHaveCount(0);
    await C.page.getByTestId('emote-btn').click();
    await C.page.getByTestId('emote-0').click();
    for (const p of all)
      await p.page.waitForFunction(
        (t0) => {
          const s = window.__mca!.party()!.emoteSeen;
          return (s[1] ?? []).some(([g, at]) => g === '❤️' && at >= t0) && (s[2] ?? []).some(([g, at]) => g === '👋' && at >= t0);
        },
        t,
        { timeout: 15_000 },
      );
    await shot(A, '4-emotes-two');
  });

  await test.step('kết thúc ván: màn thắng có 🪪 Thẻ Đội có số liệu (hạ quái), vừa màn, không cuộn', async () => {
    // Bơ hạ một quái (hook test của host) → Thẻ Đội có số liệu khác 0 ở mọi máy (client đếm từ sự kiện kèm ảnh mạng).
    await A.page.evaluate(() => window.__mca!.partyCalm());
    expect(await A.page.evaluate(() => window.__mca!.partyKill())).toBe(1);
    for (const p of all) await p.page.waitForFunction(() => (window.__mca!.party()!.team as { heroes: { defeated: number }[] }).heroes[0]!.defeated >= 1, null, { timeout: 10_000 });
    const exit = await A.page.evaluate(() => {
      const e = window.__mca!.maze()!.world.exits[0]!;
      return { tx: e.tx, ty: e.ty };
    });
    for (let k = 0; k < 10; k++) {
      await A.page.evaluate(([x, y]) => [0, 1, 2].forEach((i) => window.__mca!.partyMove(i, x!, y! + 1)), [exit.tx, exit.ty]);
      await A.page.waitForTimeout(150);
      await A.page.evaluate(() => window.__mca!.setInput({ mx: 0, my: 0, attack: false, interact: true }));
      await A.page.waitForTimeout(250);
      await A.page.evaluate(() => window.__mca!.setInput(null));
      if ((await A.page.evaluate(() => (window.__mca!.state() as { screen: string }).screen)) === 'victory') break;
      await A.page.waitForTimeout(250);
    }
    for (const p of all) await p.page.waitForFunction(() => (window.__mca!.state() as { screen: string }).screen === 'victory', null, { timeout: 20_000 });
    await expect(A.page.getByTestId('emote-btn')).toHaveCount(0);
    for (const p of [A, B]) {
      await tap(p, 'victory-team');
      await auditCard(p, `thắng ${p.name}`);
      await expect(p.page.getByTestId('team-defeated-0')).not.toContainText(/^⚔️0$/);
      await expect(p.page.getByTestId('team-hero-2')).toContainText('Kem');
      await shot(p, '5-team-victory');
      await p.page.keyboard.press('Escape');
      await expect(p.page.getByTestId('team-card')).toHaveCount(0);
      await expect(p.page.getByTestId('victory')).toBeVisible();
    }
  });

  for (const p of all) await p.ctx.close();
});
