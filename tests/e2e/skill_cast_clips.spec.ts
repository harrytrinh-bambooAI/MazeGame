import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// Dom K-251227-180: 5 vũ khí từng mượn đòn đánh thường lúc tung chiêu nay có clip thân riêng skill_*.
// Tung 1 chiêu cho mỗi vũ khí bằng 3 cách: CẢM ỨNG (nút chiêu, 667×375), BÀN PHÍM (phím K, 1920×1080), TAY CẦM (○ = K, giả lập Gamepad API).
const WEAPONS = [
  ['guardian', 'hammer', 'skill_hammer'],
  ['mage', 'scepter', 'skill_scepter'],
  ['ranger', 'gun', 'skill_gun'],
  ['ranger', 'crossbow', 'skill_crossbow'],
  ['ranger', 'beam_cannon', 'skill_cannon'],
] as const;
const MODES = [
  { mode: 'touch', w: 667, h: 375 },
  { mode: 'keyboard', w: 1920, h: 1080 },
  { mode: 'gamepad', w: 1920, h: 1080 },
] as const;
test.setTimeout(240_000);

async function installPad(page: Page) {
  await page.addInitScript(() => {
    const pad = { id: 'Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad.connected ? (pad as unknown as Gamepad) : null, null, null, null];
  });
}
async function padCircle(page: Page) {
  const set = (v: boolean) => page.evaluate((p) => { const w = window as unknown as { __pad: { connected: boolean; buttons: { pressed: boolean; value: number }[] } }; w.__pad.connected = true; w.__pad.buttons[1]!.pressed = p; w.__pad.buttons[1]!.value = p ? 1 : 0; }, v);
  await set(true);
  await page.waitForTimeout(150);
  await set(false);
}
const simWait = async (page: Page, ms: number) => {
  const t0 = (await page.evaluate(`window.__mca.maze().world.time`)) as number;
  await page.waitForFunction(`window.__mca.maze().world.time >= ${t0 + ms}`, null, { timeout: 40_000 });
};

/** Ép vũ khí mỗi khung, gán chiêu vào K (không phải khiên), nạp mana; ghi tên mọi clip thân anh hùng đã phát. */
async function arm(page: Page, weapon: string) {
  await page.evaluate(`(() => { const m = window.__mca.maze(); const w = m.world; const h = w.hero;
    h.weapon = '${weapon}'; window.__w = '${weapon}'; h.hp = h.maxHp; h.maxMana = 999; h.mana = 999;
    h.skills.K = { ...window.__mca.app.content.classKit.skills.find((x) => x.id === 'kit_ranger_gio_20'), weapon: '${weapon}' }; /* K-199: chiêu mốc khóa theo vũ khí, gắn đúng vũ khí đang ép */
    h.cooldownUntil.K = 0; h.state !== 'idle' && h.setState('idle', w.time); window.__seen = new Set();
    if (!window.__hooked) { window.__hooked = true; m.events.on('postupdate', () => { const mm = window.__mca.maze(); if (!mm) return; mm.world.hero.weapon = window.__w;
      for (const o of mm.children.list) { const k = o.anims && o.anims.currentAnim && o.anims.currentAnim.key; if (k && /^(guardian|mage|ranger)_[mf]\\./.test(k)) window.__seen.add(k.replace(/^\\w+_[mf]\\./, '')); } }); } })()`);
}

for (const { mode, w, h } of MODES) {
  test.describe(`${mode} ${w}×${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: mode === 'touch' });
    test(`mỗi vũ khí tung chiêu bằng ${mode} → clip thân skill_*`, async ({ page }) => {
      page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 300)));
      await skipTutorials(page);
      if (mode === 'gamepad') await installPad(page);
      await page.goto('/?res=1');
      await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title'); // chờ boot xong: boot đặt screen='title' sau cùng, play sớm bị đè mất 'playing'
      let cls = '';
      for (const [classId, weapon, clip] of WEAPONS) {
        if (classId !== cls) {
          cls = classId;
          const lvl = `gen:forest:scc-${classId}`;
          await page.evaluate(async ([c, l]) => {
            const app = window.__mca!.app;
            const ch = await app.createCharacter({ name: `Sc${c!.slice(0, 3)}`, classId: c as 'ranger', gender: 'male' });
            await app.play(ch.id, l!);
          }, [classId, lvl]);
          await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, lvl);
          await waitForMaze(page);
          await page.evaluate(`window.__hooked = false`);
          if (mode === 'touch') await page.evaluate(() => window.__mca!.app.updateSettings({ touchControls: 'on' }));
        }
        await arm(page, weapon);
        await simWait(page, 200);
        if (mode === 'touch') await page.getByTestId('touch-k').tap();
        else if (mode === 'keyboard') await page.keyboard.press('k');
        else await padCircle(page);
        await simWait(page, 330);
        await page.screenshot({ path: `Docs/qa/dom-skill-cast/ingame-${mode}-${w}-${weapon}.png` });
        await simWait(page, 500);
        const seen = (await page.evaluate(`[...window.__seen]`)) as string[];
        expect(seen, `${weapon} ${mode}: ${seen.join(',')}`).toEqual(expect.arrayContaining([expect.stringMatching(new RegExp(`^${clip}\\.`))]));
      }
    });
  });
}
