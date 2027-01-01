// June · TC-092 R1 · ca cần ván thật + ảnh: TC-092-X-14 (clip Sét Nhảy tím #b266ff + Dấu Chồng lime #9bff3c), X-17 (Lối Lửa #ff7a1a: có clip hay chỉ hạt),
// 17-7 (12 ảnh 6 Lối × T0/T4: T4 lớn + sáng hơn T0, đo số pixel đổi + độ sáng), 16-6 (⭐ ghi khi quitToTitle, openBase không).
// Cách đo màu: đóng băng cảnh (game.loop.sleep) lúc clip hiện, chụp khung trước/sau, lấy pixel ĐỔI trong khung bao của sprite clip, tính màu sáng nhất + màu chủ đạo (HSV). Ảnh chú thích bằng khung chữ nhật + mũi tên (lớp DOM phủ lên trang trước khi chụp).
// Chạy: PW_PORT=5273 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_june_fx.spec.ts
import { appendFileSync, mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const OUT = process.env['J92_SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/j371ev/fx';
mkdirSync(OUT, { recursive: true });
const LOG = `${OUT}/fx.log`;
const rec = (s: string) => { console.log(s); appendFileSync(LOG, s + '\n'); };
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
test.use({ hasTouch: true });
const SIZES = [{ n: '667x375', w: 667, h: 375 }, { n: '932x430', w: 932, h: 430 }] as const;

async function play(page: Page, cls: string, lane: string | null, tier: number, level = 22) {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); app.content.talents.live = true; return c.id;`);
  const flags = lane ? [`story:TL-${cls}-10`, `story:TL-${cls}-20`, ...Array.from({ length: tier }, (_, i) => `tal:${cls}:${lane}.t${i + 1}`)] : [];
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level ${level}'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  await app(page, `await app.play('${id}', 'gen:forest:j92-${cls}-${lane}');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
  await page.evaluate(() => { (window.__mca as never as { god(b: boolean): void }).god(true); });
  return id;
}

/** Đặt 5 quái đứng yên (đóng băng, máu rất lớn) quanh bé. */
const setupFoes = (page: Page) =>
  page.evaluate(() => {
    const w = window.__mca!.maze()!.world as never as { enemies: { alive: boolean; pos: { x: number; y: number }; prev: { x: number; y: number }; hp: number; maxHp: number; defense: number; freezeUntil: number }[]; heroes: { pos: { x: number; y: number } }[] };
    const h = w.heroes[0]!.pos;
    w.enemies.filter((x) => x.alive).slice(0, 5).forEach((e, j) => { e.pos = { x: h.x + 60 + j * 26, y: h.y + (j % 2 ? 22 : -22) }; e.prev = { ...e.pos }; e.hp = e.maxHp = 1e8; e.defense = 0; e.freezeUntil = 1e12; });
  });

/** Phân tích ảnh (base64 PNG trước / sau) trong khung `r` (toạ độ trang): pixel đổi mạnh → màu sáng nhất, hue chủ đạo, số pixel. */
const ANALYZE = `async (a) => {
  const load = (b) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b; });
  const [i0, i1] = [await load(a.before), await load(a.after)];
  const W = i1.width, H = i1.height, dpr = W / innerWidth;
  const get = (i) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, W, H).data; };
  const d0 = get(i0), d1 = get(i1);
  const x0 = Math.max(0, Math.floor(a.r.x * dpr)), y0 = Math.max(0, Math.floor(a.r.y * dpr)), x1 = Math.min(W, Math.ceil((a.r.x + a.r.w) * dpr)), y1 = Math.min(H, Math.ceil((a.r.y + a.r.h) * dpr));
  const hist = new Array(36).fill(0); let n = 0, best = null, bestV = -1, sumL = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const k = (y * W + x) * 4;
    const dd = Math.abs(d1[k] - d0[k]) + Math.abs(d1[k + 1] - d0[k + 1]) + Math.abs(d1[k + 2] - d0[k + 2]);
    if (dd < 90) continue;
    const r = d1[k] / 255, g = d1[k + 1] / 255, b = d1[k + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx, s = mx ? (mx - mn) / mx : 0;
    n++; sumL += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (s > 0.35 && v > 0.5) { let h = 0; const df = mx - mn; if (df) h = mx === r ? ((g - b) / df) % 6 : mx === g ? (b - r) / df + 2 : (r - g) / df + 4; h = (h * 60 + 360) % 360; hist[Math.floor(h / 10)]++; }
    const score = v * (0.4 + s); if (score > bestV) { bestV = score; best = [d1[k], d1[k + 1], d1[k + 2]]; }
  }
  const tot = hist.reduce((p, q) => p + q, 0), top = hist.indexOf(Math.max(...hist));
  return { changed: n, meanL: n ? sumL / n : 0, brightest: best, domHue: tot ? top * 10 + 5 : null, domShare: tot ? hist[top] / tot : 0, sat: tot };
}`;
const hexOf = (c: number[] | null) => (c ? '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('') : 'none');
const hueOfHex = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r!, g!, b!), mn = Math.min(r!, g!, b!), d = mx - mn; let x = d === 0 ? 0 : mx === r ? ((g! - b!) / d) % 6 : mx === g ? (b! - r!) / d + 2 : (r! - g!) / d + 4; return (x * 60 + 360) % 360; };
const hueDiff = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

/** Bắn một đòn cỗ máy kiểu `style` tại điểm trước bé, đóng băng, chụp trước / sau, đo trong khung bao các sprite clip mới. */
async function shotEngine(page: Page, style: { color: number; tier: number; icon?: string; fxPrefix?: string }, tag: string, repeat = 1) {
  const before = (await page.screenshot()).toString('base64');
  const info = await page.evaluate(async ([st, rep]) => {
    const m = window.__mca!.maze()! as never as { children: { list: { type: string; texture?: { key: string }; getBounds(): { x: number; y: number; width: number; height: number } }[] }; engineFx: { hit(e: unknown, s: unknown, n: number): void }; cameras: { main: { worldView: { x: number; y: number }; zoom: number; width: number; height: number } }; game: { canvas: HTMLCanvasElement }; world: { heroes: { pos: { x: number; y: number } }[] } };
    const seen = new Set(m.children.list);
    const h = m.world.heroes[0]!.pos;
    for (let i = 0; i < (rep as number); i++) m.engineFx.hit({ uid: i % 5, damage: 10, x: h.x + 70 + (i % 5) * 26, y: h.y + ((i % 2) ? 22 : -22) }, st, performance.now());
    await new Promise((r) => setTimeout(r, 90));
    const fresh = m.children.list.filter((o) => !seen.has(o) && o.type === 'Sprite');
    const cam = m.cameras.main, r = m.game.canvas.getBoundingClientRect();
    const rects = fresh.map((o) => { const b = o.getBounds(); return { key: o.texture?.key ?? '', x: r.left + ((b.x - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.y - cam.worldView.y) * cam.zoom * r.height) / cam.height, w: (b.width * cam.zoom * r.width) / cam.width, h: (b.height * cam.zoom * r.height) / cam.height }; });
    (m.game as never as { loop: { sleep(): void } }).loop.sleep();
    return { rects, hx: r.left + ((h.x - cam.worldView.x) * cam.zoom * r.width) / cam.width, hy: r.top + ((h.y - cam.worldView.y) * cam.zoom * r.height) / cam.height };
  }, [style, repeat] as const);
  const rects = info.rects.length ? info.rects : [{ key: 'không-có-sprite-clip', x: info.hx + 40, y: info.hy - 50, w: 140, h: 100 }];
  const u = { x: Math.min(...rects.map((q) => q.x)), y: Math.min(...rects.map((q) => q.y)) };
  const box = { x: u.x, y: u.y, w: Math.max(...rects.map((q) => q.x + q.w)) - u.x, h: Math.max(...rects.map((q) => q.y + q.h)) - u.y };
  // lớp phủ chú thích: khung chữ nhật đỏ quanh vùng clip + mũi tên tới nhãn
  await page.evaluate((b) => {
    const d = document.createElement('div'); d.id = 'j92-ann';
    d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999';
    d.innerHTML = `<div style="position:absolute;left:${b.x - 3}px;top:${b.y - 3}px;width:${b.w + 6}px;height:${b.h + 6}px;border:2px solid #ff2a2a"></div><div style="position:absolute;left:${b.x + b.w + 6}px;top:${Math.max(0, b.y - 14)}px;color:#ff2a2a;font:bold 11px sans-serif;text-shadow:0 0 3px #000">◀ clip</div>`;
    document.body.appendChild(d);
  }, box);
  const afterClean = (await page.screenshot()).toString('base64'); // chụp lúc cảnh đã đóng băng (có lớp phủ nhưng phân tích dùng cả khung: loại viền đỏ bên dưới)
  await page.evaluate(() => document.getElementById('j92-ann')?.remove());
  const after = (await page.screenshot({ path: `${OUT}/${tag}-raw.png` })).toString('base64');
  await page.evaluate((b) => {
    const d = document.createElement('div'); d.id = 'j92-ann';
    d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999';
    d.innerHTML = `<div style="position:absolute;left:${b.x - 3}px;top:${b.y - 3}px;width:${b.w + 6}px;height:${b.h + 6}px;border:2px solid #ff2a2a"></div><div style="position:absolute;left:${b.x + b.w + 6}px;top:${Math.max(0, b.y - 14)}px;color:#ff2a2a;font:bold 11px sans-serif;text-shadow:0 0 3px #000">◀ clip</div>`;
    document.body.appendChild(d);
  }, box);
  await page.screenshot({ path: `${OUT}/${tag}.png` });
  await page.evaluate(() => document.getElementById('j92-ann')?.remove());
  void afterClean;
  const res = await page.evaluate(`(${ANALYZE})(${JSON.stringify({ before, after, r: box })})`) as { changed: number; meanL: number; brightest: number[] | null; domHue: number | null; domShare: number; sat: number };
  await page.evaluate(() => (window.__mca!.maze()! as never as { game: { loop: { wake(): void } } }).game.loop.wake());
  return { ...res, clips: info.rects.map((q) => q.key), box };
}

const clipsHooked = (page: Page) =>
  page.evaluate(() => {
    const m = window.__mca!.maze()! as never as { engineFx: { fx: { skillClip: (...a: unknown[]) => boolean } } };
    const w = window as never as { __clips?: string[] };
    if (w.__clips) return;
    w.__clips = [];
    const f = m.engineFx.fx, orig = f.skillClip.bind(f);
    f.skillClip = (...a: unknown[]) => { w.__clips!.push(String(a[0])); return orig(...a); };
  });

for (const sz of SIZES) {
  test.describe(`X-14 · ${sz.n}`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h } });
    for (const [cls, lane, tier, prefix, target, name] of [
      ['mage', 'set_nhay', 1, 'kit_mage_set_', '#b266ff', 'Sét Nhảy'],
      ['ranger', 'dau_chong', 1, 'kit_ranger_thucvat_', '#9bff3c', 'Dấu Chồng'],
    ] as const) {
      test(`X-14 ${name} T${tier}: clip ${prefix}${(tier + 1) * 10} đúng họ màu ${target}`, async ({ page }) => {
        test.setTimeout(240_000);
        await play(page, cls, lane, tier);
        await setupFoes(page);
        await clipsHooked(page);
        const st = await page.evaluate(`(async () => { const c = window.__mca.app.content; const l = c.engines.lanes.find((x) => x.id === '${lane}'); const el = c.engines.elementStyles[l.element]; return { color: parseInt(el.colors[0].slice(1), 16), tier: ${tier}, icon: el.icons[0], fxPrefix: el.fxPrefix, hex: el.colors[0] }; })()`) as { color: number; tier: number; icon: string; fxPrefix: string; hex: string };
        expect(st.fxPrefix).toBe(prefix);
        expect('#' + st.color.toString(16)).toBe(target);
        const rows: string[] = [];
        let ok = 0;
        for (let i = 1; i <= 3; i++) {
          await page.waitForTimeout(700);
          const r = await shotEngine(page, st, `X14-${lane}-${sz.n}-${i}`, 3);
          const dh = r.domHue == null ? 999 : hueDiff(r.domHue, hueOfHex(target));
          rows.push(`#${i} clip=${r.clips.join(',') || '-'} đổi=${r.changed}px sáng-nhất=${hexOf(r.brightest)} hue-chủ-đạo=${r.domHue}° (lệch ${dh}° so ${target}=${Math.round(hueOfHex(target))}°, ${Math.round(r.domShare * 100)}% pixel màu)`);
          if (dh <= 25 && r.changed > 30) ok++;
        }
        rec(`X14 ${name} ${sz.n} | ${rows.join(' | ')} | đạt ${ok}/3`);
        const used = await page.evaluate(() => (window as never as { __clips: string[] }).__clips);
        rec(`X14 ${name} ${sz.n} clip đã gọi vẽ: ${[...new Set(used)].join(', ')}`);
        expect(used.some((c) => c === `${prefix}${(tier + 1) * 10}`), 'clip họ hình của hệ được vẽ').toBe(true);
        expect(ok, 'số ảnh có màu trong họ hệ').toBeGreaterThanOrEqual(2);
      });
    }
  });
}

test.describe('X-17 · Phép Kích Phép (Lửa)', () => {
  test.use({ viewport: { width: 667, height: 375 } });
  test('X-17: hiện trạng clip Lửa của Lối Phép Kích Phép trong ván thật', async ({ page }) => {
    test.setTimeout(300_000);
    const id = await play(page, 'mage', 'phep_kich_phep', 1);
    void id;
    await setupFoes(page);
    await clipsHooked(page);
    const info = await page.evaluate(`(async () => { const c = window.__mca.app.content; const l = c.engines.lanes.find((x) => x.id === 'phep_kich_phep'); const el = c.engines.elementStyles[l.element]; return { element: l.element, engine: l.engine, hex: el.colors[0], icons: el.icons, fxPrefix: el.fxPrefix }; })()`) as { element: string; engine: string; hex: string; icons: string[]; fxPrefix: string };
    rec(`X17 Lối phep_kich_phep: hệ=${info.element} engine=${info.engine} màu=${info.hex} fxPrefix=${info.fxPrefix}`);
    // 1) đòn kiểu cỗ máy (engineFx.hit): có clip kit_mage_lua_* không
    const st = { color: parseInt(info.hex.slice(1), 16), tier: 1, icon: info.icons[0], fxPrefix: info.fxPrefix };
    const rows: string[] = [];
    let ok = 0;
    for (let i = 1; i <= 3; i++) {
      await page.waitForTimeout(700);
      const r = await shotEngine(page, st, `X17-engineFx-${i}`, 3);
      const dh = r.domHue == null ? 999 : hueDiff(r.domHue, hueOfHex(info.hex));
      rows.push(`#${i} clip=${r.clips.join(',') || '-'} đổi=${r.changed}px sáng-nhất=${hexOf(r.brightest)} hue=${r.domHue}° (lệch ${dh}° so ${info.hex})`);
      if (dh <= 25 && r.changed > 30) ok++;
    }
    rec(`X17 engineFx.hit(Lửa T1): ${rows.join(' | ')} | đạt ${ok}/3`);
    // 2) chơi thật: bé bấm K, CHUỖI tự bắn chiêu phụ; ghi mọi clip gọi vẽ + sự kiện skillCast / engRun
    const real = await page.evaluate(async () => {
      const m = window.__mca!.maze()! as never as { world: { heroes: { pos: { x: number; y: number } }[]; hitEnemy: (...a: unknown[]) => void; enemies: { alive: boolean; pos: { x: number; y: number } }[]; drainEvents?: () => unknown[] }; engHits: number };
      const w = window as never as { __clips: string[] };
      const n0 = w.__clips.length;
      const end = performance.now() + 9000;
      while (performance.now() < end) {
        const e = m.world.enemies.filter((x) => x.alive)[0]!;
        m.world.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: 0 });
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK', key: 'k' }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyK', key: 'k' }));
        await new Promise((r) => setTimeout(r, 120));
      }
      return { engHits: m.engHits, clips: w.__clips.slice(n0) };
    });
    const uniq = [...new Set(real.clips)];
    rec(`X17 chơi thật 9 s (đánh + bấm K): engHits=${real.engHits}, clip đã gọi vẽ: ${uniq.join(', ') || '(không clip nào)'}`);
    await page.screenshot({ path: `${OUT}/X17-ván-thật.png` });
    const hasLua = uniq.some((c) => c.startsWith('kit_mage_lua_'));
    const other = uniq.filter((c) => /^kit_mage_(set|bang)_/.test(c));
    rec(`X17 kết luận: clip Lửa (kit_mage_lua_*) ${hasLua ? 'CÓ' : 'KHÔNG'} được vẽ; clip hệ khác xuất hiện: ${other.join(', ') || 'không'}`);
    expect(info.fxPrefix).toBe('kit_mage_lua_');
  });
});

test.describe('17-7 · 12 ảnh 6 Lối × T0 / T4', () => {
  test.use({ viewport: { width: 667, height: 375 } });
  test('T4 lớn + sáng hơn T0 (pixel đổi, độ sáng trung bình, hạt)', async ({ page }) => {
    test.setTimeout(420_000);
    await play(page, 'mage', null, 0);
    await setupFoes(page);
    const lanes = await page.evaluate(`(async () => window.__mca.app.content.engines.lanes.map((l) => { const el = window.__mca.app.content.engines.elementStyles[l.element]; return { id: l.id, cls: l.classId, hex: el.colors[0], icon: el.icons[0], fxPrefix: el.fxPrefix, element: l.element }; }))()`) as { id: string; cls: string; hex: string; icon: string; fxPrefix: string; element: string }[];
    expect(lanes.length).toBe(6);
    for (const l of lanes) {
      const out: Record<number, { changed: number; meanL: number; clips: string[]; brightest: string }> = {};
      for (const tier of [0, 4]) {
        await page.waitForTimeout(1500);
        const r = await shotEngine(page, { color: parseInt(l.hex.slice(1), 16), tier, icon: l.icon, fxPrefix: l.fxPrefix }, `17-7-${l.id}-T${tier}`, 4);
        out[tier] = { changed: r.changed, meanL: +r.meanL.toFixed(3), clips: r.clips, brightest: hexOf(r.brightest) };
      }
      rec(`17-7 ${l.id} (${l.element} ${l.hex}): T0 đổi=${out[0]!.changed}px sáng=${out[0]!.meanL} clip=${out[0]!.clips.join(',') || '-'} | T4 đổi=${out[4]!.changed}px sáng=${out[4]!.meanL} clip=${out[4]!.clips.join(',') || '-'} sáng-nhất=${out[4]!.brightest} | T4>T0: diện tích ${out[4]!.changed > out[0]!.changed} sáng ${out[4]!.meanL >= out[0]!.meanL}`);
    }
  });
});

for (const leave of ['quitToTitle', 'openBase'] as const) {
  test(`16-6 · ⭐ khi rời ván bằng ${leave}: Khiên Dày Lên (starAt[0] = 17), 25 kích hoạt`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 667, height: 375 });
    const id = await play(page, 'guardian', 'khien_day_len', 1);
    await setupFoes(page);
    const hits = await page.evaluate(async () => {
      // Khiên Dày Lên chỉ chồng lớp khi bé CHẶN đòn → gọi đúng đường `world.engines.onBlock` (như world.ts:1912); đủ ngưỡng thì nổ = một kích hoạt (engRun).
      const m = window.__mca!.maze()! as never as { world: { engines: { onBlock(w: unknown, h: unknown): void }; heroes: unknown[] }; engHits: number };
      const end = performance.now() + 90_000;
      while (m.engHits < 25 && performance.now() < end) { m.world.engines.onBlock(m.world, m.world.heroes[0]); await new Promise((r) => setTimeout(r, 25)); }
      return m.engHits;
    });
    rec(`16-6 ${leave}: engHits=${hits}`);
    expect(hits).toBeGreaterThanOrEqual(17);
    const before = await app<string[]>(page, `return Object.keys(app.character.flags).filter((k) => /^mastery:/.test(k)).sort();`);
    if (leave === 'openBase') await app(page, `await app.openBase('${id}', 'bag');`);
    else await app(page, `app.bus.emit('quitToTitle', undefined); await new Promise((r) => setTimeout(r, 800)); await app.openBase('${id}', 'bag');`);
    await page.waitForTimeout(2500);
    const after = await app<string[]>(page, `return Object.keys(app.character.flags).filter((k) => /^mastery:/.test(k)).sort();`);
    rec(`16-6 ${leave}: cờ mastery trước ${JSON.stringify(before)} → sau ${JSON.stringify(after)}`);
    if (leave === 'quitToTitle') expect(after).toContain('mastery:guardian:khien_day_len:1');
  });
}
