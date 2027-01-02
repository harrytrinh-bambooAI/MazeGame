// TECH-103 N14 · dùng chung cho bài trình duyệt nhiệm vụ đội 1.0.3 (N14 Xe Mỏ, N15 ba vùng). Máy chủ phòng cục bộ của `lobby102`.
// Bài đưa bé tới vật bằng móc thử của máy chủ phòng rồi bấm E thật ở máy của bé đó; quái đứng yên (`partyCalm`); khi dắt xe, cửa cơ chế
// được mở sẵn trên máy chủ (luật cửa đã có bài riêng, bài này đo nhiệm vụ đội).
import { expect, type Browser, type Page } from '@playwright/test';
import { create, join, pick, player, type Opts, type P } from './lobby102';
import { Tile } from '../../src/sim/grid';

/* eslint-disable @typescript-eslint/no-explicit-any */
export const openRegions = (page: Page) => page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); })()`);

export interface MineView {
  level: string;
  seat: number;
  /** Bước → [tiến độ, đích, đã hạ một người]. */
  q: Record<string, [number, number, boolean]>;
  done: string[];
  cart: [number, number] | null;
  heroes: { removed: boolean; x: number; y: number }[];
  objs: { id: string; q: string; kind: string; tx: number; ty: number }[];
}
export const view = (p: Page) =>
  p.evaluate((): MineView => {
    const m = window.__mca!.maze() as any;
    const w = m.world;
    return {
      level: w.level.id,
      seat: m.mySeat,
      q: Object.fromEntries(w.quests.map((q: any) => [q.id, [q.progress, q.target, !!q.vals?.solo]])),
      done: [...w.questDone].sort(),
      cart: w.cart ? [Math.round(w.cart.pos.x), Math.round(w.cart.pos.y)] : null,
      heroes: w.heroes.map((h: any) => ({ removed: h.removed, x: Math.round(h.pos.x), y: Math.round(h.pos.y) })),
      objs: w.level.spawns.filter((s: any) => s.questId && s.kind !== 'enemy').map((s: any) => ({ id: s.id, q: s.questId, kind: s.kind, tx: s.tx, ty: s.ty })),
    };
  });
/** Chữ THẬT bé đang thấy trong khung mục tiêu (`aria-label` chỉ để trình đọc màn hình). */
export const goalText = (p: Page) => p.evaluate(() => ((window.__mca!.maze() as any).scene.get('Hud').objective.text as string).replace(/\s+/g, ' '));
export const objs = async (p: Page, q: string, kind = 'beacon') => (await view(p)).objs.filter((o) => o.q === q && o.kind === kind);
export const progress = async (p: Page, q: string) => (await view(p)).q[q]![0];

export async function inMatch(p: Page) {
  await p.waitForFunction(() => !!window.__mca?.party() && (window.__mca.maze() as any)?.world.level.id.includes('s=coop_'), undefined, { timeout: 180_000 });
  await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', undefined, { timeout: 60_000 });
}

/** Đội trưởng chọn nhiệm vụ đội của vùng `region`. */
export async function choose(A: Page, region: string) {
  await pick(A, 'coop');
  await A.getByTestId('lobby-place').tap();
  await A.getByTestId(`lobby-region-${region}`).tap();
  await A.getByTestId('region-ok').tap();
}

/** Đội `n` máy vào ván nhiệm vụ đội của vùng `region`. Máy 0 là đội trưởng (đã mở mọi vùng); `guest` cho các máy còn lại. */
export async function zoneTeam(browser: Browser, region: string, n: number, o: Opts = {}, guest: Opts = o) {
  const names = ['Bơ', 'Sữa', 'Kem', 'Na', 'Bí', 'Su'];
  const team: P[] = [];
  for (let i = 0; i < n; i++) team.push(await player(browser, names[i]!, { ...(i ? guest : o), query: `&coop${(i ? guest : o).query ?? ''}`, ...(i ? {} : { setup: openRegions }) }));
  const code = await create(team[0]!.page);
  for (const p of team.slice(1)) await join(p.page, code);
  await choose(team[0]!.page, region);
  await expect(team[0]!.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 30_000 });
  await team[0]!.page.getByTestId('lobby-start').tap();
  for (const p of team) await inMatch(p.page);
  await calm(team[0]!.page);
  return { team, code };
}
export const mineTeam = (browser: Browser, n: number, o: Opts = {}, guest: Opts = o) => zoneTeam(browser, 'crystal_mine', n, o, guest);

/** Quái đứng yên (gọi lại sau khi đổi chủ phòng). */
export const calm = (H: Page) => H.evaluate(() => window.__mca!.partyCalm());

/** Đặt anh hùng `seat` vào ô: ván chung dùng móc của máy chủ phòng, một mình dùng dịch chuyển. */
const move = (H: Page, seat: number, tx: number, ty: number) =>
  H.evaluate(([s, x, y]) => (window.__mca!.party() ? window.__mca!.partyMove(s!, x!, y!) : window.__mca!.teleport(x!, y!)), [seat, tx, ty] as const);

/** Máy chủ phòng `H` đưa ghế `seat` tới vật `id`; máy `P` của bé đó thấy mình ở đó rồi bấm E. */
export async function use(H: Page, P: Page, seat: number, id: string) {
  const o = (await view(H)).objs.find((x) => x.id === id)!;
  await move(H, seat, o.tx, o.ty);
  await P.waitForFunction(
    ([s, x, y]) => {
      const h = (window.__mca!.maze() as any).world.heroes[s!];
      return Math.floor(h.pos.x / 64) === x && Math.floor(h.pos.y / 64) === y;
    },
    [seat, o.tx, o.ty] as const,
    { timeout: 15_000 },
  );
  await P.keyboard.down('e');
  await P.waitForTimeout(400); // thời gian giữ phím là một phần của thao tác
  await P.keyboard.up('e');
}
/** Bấm tới khi vật đã bật ở máy chủ phòng. */
export async function turnOn(H: Page, P: Page, seat: number, id: string) {
  await expect(async () => {
    if (await H.evaluate(() => !!window.__mca!.party())) await calm(H);
    if (!(await view(H)).done.includes(id)) await use(H, P, seat, id);
    expect((await view(H)).done).toContain(id);
  }).toPass({ timeout: 60_000 });
}
/** Ghế 0 (Dẫn Đường) gạt hai ghi, ghế 1 (Canh Gác) bật hai mốc. */
export async function rolesDone(H: Page, B: Page) {
  for (const o of await objs(H, 's1')) await turnOn(H, H, 0, o.id);
  for (const o of await objs(H, 's2')) await turnOn(H, B, 1, o.id);
}

/** Cả đội đi trước xe theo đường thật tới khi đã qua `stations` ga. */
export async function escort(H: Page, stations: number) {
  await expect
    .poll(
      async () => {
        await H.evaluate(
          ([floor, n]) => {
            const m = window.__mca!.maze() as any;
            const w = m.world;
            const q = w.quests.find((x: any) => x.id === 's3');
            if (q.progress >= n!) return;
            if (window.__mca!.party()) window.__mca!.partyCalm();
            for (let y = 0; y < w.grid.h; y++) for (let x = 0; x < w.grid.w; x++) if (!w.grid.isWall(x, y) && w.grid.get(x, y) !== floor) w.grid.set(x, y, floor);
            // K-260101-405: cửa pha lê được lưu là tường; không mở thì ~5/6 bản đồ không có đường từ xe tới ga, bài đưa bé ra xa và xe đứng chờ mãi.
            for (const d of w.level.spawns) if (d.kind === 'cdoor') w.grid.set(d.tx, d.ty, floor);
            const stop = w.level.spawns.find((s: any) => s.questId === 's3' && s.kind === 'stop' && !w.questDone.has(s.id));
            const cart = w.cart.pos;
            const key = (x: number, y: number) => y * w.grid.w + x;
            const from = key(Math.floor(cart.x / 64), Math.floor(cart.y / 64));
            const prev = new Map<number, number>([[from, -1]]);
            const queue = [from];
            for (let i = 0; i < queue.length; i++) {
              const x = queue[i]! % w.grid.w;
              const y = Math.floor(queue[i]! / w.grid.w);
              for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const k = key(x + dx!, y + dy!);
                if (prev.has(k) || w.grid.isWall(x + dx!, y + dy!)) continue;
                prev.set(k, queue[i]!);
                queue.push(k);
              }
            }
            const path: [number, number][] = [];
            for (let k = key(stop.tx, stop.ty); k >= 0; k = prev.get(k) ?? -1) path.unshift([k % w.grid.w, Math.floor(k / w.grid.w)]);
            const far = (t: [number, number]) => Math.hypot((t[0] + 0.5) * 64 - cart.x, (t[1] + 0.5) * 64 - cart.y) / 64;
            const lead = path.slice(0, 7).reverse().find((t) => far(t) > 2.1 && far(t) < 8.5) ?? [stop.tx + 2, stop.ty];
            w.heroes.forEach((h: any, i: number) => {
              if (h.removed) return;
              if (window.__mca!.party()) window.__mca!.partyMove(i, lead[0]!, lead[1]!);
              else window.__mca!.teleport(lead[0]!, lead[1]!);
            });
          },
          [Tile.Floor, stations] as const,
        );
        return progress(H, 's3');
      },
      { timeout: 180_000, intervals: [300] },
    )
    .toBeGreaterThanOrEqual(stations);
}

export const purse = (p: Page, story = 'coop_mine') =>
  p.evaluate((id) => {
    const c = window.__mca!.app.character as any;
    return { gold: c.gold as number, exp: c.exp as number, level: c.level as number, done: c.flags[`story:${id}`] === true, regions: [...c.unlockedRegions] as string[] };
  }, story);
export async function rewarded(p: Page, before: Awaited<ReturnType<typeof purse>>, story = 'coop_mine') {
  await expect.poll(async () => (await purse(p, story)).done, { timeout: 60_000 }).toBe(true);
  await p.waitForTimeout(2000);
  const after = await purse(p, story);
  expect(after.gold, 'nhận vàng').toBeGreaterThan(before.gold);
  return after;
}
export async function closeDialogue(p: Page) {
  const d = p.getByTestId('story-dialog');
  for (let i = 0; i < 20 && (await d.isVisible()); i++) {
    await d.locator('p').click();
    await p.waitForTimeout(300);
  }
  await expect(d).toHaveCount(0);
}

/** Ba vùng sau: nhiệm vụ, vùng, câu nhận diện, vai theo thứ tự bước, số vật mỗi bước. */
export const ZONES = [
  { story: 'coop_swamp', region: 'mist_swamp', title: 'Cầu Gãy', roles: ['light', 'guard'], count: { s1: 3, s2: 1, s3: 1 } },
  { story: 'coop_citadel', region: 'gear_citadel', title: 'Tường Đổi Chỗ', roles: ['hold_door', 'guide'], count: { s1: 2, s2: 1, s3: 3 } },
  { story: 'coop_castle', region: 'sun_moon_castle', title: 'Gương Nhật Nguyệt', roles: ['light', 'hold_door'], count: { s1: 3, s2: 3, s3: 1, s4: 2 } },
] as const;
export type Zone = (typeof ZONES)[number];
export const zoneObjs = async (p: Page, q: string) => (await view(p)).objs.filter((o) => o.q === q);

/** Hai bé gạt hai đĩa cùng lúc (máy `pages[i]` là ghế `seats[i]`; `disc` = đĩa mỗi bé tới). */
export async function pullDiscs(H: Page, pages: [Page, Page], seats: [number, number], disc: [number, number] = [0, 1]) {
  const discs = await zoneObjs(H, 's4');
  for (const i of [0, 1] as const) await move(H, seats[i], discs[disc[i]]!.tx, discs[disc[i]]!.ty);
  await H.waitForTimeout(800);
  await Promise.all(pages.map((p) => p.keyboard.down('e')));
  await H.waitForTimeout(400);
  await Promise.all(pages.map((p) => p.keyboard.up('e')));
}

/**
 * Làm vật của MỘT bước. Bước vai: bé đúng vai (ghế 0 = vai đầu, ghế 1 = vai sau); bước khác: ghế 0.
 * `pages[seat]` = máy của bé ở ghế đó; một mình truyền `[page]`.
 */
export async function doStep(z: Zone, pages: Page[], q: string, count = 99) {
  const H = pages[0]!;
  const list = (await zoneObjs(H, q)).slice(0, count);
  if (z.story === 'coop_castle' && q === 's4' && pages.length > 1) {
    await expect(async () => {
      await pullDiscs(H, [pages[0]!, pages[1]!], [0, 1]);
      await expect.poll(() => progress(H, 's4'), { timeout: 3000 }).toBe(2);
    }).toPass({ timeout: 90_000 });
    return;
  }
  const roleAt: Record<string, number> = { [z.story === 'coop_swamp' ? 's2' : 's3']: 1 }; // bước của vai thứ hai
  const seat = pages.length > 1 ? (roleAt[q] ?? 0) : 0;
  for (const o of list) await turnOn(H, pages[seat]!, seat, o.id);
}
export async function finishZone(z: Zone, pages: Page[]) {
  for (const q of Object.keys(z.count)) await doStep(z, pages, q);
  for (const q of Object.keys(z.count)) await expect.poll(async () => (await view(pages[0]!)).q[q]![0], { timeout: 30_000 }).toBe((z.count as Record<string, number>)[q]);
}

// K-260101-354: dùng chung cho các ca màn phóng to cách chơi (AC-103M-1-6, 103N-1-6).
/** Ghi mọi câu game định đọc kèm «có tiếng» (`speak` nhận câu VÀ âm lượng giọng > 0; tắt tiếng thì `speak` vẫn chạy ở âm lượng 0). */
export const listen = (p: Page) =>
  p.evaluate(async () => {
    const w = window as any;
    if (w.__heard) return void (w.__heard.length = 0);
    const path = '/src/app/speech.ts';
    const { speech } = (await import(/* @vite-ignore */ path)) as typeof import('../../src/app/speech');
    w.__heard = [];
    const speak = speech.speak.bind(speech);
    speech.speak = (t: string) => {
      const ok = speak(t);
      w.__heard.push([t, ok && speech.volume > 0]);
      return ok;
    };
  });
export const said = (p: Page) => p.evaluate(() => (window as any).__heard as [string, boolean][]);

/** Đội trưởng: mở bảng trò rồi chạm ba hình. Trả về nội dung màn phóng to (chờ ba hình tải xong). */
export async function openZoom(A: Page) {
  await A.getByTestId('lobby-pick').tap();
  await A.getByTestId('mode-how').tap();
  const zoom = A.getByTestId('mode-zoom');
  await expect(zoom).toBeVisible();
  const imgs = zoom.locator('.mp-zoom-row img');
  await expect.poll(() => imgs.evaluateAll((l) => l.length === 3 && l.every((i) => (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
  return {
    name: (await zoom.locator('h3').textContent())!,
    text: (await A.getByTestId('mode-zoom-text').textContent())!,
    arts: await imgs.evaluateAll((l) => l.map((i) => i.getAttribute('src')!.replace(/^.*\/|\.webp$/g, ''))),
    cards: await zoom.locator('.mp-card').count(),
  };
}
export async function closeZoom(A: Page) {
  await A.getByTestId('mode-zoom-ok').tap();
  await A.getByTestId('mode-cancel').tap();
}
/** Màn phóng to và sảnh không cuộn dọc, màn phóng to nằm trọn trong khung. */
export async function zoomFits(A: Page) {
  const r = await A.evaluate(() => {
    const z = document.querySelector<HTMLElement>('[data-testid="mode-zoom"]')!;
    const b = z.getBoundingClientRect();
    return { doc: document.documentElement.scrollHeight <= innerHeight + 1, own: z.scrollHeight <= z.clientHeight + 1, top: b.top >= -1, bottom: b.bottom <= innerHeight + 1 };
  });
  expect(r).toEqual({ doc: true, own: true, top: true, bottom: true });
}
