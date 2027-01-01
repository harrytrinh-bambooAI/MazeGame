// K-260101-22: ca TC-100 đi qua App còn thiếu (4-7 tự mặc đồ, 6-8 đi xong lượt thì đổi được, 6-14 từng cờ cls).
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { ClassId } from '@/content';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { App } from '@/app/App';

const NEW: ClassId[] = ['assassin', 'alchemist', 'beastmaster'];
const LOCKED = [...HERO_GATE.locked];
const location = { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' };
beforeAll(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
  vi.stubGlobal('location', location);
});
afterAll(() => vi.unstubAllGlobals());
afterEach(() => {
  vi.useRealTimers();
  location.search = '';
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

async function setup(search = '') {
  location.search = search; // App đọc cờ cls lúc dựng
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  HERO_GATE.live = true; // bản phát hành còn tắt công tắc chung
  await app.refreshCharacters();
  await app.enterVillage(char.id);
  const me = () => service.view(char.id)!.character;
  return { app, service, charId: char.id, me };
}

describe('TC-100-4-7 · đổi nghề không tự mặc; «Mặc đồ tốt nhất» theo nghề mới (AC-100-5-8)', () => {
  it('Tự mặc đồ BẬT, cung xịn trong balo: đổi sang Xạ thủ không tự mặc; bấm nút mới mặc; đổi về đủ bộ Hộ vệ', async () => {
    vi.useFakeTimers();
    const t = await setup();
    expect(t.app.store.get().settings.autoEquip).toBe(true);
    const r = await t.service.dispatch<{ itemIds: string[] }>({ type: 'dev.grant', charId: t.charId, requestId: 'g', items: [{ templateId: 'forest_bow', level: 1, rarity: 'mythic' }] } as never);
    const bow = r.ok ? r.value.itemIds[0]! : '';
    await vi.advanceTimersByTimeAsync(3000); // mọi lượt quét đã hẹn chạy xong khi còn là Hộ vệ
    const guardian = structuredClone(t.me().equipment);
    expect(Object.values(guardian)).not.toContain(bow);

    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(true);
    await vi.advanceTimersByTimeAsync(3000);
    expect(t.me().classId).toBe('ranger');
    expect(Object.values(t.me().equipment)).not.toContain(bow);

    expect(await t.app.equipBest()).toBeGreaterThan(0);
    expect(t.me().equipment.weapon).toBe(bow);

    expect(await t.app.changeHero({ classId: 'guardian' })).toBe(true);
    expect(t.me().equipment).toEqual(guardian);
  });
});

describe('TC-100-6-8 · đi xong lượt mê cung dở thì đổi được (AC-100-7-4)', () => {
  it('còn lượt: maze, không đổi, lượt còn; xong lượt: null và đổi được', async () => {
    const t = await setup();
    await t.app.saveMaze('forest_01', 'run1', {});
    t.app.store.set({ levelId: 'village' });
    expect(t.app.changeLock()).toBe('maze');
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(false);
    expect(t.app.activeMaze(t.charId)).toBeTruthy();
    await t.app.endMaze();
    expect(t.app.changeLock()).toBeNull();
    expect(await t.app.changeHero({ classId: 'ranger' })).toBe(true);
    expect(t.me().classId).toBe('ranger');
  });
});

describe('TC-100-6-14 · mỗi cờ cls chỉ mở đúng nghề của nó (AC-100-7-1)', () => {
  it.each<[string, ClassId[]]>([
    ['', NEW],
    ['?cls2=0&cls3=0&cls4=0', []],
    ['?cls3=0&cls4=0', ['assassin']],
    ['?cls2=0&cls4=0', ['alchemist']],
    ['?cls2=0&cls3=0', ['beastmaster']],
  ])('cờ «%s»', async (search, open) => {
    const t = await setup(search);
    for (const classId of NEW) {
      const before = t.me().classId;
      // nghề mới chưa có bé: gửi kèm bé để chỉ còn cổng cờ
      const r = await t.service.dispatch({ type: 'character.change', charId: t.charId, requestId: `c-${classId}`, classId, kid: 'bo', levelId: 'village' } as never);
      if (open.includes(classId)) expect([r.ok, t.me().classId], classId).toEqual([true, classId]);
      else {
        expect(r, classId).toMatchObject({ ok: false, error: { code: 'CLASS_LOCKED' } });
        expect(t.me().classId).toBe(before);
      }
    }
  });
});
