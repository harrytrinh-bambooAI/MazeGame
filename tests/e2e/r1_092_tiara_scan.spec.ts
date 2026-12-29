// K-251229-370 · Tiara R1 · quét an toàn trẻ em bằng máy: FC-092-13-8 (sảnh tổ 6: không chat, không ô chữ, không dữ liệu cá nhân), FC-092-12-8 (HUD 6: không chữ dài / điểm so sánh), FC-092-6-5, FC-092-4-7, FC-092-5-7.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5573/lan RELAY_PORT=5573 PW_PORT=5273 npx playwright test --project=chromium --workers=1 --output=<dir> tests/e2e/r1_092_tiara_scan.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5573);
import { readFileSync } from 'node:fs';
import { appendFileSync, mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/t370shots/scan';
mkdirSync(OUT, { recursive: true });
const BAD = /(giá|mua điểm|nạp|may rủi|hộp quà|streak|điểm danh|xếp hạng|bảng xếp|thưởng ngẫu|kim cương|\bxu\b|vnđ|\$|chat|nhắn tin)/i;

test.describe('quét an toàn trẻ em', () => {
  test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL');
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  test('FC-092-13-8 · sảnh tổ 6 (party6) khi mời / chờ: không chat, không ô chữ, không dữ liệu cá nhân', async ({ browser }) => {
    test.setTimeout(300_000);
    const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill('Bo');
    await page.keyboard.press('Enter');
    await waitForMaze(page);
    await page.goto('/?res=1&lobby&party6&sa=0,59,21,59');
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
    await expect(async () => {
      if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
      await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 90_000 });
    await page.getByTestId('lobby-create').tap();
    await page.getByTestId('create-ok').tap();
    await expect(page.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
    const r = await page.evaluate(() => {
      const l = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
      return { inputs: l.querySelectorAll('input:not([type=hidden]), textarea, [contenteditable]').length, chat: l.querySelectorAll('[data-testid*="chat"], [class*="chat"]').length, text: l.innerText, aria: [...l.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' | ') };
    });
    appendFileSync(`${OUT}/scan.jsonl`, JSON.stringify({ tc: '13-8', inputs: r.inputs, chat: r.chat, badInText: BAD.test(r.text + ' ' + r.aria), text: r.text.slice(0, 300) }) + '\n');
    expect(r.inputs, 'không ô nhập chữ').toBe(0);
    expect(r.chat, 'không chat').toBe(0);
    expect(BAD.test(r.text + ' ' + r.aria), `không giá / may rủi / xếp hạng: ${r.text.slice(0, 200)}`).toBe(false);
    await ctx.close();
    await relay.close();
  });
  test('FC-092-12-8 · mã nguồn HUD 6: cờ chữ chỉ ⏳ 📡 💤, không điểm / xếp hạng / chữ dài', async () => {
    const src = readFileSync('src/game/scenes/HudScene.ts', 'utf8');
    const i = src.indexOf('private drawTeam6');
    const j = src.indexOf('private onTeamPickup');
    const body = src.slice(i, j);
    const texts = [...body.matchAll(/setText\(([^;]*?)\)/g)].map((m) => m[1]);
    appendFileSync(`${OUT}/scan.jsonl`, JSON.stringify({ tc: '12-8', texts }) + '\n');
    expect(body.length).toBeGreaterThan(500);
    expect(/rank|score|điểm|xếp hạng|leaderboard|\.pw\b|power/i.test(body), 'HUD 6 không điểm / xếp hạng / chiến lực').toBe(false);
    for (const t of texts) expect(/^(''|wait \? '⏳'.*|CLASS_GLYPH.*)$/.test(t!.trim()) || t!.includes('⏳'), `setText: ${t}`).toBe(true);
  });
});
