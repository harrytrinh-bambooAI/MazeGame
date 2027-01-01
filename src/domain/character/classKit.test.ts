import { getContent } from '@/content';
import { characterStats, passiveMods } from '../items/equipment';
import { kitOtherClassSkillIds, kitCombat, kitLoadoutIds, kitSkillsFor, kitSkillsOf, kitSlotFlag, kitSlotFlagDiff, kitSlotsAfter, kitVault } from './classKit';
import { powerOfStats } from './power';
import { skillsFor } from './skills';

const content = getContent();
const CLASSES = ['guardian', 'ranger', 'mage'] as const;
const mk = (classId: (typeof CLASSES)[number], level: number, classKit?: boolean) => ({ classId, level, equipment: {}, flags: {}, ...(classKit === undefined ? {} : { classKit }) });
const none = new Map();

describe('classKit: bảng nghề + 35 chiêu mốc', () => {
  it('35 chiêu (Kem 15 / Bơ 10 / Sữa 10), 20 chiêu mới kitOnly, 15 giữ có `from` trỏ chiêu có thật; id không trùng skills.json', () => {
    const all = content.classKit.skills.filter((s) => s.classId !== 'assassin' && s.classId !== 'alchemist'); // AC-096-8-16 (+ Dược Sĩ S97-15: 10 chiêu riêng): 35 chiêu 3 nghề cũ y như 0.9.5
    expect(all).toHaveLength(35);
    expect(kitSkillsOf(content, 'mage')).toHaveLength(15);
    expect(kitSkillsOf(content, 'ranger')).toHaveLength(10);
    expect(kitSkillsOf(content, 'guardian')).toHaveLength(10);
    expect(all.filter((s) => s.kitOnly)).toHaveLength(20);
    for (const s of all.filter((x) => !x.kitOnly)) expect(content.skills.has(s.from!), s.id).toBe(true);
    for (const s of all) expect(content.skills.has(s.id), s.id).toBe(false);
    // mỗi dòng có đúng 1 chiêu ở mỗi mốc 10..50
    for (const c of content.classKit.classes.filter((x) => x.id !== 'beastmaster')) // Gọi Thú: 10 chiêu mốc là GT-5 (bỏ bộ lọc ở đó)
      for (const l of c.lines) expect(content.classKit.skills.filter((s) => s.classId === c.id && s.line === l.id).map((s) => s.level).sort((a, b) => a - b), `${c.id}/${l.id}`).toEqual([10, 20, 30, 40, 50]);
  });

  it('chỉ số mới ở cấp 50 đúng bảng mục 1 (HP / Mana / Công / Thủ)', () => {
    const at50 = (c: (typeof CLASSES)[number]) => {
      const s = characterStats(content, mk(c, 50, true), none);
      return [s.hp, s.mana, s.atk, s.def];
    };
    expect(at50('guardian')).toEqual([1130, 104, 139, 128]);
    expect(at50('mage')).toEqual([472, 492, 161, 31]);
    expect(at50('ranger')).toEqual([639, 232, 130, 54]);
    expect(characterStats(content, mk('ranger', 1, true), none).speed).toBe(228);
  });

  it('cờ tắt / vắng = chỉ số cũ y hệt (classes.json + nội tại gói)', () => {
    for (const c of CLASSES) for (const lv of [1, 20, 50]) expect(characterStats(content, mk(c, lv, false), none)).toEqual(characterStats(content, mk(c, lv), none));
    expect(characterStats(content, mk('guardian', 50), none).hp).not.toBe(1130);
  });

  it('chí mạng / hồi máu / giảm hồi chiêu theo cấp', () => {
    const r1 = kitCombat(content, 'ranger', 1)!;
    const r50 = kitCombat(content, 'ranger', 50)!;
    expect([r1.critRate, r1.critMul]).toEqual([0.15, 2]);
    expect(r50.critRate).toBeCloseTo(0.3, 10);
    expect(r50.critMul).toBeCloseTo(3, 10);
    expect(r50.pierce).toBe(true);
    expect(kitCombat(content, 'guardian', 30)).toMatchObject({ hpRegenPct: 0.01, basicMul: 1.15, critRate: 0.05, critMul: 1.5 });
    expect(kitCombat(content, 'mage', 30)).toMatchObject({ cdr: 0.15, manaRegen: 3 });
  });

  it('Chiến lực Q3: cờ bật Phòng thủ ×1 thay ×2', () => {
    const s = { hp: 100, mana: 50, atk: 10, def: 5, speed: 200 };
    expect(powerOfStats(s)).toBe(10 + 5 + 20 + 10 + 20);
    expect(powerOfStats(s, true)).toBe(10 + 5 + 20 + 5 + 20);
  });
});

const speeds = (lv: number, kit: boolean) => Object.fromEntries(CLASSES.map((c) => [c, characterStats(content, mk(c, lv, kit), none).speed]));
describe('classKit: không còn hệ số cũ nhân chồng lên số §1 (CLASS-SPD, BUG-KIT-ST-01)', () => {
  it('tốc chạy cấp 50 = 200/200/228 (K-251231-587) khi cờ bật (không nhân mốc tốc độ cũ)', () => {
    expect(speeds(50, true)).toEqual({ guardian: 200, mage: 200, ranger: 228 });
  });
  it('tốc chạy giữ đúng tốc nền ở mọi cấp (1/10/30/50) khi cờ bật', () => {
    for (const lv of [1, 10, 30, 50]) expect(speeds(lv, true), `lv${lv}`).toEqual({ guardian: 200, mage: 200, ranger: 228 });
  });
  it('cờ tắt giữ tốc cũ có mốc: cấp 50 = 220/220/237 (Bơ nền 215)', () => {
    const old = speeds(50, false);
    expect([old.guardian, old.mage, old.ranger].map(Math.round)).toEqual([220, 220, 237]);
  });
  it('nội tại gói cũ (kể cả % tốc độ) bỏ hết khi cờ bật, vẫn có khi tắt', () => {
    for (const c of CLASSES) {
      expect(passiveMods(content, { classId: c, level: 50 }, true)).toEqual([]);
      expect(passiveMods(content, { classId: c, level: 50 }, false).length, c).toBeGreaterThan(0);
    }
  });
  it('Chiến lực cờ bật cấp 50 dùng tốc §1 (Sữa/Kem/Bơ)', () => {
    const power = (c: (typeof CLASSES)[number]) => powerOfStats(characterStats(content, mk(c, 50, true), none), true);
    expect(power('guardian')).toBe(Math.round(1130 / 10 + 104 / 10 + 2 * 139 + 128 + 200 / 10));
    expect(power('mage')).toBe(Math.round(472 / 10 + 492 / 10 + 2 * 161 + 31 + 200 / 10));
    expect(power('ranger')).toBe(Math.round(639 / 10 + 232 / 10 + 2 * 130 + 54 + 228 / 10));
  });
});

describe('classKit: kho chiêu + 3 ô tự chọn', () => {
  it('cấp 3–9: chỉ chiêu nhập môn ở ô 1; cấp 2: không có gì', () => {
    expect(kitLoadoutIds(content, 'mage', 2)).toEqual([null, null, null]);
    expect(kitLoadoutIds(content, 'mage', 5)).toEqual(['fire_spark', null, null]);
    expect(Object.keys(kitSkillsFor(content, 'mage', 9))).toEqual(['K']);
  });

  it('cấp 10: Kem 3 chiêu, Bơ / Sữa 2 chiêu + ô trống; gán phím K/L/SPACE theo ô', () => {
    const mage = kitSkillsFor(content, 'mage', 10);
    expect(Object.keys(mage)).toEqual(['K', 'L', 'SPACE']);
    expect(mage.K!.key).toBe('K');
    expect(mage.SPACE!.key).toBe('SPACE');
    expect(Object.keys(kitSkillsFor(content, 'ranger', 10))).toEqual(['K', 'L']);
    expect(Object.keys(kitSkillsFor(content, 'guardian', 10))).toEqual(['K', 'L']);
  });

  it('kho theo dòng: Kem 3 dòng, đủ 5 mốc, đã mở theo cấp', () => {
    const v = kitVault(content, 'mage', 30, {});
    expect(v.map((l) => l.id)).toEqual(['lua', 'bang', 'set']);
    expect(v[0]!.skills.map((s) => s.level)).toEqual([10, 20, 30, 40, 50]);
    expect(v[0]!.skills.map((s) => s.unlocked)).toEqual([true, true, true, false, false]);
  });

  it('đặt chiêu vào ô: cho phép 3 chiêu cùng dòng; chiêu đang ở ô khác thì đổi chỗ; chưa mở thì từ chối', () => {
    const lv = 30;
    const cur = kitLoadoutIds(content, 'mage', lv, {});
    expect(cur).toHaveLength(3);
    // ba chiêu cùng dòng Lửa
    let flags: Record<string, true> = {};
    for (const [i, id] of ['kit_mage_lua_10', 'kit_mage_lua_20', 'kit_mage_lua_30'].entries()) {
      const next = kitSlotsAfter(content, 'mage', lv, flags, (i + 1) as 1 | 2 | 3, id)!;
      expect(next).not.toBeNull();
      const d = kitSlotFlagDiff(flags, next, kitOtherClassSkillIds(content, 'mage'));
      flags = { ...Object.fromEntries(Object.keys(flags).filter((f) => !d.remove.includes(f)).map((f) => [f, true])), ...Object.fromEntries(d.add.map((f) => [f, true])) } as Record<string, true>;
    }
    expect(kitLoadoutIds(content, 'mage', lv, flags)).toEqual(['kit_mage_lua_10', 'kit_mage_lua_20', 'kit_mage_lua_30']);
    // đổi chỗ: đặt lua_10 vào ô 3 → ô 1 nhận chiêu cũ của ô 3
    expect(kitSlotsAfter(content, 'mage', lv, flags, 3, 'kit_mage_lua_10')).toEqual(['kit_mage_lua_30', 'kit_mage_lua_20', 'kit_mage_lua_10']);
    expect(kitSlotsAfter(content, 'mage', lv, flags, 1, 'kit_mage_lua_40')).toBeNull(); // chưa mở (cấp 40)
    expect(kitSlotsAfter(content, 'mage', lv, flags, 1, 'fire_spark')).toBeNull(); // nhập môn không còn trong kho từ cấp 10
    expect(kitSlotFlag(2, 'x')).toBe('kitslot:2:x');
  });

  it('cờ cũ trỏ chiêu chưa mở / lặp bị bỏ, ô tự điền gợi ý mặc định (chiêu mới nhất mỗi dòng)', () => {
    const ids = kitLoadoutIds(content, 'mage', 50, { 'kitslot:1:kit_mage_set_50': true, 'kitslot:2:kit_mage_set_50': true, 'kitslot:3:nope': true });
    expect(ids[0]).toBe('kit_mage_set_50');
    expect(new Set(ids).size).toBe(3);
    expect(kitLoadoutIds(content, 'mage', 50)).toEqual(['kit_mage_lua_50', 'kit_mage_bang_50', 'kit_mage_set_50']);
  });

  it('bậc sách áp lên chiêu mốc theo id chiêu mốc (±10%/bậc)', () => {
    const base = kitSkillsFor(content, 'guardian', 10, {}).K!;
    const t2 = kitSkillsFor(content, 'guardian', 10, { 'skilltier:kit_guardian_kim_10:2': true }).K!;
    expect(base.id).toBe('kit_guardian_kim_10');
    expect(t2.cooldownMs).toBeLessThan(base.cooldownMs);
    expect(Number(t2.params['durationMs'])).toBeGreaterThan(Number(base.params['durationMs']));
  });

  it('đường cũ skillsFor không đổi (không biết chiêu mốc)', () => {
    expect(skillsFor(content, 'mage', 10, {}).K!.id).toBe('fire_spark');
  });
});

describe('classKit: hiệu ứng hình của 20 chiêu kitOnly đúng nhóm hệ của dòng (CLASS-FX)', () => {
  // Hiệu ứng ĐÃ CÓ SẴN (atlas fx_ranged/fx_magic/fx_skills hoặc vòng vẽ tay của FxView) theo hệ. Thiếu art đúng hệ (gió, đá, băng-mưa) → hình trung tính, không mượn hình hệ khác.
  const OK: Record<string, string[]> = {
    kim: ['anchor'],
    tho: ['anchor', 'rock'],
    lua: ['fire_bolt', 'fire_burst', 'piston', 'sunbeam'],
    bang: ['gun_bolt', 'ice', 'star'],
    set: ['light_orb_big', 'light', 'slam', 'dash'],
    gio: ['arrow', 'telegraph'],
    thucvat: ['arrow_pierce', 'vine'],
  };
  const kitOnly = content.classKit.skills.filter((s) => s.kitOnly);
  it('mọi chiêu kitOnly có fx đều nằm trong nhóm của dòng; không chiêu nào ngoài dòng Lửa dùng fire_bolt', () => {
    for (const s of kitOnly) {
      const fx = (s.params as Record<string, unknown>)['fx'];
      if (fx === undefined) continue;
      if (fx === s.id) continue; // clip riêng theo id chiêu (fx_skills, IN-41a)
      expect(OK[s.line], `${s.id} dòng ${s.line}`).toContain(fx);
      if (s.line !== 'lua') expect(fx, s.id).not.toBe('fire_bolt');
    }
  });
  it('Sét không dùng hình lửa/băng; Thổ (Tường Đá) không dùng hình băng', () => {
    for (const s of kitOnly.filter((x) => x.line === 'set')) expect(['fire_bolt', 'ice', 'vine']).not.toContain((s.params as Record<string, unknown>)['fx']);
    expect((kitOnly.find((x) => x.id === 'kit_guardian_tho_30')!.params as Record<string, unknown>)['fx']).toBe('rock'); // hình đá riêng (IN-41a), không phải băng
  });
  it('mở mốc: lên cấp 10/20/30/40/50 thì chiêu mốc đó của MỌI dòng nghề mở cùng lúc (kho + túi chiêu)', () => {
    for (const classId of CLASSES) {
      const lines = kitVault(content, classId, 50, {}).map((l) => l.id);
      for (const L of [10, 20, 30, 40, 50]) {
        const before = kitVault(content, classId, L - 1, {});
        const at = kitVault(content, classId, L, {});
        for (const line of at) {
          expect(line.skills.find((s) => s.level === L)!.unlocked).toBe(true); // mỗi dòng đều có chiêu mốc L và đã mở
          expect(before.find((b) => b.id === line.id)!.skills.find((s) => s.level === L)!.unlocked).toBe(false); // trước cấp L thì chưa mở
        }
        const pool = new Set(kitSkillsOf(content, classId).filter((s) => s.level <= L && lines.includes(s.line)).map((s) => s.id));
        expect(new Set(kitVault(content, classId, L, {}).flatMap((l) => l.skills.filter((s) => s.unlocked).map((s) => s.skill.id)))).toEqual(pool);
      }
    }
  });
});
