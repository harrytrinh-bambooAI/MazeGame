// E1-6 / E2-1 → TRAN-PHAI-ASCENDANCY v1.07 · cờ `tal:<nghề>:<nút>` của save cũ đọc được trên cây vòng của 3 nghề; khoá excludes (rẽ 2 và rẽ 3 nút); điểm kiếm 2 / 3 / 3 / 4.
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId, type Content } from '@/content';
import { talentBuy } from '../commands/talentCommands';
import { storyFlag } from '../story/story';
import { talentBuyCheck, talentEarned, talentFlag, talentOwned, talentRespecFlags, talentSpend, talentTreeOf } from './talents';

type F = Record<string, true>;
const content: Content = getContent();
const CLASSES: ClassId[] = ['guardian', 'mage', 'ranger'];
const done = (c: string, ...m: number[]): F => Object.fromEntries((m.length ? m : [10, 20, 30, 40]).map((x) => [storyFlag(`TL-${c}-${x}`), true as const]));
const own = (c: string, ...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag(c as ClassId, i), true as const]));
const spend = (c: ClassId, f: F, level = 40) => talentSpend(content, talentTreeOf(content, c)!, talentOwned(content, c, f), level, f);

describe('save cũ 0.9.2 / 0.9.3 trên cây vòng (Hộ vệ xem talentsRing.test)', () => {
  it('Pháp sư: Lối Sét trọn t1-t3 → loi1.1 + loi1.2 + loi1.3; Lối Phép t2 → loi2.1; Tường Băng → Băng Chắn; không mất nút nào', () => {
    const f = { ...own('mage', 'set_nhay.t1', 'set_nhay.t2', 'set_nhay.t3', 'phep_kich_phep.t2', 'tuong_bang.a'), ...done('mage', 10, 20, 30) };
    const o = talentOwned(content, 'mage', f);
    for (const id of ['loi1.1', 'loi1.2', 'loi1.3', 'loi2.1', 'he1.f0']) expect(o.has(id), id).toBe(true);
    expect(o.has('he1.f1')).toBe(false);
    expect(spend('mage', f, 30).left).toBeGreaterThanOrEqual(0);
  });
  it('Xạ thủ: Lối Dấu t1-t2 → loi1.1 + loi1.2; nút nhỏ Hạ Xa (m2a) → loi2.1; Phát Xuyên → he2.f0', () => {
    const f = { ...own('ranger', 'dau_chong.t1', 'dau_chong.t2', 'ha_mot_no_nhieu.m2a', 'phat_xuyen.a'), ...done('ranger', 10, 20, 30) };
    const o = talentOwned(content, 'ranger', f);
    for (const id of ['loi1.1', 'loi1.2', 'loi2.1', 'he2.f0']) expect(o.has(id), id).toBe(true);
    expect(o.has('loi2.2')).toBe(false);
  });
  it('tẩy xoá cả cờ cũ của Pháp sư và Xạ thủ; không còn nút nào, T0 giữ', () => {
    for (const [c, olds] of [['mage', ['set_nhay.t1', 'tuong_bang.a']], ['ranger', ['dau_chong.t1', 'phat_xuyen.a']]] as const) {
      const f = { ...own(c, ...olds), ...done(c, 10, 20, 30) };
      const removed = talentRespecFlags(content, c, f);
      for (const o of olds) expect(removed).toContain(`tal:${c}:${o}`);
      const after = Object.fromEntries(Object.entries(f).filter(([k]) => !removed.includes(k))) as F;
      expect(spend(c, after, 30).spent).toBe(0);
    }
  });
  it('khoá cờ vẫn là tal:<nghề>:<nút> (cờ nằm trong CharacterRecord.flags từng bé)', () => {
    expect(talentFlag('mage', 'set_nhay.t1')).toBe('tal:mage:set_nhay.t1');
  });
});

describe('khoá theo excludes: mỗi rẽ chọn 1 (rẽ 2 nút của Hộ vệ / Xạ thủ, rẽ 3 nút của Pháp sư)', () => {
  const forks = CLASSES.flatMap((c) => talentTreeOf(content, c)!.branches.filter((b) => b.dir === 'F').map((b) => ({ c, nodes: b.nodes.map((n) => n.id), level: b.nodes[0]!.gate.level })));
  const pairs = forks.flatMap(({ c, nodes }) => nodes.flatMap((a) => nodes.filter((b) => b !== a).map((b) => ({ c, a, b }))));
  it('có 5 rẽ và 12 cặp (có hướng) loại trừ', () => {
    expect(forks).toHaveLength(5);
    expect(pairs).toHaveLength(2 + 2 + 6 + 2 + 2);
  });
  it.each(pairs)('$c: có $a thì $b lock; chưa có thì mua được', ({ c, a, b }) => {
    expect(talentBuyCheck(content, c, b, 40, { ...done(c), ...own(c, a) })).toEqual({ ok: false, reason: 'lock' });
    expect(talentBuyCheck(content, c, a, 40, done(c)).ok).toBe(true);
  });
  it('Tẩy điểm gỡ khoá: cờ nút rẽ bị xoá → mua lại nút kia được', () => {
    const f = { ...done('mage'), ...own('mage', 'he1.f1') };
    const removed = talentRespecFlags(content, 'mage', f);
    expect(removed).toContain('tal:mage:he1.f1');
    const after = Object.fromEntries(Object.entries(f).filter(([k]) => !removed.includes(k))) as F;
    expect(talentBuyCheck(content, 'mage', 'he1.f2', 40, after).ok).toBe(true);
  });
  it('lệnh talent.buy trả LOCKED "Đã chọn nút kia." và không ghi cờ', () => {
    const view = { character: { classId: 'ranger', level: 40, flags: { ...done('ranger'), ...own('ranger', 'he1.f0') } } } as never;
    const r = talentBuy(view, { type: 'talent.buy', nodeId: 'he1.f1' } as never, { content } as never) as { ok: boolean };
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).toContain('Đã chọn nút kia.');
  });
});

describe('điểm kiếm 2 / 3 / 3 / 4 (L3), trần 12, theo (bé, nghề)', () => {
  it('earned theo mốc; nghề khác không tính', () => {
    for (const c of CLASSES) {
      expect([[10], [10, 30], [10, 20, 30], [10, 20, 30, 40]].map((m) => talentEarned(content, c, done(c, ...m)))).toEqual([2, 5, 8, 12]);
      expect(talentEarned(content, c, {})).toBe(0);
    }
    expect(talentEarned(content, 'mage', done('guardian', 10, 20))).toBe(0);
  });
  it('trần 12 (AC-E2-5-5): save cũ hoàn thêm điểm vẫn không vượt 12', () => {
    const r = { 'talrefund:mage:set_nhay': true as const, 'talrefund:mage:phep_kich_phep': true as const };
    expect(talentEarned(content, 'mage', { ...done('mage'), ...r })).toBe(12);
    expect(talentEarned(content, 'mage', { ...done('mage', 10), ...r })).toBe(4);
  });
  it('mua: còn điểm thì mua được; hết thì points (đã tiêu 2 mà mới 1 mốc)', () => {
    expect(talentBuyCheck(content, 'ranger', 'loi1.1', 10, done('ranger', 10)).ok).toBe(true);
    expect(talentBuyCheck(content, 'ranger', 'loi2.1', 10, { ...done('ranger', 10), ...own('ranger', 'ht1.1') })).toEqual({ ok: false, reason: 'points' });
  });
  it('Tẩy không đụng earned: cờ story giữ, điểm hoàn về earned', () => {
    const f = { ...done('mage', 10, 20), ...own('mage', 'loi1.1', 'vk2.1') };
    const removed = talentRespecFlags(content, 'mage', f);
    const after = Object.fromEntries(Object.entries(f).filter(([k]) => !removed.includes(k))) as F;
    expect(spend('mage', after, 20).left).toBe(5);
  });
  it('cờ tal: theo (bé, nghề): chỉ nghề đó đọc', () => {
    expect(talentOwned(content, 'mage', own('guardian', 'loi1.1')).has('loi1.1')).toBe(false);
  });
});
