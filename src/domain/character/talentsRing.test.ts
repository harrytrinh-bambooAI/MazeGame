// Cây vòng tròn của Hộ vệ (TRAN-PHAI-ASCENDANCY v1.07 §3, §7; REVIEW-TP-POE §8): dữ liệu, luật mua, tầng Lối theo L5, điểm 2 / 5 / 8 / 12, quy đổi save 0.9.2, tẩy.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { storyFlag } from '../story/story';
import { talentBuyCheck, talentEarned, talentFlag, talentLaneTier, talentOwned, talentRespecFlags, talentSpend, talentTreeOf } from './talents';

const content = getContent();
type F = Record<string, true>;
const tl = (...marks: number[]): F => Object.fromEntries(marks.map((m) => [storyFlag(`TL-guardian-${m}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag('guardian', i), true as const]));
const tree = talentTreeOf(content, 'guardian')!;
const nodes = tree.branches.flatMap((b) => b.nodes).filter((n) => !n.auto && n.tier > 0);
const state = (id: string, level: number, flags: F) => talentSpend(content, tree, talentOwned(content, 'guardian', flags), level, flags).nodes.find((n) => n.id === id)!.state;

describe('Hộ vệ · dữ liệu cây vòng tròn', () => {
  it('8 nhánh L L F F V V H H, 16 nút, mở hết 24 (rẽ tính 1 nút), mỗi nhánh đúng chuỗi giá của Mia', () => {
    expect(tree.branches.map((b) => b.dir)).toEqual(['L', 'L', 'F', 'F', 'V', 'V', 'H', 'H']);
    expect(nodes).toHaveLength(16);
    const costs = Object.fromEntries(tree.branches.map((b) => [b.dir + ':' + b.label, b.nodes.filter((n) => !n.auto && n.tier > 0).map((n) => n.cost)]));
    expect(Object.values(costs)).toEqual([[1, 3], [1, 1], [2, 2], [2, 2], [2, 2], [1, 3], [2, 2], [1, 1]]);
    const total = nodes.reduce((a, n) => a + n.cost, 0) - 2 * 2; // 2 rẽ × (2 nút giá 2 → tính 1)
    expect(total).toBe(24);
  });
  it('mỗi nhánh VŨ KHÍ đúng 1 loại vũ khí có trong weaponTypes; nút giá 3 luôn cấp 30; nút đầu chuỗi cấp 10', () => {
    expect(tree.branches.filter((b) => b.dir === 'V').map((b) => b.weapon)).toEqual(['sword', 'hammer']);
    for (const n of nodes.filter((x) => x.cost === 3)) expect(n.gate.level).toBe(30);
    for (const b of tree.branches.filter((x) => x.dir !== 'F')) expect(b.nodes.find((n) => !n.auto && n.tier > 0)!.gate.level).toBe(10);
  });
  it('2 rẽ từ Tâm: mỗi rẽ 2 nút khoá nhau (đối xứng); rẽ đầu cấp 20, rẽ sau cấp 30', () => {
    const f = tree.branches.filter((b) => b.dir === 'F');
    expect(f.map((b) => b.nodes.map((n) => n.gate.level))).toEqual([[20, 20], [30, 30]]);
    for (const b of f) for (const n of b.nodes) expect(b.nodes.find((x) => x.id !== n.id)!.excludes).toEqual([n.id]);
  });
  it('tên ≤ 2 từ, không trùng; mỗi nút có icon và 1–3 dòng tác dụng; nút lớn rẽ có chiêu phụ id tal_<nghề>_<nút> = hành vi skillId', () => {
    const names = nodes.map((n) => n.name!);
    expect(new Set(names).size).toBe(16);
    for (const n of nodes) {
      expect(n.name!.split(' ').length).toBeLessThanOrEqual(2);
      expect(n.icon).toBeTruthy();
      expect(n.fx!.length).toBeGreaterThanOrEqual(1);
    }
    for (const n of tree.branches.filter((b) => b.dir === 'F').flatMap((b) => b.nodes)) {
      expect(n.skill!.id).toBe(`tal_${tree.classId}_${n.id.replace('.', '_')}`);
      expect(n.skill!.behavior).toBe(n.skillId);
    }
  });
});

describe('Hộ vệ · điểm kiếm và tiêu (L3): 2 / 5 / 8 / 12, trần 12', () => {
  it('earned theo số mốc Thử Luyện xong', () => {
    expect([[], [10], [10, 20], [10, 20, 30], [10, 20, 30, 40]].map((m) => talentEarned(content, 'guardian', tl(...m)))).toEqual([0, 2, 5, 8, 12]);
  });
  it('không cần cờ earnLive: chưa có điểm thì "points", có 2 điểm thì mua được nút giá 1 và giá 2 nhưng không tới 3', () => {
    expect(content.talents.earnLive).toBe(false);
    expect(state('loi1.1', 10, tl())).toBe('quest');
    expect(state('loi1.1', 10, tl(10))).toBe('open');
    expect(state('vk1.1', 10, tl(10))).toBe('open');
    expect(talentBuyCheck(content, 'guardian', 'loi1.1', 10, tl(10)).ok).toBe(true);
    expect(state('ht1.1', 10, { ...tl(10), ...own('loi1.1', 'loi2.1') })).toBe('points');
  });
  it('build đầy đủ 12 điểm (mẫu của Mia) mua được hết; thêm một nút nữa → points; spent ≤ 12', () => {
    const build = ['loi1.1', 'loi1.2', 'loi2.1', 'loi2.2', 'vk1.1', 'ht1.1', 'ht2.1', 'ht2.2'];
    const all = tl(10, 20, 30, 40);
    const flags: F = { ...all, ...own(...build) };
    const s = talentSpend(content, tree, talentOwned(content, 'guardian', flags), 40, flags);
    expect(s.spent).toBe(12);
    expect(s.left).toBe(0);
    expect(state('he1.f0', 40, flags)).toBe('points');
  });
  it('mua theo thứ tự chuỗi: nút 2 cần nút 1 (prev); nút giá 3 cần đủ cấp 30 và Thử Luyện', () => {
    expect(state('loi1.2', 30, tl(10, 20, 30))).toBe('prev');
    expect(state('loi1.2', 29, { ...tl(10, 20, 30), ...own('loi1.1') })).toBe('level');
    expect(state('loi1.2', 30, { ...tl(10, 20), ...own('loi1.1') })).toBe('quest');
    expect(state('loi1.2', 30, { ...tl(10, 20, 30), ...own('loi1.1') })).toBe('open');
  });
  it('rẽ chọn 1: mua Lao Cứu thì Neo Bạn bị khoá (lock); tẩy gỡ khoá', () => {
    const base = { ...tl(10, 20) };
    expect(state('he1.f1', 20, { ...base, ...own('he1.f0') })).toBe('lock');
    const flags = { ...base, ...own('he1.f0') };
    const removed = talentRespecFlags(content, 'guardian', flags);
    expect(removed).toEqual([talentFlag('guardian', 'he1.f0')]);
    expect(state('he1.f1', 20, base)).toBe('open');
  });
  it('tầng tự mở t1..t4 không mua được', () => {
    expect(talentBuyCheck(content, 'guardian', 'khien_day_len.t1', 40, tl(10, 20, 30, 40)).ok).toBe(false);
  });
});

describe('Hộ vệ · tầng Lối (L5) và cỗ máy', () => {
  const lane = 'khien_day_len';
  it('chưa có nút → T0; 1 nút giá 1 → trần T2; 2 nút → T3; tầng thật = min(trần, cổng Thử Luyện)', () => {
    expect(talentLaneTier(content, 'guardian', lane, tl(10))).toBe(0);
    expect(talentLaneTier(content, 'guardian', lane, { ...tl(10), ...own('loi1.1') })).toBe(1);
    expect(talentLaneTier(content, 'guardian', lane, { ...tl(10, 20, 30), ...own('loi1.1') })).toBe(2);
    expect(talentLaneTier(content, 'guardian', lane, { ...tl(10, 20, 30), ...own('loi1.1', 'loi1.2') })).toBe(3);
    expect(talentLaneTier(content, 'guardian', lane, { ...tl(10, 20, 30), ...own('loi2.1', 'loi2.2') })).toBe(0); // nút của Lối kia không tính
  });
  it('1 nút giá ≥ 2 cũng cho trần T3 (chuỗi 1 nút giá 2 của nghề khác); ở Hộ vệ nút đầu giá 1 nên T2', () => {
    expect(talentLaneTier(content, 'guardian', 'giao_xuyen_nay', { ...tl(10, 20, 30), ...own('loi2.1') })).toBe(2);
  });
  it('save cũ chỉ có cờ tầng t1 / t2 / t3 (không cờ Thử Luyện): tầng Lối giữ đúng như 0.9.4 (1 / 2 / 3)', () => {
    const t = (n: number) => talentLaneTier(content, 'guardian', lane, own(...[1, 2, 3].slice(0, n).map((i) => `khien_day_len.t${i}`)));
    expect([t(1), t(2), t(3)]).toEqual([1, 2, 3]);
  });
});

describe('Hộ vệ · save 0.9.2 / 0.9.3 chuyển sang cây mới, không mất điểm (REVIEW-TP-POE D3, D4)', () => {
  const old: F = { ...own('khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.t3', 'cuu_ho.a', 'giao_xuyen_nay.t1', 'giao_xuyen_nay.m2a'), ...tl(10, 20, 30), 'talrefund:guardian:khien_day_len': true };
  it('cờ cũ đọc thành nút mới: Lối Khiên trọn → loi1.1 + loi1.2, Lao Cứu → he1.f0, nút nhỏ Nảy Thêm → loi2.1; cờ talrefund giữ', () => {
    const o = talentOwned(content, 'guardian', old);
    for (const id of ['loi1.1', 'loi1.2', 'he1.f0', 'loi2.1']) expect(o.has(id)).toBe(true);
    expect(o.has('loi2.2')).toBe(false);
    expect(talentEarned(content, 'guardian', old)).toBe(9); // 8 (3 mốc) + 1 hoàn
    expect(old['talrefund:guardian:khien_day_len']).toBe(true);
  });
  it('điểm không mất: spent mới ≤ max(earned, spent) và left ≥ 0; cờ cũ không bị xoá khi đọc', () => {
    const s = talentSpend(content, tree, talentOwned(content, 'guardian', old), 30, old);
    expect(s.spent).toBe(1 + 3 + 2 + 1); // loi1.1 + loi1.2 + he1.f0 + loi2.1
    expect(s.left).toBeGreaterThanOrEqual(0);
    expect(Object.keys(old)).toContain('tal:guardian:khien_day_len.t1');
  });
  it('tẩy xoá cả cờ cũ: sau tẩy không còn nút nào, left = earned, cờ talrefund và T0 giữ', () => {
    const removed = talentRespecFlags(content, 'guardian', old);
    expect(removed).toEqual(expect.arrayContaining(['tal:guardian:khien_day_len.t1', 'tal:guardian:cuu_ho.a', 'tal:guardian:giao_xuyen_nay.m2a']));
    expect(removed.some((f) => f.startsWith('talrefund'))).toBe(false);
    const after = Object.fromEntries(Object.entries(old).filter(([k]) => !removed.includes(k))) as F;
    const s = talentSpend(content, tree, talentOwned(content, 'guardian', after), 30, after);
    expect(s.spent).toBe(0);
    expect(s.left).toBe(talentEarned(content, 'guardian', after));
  });
});
