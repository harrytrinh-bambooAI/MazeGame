import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251229-392 · Full HD nét: canvas backing ≥ khổ hiển thị × DPR (có trần theo thiết bị), khổ điện thoại không đổi.
// Đo canvas Phaser + canvas splash + ảnh DOM bị phóng. Ảnh: PHASE=before|after.
const PHASE = process.env['PHASE'] ?? 'after';
const OUT = `${process.env['SHOTS'] ?? 'test-results/b392'}/${PHASE}`;
mkdirSync(OUT, { recursive: true });
test.use({ actionTimeout: 10_000 });

type Sz = { id: string; w: number; h: number; dpr: number; touch: boolean; ua?: string };
const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const SIZES: Sz[] = [
  { id: 'fhd-dpr1', w: 1920, h: 1080, dpr: 1, touch: false },
  { id: 'fhd-chrome950-dpr1', w: 1920, h: 950, dpr: 1, touch: false },
  { id: 'win125-dpr1.25', w: 1536, h: 730, dpr: 1.25, touch: false },
  { id: 'laptop1366-dpr1', w: 1366, h: 650, dpr: 1, touch: false },
  { id: 'fhd-dpr2', w: 1920, h: 1080, dpr: 2, touch: false },
  { id: 'ipad1180-dpr2', w: 1180, h: 820, dpr: 2, touch: true, ua: IPAD_UA },
  { id: 'phone932-dpr3', w: 932, h: 430, dpr: 3, touch: true },
];
const only = (process.env['ONLY'] ?? '').split(',').filter(Boolean);

const PROBE = `(() => {
  const dpr = window.devicePixelRatio;
  const cv = [...document.querySelectorAll('canvas')].map((c) => {
    const r = c.getBoundingClientRect();
    return { cls: c.className || c.parentElement?.id || '', w: c.width, h: c.height, cssW: Math.round(r.width), cssH: Math.round(r.height), k: r.width ? +(c.width / (r.width * dpr)).toFixed(2) : 0 };
  }).filter((c) => c.cssW > 40);
  const im = [];
  for (const el of document.querySelectorAll('#ui img, #ui [style*="background"], #ui *')) {
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) continue;
    const cs = getComputedStyle(el);
    let src = '';
    let nw = 0, nh = 0;
    if (el.tagName === 'IMG') { src = el.currentSrc; nw = el.naturalWidth; nh = el.naturalHeight; }
    else if (cs.backgroundImage && cs.backgroundImage.startsWith('url(')) { src = cs.backgroundImage.slice(5, -2); const i = window.__bgImgs?.[src]; if (i) { nw = i.w; nh = i.h; } }
    if (!src || src.startsWith('data:image/svg')) continue;
    im.push({ src: src.replace(location.origin, '').slice(0, 70), nw, nh, cssW: Math.round(r.width), cssH: Math.round(r.height) });
  }
  const g = window.__mca?.game;
  const ph = g ? { gw: g.config.width, gh: g.config.height, rw: g.renderer.width, rh: g.renderer.height, res: g.renderer.config?.resolution } : null;
  return { dpr, inner: [innerWidth, innerHeight], cv, im, ph };
})()`;

async function bgLoad(page: Page) {
  // Đọc cỡ gốc của ảnh nền CSS (url(...)) để so với khổ hiển thị.
  await page.evaluate(async () => {
    const w = window as unknown as { __bgImgs: Record<string, { w: number; h: number }> };
    w.__bgImgs = w.__bgImgs ?? {};
    const urls = new Set<string>();
    for (const el of document.querySelectorAll('#ui *')) {
      const b = getComputedStyle(el).backgroundImage;
      if (b && b.startsWith('url(')) urls.add(b.slice(5, -2));
    }
    await Promise.all([...urls].filter((u) => !w.__bgImgs[u] && !u.startsWith('data:')).map((u) => new Promise<void>((res) => { const i = new Image(); i.onload = () => { w.__bgImgs[u] = { w: i.naturalWidth, h: i.naturalHeight }; res(); }; i.onerror = () => res(); i.src = u; })));
  });
}

async function measure(page: Page, s: Sz, name: string, rows: Record<string, unknown>) {
  await page.waitForTimeout(600);
  await bgLoad(page);
  rows[name] = await page.evaluate(PROBE);
  await page.screenshot({ path: `${OUT}/${s.id}-${name}.png` });
}

for (const s of SIZES.filter((x) => !only.length || only.includes(x.id))) {
  test(`SHARP · ${s.id} ${s.w}x${s.h}@${s.dpr}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const ctx = await browser.newContext({
      baseURL: test.info().project.use.baseURL,
      viewport: { width: s.w, height: s.h },
      screen: { width: s.w, height: s.h },
      deviceScaleFactor: s.dpr,
      isMobile: s.touch,
      hasTouch: s.touch,
      ...(s.ua ? { userAgent: s.ua } : {}),
    });
    await ctx.addInitScript((ids) => {
      localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
      localStorage.setItem('mca.partyGuide.seen', '1');
    }, ALL_TUTORIALS);
    const page = await ctx.newPage();
    const rows: Record<string, unknown> = {};
    await page.goto('/?splash');
    await expect(page.getByTestId('splash')).toBeVisible();
    await page.waitForTimeout(2500);
    await measure(page, s, '1-splash', rows);
    await page.getByTestId('splash-start').click();
    await expect(page.getByTestId('register-name')).toBeVisible();
    await measure(page, s, '2-register', rows);
    await page.getByTestId('register-name').fill('Bo');
    await submitCreate(page, 'click');
    await waitForMaze(page);
    await page.waitForTimeout(800);
    await measure(page, s, '3-maze-hud', rows);
    const id = await page.evaluate(`(async () => { const a = window.__mca.app; a.updateSettings({ cheats: true }); return a.store.get().charId; })()`);
    await page.evaluate(`(async () => { const a = window.__mca.app; await a.play('${id}', 'village'); })()`);
    await page.waitForTimeout(1500);
    await measure(page, s, '4-village', rows);
    await page.evaluate(`(async () => { const a = window.__mca.app; await a.openBase('${id}', 'bag'); })()`);
    await page.waitForTimeout(600);
    await measure(page, s, '5-bag', rows);
    await page.getByLabel('Sách kỹ năng').first().click().catch(() => {});
    await page.waitForTimeout(400);
    await measure(page, s, '6-book', rows);
    await page.evaluate(`(async () => { const a = window.__mca.app; a.content.talents.live = true; })()`);
    await page.getByTestId('book-sub-talent').click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(600);
    await measure(page, s, '7-talent', rows);
    await page.evaluate(`(async () => { const a = window.__mca.app; a.store.set({ screen: 'title' }); })()`);
    await page.waitForTimeout(800);
    await measure(page, s, '8-title-chooser', rows);
    await page.evaluate(`(async () => { const a = window.__mca.app; a.store.set({ screen: 'journeys' }); })()`);
    await page.waitForTimeout(800);
    await measure(page, s, '9-journeys', rows);
    writeFileSync(`${OUT}/${s.id}.json`, JSON.stringify(rows, null, 1));
    // Máy tính chuột DPR 1 (Full HD, cả khi có thanh trình duyệt): canvas Phaser ≥ 97% khổ hiển thị × DPR ở mọi màn.
    if (!s.touch && s.dpr < 1.5) {
      for (const [name, r] of Object.entries(rows)) {
        const g = (r as { cv: { cls: string; k: number }[] }).cv.find((c) => c.cls === 'game')!;
        expect(g.k, `${s.id} ${name}`).toBeGreaterThanOrEqual(0.97);
      }
    }
    await ctx.close();
  });
}
