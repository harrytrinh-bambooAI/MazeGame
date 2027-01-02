// K-260101-123: lỗi Ben tìm ở Phòng Thử (K-260101-116 B-1..B-4, C-2, D-1, D-3). Mỗi bài khẳng định hành vi đúng.
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { App } from '@/app/App';
import { talentLaneOf } from '@/domain/character/talents';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { PRACTICE_ID } from '@/sim/practice';

const LOCKED = [...HERO_GATE.locked];
const MAZE = 'gen:forest:s1|t=forest_path|d=medium';
beforeAll(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
});
afterAll(() => vi.unstubAllGlobals());
afterEach(() => {
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

async function setup() {
  const storage = new MemoryStorage();
  const service = new LocalGameService(storage, content, { allowDev: true, now });
  await service.init();
  const c = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'male' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  HERO_GATE.live = true;
  HERO_GATE.locked.clear();
  app.updateSettings({ autoEquip: false });
  await app.refreshCharacters();
  const starts: string[] = [];
  app.bus.on('startLevel', (e) => starts.push(e.levelId));
  await app.enterVillage(c.id);
  const commit = storage.commit.bind(storage);
  const gate = { slow: false, free: () => {} };
  storage.commit = (async (ch: never) => {
    if (gate.slow) {
      gate.slow = false;
      await new Promise<void>((r) => (gate.free = r));
    }
    return commit(ch);
  }) as never;
  return { app, service, storage, id: c.id, starts, gate };
}
const tick = () => new Promise((r) => setTimeout(r, 5));
const sceneOpen = (open: boolean) => ({ open: () => open, settle: async () => {} });

describe('K-260101-123 · Phòng Thử', () => {
  it('B-1: ⭐ Thuần Thục của ván vừa xong được ghi trước khi chế độ thử bật', async () => {
    const t = await setup();
    await t.service.dispatch({ type: 'dev.grant', charId: t.id, requestId: 'g', exp: 5e7 } as never);
    await t.app.play(t.id, MAZE);
    // Đúng việc cảnh mê cung làm (MazeScene: payMastery) — trình duyệt thật kiểm ở e2e practice_fix_123.
    let hits = 1e6;
    t.app.sceneRun = {
      open: () => false,
      settle: async () => {
        const ch = t.app.character!;
        const lane = hits > 0 ? talentLaneOf(t.app.content, ch.classId, ch.flags) : undefined;
        const n = hits;
        hits = 0;
        if (lane) await t.app.cmd('talent.mastery', { counts: { [lane]: n } });
      },
    };
    t.app.openJourneys('forest');
    await t.app.openBase(t.id);
    expect(await t.app.enterPractice({ classId: 'guardian' })).toBe(true);
    await t.app.exitPractice();
    expect(Object.keys(t.service.view(t.id)!.character.flags).filter((f) => f.startsWith('mastery:'))).toHaveLength(1);
    const src = readFileSync('src/game/scenes/MazeScene.ts', 'utf8');
    expect(src).toContain('const run = { open: () => !this.finished && !this.isVillage && !this.isPractice, settle: payMastery };');
    expect(src).toContain('void payMastery();');
  });

  it('B-2: ván còn dở (balo / Căn cứ mở phía trên) thì từ chối, không dựng phòng', async () => {
    const t = await setup();
    await t.app.play(t.id, MAZE);
    t.app.sceneRun = sceneOpen(true);
    for (const open of [() => t.app.openBag(), () => void t.app.openBase(t.id)]) {
      open();
      await tick();
      expect(await t.app.enterPractice({ classId: 'mage' })).toBe(false);
    }
    expect([t.service.inTrial, t.starts.at(-1)]).toEqual([false, MAZE]);
  });

  it('B-3: chạm Thử lúc ván thật đang mở → ván bắt đầu với chế độ thử tắt', async () => {
    const t = await setup();
    const open = t.service.openCharacter.bind(t.service);
    let free = () => {};
    t.service.openCharacter = (async (id: string) => {
      t.service.openCharacter = open;
      await new Promise<void>((r) => (free = r));
      return open(id);
    }) as never;
    const going = t.app.play(t.id, MAZE);
    await tick();
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(false);
    free();
    await going;
    expect([t.service.inTrial, t.app.inPractice, t.starts.at(-1)]).toEqual([false, false, MAZE]);
  });

  it('B-3: chế độ thử lọt vào giữa chừng vẫn bị tắt trước khi dựng cảnh thật', async () => {
    const t = await setup();
    await t.app.saveMaze(MAZE, 'r0', { x: 1 });
    t.gate.slow = true;
    const going = t.app.play(t.id, 'gen:forest:s2|t=forest_path|d=medium');
    await tick();
    (t.app as unknown as { practiceBack: unknown }).practiceBack = { screen: 'playing', levelId: 'village', inVillage: true };
    t.service.startTrial(t.id, (v) => v);
    t.gate.free();
    await going;
    expect([t.service.inTrial, t.app.inPractice]).toEqual([false, false]);
  });

  it('B-4: ghi lượt dở với id Phòng Thử (bản 3D lúc đóng) không đè lượt mê cung thật', async () => {
    const t = await setup();
    await t.app.saveMaze(MAZE, 'r0', { x: 1 });
    await t.app.enterPractice({ classId: 'mage' });
    t.app.bus.on('saveNow', () => void t.app.saveMaze(PRACTICE_ID, 'rp', { z: 1 }));
    await t.app.quitToTitle();
    await t.service.openCharacter(t.id);
    expect(t.service.view(t.id)!.mazes.get('active')?.levelId).toBe(MAZE);
  });

  it('C-2: đang ghi lệnh đổi nghề thì chưa cho Thử; danh sách mang đúng nghề mới', async () => {
    const t = await setup();
    t.gate.slow = true;
    const changing = t.app.changeHero({ classId: 'ranger', kid: 'sua' });
    await tick();
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(false);
    t.gate.free();
    await changing;
    expect(t.app.store.get().characters[0]!.classId).toBe('ranger');
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(true);
  });

  it('D-1: ra phòng về một bảng ở Làng thì cảnh mới đứng yên; bảng đóng rồi thì chạy', async () => {
    const t = await setup();
    await t.app.openBase(t.id);
    await t.app.enterPractice({ classId: 'mage' });
    await t.app.exitPractice();
    expect(t.app.store.get().screen).toBe('base');
    expect((t.app as unknown as { takeStartHold(): boolean }).takeStartHold()).toBe(true);
    expect((t.app as unknown as { takeStartHold(): boolean }).takeStartHold()).toBe(false);
    expect(readFileSync('src/game/scenes/MazeScene.ts', 'utf8')).toContain('if (app.takeStartHold()) this.paused = true;');
  });

  it('D-3: quà trùm hẹn giờ không hiện trong Phòng Thử', async () => {
    const t = await setup();
    await t.app.enterPractice({ classId: 'mage' });
    vi.useFakeTimers();
    try {
      const open = vi.spyOn(t.app, 'openBossPick').mockImplementation(() => {});
      (t.app as unknown as { openBossPickWhenFree: (s: unknown, d: number) => void }).openBossPickWhenFree({ key: 'k', regionId: 'forest', bossId: 'moss_bear' }, 100);
      vi.advanceTimersByTime(200);
      expect(open).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
