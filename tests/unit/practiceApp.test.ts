// K-260101-102 DN-11: vào / ra Phòng Thử ở tầng App (AC-100-6-1, 6-4, 7-4; cờ tắt thì không có gì đổi).
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ClassId } from '@/content';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { App } from '@/app/App';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { PRACTICE_ID } from '@/sim/practice';

const LOCKED = [...HERO_GATE.locked];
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

async function setup(open: 'all' | 'live' | 'off' = 'all') {
  const storage = new MemoryStorage();
  const service = new LocalGameService(storage, content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  // App đặt cờ theo bản phát hành (tắt): bài bật lại sau khi dựng, như cờ thử.
  HERO_GATE.live = open !== 'off';
  if (open === 'all') HERO_GATE.locked.clear();
  await app.refreshCharacters();
  const starts: { levelId: string; at?: { x: number; y: number } }[] = [];
  app.bus.on('startLevel', (e) => starts.push(e));
  await app.enterVillage(char.id);
  starts.length = 0;
  const dump = async () => ({ data: await storage.exportData(), backups: await storage.readBackups() });
  return { app, service, storage, charId: char.id, starts, dump };
}

describe('App · Phòng Thử', () => {
  it('PD-950: đang giữ chỗ trong sảnh chưa bắt đầu thì «Thử» khoá, không rời phòng; rời phòng thì mở lại', async () => {
    const t = await setup();
    const leave = vi.fn();
    t.app.openLobby = { room: { phase: 'lobby', waiting: false, count: 0, members: [] }, leave } as never;
    expect(t.app.tryLock()).toBe(true);
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(false);
    expect([t.starts.length, t.service.inTrial, leave.mock.calls.length]).toEqual([0, false, 0]);
    t.app.openLobby = null;
    expect(t.app.tryLock()).toBe(false);
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(true);
  });

  it('cờ tắt (mặc định): không vào được, không dựng cảnh nào', async () => {
    const t = await setup('off');
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(false);
    expect([t.starts.length, t.service.inTrial, t.app.inPractice]).toEqual([0, false, false]);
  });

  it('6 nghề: vào, thử đổi đồ / thưởng / lưu, ra: về đúng chỗ ở Làng, kho y nguyên, lượt mê cung dở còn', async () => {
    const t = await setup();
    await t.app.saveMaze('gen:forest:s1|t=forest_path|d=medium', 'r1', { x: 1 });
    const real = t.service.view(t.charId)!.character;
    const before = await t.dump();
    t.app.heroSpot = () => ({ x: 321, y: 456 });
    for (const classId of ClassId.options) {
      expect(await t.app.enterPractice({ classId }), classId).toBe(true);
      expect(t.app.character!.classId).toBe(classId);
      t.app.heroSpot = () => ({ x: 1, y: 1 }); // chỗ đứng trong phòng thử không được ghi đè chỗ ở Làng
    }
    expect(t.app.store.get()).toMatchObject({ screen: 'playing', levelId: PRACTICE_ID, inVillage: false });
    expect(await t.app.claim({ kind: 'chest', key: 'k', regionId: 'forest', level: 1 } as never)).toBeNull();
    expect(await t.app.cmd('character.rest')).toBeNull();
    await t.app.saveMaze(PRACTICE_ID, 'r2', { y: 2 });
    await t.app.endMaze();
    await t.app.atSafePoint();
    t.app.breakTick(200_000);
    await t.app.flushPlaytime();
    t.app.tutorial('telegraph');
    t.app.openBag();
    expect([t.app.store.get().screen, t.app.store.get().tutorial]).toEqual(['playing', null]);
    expect(t.app.store.get().toasts).toEqual([]);

    await t.app.exitPractice();
    expect(t.starts.at(-1)).toMatchObject({ levelId: 'village', at: { x: 321, y: 456 } });
    expect(t.app.store.get()).toMatchObject({ screen: 'playing', levelId: 'village', inVillage: true });
    expect([t.service.inTrial, t.app.inPractice]).toEqual([false, false]);
    expect(t.service.view(t.charId)!.character).toEqual(real);
    expect(await t.dump()).toEqual(before);
    expect(t.app.activeMaze(t.charId)?.runId).toBe('r1');
    // Giờ chơi không mất: giữ trong bộ nhớ lúc thử, ghi sau khi đã ra.
    await t.app.flushPlaytime();
    expect(t.service.view(t.charId)!.character.playMs).toBe(200_000);
  });

  it('nghề chưa mở không thử được; nghề của chính bé thì được dù cờ nghề tắt', async () => {
    const t = await setup('live');
    HERO_GATE.locked.add('assassin'); // cờ một nghề tắt
    expect(await t.app.enterPractice({ classId: 'assassin' })).toBe(false);
    expect(t.service.inTrial).toBe(false);
    expect(await t.app.enterPractice()).toBe(true);
    expect(t.app.character!.classId).toBe('guardian');
  });

  it('đang trong ván mê cung hoặc trong tổ: không vào', async () => {
    const t = await setup();
    await t.app.play(t.charId, 'forest_01');
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(false);
    await t.app.enterVillage(t.charId);
    t.app.party = { close: () => {} } as never;
    expect(await t.app.enterPractice({ classId: 'mage' })).toBe(false);
    expect(t.service.inTrial).toBe(false);
  });

  it.each(['enterVillage', 'quitToTitle', 'restGoVillage'] as const)('rời bằng đường khác (%s) cũng tắt chế độ thử', async (way) => {
    const t = await setup();
    await t.app.enterPractice({ classId: 'mage' });
    await (way === 'enterVillage' ? t.app.enterVillage(t.charId) : way === 'quitToTitle' ? t.app.quitToTitle() : t.app.restGoVillage());
    expect([t.service.inTrial, t.app.inPractice]).toEqual([false, false]);
    expect((t.service.view(t.charId)?.character.classId ?? 'guardian')).toBe('guardian');
  });
});
