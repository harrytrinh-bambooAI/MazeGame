// K-260101-381 · TC-103-LANG-5-VUNG v1.04 (AC-103L) + TC-103G-60-3-1: 51 ca trình duyệt của «Làng mới».
// Viết theo spec LANG-NEN-5-VUNG-103 v1.03 và US-103-LANG-5-VUNG (không theo mã đang dựng dở): khung nhìn lệch 96 rồi về 30, cổng đã mở vẽ hình mở, Đầm kiểu Gốc tint 0,95.
// Số đo (tương phản, chỗ lối, ngưỡng) chép từ tệp ca và spec. Chờ theo trạng thái game; chỗ có giây là luật của ca (chạm 0,39/0,45 s, giữ chuột 1 s, hai ảnh cách 1 s).
// Chạy: PW_PORT=5383 npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/village_103.spec.ts ; ảnh: SHOTS=<thư mục>.
import { devices, expect, test, type Browser, type Page } from '@playwright/test';
import { connect, createServer, type Server, type Socket } from 'node:net';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';
import { closeAll, create, join, player, startRelay, stopRelay, type P } from './lobby102';

/* eslint-disable @typescript-eslint/no-explicit-any */
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;
const T = 64;
const SMALL = { width: 667, height: 375 };
const BIG = { width: 932, height: 430 };
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'] as const;
type Region = (typeof REGIONS)[number];
const COLOR: Record<Region, string> = { forest: '#9BFF3C', crystal_mine: '#2DE2FF', mist_swamp: '#FF6FB5', gear_citadel: '#D08A4E', sun_moon_castle: '#FFD23F' };
const GATE: Record<Region, [number, number]> = { forest: [13, 1], crystal_mine: [25, 8], mist_swamp: [20, 17], gear_citadel: [6, 17], sun_moon_castle: [1, 8] };
/** TC-103L-3-1-1: điểm gấp của năm lối (ô). */
const LANES: Record<Region, [number, number][]> = {
  forest: [[13, 6], [15, 6], [15, 2], [13, 2]],
  crystal_mine: [[15, 8], [17, 8], [17, 10], [24, 10], [24, 8]],
  mist_swamp: [[14, 10], [14, 17], [19, 17]],
  gear_citadel: [[12, 10], [12, 17], [7, 17]],
  sun_moon_castle: [[11, 7], [2, 7], [2, 8]],
};
/** Mười hai ô liền cạnh bệ 3×3 (tâm ô 13,8), không tính ô chéo góc. */
const BESIDE: [number, number][] = [[12, 6], [13, 6], [14, 6], [12, 10], [13, 10], [14, 10], [11, 7], [11, 8], [11, 9], [15, 7], [15, 8], [15, 9]];
type Skin = 'goc' | 'neon' | 'cay';
const SKINS: Skin[] = ['goc', 'neon', 'cay'];
const SKIN_NAME: Record<Skin, string> = { goc: 'K-Gốc', neon: 'K-Neon', cay: 'K-Cây' };
const SKIN_FLAGS: Record<Skin, string[]> = { goc: [], neon: ['mapskin:village:neon'], cay: ['mapskin:village:treebase', 'boss:moss_bear'] };
type Bait = 'B0' | 'B3' | 'B5';
const UNLOCKED: Record<Bait, string[]> = { B0: ['village', 'forest'], B3: ['village', 'forest', 'crystal_mine'], B5: ['village', ...REGIONS] };

test.use({ trace: 'off', video: 'off', screenshot: 'only-on-failure' });
test.beforeEach(() => test.setTimeout(600_000));
const slow = expect.configure({ timeout: 60_000 });

// ---------- dựng bé ----------
interface Start { vp?: { width: number; height: number }; touch?: boolean; query?: string; pad?: boolean; reducedMotion?: boolean; bait?: Bait; skin?: Skin; name?: string }
async function start(browser: Browser, o: Start = {}) {
  const vp = o.vp ?? SMALL;
  const touch = o.touch ?? true;
  const ctx = await browser.newContext({
    ...(touch ? { ...IPAD, screen: vp, isMobile: true, hasTouch: true } : {}),
    baseURL: test.info().project.use.baseURL,
    viewport: vp,
    deviceScaleFactor: 1,
    reducedMotion: o.reducedMotion ? 'reduce' : 'no-preference',
  });
  await ctx.addInitScript((ids) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  if (o.pad) await ctx.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`/?res=1${o.query ?? ''}`);
  await page.getByTestId('register-name').fill(o.name ?? 'Kem');
  await submitCreate(page);
  await waitForMaze(page);
  await village(page, o.bait ?? 'B0', o.skin ?? 'goc');
  return { ctx, page, errors };
}
/** Đặt cờ kiểu Làng + vùng đã mở rồi vào lại Làng. */
async function village(page: Page, bait: Bait, skin: Skin) {
  await page.evaluate(async ([flags, regions, all]) => {
    const app = window.__mca!.app as any;
    app.updateSettings({ cheats: true });
    for (const f of flags as string[]) await app.runCheat(`flag ${f}`);
    if (all) await app.runCheat('movung');
    await app.endMaze?.();
    await app.enterVillage(app.store.get().charId);
    if (!all) app.character.unlockedRegions = regions; // chỉ Mỏ thêm: không có lệnh mở một vùng
  }, [SKIN_FLAGS[skin], UNLOCKED[bait], bait === 'B5'] as const);
  await inVillage(page);
}
async function inVillage(page: Page) {
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village' && window.__mca.app.store.get().screen === 'playing', null, { timeout: 120_000 });
  // Lối và cổng được tính lại mỗi 0,2 s game: chờ lớp Làng vẽ xong theo tiến độ của bé.
  await page.waitForFunction(() => { const v = (window.__mca!.maze() as any).levelView?.village; return !!v?.hasPlaza && !!v.drawn; }, null, { timeout: 60_000 });
  await settle(page);
}
const frames = (p: Page, n = 2) => p.evaluate(async (k) => { for (let i = 0; i < k; i++) await new Promise((r) => requestAnimationFrame(r)); }, n);
/** Chờ khung nhìn đứng yên. */
async function settle(p: Page) {
  await p.evaluate(() => { delete (window as any).__cam; });
  await p.waitForFunction(() => {
    const c = (window.__mca!.maze() as any).cameras.main;
    const w = window as any;
    const now = `${Math.round(c.scrollX)},${Math.round(c.scrollY)}`;
    w.__same = w.__cam === now ? w.__same + 1 : 0;
    w.__cam = now;
    return w.__same >= 5;
  }, null, { timeout: 60_000, polling: 'raf' });
}
/** Máy khách → máy chủ phòng: chỉ chủ phòng dời được anh hùng (`partyMove` ở khách không làm gì). */
const hostOf = new WeakMap<Page, Page>();
/** Mã phòng của đội (máy chủ phòng ở trong Làng không còn giữ `lobbySess`). */
const roomOf = new WeakMap<Page, string>();
async function goto(p: Page, tx: number, ty: number) {
  const host = hostOf.get(p);
  if (host) await host.evaluate(([seat, x, y]) => window.__mca!.partyMove(seat!, x!, y!), [await p.evaluate(() => (window.__mca!.maze() as any).mySeat as number), tx, ty] as const);
  else await p.evaluate(([x, y]) => (window.__mca!.party() ? window.__mca!.partyMove((window.__mca!.maze() as any).mySeat, x!, y!) : window.__mca!.teleport(x!, y!)), [tx, ty] as const);
  await p.waitForFunction(([x, y]) => { const h = window.__mca!.maze()!.world.hero; return Math.floor(h.pos.x / 64) === x && Math.floor(h.pos.y / 64) === y; }, [tx, ty] as const, { timeout: 30_000 });
  await frames(p, 4);
  await settle(p);
}
/** Mục tiêu cốt truyện ở vùng `region`: xong mọi nhiệm vụ chính của các vùng trước. null = xong hết. */
async function target(p: Page, region: Region | null) {
  await p.evaluate(async ([r, order]) => {
    const app = window.__mca!.app as any;
    const before = r ? (order as string[]).slice(0, (order as string[]).indexOf(r as string)) : (order as string[]);
    const ids = app.content.story.quests.filter((q: any) => q.kind === 'main' && before.includes(q.region)).map((q: any) => q.id);
    if (ids.length) await app.runCheat(`xong ${ids.join(' ')}`);
  }, [region, [...REGIONS]] as [Region | null, string[]]);
  if (region) await slow.poll(() => p.evaluate(() => window.__mca!.app.storyHint().region)).toBe(region);
  await slow.poll(() => p.evaluate(() => (window.__mca!.maze() as any).villageGate as string | null)).toBe(region);
}

// ---------- đọc cảnh ----------
type R = { x: number; y: number; w: number; h: number };
const overlap = (a: R, b: R) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
/** Điểm thế giới → điểm trang. */
const toPage = (p: Page, pts: [number, number][]) =>
  p.evaluate((list) => {
    const m = window.__mca!.maze() as any;
    const cam = m.cameras.main;
    const r = m.game.canvas.getBoundingClientRect();
    const k = (r.width * cam.zoom) / cam.width;
    return list.map(([x, y]) => [r.left + (x - cam.worldView.x) * k, r.top + (y - cam.worldView.y) * k] as [number, number]);
  }, pts);
async function worldBox(p: Page, pick: string): Promise<R> {
  const b = await p.evaluate((code) => {
    const v = (window.__mca!.maze() as any).levelView;
    const o = new Function('v', `return ${code}`)(v);
    const r = o.getBounds();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, pick);
  const [a, c] = await toPage(p, [[b.x, b.y], [b.x + b.w, b.y + b.h]]);
  return { x: a![0], y: a![1], w: c![0] - a![0], h: c![1] - a![1] };
}
const emblem = (p: Page) => worldBox(p, 'v.village.emblem');
const domRects = (p: Page, ids: string[]) =>
  p.evaluate((list) => list.flatMap((id) => {
    const r = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)?.getBoundingClientRect();
    return r && r.width ? [{ id, x: r.x, y: r.y, w: r.width, h: r.height }] : [];
  }), ids);
const BUTTONS = ['touch-pause', 'touch-bag', 'touch-hint', 'touch-e', 'touch-j', 'touch-k', 'touch-l', 'touch-space', 'touch-potion', 'touch-lantern', 'touch-skillswap', 'touch-help'];
/** `touch-joystick` là vùng kéo trong suốt phủ nửa màn (không che hình): khi xét đè chỉ tính vòng cần đang vẽ (nghỉ: `.tj-hint`, đang kéo: `.tj-base`). */
const ring = (p: Page) => p.evaluate(() => [...document.querySelectorAll<HTMLElement>('.tj-hint, .tj-base')].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => ({ id: 'vòng cần', x: r.x, y: r.y, w: r.width, h: r.height })));
const TOP = ['touch-pause', 'touch-bag', 'touch-hint'];
const panels = (p: Page) => p.evaluate(() => (window.__mca!.hud() as any).panelRects().map((x: any) => ({ id: x.id, ...x.r })) as (R & { id: string })[]);
const camY = (p: Page) => p.evaluate(() => Math.round((window.__mca!.maze() as any).cameras.main.followOffset.y));
const gateFrames = (p: Page) => p.evaluate(() => Object.fromEntries([...(window.__mca!.maze() as any).levelView.gates].map(([k, i]: any) => [k, i.frame.name as string])) as Record<string, string>);
const lockedGates = (p: Page) => p.evaluate(() => [...(window.__mca!.maze() as any).levelView.village.gateLocks].filter(([, i]: any) => i.visible).map(([k]: any) => k as string).sort() as string[]);
const hot = (p: Page) => p.evaluate(() => (window.__mca!.maze() as any).levelView.village.gate as string | null);
const screen = (p: Page) => p.evaluate(() => window.__mca!.app.store.get().screen as string);
const selected = (p: Page) => p.locator('[data-testid^="journey-region-"][data-state="cur"]').evaluate((e) => (e as HTMLElement).dataset['testid']!.replace('journey-region-', ''));
const shot = async (p: Page, name: string) => { if (process.env['SHOTS']) await p.screenshot({ path: `${process.env['SHOTS']}/${name}.png` }); };

// ---------- thao tác ----------
/** Chạm một điểm trang: xuống rồi nhấc sau `ms`, xê dịch `dx` (sự kiện tổng hợp: đúng số đo, không phụ thuộc máy giật). */
const touchAt = (p: Page, x: number, y: number, ms = 0, dx = 0) =>
  p.evaluate(async ([px, py, t, d]) => {
    const el = document.elementFromPoint(px!, py!)!;
    const o = { pointerId: 41, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, button: 0 };
    el.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: px, clientY: py }));
    if (t) await new Promise((r) => setTimeout(r, t));
    el.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: px! + d!, clientY: py }));
  }, [x, y, ms, dx] as const);
/** Điểm trang nằm trên bệ, không bị nút / khung HUD che (ca: «chạm vào bệ, không trúng nút HUD»); gần tâm nhất. */
async function plazaPoint(p: Page): Promise<[number, number]> {
  const pts: [number, number][] = [];
  for (const dy of [0, 40, -40, 70, -70]) for (const dx of [0, 40, -40, 70, -70]) pts.push([13 * T + 32 + dx, 8 * T + 32 + dy]);
  const at = await toPage(p, pts);
  const ok = await visibleMask(p, at);
  const i = ok.indexOf(true);
  expect(i, 'còn chỗ trên bệ không bị HUD che').toBeGreaterThanOrEqual(0);
  return at[i]!;
}
async function tapPlaza(p: Page) {
  const [x, y] = await plazaPoint(p);
  await touchAt(p, x, y);
}
async function opened(p: Page) {
  await slow(p.getByTestId('journeys')).toBeVisible();
}
async function closed(p: Page) {
  await slow.poll(() => screen(p)).toBe('playing');
  await expect(p.getByTestId('journeys')).toHaveCount(0);
}
async function close(p: Page) {
  await p.getByTestId('journeys-close').click();
  await closed(p);
}
/** Nhiều khung hình và 0,3 s game trôi mà không có màn nào mở. */
async function staysClosed(p: Page, why: string) {
  const t = await p.evaluate(() => window.__mca!.maze()!.world.time);
  // Màn mở thì ván tạm dừng (world.time đứng): dừng chờ ngay để lời báo đỏ đúng chỗ.
  await p.waitForFunction((from) => window.__mca!.maze()!.world.time > from + 300 || window.__mca!.app.store.get().screen !== 'playing', t, { timeout: 60_000 });
  expect(await screen(p), why).toBe('playing');
}
const PAD = { a: 0, b: 1, r1: 5 } as const;
async function press(p: Page, b: number) {
  for (const on of [true, false]) {
    await p.evaluate(([k, v]) => { const x = (window as any).__pad.buttons[k as number]; x.pressed = v; x.value = v ? 1 : 0; }, [b, on] as const);
    await frames(p);
  }
}
const plugPad = async (p: Page) => { await p.evaluate(() => ((window as any).__pad.connected = true)); await frames(p, 4); };

// ---------- đo tương phản (cùng phép đo review/K-373.md = spec mục 7: WCAG, sàn trung vị, nhân vật phân vị 80 phần không viền mực) ----------
const lum = (c: number[]) => { const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const median = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]!;
/** Màu điểm ảnh của ảnh chụp hiện tại tại các điểm trang. */
async function pixels(p: Page, pts: [number, number][]) {
  const png = (await p.screenshot()).toString('base64');
  return p.evaluate(async ([data, list]) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const c = new OffscreenCanvas(img.width, img.height);
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    return (list as [number, number][]).map(([x, y]) => Array.from(g.getImageData(Math.round(x), Math.round(y), 1, 1).data.slice(0, 3)));
  }, [png, pts] as const);
}
/** Điểm trang nằm trong khung, trên mặt sân (không dưới nút / khung HUD). */
async function visibleMask(p: Page, pts: [number, number][]) {
  const ui = [...(await domRects(p, BUTTONS)), ...(await panels(p))];
  const vp = p.viewportSize()!;
  return pts.map(([x, y]) => x >= 1 && y >= 1 && x < vp.width - 1 && y < vp.height - 1 && !ui.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h));
}
const zoneOf = (p: Page, pts: [number, number][]) =>
  p.evaluate(async (list) => {
    const path = '/src/game/view/villageArt.ts';
    const art = await import(/* @vite-ignore */ path);
    return (list as [number, number][]).map(([x, y]) => (art.regionCell(Math.floor(x / 64), Math.floor(y / 64))?.region as string | undefined) ?? 'mid');
  }, pts);
const VIEWS: [number, number][] = [[13, 4], [21, 10], [17, 15], [6, 15], [4, 7], [13, 11]];

/** TC-103L-1-4-1/4/7: vòng màu của lối so sàn cách 4 px ngoài viền, theo từng mảng sàn; trạng thái đích và đã mở. */
async function laneContrast(p: Page, tag: string) {
  const got: Record<string, number[]> = {};
  // TC 1-4-7: K-Cây đã hạ Gấu Rêu → mục tiêu chỉ 4 vùng, nhưng mỗi lượt đo đủ 5 mảng (đi cả 5 chỗ đứng).
  for (const goal of tag === 'cay' ? REGIONS.filter((r) => r !== 'forest') : REGIONS) {
    await target(p, goal);
    // Đo theo lối ĐÚNG của yêu cầu (vùng mục tiêu), không theo lối game đang làm nổi (soát K-421).
    expect.soft(await hot(p), `${tag}: lối nổi phải là vùng mục tiêu ${goal}`).toBe(goal);
    const seen = new Set<string>();
    for (const view of tag === 'cay' ? VIEWS.slice(0, 5) : [VIEWS[REGIONS.indexOf(goal)]!]) {
    await goto(p, ...view);
    const scale = await p.evaluate(() => { const m = window.__mca!.maze() as any; return (m.game.canvas.getBoundingClientRect().width * m.cameras.main.zoom) / m.cameras.main.width; });
    for (const r of REGIONS) {
      const [rim, outer] = r === goal ? [19.5, 27.5] : [13, 18]; // bán kính giữa vòng màu và mép ngoài viền (spec: lối đích 55, thường 36)
      const ring: [number, number][] = [];
      const floor: [number, number][] = [];
      const path = LANES[r].map(([x, y]) => [x * T + 32, y * T + 32] as [number, number]);
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1]!, path[i]!];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
        for (let d = 40; d < len - 40; d += 12) { // bước 12: Rừng đủ ≥ 20 cặp
          for (const side of [1, -1]) {
            ring.push([a[0] + ux * d - uy * rim * side, a[1] + uy * d + ux * rim * side]);
            floor.push([a[0] + ux * d - uy * (outer + 4 / scale) * side, a[1] + uy * d + ux * (outer + 4 / scale) * side]);
          }
        }
      }
      const zones = await zoneOf(p, floor);
      const a = await toPage(p, ring);
      const b = await toPage(p, floor);
      const ok = await visibleMask(p, [...a, ...b]);
      const px = await pixels(p, [...a, ...b].map(([x, y], i) => (ok[i] ? [x, y] : [0, 0])));
      a.forEach((_, i) => { if (ok[i] && ok[a.length + i]) (got[zones[i]!] ??= []).push(ratio(lum(px[i]!), lum(px[a.length + i]!))); seen.add(zones[i]!); });
    }
    }
    if (tag === 'cay') expect.soft(REGIONS.filter((r) => !seen.has(r)), `lượt ${goal}: đủ số đo của 5 vùng`).toEqual([]);
    await shot(p, `lang-loi-${tag}-${goal}`);
  }
  const out = Object.fromEntries(Object.entries(got).map(([k, v]) => [k, { n: v.length, median: +median(v).toFixed(2), min: +Math.min(...v).toFixed(2), ge180: +((100 * v.filter((x) => x >= 1.8).length) / v.length).toFixed(1) }]));
  test.info().annotations.push({ type: 'tương phản lối', description: `${tag} ${JSON.stringify(out)}` });
  console.log(`TƯƠNG PHẢN LỐI ${tag}`, JSON.stringify(out));
  for (const z of [...REGIONS, 'mid']) {
    expect.soft(out[z]?.n ?? 0, `${z}: đủ 20 cặp điểm`).toBeGreaterThanOrEqual(20);
    expect.soft(out[z]?.median ?? 0, `${z}: trung vị ≥ 3:1`).toBeGreaterThanOrEqual(3);
    expect.soft(out[z]?.ge180 ?? 0, `${z}: ≥ 90 % số điểm ≥ 1,80`).toBeGreaterThanOrEqual(90);
  }
}

/** TC-103L-1-4-2/5/8: chữ nhãn so viền chữ (viền ≥ 1 px đi kèm) — đọc từ chính vật chữ đang vẽ. */
async function labelContrast(p: Page) {
  const list = await p.evaluate(() => {
    const scene = window.__mca!.maze() as any;
    return scene.children.list.filter((o: any) => o.type === 'Text' && o.visible && o.text?.trim()).map((o: any) => ({ text: o.text as string, color: o.style.color as string, stroke: o.style.stroke as string, w: o.style.strokeThickness as number, bg: o.style.backgroundColor as string | null }));
  }) as { text: string; color: string; stroke: string; w: number; bg: string | null }[];
  expect(list.length, 'có nhãn để đo').toBeGreaterThanOrEqual(10);
  for (const l of list) {
    const back = l.w >= 1 ? l.stroke : l.bg;
    expect.soft(back, `«${l.text}» có viền hoặc nền chữ`).toMatch(/^#[0-9a-fA-F]{6}/);
    if (back) expect.soft(ratio(lum(rgb(l.color)), lum(rgb(back))), `«${l.text}»`).toBeGreaterThanOrEqual(4.5);
  }
}

// spec mục 7 v1.03: Hộ vệ, Xạ thủ, Pháp sư, Sát Thủ, Dược Sĩ, Gọi Thú trên sàn giữa, Rừng, Mỏ, Đầm, Thành Cổ, Lâu Đài.
const JOBS = ['guardian_m_bo', 'ranger_m', 'mage_m', 'assassin_m', 'alchemist_m', 'beastmaster_m'];
const TABLE: Record<Skin, number[][]> = {
  goc: [[3.65, 3.2, 2.89, 1.85, 3.1, 4.42], [3.67, 3.22, 2.91, 1.86, 3.12, 4.44], [4.52, 3.96, 3.59, 2.29, 3.84, 5.47], [3.68, 3.23, 2.92, 1.86, 3.12, 4.45], [3.78, 3.31, 3.0, 1.91, 3.21, 4.57], [5.35, 4.7, 4.25, 2.71, 4.55, 6.48]],
  neon: [[6.34, 5.56, 5.03, 3.21, 5.39, 7.68], [5.76, 5.05, 4.57, 2.91, 4.89, 6.97], [5.74, 5.03, 4.55, 2.9, 4.87, 6.95], [5.66, 4.96, 4.49, 2.86, 4.81, 6.85], [6.32, 5.55, 5.02, 3.2, 5.37, 7.66], [5.85, 5.13, 4.64, 2.96, 4.97, 7.08]],
  cay: [[5.36, 4.7, 4.25, 2.71, 4.55, 6.49], [4.55, 3.99, 3.61, 2.3, 3.86, 5.51], [4.71, 4.13, 3.74, 2.38, 4.0, 5.71], [4.6, 4.04, 3.65, 2.33, 3.91, 5.57], [5.03, 4.41, 3.99, 2.54, 4.27, 6.09], [5.35, 4.7, 4.25, 2.71, 4.55, 6.48]],
};
/** NPC: atlas, màu thảm, sàn dưới thảm, số chuẩn [Gốc, Neon, Nhà Cây]. */
const NPCS: [string, string, (Region | 'mid')[], number[]][] = [
  ['bao', '#FF9A3C', ['forest', 'mid'], [3.85, 4.37, 4.1]], ['thiet', '#FF5A5A', ['forest', 'mid'], [3.75, 4.24, 4.01]], ['hai', '#F4F1E8', ['forest', 'mid'], [3.41, 3.94, 3.66]],
  ['lan', '#7FE0C2', ['mid'], [3.98, 4.72, 4.5]], ['bin', '#8FA8FF', ['sun_moon_castle', 'mid'], [2.12, 2.43, 2.36]],
  ['bear', COLOR.forest, ['forest'], [3.98, 4.57, 4.24]], ['da', COLOR.crystal_mine, ['crystal_mine'], [3.76, 4.05, 3.81]], ['say', COLOR.mist_swamp, ['mist_swamp'], [4.6, 5.15, 4.87]],
  ['mien', COLOR.mist_swamp, ['mist_swamp'], [3.03, 3.4, 3.21]], ['ocvit', COLOR.gear_citadel, ['gear_citadel'], [4.68, 5.4, 5.05]], ['knight', COLOR.gear_citadel, ['gear_citadel'], [4.84, 5.58, 5.22]],
  ['guardian', COLOR.sun_moon_castle, ['sun_moon_castle'], [8.07, 8.29, 8.07]],
];
/** Điểm đặc (alpha > 200) của một khung hình trong atlas @2x, như do_tuong_phan.py. */
const atlasPixels = (p: Page, atlas: string, name: string) =>
  p.evaluate(async ([a, n]) => {
    for (const s of ['', '-0', '-1', '-2', '-3', '-4', '-5']) {
      const res = await fetch(`/assets/atlases/${a}${s}@2x.json`);
      if (!res.ok || !res.headers.get('content-type')?.includes('json')) continue;
      const json = await res.json();
      const f = json.frames[n!]?.frame;
      if (!f) continue;
      const file = json.meta?.image ?? `${a}${s}@2x.png`;
      const img = await createImageBitmap(await (await fetch(`/assets/atlases/${file}`)).blob());
      const c = new OffscreenCanvas(f.w, f.h);
      const g = c.getContext('2d')!;
      g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
      const d = g.getImageData(0, 0, f.w, f.h).data;
      const out: number[][] = [];
      for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 200) out.push([d[i]!, d[i + 1]!, d[i + 2]!]);
      return out;
    }
    throw new Error(`thiếu ${a}/${n}`);
  }, [atlas, name] as const);
const brightness = (px: number[][]) => { const v = px.map(lum).filter((x) => x > 0.012).sort((a, b) => a - b); return v[Math.floor(0.8 * (v.length - 1))]!; };
/** Màu sàn trơn đang vẽ trên màn: trung vị điểm ảnh của ô (tránh đồ rải nhờ lấy trung vị). */
async function floorColor(p: Page, cell: [number, number], stand: [number, number]) {
  await goto(p, ...stand);
  const pts: [number, number][] = [];
  for (let i = 8; i < T; i += 6) for (let j = 8; j < T; j += 6) pts.push([cell[0] * T + i, cell[1] * T + j]);
  const at = await toPage(p, pts);
  expect((await visibleMask(p, at)).filter(Boolean).length, `ô sàn ${cell} đang thấy`).toBeGreaterThan(pts.length * 0.8);
  const px = await pixels(p, at);
  return [0, 1, 2].map((c) => median(px.map((v) => v[c]!)));
}
const FLOOR_AT: Record<Region | 'mid', [[number, number], [number, number]]> = {
  // K-452: ô sàn trống (ô cũ nằm dưới thảm nên đo màu thảm).
  mid: [[10, 11], [10, 9]], forest: [[16, 1], [14, 3]], crystal_mine: [[24, 6], [22, 6]], mist_swamp: [[20, 16], [18, 14]], gear_citadel: [[2, 17], [4, 17]], sun_moon_castle: [[3, 8], [5, 8]],
};
async function peopleContrast(p: Page, skin: Skin) {
  const floor = {} as Record<Region | 'mid', number[]>;
  for (const z of ['mid', ...REGIONS] as const) floor[z] = await floorColor(p, ...FLOOR_AT[z]);
  const order = ['mid', ...REGIONS] as const;
  const rows: string[] = [];
  const check = (who: string, got: number, want: number) => {
    rows.push(`${who} ${got.toFixed(2)}/${want}`);
    expect.soft(got, `${who}: không thấp hơn spec quá 0,1`).toBeGreaterThanOrEqual(want - 0.1);
    expect.soft(got, `${who}: ≥ 1,80`).toBeGreaterThanOrEqual(1.8);
  };
  for (const [j, job] of JOBS.entries()) {
    const b = brightness(await atlasPixels(p, job, 'idle_down/00'));
    order.forEach((z, i) => check(`${job}@${z}`, ratio(b, lum(floor[z])), TABLE[skin][i]![j]!));
  }
  const rugPx = await atlasPixels(p, 'props_village', 'rug_mid');
  const rug = [0, 1, 2].map((c) => median(rugPx.map((v) => v[c]!)));
  for (const [npc, color, under, want] of NPCS) {
    const b = brightness(await atlasPixels(p, `npc_${npc}`, 'idle_down/00'));
    const got = Math.min(...under.map((z) => ratio(b, lum(rgb(color).map((c, i) => 0.7 * (c / 255) * rug[i]! + 0.3 * floor[z][i]!)))));
    check(npc, got, want[SKINS.indexOf(skin)]!);
  }
  test.info().annotations.push({ type: 'tương phản nhân vật', description: rows.join(' · ') });
}

// ========== một máy ==========
test.describe('một máy', () => {
  test('TC-103G-60-3-1: NPC ở mép trái / phải → nhãn không bị HUD, nút che (667 và 932)', async ({ browser }) => {
    for (const vp of [SMALL, BIG]) {
      const { ctx, page } = await start(browser, { vp, bait: 'B5' });
      const npcs = await page.evaluate(() => window.__mca!.maze()!.world.npcs.filter((n: any) => n.kind === 'npc').map((n: any) => [n.tx, n.ty] as [number, number]));
      const half = Math.floor(vp.width / 2 / T) - 1;
      for (const [tx, ty] of npcs) for (const dx of [half, -half]) {
        const x = Math.min(25, Math.max(1, tx + dx));
        await page.evaluate(([a, b]) => window.__mca!.teleport(a!, b!), [x, Math.min(17, ty + 1)] as const);
        await settle(page);
        await frames(page, 20); // nhãn được đặt lại mỗi 0,2 s game
        const bad = await page.evaluate(async () => {
          const m = window.__mca!.maze() as any;
          const cam = m.cameras.main;
          const r = m.game.canvas.getBoundingClientRect();
          const k = (r.width * cam.zoom) / cam.width;
          const ui = [...(window.__mca!.hud() as any).panelRects().map((q: any) => ({ id: q.id, ...q.r })), ...[...document.querySelectorAll<HTMLElement>('[data-testid^="touch-"].tb')].map((e) => { const b = e.getBoundingClientRect(); return { id: e.dataset['testid'], x: b.x, y: b.y, w: b.width, h: b.height }; }).filter((b) => b.w)];
          return m.levelView.village.labels.filter((l: any) => l.text.visible).flatMap((l: any) => {
            const b = l.text.getBounds();
            const q = { x: r.left + (b.x - cam.worldView.x) * k, y: r.top + (b.y - cam.worldView.y) * k, w: b.width * k, h: b.height * k };
            if (q.x + q.w < 0 || q.x > innerWidth || q.y + q.h < 0 || q.y > innerHeight) return [];
            return ui.filter((u: any) => q.x < u.x + u.w - 1 && u.x < q.x + q.w - 1 && q.y < u.y + u.h - 1 && u.y < q.y + q.h - 1).map((u: any) => `${l.text.text} × ${u.id}`);
          });
        });
        expect.soft(bad, `${vp.width} bé ở ${x},${ty + 1}`).toEqual([]);
      }
      await ctx.close();
    }
  });

  test('TC-103L-1-3-1: bé mới (Gốc, Neon) thấy đủ 5 mảng sàn giống hệt bé mở đủ, sàn không tối đi', async ({ browser }) => {
    for (const skin of ['goc', 'neon'] as const) {
      const read = async (bait: Bait) => {
        const { ctx, page } = await start(browser, { bait, skin });
        const tiles = await page.evaluate(() => {
          const layer = (window.__mca!.maze() as any).children.list.filter((o: any) => o.layer?.name === 'vfloor' || o.name === 'vfloor');
          const data = layer[0]!.layer.data.flat().filter((t: any) => t.index >= 0).map((t: any) => `${t.x},${t.y}:${t.index}:${t.tint}:${t.alpha}`);
          return data as string[];
        });
        await shot(page, `lang-1-3-1-${skin}-${bait}`);
        await ctx.close();
        return tiles;
      };
      const [b0, b5] = [await read('B0'), await read('B5')];
      expect(b0.length).toBeGreaterThan(80);
      expect(b0, SKIN_NAME[skin]).toEqual(b5);
    }
  });

  for (const [tc, skin] of [['1-4-1', 'goc'], ['1-4-4', 'neon'], ['1-4-7', 'cay']] as const)
    test(`TC-103L-${tc}: ${SKIN_NAME[skin]} — viền lối so sàn, trung vị ≥ 3:1 ở 5 mảng và sàn giữa`, async ({ browser }) => {
      test.setTimeout(1_800_000); // đo 5–20 chỗ đứng: trần 30 phút
      const { ctx, page } = await start(browser, { bait: 'B5', skin, vp: { width: 1280, height: 720 }, touch: false });
      await laneContrast(page, skin);
      await ctx.close();
    });

  for (const [tc, skin] of [['1-4-2', 'goc'], ['1-4-5', 'neon'], ['1-4-8', 'cay']] as const)
    test(`TC-103L-${tc}: ${SKIN_NAME[skin]} — chữ nhãn NPC và biển ≥ 4,5:1`, async ({ browser }) => {
      const { ctx, page } = await start(browser, { bait: 'B5', skin });
      await labelContrast(page);
      await ctx.close();
    });

  for (const [tc, skin] of [['1-5-1', 'goc'], ['1-5-2', 'neon'], ['1-5-3', 'cay']] as const)
    test(`TC-103L-${tc}: ${SKIN_NAME[skin]} — 6 nghề và 12 NPC trên sàn thật không thấp hơn bảng mục 7 quá 0,1, không dưới 1,8`, async ({ browser }) => {
      const { ctx, page } = await start(browser, { bait: 'B5', skin, vp: BIG });
      await peopleContrast(page, skin);
      await ctx.close();
    });

  for (const [tc, vp, y0, y1, top] of [['2-1-1', SMALL, 88, 157, 64], ['2-1-2', BIG, 101, 180, 73]] as const)
    test(`TC-103L-${tc}: ${vp.width}×${vp.height}, B0 và B5, 3 kiểu — biểu tượng trên bệ, trọn khung, dưới hàng nút (y ${y0}–${y1})`, async ({ browser }) => {
      for (const bait of ['B0', 'B5'] as const) for (const skin of SKINS) {
        const tag = `${tc} ${bait} ${SKIN_NAME[skin]}`;
        const { ctx, page } = await start(browser, { vp, bait, skin });
        const e = await emblem(page);
        expect(Math.min(e.w, e.h), tag).toBeGreaterThanOrEqual(44);
        expect(Math.abs(e.y - y0), `${tag}: y đầu ${e.y}`).toBeLessThanOrEqual(3);
        expect(Math.abs(e.y + e.h - y1), `${tag}: y cuối ${e.y + e.h}`).toBeLessThanOrEqual(3);
        expect(e.y, tag).toBeGreaterThanOrEqual(top);
        expect(e.x >= 0 && e.x + e.w <= vp.width, `${tag}: trong khung`).toBe(true);
        const rings = await ring(page);
        expect(rings.length, `${tag}: vòng cần đang được vẽ (không thì phép so đè với cần là rỗng)`).toBeGreaterThan(0);
        for (const u of [...(await domRects(page, BUTTONS)), ...rings, ...(await panels(page))]) expect.soft(overlap(e, u), `${tag}: bị ${u.id} đè`).toBe(false);
        expect(await page.evaluate(() => !!(window.__mca!.maze() as any).levelView.tower), `${tag}: không còn tháp`).toBe(false);
        await shot(page, `lang-${tc}-${bait}-${skin}`);
        await ctx.close();
      }
    });

  test('TC-103L-2-1-5: bé một mình ở ô sinh: lệch 96; biểu tượng nằm hẳn dưới hàng nút ở 667, 932, 1280×800', async ({ browser }) => {
    for (const [vp, y0, y1, top] of [[SMALL, 88, 157, 64], [BIG, 101, 180, 73], [{ width: 1280, height: 800 }, 188, 335, 109]] as const) {
      const { ctx, page } = await start(browser, { vp });
      expect(await camY(page), `${vp.width}`).toBe(96);
      const e = await emblem(page);
      expect(Math.abs(e.y - y0), `${vp.width}: ${e.y}`).toBeLessThanOrEqual(3);
      expect(Math.abs(e.y + e.h - y1), `${vp.width}: ${e.y + e.h}`).toBeLessThanOrEqual(3);
      const bar = (await domRects(page, TOP)).map((r) => r.y + r.h);
      expect(e.y).toBeGreaterThanOrEqual(Math.max(top - 3, ...bar));
      await ctx.close();
    }
  });

  test('TC-103L-2-1-6: đi xa quá 320 (x, rồi y) → lệch về 30 và giữ; vào Làng lần mới lại 96; mê cung 30', async ({ browser }) => {
    const { ctx, page } = await start(browser, { vp: BIG });
    const again = async () => { await page.evaluate(async () => { const app = window.__mca!.app as any; await app.endMaze(); await app.enterVillage(app.store.get().charId); }); await inVillage(page); };
    for (const [far, near] of [[[19, 8], [13, 10]], [[13, 14], [13, 10]]] as const) {
      await again();
      expect(await camY(page)).toBe(96);
      await goto(page, far[0], far[1]);
      await slow.poll(() => camY(page)).toBe(30);
      await goto(page, near[0], near[1]);
      expect(await camY(page), 'giữ 30 khi quay lại').toBe(30);
    }
    await page.evaluate(async () => { const app = window.__mca!.app as any; await app.play(app.store.get().charId, 'gen:forest:l216'); });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:l216', null, { timeout: 120_000 });
    await slow.poll(() => camY(page)).toBe(30);
    await ctx.close();
  });

  test('TC-103L-2-1-7: 932×430 tới cổng Mỏ: khung nhìn 30, ô vật phẩm không đè quá nửa cổng, «Dùng» được', async ({ browser }) => {
    const { ctx, page } = await start(browser, { vp: BIG, bait: 'B5' });
    await goto(page, 24, 8);
    await slow.poll(() => camY(page)).toBe(30);
    const gate = await worldBox(page, "v.gates.get('crystal_mine')");
    for (const b of await domRects(page, ['touch-potion', 'touch-lantern'])) {
      const over = overlap(b, gate) ? Math.min(b.y + b.h, gate.y + gate.h) - Math.max(b.y, gate.y) : 0;
      expect(over, `${b.id} đè cổng Mỏ`).toBeLessThanOrEqual(gate.h / 2);
    }
    await shot(page, 'lang-2-1-7');
    await page.getByTestId('touch-e').tap();
    await opened(page);
    expect(await selected(page)).toBe('crystal_mine');
    await ctx.close();
  });

  for (const [tc, how] of [['2-2-1', 'mục tiêu'], ['2-2-2', 'từ xa'], ['2-2-3', 'chuột'], ['2-2-5', 'không mục tiêu mở']] as const)
    test(`TC-103L-${tc}: chạm / bấm biểu tượng mở Hành trình (${how})`, async ({ browser }) => {
      const mouse = tc === '2-2-3';
      const { ctx, page } = await start(browser, mouse ? { touch: false, vp: { width: 1280, height: 720 }, bait: 'B5' } : { bait: tc === '2-2-5' ? 'B3' : 'B5' });
      if (tc === '2-2-1') for (const goal of ['crystal_mine', 'mist_swamp'] as const) {
        await target(page, goal);
        await tapPlaza(page);
        await opened(page);
        expect(await selected(page)).toBe(goal);
        await close(page);
      }
      if (tc === '2-2-2') {
        // Bé lùi xa bệ dần tới chỗ xa nhất mà biểu tượng còn trọn trên màn.
        let far: [number, number] = [13, 11];
        for (let ty = 12; ty <= 17; ty++) {
          await goto(page, 13, ty);
          const e = await emblem(page);
          if (e.y < 0) break;
          far = [13, ty];
        }
        await goto(page, ...far);
        // Vùng chết của khung nhìn: đi lên lại có thể lệch hơn lúc đi xuống, nhích tới khi biểu tượng trọn trên màn.
        while ((await emblem(page)).y < 0 && far[1] > 11) { far = [far[0], far[1] - 1]; await goto(page, ...far); }
        const at = await page.evaluate(() => ({ ...window.__mca!.maze()!.world.hero.pos }));
        await tapPlaza(page);
        await opened(page);
        await close(page);
        await staysClosed(page, 'đóng rồi không mở lại');
        const now = await page.evaluate(() => ({ ...window.__mca!.maze()!.world.hero.pos }));
        expect(Math.hypot(now.x - at.x, now.y - at.y), 'bé không đi về phía biểu tượng').toBeLessThan(2);
      }
      if (mouse) {
        const c = await plazaPoint(page);
        await page.mouse.move(c[0], c[1]);
        await page.mouse.down();
        await page.waitForTimeout(1000); // ca: bấm giữ 1 s
        await page.mouse.up();
        await staysClosed(page, 'giữ 1 s không mở');
        await page.mouse.click(c![0], c![1], { button: 'right' });
        const t = await page.evaluate(() => window.__mca!.maze()!.world.time);
        await page.waitForFunction((from) => window.__mca!.maze()!.world.time > from + 300 || window.__mca!.app.store.get().screen !== 'playing', t, { timeout: 60_000 });
        const right = await screen(page);
        await shot(page, 'lang-2-2-3-chuot-phai');
        expect.soft(right, 'chuột phải không mở').toBe('playing');
        if (right !== 'playing') await close(page);
        await page.mouse.click(c![0], c![1]);
        await opened(page);
      }
      if (tc === '2-2-5') {
        const plain = async () => {
          await page.evaluate(() => window.__mca!.app.openJourneys());
          await opened(page);
          const r = await selected(page);
          await close(page);
          return r;
        };
        for (const goal of ['mist_swamp', null] as const) {
          // Mục tiêu ở Đầm (còn khoá), rồi xong hết cốt truyện.
          await page.evaluate(async ([g, order]) => {
            const app = window.__mca!.app as any;
            const before = g ? (order as string[]).slice(0, 2) : (order as string[]);
            await app.runCheat(`xong ${app.content.story.quests.filter((q: any) => q.kind === 'main' && before.includes(q.region)).map((q: any) => q.id).join(' ')}`);
            app.character.unlockedRegions = ['village', 'forest', 'crystal_mine'];
          }, [goal, [...REGIONS]] as [string | null, string[]]);
          await slow.poll(() => page.evaluate(() => (window.__mca!.maze() as any).villageGate)).toBe(null);
          const want = await plain();
          await tapPlaza(page);
          await opened(page);
          expect(await selected(page), `${goal ?? 'xong hết'}`).toBe(want);
          expect(['forest', 'crystal_mine'], 'không chọn vùng khoá').toContain(want);
          await close(page);
        }
      }
      await ctx.close();
    });

  test('TC-103L-2-2-4: chạm bệ: nhấc sau 0,39 s / xê dịch 11 px thì mở; 0,45 s / 13 px thì không', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5' });
    for (const [ms, dx, mo] of [[390, 0, true], [450, 0, false], [0, 11, true], [0, 13, false]] as const) {
      const [x, y] = await plazaPoint(page);
      // Giờ sự kiện đặt đúng số (máy bận thì setTimeout trễ, đo sai mốc 0,4 s).
      await page.evaluate(([px, py, t, d]) => {
        const el = document.elementFromPoint(px!, py!)!;
        const o = { pointerId: 43, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, button: 0 };
        const down = new PointerEvent('pointerdown', { ...o, clientX: px, clientY: py });
        const up = new PointerEvent('pointerup', { ...o, clientX: px! + d!, clientY: py });
        const t0 = performance.now();
        Object.defineProperty(down, 'timeStamp', { value: t0 });
        Object.defineProperty(up, 'timeStamp', { value: t0 + t! });
        el.dispatchEvent(down);
        el.dispatchEvent(up);
      }, [x, y, ms, dx] as const);
      if (mo) {
        await opened(page);
        await close(page);
      } else {
        await staysClosed(page, `${ms} ms, ${dx} px: không mở`);
      }
      await shot(page, `lang-2-2-4-${ms}ms-${dx}px`);
    }
    await ctx.close();
  });

  test('TC-103L-2-3-1: đứng sát 4 cạnh bệ (cả 12 ô): nút «Dùng» sáng, bấm mở Hành trình đúng vùng', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5' });
    await target(page, 'crystal_mine');
    for (const [tx, ty] of BESIDE) {
      await goto(page, tx, ty);
      const near = await page.evaluate(() => !!window.__mca!.maze()!.world.nearbyInteractable());
      if (near) continue; // NPC trong tầm được trước (PD-1153)
      await slow(page.getByTestId('touch-e'), `${tx},${ty}`).toHaveClass(/ready/);
      await page.getByTestId('touch-e').tap();
      await opened(page);
      expect(await selected(page), `${tx},${ty}`).toBe('crystal_mine');
      await close(page);
    }
    await ctx.close();
  });

  test('TC-103L-2-3-2: bàn phím: E mở từ cạnh dưới và cạnh trái; mũi tên / Enter chọn vùng; Esc đóng; phím đi không kẹt', async ({ browser }) => {
    const { ctx, page } = await start(browser, { touch: false, vp: { width: 1280, height: 720 }, bait: 'B5' });
    for (const [tx, ty, key, axis] of [[13, 10, 's', 'y'], [11, 8, 'a', 'x']] as const) {
      await goto(page, tx, ty);
      await page.keyboard.press('e');
      await opened(page);
      const before = await selected(page);
      for (let i = 0; i < 20; i++) {
        const id = await page.evaluate(() => (document.activeElement as HTMLElement)?.dataset['testid'] ?? '');
        if (id.startsWith('journey-region-') && !id.endsWith(before)) break;
        await page.keyboard.press('Tab');
      }
      await page.keyboard.press('Enter');
      await slow.poll(() => selected(page)).not.toBe(before);
      await page.keyboard.press('Escape');
      await closed(page);
      const at = await page.evaluate((a) => (window.__mca!.maze()!.world.hero.pos as any)[a] as number, axis);
      await page.keyboard.down(key);
      await page.waitForFunction(([a, v, k]) => { const now = (window.__mca!.maze()!.world.hero.pos as any)[a as string]; return k === 's' ? now > (v as number) + 16 : now < (v as number) - 16; }, [axis, at, key] as const, { timeout: 30_000 });
      await page.keyboard.up(key);
    }
    await ctx.close();
  });

  test('TC-103L-2-4-1: tay cầm: nút «Dùng» ở bệ mở, chọn vùng, đóng như khi vào từ cổng Rừng; vùng khoá không chọn được', async ({ browser }) => {
    for (const bait of ['B5', 'B0'] as const) {
      const { ctx, page } = await start(browser, { pad: true, bait, vp: BIG });
      await plugPad(page);
      for (const [tx, ty] of [[13, 10], [13, 2]] as const) {
        await goto(page, tx, ty);
        await press(page, PAD.r1);
        await opened(page);
        for (const r of REGIONS) {
          const node = page.getByTestId(`journey-region-${r}`);
          await node.focus();
          // A trên vùng ĐANG chọn là «vào chơi», nên chỉ bấm vùng chưa chọn.
          if ((await node.getAttribute('data-state')) !== 'cur') await press(page, PAD.a);
          if (bait === 'B0' && r !== 'forest') await expect(node).toHaveAttribute('data-state', 'locked');
          else await slow(node).toHaveAttribute('data-state', 'cur');
        }
        await press(page, PAD.b);
        await closed(page);
        await staysClosed(page, `${bait} ${tx},${ty}: nút đóng không mở lại`);
      }
      await ctx.close();
    }
  });

  /** Giữ ngón trên biểu tượng rồi kéo; bé phải đi theo hướng kéo, không mở màn. */
  async function drags(page: Page, tag: string) {
    for (const [dx, dy] of [[60, 0], [-60, 0], [0, 60], [0, -60]] as const) {
      await goto(page, 13, 11); // ô sinh: biểu tượng nằm dưới hàng nút
      // Cần ảo chỉ nhận ở nửa màn phía tay còn lại: đặt ngón lên nửa biểu tượng thuộc phía đó.
      const lefty = await page.evaluate(() => !!window.__mca!.app.store.get().settings.touchLefty);
      // Khung nhìn có vùng chết nên bệ có thể lệch lên dưới hàng nút: lấy điểm đầu tiên trên bệ thật sự thuộc vùng cần ảo.
      const cands = await toPage(page, [0, 40, 70, -40].map((dy) => [13 * T + 32 + (lefty ? 30 : -30), 8 * T + 32 + dy] as [number, number]));
      const k = await page.evaluate((list) => list.findIndex(([x, y]) => document.elementFromPoint(x!, y!)?.classList.contains('tj-zone')), cands);
      expect(k, `${tag}: có điểm trên bệ thuộc vùng cần ảo`).toBeGreaterThanOrEqual(0);
      const c = cands[k]!;
      // TC: «đặt ngón trên biểu tượng» — kiểm điểm đã chọn nằm trong khung biểu tượng.
      const em = await emblem(page);
      expect.soft(c[0] >= em.x && c[0] <= em.x + em.w && c[1] >= em.y && c[1] <= em.y + em.h, `${tag}: ngón đặt trên biểu tượng (${Math.round(c[0])},${Math.round(c[1])} trong ${JSON.stringify(em)})`).toBe(true);
      const at = await page.evaluate(() => ({ ...window.__mca!.maze()!.world.hero.pos }));
      await page.evaluate(([x, y, ex, ey]) => {
        const el = document.elementFromPoint(x!, y!)!;
        (window as any).__drag = el;
        const o = { pointerId: 51, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true };
        el.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: x, clientY: y }));
        el.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: x! + ex!, clientY: y! + ey! }));
      }, [c![0], c![1], dx, dy] as const);
      // Ca: giữ 2 s (giờ đồng hồ). Chờ đủ 2 s VÀ bé đã đi theo hướng kéo; không đòi 2 s thời gian game (máy giật thì game trôi chậm hơn nhiều).
      const w0 = Date.now();
      await page.waitForTimeout(2000);
      await page.waitForFunction(([x, y, sx, sy]) => { const h = window.__mca!.maze()!.world.hero.pos; return (h.x - x!) * sx! + (h.y - y!) * sy! > 20; }, [at.x, at.y, Math.sign(dx), Math.sign(dy)] as const, { timeout: 120_000 });
      console.log(`kéo ${tag} ${dx},${dy}: giữ ${Math.round((Date.now() - w0) / 1000)} s máy`);
      const now = await page.evaluate(() => ({ ...window.__mca!.maze()!.world.hero.pos }));
      expect((now.x - at.x) * Math.sign(dx) + (now.y - at.y) * Math.sign(dy), `${tag} kéo ${dx},${dy}: bé đi theo`).toBeGreaterThan(20);
      expect(await screen(page), `${tag}: đang kéo`).toBe('playing');
      await page.evaluate(([x, y]) => (window as any).__drag.dispatchEvent(new PointerEvent('pointerup', { pointerId: 51, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: x, clientY: y })), [c![0] + dx, c![1] + dy] as const);
      await staysClosed(page, `${tag}: thả sau khi kéo`);
    }
  }
  test('TC-103L-2-5-1: kéo cần ảo bắt đầu trên biểu tượng (4 hướng, 2 s): bé đi, không mở màn', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5' });
    await drags(page, 'tay phải');
    await ctx.close();
  });
  test('TC-103L-2-5-2: tay trái, cỡ nút S/M/L: kéo thì đi, chạm ngắn thì mở', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5' });
    for (const size of ['S', 'M', 'L']) {
      await page.evaluate((s) => (window.__mca!.app as any).updateSettings({ touchLefty: true, touchSize: s }), size);
      await inVillage(page);
      await drags(page, `tay trái ${size}`);
      await goto(page, 13, 11);
      await tapPlaza(page);
      await opened(page);
      await close(page);
    }
    await ctx.close();
  });
  test('TC-103L-2-5-3: nút «Dùng» / nút HUD nằm đè biểu tượng (hai bên tay): chạm vùng chồng chỉ nút HUD chạy', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5' });
    for (const lefty of [false, true]) {
      await page.evaluate((l) => (window.__mca!.app as any).updateSettings({ touchLefty: l }), lefty);
      await inVillage(page);
      for (const id of ['touch-e', 'touch-bag']) {
        await goto(page, 13, 12);
        // Đẩy khung nhìn cho tâm nút trùng tâm biểu tượng.
        const b = (await domRects(page, [id]))[0]!;
        const covered = await page.evaluate(([x, y]) => {
          const m = window.__mca!.maze() as any;
          const cam = m.cameras.main;
          const r = m.game.canvas.getBoundingClientRect();
          const k = (r.width * cam.zoom) / cam.width;
          cam.stopFollow();
          cam.removeBounds();
          cam.scrollX += 13 * 64 + 32 - (cam.worldView.x + (x! - r.left) / k);
          cam.scrollY += 8 * 64 + 32 - (cam.worldView.y + (y! - r.top) / k);
          return true;
        }, [b.x + b.w / 2, b.y + b.h / 2] as const);
        expect(covered).toBe(true);
        await frames(page, 4);
        const [c] = await toPage(page, [[13 * T + 32, 8 * T + 32]]);
        expect(overlap({ x: c![0] - 2, y: c![1] - 2, w: 4, h: 4 }, b), `${id}: đã đè biểu tượng`).toBe(true);
        await touchAt(page, c![0], c![1]);
        if (id === 'touch-bag') {
          await slow.poll(() => screen(page)).toBe('bag');
          await expect(page.getByTestId('journeys')).toHaveCount(0);
          await page.getByTestId('base-close').click();
          await slow.poll(() => screen(page)).toBe('playing');
        } else await staysClosed(page, 'nút Dùng (xa bệ) không kéo theo màn Hành trình');
        await page.evaluate(() => { const m = window.__mca!.maze() as any; m.cameras.main.startFollow(m.heroView.sprite, false, 0.14, 0.14, 0, m.camY); });
        await settle(page);
      }
    }
    await ctx.close();
  });

  test('TC-103L-2-6-1: bé mới: chạm 4 vùng khoá, Enter và A trên vùng khoá: vẫn khoá, báo «Hạ 👑 … để mở», dữ liệu không đổi', async ({ browser }) => {
    const { ctx, page } = await start(browser, { pad: true, vp: BIG });
    const regions = () => page.evaluate(() => [...window.__mca!.app.character!.unlockedRegions]);
    const before = await regions();
    await tapPlaza(page);
    await opened(page);
    await plugPad(page);
    for (const r of REGIONS.slice(1)) {
      const node = page.getByTestId(`journey-region-${r}`);
      for (const how of ['chạm', 'Enter', 'A']) {
        if (how === 'chạm') await node.tap();
        else { await node.focus(); if (how === 'Enter') await page.keyboard.press('Enter'); else await press(page, PAD.a); }
        await slow(page.getByText(/Hạ 👑.*để mở/).first(), `${r} ${how}`).toBeVisible();
        await expect(node).toHaveAttribute('data-state', 'locked');
      }
    }
    expect(await selected(page)).toBe('forest');
    expect(await screen(page)).toBe('journeys');
    expect(await regions()).toEqual(before);
    await ctx.close();
  });
  test('TC-103L-2-6-2: bé B3: Đầm, Thành, Lâu Đài khoá; Rừng và Mỏ vào được', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B3' });
    await tapPlaza(page);
    await opened(page);
    for (const r of REGIONS.slice(2)) {
      await page.getByTestId(`journey-region-${r}`).tap();
      await expect(page.getByTestId(`journey-region-${r}`)).toHaveAttribute('data-state', 'locked');
    }
    for (const r of ['crystal_mine', 'forest'] as const) {
      await page.getByTestId(`journey-region-${r}`).tap();
      await slow(page.getByTestId(`journey-region-${r}`)).toHaveAttribute('data-state', 'cur');
    }
    await ctx.close();
  });

  test('TC-103L-2-7-1: cùng vùng chọn thì màn mở từ cổng Rừng, cổng Mỏ và từ biểu tượng giống nhau', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B3', vp: BIG });
    const dom = async () => {
      await opened(page);
      await frames(page, 6);
      // Thứ tự thuộc tính và khung hình động không phải nội dung: xếp thuộc tính, bỏ id / style / data-frame.
      const html = await page.getByTestId('journeys').evaluate((root) => {
        const walk = (n: Node): string => n instanceof Element
          ? `<${n.tagName} ${[...n.attributes].filter((a) => !['id', 'style', 'data-frame'].includes(a.name)).map((a) => `${a.name}=${a.name === 'class' ? a.value.split(/\s+/).sort().join(' ') : a.value}`).sort().join('|')}>${[...n.childNodes].map(walk).join('')}</>`
          : (n.textContent ?? '');
        return walk(root).replace(/\d+:\d\d|\d+s\b/g, '');
      });
      await close(page);
      return html;
    };
    for (const [goal, gate] of [['forest', [13, 2]], ['crystal_mine', [24, 8]]] as const) {
      await target(page, goal);
      await goto(page, gate[0], gate[1]);
      await page.getByTestId('touch-e').tap();
      const viaGate = await dom();
      await goto(page, 13, 11);
      await tapPlaza(page);
      expect(await dom(), goal).toBe(viaGate);
    }
    await ctx.close();
  });
  test('TC-103L-2-7-2: mở từ biểu tượng ở 3 chỗ, đóng bằng ✖ / Esc / tay cầm, mở lại 10 lần: đứng đúng chỗ, không chồng màn', async ({ browser }) => {
    const { ctx, page } = await start(browser, { pad: true, vp: BIG, bait: 'B5' });
    await plugPad(page);
    const pos = () => page.evaluate(() => ({ x: window.__mca!.maze()!.world.hero.pos.x, y: window.__mca!.maze()!.world.hero.pos.y }));
    const ways = [() => page.getByTestId('journeys-close').click(), () => page.keyboard.press('Escape'), () => press(page, PAD.b)];
    for (const [i, at] of ([[13, 11], [10, 9], [16, 6]] as const).entries()) {
      await goto(page, at[0], at[1]);
      const from = await pos();
      await tapPlaza(page);
      await opened(page);
      await ways[i]!();
      await closed(page);
      expect(await pos(), 'về đúng chỗ').toEqual(from);
    }
    for (let i = 0; i < 10; i++) {
      await tapPlaza(page);
      await opened(page);
      await expect(page.getByTestId('journeys')).toHaveCount(1);
      await close(page);
    }
    const t = await page.evaluate(() => window.__mca!.maze()!.world.time);
    await page.waitForFunction((from) => window.__mca!.maze()!.world.time > from + 500, t, { timeout: 60_000 });
    await ctx.close();
  });

  test('TC-103L-2-9-1: 5 cổng, «Dùng» chạm / E / tay cầm: mở đúng vùng của cổng, không bị mục tiêu ghi đè', async ({ browser }) => {
    const { ctx, page } = await start(browser, { pad: true, vp: BIG, bait: 'B5' });
    await target(page, 'crystal_mine');
    const ways = [() => page.getByTestId('touch-e').tap(), () => page.keyboard.press('e'), async () => { await plugPad(page); await press(page, PAD.r1); await page.evaluate(() => ((window as any).__pad.connected = false)); }];
    for (const r of REGIONS) {
      const [gx, gy] = GATE[r];
      await goto(page, gx === 25 ? 24 : gx === 1 ? 2 : gx, gy === 17 ? 16 : gy === 1 ? 2 : gy);
      for (const [i, use] of ways.entries()) {
        await slow(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'touch');
        await use();
        await opened(page);
        expect(await selected(page), `${r} cách ${i + 1}`).toBe(r);
        await close(page);
      }
    }
    await ctx.close();
  });
  test('TC-103L-2-9-2: B0 và B3: «Dùng» ở cổng khoá → lời báo cổng còn khoá, không mở màn', async ({ browser }) => {
    for (const bait of ['B0', 'B3'] as const) {
      const { ctx, page } = await start(browser, { bait });
      for (const r of REGIONS.slice(bait === 'B0' ? 1 : 2)) {
        const [gx, gy] = GATE[r];
        await goto(page, gx === 25 ? 24 : gx === 1 ? 2 : gx, gy === 17 ? 16 : gy);
        await page.getByTestId('touch-e').tap();
        const name = await page.evaluate((id) => (window.__mca!.app as any).content.regionById.get(id).name as string, r);
        await slow(page.getByText(`Cổng ${name} còn khóa — thanh tẩy boss vùng trước để mở.`).first()).toBeVisible();
        await staysClosed(page, `${bait} ${r}`);
      }
      await ctx.close();
    }
  });

  test('TC-103L-3-3-1: mục tiêu Rừng → Mỏ rồi về Làng: lối nổi chuyển sang Mỏ', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5' });
    await slow.poll(() => hot(page)).toBe('forest');
    await page.evaluate(async () => { const app = window.__mca!.app as any; await app.play(app.store.get().charId, 'gen:forest:l331'); });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:l331', null, { timeout: 120_000 });
    await page.evaluate(async () => {
      const app = window.__mca!.app as any;
      await app.runCheat(`xong ${app.content.story.quests.filter((q: any) => q.kind === 'main' && q.region === 'forest').map((q: any) => q.id).join(' ')}`);
      await app.endMaze();
      await app.enterVillage(app.store.get().charId);
    });
    await inVillage(page);
    await slow.poll(() => hot(page)).toBe('crystal_mine');
    await shot(page, 'lang-3-3-1');
    await ctx.close();
  });
  test('TC-103L-3-3-2: đổi mục tiêu khi đang ở Làng (đóng hội thoại) → lối nổi và vùng chọn sẵn đổi trong ≤ 1 s game', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5' });
    await slow.poll(() => hot(page)).toBe('forest');
    // Mở một màn che Làng (Balo), đổi mục tiêu trong lúc đó rồi đóng: không rời Làng, không vào lại.
    await page.getByTestId('touch-bag').tap();
    await slow.poll(() => screen(page)).toBe('bag');
    await page.evaluate(async () => {
      const app = window.__mca!.app as any;
      await app.runCheat(`xong ${app.content.story.quests.filter((q: any) => q.kind === 'main' && q.region === 'forest').map((q: any) => q.id).join(' ')}`);
    });
    await page.getByTestId('base-close').click();
    await slow.poll(() => screen(page)).toBe('playing');
    const t = await page.evaluate(() => window.__mca!.maze()!.world.time);
    await page.waitForFunction(() => (window.__mca!.maze() as any).levelView.village.gate === 'crystal_mine', null, { timeout: 60_000 });
    expect((await page.evaluate(() => window.__mca!.maze()!.world.time)) - t).toBeLessThanOrEqual(1000);
    await tapPlaza(page);
    await opened(page);
    expect(await selected(page)).toBe('crystal_mine');
    await page.getByTestId('journeys-close').click();
    await slow.poll(() => screen(page)).toBe('playing');
    // Một lượt ra mê cung rồi quay lại Làng.
    await page.evaluate(async () => { const app = window.__mca!.app as any; await app.play(app.store.get().charId, 'gen:forest:l332'); });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:l332', null, { timeout: 120_000 });
    await page.evaluate(async () => {
      const app = window.__mca!.app as any;
      await app.runCheat(`xong ${app.content.story.quests.filter((q: any) => q.kind === 'main' && q.region === 'crystal_mine').map((q: any) => q.id).join(' ')}`);
      await app.endMaze();
      await app.enterVillage(app.store.get().charId);
    });
    await inVillage(page);
    await slow.poll(() => hot(page)).toBe('mist_swamp');
    await tapPlaza(page);
    await opened(page);
    expect(await selected(page)).toBe('mist_swamp');
    await ctx.close();
  });
  test('TC-103L-3-3-3: đổi bé trên cùng máy (bé A mục tiêu Đầm, bé B mới): lối và khoá theo bé B', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5', name: 'Bơ' });
    await target(page, 'mist_swamp');
    await page.evaluate(async () => {
      const app = window.__mca!.app as any;
      const b = await app.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'female' });
      await app.endMaze();
      await app.enterVillage(b.id);
    });
    await inVillage(page);
    await slow.poll(() => hot(page)).toBe('forest');
    await slow.poll(() => lockedGates(page)).toEqual([...REGIONS.slice(1)].sort());
    await ctx.close();
  });

  test('TC-103L-3-5-1: bé mới (Gốc, và Neon = ca 3-5-2): lối Rừng nổi, mũi tên chạy; 4 lối mờ; đúng 4 cổng có 🔒', async ({ browser }) => {
    for (const skin of ['goc', 'neon'] as const) {
      const { ctx, page } = await start(browser, { skin });
      await slow.poll(() => hot(page)).toBe('forest');
      await slow.poll(() => lockedGates(page)).toEqual([...REGIONS.slice(1)].sort());
      const v = () => page.evaluate(() => { const x = (window.__mca!.maze() as any).levelView.village; return { hot: x.hotArrows as number, shown: x.arrows.filter((a: any) => a.visible).length as number, at: x.arrows[0] ? `${Math.round(x.arrows[0].x)},${Math.round(x.arrows[0].y)}` : '' }; });
      const a = await v();
      expect(a.hot, 'có mũi tên lối đích').toBeGreaterThan(0);
      expect(a.shown, '4 lối kia không mũi tên').toBe(a.hot);
      await slow.poll(async () => (await v()).at, 'mũi tên chạy').not.toBe(a.at);
      await shot(page, `lang-3-5-1-${skin}`);
      await ctx.close();
    }
  });

  test('TC-103L-3-6-1: B0 mở thêm Mỏ → vào lại: lối Mỏ hết mờ, mất 🔒, cổng mở và «Dùng» được; 3 cổng còn khoá', async ({ browser }) => {
    const { ctx, page } = await start(browser);
    await page.evaluate(async () => {
      const app = window.__mca!.app as any;
      await app.endMaze();
      await app.enterVillage(app.store.get().charId);
      app.character.unlockedRegions = ['village', 'forest', 'crystal_mine'];
    });
    await inVillage(page);
    await slow.poll(() => lockedGates(page)).toEqual([...REGIONS.slice(2)].sort());
    await slow.poll(() => gateFrames(page)).toMatchObject({ forest: 'exit_open', crystal_mine: 'exit_open', mist_swamp: 'exit_closed', gear_citadel: 'exit_closed', sun_moon_castle: 'exit_closed' });
    expect(await page.evaluate(() => { const v = (window.__mca!.maze() as any).levelView.village; return v.heads.get('crystal_mine').isTinted as boolean; }), 'huy hiệu lối Mỏ không còn xám').toBe(false);
    await goto(page, 24, 8);
    await page.getByTestId('touch-e').tap();
    await opened(page);
    expect(await selected(page)).toBe('crystal_mine');
    await ctx.close();
  });

  test('TC-103L-3-6-4: B5 và B3, 3 kiểu: cổng mở vẽ hình mở, thân so sàn ≥ 3:1; cổng khoá có ổ khoá ≥ 3:1', async ({ browser }) => {
    for (const skin of SKINS) for (const bait of ['B5', 'B3'] as const) {
      const { ctx, page } = await start(browser, { bait, skin, vp: BIG });
      for (const r of REGIONS) {
        const open = UNLOCKED[bait].includes(r);
        const [gx, gy] = GATE[r];
        await goto(page, gx === 25 ? 23 : gx === 1 ? 3 : gx, gy === 17 ? 15 : gy === 1 ? 3 : gy);
        await slow.poll(async () => (await gateFrames(page))[r]).toBe(open ? 'exit_open' : 'exit_closed');
        const box = await worldBox(page, open ? `v.gates.get('${r}')` : `v.village.gateLocks.get('${r}')`);
        const inside: [number, number][] = [];
        for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) inside.push([box.x + (box.w * i) / 12, box.y + (box.h * j) / 12]);
        const around = await toPage(page, [[gx * T - 6, gy * T + 20], [gx * T + T + 6, gy * T + 20], [gx * T - 6, gy * T + 44], [gx * T + T + 6, gy * T + 44]]);
        const px = await pixels(page, [...inside, ...around]);
        const floor = median(px.slice(inside.length).map(lum));
        // Thân (hoặc ổ khoá): phân vị 80 độ sáng trong hộp hình, cùng cách đo «phần sáng» của spec.
        const body = brightness(px.slice(0, inside.length));
        expect.soft(ratio(body, floor), `${SKIN_NAME[skin]} ${bait} ${r} ${open ? 'cổng mở' : 'ổ khoá'}`).toBeGreaterThanOrEqual(3);
        await shot(page, `lang-3-6-4-${skin}-${bait}-${r}`);
      }
      await ctx.close();
    }
  });

  for (const [tc, vp] of [['4-1-1', SMALL], ['4-1-2', BIG]] as const)
    test(`TC-103L-${tc}: ${vp.width}×${vp.height} + vùng an toàn, hai tay: đi 5 cổng và 4 mép, vùng chạm biểu tượng ≥ 44 px, không cuộn, không lấn --sa`, async ({ browser }) => {
      for (const sa of ['0,44,21,44', '0,0,21,59']) {
        const [t, r, b, l] = sa.split(',').map(Number) as [number, number, number, number];
        const { ctx, page } = await start(browser, { vp, bait: 'B5', query: `&sa=${sa}` });
        const inside = (x: R) => x.x >= l - 0.5 && x.y >= t - 0.5 && x.x + x.w <= vp.width - r + 0.5 && x.y + x.h <= vp.height - b + 0.5;
        for (const lefty of [false, true]) {
          await page.evaluate((v) => (window.__mca!.app as any).updateSettings({ touchLefty: v }), lefty);
          await inVillage(page);
          const tag = `sa=${sa} ${lefty ? 'trái' : 'phải'}`;
          await goto(page, 13, 11);
          const e = await emblem(page);
          expect(Math.min(e.w, e.h), tag).toBeGreaterThanOrEqual(44);
          expect(inside(e), `${tag}: biểu tượng ${JSON.stringify(e)}`).toBe(true);
          await tapPlaza(page);
          await opened(page);
          const rects = await page.getByTestId('journeys').locator('button').evaluateAll((els) => els.map((x) => x.getBoundingClientRect()).filter((q) => q.width).map((q) => ({ x: q.x, y: q.y, w: q.width, h: q.height })));
          for (const q of rects) expect.soft(inside(q), `${tag}: nút màn Hành trình ${JSON.stringify(q)}`).toBe(true);
          await close(page);
          for (const at of [[13, 2], [24, 8], [20, 16], [6, 16], [2, 8], [1, 1], [25, 1], [25, 17], [1, 17]] as const) {
            await goto(page, at[0], at[1]);
            expect.soft(await page.evaluate(() => document.documentElement.scrollHeight <= document.documentElement.clientHeight), `${tag} ${at}: không cuộn`).toBe(true);
          }
        }
        await ctx.close();
      }
    });

  for (const [tc, skin] of [['4-2-1', 'goc'], ['4-2-2', 'neon']] as const)
    test(`TC-103L-${tc}: ${SKIN_NAME[skin]} 667 và 932 — sát NPC, 5 cổng, 4 cạnh bệ: biểu tượng, 🔒 không đè nhãn, HUD, nút; nhãn gần không ẩn`, async ({ browser }) => {
      for (const vp of [SMALL, BIG]) {
        const { ctx, page } = await start(browser, { vp, skin });
        const spots = await page.evaluate(() => window.__mca!.maze()!.world.npcs.filter((n: any) => n.kind === 'npc').map((n: any) => [n.tx, n.ty + 1] as [number, number]));
        for (const [tx, ty] of [...spots, [13, 2], [24, 8], [20, 16], [6, 16], [2, 8], [13, 6], [13, 10], [11, 8], [15, 8]] as [number, number][]) {
          await goto(page, tx, Math.min(17, ty));
          await frames(page, 20); // nhãn được đặt lại mỗi 0,2 s game
          const got = await page.evaluate(() => {
            const m = window.__mca!.maze() as any;
            const cam = m.cameras.main;
            const r = m.game.canvas.getBoundingClientRect();
            const k = (r.width * cam.zoom) / cam.width;
            const box = (o: any) => { const b = o.getBounds(); return { x: r.left + (b.x - cam.worldView.x) * k, y: r.top + (b.y - cam.worldView.y) * k, w: b.width * k, h: b.height * k }; };
            const v = m.levelView.village;
            const hit = (a: any, b: any) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
            const things = [['biểu tượng', box(v.emblem)], ...[...v.gateLocks, ...v.headLocks].filter(([, i]: any) => i.visible).map(([id, i]: any) => [`🔒 ${id}`, box(i)])] as [string, any][];
            const ui = [...(window.__mca!.hud() as any).panelRects().map((q: any) => [q.id, q.r]), ...[...document.querySelectorAll<HTMLElement>('.tb[data-testid^="touch-"]')].map((e) => { const b = e.getBoundingClientRect(); return [e.dataset['testid'], { x: b.x, y: b.y, w: b.width, h: b.height }]; }).filter(([, b]: any) => b.w)] as [string, any][];
            const names = v.labels.filter((l: any) => l.text.visible).map((l: any) => [l.text.text, box(l.text)]) as [string, any][];
            const onScreen = (b: any) => b.x < innerWidth && b.y < innerHeight && b.x + b.w > 0 && b.y + b.h > 0;
            const bad = things.filter(([, a]) => onScreen(a)).flatMap(([n, a]) => [...names, ...ui].filter(([, b]) => hit(a, b)).map(([o]) => `${n} × ${o}`));
            const h = m.world.hero.pos;
            const hidden = v.labels.filter((l: any) => !l.text.visible && Math.hypot(h.x - l.x, h.y - l.footY) <= 1.6 * 64).map((l: any) => l.text.text as string);
            return { bad, hidden };
          });
          expect.soft(got.bad, `${vp.width} tại ${tx},${ty}`).toEqual([]);
          expect.soft(got.hidden, `${vp.width} tại ${tx},${ty}: nhãn gần bị ẩn`).toEqual([]);
        }
        await ctx.close();
      }
    });

  /** Hai ảnh cách 1 s (luật của ca) của biểu tượng và các mũi tên. */
  const still = (page: Page) => page.evaluate(() => { const v = (window.__mca!.maze() as any).levelView.village; return [v.emblem, v.glow, ...v.arrows.filter((a: any) => a.visible)].map((o: any) => [o.x, o.y, o.rotation, o.displayWidth, o.alpha].map((n: number) => Math.round(n * 100)).join()); });
  async function twoShots(page: Page) {
    const box = await emblem(page);
    const clip = { x: box.x, y: box.y, width: box.w, height: box.h };
    const [a, s] = [await still(page), await page.screenshot({ clip })];
    await page.waitForTimeout(1000);
    return { same: JSON.stringify(a) === JSON.stringify(await still(page)), pixels: s.equals(await page.screenshot({ clip })) };
  }
  test('TC-103L-4-3-1: công tắc giảm chuyển động bật (B5, B0): mũi tên 5 lối và biểu tượng đứng yên, 0 điểm ảnh đổi', async ({ browser }) => {
    for (const bait of ['B5', 'B0'] as const) {
      const { ctx, page } = await start(browser, { bait });
      await page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: true }));
      await slow.poll(() => hot(page)).toBe('forest');
      await frames(page, 20);
      expect(await twoShots(page), bait).toEqual({ same: true, pixels: true });
      await ctx.close();
    }
  });
  test('TC-103L-4-3-2: máy bật giảm chuyển động: chưa chỉnh công tắc thì đứng yên; tự tắt công tắc thì mũi tên đích chạy', async ({ browser }) => {
    const { ctx, page } = await start(browser, { reducedMotion: true, bait: 'B5' });
    await slow.poll(() => hot(page)).toBe('forest');
    await frames(page, 20);
    expect(await twoShots(page), 'theo máy').toEqual({ same: true, pixels: true });
    await page.evaluate(() => window.__mca!.app.updateSettings({ reduceMotion: false }));
    const a = await still(page);
    await slow.poll(async () => JSON.stringify(await still(page)) !== JSON.stringify(a), 'theo công tắc').toBe(true);
    await ctx.close();
  });

  test('TC-103L-4-4-3: đâm 4 cạnh bệ và 4 bồn góc bị chặn đúng chỗ; đi trọn 5 lối tới cổng không vướng', async ({ browser }) => {
    const { ctx, page } = await start(browser, { bait: 'B5', touch: false, vp: { width: 1280, height: 720 } });
    const push = async (from: [number, number], key: string, wall: [number, number]) => {
      await goto(page, ...from);
      await page.keyboard.down(key);
      const t = await page.evaluate(() => window.__mca!.maze()!.world.time);
      await page.waitForFunction((x) => window.__mca!.maze()!.world.time > x + 1500, t, { timeout: 60_000 });
      await page.keyboard.up(key);
      const cell = await page.evaluate(() => { const h = window.__mca!.maze()!.world.hero.pos; return [Math.floor(h.x / 64), Math.floor(h.y / 64)]; });
      expect(cell, `không vào ô đặc ${wall}`).not.toEqual(wall);
    };
    await push([13, 6], 's', [13, 7]);
    await push([13, 10], 'w', [13, 9]);
    await push([11, 8], 'd', [12, 8]);
    await push([15, 8], 'a', [14, 8]);
    for (const [x, y] of [[5, 4], [21, 4], [5, 13], [21, 13]] as const) await push([x - 1, y], 'd', [x, y]);
    for (const r of REGIONS) {
      const path = LANES[r];
      await goto(page, ...path[0]!);
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1]!, path[i]!];
        const key = b[0] > a[0] ? 'd' : b[0] < a[0] ? 'a' : b[1] > a[1] ? 's' : 'w';
        await page.keyboard.down(key);
        await page.waitForFunction(([tx, ty, k]) => {
          const h = window.__mca!.maze()!.world.hero.pos;
          const [x, y] = [(tx as number) * 64 + 32, (ty as number) * 64 + 32];
          return k === 'd' ? h.x >= x : k === 'a' ? h.x <= x : k === 's' ? h.y >= y : h.y <= y;
        }, [b[0], b[1], key] as const, { timeout: 60_000, polling: 'raf' });
        await page.keyboard.up(key);
        await goto(page, ...b);
      }
    }
    await ctx.close();
  });
});

// ========== nhiều máy ==========
const openAll = async (page: Page) => page.evaluate(async () => { const app = window.__mca!.app as any; app.updateSettings({ cheats: true }); await app.runCheat('movung'); });
const guestName = ['Bơ', 'Sữa', 'Kem', 'Na', 'Bí', 'Su'];
/** `n` máy ở Làng chung: vào ván, đội trưởng thắng, bấm «Về làng». Máy 0 = chủ phòng (B5), còn lại B0. */
async function party(browser: Browser, n: number, o: { sizes?: { width: number; height: number }[]; setup?: (p: Page) => Promise<unknown> } = {}) {
  const team: P[] = [];
  const q = n > 3 ? '&party=6' : '';
  for (let i = 0; i < n; i++) team.push(await player(browser, guestName[i]!, { query: q, size: o.sizes?.[i], ...(i === 0 ? { setup: o.setup ?? openAll } : {}) }));
  const code = await create(team[0]!.page);
  roomOf.set(team[0]!.page, code);
  for (const p of team.slice(1)) hostOf.set(p.page, team[0]!.page);
  for (const p of team.slice(1)) await join(p.page, code);
  await slow(team[0]!.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false');
  await team[0]!.page.getByTestId('lobby-start').tap();
  for (const p of team) await p.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.party()!.net === 'ok' && (window.__mca.maze() as any)?.world.level.id !== 'village', undefined, { timeout: 180_000 });
  await team[0]!.page.evaluate(() => { const m = window.__mca!.maze() as any; m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca!.app.completeLevel(); });
  for (const p of team) await slow(p.page.getByTestId('victory')).toBeVisible();
  await team[0]!.page.getByTestId('victory-village').tap();
  for (const p of team) await inVillage(p.page);
  return team;
}
/** Dây mạng của một máy: `cut()` rút, `plug()` cắm lại (chép từ pull_guest101). */
async function proxy(port: number) {
  const live = new Set<Socket>();
  let down = false;
  const srv: Server = createServer((a) => {
    if (down) return void a.destroy();
    const b = connect(port, '127.0.0.1');
    for (const [x, y] of [[a, b], [b, a]] as const) {
      live.add(x);
      x.on('data', (d) => y.write(d));
      x.on('error', () => y.destroy());
      x.on('close', () => (live.delete(x), y.destroy()));
    }
  });
  await new Promise<void>((r) => srv.listen(0, '127.0.0.1', r));
  const drop = () => { for (const s of live) s.destroy(); };
  return { port: (srv.address() as { port: number }).port, cut: () => ((down = true), drop()), plug: () => void (down = false), close: () => (drop(), srv.close()) };
}
const kinds = (list: string[]) => list.flatMap((s) => [...s.matchAll(/"k":"(\w+)"/g)].map((m) => m[1]!));

test.describe('nhiều máy', () => {
  test.beforeAll(startRelay);
  test.afterEach(closeAll);
  test.afterAll(stopRelay);
  test.beforeEach(() => test.setTimeout(900_000));

  test('TC-103L-2-1-8: Làng chung 6 ghế (667 và 932): biểu tượng dưới hàng nút ở mọi ghế, lệch theo công thức, không đổi theo máy khác', async ({ browser }) => {
    const sizes = [SMALL, BIG, SMALL, BIG, SMALL, BIG];
    const team = await party(browser, 6, { sizes });
    const seen: number[] = [];
    for (const [i, p] of team.entries()) {
      const got = await p.page.evaluate(() => { const m = window.__mca!.maze() as any; return { cam: Math.round(m.cameras.main.followOffset.y), y: m.world.hero.pos.y as number }; });
      expect.soft(got.cam, `máy ${i + 1}`).toBe(Math.round(Math.max(30, got.y - (8 * T + 32) - 96)));
      const e = await emblem(p.page);
      expect.soft(e.y, `máy ${i + 1}: biểu tượng dưới hàng nút`).toBeGreaterThanOrEqual(Math.max(0, ...(await domRects(p.page, TOP)).map((r) => r.y + r.h)));
      seen.push(got.cam);
    }
    await goto(team[1]!.page, 22, 8);
    for (const [i, p] of team.entries()) if (i !== 1) expect.soft(await camY(p.page), `máy ${i + 1} không đổi theo máy 2`).toBe(seen[i]);
  });

  test('TC-103L-2-8-1: 2 bé: khách rồi chủ mở / đóng từ biểu tượng: chỉ máy bấm mở, máy kia vẫn đi, không tin mới', async ({ browser }) => {
    const [A, B] = (await party(browser, 2)) as [P, P];
    await frames(A.page, 60);
    const base = new Set(kinds([...A.sent, ...B.sent]));
    for (const [me, other] of [[B, A], [A, B]] as const) {
      const from = { a: A.sent.length, b: B.sent.length };
      await tapPlaza(me.page);
      await opened(me.page);
      expect(await screen(other.page)).toBe('playing');
      const x = await other.page.evaluate(() => window.__mca!.maze()!.world.hero.pos.x);
      await other.page.keyboard.down('d');
      await other.page.waitForFunction((v) => window.__mca!.maze()!.world.hero.pos.x > v + 16, x, { timeout: 30_000 });
      await other.page.keyboard.up('d');
      await close(me.page);
      const news = kinds([...A.sent.slice(from.a), ...B.sent.slice(from.b)]).filter((k) => !base.has(k) && !['in', 'snap'].includes(k));
      expect(news, 'không loại tin mới do mở / đóng').toEqual([]);
      await goto(other.page, 13, 11);
    }
  });

  test('TC-103L-2-8-2: 3 bé tiến độ khác nhau: hai bé mở cùng lúc, mỗi máy chọn sẵn theo bé mình như đi qua cổng Rừng; không ai văng', async ({ browser }) => {
    const team = await party(browser, 3);
    const [A, B, C] = team as [P, P, P];
    await Promise.all([tapPlaza(A.page), tapPlaza(B.page)]);
    for (const p of [A, B]) {
      await opened(p.page);
      const want = await p.page.evaluate(() => (window.__mca!.maze() as any).villageGate as string);
      expect(await selected(p.page)).toBe(want);
    }
    expect(await screen(C.page)).toBe('playing');
    await goto(C.page, 13, 12);
    for (const p of [A, B]) await close(p.page);
    await goto(B.page, 13, 2);
    await B.page.keyboard.press('e');
    await opened(B.page);
    expect(await selected(B.page)).toBe('forest');
    await close(B.page);
    for (const p of team) expect(await p.page.evaluate(() => [window.__mca!.party()?.net, window.__mca!.maze()!.world.heroes.filter((h) => !h.removed).length])).toEqual(['ok', 3]);
  });

  for (const from of ['biểu tượng', 'cổng'] as const)
    test(`TC-103L-2-8-4: khách mở từ ${from} rồi ▶ chơi một mình: Hành trình không khoá; bé rời tổ vào ván, chủ phòng ở lại`, async ({ browser }) => {
      const [A, B] = (await party(browser, 2)) as [P, P];
      if (from === 'cổng') { await goto(B.page, 13, 2); await B.page.keyboard.press('e'); } else await tapPlaza(B.page);
      await opened(B.page);
      const go = B.page.getByTestId('journeys').locator('.jn-main');
      await expect(go).not.toHaveAttribute('aria-disabled', 'true');
      await go.tap();
      for (let i = 0; i < 20 && (await B.page.getByTestId('story-dialog').isVisible()); i++) await B.page.getByTestId('story-dialog').locator('p').click();
      if (await B.page.getByTestId('journey-diff-panel').isVisible()) await B.page.locator('[data-testid^="journey-diff-"] .jn-go-sm').first().click();
      await B.page.waitForFunction(() => !window.__mca!.party() && window.__mca!.maze()?.world.level.id !== 'village', null, { timeout: 120_000 });
      await slow.poll(() => A.page.evaluate(() => window.__mca!.maze()!.world.heroes.filter((h) => !h.removed).length)).toBe(1);
      expect(await screen(A.page)).toBe('playing');
      await goto(A.page, 13, 11);
    });

  /** Bé đang ở Làng riêng: mở Hành trình (biểu tượng bệ / cổng Rừng) → «Cùng bạn» → «Ở nhà». */
  async function partyFrom(p: Page, from: 'biểu tượng' | 'cổng') {
    await p.goto(`/?res=1&nocount&lan=127.0.0.1:${process.env['RELAY_PORT']}`);
    await p.getByTestId('continue').tap(); // màn chọn bé: ▶ Chơi
    await inVillage(p);
    if (from === 'cổng') { await goto(p, 13, 2); await p.keyboard.down('e'); await p.waitForTimeout(700); await p.keyboard.up('e'); }
    else await tapPlaza(p);
    await opened(p);
    await p.getByTestId('journey-party').tap();
    await p.getByTestId('net-pick-lan').tap({ timeout: 20_000 }).catch(() => {});
    await slow(p.getByTestId('lobby-create')).toBeVisible();
  }
  for (const from of ['biểu tượng', 'cổng'] as const)
    test(`TC-103L-2-8-5a: hai bé mở từ ${from}, vào «Cùng bạn», đội trưởng chọn ván: hai máy vào cùng ván`, async ({ browser }) => {
      const A = await player(browser, 'Bơ', { setup: openAll });
      const B = await player(browser, 'Sữa', { setup: openAll });
      for (const p of [A, B]) await partyFrom(p.page, from);
      await join(B.page, await create(A.page));
      await slow(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false');
      await A.page.getByTestId('lobby-start').tap();
      for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.maze()?.world.level.id !== 'village', undefined, { timeout: 180_000 });
      expect(await A.page.evaluate(() => window.__mca!.maze()!.world.level.id)).toBe(await B.page.evaluate(() => window.__mca!.maze()!.world.level.id));
      expect([...A.errors, ...B.errors].filter((e) => !/WebSocket|ERR_/.test(e)), '0 lỗi console').toEqual([]);
    });

  test('TC-103L-2-8-5b: rút mạng khách lúc thắng, đội trưởng đi tiếp, cắm lại: khách ở làng riêng có «↩ Về đội»; mở / đóng không mất phiên; bấm thì vào giữa ván đúng ghế', async ({ browser }) => {
    const port = Number(process.env['RELAY_PORT']);
    const px = await proxy(port);
    const A = await player(browser, 'Bơ', { setup: openAll });
    const B = await player(browser, 'Sữa', { setup: openAll });
    // Khách đi qua proxy để rút được mạng (như pull_guest101).
    await B.page.goto(`/?res=1&lobby&nocount&lan=127.0.0.1:${px.port}`);
    await B.page.getByTestId('net-pick-lan').click();
    const code = await create(A.page);
    await join(B.page, code);
    await slow(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false');
    await A.page.getByTestId('lobby-start').tap();
    for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.party()!.net === 'ok' && window.__mca.maze()?.world.level.id !== 'village', undefined, { timeout: 180_000 });
    px.cut();
    await A.page.waitForFunction(() => (window.__mca!.app as any).party.session.room.members.filter((m: any) => m.away).length === 1, null, { timeout: 60_000 });
    await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
    await slow(A.page.getByTestId('victory')).toBeVisible();
    // PD-1218: đội trưởng đi tiếp khi khách còn mất mạng, cắm lại sau khi ván mới đã chạy (trong 150 s).
    await expect(A.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 60_000 });
    const gold = () => B.page.evaluate(() => (window.__mca!.app as any).character?.gold as number);
    await A.page.getByTestId('new-maze').tap();
    await A.page.waitForFunction(() => { const w = window.__mca!.maze()?.world; return !!w && w.level.id !== 'village' && w.time > 2000 && (window.__mca!.app as any).store.get().screen === 'playing'; }, null, { timeout: 90_000 });
    px.plug();
    await B.page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village', null, { timeout: 60_000 }).catch(async (e) => {
      const dump = (p: Page) => p.evaluate(() => { const app = window.__mca!.app as any; const s = app.party?.session ?? app.lobbySess; return JSON.stringify({ screen: app.store.get().screen, level: window.__mca!.maze()?.world.level.id, net: window.__mca!.party()?.net, phase: s?.room?.phase, code: s?.room?.code, members: s?.room?.members?.map((m: any) => ({ seat: m.seat, away: !!m.away })) }); });
      console.log('2-8-5b kẹt · chủ', await dump(A.page), '· khách', await dump(B.page), '· lỗi khách', JSON.stringify(B.errors.slice(-4)));
      throw e;
    });
    await inVillage(B.page);
    await expect(B.page.getByTestId('victory'), 'không kẹt ở màn thắng cũ').toHaveCount(0);
    await slow(B.page.getByTestId('return-team')).toBeVisible();
    await shot(B.page, 'lang-2-8-5b-lang-rieng');
    const won = await gold();
    const room = () => B.page.evaluate(() => { const s = (window.__mca!.app as any).openLobby ?? (window.__mca!.app as any).lobbySess ?? (window.__mca!.app as any).party?.session; return s ? `${s.room.code}/${s.room.me}` : 'mất phiên'; });
    const before = await room();
    expect(before, 'khách còn giữ phòng sau khi về làng riêng').not.toBe('mất phiên');
    /** Màn mở ra là Hành trình hoặc thẳng sảnh đang giữ: đóng lại, không bấm rời. */
    const openShut = async (open: () => Promise<unknown>, via: string) => {
      await open();
      await expect.poll(() => screen(B.page), { timeout: 60_000, message: `mở ${via}` }).not.toBe('playing');
      await shot(B.page, `lang-2-8-5b-${via}`);
      for (let i = 0; i < 3 && (await screen(B.page)) !== 'playing'; i++) { await B.page.keyboard.press('Escape'); await B.page.waitForTimeout(1500); }
      await slow.poll(() => screen(B.page)).toBe('playing');
      expect.soft(await room(), `còn phiên phòng sau khi mở / đóng ${via}`).toBe(before);
      await expect.soft(B.page.getByTestId('return-team'), `«↩ Về đội» còn sau khi mở / đóng ${via}`).toBeVisible();
    };
    await openShut(() => tapPlaza(B.page), 'bieu-tuong');
    await openShut(async () => { await goto(B.page, 13, 2); await B.page.keyboard.down('e'); await B.page.waitForTimeout(700); await B.page.keyboard.up('e'); }, 'cong');
    await B.page.getByTestId('return-team').tap();
    await B.page.waitForFunction(() => !!window.__mca?.party() && window.__mca.maze()?.world.level.id !== 'village' && (window.__mca!.app as any).store.get().screen === 'playing', null, { timeout: 120_000 });
    expect(await B.page.evaluate(() => (window.__mca!.app as any).party.mySeat)).toBe(1);
    expect(await B.page.evaluate(() => window.__mca!.maze()!.world.level.id)).toBe(await A.page.evaluate(() => window.__mca!.maze()!.world.level.id));
    expect(await gold(), 'thưởng ván thắng đúng một lần (không cộng thêm khi vào lại)').toBe(won);
    expect([...A.errors, ...B.errors].filter((e) => !/WebSocket|ERR_/.test(e)), '0 lỗi console').toEqual([]);
    px.close();
  });

  test('TC-103L-3-7-1: chủ phòng B5 mục tiêu Đầm, khách B0: mỗi máy lối / khoá theo bé mình; không tin mạng mang lối', async ({ browser }) => {
    const [A, B] = (await party(browser, 2, {
      setup: async (p) => p.evaluate(async () => {
        const app = window.__mca!.app as any;
        app.updateSettings({ cheats: true });
        await app.runCheat('movung');
        await app.runCheat(`xong ${app.content.story.quests.filter((q: any) => q.kind === 'main' && ['forest', 'crystal_mine'].includes(q.region)).map((q: any) => q.id).join(' ')}`);
      }),
    })) as [P, P];
    await slow.poll(() => hot(A.page)).toBe('mist_swamp');
    await slow.poll(() => lockedGates(A.page)).toEqual([]);
    await slow.poll(() => hot(B.page)).toBe('forest');
    await slow.poll(() => lockedGates(B.page)).toEqual([...REGIONS.slice(1)].sort());
    expect([...A.sent, ...B.sent].filter((m) => /"(lane|gate|target|unlocked|unlockedRegions|villageGate)"\s*:/.test(m))).toEqual([]);
    await shot(A.page, 'lang-3-7-1-chu');
    await shot(B.page, 'lang-3-7-1-khach');
  });
});
