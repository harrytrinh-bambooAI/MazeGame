// Helen · TC-092 R2 ca 13: icon tầng Lối của Xạ thủ (Dấu Chồng / Hạ Một Nổ Nhiều) có ảnh vỡ không (naturalWidth == 0) ở tab Trấn Phái, 3 khổ. CHỈ ĐO.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 812, h: 375 },
];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const LANE: Record<string, string> = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' };
const QLV = [0, 10, 20, 30, 40];

/** Dựng nhân vật `cls` cấp `level`, bật cờ `content.talents.live`, đặt cờ (⭐, Thử Luyện xong, tầng đã mua), mở Căn cứ (ngoài ván = ở Làng) hoặc Balo trong ván. */
async function open(page: Page, cls: string, level: number, patch: { stars?: number; quests?: number[]; bought?: number[] } = {}, where: 'base' | 'maze' = 'base', query = '') {
  await newGameByKeyboard(page, 'Bo', query ? { query } : undefined);
  const lane = LANE[cls]!;
  const flags = [
    ...(patch.quests ?? []).map((i) => `story:TL-${cls}-${QLV[i]}`),
    ...(patch.bought ?? []).map((i) => `tal:${cls}:${lane}.t${i}`),
    ...(patch.stars ? [`mastery:${cls}:${lane}:${patch.stars}`] : []),
  ];
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; app.content.talents.t4Live = true; return c.id;`);
  if (where === 'base') await app(page, `await app.openBase('${id}', 'bag');`);
  else {
    await app(page, `await app.play('${id}', 'gen:forest:b315-e2e');`);
    await page.waitForFunction(() => !!window.__mca?.maze());
  }
  await app(page, `await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  if (where === 'maze') await app(page, `app.openBag();`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-tree')).toBeVisible();
  return id;
}

const IMGS = `(() => [...document.querySelectorAll('img')].map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth, vis: !!(i.offsetWidth || i.offsetHeight) })))()`;
for (const { w, h } of SIZES) {
  test(`R2 ca 13 · icon Lối Xạ thủ không vỡ ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const fails: string[] = [];
    page.on('response', (r) => { if (/icons\/talent\//.test(r.url()) && r.status() >= 400) fails.push(r.status() + ' ' + r.url()); });
    await open(page, 'ranger', 40, { quests: [1, 2, 3, 4], bought: [1, 2] });
    const out: Record<string, unknown> = {};
    await page.waitForTimeout(800);
    out['dau_chong'] = await page.evaluate(IMGS);
    await page.getByTestId('talent-lane-ha_mot_no_nhieu').click();
    await page.waitForTimeout(800);
    out['ha_mot_no_nhieu'] = await page.evaluate(IMGS);
    for (const n of [0, 1, 2, 3, 4]) { await page.getByTestId(`talent-node-t${n}`).click(); await page.waitForTimeout(150); }
    out['ha_mot_no_nhieu_sau_chon_tang'] = await page.evaluate(IMGS);
    // đối chiếu trực tiếp: tải từng tệp icon của 2 Lối bằng Image()
    out['direct'] = await page.evaluate(async () => {
      const ks = ['loi', 't0', 't1', 't2', 't3', 't4'];
      const keys = ['dau_chong', 'ha_mot_no_nhieu'];
      const r: Record<string, number> = {};
      for (const k of keys) for (const x of ks) {
        const u = new URL(`icons/talent/${k}_${x}.svg`, document.baseURI).href;
        r[`${k}_${x}`] = await new Promise<number>((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(0); i.src = u; });
      }
      return r;
    });
    await page.screenshot({ path: `/Users/harry/.claude/jobs/51cfd598/tmp/h380out/icons-${w}x${h}.png` });
    console.log('ICONS', w + 'x' + h, JSON.stringify({ resp404: fails, imgs: Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Array.isArray(v) ? { n: v.length, vo: (v as { src: string; ok: boolean }[]).filter((x) => !x.ok).map((x) => x.src) } : v])) }));
    for (const k of ['dau_chong', 'ha_mot_no_nhieu', 'ha_mot_no_nhieu_sau_chon_tang']) {
      const a = out[k] as { src: string; ok: boolean }[];
      expect(a.length, k + ' có ảnh').toBeGreaterThan(5);
      expect(a.filter((x) => !x.ok), k + ' ảnh vỡ').toEqual([]);
    }
    expect(Object.entries(out['direct'] as Record<string, number>).filter(([, n]) => n === 0), 'tải trực tiếp').toEqual([]);
    expect(fails).toEqual([]);
  });
}
