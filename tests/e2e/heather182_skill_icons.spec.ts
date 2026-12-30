import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// Heather K-251227-182 · icon riêng cho mọi chiêu (gồm 22 biến thể dạng 2 `_v1`): ô chiêu trong trận hiện đúng khung `icons_skills/<id>`.
// Mobile 667×375 (nút cảm ứng) · Web 1920×1080 (nhãn phím J K L ␣, cắm tay cầm → ✕ ○ □ △). Ảnh: Docs/qa/heather-skill-icons-all/e2e.
const OUT = 'Docs/qa/heather-skill-icons-all/e2e';
test.setTimeout(150_000);
const CASES: { tag: string; cls: string; ids: [string, string, string] }[] = [
  { tag: 'hove-bua-v1', cls: 'guardian', ids: ['kit_guardian_kim_10_hammer_v1', 'kit_guardian_tho_20_hammer_v1', 'kit_guardian_kim_50_hammer'] },
  { tag: 'phuthuy-gay2tay-v1', cls: 'mage', ids: ['kit_mage_lua_10_scepter_v1', 'kit_mage_bang_20_scepter_v1', 'kit_mage_set_50_scepter'] },
  { tag: 'xathu-sung-no-v1', cls: 'ranger', ids: ['kit_ranger_gio_10_gun_v1', 'kit_ranger_thucvat_20_crossbow_v1', 'kit_ranger_gio_20_beam_cannon_v1'] },
  { tag: 'goc', cls: 'guardian', ids: ['kit_guardian_kim_10', 'kit_guardian_tho_20', 'star_shield_1_v'] },
];

async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}

async function enter(page: Page, cls: string, ids: string[]) {
  await installPad(page);
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
  await page.evaluate(async (c) => {
    const app = window.__mca!.app;
    const ch = await app.createCharacter({ name: 'Kem', classId: c as 'mage', gender: 'male' });
    await app.service.dispatch({ type: 'dev.grant', charId: ch.id, requestId: crypto.randomUUID(), exp: 50_000_000 });
    await app.play(ch.id, 'gen:forest:hk182');
  }, cls);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:hk182', null, { timeout: 30_000 });
  await waitForMaze(page);
  page.on('pageerror', (e) => console.log('HK182 pageerror', e.message));
  await page.evaluate(() => window.__mca!.god(true)); // chỉ chụp icon: không để quái làm hết màn
  // Gắn thẳng 3 chiêu cần soi vào ô K/L/␣ (chỉ để chụp icon; luật chọn chiêu đã có test riêng).
  await page.evaluate((list) => {
    const app = window.__mca!.app as unknown as { content: { skills: Map<string, unknown>; classKit: { skills: { id: string }[]; weaponSkills: { id: string }[] } } };
    const all = [...app.content.skills.values(), ...app.content.classKit.skills, ...app.content.classKit.weaponSkills] as { id: string }[];
    const w = window.__mca!.maze()!.world as unknown as { hero: { skills: Record<string, unknown>; mana: number } };
    const picks = list.map((id) => { const sk = all.find((s) => s.id === id); if (!sk) throw new Error('thiếu chiêu ' + id); return sk; });
    // Bộ chiêu được áp lại từ nhân vật theo nhịp → giữ ghim mỗi khung (chỉ trong test chụp icon).
    const pin = () => { (['K', 'L', 'SPACE'] as const).forEach((k, i) => (w.hero.skills[k] = picks[i])); w.hero.mana = 9999; requestAnimationFrame(pin); };
    pin();
  }, ids);
  await page.waitForTimeout(1500);
}

/** Khung icon đang hiện ở ô HUD (Phaser) và nút cảm ứng (DOM). */
const shown = (page: Page) =>
  page.evaluate(() => {
    const h = window.__mca!.hud() as unknown as Record<string, unknown> & { slotIcons: Map<unknown, { id: string | null; img: { visible: boolean } | null }>; touchUi: { slots: Map<string, { icon: string }> } | null };
    const hud = (['skillK', 'skillL', 'skillSp'] as const).map((n) => { const c = h[n] as { list: { text?: string }[] }; const e = h.slotIcons.get(c); return { id: e?.id ?? null, img: !!e?.img?.visible, label: (c.list[1] as { text: string }).text }; });
    const touch = h.touchUi ? (['K', 'L', 'SPACE'] as const).map((k) => h.touchUi!.slots.get(k)?.icon ?? null) : null;
    return { hud, touch };
  });

for (const c of CASES) {
  test(`mobile 667×375 cảm ứng · ${c.tag}`, async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await enter(page, c.cls, c.ids);
    await page.waitForFunction(() => (window.__mca!.state() as { screen: string }).screen === 'playing', null, { timeout: 20_000 });
    await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
    await expect(page.getByTestId('touch-controls')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(1200);
    const s = await shown(page);
    console.log('HK182', c.tag, 'touch', JSON.stringify(s.touch));
    expect(s.touch).toEqual(c.ids);
    const sizes = await page.evaluate(() => [...document.querySelectorAll('.touch-controls .has-icon')].map((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    expect(sizes.length).toBeGreaterThanOrEqual(3);
    expect(Math.min(...sizes), 'nút chiêu ≥ 44 px').toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'không cuộn dọc').toBe(true);
    await page.screenshot({ path: `${OUT}/m667-${c.tag}.png` });
  });

  test(`web 1920×1080 phím + tay cầm · ${c.tag}`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await enter(page, c.cls, c.ids);
    await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'off' }));
    await page.waitForTimeout(800);
    let s = await shown(page);
    console.log('HK182', c.tag, 'key', JSON.stringify(s.hud));
    expect(s.hud.map((x) => x.id)).toEqual(c.ids);
    expect(s.hud.every((x) => x.img), 'icon hiện').toBe(true);
    expect(s.hud.map((x) => x.label)).toEqual(['K', 'L', '␣']);
    await page.screenshot({ path: `${OUT}/w1920-phim-${c.tag}.png` });
    await page.evaluate(() => ((window as unknown as { __pad: { connected: boolean } }).__pad.connected = true));
    await expect.poll(async () => (await shown(page)).hud.map((x) => x.label).join(' '), { timeout: 5000 }).toBe('○ □ △');
    s = await shown(page);
    expect(s.hud.map((x) => x.id)).toEqual(c.ids);
    await page.screenshot({ path: `${OUT}/w1920-taycam-${c.tag}.png` });
  });
}
