// K-260101-22: ca TC-100 còn thiếu bài tự động (K260101-19 mục «Bài tự động còn thiếu»). Số mong đợi lấy từ TC-100 / US-100.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT, type ClassId, type Content } from '@/content';
import { newRequestId } from '@/core/ids';
import { kidOf } from '@/domain/character/look';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { talentOwned, talentSpend, talentTreeOf } from '@/domain/character/talents';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import { usableByClass } from '@/domain/items/items';
import { chainFlag } from '@/domain/quest/chain';
import { storyFlag } from '@/domain/story/story';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';
import { content, now } from './testkit';

const ALL: ClassId[] = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'];
const LOCKED = [...HERO_GATE.locked];
const live = buildContent({
  ...RAW_CONTENT,
  talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true },
  questChains: { ...(RAW_CONTENT.questChains as object), live: true },
});
beforeEach(() => {
  HERO_GATE.live = true;
  HERO_GATE.locked.clear();
});
afterEach(() => {
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

const clone = <T>(v: T): T => structuredClone(v);

async function open(storage: MemoryStorage, c: Content, charId?: string, classId: ClassId = 'guardian', gender: 'male' | 'female' = 'female') {
  const svc = new LocalGameService(storage, c, { allowDev: true, now });
  await svc.init();
  const id = charId ?? (await svc.createCharacter({ name: 'Bé', classId, gender }, { starterKit: true })).id;
  await svc.openCharacter(id);
  const run = <R = any>(type: string, args: Record<string, unknown> = {}) => svc.dispatch<R>({ type, charId: id, requestId: newRequestId(), ...args } as never);
  const ok = async <R = any>(type: string, args: Record<string, unknown> = {}) => {
    const r = await run<R>(type, args);
    if (!r.ok) throw new Error(`${type}: ${r.error.code} ${r.error.message}`);
    return r.value;
  };
  const view = () => svc.view(id)!;
  const ch = () => view().character;
  const to = (classId: ClassId, args: Record<string, unknown> = {}) => ok('character.change', { levelId: 'village', classId, ...args });
  const owned = () => [...view().items.values()].filter((i) => i.state === 'OWNED').map((i) => i.id).sort();
  return { svc, storage, id, run, ok, view, ch, to, owned };
}
type T = Awaited<ReturnType<typeof open>>;
const mk = (c: Content = content, classId?: ClassId, gender?: 'male' | 'female') => open(new MemoryStorage(), c, undefined, classId, gender);
const grant = async (t: T, ...templateIds: string[]) => (await t.ok<{ itemIds: string[] }>('dev.grant', { items: templateIds.map((templateId) => ({ templateId, level: 1, rarity: 'rare' })) })).itemIds;

/** Hộ vệ đủ kiếm, khiên, mũ, hai nhẫn. */
async function geared() {
  const t = await mk();
  for (const itemId of await grant(t, 'forest_helmet', 'forest_ring', 'forest_ring')) await t.ok('item.equip', { itemId });
  return t;
}

describe('TC-100-3-2 / 3-3 · kiếm, khiên về balo; nhẫn dùng chung', () => {
  it('3-2: kiếm + khiên về balo, nhẫn vẫn mặc, không món nào đổi chỉ số / bị bán, vàng giữ nguyên', async () => {
    const t = await geared();
    const eq = clone(t.ch().equipment);
    const items = clone([...t.view().items.values()]);
    const gold = t.ch().gold;
    expect(eq.weapon && eq.shield && eq.ring && eq.ring2).toBeTruthy();
    const r = await t.to('ranger');
    const worn = Object.values(t.ch().equipment);
    expect(worn).not.toContain(eq.weapon);
    expect(worn).not.toContain(eq.shield);
    expect(t.ch().equipment).toMatchObject({ ring: eq.ring, ring2: eq.ring2, helmet: eq.helmet });
    for (const old of items) expect(t.view().items.get(old.id)).toEqual(old);
    expect(t.view().items.size).toBe(items.length + r.itemIds.length);
    expect(t.ch().gold).toBe(gold);
  });

  it('3-3: Xạ thủ thay 1 nhẫn → về Hộ vệ đúng nhẫn cũ → lại Xạ thủ đúng nhẫn mới', async () => {
    const t = await geared();
    const guardian = clone(t.ch().equipment);
    await t.to('ranger');
    const [spare] = await grant(t, 'forest_ring');
    await t.ok('item.equip', { itemId: spare });
    const ranger = clone(t.ch().equipment);
    expect([ranger.ring, ranger.ring2]).toContain(spare);
    await t.to('guardian');
    expect(t.ch().equipment).toEqual(guardian);
    await t.to('ranger');
    expect(t.ch().equipment).toEqual(ranger);
  });
});

describe('TC-100-3-6 · đổi 20 lần liên tiếp, 0 vàng (AC-100-3-4)', () => {
  it.each([1, 40])('cấp %i: 20/20 thành công; vàng, EXP, cấp, số món không giảm; không có đồng hồ chờ / số lần còn lại', async (level) => {
    const t = await mk();
    if (level > 1) await t.ok('cheat.apply', { ops: [{ op: 'level', value: level }] });
    const start = clone(t.ch());
    expect([start.level, start.gold]).toEqual([level, 0]);
    let count = t.owned().length;
    for (let i = 0; i < 20; i++) {
      await t.to(ALL[(i + 1) % 6]!);
      const c = t.ch();
      expect([c.gold, c.exp, c.level], `lần ${i + 1}`).toEqual([start.gold, start.exp, start.level]);
      expect(t.owned().length).toBeGreaterThanOrEqual(count);
      count = t.owned().length;
    }
    expect(Object.keys(t.ch()).filter((k) => !(k in start))).toEqual(['outfits']);
    expect(Object.keys(t.ch().flags).filter((f) => !(f in start.flags) && !/^(look|starter_kit):/.test(f))).toEqual([]);
  });
});

describe('TC-100-3-7 · máu, mana theo trần mới (AC-100-3-5)', () => {
  it.each([
    [1, 500, 300],
    [1, 10, 5],
    [40, 500, 300],
    [40, 10, 5],
    [40, 0, 0],
  ])('cấp %i, đang có %i máu / %i mana: hp = max(1, min(cũ, trần)), mana = min(cũ, trần), không tự hồi', async (level, hp, mana) => {
    const base = await mk();
    if (level > 1) await base.ok('cheat.apply', { ops: [{ op: 'level', value: level }] });
    const d = await base.storage.exportData();
    d.characters[0] = { ...d.characters[0]!, hp, mana };
    await base.storage.replaceAll(d);
    const t = await open(base.storage, content, base.id);
    for (const cls of ['mage', 'guardian'] as const) {
      const [h0, m0] = [t.ch().hp, t.ch().mana];
      await t.to(cls);
      const max = characterStats(content, { ...t.ch(), classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, t.view().items);
      expect([t.ch().hp, t.ch().mana], cls).toEqual([Math.max(1, Math.min(h0, max.hp)), Math.min(m0, max.mana)]);
    }
  });
});

describe('TC-100-3-9 · bé ghi theo nghề cũ, bền qua đổi và xuất nhập (AC-100-2-3)', () => {
  it.each([
    ['guardian', 'sua'],
    ['ranger', 'bo'],
    ['mage', 'kem'],
  ] as const)('%s chưa có look: → ghi look:%s đúng một cờ, giữ sau 5 lần đổi + mở lại', async (cls, kid) => {
    for (const gender of ['male', 'female'] as const) {
      const t = await mk(content, cls, gender);
      const looks = () => Object.keys(t.ch().flags).filter((f) => f.startsWith('look:'));
      expect(looks()).toEqual([]);
      for (const next of ALL.filter((c) => c !== cls)) {
        await t.to(next);
        expect(looks()).toEqual([`look:${kid}`]);
      }
      const other = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
      await other.init();
      await other.importSave(await t.svc.exportSave());
      const c = (await other.openCharacter(t.id))!.character;
      expect(Object.keys(c.flags).filter((f) => f.startsWith('look:'))).toEqual([`look:${kid}`]);
      expect([kidOf(c), c.gender]).toEqual([kid, gender]);
    }
  });
});

describe('TC-100-2-1 · tạo mới mọi bé × giới × nghề (AC-100-1-2)', () => {
  it('3 bé × 2 giới × 6 nghề: 36/36, đúng một cờ look:, cấp 1, 0 vàng', async () => {
    let made = 0;
    for (const classId of ALL)
      for (const gender of ['male', 'female'] as const)
        for (const kid of ['bo', 'sua', 'kem'] as const) {
          const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: false, now });
          await svc.init();
          const { id } = await svc.createCharacter({ name: 'A', classId, gender, kid }, { starterKit: true });
          const c = (await svc.openCharacter(id))!.character;
          const label = `${classId} ${gender} ${kid}`;
          expect([c.classId, c.gender, c.level, c.gold], label).toEqual([classId, gender, 1, 0]);
          expect(Object.keys(c.flags).filter((f) => f.startsWith('look:')), label).toEqual([`look:${kid}`]);
          made++;
        }
    expect(made).toBe(36);
  });
});

describe('TC-100-3-11 · quà đã nhận còn đủ qua 6 nghề (AC-100-4-7)', () => {
  it('đồ thưởng nhiệm vụ + quà mốc bộ: không mất, không phát lại; quà chưa nhận theo nghề lúc nhận', async () => {
    const t = await mk();
    await t.ok('dev.grant', { exp: 50_000_000 });
    const withSet = [...content.storyById.values()].filter((q) => q.grants.milestone?.set.length).map((q) => q.id);
    const claimed = ['MQ01-04', withSet[0]!, withSet[1]!];
    const later = withSet[2]!;
    expect(new Set([...claimed, later]).size).toBe(4);
    const claim = (id: string) => t.run('reward.claim', { source: { kind: 'story', key: storyFlag(id), storyId: id } });
    for (const id of [...claimed, later]) await t.ok('dev.grant', { flags: content.storyById.get(id)!.prereq.map(storyFlag) });
    const before = t.owned();
    for (const id of claimed) expect((await claim(id)).ok, id).toBe(true);
    const got = t.owned().filter((x) => !before.includes(x));
    expect(got.length).toBeGreaterThan(0);
    for (const cls of [...ALL.slice(1), 'guardian'] as ClassId[]) {
      await t.to(cls);
      const [n, gold] = [t.owned().length, t.ch().gold];
      for (const id of claimed) await claim(id);
      expect([t.owned().length, t.ch().gold], `phát lại khi là ${cls}`).toEqual([n, gold]);
      expect(t.owned()).toEqual(expect.arrayContaining(got));
      for (const id of claimed) expect(t.ch().flags[storyFlag(id)]).toBe(true);
    }
    await t.to('mage');
    const had = t.owned();
    expect((await claim(later)).ok).toBe(true);
    const fresh = t.owned().filter((x) => !had.includes(x)).map((x) => t.view().items.get(x)!);
    expect(fresh.length).toBeGreaterThan(0);
    for (const i of fresh) expect(usableByClass(content, content.itemTemplates.get(i.templateId)!, 'mage'), i.templateId).toBe(true);
  });
});

describe('TC-100-4-1 · bán nhiều món có món thuộc bộ nghề khác (AC-100-5-5)', () => {
  it('một lệnh bán [món tự do, món của bộ Hộ vệ]: OUTFIT, cả hai còn, vàng y nguyên', async () => {
    const t = await geared();
    const guardian = clone(t.ch().equipment);
    await t.to('ranger');
    const [free] = await grant(t, 'forest_ring');
    const gold = t.ch().gold;
    const r = await t.run('item.sell', { itemIds: [free, guardian.weapon!], confirm: true });
    expect(r).toMatchObject({ ok: false, error: { code: 'OUTFIT' } });
    expect(t.ch().gold).toBe(gold);
    expect(t.owned()).toEqual(expect.arrayContaining([free!, guardian.weapon!]));
    expect((await t.run('item.sell', { itemIds: [free], confirm: true })).ok).toBe(true); // món tự do tự nó bán được
  });
});

describe('TC-100-5-3 · nghề mới bằng lệnh đổi thật (AC-100-4-4)', () => {
  it.each(ALL.slice(1))('Hộ vệ cấp cao → %s: 0 điểm, chỉ nút T0; 4 Thử Luyện cho 2/5/8/12 điểm', async (cls) => {
    const t = await mk(live);
    await t.ok('dev.grant', { exp: 50_000_000, flags: [10, 20, 30, 40].map((l) => storyFlag(`TL-guardian-${l}`)) });
    await t.to(cls);
    const tree = talentTreeOf(live, cls)!;
    const owned = () => talentOwned(live, cls, t.ch().flags);
    const left = () => talentSpend(live, tree, owned(), t.ch().level, t.ch().flags).left;
    const tier0 = tree.branches.flatMap((b) => b.nodes).filter((n) => n.tier === 0).map((n) => n.id);
    expect(left()).toBe(0);
    expect([...owned()].every((n) => tier0.includes(n))).toBe(true);
    const got: number[] = [];
    for (const l of [10, 20, 30, 40]) {
      const id = `TL-${cls}-${l}`;
      const r = await t.run('reward.claim', { source: { kind: 'story', key: storyFlag(id), storyId: id } });
      expect(r.ok, r.ok ? id : `${id}: ${r.error.message}`).toBe(true);
      got.push(left());
    }
    expect(got).toEqual([2, 5, 8, 12]);
  });
});

describe('TC-100-5-5 · chuỗi dở → đổi nghề → làm nốt (AC-100-4-6)', () => {
  it('tiến độ giữ nguyên qua lần đổi; làm nốt được; mỗi bước thưởng đúng một lần dù đổi qua lại', async () => {
    const chain = [...live.questChains.chains].sort((a, b) => b.steps.length - a.steps.length)[0]!;
    const n = chain.steps.length;
    expect(n).toBeGreaterThanOrEqual(3);
    const t = await mk(live);
    await t.ok('cheat.apply', { ops: [{ op: 'level', value: 40 }, { op: 'regions' }] });
    await t.ok('dev.grant', { flags: [...live.storyById.values()].filter((q) => q.kind === 'main').map((q) => storyFlag(q.id)) });
    const claim = (step: number) => t.run('reward.claim', { source: { kind: 'chain', key: chainFlag(chain.id, step), chainId: chain.id, step } });
    const done = () => chain.steps.map((_, i) => !!t.ch().flags[chainFlag(chain.id, i + 1)]);
    for (let s = 1; s < n; s++) expect((await claim(s)).ok, `bước ${s}`).toBe(true);
    const half = done();
    await t.to('ranger');
    expect(done()).toEqual(half);
    expect((await claim(n)).ok).toBe(true);
    const total = () => [t.ch().gold, t.ch().exp, t.owned().length];
    for (const cls of ['guardian', 'ranger'] as const) {
      await t.to(cls);
      const before = total();
      for (let s = 1; s <= n; s++) await claim(s);
      expect(total()).toEqual(before);
    }
  });
});

describe('TC-100-X-3 · đổi bé + giới + nghề một lệnh (AC-100-3-6, 8-5; phần không cần trình duyệt)', () => {
  const change = { levelId: 'village', classId: 'ranger', kid: 'kem', gender: 'male' };

  it('ghi đúng một lần; mở lại dịch vụ thấy đủ 3 thay đổi', async () => {
    const t = await mk();
    const commit = t.storage.commit.bind(t.storage);
    let commits = 0;
    t.storage.commit = async (ops) => {
      commits++;
      return commit(ops);
    };
    await t.ok('character.change', change);
    expect(commits).toBe(1);
    const again = await open(t.storage, content, t.id);
    expect([again.ch().classId, again.ch().gender, kidOf(again.ch())]).toEqual(['ranger', 'male', 'kem']);
  });

  it('ghi hỏng: cả 3 trường và mọi dữ liệu khác không đổi', async () => {
    const t = await mk();
    const before = await t.storage.exportData();
    t.storage.commit = async () => {
      throw new Error('ổ đầy');
    };
    const r = await t.run('character.change', change).catch(() => ({ ok: false }));
    expect(r.ok).toBe(false);
    expect([t.ch().classId, t.ch().gender]).toEqual(['guardian', 'female']);
    expect(await t.storage.exportData()).toEqual(before);
  });
});
