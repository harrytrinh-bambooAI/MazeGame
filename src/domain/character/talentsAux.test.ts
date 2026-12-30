// E2-2a (EST-093 §8.2 Q-E2-2, PD-571, PD-577) · chiêu phụ Trấn Phái (trường `skill` ở nút lớn phụ) + nối 12 nút nhỏ phụ vào chiêu phụ (bảng quy đổi Q-E2-1).
// Domain-only: sim / golden / giao thức không đổi.
import { buildContent, RAW_CONTENT, type ClassId, type Content } from '@/content';
import { talentSkillsOf } from './classKit';
import { applyAuxMinor, talentBuyCheck, talentFlag } from './talents';
import { storyFlag } from '../story/story';
import { legacyTalents } from '@/content/legacyTalents';

type F = Record<string, true>;
type Raw = { live?: boolean; trees: { classId: string; branches: { laneId?: string; nodes: { id: string; kind?: string; skill?: { behavior: string }; skillId?: string; effect?: { param: string; delta: number; cap: number } }[] }[] }[] };
const build = (mut?: (t: Raw) => void, live = true): Content => {
  const t = structuredClone(legacyTalents()) as Raw;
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

// B · 12 nút nhỏ phụ → chiêu phụ. [nút nhỏ, nút lớn, nghề, id chiêu nguồn, kiểm]
/** radius đổi ô → px: 1 ô = 64 px (khớp TILE của sim, khoá ở lanesMinor.test). */
const BASE = (id: string) => on.skills.get(id)!;
const MINORS: [string, string, ClassId, string, (s: { cooldownMs: number; params: Record<string, number | string> }) => void][] = [
  ['cuu_ho.b1', 'cuu_ho.a', 'guardian', 'thunder_step_2', (s) => expect(s.cooldownMs).toBe(5400)], // cdr 0,1: 6000 × 0,9
  ['cuu_ho.b2', 'cuu_ho.a', 'guardian', 'thunder_step_2', (s) => expect(s.params['tiles']).toBeCloseTo(5.2)], // range +2 ô
  ['nui_tran.b1', 'nui_tran.a', 'guardian', 'ice_ring_2', (s) => expect(s.params['radius']).toBe(104 + 64)], // radius +1 ô = +64 px
  ['nui_tran.b2', 'nui_tran.a', 'guardian', 'ice_ring_2', (s) => expect(s.params['slowMul']).toBeCloseTo(0.35)], // slow −0,1
  ['tuong_bang.b1', 'tuong_bang.a', 'mage', 'ice_ring_2_v', (s) => expect(s.params['widthTiles']).toBe(4)],
  ['tuong_bang.b2', 'tuong_bang.a', 'mage', 'ice_ring_2_v', (s) => expect(s.params['durationMs']).toBe(6000)], // dur +2000
  ['mua_phep.b1', 'mua_phep.a', 'mage', 'light_storm_3', (s) => expect(s.params['radius']).toBe(118 + 64)],
  ['mua_phep.b2', 'mua_phep.a', 'mage', 'light_storm_3', (s) => expect(s.cooldownMs).toBe(14400)],
  ['bay_day.b1', 'bay_day.a', 'ranger', 'vine_trap_2_v', (s) => expect(s.params['rootMs']).toBe(3000)], // dur +1000 → rootMs
  ['bay_day.b2', 'bay_day.a', 'ranger', 'vine_trap_2_v', (s) => expect(s.params['radius']).toBe(44 + 64)],
  ['phat_xuyen.b1', 'phat_xuyen.a', 'ranger', 'leaf_arrow_1', (s) => expect(s.params['rangeTiles']).toBe(11)],
  ['phat_xuyen.b2', 'phat_xuyen.a', 'ranger', 'leaf_arrow_1', (s) => expect(s.cooldownMs).toBe(4050)],
];

describe('B · nút nhỏ phụ đổi đúng một khoá của chiêu phụ', () => {
  it.each(MINORS)('%s trên %s: đúng khoá, đúng δ; mọi khoá khác y nguyên', (minor, major, cls, src, check) => {
    const id = `tal_${major.replace('.', '_')}`;
    const base = skillOf(on, cls, own(cls, major), id)!;
    const got = skillOf(on, cls, own(cls, major, minor), id)!;
    check(got);
    const diff = Object.keys(got.params).filter((k) => got.params[k] !== base.params[k]);
    expect(diff.length + (got.cooldownMs !== base.cooldownMs ? 1 : 0), minor).toBe(1);
    expect({ ...got, params: undefined, cooldownMs: undefined }).toEqual({ ...base, params: undefined, cooldownMs: undefined });
    expect(base.params).toEqual(BASE(src).params); // bản không nút nhỏ giữ số chép
  });
  it('không đổi object gốc trong nội dung (thuần)', () => {
    const before = JSON.stringify(on.talents);
    skillOf(on, 'guardian', own('guardian', 'cuu_ho.a', 'cuu_ho.b1', 'cuu_ho.b2'), 'tal_cuu_ho_a');
    expect(JSON.stringify(on.talents)).toBe(before);
  });
  it('hai nút nhỏ cùng mua: áp cả hai, thứ tự theo cây (không phụ thuộc thứ tự cờ)', () => {
    const a = skillOf(on, 'guardian', own('guardian', 'cuu_ho.a', 'cuu_ho.b1', 'cuu_ho.b2'), 'tal_cuu_ho_a')!;
    const b = skillOf(on, 'guardian', own('guardian', 'cuu_ho.b2', 'cuu_ho.b1', 'cuu_ho.a'), 'tal_cuu_ho_a')!;
    expect(a).toEqual(b);
    expect([a.cooldownMs, a.params['tiles']]).toEqual([5400, 5.2]);
  });
  it('có cờ nút nhỏ mà không có nút lớn phụ (save sửa tay) → không chiêu', () => {
    expect(talentSkillsOf(on, 'guardian', own('guardian', 'cuu_ho.b1'))).toEqual([]);
  });
  it('cờ Trấn Phái tắt → không đổi gì', () => expect(talentSkillsOf(off, 'guardian', own('guardian', 'cuu_ho.a', 'cuu_ho.b1'))).toEqual([]));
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

describe('B · nạp nội dung: khoá nhánh phụ fail-loud', () => {
  const minor = (t: Raw, id: string) => t.trees.flatMap((x) => x.branches).flatMap((b) => b.nodes).find((n) => n.id === id)!;
  it('nút nhỏ phụ không được đổi chỉ số cả nhân vật (def)', () => {
    expect(() => build((t) => { minor(t, 'cuu_ho.b1').effect = { param: 'def', delta: 5, cap: 5 }; })).toThrow(/cuu_ho\.b1/);
  });
  it('khoá không có trong bảng quy đổi của hành vi (dur trên power_shot) → từ chối', () => {
    expect(() => build((t) => { minor(t, 'phat_xuyen.b1').effect = { param: 'dur', delta: 1000, cap: 1000 }; })).toThrow(/phat_xuyen\.b1/);
  });
  it('dur và slow là khoá hợp lệ (PD-571): Tường Lâu dur +2000, Quái Chậm slow −0,1, Dây Lâu dur +1000', () => {
    expect(minor(on.talents as unknown as Raw, 'tuong_bang.b2').effect).toEqual({ param: 'dur', delta: 2000, cap: 2000 });
    expect(minor(on.talents as unknown as Raw, 'nui_tran.b2').effect).toEqual({ param: 'slow', delta: -0.1, cap: 0.1 });
    expect(minor(on.talents as unknown as Raw, 'bay_day.b1').effect).toEqual({ param: 'dur', delta: 1000, cap: 1000 });
  });
});
