// K-260101-177 (Harry 02/01): đổi được mọi món trang bị của mọi nghề, kể cả món bạn chưa dùng được. Hai trang cùng phòng: Hộ Vệ ↔ Pháp Sư.
// Chạy: VITE_RELAY_URL=ws://localhost:5487/lan PW_PORT=5486 RELAY_PORT=5487 npx playwright test trade_all_class --project=chromium --workers=1
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5487);
const SHOTS = process.env['SHOTS'] ?? 'test-results/trade-all';
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://localhost:<cổng>/lan (cùng RELAY_PORT) rồi chạy lại');

let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
});
test.afterAll(async () => {
  await relay.close();
});

const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
/** Nhân vật đang chơi (mới cập nhật nhất) — đúng nhân vật sảnh chọn. */
const CUR = `const id = [...app.store.get().characters].sort((a, b) => b.updatedAt - a.updatedAt)[0].id; await app.service.openCharacter(id); const v = app.service.view(id);`;
const balo = (p: Page) => ev<{ cls: string; owned: number; equipment: string; outfits: Record<string, Record<string, string>>; items: { id: string; tpl: string; source: string }[] }>(p, `${CUR} const items = [...v.items.values()].filter((i) => i.state === 'OWNED').map((i) => ({ id: i.id, tpl: i.templateId, source: i.source })); return { cls: v.character.classId, owned: items.length, equipment: JSON.stringify(v.character.equipment), outfits: v.character.outfits ?? {}, items };`);

async function newPlayer(browser: Browser, name: string, setup: string) {
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await ev(page, setup);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('net-pick-internet').click();
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 30_000 });
  return { ctx, page, errors };
}

const DO = `const run = async (charId, type, args) => { const r = await app.service.dispatch({ type, charId, requestId: crypto.randomUUID(), ...args }); if (!r.ok) throw new Error(type + ' ' + r.error.code); };`;
// A: Hộ Vệ từng thử Pháp Sư → đũa phép khởi đầu nằm trong Tủ đồ nghề Pháp Sư.
const SETUP_A = `
  ${DO}
  const { HERO_GATE } = await import('/src/domain/commands/heroCommands.ts'); HERO_GATE.live = true;
  app.updateSettings({ cheats: true });
  // nhân vật mới tạo, chưa vào mê cung nào (đang dở màn thì không đổi nghề được)
  const id = (await app.createCharacter({ name: 'Bon', classId: 'guardian', gender: 'male' })).id;
  await app.service.openCharacter(id);
  for (const classId of ['mage', 'guardian']) { await run(id, 'character.change', { classId, kid: 'bo', levelId: 'village' }); }
  await run(id, 'dev.grant', { items: [{ templateId: 'forest_sword', level: 1, rarity: 'rare' }, { templateId: 'forest_shield', level: 1, rarity: 'rare' }, { templateId: 'forest_armor', level: 1, rarity: 'rare' }] });
`;
// B: Pháp Sư.
const SETUP_B = `
  ${DO}
  app.updateSettings({ cheats: true });
  const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' });
  await app.service.openCharacter(c.id);
  await run(c.id, 'dev.grant', { items: [{ templateId: 'forest_wand', level: 1, rarity: 'uncommon' }, { templateId: 'forest_shield', level: 1, rarity: 'uncommon' }, { templateId: 'forest_armor', level: 1, rarity: 'uncommon' }] });
`;

/** Đặt món tên `name` thuộc loại ô `filter` (bộ lọc của bộ chọn); trả nhãn ô (kèm lý do nếu không đặt được). */
async function put(p: Page, slot: string, shot?: string) {
  await p.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
  await expect(p.getByTestId('trade-picker')).toBeVisible();
  await p.getByRole('dialog', { name: 'Chọn đồ từ balo' }).getByRole('button', { name: slot, exact: true }).tap();
  const cells = p.locator('[data-testid^="pick-item-"]');
  await expect(cells.first()).toBeVisible();
  const seen = await cells.evaluateAll((els) => els.map((e) => `${e.getAttribute('aria-label')}${e.querySelector('.tw-why')?.textContent ?? ''}`));
  if (shot) await p.screenshot({ path: `${SHOTS}/${shot}.png` });
  const free = p.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])');
  // mọi món cùng ô đều phải đặt được (không món nào đang mặc trong balo vì bộ chọn đã bỏ đồ đang mặc thì có dấu 👕)
  const blocked = seen.filter((s) => !s.includes('đang mặc') && /,/.test(s));
  if (await free.count()) await free.first().tap();
  else await p.getByTestId('pick-close').tap();
  await expect(p.getByTestId('trade-picker')).toHaveCount(0);
  return { seen, blocked };
}

test('Hộ Vệ ↔ Pháp Sư: đổi vũ khí, khiên, giáp của nghề mình theo cả hai chiều', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await newPlayer(browser, 'Bơ', SETUP_A);
  const B = await newPlayer(browser, 'Sữa', SETUP_B);
  const [a0, b0] = [await balo(A.page), await balo(B.page)];
  expect([a0.cls, b0.cls]).toEqual(['guardian', 'mage']);
  const wandId = a0.outfits['mage']!['weapon']!;
  expect(a0.items.find((i) => i.id === wandId)?.tpl).toBe('forest_wand');

  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId('lobby-enter-code').tap();
  for (const d of code) await B.page.getByTestId(`key-${d}`).tap();
  await B.page.getByTestId('key-ok').tap();
  await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
  await A.page.locator('[data-testid^="trade-open-"]').first().tap({ timeout: 30_000 });
  await B.page.getByTestId('req-accept').tap({ timeout: 30_000 });
  await expect(A.page.getByTestId('trade-window')).toBeVisible({ timeout: 30_000 });
  await expect(B.page.getByTestId('trade-window')).toBeVisible({ timeout: 30_000 });

  // A: vũ khí ×2 (kiếm dư + đũa của bộ Pháp Sư), khiên, áo. B: đũa, khiên, áo.
  const log: Record<string, unknown> = {};
  log['A vũ khí 1'] = await put(A.page, 'Vũ khí', 'picker-A-weapon');
  log['A vũ khí 2'] = await put(A.page, 'Vũ khí', 'picker-A-weapon2');
  log['A khiên'] = await put(A.page, 'Khiên');
  log['A áo'] = await put(A.page, 'Áo');
  log['B vũ khí'] = await put(B.page, 'Vũ khí', 'picker-B-weapon');
  log['B khiên'] = await put(B.page, 'Khiên');
  log['B áo'] = await put(B.page, 'Áo');
  console.log(JSON.stringify(log));
  const filled = (p: Page, who: string) => p.locator(`[data-testid^="trade-${who}-slot-"][aria-label${who === 'my' ? '^="Bỏ "' : '*="cấp"'}]`);
  await expect(filled(A.page, 'my'), 'A đặt đủ 4 món').toHaveCount(4);
  await expect(filled(A.page, 'your'), 'A thấy đủ 3 món của bạn').toHaveCount(3);
  await expect(filled(B.page, 'your'), 'B thấy đủ 4 món của bạn').toHaveCount(4);
  await A.page.screenshot({ path: `${SHOTS}/window-A.png` });
  await A.page.getByTestId('trade-confirm').tap();
  await B.page.getByTestId('trade-confirm').tap();
  await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 40_000 });
  await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 40_000 });

  await expect.poll(async () => (await balo(B.page)).items.filter((i) => i.source === 'TRADE').length, { timeout: 30_000 }).toBe(4);
  const [a1, b1] = [await balo(A.page), await balo(B.page)];
  expect(a1.owned + b1.owned, 'tổng số món').toBe(a0.owned + b0.owned);
  expect([a1.owned, b1.owned]).toEqual([a0.owned - 1, b0.owned + 1]);
  expect(a1.items.filter((i) => i.source === 'TRADE').map((i) => i.tpl).sort()).toEqual(['forest_armor', 'forest_shield', 'forest_wand']);
  expect(b1.items.filter((i) => i.source === 'TRADE').map((i) => i.tpl).sort()).toEqual(['forest_armor', 'forest_shield', 'forest_sword', 'forest_wand']);
  expect([a1.equipment, b1.equipment], 'không tự mặc').toEqual([a0.equipment, b0.equipment]);
  expect(a1.outfits['mage']?.['weapon'], 'đũa đã gỡ khỏi bộ Pháp Sư').toBeUndefined();
  // bộ Pháp Sư chỉ mất đúng những món đã đưa; món còn lại trong bộ vẫn nằm trong balo
  const kept = new Set(a1.items.map((i) => i.id));
  expect(a1.outfits['mage']).toEqual(Object.fromEntries(Object.entries(a0.outfits['mage']!).filter(([, id]) => kept.has(id))));

  // Bên nhận mở chi tiết kiếm (nghề khác) trong balo: không lỗi, không tự mặc.
  await B.page.goto('/?res=1');
  await B.page.waitForFunction(() => { const s = window.__mca?.app.store.get(); return !!s && s.characters.length > 0 && s.screen !== 'loading'; }, null, { timeout: 60_000 });
  await ev(B.page, `${CUR} await app.openBase(id, 'bag');`);
  await expect(B.page.getByTestId('bag-body')).toBeVisible({ timeout: 30_000 });
  await B.page.screenshot({ path: `${SHOTS}/balo-B-list.png` });
  await B.page.locator('[data-testid="bag-item"][aria-label^="Kiếm"]').first().tap({ timeout: 30_000 });
  await B.page.screenshot({ path: `${SHOTS}/balo-B-sword.png` });
  expect([...A.errors, ...B.errors]).toEqual([]);
  await A.ctx.close();
  await B.ctx.close();
});
