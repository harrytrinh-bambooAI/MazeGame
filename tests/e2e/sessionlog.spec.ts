import { expect, test } from '@playwright/test';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { analyze, render } from '../../tools/log-report.mjs';
import { newGameByKeyboard } from './helpers';

// Nhật ký phiên chơi (Docs/engineering/LOGGING.md): bot chơi ngắn một màn thật → log có đủ loại sự kiện, báo cáo chạy được,
// dev-server ghi file vào logs/, và Cài đặt xuất được file.
test('nhật ký: bot chơi màn rừng → NDJSON đủ loại sự kiện + log:report + file dev + xuất ở Cài đặt', async ({ page }) => {
  test.setTimeout(120_000);
  await newGameByKeyboard(page, 'LogBe');
  const charId = await page.evaluate(() => window.__mca!.app.store.get().charId!);
  await page.evaluate((id) => window.__mca!.app.play(id, 'forest_01'), charId);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'forest_01', null, { timeout: 30_000 });

  await page.evaluate(() => {
    window.__mca!.autoplay(true);
    window.__mca!.speed(4);
  });
  // Lệnh domain: một lệnh hợp lệ + một lệnh sai (phải được ghi cả hai).
  await page.evaluate(async () => {
    await window.__mca!.app.cmd('character.rest');
    await window.__mca!.app.service.dispatch({ type: 'no.such.command', charId: window.__mca!.app.store.get().charId!, requestId: 'x1' });
  });
  await page.waitForTimeout(12_000);
  await page.evaluate(() => window.__mca!.autoplay(false));

  const text = await page.evaluate(async () => {
    window.__mca!.app.logs.log.flush();
    return window.__mca!.app.logs.exportText();
  });
  const lines = text.trim().split('\n').map((l) => JSON.parse(l) as { k: string; n: number; t?: number; [f: string]: unknown });
  const kinds = new Set(lines.map((l) => l.k));
  for (const k of ['hdr', 'lvl.enter', 'lvl.world', 'en.list', 'h', 'in', 'cmd', 'ui.screen', 'vis']) expect(kinds, k).toContain(k);
  const hdr = lines.find((l) => l.k === 'hdr')!;
  expect(hdr).toMatchObject({ logVersion: 1, mode: 'dev', level: { id: 'forest_01' }, char: { id: charId } });
  expect(lines.find((l) => l.k === 'lvl.enter')).toMatchObject({ level: 'forest_01', seed: expect.any(String), res: 1 });
  expect(lines.filter((l) => l.k === 'cmd').map((l) => `${l['cmd']}:${l['ok']}`)).toEqual(expect.arrayContaining(['character.rest:1', 'no.such.command:0']));
  // Tốc độ x4 + bot: đã có hành động thật.
  expect(lines.filter((l) => l.k === 'h').length).toBeGreaterThan(20);

  const rep = analyze(text);
  expect(rep.bad).toEqual([]);
  expect(render(rep)).toContain('BÁO CÁO NHẬT KÝ');
  const s = rep.sessions.at(-1)!;
  // Bot chơi bình thường: không có WARN sim nào (xem Docs/engineering/LOGGING.md mục WARN đã biết).
  expect(s.warns.map((w: { code: string }) => w.code)).toEqual([]);

  // Dev-server đã ghi file vào logs/ (đợi lô cuối được gửi).
  await expect
    .poll(() => (existsSync('logs') ? readdirSync('logs').filter((f) => f.includes('LogBe') && f.includes('forest-01')).length : 0), { timeout: 10_000 })
    .toBeGreaterThan(0);
  const file = readdirSync('logs').filter((f) => f.includes('LogBe') && f.includes('forest-01')).sort().at(-1)!;
  const disk = readFileSync(`logs/${file}`, 'utf8');
  expect(JSON.parse(disk.split('\n')[0]!).k).toBe('hdr');
  expect(analyze(disk).bad).toEqual([]);

  // Cài đặt → Xuất nhật ký (Blob download, chạy offline) rồi Xóa.
  await page.evaluate(() => window.__mca!.app.openSettings());
  await page.getByTestId('sessionlog-panel').locator('summary').click();
  await expect(page.getByTestId('sessionlog-toggle')).toBeChecked();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('sessionlog-export').click()]);
  expect(dl.suggestedFilename()).toMatch(/nhat-ky-.*\.ndjson$/);
  await page.getByTestId('sessionlog-clear').click();
  await expect(page.getByTestId('sessionlog-stats')).toContainText('0 lượt');
  rmSync(`logs/${file}`, { force: true });
});
