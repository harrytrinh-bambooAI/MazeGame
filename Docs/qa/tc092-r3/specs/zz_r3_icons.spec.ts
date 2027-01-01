// R3 mục 13: 24 icon chiêu mới (55d6854f): khung có trong atlas, vẽ ra không trống, kho chiêu / Sách không ô trống (.icon.ph) hay ảnh nền vỡ. 3 khổ.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const NAMES: string[] = JSON.parse(readFileSync('/Users/harry/.claude/jobs/51cfd598/tmp/h399ev/icons24.json', 'utf8'));
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 812, h: 375 }];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

for (const { w, h } of SIZES) {
  test(`R3-13 · 24 icon chiêu mới ${w}x${h}`, async ({ page }, info) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: w, height: h });
    const bad: string[] = [];
    page.on('response', (r) => { if (r.status() >= 400 && /\.(png|json|svg)/.test(r.url())) bad.push(r.status() + ' ' + r.url()); });
    await newGameByKeyboard(page, 'Bo');
    // 1) 24 khung trong atlas @1 và @2: có khung, vẽ ra có điểm ảnh
    const atlas = await page.evaluate(async (names) => {
      const res: Record<string, { n: number; empty: string[]; missing: string[] }> = {};
      for (const sfx of ['', '@2x']) {
        const j = await (await fetch(new URL(`assets/atlases/icons_skills${sfx}.json`, document.baseURI).href)).json();
        const fr: Record<string, { frame: { x: number; y: number; w: number; h: number } }> = Array.isArray(j.frames) ? Object.fromEntries(j.frames.map((f: { filename: string }) => [f.filename, f])) : j.frames;
        const img = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('png')); i.src = new URL(`assets/atlases/icons_skills${sfx}.png`, document.baseURI).href; });
        const empty: string[] = []; const missing: string[] = [];
        for (const n of names) {
          const f = fr[n]; if (!f) { missing.push(n); continue; }
          const c = document.createElement('canvas'); c.width = f.frame.w; c.height = f.frame.h;
          const g = c.getContext('2d')!; g.drawImage(img, f.frame.x, f.frame.y, f.frame.w, f.frame.h, 0, 0, f.frame.w, f.frame.h);
          const d = g.getImageData(0, 0, c.width, c.height).data; let on = 0; for (let k = 3; k < d.length; k += 4) if (d[k]! > 40) on++;
          if (on < c.width * c.height * 0.1) empty.push(`${n}:${on}`);
        }
        res[sfx || '@1'] = { n: names.length, empty, missing };
      }
      return res;
    }, NAMES);
    console.log('R3ATLAS', w + 'x' + h, JSON.stringify(atlas));
    for (const k of Object.keys(atlas)) { expect(atlas[k]!.missing, k + ' khung thiếu').toEqual([]); expect(atlas[k]!.empty, k + ' khung trống').toEqual([]); }
    // 2) kho chiêu của 3 nghề: không ô .icon.ph, mọi ảnh nền tải được
    const rep: Record<string, unknown> = {};
    for (const cls of ['mage', 'ranger', 'guardian']) {
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem${cls[0]}', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id ?? c;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 50'); await app.runCheat('trang 10');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(4000);
      rep[cls] = await page.evaluate(async () => {
        const icons = [...document.querySelectorAll<HTMLElement>('[data-testid=kit-vault] .icon')];
        const ph = icons.filter((e) => e.classList.contains('ph') && (e.offsetWidth || e.offsetHeight)).length;
        const urls = new Set<string>(); for (const e of icons) { const m = /url\(["']?([^"')]+)/.exec(getComputedStyle(e).backgroundImage); if (m) urls.add(m[1]!); }
        const broken: string[] = []; for (const u of urls) { const ok = await new Promise<boolean>((r) => { const i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = u; }); if (!ok) broken.push(u); }
        const imgs = [...document.querySelectorAll('img')].filter((i) => (i.offsetWidth || i.offsetHeight) && !(i.complete && i.naturalWidth > 0)).length;
        return { icons: icons.length, ph, urls: urls.size, broken, imgBroken: imgs };
      });
      await page.screenshot({ path: info.outputPath(`vault-${cls}-${w}x${h}.png`) });
      await page.getByTestId('base-close').click().catch(() => undefined);
      await app(page, `app.store.set({ screen: 'title' });`).catch(() => undefined);
    }
    console.log('R3VAULT', w + 'x' + h, JSON.stringify(rep), 'resp>=400:', JSON.stringify(bad));
    for (const [cls, r] of Object.entries(rep)) { const x = r as { icons: number; ph: number; broken: string[]; imgBroken: number }; expect(x.icons, cls + ' có icon').toBeGreaterThan(3); expect(x.ph, cls + ' ô trống .ph').toBe(0); expect(x.broken, cls + ' ảnh nền vỡ').toEqual([]); expect(x.imgBroken, cls + ' img vỡ').toBe(0); }
    expect(bad).toEqual([]);
  });
}
