// E2-2a (EST-093 §8.2 Q-E2-2, PD-571, PD-577) · chiêu phụ Trấn Phái (trường `skill` ở nút lớn phụ) + nối 12 nút nhỏ phụ vào chiêu phụ (bảng quy đổi Q-E2-1).
// Domain-only: sim / golden / giao thức không đổi.
import { buildContent, RAW_CONTENT, type ClassId, type Content } from '@/content';
import { talentSkillsOf } from './classKit';
import { talentBuyCheck, talentFlag } from './talents';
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

// 6 chiêu phụ [tạm]: nút → [nghề, hành vi, chiêu nguồn (số chép nguyên)].
const AUX: [string, ClassId, string, string][] = [
  ['cuu_ho.a', 'guardian', 'dash', 'thunder_step_2'],
  ['nui_tran.a', 'guardian', 'slow_zone', 'ice_ring_2'],
  ['tuong_bang.a', 'mage', 'ice_wall', 'ice_ring_2_v'],
  ['mua_phep.a', 'mage', 'rain', 'light_storm_3'],
  ['bay_day.a', 'ranger', 'root_zone', 'vine_trap_2_v'],
  ['phat_xuyen.a', 'ranger', 'power_shot', 'leaf_arrow_1'],
];
const skillOf = (c: Content, cls: ClassId, flags: F, id: string) => talentSkillsOf(c, cls, flags).find((s) => s.id === id);

describe('A · trường `skill` ở nút lớn phụ + talentSkillsOf nhánh phụ', () => {
  it.each(AUX)('%s: có `skill` id tal_<nút>, behavior = skillId, số chép từ %s', (node, cls, behavior, src) => {
    const n = on.talents.trees.find((t) => t.classId === cls)!.branches.flatMap((b) => b.nodes).find((x) => x.id === node)!;
    expect(n.skill, node).toBeDefined();
    expect(n.skill!.id).toBe(`tal_${node.replace('.', '_')}`);
    expect(n.skill!.behavior).toBe(behavior);
    expect(n.skill!.classId).toBe(cls);
    const from = on.skills.get(src)!;
    expect(n.skill!.params).toEqual(from.params);
    expect(n.skill!.cooldownMs).toBe(from.cooldownMs);
    expect(n.skill!.manaCost).toBe(from.manaCost);
    expect(on.skills.has(n.skill!.id)).toBe(false); // không trùng chiêu kho
  });
  it('PD-577: Núi Trấn mượn fx ice', () => expect(skillOf(on, 'guardian', own('guardian', 'nui_tran.a'), 'tal_nui_tran_a')!.params['fx']).toBe('ice'));
  it.each(AUX)('%s: đã mua (cờ bật) → vào kho Trấn Phái; chưa mua → không', (node, cls, behavior) => {
    expect(skillOf(on, cls, own(cls, node), `tal_${node.replace('.', '_')}`)?.behavior).toBe(behavior);
    expect(skillOf(on, cls, {}, `tal_${node.replace('.', '_')}`)).toBeUndefined();
  });
  it.each(AUX)('%s: cờ Trấn Phái tắt → không chiêu nào (trùng bit như nay)', (node, cls) => {
    expect(talentSkillsOf(off, cls, own(cls, node))).toEqual([]);
  });
  it('lệch: behavior ≠ skillId → nạp nội dung báo lỗi nêu nút', () => {
    expect(() => build((t) => { t.trees[0]!.branches.flatMap((b) => b.nodes).find((n) => n.id === 'cuu_ho.a')!.skill!.behavior = 'rain'; })).toThrow(/cuu_ho\.a/);
  });
  it('nút nhỏ không được mang `skill`', () => {
    expect(() => build((t) => { const n = t.trees[0]!.branches.flatMap((b) => b.nodes).find((x) => x.id === 'cuu_ho.b1')!; n.skill = { behavior: 'dash' }; })).toThrow();
  });
});

describe('A · luật khoá theo nhánh: nhánh phụ hết lock, excludes còn', () => {
  it.each(AUX)('%s: đủ cấp + Thử Luyện → mua được (không còn lock tạm)', (node, cls) => {
    expect(talentBuyCheck(on, cls, node, 40, done(cls))).toEqual({ ok: true, node: expect.objectContaining({ id: node }) });
  });
  it.each(AUX)('%s: thiếu cấp / chưa Thử Luyện vẫn chặn như nút cùng tầng', (node, cls) => {
    expect(talentBuyCheck(on, cls, node, 1, done(cls))).toEqual({ ok: false, reason: 'level' });
    expect(talentBuyCheck(on, cls, node, 40, {})).toEqual({ ok: false, reason: 'quest' });
  });
  it('excludes giữ: cuu_ho.a ⟂ nui_tran.a hai chiều (lock đứng trước cổng khác)', () => {
    expect(talentBuyCheck(on, 'guardian', 'nui_tran.a', 40, { ...done('guardian'), ...own('guardian', 'cuu_ho.a') })).toEqual({ ok: false, reason: 'lock' });
    expect(talentBuyCheck(on, 'guardian', 'cuu_ho.a', 40, { ...done('guardian'), ...own('guardian', 'nui_tran.a') })).toEqual({ ok: false, reason: 'lock' });
  });
  it('nút nhỏ phụ: cần nút lớn phụ trước (prev), có rồi thì mua được', () => {
    expect(talentBuyCheck(on, 'guardian', 'cuu_ho.b1', 40, done('guardian'))).toEqual({ ok: false, reason: 'prev' });
    expect(talentBuyCheck(on, 'guardian', 'cuu_ho.b1', 40, { ...done('guardian'), ...own('guardian', 'cuu_ho.a') }).ok).toBe(true);
  });
});

