// K-260101-22 (K260101-18 mục 3: BT-15, 17, 18, 19): số theo US-099 / TC-099. BT-14: services/local/oldSaveFixtures.test.ts.
// BT-16 (TC-099-5-5) đã có: game/view/beastView.test.ts:84 + hàng sinhvat_20 (8 s, 192 px) ở classKitBeastmaster.test.ts.
// Không có ở đây: dấu chim cộng đòn của pet (TC-099-6-5) chờ PO chốt.
import { describe, expect, it } from 'vitest';
import { buildContent, getContent, RAW_CONTENT, type SkillDef } from '@/content';
import { kitCombat, kitPool, kitSkillsFor } from '@/domain/character/classKit';
import { baseStats } from '@/domain/character/stats';
import { talentTreeOf } from '@/domain/character/talents';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';
import { buildSummary } from '@/party/summary';
import { bossArena, BOSS_ARENAS } from '@/sim/bossArenas';
import { BUFFS } from '@/sim/buffs';
import type { Enemy } from '@/sim/enemy';
import { TILE } from '@/sim/grid';
import type { HeroWeapon } from '@/sim/hero';
import { parseAsciiLevel } from '@/sim/level';
import { getSkill } from '@/sim/skills';
import { NO_INPUT, type SimEvent } from '@/sim/types';
import { STEP_MS, World } from '@/sim/world';

const content = getContent();
const WS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const stats = baseStats(content.classes.get('beastmaster')!, content.progression, 50);
const BIG = Array.from({ length: 15 }, (_, y) => (y === 0 || y === 14 ? '#'.repeat(23) : '#' + Array.from({ length: 21 }, (_, x) => (y === 7 && x === 7 ? 'P' : '.')).join('') + '#'));
const ticks = (t: number) => Math.ceil(t / STEP_MS);

/** Rời ô P (dấu an toàn), quay phải, không hồi mana, không chí mạng / dao động. */
function ready(w: World) {
  w.enemies.length = 0;
  w.rng.next = () => 0.5;
  w.hero.pos = { x: w.hero.pos.x + 2 * TILE, y: w.hero.pos.y };
  w.hero.setFacing(1, 0);
  w.hero.manaRegen = 0;
  w.hero.hpRegenPct = 0;
  return w;
}
const mk = (weapon: HeroWeapon, level = 50, atk?: number) => {
  const s = baseStats(content.classes.get('beastmaster')!, content.progression, level);
  const w = ready(new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', classKit: true, heroStats: s }));
  w.hero.weapon = weapon;
  if (atk) w.hero.atk = atk;
  return w;
};
function foe(w: World, dx: number, dy = 0, id = 'moss_wolf'): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy(id, Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = e.prev.x = h.pos.x + dx;
  e.pos.y = e.prev.y = h.pos.y + dy;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
const run = (w: World, n: number) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return ev;
};
const press = (w: World) => {
  w.step({ ...NO_INPUT, skill: 'K' });
  return w.drainEvents();
};
const release = (w: World, s: SkillDef) => getSkill(s.behavior).release(w, s, w.hero);
const pool = (id: string, weapon: HeroWeapon = 'whistle') => {
  const s = kitPool(content, 'beastmaster', 50, weapon).find((x) => x.id === id);
  expect(s, id).toBeDefined();
  return s!;
};

describe('BT-17 · chiêu nhập môn (AC-099-5-18, 5-19)', () => {
  it.each([3, 9].flatMap((lv) => WS.map((w) => [lv, w] as const)))('cấp %i, %s: ô K duy nhất, 12 mana, 1 sói cắn 1 lần; hồi 4,05 s', (level, weapon) => {
    const w = mk(weapon, level);
    w.hero.applyKit(kitCombat(content, 'beastmaster', level)!);
    w.hero.manaRegen = 0;
    w.hero.skills = kitSkillsFor(content, 'beastmaster', level, {}, weapon);
    expect(Object.keys(w.hero.skills)).toEqual(['K']);
    expect(w.hero.skills.K!.id).toBe('wolf_call_intro');
    const e = foe(w, 150);
    const mana = w.hero.mana;
    const t0 = w.time;
    const first = press(w);
    expect(first.filter((x) => x.type === 'skillCast')).toHaveLength(1);
    const ev = [...first, ...run(w, ticks(1500))];
    expect(mana - w.hero.mana).toBe(12);
    expect(ev.filter((x) => x.type === 'heroShot')).toHaveLength(1);
    expect(ev.filter((x) => x.type === 'enemyHit')).toHaveLength(1);
    expect(e.freezeUntil - w.time).toBeLessThanOrEqual(0); // không trói
    expect([w.heroShots.length, w.beasts.length]).toEqual([0, 0]);
    run(w, Math.floor((t0 + 4000 - w.time) / STEP_MS));
    expect(w.time - t0).toBeLessThanOrEqual(4000 + STEP_MS);
    expect(press(w).filter((x) => x.type === 'skillCast'), '4,0 s chưa tung').toHaveLength(0);
    run(w, ticks(t0 + 4100 - w.time));
    expect(press(w).filter((x) => x.type === 'skillCast'), '4,1 s tung được').toHaveLength(1);
  });

  it.each(WS)('%s: ATK 100, quái không hệ: nhập môn 170, Gọi Sói mốc 10 dạng a 200', (weapon) => {
    const dmg = (s: SkillDef) => {
      const w = mk(weapon, 50, 100);
      const e = foe(w, 150);
      release(w, s);
      run(w, ticks(1500));
      return e.maxHp - e.hp;
    };
    const intro = dmg(content.skills.get('wolf_call_intro')!);
    const ten = dmg(pool('kit_beastmaster_sinhvat_10'));
    expect(Math.abs(intro - 170)).toBeLessThanOrEqual(1);
    expect(Math.abs(ten - 200)).toBeLessThanOrEqual(1);
    expect(Math.abs(intro - 0.85 * ten)).toBeLessThanOrEqual(1);
  });
});

describe('BT-15 · hệ quái, Giáp Cỗ Máy, bộ 6 món (AC-099-3-4, 6-2, 7-18)', () => {
  it('3-4 (1.0.3 #15): quái nay có hệ; bật `elements`, chiêu Sinh Vật × 1,25 lên Ám, × 0,8 lên Độc dược, còn lại × 1', () => {
    const defs = [...content.enemies.values()];
    expect(defs.length).toBeGreaterThan(0);
    const MUL: Record<string, number> = { am: 125, doc: 80 };
    const w = ready(new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats, elements: true }));
    for (const d of defs) {
      const e = w.spawnEnemy(d.id, 9, 7);
      e.hp = e.maxHp = 1e7;
      e.defense = 0;
      e.ward = 0;
      w.hitEnemy(e, 100, { x: e.pos.x, y: e.pos.y }, 0, 0, { element: 'sinhvat', noCrit: true });
      expect(Math.abs(e.maxHp - e.hp - (MUL[d.element!] ?? 100)), d.id).toBeLessThanOrEqual(13); // dao động ±10 % của đòn
      w.enemies.length = 0;
    }
  });

  const t4 = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
  it.each(Object.keys(BOSS_ARENAS))('6-2 %s: t4Live, thú đánh boss đủ sát thương dù vượt trần Giáp; thanh Giáp không đổi', (region) => {
    const hit = (armor: boolean) => {
      const w = new World(bossArena(region, 10)!.level, t4, { seed: 's', heroStats: stats, ...(armor ? { engines: { lanes: [], armor: t4.combat.engineArmor } } : {}) });
      w.enemies.length = 0;
      w.rng.next = () => 0.5;
      const b = w.boss!;
      (b as unknown as { shieldBlocks: () => boolean }).shieldBlocks = () => false;
      (b as unknown as { update: () => void }).update = () => {};
      b.state = 'idle' as never;
      w.hero.pos = { x: b.pos.x - 100, y: b.pos.y };
      w.hero.setFacing(1, 0);
      // đòn lớn hơn hẳn trần mỗi giây (capPctBoss ≤ 10 % máu)
      w.hero.atk = Math.round(b.maxHp * 0.2);
      const hp = b.hp;
      release(w, pool('kit_beastmaster_sinhvat_10'));
      run(w, ticks(1500));
      const bar = armor ? (w.engines!.armor as unknown as { bar: Map<number, number> }).bar.size : 0;
      return { lost: hp - b.hp, bar, cap: b.maxHp * t4.combat.engineArmor.capPctBoss * t4.combat.engineArmor.diff[b.difficulty]! };
    };
    const plain = hit(false);
    const guarded = hit(true);
    expect(plain.lost).toBeGreaterThan(guarded.cap);
    expect([guarded.lost, guarded.bar]).toEqual([plain.lost, 0]);
  });

  const SLOTS = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'] as const;
  const craft = (templateId: string, id: string) => makeItemRecord(craftItemSpec(content, { template: getTemplate(content, templateId), level: 10, rarity: 'rare', forClass: 'beastmaster', variant: 'energy' }), { id, charId: 'c', source: 'DROP', now: 1 });
  /** Bé Gọi Thú thật: dựng ghế bằng đúng đường chơi chung `characterGear → applyGear → applyKit`. */
  const seatOf = (templates: string[], flags: Record<string, true> = {}, petId?: string) => {
    const items = templates.map((t, i) => craft(t, `i${i}`));
    const equipment = Object.fromEntries(items.map((i) => [getTemplate(content, i.templateId).slot, i.id]));
    const char = { id: 'c', classId: 'beastmaster', level: 50, equipment, flags, ...(petId ? { petId } : {}) } as never;
    const sum = buildSummary(content, char, new Map(items.map((i) => [i.id, i])));
    return { sum, items };
  };
  const worldOf = (sum: ReturnType<typeof seatOf>['sum'], elements = false) =>
    ready(new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', classKit: true, ...(elements ? { elements: true } : {}), party: [{ stats: sum.stats as never, gear: sum.gear as never, kit: sum.kit!, weapon: sum.weapon as HeroWeapon }] }));

  it('7-18: đủ 6 món + `elements` + Còi: đòn thường và thú nhỏ +0 %, chiêu Sinh Vật +8 % (so 5 món)', () => {
    const set = SLOTS.map((s) => `set_beast_friend_${s}`);
    const measure = (n: number) => {
      const { sum } = seatOf(['forest_whistle', ...set.slice(0, n)]);
      // cùng chỉ số gốc cho 5 và 6 món: chỉ còn khác thưởng bộ
      const w = worldOf(sum, true);
      w.hero.atk = 100;
      w.hero.critRate = 0;
      const e = foe(w, 150);
      const basics: number[] = [];
      for (let i = 0; i < ticks(5000) && basics.length < 4; i++) {
        w.step({ ...NO_INPUT, attack: true });
        for (const ev of w.drainEvents()) if (ev.type === 'enemyHit') basics.push(ev.damage);
      }
      run(w, ticks(1500));
      const before = e.hp;
      release(w, pool('kit_beastmaster_sinhvat_10'));
      run(w, ticks(1500));
      return { basics, skill: before - e.hp, mul: w.hero.elementMul };
    };
    const five = measure(5);
    const six = measure(6);
    expect([five.mul, six.mul]).toEqual([1, 1.08]);
    expect(five.basics).toHaveLength(4); // 3 sóng còi + thú nhỏ thứ tư
    expect(six.basics).toEqual(five.basics);
    expect(six.skill / five.skill).toBeCloseTo(1.08, 2);
  });

  describe('BT-18 · ghép chỉ số thật (AC-099-6-4)', () => {
    const tree = talentTreeOf(content, 'beastmaster')!;
    const flags = Object.fromEntries([...tree.branches.flatMap((b) => b.nodes).map((n) => [`tal:beastmaster:${n.id}`, true as const])]);
    const gear = ['forest_whistle', 'forest_ring', 'forest_helmet'];
    const dealt = (buff: boolean, petId?: string) => {
      const { sum } = seatOf(gear, flags, petId);
      const w = worldOf(sum);
      w.hero.critRate = 0;
      if (buff) w.applyBuff(w.hero, 'damage');
      const e = foe(w, 150);
      release(w, pool('kit_beastmaster_thucvat_10'));
      const ev = run(w, ticks(400));
      return { lost: e.maxHp - e.hp, hits: ev.filter((x) => x.type === 'enemyHit').length, atk: sum.stats['atk'] as number, w };
    };

    it('đồ + cây: đòn thú = ATK của bé (đồ cộng một lần) × 1,8; buff sát thương nhân đúng một lần', () => {
      const plain = dealt(false);
      expect(plain.atk).toBeGreaterThan(seatOf([gear[0]!], flags).sum.stats['atk'] as number); // đồ có vào ATK
      expect(plain.w.hero.atk).toBe(plain.atk);
      const want = plain.atk * 1.8 * plain.w.hero.kitDmgMul;
      expect(plain.hits).toBe(1);
      expect(Math.abs(plain.lost - want), `${plain.lost} ≠ ${want}`).toBeLessThanOrEqual(1);
      expect(Math.abs(dealt(true).lost - want * (1 + BUFFS.damage.amount))).toBeLessThanOrEqual(1);
    });
  });
});

describe('BT-18 · 11 chiêu một mình, máu 50 % (AC-099-9-1)', () => {
  const ids = ['wolf_call_intro', ...[10, 20, 30, 40, 50].flatMap((l) => [`kit_beastmaster_sinhvat_${l}`, `kit_beastmaster_thucvat_${l}`])];
  const HEALS = new Set(['kit_beastmaster_thucvat_30', 'kit_beastmaster_thucvat_50']);
  it.each(WS.flatMap((w) => ids.map((id) => [w, id] as const)))('%s · %s có tác dụng', (weapon, id) => {
    const w = mk(weapon);
    const s = id === 'wolf_call_intro' ? content.skills.get(id)! : pool(id === 'wolf_call_intro' || weapon === 'whistle' ? id : `${id}_${weapon}`, weapon);
    w.hero.skills = { K: { ...s, key: 'K' } as SkillDef };
    const half = Math.round(w.hero.maxHp / 2);
    w.hero.hp = half;
    const e = foe(w, Number(s.params['aheadTiles'] ?? 0) * TILE || 150, id.endsWith('sinhvat_30') ? 60 : 0);
    const y0 = e.pos.y;
    const first = press(w);
    expect(first.filter((x) => x.type === 'skillCast')).toMatchObject([{ skillId: s.id }]);
    const ev = run(w, ticks(s.castMs + 300));
    const bird = w.beasts.some((b) => b.kind === 'bird');
    // Thú cây / cây lớn hồi bé đứng TRONG vùng (AC-099-5-11, 5-14): Còi + thú cây mọc cách 160 px, vùng 128 px, nên bé bước vào.
    const zone = w.beasts.find((b) => b.kind === 'treant' || b.kind === 'lifetree');
    if (zone) w.hero.pos = { x: zone.x, y: zone.y };
    ev.push(...run(w, ticks(9000)));
    const hit = ev.some((x) => x.type === 'enemyHit');
    const heal = w.hero.hp - half;
    expect(hit || bird || Math.abs(e.pos.y - y0) > 1, 'không đòn, không dấu / chim, không kéo').toBe(true);
    if (HEALS.has(id)) expect(heal).toBeGreaterThan(0); // thú cây / cây lớn hồi chính bé
    else expect(heal).toBe(0);
  });
});

describe('BT-19 · chữ của nghề (AC-099-10-9)', () => {
  const strings = (v: unknown, out: string[] = []): string[] => {
    if (typeof v === 'string') out.push(v);
    else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out);
    return out;
  };
  const skills = [content.skills.get('wolf_call_intro')!, ...WS.flatMap((w) => kitPool(content, 'beastmaster', 50, w))];
  const items = [...content.itemTemplates.values()].filter((t) => t.cls4Only || t.id.startsWith('set_beast_friend_'));

  it('0 chữ «giết» ở tên, mô tả, thẻ nghề, vũ khí, bộ đồ, cây, Thử Luyện; mô tả chiêu ≤ 12 từ', () => {
    expect(items.length).toBeGreaterThanOrEqual(9);
    const all = strings([skills, items, content.classes.get('beastmaster'), content.classKit.classes.find((c) => c.id === 'beastmaster'), talentTreeOf(content, 'beastmaster'), [...content.storyById.values()].filter((q) => q.id.startsWith('TL-beastmaster'))]);
    expect(all.length).toBeGreaterThan(60);
    expect(all.filter((s) => /giết/i.test(s))).toEqual([]);
    for (const s of skills) expect(s.desc.trim().split(/\s+/).length, `${s.id}: ${s.desc}`).toBeLessThanOrEqual(12);
  });

  it('chữ trong mã hiển thị (ui, cảnh thú): 0 «giết»; không có ô đặt tên thú', () => {
    const src = import.meta.glob(['../ui/**/*.{ts,tsx}', '../game/view/beast*.ts', '!**/*.test.*'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    expect(Object.keys(src).length).toBeGreaterThan(10);
    expect(Object.entries(src).filter(([, t]) => /giết|petName|beastName|tên thú/i.test(t)).map(([f]) => f)).toEqual([]);
  });
});
