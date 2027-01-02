// S96-10 (K-251231-571): 10 chiêu × 3 vũ khí của Sát Thủ + bộ Bóng Đêm Sao. Số theo SAT-THU-SKILL-NUMBERS v1.02 (mọi số [TẠM]).
// Hóa Bóng (behavior `stealth`, S96-08 của Hank) đã nối ở K-251231-579 (S96-14).
import { getContent, type ClassId } from '@/content';
import { kitCombat, kitSkillsFor, kitSkillsOf, kitSlotFlag, kitVault, type KitSkill } from '@/domain/character/classKit';
import { pickTemplate, usableByClass } from '@/domain/items/items';
import { Rng } from '@/core/rng';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const NO = { ...NO_INPUT };
const W = 25;
const H = 13;
const ROWS = Array.from({ length: H }, (_, y) => (y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : y === 2 && x >= 14 && x < 22 ? 'W' : '.')).join('') + '#'));
const WEAPONS = ['dagger', 'shuriken', 'claw'] as const;

/** [mana a/b/c, hồi chiêu ms a/b/c] theo bảng số mục 3. */
const TABLE: Record<string, { mana: [number, number, number]; cd: [number, number, number]; behavior: [string, string, string] }> = {
  am_10: { mana: [14, 16, 16], cd: [8000, 8000, 8800], behavior: ['stealth', 'stealth', 'stealth'] },
  gio_10: { mana: [14, 16, 16], cd: [4000, 4400, 4600], behavior: ['dash', 'dash', 'dash'] },
  am_20: { mana: [18, 20, 20], cd: [6000, 6600, 6800], behavior: ['dash', 'dash', 'dash'] },
  gio_20: { mana: [18, 20, 20], cd: [6000, 6600, 6800], behavior: ['dash', 'dash', 'dash'] },
  am_30: { mana: [24, 26, 26], cd: [10000, 10500, 10800], behavior: ['shadow', 'shadow', 'shadow'] },
  gio_30: { mana: [24, 26, 26], cd: [9000, 9500, 10000], behavior: ['rain', 'power_shot', 'rain'] },
  am_40: { mana: [34, 36, 36], cd: [14000, 14000, 15000], behavior: ['slow_zone', 'slow_zone', 'slow_zone'] },
  gio_40: { mana: [34, 36, 36], cd: [14000, 14500, 15000], behavior: ['dash', 'dash', 'dash'] },
  am_50: { mana: [44, 46, 46], cd: [20000, 21000, 22000], behavior: ['shadow', 'shadow', 'shadow'] },
  gio_50: { mana: [44, 46, 46], cd: [20000, 21000, 22000], behavior: ['rain', 'rain', 'rain'] },
};
const idOf = (key: string, i: number) => `kit_assassin_${key}${i === 0 ? '' : '_' + WEAPONS[i]}`;
const CELLS = Object.keys(TABLE).flatMap((k) => [0, 1, 2].map((i) => [idOf(k, i), k, i] as const));

function mk(level: number) {
  const stats = characterStats(content, { classId: 'assassin', level, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'run', heroStats: { ...stats, mana: 9999, hp: 99999 }, classKit: true, heroKit: kitCombat(content, 'assassin', level) });
  w.hero.mana = 9999;
  w.hero.critRate = 0;
  w.step(NO);
  w.drainEvents();
  w.hero.mana = 9999;
  w.hero.hp = w.hero.maxHp;
  w.enemies.forEach((e, i) => {
    e.hp = 1e9;
    e.defense = 0;
    e.cooldownUntil = 1e9;
    e.freezeUntil = 1e9;
    e.pos = { x: w.hero.pos.x + 1100, y: w.hero.pos.y + (i - 4) * 36 };
  });
  return w;
}
function setup(id: string) {
  const all = [...content.classKit.skills, ...content.classKit.weaponSkills];
  const sk = all.find((s) => s.id === id)! as KitSkill & { weapon?: string };
  const w = mk(sk.level);
  w.hero.weapon = (sk.weapon ?? 'dagger') as typeof w.hero.weapon;
  const flags = { [kitSlotFlag(1, sk.counterpart ?? sk.id)]: true as const } as Record<string, true>;
  w.hero.skills = { K: kitSkillsFor(content, 'assassin', sk.level, flags, sk.weapon).K! };
  w.hero.setFacing(1, 0);
  return { w, sk };
}
const run = (w: World, ms: number, first?: boolean) => {
  const ev: Record<string, any>[] = [];
  for (let i = 0; i < Math.ceil(ms / STEP_MS); i++) {
    w.step(i === 0 && first ? { ...NO, skill: 'K' } : NO);
    ev.push(...(w.drainEvents() as Record<string, any>[]));
  }
  return ev;
};

describe('S96-10 · dữ liệu 10 chiêu + 30 ô (AC-096-8-1, 8-2, 8-16)', () => {
  it('đúng 10 chiêu kho: 5 Ám + 5 Gió, mốc 10..50, unlock kit_N', () => {
    const s = kitSkillsOf(content, 'assassin');
    expect(s).toHaveLength(10);
    for (const line of ['am', 'gio']) expect(s.filter((x) => x.line === line).map((x) => [x.level, x.unlock])).toEqual([10, 20, 30, 40, 50].map((l) => [l, `kit_${l}`]));
  });
  it('30 ô: mana + hồi chiêu đúng bảng số, hành vi đúng TECH §7.3, không ô trống', () => {
    expect(CELLS).toHaveLength(30);
    const all = [...content.classKit.skills, ...content.classKit.weaponSkills];
    for (const [id, k, i] of CELLS) {
      const s = all.find((x) => x.id === id)!;
      expect(s, id).toBeTruthy();
      expect([s.manaCost, s.cooldownMs, s.behavior], id).toEqual([TABLE[k]!.mana[i], TABLE[k]!.cd[i], TABLE[k]!.behavior[i]]);
      expect(s.desc.length, id).toBeGreaterThan(0);
      expect(/giết/i.test(`${s.name} ${s.desc} ${s.descShort}`), id).toBe(false); // FC-096-8-17
    }
  });
  it('chiêu chốt: Lốc Dao pull 160 nhịp 250; Liên Hoàn repeat 3; Chẻ Đôi repeat 2; Màn Đêm veil + slowMul 1 + 5 s', () => {
    const p = (id: string) => [...content.classKit.skills, ...content.classKit.weaponSkills].find((s) => s.id === id)!.params;
    expect(p('kit_assassin_gio_30')).toMatchObject({ pull: 160, intervalMs: 250, waves: 4, radius: 96 });
    expect(p('kit_assassin_gio_40')['repeat']).toBe(3);
    expect(p('kit_assassin_gio_20')['repeat']).toBe(2);
    expect(p('kit_assassin_am_40')).toMatchObject({ veil: 1, slowMul: 1, durationMs: 5000 });
    expect(p('kit_assassin_gio_30_claw')).toMatchObject({ pull: 160, waves: 2, radius: 192 });
    expect(p('kit_assassin_gio_30_shuriken')['pull']).toBeUndefined(); // dạng b không kéo
  });
  it('kho theo vũ khí: mỗi vũ khí đủ 2 dòng × 5 mốc; 3 nghề cũ không thấy chiêu Sát Thủ', () => {
    for (const wp of WEAPONS) {
      const vault = kitVault(content, 'assassin', 50, {}, wp);
      expect(vault.map((l) => l.id)).toEqual(['am', 'gio']);
      for (const l of vault) expect(l.skills.map((x) => x.level)).toEqual([10, 20, 30, 40, 50]);
    }
    for (const c of ['guardian', 'ranger', 'mage'] as ClassId[]) expect(kitSkillsOf(content, c).some((s) => s.id.includes('assassin'))).toBe(false);
  });
});

describe('S96-10 · 30 ô tung được (AC-096-8-14)', () => {
  it.each(CELLS)('%s · tung không lỗi, trừ đúng mana, vào hồi chiêu', (id, k, i) => {
    const { w } = setup(id);
    if (k === 'am_20') w.enemies[0]!.pos = { x: w.hero.pos.x + 100, y: w.hero.pos.y }; // Nhát Sau Lưng cần quái trong tầm (AC-096-4-3)
    const before = w.hero.mana;
    run(w, 400, true);
    expect(w.hero.mana).toBeLessThanOrEqual(before - TABLE[k]!.mana[i] + 3); // + hồi mana trong 0,4 s
    expect(w.hero.mana).toBeGreaterThan(before - TABLE[k]!.mana[i] - 1);
    expect(w.hero.cooldownUntil.K ?? 0).toBeGreaterThan(w.time);
  });
  it.each([0, 1, 2].map((i) => idOf('am_10', i)))('%s · tung xong thì ẩn 3000 ms; cast không làm hết ẩn', (id) => {
    const { w } = setup(id);
    run(w, 400, true);
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
    expect(w.hero.stealthUntil - w.hero.castAt).toBe(3000 + w.hero.castSkill!.castMs);
  });
});

describe('S96-10 · bóng (shadow): không phải thực thể, chỉ xếp đòn vào strikes (TECH §8.2-8.3)', () => {
  /** Tung chiêu, chờ tới lúc thả (castMs) rồi trả t0 = thời điểm thả. */
  const cast = (w: World, dur: number, hits: number) => {
    run(w, 400, true);
    return w.hero.shadowJobs[0]!.at - dur / hits;
  };
  const until = (w: World, t: number) => run(w, Math.max(0, t - w.time) + 1);
  const strikes = (ev: Record<string, any>[]) => ev.filter((x) => x.type === 'strike').length;
  it('Bóng Đánh Theo a: đúng 3 nhát lúc 2 / 4 / 6 s sau khi thả, hết là tan; quái ngoài tầm 96 px thì bỏ nhát', () => {
    const { w } = setup('kit_assassin_am_30');
    const e = w.enemies[0]!;
    e.pos = { x: w.hero.pos.x + 70, y: w.hero.pos.y };
    const hp0 = e.hp;
    const t0 = cast(w, 6000, 3);
    expect(strikes(until(w, t0 + 1900))).toBe(0);
    expect(strikes(until(w, t0 + 2100))).toBe(1);
    expect(strikes(until(w, t0 + 6100))).toBe(2);
    expect(hp0 - e.hp).toBeGreaterThan(0);
    expect(w.hero.shadowJobs).toHaveLength(0);
    const t = setup('kit_assassin_am_30');
    t.w.enemies[0]!.pos = { x: t.w.hero.pos.x + 400, y: t.w.hero.pos.y };
    run(t.w, 400, true);
    expect(strikes(run(t.w, 6500))).toBe(0);
  });
  it('Phân Thân Bóng a: 2 bóng nổ lúc 4 s: 2 vùng nổ gây sát thương + choáng 1000 ms; trước đó không có gì', () => {
    const { w } = setup('kit_assassin_am_50');
    const e = w.enemies[0]!;
    e.pos = { x: w.hero.pos.x + 60, y: w.hero.pos.y + 20 };
    e.freezeUntil = 0;
    e.cooldownUntil = 1e9;
    const hp0 = e.hp;
    run(w, 400, true);
    const t0 = w.time - 100;
    expect(strikes(until(w, t0 + 3800))).toBe(0);
    expect(e.hp).toBe(hp0);
    const ev = until(w, t0 + 4300);
    expect(strikes(ev)).toBe(2);
    expect(hp0 - e.hp).toBeGreaterThan(0);
    expect(ev.find((x) => x.type === 'enemyStunned')).toMatchObject({ ms: 1000 });
  });
  it('Phân Thân Bóng b: mỗi bóng ném 2 phi tiêu (lúc 2 s, 4 s) rồi nổ chỉ choáng 800 ms, không sát thương nổ', () => {
    const { w } = setup('kit_assassin_am_50_shuriken');
    const e = w.enemies[0]!;
    e.pos = { x: w.hero.pos.x + 60, y: w.hero.pos.y + 10 };
    const t0 = cast(w, 4000, 2);
    expect(strikes(until(w, t0 + 1900))).toBe(0);
    expect(strikes(until(w, t0 + 2100))).toBe(2);
    const hpMid = e.hp;
    const last = until(w, t0 + 4300);
    expect(strikes(last)).toBe(4); // 2 phi tiêu + 2 vụ nổ
    expect(last.filter((x) => x.type === 'enemyStunned' && x.ms === 800).length).toBeGreaterThan(0);
    expect(hpMid - e.hp).toBeGreaterThan(0);
  });
  it('nghề cũ: shadowJobs luôn rỗng (golden không đổi)', () => {
    const w = mk(1);
    expect(w.heroes.every((h) => h.shadowJobs.length === 0)).toBe(true);
  });
});

describe('S96-10 · khoá nghề theo loại vũ khí (Q-Ben-3, AC-096-7-2)', () => {
  const tpl = (wt: string) => content.itemTemplateList.filter((t) => t.weaponType === wt);
  it('Hộ vệ / Xạ thủ / Pháp sư không mặc được đao, phi tiêu, móng vuốt; Sát Thủ mặc được', () => {
    for (const wt of WEAPONS) {
      expect(tpl(wt).length, wt).toBeGreaterThan(0);
      for (const t of tpl(wt)) {
        for (const c of ['guardian', 'ranger', 'mage'] as ClassId[]) expect(usableByClass(content, t, c), `${t.id}/${c}`).toBe(false);
        expect(usableByClass(content, t, 'assassin'), t.id).toBe(true);
      }
    }
  });
  it('Sát Thủ không mặc được vũ khí 3 nghề cũ; classes.json: dagger / shuriken / claw', () => {
    expect(content.classes.get('assassin')!.weapons).toEqual(['dagger', 'shuriken', 'claw']);
    expect(content.classes.get('assassin')!.starterWeapon).toBe('dagger');
    for (const t of content.itemTemplateList.filter((x) => x.weaponType && !WEAPONS.includes(x.weaponType as never))) expect(usableByClass(content, t, 'assassin'), t.id).toBe(false);
  });
});

describe('S96-10 · bộ Bóng Đêm Sao (AC-096-9-1..3)', () => {
  const set = content.sets.get('shadow_star')!;
  it('bộ nghề Sát Thủ hệ Ám: 10 mẫu đồ mặc + 3 vũ khí, tất cả setId shadow_star', () => {
    expect(set.classAffinity).toBe('assassin');
    expect((set as { element?: string }).element).toBe('am');
    const mine = content.itemTemplateList.filter((t) => t.setId === 'shadow_star');
    expect(mine.filter((t) => t.slot !== 'weapon')).toHaveLength(10);
    expect(mine.filter((t) => t.slot === 'weapon').map((t) => t.weaponType).sort()).toEqual(['claw', 'dagger', 'shuriken']);
  });
  it('setTiers có bySet + pieces2 cho bộ; 4 bậc màu', () => {
    expect(content.setTiers.bySet['shadow_star']).toBeTruthy();
    expect(content.setTiers.pieces2.stat['shadow_star']).toBe('speed');
    expect(content.setTiers.tierOrder).toHaveLength(4);
  });
  it('mọi mẫu Sát Thủ gắn cls2Only: không lọt vào bảng rơi / cửa hàng của 3 nghề cũ (AC-096-9-7), Sát Thủ chọn được', () => {
    const mine = content.itemTemplateList.filter((x) => x.setId === 'shadow_star' || x.id.endsWith('_dagger'));
    expect(mine.filter((x) => !x.questOnly).length).toBe(19);
    expect(mine.filter((x) => x.questOnly).map((x) => x.id)).toEqual(['guide_dagger']); // K-738: vũ khí quà mốc, chỉ nhận qua mốc truyện
    for (const t of mine) expect(t.cls2Only, t.id).toBe(true);
    for (const c of ['guardian', 'ranger', 'mage'] as ClassId[])
      for (let lv = 5; lv <= 50; lv += 5) for (let i = 0; i < 200; i++) expect(pickTemplate(content, new Rng(`s${c}${lv}${i}`), { level: lv, classId: i % 2 ? c : null })?.cls2Only, `${c}${lv}`).toBeFalsy();
    const got = new Set<string>();
    for (let i = 0; i < 400; i++) got.add(pickTemplate(content, new Rng(`a${i}`), { level: 30, classId: 'assassin' })!.id);
    expect([...got].some((id) => id.startsWith('set_shadow_star'))).toBe(true);
  });
});

describe('K-251231-585 · Lướt Liên Hoàn a trúng tối đa 3 quái (AC-096-8-11)', () => {
  const hits = (id: string, n: number) => {
    const { w } = setup(id);
    w.enemies.slice(0, n).forEach((e, i) => {
      e.pos = { x: w.hero.pos.x + 80 + i * 50, y: w.hero.pos.y };
      e.freezeUntil = 0;
      e.cooldownUntil = 1e9;
    });
    const hp0 = w.enemies.slice(0, n).map((e) => e.hp);
    run(w, 600, true);
    return w.enemies.slice(0, n).filter((e, i) => e.hp < hp0[i]!).length;
  };
  it('5 quái xếp dọc đường lướt: chỉ 3 quái mất máu; 2 quái: cả 2 mất máu', () => {
    expect(hits('kit_assassin_gio_40', 5)).toBe(3);
    expect(hits('kit_assassin_gio_40', 2)).toBe(2);
  });
});

describe('K-251231-633 · Lướt Liên Hoàn b ném 3 phi tiêu, tổng 3 × 1,2 (AC-096-8-11 v1.11, PD-653)', () => {
  it('đường thật (applyKit → cast): sinh đúng 3 phi tiêu, mỗi viên hệ số 1,2, tổng 3,6 × công', () => {
    const { w } = setup('kit_assassin_gio_40_shuriken');
    const seen = new Set<object>();
    for (let i = 0; i < Math.ceil(1200 / STEP_MS); i++) {
      w.step(i === 0 ? { ...NO, skill: 'K' } : NO);
      w.drainEvents();
      w.heroShots.forEach((p) => seen.add(p));
    }
    const ps = [...seen] as { damage: number }[];
    expect(ps).toHaveLength(3);
    const atk = w.hero.atk;
    expect(ps.reduce((a, p) => a + p.damage, 0)).toBeCloseTo(3 * 1.2 * atk, -1);
  });
  it('Chẻ Đôi b vẫn 1 lượt (AC-8-7): throwCount 1', () => {
    const all = [...content.classKit.skills, ...content.classKit.weaponSkills] as { id: string; params: Record<string, number> }[];
    expect(all.find((x) => x.id === 'kit_assassin_gio_20_shuriken')!.params['throwCount']).toBe(1);
  });
});

describe('K-251231-585 · luật ẩn theo Ben (H1, H2, M1-M3)', () => {
  it('H1: chiêu gây sát thương phá Hóa Bóng NGAY LÚC CAST, kể cả khi trượt; Bóng Đánh Theo cũng phá; Hóa Bóng / Màn Đêm không phá', () => {
    for (const id of ['kit_assassin_gio_20', 'kit_assassin_am_30', 'kit_assassin_gio_30']) {
      const { w } = setup(id);
      w.hero.stealthUntil = w.time + 3000;
      run(w, 1 * STEP_MS, true); // đúng tick cast, quái ở xa 1100 px → trượt
      expect(w.hero.stealthUntil, id).toBe(0);
    }
    for (const id of ['kit_assassin_am_10', 'kit_assassin_am_40']) {
      const { w } = setup(id);
      w.hero.stealthUntil = w.time + 3000;
      run(w, 1 * STEP_MS, true);
      expect(w.hero.stealthUntil, id).toBeGreaterThan(w.time);
    }
  });
  it('H2: Nhát Sau Lưng không có quái trong tầm → không lướt, không trừ mana, không hồi chiêu', () => {
    const { w } = setup('kit_assassin_am_20');
    const mana = w.hero.mana;
    const pos = { ...w.hero.pos };
    run(w, 600, true);
    expect(w.hero.mana).toBeGreaterThanOrEqual(mana);
    expect(w.hero.cooldownUntil.K ?? 0).toBeLessThanOrEqual(w.time);
    expect(Math.hypot(w.hero.pos.x - pos.x, w.hero.pos.y - pos.y)).toBeLessThan(1);
  });
  it('M5: 30 chiêu Sát Thủ đều có hệ (Ám cho dòng am, Gió cho dòng gio)', () => {
    const all = [...content.classKit.skills, ...content.classKit.weaponSkills].filter((s) => s.id.startsWith('kit_assassin_'));
    expect(all).toHaveLength(30);
    for (const s of all) expect(s.element, s.id).toBe(s.id.includes('_am_') ? 'am' : 'gio');
    for (const s of all) expect(content.combat.elements!.cycles.flat(), s.id).toContain(s.element!); // K-590 L4: id hệ ASCII khớp vòng khắc chế
  });
  it('M2: strike thường (xé vùng) không đòn hiểm dù bé đứng sau lưng quái', () => {
    const { w } = setup('kit_assassin_gio_20');
    w.hero.backstabMul = 2.5;
    const e = w.enemies[0]!;
    e.pos = { x: w.hero.pos.x + 60, y: w.hero.pos.y };
    e.facing = { x: 1, y: 0 }; // quái nhìn ra xa bé → bé ở sau lưng
    const hp0 = e.hp;
    w.strikes.push({ at: w.time, x: e.pos.x, y: e.pos.y, r: 40, dmg: 100, fx: 'slash', seat: 0 });
    w.step(NO);
    const withBs = hp0 - e.hp;
    expect(withBs).toBeLessThan(200); // không ×2,5 (đòn 100 trừ giáp 0, dao động ±10 %)
  });
});
