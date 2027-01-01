// Kiểm tra tầm nhìn ngày/đêm bằng mắt + đo độ sáng ảnh chụp (bán kính, tâm, tường chắn).
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, submitCreate } from './helpers';

const OUT = process.env.VISION_OUT ?? 'test-results-vision';
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'] as const;

type Probe = { px: number; py: number; zoom: number; tile: number };

async function enter(page: Page, region: string, seed = 'vis1') {
  const id = `gen:${region}:${seed}`;
  await page.evaluate(async (levelId) => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, levelId);
  }, id);
  await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, id);
  // Dừng đồng hồ ngày/đêm: ta tự đặt thời gian.
  await page.waitForTimeout(300);
}

/** Tìm ô đặt anh hùng: 'room' = ô trống 7x7 xung quanh, 'corridor' = lối hẹp (2 bên là tường). */
async function findTile(page: Page, kind: 'room' | 'corridor' | 'corner'): Promise<{ tx: number; ty: number }> {
  return page.evaluate((k) => {
    const g = window.__mca!.maze()!.world.grid;
    const open = (x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h && !g.isSolid(x, y);
    for (const R of k === 'room' ? [3, 2, 1] : [0])
    for (let y = 4; y < g.h - 4; y++)
      for (let x = 4; x < g.w - 4; x++) {
        if (!open(x, y)) continue;
        if (k === 'room') {
          let ok = true;
          for (let dy = -R; dy <= R && ok; dy++) for (let dx = -R; dx <= R; dx++) if (!open(x + dx, y + dy)) { ok = false; break; }
          if (ok) return { tx: x, ty: y };
        } else if (k === 'corridor') {
          // lối ngang dài ≥ 9 ô, tường trên/dưới
          let ok = true;
          for (let dx = -4; dx <= 4; dx++) if (!open(x + dx, y) || open(x + dx, y - 1) || open(x + dx, y + 1)) { ok = false; break; }
          if (ok) return { tx: x, ty: y };
        } else {
          // sát góc tường: ô trống có tường ở trên và trái, trống phía dưới/phải ≥ 3
          if (!open(x, y - 1) && !open(x - 1, y) && open(x + 1, y) && open(x, y + 1) && open(x + 1, y + 1) && open(x + 2, y) && open(x, y + 2)) return { tx: x, ty: y };
        }
      }
    return { tx: -1, ty: -1 };
  }, kind);
}

async function place(page: Page, tx: number, ty: number, timeMs: number) {
  await page.evaluate(([x, y, t]) => {
    const m = window.__mca!.maze()!;
    m.world.time = t as number;
    window.__mca!.teleport(x as number, y as number);
    window.__mca!.setInput({ dx: 0, dy: 0 } as never);
  }, [tx, ty, timeMs]);
  // camera bám nhanh
  await page.evaluate(() => { const m = window.__mca!.maze()!; const c = m.cameras.main; const s = (m as unknown as { heroView: { sprite: { x: number; y: number } } }).heroView.sprite; c.centerOn(s.x, s.y); });
  await page.waitForTimeout(450);
}

async function heroScreen(page: Page): Promise<Probe> {
  return page.evaluate(() => {
    const m = window.__mca!.maze()!;
    const cam = m.cameras.main;
    const h = m.world.hero.pos;
    const canvas = document.querySelector('canvas')!;
    const r = canvas.getBoundingClientRect();
    const sx = (h.x - cam.worldView.x) * cam.zoom;
    const sy = (h.y - cam.worldView.y) * cam.zoom;
    // toạ độ pixel ảnh chụp (viewport) = rect + tỉ lệ canvas CSS/backing
    const k = r.width / canvas.width;
    return { px: r.left + sx * k, py: r.top + sy * k, zoom: cam.zoom * k, tile: 64 };
  });
}

/** Độ sáng trung bình (0..255) theo khoảng cách từ anh hùng (đơn vị ô) trên các tia; đọc từ ảnh chụp. */
async function ringProfile(page: Page, buf: Buffer, p: Probe, angles: number[], maxTiles = 12, step = 0.25) {
  const b64 = buf.toString('base64');
  return page.evaluate(async ([b, probe, ang, mt, st]) => {
    const pr = probe as Probe;
    const img = new Image();
    img.src = 'data:image/png;base64,' + b;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const sc = img.width / window.innerWidth;
    const out: Record<string, number[]> = {};
    for (const a of ang as number[]) {
      const row: number[] = [];
      for (let d = 0; d <= (mt as number); d += st as number) {
        const x = (pr.px + Math.cos(a) * d * pr.tile * pr.zoom) * sc;
        const y = (pr.py + Math.sin(a) * d * pr.tile * pr.zoom) * sc;
        if (x < 0 || y < 0 || x >= img.width - 1 || y >= img.height - 1) { row.push(-1); continue; }
        // trung bình 5x5
        const px = ctx.getImageData(Math.round(x) - 2, Math.round(y) - 2, 5, 5).data;
        let s = 0;
        for (let i = 0; i < px.length; i += 4) s += 0.299 * px[i]! + 0.587 * px[i + 1]! + 0.114 * px[i + 2]!;
        row.push(Math.round(s / (px.length / 4)));
      }
      out[String(a)] = row;
    }
    return out;
  }, [b64, p, angles, maxTiles, step] as const);
}

async function snap(page: Page, name: string) {
  const buf = await page.screenshot({ path: `${OUT}/${name}.png` });
  return buf;
}

const PHASES: [string, number][] = [['day', 120_000], ['dusk', 300_000 + 22_000], ['night', 300_000 + 120_000], ['dawn', 600_000 + 22_000]];

test.describe('Tầm nhìn ngày/đêm (ảnh chụp)', () => {
  test.setTimeout(600_000);

  for (const region of REGIONS) {
    test(`${region}: phòng / hành lang / góc tường × 4 pha`, async ({ page }) => {
      await newGameByKeyboard(page, 'Sang');
      await enter(page, region);
      for (const spot of ['room', 'corridor', 'corner'] as const) {
        const t = await findTile(page, spot);
        if (t.tx < 0) { console.log(region, spot, 'không có ô phù hợp'); continue; }
        for (const [name, time] of PHASES) {
          await place(page, t.tx, t.ty, time);
          const buf = await snap(page, `${region}-${spot}-${name}`);
          const p = await heroScreen(page);
          const info = await page.evaluate(() => { const w = window.__mca!.maze()!.world; return { r: w.visionRadius, n: +w.clock.nightness.toFixed(2), phase: w.clock.phase }; });
          const prof = await ringProfile(page, buf, p, [0, Math.PI], 10, 0.5);
          console.log(region, spot, name, JSON.stringify(info), 'E', prof['0']!.join(','), 'W', prof[String(Math.PI)]!.join(','));
        }
      }
    });
  }
});


async function login(page: Page, res: 1 | 2) {
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.addInitScript(() => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ['move', 'telegraph', 'loot', 'skillK', 'night', 'shop', 'autosell', 'workshop', 'pet', 'hazard'] })));
  await page.goto(`/?res=${res}`);
  await expect(page.getByTestId('register-name')).toBeFocused({ timeout: 30_000 });
  await page.keyboard.type('Sang');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
}

/** Độ mờ (0..255) của lớp tối tại một ô — đọc thẳng texture FogView. */
const fogAlpha = (page: Page, tx: number, ty: number) =>
  page.evaluate(([x, y]) => {
    const f = (window.__mca!.maze() as unknown as { fog: { tex: { context: CanvasRenderingContext2D } } }).fog;
    return f.tex.context.getImageData(x as number, y as number, 1, 1).data[3]!;
  }, [tx, ty]);

for (const res of [1, 2] as const) {
  test(`RES ${res}: vào màn là ban ngày 9 ô; đêm co 4,5 ô; tối dần theo khoảng cách (đo ảnh); lớp tối bám đúng ô anh hùng`, async ({ page }) => {
    await login(page, res);
    await enter(page, 'crystal_mine');
    // (a) Vừa vào màn = giữa ban ngày (trước đây là tầm nhìn đêm 4,5 ô trong khi HUD ghi "Ngày").
    const start = await page.evaluate(() => { const w = window.__mca!.maze()!.world; return { r: w.visionRadius, n: w.clock.nightness, phase: w.clock.phase }; });
    expect(start).toEqual({ r: 9, n: 0, phase: 'day' });

    const t = await findTile(page, 'room');
    // (b) Ảnh chụp: dọc tia hướng Đông, đêm tối hơn ngày ở mép tầm nhìn nhưng ngang nhau sát anh hùng.
    await place(page, t.tx, t.ty, 120_000);
    const day = await ringProfile(page, await snap(page, `res${res}-day`), await heroScreen(page), [0], 8, 0.5);
    await place(page, t.tx, t.ty, 300_000 + 120_000);
    const bufN = await snap(page, `res${res}-night`);
    const pN = await heroScreen(page);
    const night = await ringProfile(page, bufN, pN, [0], 8, 0.5);
    const d = day['0']!, n = night['0']!;
    const at = (a: number[], tiles: number) => a[Math.round(tiles / 0.5)]!;
    expect(at(n, 1.5) / at(d, 1.5)).toBeGreaterThan(0.6); // IN-46 / IN-07: gần bé vẫn rõ, nhưng có lớp phủ xanh đêm
    expect(at(n, 5.5) / at(d, 5.5)).toBeLessThan(0.6);
    // (c) Lớp tối: ô anh hùng trong, ô cách 7 ô (đêm) và ô chưa khám phá xa ngoài tầm gần như đen; ngày thì ô cách 7 ô vẫn sáng.
    expect(await fogAlpha(page, t.tx, t.ty)).toBeLessThanOrEqual(65); // IN-07: phủ 0,24 ≈ 61/255
    const far = await page.evaluate(([x, y]) => { const w = window.__mca!.maze()!.world; for (let dx = 6; dx < 20; dx++) { const tx = (x as number) + dx; if (tx < w.grid.w && !w.grid.isSolid(tx, y as number) && !w.vision.visible[(y as number) * w.grid.w + tx]) return tx; } return -1; }, [t.tx, t.ty]);
    if (far > 0) expect(await fogAlpha(page, far, t.ty)).toBeGreaterThan(150);
    // (d) Đổi giờ → lớp tối vẽ lại (đêm → ngày), tạm dừng/tiếp tục không làm hỏng.
    const aNight = await fogAlpha(page, t.tx + 4, t.ty);
    await page.evaluate(() => { window.__mca!.app.pause(); });
    await page.waitForTimeout(150);
    await page.evaluate(() => { window.__mca!.app.resume(); });
    await place(page, t.tx, t.ty, 120_000);
    const aDay = await fogAlpha(page, t.tx + 4, t.ty);
    expect(aDay).toBeLessThanOrEqual(aNight);
    // (e) Dịch tới nơi khác (như hồi sinh ở dấu an toàn): vùng sáng chuyển theo, ô cũ không còn sáng giả.
    const t2 = await findTile(page, 'corner');
    await place(page, t2.tx, t2.ty, 300_000 + 120_000);
    expect(await fogAlpha(page, t2.tx, t2.ty)).toBeLessThanOrEqual(65);
  });
}

test('quái: hiện đúng khi trong tầm nhìn, ẩn khi ngoài tầm (khớp với mô phỏng) — đêm, đèn trụ và vùng sương', async ({ page }) => {
  test.setTimeout(180_000);
  await login(page, 1);
  for (const region of ['forest', 'mist_swamp'] as const) {
    await enter(page, region, 'vis2');
    await page.evaluate(() => window.__mca!.god(true));
    const t = await findTile(page, 'room');
    await place(page, t.tx, t.ty, 300_000 + 120_000);
    // Mỗi hướng cách 2 ô và 6–7 ô (ô trống gần nhất).
    await page.evaluate(([x, y]) => {
      const w = window.__mca!.maze()!.world;
      const id = region_enemy(w);
      function region_enemy(ww: typeof w) { return ww.level.regionId === 'forest' ? 'moss_wolf' : 'leaf_beetle'; }
      for (const dist of [2, 3, 6, 7, 8]) for (const sgn of [-1, 1]) {
        for (let dy = 0; dy < 6; dy++) {
          const tx = (x as number) + sgn * dist;
          const ty = (y as number) + dy;
          if (tx > 0 && tx < w.grid.w - 1 && !w.grid.isSolid(tx, ty)) { w.spawnEnemy(id, tx, ty); break; }
        }
      }
    }, [t.tx, t.ty]);
    // Quái hiện dần 20 % mỗi khung: chờ theo khung (8 khung = 83 %), không theo ms, để máy chậm cũng đo đúng.
    await page.evaluate(() => new Promise<void>((done) => { let n = 0; const f = () => (++n >= 8 ? done() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
    const rows = await page.evaluate(() => {
      const m = window.__mca!.maze()! as unknown as { enemyViews: Map<number, { sprite: { alpha: number }; enemy: { state: string; hidden: boolean; pos: { x: number; y: number } } }>; world: import('@/sim/world').World };
      const w = m.world;
      return [...m.enemyViews.values()].map((v) => ({ vis: w.vision.isVisible(v.enemy.pos.x, v.enemy.pos.y), alpha: v.sprite.alpha, st: v.enemy.state, hid: v.enemy.hidden, d: Math.hypot(v.enemy.pos.x - w.hero.pos.x, v.enemy.pos.y - w.hero.pos.y) / 64 }));
    });
    console.log(region, JSON.stringify(rows.map((r) => [r.d.toFixed(1), r.vis, r.alpha.toFixed(2), r.st])));
    expect(rows.length).toBeGreaterThan(3);
    for (const r of rows) {
      if (r.hid || r.st === 'telegraph' || r.st === 'attack') continue;
      if (r.vis) expect(r.alpha).toBeGreaterThan(0.7);
      else expect(r.alpha).toBeLessThan(0.2);
    }
    // Đêm: quái xa hơn tầm 5 ô (không có đèn) phải ẩn.
    for (const r of rows) if (r.d > 5.6 && r.st !== 'telegraph' && r.st !== 'attack') expect(r.vis).toBe(false);
    await snap(page, `enemies-${region}-night`);
  }
});
