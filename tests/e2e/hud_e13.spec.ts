import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, newGameByKeyboard, submitCreate } from './helpers';

// K-251230-417 · 0.9.3 đợt 1 · E1-3 (US-093-6 + DR-03): HUD gọn, mục tiêu bằng icon. AC-E1-3-1…13 (DR-20 = AC-14/15 làm ở thẻ khác).
// Nguồn: Docs/product/DEVREADY-093-D1.md v1.00 §3.2, Docs/design/SPEC-093-D1.md v1.00 §5/5a. Ảnh: SHOTS (mặc định tmp/s417shots).
// AC-E1-3-2 (tổ 2 bé) cần relay local: VITE_RELAY_URL=ws://127.0.0.1:5534/lan RELAY_PORT=5534 (không dùng relay Fly).
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/s417shots';
mkdirSync(SHOTS, { recursive: true });
type R = { x: number; y: number; w: number; h: number };
type Hud = {
  objective: { text: string };
  goalRow: { text: string };
  objFullText: string;
  keyPulse: number;
  objPanel: { strokeAlpha: number };
  children: { list: { text?: string; getData?: (k: string) => unknown }[] };
  panelRects(): { id: string; r: R; cards?: number }[];
  gaugeInfo(): { label: string; rect: R } | null;
  objectiveOpen: boolean;
};
const hud = <T,>(page: Page, f: (h: Hud) => T) => page.evaluate(`(${f.toString()})(window.__mca.hud())`) as Promise<T>;
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const sim = <T = unknown>(page: Page, code: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${code} })()`) as Promise<T>;
const WORDS = /[A-Za-zÀ-ỹ]{3,}/;

// Đo khung mục tiêu của 0.9.2 (release/0.9.3 f3d4f8f8, 30/12, 667×375, ví dụ 🔑 0/3): hotspot `objective` + dòng đồng hồ bên dưới (CSS px, diện tích).
// chữ bật: 223,67 × (122,42 − 13,20) · chữ tắt: 223,67 × (111,19 − 13,20)  → AC-E1-3-8 so tỉ lệ với số này (DQ-7: ≤ 70 % / ≤ 45 %).
const OLD_AREA = { full: 223.67 * 109.22, icon: 223.67 * 97.99 };

async function play(page: Page, full: boolean, size: { width: number; height: number }, sa = '') {
  await page.setViewportSize(size);
  await newGameByKeyboard(page, 'Kem', { query: sa });
  await page.waitForFunction(() => !!window.__mca?.hud());
  await app(page, `app.updateSettings({ fullGoalText: ${full}, goalTextV2: true });`);
  await page.waitForTimeout(800);
}

for (const vp of [
  { width: 667, height: 375, sa: '' },
  { width: 932, height: 430, sa: '' },
  { width: 812, height: 375, sa: '&sa=0,47,21,47' },
]) {
  test.describe(`E1-3 HUD gọn · ${vp.width}x${vp.height}${vp.sa ? ' sa21' : ''}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    test('AC-E1-3-1 · chơi một mình: không có team-strip, bản đồ nhỏ ngay dưới khung nhân vật (T+128+18)', async ({ page }) => {
      await play(page, true, vp, vp.sa);
      const rs = await hud(page, (h) => h.panelRects());
      expect(rs.find((r) => r.id === 'team-strip')).toBeUndefined();
      const st = rs.find((r) => r.id === 'status')!.r;
      const mm = rs.find((r) => r.id === 'minimap')!.r;
      const k = st.h / 128;
      expect(Math.abs(mm.y - (st.y + (128 + 18) * k)), 'bản đồ nhỏ không bị đẩy xuống').toBeLessThan(1.5);
    });

    for (const full of [true, false]) {
      test(`AC-E1-3-7/-8/-10/-11/-12 · mục tiêu hàng icon, vòng ngày/đêm, chip 👾, diện tích khung · chữ ${full ? 'bật' : 'tắt'}`, async ({ page }) => {
        await play(page, full, vp, vp.sa);
        // -7: vùng hiển thị icon + có/cần, không chuỗi dài cũ; aria-label vẫn đọc câu đầy đủ.
        const row = await hud(page, (h) => ({ row1: h.goalRow.text, obj: h.objective.text, full: h.objFullText }));
        const icons = full ? row.row1 : row.obj;
        expect(icons).toMatch(/\d\/\d/);
        expect(icons).not.toMatch(WORDS);
        expect(icons).not.toMatch(/Tìm chìa|còn 3 cửa|có 0 chìa/);
        if (full) expect(row.obj, 'chữ bật: hàng 2 là câu đầy đủ').toMatch(/Tìm .*chìa/);
        else expect(row.obj).not.toMatch(/Tìm chìa|còn \d+ cửa|có \d+ chìa/);
        await expect(page.getByTestId('touch-objective')).toHaveAttribute('aria-label', /Mục tiêu: Tìm .*chìa/);
        // -11 / -12: không chuỗi cũ trên HUD; vòng ngày có aria-label mm:ss; chip 👾 + số.
        const texts = await hud(page, (h) => h.children.list.map((o) => o.text ?? '').filter(Boolean));
        for (const t of texts) expect(t, 'chuỗi cũ còn trên HUD').not.toMatch(/Ngày ·|Đêm ·|Sắp tối ·|Trời tối dần|Trời sáng dần|Quái Lv/);
        expect(texts.some((t) => /^👾\d+$/.test(t)), 'chip 👾 + cấp quái').toBe(true);
        const rs = await hud(page, (h) => h.panelRects());
        expect(rs.some((r) => r.id === 'clock')).toBe(true);
        await expect(page.getByTestId('clock')).toHaveAttribute('aria-label', /\d+:\d\d/);
        // -8 (DQ-7): diện tích khung ≤ 70 % (bật chữ) / ≤ 45 % (tắt chữ) so 0.9.2, chỉ đo ở 667×375; mọi khổ: cạnh nhỏ vùng chạm ≥ 44 px, không cuộn dọc.
        const o = rs.find((r) => r.id === 'objective')!.r;
        const hot = (await page.getByTestId('touch-objective').boundingBox())!;
        expect(Math.min(hot.width, hot.height), 'vùng chạm mục tiêu ≥ 44').toBeGreaterThanOrEqual(43.5);
        if (vp.width === 667) {
          const ratio = (o.w * o.h) / (full ? OLD_AREA.full : OLD_AREA.icon);
          console.log(`AC-8 ${vp.width}x${vp.height} chữ ${full ? 'bật' : 'tắt'}: ${o.w.toFixed(1)}×${o.h.toFixed(1)} = ${(ratio * 100).toFixed(1)} % so 0.9.2`);
          expect(ratio).toBeLessThanOrEqual(full ? 0.7 : 0.45);
        }
        // không đè bản đồ nhỏ / khung nhân vật / nút cảm ứng.
        const btns = await page.evaluate(() => (window.__mca!.hud() as unknown as { touchUi: { buttonRects(): { id: string; r: R }[] } }).touchUi.buttonRects());
        const hit = (a: R, b: R) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;
        for (const r of rs.filter((r) => r.id === 'minimap' || r.id === 'status')) expect(hit(o, r.r), `khung mục tiêu đè ${r.id}`).toBe(false);
        for (const b of btns.filter((b) => b.id !== 'touch-objective' && b.id !== 'touch-map' && b.id !== 'touch-status')) expect(hit(o, b.r), `khung mục tiêu đè ${b.id}`).toBe(false);
        expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
        await page.screenshot({ path: `${SHOTS}/e13-${vp.width}x${vp.height}${vp.sa ? 'sa' : ''}-${full ? 'chu' : 'icon'}.png` });
      });
    }

    test('AC-E1-3-10 · mở / thu danh sách mục tiêu (objectiveOpen, hook toggleObjective); chạm khung vẫn mở bảng nhiệm vụ như 0.9.2', async ({ page }) => {
      await play(page, true, vp, vp.sa);
      const open0 = await hud(page, (h) => h.objectiveOpen);
      const h0 = (await hud(page, (h) => h.panelRects())).find((r) => r.id === 'objective')!.r.h;
      await page.evaluate(() => (window.__mca!.hud() as unknown as { toggleObjective(): void }).toggleObjective());
      await expect.poll(() => hud(page, (h) => h.objectiveOpen)).toBe(!open0);
      await page.evaluate(() => (window.__mca!.hud() as unknown as { toggleObjective(): void }).toggleObjective());
      await expect.poll(() => hud(page, (h) => h.objectiveOpen)).toBe(open0);
      await expect.poll(async () => Math.abs((await hud(page, (h) => h.panelRects())).find((r) => r.id === 'objective')!.r.h - h0)).toBeLessThan(1);
      const hot = (await page.getByTestId('touch-objective').boundingBox())!;
      expect(Math.min(hot.width, hot.height)).toBeGreaterThanOrEqual(43.5);
    });
  });
}

test.describe('E1-3 chi tiết · 667x375', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

  test('AC-E1-3-9 · nhặt chìa: số có/cần tăng đúng 1, 🔑 phóng 1 lần; giảm chuyển động: không phóng, khung sáng', async ({ page }) => {
    await play(page, false, { width: 667, height: 375 });
    const have = async () => Number(/(\d+)\/\d+/.exec(await hud(page, (h) => h.objective.text))![1]);
    const n0 = await have();
    // Thêm chìa bằng đường sim (World.partyKeys = tổng chìa các bé), lấy mẫu NGAY TRONG trang (máy tải nặng: mỗi lệnh Playwright mất cả trăm ms).
    const bump = () =>
      page.evaluate(
        () =>
          new Promise<{ pulse: number; lit: number }>((res) => {
            const w = window.__mca!.maze()!.world as unknown as { hero: { keys: number } };
            const h = window.__mca!.hud() as unknown as { keyPulse: number; objPanel: { strokeAlpha: number } };
            w.hero.keys += 1;
            let pulse = 0;
            let lit = 0;
            const t0 = performance.now();
            const tick = () => {
              pulse = Math.max(pulse, h.keyPulse);
              lit = Math.max(lit, h.objPanel.strokeAlpha);
              if (performance.now() - t0 < 700) requestAnimationFrame(tick);
              else res({ pulse, lit });
            };
            tick();
          }),
      );
    const a = await bump();
    expect(await have()).toBe(n0 + 1);
    expect(a.pulse, '🔑 phóng lên').toBeGreaterThan(0.3);
    expect(a.lit, 'không sáng khung khi chuyển động bình thường').toBeLessThan(1);
    await expect.poll(() => hud(page, (h) => h.keyPulse)).toBe(0);
    await app(page, `app.updateSettings({ reduceMotion: true });`);
    await page.waitForTimeout(300);
    const b = await bump();
    expect(await have()).toBe(n0 + 2);
    expect(b.pulse, 'giảm chuyển động: không phóng').toBe(0);
    expect(b.lit, 'khung sáng 300 ms').toBe(1);
  });

  test('AC-E1-3-11 · các pha ngày / sắp tối / hoàng hôn / đêm / bình minh: aria-label vòng có mm:ss', async ({ page }) => {
    await play(page, true, { width: 667, height: 375 });
    const el = page.getByTestId('clock');
    for (const [ms, re] of [
      [1000, /Ngày · còn \d+:\d\d/],
      [290_000, /Sắp tối · \d+:\d\d/],
      [310_000, /Trời tối dần.* \d+:\d\d/],
      [400_000, /Đêm · trời sáng sau \d+:\d\d/],
      [610_000, /Trời sáng dần.* \d+:\d\d/],
    ] as const) {
      await sim(page, `w.time = ${ms};`);
      await expect(el).toHaveAttribute('aria-label', re);
    }
  });

  test('AC-E1-3-17 · vòng ngày/đêm và chip cấp quái: aria-label, vùng chạm ≥ 44 px, chạm hiện hộp 1 câu ≤ 60, chạm ngoài đóng', async ({ page }) => {
    await play(page, false, { width: 667, height: 375 });
    const tip = page.getByTestId('machine-gauge-tip');
    for (const [id, re] of [
      ['clock', /\d+:\d\d/],
      ['mob-level', /^Cấp quái trong màn: \d+$/],
    ] as const) {
      const b = page.getByTestId(id);
      await expect(b).toHaveAttribute('aria-label', re);
      const bb = (await b.boundingBox())!;
      expect(bb.width, `${id} rộng`).toBeGreaterThanOrEqual(43.5);
      expect(bb.height, `${id} cao`).toBeGreaterThanOrEqual(43.5);
      await b.tap();
      await expect(tip).toBeVisible();
      const t = (await tip.textContent())!;
      expect(t.length).toBeGreaterThan(0);
      expect(t.length).toBeLessThanOrEqual(60);
      await page.mouse.click(330, 300);
      await expect(tip).toBeHidden();
    }
  });

  test('AC-E1-3-13 · cốt truyện và làng: mục tiêu có icon hoặc chữ cũ, không rỗng', async ({ page }) => {
    await play(page, false, { width: 667, height: 375 });
    expect(await page.evaluate(() => window.__mca!.load('gen:forest:e13|s=MQ01-01', 'guardian', 'e13'))).toBe(true);
    await page.waitForTimeout(800);
    expect((await hud(page, (h) => h.objective.text)).trim().length).toBeGreaterThan(0);
    expect(await hud(page, (h) => h.children.list.some((o) => o.getData?.('testid') === 'hud-stage' && /^📜/.test(o.text ?? '')))).toBe(true);
    await page.evaluate(() => window.__mca!.load('village', 'guardian', 'e13v'));
    await page.waitForTimeout(800);
    expect(await hud(page, (h) => h.objective.text)).toContain('🌲');
  });

  test('AC-E1-3-3/-4/-5/-6 · đồng hồ cỗ máy: không ★, vùng machine-gauge ≥ 44 px, hộp 1 câu ≤ 60 ký tự, dải dưới khung không cao hơn 0.9.2', async ({ page }) => {
    await newGameByKeyboard(page, 'Bo');
    const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); app.content.talents.live = true; return c.id;`);
    await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 12'); await app.runCheat('flag mastery:mage:set_nhay:3');`);
    await app(page, `await app.play('${id}', 'gen:forest:e13-g');`);
    await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
    await sim(page, `window.__mca.god(true); window.__mca.stress(5);`);
    await page.waitForTimeout(300);
    await sim(page, `const l = w.enemies.filter((x) => x.alive); const e = l[0]; const n = l[1]; n.pos = { x: e.pos.x + 48, y: e.pos.y }; n.prev = { ...n.pos }; w.hitEnemy(e, 5, { x: e.pos.x - 30, y: e.pos.y }, 0, 0, { seat: 0 });`);
    await expect.poll(async () => (await hud(page, (h) => h.gaugeInfo()))?.label ?? '').toMatch(/Cỗ máy Sét Nhảy: nhảy \d+ lần, 3 sao/);
    // -3: không ★ / ☆ trong chữ HUD và nhãn; -4: vùng chạm machine-gauge.
    const texts = await hud(page, (h) => h.children.list.map((o) => o.text ?? '').filter(Boolean));
    for (const t of texts) expect(t).not.toMatch(/[★☆]/);
    const btn = page.getByTestId('machine-gauge');
    await expect(btn).toHaveAttribute('aria-label', /Cỗ máy Sét Nhảy.*3 sao/);
    const bb = (await btn.boundingBox())!;
    expect(bb.width).toBeGreaterThanOrEqual(43.5);
    expect(bb.height).toBeGreaterThanOrEqual(43.5);
    // -6: đáy dải dưới khung nhân vật ≤ bản 0.9.2 (T + 129 + 18 đơn vị HUD), không cuộn.
    const rs = await hud(page, (h) => h.panelRects());
    const st = rs.find((r) => r.id === 'status')!.r;
    const g = (await hud(page, (h) => h.gaugeInfo()))!;
    expect(g.rect.y + g.rect.h - st.y).toBeLessThanOrEqual((147 * st.h) / 128 + 1);
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
    // -5: chạm → hộp 1 câu; chạm ngoài → đóng.
    await btn.tap();
    const tip = page.getByTestId('machine-gauge-tip');
    await expect(tip).toBeVisible();
    const line = (await tip.textContent())!;
    expect(line).toMatch(/^Sét Nhảy · .+/);
    expect(line.length).toBeLessThanOrEqual(60);
    await page.screenshot({ path: `${SHOTS}/e13-667x375-may-hop.png` });
    await page.mouse.click(330, 300);
    await expect(tip).toBeHidden();
    await btn.tap();
    await expect(tip).toBeVisible();
    await btn.tap();
    await expect(tip).toBeHidden();
    // quét 6 Lối: tên + " · " + mô tả ≤ 60 ký tự.
    const lens = await app<number[]>(page, `return app.content.engines.lanes.map((l) => (l.name + ' · ' + l.desc).length);`);
    expect(lens.length).toBe(6);
    expect(Math.max(...lens)).toBeLessThanOrEqual(60);
  });
});

// AC-E1-3-2 (tổ 2 bé): cần relay local. Số thẻ = số bạn trong ván (khung nhân vật của chính bé là thẻ "mình"); tổ 6 bé dùng ô `team6-*` (party_hud6).
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
test.describe('E1-3 tổ 2 bé', () => {
  test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5534/lan RELAY_PORT=5534');
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  test('AC-E1-3-2 · có team-strip, số thẻ = số bạn thật trong ván, bản đồ nhỏ dời xuống 34', async ({ browser }) => {
    test.setTimeout(240_000);
    const { startRelayServer } = await import('../../tools/relay/relay-server.mjs');
    const relay = await startRelayServer({ port: Number(process.env['RELAY_PORT'] ?? 5534), host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
    const mk = async (name: string) => {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await page.addInitScript((ids) => {
        localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
        localStorage.setItem('mca.partyGuide.seen', '1');
      }, ALL_TUTORIALS);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name);
      await submitCreate(page);
      await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
      return { ctx, page, name };
    };
    const enter = (p: { page: Page; name: string }, code?: string) =>
      p.page.evaluate(
        async ({ url, name, code }) => {
          const mod = '/src/net/session.ts';
          const { LanSession } = await import(/* @vite-ignore */ mod);
          const a = (window as unknown as { __mca: { app: Record<string, unknown> & { store: { set(p: object): void } } } }).__mca.app;
          const s = new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket as never, hero: { cls: 'guardian', g: 'm', lv: 1, n: name }, storage: localStorage });
          if (code) s.join(code);
          else s.create();
          for (let i = 0; i < 200 && !(s.room.phase === 'lobby' && s.room.code); i++) await new Promise((r) => setTimeout(r, 100));
          (window as unknown as { __s: unknown }).__s = s;
          a['lobbySess'] = s;
          a.store.set({ partyAutoOpen: true, screen: 'journeys' });
          return s.room.code ?? '';
        },
        { url: RELAY_URL, name: p.name, code },
      );
    const a = await mk('Bo');
    const b = await mk('Sua');
    const code = await enter(a);
    await enter(b, code);
    await expect(a.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 30_000 });
    await a.page.getByTestId('lobby-start').tap();
    for (const p of [a, b]) await p.page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, { timeout: 90_000 });
    await a.page.waitForTimeout(1500);
    const rs = await hud(a.page, (h) => h.panelRects());
    const heroes = await sim<number>(a.page, `return w.heroes.length;`);
    const strip = rs.find((r) => r.id === 'team-strip')!;
    expect(strip, 'có vùng team-strip').toBeDefined();
    expect(strip.cards).toBe(heroes - 1);
    const st = rs.find((r) => r.id === 'status')!.r;
    const mm = rs.find((r) => r.id === 'minimap')!.r;
    expect(Math.abs(mm.y - (st.y + (128 + 18 + 34) * (st.h / 128)))).toBeLessThan(1.5);
    const card = a.page.getByTestId('team-card').first();
    await expect(card).toHaveAttribute('aria-label', /^Bạn đồng đội 1: máu \d+%$/);
    const cb = (await card.boundingBox())!;
    expect(Math.min(cb.width, cb.height)).toBeGreaterThanOrEqual(43.5);
    await card.tap();
    const ct = (await a.page.getByTestId('machine-gauge-tip').textContent())!;
    expect(ct.length).toBeLessThanOrEqual(60);
    await a.page.screenshot({ path: `${SHOTS}/e13-to2-667x375.png` });
    await a.ctx.close();
    await b.ctx.close();
    await relay.close?.();
  });
});
