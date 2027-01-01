// K-251231-957 DN-3 (TECH-100 3.3): lệnh đổi nghề / bé / giới `character.change`.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ClassId } from '@/content';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { kidOf } from '@/domain/character/look';
import { characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { MemoryStorage } from '@/storage/memoryStorage';
import { validateData } from '@/storage/saveBundle';
import type { SaveData } from '@/storage/types';
import { checkLedgerInvariants, content, factories, harness, type Harness } from './testkit';

const ALL: ClassId[] = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'];
const LOCKED = [...HERO_GATE.locked];
beforeEach(() => {
  HERO_GATE.live = true;
  HERO_GATE.locked.clear();
});
afterEach(() => {
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

const change = (h: Harness, args: Record<string, unknown>) => h.run('character.change', { levelId: 'village', ...args });
const to = (h: Harness, classId: ClassId, args: Record<string, unknown> = {}) => h.ok('character.change', { levelId: 'village', classId, ...args });
const char = (h: Harness) => h.view().character;
const owned = (h: Harness) => [...h.view().items.values()].filter((i) => i.state === 'OWNED').map((i) => i.id).sort();

/** Hộ vệ D1: kiếm + khiên khởi đầu, mũ, hai nhẫn đang mặc. */
async function d1(storage = new MemoryStorage() as Parameters<typeof harness>[0]) {
  const h = await harness(storage, 'guardian');
  await h.ok('character.starterKit');
  const g = await h.ok<{ itemIds: string[] }>('dev.grant', { items: ['forest_helmet', 'forest_ring', 'forest_ring', 'forest_ring'].map((templateId) => ({ templateId, level: 1, rarity: 'common' })) });
  const [helmet, ring, ring2, spare] = g.itemIds as [string, string, string, string];
  for (const itemId of [helmet, ring, ring2]) await h.ok('item.equip', { itemId });
  return { h, helmet, ring, ring2, spare };
}
const snapshot = async (h: Harness) => {
  const { characters, items, stacks, shops, mazes } = await h.storage.exportData();
  return { characters, items, stacks, shops, mazes };
};

describe.each(factories)('character.change trên $name', ({ make }) => {
  it('Hộ vệ → Xạ thủ → Hộ vệ: bộ cũ đủ từng ô, số món chỉ thêm đồ khởi đầu, chỗ khác y nguyên', async () => {
    const { h, helmet, ring, ring2 } = await d1(await make());
    const before = structuredClone(char(h));
    const had = owned(h);
    const stacks = [...h.view().stacks.values()];

    await to(h, 'ranger');
    expect(char(h).classId).toBe('ranger');
    expect(char(h).outfits).toEqual({ guardian: before.equipment });
    expect(char(h).equipment).toMatchObject({ helmet, ring, ring2 }); // món dùng chung vẫn mặc
    expect(char(h).equipment.shield).toBeUndefined();
    const bow = char(h).equipment.weapon!;
    expect(h.view().items.get(bow)).toMatchObject({ templateId: 'forest_bow', source: 'STARTER', isNew: false });
    expect(kidOf(char(h))).toBe('sua');
    expect(char(h).flags).toMatchObject({ 'look:sua': true, 'starter_kit:guardian': true, 'starter_kit:ranger': true });

    await to(h, 'guardian');
    expect(char(h).equipment).toEqual(before.equipment);
    expect(char(h).outfits).toEqual({ ranger: expect.objectContaining({ weapon: bow, helmet }) });
    expect(owned(h)).toEqual([...had, bow].sort());
    expect([...h.view().stacks.values()]).toEqual(stacks); // không cấp bình
    for (const k of ['level', 'exp', 'gold', 'name', 'gender', 'petId'] as const) expect(char(h)[k]).toEqual(before[k]);
    const again = await h.reopen();
    expect(char(again).equipment).toEqual(before.equipment);
    expect(validateData(await h.storage.exportData())).toEqual([]);
    await checkLedgerInvariants(again);
  });
});

describe('character.change', () => {
  it('đổi qua lại 10 lần quanh 6 nghề: mỗi nghề đúng một bộ khởi đầu, không ô vũ khí trống, nhớ đúng bộ', async () => {
    const { h, ring, spare } = await d1();
    const first = { ...char(h).equipment };
    const had = owned(h).length;
    for (let i = 0; i < 10; i++)
      for (const c of [...ALL.slice(1), 'guardian'] as ClassId[]) {
        await to(h, c);
        expect(char(h).equipment.weapon, c).toBeDefined();
        expect(char(h).outfits?.[c]).toBeUndefined();
        if (i === 0 && c === 'ranger') await h.ok('item.equip', { itemId: spare }); // thay một nhẫn
      }
    expect(owned(h)).toHaveLength(had + 1 + 2 + 1 + 1 + 1); // cung; đũa + khiên; dao; bình; còi
    expect(char(h).equipment).toEqual(first);
    await to(h, 'ranger');
    expect(Object.values(char(h).equipment)).toContain(spare);
    expect(Object.values(char(h).equipment)).not.toContain(ring); // hai nghề nhớ hai bộ nhẫn khác nhau
    await checkLedgerInvariants(h);
  });

  it('máu, mana bị kẹp theo trần mới, không về 0', async () => {
    const { h } = await d1();
    const data = await h.storage.exportData();
    data.characters[0] = { ...data.characters[0]!, hp: 99999, mana: 99999 };
    await h.storage.replaceAll(data);
    const b = await h.reopen();
    await to(b, 'mage');
    const s = characterStats(content, { ...char(b), classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, b.view().items);
    expect([char(b).hp, char(b).mana]).toEqual([s.hp, s.mana]);
    const d = await b.storage.exportData();
    d.characters[0] = { ...d.characters[0]!, hp: 0, mana: 0 };
    await b.storage.replaceAll(d);
    const c = await b.reopen();
    await to(c, 'guardian');
    expect([char(c).hp, char(c).mana]).toEqual([1, 0]);
  });

  it('Tủ đồ ghi khiên đứng trước búa hai tay: mặc búa, không kèm khiên (K-251231-982)', async () => {
    const { h } = await d1();
    const [hammer] = (await h.ok<{ itemIds: string[] }>('dev.grant', { items: [{ templateId: 'forest_hammer', level: 1, rarity: 'common' }] })).itemIds;
    const shield = char(h).equipment.shield!;
    await to(h, 'ranger');
    const data: SaveData = await h.storage.exportData();
    const c = data.characters[0]!;
    data.characters[0] = { ...c, outfits: { guardian: { shield, weapon: hammer! } } };
    await h.storage.replaceAll(data);
    const b = await h.reopen();
    await to(b, 'guardian');
    expect(char(b).equipment.weapon).toBe(hammer);
    expect(char(b).equipment.shield).toBeUndefined();
  });

  it('Tủ đồ trỏ món không còn / không mặc được: bỏ qua ô đó, vẫn đổi được', async () => {
    const { h, helmet } = await d1();
    await to(h, 'ranger');
    const data: SaveData = await h.storage.exportData();
    const c = data.characters[0]!;
    data.characters[0] = { ...c, outfits: { guardian: { ...c.outfits!.guardian!, ring: 'khong-co', ring2: c.equipment.weapon! } } };
    await h.storage.replaceAll(data);
    const b = await h.reopen();
    await to(b, 'guardian');
    expect(char(b).equipment.helmet).toBe(helmet);
    expect(char(b).equipment.ring).toBeUndefined();
    expect(char(b).equipment.ring2).toBeUndefined();
    expect(char(b).equipment.weapon).toBeDefined();
  });

  it('chỉ đổi bé / giới: không đổi dữ liệu nào khác', async () => {
    const { h } = await d1();
    const before = await snapshot(h);
    await h.ok('character.change', { levelId: 'village', kid: 'bo', gender: 'male' });
    const after = await snapshot(h);
    const { flags, gender, updatedAt, ...rest } = after.characters[0]!;
    const { flags: f0, gender: _g, updatedAt: _u, ...rest0 } = before.characters[0]!;
    expect({ gender, flags }).toEqual({ gender: 'male', flags: { ...f0, 'look:bo': true } });
    expect(updatedAt).toBeGreaterThan(_u);
    expect(rest).toEqual(rest0);
    expect(after.items).toEqual(before.items);
    await h.ok('character.change', { levelId: 'village', kid: 'kem' });
    expect(Object.keys(char(h).flags).filter((k) => k.startsWith('look:'))).toEqual(['look:kem']);
  });

  it('không khác gì hiện tại: ok, không ghi (bấm hai lần không đổi hai lần)', async () => {
    const { h } = await d1();
    const before = await snapshot(h);
    await h.ok('character.change', { levelId: 'village', classId: 'guardian', kid: 'sua', gender: char(h).gender });
    expect(await snapshot(h)).toEqual(before);
    await to(h, 'ranger');
    const once = await snapshot(h);
    await to(h, 'ranger');
    expect(await snapshot(h)).toEqual(once);
  });

  it('nghề mới chưa có bé: LOOK_REQUIRED, chọn bé thì đổi được', async () => {
    const h = await harness(new MemoryStorage(), 'assassin');
    expect(await change(h, { classId: 'guardian' })).toMatchObject({ ok: false, error: { code: 'LOOK_REQUIRED' } });
    expect(await change(h, { gender: 'male' })).toMatchObject({ ok: false, error: { code: 'LOOK_REQUIRED' } });
    await to(h, 'guardian', { kid: 'bo' });
    expect(kidOf(char(h))).toBe('bo');
  });

  const refused: [string, (h: Harness) => Promise<unknown>, Record<string, unknown>, string][] = [
    ['cờ tắt', async () => (HERO_GATE.live = false), { classId: 'ranger' }, 'LOCKED'],
    ['ngoài Làng', async () => {}, { classId: 'ranger', levelId: 'forest_01' }, 'LOCKED'],
    ['thiếu levelId', async () => {}, { classId: 'ranger', levelId: undefined }, 'LOCKED'],
    ['còn lượt dở: đổi nghề', (h) => h.ok('maze.save', { mazeKey: 'active', levelId: 'forest_01', seed: 's', runId: 'r', state: {} }), { classId: 'ranger' }, 'RUN_ACTIVE'],
    ['còn lượt dở: đổi bé', (h) => h.ok('maze.save', { mazeKey: 'active', levelId: 'forest_01', seed: 's', runId: 'r', state: {} }), { kid: 'bo' }, 'RUN_ACTIVE'],
    ['nghề đang khoá', async () => HERO_GATE.locked.add('assassin'), { classId: 'assassin' }, 'CLASS_LOCKED'],
    ['nghề lạ', async () => {}, { classId: 'ninja' }, 'BAD_REQUEST'],
    ['bé lạ', async () => {}, { kid: 'ti' }, 'BAD_REQUEST'],
    ['giới lạ', async () => {}, { gender: 'x' }, 'BAD_REQUEST'],
  ];
  it.each(refused)('từ chối, không ghi gì: %s', async (_n, prepare, args, code) => {
    const { h } = await d1();
    await prepare(h);
    const before = await snapshot(h);
    expect(await change(h, args)).toMatchObject({ ok: false, error: { code } });
    expect(await snapshot(h)).toEqual(before);
  });

  it('đang giữ món cho giao dịch: chặn; xong giao dịch thì đổi được, không món nào nhân đôi', async () => {
    const { h, spare } = await d1();
    await h.ok('trade.prepare', { tradeId: 't-1', peer: 'B', give: { itemIds: [spare], gold: 0 }, get: { items: [], gold: 0 } }, 'trade:t-1:prep');
    expect(await change(h, { classId: 'ranger' })).toMatchObject({ ok: false, error: { code: 'HELD' } });
    await h.ok('trade.abort', { tradeId: 't-1' }, 'trade:t-1:abort');
    await to(h, 'ranger');
    await checkLedgerInvariants(h);
  });
});
