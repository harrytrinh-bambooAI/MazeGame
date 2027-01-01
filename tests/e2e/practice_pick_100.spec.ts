// K-260101-103 DN-12: nút «Thử» ở Bệ và ở Gợi ý Lối, màn «Chọn chiêu» D1/D2, ra thì về đúng chỗ, nhân vật thật y nguyên.
// K-260101-114: chạm thẻ nghề ở Bệ thì nạp sẵn hình, đổi ý / đóng thì trả; bé không bao giờ thấy khối thay thế. Cờ HERO_PICK_LIVE vẫn tắt trong mã.
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(900_000);
const SIZES = [[667, 375], [812, 375], [932, 430], [1180, 820]] as const;
const SHOTS = process.env['SHOT_DIR'];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const scene = (page: Page, level: string) => page.waitForFunction(`window.__mca?.maze()?.world?.level.id === '${level}' && window.__mca.maze().world.tick > 5 && window.__mca.maze().scene.isActive()`, undefined, { timeout: 240_000 });
const save = (page: Page) =>
  app(page, 'const v = app.service.view(app.store.get().charId); const { updatedAt, playtimeMs, ...c } = v.character; return { character: c, items: [...v.items.values()], stacks: [...v.stacks.values()] }');
const textures = (page: Page, cls: string) => page.evaluate((c) => window.__mca!.maze()!.textures.getTextureKeys().filter((k) => k.startsWith(`${c}_`)).length, cls);
/** Mỗi khung hình: ghi lại hình anh hùng đang vẽ ở cảnh đang chạy. */
const watchHero = (page: Page) =>
  page.evaluate(() => {
    const seen = ((window as unknown as { __seen: Set<string> }).__seen = new Set<string>());
    const f = () => {
      const m = window.__mca?.maze() as unknown as { scene: { isActive(): boolean }; heroView?: { sprite?: { active: boolean; texture?: { key: string } } } } | null;
      const s = m?.scene.isActive() ? m.heroView?.sprite : undefined;
      if (s?.active && s.texture) seen.add(s.texture.key);
      requestAnimationFrame(f);
    };
    f();
  });
const seenHero = (page: Page) => page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen]);
const noBlock = async (page: Page, label: string) => {
  const keys = await seenHero(page);
  expect(keys.filter((k) => !/^(guardian|ranger|mage|assassin|alchemist|beastmaster)_[mf]/.test(k)), label).toEqual([]);
  expect(keys.length, label).toBeGreaterThan(0);
};

async function start(page: Page, size: readonly [number, number]) {
  await page.setViewportSize({ width: size[0], height: size[1] });
  await page.addInitScript(() => {
    const p = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof p }).__pad = p;
    navigator.getGamepads = () => [p.connected ? (p as unknown as Gamepad) : null, null, null, null];
  });
  await newGameByKeyboard(page, 'Bao', { query: '&cls2&cls3&cls4&touch=1' });
  await waitForMaze(page);
  await app(page, `(await import('/src/domain/commands/heroCommands.ts')).HERO_GATE.live = true;`);
  await app(page, 'await app.endMaze(); app.standAtPad = true; await app.enterVillage(app.store.get().charId)');
  await scene(page, 'village');
  await app(page, 'await app.endMaze()'); // cảnh cũ có thể vừa lưu lượt dở lúc đang rời: bỏ, kẻo khoá đổi nghề
}
/** Nút ≥ 44 px, trong màn, không đè nhau, không cuộn, không trái tim. */
async function expectFits(page: Page, root: string, label: string) {
  const bad = await page.evaluate((sel) => {
    const el = document.querySelector<HTMLElement>(sel)!;
    const out: string[] = [];
    const rects = [...el.querySelectorAll<HTMLElement>('button')].map((e) => ({ id: `${e.dataset['testid']}:${e.dataset['skill'] ?? e.dataset['lane'] ?? ''}`, r: e.getBoundingClientRect() }));
    for (const { id, r } of rects) {
      if (r.width < 43.5 || r.height < 43.5) out.push(`${id} nhỏ ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
      if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`${id} ra ngoài màn`);
    }
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]!.r, b = rects[j]!.r;
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${rects[i]!.id} đè ${rects[j]!.id}`);
      }
    for (const s of [el, ...el.querySelectorAll<HTMLElement>('.prp, .prp-main, .prp-classes')])
      if (s.scrollHeight > s.clientHeight + 2 || s.scrollWidth > s.clientWidth + 2) out.push(`${s.className} tràn ${s.scrollWidth}×${s.scrollHeight} > ${s.clientWidth}×${s.clientHeight}`);
    if (document.body.textContent!.match(/[❤♥💗💖💙💚💛💜]/u)) out.push('có hình trái tim');
    return out;
  }, root);
  expect(bad, label).toEqual([]);
}
const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${SHOTS}/${name}.png`, caret: 'hide' });
};

test('không khối thay thế: vào phòng, ra phòng (cả khi mất mạng), đổi nghề', async ({ page, context }) => {
  await start(page, [667, 375]);
  await watchHero(page);
  for (const cls of ['ranger', 'mage']) {
    await app(page, `await app.enterPractice({ classId: '${cls}' })`);
    await scene(page, 'practice');
    await page.waitForTimeout(800);
  }
  await noBlock(page, 'vào phòng');
  await context.setOffline(true);
  await page.getByTestId('practice-exit').click();
  await scene(page, 'village');
  await page.waitForTimeout(1500);
  await noBlock(page, 'ra phòng lúc mất mạng');
  // Đổi sang nghề chưa từng tải lúc mất mạng: vẫn thấy một hình bé, không thấy khối.
  await app(page, `await app.endMaze(); await app.changeHero({ classId: 'assassin' })`);
  await page.waitForTimeout(8000);
  await scene(page, 'village');
  await noBlock(page, 'đổi nghề lúc mất mạng');
  await context.setOffline(false);
  await app(page, `await app.changeHero({ classId: 'ranger' })`);
  await page.waitForTimeout(3000);
  await scene(page, 'village');
  await page.waitForTimeout(1500);
  await noBlock(page, 'đổi nghề');
  expect(await page.evaluate(() => (window.__mca!.maze() as unknown as { heroView: { sprite: { texture: { key: string } } } }).heroView.sprite.texture.key)).toMatch(/^ranger_m/);
});

test('nạp sẵn hình khi chạm thẻ, trả khi đổi ý; «Thử» ở Bệ vào phòng rồi về đúng Bệ; D2 bằng bàn phím và tay cầm', async ({ page }) => {
  await start(page, [667, 375]);
  const before = await save(page);
  await app(page, 'app.openClassPad()');
  await page.getByTestId('dnp-class-ranger').click();
  await expect.poll(() => textures(page, 'ranger'), { timeout: 120_000 }).toBeGreaterThan(0);
  await page.getByTestId('dnp-class-mage').click();
  await expect.poll(() => textures(page, 'mage'), { timeout: 120_000 }).toBeGreaterThan(0);
  expect(await textures(page, 'ranger'), 'đổi ý thì trả').toBe(0);
  expect(await textures(page, 'guardian')).toBeGreaterThan(0);
  await page.getByTestId('dnp-close').click();
  await expect.poll(() => textures(page, 'mage'), { timeout: 60_000 }).toBe(0);

  await app(page, 'app.openClassPad()');
  await page.getByTestId('dnp-class-assassin').click();
  await page.getByTestId('dnp-try').click();
  await scene(page, 'practice');
  expect(await app(page, 'return app.service.view(app.store.get().charId).character.classId')).toBe('assassin');
  await expect(page.getByTestId('practice-exit')).toHaveText(/Về Làng/);
  // Bàn phím: E mở «Chọn chiêu», đi bằng mũi tên, Esc đóng.
  await page.keyboard.press('e');
  await expect(page.getByTestId('practicepick')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('prp-class-assassin')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset['testid'] ?? '')).not.toBe('prp-class-assassin');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('practicepick')).toHaveCount(0);
  // Tay cầm: R1 (Dùng) mở, ○ đóng.
  const tap = async (i: number) => {
    const set = (v: boolean) => page.evaluate(([n, p]) => Object.assign((window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } }).__pad.buttons[n as number]!, { pressed: p, value: p ? 1 : 0 }), [i, v] as const);
    await set(true);
    await page.waitForTimeout(300);
    await set(false);
    await page.waitForTimeout(300);
  };
  await page.evaluate(() => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = true));
  await page.waitForTimeout(600);
  await tap(5);
  await expect(page.getByTestId('practicepick')).toBeVisible({ timeout: 30_000 });
  await tap(1);
  await expect(page.getByTestId('practicepick')).toHaveCount(0);
  await page.evaluate(() => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = false));
  // Ra: về đúng Bệ, còn đang xem Sát Thủ; bản thật y nguyên.
  await page.getByTestId('practice-exit').click();
  await expect(page.getByTestId('classpad')).toBeVisible({ timeout: 120_000 });
  await expect(page.getByTestId('dnp-class-assassin')).toHaveAttribute('aria-checked', 'true');
  expect(await save(page)).toEqual(before);
});

test('Gợi ý Lối: «Thử» vào phòng với đúng Lối, ra thì về đúng màn Gợi ý', async ({ page }) => {
  await start(page, [667, 375]);
  await app(page, `await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: 'lv', level: 30 });`);
  const before = await save(page);
  await app(page, `await app.openBase(app.store.get().charId, 'bag')`);
  await page.getByRole('button', { name: /Sách/ }).first().click();
  await page.getByTestId('book-sub-talent').click();
  await page.getByTestId('lane-hint-open').click();
  await page.getByTestId('lane-hint-answer').first().click();
  await page.getByTestId('lane-hint-answer').first().click();
  const result = await page.getByTestId('lane-hint-result').innerText();
  await expectFits(page, '[data-testid="lane-hint"]', 'Gợi ý 667');
  await shot(page, 'hint-667');
  const lane = await page.getByTestId('lane-hint-try').nth(1).getAttribute('data-lane'); // Lối dự phòng: khác Lối đang dùng
  await page.getByTestId('lane-hint-try').nth(1).click();
  await scene(page, 'practice');
  await page.getByTestId('practice-pick').click();
  await expect(page.getByTestId(`prp-lane-${lane}`)).toHaveAttribute('aria-checked', 'true');
  await page.getByTestId('prp-close').click();
  await page.getByTestId('practice-exit').click();
  await expect(page.getByTestId('lane-hint-result')).toBeVisible({ timeout: 120_000 });
  expect(await page.getByTestId('lane-hint-result').innerText()).toBe(result);
  expect(await save(page)).toEqual(before);
});

for (const size of SIZES) {
  const [w] = size;
  test(`D1, D2 ${size[0]}×${size[1]}: đủ 6 nghề, chọn chiêu vào ô, giảm chuyển động`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await start(page, size);
    const before = await save(page);
    // AC 10-5: không hiệu ứng chạy, hình đứng ở một khung.
    const still = async (root: string) => {
      await expect(page.locator(`${root} .asprite.ph`)).toHaveCount(0, { timeout: 60_000 });
      await page.waitForTimeout(1000);
      const read = () => page.evaluate((sel) => ({ run: document.querySelector(sel)!.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length, frames: [...document.querySelectorAll(`${sel} [data-frame]`)].map((e) => (e as HTMLElement).dataset['frame']).join() }), root);
      const a = await read();
      await page.waitForTimeout(700);
      expect(await read(), root).toEqual(a);
      expect(a.run, root).toBe(0);
    };
    await app(page, 'app.openClassPad()');
    await still('[data-testid="classpad"]');
    await page.getByTestId('dnp-class-mage').click();
    await still('[data-testid="classpad"]');
    await page.getByTestId('dnp-try').click();
    await scene(page, 'practice');
    await shot(page, `D1-${w}`);
    await page.getByTestId('practice-pick').click();
    await still('[data-testid="practicepick"]');
    await shot(page, `D2-mo-${w}`);
    for (const cls of ['guardian', 'ranger', 'assassin', 'alchemist', 'beastmaster', 'mage']) {
      await page.getByTestId(`prp-class-${cls}`).click();
      await expect(page.getByTestId(`prp-class-${cls}`)).toHaveAttribute('aria-checked', 'true');
      await expectFits(page, '[data-testid="practicepick"]', `D2 ${cls} ${w}`);
    }
    // Đặt chiêu cuối kho (chưa mở ở cấp 1) vào ô 2.
    const skill = (await page.getByTestId('prp-skill').last().getAttribute('data-skill'))!;
    await page.getByTestId('prp-slot-2').click();
    await page.getByTestId('prp-skill').last().click();
    await expect(page.getByTestId('prp-slot-2')).toHaveAttribute('data-skill', skill);
    await shot(page, `D2-${w}`);
    await page.getByTestId('prp-go').click();
    await scene(page, 'practice');
    await expect.poll(() => page.evaluate(() => window.__mca!.maze()!.world.hero.skills.L?.id), { timeout: 60_000 }).toBe(skill);
    await page.getByTestId('practice-exit').click();
    await expect(page.getByTestId('classpad')).toBeVisible({ timeout: 120_000 });
    expect(await save(page)).toEqual(before);
  });
}
