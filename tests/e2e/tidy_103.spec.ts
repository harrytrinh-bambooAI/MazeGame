// K-260101-295 · 1.0.3 «Gọn mắt»: #59 bản đồ (AC-103G-59-1, 59-5) và #30 vai đội ở sảnh (AC-103G-30-1..6). Ảnh để soát mắt: `SHOTS=<thư mục>`.
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
import { BIG, create, join, player, SMALL, startRelay, stopRelay } from './lobby102';

const SHOTS = process.env['SHOTS'] ?? 'test-results-tidy103';
test.setTimeout(240_000);
test.beforeAll(startRelay);
test.afterAll(() => stopRelay());

for (const size of [SMALL, BIG]) {
  test(`#59 bản đồ: 4 vùng khoá có bóng boss · ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await newGameByKeyboard(page, 'Ms');
    await page.evaluate(async () => {
      await window.__mca!.app.endMaze();
      window.__mca!.app.openJourneys('forest');
    });
    const tops: number[] = [];
    for (const r of ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) {
      const node = page.getByTestId(`journey-region-${r}`);
      const b = (await node.boundingBox())!;
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(43.5);
      tops.push(Math.round(b.y));
      if (r !== 'forest') await expect(node.locator('.asprite.sil[data-clip]')).toBeVisible({ timeout: 30_000 });
    }
    expect(new Set(tops).size).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
    await page.screenshot({ path: `${SHOTS}/map-${size.width}.png` });
  });

  test(`#30 sảnh: icon vai + gợi ý · ${size.width}`, async ({ browser }) => {
    const a = await player(browser, 'Bo', { size });
    const b = await player(browser, 'Sua', { size });
    try {
      await join(b.page, await create(a.page));
      for (const p of [a.page, b.page]) {
        const icons = p.getByTestId('member-role');
        await expect(icons).toHaveCount(2);
        for (const i of await icons.all()) expect((await i.boundingBox())!.width).toBeGreaterThanOrEqual(23.5);
        await expect(p.getByTestId('role-hint')).toBeVisible();
        const slots = await p.getByTestId('role-hint').locator('.lb-role-slot').count();
        expect([3, 4, 5, 6]).toContain(slots);
        expect(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      }
      await a.page.screenshot({ path: `${SHOTS}/lobby-captain-${size.width}.png` });
      await b.page.screenshot({ path: `${SHOTS}/lobby-guest-${size.width}.png` });
      expect([...a.errors, ...b.errors]).toEqual([]);
    } finally {
      await a.page.context().close();
      await b.page.context().close();
    }
  });
}

// ── K-260101-389: TC-103G-30-7-1, 30-8-1. CHƯA CHẠY. Máy cũ: OLD_BASE=http://localhost:<cổng bản 1.0.2 thật>. ──
const OLD = process.env['OLD_BASE'];
const asClass = (cls: string) => async (p: import('@playwright/test').Page) => {
  await p.evaluate(`(async () => { const app = window.__mca.app; const c = await app.createCharacter({ name: 'K', classId: '${cls}', gender: 'female' }); await app.enterVillage(c.id); })()`);
};

test('G-30-7-1 bé Dược Sĩ mất mạng: icon mờ cùng hàng, ô 🧪 vẫn sáng; rời hẳn: ô tắt, ✔ mất', async ({ browser }) => {
  const a = await player(browser, 'Bo', { size: SMALL, setup: asClass('guardian') });
  const b = await player(browser, 'Sua', { setup: asClass('alchemist') });
  const c = await player(browser, 'Kem', { setup: asClass('ranger') });
  try {
    const code = await create(a.page);
    await join(b.page, code);
    await join(c.page, code);
    const hint = a.page.getByTestId('role-hint');
    const buff = hint.locator('.lb-role-slot[data-role=buff]');
    await expect(hint).toHaveAttribute('data-full', '1', { timeout: 60_000 });
    await b.page.context().setOffline(true);
    const row = a.page.locator('.lb-member.away');
    await expect(row).toHaveCount(1, { timeout: 90_000 });
    await expect(row.getByTestId('member-role')).toHaveAttribute('data-role', 'buff');
    expect(await row.evaluate((e) => [e, e.querySelector('[data-testid=member-role]')!].some((x) => Number(getComputedStyle(x).opacity) < 1 || getComputedStyle(x).filter !== 'none')), 'mờ').toBe(true);
    await expect(buff).toHaveAttribute('data-on', '1');
    await a.page.screenshot({ path: `${SHOTS}/G-30-7-1_cho.png` });
    await b.page.context().setOffline(false);
    await expect(a.page.locator('.lb-member.away')).toHaveCount(0, { timeout: 90_000 });
    await b.page.getByTestId('lobby-leave').click();
    await b.page.getByRole('button', { name: /^(✔|Rời|Đồng ý)/ }).first().click({ timeout: 5_000 }).catch(() => {});
    await expect(a.page.getByTestId('member-role')).toHaveCount(2, { timeout: 90_000 });
    await expect(buff).toHaveAttribute('data-on', '0');
    await expect(a.page.getByTestId('role-hint-full')).toHaveCount(0);
    await a.page.screenshot({ path: `${SHOTS}/G-30-7-1_roi.png` });
  } finally {
    for (const p of [a, b, c]) await p.page.context().close();
  }
});

test('G-30-8-1 phòng có máy 1.0.2 thật: icon suy từ nghề, không thêm tin, PROTOCOL_VERSION giữ nguyên, máy cũ 0 lỗi', async ({ browser }) => {
  test.skip(!OLD, 'cần OLD_BASE = bản 1.0.2 thật đang phục vụ ở localhost');
  const a = await player(browser, 'Bo', { setup: asClass('alchemist') });
  const b = await player(browser, 'Sua', { base: OLD!, setup: asClass('guardian') });
  try {
    await join(b.page, await create(a.page));
    await expect(a.page.getByTestId('member-role')).toHaveCount(2, { timeout: 60_000 });
    expect(await a.page.getByTestId('member-role').evaluateAll((es) => es.map((e) => e.getAttribute('data-role')).sort())).toEqual(['buff', 'hold']);
    // Loại tin máy mới gửi khi có sảnh icon: không được có loại nào mang vai.
    const kinds = [...new Set(a.sent.map((s) => /"[kt]":"([A-Za-z.]+)"/.exec(s)?.[1] ?? '?'))];
    expect(kinds.filter((k) => /role|vai/i.test(k)), kinds.join(' ')).toEqual([]);
    expect(a.sent.some((s) => /"role[A-Za-z]*":"(hold|hit|buff|pet)"/.test(s))).toBe(false);
    const { PROTOCOL_VERSION } = await import('../../src/net/protocol');
    expect(PROTOCOL_VERSION).toBe(6);
    expect([...a.errors, ...b.errors]).toEqual([]);
  } finally {
    await a.page.context().close();
    await b.page.context().close();
  }
});
