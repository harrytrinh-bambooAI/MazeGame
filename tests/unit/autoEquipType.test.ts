// K-260101-191 (PD-1006, AC-100-5-9, 5-10): máy không đổi LOẠI vũ khí bé đang cầm. 6 nghề × từng đường vào tự mặc.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import type { ClassId } from '@/content';
import { pickAutoEquips } from '@/domain/autoequip/autoequip';
import { craftItemSpec, getTemplate, makeItemRecord, usableByClass } from '@/domain/items/items';
import type { CharacterRecord, ItemRecord } from '@/domain/records';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const CLASSES: ClassId[] = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'];
const typeOf = (templateId: string) => content.itemTemplates.get(templateId)?.weaponType;
/** Một mẫu cấp 1 cho mỗi loại vũ khí của nghề (đồ rừng; loại chỉ có ở sách hướng dẫn thì lấy đồ `guide_`). */
const weapons = (cls: ClassId) => {
  const all = [...content.itemTemplates.values()].filter((t) => t.slot === 'weapon' && t.minLevel <= 1 && usableByClass(content, t, cls));
  const byType = new Map(all.sort((a, b) => Number(a.id.startsWith('forest_')) - Number(b.id.startsWith('forest_'))).map((t) => [t.weaponType, t]));
  return [...byType.values()];
};
let n = 0;
function item(templateId: string, atk: number): ItemRecord {
  const spec = craftItemSpec(content, { template: getTemplate(content, templateId), level: 1, rarity: 'common', forClass: 'guardian', variant: 'defense' });
  const rec = makeItemRecord(spec, { id: `w${++n}`, charId: 'c', source: 'DROP', now: n });
  return { ...rec, stats: [{ stat: 'atk', value: atk }] as ItemRecord['stats'], affixes: [] };
}
const pick = (cls: ClassId, equipment: CharacterRecord['equipment'], all: ItemRecord[], ids: string[]) =>
  pickAutoEquips(content, { id: 'c', level: 10, classId: cls, equipment }, new Map(all.map((x) => [x.id, x])), ids, true);

describe.each(CLASSES)('pickAutoEquips giữ loại vũ khí · %s', (cls) => {
  const ts = weapons(cls);
  it('nghề có từ 2 loại vũ khí', () => expect(new Set(ts.map((t) => t.weaponType)).size).toBeGreaterThan(1));

  it('đang cầm loại A: loại khác mạnh hơn không mặc, cùng loại tốt hơn vẫn mặc', () => {
    for (const a of ts)
      for (const b of ts.filter((t) => t.weaponType !== a.weaponType)) {
        const held = item(a.id, 1);
        const other = item(b.id, 999);
        const same = item(a.id, 50);
        expect(pick(cls, { weapon: held.id }, [held, other], [other.id]), `${a.id} → ${b.id}`).toEqual([]);
        expect(pick(cls, { weapon: held.id }, [held, other, same], [other.id, same.id]), `${a.id} → ${b.id}`).toEqual([same.id]);
      }
  });

  it('ô trống: loại nào của nghề cũng mặc, đã mặc rồi thì không đổi loại nữa trong cùng lượt', () => {
    for (const a of ts) {
      const w = item(a.id, 9);
      expect(pick(cls, {}, [w], [w.id])).toEqual([w.id]);
    }
    const all = ts.map((t, i) => item(t.id, 10 + i));
    expect(pick(cls, {}, all, all.map((x) => x.id))).toHaveLength(1);
  });
});

describe('khiên và vũ khí hai tay (PD-1006)', () => {
  it('kiếm + khiên: búa mạnh hơn không mặc (khiên không bị tháo)', () => {
    const sword = item('forest_sword', 1);
    const shield = item('forest_shield', 0);
    const hammer = item('forest_hammer', 999);
    expect(pick('guardian', { weapon: sword.id, shield: shield.id }, [sword, shield, hammer], [hammer.id])).toEqual([]);
  });
  it('đang cầm búa: kiếm + khiên mới không thay (đổi loại)', () => {
    const hammer = item('forest_hammer', 1);
    const sword = item('forest_sword', 999);
    const shield = item('forest_shield', 50);
    expect(pick('guardian', { weapon: hammer.id }, [hammer, sword, shield], [sword.id, shield.id])).toEqual([]);
  });
});

// ───────── Qua App: nhặt / nhận đồ, quét balo (ra khỏi ván, bật công tắc, mở game, lên cấp), nút «Mặc đồ tốt nhất», bé tự bấm Mặc. ─────────

beforeAll(() => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
});
afterAll(() => vi.unstubAllGlobals());
afterEach(() => vi.useRealTimers());

async function setup(cls: ClassId) {
  vi.useFakeTimers();
  const storage = new MemoryStorage();
  const service = new LocalGameService(storage, content, { allowDev: true, now });
  await service.init();
  const c = await service.createCharacter({ name: 'Bé', classId: cls, gender: 'female' }, { starterKit: true });
  const real = service.dispatch.bind(service);
  // 'test.give' = dev.grant nhưng App coi như đồ mới thật (hook bỏ qua dev.*) — giống nhặt rơi / thưởng / rương.
  service.dispatch = ((cmd: { type: string }) => real((cmd.type === 'test.give' ? { ...cmd, type: 'dev.grant' } : cmd) as never)) as never;
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  await app.enterVillage(c.id);
  await vi.advanceTimersByTimeAsync(3000);
  const me = () => service.view(c.id)!.character;
  const held = () => service.view(c.id)!.items.get(me().equipment.weapon!)!;
  let g = 0;
  const give = async (type: 'test.give' | 'dev.grant', templateId: string, rarity: string) => {
    const r = await service.dispatch<{ itemIds: string[] }>({ type, charId: c.id, requestId: `g${++g}`, items: [{ templateId, level: 1, rarity }] } as never);
    if (!r.ok) throw new Error(r.error.message);
    await vi.advanceTimersByTimeAsync(100);
    return r.value.itemIds[0]!;
  };
  const start = held().templateId;
  const other = weapons(cls).find((t) => t.weaponType !== typeOf(start))!.id;
  return { app, service, charId: c.id, me, held, give, start, other };
}

describe.each(CLASSES)('App không đổi loại vũ khí · %s', (cls) => {
  it('nhặt / nhận đồ: loại khác vào balo, khiên giữ nguyên; cùng loại tự mặc', async () => {
    const t = await setup(cls);
    const before = { ...t.me().equipment };
    await t.give('test.give', t.other, 'mythic');
    expect(t.me().equipment).toEqual(before);
    const same = await t.give('test.give', t.start, 'mythic');
    expect(t.me().equipment.weapon).toBe(same);
    expect(t.me().equipment.shield).toBe(before.shield);
  });

  it('quét balo: ra khỏi ván, bật công tắc, lên cấp, mở game lại, nút «Mặc đồ tốt nhất»', async () => {
    const t = await setup(cls);
    const before = { ...t.me().equipment };
    await t.give('dev.grant', t.other, 'mythic');
    const same = async () => {
      await vi.advanceTimersByTimeAsync(3000);
      expect(t.me().equipment).toEqual(before);
    };
    t.app.store.set({ screen: 'playing' });
    t.app.store.set({ screen: 'village' } as never);
    await same();
    t.app.updateSettings({ autoEquip: false });
    t.app.updateSettings({ autoEquip: true });
    await same();
    await t.service.dispatch({ type: 'dev.grant', charId: t.charId, requestId: 'lv', exp: 5000 } as never);
    expect(t.me().level).toBeGreaterThan(1);
    await same();
    const again = new App(t.service, content, 'memory' as never, true);
    await again.refreshCharacters();
    await again.enterVillage(t.charId);
    await same();
    expect(await t.app.equipBest()).toBe(0);
    await same();
  });

  it('bé tự bấm Mặc đổi loại được; sau đó máy chỉ nâng trong loại mới', async () => {
    const t = await setup(cls);
    const chosen = await t.give('test.give', t.other, 'common');
    expect(await t.app.cmd('item.equip', { itemId: chosen })).toBeTruthy();
    expect(t.me().equipment.weapon).toBe(chosen);
    await t.give('test.give', t.start, 'mythic');
    await t.app.equipBest();
    expect(t.me().equipment.weapon).toBe(chosen);
    const better = await t.give('test.give', t.other, 'mythic');
    expect(t.me().equipment.weapon).toBe(better);
  });
});
