import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// US-090-9/10 · chuỗi Lời Nhắn L1–L5 (TC-090-10-6, 10-7, 10-12, X-16). Cờ `questChains.live` bật trong trang (mặc định tắt).
test.setTimeout(240_000);

/** Vùng chơi ván của bước 1, 2, 3 mỗi chuỗi (bước ở làng chơi ở vùng đích). */
const PLAY: Record<string, string[]> = {
  L1: ['forest', 'forest', 'forest'],
  L2: ['forest', 'crystal_mine', 'forest'],
  L3: ['crystal_mine', 'mist_swamp', 'crystal_mine'],
  L4: ['mist_swamp', 'gear_citadel', 'mist_swamp'],
  L5: ['gear_citadel', 'sun_moon_castle', 'sun_moon_castle'],
};
const VARIANT: Record<string, string[]> = {
  L1: ['find_key', 'trap_corridor', 'find_key'],
  L2: ['trap_corridor', 'escort', 'trap_corridor'],
  L3: ['find_key', 'find_key', 'find_key'],
  L4: ['trap_corridor', 'stabilize', 'trap_corridor'],
  L5: ['trap_corridor', 'trap_corridor', 'trap_corridor'],
};

async function start(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Chuoi');
  await page.evaluate(() => {
    window.__mca!.app.content.questChains.live = true;
  });
  return errors;
}
const cheat = (page: Page, ops: unknown[]) => page.evaluate((o) => window.__mca!.app.cmd('cheat.apply', { ops: o }), ops);
const flags = (page: Page) => page.evaluate(() => Object.keys(window.__mca!.app.character!.flags).filter((f) => f.startsWith('qchain:') || f.startsWith('title:')));

/** Vào ván mới ở vùng (do newMazeId chọn), trả bước chuỗi của ván và mẫu nhiệm vụ đầu. */
async function enter(page: Page, region: string) {
  const id = await page.evaluate(async (r) => {
    const a = window.__mca!.app;
    const levelId = a.newMazeId(r);
    await a.play(a.character!.id, levelId);
    return levelId;
  }, region);
  await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l || window.__mca?.app.store.get().levelId === l, id, { timeout: 60_000 });
  await page.waitForFunction(() => !!window.__mca?.maze()?.world.quests.length, null, { timeout: 30_000 });
  return id;
}

/** Làm xong nhiệm vụ đầu của ván (sự kiện questComplete như sim phát) rồi thắng ván. */
async function finish(page: Page, win: boolean) {
  await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    const q = w.quests[0]!;
    w.emit({ type: 'questComplete', questId: q.group?.id ?? q.id, templateId: q.group?.templateId ?? q.templateId, difficulty: q.difficulty, name: q.name, seat: 0, credit: [0] });
  });
  if (!win) return;
  await page.evaluate(() => window.__mca!.app.bus.emit('cheat', { op: 'win' }));
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('victory');
}

test('TC-090-10-6/7/12 · làm L1..L5 từng bước (thắng ván): cờ qchain ghi tuần tự, thưởng một lần, cosmetic L5', async ({ page }) => {
  const errors = await start(page);
  await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }, { op: 'regions' }]);
  for (const id of Object.keys(PLAY)) {
    for (let step = 1; step <= 3; step++) {
      await enter(page, PLAY[id]![step - 1]!);
      const first = await page.evaluate(() => window.__mca!.maze()!.world.quests[0]!.group?.templateId ?? window.__mca!.maze()!.world.quests[0]!.templateId);
      expect(first, `${id}:${step} mẫu bước`).toBe(VARIANT[id]![step - 1]);
      const before = await page.evaluate(() => window.__mca!.app.character!.gold);
      await finish(page, true);
      await expect.poll(() => flags(page), `${id}:${step} cờ`).toContain(`qchain:${id}:${step}`);
      expect(await page.evaluate(() => window.__mca!.app.character!.gold)).toBeGreaterThan(before);
      if (step < 3) expect(await flags(page)).not.toContain(`qchain:${id}:${step + 1}`);
    }
  }
  const f = await flags(page);
  expect(f.filter((x) => x.startsWith('qchain:')).sort()).toEqual(Object.keys(PLAY).flatMap((id) => [1, 2, 3].map((s) => `qchain:${id}:${s}`)).sort());
  expect(f).toContain('title:nguoi_chuyen_thu');
  // Làm lại: không còn bước chuỗi nào, không cờ mới.
  await enter(page, 'forest');
  const names = await page.evaluate(() => window.__mca!.maze()!.world.quests.map((q) => q.group?.templateId ?? q.templateId));
  expect(names.length).toBeGreaterThan(0);
  expect(await flags(page)).toEqual(f);
  expect(errors).toEqual([]);
});

test('AC-090-8-4 · làm xong nhiệm vụ nhưng không thắng ván: không ghi cờ, bước vẫn mở lại', async ({ page }) => {
  const errors = await start(page);
  await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }]);
  await enter(page, 'forest');
  expect(await page.evaluate(() => window.__mca!.maze()!.world.quests[0]!.group?.templateId ?? window.__mca!.maze()!.world.quests[0]!.templateId)).toBe('find_key');
  await finish(page, false);
  await page.waitForTimeout(500);
  expect(await flags(page)).toEqual([]);
  await enter(page, 'forest');
  expect(await page.evaluate(() => window.__mca!.maze()!.world.quests[0]!.group?.templateId ?? window.__mca!.maze()!.world.quests[0]!.templateId)).toBe('find_key'); // vẫn bước 1
  expect(errors).toEqual([]);
});

test('TC-090-X-16 · chuỗi mở dần theo mốc thật: MQ01-01 → hạ boss Rừng/Mỏ/Đầm/Thành Cổ', async ({ page }) => {
  const errors = await start(page);
  const open = () =>
    page.evaluate(async () => {
      const path = '/src/domain/quest/chain.ts'; // vite dev phục vụ mã nguồn
      const m = (await import(/* @vite-ignore */ path)) as typeof import('../../src/domain/quest/chain');
      const a = window.__mca!.app;
      return a.content.questChains.chains.filter((c) => m.nextStep(a.content, a.character!, c.id) !== null).map((c) => c.id);
    });
  expect(await open()).toEqual([]);
  await cheat(page, [{ op: 'flag', flag: 'story:MQ01-01' }]);
  expect(await open()).toEqual(['L1']);
  const route: [string, string, string][] = [['moss_bear', 'crystal_mine', 'L2'], ['crystal_crab', 'mist_swamp', 'L3'], ['giant_mushroom', 'gear_citadel', 'L4'], ['mech_knight', 'sun_moon_castle', 'L5']];
  const want = ['L1'];
  for (const [boss, next, chain] of route) {
    await cheat(page, [{ op: 'flag', flag: `boss:${boss}` }, { op: 'flag', flag: `region_gate:${next}` }]);
    expect(await open(), `trước khi rời ${next}`).toEqual(want); // cờ chờ chưa mở vùng
    await page.evaluate(() => window.__mca!.app.cmd('region.leave', { confirm: true }));
    want.push(chain);
    expect(await open(), `sau khi mở ${next}`).toEqual(want);
  }
  expect(errors).toEqual([]);
});
