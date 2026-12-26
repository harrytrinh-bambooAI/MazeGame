// Helen (QT-1) · TC-041 đợt 2 · hàm dùng chung (không sửa src/tests). Kết quả ghi Docs/qa/tc041-run5/results.jsonl
import { appendFileSync } from 'node:fs';
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from '../../../../tests/e2e/helpers';
export { waitForMaze, expect };
export const OUT = '/Users/harry/IdeaProjects/MazeGame/.claude/worktrees/docs-us-ac-tc/Docs/qa/tc041-run5';
export const PHONE = { width: 667, height: 375 };
export const PHONE_L = { width: 932, height: 430 };
export const SA = { r: 47, l: 47, t: 0, b: 21 };
export interface Player { ctx: BrowserContext; page: Page; name: string; size: { width: number; height: number } }

export type St = 'Pass' | 'Pass*' | 'Fail' | 'Blocked' | 'TBD';
export function rec(id: string, st: St, note: string, evid = '') {
  console.log(`[${st}] ${id} · ${note.slice(0, 200)}`);
  appendFileSync(`${OUT}/results.jsonl`, JSON.stringify({ id, st, note, evid, t: new Date().toISOString() }) + '\n');
}
/** Chạy một checkpoint; ném lỗi → Fail kèm lý do (không dừng cả procedure). fn trả chuỗi ghi chú khi đạt. */
export async function chk(id: string, fn: () => Promise<string | void>, evid = '') {
  try {
    const note = await fn();
    rec(id, 'Pass', note || 'ok', evid);
    return true;
  } catch (e) {
    console.log('[FULL] ' + id + ' ' + String((e as Error).message).replace(/\x1b\[[0-9;]*m/g, '').slice(0, 1500));
    rec(id, 'Fail', String((e as Error).message).split('\n').slice(0, 4).join(' ').slice(0, 400), evid);
    return false;
  }
}
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
export const tap = (p: Player | Page, id: string) => ('page' in p ? p.page : p).getByTestId(id).tap();

/** Bọc WebSocket: ghi khung gửi/nhận, chặn nhận theo regex (__eat), ngắt + chặn nối lại (__block) để mô phỏng rớt mạng. */
export const WS_SCRIPT = `(() => {
  const O = window.WebSocket;
  window.__ws = []; window.__sent = []; window.__recv = []; window.__block = false; window.__eat = null; window.__eaten = 0;
  class W extends O {
    constructor(u, p) { if (window.__block) super('ws://127.0.0.1:9/'); else if (p) super(u, p); else super(u); window.__ws.push(this); }
    send(d) { window.__sent.push([Date.now(), String(d)]); return super.send(d); }
    set onmessage(f) { super.onmessage = f ? (e) => { const s = typeof e.data === 'string' ? e.data : ''; window.__recv.push([Date.now(), s]); if (window.__eat && new RegExp(window.__eat).test(s)) { window.__eaten++; return; } f.call(this, e); } : f; }
    get onmessage() { return super.onmessage; }
  }
  window.WebSocket = W;
  window.__drop = () => { window.__block = true; for (const w of window.__ws) { try { w.close(); } catch (e) {} } };
  window.__restore = () => { window.__block = false; };
  window.__armDrop = (ms, sel) => { const mo = new MutationObserver(() => { if (document.querySelector(sel)) { mo.disconnect(); setTimeout(window.__drop, ms); } }); mo.observe(document.body, { subtree: true, childList: true }); };
  window.__stamp = (sel, key) => { const mo = new MutationObserver(() => { if (!window[key] && document.querySelector(sel)) window[key] = Date.now(); }); mo.observe(document.body, { subtree: true, childList: true, attributes: true }); };
})();`;
/** Luồng 0.4.1: bấm Chơi cùng → màn chọn net-pick-* → sảnh. Tự chọn (window.__pick = 'lan' | 'lan' | 'none') để mọi ca cũ đi qua màn chọn như bé thật. */
export const PICK_SCRIPT = `(() => {
  window.__pick = 'lan';
  const tick = () => {
    const g = [...document.querySelectorAll('button')].find((b) => /Đã hiểu/.test(b.textContent || '') && document.querySelector('[data-testid=net-choose]'));
    if (g) { g.click(); return; }
    if (window.__pick === 'none') return;
    const el = document.querySelector('[data-testid=net-pick-' + window.__pick + ']');
    if (el && el.getAttribute('data-state') === 'ok') { window.__picked = (window.__picked || 0) + 1; el.click(); }
  };
  setInterval(tick, 400);
})();`;
export async function newPlayer(browser: Browser, name: string, size = PHONE, o: { unlockAll?: boolean; grant?: string; goLobby?: boolean; rm?: boolean; touch?: boolean; ws?: boolean } = {}): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (o.ws) await ctx.addInitScript(WS_SCRIPT);
  await ctx.addInitScript(PICK_SCRIPT);
  const page = await ctx.newPage();
  await skipTutorials(page);
  // K-61 (BUG-041-18): ALL_TUTORIALS chưa có thẻ chơi chung partyHelp/partyRevive; thẻ này tự hiện vài giây sau khi vào ván và TẠM DỪNG máy → partyInput trả NO_INPUT, hook setInput bị nuốt cạnh `interact` (chỉ Fail khi spec tới bước giữ E kịp lúc thẻ đang mở = tải máy thấp).
  await page.addInitScript(() => { try { const k = 'mca.settings.v1'; const s = JSON.parse(localStorage.getItem(k) || '{}'); s.tutorialSeen = [...(s.tutorialSeen || []), 'partyHelp', 'partyRevive']; localStorage.setItem(k, JSON.stringify(s)); } catch { /* bỏ qua */ } });
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate((sa) => (window as any).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
  if (o.unlockAll) await ev(page, `app.updateSettings({ cheats: true }); await app.runCheat('movung');`);
  if (o.rm) await ev(page, `app.updateSettings({ reduceMotion: true });`);
  if (o.grant) await ev(page, `await app.cmd('dev.grant', ${o.grant});`);
  if (o.goLobby !== false) {
    await page.goto('/?res=1&lobby');
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await page.evaluate((sa) => (window as any).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
    await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'lan');
    await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 20_000 });
    if (o.rm) await ev(page, `app.updateSettings({ reduceMotion: true });`); // skipTutorials ghi đè cài đặt mỗi lần goto → áp lại sau khi vào sảnh
  }
  return { ctx, page, name, size };
}
export async function typeCode(p: Player, code: string, ok = true) {
  await tap(p, 'lobby-enter-code');
  await expect(p.page.getByTestId('keypad')).toBeVisible();
  for (const d of code) await tap(p, `key-${d}`);
  if (ok) await tap(p, 'key-ok');
}
export const codeOf = async (p: Player) => (await p.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
export async function makeRoom(host: Player, others: Player[]) {
  await tap(host, 'lobby-create');
  await expect(host.page.getByTestId('lobby-code')).toBeVisible();
  const code = await codeOf(host);
  for (const o of others) {
    await typeCode(o, code);
    await expect(o.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 });
  }
  return code;
}
export async function shot(p: Player | Page, name: string) {
  const page = 'page' in p ? p.page : p;
  await page.screenshot({ path: `${OUT}/${name}.png` });
  return `Docs/qa/tc041-run5/${name}.png`;
}
/** Vẽ khung chữ nhật đỏ + mũi tên vào phần tử trước khi chụp (evidence Fail / checkpoint chính). */
export async function markShot(p: Player | Page, sel: string, name: string) {
  const page = 'page' in p ? p.page : p;
  await page.evaluate((sel) => {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const box = document.createElement('div');
    box.id = '__mark';
    box.style.cssText = `position:fixed;z-index:99999;pointer-events:none;border:3px solid #ff2d2d;left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;`;
    const ar = document.createElement('div');
    ar.textContent = '➜';
    ar.style.cssText = `position:fixed;z-index:99999;pointer-events:none;color:#ff2d2d;font:bold 26px sans-serif;left:${Math.max(0, r.left - 34)}px;top:${r.top + r.height / 2 - 16}px;text-shadow:0 0 3px #000;`;
    document.body.append(box, ar);
  }, sel);
  const path = await shot(page, name);
  await page.evaluate(() => { document.getElementById('__mark')?.nextSibling?.remove(); document.getElementById('__mark')?.remove(); });
  return path;
}
/** Không cuộn dọc/ngang, nút ≥ 44 px, trong khung nhìn. */
export async function audit(page: Page, scope = '[data-testid="lobby"]') {
  const r = await page.evaluate((scope) => {
    const root = document.querySelector<HTMLElement>(scope)!;
    const bad: string[] = [];
    for (const b of root.querySelectorAll<HTMLElement>('button')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0 || b.closest('.lb-card')) continue;
      const id = b.dataset.testid ?? b.textContent ?? '?';
      if (q.height < 43.5 || q.width < 43.5) bad.push(`nhỏ ${id} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.bottom > innerHeight + 0.5 || q.right > innerWidth + 0.5 || q.left < -0.5 || q.top < -0.5) bad.push(`ngoài ${id}`);
    }
    return { sh: root.scrollHeight, ch: root.clientHeight, sw: root.scrollWidth, cw: root.clientWidth, bad };
  }, scope);
  if (r.sh > r.ch + 1) throw new Error(`cuộn dọc ${r.sh}>${r.ch}`);
  if (r.sw > r.cw + 1) throw new Error(`cuộn ngang ${r.sw}>${r.cw}`);
  if (r.bad.length) throw new Error(r.bad.join('; '));
}
export const state = (p: Player | Page) => ('page' in p ? p.page : p).evaluate(`(async () => { const app = window.__mca.app; let c0 = null; for (let i = 0; i < 150 && !c0; i++) { c0 = app.store.get().characters[0]; if (!c0) await new Promise((r) => setTimeout(r, 100)); } const id = c0.id; await app.service.openCharacter(id); const v = app.service.view(id); const items = [...v.items.values()]; const worn = new Set(Object.values(v.character.equipment)); return { gold: v.character.gold, escrow: v.character.escrowGold ?? 0, owned: items.filter((i) => i.state === 'OWNED' && i.slot !== 'pet').map((i) => ({ id: i.id, t: i.templateId, r: i.rarity, lv: i.level, slot: i.slot, worn: worn.has(i.id), sig: JSON.stringify([i.stats, i.affixes]) })), prep: Object.values(v.character.trades ?? {}).filter((t) => t.state === 'prep').length }; })()`) as Promise<{ gold: number; escrow: number; owned: { id: string; t: string; r: string; lv: number; slot: string; worn: boolean; sig: string }[]; prep: number }>;
export const partyNet = (p: Player) => p.page.waitForFunction(() => (window as any).__mca?.party()?.net === 'ok', null, { timeout: 40_000 });
