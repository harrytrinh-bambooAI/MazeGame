// E2-2a (EST-093 §8.2 Q-E2-2, PD-571, PD-577) → TRAN-PHAI v1.07: chiêu phụ Trấn Phái (trường `skill` ở nút HỆ CHIÊU của cây vòng) + `applyAuxMinor` (zero-trust).
// Domain-only: sim / golden / giao thức không đổi.
import { buildContent, RAW_CONTENT, type ClassId, type Content } from '@/content';
import { talentSkillsOf } from './classKit';
import { applyAuxMinor, talentBuyCheck, talentFlag } from './talents';
import { storyFlag } from '../story/story';

type F = Record<string, true>;
type Raw = { live?: boolean; trees: { classId: string; branches: { laneId?: string; nodes: { id: string; kind?: string; skill?: { behavior: string }; skillId?: string; effect?: { param: string; delta: number; cap: number } }[] }[] }[] };
const build = (mut?: (t: Raw) => void, live = true): Content => {
  const t = structuredClone(RAW_CONTENT.talents) as Raw;
  mut?.(t);
  return buildContent({ ...RAW_CONTENT, talents: { ...t, live } });
};
const on = build();
const off = build(undefined, false);
const own = (c: string, ...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag(c as ClassId, i), true as const]));
const done = (c: string): F => Object.fromEntries([10, 20, 30, 40].map((m) => [storyFlag(`TL-${c}-${m}`), true as const]));

// 11 chiêu phụ của nhánh HỆ CHIÊU: nút → [nghề, hành vi, chiêu nguồn chép số nguyên (null = chiêu mới của cây vòng)].
const AUX: [string, ClassId, string, string | null][] = [
  ['he1.f0', 'guardian', 'dash', 'thunder_step_2'],
  ['he1.f1', 'guardian', 'anchor_shield', null],
  ['he2.f0', 'guardian', 'slow_zone', 'ice_ring_2'],
  ['he2.f1', 'guardian', 'root_zone', 'vine_trap_2_v'],
  ['he1.f0', 'mage', 'ice_wall', 'ice_ring_2_v'],
  ['he1.f1', 'mage', 'rain', 'light_storm_3'],
  ['he1.f2', 'mage', 'bounce_shot', null],
  ['he1.f0', 'ranger', 'root_zone', 'vine_trap_2_v'],
  ['he1.f1', 'ranger', 'slow_zone', 'vine_trap_2'],
  ['he2.f0', 'ranger', 'power_shot', 'leaf_arrow_1'],
  ['he2.f1', 'ranger', 'bounce_shot', null],
];
const skillOf = (c: Content, cls: ClassId, flags: F, id: string) => talentSkillsOf(c, cls, flags).find((s) => s.id === id);
const sid = (node: string, cls: ClassId) => `tal_${cls}_${node.replace('.', '_')}`;

describe('A · trường `skill` ở nút HỆ CHIÊU + talentSkillsOf', () => {
  it.each(AUX)('%s (%s) %s: có `skill` id tal_<nghề>_<nút>, behavior = skillId, số chép từ %s', (node, cls, behavior, src) => {
    const n = on.talents.trees.find((t) => t.classId === cls)!.branches.flatMap((b) => b.nodes).find((x) => x.id === node)!;
    expect(n.skill, node).toBeDefined();
    expect(n.skill!.id).toBe(sid(node, cls));
    expect(n.skill!.behavior).toBe(behavior);
    expect(n.skill!.classId).toBe(cls);
    if (src) {
      const from = on.skills.get(src)!;
      expect(n.skill!.params).toEqual(from.params);
      expect(n.skill!.cooldownMs).toBe(from.cooldownMs);
      expect(n.skill!.manaCost).toBe(from.manaCost);
    }
    expect(on.skills.has(n.skill!.id)).toBe(false); // không trùng chiêu kho
  });
  it('PD-577: Núi Trấn mượn fx ice', () => expect(skillOf(on, 'guardian', own('guardian', 'he2.f0'), sid('he2.f0', 'guardian'))!.params['fx']).toBe('ice'));
  it.each(AUX)('%s (%s) %s: đã mua (cờ bật) → vào kho Trấn Phái; chưa mua → không', (node, cls, behavior) => {
    expect(skillOf(on, cls, own(cls, node), sid(node, cls))?.behavior).toBe(behavior);
    expect(skillOf(on, cls, {}, sid(node, cls))).toBeUndefined();
  });
  it.each(AUX)('%s (%s) %s: cờ Trấn Phái tắt → không chiêu nào (trùng bit như nay)', (node, cls) => {
    expect(talentSkillsOf(off, cls, own(cls, node))).toEqual([]);
  });
  it('lệch: behavior ≠ skillId → nạp nội dung báo lỗi nêu nút', () => {
    expect(() => build((t) => { t.trees[0]!.branches.flatMap((b) => b.nodes).find((n) => n.id === 'he1.f0')!.skill!.behavior = 'rain'; })).toThrow(/he1\.f0/);
  });
  it('nút nhỏ không được mang `skill`', () => {
    expect(() => build((t) => { const n = t.trees[0]!.branches.flatMap((b) => b.nodes).find((x) => x.id === 'vk1.1')!; n.skill = { behavior: 'dash' }; })).toThrow();
  });
});

describe('A · luật khoá: đủ cấp + Thử Luyện mua được, excludes giữ cả rẽ 2 và rẽ 3 nút', () => {
  // Cổng cấp của nút (L4): rẽ ở Hộ vệ he1 cấp 20, he2 cấp 30; Pháp sư he1 cấp 20; Xạ thủ he1 cấp 20, he2 cấp 30.
  it.each(AUX)('%s (%s) %s: đủ cấp + Thử Luyện → mua được', (node, cls) => {
    expect(talentBuyCheck(on, cls, node, 40, done(cls))).toEqual({ ok: true, node: expect.objectContaining({ id: node }) });
  });
  it.each(AUX)('%s (%s) %s: thiếu cấp / chưa Thử Luyện vẫn chặn như nút cùng tầng', (node, cls) => {
    expect(talentBuyCheck(on, cls, node, 1, done(cls))).toEqual({ ok: false, reason: 'level' });
    expect(talentBuyCheck(on, cls, node, 40, {})).toEqual({ ok: false, reason: 'quest' });
  });
  it('excludes giữ: Lao Cứu ⟂ Neo Bạn hai chiều (lock đứng trước cổng khác)', () => {
    expect(talentBuyCheck(on, 'guardian', 'he1.f1', 40, { ...done('guardian'), ...own('guardian', 'he1.f0') })).toEqual({ ok: false, reason: 'lock' });
    expect(talentBuyCheck(on, 'guardian', 'he1.f0', 40, { ...done('guardian'), ...own('guardian', 'he1.f1') })).toEqual({ ok: false, reason: 'lock' });
  });
  it('Pháp sư rẽ 3 nút: mua một thì hai nút kia khoá', () => {
    for (const have of ['he1.f0', 'he1.f1', 'he1.f2'])
      for (const other of ['he1.f0', 'he1.f1', 'he1.f2'].filter((x) => x !== have))
        expect(talentBuyCheck(on, 'mage', other, 40, { ...done('mage'), ...own('mage', have) })).toEqual({ ok: false, reason: 'lock' });
  });
  it('nút VŨ KHÍ nhỏ cần nút trước trong chuỗi (prev), có rồi thì mua được', () => {
    expect(talentBuyCheck(on, 'mage', 'vk1.2', 40, done('mage'))).toEqual({ ok: false, reason: 'prev' });
    expect(talentBuyCheck(on, 'mage', 'vk1.2', 40, { ...done('mage'), ...own('mage', 'vk1.1') }).ok).toBe(true);
  });
});

describe('B · applyAuxMinor (zero-trust)', () => {
  const sk = (b: string, params: Record<string, number | string>, cooldownMs = 1000) => ({ id: 'x', classId: 'mage', name: 'x', key: 'K', unlock: 'u', manaCost: 1, cooldownMs, castMs: 1, behavior: b, params, desc: 'd' }) as never;
  const eff = (param: string, delta: number, cap: number) => ({ param, delta, cap });
  it('|δ| kẹp theo cap', () => expect(applyAuxMinor(sk('dash', { tiles: 3 }), eff('range', 5, 2)).params['tiles']).toBe(5));
  it('slow có sàn 0,1', () => expect(applyAuxMinor(sk('slow_zone', { slowMul: 0.15 }), eff('slow', -0.1, 0.1)).params['slowMul']).toBeCloseTo(0.1));
  it('cdr làm tròn ms nguyên', () => expect(applyAuxMinor(sk('dash', {}, 6001), eff('cdr', 0.1, 0.1)).cooldownMs).toBe(5401));
  it('khoá không áp cho hành vi này ("—" trong bảng) hoặc khoá lạ → trả nguyên chiêu', () => {
    const s = sk('power_shot', { rangeTiles: 9 });
    expect(applyAuxMinor(s, eff('dur', 1000, 1000))).toBe(s);
    expect(applyAuxMinor(s, eff('def', 5, 5))).toBe(s);
    const r = sk('rain', { radius: 100 });
    expect(applyAuxMinor(r, eff('range', 1, 1))).toBe(r);
  });
  it('khoá vắng trong params của chiêu → bỏ qua, không NaN', () => {
    const s = sk('slow_zone', {});
    expect(applyAuxMinor(s, eff('slow', -0.1, 0.1))).toBe(s);
  });
});
