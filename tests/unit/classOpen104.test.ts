// K-260101-104 DN-13: đổi nghề mở ở 1.0.0, ba nghề mới mỗi nghề một cờ (AC-100-9-1, 9-2). Tắt một dòng `CLASS_OPEN` = mất nghề đó, bé đang là nghề đó vẫn mở được.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { App, HERO_PICK_LIVE } from '@/app/App';
import type { ClassId } from '@/content';
import { CLASS_OPEN, classFlag, HERO_GATE } from '@/domain/commands/heroCommands';
import { LocalGameService } from '@/services/local/LocalGameService';
import { content, now } from '@/services/local/testkit';
import { MemoryStorage } from '@/storage/memoryStorage';

const CASES = [
  ['cls2', 'assassin'],
  ['cls3', 'alchemist'],
  ['cls4', 'beastmaster'],
] as const;
const DEFAULT = { ...CLASS_OPEN };
const stubPage = (search: string) => vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search });

beforeAll(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
});
afterAll(() => vi.unstubAllGlobals());
afterEach(() => {
  Object.assign(CLASS_OPEN, DEFAULT);
  HERO_GATE.live = false;
  for (const [, id] of CASES) HERO_GATE.locked.add(id);
});

async function boot(search: string, classId: ClassId = 'guardian', storage = new MemoryStorage(), id?: string) {
  stubPage(search);
  const service = new LocalGameService(storage, content, { allowDev: true, now });
  await service.init();
  const c = id ? ((await service.openCharacter(id)), service.view(id)!.character) : await service.createCharacter({ name: 'Na', classId, gender: 'female', kid: 'kem' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  await app.enterVillage(c.id);
  expect(app.store.get().charId).toBe(c.id);
  const change = (to: ClassId | undefined, kid?: 'bo') => app.service.dispatch({ type: 'character.change', commandId: `c${Math.random()}`, actorId: c.id, levelId: 'village', ...(to && { classId: to }), ...(kid && { kid }) } as never);
  return { app, service, storage, id: c.id, change, cls: () => service.view(c.id)!.character.classId };
}

describe('mặc định của bản 1.0.0', () => {
  it('đổi nghề bật, ba nghề mở, không cần tham số', async () => {
    expect(HERO_PICK_LIVE).toBe(true);
    expect(CLASS_OPEN).toEqual({ cls2: true, cls3: true, cls4: true });
    const t = await boot('');
    expect([t.app.cls2, t.app.cls3, t.app.cls4]).toEqual([true, true, true]);
    expect(HERO_GATE.live).toBe(true);
    expect([...HERO_GATE.locked]).toEqual([]);
  });

  it.each(CASES)('tham số ?%s=0 ép tắt, ?%s ép mở khi dòng đã tắt', (flag) => {
    expect(classFlag(flag, '')).toBe(true);
    expect(classFlag(flag, `?${flag}=0`)).toBe(false);
    CLASS_OPEN[flag] = false;
    expect(classFlag(flag, '')).toBe(false);
    expect(classFlag(flag, `?res=1&${flag}`)).toBe(true);
  });
});

describe.each(CASES)('tắt riêng một dòng: %s (%s)', (flag, id) => {
  it('bé không đổi sang được nghề đó; hai nghề kia vẫn đổi được', async () => {
    CLASS_OPEN[flag] = false;
    const t = await boot('');
    expect(t.app[flag]).toBe(false);
    expect([...HERO_GATE.locked]).toEqual([id]);
    expect(await t.app.changeHero({ classId: id })).toBe(false);
    expect(t.cls()).toBe('guardian');
    expect(await t.app.tryClass(id)).toBeUndefined();
    for (const [, other] of CASES) {
      if (other === id) continue;
      expect(await t.app.changeHero({ classId: other })).toBe(true);
      expect(t.cls()).toBe(other);
    }
  });

  it('bé đang là nghề đó vẫn mở được bản lưu, đổi bé được, đổi ra được, không đổi vào lại được', async () => {
    const first = await boot('', id);
    const before = structuredClone(first.service.view(first.id)!.character);
    CLASS_OPEN[flag] = false;
    const t = await boot('', id, first.storage, first.id);
    const c = t.service.view(t.id)!.character;
    expect([c.classId, c.gold, c.equipment]).toEqual([id, before.gold, before.equipment]);
    expect(await t.app.changeHero({ kid: 'bo' })).toBe(true);
    expect(t.cls()).toBe(id);
    expect(await t.app.changeHero({ classId: 'guardian' })).toBe(true);
    expect(await t.app.changeHero({ classId: id })).toBe(false);
    expect(t.cls()).toBe('guardian');
  });
});
