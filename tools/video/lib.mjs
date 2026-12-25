// Thư viện quay video đội 3 người (LAN thật, Playwright headless). Chỉ dùng cho QA video; không đụng src/.
import { chromium } from '@playwright/test';
import { startLanServer } from '../lan-server.mjs';
import fs from 'node:fs';
import path from 'node:path';

export const BASE = process.env.BASE || 'http://localhost:5271';
export const TUT = ['move','telegraph','loot','skillK','night','shop','autosell','workshop','pet','hazard','bridge','lightchain','conveyor','fogLamp','rotor','sequence','spawner','anchor','pistonLever','rotroom','minecart','skillPages','variantBook','runeSlot','layers','station','collection','partyHelp','partyRevive'];
// Bơ = Xạ thủ (nam), Sữa = Hộ vệ (nam), Kem = Pháp sư (nữ): đúng như HERO_PRESET trong src/ui/screens.tsx.
export const HEROES = [
  { key: 'bo', name: 'Bơ', cls: 'Xạ thủ', clsId: 'ranger' },
  { key: 'sua', name: 'Sữa', cls: 'Hộ vệ', clsId: 'guardian' },
  { key: 'kem', name: 'Kem', cls: 'Pháp sư', clsId: 'mage' },
];

export async function openParty({ outDir, solo = false }) {
  fs.mkdirSync(outDir, { recursive: true });
  const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
  const browser = await chromium.launch({ headless: true });
  const t0 = Date.now();
  const players = [];
  for (const h of solo ? HEROES.slice(0, 1) : HEROES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, ...(process.env.NOVIDEO ? {} : { recordVideo: { dir: path.join(outDir, 'tmp-' + h.key), size: { width: 1280, height: 720 } } }) });
    const created = Date.now();
    const page = await ctx.newPage();
    page.setDefaultTimeout(180000);
    page.setDefaultNavigationTimeout(180000);
    page.on('pageerror', (e) => console.log('PAGEERROR', h.name, e.message));
    await page.addInitScript((ids) => {
      localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
      localStorage.setItem('mca.partyGuide.seen', '1');
    }, TUT);
    players.push({ ...h, ctx, page, offset: created - t0 });
  }
  return { relay, browser, players, t0 };
}

export async function register(p) {
  await p.page.goto(BASE + '/?res=1&dev');
  await p.page.getByTestId('register-name').waitFor({ timeout: 120000 });
  await p.page.getByRole('button', { name: new RegExp(p.cls) }).first().click();
  await p.page.getByTestId('register-name').fill(p.name);
  await p.page.keyboard.press('Enter');
  await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 120000 });
  // Chiêu mở theo cấp: nâng nhân vật lên cấp 30 bằng lệnh thử (cheat) để đủ chiêu K/L/Space cho video.
  await p.page.evaluate(async () => { const a = window.__mca.app; a.updateSettings({ cheats: true }); await a.runCheat('cap 50'); await a.runCheat('xong MQ04-04 MQ08-04 MQ10-03'); await a.runCheat('hoi'); });
}
