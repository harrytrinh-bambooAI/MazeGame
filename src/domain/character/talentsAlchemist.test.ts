// S97-17 (K-251231-696, C10) · cây Trấn Phái Dược Sĩ 13 nút (US-097-9, TRAN-PHAI-ASCENDANCY mục 7) + ánh xạ tham số + 2 chiêu phụ (bảng số 3.1).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { storyFlag } from '../story/story';
import { kitCombat, kitLoadout, kitPool, kitSlotFlag, talentSkillsOf } from './classKit';
import { talentBuyCheck, talentEarned, talentEffectsOf, talentFlag, talentOwned, talentRespecFlags, talentSpend, talentTreeOf } from './talents';

const content = getContent();
type F = Record<string, true>;
const tl = (...marks: number[]): F => Object.fromEntries(marks.map((m) => [storyFlag(`TL-alchemist-${m}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag('alchemist', i), true as const]));
const tree = () => talentTreeOf(content, 'alchemist')!;
const all = () => tree().branches.flatMap((b) => b.nodes);
const state = (id: string, level: number, flags: F) => talentSpend(content, tree(), talentOwned(content, 'alchemist', flags), level, flags).nodes.find((n) => n.id === id)!.state;

/** [id, kind, giá, cấp, requires, excludes, param, delta] theo bảng US-097-9. */
const TABLE: [string, 'major' | 'minor', number, number, string[], string[], string | null, number | null][] = [
  ['loi1.1', 'minor', 1, 10, [], [], 'range', 0.05],
  ['loi1.2', 'major', 1, 20, ['loi1.1'], [], 'jumps', 1],
  ['loi1.f0', 'major', 2, 30, ['loi1.2'], ['loi1.f1'], null, null],
  ['loi1.f1', 'major', 2, 30, ['loi1.2'], ['loi1.f0'], null, null],
  ['loi2.1', 'major', 2, 10, [], [], 'stack', 1],
  ['vk1.1', 'minor', 1, 10, [], [], 'cdr', 0.03],
  ['vk1.2', 'major', 3, 30, ['vk1.1'], [], 'radius', 1],
  ['vk2.1', 'minor', 2, 10, [], [], 'radius', 0.5],
  ['vk2.2', 'major', 2, 20, ['vk2.1'], [], 'dur', 1000],
  ['vk3.1', 'major', 3, 30, [], [], 'range', 0.05],
  ['ht1.1', 'minor', 2, 10, [], [], 'def', 0.15],
  ['ht1.2', 'major', 2, 20, ['ht1.1'], [], 'baseSpeed', 0.06],
  ['ht1.3', 'major', 2, 30, ['ht1.2'], [], 'hpRegenPct', 0.0075],
];
const BUILDS: Record<string, { b8: string[]; plus: string[] }> = {
  'Độc Lan': { b8: ['loi1.1', 'loi1.2', 'loi1.f0', 'loi2.1', 'vk2.1'], plus: ['vk1.1', 'vk1.2'] },
  'Thầy Thuốc': { b8: ['loi1.1', 'loi1.2', 'loi1.f1', 'ht1.1', 'ht1.2'], plus: ['ht1.3', 'vk2.1'] },
  'Ống Phun': { b8: ['vk3.1', 'vk1.1', 'vk1.2', 'loi1.1'], plus: ['vk2.1', 'ht1.1'] },
};
function buyAll(ids: string[], level: number, marks: number[]): F {
  let flags: F = { ...tl(...marks) };
  for (const id of ids) {
    const r = talentBuyCheck(content, 'alchemist', id, level, flags);
    expect(r.ok, `${id}: ${JSON.stringify(r)}`).toBe(true);
    flags = { ...flags, ...own(id) };
  }
  return flags;
}
/** Chiêu `id` đặt ô K, đã qua mọi ánh xạ nút cây, khi cầm `weapon`. */
const sk = (id: string, weapon: string, ...nodes: string[]) => {
  const flags = { ...tl(10, 20, 30, 40), ...own(...nodes), [kitSlotFlag(1, id.replace(/_(cauldron|bubbler)$/, ''))]: true as const };
  const s = kitLoadout(content, 'alchemist', 50, flags, weapon)[0]!;
  expect(s.id).toBe(id);
  return s.params as Record<string, number>;
};

describe('Dược Sĩ · dữ liệu cây khớp bảng US-097-9 (AC-097-9-1)', () => {
  it('đúng 13 nút, khớp từng dòng; tổng giá 25, mở hết 23', () => {
    expect(all().map((n) => n.id)).toEqual(TABLE.map((r) => r[0]));
    for (const [id, kind, cost, lvl, req, excl, param, delta] of TABLE) {
      const n = all().find((x) => x.id === id)!;
      expect([n.kind, n.cost, n.gate.level, n.requires, n.excludes ?? []], id).toEqual([kind, cost, lvl, req, excl]);
      expect([n.tier, n.gate.story], id).toEqual([lvl / 10, `TL-alchemist-${lvl}`]);
      expect([n.effect?.param ?? null, n.effect?.delta ?? null], id).toEqual([param, delta]);
    }
    expect(all().reduce((a, n) => a + n.cost, 0)).toBe(25);
    expect(all().reduce((a, n) => a + n.cost, 0) - 2).toBe(23);
  });
  it('không nhánh nào có Lối (PD-658); vũ khí flask / cauldron / bubbler; tên không trùng, có icon + tác dụng', () => {
    expect(tree().branches.map((b) => b.dir).join('')).toBe('LLVVVH');
    expect(tree().branches.filter((b) => b.laneId)).toEqual([]);
    expect(tree().branches.filter((b) => b.dir === 'V').map((b) => b.weapon)).toEqual(['flask', 'cauldron', 'bubbler']);
    expect(new Set(all().map((n) => n.name)).size).toBe(13);
    for (const m of [10, 20, 30, 40]) expect(content.storyById.has(`TL-alchemist-${m}`)).toBe(true);
    for (const n of all()) expect(!!n.icon && n.fx!.length >= 1, n.id).toBe(true);
  });
});

describe('Dược Sĩ · điểm, build, rẽ (AC-097-9-5..8, 9-10)', () => {
  it('điểm 2 / 5 / 8 / 12; mỗi mốc còn nút mở được', () => {
    expect([[], [10], [10, 20], [10, 20, 30], [10, 20, 30, 40]].map((m) => talentEarned(content, 'alchemist', tl(...m)))).toEqual([0, 2, 5, 8, 12]);
    expect([state('loi1.1', 10, tl(10)), state('vk3.1', 30, tl(10, 20, 30))]).toEqual(['open', 'open']);
  });
  for (const [name, b] of Object.entries(BUILDS)) {
    it(`${name}: 8 điểm mở đúng ${b.b8.length} nút, mốc 40 đủ 12`, () => {
      const f8 = buyAll(b.b8, 30, [10, 20, 30]);
      expect(talentSpend(content, tree(), talentOwned(content, 'alchemist', f8), 30, f8)).toMatchObject({ spent: 8, left: 0 });
      const f12 = buyAll([...b.b8, ...b.plus], 40, [10, 20, 30, 40]);
      expect(talentSpend(content, tree(), talentOwned(content, 'alchemist', f12), 40, f12)).toMatchObject({ spent: 12, left: 0 });
    });
  }
  it('Vạc Độc khoá Vùng Hồi; tẩy gỡ khoá', () => {
    const base = { ...tl(10, 20, 30), ...own('loi1.1', 'loi1.2', 'loi1.f0') };
    expect(state('loi1.f1', 30, base)).toBe('lock');
    expect(talentRespecFlags(content, 'alchemist', base).sort()).toEqual(['loi1.1', 'loi1.2', 'loi1.f0'].map((i) => talentFlag('alchemist', i)).sort());
    expect(state('loi1.f1', 30, { ...tl(10, 20, 30), ...own('loi1.1', 'loi1.2') })).toBe('open');
  });
});

describe('Dược Sĩ · nút Dòng chỉ đổi tham số chiêu Độc (AC-097-9-4, 9-20)', () => {
  it('Độc Xa: rangeTiles × 1,05 cho chiêu Độc; chiêu Y dược và chiêu vùng không đổi', () => {
    expect(sk('kit_alchemist_doc_10', 'flask').rangeTiles).toBe(7);
    expect(sk('kit_alchemist_doc_10', 'flask', 'loi1.1').rangeTiles).toBeCloseTo(7.35, 6);
    expect(sk('kit_alchemist_doc_10_bubbler', 'bubbler', 'loi1.1').rangeTiles).toBeCloseTo(4.2, 6);
    expect(sk('kit_alchemist_yduoc_10', 'flask', 'loi1.1').rangeTiles).toBe(7);
    expect(sk('kit_alchemist_yduoc_10_bubbler', 'bubbler', 'loi1.1').rangeTiles).toBe(4);
    expect(sk('kit_alchemist_doc_10_cauldron', 'cauldron', 'loi1.1')).toEqual(sk('kit_alchemist_doc_10_cauldron', 'cauldron'));
  });
  it('Độc Nảy: bounces +1 cho dạng a và c; Vạc không đổi', () => {
    expect(sk('kit_alchemist_doc_20', 'flask', 'loi1.1', 'loi1.2').bounces).toBe(3);
    expect(sk('kit_alchemist_doc_20_bubbler', 'bubbler', 'loi1.1', 'loi1.2').bounces).toBe(2);
    expect(sk('kit_alchemist_doc_20_cauldron', 'cauldron', 'loi1.2').bounces).toBeUndefined();
    expect(sk('kit_alchemist_doc_10', 'flask', 'loi1.2').bounces).toBeUndefined();
  });
  it('Độc Chồng: +1 lớp, chiêu có nổ +1 ngưỡng; vùng tăng lớp dần và Y dược không đổi', () => {
    expect(sk('kit_alchemist_doc_10', 'flask', 'loi2.1').poisonStacks).toBe(2);
    expect(sk('kit_alchemist_doc_30', 'flask', 'loi2.1')).toMatchObject({ poisonStacks: 3, burstAt: 4 });
    expect(sk('kit_alchemist_doc_50', 'flask', 'loi2.1')).toMatchObject({ poisonStacks: 3, burstAt: 6 });
    for (const w of ['flask', 'cauldron', 'bubbler'] as const) {
      const id = `kit_alchemist_doc_40${w === 'flask' ? '' : `_${w}`}`;
      expect(sk(id, w, 'loi2.1'), id).toEqual(sk(id, w));
    }
    expect(sk('kit_alchemist_yduoc_10', 'flask', 'loi2.1').poisonStacks).toBeUndefined();
  });
});

describe('Dược Sĩ · nút VŨ KHÍ chỉ khi cầm đúng loại, HỖ TRỢ mọi loại (AC-097-9-11, 9-21)', () => {
  it('Bình Nhanh / HỖ TRỢ vào talentEffectsOf đúng loại', () => {
    const f = { ...tl(10, 20, 30), ...own('vk1.1', 'ht1.1', 'ht1.2', 'ht1.3') };
    expect(talentEffectsOf(content, 'alchemist', f, 'flask')).toEqual({ cdr: 0.03, def: 0.15, baseSpeed: 0.06, hpRegenPct: 0.0075 });
    for (const w of ['cauldron', 'bubbler']) expect(talentEffectsOf(content, 'alchemist', f, w)).toEqual({ def: 0.15, baseSpeed: 0.06, hpRegenPct: 0.0075 });
  });
  it('Bình Nổ: vùng nổ +1 ô chỉ khi cầm Bình Ném', () => {
    expect(sk('kit_alchemist_doc_10', 'flask', 'vk1.2').aoeRadius).toBe(128);
    expect(sk('kit_alchemist_doc_30', 'flask', 'vk1.2').burstRadius).toBe(160);
    expect(sk('kit_alchemist_doc_10_cauldron', 'cauldron', 'vk1.2').radius).toBe(144);
  });
  it('Vạc Rộng +0,5 ô (vùng độc và vùng thuốc quanh mình), Vạc Lâu +1 s; Bình Ném không đổi', () => {
    expect(sk('kit_alchemist_doc_10_cauldron', 'cauldron', 'vk2.1').radius).toBe(176);
    expect(sk('kit_alchemist_yduoc_10_cauldron', 'cauldron', 'vk2.1').radius).toBe(176);
    expect(sk('kit_alchemist_doc_40_cauldron', 'cauldron', 'vk2.1', 'vk2.2').durationMs).toBe(7000);
    expect(sk('kit_alchemist_doc_40', 'flask', 'vk2.1', 'vk2.2')).toMatchObject({ radius: 256, durationMs: 6000 });
  });
  it('Ống Dài: chùm 6 và tầm × 1,05 khi cầm Ống Phun (đòn thường: shotAdd)', () => {
    expect(sk('kit_alchemist_doc_10_bubbler', 'bubbler', 'vk3.1')).toMatchObject({ count: 6 });
    expect(sk('kit_alchemist_doc_10_bubbler', 'bubbler', 'vk3.1').rangeTiles).toBeCloseTo(4.2, 6);
    expect(sk('kit_alchemist_yduoc_10_bubbler', 'bubbler', 'vk3.1').rangeTiles).toBeCloseTo(4.2, 6);
    expect(sk('kit_alchemist_doc_10_bubbler', 'bubbler', 'vk3.1', 'loi1.1').rangeTiles).toBeCloseTo(4 * 1.05 * 1.05, 6);
    const f = own('vk3.1');
    const kit = (w: string) => kitCombat(content, 'alchemist', 40, talentEffectsOf(content, 'alchemist', f, w))!;
    expect(kit('bubbler')).toMatchObject({ shotAdd: 1, shotRange: 0.05 });
    expect(kit('flask').shotAdd).toBeUndefined();
    expect(kit('flask').shotRange).toBeUndefined();
  });
});

describe('Dược Sĩ · 2 chiêu phụ của cây (AC-097-9-9, 9-22)', () => {
  const aux = (node: 'loi1.f0' | 'loi1.f1') => talentSkillsOf(content, 'alchemist', own('loi1.1', 'loi1.2', node));
  it('Vạc Độc: số bảng 3.1, slowMul ghi rõ 1, trần 2 lớp', () => {
    const [s] = aux('loi1.f0');
    expect(s).toMatchObject({ id: 'tal_alchemist_loi1_f0', behavior: 'slow_zone', element: 'doc', manaCost: 20, cooldownMs: 8000 });
    expect(s!.params).toMatchObject({ aheadTiles: 1, radius: 128, durationMs: 5000, slowMul: 1, poisonStacks: 1, poisonMax: 2, poisonEveryMs: 1000, poisonMs: 5000 });
  });
  it('Vùng Hồi: vùng quanh mình 160, 5 s, 1 % mỗi 500 ms, không làm chậm', () => {
    const [s] = aux('loi1.f1');
    expect(s).toMatchObject({ id: 'tal_alchemist_loi1_f1', behavior: 'slow_zone', element: 'yduoc', manaCost: 22, cooldownMs: 9000 });
    expect(s!.params).toMatchObject({ aheadTiles: 0, radius: 160, durationMs: 5000, slowMul: 1, healTeamPct: 0.01, healEveryMs: 500 });
  });
  it('vào kho chiêu (gắn ô được), KHÔNG nằm trong classKit; nút Dòng không đổi số chiêu phụ', () => {
    for (const x of [...content.classKit.skills, ...content.classKit.weaponSkills]) expect(x.id.startsWith('tal_')).toBe(false);
    const f = own('loi1.1', 'loi1.2', 'loi1.f0', 'loi2.1');
    expect(kitPool(content, 'alchemist', 40, 'cauldron', f).find((s) => s.id === 'tal_alchemist_loi1_f0')).toBeDefined();
    const s = kitLoadout(content, 'alchemist', 40, { ...f, [kitSlotFlag(1, 'tal_alchemist_loi1_f0')]: true }, 'cauldron')[0]!;
    expect(s.params).toEqual(aux('loi1.f0')[0]!.params);
  });
});
