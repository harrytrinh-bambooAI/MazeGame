// CREEP-X3 (IN-50): quái cơ bản mạnh gấp ba khi cờ creepLive bật; tắt thì y như cũ; boss và tinh anh không đổi.
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { mitigate } from '@/domain/character/stats';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { resolveLevel } from './resolveLevel';
import { Bot } from './bot';
import { World } from './world';

const content = getContent();
const heroStats = referenceHeroStats(content, 'guardian', 5);
const mk = (creepLive: boolean) => new World(resolveLevel(content, 'gen:forest:s1', 5).level, content, { seed: 'x', heroStats, creepLive });
const K = content.combat.creepLiveScale;
const floorAtk = (pct: number, st: { maxHp: number; def: number }) => Math.ceil((pct * st.maxHp * (50 + st.def)) / 50);

describe('CREEP-X3 quái cơ bản', () => {
  it('số chỉnh nằm trong combat.json', () => {
    expect(K).toEqual({ hp: 3, atk: 1.6, speed: 1.4, react: 1.4, eliteHp: 2.6, eliteAtk: 3, minHits: 8, minHitPct: 0.09, fromLevel: 3, tiers: [{ from: 21, hp: 3, atk: 1.6, minHitPct: 0.07, minHits: 7 }, { from: 31, hp: 3, atk: 1.6, minHitPct: 0.09, minHits: 8 }, { from: 41, hp: 1.5, atk: 1.2, minHitPct: 0.04, minHits: 6 }] });
  });
  it('cờ bật: tốc + tầm phát hiện, hồi đòn theo creepLiveScale; máu/công ≥ hệ số (sàn chênh cấp chỉ nâng thêm)', () => {
    const off = mk(false).enemies.filter((e) => !e.elite);
    const won = mk(true);
    const hero = won.hero;
    const on = won.enemies.filter((e) => !e.elite);
    expect(on.length).toBe(off.length);
    expect(on.length).toBeGreaterThan(0);
    on.forEach((e, i) => {
      expect(e.maxHp).toBeGreaterThanOrEqual(Math.round(off[i]!.maxHp * K.hp));
      expect(e.hp).toBe(e.maxHp);
      // K-251230-514 (1A): đòn quái thường = đúng sàn % máu bé (không còn max với đòn gốc).
      expect(e.atk).toBe(Math.round(floorAtk(K.minHitPct, hero) * (content.combat.liveRules.heavyEnemies.includes(e.def.id) ? content.combat.liveRules.heavyMul : 1)));
      expect(e.speedMul).toBe(K.speed);
      expect(e.sightMul).toBe(K.speed);
      expect(e.cdMul).toBeCloseTo(off[i]!.cdMul / K.react, 9);
    });
  });
  it('BAL-08: sàn chênh cấp — Hộ vệ cấp 23 vào Rừng (quái cấp 10) không giết quái bằng một đòn, tinh anh nhiều đòn hơn', () => {
    const stats = referenceHeroStats(content, 'guardian', 23, undefined, undefined, true);
    const lv = resolveLevel(content, 'gen:forest:s1', 23).level;
    const w = new World(lv, content, { seed: 'x', heroStats: stats, heroKit: kitCombat(content, 'guardian', 23), classKit: true, creepLive: true });
    const hit = Math.round(w.hero.atk * w.hero.basicMul);
    const base = new World(lv, content, { seed: 'x', heroStats: stats, heroKit: kitCombat(content, 'guardian', 23), classKit: true }).enemies;
    for (const [i, e] of w.enemies.entries()) {
      const dmg = mitigate(hit, e.defense);
      expect(e.maxHp, e.def.id).toBeGreaterThanOrEqual(Math.round(K.minHits * (e.elite ? K.eliteHp : 1) * dmg));
      expect(Math.ceil(e.maxHp / dmg), e.def.id).toBeGreaterThanOrEqual(K.minHits);
      expect(e.maxHp, e.def.id).toBeGreaterThan(base[i]!.maxHp);
      // một đòn quái ≥ minHitPct máu nhân vật
      expect(mitigate(e.atk, w.hero.def) / w.hero.maxHp, e.def.id).toBeGreaterThanOrEqual(K.minHitPct * 0.97);
    }
  });
  it('BAL-08: chơi đội n người — máu quái nhân theo số người, nên thời gian hạ quái ~ như một mình', () => {
    const stats = referenceHeroStats(content, 'guardian', 5, undefined, undefined, true);
    const lv = resolveLevel(content, 'gen:forest:s1', 5, undefined, 3).level;
    const solo = new World(resolveLevel(content, 'gen:forest:s1', 5).level, content, { seed: 'x', heroStats: stats, creepLive: true });
    const party = new World(lv, content, { seed: 'x', party: [1, 2, 3].map(() => ({ stats, petId: null })), creepLive: true });
    const avg = (w: World) => w.enemies.filter((e) => !e.elite).reduce((a, e) => a + e.maxHp, 0) / w.enemies.filter((e) => !e.elite).length;
    const k = 3 * content.combat.liveRules.partyCreepMul[1]!; // partyScale ×3 người, rồi liveRules.partyCreepMul (0.7.10)
    expect(avg(party) / avg(solo)).toBeGreaterThan(k * 0.85);
    expect(avg(party) / avg(solo)).toBeLessThan(k * 1.15);
  });
  it('cờ tắt: y như cũ', () => {
    for (const e of mk(false).enemies) {
      expect(e.speedMul).toBe(1);
      expect(e.sightMul).toBe(1);
      expect(e.cdMul).toBe(1);
    }
  });
  it('tinh anh nhân eliteHp/eliteAtk (tốc không đổi); boss nhân liveRules.bossHp', () => {
    const off = mk(false).enemies.filter((e) => e.elite);
    const on = mk(true).enemies.filter((e) => e.elite);
    on.forEach((e, i) => {
      expect(e.maxHp).toBeGreaterThanOrEqual(Math.round(off[i]!.maxHp * K.eliteHp));
      expect(e.atk).toBeGreaterThanOrEqual(Math.round(off[i]!.atk * K.eliteAtk));
      expect(e.speedMul).toBe(1);
    });
    const arena = bossArena('forest', 10)!.level;
    const b0 = new World(arena, content, { seed: 'b', heroStats }).boss!;
    const b1 = new World(arena, content, { seed: 'b', heroStats, creepLive: true }).boss!;
    expect(b1.maxHp).toBe(Math.round(b0.maxHp * content.combat.liveRules.bossHp)); // 0.7.9: boss dày máu theo liveRules
  });
});

describe('K-251230-490 fromLevel: bé mới ở màn đầu Rừng không bị quái nhân liên tục hạ', () => {
  const stats = referenceHeroStats(content, 'guardian', 1);
  const downsOf = (levelId: string, seed: string, ms: number) => {
    const w = new World(resolveLevel(content, levelId, 1).level, content, { seed, heroStats: stats, creepLive: true, castRefund: true });
    const bot = new Bot(w);
    let downs = 0;
    let was = false;
    while (w.time < ms && downs < 8) {
      w.step(bot.input());
      const d = w.hero.state === 'down';
      if (d && !was) downs++;
      was = d;
    }
    return downs;
  };
  it('forest_01 (cấp 2 < fromLevel): quái giữ số gốc, bé cấp 1 bị hạ ≤ 2 lần', () => {
    expect(K.fromLevel).toBeGreaterThan(2);
    const lv = resolveLevel(content, 'forest_01', 1).level;
    const off = new World(lv, content, { seed: 'x', heroStats });
    const on = new World(lv, content, { seed: 'x', heroStats, creepLive: true });
    expect(on.enemies.map((e) => e.maxHp)).toEqual(off.enemies.map((e) => e.maxHp));
    expect(downsOf('forest_01', 's1', 90000)).toBeLessThanOrEqual(2);
  });
  it('màn cấp ≥ fromLevel giữ số creepLive cũ (máu ×hp)', () => {
    const lv = resolveLevel(content, 'gen:forest:s1', K.fromLevel).level;
    expect(lv.level).toBeGreaterThanOrEqual(K.fromLevel);
    const off = new World(lv, content, { seed: 'x', heroStats }).enemies.filter((e) => !e.elite);
    const on = new World(lv, content, { seed: 'x', heroStats, creepLive: true }).enemies.filter((e) => !e.elite);
    on.forEach((e, i) => expect(e.maxHp).toBeGreaterThanOrEqual(Math.round(off[i]!.maxHp * K.hp)));
  });
  it('K-251230-514 1A: Pháp sư và Hộ vệ ăn cùng % máu mỗi đòn quái thường (cùng màn)', () => {
    const pct = (cls: 'guardian' | 'mage') => {
      const st = referenceHeroStats(content, cls, 21, undefined, undefined, true);
      const w = new World(resolveLevel(content, 'gen:mist_swamp:s1', 21).level, content, { seed: 'x', heroStats: st, creepLive: true, classKit: true, heroKit: kitCombat(content, cls, 21) });
      const e = w.enemies.find((x) => !x.elite && !content.combat.liveRules.heavyEnemies.includes(x.def.id))!;
      return mitigate(e.atk, w.hero.def) / w.hero.maxHp;
    };
    expect(Math.abs(pct('mage') - pct('guardian'))).toBeLessThan(0.01);
  });
  it('K-251230-514 2A: màn cấp 41 dùng bậc (minHits/minHitPct riêng), cấp 31 giữ số gốc', () => {
    const T = K.tiers!.find((t) => t.from === 41)!;
    const mkW = (id: string, lvl: number) => new World(resolveLevel(content, id, lvl).level, content, { seed: 'x', heroStats: referenceHeroStats(content, 'guardian', lvl), creepLive: true });
    const hi = mkW('gen:sun_moon_castle:s1', 41);
    const e41 = hi.enemies.find((e) => !e.elite && !content.combat.liveRules.heavyEnemies.includes(e.def.id))!;
    expect(hi.level.level).toBeGreaterThanOrEqual(T.from);
    expect(e41.atk).toBe(floorAtk(T.minHitPct, hi.hero));
    const lo = mkW('gen:gear_citadel:s1', 31);
    const e31 = lo.enemies.find((e) => !e.elite && !content.combat.liveRules.heavyEnemies.includes(e.def.id))!;
    expect(e31.atk).toBe(floorAtk(K.minHitPct, lo.hero));
  });
  it('K-251230-539 PD-635: Đầm (cấp 21–30) dùng bậc 0,07; Thành (cấp 31) giữ đúng số gốc', () => {
    const T21 = K.tiers!.find((t) => t.from === 21)!;
    const T31 = K.tiers!.find((t) => t.from === 31)!;
    expect([T21.minHitPct, T21.minHits]).toEqual([0.07, 7]);
    expect([T31.hp, T31.atk, T31.minHitPct, T31.minHits]).toEqual([K.hp, K.atk, K.minHitPct, K.minHits]);
    const mkW = (id: string, lvl: number) => new World(resolveLevel(content, id, lvl).level, content, { seed: 'x', heroStats: referenceHeroStats(content, 'guardian', lvl), creepLive: true });
    const sw = mkW('gen:mist_swamp:s1', 21);
    const e = sw.enemies.find((x) => !x.elite && !content.combat.liveRules.heavyEnemies.includes(x.def.id))!;
    expect(e.atk).toBeGreaterThanOrEqual(floorAtk(T21.minHitPct, sw.hero));
    expect(content.combat.liveRules.heavyEnemies).not.toContain('nam_lao');
  });
});
