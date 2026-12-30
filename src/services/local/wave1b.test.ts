// Đợt 1B: đom đóm cộng dồn theo nhân vật (không trùng), chọn 1 trong 3 thưởng boss (một lần mỗi nhân vật/boss), save cũ vẫn tải.
import { describe, expect, it } from 'vitest';
import { BOSS_PICK_TABLE, bossOfferKey, bossPickOptions, pendingBossPicks } from '@/domain/loot/bossPick';
import { CharacterRecord } from '@/domain/records';
import { content, factories, now } from './testkit';
import { LocalGameService } from './LocalGameService';

describe('bảng chọn thưởng boss', () => {
  it('3 món cố định, trang sách đúng 1, không ngẫu nhiên', () => {
    expect(BOSS_PICK_TABLE.length).toBe(3);
    const a = bossPickOptions(content, 'forest');
    expect(a).toEqual(bossPickOptions(content, 'forest'));
    expect(a.map((o) => o.id)).toEqual(['pages', 'shards', 'potions']);
    expect(a[0]!.stacks).toEqual({ 'page:skill': 1 });
    expect(Object.values(a[1]!.stacks)).toEqual([2]);
  });
});

describe.each(factories)('đợt 1B trên $name', ({ make }) => {
  async function setup() {
    const svc = new LocalGameService(await make(), content, { allowDev: true, now });
    await svc.init();
    const c = await svc.createCharacter({ name: 'Bơ', classId: 'ranger', gender: 'male' }, { starterKit: true });
    await svc.openCharacter(c.id);
    return { svc, c };
  }
  it('đom đóm cộng dồn, gửi lại cùng chuyến không cộng trùng, số lạ bị từ chối', async () => {
    const { svc, c } = await setup();
    const d = (amount: number, runKey: string, id: string) => svc.dispatch<{ total: number }>({ type: 'character.fireflies', charId: c.id, requestId: id, amount, runKey });
    const r1 = await d(2, 'run1', 'a');
    expect(r1.ok && r1.value.total).toBe(2);
    const r2 = await d(2, 'run1', 'b'); // cùng runKey, requestId khác
    expect(r2.ok && r2.value.total).toBe(2);
    const r3 = await d(3, 'run2', 'c');
    expect(r3.ok && r3.value.total).toBe(5);
    expect((await d(4, 'x', 'd')).ok).toBe(false);
    expect((await d(-1, 'x', 'e')).ok).toBe(false);
    expect(svc.view(c.id)!.character.fireflies).toBe(5);
  });
  it('save cũ không có trường fireflies vẫn hợp lệ', async () => {
    const { svc, c } = await setup();
    const old = { ...svc.view(c.id)!.character } as Record<string, unknown>;
    delete old.fireflies;
    expect(CharacterRecord.safeParse(old).success).toBe(true);
  });
  it('chọn thưởng boss: cần đã thanh tẩy, một lần mỗi (nhân vật, boss), nhận đúng món', async () => {
    const { svc, c } = await setup();
    const pick = (pickId: string, id: string, bossKey = 'bk1') =>
      svc.dispatch<{ duplicate: boolean }>({ type: 'boss.pick', charId: c.id, requestId: id, bossKey, bossId: 'moss_bear', regionId: 'forest', pick: pickId });
    expect((await pick('shards', 'p0')).ok).toBe(false); // chưa nhận thưởng boss
    const claim = await svc.dispatch({ type: 'reward.claim', charId: c.id, requestId: 'cl', source: { kind: 'boss', key: 'bk1', bossId: 'moss_bear', regionId: 'forest', level: 5 } });
    expect(claim.ok).toBe(true);
    const shardKey = Object.keys(bossPickOptions(content, 'forest')[1]!.stacks)[0]!;
    const before = svc.view(c.id)!.stacks.get(shardKey)?.qty ?? 0;
    expect((await pick('bogus', 'p1')).ok).toBe(false);
    const ok = await pick('shards', 'p2');
    expect(ok.ok && ok.value.duplicate).toBe(false);
    expect(svc.view(c.id)!.stacks.get(shardKey)!.qty).toBe(before + 2);
    // đánh lại boss (khóa thưởng mới) vẫn không có lượt chọn thứ hai
    await svc.dispatch({ type: 'reward.claim', charId: c.id, requestId: 'cl2', source: { kind: 'boss', key: 'bk2', bossId: 'moss_bear', regionId: 'forest', level: 5 } });
    // PD-569/587: claim boss lần đầu đã chắc 1 trang sách (loot live) → so trước/sau lượt chọn thứ hai
    const pagesBefore = svc.view(c.id)!.stacks.get('page:skill')?.qty ?? 0;
    const again = await pick('pages', 'p3', 'bk2');
    expect(again.ok && again.value.duplicate).toBe(true);
    expect(svc.view(c.id)!.stacks.get('page:skill')?.qty ?? 0).toBe(pagesBefore);
  });
  it('lượt chọn boss còn treo (đóng app trước khi chọn) được mời lại, chỉ một lần, không trùng', async () => {
    const { svc, c } = await setup();
    const keys = () => new Set(svc.view(c.id)!.grants.keys());
    expect(pendingBossPicks(content, keys(), c.id)).toEqual([]);
    await svc.dispatch({ type: 'reward.claim', charId: c.id, requestId: 'cl', source: { kind: 'boss', key: 'bk1', bossId: 'moss_bear', regionId: 'forest', level: 5 } });
    // "mở lại app": chỉ còn dữ liệu đã lưu — lượt chờ vẫn còn
    const pend = pendingBossPicks(content, keys(), c.id);
    expect(pend).toEqual([{ key: bossOfferKey(c.id, 'moss_bear'), bossId: 'moss_bear', regionId: 'forest' }]);
    const pick = (id: string, pickId = 'potions') =>
      svc.dispatch<{ duplicate: boolean }>({ type: 'boss.pick', charId: c.id, requestId: id, bossKey: pend[0]!.key, bossId: 'moss_bear', regionId: 'forest', pick: pickId });
    const r = await pick('q1');
    expect(r.ok && r.value.duplicate).toBe(false);
    expect(pendingBossPicks(content, keys(), c.id)).toEqual([]);
    const pagesBefore = svc.view(c.id)!.stacks.get('page:skill')?.qty ?? 0; // claim boss lần đầu đã chắc 1 trang (PD-569/587)
    const again = await pick('q2', 'pages');
    expect(again.ok && again.value.duplicate).toBe(true);
    expect(svc.view(c.id)!.stacks.get('page:skill')?.qty ?? 0).toBe(pagesBefore);
    // đánh lại boss không tạo lượt chờ mới
    await svc.dispatch({ type: 'reward.claim', charId: c.id, requestId: 'cl2', source: { kind: 'boss', key: 'bk2', bossId: 'moss_bear', regionId: 'forest', level: 5 } });
    expect(pendingBossPicks(content, keys(), c.id)).toEqual([]);
  });
  it('khóa chờ của boss khác / chưa thanh tẩy không dùng làm bằng chứng được', async () => {
    const { svc, c } = await setup();
    const r = await svc.dispatch({ type: 'boss.pick', charId: c.id, requestId: 'x', bossKey: bossOfferKey(c.id, 'moss_bear'), bossId: 'moss_bear', regionId: 'forest', pick: 'shards' });
    expect(r.ok).toBe(false);
  });
  it('save cũ (đã thanh tẩy, không có khóa chờ) không bị mời lượt hồi tố', async () => {
    const { c } = await setup();
    const keys = new Set(['run:old:boss1', `boss:${c.id}`]);
    expect(pendingBossPicks(content, keys, c.id)).toEqual([]);
  });
});
