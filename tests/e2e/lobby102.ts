// Dùng chung cho các bài sảnh chọn trò (US-102): mỗi bài một relay LAN cục bộ, mỗi máy một context.
import { expect, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, submitCreate, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'];
export let relay: LanServer;
export async function startRelay() {
  relay = await startLanServer({ port: Number(process.env['RELAY_PORT'] ?? 0), host: '127.0.0.1' });
}
export const stopRelay = () => relay.close();

export type Size = { width: number; height: number };
export const SMALL: Size = { width: 667, height: 375 };
export const BIG: Size = { width: 932, height: 430 };
export interface Opts {
  size?: Size;
  query?: string;
  before?: (page: Page) => Promise<unknown>;
  /** Chạy ở Làng ngay sau khi tạo bé (dựng tiến độ bằng cheat). */
  setup?: (page: Page) => Promise<unknown>;
  /** Giữ đếm 3-2-1 như thật (mặc định `?nocount`). */
  count?: boolean;
  /** Địa chỉ bản game khác (vd bản 0.9.6) thay cho bản đang thử. */
  base?: string;
}

/** Một máy: bé mới (chỉ mở Rừng), vào sảnh LAN. `sent` = các tin máy này gửi lên máy chủ. */
export async function player(browser: Browser, name: string, o: Opts = {}) {
  const ctx = await browser.newContext({ viewport: o.size ?? SMALL, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(o.base ? 240_000 : 60_000); // bản cũ chạy vite riêng, tải lần đầu lâu hơn; một bước hỏng thì đỏ sau 60 s, không treo tới hết giờ bài
  const errors: string[] = [];
  const sent: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('websocket', (ws) => ws.url().includes(`:${relay.port}`) && ws.on('framesent', (f) => sent.push(String(f.payload))));
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'], readAloud: true }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, [...ALL_TUTORIALS, 'partyHelp', 'partyRevive']);
  await o.before?.(page);
  const base = o.base ?? '';
  await page.goto(`${base}/?res=1`);
  await page.getByTestId('register-name').fill(name);
  // Bản 0.9.6 tạo bé một bước; 1.0.2 đã hai bước như bản mới (K-260101-432: bấm Enter một lần thì máy 1.0.2 không bao giờ vào game).
  if (base && !(await page.getByTestId('next-step').count())) await page.getByTestId('register-name').press('Enter');
  else await submitCreate(page);
  if (base) await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 240_000 });
  else await waitForMaze(page);
  await o.setup?.(page);
  await page.goto(`${base}/?res=1&lobby${o.count ? '' : '&nocount'}&lan=127.0.0.1:${relay.port}${o.query ?? ''}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: base ? 240_000 : 60_000 });
  await page.getByTestId('net-pick-lan').click();
  await expect(page.getByTestId('lobby-create')).toBeVisible();
  return { page, errors, sent };
}
export type P = Awaited<ReturnType<typeof player>>;

/** Ghi lại mọi câu game định đọc (cả câu phát từ tệp): đọc chữ trong `speech.text`. */
export const spy = (page: Page) =>
  page.evaluate(async () => {
    const w = window as unknown as { __said: string[] };
    const path = '/src/app/speech.ts'; // vite dev: đúng bản mô-đun game đang dùng
    const { speech: sp } = (await import(/* @vite-ignore */ path)) as typeof import('../../src/app/speech');
    w.__said = [];
    const speak = sp.speak.bind(sp);
    sp.speak = (t: string) => (w.__said.push(t), speak(t));
  });
export const heard = (page: Page) => page.evaluate(() => (window as unknown as { __said: string[] }).__said);

export const codeOf = async (A: Page) => (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
export async function create(A: Page) {
  await A.getByTestId('lobby-create').tap();
  await A.getByTestId('create-ok').tap();
  await expect(A.getByTestId('lobby-code')).toBeVisible();
  return codeOf(A);
}
export async function join(B: Page, code: string) {
  await B.getByTestId(`room-card-${code}`).click();
  await expect(B.getByTestId('lobby-code')).toBeVisible();
}
export async function pick(A: Page, id: string) {
  await A.getByTestId('lobby-pick').tap();
  await A.getByTestId(`mode-card-${id}`).tap();
  await A.getByTestId('mode-ok').tap();
}

/** Không cuộn, không tràn; mọi nút đang hiện ≥ 44 px và nằm trong khung. */
export async function fits(page: Page, tag: string) {
  const bad = await page.evaluate(() => {
    const l = document.querySelector<HTMLElement>('.lobby')!;
    const out: string[] = [];
    if (l.scrollHeight > l.clientHeight + 1 || l.scrollWidth > l.clientWidth + 1) out.push(`cuộn ${l.scrollWidth}×${l.scrollHeight} trong ${l.clientWidth}×${l.clientHeight}`);
    for (const b of l.querySelectorAll<HTMLElement>('.lb-panel button, .lb-bottom button:not(.lb-diff), .lb-panel .mp-step')) {
      const r = b.getBoundingClientRect();
      if (!r.width) continue;
      const name = b.dataset['testid'] ?? b.className;
      if (b.tagName === 'BUTTON' && (r.width < 43.5 || r.height < 43.5)) out.push(`${name} ${r.width}×${r.height}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`${name} ra ngoài ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
    }
    const foot = l.querySelector('.lb-panel .mp-foot')?.getBoundingClientRect();
    if (foot?.height) for (const s of l.querySelectorAll('.lb-panel .mp-step, .lb-panel .mp-card')) if (s.getBoundingClientRect().height && s.getBoundingClientRect().bottom > foot.top + 1) out.push('đè hàng nút dưới');
    return out;
  });
  expect.soft(bad, tag).toEqual([]);
}
export const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: `${SHOTS}/${name}_${page.viewportSize()!.width}x${page.viewportSize()!.height}.png` });
};


/** Máy «bản mới»: chèn một trò giả vào dữ liệu (đang mở). `extra` đè trường (vd `min`, `keep`, `peer`). */
export const fakeMode = (extra: Record<string, unknown> = {}) => async (page: Page) => {
  const mode = { id: 'thu', icon: '⭐', name: 'Trò thử', line: 'Trò thử.', card: 'free_card', steps: ['free_step_1', 'free_step_2', 'free_step_3'], open: true, app: null, peer: 'thu', min: 2, max: 3, region: false, boss: false, ...extra };
  await page.route(/\/content\/data\/modes\.json/, async (route) => {
    const res = await route.fetch();
    const body = await res.text();
    const patched = body.replace(/(export default\s*\[)/, `$1${JSON.stringify(mode)},`);
    expect(patched, 'chèn được trò giả').not.toBe(body);
    await route.fulfill({ response: res, body: patched });
  });
};

/** Thắng ván đang chơi (chạm cửa ra). */
export async function win(page: Page) {
  // Phải là ván chung vừa dựng, không phải cảnh Làng còn nằm sau sảnh.
  await page.waitForFunction(() => !!window.__mca?.party() && !!window.__mca?.hud() && window.__mca.maze()?.world.level.id !== 'village', undefined, { timeout: 120_000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const m = window.__mca!.maze()!;
    (m as unknown as { paused: boolean }).paused = false;
    (m as unknown as { hostLink?: { exitOk(): boolean } }).hostLink!.exitOk = () => true; // chơi chung đòi cả đội đứng ở cổng
    m.world.emit({ type: 'exitReached' } as never);
  });
  await expect(page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
}

/** Từ màn thắng về Làng rồi mở lại phòng còn giữ. */
export async function backToRoom(page: Page) {
  await page.getByTestId('victory-village').click();
  await page.waitForFunction(() => window.__mca!.app.store.get().screen === 'playing', undefined, { timeout: 90_000 });
  await page.evaluate(() => window.__mca!.app.store.set({ screen: 'journeys', partyAutoOpen: true }));
  await expect(page.getByTestId('lobby-code')).toBeVisible({ timeout: 60_000 });
}

/** Đóng mọi máy của bài vừa xong: để lại thì vòng game vẫn chạy và làm nghẽn bài sau. */
export async function closeAll({ browser }: { browser: Browser }) {
  for (const c of browser.contexts()) await c.close();
}
