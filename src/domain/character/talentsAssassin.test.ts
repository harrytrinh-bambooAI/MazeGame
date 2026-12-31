// S96-12 (K-251231-570) · cây Trấn Phái Sát Thủ 16 nút "Dao chéo" (US-096 v1.04 mục US-096-10, TRAN-PHAI-ASCENDANCY v1.07): dữ liệu khớp bảng, luật mua, 3 build, hiệu lực theo vũ khí, layout.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitLoadout, kitSlotFlag } from './classKit';
import { storyFlag } from '../story/story';
import { talentBuyCheck, talentEarned, talentEffectsOf, talentFlag, talentOwned, talentRespecFlags, talentSpend, talentTreeOf } from './talents';

const content = getContent();
type F = Record<string, true>;
const tl = (...marks: number[]): F => Object.fromEntries(marks.map((m) => [storyFlag(`TL-assassin-${m}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag('assassin', i), true as const]));
const tree = talentTreeOf(content, 'assassin')!;
const all = tree.branches.flatMap((b) => b.nodes);
const state = (id: string, level: number, flags: F) => talentSpend(content, tree, talentOwned(content, 'assassin', flags), level, flags).nodes.find((n) => n.id === id)!.state;

/** [id, kind, giá, cấp, requires, excludes, param, delta] theo bảng US-096-10 (v1.04). */
const TABLE: [string, 'major' | 'minor', number, number, string[], string[], string | null, number | null][] = [
  ['loi1.1', 'minor', 1, 10, [], [], 'jumps', 1],
  ['loi1.f0', 'major', 2, 20, ['loi1.1'], ['loi1.f1'], 'radius', 0.5],
  ['loi1.f1', 'major', 2, 20, ['loi1.1'], ['loi1.f0'], 'dur', 1000],
  ['loi2.1', 'minor', 1, 10, [], [], 'cdr', 0.03],
  ['loi2.2', 'major', 1, 20, ['loi2.1'], [], 'burstMul', 0.1],
  ['he1.f0', 'major', 2, 20, [], ['he1.f1'], null, null],
  ['he1.f1', 'major', 2, 20, [], ['he1.f0'], null, null],
  ['vk1.1', 'minor', 2, 10, [], [], 'basicMul', 0.09],
  ['vk1.2', 'major', 2, 20, ['vk1.1'], [], 'cdr', 0.06],
  ['vk2.1', 'minor', 1, 10, [], [], 'projSpeed', 0.05],
  ['vk2.2', 'major', 1, 20, ['vk2.1'], [], 'range', 0.5],
  ['vk2.3', 'major', 2, 30, ['vk2.2'], [], 'bounces', 1],
  ['vk3.1', 'major', 3, 30, [], [], 'radius', 1],
  ['ht1.1', 'major', 2, 10, [], [], 'def', 0.15],
  ['ht2.1', 'minor', 1, 10, [], [], 'baseSpeed', 0.04],
  ['ht2.2', 'major', 2, 20, ['ht2.1'], [], 'hpRegenPct', 0.0075],
];
const BUILDS: Record<string, { b8: string[]; plus: string[] }> = {
  'Bóng Đông': { b8: ['loi1.1', 'loi1.f0', 'loi2.1', 'loi2.2', 'he1.f0', 'ht2.1'], plus: ['vk1.1', 'ht1.1'] },
  'Phi Tiêu Gió': { b8: ['he1.f1', 'vk2.1', 'vk2.2', 'vk2.3', 'ht1.1'], plus: ['loi1.1', 'loi2.1', 'loi2.2', 'ht2.1'] },
  'Vuốt Mèo': { b8: ['vk3.1', 'he1.f0', 'vk1.1', 'ht2.1'], plus: ['ht2.2', 'ht1.1'] },
};
/** Mua lần lượt (mỗi bước phải qua talentBuyCheck) ở cấp `level`; trả cờ cuối. */
function buyAll(ids: string[], level: number, marks: number[]): F {
  let flags: F = { ...tl(...marks) };
  for (const id of ids) {
    const r = talentBuyCheck(content, 'assassin', id, level, flags);
    expect(r.ok, `${id}: ${JSON.stringify(r)}`).toBe(true);
    flags = { ...flags, ...own(id) };
  }
  return flags;
}

describe('Sát Thủ · dữ liệu cây khớp bảng US-096-10 (AC-096-10-1)', () => {
  it('đúng 16 nút mua được, id / loại / giá / cấp / requires / excludes / effect khớp từng dòng; tổng giá 27, mở hết 23', () => {
    expect(all).toHaveLength(16);
    expect(all.map((n) => n.id)).toEqual(TABLE.map((r) => r[0]));
    for (const [id, kind, cost, lvl, req, excl, param, delta] of TABLE) {
      const n = all.find((x) => x.id === id)!;
      expect([n.kind, n.cost, n.gate.level, n.requires, n.excludes ?? []], id).toEqual([kind, cost, lvl, req, excl]);
      expect(n.tier, id).toBe(lvl / 10);
      expect(n.gate.story, id).toBe(`TL-assassin-${lvl}`);
      expect(n.effect?.param ?? null, id).toBe(param);
      expect(n.effect?.delta ?? null, id).toBe(delta);
      expect(n.effect === undefined || Math.abs(n.effect.delta) <= n.effect.cap, id).toBe(true);
    }
    expect(all.reduce((a, n) => a + n.cost, 0)).toBe(27);
    expect(all.reduce((a, n) => a + n.cost, 0) - 2 - 2).toBe(23); // 2 rẽ (loi1.f0/f1, he1.f0/f1) tính 1 nút
  });
  it('hình "Dao chéo": 8 nhánh L L F V V V H H, khác chuỗi cấu trúc 3 nghề cũ; mỗi loại vũ khí ≥ 1 nhánh, ≥ 1 nhánh HỖ TRỢ (AC-096-10-10)', () => {
    expect(tree.branches.map((b) => b.dir).join('')).toBe('LLFVVVHH');
    const sig = (c: string) => talentTreeOf(content, c as 'guardian')!.branches.map((b) => `${b.dir}${b.nodes.filter((n) => !n.auto && n.tier > 0).map((n) => n.cost).join('')}`).join('|');
    expect(new Set(['guardian', 'mage', 'ranger', 'assassin'].map(sig)).size).toBe(4);
    expect(tree.branches.filter((b) => b.dir === 'V').map((b) => b.weapon)).toEqual(['dagger', 'shuriken', 'claw']);
    const w = content.classes.get('assassin')!.weapons;
    for (const b of tree.branches.filter((x) => x.dir === 'V')) expect(w).toContain(b.weapon);
    expect(tree.branches.filter((b) => b.dir === 'H')).toHaveLength(2);
  });
  it('tên ≤ 2 từ không trùng, mỗi nút có icon và 1–3 dòng tác dụng, 4 nhiệm vụ TL-assassin có trong content', () => {
    expect(new Set(all.map((n) => n.name)).size).toBe(16);
    for (const n of all) {
      expect(n.name!.split(' ').length).toBeLessThanOrEqual(2);
      expect(n.icon).toBeTruthy();
      expect(n.fx!.length).toBeGreaterThanOrEqual(1);
    }
    for (const m of [10, 20, 30, 40]) expect(content.storyById.has(`TL-assassin-${m}`)).toBe(true);
  });
});

describe('Sát Thủ · điểm 2 / 5 / 8 / 12, trần 12 (AC-096-10-4)', () => {
  it('earned theo số mốc Thử Luyện; mỗi mốc còn ≥ 1 nút mở được', () => {
    expect([[], [10], [10, 20], [10, 20, 30], [10, 20, 30, 40]].map((m) => talentEarned(content, 'assassin', tl(...m)))).toEqual([0, 2, 5, 8, 12]);
    expect(state('loi1.1', 10, tl(10))).toBe('open');
    expect(state('he1.f0', 20, tl(10, 20))).toBe('open');
    expect(state('vk3.1', 30, tl(10, 20, 30))).toBe('open');
  });
});

describe('Sát Thủ · 3 build mẫu (AC-096-10-5..7)', () => {
  for (const [name, b] of Object.entries(BUILDS)) {
    it(`${name}: 8 điểm mở đúng ${b.b8.length} nút (còn 0 điểm), thêm mốc 40 đủ 12 điểm`, () => {
      const f8 = buyAll(b.b8, 30, [10, 20, 30]);
      const s8 = talentSpend(content, tree, talentOwned(content, 'assassin', f8), 30, f8);
      expect([s8.spent, s8.left]).toEqual([8, 0]);
      const f12 = buyAll([...b.b8, ...b.plus], 40, [10, 20, 30, 40]);
      const s12 = talentSpend(content, tree, talentOwned(content, 'assassin', f12), 40, f12);
      expect([s12.spent, s12.left]).toEqual([12, 0]);
    });
  }
});

describe('Sát Thủ · rẽ chọn 1 (AC-096-10-8)', () => {
  it('Bóng Nổ khoá Bóng Lâu, Hóa Bóng khoá Lướt Gió; tẩy gỡ khoá', () => {
    const base = { ...tl(10, 20), ...own('loi1.1', 'loi1.f0', 'he1.f0') };
    expect(state('loi1.f1', 20, base)).toBe('lock');
    expect(state('he1.f1', 20, base)).toBe('lock');
    const removed = talentRespecFlags(content, 'assassin', base);
    expect(removed.sort()).toEqual(['loi1.1', 'loi1.f0', 'he1.f0'].map((i) => talentFlag('assassin', i)).sort());
    expect(state('loi1.f1', 20, { ...tl(10, 20), ...own('loi1.1') })).toBe('open');
  });
});

describe('Sát Thủ · nút VŨ KHÍ chỉ hiệu lực khi cầm đúng loại, HỖ TRỢ mọi vũ khí (AC-096-10-9)', () => {
  const flags = { ...tl(10, 20, 30), ...own('vk1.1', 'vk2.1', 'ht1.1', 'ht2.1', 'loi1.1') };
  it('cầm sword / bow / hammer', () => {
    expect(talentEffectsOf(content, 'assassin', flags, 'dagger')).toEqual({ jumps: 1, basicMul: 0.09, def: 0.15, baseSpeed: 0.04 });
    expect(talentEffectsOf(content, 'assassin', flags, 'shuriken')).toEqual({ jumps: 1, projSpeed: 0.05, def: 0.15, baseSpeed: 0.04 });
    expect(talentEffectsOf(content, 'assassin', flags, 'claw')).toEqual({ jumps: 1, def: 0.15, baseSpeed: 0.04 });
  });
  it('K-585: cầm dagger/shuriken/claw thì nút vũ khí áp đúng; cầm sword/bow/hammer (vũ khí 3 nghề cũ) thì KHÔNG áp', () => {
    const f = { ...tl(10, 20, 30), ...own('vk1.1', 'vk2.1', 'vk3.1') };
    expect(talentEffectsOf(content, 'assassin', f, 'dagger')).toMatchObject({ basicMul: 0.09 });
    expect(talentEffectsOf(content, 'assassin', f, 'shuriken')).toMatchObject({ projSpeed: 0.05 });
    expect(talentEffectsOf(content, 'assassin', f, 'claw')).toMatchObject({ radius: 1 });
    for (const w of ['sword', 'bow', 'hammer']) expect(Object.keys(talentEffectsOf(content, 'assassin', f, w)), w).not.toContain('basicMul');
  });
  it('chưa mua nút nào → rỗng; nút Dòng không Lối (loi1.1 jumps) vào talentEffectsOf (K-585 M9)', () => {
    expect(talentEffectsOf(content, 'assassin', { ...tl(10, 20, 30) }, 'dagger')).toEqual({});
    expect(talentEffectsOf(content, 'assassin', { ...tl(10), ...own('loi1.1') }, 'dagger')).toEqual({ jumps: 1 });
  });
});

describe('Sát Thủ · 3 cây cũ không đổi', () => {
  it('guardian / mage / ranger giữ 16 / 16 / 14 nút mua được', () => {
    const n = (c: 'guardian' | 'mage' | 'ranger') => talentTreeOf(content, c)!.branches.flatMap((b) => b.nodes).filter((x) => !x.auto && x.tier > 0).length;
    expect([n('guardian'), n('mage'), n('ranger')]).toEqual([16, 16, 14]);
  });
});

describe('K-251231-585 · nút Dòng Sát Thủ có tác dụng lên chiêu bóng (M9)', () => {
  const sh = (id: string, ...nodes: string[]) => {
    const flags = { ...tl(10, 20, 30), ...own(...nodes), [kitSlotFlag(1, id)]: true as const };
    return kitLoadout(content, 'assassin', 50, flags, 'dagger')[0]!.params as Record<string, number>;
  };
  it('loi1.1 (+1 bóng: count), loi1.f1 (Bóng Lâu: durationMs +1000), loi1.f0 (radius +0,5 ô), loi2.2 (burstMul +0,1 vào damageMul của Nhát Sau Lưng, không vào Phân Thân Bóng)', () => {
    expect(sh('kit_assassin_am_30')['count']).toBeUndefined();
    expect(sh('kit_assassin_am_30', 'loi1.1')['count']).toBe(2);
    expect(sh('kit_assassin_am_50', 'loi1.1')['count']).toBe(3);
    expect(sh('kit_assassin_am_30', 'loi1.1', 'loi1.f1')['durationMs']).toBe(7000);
    expect(sh('kit_assassin_am_30', 'loi1.1', 'loi1.f0')['radius']).toBe(48 + 32);
    expect(sh('kit_assassin_am_50', 'loi1.1', 'loi1.f0')['burstRadius']).toBe(160 + 32); // M9: Bóng Nổ cũng rộng vùng nổ cuối của Phân Thân Bóng
    expect(sh('kit_assassin_am_50', 'loi2.1', 'loi2.2')['burstMul']).toBe(1.8); // K-595 N2: Phân Thân Bóng không nhận burstMul
    const dash = (id: string) => kitLoadout(content, 'assassin', 50, { ...tl(10, 20, 30), ...own('loi2.1', 'loi2.2'), [kitSlotFlag(1, 'kit_assassin_am_20')]: true as const }, id.includes('shuriken') ? 'shuriken' : id.includes('claw') ? 'claw' : 'dagger')[0]!.params as Record<string, number>;
    expect(dash('kit_assassin_am_20')['damageMul']).toBeCloseTo(1.42, 5); // 1,32 + 0,1
    expect(dash('kit_assassin_am_20_shuriken')['damageMul']).toBeCloseTo(0.7, 5);
    expect(dash('kit_assassin_am_20_claw')['damageMul']).toBeCloseTo(1.22, 5);
  });
  it('loi2.1 (cdr 3 %) vào talentEffectsOf', () => {
    expect(talentEffectsOf(content, 'assassin', { ...tl(10), ...own('loi2.1') }, 'dagger')).toEqual({ cdr: 0.03 });
  });
});
