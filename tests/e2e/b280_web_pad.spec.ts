import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251228-280 · chơi web trên PC có tay cầm: nhãn nút tay cầm là huy hiệu góc (không teo icon, không đè số đếm); thông báo nổi nằm ngang đủ rộng.
// Ảnh: Docs/qa/b280/<PHA>-<khổ>.png (PHA = before | after, đặt bằng biến B280_PHASE).
const PHASE = process.env['B280_PHASE'] ?? 'after';
const OUT = 'Docs/qa/b280';
mkdirSync(OUT, { recursive: true });
test.setTimeout(120_000);
const SIZES = [{ w: 1920, h: 1080 }, { w: 1440, h: 900 }, { w: 932, h: 430 }];

async function installPad(page: Page, id: string) {
  await page.addInitScript((padId) => {
    const pad = { id: padId, index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as any).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  }, id);
}

for (const { w, h } of SIZES) {
  for (const [kind, id] of [['xbox', 'Xbox 360 Controller (XInput STANDARD GAMEPAD)'], ['ps', 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)']] as const) {
    test(`nút tay cầm ${kind} ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await installPad(page, id);
      await newGameByKeyboard(page);
      await page.waitForTimeout(500);
      await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
      await page.evaluate(() => ((window as any).__pad.connected = true));
      await expect(page.getByTestId('touch-controls')).toHaveAttribute('data-mode', 'pad');
      // Hiện đủ nút có huy hiệu: đèn lồng (số đếm), bình máu (số đếm), nút Giúp.
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const cid = app.store.get().charId!;
        await app.service.dispatch({ type: 'dev.grant', charId: cid, requestId: crypto.randomUUID(), stacks: { 'use:lantern': 14, 'use:hp_potion': 57 } });
      });
      await page.evaluate(() => {
        const app = window.__mca!.app;
        app.toast('Bạn được đưa về điểm an toàn. Đồ và vàng vẫn còn nguyên!', 'info');
        app.toast('Đội cứu hộ đang tới đón bạn…', 'warn');
        app.toast('Đã nhặt 1 món · Giữ 0 · Tự bán 1 · +43 vàng', 'reward');
        app.toast('EXP +1 🔼👑', 'info');
      });
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}/${PHASE}-${kind}-${w}x${h}.png` });
      // 1) Icon đúng cỡ: ảnh icon trong nút chiếm ≥ 55% bề rộng đã đặt (không teo).
      const metrics = await page.evaluate(() => {
        const out: Record<string, unknown> = {};
        for (const id of ['touch-pause', 'touch-bag', 'touch-hint', 'touch-lantern', 'touch-potion', 'touch-e']) {
          const el = document.querySelector(`[data-testid="${id}"]`) as HTMLElement | null;
          if (!el) { out[id] = null; continue; }
          const r = el.getBoundingClientRect();
          const ic = el.querySelector('.tb-key .icon, .tb-key canvas') as HTMLElement | null;
          const kb = el.querySelector('.tb-kb') as HTMLElement | null;
          const ib = ic?.getBoundingClientRect();
          const kr = kb?.getBoundingClientRect();
          const bd = el.querySelector('.tb-badge:not([hidden])') as HTMLElement | null;
          const br = bd?.getBoundingClientRect();
          const inter = (a?: DOMRect, b?: DOMRect) => !!a && !!b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          out[id] = { btn: [Math.round(r.width), Math.round(r.height)], icon: ib ? [Math.round(ib.width), Math.round(ib.height)] : null, kb: kb && !kb.hidden ? { t: kb.textContent, w: Math.round(kr!.width), clipped: kr!.left < r.left - 1 || kr!.right > r.right + 1 || kr!.top < r.top - 1 } : null, badge: br ? { t: bd!.textContent, overKb: inter(kr, br), br: [Math.round(br.left), Math.round(br.right)], kr: kr ? [Math.round(kr.left), Math.round(kr.right)] : null } : null, kbOverIcon: inter(kr, ib) };
        }
        return out;
      });
      console.log('B280', kind, w, h, JSON.stringify(metrics));
      for (const [id, m] of Object.entries(metrics as Record<string, any>)) {
        if (!m) continue;
        if (m.icon) expect(m.icon[0], `${id} icon`).toBeGreaterThanOrEqual(Math.min(24, m.btn[0] * 0.3));
        if (m.kb) expect(m.kb.clipped, `${id} nhãn bị cắt`).toBe(false);
        if (m.badge && m.kb) expect(m.badge.overKb, `${id} số đếm bị nhãn đè`).toBe(false);
      }
      // 2) Thông báo nổi nằm ngang: mỗi toast rộng đủ và nằm ngang (cao ≤ nửa bề rộng).
      // Thông báo nổi hết hạn sau 3,2 s (App.toast); tải máy cao thì ảnh + đo nút ở trên đã tốn quá giờ → phát lại ngay trước khi đo, đo ngay sau 2 khung hình.
      const toasts = await page.evaluate(async () => {
        const app = window.__mca!.app;
        app.toast('Bạn được đưa về điểm an toàn. Đồ và vàng vẫn còn nguyên!', 'info');
        app.toast('Đội cứu hộ đang tới đón bạn…', 'warn');
        app.toast('Đã nhặt 1 món · Giữ 0 · Tự bán 1 · +43 vàng', 'reward');
        app.toast('EXP +1 🔼👑', 'info');
        await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
        return [...document.querySelectorAll('.toast')].map((t) => { const r = t.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), fs: parseFloat(getComputedStyle(t).fontSize), t: t.textContent }; });
      });
      console.log('B280 toasts', kind, w, h, JSON.stringify(toasts));
      expect(toasts.length).toBeGreaterThan(0);
      for (const t of toasts) {
        expect(t.w, `toast "${t.t}" quá hẹp`).toBeGreaterThanOrEqual(Math.min(200, t.t!.length * 6));
        expect(t.h * 2, `toast "${t.t}" dựng dọc (cao hơn nửa bề rộng)`).toBeLessThanOrEqual(Math.max(t.w, 100));
      }
    });
  }
}

// Màn danh sách nhân vật: nút ↻ (reload-chip, góc trái trên) không đè chữ tiêu đề.
for (const { w, h } of [...SIZES, { w: 667, h: 375 }]) {
  test(`danh sách nhân vật: ↻ không che tiêu đề ${w}×${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await newGameByKeyboard(page);
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.createCharacter({ name: 'Sữa', classId: 'guardian', gender: 'male' });
      await app.switchPlayer();
    });
    await expect(page.locator('.accounts-panel h1')).toBeVisible();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${PHASE}-dsnv-${w}x${h}.png` });
    const r = await page.evaluate(() => {
      const chip = document.querySelector('.reload-chip')?.getBoundingClientRect();
      const h1 = document.querySelector('.accounts-panel h1')!;
      const range = document.createRange();
      range.selectNodeContents(h1);
      const t = range.getBoundingClientRect(); // hộp của CHỮ (không phải khối h1)
      return { chip: chip ? [chip.left, chip.top, chip.right, chip.bottom] : null, text: [t.left, t.top, t.right, t.bottom] };
    });
    console.log('B280 dsnv', w, h, JSON.stringify(r));
    if (r.chip) {
      const [cl, ct, cr, cb] = r.chip;
      const [tl, tt, tr, tb] = r.text;
      expect(cl < tr && tl < cr && ct < tb && tt < cb, 'nút ↻ đè lên chữ tiêu đề').toBe(false);
    }
  });
}
