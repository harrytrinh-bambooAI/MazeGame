import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// S97-20 C8 · AC-097G-5-9, 6-1 (PD-674 / 680 / 682): bật `t4Live` trong test → nút T4 trên cây vòng (đã mở / chưa đủ cấp / thiếu Thử Lòng / thiếu nút) và chiêu lớn trong Kho chiêu.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const LANE = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' } as const;
type Cls = keyof typeof LANE;
const SHOTS = process.env['T4_SHOTS'];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function open(page: Page, cls: Cls, level: number, marks: number[], nodes: string[]) {
  await newGameByKeyboard(page, 'Bo');
  const flags = marks.map((m) => `story:TL-${cls}-${m}`).concat(nodes.map((n) => `tal:${cls}:${n}`));
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = true; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-ring')).toBeVisible();
}

/** Nút T4 ≥ 44 px, nằm trong khung cây, không đè nút khác / tâm / dấu 🚫; không cuộn dọc. */
async function checkLayout(page: Page) {
  const r = await page.evaluate(() => {
    const ring = document.querySelector('[data-testid="talent-ring"]')!;
    const box = (e: Element) => e.getBoundingClientRect();
    const t4 = box(document.querySelector('[data-testid="talent-node-t4"]')!);
    const R = box(ring);
    const hit = [...ring.querySelectorAll('.nd, .core, .xpair')]
      .filter((e) => e.getAttribute('data-testid') !== 'talent-node-t4')
      .filter((e) => { const b = box(e); return b.left < t4.right && b.right > t4.left && b.top < t4.bottom && b.bottom > t4.top; })
      .map((e) => e.getAttribute('data-testid') ?? e.className);
    const scroll = [...document.querySelectorAll('.overlay.base, .overlay.base *')]
      .filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1)
      .map((e) => e.className);
    return { w: t4.width, h: t4.height, inside: t4.left >= R.left && t4.right <= R.right && t4.top >= R.top && t4.bottom <= R.bottom, hit, scroll, page: document.documentElement.scrollHeight - window.innerHeight };
  });
  expect(Math.min(r.w, r.h)).toBeGreaterThanOrEqual(44);
  expect(r.inside).toBe(true);
  expect(r.hit).toEqual([]);
  expect(r.scroll).toEqual([]);
  expect(r.page).toBeLessThanOrEqual(0);
}

for (const sz of SIZES) {
  test.describe(`${sz.w}x${sz.h}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h }, hasTouch: true });
    const shot = async (page: Page, name: string) => {
      if (!SHOTS) return;
      mkdirSync(SHOTS, { recursive: true });
      await page.screenshot({ path: `${SHOTS}/${name}-${sz.w}x${sz.h}.png` });
    };

    for (const cls of Object.keys(LANE) as Cls[]) {
      test(`${cls}: T4 đã mở → nút ✔, không nút Mua, chiêu lớn gắn được vào 1 trong 3 ô`, async ({ page }) => {
        await open(page, cls, 40, [10, 20, 30, 40], ['loi1.1', 'loi1.2']);
        const node = page.getByTestId('talent-node-t4');
        await expect(node).toHaveAttribute('data-state', 'owned');
        await node.click();
        await expect(page.getByTestId('talent-owned')).toBeVisible();
        await expect(page.getByTestId('talent-buy')).toHaveCount(0);
        await checkLayout(page);
        await shot(page, `da-mo-${cls}`);
        await page.getByTestId('book-sub-kit').click();
        const sk = page.getByTestId(`kit-skill-tal_${LANE[cls]}_t4`);
        await expect(sk).toBeVisible();
        await sk.click();
        await page.getByTestId('kit-slot-2').click();
        await expect(page.getByTestId('kit-slot-2')).toHaveAttribute('data-skill', `tal_${LANE[cls]}_t4`);
        await expect(page.getByTestId('kit-slot-4')).toHaveCount(0);
        // bé chưa biết đọc: ô và thẻ chiêu phải có hình, không để trống
        for (const id of ['kit-slot-2', `kit-skill-tal_${LANE[cls]}_t4`]) await expect(page.getByTestId(id).locator(`img[src$="${LANE[cls]}_t4.svg"]`)).toBeVisible();
        await shot(page, `kho-chieu-${cls}`);
      });
    }

    const LOCKED = [
      { name: 'chưa đủ cấp', file: 'chua-mo-cap', level: 39, marks: [10, 20, 30], nodes: ['loi1.1', 'loi1.2'], state: 'level', badge: '🔒40' },
      { name: 'thiếu Thử Lòng', file: 'chua-mo-thu', level: 40, marks: [10, 20, 30], nodes: ['loi1.1', 'loi1.2'], state: 'quest', badge: '📜40' },
      { name: 'thiếu nút T3', file: 'chua-mo-nut', level: 40, marks: [10, 20, 30, 40], nodes: [], state: 'prev', badge: '⛓' },
    ];
    for (const k of LOCKED) {
      test(`${k.name}: nút T4 khoá kèm lý do, không Mua, chiêu lớn không vào Kho chiêu`, async ({ page }) => {
        await open(page, 'guardian', k.level, k.marks, k.nodes);
        const node = page.getByTestId('talent-node-t4');
        await expect(node).toHaveAttribute('data-state', k.state);
        await expect(node).toContainText(k.badge);
        await node.click();
        await expect(page.getByTestId('talent-reason')).toHaveAttribute('data-reason', k.state);
        await expect(page.getByTestId('talent-fx')).toContainText(/Thử .+ 40/);
        await expect(page.getByTestId('talent-fx')).toContainText('2 nút Lối');
        await expect(page.getByTestId('talent-buy')).toHaveCount(0);
        await checkLayout(page);
        await shot(page, k.file);
        await page.getByTestId('book-sub-kit').click();
        await expect(page.getByTestId('kit-vault')).toBeVisible();
        await expect(page.getByTestId('kit-skill-tal_khien_day_len_t4')).toHaveCount(0);
      });
    }
  });
}
