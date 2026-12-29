// K-251229-370 · Tiara R1 · TC-092-X-6 (AC-092-4-6, 16-4): save 0.9.1 → mở bằng 0.9.2 → chơi 1 ván → mở lại bằng 0.9.1.
// App 0.9.1 = tag `v0.9.1` (worktree riêng) ở cổng 5275 (V091_PORT); app 0.9.2 = baseURL (PW_PORT). Hai nguồn gốc khác nhau → save đi qua văn bản `exportSave` / `importSave`.
// Chạy: V091_PORT=5275 PW_PORT=5272 npx playwright test --project=chromium --workers=1 --output=<dir> tests/e2e/r1_092_tiara_x6.spec.ts
import { mkdirSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS } from './helpers';

const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/t370shots/x6';
mkdirSync(OUT, { recursive: true });
const OLD = `http://localhost:${process.env['V091_PORT'] ?? 5275}`;
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const LANE: Record<string, string> = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong' };
const QLV = [10, 20, 30, 40];

async function boot(page: Page, base: string) {
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto(`${base}/?res=1`);
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
}
/** Cờ `tal:*` + `mastery:*` + Lối đang chọn (đọc từ cờ T0) của mọi nhân vật, theo tên. */
const snapshot = (page: Page) =>
  app<Record<string, { cls: string; flags: string[]; lane: string[] }>>(page, `
    const out = {};
    for (const c of app.store.get().characters) { await app.service.openCharacter(c.id); const ch = app.service.view(c.id).character;
      const flags = Object.keys(ch.flags).filter((f) => f.startsWith('tal:') || f.startsWith('mastery:')).sort();
      out[ch.name] = { cls: ch.classId, flags, lane: flags.filter((f) => f.startsWith('tal:') && f.endsWith('.t0')) }; }
    return out;`);
const sha = (o: unknown) => createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12);

test('X-6 · save 0.9.1 → 0.9.2 → 0.9.1', async ({ browser }) => {
  test.setTimeout(600_000);
  const log: Record<string, unknown> = {};
  // 1) 0.9.1: 3 nhân vật có Lối, ⭐3, điểm đã tiêu
  const c1 = await browser.newContext({ viewport: { width: 667, height: 375 } });
  const p1 = await c1.newPage();
  await boot(p1, OLD);
  await app(p1, `app.updateSettings({ cheats: true });`);
  for (const [cls, name] of [['guardian', 'Sua'], ['mage', 'Kem'], ['ranger', 'Bo2']] as const) {
    const id = await app<string>(p1, `const c = await app.createCharacter({ name: '${name}', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
    await app(p1, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40');`);
    const flags = [...QLV.map((l) => `story:TL-${cls}-${l}`), `tal:${cls}:${LANE[cls]}.t0`, `tal:${cls}:${LANE[cls]}.t1`, `tal:${cls}:${LANE[cls]}.t2`, `mastery:${cls}:${LANE[cls]}:3`];
    await app(p1, `for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  }
  const before = await snapshot(p1);
  const save1 = await app<string>(p1, `return await app.service.exportSave();`);
  log['v091Hash'] = sha(before);
  log['v091'] = before;
  expect(Object.keys(before).length, '≥ 3 nhân vật').toBeGreaterThanOrEqual(3);
  // 2) 0.9.2 mở save
  const c2 = await browser.newContext({ viewport: { width: 667, height: 375 } });
  const p2 = await c2.newPage();
  const errs: string[] = [];
  p2.on('pageerror', (e) => errs.push(e.message));
  await boot(p2, '');
  await app(p2, `await app.service.importSave(${JSON.stringify(save1)});`);
  await p2.reload();
  await p2.waitForFunction(() => !!window.__mca?.app?.store.get().characters?.length, null, { timeout: 60_000 });
  const mid = await snapshot(p2);
  log['v092Hash'] = sha(mid);
  log['v092'] = mid;
  for (const n of Object.keys(before)) expect(mid[n]?.flags, `0.9.2 giữ cờ ${n}`).toEqual(before[n]!.flags);
  for (const n of Object.keys(before)) expect(mid[n]?.lane, `Lối đang chọn giữ ${n}`).toEqual(before[n]!.lane);
  for (const n of Object.keys(before)) expect(mid[n]!.flags.some((f) => f.includes('giao_xuyen_nay') || f.includes('phep_kich_phep') || f.includes('ha_mot_no_nhieu')), `Lối 2 chưa mua ${n}`).toBe(false);
  // ⭐3 vẫn ⭐3 trên màn tab Lối (0.9.2 đổi starAt)
  const gid = await app<string>(p2, `return app.store.get().characters.find((c) => c.name === 'Sua').id;`);
  await app(p2, `app.updateSettings({ cheats: true }); app.content.talents.live = true; await app.openBase('${gid}', 'bag');`);
  await p2.getByLabel('Sách kỹ năng').first().click();
  await p2.getByTestId('book-sub-talent').click();
  await expect(p2.getByTestId('talent-tree')).toBeVisible();
  const stars = await p2.locator('.tp-stars i.on').count();
  log['starsOn092'] = stars;
  await p2.screenshot({ path: `${OUT}/x6-v092-tab.png` });
  expect(stars, '⭐3 vẫn ⭐3').toBe(3);
  // chơi 1 ván rồi lưu
  await app(p2, `await app.play('${gid}', 'gen:forest:x6');`);
  await p2.waitForFunction(() => !!window.__mca?.maze()?.world, null, { timeout: 60_000 });
  for (let i = 0; i < 6; i++) { await p2.keyboard.press('KeyK'); await p2.waitForTimeout(600); }
  await app(p2, `await app.openBase('${gid}', 'bag');`);
  const after = await snapshot(p2);
  log['v092After'] = sha(after);
  for (const n of Object.keys(before)) expect(after[n]?.flags, `sau 1 ván cờ ${n} không mất`).toEqual(expect.arrayContaining(before[n]!.flags));
  const save2 = await app<string>(p2, `return await app.service.exportSave();`);
  // 3) mở lại bằng 0.9.1
  await app(p1, `await app.service.importSave(${JSON.stringify(save2)});`);
  await p1.reload();
  await p1.waitForFunction(() => !!window.__mca?.app?.store.get().characters?.length, null, { timeout: 60_000 });
  const back = await snapshot(p1);
  log['v091Back'] = sha(back);
  log['pageErrors092'] = errs;
  appendFileSync(`${OUT}/x6.jsonl`, JSON.stringify(log) + '\n');
  await p1.screenshot({ path: `${OUT}/x6-v091-back.png` });
  for (const n of Object.keys(before)) expect(back[n]?.flags, `0.9.1 mở lại: ${n} không mất gì`).toEqual(expect.arrayContaining(before[n]!.flags));
  expect(errs, '0.9.2 không pageerror').toEqual([]);
  await c1.close();
  await c2.close();
});
