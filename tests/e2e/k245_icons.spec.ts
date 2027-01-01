import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251228-245 (IN-38): 18 icon lô 1 thay emoji ở Balo, dấu so ⚡ Chiến lực, icon NPC trên minimap. Ảnh: Docs/qa/k245-icons (K245_TAG=before|after).
// Chạy: PW_PORT=5339 npx playwright test tests/e2e/k245_icons.spec.ts --project=chromium --workers=1
const OUT = 'Docs/qa/k245-icons';
mkdirSync(OUT, { recursive: true });
const TAG = process.env.K245_TAG ?? 'after';
const SIZES = [
  { id: '932', w: 932, h: 430, sa: '0,59,21,59' },
  { id: '667', w: 667, h: 375, sa: '0,0,0,0' },
] as const;
const EMOJI = /[\p{Extended_Pictographic}▲▼↑↓⚡]/u;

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
    for (let i = 0; i < 8; i++) await a.service.dispatch({ type: 'reward.claim', charId: a.store.get().charId!, requestId: `k245-${i}`, source: { kind: 'boss', key: `run:k245-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } } as never);
    await a.equipBest();
    a.store.set({ toasts: [] } as never);
  });
}

for (const size of SIZES) {
  test(`K-245 Balo: nhóm + thanh công cụ + dấu so, không còn emoji · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(() => window.__mca!.app.openBag());
    await expect(page.getByTestId('bag-list')).toBeVisible();
    await page.screenshot({ path: `${OUT}/${TAG}-${size.id}-bag.png` });
    if (TAG !== 'before') {
      const txt = await page.evaluate(() => {
        const q = (s: string) => [...document.querySelectorAll(s)].map((e) => e.textContent ?? '').join('');
        // 🧍 "Đang mặc" chưa có icon lô 1 → loại khỏi kiểm.
        const groups = [...document.querySelectorAll('[data-testid=bag-groups] button')].filter((b) => b.getAttribute('data-testid') !== 'bag-worn').map((b) => b.textContent ?? '').join('');
        return { groups, tools: q('[data-testid=bag-sort], [data-testid=bag-quicksell], [data-testid=equip-best]'), power: q('[data-testid=bag-item-power]'), n: document.querySelectorAll('[data-testid=bag-item-power]').length };
      });
      expect(txt.groups, 'nhóm Balo').not.toMatch(EMOJI);
      expect(txt.tools, 'thanh công cụ').not.toMatch(EMOJI);
      expect(txt.power, 'dấu so Chiến lực trong lưới').not.toMatch(EMOJI);
      const frames = await page.locator('[data-testid=bag-groups] .icon, .bag-tools .icon').count();
      expect(frames, 'có icon vẽ').toBeGreaterThanOrEqual(8);
    }
    // bảng so ⚡
    const items = page.getByTestId('bag-list').locator('.bag-item, .item-line');
    const cnt = await items.count();
    for (let i = 0; i < cnt; i++) {
      await items.nth(i).click();
      if (await page.getByTestId('equip-compare').count()) break;
      const back = page.getByTestId('detail-back');
      if (await back.isVisible()) await back.click();
    }
    await expect(page.getByTestId('ec-power')).toBeVisible();
    await page.screenshot({ path: `${OUT}/${TAG}-${size.id}-compare.png` });
    if (TAG !== 'before') {
      expect(await page.getByTestId('ec-power').innerText(), 'hàng ⚡ Chiến lực').not.toMatch(EMOJI);
      expect(await page.getByTestId('ec-power').locator('.icon').count()).toBe(2);
    }
  });

  test(`K-245 Minimap làng: icon NPC là khung npc_*, không còn Text emoji · ${size.id}`, async ({ page }) => {
    await boot(page, size);
    await page.evaluate(async () => { const a = window.__mca!.app; await a.enterVillage(a.store.get().charId!); });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/${TAG}-${size.id}-minimap.png`, clip: { x: 0, y: 0, width: Math.min(size.w, 340), height: Math.min(size.h, 270) } });
    if (TAG !== 'before') {
      const r = await page.evaluate(() => {
        const m = (window.__mca!.hud() as any).mini;
        const marks = m.marks.map((k: any) => k.o);
        return { texts: marks.filter((o: any) => o.type === 'Text').length, npc: marks.filter((o: any) => o.type === 'Image' && String(o.frame.name).startsWith('npc_')).map((o: any) => o.frame.name) };
      });
      expect(r.texts).toBe(0);
      expect(r.npc.length).toBeGreaterThanOrEqual(5);
      expect(r.npc).toEqual(expect.arrayContaining(['npc_shop', 'npc_smith']));
    }
  });
}
