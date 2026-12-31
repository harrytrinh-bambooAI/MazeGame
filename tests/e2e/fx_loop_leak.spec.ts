import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251231-751: hiệu ứng lặp của cỗ máy / chiêu phải tự xoá, không chồng dần trong cả ván.
// Khung điện thoại ngang: vẽ phần mềm nhẹ hơn, ca chạy nhanh hơn.
test.use({ viewport: { width: 667, height: 375 } });

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

async function play(page: Page) {
  await newGameByKeyboard(page, 'Bo');
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); return c.id;`);
  await app(page, `await app.play('${id}', 'gen:forest:k751');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
}

/** Trong trang: đòn cỗ máy 6 Lối × T0..T4 và mọi chiêu có hình của các nghề, gọi đúng cửa vẽ mà MazeScene dùng. */
const DRIVE = `
  const { engineStyleOf } = await import(/* @vite-ignore */ ['', 'src', 'game', 'view', 'engineFxView.ts'].join('/'));
  const m = window.__mca.maze();
  const c = window.__mca.app.content;
  const h = m.world.heroes[0].pos;
  const base = engineStyleOf(c, 'guardian');
  const combos = c.engines.lanes.flatMap((l) => [0, 1, 2, 3, 4].map((tier) => ({ id: l.id + ' T' + tier, st: { ...base, tier, element: l.element, fxPrefix: c.engines.elementStyles[l.element].fxPrefix, lane: l.fx && { color2: l.fx.color2, shape: l.fx.shape } } })));
  const hit = (k) => m.engineFx.hit({ uid: 1, damage: 5, x: h.x, y: h.y }, combos[k % combos.length].st, performance.now());
  const skills = [...c.classKit.skills, ...c.classKit.weaponSkills].filter((s) => s.params.fx);
  const cast = (s) => {
    const ms = Number(s.params.durationMs ?? 0);
    const ev = { x: h.x, y: h.y, radius: 80, ms: Math.min(ms, 2000), fx: s.params.fx };
    if (ms > 0) m.fx.skillZone(ev); else m.fx.skillStrike(ev);
  };
  const loopKeys = () => m.children.list.filter((o) => o.type === 'Sprite' && o.anims?.currentAnim?.repeat === -1 && /^fx_(skills|weapons)/.test(o.anims.currentAnim.key));
  const before = new Set(loopKeys());
  const left = () => loopKeys().filter((o) => !before.has(o));
  const shapes = () => m.children.list.filter((o) => o.type === 'Sprite' || o.type === 'Graphics').length;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // Máy vẽ phần mềm (tải cao) có khung > 0,5 s thì Phaser chỉ tính 33 ms: chờ theo đồng hồ tween, không theo đồng hồ thật.
  const gameWait = (ms) => new Promise((r) => m.tweens.add({ targets: { t: 0 }, t: 1, duration: ms, onComplete: r }));
`;

test('mỗi Lối × tầng và mỗi chiêu: sau 4 giây (giờ game) không còn hình lặp nào', async ({ page }) => {
  test.setTimeout(480_000);
  await play(page);
  const r = (await page.evaluate(`(async () => { ${DRIVE}
    const rows = [];
    for (let k = 0; k < combos.length; k++) {
      const seen = new Set(left());
      for (let i = 0; i < 5; i++) { hit(k); await sleep(130); }
      rows.push({ id: combos[k].id, made: left().filter((o) => !seen.has(o)) });
    }
    for (const s of skills) {
      const seen = new Set(left());
      cast(s);
      rows.push({ id: s.id, made: left().filter((o) => !seen.has(o)) });
    }
    await gameWait(4000);
    return { combos: rows.length, leak: rows.map((x) => [x.id, x.made.filter((o) => o.active).length]).filter((x) => x[1] > 0), total: left().length };
  })()`)) as { combos: number; leak: [string, number][]; total: number };
  console.log('SAU 4 s', JSON.stringify(r));
  expect(r.leak).toEqual([]);
  expect(r.total).toBe(0);
});

test('đánh liên tục 30 giây: số đối tượng hiển thị không tăng dần', async ({ page }) => {
  test.setTimeout(150_000);
  await play(page);
  const seconds = Number(process.env['FX_SECONDS'] ?? 30);
  const r = (await page.evaluate(`(async () => { ${DRIVE}
    const start = shapes();
    const marks = [];
    let n = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < ${seconds} * 1000) {
      hit(n);
      if (n % 4 === 0) cast(skills[(n / 4) % skills.length]);
      n++;
      await sleep(200);
      const s = Math.floor((performance.now() - t0) / 10000);
      if (s > marks.length) marks.push({ loop: left().length, shapes: shapes() });
    }
    const end = { loop: left().length, shapes: shapes() };
    await gameWait(4000);
    return { hits: n, start, marks, end, after: { loop: left().length, shapes: shapes() } };
  })()`)) as { hits: number; start: number; marks: { loop: number; shapes: number }[]; end: { loop: number }; after: { loop: number; shapes: number } };
  console.log(`${seconds} s`, JSON.stringify(r));
  // Trong lúc đánh chỉ còn hình của vài đòn / vùng gần nhất; dừng tay thì về 0.
  expect(r.end.loop).toBeLessThanOrEqual(12);
  expect(r.after.loop).toBe(0);
  expect(r.after.shapes).toBeLessThanOrEqual(r.start + 10);
});
