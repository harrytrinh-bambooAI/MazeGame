// Dùng chung cho các bài hệ / phản ứng / Đố Vui 1.0.3. Mọi vòng chờ dựa vào trạng thái game, không theo giây.
import { appendFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { skipTutorials } from './helpers';

const SHOTS = process.env['SHOTS'];
const RESULTS = process.env['RESULTS'];

export function tc(id: string, ok: boolean, note: unknown = '') {
  const line = JSON.stringify({ tc: id, ok, note });
  console.log(line);
  if (RESULTS) appendFileSync(RESULTS, line + '\n');
  expect.soft(ok, `${id}: ${JSON.stringify(note)}`).toBe(true);
}
export const snap = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
/** Chạy trong trang; có sẵn `mca`, `app`, `m` (cảnh mê cung), `w` (thế giới). */
export const ev = <T = unknown>(page: Page, body: string) => page.evaluate(`(async () => { const mca = window.__mca; const app = mca.app; const m = mca.maze(); const w = m?.world; ${body} })()`) as Promise<T>;
export const until = (page: Page, expr: string, timeout = 60_000) => page.waitForFunction(`(() => { const mca = window.__mca; const app = mca?.app; const m = mca?.maze?.(); const w = m?.world; return !!(${expr}); })()`, undefined, { timeout });
/** Chờ đồng hồ mô phỏng chạy thêm `ms` (không phải giờ thật). */
export async function ticks(page: Page, ms: number) {
  const at = await ev<number>(page, 'return w.time;');
  await until(page, `w.time >= ${at + ms}`);
}

/** Bé mới, cấp cao, mở mọi vùng, vào một ván mê cung thật. `query` mang công tắc thử (?he, ?hx, ?quiz). */
export async function solo(page: Page, query: string, cls = 'mage', level = 'gen:forest:e386') {
  page.setDefaultTimeout(60_000);
  await skipTutorials(page);
  await page.goto(`/?res=1${query}`);
  await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 120_000 });
  await ev(page, `const c = await app.createCharacter({ name: 'Bo', classId: '${cls}', gender: 'female' }); await app.play(c.id, 'village'); app.updateSettings({ cheats: true, readAloud: true }); await app.runCheat('movung'); await app.runCheat('level 50');`);
  await enter(page, level);
}
export async function enter(page: Page, level: string) {
  await ev(page, `const id = app.store.get().charId; await app.endMaze(); await app.play(id, '${level}');`);
  await until(page, `w && w.level.id === '${level}' && w.time > 200`, 120_000);
  await ev(page, 'mca.god(true); for (const e of [...w.enemies]) e.alive = false; w.enemies.length = 0;');
}

/** Loại quái đầu tiên khiến chiêu hệ `el` đánh mạnh (1), yếu (-1) hoặc thường (0); 2 = quái không hệ cũng tính là thường. */
export const foeFor = (page: Page, el: string, adv: -1 | 0 | 1) =>
  ev<string | null>(page, `const all = [...app.content.enemies.values()].filter((d) => d.element && !d.boss); const hit = all.find((d) => Math.sign(w.elementMul('${el}', { def: d }) - 1) === ${adv}); return hit?.id ?? null;`);
/** Đặt một quái đứng yên ở ô bên phải (dx=1) / trái (dx=-1) bé ghế `seat`; trả uid. */
export const place = (page: Page, enemy: string, seat = 0, dx = 2, dy = 0) =>
  ev<number>(page, `const h = w.heroes[${seat}]; const tx = Math.floor(h.pos.x / 32) + ${dx}, ty = Math.floor(h.pos.y / 32) + ${dy}; const e = w.spawnEnemy('${enemy}', tx, ty); e.pos = { x: h.pos.x + ${dx} * 32, y: h.pos.y + ${dy} * 32 }; e.prev = { ...e.pos }; e.hp = e.maxHp = 1e7; w.stunEnemy(e, 1e9); return e.uid;`);
/** Quay mặt bé máy này bằng phím thật rồi nhả. */
export async function face(page: Page, key: 'a' | 'd' | 'w' | 's') {
  const want = { a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[key];
  await page.keyboard.down(key);
  await until(page, `Math.round(w.hero.facing.x) === ${want[0]} && Math.round(w.hero.facing.y) === ${want[1]}`);
  await page.keyboard.up(key);
}
/** Nút chiêu cảm ứng: hình hệ, ▲ / ▽, nhấp sáng. */
export const btn = (page: Page, testid: string) =>
  page.getByTestId(testid).evaluate((e) => ({ el: e.querySelector<HTMLElement>('.tb-el:not([hidden])')?.textContent ?? '', adv: e.querySelector<HTMLElement>('.tb-adv:not([hidden])')?.textContent ?? '', ready: e.classList.contains('react-ready'), dim: e.classList.contains('dim'), locked: e.classList.contains('locked') }));
export const SKILL_BTN = { K: 'touch-k', L: 'touch-l', SPACE: 'touch-space' } as const;
/** Hệ của ba chiêu bé máy này đang mang. */
export const myElements = (page: Page) => ev<{ key: 'K' | 'L' | 'SPACE'; el: string }[]>(page, `return ['K', 'L', 'SPACE'].flatMap((k) => (w.hero.skills[k]?.element ? [{ key: k, el: w.hero.skills[k].element }] : []));`);
/** Gọi đúng đường đánh của game với một hệ cho trước (ghế 0). */
export const hit = (page: Page, uid: number, el: string) => ev(page, `const e = w.enemies.find((x) => x.uid === ${uid}); w.hitEnemy(e, 100, w.heroes[0].pos, 0, 0, { seat: 0, element: '${el}', ignoreShield: true });`);
/** Đếm tiếng hiệu ứng và câu đọc từ lúc gọi. */
export const spySound = (page: Page) =>
  page.evaluate(async () => {
    const win = window as unknown as { __cues: { c: string; t: number }[]; __said: string[] };
    const m = window.__mca!.maze() as unknown as { sfx: { play: (c: string) => void }; world: { time: number } };
    win.__cues = [];
    win.__said = [];
    const play = m.sfx.play.bind(m.sfx);
    m.sfx.play = (c) => (win.__cues.push({ c, t: m.world.time }), play(c));
    const path = '/src/app/speech.ts';
    const { speech } = (await import(/* @vite-ignore */ path)) as { speech: { speak: (t: string) => void } };
    const speak = speech.speak.bind(speech);
    speech.speak = (t) => (win.__said.push(t), speak(t));
  });
export const cues = (page: Page) => page.evaluate(() => (window as unknown as { __cues: { c: string; t: number }[] }).__cues);
export const said = (page: Page) => page.evaluate(() => (window as unknown as { __said: string[] }).__said);
