// K-251230-535 (E2-4R): hiệu lực nút VŨ KHÍ / HỖ TRỢ (M1), id chiêu theo nghề (L1), chuyển cờ ô chiêu cũ (M2), quy đổi save chỉ đếm t1..t3 (M3).
// Nút DÒNG (nhỏ lẫn lớn, B1) khoá ở `src/sim/engines/lanesMinor.test.ts`.
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import type { ItemRecord } from '../records';
import { characterGear, characterStats, equipmentBonuses } from '../items/equipment';
import { kitCombat, kitLoadout, kitLoadoutIds, kitSlotFlag } from './classKit';
import { talentEffectsOf, talentFlag, talentOwned, talentTreeOf } from './talents';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: false } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
type F = Record<string, true>;
const CLASSES: ClassId[] = ['guardian', 'mage', 'ranger'];
const own = (cls: ClassId, ...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag(cls, i), true as const]));
const nodesOf = (cls: ClassId, dir: string) => talentTreeOf(live, cls)!.branches.filter((b) => b.dir === dir).flatMap((b) => b.nodes.map((n) => ({ b, n })));
const weaponItem = (templateId: string) => ({ id: 'w1', templateId, state: 'OWNED', stats: [], affixes: [] }) as unknown as ItemRecord;
const withWeapon = (templateId: string) => new Map([['w1', weaponItem(templateId)]]);
const ch = (classId: ClassId, level: number, flags: F, weapon = true) => ({ classId, level, flags, equipment: weapon ? { weapon: 'w1' } : {} });

describe('M1 · talentEffectsOf: 23 nút VŨ KHÍ / HỖ TRỢ có hiệu lực theo `effect` trong dữ liệu', () => {
  it('đủ 23 nút có effect; mỗi nút một mình (đúng vũ khí) → đúng một khoá, đúng δ (≤ cap)', () => {
    let n = 0;
    for (const cls of CLASSES)
      for (const dir of ['V', 'H'])
        for (const { b, n: node } of nodesOf(cls, dir)) {
          const e = node.effect!;
          const got = talentEffectsOf(live, cls, own(cls, node.id), b.weapon);
          expect(got, `${cls} ${node.id}`).toEqual({ [e.param]: Math.sign(e.delta) * Math.min(Math.abs(e.delta), e.cap) });
          n++;
        }
    expect(n).toBe(23);
  });

  it('nút VŨ KHÍ chỉ sáng khi cầm ĐÚNG loại vũ khí của nhánh; HỖ TRỢ không cần vũ khí', () => {
    const sword = nodesOf('guardian', 'V').find(({ b }) => b.weapon === 'sword')!.n;
    expect(talentEffectsOf(live, 'guardian', own('guardian', sword.id), 'sword').basicMul).toBe(0.09);
    expect(talentEffectsOf(live, 'guardian', own('guardian', sword.id), 'hammer')).toEqual({});
    expect(talentEffectsOf(live, 'guardian', own('guardian', sword.id), undefined)).toEqual({});
    expect(talentEffectsOf(live, 'guardian', own('guardian', 'ht1.1'), undefined)).toEqual({ hp: 0.09 });
  });

  it('nút DÒNG / HỆ CHIÊU không tính ở đây; cờ Trấn Phái tắt → rỗng; chưa mua → rỗng', () => {
    expect(talentEffectsOf(live, 'guardian', own('guardian', 'loi1.1', 'he1.f0'), 'sword')).toEqual({});
    expect(talentEffectsOf(off, 'guardian', own('guardian', 'ht1.1'), 'sword')).toEqual({});
    expect(talentEffectsOf(live, 'guardian', {}, 'sword')).toEqual({});
    expect(talentEffectsOf(live, 'guardian', undefined, 'sword')).toEqual({});
  });

  it('HỖ TRỢ vào chỉ số: hp / def / tốc chạy nhân phần trăm (characterStats)', () => {
    const base = characterStats(live, ch('guardian', 30, {}), new Map());
    const s = characterStats(live, ch('guardian', 30, own('guardian', 'ht1.1', 'ht1.2', 'ht2.1')), new Map());
    expect(Math.abs(s.hp - base.hp * 1.09)).toBeLessThanOrEqual(1);
    expect(Math.abs(s.def - base.def * 1.15)).toBeLessThanOrEqual(1);
    expect(s.speed).toBeGreaterThan(base.speed);
    expect(s.speed).toBeLessThanOrEqual(base.speed * 1.04 + 1e-9);
    expect(characterStats(off, ch('guardian', 30, own('guardian', 'ht1.1')), new Map())).toEqual(characterStats(off, ch('guardian', 30, {}), new Map()));
    expect(s.atk).toBe(base.atk);
  });

  it('VŨ KHÍ + HỖ TRỢ vào chỉ số phụ của sim: sát thương đạn (cầm Gậy), hồi mana, giảm hồi chiêu (characterGear)', () => {
    const f = own('mage', 'vk1.1', 'ht1.1', 'ht1.2');
    const g = characterGear(live, ch('mage', 30, f), withWeapon('forest_wand'));
    expect([g.rangedDamage, g.manaRegen, g.cdr]).toEqual([0.09, 0.5, 0.03]);
    // Đổi sang Quyền trượng: nhánh Gậy tắt, HỖ TRỢ vẫn còn.
    const g2 = characterGear(live, ch('mage', 30, f), withWeapon('forest_scepter'));
    expect([g2.rangedDamage, g2.manaRegen, g2.cdr]).toEqual([0, 0.5, 0.03]);
    // Không cờ / chưa tải nghề → như đồ thuần.
    expect(characterGear(live, ch('mage', 30, {}), withWeapon('forest_wand'))).toEqual(characterGear(live, { equipment: { weapon: 'w1' } }, withWeapon('forest_wand')));
    expect(equipmentBonuses(live, { equipment: { weapon: 'w1' } }, withWeapon('forest_wand')).extras).toEqual({});
  });

  it('chí mạng / hồi máu / đòn thường vào phần chiến đấu nghề (kitCombat)', () => {
    const k = (cls: ClassId, f: F, w: string | undefined) => kitCombat(live, cls, 30, talentEffectsOf(live, cls, f, w))!;
    const base = (cls: ClassId) => kitCombat(live, cls, 30)!;
    expect(k('guardian', own('guardian', 'vk1.1'), 'sword').basicMul).toBeCloseTo(base('guardian').basicMul + 0.09);
    expect(k('guardian', own('guardian', 'vk1.1'), 'hammer')).toEqual(base('guardian'));
    expect(k('guardian', own('guardian', 'ht2.2'), undefined).hpRegenPct).toBeCloseTo(base('guardian').hpRegenPct + 0.005);
    expect(k('ranger', own('ranger', 'vk1.1'), 'bow').critRate).toBeCloseTo(base('ranger').critRate + 0.045);
    expect(k('ranger', own('ranger', 'vk4.1'), 'gun').critMul).toBeCloseTo(base('ranger').critMul + 0.4);
    expect(kitCombat(live, 'ranger', 30)).toEqual(kitCombat(live, 'ranger', 30, {}));
  });

  it('chiêu theo vũ khí: radius +1 ô (Búa, Quyền trượng) và range +15 % (Nỏ) đúng vũ khí, không đổi bản gốc', () => {
    const slot = (_cls: ClassId, id: string, f: F) => ({ ...f, [kitSlotFlag(1, id)]: true as const });
    const pick = (cls: ClassId, lvl: number, f: F, w: string) => kitLoadout(live, cls, lvl, f, w)[0]!;
    // Hộ vệ + Búa: Thổ 20 (slam radius 192 px)
    const gBase = pick('guardian', 20, slot('guardian', 'kit_guardian_tho_20', {}), 'hammer');
    expect(gBase.id).toBe('kit_guardian_tho_20_hammer');
    const gFx = pick('guardian', 20, slot('guardian', 'kit_guardian_tho_20', own('guardian', 'vk2.1', 'vk2.2')), 'hammer');
    expect([gBase.params.radius, gFx.params.radius]).toEqual([192, 192 + 64]);
    // cầm Kiếm: nhánh Búa không sáng
    expect(pick('guardian', 20, slot('guardian', 'kit_guardian_tho_20', own('guardian', 'vk2.2')), 'sword')).toEqual(pick('guardian', 20, slot('guardian', 'kit_guardian_tho_20', {}), 'sword'));
    // Pháp sư + Quyền trượng: Lửa 10 power_shot, vùng nổ aoeRadius 192; `radius` của đạn không đổi
    const mBase = pick('mage', 10, slot('mage', 'kit_mage_lua_10', {}), 'scepter');
    const mFx = pick('mage', 10, slot('mage', 'kit_mage_lua_10', own('mage', 'vk2.2')), 'scepter');
    expect([mBase.params.aoeRadius, mFx.params.aoeRadius, mFx.params.radius]).toEqual([192, 256, mBase.params.radius]);
    // Xạ thủ + Nỏ: Thực vật 10 power_shot rangeTiles 10 → ×1,15
    const rBase = pick('ranger', 10, slot('ranger', 'kit_ranger_thucvat_10', {}), 'crossbow');
    const rFx = pick('ranger', 10, slot('ranger', 'kit_ranger_thucvat_10', own('ranger', 'vk2.1')), 'crossbow');
    expect([rBase.params.rangeTiles, rFx.params.rangeTiles]).toEqual([10, 11.5]);
  });
});

describe('L1 · id chiêu Trấn Phái = tal_<nghề>_<nút>, không trùng giữa nghề', () => {
  it('11 chiêu HỆ CHIÊU, 11 id khác nhau', () => {
    const ids = CLASSES.flatMap((cls) => talentTreeOf(live, cls)!.branches.flatMap((b) => b.nodes.filter((n) => n.skill).map((n) => ({ id: n.skill!.id, want: `tal_${cls}_${n.id.replace('.', '_')}` }))));
    expect(ids).toHaveLength(11);
    for (const x of ids) expect(x.id).toBe(x.want);
    expect(new Set(ids.map((x) => x.id)).size).toBe(11);
  });
});

describe('M2 · save cũ: cờ ô chiêu `kitslot:N:tal_<nút cũ>` đọc thành id mới theo `legacy`', () => {
  it('Hộ vệ cờ cũ cuu_ho.a + ô 1 gắn tal_cuu_ho_a → ô 1 = tal_guardian_he1_f0 (không rời ô)', () => {
    const f: F = { ...own('guardian', 'cuu_ho.a'), 'kitslot:1:tal_cuu_ho_a': true };
    expect(kitLoadoutIds(live, 'guardian', 40, f)[0]).toBe('tal_guardian_he1_f0');
  });
  it('Pháp sư tuong_bang.a ở ô 2, mua_phep.a ở ô 3 → he1.f0 / he1.f1 đúng ô', () => {
    const f: F = { ...own('mage', 'tuong_bang.a'), 'kitslot:2:tal_tuong_bang_a': true };
    expect(kitLoadoutIds(live, 'mage', 40, f)[1]).toBe('tal_mage_he1_f0');
    const g: F = { ...own('mage', 'mua_phep.a'), 'kitslot:3:tal_mua_phep_a': true };
    expect(kitLoadoutIds(live, 'mage', 40, g)[2]).toBe('tal_mage_he1_f1');
  });
  it('Xạ thủ bay_day.a / phat_xuyen.a → tal_ranger_he1_f0 / tal_ranger_he2_f0', () => {
    const f: F = { ...own('ranger', 'bay_day.a', 'phat_xuyen.a'), 'kitslot:1:tal_bay_day_a': true, 'kitslot:3:tal_phat_xuyen_a': true };
    const l = kitLoadoutIds(live, 'ranger', 40, f);
    expect([l[0], l[2]]).toEqual(['tal_ranger_he1_f0', 'tal_ranger_he2_f0']);
  });
  it('id mới ghi thẳng vẫn dùng được; cờ cũ nhưng nút chưa có → bỏ qua (ô tự điền gợi ý, không ném lỗi)', () => {
    const f: F = { ...own('guardian', 'cuu_ho.a'), 'kitslot:1:tal_guardian_he1_f0': true };
    expect(kitLoadoutIds(live, 'guardian', 40, f)[0]).toBe('tal_guardian_he1_f0');
    const stale: F = { 'kitslot:1:tal_cuu_ho_a': true };
    expect(kitLoadoutIds(live, 'guardian', 40, stale).includes('tal_guardian_he1_f0')).toBe(false);
  });
});

describe('M3 · quy đổi save 0.9.2 chỉ đếm t1..t3: m2b không đưa vào nút thứ hai', () => {
  it('mỗi Lối có chuỗi ≥ 2 nút: cờ t1 + m2b (n = 1) chỉ cho nút đầu chuỗi', () => {
    let lanes = 0;
    for (const cls of CLASSES)
      for (const b of talentTreeOf(live, cls)!.branches.filter((x) => x.dir === 'L')) {
        const chain = b.nodes.filter((n) => !n.auto && n.tier > 0);
        if (chain.length < 2) continue;
        const got = talentOwned(live, cls, own(cls, `${b.laneId}.t1`, `${b.laneId}.m2b`));
        expect(got.has(chain[0]!.id), `${cls} ${b.laneId} nút 1`).toBe(true);
        expect(got.has(chain[1]!.id), `${cls} ${b.laneId} nút 2`).toBe(false);
        // n = 2 (t1, t2) mới có nút thứ hai.
        expect(talentOwned(live, cls, own(cls, `${b.laneId}.t1`, `${b.laneId}.t2`)).has(chain[1]!.id)).toBe(true);
        lanes++;
      }
    expect(lanes).toBe(5); // Hộ vệ 2, Xạ thủ 2, Pháp sư (Sét) 1; Lối Phép 1 nút
  });
});
