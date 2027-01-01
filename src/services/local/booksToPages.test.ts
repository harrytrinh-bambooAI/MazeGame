// S99-14 (PD-790): cờ classKit bật → sách biến thể thành 6 trang: chỗ trao (AC-SB-3, 4) và sách đã có (AC-SB-5).
import { describe, expect, it, vi } from 'vitest';
import { ClassId } from '@/content';
import { variantFlag } from '@/domain/character/skillBooks';
import { SAVE_VERSION } from '@/domain/records';
import { LocalGameService } from './LocalGameService';
import { content, factories, harness, type Harness } from './testkit';

const PER = content.progression.skillBooks.pagesPerBook;
const BOOKS = ['book:variant_1', 'book:variant_2', 'book:variant'];
const stack = (h: Harness, k: string) => h.view().stacks.get(k)?.qty ?? 0;
const books = (h: Harness) => BOOKS.reduce((a, k) => a + stack(h, k), 0);

async function ready(classId: ClassId, storyId: string) {
  const h = await harness(await factories[0]!.make(), classId);
  await h.ok('dev.grant', { exp: 50_000_000, flags: content.storyById.get(storyId)!.prereq.map((p) => `story:${p}`) });
  return h;
}
const claim = (h: Harness, storyId: string, pick?: string) =>
  h.ok<{ stacks: { key: string }[] }>('reward.claim', { source: { kind: 'story', key: `story:${storyId}`, storyId, ...(pick ? { pick } : {}) } });

describe.each(ClassId.options)('S99-14 chỗ trao · %s', (classId) => {
  it.each(['SQ-THU-03', 'SQ-THU-05', 'SQ-BANDO-05'])('AC-SB-3 %s: 6 trang + trang sẵn của thưởng, 0 sách, nhận đúng 1 lần', async (id) => {
    const h = await ready(classId, id);
    const want = PER + (content.storyById.get(id)!.grants.pages ?? 0);
    const r = await claim(h, id);
    expect(r.stacks.filter((s) => s.key.startsWith('book:'))).toEqual([]);
    expect([stack(h, 'page:skill'), books(h)]).toEqual([want, 0]);
    await claim(h, id);
    expect(stack(h, 'page:skill')).toBe(want);
  });

  it.each([['SQ-BANDO-03', 'book:variant_1'], ['SQ-BANDO-04', 'book:variant']])('AC-SB-4 rương %s chọn %s → 6 trang', async (id, pick) => {
    const h = await ready(classId, id!);
    await claim(h, id!, pick);
    expect([stack(h, 'page:skill'), books(h)]).toEqual([PER, 0]);
  });
});

describe.each(factories)('S99-14 sách đã có · $name', ({ make }) => {
  const seed = async (classId: ClassId) => {
    const h = await harness(await make(), classId);
    await h.ok('dev.grant', { stacks: { 'book:variant_1': 2, 'book:variant_2': 1, 'book:variant': 3, 'page:skill': 5 }, flags: [variantFlag('x')] });
    return h;
  };
  const total = 5 + 6 * PER;

  it.each(ClassId.options)('AC-SB-5 %s: đổi đúng một lần, trang cũ và dạng đã học còn nguyên', async (classId) => {
    const h = await seed(classId);
    const a = await h.reopen();
    expect([books(a), stack(a, 'page:skill')]).toEqual([0, total]);
    expect(a.view().character.flags[variantFlag('x')]).toBe(true);
    const b = await a.reopen();
    await b.svc.openCharacter(b.charId);
    expect([books(b), stack(b, 'page:skill')]).toEqual([0, total]);
    expect(await b.storage.getMeta('saveVersion')).toBe(SAVE_VERSION);
    expect(SAVE_VERSION).toBe(6);
  });

  it('AC-SB-5: hai lượt mở cùng lúc không cộng hai lần', async () => {
    const h = await seed('mage');
    const svc = new LocalGameService(h.storage, content, { allowDev: true });
    await svc.init();
    await Promise.all([svc.openCharacter(h.charId), svc.openCharacter(h.charId)]);
    expect(svc.view(h.charId)!.stacks.get('page:skill')!.qty).toBe(total);
  });

  it('AC-SB-5: đóng app giữa chừng (ghi hỏng) không mất, không nhân đôi', async () => {
    const h = await seed('guardian');
    const spy = vi.spyOn(h.storage, 'commit').mockRejectedValueOnce(new Error('đóng app'));
    const a = await h.reopen();
    expect([books(a), stack(a, 'page:skill')]).toEqual([6, 5]);
    spy.mockRestore();
    const b = await a.reopen();
    expect([books(b), stack(b, 'page:skill')]).toEqual([0, total]);
  });
});

it('cheat «sach» khi classKit bật cho trang, không cho sách', async () => {
  const h = await harness(await factories[0]!.make(), 'mage');
  await h.ok('cheat.apply', { ops: [{ op: 'stack', key: 'book:variant_1', value: 2 }] });
  expect([books(h), stack(h, 'page:skill')]).toEqual([0, 2 * PER]);
});

// K-260101-11 (K993 BT-10, TC-099-7-17).
describe('BT-10 · Gọi Thú có 2 cuốn sách (AC-099-7-17)', () => {
  it('2 cuốn → +12 trang đúng một lần, mở lại +0, SAVE_VERSION vẫn 6', async () => {
    const h = await harness(await factories[0]!.make(), 'beastmaster');
    await h.ok('dev.grant', { stacks: { 'book:variant_1': 1, 'book:variant_2': 1 }, flags: [variantFlag('x')] });
    const a = await h.reopen();
    expect([books(a), stack(a, 'page:skill')]).toEqual([0, 12]);
    const b = await a.reopen();
    expect([books(b), stack(b, 'page:skill')]).toEqual([0, 12]);
    expect(await b.storage.getMeta('saveVersion')).toBe(6);
  });
});
