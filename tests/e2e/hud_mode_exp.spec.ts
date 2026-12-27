import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS } from './helpers';

// HOTFIX 0.7.6 (K-251227-174): HUD mê cung hiện chế độ (📜 cốt truyện x/y · 🌀 tự do), chân dung + ⚡ chiến lực, nhãn EXP.
// HOTFIX 0.7.7 (K-251227-178): khối góc trái cân đối, GIỐNG NHAU ở làng và mê cung. Ảnh: Docs/qa/hud-power/
const OUT = 'Docs/qa/hud-power';
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
];
test.setTimeout(120_000);
const LEFT: Record<string, Awaited<ReturnType<typeof dump>>['left']> = {};

type R = { x: number; y: number; width: number; height: number };
type Obj = { text?: string; visible: boolean; getBounds(): R };

async function boot(page: Page, v: { w: number; h: number }, levelId: string, seed = 'hud76') {
  await page.setViewportSize({ width: v.w, height: v.h });
  await page.addInitScript((s) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify(s));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Kem');
  await page.getByTestId('start').click();
  await page.waitForFunction(() => !!window.__mca);
  expect(await page.evaluate(([id, seed]) => window.__mca!.load(id, 'guardian', seed), [levelId, seed])).toBe(true);
  await page.waitForFunction(() => !!(window.__mca!.hud() as unknown as { powerText?: { text: string } } | null)?.powerText?.text);
  await page.waitForTimeout(700);
}

async function dump(page: Page) {
  return page.evaluate(() => {
    const hud = window.__mca!.hud() as unknown as Record<string, Obj> & { children: { list: Obj[] }; W: number; H: number };
    const b = (o: Obj) => (o ? o.getBounds() : null);
    const mode = hud.children.list.find((o) => (o as unknown as { getData?(k: string): unknown }).getData?.('testid') === 'hud-stage' || (o as unknown as { getData?(k: string): unknown }).getData?.('testid') === 'hud-mode');
    const c = window.__mca!.app.character!;
    const portrait = (hud.children.list as unknown as { list?: (Obj & { texture?: { key: string } })[] }[]).flatMap((x) => x.list ?? []).find((o) => o.texture?.key.startsWith('icons_portraits'));
    const left = {
      portrait: b(portrait!)!,
      lvChip: b(hud['lvChip']!)!,
      level: b(hud['levelText']!)!,
      powerChip: b(hud['powerChip']!)!,
      power: b(hud['powerText']!)!,
      hp: b(hud['hpText']!)!,
      exp: b(hud['expText']!)!,
      coin: b(hud['coinIcon']!)!,
      gold: b(hud['goldText']!)!,
      key: b(hud['keyText']!)!,
    };
    return {
      left,
      mode: mode ? { text: mode.text ?? '', b: b(mode)!, id: (mode as unknown as { getData(k: string): string }).getData('testid') } : null,
      power: { text: hud['powerText']!.text!, b: b(hud['powerText']!)! },
      exp: { text: hud['expText']!.text!, b: b(hud['expText']!)! },
      level: { text: hud['levelText']!.text!, b: b(hud['levelText']!)! },
      portrait: (hud.children.list as unknown as { list?: { texture?: { key: string } }[] }[]).some((c) => c.list?.some((o) => o.texture?.key.startsWith('icons_portraits'))),
      gold: b(hud['goldText']!)!,
      hp: b(hud['hpText']!)!,
      obj: b(hud['objPanel']!)!,
      objHead: b(hud['objHead']!)!,
      lvTexts: hud.children.list.filter((o) => /^Quái Lv \d+$/.test(o.text ?? '')).map((o) => o.text),
      cam: { w: (hud as unknown as { W: number }).W, h: (hud as unknown as { H: number }).H },
      scroll: [document.documentElement.scrollHeight, window.innerHeight],
      char: { exp: c.exp, level: c.level },
    };
  });
}

const hit = (a: R, b: R) => a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;

for (const v of SIZES) {
  for (const kind of ['story', 'free', 'village'] as const) {
    test(`HUD chế độ/EXP · ${kind} @${v.w}x${v.h}`, async ({ page }) => {
      await boot(page, v, kind === 'story' ? 'gen:forest:hud76|s=MQ01-01' : kind === 'free' ? 'gen:forest:hud76' : 'village', kind === 'village' ? 'hud77' : 'hud76');
      const d = await dump(page);
      if (kind === 'village') expect(d.mode?.text ?? '').toBe('');
      else expect(d.mode, 'có dấu chế độ').not.toBeNull();
      if (kind === 'story') {
        expect(d.mode!.id).toBe('hud-stage');
        expect(d.mode!.text).toMatch(/^📜 1\/8 · /);
      } else if (kind === 'free') {
        expect(d.mode!.id).toBe('hud-mode');
        expect(d.mode!.text).toMatch(/^🌀 Mê cung tự do/);
      }
      expect(d.power.text).toMatch(/^⚡ \d/);
      expect(d.portrait, 'chân dung').toBe(true);
      expect(d.level.text).toBe(`Lv ${d.char.level}`);
      expect(d.lvTexts.length).toBe(kind === 'village' ? 0 : 1);
      // EXP: số đúng với dữ liệu nhân vật.
      expect(d.exp.text).toMatch(new RegExp(`^⭐ EXP ${d.char.exp}/\\d+$`));
      // Không chồng nhau / không ra ngoài màn.
      const items: [string, R][] = [...(d.mode ? ([['mode', d.mode.b]] as [string, R][]) : []), ['power', d.power.b], ['exp', d.exp.b], ['gold', d.gold], ['hp', d.hp], ['objHead', d.objHead]];
      for (const [n, r] of items) {
        expect(r.x, n).toBeGreaterThanOrEqual(-1);
        expect(r.y, n).toBeGreaterThanOrEqual(-1);
        expect(r.x + r.width, n).toBeLessThanOrEqual(d.cam.w + 1);
        expect(r.y + r.height, n).toBeLessThanOrEqual(d.cam.h + 1);
      }
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) expect(hit(items[i]![1], items[j]![1]), `${items[i]![0]} × ${items[j]![0]}`).toBe(false);
      // Dấu chế độ nằm trong khung Mục tiêu (không đè nút cảm ứng giữa trên).
      if (d.mode) {
      expect(d.mode!.b.x).toBeGreaterThanOrEqual(d.obj.x - 1);
      expect(d.mode!.b.x + d.mode!.b.width).toBeLessThanOrEqual(d.obj.x + d.obj.width + 1);
      expect(d.mode!.b.y + d.mode!.b.height).toBeLessThanOrEqual(d.obj.y + d.obj.height + 1);
      }
      // 0.7.7 khối góc trái: không chồng nhau, cột trái cùng trục giữa, cột phải cùng lề trái, hàng cuối cùng trục y.
      const L = d.left;
      const cx = (r: R) => r.x + r.width / 2;
      const cy = (r: R) => r.y + r.height / 2;
      const pieces: [string, R][] = [['portrait', L.portrait], ['lvChip', L.lvChip], ['powerChip', L.powerChip], ['hp', L.hp], ['exp', L.exp], ['coin', L.coin], ['gold', L.gold], ['key', L.key]];
      // vòng chân dung gối nhẹ lên nhãn Lv là chủ ý (nhãn trên mép vòng): chỉ cấm các cặp còn lại chồng nhau.
      for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
        if (pieces[i]![0] === 'portrait' && pieces[j]![0] === 'lvChip') continue;
        expect(hit(pieces[i]![1], pieces[j]![1]), `trái ${pieces[i]![0]} × ${pieces[j]![0]}`).toBe(false);
      }
      for (const r of [L.lvChip, L.level, L.powerChip, L.power]) expect(Math.abs(cx(r) - cx(L.portrait)), 'cột trái cùng trục giữa').toBeLessThanOrEqual(2);
      expect(Math.abs(L.coin.x - L.hp.x), 'cột phải cùng lề trái').toBeLessThanOrEqual(2);
      for (const r of [L.coin, L.gold, L.key]) expect(Math.abs(cy(r) - cy(L.powerChip)), 'hàng cuối cùng trục y').toBeLessThanOrEqual(3);
      expect(Math.abs(cy(L.power) - cy(L.powerChip)), 'chữ ⚡ giữa chip').toBeLessThanOrEqual(2);
      expect(L.power.width, 'chữ ⚡ nằm trong chip').toBeLessThanOrEqual(L.powerChip.width - 4);
      expect(L.level.width, 'chữ Lv nằm trong nhãn').toBeLessThanOrEqual(L.lvChip.width - 4);
      // Giống nhau giữa làng và mê cung: lưu khối để so ở ca sau.
      LEFT[`${kind}${v.w}`] = L;
      for (const other of ['free', 'story', 'village']) {
        const o = LEFT[`${other}${v.w}`];
        if (!o || other === kind) continue;
        for (const k of ['portrait', 'lvChip', 'powerChip', 'hp', 'coin', 'gold'] as const) {
          expect(Math.abs(o[k].x - L[k].x), `${k}.x giống ${other}`).toBeLessThanOrEqual(1);
          expect(Math.abs(o[k].y - L[k].y), `${k}.y giống ${other}`).toBeLessThanOrEqual(1);
        }
      }
      expect(d.scroll[0]).toBeLessThanOrEqual(d.scroll[1]);
      await page.screenshot({ path: `${OUT}/after-${kind === 'village' ? 'village' : 'maze'}-${v.w}x${v.h}.png`, clip: { x: 0, y: 0, width: Math.min(v.w, 520), height: Math.min(v.h, 230) } });
      console.log(kind, v.w, JSON.stringify({ mode: d.mode?.text ?? "", power: d.power.text, exp: d.exp.text, level: d.level.text }));
    });
  }
}
