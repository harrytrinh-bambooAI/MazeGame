// K-260101-252 (US-102 «Giữ Đèn», Đ9): thẻ 💡 ở sảnh, cờ app `lamp` riêng với `gate` (công tắc thử `?lamp`), trò vẫn `open: false`.
// Chạy: PW_PORT=5377 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/lobby_lamp.spec.ts ; ảnh: SHOTS=…
import { expect, test } from '@playwright/test';
import { BIG, closeAll, create, fits, heard, join, pick, player, relay, shot, SMALL, spy, startRelay, stopRelay, type P } from './lobby102';

test.use({ trace: 'off', video: 'off' });
test.beforeAll(startRelay);
test.afterEach(closeAll);
test.afterAll(stopRelay);

const D1 = 'Cùng giữ đèn sáng, đừng để quái dập đèn.';
const SHUT = 'Có bạn chưa vào được. Chọn cách chơi khác nhé.'; // V9
const TURN = 'Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.'; // V10
/** Danh sách trò (`hello.x`) mà máy này khai với máy chủ. */
const codes = (p: P) => {
  const lists = p.sent.flatMap((f) => (f.includes('"hello"') ? [...f.matchAll(/"x":(\[[^\]]*\])/g)].map((m) => JSON.parse(m[1]!) as string[]) : []));
  expect(lists.length, 'có tin hello').toBeGreaterThan(0);
  expect(lists.at(-1)).toContain('rseat'); // đúng danh sách khả năng, không phải đọc hụt
  return lists.at(-1)!.filter((c) => c === 'gate' || c === 'lamp');
};

test('1-1 · 1-2 · 1-3: bật đủ công tắc thử thì 5 thẻ một trang ở hai cỡ màn; chạm 💡 đọc D1 và có 3 hình', async ({ browser }) => {
  test.setTimeout(600_000);
  for (const size of [SMALL, BIG]) {
    const A = await player(browser, 'Bơ', { size, query: '&coop&gate&lamp' });
    await spy(A.page);
    await A.page.getByTestId('lobby-create').tap();
    for (const id of ['story', 'free', 'coop', 'gate', 'lamp']) await expect(A.page.getByTestId(`mode-card-${id}`)).toBeVisible();
    await expect(A.page.getByTestId('mode-page-next')).toHaveCount(0);
    const card = A.page.getByTestId('mode-card-lamp');
    await card.tap();
    await expect(card).toHaveAttribute('aria-checked', 'true');
    await expect(card.locator('.mp-lb')).toHaveText('💡Giữ Đèn');
    await expect.poll(() => heard(A.page)).toContain(D1);
    await expect(A.page.getByTestId('mode-how').locator('.mp-step')).toHaveCount(3);
    const box = (await card.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    await fits(A.page, `5 thẻ ${size.width}`);
    await shot(A.page, 'den-01-bang-chon');
    await A.page.getByTestId('mode-how').tap();
    await expect(A.page.getByTestId('mode-zoom')).toBeVisible();
    await shot(A.page, 'den-02-phong-to');
    await A.page.getByTestId('mode-zoom-ok').tap();
    await A.page.getByTestId('create-ok').tap();
    await expect(A.page.getByTestId('lobby-pick')).toHaveAttribute('data-mode', 'lamp');
    await fits(A.page, `phòng Đèn ${size.width}`);
    await shot(A.page, 'den-03-phong');
    expect(codes(A)).toEqual(['gate', 'lamp']);
    expect(A.errors).toEqual([]);
    await A.page.context().close();
  }
});

test('1-5: tắt cờ thì không dấu vết, tin hello không đổi; hai cờ tách riêng', async ({ browser }) => {
  test.setTimeout(600_000);
  for (const [query, has, lacks] of [
    ['', [], ['gate', 'lamp']],
    ['&gate', ['gate'], ['lamp']],
    ['&lamp', ['lamp'], ['gate']],
  ] as const) {
    const A = await player(browser, 'Bơ', { query });
    await A.page.getByTestId('lobby-create').tap();
    await expect(A.page.getByTestId('mode-card-free')).toBeVisible();
    for (const id of has) await expect(A.page.getByTestId(`mode-card-${id}`)).toHaveCount(1);
    for (const id of lacks) await expect(A.page.getByTestId(`mode-card-${id}`)).toHaveCount(0);
    if (!has.includes('lamp' as never)) await expect(A.page.getByTestId('lobby')).not.toContainText(/Giữ Đèn|sắp có|💡/);
    if (!query) await shot(A.page, 'den-04-co-tat');
    await A.page.getByTestId('create-ok').tap();
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    expect(codes(A)).toEqual(has);
    await A.page.context().close();
  }
});

test('1-4: bạn thiếu trò đang chọn (có trò kia) thì 🚀 mờ 🔒 + 🔒🔄, đọc V9; đổi sang trò bạn chơi được thì sáng lại — cả hai chiều', async ({ browser }) => {
  test.setTimeout(900_000);
  for (const [mine, theirs] of [['lamp', 'gate'], ['gate', 'lamp']] as const) {
    const A = await player(browser, 'Bơ', { query: '&gate&lamp' });
    const B = await player(browser, 'Sữa', { query: `&${theirs}`, size: BIG });
    const code = await create(A.page);
    await pick(A.page, mine);
    await join(B.page, code);
    const go = A.page.getByTestId('lobby-start');
    await expect(A.page.getByTestId('member-mode-lock-1')).toHaveText('🔒🔄', { timeout: 30_000 });
    await expect(go).toHaveAttribute('aria-disabled', 'true');
    await expect(go.locator('.lb-need')).toHaveText('🔒');
    await spy(A.page);
    await go.tap({ force: true });
    await expect.poll(() => heard(A.page)).toEqual([SHUT]);
    await expect(A.page.getByTestId('lobby-count')).toHaveCount(0);
    await fits(A.page, `khoá ${mine}`);
    await shot(A.page, `den-05-khoa-${mine}`);
    await pick(A.page, theirs);
    await expect(go).toHaveAttribute('aria-disabled', 'false', { timeout: 30_000 });
    await expect(A.page.getByTestId('member-mode-lock-1')).toHaveCount(0);
    await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', theirs, { timeout: 30_000 });
    expect([...A.errors, ...B.errors]).toEqual([]);
    await closeAll({ browser });
  }
});

test('2-8: phòng 4 bé chọn 💡: ván 3 bé, bé ở lại thấy ⏳ và nghe V10 một lần, chạm ⏳ thì nghe lại', async ({ browser }) => {
  test.setTimeout(600_000);
  const q = '&lamp&party=6';
  const A = await player(browser, 'Bơ', { query: q });
  const code = await create(A.page);
  // Hai bé giả (LanSession thật, không vẽ) trong trang đội trưởng, rồi một máy thật vào sau cùng.
  await A.page.evaluate(
    async ({ port, code }) => {
      const path = '/src/net/session.ts';
      const { LanSession } = (await import(/* @vite-ignore */ path)) as typeof import('../../src/net/session');
      const w = window as unknown as { __bots: unknown[] };
      const sum = window.__mca!.app.openLobby!.summary!;
      w.__bots = [];
      for (const n of ['Mít', 'Dâu']) {
        const mem = new Map<string, string>();
        const bot = new LanSession({ url: `ws://127.0.0.1:${port}/lan`, kind: 'lan', WebSocketCtor: WebSocket as never, hero: { cls: 'ranger', g: 'f', lv: 1, n }, storage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) } as never, party6: true, cap: 6, modes: ['lamp'] });
        bot.join(code);
        for (let i = 0; i < 300 && bot.room.me < 0; i++) await new Promise((r) => setTimeout(r, 100));
        bot.setHero(bot.hero, sum);
        w.__bots.push(bot);
      }
    },
    { port: relay.port, code },
  );
  const B = await player(browser, 'Sữa', { query: q });
  await spy(B.page);
  await join(B.page, code);
  await expect(A.page.locator('[data-testid^="member-status-"]')).toHaveCount(4, { timeout: 30_000 });
  await pick(A.page, 'lamp');
  await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', 'lamp', { timeout: 30_000 });
  await A.page.getByTestId('lobby-start').tap();
  await A.page.waitForFunction(() => window.__mca?.party()?.heroes.length === 3 && !!window.__mca.maze()?.world.level.id.startsWith('hold:lamp:'), undefined, { timeout: 120_000 });
  const chip = B.page.getByTestId('wait-village');
  await expect(chip).toBeVisible({ timeout: 90_000 });
  await expect.poll(async () => (await heard(B.page)).filter((t) => t === TURN).length, { timeout: 30_000 }).toBe(1);
  await shot(B.page, 'den-06-be-cho');
  await B.page.addStyleTag({ content: '[data-testid=debug-chip] { display: none }' }); // thanh DEBUG chỉ có ở bản thử, đè đúng chỗ chip
  await chip.click();
  await expect.poll(async () => (await heard(B.page)).filter((t) => t === TURN).length).toBe(2);
  expect([...A.errors, ...B.errors]).toEqual([]);
});
