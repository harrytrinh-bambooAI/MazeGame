import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, newGameByKeyboard, submitCreate } from './helpers';

// S97-20 C8 · AC-097G-5-9, 6-1 (PD-674 / 680 / 682): bật `t4Live` trong test → nút T4 trên cây vòng (đã mở / chưa đủ cấp / thiếu Thử Lòng / thiếu nút) và chiêu lớn trong Kho chiêu.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const LANE = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' } as const;
type Cls = keyof typeof LANE;
const SHOTS = process.env['T4_SHOTS'];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function open(page: Page, cls: Cls, level: number, marks: number[], nodes: string[], sa: number[] = [0, 0, 0, 0], t4 = true) {
  await newGameByKeyboard(page, 'Bo');
  const flags = marks.map((m) => `story:TL-${cls}-${m}`).concat(nodes.map((n) => `tal:${cls}:${n}`));
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = ${t4}; return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  if (sa.some((x) => x)) await page.evaluate((v) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(...v), sa);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-ring')).toBeVisible();
}

/**
 * Ô T4 (kể cả vòng chọn 2 px) và nhãn của nó không chồng BẤT KỲ thứ gì trên cây: nút (hình tròn), nhãn 🔒 / ✔, thẻ giá, dấu ✦, Tâm, 🚫;
 * ô ≥ 44 px, nằm trong khung; không cuộn dọc (S98-12: so cả nhãn, không chỉ hộp chạm).
 */
async function checkLayout(page: Page): Promise<string[]> {
  const r = (await page.evaluate(`(() => {
    const ring = document.querySelector('[data-testid=talent-ring]');
    const t4 = document.querySelector('[data-testid=talent-node-t4]');
    const R = ring.getBoundingClientRect(), B = t4.getBoundingClientRect();
    const rect = (e) => e.getBoundingClientRect();
    const circle = (e, grow = 0) => { const q = rect(e); return { x: q.left + q.width / 2, y: q.top + q.height / 2, r: q.width / 2 + grow }; };
    // khe (px) giữa hai hình; âm = chồng
    const cc = (a, c) => Math.hypot(a.x - c.x, a.y - c.y) - a.r - c.r;
    const cr = (a, q) => Math.hypot(Math.max(q.left - a.x, 0, a.x - q.right), Math.max(q.top - a.y, 0, a.y - q.bottom)) - a.r;
    const rr = (p, q) => Math.max(q.left - p.right, p.left - q.right, q.top - p.bottom, p.top - q.bottom);
    const me = circle(t4, 2), bd = rect(t4.querySelector('.bd'));
    const bad = [];
    const name = (e) => (e.closest('[data-testid^=talent-node-]')?.getAttribute('data-testid') ?? '') + ' ' + e.getAttribute('class');
    const hit = (what, gap) => { if (gap < -0.05) bad.push(what + ' ' + gap.toFixed(1)); };
    for (const e of ring.querySelectorAll('.nd, .core, .xpair')) {
      if (e === t4) continue;
      hit('ô×' + name(e), cc(me, circle(e)));
      hit('nhãn×' + name(e), cr(circle(e), bd));
    }
    for (const e of ring.querySelectorAll('.nd .bd, .nd .cost, .nd .ht')) {
      if (t4.contains(e) || !rect(e).width) continue;
      hit('ô×' + name(e), cr(me, rect(e)));
      hit('nhãn×' + name(e), rr(bd, rect(e)));
    }
    for (const [what, q] of [['ô', { left: me.x - me.r, right: me.x + me.r, top: me.y - me.r, bottom: me.y + me.r }], ['nhãn', bd]])
      if (q.left < R.left - 0.05 || q.right > R.right + 0.05 || q.top < R.top - 0.05 || q.bottom > R.bottom + 0.05) bad.push(what + ' ra ngoài khung cây');
    const scroll = [...document.querySelectorAll('.overlay.base, .overlay.base *')]
      .filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1)
      .map((e) => e.className);
    return { w: B.width, h: B.height, bad, scroll, page: document.documentElement.scrollHeight - window.innerHeight };
  })()`)) as { w: number; h: number; bad: string[]; scroll: string[]; page: number };
  expect(Math.min(r.w, r.h)).toBeGreaterThanOrEqual(44);
  expect(r.scroll).toEqual([]);
  expect(r.page).toBeLessThanOrEqual(0);
  return r.bad;
}

// 6 Lối × 5 khổ (T4-LAYOUT-098 §1.6): đổi Lối bằng nút 🔀 ở Làng.
const MATRIX = [
  { name: '667', w: 667, h: 375, sa: [0, 0, 0, 0] },
  { name: '932', w: 932, h: 430, sa: [0, 0, 0, 0] },
  { name: '812sa', w: 812, h: 375, sa: [0, 44, 21, 44] },
  { name: '844sa', w: 844, h: 390, sa: [0, 47, 21, 47] },
  { name: '932sa', w: 932, h: 430, sa: [0, 59, 21, 59] },
];
// Một trang cho mỗi nghề (mở ván mới rất chậm): cấp 1 (mọi nhãn 🔒, rộng nhất) rồi cấp 40, mỗi lần đi đủ 5 khổ × 2 Lối.
for (const cls of Object.keys(LANE) as Cls[]) {
  test(`S98-12 · ${cls}: 2 Lối × 5 khổ, ô T4 và nhãn 0 chồng, đang chọn hay không`, async ({ page }) => {
    test.setTimeout(900_000);
    await page.setViewportSize({ width: 667, height: 375 });
    await open(page, cls, 1, [10, 20], []);
    const node = page.getByTestId('talent-node-t4');
    const lanes = new Set<string>();
    const bad: string[] = [];
    for (const level of [1, 40]) {
      if (level === 40) await app(page, `await app.runCheat('level 40'); for (const m of [10, 20, 30, 40]) await app.runCheat('flag story:TL-${cls}-' + m);`);
      for (const sz of MATRIX) {
        await page.setViewportSize({ width: sz.w, height: sz.h });
        await page.evaluate((v) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(...v), [...sz.sa]);
        for (let i = 0; i < 2; i++) {
          await expect(node.locator('.icon:not(.ph)')).toBeVisible();
          await page.waitForTimeout(250);
          const lane = (await node.getAttribute('data-lane'))!;
          lanes.add(lane);
          // hai trạng thái: đang chọn một nút thường, rồi đang chọn ô T4 (thêm vòng chọn)
          await page.getByTestId('talent-node-loi1.1').click();
          const plain = await checkLayout(page);
          await node.click();
          await expect(node).toHaveAttribute('aria-pressed', 'true');
          bad.push(...[...plain, ...(await checkLayout(page))].map((x) => `${sz.name} ${lane} cấp${level}: ${x}`));
          if (SHOTS) await page.locator('.tr-book').screenshot({ path: `${SHOTS}/m-${sz.name}-${lane}-cap${level}.png`, animations: 'disabled' });
          await page.getByTestId('talent-swap').click();
          await page.getByTestId('talent-swap-ok').click();
          await expect(node).not.toHaveAttribute('data-lane', lane);
        }
      }
    }
    expect(lanes.size).toBe(2);
    expect(bad).toEqual([]);
  });
}

// t4Live tắt: không ô T4, không nút nào bị nhích, không lớp CSS / bố cục mới.
for (const cls of Object.keys(LANE) as Cls[]) {
  test(`t4Live tắt · ${cls}: cây không có ô T4, mọi nút đúng toạ độ RING_LAYOUT`, async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
    await open(page, cls, 40, [10, 20, 30, 40], [], [0, 0, 0, 0], false);
    await expect(page.getByTestId('talent-node-t4')).toHaveCount(0);
    const off = (await page.evaluate(`(async () => {
      const { RING_LAYOUT } = await import('/src/ui/talentRingLayout.ts');
      const ring = document.querySelector('[data-testid=talent-ring]');
      const W = ring.clientWidth, H = ring.clientHeight;
      const b = H / 2 - 62 / 2 - 6, a = Math.min(W / 2 - 62 / 2 - 6, b * 2);
      return Object.entries(RING_LAYOUT['${cls}'].nodes).filter(([id, p]) => {
        const e = ring.querySelector('[data-testid="talent-node-' + id + '"]');
        return Math.abs(parseFloat(e.style.left) - (W / 2 + p[0] * a)) > 0.1 || Math.abs(parseFloat(e.style.top) - (H / 2 + p[1] * b)) > 0.1;
      }).map(([id]) => id);
    })()`)) as string[];
    expect(off, cls).toEqual([]);
  });
}

// K-251231-752: ván 3D có cỗ máy (kèm Giáp) khi t4Live bật; tắt thì như cũ (không tạo).
test('3D: cỗ máy chỉ được tạo khi t4Live bật', async ({ page }) => {
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await page.goto('/?r3d=cel');
  await page.getByTestId('register-name').fill('Kem');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca3d?.run(), null, { timeout: 60_000 });
  for (const on of [false, true]) {
    await page.evaluate(`(async () => { const app = window.__mca3d.run().app; app.content.talents.live = true; app.content.talents.t4Live = ${on}; window.__old = window.__mca3d.run(); await app.play(app.character.id, 'gen:forest:tm891-${on}'); })()`);
    await page.waitForFunction(() => !!window.__mca3d!.run() && window.__mca3d!.run() !== (window as unknown as { __old: unknown }).__old, null, { timeout: 60_000 });
    const eng = await page.evaluate(() => { const e = (window.__mca3d!.run() as unknown as { world: { engines: { armor: unknown } | null } }).world.engines; return e ? { armor: !!e.armor } : null; });
    expect(eng).toEqual(on ? { armor: true } : null);
  }
});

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
        expect(await checkLayout(page)).toEqual([]);
        await shot(page, `da-mo-${cls}`);
        await page.getByTestId('book-sub-kit').click();
        const sk = page.getByTestId(`kit-skill-tal_${LANE[cls]}_t4`);
        await expect(sk).toBeVisible();
        await sk.click();
        await page.getByTestId('kit-slot-2').click();
        await expect(page.getByTestId('kit-slot-2')).toHaveAttribute('data-skill', `tal_${LANE[cls]}_t4`);
        await expect(page.getByTestId('kit-slot-4')).toHaveCount(0);
        // bé chưa biết đọc: ô và thẻ chiêu phải có hình, không để trống
        for (const id of ['kit-slot-2', `kit-skill-tal_${LANE[cls]}_t4`]) await expect(page.getByTestId(id).locator('.icon:not(.ph)')).toBeVisible();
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
        expect(await checkLayout(page)).toEqual([]);
        await shot(page, k.file);
        await page.getByTestId('book-sub-kit').click();
        await expect(page.getByTestId('kit-vault')).toBeVisible();
        await expect(page.getByTestId('kit-skill-tal_khien_day_len_t4')).toHaveCount(0);
      });
    }
  });
}
