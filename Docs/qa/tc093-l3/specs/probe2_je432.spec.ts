// PROBE 2 Jennie K-251230-432 (KHÔNG commit): quét mọi màn D1 ở 3 khổ + PC: R-6, R-8, R-13, R-14, R-15, R-16, G-4.
import { mkdirSync, appendFileSync } from 'node:fs';
import { test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/je432out/shots';
const LOG = SHOTS + '/probe2.log';
mkdirSync(SHOTS, { recursive: true });
const say = (s: string) => { console.log('P2| ' + s); appendFileSync(LOG, s + '\n'); };
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const SIZES = [
  { n: 'A667', w: 667, h: 375, sa: [0, 0, 0, 0] },
  { n: 'B932', w: 932, h: 430, sa: [0, 0, 0, 0] },
  { n: 'C812sa21', w: 812, h: 375, sa: [0, 47, 21, 47] },
  { n: 'D1920', w: 1920, h: 1080, sa: [0, 0, 0, 0] },
] as const;
type Sz = (typeof SIZES)[number];
const FORBID = /\b(chat|streak|quay|hộp quà|mở hộp|nạp|xu thật|mua xu|VNĐ|vnd|usd)\b|[$₫€]|\d+\s?%\s*(rơi|tỉ lệ)|tỉ lệ rơi|xác suất/i;

const SCAN = `(() => {
  const out = [];
  const q = 'button, [role=button], a[href], input, select, textarea, [data-testid^=touch-], [data-testid=clock], [data-testid=mob-level], [data-testid=machine-gauge], [data-testid=team-card]';
  for (const el of document.querySelectorAll(q)) {
    const b = el.getBoundingClientRect(); if (b.width === 0 || b.height === 0) continue;
    let p = el, hid = false; while (p) { const cs = getComputedStyle(p); if (p.hidden || cs.display === 'none' || cs.visibility === 'hidden') { hid = true; break; } p = p.parentElement; }
    if (hid) continue;
    const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.getAttribute('placeholder') || '').trim();
    out.push({ id: el.getAttribute('data-testid') || (typeof el.className === 'string' ? el.className : '') || el.tagName, tag: el.tagName, type: el.getAttribute('type') || '', name, x: b.x, y: b.y, w: b.width, h: b.height });
  }
  return out;
})()`;
type El = { id: string; tag: string; type: string; name: string; x: number; y: number; w: number; h: number };

async function setSa(page: Page, sz: Sz) {
  await page.evaluate((sa) => { const f = (window as unknown as { __mcaSafeArea?: (...n: number[]) => void }).__mcaSafeArea; f?.(...sa); }, sz.sa as unknown as number[]);
}

async function report(page: Page, sz: Sz, screen: string) {
  await page.waitForTimeout(700);
  const els = (await page.evaluate(SCAN)) as El[];
  const text = await page.evaluate(() => document.body.innerText);
  const scroll = await page.evaluate(() => { const d = document.documentElement.scrollHeight - innerHeight; const ov = [...document.querySelectorAll('.overlay, .panel, [class*=overlay]')].map((e) => (e as HTMLElement).scrollHeight - (e as HTMLElement).clientHeight).filter((n) => n > 1); return { doc: d, ov: ov.length ? Math.max(...ov) : 0 }; });
  const noName = els.filter((e) => !e.name && !(e.tag === 'INPUT' && e.type === 'hidden')).map((e) => e.id);
  const small = els.filter((e) => Math.min(e.w, e.h) < 43.5).map((e) => `${e.id}(${e.w.toFixed(0)}×${e.h.toFixed(0)})`);
  const inSA = els.filter((e) => e.x < sz.sa[3] - 0.5 || e.x + e.w > sz.w - sz.sa[1] + 0.5 || e.y + e.h > sz.h - sz.sa[2] + 0.5).map((e) => `${e.id}(${e.x.toFixed(0)}..${(e.x + e.w).toFixed(0)},${(e.y + e.h).toFixed(0)})`);
  const bad = text.match(new RegExp(FORBID.source, 'gi')) ?? [];
  const chatInputs = els.filter((e) => e.tag === 'INPUT' && e.type !== 'hidden').map((e) => e.id);
  const tmp = /T\.B\.D|\[tạm\]|TODO/i.test(text);
  say(`${sz.n} · ${screen}: phần tử=${els.length} · cuộn(doc=${scroll.doc}, khối=${scroll.ov}) · không tên=[${noName.join(',')}] · cạnh<44=[${small.join(', ')}] · ngoài vùng an toàn=[${inSA.join('; ')}] · chuỗi cấm=[${[...new Set(bad)].join(',')}] · input=[${chatInputs.join(',')}] · chữ tạm=${tmp}`);
  await page.screenshot({ path: `${SHOTS}/p2-${sz.n}-${screen}.png` });
}

for (const sz of SIZES) {
  test.describe(`probe2 ${sz.n}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h }, hasTouch: sz.w < 1000, isMobile: sz.w < 1000 });

    test(`${sz.n} · đăng ký, chọn người, Căn cứ, ván, nhật ký`, async ({ page }) => {
      test.setTimeout(240_000);
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      await page.setViewportSize({ width: sz.w, height: sz.h });
      if (sz.w < 1000) await page.emulateMedia({ reducedMotion: 'reduce' }); // R-14: tiện đo animation cùng lúc
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').waitFor();
      await setSa(page, sz);
      await report(page, sz, '1-dangky');
      const anim = await page.evaluate(() => document.getAnimations().map((a) => `${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty}`));
      say(`${sz.n} · đăng ký: animation đang chạy (giảm chuyển động=${sz.w < 1000})=[${anim.slice(0, 6).join(',')}] (${anim.length})`);
      // tạo hồ sơ Sữa + Bơ rồi về màn chọn người
      const ids = await app<string[]>(page, `const a = await app.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'female' }); await new Promise(r => setTimeout(r, 20)); const b = await app.createCharacter({ name: 'Bơ', classId: 'ranger', gender: 'male' }); return [a.id, b.id];`);
      await page.reload();
      await page.waitForFunction(() => (window as unknown as { __mca?: { app: { store: { get(): { screen: string } } } } }).__mca?.app.store.get().screen === 'title');
      await setSa(page, sz);
      await report(page, sz, '2-chonnguoi');
      const anim2 = await page.evaluate(() => document.getAnimations().length);
      say(`${sz.n} · chọn người: animation đang chạy=${anim2}`);
      for (const tab of ['bag', 'shop', 'craft', 'pet', 'mapskin', 'collection']) {
        await app(page, `await app.openBase('${ids[0]}', '${tab}');`);
        await setSa(page, sz);
        await report(page, sz, `3-canct-${tab}`);
      }
      await app(page, `await app.updateSettings({ cheats: true }); await app.service.dispatch({ type: 'dev.grant', charId: '${ids[0]}', requestId: crypto.randomUUID(), exp: 0, flags: [] }); await app.service.dispatch({ type: 'cheat.apply', charId: '${ids[0]}', requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] }); await app.play('${ids[0]}', app.storyLevelId(app.content.storyById.get('MQ01-01')));`);
      await waitForMaze(page);
      await setSa(page, sz);
      await page.waitForTimeout(1200);
      await report(page, sz, '4-van');
      const anim3 = await page.evaluate(() => ({ dom: document.getAnimations().length, tw: (window.__mca!.hud() as any).tweens.getTweens().length })); // eslint-disable-line
      say(`${sz.n} · ván: animation DOM=${anim3.dom} · tween HUD=${anim3.tw}`);
      try {
        await page.getByTestId('touch-objective').tap({ timeout: 4000 });
        await page.getByTestId('quest-map').waitFor({ timeout: 6000 });
        await report(page, sz, '5-nhatky');
        const anim4 = await page.evaluate(() => document.getAnimations().length);
        say(`${sz.n} · nhật ký: animation đang chạy=${anim4}`);
      } catch (e) { say(`${sz.n} · nhật ký: KHÔNG mở được bằng chạm khung (${String(e).slice(0, 80)})`); }
      say(`${sz.n} · lỗi trang=${errs.length}`);
    });
  });
}
