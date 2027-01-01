import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251228-246 (IN-44): bảng so đồ ở khung chi tiết Cửa hàng + Balo = kết quả compareEquip. Ảnh: Docs/qa/equip-compare
const OUT = process.env.EC_OUT ?? 'Docs/qa/equip-compare';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { id: '932', w: 932, h: 430, sa: '0,59,21,59' },
  { id: '667', w: 667, h: 375, sa: '0,0,0,0' },
  { id: '1180', w: 1180, h: 820, sa: '0,0,0,0' },
] as const;

async function boot(page: Page, size: (typeof SIZES)[number]) {
  await page.setViewportSize({ width: size.w, height: size.h });
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto(`/?res=1&sa=${size.sa}`);
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Kem');
  await submitCreate(page);
  await waitForMaze(page);
  await page.evaluate(async () => {
    const a = window.__mca!.app;
    await a.cmd('dev.grant', { exp: 3000 });
    for (let i = 0; i < 8; i++) await a.service.dispatch({ type: 'reward.claim', charId: a.store.get().charId!, requestId: `ec-${i}`, source: { kind: 'boss', key: `run:ec-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } } as never);
    await a.equipBest();
    a.store.set({ toasts: [] } as never);
  });
}

/** So số hiển thị với compareEquip chạy lại trong trang cho đúng món đang chọn (data-item). */
async function expectMatches(page: Page) {
  const box = page.getByTestId('equip-compare');
  await expect(box).toBeVisible();
  const id = (await box.getAttribute('data-item'))!;
  const ref = await page.evaluate(async (itemId) => {
    const a = window.__mca!.app as any;
    const mod = '/src/domain/autoequip/autoequip.ts';
    const { compareEquip } = await import(/* @vite-ignore */ mod);
    const v = a.service.view(a.store.get().charId);
    const o = v.shop?.offers.concat(v.shop.pins).find((x: any) => x.offerId === itemId);
    const item = v.items.get(itemId) ?? { ...o, id: itemId };
    return compareEquip(a.content, v.character, v.items, item, true, true);
  }, id);
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const t = await page.getByTestId('ec-power').innerText();
  expect(t).toContain(`${r2(ref.power.before)} → ${r2(ref.power.after)}`);
  expect(await page.getByTestId('ec-power').getAttribute('data-delta')).toBe(String(ref.power.delta));
  const changed = ref.stats.filter((s: any) => s.delta !== 0);
  await expect(page.locator('[data-testid^=ec-stat-]')).toHaveCount(changed.length);
  for (const s of changed) {
    const el = page.getByTestId(`ec-stat-${s.key}`);
    await expect(el).toContainText(`${r2(s.before)} → ${r2(s.after)}`);
    await expect(el.locator('em')).toHaveClass(s.delta > 0 ? /up/ : /down/);
  }
  await expect(page.getByTestId('ec-set-broken')).toHaveCount(ref.setsBroken.length);
  await expect(page.getByTestId('ec-set-gained')).toHaveCount(ref.setsGained.length);
  await expect(page.getByTestId('ec-can')).toHaveAttribute('data-can', String(ref.canEquip));
  if (ref.power.delta !== 0) await expect(page.getByTestId('ec-power').locator('em')).toHaveClass(ref.power.delta > 0 ? /up/ : /down/);
  return ref;
}

async function noScrollAndTap(page: Page, btn: string) {
  expect(await page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight + 1), 'không cuộn dọc').toBe(true);
  const bb = (await page.getByTestId(btn).boundingBox())!;
  expect(bb.height, `${btn} ≥ 44`).toBeGreaterThanOrEqual(43.5);
  expect(bb.width, `${btn} ≥ 44`).toBeGreaterThanOrEqual(43.5);
}

for (const size of SIZES) {
  test(`IN-44 Cửa hàng: bảng so khớp compareEquip · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openBase(window.__mca!.app.store.get().charId!, 'shop'));
    const offers = page.getByTestId('shop-offers').locator('.item-line');
    await expect(offers.first()).toBeVisible();
    const n = Math.min(await offers.count(), 4);
    for (let i = 0; i < n; i++) {
      await offers.nth(i).click();
      await expectMatches(page);
      if (i === 0) await page.screenshot({ path: `${OUT}/${size.id}-shop.png` });
    }
    await noScrollAndTap(page, 'buy');
  });

  test(`IN-44 Balo: bảng so khớp compareEquip · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openBag());
    const items = page.getByTestId('bag-list').locator('.bag-item, .item-line');
    await expect(items.first()).toBeVisible();
    let checked = 0;
    const cnt = await items.count();
    for (let i = 0; i < cnt && checked < 4; i++) {
      await items.nth(i).click();
      if (await page.getByTestId('equip-compare').count()) {
        await expectMatches(page);
        if (checked === 0) await page.screenshot({ path: `${OUT}/${size.id}-bag.png` });
        checked++;
        if (checked === 1) await noScrollAndTap(page, 'equip'); // nút Mặc vào khi bảng đang hiện
      }
      const back = page.getByTestId('detail-back'); // máy nhỏ: chi tiết là tờ phủ, quay lại danh sách
      if (await back.isVisible()) await back.click();
    }
    expect(checked, 'có ít nhất 1 món để so').toBeGreaterThan(0);
  });
}
