// HOTFIX 0.7.8 · nút đóng ✕: mở THẬT từng hộp thoại ở 3 cỡ, đo ✕ (trong hộp, cách mép ≤ 12 px, không viền/nền, không đè chữ) và chụp ảnh.
// CLOSEX_PHASE=before|after → ảnh Docs/qa/close-x/<hộp>-<cỡ>-<phase>.png + kết quả results-<phase>.ndjson (before chỉ ghi, after khẳng định).
// Chạy: PW_PORT=5264 CLOSEX_PHASE=after npx playwright test --workers=1 tests/e2e/close_x_all.spec.ts
import { appendFileSync, mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { newGameByKeyboard } from './helpers';

const PHASE = process.env['CLOSEX_PHASE'] ?? 'after';
const OUT = 'Docs/qa/close-x';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
  { w: 1920, h: 1080 },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const CHAR = `const charId = app.store.get().charId;`;

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

interface Scn {
  id: string;
  /** Mở hộp thoại (đang ở màn chơi). */
  open: (page: Page) => Promise<void>;
  /** Bộ chọn nút ✕. */
  x: string;
  /** Khung hộp (mặc định: tự tìm tổ tiên có viền). */
  box?: string;
  /** Cách đóng KHÔNG áp dụng cho hộp này (thẻ nổi không modal) + lý do. */
  skip?: { modes: string[]; why: string };
  /** Mở lần 2 trong cùng trang, focus còn ở hộp bên dưới (lỗi có sẵn của useKeyboardNav) → đặt focus vào ✕ trước khi bấm phím. */
  refocus?: boolean;
  /** Bỏ qua kiểm đóng bằng chạm/chuột (✕ chỉ ẩn, không đóng hộp). */
  big?: boolean;
  /** ✕ nằm trong một hàng nút (không phải góc hộp): bỏ kiểm khoảng cách mép. */
  row?: boolean;
  /** Màn không có ✕ (US-098 AC-098M-9A-1): `x` là nút đóng có chữ → đo cả nút, bỏ kiểm viền/nền của ✕, khẳng định không có ✕. */
  noX?: boolean;
  /** Cỡ rộng mà hộp dùng bố cục máy tính KHÔNG có ✕ (nút Xong ở đáy): chỉ ghi nhận. */
  skipW?: number[];
}
const base = (tab: string): Scn => ({ id: `balo-${tab}`, x: '[data-testid=base-close]', open: (p) => app(p, `${CHAR} await app.openBase(charId, '${tab}');`) });
const SCN: Scn[] = [
  { id: 'balo-trong-man', x: '[data-testid=base-close]', open: (p) => app(p, `app.openBag();`) },
  base('bag'), base('shop'), base('craft'), base('pet'), base('collection'),
  { id: 'cai-dat', x: '[data-testid=settings-close]', open: (p) => app(p, `app.openSettings();`) },
  { id: 'huong-dan', skipW: [1920], x: '[data-testid=help-done].close-x', open: (p) => app(p, `app.openHelp();`) },
  { id: 'hanh-trinh', box: '[data-testid=journeys]', x: '[data-testid=journeys-close]', open: (p) => app(p, `app.openJourneys();`) },
  { id: 'tram-nhiem-vu', skipW: [1920], x: '.close-x.inbar', open: (p) => app(p, `app.openStation('bao');`) },
  { id: 'tam-dung', noX: true, row: true, x: '[data-testid=resume]', box: '[data-testid=map-full]', open: (p) => app(p, `app.pause();`) },
  { id: 'the-huong-dan', x: '[data-testid=tutorial-close]', open: (p) => app(p, `app.store.set({ tutorial: 'shop' });`) },
  { id: 'buoc-hoc-choi', skip: { modes: ['tay cầm ○'], why: 'thẻ học chơi không modal: ○ là chiêu K' }, x: '[data-testid=coach-skip]', box: '[data-testid=coach]', row: true, open: async (p) => { await app(p, `app.replayCoach();`); await expect(p.getByTestId('coach')).toBeVisible({ timeout: 10_000 }); } },
  { id: 'nhac-nghi', skip: { modes: ['Esc', 'tay cầm ○'], why: 'thẻ nhắc nghỉ nổi không modal, không nghe phím' }, x: '[data-testid=rest-close]', box: '[data-testid=rest-nudge]', row: true, open: (p) => app(p, `const st = app.store.get(); app.store.set({ settings: { ...st.settings, breakReminderMin: 30 }, restNudge: true, restSafe: false });`) },
  { id: 'bang-nhiem-vu', x: '[data-testid=quest-board-close]', open: (p) => p.evaluate(`import('/src/app/questBoardApi.ts').then((m) => m.questBoard.open({ stories: [{ id: 'mq', name: 'Nhiệm vụ chính', steps: [{ text: 'Gặp Bao ở làng', done: true, progress: 1, target: 1 }, { text: 'Hạ 3 quái', done: false, progress: 1, target: 3 }] }], fallback: '' }))`) as Promise<void> },
  { id: 'chon-qua-boss', x: '.close-x.dlg', open: (p) => app(p, `app.openBossPick({ key: 'k1', regionId: 'forest', bossId: 'forest_boss' });`) },
  { id: 'hoi-thoai-npc', x: '.close-x.dlg', open: (p) => app(p, `app.openDialogue({ title: 'Bao · Nhiệm vụ', lines: [{ who: 'Bao', text: 'Chào con! Hôm nay chúng ta đi rừng nhé.' }] });`) },
  { id: 'canh-ket', x: '[data-testid=ending-close]', open: (p) => app(p, `app.store.set({ ending: { id: 9301, mode: 'replay' } });`) },
  { id: 'goc-phu-huynh', refocus: true, x: '.pc-x', open: (p) => app(p, `if (app.store.get().screen !== 'paused') app.pause(); app.openParent();`) },
  { id: 'thong-bao-loi', skip: { modes: ['Esc', 'tay cầm ○'], why: 'thông báo DOM nổi, không nghe phím' }, x: '[data-testid=notice-x] button:last-child', box: '[data-testid=notice-x]', open: (p) => p.evaluate(`import('/src/ui/notice.ts').then((m) => m.showNotice('x', 'Có bản mới, tải lại nhé?', 'Tải lại', () => {}))`) as Promise<void>, big: true, row: true },
];

function measure(page: Page, sel: string, boxSel?: string, whole = false) {
  return page.evaluate(
    ([s, b, whole]) => {
      const x = document.querySelector(s as string) as HTMLElement | null;
      if (!x) return { found: false } as const;
      let box: Element | null = b ? document.querySelector(b as string) : null;
      if (!box) {
        for (let e = x.parentElement; e && e !== document.body; e = e.parentElement) {
          const cs = getComputedStyle(e);
          const r = e.getBoundingClientRect();
          if (r.width >= 150 && r.height >= 90 && ((parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') || cs.boxShadow !== 'none' || cs.backgroundImage !== 'none' || (e.matches('.panel,[role=dialog],.overlay > *') ))) {
            box = e;
            break;
          }
        }
      }
      const xr = x.getBoundingClientRect();
      const cs = getComputedStyle(x);
      const k = xr.width / (parseFloat(cs.width) || xr.width || 1); // hệ số phóng UI (1 ở điện thoại)
      const glyph = whole ? x : (x.querySelector('span') ?? x);
      const gr = document.createRange();
      gr.selectNodeContents(glyph);
      const g = gr.getBoundingClientRect(); // chữ ✕ thật (vùng chạm trong suốt rộng hơn)
      const br = (box ?? document.documentElement).getBoundingClientRect();
      const hits: string[] = [];
      const walker = document.createTreeWalker(box ?? document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = (n.textContent ?? '').trim();
        const p = n.parentElement;
        if (!t || !p || x.contains(p)) continue;
        const ps = getComputedStyle(p);
        if (ps.visibility === 'hidden' || ps.display === 'none' || Number(ps.opacity) === 0) continue;
        const rg = document.createRange();
        rg.selectNodeContents(n);
        for (const r of Array.from(rg.getClientRects())) {
          if (r.width < 1 || r.height < 1) continue;
          const w = Math.min(r.right, g.right) - Math.max(r.left, g.left);
          const h = Math.min(r.bottom, g.bottom) - Math.max(r.top, g.top);
          if (w > 2 && h > 2) hits.push(t.slice(0, 24));
        }
      }
      const overlap = (r: DOMRect, t: DOMRect) => Math.min(r.right, t.right) - Math.max(r.left, t.left) > 2 && Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 2;
      for (const e of Array.from((box ?? document.body).querySelectorAll('button,img,canvas,svg,input'))) {
        if (e === x || x.contains(e) || e.contains(x)) continue;
        const es = getComputedStyle(e);
        if (es.visibility === 'hidden' || es.display === 'none') continue;
        if (overlap(e.getBoundingClientRect(), g)) hits.push(`<${e.tagName.toLowerCase()}>`);
      }
      // "khung ✕" cũ (nút có viền/nền) so với chữ bên dưới: để báo cáo TRƯỚC
      let hitsBox = 0;
      const w2 = document.createTreeWalker(box ?? document.body, NodeFilter.SHOW_TEXT);
      for (let n = w2.nextNode(); n; n = w2.nextNode()) {
        const p = n.parentElement;
        if (!(n.textContent ?? '').trim() || !p || x.contains(p)) continue;
        const rg = document.createRange();
        rg.selectNodeContents(n);
        if (Array.from(rg.getClientRects()).some((r) => r.width > 1 && overlap(r, xr))) hitsBox++;
      }
      const bg = cs.backgroundColor;
      const bgAlpha = bg.startsWith('rgba') ? Number(bg.split(',')[3]!.replace(')', '')) : bg === 'transparent' ? 0 : 1;
      return {
        found: true,
        hasBox: !!box,
        xw: Math.round(xr.width), xh: Math.round(xr.height),
        // Khoảng cách tính theo px CSS: PC Full HD phóng UI ~2,2× (0.9.2) nên đo màn hình 17/18 px = 8/9 px CSS như điện thoại.
        gapR: Math.round((br.right - g.right) / k), gapT: Math.round((g.top - br.top) / k),
        inside: g.left >= br.left - 1 && g.right <= br.right + 1 && g.top >= br.top - 1 && g.bottom <= br.bottom + 1,
        hitArea: xr.left >= br.left - 1 && xr.right <= br.right + 1 && xr.top >= br.top - 1 && xr.bottom <= br.bottom + 1,
        opacity: Number(cs.opacity), border: parseFloat(cs.borderTopWidth) * (cs.borderTopStyle === 'none' ? 0 : 1), bgAlpha,
        hits: Array.from(new Set(hits)), hitsBox,
      } as const;
    },
    [sel, boxSel, whole] as const,
  );
}

const IDX = { circle: 1 } as const;
async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), timestamp: 0 };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
async function padCircle(page: Page) {
  const set = (v: boolean) => page.evaluate(([i, p]) => { const w = window as unknown as { __pad: { connected: boolean; buttons: { pressed: boolean; value: number }[] } }; w.__pad.connected = true; const b = w.__pad.buttons[i as number]!; b.pressed = p as boolean; b.value = p ? 1 : 0; }, [IDX.circle, v] as const);
  await set(true);
  await page.waitForTimeout(150);
  await set(false);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true });
    for (const s of SCN) {
      test(`đo ✕: ${s.id}`, async ({ page }) => {
        test.setTimeout(120_000);
        if (s.skipW?.includes(w)) {
          appendFileSync(`${OUT}/results-${PHASE}.ndjson`, JSON.stringify({ skip: s.id, w, h }) + '\n');
          return;
        }
        await newGameByKeyboard(page, 'Kem');
        await page.waitForTimeout(300);
        await s.open(page);
        await page.waitForTimeout(900);
        const x = page.locator(s.x).first();
        await expect(x, `${s.id}: ✕ hiện`).toBeVisible({ timeout: 8_000 });
        if (s.noX) await expect(page.locator(`${s.box} .close-x, ${s.box} [data-testid$="-close"]`), `${s.id}: không có ✕`).toHaveCount(0);
        const m = await measure(page, s.x, s.box, s.noX);
        if (!m.found) throw new Error(`${s.id}: không thấy ✕`);
        await page.screenshot({ path: `${OUT}/${s.id}-${w}x${h}-${PHASE}.png` });
        const ok = m.found && m.hasBox && m.inside && m.hitArea && (s.row || (m.gapR <= 12 && m.gapT <= 12)) && (s.noX || (m.border === 0 && m.bgAlpha === 0)) && m.xw >= (s.big ? 40 : 44) && m.xh >= 44 && (m.hits.length === 0 || (m.opacity < 1 && m.bgAlpha === 0));
        appendFileSync(`${OUT}/results-${PHASE}.ndjson`, JSON.stringify({ id: s.id, w, h, ok, ...m }) + '\n');
        if (PHASE !== 'after') return;
        expect.soft(m.hasBox, `${s.id}: tìm thấy khung hộp`).toBe(true);
        expect.soft(m.inside && m.hitArea, `${s.id}: ✕ nằm trong hộp`).toBe(true);
        if (!s.row) expect.soft(m.gapR, `${s.id}: cách mép phải`).toBeLessThanOrEqual(12);
        if (!s.row) expect.soft(m.gapT, `${s.id}: cách mép trên`).toBeLessThanOrEqual(12);
        if (!s.noX) {
          expect.soft(m.border, `${s.id}: không viền`).toBe(0);
          expect.soft(m.bgAlpha, `${s.id}: không nền`).toBe(0);
        }
        expect.soft(m.xw >= (s.big ? 40 : 44) && m.xh >= 44, `${s.id}: vùng chạm ≥ 44 (${m.xw}x${m.xh})`).toBe(true);
        expect.soft(m.hits.length === 0 || m.opacity < 1, `${s.id}: không che chữ (${m.hits.join('|')})`).toBe(true);
      });
    }
  });
}

test.describe('đóng bằng chạm / chuột / Esc / tay cầm ○ (667x375)', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
  for (const s of SCN) {
    test(`đóng: ${s.id}`, async ({ page }) => {
      test.setTimeout(120_000);
      await installPad(page);
      await newGameByKeyboard(page, 'Kem');
      await page.waitForTimeout(300);
      const modes = ['chạm', 'chuột', 'Esc', 'tay cầm ○'] as const;
      const fails: string[] = [];
      for (const mode of modes) {
        if (s.id === 'canh-ket' && mode !== 'chạm') continue; // cảnh kết: Esc đã có ở dialog_x2
        if (s.skip?.modes.includes(mode)) {
          appendFileSync(`${OUT}/results-${PHASE}.ndjson`, JSON.stringify({ close: s.id, mode, skip: s.skip.why }) + '\n');
          continue;
        }
        await s.open(page);
        await page.waitForTimeout(500);
        const x = page.locator(s.x).first();
        if (!(await x.isVisible())) { fails.push(`${mode}: ✕ không hiện`); continue; }
        if (mode === 'chạm') await x.tap();
        else if (mode === 'chuột') await x.click();
        else {
          if (s.refocus) await x.focus();
          if (mode === 'Esc') await page.keyboard.press('Escape');
          else await padCircle(page);
        }
        await page.waitForTimeout(600);
        const gone = !(await page.locator(s.x).first().isVisible().catch(() => false));
        appendFileSync(`${OUT}/results-${PHASE}.ndjson`, JSON.stringify({ close: s.id, mode, gone }) + '\n');
        if (!gone) fails.push(mode);
      }
      if (PHASE === 'after') expect(fails, `${s.id} không đóng được`).toEqual([]);
    });
  }
});
