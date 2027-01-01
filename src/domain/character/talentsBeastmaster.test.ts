// GT-7 (K-251231-974, US-099-8) · cây Trấn Phái "Bầy Bạn Thú" 16 nút + 4 Thử Luyện. Số theo GOI-THU-SKILL-NUMBERS mục 2.3, 2.5 [TẠM].
import { describe, expect, it } from 'vitest';
import { buildContent, getContent, RAW_CONTENT, type SkillDef } from '@/content';
import { newCharacter } from '@/domain/character/character';
import { characterGear, characterStats } from '../items/equipment';
import type { ItemRecord } from '../records';
import { storyFlag } from '../story/story';
import { kitCombat, kitLoadout, kitPool, kitSlotFlag, talentSkillsOf } from './classKit';
import { characterPower } from './power';
import { talentBuyCheck, talentEarned, talentEffectsOf, talentFlag, talentOwned, talentQuestsFor, talentRespecFlags, talentSpend, talentTreeOf } from './talents';

const content = getContent();
type F = Record<string, true>;
const tl = (...marks: number[]): F => Object.fromEntries(marks.map((m) => [storyFlag(`TL-beastmaster-${m}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag('beastmaster', i), true as const]));
const tree = () => talentTreeOf(content, 'beastmaster')!;
const all = () => tree().branches.flatMap((b) => b.nodes);
const state = (id: string, level: number, flags: F) => talentSpend(content, tree(), talentOwned(content, 'beastmaster', flags), level, flags).nodes.find((n) => n.id === id)!.state;

/** [id, tên, kind, giá, cấp, requires, excludes, khoá, δ] theo TRAN-PHAI mục 7 + bảng số 2.3. */
const TABLE: [string, string, 'major' | 'minor', number, number, string[], string[], string | null, number | null][] = [
  ['loi1.1', 'Sói Con', 'minor', 1, 10, [], [], 'cubMul', 0.5],
  ['loi1.2', 'Sói Nhanh', 'major', 1, 20, ['loi1.1'], [], 'lineCdr', 0.03],
  ['loi1.3', 'Sói Đàn', 'major', 2, 30, ['loi1.2'], [], 'lineCount', 1],
  ['loi2.1', 'Chim Sáng', 'major', 2, 10, [], [], 'mark', 0.06],
  ['he1.f0', 'Gấu Chắn', 'major', 2, 20, [], ['he1.f1'], null, null],
  ['he1.f1', 'Dây Siết', 'major', 2, 20, [], ['he1.f0'], null, null],
  ['vk1.1', 'Còi Vang', 'minor', 2, 10, [], [], 'range', 0.1],
  ['vk1.2', 'Còi Gấp', 'major', 2, 20, ['vk1.1'], [], 'projSpeed', 0.06],
  ['vk2.1', 'Chỉ Thú', 'minor', 1, 10, [], [], 'rangedDamage', 0.08],
  ['vk2.2', 'Chỉ Rộng', 'major', 2, 20, ['vk2.1'], [], 'radius', 0.5],
  ['vk3.1', 'Roi Dài', 'major', 1, 10, [], [], 'range', 0.167],
  ['vk3.f0', 'Roi Trói', 'major', 2, 20, ['vk3.1'], ['vk3.f1'], 'dur', 100],
  ['vk3.f1', 'Roi Hoa', 'major', 2, 20, ['vk3.1'], ['vk3.f0'], 'heal', 0.01],
  ['ht1.1', 'Lông Dày', 'minor', 1, 10, [], [], 'def', 0.075],
  ['ht1.2', 'Bước Thú', 'major', 2, 20, ['ht1.1'], [], 'baseSpeed', 0.06],
  ['ht1.3', 'Hồi Thú', 'major', 2, 30, ['ht1.2'], [], 'hpRegenPct', 0.0075],
];
const BUILDS: Record<string, { b8: string[]; plus: string[] }> = {
  'Đàn Sói': { b8: ['loi1.1', 'loi1.2', 'loi1.3', 'loi2.1', 'vk1.1'], plus: ['he1.f0', 'ht1.1', 'vk2.1'] },
  'Bạn Cây': { b8: ['he1.f1', 'vk3.1', 'vk3.f1', 'ht1.1', 'ht1.2'], plus: ['ht1.3', 'loi2.1'] },
  'Gấu Giữ': { b8: ['he1.f0', 'loi2.1', 'vk1.1', 'ht1.1', 'loi1.1'], plus: ['loi1.2', 'loi1.3', 'vk2.1'] },
};
function buyAll(ids: string[], level: number, marks: number[]): F {
  let flags: F = { ...tl(...marks) };
  for (const id of ids) {
    const r = talentBuyCheck(content, 'beastmaster', id, level, flags);
    expect(r.ok, `${id}: ${JSON.stringify(r)}`).toBe(true);
    flags = { ...flags, ...own(id) };
  }
  return flags;
}
/** Chiêu `id` đặt ô K, đã qua mọi nút cây, khi cầm `weapon`. */
const sk = (id: string, weapon: string, ...nodes: string[]): SkillDef => {
  const flags = { ...tl(10, 20, 30, 40), ...own(...nodes), [kitSlotFlag(1, id.replace(/_(beaststaff|vinewhip)$/, ''))]: true as const };
  const s = kitLoadout(content, 'beastmaster', 50, flags, weapon)[0]!;
  expect(s.id).toBe(id);
  return s;
};
const WEAPONS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const idOf = (base: string, weapon: string) => (weapon === 'whistle' ? base : `${base}_${weapon}`);

describe('AC-099-8-1 · dữ liệu cây khớp bảng', () => {
  it('đúng 16 nút, khớp từng dòng; mở hết 23 điểm; không nhánh nào có Lối', () => {
    expect(all().map((n) => n.id)).toEqual(TABLE.map((r) => r[0]));
    for (const [id, name, kind, cost, lvl, req, excl, param, delta] of TABLE) {
      const n = all().find((x) => x.id === id)!;
      expect([n.name, n.kind, n.cost, n.gate.level, n.requires, n.excludes ?? []], id).toEqual([name, kind, cost, lvl, req, excl]);
      expect([n.tier, n.gate.story], id).toEqual([lvl / 10, `TL-beastmaster-${lvl}`]);
      expect([n.effect?.param ?? null, n.effect?.delta ?? null], id).toEqual([param, delta]);
      expect(!!n.icon && n.fx!.length >= 1, id).toBe(true);
    }
    expect(all().reduce((a, n) => a + n.cost, 0) - 2 - 2).toBe(23);
    expect(tree().branches.map((b) => b.dir).join('')).toBe('LLFVVVH');
    expect(tree().branches.filter((b) => b.laneId)).toEqual([]);
    expect(tree().branches.filter((b) => b.dir === 'V').map((b) => b.weapon)).toEqual([...WEAPONS]);
  });
  it('AC-099-10-9 · chữ của cây: không "giết", không hình tim, mô tả chiêu ≤ 12 từ', () => {
    const text = JSON.stringify([tree(), content.talentQuests.filter((q) => q.id.startsWith('TL-beastmaster-'))]);
    expect(text).not.toMatch(/giết|[♥❤💖💗💕💓💚💛💜🖤🤍🧡💙]/iu);
    for (const n of all()) if (n.skill) for (const d of [n.skill.desc, n.skill.descShort!]) expect(d.split(/\s+/).length, d).toBeLessThanOrEqual(12);
  });
});

describe('AC-099-8-2, 8-3 · Thử Luyện, điểm, build, rẽ', () => {
  it('4 Thử Luyện cùng vùng, cùng bước với các nghề cũ; đủ cấp thì nhận được', () => {
    for (const m of [10, 20, 30, 40]) {
      const q = content.storyById.get(`TL-beastmaster-${m}`)!;
      const old = content.storyById.get(`TL-alchemist-${m}`)!;
      expect([q.kind, q.minLevel, q.region, q.stages, q.prereq, q.exp, q.gold]).toEqual(['side', m, old.region, old.stages, [], old.exp, old.gold]);
      expect(q.title).toMatch(/Gọi Thú$/);
    }
    expect(talentQuestsFor(content, 'beastmaster', 40, {}).map((x) => [x.quest.id, x.status])).toEqual([10, 20, 30, 40].map((m) => [`TL-beastmaster-${m}`, 'available']));
  });
  it('điểm 2 / 5 / 8 / 12; điểm theo (bé, nghề): Thử Luyện nghề khác không tính', () => {
    expect([[], [10], [10, 20], [10, 20, 30], [10, 20, 30, 40]].map((m) => talentEarned(content, 'beastmaster', tl(...m)))).toEqual([0, 2, 5, 8, 12]);
    expect(talentEarned(content, 'alchemist', tl(10, 20))).toBe(0);
    expect([state('loi1.1', 10, tl(10)), state('loi1.3', 30, { ...tl(10, 20, 30), ...own('loi1.1', 'loi1.2') })]).toEqual(['open', 'open']);
  });
  for (const [name, b] of Object.entries(BUILDS)) {
    it(`${name}: 8 rồi 12 điểm mở đúng danh sách`, () => {
      const f8 = buyAll(b.b8, 30, [10, 20, 30]);
      expect(talentSpend(content, tree(), talentOwned(content, 'beastmaster', f8), 30, f8)).toMatchObject({ spent: 8, left: 0 });
      const f12 = buyAll([...b.b8, ...b.plus], 40, [10, 20, 30, 40]);
      expect(talentSpend(content, tree(), talentOwned(content, 'beastmaster', f12), 40, f12)).toMatchObject({ spent: 12, left: 0 });
    });
  }
  it('ba build chênh Chiến lực ≤ 12 %', () => {
    const p = Object.values(BUILDS).map((b) => characterPower(content, { classId: 'beastmaster', level: 40, flags: own(...b.b8, ...b.plus), equipment: {} }, new Map()));
    expect(Math.max(...p) / Math.min(...p)).toBeLessThanOrEqual(1.12);
  });
  it('rẽ chọn 1: he1, vk3; tẩy gỡ khoá và chỉ tẩy nút của Gọi Thú', () => {
    const base = { ...tl(10, 20, 30), ...own('he1.f0', 'vk3.1', 'vk3.f0'), [talentFlag('alchemist', 'loi1.1')]: true as const };
    expect([state('he1.f1', 30, base), state('vk3.f1', 30, base)]).toEqual(['lock', 'lock']);
    expect(talentRespecFlags(content, 'beastmaster', base).sort()).toEqual(['he1.f0', 'vk3.1', 'vk3.f0'].map((i) => talentFlag('beastmaster', i)).sort());
  });
  it('bản lưu cũ chưa có cây này: không nút, không hiệu lực, không lỗi', () => {
    expect(talentOwned(content, 'beastmaster', {}).size).toBe(0);
    expect(talentEffectsOf(content, 'beastmaster', {}, 'whistle')).toEqual({});
    expect(talentSkillsOf(content, 'beastmaster', {})).toEqual([]);
    const c = newCharacter(content, { name: 'x', classId: 'beastmaster', gender: 'female' }, 'c1', 0);
    expect(talentSpend(content, tree(), talentOwned(content, 'beastmaster', c.flags), c.level, c.flags)).toMatchObject({ spent: 0, left: 0 });
  });
});

describe('AC-099-8-4..8-6 · nút Lối chỉ đổi chiêu của lối đó', () => {
  it('Sói Nhanh: Gọi Sói, Bầy Sói hồi × 0,97 ở cả ba vũ khí; Gọi Gấu và mọi chiêu khác không đổi', () => {
    for (const w of WEAPONS) {
      for (const base of ['kit_beastmaster_sinhvat_10', 'kit_beastmaster_sinhvat_40']) {
        const id = idOf(base, w);
        expect(sk(id, w, 'loi1.1', 'loi1.2').cooldownMs, id).toBe(Math.round(sk(id, w).cooldownMs * 0.97));
      }
      for (const base of ['kit_beastmaster_sinhvat_20', 'kit_beastmaster_sinhvat_30', 'kit_beastmaster_thucvat_10', 'kit_beastmaster_thucvat_20']) {
        const id = idOf(base, w);
        expect(sk(id, w, 'loi1.2'), id).toEqual(sk(id, w));
      }
    }
    // Cả nghề không được `cdr` (hồi mọi chiêu nhanh hơn).
    expect(kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', own('loi1.1', 'loi1.2', 'loi1.3'), 'whistle'))).toEqual(kitCombat(content, 'beastmaster', 40));
  });
  it('Sói Con: chỉ Gọi Sói mốc 10, sói con = 0,5 × sát thương sói; Bầy Sói giữ nguyên', () => {
    expect(WEAPONS.map((w) => sk(idOf('kit_beastmaster_sinhvat_10', w), w, 'loi1.1').params.cubMul)).toEqual([1.0, 1.2, 0.9]);
    for (const w of WEAPONS) expect(sk(idOf('kit_beastmaster_sinhvat_40', w), w, 'loi1.1')).toEqual(sk(idOf('kit_beastmaster_sinhvat_40', w), w));
  });
  it('Sói Đàn: số sói +1 ở Gọi Sói và Bầy Sói; đòn thường không thêm đạn', () => {
    for (const w of WEAPONS) {
      expect(sk(idOf('kit_beastmaster_sinhvat_10', w), w, 'loi1.3').params.count).toBe(2);
      expect(sk(idOf('kit_beastmaster_sinhvat_40', w), w, 'loi1.3').params.count).toBe(4);
    }
    expect(kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', own('loi1.3'), 'whistle'))!.shotAdd).toBeUndefined();
  });
  it('Chim Sáng: chim mang dấu +6 %', () => {
    for (const w of WEAPONS) {
      const id = idOf('kit_beastmaster_sinhvat_20', w);
      expect([sk(id, w).params.markMul, sk(id, w, 'loi2.1').params.markMul]).toEqual([undefined, 0.06]);
    }
  });
});

describe('AC-099-8-7 · hai chiêu phụ (bảng số 2.5)', () => {
  it('Gấu Chắn: gấu phụ đứng 4 s, kéo 200, 0 sát thương', () => {
    const [s] = talentSkillsOf(content, 'beastmaster', own('he1.f0'));
    expect(s).toMatchObject({ id: 'tal_beastmaster_he1_f0', behavior: 'beast_call', element: 'sinhvat', manaCost: 22, cooldownMs: 9000, castMs: 300 });
    expect(s!.params).toMatchObject({ summon: 'bear', damageMul: 0, intervalMs: 500, aheadTiles: 2, radius: 104, durationMs: 4000, pull: 200 });
  });
  it('Dây Siết: vùng trói 3 s một lần', () => {
    const [s] = talentSkillsOf(content, 'beastmaster', own('he1.f1'));
    expect(s).toMatchObject({ id: 'tal_beastmaster_he1_f1', behavior: 'slow_zone', element: 'thucvat', manaCost: 22, cooldownMs: 9000, castMs: 300 });
    expect(s!.params).toMatchObject({ aheadTiles: 2, radius: 80, durationMs: 3000, slowMul: 1, stunMs: 3000 });
  });
  it('vào kho chiêu, gắn ô được, không nằm trong classKit', () => {
    const f = own('he1.f0');
    expect(kitPool(content, 'beastmaster', 40, 'vinewhip', f).some((s) => s.id === 'tal_beastmaster_he1_f0')).toBe(true);
    expect(kitLoadout(content, 'beastmaster', 40, { ...f, [kitSlotFlag(2, 'tal_beastmaster_he1_f0')]: true }, 'whistle')[1]!.id).toBe('tal_beastmaster_he1_f0');
    expect([...content.classKit.skills, ...content.classKit.weaponSkills].filter((x) => x.id.startsWith('tal_'))).toEqual([]);
  });
});

describe('AC-099-8-8..8-12 · nút vũ khí chỉ khi cầm đúng loại, HỖ TRỢ mọi loại', () => {
  const kit = (w: string | undefined, ...ids: string[]) => kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', own(...ids), w))!;
  const VK = ['vk1.1', 'vk1.2', 'vk2.1', 'vk2.2', 'vk3.1', 'vk3.f0', 'vk3.f1'];
  it('đòn thường nhận đúng tham số theo vũ khí', () => {
    const base = kitCombat(content, 'beastmaster', 40)!;
    expect(kit('whistle', 'vk1.1', 'vk1.2')).toEqual({ ...base, shotRange: 0.1, projSpeed: 0.06 });
    expect(kit('beaststaff', 'vk2.1', 'vk2.2')).toEqual({ ...base, shotRadius: 32 });
    expect(kit('vinewhip', 'vk3.1', 'vk3.f0')).toEqual({ ...base, shotRange: 0.167, rootAdd: 100 });
    expect(kit('vinewhip', 'vk3.1', 'vk3.f1')).toEqual({ ...base, shotRange: 0.167, bloomPct: 0.01 });
  });
  it('AC-099-8-11 · cầm vũ khí khác loại: y như chưa mua', () => {
    const mine: Record<string, string> = { vk1: 'whistle', vk2: 'beaststaff', vk3: 'vinewhip' };
    for (const id of VK)
      for (const w of [...WEAPONS, undefined]) {
        if (w === mine[id.slice(0, 3)]) continue;
        expect(kit(w, id), `${id} · ${w}`).toEqual(kitCombat(content, 'beastmaster', 40));
        expect(talentEffectsOf(content, 'beastmaster', own(id), w)).toEqual({});
      }
  });
  it('Chỉ Thú: +8 % sát thương đạn (cả sói chớp) chỉ khi cầm Trượng', () => {
    const items = (templateId: string) => new Map([['w1', { id: 'w1', templateId, state: 'OWNED', stats: [], affixes: [] } as unknown as ItemRecord]]);
    const gear = (t: string) => characterStats(content, { classId: 'beastmaster', level: 40, flags: own('vk2.1'), equipment: { weapon: 'w1' } }, items(t));
    const rd = (t: string) => characterGear(content, { classId: 'beastmaster', flags: own('vk2.1'), equipment: { weapon: 'w1' } }, items(t)).rangedDamage;
    expect([rd('guide_beaststaff'), rd('forest_whistle'), rd('guide_vinewhip')]).toEqual([0.08, 0, 0]);
    expect(gear('forest_whistle')).toEqual(characterStats(content, { classId: 'beastmaster', level: 40, flags: {}, equipment: { weapon: 'w1' } }, items('forest_whistle')));
  });
  it('AC-099-8-9 · Chỉ Rộng: Roi Dây Trượng rộng 112 → 144; chiêu không có vùng nổ không đổi', () => {
    expect(sk('kit_beastmaster_thucvat_10_beaststaff', 'beaststaff', 'vk2.2').params.radius).toBe(144);
    expect(sk('kit_beastmaster_sinhvat_10_beaststaff', 'beaststaff', 'vk2.2')).toEqual(sk('kit_beastmaster_sinhvat_10_beaststaff', 'beaststaff'));
  });
  it('Roi Dài: chiêu Roi có tầm cũng × 1,167', () => {
    expect(sk('kit_beastmaster_sinhvat_10_vinewhip', 'vinewhip', 'vk3.1').params.rangeTiles).toBeCloseTo(7 * 1.167, 6);
  });
  it('AC-099-8-12 · def +7,5 %, tốc +6 %, hồi máu +0,0075 với mọi vũ khí', () => {
    const ch = (flags: F) => ({ classId: 'beastmaster' as const, level: 40, flags, equipment: {} });
    const a = characterStats(content, ch({}), new Map());
    const b = characterStats(content, ch(own('ht1.1', 'ht1.2', 'ht1.3')), new Map());
    expect(Math.abs(b.def - a.def * 1.075)).toBeLessThanOrEqual(1);
    expect(Math.abs(b.speed - a.speed * 1.06)).toBeLessThanOrEqual(1);
    for (const w of WEAPONS) expect(kit(w, 'ht1.1', 'ht1.2', 'ht1.3').hpRegenPct).toBeCloseTo(kitCombat(content, 'beastmaster', 40)!.hpRegenPct + 0.0075, 9);
  });
  it('Trấn Phái tắt: không hiệu lực', () => {
    const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
    expect(talentEffectsOf(off, 'beastmaster', own('ht1.1'), 'whistle')).toEqual({});
  });
});
